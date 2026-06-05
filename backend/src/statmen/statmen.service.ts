import { Injectable } from '@nestjs/common';
import { FicheSignaletiqueBuilder } from './builders/fiche-signaletique.builder';
import { EffectifsElevesBuilder } from './builders/effectifs-eleves.builder';
import { PersonnelEnseignantBuilder } from './builders/personnel-enseignant.builder';
import { InventaireLocauxBuilder } from './builders/inventaire-locaux.builder';
import { ResultatsPresencesBuilder } from './builders/resultats-presences.builder';
import { StatmenXlsxFormatter } from './formatters/statmen-xlsx.formatter';

@Injectable()
export class StatmenService {
  constructor(
    private readonly ficheBuilder: FicheSignaletiqueBuilder,
    private readonly effectifsBuilder: EffectifsElevesBuilder,
    private readonly personnelBuilder: PersonnelEnseignantBuilder,
    private readonly locauxBuilder: InventaireLocauxBuilder,
    private readonly resultatsBuilder: ResultatsPresencesBuilder,
    private readonly xlsxFormatter: StatmenXlsxFormatter,
  ) {}

  async exportXlsx(ecoleId: string, anneeScol: string): Promise<Buffer> {
    // Toutes les sections en parallèle pour minimiser la latence
    const [fiche, effectifs, personnel, locaux, resultats] = await Promise.all([
      this.ficheBuilder.build(ecoleId, anneeScol),
      this.effectifsBuilder.build(ecoleId, anneeScol),
      this.personnelBuilder.build(ecoleId, anneeScol),
      this.locauxBuilder.build(ecoleId),
      this.resultatsBuilder.build(ecoleId, anneeScol),
    ]);

    return this.xlsxFormatter.format(
      fiche,
      effectifs,
      personnel,
      locaux,
      resultats,
    );
  }

  async exportSigeLocauxXlsx(
    ecoleId: string,
    anneeScol: string,
  ): Promise<Buffer> {
    const [locaux, effectifs] = await Promise.all([
      this.locauxBuilder.build(ecoleId),
      this.effectifsBuilder.build(ecoleId, anneeScol),
    ]);

    return this.xlsxFormatter.formatSigeLocaux(locaux, effectifs.totalEleves);
  }

  async preview(ecoleId: string, anneeScol: string) {
    const [fiche, effectifs, personnel, locaux, resultats] = await Promise.all([
      this.ficheBuilder.build(ecoleId, anneeScol),
      this.effectifsBuilder.build(ecoleId, anneeScol),
      this.personnelBuilder.build(ecoleId, anneeScol),
      this.locauxBuilder.build(ecoleId),
      this.resultatsBuilder.build(ecoleId, anneeScol),
    ]);

    return {
      fiche,
      effectifs,
      personnel,
      locaux,
      resultats,
      completionRate: this.computeCompletionRate(
        fiche,
        effectifs,
        personnel,
        locaux,
      ),
    };
  }

  private computeCompletionRate(
    fiche: ReturnType<FicheSignaletiqueBuilder['build']> extends Promise<
      infer T
    >
      ? T
      : never,
    effectifs: ReturnType<EffectifsElevesBuilder['build']> extends Promise<
      infer T
    >
      ? T
      : never,
    personnel: ReturnType<PersonnelEnseignantBuilder['build']> extends Promise<
      infer T
    >
      ? T
      : never,
    locaux: ReturnType<InventaireLocauxBuilder['build']> extends Promise<
      infer T
    >
      ? T
      : never,
  ): { score: number; manquants: string[] } {
    const manquants: string[] = [];

    if (!fiche.numeroAgrement) manquants.push('N° agrément école');
    if (!fiche.codeIepp) manquants.push('Code IEPP');
    if (!fiche.regionDrena) manquants.push('DRENA');
    if (!fiche.commune && !fiche.sousPrefecture)
      manquants.push('Commune ou sous-préfecture');
    if (fiche.latitude === null || fiche.longitude === null)
      manquants.push('Coordonnées GPS');
    if (effectifs.totalEleves === 0) manquants.push('Effectifs élèves');
    if (personnel.sansProfil > 0)
      manquants.push(`${personnel.sansProfil} enseignant(s) sans profil`);
    if (locaux.totalLocaux === 0) manquants.push('Inventaire des locaux');

    const total = 8;
    const score = Math.round(((total - manquants.length) / total) * 100);
    return { score, manquants };
  }
}
