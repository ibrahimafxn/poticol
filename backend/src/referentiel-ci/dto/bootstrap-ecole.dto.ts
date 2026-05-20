import { IsArray, IsEnum, IsOptional } from 'class-validator';
import { CycleScolaire, NiveauSection } from '../../sections/section.schema';

/**
 * Sélection des cycles à initialiser pour une école.
 * Permet une école préscolaire+primaire de ne pas créer collège/lycée.
 */
export class BootstrapEcoleDto {
  @IsArray()
  @IsEnum(CycleScolaire, { each: true })
  cycles: CycleScolaire[];

  /** Niveaux supplémentaires à activer en plus des cycles (optionnel). */
  @IsOptional()
  @IsArray()
  @IsEnum(NiveauSection, { each: true })
  niveauxSupplementaires?: NiveauSection[];
}
