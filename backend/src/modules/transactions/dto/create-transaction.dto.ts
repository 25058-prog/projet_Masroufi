import {
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateTransactionDto {
  @IsUUID()
  walletId!: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsIn(['income', 'expense'])
  type!: 'income' | 'expense';

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  counterpartyName?: string;

  @IsOptional()
  @IsString()
  counterpartyPhone?: string;

  @IsOptional()
  @IsString()
  sourceApp?: string;

  @IsOptional()
  @IsDateString()
  occurredAt?: string;
}
