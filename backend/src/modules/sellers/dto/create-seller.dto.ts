import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateSellerDto {
  @ApiProperty()
  @IsString()
  shopName: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

