import { PartialType } from '@nestjs/mapped-types';
import { CreateEleveDto } from './create-eleve.dto';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateEleveDto extends PartialType(CreateEleveDto) {
  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}
