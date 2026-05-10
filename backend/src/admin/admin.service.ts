import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { School, SchoolDocument } from '../schools/school.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
    @InjectModel(User.name)   private userModel:   Model<UserDocument>,
    @InjectModel(Eleve.name)  private eleveModel:  Model<EleveDocument>,
  ) {}

  /** Vue d'ensemble plateforme pour le super-admin */
  async getDashboard() {
    const now = new Date();
    const hier = new Date(now);
    hier.setDate(hier.getDate() - 1);

    const [
      totalEcoles,
      ecolesActives,
      ecolesTrial,
      ecolesSuspendues,
      ecolesTrialExpirantSoon,
      totalUsers,
      totalEleves,
      ecolesRecentes,
    ] = await Promise.all([
      this.schoolModel.countDocuments().exec(),
      this.schoolModel.countDocuments({ statut: 'active' }).exec(),
      this.schoolModel.countDocuments({ statut: 'trial' }).exec(),
      this.schoolModel.countDocuments({ statut: 'suspended' }).exec(),
      // Trials qui expirent dans les 7 prochains jours
      this.schoolModel.countDocuments({
        statut: 'trial',
        trialEndsAt: { $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      }).exec(),
      this.userModel.countDocuments().exec(),
      this.eleveModel.countDocuments({ actif: true }).exec(),
      this.schoolModel
        .find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select('nom ville typeEtablissement statut adminEmail trialEndsAt adminCompteActif createdAt')
        .lean()
        .exec(),
    ]);

    return {
      ecoles: {
        total:            totalEcoles,
        actives:          ecolesActives,
        trial:            ecolesTrial,
        suspendues:       ecolesSuspendues,
        trialsExpirantBientot: ecolesTrialExpirantSoon,
      },
      utilisateurs: { total: totalUsers },
      eleves:       { total: totalEleves },
      ecolesRecentes,
    };
  }

  /** Liste des écoles avec leurs indicateurs */
  async getEcoles(statut?: string) {
    const filter = statut ? { statut } : {};
    const ecoles = await this.schoolModel
      .find(filter)
      .sort({ createdAt: -1 })
      .select('-setupToken -setupTokenExpiresAt')
      .lean()
      .exec();

    // Enrichir avec le compte d'élèves par école
    return Promise.all(
      ecoles.map(async (ecole) => {
        const nbEleves = await this.eleveModel
          .countDocuments({ ecoleId: ecole._id, actif: true })
          .exec();
        const nbUtilisateurs = await this.userModel
          .countDocuments({ ecoleId: ecole._id.toString() })
          .exec();
        return { ...ecole, nbEleves, nbUtilisateurs };
      }),
    );
  }

  /** Écoles dont le trial expire bientôt — pour déclencher les relances */
  async getTrialsExpirantAvant(date: Date): Promise<SchoolDocument[]> {
    return this.schoolModel
      .find({
        statut: 'trial',
        trialEndsAt: { $lte: date },
        adminCompteActif: true,
      })
      .lean()
      .exec();
  }
}
