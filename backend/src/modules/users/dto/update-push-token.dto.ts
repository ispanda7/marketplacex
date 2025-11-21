import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UpdatePushTokenDto {
  @ApiProperty({ example: 'ios' })
  @IsString()
  platform: string;

  @ApiProperty()
  @IsString()
  pushToken: string;
}

