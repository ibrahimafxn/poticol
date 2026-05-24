import { Type } from 'class-transformer';
import { IsString, IsOptional, IsEnum, IsNumber, IsArray, Min, ValidateNested } from 'class-validator';
import { TypeLocal, EtatLocal, SousTypeLocal, UsageLocal } from '../facility.schema';

export class EquipementLocalDto {
  @IsString()
  nom: string;

  @IsNumber()
  @Min(1)
  quantite: number;

  @IsEnum(EtatLocal)
  etat: EtatLocal;
}

export class CreateFacilityDto {
  @IsString()
  nom: string;

  @IsEnum(TypeLocal)
  type: TypeLocal;

  @IsOptional()
  @IsEnum(SousTypeLocal)
  sousType?: SousTypeLocal;

  @IsOptional()
  @IsEnum(UsageLocal)
  usage?: UsageLocal;

  @IsOptional()
  @IsNumber()
  @Min(0)
  superficie?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  capacite?: number;

  @IsOptional()
  @IsEnum(EtatLocal)
  etat?: EtatLocal;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipements?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EquipementLocalDto)
  equipementsDetails?: EquipementLocalDto[];

  @IsOptional()
  @IsString()
  site?: string;

  @IsOptional()
  @IsString()
  commentaires?: string;
}
