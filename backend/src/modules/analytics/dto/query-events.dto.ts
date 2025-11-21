import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { EventType } from '../../../common/events/event.types';

export class QueryEventsDto {
  @ApiProperty({ description: 'Event type to filter', enum: EventType, required: false })
  @IsOptional()
  @IsString()
  eventType?: string;

  @ApiProperty({ description: 'User ID to filter', required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: 'Start date (ISO string)', required: false })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ description: 'End date (ISO string)', required: false })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({ description: 'Number of results to return', default: 50, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(1000)
  limit?: number = 50;

  @ApiProperty({ description: 'Offset for pagination', default: 0, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  offset?: number = 0;

  @ApiProperty({ description: 'Search query string', required: false })
  @IsOptional()
  @IsString()
  query?: string;
}

