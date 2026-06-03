import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Frais, FraisDocument, StatutFrais } from './frais.schema';
import { Paiement, PaiementDocument } from './paiement.schema';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { School, SchoolDocument } from '../schools/school.schema';
import { CreateFraisDto } from './dto/create-frais.dto';
import { CreatePaiementDto } from './dto/create-paiement.dto';
import PDFDocument from 'pdfkit';

@Injectable()
export class FraisService {
  constructor(
    @InjectModel(Frais.name) private fraisModel: Model<FraisDocument>,
    @InjectModel(Paiement.name) private paiementModel: Model<PaiementDocument>,
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
  ) {}

  // ── Frais ──────────────────────────────────────────────────────────────

  async createFrais(ecoleId: string, dto: CreateFraisDto) {
    return this.fraisModel.create({
      ecoleId: new Types.ObjectId(ecoleId),
      eleveId: new Types.ObjectId(dto.eleveId),
      libelle: dto.libelle,
      type: dto.type,
      montantDu: dto.montantDu,
      montantPaye: 0,
      statut: 'IMPAYE' as StatutFrais,
      anneeScol: dto.anneeScol,
      dateEcheance: dto.dateEcheance ? new Date(dto.dateEcheance) : null,
    });
  }

  async listFraisEleve(ecoleId: string, eleveId: string, parentId?: string) {
    if (parentId) {
      const eleve = await this.eleveModel
        .findOne({
          _id: new Types.ObjectId(eleveId),
          parentIds: new Types.ObjectId(parentId),
        })
        .select('_id')
        .lean()
        .exec();
      if (!eleve) throw new ForbiddenException('Accès refusé à cet élève');
    }
    return this.fraisModel
      .find({
        ecoleId: new Types.ObjectId(ecoleId),
        eleveId: new Types.ObjectId(eleveId),
      })
      .sort({ createdAt: -1 })
      .lean();
  }

  async listFraisEcole(ecoleId: string, anneeScol: string, statut?: string) {
    const filter: Record<string, unknown> = {
      ecoleId: new Types.ObjectId(ecoleId),
      anneeScol,
    };
    if (statut) filter.statut = statut;
    const fraisList = await this.fraisModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const eleveIds = [...new Set(fraisList.map((f) => f.eleveId.toString()))];
    const eleves = await this.eleveModel
      .find({ _id: { $in: eleveIds.map((id) => new Types.ObjectId(id)) } })
      .select('prenom nom')
      .lean();
    const eleveMap = new Map(
      eleves.map((e) => [e._id.toString(), `${e.prenom} ${e.nom}`]),
    );

    return fraisList.map((f) => ({
      ...f,
      eleveNom: eleveMap.get(f.eleveId.toString()) ?? '—',
    }));
  }

  async deleteFrais(ecoleId: string, fraisId: string) {
    const f = await this.fraisModel.findOneAndDelete({
      _id: new Types.ObjectId(fraisId),
      ecoleId: new Types.ObjectId(ecoleId),
    });
    if (!f) throw new NotFoundException('Frais introuvable');
    await this.paiementModel.deleteMany({
      fraisId: new Types.ObjectId(fraisId),
    });
    return { deleted: true };
  }

  // ── Paiements ──────────────────────────────────────────────────────────

  async enregistrerPaiement(
    ecoleId: string,
    saisiPar: string,
    dto: CreatePaiementDto,
  ) {
    const frais = await this.fraisModel.findOne({
      _id: new Types.ObjectId(dto.fraisId),
      ecoleId: new Types.ObjectId(ecoleId),
    });
    if (!frais) throw new NotFoundException('Frais introuvable');

    const restant = frais.montantDu - frais.montantPaye;
    if (dto.montant <= 0) throw new BadRequestException('Montant invalide');
    if (dto.montant > restant)
      throw new BadRequestException(
        `Montant dépasse le restant dû (${restant} FCFA)`,
      );

    const numeroRecu = await this.generateNumeroRecu(ecoleId);
    const paiement = await this.paiementModel.create({
      ecoleId: new Types.ObjectId(ecoleId),
      fraisId: new Types.ObjectId(dto.fraisId),
      eleveId: frais.eleveId,
      montant: dto.montant,
      modePaiement: dto.modePaiement,
      reference: dto.reference ?? null,
      saisiPar,
      numeroRecu,
    });

    const nouveauMontantPaye = frais.montantPaye + dto.montant;
    const statut: StatutFrais =
      nouveauMontantPaye >= frais.montantDu
        ? 'SOLDE'
        : nouveauMontantPaye > 0
          ? 'PARTIEL'
          : 'IMPAYE';

    await this.fraisModel.findByIdAndUpdate(frais._id, {
      $set: { montantPaye: nouveauMontantPaye, statut },
    });

    return paiement;
  }

  async listPaiementsFrais(ecoleId: string, fraisId: string) {
    return this.paiementModel
      .find({
        ecoleId: new Types.ObjectId(ecoleId),
        fraisId: new Types.ObjectId(fraisId),
      })
      .sort({ date: -1 })
      .lean();
  }

  // ── Dashboard recouvrement ─────────────────────────────────────────────

  async getDashboard(ecoleId: string, anneeScol: string) {
    const stats = await this.fraisModel.aggregate([
      { $match: { ecoleId: new Types.ObjectId(ecoleId), anneeScol } },
      {
        $group: {
          _id: '$statut',
          count: { $sum: 1 },
          totalDu: { $sum: '$montantDu' },
          totalPaye: { $sum: '$montantPaye' },
        },
      },
    ]);

    const result = {
      IMPAYE: { count: 0, totalDu: 0, totalPaye: 0 },
      PARTIEL: { count: 0, totalDu: 0, totalPaye: 0 },
      SOLDE: { count: 0, totalDu: 0, totalPaye: 0 },
    };
    for (const s of stats) {
      result[s._id as StatutFrais] = {
        count: s.count,
        totalDu: s.totalDu,
        totalPaye: s.totalPaye,
      };
    }

    const totalDu = Object.values(result).reduce((a, r) => a + r.totalDu, 0);
    const totalEncaisse = Object.values(result).reduce(
      (a, r) => a + r.totalPaye,
      0,
    );
    const tauxRecouvrement =
      totalDu > 0 ? Math.round((totalEncaisse / totalDu) * 100) : 0;

    return { ...result, totalDu, totalEncaisse, tauxRecouvrement, anneeScol };
  }

  async getImpayesParFamille(ecoleId: string, anneeScol: string) {
    const impayes = await this.fraisModel
      .find({
        ecoleId: new Types.ObjectId(ecoleId),
        anneeScol,
        statut: { $in: ['IMPAYE', 'PARTIEL'] },
      })
      .lean();

    const grouped = new Map<string, { eleveId: string; restant: number }>();
    for (const f of impayes) {
      const key = f.eleveId.toString();
      const restant = f.montantDu - f.montantPaye;
      if (!grouped.has(key)) grouped.set(key, { eleveId: key, restant: 0 });
      grouped.get(key)!.restant += restant;
    }

    const eleveIds = [...grouped.keys()];
    const eleves = await this.eleveModel
      .find({ _id: { $in: eleveIds.map((id) => new Types.ObjectId(id)) } })
      .select('prenom nom')
      .lean();
    const eleveMap = new Map(
      eleves.map((e) => [e._id.toString(), `${e.prenom} ${e.nom}`]),
    );

    return [...grouped.values()]
      .map((g) => ({ ...g, eleveNom: eleveMap.get(g.eleveId) ?? '—' }))
      .sort((a, b) => b.restant - a.restant);
  }

  // ── PDF reçu ───────────────────────────────────────────────────────────

  async generateRecu(
    ecoleId: string,
    paiementId: string,
    parentId?: string,
  ): Promise<Buffer> {
    const paiement = await this.paiementModel
      .findOne({
        _id: new Types.ObjectId(paiementId),
        ecoleId: new Types.ObjectId(ecoleId),
      })
      .lean();
    if (!paiement) throw new NotFoundException('Paiement introuvable');

    if (parentId) {
      const eleve = await this.eleveModel
        .findOne({
          _id: paiement.eleveId,
          parentIds: new Types.ObjectId(parentId),
        })
        .select('_id')
        .lean()
        .exec();
      if (!eleve) throw new ForbiddenException('Accès refusé à ce reçu');
    }

    const [frais, eleve, school] = await Promise.all([
      this.fraisModel.findById(paiement.fraisId).lean(),
      this.eleveModel.findById(paiement.eleveId).select('prenom nom').lean(),
      this.schoolModel
        .findOne({ _id: new Types.ObjectId(ecoleId) })
        .select('nom adresse telephone')
        .lean(),
    ]);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A5', margin: 40 });
      const chunks: Buffer[] = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const BRAND = '#6c47ff';
      const schoolNom = school?.nom ?? 'École Doniso';
      const schoolAddr = school?.adresse ?? '';
      const schoolTel = school?.telephone ?? '';
      const eleveNom = eleve ? `${eleve.prenom} ${eleve.nom}` : '—';
      const dateStr = new Date(paiement.date).toLocaleDateString('fr-FR');
      const modeMap: Record<string, string> = {
        ESPECES: 'Espèces',
        MOBILE_MONEY: 'Mobile Money',
        VIREMENT: 'Virement',
        CHEQUE: 'Chèque',
      };

      // ── En-tête ──
      doc.rect(0, 0, doc.page.width, 80).fill(BRAND);
      doc
        .fill('#fff')
        .fontSize(16)
        .font('Helvetica-Bold')
        .text(schoolNom, 40, 20);
      doc
        .fontSize(9)
        .font('Helvetica')
        .text([schoolAddr, schoolTel].filter(Boolean).join(' — '), 40, 42);
      doc
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('REÇU DE PAIEMENT', 0, 22, {
          align: 'right',
          width: doc.page.width - 40,
        });

      doc.fill('#111').moveDown(3.5);

      // ── Numéro + date ──
      doc
        .fontSize(9)
        .font('Helvetica-Bold')
        .text(`N° ${paiement.numeroRecu}`, { align: 'right' });
      doc
        .fontSize(9)
        .font('Helvetica')
        .text(`Date : ${dateStr}`, { align: 'right' });
      doc.moveDown(1);

      // ── Infos élève ──
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Élève :')
        .font('Helvetica')
        .text(eleveNom, { continued: false });
      doc.moveDown(0.5);

      // ── Ligne séparatrice ──
      doc
        .moveTo(40, doc.y)
        .lineTo(doc.page.width - 40, doc.y)
        .strokeColor('#e5e7eb')
        .lineWidth(1)
        .stroke();
      doc.moveDown(0.5);

      // ── Détail ──
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Libellé :')
        .font('Helvetica')
        .text(frais?.libelle ?? '—');
      doc.moveDown(0.3);
      doc
        .font('Helvetica-Bold')
        .text('Mode de paiement :')
        .font('Helvetica')
        .text(modeMap[paiement.modePaiement] ?? paiement.modePaiement);
      if (paiement.reference) {
        doc
          .moveDown(0.3)
          .font('Helvetica-Bold')
          .text('Référence :')
          .font('Helvetica')
          .text(paiement.reference);
      }
      doc.moveDown(0.5);

      // ── Montant ──
      doc.rect(40, doc.y, doc.page.width - 80, 44).fill('#f5f3ff');
      doc
        .fill(BRAND)
        .fontSize(13)
        .font('Helvetica-Bold')
        .text(
          `${paiement.montant.toLocaleString('fr-FR')} FCFA`,
          40,
          doc.y - 40,
          { align: 'center', width: doc.page.width - 80 },
        );
      doc
        .fill('#374151')
        .fontSize(9)
        .font('Helvetica')
        .text('Montant reçu', 40, doc.y - 18, {
          align: 'center',
          width: doc.page.width - 80,
        });

      doc.fill('#111').moveDown(1.5);

      // ── Reste dû ──
      if (frais) {
        const restant = frais.montantDu - frais.montantPaye;
        const label =
          restant <= 0
            ? '✓ Solde complet'
            : `Reste dû : ${restant.toLocaleString('fr-FR')} FCFA`;
        doc.fontSize(9).font('Helvetica').text(label, { align: 'center' });
      }

      doc.moveDown(2);

      // ── Signature ──
      doc
        .moveTo(doc.page.width - 180, doc.y)
        .lineTo(doc.page.width - 40, doc.y)
        .strokeColor('#374151')
        .lineWidth(0.5)
        .stroke();
      doc
        .fontSize(8)
        .font('Helvetica')
        .text('Signature / Cachet', doc.page.width - 180, doc.y + 4, {
          width: 140,
          align: 'center',
        });

      // ── Pied de page ──
      doc
        .fontSize(7)
        .fillColor('#9ca3af')
        .text(
          'Document généré par Doniso — www.doniso.ci',
          40,
          doc.page.height - 30,
          { align: 'center', width: doc.page.width - 80 },
        );

      doc.end();
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────

  private async generateNumeroRecu(ecoleId: string): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.paiementModel.countDocuments({
      ecoleId: new Types.ObjectId(ecoleId),
    });
    const seq = String(count + 1).padStart(5, '0');
    return `REC-${year}-${seq}`;
  }
}
