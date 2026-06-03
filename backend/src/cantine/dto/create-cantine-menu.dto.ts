import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { StatutCantineMenu } from '../cantine.schema';

export class CreateCantineMenuDto {
  @IsString()
  date: string;

  @IsString()
  titre: string;

  @IsOptional()
  @IsEnum(StatutCantineMenu)
  statut?: StatutCantineMenu;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  menuCantine?: string[];

  @IsOptional()
  @IsString()
  platPrincipal?: string | null;

  @IsOptional()
  @IsString()
  accompagnement?: string | null;

  @IsOptional()
  @IsString()
  dessert?: string | null;

  @IsOptional()
  @IsString()
  boisson?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergenes?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  nutritionScore?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  portions?: number;

  @IsOptional()
  @IsString()
  notes?: string | null;
}
