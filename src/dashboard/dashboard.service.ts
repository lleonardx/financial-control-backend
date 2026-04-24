import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Account, AccountDocument } from '../accounts/schemas/account.schema';
import { Goal, GoalDocument } from '../goals/schemas/goal.schema';
import { TransactionStatus } from '../transactions/enums/transaction-status.enum';
import { TransactionType } from '../transactions/enums/transaction-type.enum';
import { Transaction, TransactionDocument } from '../transactions/schemas/transaction.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Account.name)
    private readonly accountModel: Model<AccountDocument>,
    @InjectModel(Transaction.name)
    private readonly transactionModel: Model<TransactionDocument>,
    @InjectModel(Goal.name)
    private readonly goalModel: Model<GoalDocument>
  ) {}

  async getSummary(userId: string, month?: string) {
    const userObjectId = new Types.ObjectId(userId);

    const { startDate, endDate } = this.resolveMonthRange(month);

    const [accounts, monthTotals, categoryExpenses, recentTransactions, goals] =
      await Promise.all([
        this.accountModel
          .find({
            userId: userObjectId,
            isActive: true
          })
          .exec(),

        this.transactionModel.aggregate([
          {
            $match: {
              userId: userObjectId,
              isActive: true,
              status: TransactionStatus.PAID,
              date: {
                $gte: startDate,
                $lte: endDate
              }
            }
          },
          {
            $group: {
              _id: '$type',
              total: { $sum: '$amount' }
            }
          }
        ]),

        this.transactionModel.aggregate([
          {
            $match: {
              userId: userObjectId,
              isActive: true,
              status: TransactionStatus.PAID,
              type: TransactionType.EXPENSE,
              date: {
                $gte: startDate,
                $lte: endDate
              }
            }
          },
          {
            $group: {
              _id: '$categoryId',
              total: { $sum: '$amount' }
            }
          },
          {
            $lookup: {
              from: 'categories',
              localField: '_id',
              foreignField: '_id',
              as: 'category'
            }
          },
          {
            $unwind: '$category'
          },
          {
            $project: {
              categoryId: '$_id',
              categoryName: '$category.name',
              color: '$category.color',
              icon: '$category.icon',
              total: 1,
              _id: 0
            }
          },
          {
            $sort: {
              total: -1
            }
          }
        ]),

        this.transactionModel
          .find({
            userId: userObjectId,
            isActive: true
          })
          .populate('accountId', 'name type')
          .populate('categoryId', 'name type color icon')
          .sort({ date: -1, createdAt: -1 })
          .limit(8)
          .exec(),

        this.goalModel
          .find({
            userId: userObjectId,
            isActive: true
          })
          .sort({ createdAt: -1 })
          .limit(5)
          .exec()
      ]);

    const totalBalance = accounts.reduce(
      (sum, account) => sum + account.currentBalance,
      0
    );

    const income =
      monthTotals.find((item) => item._id === TransactionType.INCOME)?.total ?? 0;

    const expense =
      monthTotals.find((item) => item._id === TransactionType.EXPENSE)?.total ?? 0;

    return {
      month: {
        startDate,
        endDate
      },
      cards: {
        totalBalance,
        income,
        expense,
        result: income - expense,
        accountsCount: accounts.length,
        goalsCount: goals.length
      },
      accounts,
      categoryExpenses,
      recentTransactions,
      goals
    };
  }

  private resolveMonthRange(month?: string) {
    const now = new Date();

    let year = now.getFullYear();
    let monthIndex = now.getMonth();

    if (month) {
      const [yearValue, monthValue] = month.split('-').map(Number);
      year = yearValue;
      monthIndex = monthValue - 1;
    }

    const startDate = new Date(year, monthIndex, 1, 0, 0, 0);
    const endDate = new Date(year, monthIndex + 1, 0, 23, 59, 59);

    return {
      startDate,
      endDate
    };
  }
}