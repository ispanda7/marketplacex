import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsObject } from 'class-validator';

export class SocialLoginDto {
  @ApiProperty({ example: 'google' })
  @IsString()
  provider: string;

  @ApiProperty()
  @IsObject()
  profile: any;
}

