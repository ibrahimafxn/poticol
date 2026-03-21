import { Injectable, NotFoundException } from '@nestjs/common';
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
      userId:    id,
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
      userId:    new Types.ObjectId(userId),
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
