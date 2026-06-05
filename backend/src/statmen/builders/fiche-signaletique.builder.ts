import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { School, SchoolDocument } from '../../schools/school.schema';

export interface FicheSignaletique {
  nomEtablissement: string;
  typeEtablissement: string;
  typeGestion: string;
  ville: string;
  adresse: string | null;
  telephone: string | null;
  emailEtablissement: string | null;
  siteWeb: string | null;
  codeEtablissementMinisteriel: string | null;
  codeStatmen: string | null;
  numeroAgrement: string | null;
  dateOuverture: string | null;
  regime: string | null;
  codeIepp: string | null;
  regionDrena: string | null;
  departement: string | null;
  sousPrefecture: string | null;
  commune: string | null;
  quartier: string | null;
  zoneImplantation: string | null;
  latitude: number | null;
  longitude: number | null;
  directeurNom: string | null;
  directeurTelephone: string | null;
  directeurEmail: string | null;
  anneeScol: string;
}

@Injectable()
export class FicheSignaletiqueBuilder {
  constructor(
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
  ) {}

  async build(ecoleId: string, anneeScol: string): Promise<FicheSignaletique> {
    const school = await this.schoolModel
      .findById(new Types.ObjectId(ecoleId))
      .lean()
      .exec();

    if (!school) throw new Error(`École introuvable: ${ecoleId}`);

    return {
      nomEtablissement: school.nom,
      typeEtablissement: school.typeEtablissement,
      typeGestion: (school as any).typeGestion ?? 'prive_laic',
      ville: school.ville,
      adresse: school.adresse,
      telephone: school.telephone,
      emailEtablissement: (school as any).emailEtablissement ?? null,
      siteWeb: (school as any).siteWeb ?? null,
      codeEtablissementMinisteriel:
        (school as any).codeEtablissementMinisteriel ?? null,
      codeStatmen: (school as any).codeStatmen ?? null,
      numeroAgrement: (school as any).numeroAgrement ?? null,
      dateOuverture: (school as any).dateOuverture ?? null,
      regime: (school as any).regime ?? null,
      codeIepp: (school as any).codeIepp ?? null,
      regionDrena: (school as any).regionDrena ?? null,
      departement: (school as any).departement ?? null,
      sousPrefecture: (school as any).sousPrefecture ?? null,
      commune: (school as any).commune ?? null,
      quartier: (school as any).quartier ?? null,
      zoneImplantation: (school as any).zoneImplantation ?? null,
      latitude: (school as any).latitude ?? null,
      longitude: (school as any).longitude ?? null,
      directeurNom: (school as any).directeurNom ?? null,
      directeurTelephone: (school as any).directeurTelephone ?? null,
      directeurEmail: (school as any).directeurEmail ?? null,
      anneeScol,
    };
  }
}
