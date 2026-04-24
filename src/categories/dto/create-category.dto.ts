import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsHexColor, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { CategoryType } from '../enums/category-type.enum';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Salário'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    enum: CategoryType,
    example: CategoryType.INCOME
  })
  @IsEnum(CategoryType)
  type: CategoryType;

  @ApiPropertyOptional({
    example: '#2e7d32'
  })
  @IsOptional()
  @IsHexColor()
  color?: string;

  @ApiPropertyOptional({
    example: 'Work'
  })
  @IsOptional()
  @IsString()
  icon?: string;
}