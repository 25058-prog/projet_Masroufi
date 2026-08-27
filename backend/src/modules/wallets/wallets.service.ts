import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { TransferDto } from './dto/transfer.dto';

@Injectable()
export class WalletsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.wallet.findMany({
      where: { userId, isArchived: false },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOneOrFail(userId: string, id: string) {
    const wallet = await this.prisma.wallet.findUnique({ where: { id } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    if (wallet.userId !== userId) throw new ForbiddenException('Access denied');
    return wallet;
  }

  async create(userId: string, dto: CreateWalletDto) {
    return this.prisma.wallet.create({
      data: {
        userId,
        name: dto.name,
        type: dto.type,
        currency: dto.currency ?? 'MRU',
        balance: dto.balance ?? 0,
        color: dto.color,
        icon: dto.icon,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateWalletDto) {
    await this.findOneOrFail(userId, id);
    return this.prisma.wallet.update({ where: { id }, data: dto });
  }

  async remove(userId: string, id: string) {
    await this.findOneOrFail(userId, id);
    await this.prisma.wallet.update({ where: { id }, data: { isArchived: true } });
    return { success: true };
  }

  async transfer(userId: string, dto: TransferDto) {
    if (dto.fromWalletId === dto.toWalletId) {
      throw new BadRequestException('Source and destination wallets must differ');
    }

    const [fromWallet, toWallet] = await Promise.all([
      this.findOneOrFail(userId, dto.fromWalletId),
      this.findOneOrFail(userId, dto.toWalletId),
    ]);

    if (Number(fromWallet.balance) < dto.amount) {
      throw new BadRequestException('Insufficient balance in source wallet');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedFrom = await tx.wallet.update({
        where: { id: fromWallet.id },
        data: { balance: { decrement: dto.amount } },
      });
      const updatedTo = await tx.wallet.update({
        where: { id: toWallet.id },
        data: { balance: { increment: dto.amount } },
      });
      const transaction = await tx.transaction.create({
        data: {
          userId,
          walletId: fromWallet.id,
          toWalletId: toWallet.id,
          type: 'transfer',
          amount: dto.amount,
          currency: fromWallet.currency,
          description: dto.description,
          occurredAt: new Date(),
        },
      });

      return { transaction, fromWallet: updatedFrom, toWallet: updatedTo };
    });
  }
}
