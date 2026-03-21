import { IsArray, IsDateString, IsMongoId, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PresenceEntryDto } from './presence-entry.dto';

export class BulkPresenceDto {
  @IsMongoId()
  ecoleId: string;

  @IsDateString()
  date: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PresenceEntryDto)
  presences: PresenceEntryDto[];
}
