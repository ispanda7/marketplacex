import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { KafkaProducerService } from '../../modules/kafka/kafka-producer.service';
import { EventType, ApiRequestEvent, ErrorEvent } from '../events/event.types';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  constructor(private kafkaProducerService: KafkaProducerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url, body, ip, headers } = request;
    const userAgent = headers['user-agent'] || '';
    const startTime = Date.now();

    // Skip logging for health checks and static files
    if (url.includes('/health') || url.includes('/favicon.ico') || url.includes('/api/docs')) {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: (response) => {
          const responseTime = Date.now() - startTime;
          // Try to get status code from response or response object
          const statusCode = response?.statusCode || response?.status || 200;
          const userId = (request as any).user?.id;

          // Log to console
          this.logger.log(
            `${method} ${url} ${statusCode} ${responseTime}ms`,
          );

          // Send to Kafka for indexing (async, don't block)
          const apiEvent: Omit<ApiRequestEvent, 'id' | 'timestamp'> = {
            type: EventType.API_REQUEST,
            method,
            path: url,
            statusCode,
            responseTime,
            userId,
            ipAddress: ip,
            userAgent,
            metadata: {
              requestBody: this.sanitizeBody(body),
              responseSize: response ? JSON.stringify(response).length : 0,
            },
          };
          this.kafkaProducerService.publishEvent(apiEvent).catch((error) => {
            this.logger.error('Failed to publish API request event:', error);
          });
        },
        error: (error) => {
          const responseTime = Date.now() - startTime;
          const statusCode = error?.status || error?.statusCode || 500;
          const userId = (request as any).user?.id;

          // Log error
          this.logger.error(
            `${method} ${url} ${statusCode} ${responseTime}ms - ${error.message}`,
          );

          // Send error event to Kafka (async, don't block)
          const errorEvent: Omit<ErrorEvent, 'id' | 'timestamp'> = {
            type: EventType.ERROR_OCCURRED,
            userId,
            ipAddress: ip,
            userAgent,
            error: {
              message: error.message,
              stack: error.stack,
              code: error.code,
            },
            context: {
              method,
              path: url,
              statusCode,
              requestBody: this.sanitizeBody(body),
            },
          };
          this.kafkaProducerService.publishEvent(errorEvent).catch((err) => {
            this.logger.error('Failed to publish error event:', err);
          });
        },
      }),
    );
  }

  private sanitizeBody(body: any): any {
    if (!body) return null;
    
    // Remove sensitive information
    const sanitized = { ...body };
    const sensitiveFields = ['password', 'token', 'secret', 'creditCard', 'cvv'];
    
    sensitiveFields.forEach((field) => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });

    return sanitized;
  }
}

