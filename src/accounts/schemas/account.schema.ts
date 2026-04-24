import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { AccountType } from '../enums/account-type.enum';

export type AccountDocument = HydratedDocument<Account>;

@Schema({
  timestamps: true,
  collection: 'accounts'
})
export class Account {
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
    enum: AccountType,
    required: true
  })
  type: AccountType;

  @Prop({
    type: Number,
    default: 0
  })
  initialBalance: number;

  @Prop({
    type: Number,
    default: 0
  })
  currentBalance: number;

  @Prop({
    default: true
  })
  isActive: boolean;
}

export const AccountSchema = SchemaFactory.createForClass(Account);

AccountSchema.index({ userId: 1, name: 1 }, { unique: true });