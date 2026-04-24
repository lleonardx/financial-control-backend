import {
Body,
Controller,
Delete,
Get,
Param,
Patch,
Post,
Req,
UseGuards
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { ApiTags } from '@nestjs/swagger';

type AuthRequest = Request & {
user: {
    userId: string;
    email: string;
};
};

@ApiTags('Accounts')
@UseGuards(JwtAuthGuard)
@Controller('accounts')
export class AccountsController {
constructor(private readonly accountsService: AccountsService) {}

    @Post()
    create(@Req() req: AuthRequest, @Body() dto: CreateAccountDto) {
      return this.accountsService.create(req.user.userId, dto);
    }
  
    @Get()
    findAll(@Req() req: AuthRequest) {
      return this.accountsService.findAll(req.user.userId);
    }
  
    @Get(':id')
    findOne(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.accountsService.findOne(req.user.userId, id);
    }
  
    @Patch(':id')
    update(
      @Req() req: AuthRequest,
      @Param('id') id: string,
      @Body() dto: UpdateAccountDto
    ) {
      return this.accountsService.update(req.user.userId, id, dto);
    }
  
    @Delete(':id')
    remove(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.accountsService.remove(req.user.userId, id);
    }
  }