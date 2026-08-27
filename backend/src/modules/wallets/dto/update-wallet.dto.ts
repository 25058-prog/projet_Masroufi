import { PartialType, OmitType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateWalletDto } from './create-wallet.dto';

export class UpdateWalletDto extends PartialType(OmitType(CreateWalletDto, ['balance'] as const)) {
  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;
}
