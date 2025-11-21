import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty()
  @IsObject()
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    district: string;
    province: string;
    postalCode: string;
  };

  @ApiProperty({ required: false, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  shippingFee?: number;

  @ApiProperty({ required: false, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

