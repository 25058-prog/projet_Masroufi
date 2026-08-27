import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateSavingsGoalDto } from './dto/create-savings-goal.dto';
import { UpdateSavingsGoalDto } from './dto/update-savings-goal.dto';
import { ContributeDto } from './dto/contribute.dto';

@Injectable()
export class SavingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneOrFail(userId: string, id: string) {
    const goal = await this.prisma.savingsGoal.findUnique({
      where: { id },
      include: { contributions: { orderBy: { createdAt: 'desc' } } },
    });
    if (!goal) throw new NotFoundException('Savings goal not found');
    if (goal.userId !== userId) throw new ForbiddenException('Access denied');
    return goal;
  }

  async create(userId: string, dto: CreateSavingsGoalDto) {
    return this.prisma.savingsGoal.create({
      data: {
        userId,
        name: dto.name,
        icon: dto.icon,
        targetAmount: dto.targetAmount,
        currency: dto.currency ?? 'MRU',
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateSavingsGoalDto) {
    await this.findOneOrFail(userId, id);
    return this.prisma.savingsGoal.update({
      where: { id },
      data: {
        ...dto,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOneOrFail(userId, id);
    await this.prisma.savingsGoal.delete({ where: { id } });
    return { success: true };
  }

  async contribute(userId: string, id: string, dto: ContributeDto) {
    const goal = await this.findOneOrFail(userId, id);

    return this.prisma.$transaction(async (tx) => {
      await tx.savingsContribution.create({
        data: { savingsGoalId: id, amount: dto.amount, note: dto.note },
      });

      const newAmount = Number(goal.currentAmount) + dto.amount;
      const isCompleted = newAmount >= Number(goal.targetAmount);

      return tx.savingsGoal.update({
        where: { id },
        data: { currentAmount: newAmount, isCompleted },
        include: { contributions: { orderBy: { createdAt: 'desc' } } },
      });
    });
  }
}
