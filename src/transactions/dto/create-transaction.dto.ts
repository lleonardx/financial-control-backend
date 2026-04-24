import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString
} from 'class-validator';

import { TransactionStatus } from '../enums/transaction-status.enum';
import { TransactionType } from '../enums/transaction-type.enum';

export class CreateTransactionDto {
  @ApiProperty({ example: '665f1c2f4f3a2b0012345678' })
  @IsMongoId()
  accountId: string;

  @ApiProperty({ example: '665f1c2f4f3a2b0098765432' })
  @IsMongoId()
  categoryId: string;

  @ApiProperty({ enum: TransactionType, example: TransactionType.EXPENSE })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ example: 'Compra no supermercado' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 89.9 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ example: '2026-04-24' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({
    enum: TransactionStatus,
    example: TransactionStatus.PAID
  })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @ApiPropertyOptional({ example: 'Cartão de débito' })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({ example: 'Compra mensal' })
  @IsOptional()
  @IsString()
  notes?: string;
}