import { Controller, Get, Post, Query, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AnalyticsService } from './analytics.service';
import { QueryEventsDto } from './dto/query-events.dto';
import { KafkaProducerService } from '../kafka/kafka-producer.service';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly kafkaProducerService: KafkaProducerService,
  ) {}

  @Get('search-history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get search history' })
  async getSearchHistory(@Request() req, @Query('limit') limit?: string) {
    const userId = req.user?.id;
    return this.analyticsService.getSearchHistory(
      userId,
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('popular-searches')
  @ApiOperation({ summary: 'Get popular searches' })
  async getPopularSearches(
    @Query('limit') limit?: string,
    @Query('days') days?: string,
  ) {
    return this.analyticsService.getPopularSearches(
      limit ? parseInt(limit) : 10,
      days ? parseInt(days) : 7,
    );
  }

  @Get('user-activity')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user activity history' })
  async getUserActivity(@Request() req, @Query('limit') limit?: string) {
    const userId = req.user?.id;
    return this.analyticsService.getUserActivity(
      userId,
      limit ? parseInt(limit) : 50,
    );
  }

  @Get('events')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Query events from Elasticsearch (Admin only)' })
  async queryEvents(@Query() query: QueryEventsDto) {
    return this.analyticsService.queryEvents(query);
  }

  @Get('events/stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get event statistics (Admin only)' })
  async getEventStats(@Query('days') days?: string) {
    return this.analyticsService.getEventStats(days ? parseInt(days) : 7);
  }

  @Get('error-logs')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get error logs (Admin only)' })
  async getErrorLogs(
    @Query('limit') limit?: string,
    @Query('days') days?: string,
  ) {
    return this.analyticsService.getErrorLogs(
      limit ? parseInt(limit) : 50,
      days ? parseInt(days) : 1,
    );
  }

  @Get('api-logs')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get API logs (Admin only)' })
  async getApiLogs(
    @Query('limit') limit?: string,
    @Query('days') days?: string,
  ) {
    return this.analyticsService.getApiLogs(
      limit ? parseInt(limit) : 100,
      days ? parseInt(days) : 1,
    );
  }

  @Post('events')
  @ApiOperation({ summary: 'Track events from mobile app' })
  async trackEvents(@Body() body: { events: any[] }, @Request() req) {
    const userId = (req as any).user?.id;
    const ipAddress = req.ip || (req as any).connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];

    // Process each event and publish to Kafka
    const promises = body.events.map((event) => {
      const enrichedEvent = {
        ...event,
        userId: userId || event.userId,
        ipAddress: ipAddress || event.ipAddress,
        userAgent: userAgent || event.userAgent,
        timestamp: event.timestamp || new Date().toISOString(),
      };

      return this.kafkaProducerService.publishEvent(enrichedEvent).catch((error) => {
        console.error('Failed to publish analytics event:', error);
      });
    });

    await Promise.all(promises);

    return { success: true, processed: body.events.length };
  }
}

