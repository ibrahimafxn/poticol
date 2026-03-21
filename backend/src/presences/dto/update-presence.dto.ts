import { IsEnum, IsOptional, IsString } from 'class-validator';
import { StatutPresence } from '../presence.schema';

export class UpdatePresenceDto {
  @IsOptional()
  @IsEnum(StatutPresence)
  statut?: StatutPresence;

  @IsOptional()
  @IsString()
  note?: string;
}
