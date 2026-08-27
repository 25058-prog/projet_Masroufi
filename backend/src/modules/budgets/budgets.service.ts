import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, month: number, year: number) {
    const budgets = await this.prisma.budget.findMany({
      where: { userId, month, year },
      include: { category: true },
    });

    const periodStart = new Date(year, month - 1, 1);
    const periodEnd = new Date(year, month, 1);

    return Promise.all(
      budgets.map(async (budget) => {
        const spentAgg = await this.prisma.transaction.aggregate({
          where: {
            userId,
            categoryId: budget.categoryId,
            type: 'expense',
            occurredAt: { gte: periodStart, lt: periodEnd },
          },
          _sum: { amount: true },
        });
        const spent = Number(spentAgg._sum.amount ?? 0);
        const limit = Number(budget.amount);
        return {
          ...budget,
          spent,
          remaining: limit - spent,
          percentUsed: limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0,
        };
      }),
    );
  }

  async findOneOrFail(userId: string, id: string) {
    const budget = await this.prisma.budget.findUnique({ where: { id } });
    if (!budget) throw new NotFoundException('Budget not found');
    if (budget.userId !== userId) throw new ForbiddenException('Access denied');
    return budget;
  }

  async create(userId: string, dto: CreateBudgetDto) {
    const existing = await this.prisma.budget.findUnique({
      where: {
        userId_categoryId_month_year: {
          userId,
          categoryId: dto.categoryId,
          month: dto.month,
          year: dto.year,
        },
      },
    });
    if (existing) {
      throw new ConflictException('A budget for this category and period already exists');
    }

    return this.prisma.budget.create({
      data: { ...dto, userId, currency: dto.currency ?? 'MRU' },
      include: { category: true },
    });
  }

  async update(userId: string, id: string, dto: UpdateBudgetDto) {
    await this.findOneOrFail(userId, id);
    return this.prisma.budget.update({ where: { id }, data: dto, include: { category: true } });
  }

  async remove(userId: string, id: string) {
    await this.findOneOrFail(userId, id);
    await this.prisma.budget.delete({ where: { id } });
    return { success: true };
  }
}
