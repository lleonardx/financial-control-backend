import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';

type AuthRequest = Request & {
  user: {
    userId: string;
    email: string;
  };
};

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiQuery({
    name: 'month',
    required: false,
    example: '2026-04',
    description: 'Mês no formato YYYY-MM'
  })
  getSummary(@Req() req: AuthRequest, @Query('month') month?: string) {
    return this.dashboardService.getSummary(req.user.userId, month);
  }
}