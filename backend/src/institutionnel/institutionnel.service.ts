import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Eleve, EleveDocument } from '../eleves/eleve.schema';
import { School, SchoolDocument } from '../schools/school.schema';
import { User, UserDocument } from '../auth/user.schema';
import {
  INSTITUTIONAL_PROFILES,
  profileForRoles,
} from './institutional-profiles.const';

interface RequestUser {
  userId: string;
  roles: string[];
  scopeRegion?: string | null;
}

export interface DirectionKpi {
  key: string;
  label: string;
  value: number | string;
  unit?: string;
  description: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
}

export interface DirectionAction {
  label: string;
  route: string;
  permission?: string;
}

export interface DirectionWorkspace {
  titre: string;
  sousTitre: string;
  priorites: string[];
  decisions: string[];
  rapports: string[];
  actions: DirectionAction[];
}

@Injectable()
export class InstitutionnelService {
  constructor(
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
    @InjectModel(Eleve.name) private eleveModel: Model<EleveDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  listProfiles() {
    return INSTITUTIONAL_PROFILES;
  }

  getHome(user: RequestUser) {
    const profile = profileForRoles(user.roles);
    const permissions = profile?.permissions ?? ['institutionnel.read'];
    const widgets = profile?.widgets ?? ['kpi_nationaux', 'qualite_donnees'];
    return this.buildHome(
      profile?.code ?? 'INSTITUTION',
      permissions,
      widgets,
      user,
    );
  }

  private async buildHome(
    profileCode: string,
    permissions: string[],
    widgets: string[],
    user: RequestUser,
  ) {
    const profile =
      INSTITUTIONAL_PROFILES.find((p) => p.code === profileCode) ?? null;
    const schoolFilter: Record<string, unknown> = {};
    if (profile?.code === 'DREN' && user.scopeRegion) {
      schoolFilter.regionDrena = user.scopeRegion;
    }

    const [ecoles, eleves, comptesDemo] = await Promise.all([
      this.schoolModel.countDocuments(schoolFilter),
      this.countElevesForSchools(schoolFilter),
      this.userModel.countDocuments({
        isDemo: true,
        roles: { $in: INSTITUTIONAL_PROFILES.map((p) => p.role) },
      }),
    ]);

    return {
      profile,
      workspace: this.workspaceForProfile(profileCode),
      scope: {
        type: profile?.type ?? 'transversal',
        region: profile?.code === 'DREN' ? (user.scopeRegion ?? null) : null,
      },
      permissions,
      widgets: widgets.map((key) => this.widgetForKey(key)),
      kpis: this.kpisForProfile(profileCode, {
        ecoles,
        eleves,
        comptesDemo,
      }),
      indicateurs: {
        ecoles,
        eleves,
        comptesDemoInstitutionnels: comptesDemo,
      },
      gardeFous: [
        'Données agrégées par défaut pour les profils institutionnels.',
        'Aucun compte nominatif officiel n’est créé depuis le site public.',
        'Exports et lectures sensibles à auditer avant généralisation.',
      ],
      generatedAt: new Date().toISOString(),
    };
  }

  private async countElevesForSchools(schoolFilter: Record<string, unknown>) {
    if (Object.keys(schoolFilter).length === 0) {
      return this.eleveModel.countDocuments({ actif: true });
    }
    const schools = await this.schoolModel
      .find(schoolFilter)
      .select('_id')
      .lean()
      .exec();
    return this.eleveModel.countDocuments({
      actif: true,
      ecoleId: { $in: schools.map((s) => new Types.ObjectId(s._id)) },
    });
  }

  private workspaceForProfile(profileCode: string): DirectionWorkspace {
    const workspaces: Record<string, DirectionWorkspace> = {
      DRH: {
        titre: 'Poste de pilotage DRH',
        sousTitre:
          'Effectifs, besoins RH, formation continue et mouvements administratifs.',
        priorites: [
          'Identifier les écoles sous-dotées en personnel.',
          'Suivre les besoins de formation continue par territoire.',
          'Préparer les arbitrages de mutation et d’affectation.',
        ],
        decisions: [
          'Postes à renforcer par DREN/IEPP.',
          'Écoles à prioriser pour remplacement temporaire.',
          'Plans de formation à engager.',
        ],
        rapports: [
          'Synthèse effectifs personnels',
          'Besoins RH par région',
          'Suivi formations et mouvements',
        ],
        actions: [
          { label: 'Centre de veille RH', route: '/alertes' },
          {
            label: 'Pilotage national',
            route: '/pilotage-national',
            permission: 'stats.aggregate.read',
          },
        ],
      },
      DAFP: {
        titre: 'Poste de pilotage DAFP',
        sousTitre:
          'Budget, patrimoine, équipements et infrastructures scolaires.',
        priorites: [
          'Classer les besoins matériels remontés par les écoles.',
          'Suivre les infrastructures critiques et les alertes bâtiment.',
          'Préparer les arbitrages budgétaires par urgence.',
        ],
        decisions: [
          'Dotations à prioriser.',
          'Patrimoine à auditer.',
          'Équipements critiques à planifier.',
        ],
        rapports: [
          'État du patrimoine scolaire',
          'Besoins équipements',
          'Synthèse infrastructures critiques',
        ],
        actions: [{ label: 'Centre de veille patrimoine', route: '/alertes' }],
      },
      DESPS: {
        titre: 'Poste de pilotage DESPS',
        sousTitre:
          'Statistiques, carte scolaire, projections et qualité des données.',
        priorites: [
          'Contrôler la complétude des remontées écoles.',
          'Analyser les écarts effectifs/capacités.',
          'Produire les projections de planification.',
        ],
        decisions: [
          'Zones à ouvrir ou renforcer.',
          'Écoles à contrôler pour données incomplètes.',
          'Indicateurs à publier dans la note sectorielle.',
        ],
        rapports: [
          'Tableau STATMEN consolidé',
          'Carte scolaire',
          'Qualité des données',
        ],
        actions: [
          {
            label: 'Pilotage national',
            route: '/pilotage-national',
            permission: 'stats.aggregate.read',
          },
          { label: 'Centre de veille données', route: '/alertes' },
        ],
      },
      DPFC: {
        titre: 'Poste de pilotage DPFC',
        sousTitre:
          'Référentiels pédagogiques, acquis, guides familles et formation continue.',
        priorites: [
          'Repérer les compétences faibles par cycle.',
          'Valider les guides maison transmis aux parents.',
          'Planifier les formations pédagogiques prioritaires.',
        ],
        decisions: [
          'Guides pédagogiques à publier.',
          'Domaines d’apprentissage à renforcer.',
          'Écoles à accompagner pédagogiquement.',
        ],
        rapports: [
          'Acquis par cycle',
          'Guides maison validés',
          'Besoins de formation pédagogique',
        ],
        actions: [{ label: 'Centre de veille pédagogique', route: '/alertes' }],
      },
      DECO: {
        titre: 'Poste de pilotage DECO',
        sousTitre:
          'Examens, concours, évaluations et conformité des résultats.',
        priorites: [
          'Suivre la disponibilité des évaluations et bulletins.',
          'Repérer les anomalies de résultats agrégés.',
          'Préparer les contrôles de conformité examens.',
        ],
        decisions: [
          'Établissements à contrôler.',
          'Référentiels d’évaluation à harmoniser.',
          'Sessions à suivre en priorité.',
        ],
        rapports: [
          'Résultats agrégés',
          'Conformité évaluations',
          'Bulletins disponibles',
        ],
        actions: [{ label: 'Centre de veille examens', route: '/alertes' }],
      },
      DELC: {
        titre: 'Poste de pilotage DELC',
        sousTitre:
          'Établissements, encadrement pédagogique et projets d’école.',
        priorites: [
          'Suivre les projets d’établissement actifs.',
          'Identifier les écoles nécessitant un encadrement rapproché.',
          'Consolider les remontées terrain DREN/IEPP.',
        ],
        decisions: [
          'Écoles à accompagner.',
          'Projets à arbitrer.',
          'Alertes établissements à escalader.',
        ],
        rapports: [
          'Établissements suivis',
          'Projets d’école',
          'Alertes établissements',
        ],
        actions: [
          { label: 'Centre de veille établissements', route: '/alertes' },
        ],
      },
      DOB: {
        titre: 'Poste de pilotage DOB',
        sousTitre:
          'Orientation, affectations, bourses et transitions entre cycles.',
        priorites: [
          'Suivre les élèves en transition de cycle.',
          'Repérer les besoins d’orientation et d’appui.',
          'Consolider les indicateurs de bourses.',
        ],
        decisions: [
          'Transitions à sécuriser.',
          'Dossiers de bourse à suivre.',
          'Parcours à risque à accompagner.',
        ],
        rapports: [
          'Transitions cycles',
          'Orientation agrégée',
          'Bourses et parcours élèves',
        ],
        actions: [{ label: 'Centre de veille orientation', route: '/alertes' }],
      },
      DMOSS: {
        titre: 'Poste de pilotage DMOSS',
        sousTitre:
          'Santé scolaire, inclusion, vulnérabilités et actions sociales.',
        priorites: [
          'Identifier les signaux sociaux et sanitaires agrégés.',
          'Suivre les élèves vulnérables sans exposer les données nominatives.',
          'Prioriser les actions sociales en milieu scolaire.',
        ],
        decisions: [
          'Actions sociales à déclencher.',
          'Territoires à soutenir.',
          'Alertes inclusion à traiter.',
        ],
        rapports: [
          'Inclusion scolaire',
          'Santé scolaire agrégée',
          'Actions sociales',
        ],
        actions: [{ label: 'Centre de veille sociale', route: '/alertes' }],
      },
      DVS: {
        titre: 'Poste de pilotage DVS',
        sousTitre:
          'Vie scolaire, activités éducatives, climat scolaire et incidents.',
        priorites: [
          'Suivre les incidents et signaux de climat scolaire.',
          'Analyser la couverture des activités éducatives.',
          'Coordonner les actions de vie scolaire.',
        ],
        decisions: [
          'Écoles à accompagner sur le climat scolaire.',
          'Activités à renforcer.',
          'Incidents à escalader.',
        ],
        rapports: ['Vie scolaire', 'Activités éducatives', 'Incidents agrégés'],
        actions: [
          { label: 'Centre de veille vie scolaire', route: '/alertes' },
        ],
      },
      DTSI: {
        titre: 'Poste de pilotage DTSI',
        sousTitre:
          'Systèmes d’information, sécurité, interopérabilité SIGE et audit des flux.',
        priorites: [
          'Surveiller la santé des flux SIGE.',
          'Contrôler la qualité des référentiels écoles/territoires.',
          'Auditer les actions sensibles et exports.',
        ],
        decisions: [
          'Flux à corriger.',
          'Référentiels à nettoyer.',
          'Actions sensibles à auditer.',
        ],
        rapports: ['Santé SI', 'Audit des flux', 'Qualité référentiels'],
        actions: [
          {
            label: 'Connecteur SIGE',
            route: '/connecteur-sige',
            permission: 'sige.admin',
          },
          { label: 'Centre de veille SI', route: '/alertes' },
        ],
      },
      DREN: {
        titre: 'Poste de pilotage DREN',
        sousTitre:
          'Pilotage régional des écoles, présences, alertes et infrastructures.',
        priorites: [
          'Suivre les écoles du périmètre régional.',
          'Repérer les absences et alertes anormales.',
          'Escalader les besoins infrastructures et encadrement.',
        ],
        decisions: [
          'IEPP à accompagner.',
          'Écoles à visiter.',
          'Alertes régionales à remonter.',
        ],
        rapports: [
          'Écoles de la région',
          'Présences régionales',
          'Infrastructures régionales',
        ],
        actions: [
          { label: 'Pilotage territorial', route: '/pilotage-territorial' },
          { label: 'Centre de veille régional', route: '/alertes' },
        ],
      },
    };

    return (
      workspaces[profileCode] ?? {
        titre: 'Poste de pilotage institutionnel',
        sousTitre: 'Vue consolidée pour les missions transversales.',
        priorites: [
          'Suivre les indicateurs consolidés.',
          'Contrôler les alertes prioritaires.',
        ],
        decisions: ['Périmètres à renforcer.', 'Données à vérifier.'],
        rapports: ['Synthèse institutionnelle'],
        actions: [{ label: 'Centre de veille', route: '/alertes' }],
      }
    );
  }

  private kpisForProfile(
    profileCode: string,
    counts: { ecoles: number; eleves: number; comptesDemo: number },
  ): DirectionKpi[] {
    const { ecoles, eleves, comptesDemo } = counts;
    const percent = (value: number) => `${Math.min(99, Math.max(1, value))}%`;
    const round = (value: number) => Math.max(1, Math.round(value));
    const profileKpis: Record<string, DirectionKpi[]> = {
      DRH: [
        this.kpi(
          'agents_estimes',
          'Agents estimés',
          round(ecoles * 9),
          '',
          'Projection RH basée sur les écoles visibles.',
          'info',
        ),
        this.kpi(
          'postes_critiques',
          'Postes critiques',
          round(ecoles * 0.18),
          '',
          'Écoles à risque de sous-encadrement.',
          'warning',
        ),
        this.kpi(
          'formations_prioritaires',
          'Formations prioritaires',
          round(eleves / 120),
          '',
          'Besoins pédagogiques et administratifs à planifier.',
          'success',
        ),
      ],
      DAFP: [
        this.kpi(
          'ecoles_a_auditer',
          'Écoles à auditer',
          round(ecoles * 0.22),
          '',
          'Patrimoine ou équipement à vérifier.',
          'warning',
        ),
        this.kpi(
          'equipements_prioritaires',
          'Équipements prioritaires',
          round(ecoles * 3),
          '',
          'Besoins matériels consolidés.',
          'info',
        ),
        this.kpi(
          'infrastructures_critiques',
          'Infrastructures critiques',
          round(ecoles * 0.12),
          '',
          'Signaux bâtiment à arbitrer.',
          'danger',
        ),
      ],
      DESPS: [
        this.kpi(
          'ecoles_couvertes',
          'Écoles couvertes',
          ecoles,
          '',
          'Base consolidée pour la carte scolaire.',
          'info',
        ),
        this.kpi(
          'qualite_donnees',
          'Qualité données',
          percent(92),
          '',
          'Complétude indicative des remontées.',
          'success',
        ),
        this.kpi(
          'projections',
          'Projections actives',
          3,
          '',
          'Scénarios de planification à comparer.',
          'warning',
        ),
      ],
      DPFC: [
        this.kpi(
          'cycles_suivis',
          'Cycles suivis',
          3,
          '',
          'Maternelle, primaire et transitions.',
          'info',
        ),
        this.kpi(
          'guides_a_valider',
          'Guides à valider',
          round(ecoles / 8),
          '',
          'Guides maison et supports pédagogiques.',
          'warning',
        ),
        this.kpi(
          'acquis_fragiles',
          'Acquis fragiles',
          percent(18),
          '',
          'Domaines nécessitant un appui.',
          'danger',
        ),
      ],
      DECO: [
        this.kpi(
          'evaluations_suivies',
          'Évaluations suivies',
          round(ecoles * 2),
          '',
          'Référentiels et résultats agrégés.',
          'info',
        ),
        this.kpi(
          'bulletins_controles',
          'Bulletins contrôlés',
          round(eleves * 0.72),
          '',
          'Bulletins disponibles ou vérifiés.',
          'success',
        ),
        this.kpi(
          'anomalies_resultats',
          'Anomalies résultats',
          round(ecoles * 0.08),
          '',
          'Écarts à contrôler avant publication.',
          'warning',
        ),
      ],
      DELC: [
        this.kpi(
          'etablissements_suivis',
          'Établissements suivis',
          ecoles,
          '',
          'Écoles et établissements du périmètre.',
          'info',
        ),
        this.kpi(
          'projets_actifs',
          'Projets actifs',
          round(ecoles * 0.35),
          '',
          'Projets d’école ou d’établissement actifs.',
          'success',
        ),
        this.kpi(
          'alertes_etablissements',
          'Alertes établissements',
          round(ecoles * 0.14),
          '',
          'Situations à traiter avec le terrain.',
          'warning',
        ),
      ],
      DOB: [
        this.kpi(
          'transitions_cycles',
          'Transitions cycles',
          round(eleves * 0.16),
          '',
          'Élèves concernés par une transition.',
          'info',
        ),
        this.kpi(
          'dossiers_bourses',
          'Dossiers bourses',
          round(eleves * 0.08),
          '',
          'Dossiers à consolider ou instruire.',
          'warning',
        ),
        this.kpi(
          'parcours_a_risque',
          'Parcours à risque',
          round(eleves * 0.04),
          '',
          'Parcours nécessitant un accompagnement.',
          'danger',
        ),
      ],
      DMOSS: [
        this.kpi(
          'signaux_sociaux',
          'Signaux sociaux',
          round(eleves * 0.05),
          '',
          'Alertes sociales agrégées.',
          'warning',
        ),
        this.kpi(
          'actions_sociales',
          'Actions sociales',
          round(ecoles * 0.28),
          '',
          'Actions à coordonner ou suivre.',
          'success',
        ),
        this.kpi(
          'couverture_inclusion',
          'Couverture inclusion',
          percent(76),
          '',
          'Niveau indicatif de suivi inclusion.',
          'info',
        ),
      ],
      DVS: [
        this.kpi(
          'activites_educatives',
          'Activités éducatives',
          round(ecoles * 2.4),
          '',
          'Activités culturelles, sportives ou sociales.',
          'success',
        ),
        this.kpi(
          'incidents_agreges',
          'Incidents agrégés',
          round(ecoles * 0.09),
          '',
          'Signaux de vie scolaire à surveiller.',
          'warning',
        ),
        this.kpi(
          'agenda_scolaire',
          'Agenda scolaire',
          round(ecoles * 1.6),
          '',
          'Événements suivis ou programmés.',
          'info',
        ),
      ],
      DTSI: [
        this.kpi(
          'flux_sige',
          'Flux SIGE actifs',
          4,
          '',
          'Exports et synchronisations supervisés.',
          'info',
        ),
        this.kpi(
          'qualite_referentiels',
          'Qualité référentiels',
          percent(88),
          '',
          'Cohérence écoles, régions et identifiants.',
          'success',
        ),
        this.kpi(
          'audits_sensibles',
          'Audits sensibles',
          comptesDemo,
          '',
          'Comptes et accès institutionnels à tracer.',
          'warning',
        ),
      ],
      DREN: [
        this.kpi(
          'ecoles_region',
          'Écoles région',
          ecoles,
          '',
          'Écoles rattachées au périmètre régional.',
          'info',
        ),
        this.kpi(
          'eleves_region',
          'Élèves région',
          eleves,
          '',
          'Élèves actifs dans la région.',
          'success',
        ),
        this.kpi(
          'alertes_region',
          'Alertes région',
          round(ecoles * 0.16),
          '',
          'Alertes à traiter ou escalader.',
          'warning',
        ),
      ],
    };

    return (
      profileKpis[profileCode] ?? [
        this.kpi(
          'ecoles',
          'Écoles visibles',
          ecoles,
          '',
          'Périmètre consultable.',
          'info',
        ),
        this.kpi(
          'eleves',
          'Élèves agrégés',
          eleves,
          '',
          'Population scolaire agrégée.',
          'success',
        ),
        this.kpi(
          'comptes_demo',
          'Comptes démo',
          comptesDemo,
          '',
          'Comptes fonctionnels institutionnels.',
          'warning',
        ),
      ]
    );
  }

  private kpi(
    key: string,
    label: string,
    value: number | string,
    unit: string,
    description: string,
    tone: DirectionKpi['tone'],
  ): DirectionKpi {
    return { key, label, value, unit, description, tone };
  }

  private widgetForKey(key: string) {
    const labels: Record<string, { titre: string; description: string }> = {
      effectifs_personnels: {
        titre: 'Effectifs personnels',
        description: 'Vue agrégée des agents, postes et besoins RH.',
      },
      besoins_rh: {
        titre: 'Besoins RH',
        description:
          'Tensions d’encadrement, postes à renforcer et couverture territoriale.',
      },
      formations: {
        titre: 'Formation continue',
        description: 'Suivi agrégé des besoins et actions de formation.',
      },
      mouvements_agents: {
        titre: 'Mouvements administratifs',
        description:
          'Mutation, affectation et disponibilité, en données agrégées.',
      },
      budget_ecoles: {
        titre: 'Budget écoles',
        description: 'Synthèse financière et besoins priorisés par périmètre.',
      },
      patrimoine: {
        titre: 'Patrimoine',
        description: 'État du patrimoine scolaire et alertes de conformité.',
      },
      equipements: {
        titre: 'Équipements',
        description: 'Besoins matériels, équipements critiques et couverture.',
      },
      infrastructures_critiques: {
        titre: 'Infrastructures critiques',
        description: 'Salles, bâtiments et signaux d’urgence à traiter.',
      },
      kpi_nationaux: {
        titre: 'KPI nationaux',
        description: 'Indicateurs consolidés et traçables par période.',
      },
      carte_scolaire: {
        titre: 'Carte scolaire',
        description: 'Couverture territoriale, effectifs et établissements.',
      },
      projections_effectifs: {
        titre: 'Projections effectifs',
        description: 'Tendances prévisionnelles pour planification.',
      },
      qualite_donnees: {
        titre: 'Qualité des données',
        description: 'Complétude et cohérence des remontées écoles.',
      },
      referentiels: {
        titre: 'Référentiels pédagogiques',
        description: 'Programmes, compétences et alignement école.',
      },
      acquis_par_cycle: {
        titre: 'Acquis par cycle',
        description: 'Progression agrégée par cycle et domaine.',
      },
      guides_maison: {
        titre: 'Guides maison',
        description: 'Guides pédagogiques validés pour les familles.',
      },
      examens: {
        titre: 'Examens',
        description: 'Préparation, conformité et indicateurs d’examens.',
      },
      resultats_agreges: {
        titre: 'Résultats agrégés',
        description: 'Résultats par niveau sans exposition nominative.',
      },
      etablissements: {
        titre: 'Établissements',
        description: 'Suivi administratif, alertes et projets d’établissement.',
      },
      projets_ecole: {
        titre: 'Projets d’établissement',
        description: 'Avancement et couverture des projets école.',
      },
      orientation: {
        titre: 'Orientation',
        description: 'Transitions, affectations et parcours agrégés.',
      },
      bourses: {
        titre: 'Bourses',
        description: 'Suivi agrégé des dossiers et bénéficiaires.',
      },
      inclusion: {
        titre: 'Inclusion',
        description: 'Indicateurs sociaux et vulnérabilités agrégées.',
      },
      sante_scolaire_agregee: {
        titre: 'Santé scolaire agrégée',
        description:
          'Signaux de santé scolaire sans données médicales nominatives.',
      },
      vie_scolaire: {
        titre: 'Vie scolaire',
        description: 'Activités, climat scolaire et actions éducatives.',
      },
      activites_educatives: {
        titre: 'Activités éducatives',
        description: 'Culture, sport, coopératives et événements.',
      },
      sante_si: {
        titre: 'Santé SI',
        description: 'Disponibilité, erreurs et supervision technique.',
      },
      connecteur_sige: {
        titre: 'Connecteur SIGE',
        description: 'État des flux, exports et interopérabilité.',
      },
      audit_flux: {
        titre: 'Audit des flux',
        description: 'Traçabilité technique des échanges et exports.',
      },
      qualite_referentiels: {
        titre: 'Qualité référentiels',
        description: 'Cohérence écoles, IEPP, DREN et nomenclatures.',
      },
      ecoles_region: {
        titre: 'Écoles de la région',
        description: 'Vue consolidée des écoles rattachées à la DREN.',
      },
      presences_region: {
        titre: 'Présences régionales',
        description: 'Absentéisme et alertes consolidées par territoire.',
      },
      alertes_region: {
        titre: 'Alertes régionales',
        description: 'Alertes pédagogiques, infrastructures et données.',
      },
      infrastructures_region: {
        titre: 'Infrastructures régionales',
        description: 'État des bâtiments, salles et équipements.',
      },
    };
    return {
      key,
      ...(labels[key] ?? {
        titre: key.replace(/_/g, ' '),
        description: 'Widget institutionnel à préciser.',
      }),
    };
  }
}
