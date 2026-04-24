import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { GoalStatus } from '../enums/goal-status.enum';

export type GoalDocument = HydratedDocument<Goal>;

@Schema({
  timestamps: true,
  collection: 'goals'
})
export class Goal {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: Number, required: true, min: 0 })
  targetAmount: number;

  @Prop({ type: Number, default: 0, min: 0 })
  currentAmount: number;

  @Prop({ type: Date, required: false })
  deadline?: Date;

  @Prop({
    type: String,
    enum: GoalStatus,
    default: GoalStatus.ACTIVE
  })
  status: GoalStatus;

  @Prop({ default: true })
  isActive: boolean;
}

export const GoalSchema = SchemaFactory.createForClass(Goal);

GoalSchema.index({ userId: 1, status: 1 });