import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

function defaultRange(fromStr?: string, toStr?: string) {
  const now = new Date();
  const from = fromStr ? new Date(fromStr) : new Date(now.getFullYear(), now.getMonth(), 1);
  const to = toStr ? new Date(toStr) : new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return { from, to };
}

@Injectable()
export class StatisticsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(userId: string, fromStr?: string, toStr?: string) {
    const { from, to } = defaultRange(fromStr, toStr);

    const [incomeAgg, expenseAgg, wallets] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { userId, type: 'income', occurredAt: { gte: from, lt: to } },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { userId, type: 'expense', occurredAt: { gte: from, lt: to } },
        _sum: { amount: true },
      }),
      this.prisma.wallet.findMany({ where: { userId, isArchived: false } }),
    ]);

    const income = Number(incomeAgg._sum.amount ?? 0);
    const expense = Number(expenseAgg._sum.amount ?? 0);
    const totalBalance = wallets.reduce((sum, w) => sum + Number(w.balance), 0);

    return {
      period: { from, to },
      income,
      expense,
      savings: income - expense,
      totalBalance,
    };
  }

  async byCategory(userId: string, type: 'income' | 'expense', fromStr?: string, toStr?: string) {
    const { from, to } = defaultRange(fromStr, toStr);

    const grouped = await this.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, type, occurredAt: { gte: from, lt: to } },
      _sum: { amount: true },
    });

    const categoryIds = grouped.map((g) => g.categoryId).filter((id): id is string => !!id);
    const categories = await this.prisma.category.findMany({ where: { id: { in: categoryIds } } });
    const categoryMap = new Map(categories.map((c) => [c.id, c]));

    const total = grouped.reduce((sum, g) => sum + Number(g._sum.amount ?? 0), 0);

    return grouped
      .map((g) => {
        const amount = Number(g._sum.amount ?? 0);
        const category = g.categoryId ? categoryMap.get(g.categoryId) : undefined;
        return {
          categoryId: g.categoryId,
          categoryName: category?.name ?? 'other',
          icon: category?.icon,
          color: category?.color,
          amount,
          percent: total > 0 ? Math.round((amount / total) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }

  async evolution(userId: string, months = 6) {
    const now = new Date();
    const results = [];

    for (let i = months - 1; i >= 0; i--) {
      const from = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const to = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const [incomeAgg, expenseAgg] = await Promise.all([
        this.prisma.transaction.aggregate({
          where: { userId, type: 'income', occurredAt: { gte: from, lt: to } },
          _sum: { amount: true },
        }),
        this.prisma.transaction.aggregate({
          where: { userId, type: 'expense', occurredAt: { gte: from, lt: to } },
          _sum: { amount: true },
        }),
      ]);

      results.push({
        month: from.getMonth() + 1,
        year: from.getFullYear(),
        income: Number(incomeAgg._sum.amount ?? 0),
        expense: Number(expenseAgg._sum.amount ?? 0),
      });
    }

    return results;
  }

  async comparePeriods(
    userId: string,
    periodAFrom: string,
    periodATo: string,
    periodBFrom: string,
    periodBTo: string,
  ) {
    const [a, b] = await Promise.all([
      this.byCategory(userId, 'expense', periodAFrom, periodATo),
      this.byCategory(userId, 'expense', periodBFrom, periodBTo),
    ]);

    const aMap = new Map(a.map((c) => [c.categoryId ?? 'other', c.amount]));
    const bMap = new Map(b.map((c) => [c.categoryId ?? 'other', c.amount]));
    const allCategoryIds = new Set([...aMap.keys(), ...bMap.keys()]);

    return Array.from(allCategoryIds).map((categoryId) => {
      const amountA = aMap.get(categoryId) ?? 0;
      const amountB = bMap.get(categoryId) ?? 0;
      const category = a.find((c) => c.categoryId === categoryId) ?? b.find((c) => c.categoryId === categoryId);
      const changePercent = amountA > 0 ? Math.round(((amountB - amountA) / amountA) * 100) : amountB > 0 ? 100 : 0;

      return {
        categoryId,
        categoryName: category?.categoryName ?? 'other',
        icon: category?.icon,
        periodA: amountA,
        periodB: amountB,
        changePercent,
      };
    });
  }
}
