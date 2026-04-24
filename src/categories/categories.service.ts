import {
    ConflictException,
    Injectable,
    NotFoundException
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { Model, Types } from 'mongoose';
  
  import { CreateCategoryDto } from './dto/create-category.dto';
  import { UpdateCategoryDto } from './dto/update-category.dto';
  import { CategoryType } from './enums/category-type.enum';
  import { Category, CategoryDocument } from './schemas/category.schema';
  
  @Injectable()
  export class CategoriesService {
    constructor(
      @InjectModel(Category.name)
      private readonly categoryModel: Model<CategoryDocument>
    ) {}
  
    async create(userId: string, dto: CreateCategoryDto) {
      const normalizedName = dto.name.trim();
  
      const exists = await this.categoryModel
        .findOne({
          userId: new Types.ObjectId(userId),
          name: normalizedName,
          type: dto.type
        })
        .exec();
  
      if (exists) {
        throw new ConflictException('Já existe uma categoria com esse nome e tipo');
      }
  
      return this.categoryModel.create({
        userId: new Types.ObjectId(userId),
        name: normalizedName,
        type: dto.type,
        color: dto.color ?? '#1976d2',
        icon: dto.icon ?? 'Category',
        isDefault: false,
        isActive: true
      });
    }
  
    async findAll(userId: string, type?: CategoryType) {
      const filter: Record<string, unknown> = {
        userId: new Types.ObjectId(userId),
        isActive: true
      };
  
      if (type) {
        filter.type = type;
      }
  
      return this.categoryModel
        .find(filter)
        .sort({
          type: 1,
          name: 1
        })
        .exec();
    }
  
    async findOne(userId: string, categoryId: string) {
      const category = await this.categoryModel
        .findOne({
          _id: new Types.ObjectId(categoryId),
          userId: new Types.ObjectId(userId),
          isActive: true
        })
        .exec();
  
      if (!category) {
        throw new NotFoundException('Categoria não encontrada');
      }
  
      return category;
    }
  
    async update(userId: string, categoryId: string, dto: UpdateCategoryDto) {
      await this.findOne(userId, categoryId);
  
      const updateData: Partial<Category> = {};
  
      if (dto.name !== undefined) {
        updateData.name = dto.name.trim();
      }
  
      if (dto.type !== undefined) {
        updateData.type = dto.type;
      }
  
      if (dto.color !== undefined) {
        updateData.color = dto.color;
      }
  
      if (dto.icon !== undefined) {
        updateData.icon = dto.icon;
      }
  
      return this.categoryModel
        .findOneAndUpdate(
          {
            _id: new Types.ObjectId(categoryId),
            userId: new Types.ObjectId(userId)
          },
          {
            $set: updateData
          },
          {
            new: true
          }
        )
        .exec();
    }
  
    async remove(userId: string, categoryId: string) {
      await this.findOne(userId, categoryId);
  
      await this.categoryModel
        .updateOne(
          {
            _id: new Types.ObjectId(categoryId),
            userId: new Types.ObjectId(userId)
          },
          {
            $set: {
              isActive: false
            }
          }
        )
        .exec();
  
      return {
        message: 'Categoria removida com sucesso'
      };
    }
  }