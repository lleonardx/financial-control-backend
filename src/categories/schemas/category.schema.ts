import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { CategoryType } from '../enums/category-type.enum';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({
  timestamps: true,
  collection: 'categories'
})
export class Category {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  })
  userId: Types.ObjectId;

  @Prop({
    required: true,
    trim: true
  })
  name: string;

  @Prop({
    type: String,
    enum: CategoryType,
    required: true
  })
  type: CategoryType;

  @Prop({
    required: false,
    default: '#1976d2'
  })
  color: string;

  @Prop({
    required: false,
    default: 'Category'
  })
  icon: string;

  @Prop({
    default: false
  })
  isDefault: boolean;

  @Prop({
    default: true
  })
  isActive: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index(
  {
    userId: 1,
    name: 1,
    type: 1
  },
  {
    unique: true
  }
);