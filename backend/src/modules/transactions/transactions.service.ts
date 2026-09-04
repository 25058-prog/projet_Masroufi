import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TransactionType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { QueryTransactionDto } from './dto/query-transaction.dto';

function balanceDelta(type: TransactionType, amount: Prisma.Decimal | number): number {
  const value = Number(amount);
  if (type === 'income') return value;
  if (type === 'expense') return -value;
  return 0;
}

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, query: QueryTransactionDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where: Prisma.TransactionWhereInput = {
      userId,
      ...(query.walletId && { walletId: query.walletId }),
      ...(query.categoryId && { categoryId: query.categoryId }),
      ...(query.type && { type: query.type }),
      ...(query.search && {
        description: { contains: query.search, mode: 'insensitive' },
      }),
      ...(query.dateFrom || query.dateTo
        ? {
            occurredAt: {
              ...(query.dateFrom && { gte: new Date(query.dateFrom) }),
              ...(query.dateTo && { lte: new Date(query.dateTo) }),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: { category: true, wallet: true },
        orderBy: { [query.sortBy ?? 'occurredAt']: query.sortOrder ?? 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOneOrFail(userId: string, id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: { category: true, wallet: true },
    });
    if (!transaction) throw new NotFoundException('Transaction not found');
    if (transaction.userId !== userId) throw new ForbiddenException('Access denied');
    return transaction;
  }

  private async assertWalletOwnership(userId: string, walletId: string) {
    const wallet = await this.prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) throw new NotFoundException('Wallet not found');
    if (wallet.userId !== userId) throw new ForbiddenException('Access denied');
    return wallet;
  }

  async create(userId: string, dto: CreateTransactionDto) {
    const wallet = await this.assertWalletOwnership(userId, dto.walletId);

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!category || (!category.isDefault && category.userId !== userId)) {
        throw new BadRequestException('Invalid category');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          userId,
          walletId: dto.walletId,
          categoryId: dto.categoryId,
          type: dto.type,
          amount: dto.amount,
          currency: wallet.currency,
          description: dto.description,
          location: dto.location,
          counterpartyName: dto.counterpartyName,
          counterpartyPhone: dto.counterpartyPhone,
          sourceApp: dto.sourceApp,
          occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : new Date(),
        },
        include: { category: true, wallet: true },
      });

      await tx.wallet.update({
        where: { id: dto.walletId },
        data: { balance: { increment: balanceDelta(dto.type, dto.amount) } },
      });

      return transaction;
    });
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    const existing = await this.findOneOrFail(userId, id);
    if (existing.type === 'transfer') {
      throw new BadRequestException('Transfers cannot be edited; delete and recreate instead');
    }

    const nextWalletId = dto.walletId ?? existing.walletId;
    const nextType = dto.type ?? existing.type;
    const nextAmount = dto.amount ?? Number(existing.amount);

    if (dto.walletId) {
      await this.assertWalletOwnership(userId, dto.walletId);
    }

    return this.prisma.$transaction(async (tx) => {
      // Reverse the original effect on the original wallet.
      await tx.wallet.update({
        where: { id: existing.walletId },
        data: { balance: { increment: -balanceDelta(existing.type, existing.amount) } },
      });

      const updated = await tx.transaction.update({
        where: { id },
        data: {
          walletId: nextWalletId,
          categoryId: dto.categoryId ?? existing.categoryId,
          type: nextType,
          amount: nextAmount,
          description: dto.description ?? existing.description,
          location: dto.location ?? existing.location,
          counterpartyName: dto.counterpartyName ?? existing.counterpartyName,
          counterpartyPhone: dto.counterpartyPhone ?? existing.counterpartyPhone,
          sourceApp: dto.sourceApp ?? existing.sourceApp,
          occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : existing.occurredAt,
        },
        include: { category: true, wallet: true },
      });

      // Apply the new effect on the (possibly new) wallet.
      await tx.wallet.update({
        where: { id: nextWalletId },
        data: { balance: { increment: balanceDelta(nextType, nextAmount) } },
      });

      return updated;
    });
  }

  async remove(userId: string, id: string) {
    const existing = await this.findOneOrFail(userId, id);
    if (existing.type === 'transfer') {
      throw new BadRequestException('Transfers cannot be deleted individually');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.wallet.update({
        where: { id: existing.walletId },
        data: { balance: { increment: -balanceDelta(existing.type, existing.amount) } },
      });
      await tx.transaction.delete({ where: { id } });
      return { success: true };
    });
  }
}
