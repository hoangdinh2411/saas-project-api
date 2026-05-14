import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ImageDto } from '../../../common/base/base.dto';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    type: () => 'string',
    default: 'facebook',
    description: 'facebook',
  })
  facebook: string = '';

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: () => 'string',
    default: 'youtube',
    description: 'youtube',
  })
  youtube: string = '';

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: () => 'string',
    default: 'instagram',
    description: 'instagram',
  })
  instagram: string = '';

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: () => 'string',
    default: 'linkedin',
    description: 'linkedin',
  })
  linkedin: string = '';

  @IsString()
  @IsOptional()
  @ApiProperty({
    type: () => 'string',
    default: 'description',
    description: 'description',
  })
  description: string = '';

  @Type(() => ImageDto)
  @IsOptional()
  @ApiProperty({
    type: () => 'object',
    default: {
      url: 'string',
      public_id: 'string',
      file_name: 'string',
    },
    description: 'Uploaded image',
  })
  avatar: ImageDto;
}
