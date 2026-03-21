import { IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';
import { StatutPresence } from '../presence.schema';

export class PresenceEntryDto {
  @IsMongoId()
  eleveId: string;

  @IsEnum(StatutPresence)
  statut: StatutPresence;

  @IsOptional()
  @IsString()
  note?: string;
}
