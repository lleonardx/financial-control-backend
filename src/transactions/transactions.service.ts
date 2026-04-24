import {
    BadRequestException,
    Injectable,
    NotFoundException
  } from '@nestjs/common';
  import { InjectModel } from '@nestjs/mongoose';
  import { Model, Types } from 'mongoose';
  
  import { AccountsService } from '../accounts/accounts.service';
  import { CategoriesService } from '../categories/categories.service';
  import { CategoryType } from '../categories/enums/category-type.enum';
  import { CreateTransactionDto } from './dto/create-transaction.dto';
  import { UpdateTransactionDto } from './dto/update-transaction.dto';
  import { TransactionStatus } from './enums/transaction-status.enum';
  import { TransactionType } from './enums/transaction-type.enum';
  import { Transaction, TransactionDocument } from './schemas/transaction.schema';
  
  @Injectable()
  export class TransactionsService {
    constructor(
      @InjectModel(Transaction.name)
      private readonly transactionModel: Model<TransactionDocument>,
      private readonly accountsService: AccountsService,
      private readonly categoriesService: CategoriesService
    ) {}
  
    async create(userId: string, dto: CreateTransactionDto) {
      await this.accountsService.findOne(userId, dto.accountId);
  
      const category = await this.categoriesService.findOne(userId, dto.categoryId);
  
      if (category.type !== (dto.type as unknown as CategoryType)) {
        throw new BadRequestException(
          'O tipo da categoria deve ser igual ao tipo da transação'
        );
      }
  
      const status = dto.status ?? TransactionStatus.PAID;
  
      const transaction = await this.transactionModel.create({
        userId: new Types.ObjectId(userId),
        accountId: new Types.ObjectId(dto.accountId),
        categoryId: new Types.ObjectId(dto.categoryId),
        type: dto.type,
        description: dto.description.trim(),
        amount: dto.amount,
        date: new Date(dto.date),
        status,
        paymentMethod: dto.paymentMethod,
        notes: dto.notes,
        isActive: true
      });
  
      if (status === TransactionStatus.PAID) {
        await this.applyBalance(dto.accountId, dto.type, dto.amount);
      }
  
      return transaction;
    }
  
    async findAll(userId: string, filters?: {
      type?: TransactionType;
      status?: TransactionStatus;
      accountId?: string;
      categoryId?: string;
      startDate?: string;
      endDate?: string;
    }) {
      const query: Record<string, unknown> = {
        userId: new Types.ObjectId(userId),
        isActive: true
      };
  
      if (filters?.type) query.type = filters.type;
      if (filters?.status) query.status = filters.status;
  
      if (filters?.accountId) {
        query.accountId = new Types.ObjectId(filters.accountId);
      }
  
      if (filters?.categoryId) {
        query.categoryId = new Types.ObjectId(filters.categoryId);
      }
  
      if (filters?.startDate || filters?.endDate) {
        query.date = {};
  
        if (filters.startDate) {
          (query.date as Record<string, Date>).$gte = new Date(filters.startDate);
        }
  
        if (filters.endDate) {
          (query.date as Record<string, Date>).$lte = new Date(filters.endDate);
        }
      }
  
      return this.transactionModel
        .find(query)
        .populate('accountId', 'name type')
        .populate('categoryId', 'name type color icon')
        .sort({ date: -1, createdAt: -1 })
        .exec();
    }
  
    async findOne(userId: string, transactionId: string) {
      const transaction = await this.transactionModel
        .findOne({
          _id: new Types.ObjectId(transactionId),
          userId: new Types.ObjectId(userId),
          isActive: true
        })
        .populate('accountId', 'name type')
        .populate('categoryId', 'name type color icon')
        .exec();
  
      if (!transaction) {
        throw new NotFoundException('Transação não encontrada');
      }
  
      return transaction;
    }
  
    async update(userId: string, transactionId: string, dto: UpdateTransactionDto) {
      const oldTransaction = await this.transactionModel
        .findOne({
          _id: new Types.ObjectId(transactionId),
          userId: new Types.ObjectId(userId),
          isActive: true
        })
        .exec();
  
      if (!oldTransaction) {
        throw new NotFoundException('Transação não encontrada');
      }
  
      if (dto.accountId) {
        await this.accountsService.findOne(userId, dto.accountId);
      }
  
      if (dto.categoryId) {
        const category = await this.categoriesService.findOne(userId, dto.categoryId);
        const finalType = dto.type ?? oldTransaction.type;
  
        if (category.type !== (finalType as unknown as CategoryType)) {
          throw new BadRequestException(
            'O tipo da categoria deve ser igual ao tipo da transação'
          );
        }
      }
  
      if (dto.type && !dto.categoryId) {
        const category = await this.categoriesService.findOne(
          userId,
          oldTransaction.categoryId.toString()
        );
  
        if (category.type !== (dto.type as unknown as CategoryType)) {
          throw new BadRequestException(
            'A categoria atual não é compatível com o novo tipo da transação'
          );
        }
      }
  
      if (oldTransaction.status === TransactionStatus.PAID) {
        await this.revertBalance(
          oldTransaction.accountId.toString(),
          oldTransaction.type,
          oldTransaction.amount
        );
      }
  
      const updateData: Record<string, unknown> = {};
  
      if (dto.accountId !== undefined) {
        updateData.accountId = new Types.ObjectId(dto.accountId);
      }
  
      if (dto.categoryId !== undefined) {
        updateData.categoryId = new Types.ObjectId(dto.categoryId);
      }
  
      if (dto.type !== undefined) updateData.type = dto.type;
      if (dto.description !== undefined) updateData.description = dto.description.trim();
      if (dto.amount !== undefined) updateData.amount = dto.amount;
      if (dto.date !== undefined) updateData.date = new Date(dto.date);
      if (dto.status !== undefined) updateData.status = dto.status;
      if (dto.paymentMethod !== undefined) updateData.paymentMethod = dto.paymentMethod;
      if (dto.notes !== undefined) updateData.notes = dto.notes;
  
      const updated = await this.transactionModel
        .findOneAndUpdate(
          {
            _id: new Types.ObjectId(transactionId),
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
  
      if (!updated) {
        throw new NotFoundException('Transação não encontrada');
      }
  
      if (updated.status === TransactionStatus.PAID) {
        await this.applyBalance(
          updated.accountId.toString(),
          updated.type,
          updated.amount
        );
      }
  
      return updated;
    }
  
    async remove(userId: string, transactionId: string) {
      const transaction = await this.transactionModel
        .findOne({
          _id: new Types.ObjectId(transactionId),
          userId: new Types.ObjectId(userId),
          isActive: true
        })
        .exec();
  
      if (!transaction) {
        throw new NotFoundException('Transação não encontrada');
      }
  
      if (transaction.status === TransactionStatus.PAID) {
        await this.revertBalance(
          transaction.accountId.toString(),
          transaction.type,
          transaction.amount
        );
      }
  
      await this.transactionModel
        .updateOne(
          {
            _id: transaction._id
          },
          {
            $set: {
              isActive: false
            }
          }
        )
        .exec();
  
      return {
        message: 'Transação removida com sucesso'
      };
    }
  
    private async applyBalance(
      accountId: string,
      type: TransactionType,
      amount: number
    ) {
      if (type === TransactionType.INCOME) {
        return this.accountsService.incrementBalance(accountId, amount);
      }
  
      return this.accountsService.decrementBalance(accountId, amount);
    }
  
    private async revertBalance(
      accountId: string,
      type: TransactionType,
      amount: number
    ) {
      if (type === TransactionType.INCOME) {
        return this.accountsService.decrementBalance(accountId, amount);
      }
  
      return this.accountsService.incrementBalance(accountId, amount);
    }
  }