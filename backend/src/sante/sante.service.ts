import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { CryptoService } from '../crypto/crypto.service';
import { UpdateSanteDto } from './dto/update-sante.dto';

@Injectable()
export class SanteService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    private crypto: CryptoService,
  ) {}

  async getSante(eleveId: string) {
    const eleve = await this.eleveModel.findById(eleveId).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    if (!eleve.sante) return null;

    return {
      allergies:      this.crypto.decryptIfPresent(eleve.sante.allergies),
      pathologies:    this.crypto.decryptIfPresent(eleve.sante.pathologies),
      traitements:    this.crypto.decryptIfPresent(eleve.sante.traitements),
      medecinContact: this.crypto.decryptIfPresent(eleve.sante.medecinContact),
      updatedAt:      eleve.sante.updatedAt,
    };
  }

  async updateSante(eleveId: string, dto: UpdateSanteDto) {
    const eleve = await this.eleveModel.findById(eleveId).exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    eleve.sante = {
      allergies:      this.crypto.encryptIfPresent(dto.allergies ?? null),
      pathologies:    this.crypto.encryptIfPresent(dto.pathologies ?? null),
      traitements:    this.crypto.encryptIfPresent(dto.traitements ?? null),
      medecinContact: this.crypto.encryptIfPresent(dto.medecinContact ?? null),
      updatedAt:      new Date(),
    };

    await eleve.save();

    return {
      allergies:      dto.allergies ?? null,
      pathologies:    dto.pathologies ?? null,
      traitements:    dto.traitements ?? null,
      medecinContact: dto.medecinContact ?? null,
      updatedAt:      eleve.sante.updatedAt,
    };
  }
}
