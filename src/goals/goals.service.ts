import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { GoalStatus } from './enums/goal-status.enum';
import { Goal, GoalDocument } from './schemas/goal.schema';

@Injectable()
export class GoalsService {
  constructor(
    @InjectModel(Goal.name)
    private readonly goalModel: Model<GoalDocument>
  ) {}

  async create(userId: string, dto: CreateGoalDto) {
    return this.goalModel.create({
      userId: new Types.ObjectId(userId),
      name: dto.name.trim(),
      targetAmount: dto.targetAmount,
      currentAmount: dto.currentAmount ?? 0,
      deadline: dto.deadline ? new Date(dto.deadline) : undefined,
      status: GoalStatus.ACTIVE,
      isActive: true
    });
  }

  async findAll(userId: string, status?: GoalStatus) {
    const filter: Record<string, unknown> = {
      userId: new Types.ObjectId(userId),
      isActive: true
    };

    if (status) filter.status = status;

    return this.goalModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(userId: string, goalId: string) {
    const goal = await this.goalModel
      .findOne({
        _id: new Types.ObjectId(goalId),
        userId: new Types.ObjectId(userId),
        isActive: true
      })
      .exec();

    if (!goal) {
      throw new NotFoundException('Meta não encontrada');
    }

    return goal;
  }

  async update(userId: string, goalId: string, dto: UpdateGoalDto) {
    await this.findOne(userId, goalId);

    const updateData: Record<string, unknown> = {};

    if (dto.name !== undefined) updateData.name = dto.name.trim();
    if (dto.targetAmount !== undefined) updateData.targetAmount = dto.targetAmount;
    if (dto.currentAmount !== undefined) updateData.currentAmount = dto.currentAmount;
    if (dto.deadline !== undefined) updateData.deadline = new Date(dto.deadline);
    if (dto.status !== undefined) updateData.status = dto.status;

    return this.goalModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(goalId),
          userId: new Types.ObjectId(userId)
        },
        { $set: updateData },
        { new: true }
      )
      .exec();
  }

  async remove(userId: string, goalId: string) {
    await this.findOne(userId, goalId);

    await this.goalModel.updateOne(
      {
        _id: new Types.ObjectId(goalId),
        userId: new Types.ObjectId(userId)
      },
      {
        $set: {
          isActive: false
        }
      }
    );

    return {
      message: 'Meta removida com sucesso'
    };
  }
}