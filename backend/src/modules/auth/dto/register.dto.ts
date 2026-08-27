import { IsEmail, IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Currency, Language } from '@prisma/client';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsOptional()
  @Matches(/^\+?[0-9]{6,15}$/, { message: 'phone must be a valid phone number' })
  phone?: string;

  @Matches(/^\d{4}$/, { message: 'password must be exactly 4 digits' })
  password!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(50)
  firstName!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(50)
  lastName!: string;

  @IsOptional()
  @IsEnum(Language)
  language?: Language;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;
}
