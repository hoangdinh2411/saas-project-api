import {
  ArrayNotEmpty,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { ORG_STATUS } from '../../../common/enum/enums';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class SniCodeDto {
  @IsString()
  @IsNotEmpty()
  code: string;
  @IsString()
  @IsNotEmpty()
  name: string;
}

class AddressDto {
  @IsString()
  @IsNotEmpty()
  postal_address: string;
  @IsString()
  @IsNotEmpty()
  postal_code: string;
  @IsString()
  @IsNotEmpty()
  city: string;
  @IsString()
  @IsNotEmpty()
  country: string;
}
export class CreateOrganizationDto {
  @IsIn([ORG_STATUS.ACTIVE], {
    message: `status must be ${ORG_STATUS.ACTIVE}`,
  })
  @ApiProperty({
    type: () => 'string',
    example: ORG_STATUS.ACTIVE,
    description: 'The organization status',
  })
  status: ORG_STATUS;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    example: 'Acme AB',
    description: 'The name of the organization',
  })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: () => 'string',
    example: '1234567890',
    description: 'The organization number (org_number) of the organization',
  })
  org_number: string;

  @IsString()
  @ApiProperty({
    type: () => 'string',
    example: '+46123456789',
    description: 'The phone number of the organization',
  })
  phone_number?: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: () => 'string',
    example: '2020-01-01',
    description: 'The date when the organization was registered',
  })
  registered_date: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SniCodeDto)
  @ApiProperty({
    type: () => [SniCodeDto],
    example: [
      { code: '62.010', name: 'Dataprogrammering' },
      { code: '62.020', name: 'Datakonsultverksamhet' },
    ],
    description: 'The SNI codes associated with the organization',
  })
  sni_codes: SniCodeDto[];

  @ValidateNested()
  @Type(() => AddressDto)
  @ApiProperty({
    type: () => AddressDto,
    example: {
      postal_address: '123 Main St',
      postal_code: '12345',
      city: 'Anytown',
      country: 'Sweden',
    },
    description: 'The address of the organization',
  })
  address: AddressDto;

  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  @ApiProperty({
    type: () => [String],
    example: [
      '06ac1ba0-4f15-45f8-a993-8311c9d6b721',
      '07f80938-b1a7-4fa8-a38a-37add9540565',
    ],
    description: 'The category IDs associated with the organization',
  })
  categories: string[];
}
