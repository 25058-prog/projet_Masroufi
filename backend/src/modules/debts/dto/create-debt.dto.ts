import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { Currency, DebtDirection } from '@prisma/client';

export class CreateDebtDto {
  @IsString()
  @MinLength(1)
  personName!: string;

  @IsEnum(DebtDirection)
  direction!: DebtDirection;

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
