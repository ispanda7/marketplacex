import { IsString, IsNotEmpty, IsOptional, IsBoolean, Matches, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ description: 'ชื่อ-นามสกุลผู้รับ' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'เบอร์โทรศัพท์' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9]{9,10}$/, { message: 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 9-10 หลัก' })
  phone: string;

  @ApiProperty({ description: 'ที่อยู่' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ description: 'อำเภอ/เขต' })
  @IsString()
  @IsNotEmpty()
  district: string;

  @ApiProperty({ description: 'จังหวัด' })
  @IsString()
  @IsNotEmpty()
  province: string;

  @ApiProperty({ description: 'รหัสไปรษณีย์' })
  @IsString()
  @IsNotEmpty()
  @Length(5, 5)
  @Matches(/^[0-9]{5}$/, { message: 'รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก' })
  postalCode: string;

  @ApiPropertyOptional({ description: 'ตั้งเป็นที่อยู่หลัก' })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @ApiPropertyOptional({ description: 'ป้ายชื่อที่อยู่ (เช่น บ้าน, ที่ทำงาน)' })
  @IsString()
  @IsOptional()
  label?: string;
}

