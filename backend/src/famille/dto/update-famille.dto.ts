import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ResponsableLegalDto } from './responsable-legal.dto';

export class UpdateFamilleDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResponsableLegalDto)
  responsablesLegaux: ResponsableLegalDto[];
}
