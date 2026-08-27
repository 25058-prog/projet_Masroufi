import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DebtStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateDebtDto } from './dto/create-debt.dto';
import { UpdateDebtDto } from './dto/update-debt.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';

@Injectable()
export class DebtsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, direction?: 'owed_to_me' | 'i_owe') {
    return this.prisma.debt.findMany({
      where: { userId, ...(direction && { direction }) },
      orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
    });
  }

  async findOneOrFail(userId: string, id: string) {
    const debt = await this.prisma.debt.findUnique({ where: { id } });
    if (!debt) throw new NotFoundException('Debt not found');
    if (debt.userId !== userId) throw new ForbiddenException('Access denied');
    return debt;
  }

  async create(userId: string, dto: CreateDebtDto) {
    return this.prisma.debt.create({
      data: {
        userId,
        personName: dto.personName,
        direction: dto.direction,
        amount: dto.amount,
        currency: dto.currency ?? 'MRU',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        notes: dto.notes,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateDebtDto) {
    await this.findOneOrFail(userId, id);
    return this.prisma.debt.update({
      where: { id },
      data: { ...dto, dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOneOrFail(userId, id);
    await this.prisma.debt.delete({ where: { id } });
    return { success: true };
  }

  async recordPayment(userId: string, id: string, dto: RecordPaymentDto) {
    const debt = await this.findOneOrFail(userId, id);
    const newPaid = Number(debt.paidAmount) + dto.amount;
    if (newPaid > Number(debt.amount)) {
      throw new BadRequestException('Payment exceeds remaining debt amount');
    }

    const status: DebtStatus =
      newPaid >= Number(debt.amount) ? 'paid' : newPaid > 0 ? 'partially_paid' : 'pending';

    return this.prisma.debt.update({
      where: { id },
      data: { paidAmount: newPaid, status },
    });
  }
}
