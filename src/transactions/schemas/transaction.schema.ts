import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

import { TransactionStatus } from '../enums/transaction-status.enum';
import { TransactionType } from '../enums/transaction-type.enum';

export type TransactionDocument = HydratedDocument<Transaction>;

@Schema({
  timestamps: true,
  collection: 'transactions'
})
export class Transaction {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Account', required: true, index: true })
  accountId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Types.ObjectId;

  @Prop({ type: String, enum: TransactionType, required: true })
  type: TransactionType;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ type: Number, required: true, min: 0 })
  amount: number;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({
    type: String,
    enum: TransactionStatus,
    default: TransactionStatus.PAID
  })
  status: TransactionStatus;

  @Prop({ required: false, trim: true })
  paymentMethod?: string;

  @Prop({ required: false, trim: true })
  notes?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);

TransactionSchema.index({ userId: 1, date: -1 });
TransactionSchema.index({ userId: 1, type: 1, date: -1 });