import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Eleve, EleveDocument, ResponsableLegalSubdoc } from '../eleves/eleve.schema';
import { CryptoService } from '../crypto/crypto.service';
import { UpdateFamilleDto } from './dto/update-famille.dto';
import { ResponsableLegalDto } from './dto/responsable-legal.dto';

@Injectable()
export class FamilleService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    private crypto: CryptoService,
  ) {}

  async getFamille(eleveId: string) {
    const eleve = await this.eleveModel.findById(eleveId).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    return eleve.responsablesLegaux.map((r) => this.decrypt(r));
  }

  async updateFamille(eleveId: string, dto: UpdateFamilleDto) {
    const eleve = await this.eleveModel.findById(eleveId).exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    eleve.responsablesLegaux = dto.responsablesLegaux.map((r) => this.encrypt(r));
    await eleve.save();

    return eleve.responsablesLegaux.map((r) => this.decrypt(r));
  }

  private encrypt(r: ResponsableLegalDto): ResponsableLegalSubdoc {
    return {
      type:               r.type,
      prenom:             r.prenom,
      nom:                r.nom,
      telephone:          r.telephone ?? null,
      email:              r.email ?? null,
      situationFamiliale: this.crypto.encryptIfPresent(r.situationFamiliale ?? null),
      autoriteParentale:  r.autoriteParentale ?? false,
    };
  }

  private decrypt(r: ResponsableLegalSubdoc): Omit<ResponsableLegalSubdoc, 'situationFamiliale'> & { situationFamiliale: string | null } {
    return {
      type:               r.type,
      prenom:             r.prenom,
      nom:                r.nom,
      telephone:          r.telephone,
      email:              r.email,
      situationFamiliale: this.crypto.decryptIfPresent(r.situationFamiliale),
      autoriteParentale:  r.autoriteParentale,
    };
  }
}
