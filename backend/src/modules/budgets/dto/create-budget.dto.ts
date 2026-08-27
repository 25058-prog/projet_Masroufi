import { IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { Currency } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class CreateBudgetDto {
  @IsString()
  categoryId!: string;

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @IsInt()
  @Min(1)
  @Max(12)
  month!: number;

  @IsInt()
  @Min(2000)
  year!: number;
}
