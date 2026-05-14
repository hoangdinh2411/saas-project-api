import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { ROLES } from '../../../common/enum/enums';

export class AuthDto {
  @IsEmail()
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: () => 'string',
    default: 'email@gmail.com',
    description: 'Email of user',
  })
  @Matches(/\S/, { message: 'Email cannot be empty or whitespace only' })
  email: string = '';

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: () => 'string',
    default: 'password',
    description: 'Password for the account',
  })
  @Matches(/\S/, { message: 'Password cannot be empty or whitespace only' })
  password: string = '';
}

export class SignUpDto extends AuthDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: () => 'string',
    default: 'display_name',
    description: 'Confirm password ',
  })
  @Matches(/\S/, {
    message: 'Confirm password  cannot be empty or whitespace only',
  })
  confirm_password: string = '';

  @IsOptional()
  @IsEnum(ROLES)
  type: ROLES | null;
}
