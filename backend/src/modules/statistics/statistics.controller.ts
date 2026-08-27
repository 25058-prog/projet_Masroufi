import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { StatisticsService } from './statistics.service';

@UseGuards(JwtAuthGuard)
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('summary')
  summary(
    @CurrentUser() user: AuthenticatedUser,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.statisticsService.summary(user.userId, from, to);
  }

  @Get('by-category')
  byCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Query('type') type: 'income' | 'expense' = 'expense',
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.statisticsService.byCategory(user.userId, type, from, to);
  }

  @Get('evolution')
  evolution(@CurrentUser() user: AuthenticatedUser, @Query('months') months?: string) {
    return this.statisticsService.evolution(user.userId, months ? Number(months) : 6);
  }

  @Get('comparison')
  comparison(
    @CurrentUser() user: AuthenticatedUser,
    @Query('periodAFrom') periodAFrom: string,
    @Query('periodATo') periodATo: string,
    @Query('periodBFrom') periodBFrom: string,
    @Query('periodBTo') periodBTo: string,
  ) {
    return this.statisticsService.comparePeriods(
      user.userId,
      periodAFrom,
      periodATo,
      periodBFrom,
      periodBTo,
    );
  }
}
