import { IsEnum, IsOptional, IsString } from 'class-validator';
import { StatutFeedbackAideMaison } from '../aide-maison.schema';

export class FeedbackAideMaisonDto {
  @IsEnum(StatutFeedbackAideMaison)
  statut: StatutFeedbackAideMaison;

  @IsOptional()
  @IsString()
  commentaire?: string | null;
}
