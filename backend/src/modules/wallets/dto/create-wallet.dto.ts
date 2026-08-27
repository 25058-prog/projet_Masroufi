import { IsEnum, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { Currency, WalletType } from '@prisma/client';

export class CreateWalletDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsEnum(WalletType)
  type!: WalletType;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @IsOptional()
  @IsNumber()
  @Min(0)
  balance?: number;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  icon?: string;
}
