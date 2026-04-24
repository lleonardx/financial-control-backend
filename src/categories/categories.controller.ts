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
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryType } from './enums/category-type.enum';

type AuthRequest = Request & {
user: {
    userId: string;
    email: string;
};
};
  
@ApiTags('Categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}
  
    @Post()
    create(@Req() req: AuthRequest, @Body() dto: CreateCategoryDto) {
      return this.categoriesService.create(req.user.userId, dto);
    }
  
    @Get()
    @ApiQuery({
      name: 'type',
      required: false,
      enum: CategoryType
    })
    findAll(@Req() req: AuthRequest, @Query('type') type?: CategoryType) {
      return this.categoriesService.findAll(req.user.userId, type);
    }
  
    @Get(':id')
    findOne(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.categoriesService.findOne(req.user.userId, id);
    }
  
    @Patch(':id')
    update(
      @Req() req: AuthRequest,
      @Param('id') id: string,
      @Body() dto: UpdateCategoryDto
    ) {
      return this.categoriesService.update(req.user.userId, id, dto);
    }
  
    @Delete(':id')
    remove(@Req() req: AuthRequest, @Param('id') id: string) {
      return this.categoriesService.remove(req.user.userId, id);
    }
  }