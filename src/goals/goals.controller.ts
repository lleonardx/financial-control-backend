import {
Body,
Controller,
Delete,
Get,
Param,
Patch,
Post,
Query,
Req,
UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { GoalStatus } from './enums/goal-status.enum';
import { GoalsService } from './goals.service';

type AuthRequest = Request & {
user: {
    userId: string;
    email: string;
};
};
  
@ApiTags('Goals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('goals')
export class GoalsController {
constructor(private readonly goalsService: GoalsService) {}
  
    @Post()
    create(@Req() req: AuthRequest, @Body() dto: CreateGoalDto) {
      return this.goalsService.create(req.user.userId, dto);
    }
  
    @Get()
    @ApiQuery({ name: 'status', required: false, enum: GoalStatus })
    findAll(@Req() req: AuthRequest, @Query('status') status?: GoalStatus) {
      return this.goalsService.findAll(req.user.userId, status);
    }
  
    @Get(':id')
    findOne(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.goalsService.findOne(req.user.userId, id);
    }
  
    @Patch(':id')
    update(
      @Req() req: AuthRequest,
      @Param('id') id: string,
      @Body() dto: UpdateGoalDto
    ) {
      return this.goalsService.update(req.user.userId, id, dto);
    }
  
    @Delete(':id')
    remove(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.goalsService.remove(req.user.userId, id);
    }
  }