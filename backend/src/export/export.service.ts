import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PDFDocument = require('pdfkit') as typeof import('pdfkit');
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { CryptoService } from '../crypto/crypto.service';

@Injectable()
export class ExportService {
  constructor(
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    private crypto: CryptoService,
  ) {}

  async exportDossierPdf(eleveId: string): Promise<Buffer> {
    const eleve = await this.eleveModel.findById(eleveId).lean().exec();
    if (!eleve) throw new NotFoundException('Élève introuvable');

    return new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // En-tête
      doc.fontSize(20).font('Helvetica-Bold').text('Dossier Scolaire — ENT Maternelle Bamako', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).font('Helvetica').text(`Exporté le : ${new Date().toLocaleDateString('fr-FR')}`, { align: 'right' });
      doc.moveDown(2);

      // Identité
      doc.fontSize(14).font('Helvetica-Bold').text('Identité de l\'élève');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      doc.text(`Prénom : ${eleve.prenom}`);
      doc.text(`Nom : ${eleve.nom}`);
      doc.text(`Date de naissance : ${new Date(eleve.dateNaissance).toLocaleDateString('fr-FR')}`);
      doc.text(`Statut : ${eleve.actif ? 'Actif' : 'Archivé'}`);
      doc.moveDown(1.5);

      // Santé / PAI
      doc.fontSize(14).font('Helvetica-Bold').text('Santé / PAI');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      if (eleve.sante) {
        const allergies = this.crypto.decryptIfPresent(eleve.sante.allergies);
        const pathologies = this.crypto.decryptIfPresent(eleve.sante.pathologies);
        const traitements = this.crypto.decryptIfPresent(eleve.sante.traitements);
        const medecin = this.crypto.decryptIfPresent(eleve.sante.medecinContact);
        doc.text(`Allergies : ${allergies ?? 'Aucune'}`);
        doc.text(`Pathologies : ${pathologies ?? 'Aucune'}`);
        doc.text(`Traitements : ${traitements ?? 'Aucun'}`);
        doc.text(`Médecin contact : ${medecin ?? 'Non renseigné'}`);
      } else {
        doc.text('Aucune information de santé enregistrée.');
      }
      doc.moveDown(1.5);

      // Responsables légaux
      doc.fontSize(14).font('Helvetica-Bold').text('Responsables légaux');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      if (eleve.responsablesLegaux?.length) {
        for (const r of eleve.responsablesLegaux) {
          doc.text(`${r.type.toUpperCase()} — ${r.prenom} ${r.nom}`);
          if (r.telephone) doc.text(`  Tél. : ${r.telephone}`);
          if (r.email)     doc.text(`  Email : ${r.email}`);
          doc.text(`  Autorité parentale : ${r.autoriteParentale ? 'Oui' : 'Non'}`);
          doc.moveDown(0.5);
        }
      } else {
        doc.text('Aucun responsable légal enregistré.');
      }
      doc.moveDown(1.5);

      // Consentement image
      doc.fontSize(14).font('Helvetica-Bold').text('Droit à l\'image');
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      const c = eleve.consentementImage;
      if (c) {
        doc.text(`Accord : ${c.accord ? 'Oui' : 'Non'}`);
        if (c.dateSignature) doc.text(`Signé le : ${new Date(c.dateSignature).toLocaleDateString('fr-FR')}`);
        if (c.dateRetrait)   doc.text(`Retiré le : ${new Date(c.dateRetrait).toLocaleDateString('fr-FR')}`);
      } else {
        doc.text('Aucun consentement enregistré.');
      }
      doc.moveDown(2);

      // Pied de page RGPD
      doc.fontSize(8).fillColor('gray')
        .text('Document généré conformément au droit d\'accès (Art. 15 RGPD). Données confidentielles — usage strictement interne.', { align: 'center' });

      doc.end();
    });
  }
}
