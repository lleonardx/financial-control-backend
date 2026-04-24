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
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionStatus } from './enums/transaction-status.enum';
import { TransactionType } from './enums/transaction-type.enum';
import { TransactionsService } from './transactions.service';

type AuthRequest = Request & {
user: {
    userId: string;
    email: string;
};
};
  
@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
    constructor(private readonly transactionsService: TransactionsService) {}
  
    @Post()
    create(@Req() req: AuthRequest, @Body() dto: CreateTransactionDto) {
      return this.transactionsService.create(req.user.userId, dto);
    }
  
    @Get()
    @ApiQuery({ name: 'type', required: false, enum: TransactionType })
    @ApiQuery({ name: 'status', required: false, enum: TransactionStatus })
    @ApiQuery({ name: 'accountId', required: false })
    @ApiQuery({ name: 'categoryId', required: false })
    @ApiQuery({ name: 'startDate', required: false, example: '2026-04-01' })
    @ApiQuery({ name: 'endDate', required: false, example: '2026-04-30' })
    findAll(
      @Req() req: AuthRequest,
      @Query('type') type?: TransactionType,
      @Query('status') status?: TransactionStatus,
      @Query('accountId') accountId?: string,
      @Query('categoryId') categoryId?: string,
      @Query('startDate') startDate?: string,
      @Query('endDate') endDate?: string
    ) {
      return this.transactionsService.findAll(req.user.userId, {
        type,
        status,
        accountId,
        categoryId,
        startDate,
        endDate
      });
    }
  
    @Get(':id')
    findOne(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.transactionsService.findOne(req.user.userId, id);
    }
  
    @Patch(':id')
    update(
      @Req() req: AuthRequest,
      @Param('id') id: string,
      @Body() dto: UpdateTransactionDto
    ) {
      return this.transactionsService.update(req.user.userId, id, dto);
    }
  
    @Delete(':id')
    remove(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.transactionsService.remove(req.user.userId, id);
    }
}