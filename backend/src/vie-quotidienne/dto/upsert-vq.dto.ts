import { Repas, Sieste, Humeur } from '../vie-quotidienne.schema';

export class UpsertVqDto {
  ecoleId: string;
  eleveId: string;
  date: string;
  repas?: Repas | null;
  menuCantine?: string[];
  platPrincipal?: string | null;
  accompagnement?: string | null;
  dessert?: string | null;
  boisson?: string | null;
  sieste?: Sieste | null;
  humeur?: Humeur | null;
  activites?: string[];
  commentaire?: string | null;
  medicamentAdministre?: boolean;
  noteMedicament?: string | null;
}
