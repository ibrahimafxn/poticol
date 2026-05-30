import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { StatutValidationPortfolio } from '../portfolio-item.schema';

export class ValidatePortfolioItemDto {
  @IsEnum(StatutValidationPortfolio)
  statut: StatutValidationPortfolio;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  commentaire?: string;
}
