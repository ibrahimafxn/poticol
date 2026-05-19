import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Facility, FacilityDocument, TypeLocal } from '../../facility/facility.schema';

export interface LigneLocal {
  nom: string;
  type: string;
  superficie: number | null;
  capacite: number | null;
  etat: string;
  equipements: string[];
}

export interface InventaireLocaux {
  lignes: LigneLocal[];
  sallesClasse: number;
  autresLocaux: number;
  totalLocaux: number;
  alertesDegradees: string[];
}

@Injectable()
export class InventaireLocauxBuilder {
  constructor(
    @InjectModel(Facility.name) private facilityModel: Model<FacilityDocument>,
  ) {}

  async build(ecoleId: string): Promise<InventaireLocaux> {
    const facilities = await this.facilityModel
      .find({ ecoleId: new Types.ObjectId(ecoleId), actif: true })
      .lean()
      .exec();

    const lignes: LigneLocal[] = facilities.map(f => ({
      nom:         f.nom,
      type:        f.type,
      superficie:  f.superficie,
      capacite:    f.capacite,
      etat:        f.etat,
      equipements: f.equipements ?? [],
    }));

    // Tri : salles de classe en premier
    lignes.sort((a, b) => {
      if (a.type === TypeLocal.SALLE_CLASSE && b.type !== TypeLocal.SALLE_CLASSE) return -1;
      if (a.type !== TypeLocal.SALLE_CLASSE && b.type === TypeLocal.SALLE_CLASSE) return 1;
      return a.nom.localeCompare(b.nom);
    });

    return {
      lignes,
      sallesClasse:       facilities.filter(f => f.type === TypeLocal.SALLE_CLASSE).length,
      autresLocaux:       facilities.filter(f => f.type !== TypeLocal.SALLE_CLASSE).length,
      totalLocaux:        facilities.length,
      alertesDegradees:   facilities.filter(f => f.etat === 'degrade').map(f => f.nom),
    };
  }
}
