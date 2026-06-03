import {
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { SessionPresence } from '../presence.schema';
import { PresenceEntryDto } from './presence-entry.dto';

export class BulkPresenceDto {
  @IsMongoId()
  ecoleId: string;

  @IsOptional()
  @IsMongoId()
  sectionId?: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsEnum(SessionPresence)
  session?: SessionPresence;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PresenceEntryDto)
  presences: PresenceEntryDto[];
}
