import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import { entities } from './entities';

@Injectable()
export class DatabaseConfig implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const host = this.configService.get('DB_HOST', 'localhost');
    const isDev = this.configService.get('NODE_ENV') === 'development';
    
    return {
      type: 'postgres',
      host: host === 'localhost' ? '127.0.0.1' : host, // Use 127.0.0.1 instead of localhost for better compatibility
      port: parseInt(this.configService.get('DB_PORT', '5432')),
      username: this.configService.get('DB_USERNAME', 'postgres'),
      password: this.configService.get('DB_PASSWORD', 'postgres'),
      database: this.configService.get('DB_DATABASE', 'marketplacex'),
      // Use explicit entity imports to avoid dynamic loading issues
      entities: entities,
      migrations: [join(__dirname, '..', 'migrations', '*.{ts,js}')],
      synchronize: isDev,
      logging: isDev,
      retryAttempts: 5,
      retryDelay: 3000,
    };
  }
}

