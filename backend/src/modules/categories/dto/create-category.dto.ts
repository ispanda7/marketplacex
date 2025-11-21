import { IsString, IsOptional, IsNumber, IsBoolean, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Category slug (unique identifier)' })
  @IsString()
  slug: string;

  @ApiProperty({ description: 'Category name in Thai' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Category name in English' })
  @IsString()
  @IsOptional()
  nameEn?: string;

  @ApiPropertyOptional({ description: 'Category description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Category image URL' })
  @IsUrl()
  @IsOptional()
  image?: string;

  @ApiPropertyOptional({ description: 'Category icon name or URL' })
  @IsString()
  @IsOptional()
  icon?: string;

  @ApiPropertyOptional({ description: 'Display order (for sorting)', default: 0 })
  @IsNumber()
  @IsOptional()
  displayOrder?: number;

  @ApiPropertyOptional({ description: 'Is category active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

