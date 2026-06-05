import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { FicheSignaletique } from '../builders/fiche-signaletique.builder';
import { EffectifsEleves } from '../builders/effectifs-eleves.builder';
import { PersonnelEnseignant } from '../builders/personnel-enseignant.builder';
import { InventaireLocaux } from '../builders/inventaire-locaux.builder';
import { ResultatsPresences } from '../builders/resultats-presences.builder';

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF1A5C38' },
};
const HEADER_FONT: Partial<ExcelJS.Font> = {
  bold: true,
  color: { argb: 'FFFFFFFF' },
  size: 11,
};
const TOTAL_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFE8F5E9' },
};
const BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin' },
  left: { style: 'thin' },
  bottom: { style: 'thin' },
  right: { style: 'thin' },
};

function styleHeader(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.border = BORDER;
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });
  row.height = 20;
}

function styleData(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.border = BORDER;
    cell.alignment = { vertical: 'middle' };
  });
}

function styleTotal(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.fill = TOTAL_FILL;
    cell.font = { bold: true };
    cell.border = BORDER;
  });
}

@Injectable()
export class StatmenXlsxFormatter {
  async format(
    fiche: FicheSignaletique,
    effectifs: EffectifsEleves,
    personnel: PersonnelEnseignant,
    locaux: InventaireLocaux,
    resultats: ResultatsPresences,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'DoniSô';
    wb.created = new Date();
    wb.modified = new Date();

    this.buildFicheSheet(wb, fiche);
    this.buildEffectifsSheet(wb, effectifs);
    this.buildPersonnelSheet(wb, personnel);
    this.buildLocauxSheet(wb, locaux);
    this.buildResultatsSheet(wb, resultats);

    const buffer = await wb.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async formatSigeLocaux(
    locaux: InventaireLocaux,
    totalEleves: number,
  ): Promise<Buffer> {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'DoniSô';
    wb.created = new Date();
    wb.modified = new Date();

    this.buildSigeListeLocauxSheet(wb, locaux);
    this.buildSigeEquipementsSheet(wb, locaux);
    this.buildSigeInfrastructuresSheet(wb, locaux);
    this.buildSigeSyntheseSheet(wb, locaux, totalEleves);

    const buffer = await wb.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  // ─── Onglet A : Fiche signalétique ──────────────────────────────────────
  private buildFicheSheet(wb: ExcelJS.Workbook, fiche: FicheSignaletique) {
    const ws = wb.addWorksheet('A - Fiche signalétique');
    ws.columns = [
      { key: 'champ', width: 35 },
      { key: 'valeur', width: 45 },
    ];

    const titleRow = ws.addRow(["FICHE SIGNALÉTIQUE DE L'ÉTABLISSEMENT", '']);
    titleRow.getCell(1).font = { bold: true, size: 13 };
    titleRow.getCell(1).fill = HEADER_FILL;
    titleRow.getCell(1).font = HEADER_FONT;
    ws.mergeCells(`A1:B1`);
    titleRow.height = 25;

    const rows: [string, string | number | null][] = [
      ["Nom de l'établissement", fiche.nomEtablissement],
      ['Année scolaire', fiche.anneeScol],
      ["Type d'établissement", fiche.typeEtablissement],
      ['Type de gestion', fiche.typeGestion],
      ['Régime', fiche.regime],
      ['Ville', fiche.ville],
      ['DRENA', fiche.regionDrena],
      ['Département', fiche.departement],
      ['Sous-préfecture', fiche.sousPrefecture],
      ['Commune', fiche.commune],
      ['Quartier / village', fiche.quartier],
      ["Zone d'implantation", fiche.zoneImplantation],
      ['Adresse', fiche.adresse],
      ['Téléphone', fiche.telephone],
      ['Email officiel', fiche.emailEtablissement],
      ['Site web', fiche.siteWeb],
      ['Code établissement ministère', fiche.codeEtablissementMinisteriel],
      ['Code STATMEN', fiche.codeStatmen],
      ["N° d'agrément", fiche.numeroAgrement],
      ["Date d'ouverture", fiche.dateOuverture],
      ['Code IEPP', fiche.codeIepp],
      ['Latitude', fiche.latitude],
      ['Longitude', fiche.longitude],
      ['Directeur / responsable', fiche.directeurNom],
      ['Téléphone direction', fiche.directeurTelephone],
      ['Email direction', fiche.directeurEmail],
    ];

    for (const [champ, valeur] of rows) {
      const row = ws.addRow([champ, valeur ?? 'Non renseigné']);
      styleData(row);
      row.getCell(1).font = { bold: true };
    }
  }

  // ─── Onglet B : Effectifs élèves ─────────────────────────────────────────
  private buildEffectifsSheet(
    wb: ExcelJS.Workbook,
    effectifs: EffectifsEleves,
  ) {
    const ws = wb.addWorksheet('B - Effectifs élèves');
    ws.columns = [
      { key: 'section', header: 'Classe', width: 18 },
      { key: 'niveau', header: 'Niveau', width: 10 },
      { key: 'garcons', header: 'Garçons', width: 12 },
      { key: 'filles', header: 'Filles', width: 12 },
      { key: 'total', header: 'Total', width: 10 },
      { key: 'ivoiriens', header: 'CI', width: 10 },
      { key: 'etrangers', header: 'Étrangers', width: 12 },
      { key: 'capacite', header: 'Capacité', width: 12 },
      { key: 'taux', header: 'Remplissage %', width: 16 },
    ];

    styleHeader(ws.getRow(1));

    for (const l of effectifs.lignes) {
      const row = ws.addRow({
        section: l.sectionNom,
        niveau: l.niveau,
        garcons: l.garcons,
        filles: l.filles,
        total: l.total,
        ivoiriens: l.ivoiriens,
        etrangers: l.etrangers,
        capacite: l.capacite,
        taux: `${l.tauxRemplissage}%`,
      });
      styleData(row);
    }

    const totRow = ws.addRow({
      section: 'TOTAL',
      niveau: '',
      garcons: effectifs.totalGarcons,
      filles: effectifs.totalFilles,
      total: effectifs.totalEleves,
      ivoiriens: effectifs.totalIvoiriens,
      etrangers: effectifs.totalEtrangers,
      capacite: '',
      taux: '',
    });
    styleTotal(totRow);
  }

  // ─── Onglet C : Personnel enseignant ─────────────────────────────────────
  private buildPersonnelSheet(
    wb: ExcelJS.Workbook,
    personnel: PersonnelEnseignant,
  ) {
    const ws = wb.addWorksheet('C - Personnel enseignant');
    ws.columns = [
      { key: 'nom', header: 'Nom', width: 18 },
      { key: 'prenom', header: 'Prénom', width: 18 },
      { key: 'email', header: 'Email', width: 28 },
      { key: 'classes', header: 'Classe(s)', width: 20 },
      { key: 'statut', header: 'Statut emploi', width: 16 },
      { key: 'diplome', header: 'Diplôme principal', width: 20 },
      { key: 'experience', header: 'Expérience (ans)', width: 18 },
    ];

    styleHeader(ws.getRow(1));

    for (const l of personnel.lignes) {
      const row = ws.addRow({
        nom: l.nom,
        prenom: l.prenom,
        email: l.email,
        classes: l.classesAssignees.join(', ') || '—',
        statut: l.statutEmploi,
        diplome: l.diplomePrincipal ?? 'Non renseigné',
        experience: l.anneeExperience ?? '—',
      });
      styleData(row);
      // Alerte visuelle si profil incomplet
      if (l.statutEmploi === 'non renseigné') {
        row.getCell('statut').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFF9C4' },
        };
      }
    }

    // Résumé bas de page
    ws.addRow([]);
    const resumeRow = ws.addRow([
      `Total : ${personnel.totalEnseignants} enseignant(s) — ` +
        `${personnel.avecProfil} avec profil complet, ` +
        `${personnel.sansProfil} sans profil`,
    ]);
    resumeRow.getCell(1).font = { italic: true };
  }

  // ─── Onglet D : Inventaire des locaux ───────────────────────────────────
  private buildLocauxSheet(wb: ExcelJS.Workbook, locaux: InventaireLocaux) {
    const ws = wb.addWorksheet('D - Inventaire locaux');
    ws.columns = [
      { key: 'nom', header: 'Nom du local', width: 22 },
      { key: 'type', header: 'Type', width: 20 },
      { key: 'superficie', header: 'Superficie (m²)', width: 16 },
      { key: 'capacite', header: 'Capacité', width: 12 },
      { key: 'etat', header: 'État', width: 14 },
      { key: 'equipements', header: 'Équipements', width: 40 },
    ];

    styleHeader(ws.getRow(1));

    for (const l of locaux.lignes) {
      const row = ws.addRow({
        nom: l.nom,
        type: l.type,
        superficie: l.superficie ?? '—',
        capacite: l.capacite ?? '—',
        etat: l.etat,
        equipements: l.equipements.join(', ') || '—',
      });
      styleData(row);
      if (l.etat === 'degrade') {
        row.getCell('etat').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFCDD2' },
        };
      }
    }

    ws.addRow([]);
    const resumeRow = ws.addRow([
      `Total : ${locaux.totalLocaux} local/locaux — ` +
        `${locaux.sallesClasse} salle(s) de classe, ` +
        `${locaux.autresLocaux} autre(s)` +
        (locaux.alertesDegradees.length > 0
          ? ` | ⚠ Dégradés : ${locaux.alertesDegradees.join(', ')}`
          : ''),
    ]);
    resumeRow.getCell(1).font = { italic: true };
  }

  private buildSigeListeLocauxSheet(
    wb: ExcelJS.Workbook,
    locaux: InventaireLocaux,
  ) {
    const ws = wb.addWorksheet('Liste des locaux');
    ws.columns = [
      { key: 'idLocal', header: 'ID_Local', width: 12 },
      { key: 'nomLocal', header: 'Nom_Local', width: 28 },
      { key: 'typeLocal', header: 'Type_Local', width: 18 },
      { key: 'sousType', header: 'Sous_Type', width: 16 },
      { key: 'usage', header: 'Usage', width: 18 },
      { key: 'capacite', header: 'Capacité', width: 12 },
      { key: 'superficie', header: 'Superficie_m2', width: 16 },
      { key: 'etat', header: 'État', width: 14 },
      { key: 'site', header: 'Site', width: 18 },
      { key: 'commentaires', header: 'Commentaires', width: 40 },
    ];
    styleHeader(ws.getRow(1));

    for (const l of locaux.lignes) {
      styleData(
        ws.addRow({
          idLocal: l.idLocal,
          nomLocal: l.nom,
          typeLocal: this.sigeTypeLocal(l.type),
          sousType: this.sigeSousType(l.sousType),
          usage: this.sigeUsage(l.usage),
          capacite: l.capacite ?? '',
          superficie: l.superficie ?? '',
          etat: this.sigeEtat(l.etat),
          site: l.site ?? '',
          commentaires: l.commentaires ?? '',
        }),
      );
    }
  }

  private buildSigeEquipementsSheet(
    wb: ExcelJS.Workbook,
    locaux: InventaireLocaux,
  ) {
    const ws = wb.addWorksheet('Équipements par local');
    ws.columns = [
      { key: 'idLocal', header: 'ID_Local', width: 12 },
      { key: 'equipement', header: 'Équipement', width: 28 },
      { key: 'quantite', header: 'Quantité', width: 12 },
      { key: 'etat', header: 'État_Équipement', width: 18 },
    ];
    styleHeader(ws.getRow(1));

    for (const l of locaux.lignes) {
      if (l.equipementsDetails.length === 0) {
        styleData(
          ws.addRow({
            idLocal: l.idLocal,
            equipement: '',
            quantite: '',
            etat: '',
          }),
        );
        continue;
      }

      for (const equipement of l.equipementsDetails) {
        styleData(
          ws.addRow({
            idLocal: l.idLocal,
            equipement: equipement.nom,
            quantite: equipement.quantite,
            etat: this.sigeEtat(equipement.etat),
          }),
        );
      }
    }
  }

  private buildSigeInfrastructuresSheet(
    wb: ExcelJS.Workbook,
    locaux: InventaireLocaux,
  ) {
    const ws = wb.addWorksheet('Infrastructures générales');
    ws.columns = [
      { key: 'cloture', header: 'Clôture', width: 16 },
      { key: 'toilettesFilles', header: 'Toilettes_Filles', width: 18 },
      { key: 'toilettesGarcons', header: 'Toilettes_Garçons', width: 20 },
      { key: 'etatToilettes', header: 'État_Toilettes', width: 18 },
      { key: 'pointEau', header: 'Point_Eau', width: 14 },
      { key: 'electricite', header: 'Électricité', width: 14 },
      { key: 'internet', header: 'Connexion_Internet', width: 22 },
      { key: 'aireJeux', header: 'Aire_Jeux', width: 14 },
      { key: 'bibliotheque', header: 'Bibliothèque', width: 16 },
      { key: 'salleInfo', header: 'Salle_Informatique', width: 20 },
    ];
    styleHeader(ws.getRow(1));

    const has = (needle: string) =>
      locaux.lignes.some((l) =>
        `${l.nom} ${l.type} ${l.equipements.join(' ')} ${l.commentaires ?? ''}`
          .toLowerCase()
          .includes(needle),
      );
    const sanitaires = locaux.lignes.filter((l) => l.type === 'bloc_sanitaire');
    const etatSanitaires = sanitaires.some((l) => l.etat === 'degrade')
      ? 'Mauvais'
      : sanitaires.some((l) => l.etat === 'acceptable')
        ? 'Moyen'
        : sanitaires.length > 0
          ? 'Bon'
          : '';

    styleData(
      ws.addRow({
        cloture: has('cloture') || has('clôture') ? 'Oui' : '',
        toilettesFilles: '',
        toilettesGarcons: '',
        etatToilettes: etatSanitaires,
        pointEau:
          has('point eau') || has("point d'eau") || has('lavabo') ? 'Oui' : '',
        electricite:
          has('electricite') ||
          has('électricité') ||
          has('eclairage') ||
          has('éclairage')
            ? 'Oui'
            : '',
        internet: has('internet') ? 'Oui' : '',
        aireJeux: locaux.lignes.some((l) => l.type === 'cour') ? 'Oui' : '',
        bibliotheque: locaux.lignes.some((l) => l.type === 'bibliotheque')
          ? 'Oui'
          : '',
        salleInfo: has('informatique') || has('ordinateur') ? 'Oui' : '',
      }),
    );
  }

  private buildSigeSyntheseSheet(
    wb: ExcelJS.Workbook,
    locaux: InventaireLocaux,
    totalEleves: number,
  ) {
    const ws = wb.addWorksheet('Synthèse SIGE');
    ws.columns = [
      { key: 'indicateur', header: 'Indicateur', width: 30 },
      { key: 'description', header: 'Description', width: 42 },
      { key: 'valeur', header: 'Valeur', width: 18 },
    ];
    styleHeader(ws.getRow(1));

    const capaciteTotale = locaux.lignes.reduce(
      (sum, l) => sum + (l.capacite ?? 0),
      0,
    );
    const locauxBonEtat =
      locaux.totalLocaux > 0
        ? Math.round(
            (locaux.lignes.filter((l) => l.etat === 'bon').length /
              locaux.totalLocaux) *
              100,
          )
        : 0;
    const ratio =
      locaux.sallesClasse > 0
        ? Math.round((totalEleves / locaux.sallesClasse) * 10) / 10
        : '';
    const conforme =
      locaux.sallesClasse > 0 && Number(ratio) <= 45 && locauxBonEtat >= 70
        ? 'Oui'
        : 'Non';

    [
      ['Nombre_total_locaux', 'Total des locaux', locaux.totalLocaux],
      [
        'Nombre_salles_classe',
        'Total des salles pédagogiques',
        locaux.sallesClasse,
      ],
      ['Capacité_totale', 'Somme des capacités', capaciteTotale],
      ['%Locaux_en_bonétat', 'Calcul automatique', `${locauxBonEtat}%`],
      ['Ratio_élèves_par_salle', 'Élèves / salles', ratio],
      ['Conformité_normes', 'Oui / Non', conforme],
    ].forEach((row) => styleData(ws.addRow(row)));
  }

  private sigeTypeLocal(type: string): string {
    const labels: Record<string, string> = {
      salle_classe: 'Classe',
      bureau: 'Bureau',
      bloc_sanitaire: 'Sanitaire',
      cour: 'Infrastructure',
      cantine: 'Infrastructure',
      bibliotheque: 'Infrastructure',
      salle_sport: 'Infrastructure',
      infirmerie: 'Infrastructure',
      salle_repos: 'Infrastructure',
      autre: 'Autre',
    };
    return labels[type] ?? 'Autre';
  }

  private sigeSousType(value: string): string {
    const labels: Record<string, string> = {
      dur: 'Dur',
      semi_dur: 'Semi-dur',
      prefabrique: 'Préfabriqué',
    };
    return labels[value] ?? 'Dur';
  }

  private sigeUsage(value: string): string {
    const labels: Record<string, string> = {
      pedagogique: 'Pédagogique',
      administratif: 'Administratif',
      sanitaire: 'Sanitaire',
      autre: 'Autre',
    };
    return labels[value] ?? 'Autre';
  }

  private sigeEtat(value: string): string {
    const labels: Record<string, string> = {
      bon: 'Bon',
      acceptable: 'Moyen',
      degrade: 'Mauvais',
    };
    return labels[value] ?? value;
  }

  // ─── Onglet E : Résultats & présences ───────────────────────────────────
  private buildResultatsSheet(
    wb: ExcelJS.Workbook,
    resultats: ResultatsPresences,
  ) {
    const ws = wb.addWorksheet('E - Présences & acquis');

    // Section présences par classe
    ws.addRow(['PRÉSENCES PAR CLASSE']).getCell(1).font = {
      bold: true,
      size: 12,
    };
    ws.addRow([]);

    const presHeaders = ws.addRow([
      'Classe',
      'Niveau',
      'Saisies totales',
      'Taux présence %',
      'Taux absence %',
    ]);
    styleHeader(presHeaders);

    for (const p of resultats.presencesParSection) {
      const row = ws.addRow([
        p.sectionNom,
        p.niveau,
        p.totalSaisies,
        `${p.tauxPresence}%`,
        `${p.tauxAbsence}%`,
      ]);
      styleData(row);
    }

    const globalRow = ws.addRow([
      'TAUX GLOBAL',
      '',
      '',
      `${resultats.tauxPresenceGlobal}%`,
      '',
    ]);
    styleTotal(globalRow);

    ws.addRow([]);
    ws.addRow([]);

    // Section acquis par domaine
    ws.addRow(["TAUX D'ACQUISITION PAR DOMAINE"]).getCell(1).font = {
      bold: true,
      size: 12,
    };
    ws.addRow([]);

    const acquisHeaders = ws.addRow([
      'Domaine',
      'Acquis',
      'En cours',
      'Non évalué',
      'Taux acquisition %',
    ]);
    styleHeader(acquisHeaders);

    for (const a of resultats.acquisParDomaine) {
      const row = ws.addRow([
        a.domaine,
        a.acquis,
        a.enCours,
        a.nonEvalue,
        `${a.tauxAcquisition}%`,
      ]);
      styleData(row);
    }

    ws.columns = [
      { width: 30 },
      { width: 12 },
      { width: 12 },
      { width: 14 },
      { width: 20 },
    ];

    ws.addRow([]);
    ws
      .addRow([
        `Période couverte : du ${resultats.periodeDebut} au ${resultats.periodeFin}`,
      ])
      .getCell(1).font = { italic: true };
  }
}
