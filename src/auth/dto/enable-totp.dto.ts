import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EnableTotpDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'secret-from-qr-code' })
  @IsString()
  secret: string;
}


