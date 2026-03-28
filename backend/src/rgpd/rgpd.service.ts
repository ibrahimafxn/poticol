import { Injectable, NotFoundException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PDFDocument = require('pdfkit') as typeof import('pdfkit');
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { Presence, PresenceDocument } from '../presences/presence.schema';
import { Acquis, AcquisDocument } from '../acquis/acquis.schema';
import { PortfolioItem, PortfolioItemDocument } from '../portfolio/portfolio-item.schema';
import { Message, MessageDocument } from '../messages/message.schema';
import { JournalAcces, JournalAccesDocument } from '../logs/journal-acces.schema';
import { CryptoService } from '../crypto/crypto.service';
import { UploadService } from '../upload/upload.service';
import { OppositionDto } from './dto/opposition.dto';

// Registre des traitements Art. 30 RGPD (statique)
const REGISTRE = [
  { module: 'eleves',         base_legale: 'Art. 6.1.e — Mission service public', duree: 'Durée scolarité + 5 ans' },
  { module: 'sante',          base_legale: 'Art. 6.1.c + Art. 9 — Obligation légale', duree: 'Année scolaire (purge annuelle)' },
  { module: 'famille',        base_legale: 'Art. 6.1.e — Mission service public', duree: 'Durée scolarité' },
  { module: 'consentements',  base_legale: 'Art. 6.1.a — Consentement explicite', duree: 'Durée consentement' },
  { module: 'presences',      base_legale: 'Art. 6.1.e — Mission service public', duree: 'Année + 1 an (stats anonymes 3 ans)' },
  { module: 'portfolio',      base_legale: 'Art. 6.1.e — Mission service public', duree: 'Durée scolarité' },
  { module: 'acquis',         base_legale: 'Art. 6.1.e — Mission service public', duree: 'Durée scolarité' },
  { module: 'messages',       base_legale: 'Art. 6.1.e — Mission service public', duree: '1 an (TTL MongoDB)' },
  { module: 'logs_acces',     base_legale: 'Art. 6.1.c — Obligation légale (sécurité)', duree: '12 mois (TTL MongoDB)' },
];

@Injectable()
export class RgpdService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    @InjectModel(Presence.name) private presenceModel: Model<PresenceDocument>,
    @InjectModel(Acquis.name) private acquisModel: Model<AcquisDocument>,
    @InjectModel(PortfolioItem.name) private portfolioModel: Model<PortfolioItemDocument>,
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(JournalAcces.name) private journalModel: Model<JournalAccesDocument>,
    private crypto: CryptoService,
    private upload: UploadService,
  ) {}

  /** Art.20 — Export portabilité JSON */
  async exportPortabilite(eleveId: string) {
    const id = new Types.ObjectId(eleveId);
    const eleve = await this.eleveModel.findById(id).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    // Déchiffrement des données sensibles
    const eleveDecrypte = {
      ...eleve,
      sante: eleve.sante ? {
        allergies:      this.crypto.decryptIfPresent(eleve.sante.allergies),
        pathologies:    this.crypto.decryptIfPresent(eleve.sante.pathologies),
        traitements:    this.crypto.decryptIfPresent(eleve.sante.traitements),
        medecinContact: this.crypto.decryptIfPresent(eleve.sante.medecinContact),
        updatedAt:      eleve.sante.updatedAt,
      } : null,
    };

    const [presences, acquis, portfolio, messages] = await Promise.all([
      this.presenceModel.find({ eleveId: id }).lean().exec(),
      this.acquisModel.find({ eleveId: id }).lean().exec(),
      this.portfolioModel.find({ eleveId: id }).lean().exec(),
      this.messageModel.find({ expediteurId: id }).lean().exec(),
    ]);

    return {
      exportDate: new Date().toISOString(),
      eleve:      eleveDecrypte,
      presences,
      acquis,
      portfolio,
      messages:   messages.map((m) => ({
        ...m,
        corps: this.crypto.decryptIfPresent(m.corps as string) ?? '',
      })),
    };
  }

  /** Art.20 — Export portabilité PDF */
  async exportPortabilitePdf(eleveId: string): Promise<Buffer> {
    const data = await this.exportPortabilite(eleveId);
    const eleve = data.eleve as Record<string, unknown>;
    const presences = data.presences as unknown[];
    const acquis = data.acquis as unknown as Record<string, unknown>[];
    const messages = data.messages as Record<string, unknown>[];

    return new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const line = () => doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#cccccc').moveDown(0.5);
      const section = (title: string) => {
        doc.moveDown(0.8);
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#1a1a2e').text(title);
        line();
        doc.fontSize(10).font('Helvetica').fillColor('#333');
      };

      // En-tête
      doc.fontSize(18).font('Helvetica-Bold').fillColor('#e55a00')
        .text('LadoniSô — Export RGPD (Art. 20)', { align: 'center' });
      doc.fontSize(9).font('Helvetica').fillColor('#666')
        .text(`Généré le : ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(9).fillColor('#888')
        .text('Document confidentiel — Données personnelles au sens du RGPD (UE) 2016/679', { align: 'center' });
      doc.moveDown(1);

      // Identité
      section('Identité de l\'enfant');
      doc.text(`Prénom : ${String(eleve.prenom ?? '—')}`);
      doc.text(`Nom : ${String(eleve.nom ?? '—')}`);
      if (eleve.dateNaissance) {
        doc.text(`Date de naissance : ${new Date(String(eleve.dateNaissance)).toLocaleDateString('fr-FR')}`);
      }
      doc.text(`Statut : ${eleve['actif'] ? 'Actif' : 'Archivé'}`);

      // Consentement image
      section('Consentement droit à l\'image');
      const consent = eleve['consentementImage'] as Record<string, unknown> | null | undefined;
      if (consent) {
        doc.text(`Accord : ${consent['accord'] ? 'Accordé' : 'Refusé'}`);
        if (consent['date']) doc.text(`Date : ${new Date(String(consent['date'])).toLocaleDateString('fr-FR')}`);
        if (consent['revokedAt']) doc.text(`Révoqué le : ${new Date(String(consent['revokedAt'])).toLocaleDateString('fr-FR')}`);
      } else {
        doc.text('Aucun consentement enregistré.');
      }

      // Santé / PAI
      section('Données de santé / PAI');
      const sante = eleve['sante'] as Record<string, unknown> | null | undefined;
      if (sante) {
        doc.text(`Allergies : ${String(sante['allergies'] ?? 'Aucune')}`);
        doc.text(`Pathologies : ${String(sante['pathologies'] ?? 'Aucune')}`);
        doc.text(`Traitements : ${String(sante['traitements'] ?? 'Aucun')}`);
        doc.text(`Médecin contact : ${String(sante['medecinContact'] ?? 'Non renseigné')}`);
      } else {
        doc.text('Aucune donnée de santé enregistrée.');
      }

      // Présences
      section(`Présences (${presences.length} enregistrement(s))`);
      if (presences.length === 0) {
        doc.text('Aucune présence enregistrée.');
      } else {
        const presents = presences.filter((p) => (p as Record<string, unknown>)['present'] === true).length;
        const absents  = presences.length - presents;
        doc.text(`Total : ${presences.length}  |  Présents : ${presents}  |  Absents : ${absents}`);
      }

      // Acquis
      section(`Acquis scolaires (${acquis.length} compétence(s))`);
      if (acquis.length === 0) {
        doc.text('Aucun acquis enregistré.');
      } else {
        const niveauLabel: Record<string, string> = {
          acquis: 'Acquis', en_cours: "En cours d'acquisition", non_evalue: 'Non évalué',
        };
        // Grouper par domaine
        const byDomaine: Record<string, typeof acquis> = {};
        for (const a of acquis) {
          const d = String(a['domaine'] ?? 'Général');
          if (!byDomaine[d]) byDomaine[d] = [];
          byDomaine[d].push(a);
        }
        for (const [domaine, items] of Object.entries(byDomaine)) {
          doc.moveDown(0.3).font('Helvetica-Bold').text(domaine).font('Helvetica');
          for (const a of items) {
            const niveau = niveauLabel[String(a['niveau'])] ?? String(a['niveau']);
            doc.text(`  • ${String(a['competence'])} — ${niveau} (${String(a['periode'] ?? '—')})`);
          }
        }
      }

      // Messages
      section(`Messages envoyés (${messages.length})`);
      if (messages.length === 0) {
        doc.text('Aucun message envoyé.');
      } else {
        for (const m of messages.slice(0, 10)) {
          const date = m['createdAt'] ? new Date(String(m['createdAt'])).toLocaleDateString('fr-FR') : '—';
          doc.text(`  • [${date}] ${String(m['sujet'] ?? '(sans sujet)')}`);
        }
        if (messages.length > 10) doc.text(`  … et ${messages.length - 10} autre(s).`);
      }

      // Pied de page RGPD
      doc.moveDown(1.5);
      line();
      doc.fontSize(8).fillColor('#999')
        .text('Ce document a été généré automatiquement conformément à l\'Art. 20 du RGPD (droit à la portabilité des données).', { align: 'center' });

      doc.end();
    });
  }

  /** Art.17 — Droit à l'oubli (anonymisation complète) */
  async effacer(eleveId: string) {
    const id = new Types.ObjectId(eleveId);
    const eleve = await this.eleveModel.findById(id).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    // Suppression fichiers MinIO (portfolio + photo)
    const items = await this.portfolioModel.find({ eleveId: id }).lean().exec();
    await Promise.allSettled(items.map((i) => this.upload.deletePhoto(i.minioPath)));

    // Anonymisation de l'élève (effacement des PII)
    await this.eleveModel.findByIdAndUpdate(id, {
      prenom:             'ANONYMISÉ',
      nom:                'ANONYMISÉ',
      dateNaissance:      null,
      photoMinioPath:     null,
      photoUrl:           null,
      sante:              null,
      responsablesLegaux: [],
      consentementImage:  null,
      actif:              false,
    }).exec();

    // Suppression des données associées
    await Promise.all([
      this.presenceModel.deleteMany({ eleveId: id }),
      this.acquisModel.deleteMany({ eleveId: id }),
      this.portfolioModel.deleteMany({ eleveId: id }),
    ]);

    // Entrée de journal (obligatoire — conservation légale)
    await this.journalModel.create({
      ecoleId:   eleve.ecoleId,
      userId:    id.toString(),
      action:    'DELETE',
      ressource: `eleve:${eleveId}`,
      timestamp: new Date(),
    });

    return { message: 'Données personnelles effacées conformément à l\'Art. 17 RGPD' };
  }

  /** Art.21 — Droit d'opposition */
  async opposition(dto: OppositionDto, userId: string) {
    const id = new Types.ObjectId(dto.eleveId);
    const eleve = await this.eleveModel.findById(id).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    // Enregistrement de l'opposition dans le journal
    await this.journalModel.create({
      ecoleId:   eleve.ecoleId,
      userId:    userId,
      action:    'DELETE',
      ressource: `opposition:${dto.module}:${dto.eleveId}`,
      timestamp: new Date(),
    });

    return {
      message: `Opposition enregistrée pour le module "${dto.module}"`,
      eleveId: dto.eleveId,
      module:  dto.module,
      motif:   dto.motif,
    };
  }

  /** Art.30 — Registre des traitements */
  getRegistre() {
    return {
      responsable:  'Direction ENT Maternelle Bamako',
      dpo:          'À désigner',
      traitements:  REGISTRE,
      dateMAJ:      '2026-03-21',
    };
  }
}
