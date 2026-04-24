import {
    ConflictException,
    Injectable,
    NotFoundException
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { Model, Types } from 'mongoose';
  
  import { CreateAccountDto } from './dto/create-account.dto';
  import { UpdateAccountDto } from './dto/update-account.dto';
  import { Account, AccountDocument } from './schemas/account.schema';
  
  @Injectable()
  export class AccountsService {
    constructor(
      @InjectModel(Account.name)
      private readonly accountModel: Model<AccountDocument>
    ) {}
  
    async create(userId: string, dto: CreateAccountDto) {
      const normalizedName = dto.name.trim();
  
      const exists = await this.accountModel
        .findOne({
          userId: new Types.ObjectId(userId),
          name: normalizedName
        })
        .exec();
  
      if (exists) {
        throw new ConflictException('Já existe uma conta com esse nome');
      }
  
      const initialBalance = dto.initialBalance ?? 0;
  
      const account = await this.accountModel.create({
        userId: new Types.ObjectId(userId),
        name: normalizedName,
        type: dto.type,
        initialBalance,
        currentBalance: initialBalance,
        isActive: true
      });
  
      return account;
    }
  
    async findAll(userId: string) {
      return this.accountModel
        .find({
          userId: new Types.ObjectId(userId),
          isActive: true
        })
        .sort({ createdAt: -1 })
        .exec();
    }
  
    async findOne(userId: string, accountId: string) {
      const account = await this.accountModel
        .findOne({
          _id: new Types.ObjectId(accountId),
          userId: new Types.ObjectId(userId),
          isActive: true
        })
        .exec();
  
      if (!account) {
        throw new NotFoundException('Conta não encontrada');
      }
  
      return account;
    }
  
    async update(userId: string, accountId: string, dto: UpdateAccountDto) {
      await this.findOne(userId, accountId);
  
      const updateData: Partial<Account> = {};
  
      if (dto.name !== undefined) {
        updateData.name = dto.name.trim();
      }
  
      if (dto.type !== undefined) {
        updateData.type = dto.type;
      }
  
      if (dto.initialBalance !== undefined) {
        updateData.initialBalance = dto.initialBalance;
      }
  
      const updated = await this.accountModel
        .findOneAndUpdate(
          {
            _id: new Types.ObjectId(accountId),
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
  
      return updated;
    }
  
    async remove(userId: string, accountId: string) {
      await this.findOne(userId, accountId);
  
      await this.accountModel
        .updateOne(
          {
            _id: new Types.ObjectId(accountId),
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
        message: 'Conta removida com sucesso'
      };
    }
  
    async incrementBalance(accountId: string, amount: number) {
      return this.accountModel
        .findByIdAndUpdate(
          accountId,
          {
            $inc: {
              currentBalance: amount
            }
          },
          {
            new: true
          }
        )
        .exec();
    }
  
    async decrementBalance(accountId: string, amount: number) {
      return this.accountModel
        .findByIdAndUpdate(
          accountId,
          {
            $inc: {
              currentBalance: amount * -1
            }
          },
          {
            new: true
          }
        )
        .exec();
    }
  }