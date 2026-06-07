import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import {
  AideMaisonApiService,
  AssistantIaObjectif,
  AssistantIaResponse,
  GuidePedagogique,
  GuidePedagogiquePayload,
  ImpactAideMaison,
  RecommandationStaff,
  StatutGuidePedagogique,
  StatutRecommandationParentale,
} from '../../core/services/aide-maison-api.service';
import { Eleve, ElevesApiService } from '../../core/services/eleves-api.service';

type StaffAideTab = 'assistant' | 'diagnostics' | 'recommandations' | 'guides' | 'impact';

const EMPTY_GUIDE: GuidePedagogiquePayload = {
  titre: '',
  domaine: '',
  matiere: '',
  competence: '',
  langue: 'FR',
  dureeMinutes: 15,
  materiel: [],
  objectifParent: '',
  activites: [{ titre: '', consigne: '', dureeMinutes: 10 }],
};

@Component({
  selector: 'app-staff-aide-maison',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff-aide-maison.component.html',
  styleUrls: ['./staff-aide-maison.component.scss'],
})
export class StaffAideMaisonComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly elevesApi = inject(ElevesApiService);
  private readonly aideMaisonApi = inject(AideMaisonApiService);

  readonly eleves = signal<Eleve[]>([]);
  readonly guides = signal<GuidePedagogique[]>([]);
  readonly recommandations = signal<RecommandationStaff[]>([]);
  readonly impact = signal<ImpactAideMaison | null>(null);
  readonly selectedEleveId = signal('');
  readonly activeTab = signal<StaffAideTab>('assistant');
  readonly aiObjectif = signal<AssistantIaObjectif>('resume_enseignant');
  readonly aiQuestion = signal('');
  readonly aiResponse = signal<AssistantIaResponse | null>(null);
  readonly guideFilter = signal<StatutGuidePedagogique | ''>('');
  readonly recoFilter = signal<StatutRecommandationParentale | ''>('');
  readonly loading = signal(true);
  readonly actionLoading = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  guideDraft: GuidePedagogiquePayload = structuredClone(EMPTY_GUIDE);
  materielText = '';
  refusMotif = '';

  readonly canManage = computed(
    () => this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN'),
  );

  readonly stats = computed(() => {
    const recos = this.recommandations();
    const guides = this.guides();
    return {
      guidesValides: guides.filter((g) => g.statut === 'valide').length,
      candidates: recos.filter((r) => r.statut === 'candidate').length,
      publiees: recos.filter((r) => r.statut === 'publiee').length,
      elevesSuivis: new Set(recos.map((r) => r.eleveId)).size,
    };
  });

  readonly recommandationsFiltrees = computed(() => {
    const statut = this.recoFilter();
    const eleveId = this.selectedEleveId();
    return this.recommandations().filter((r) => {
      const matchesStatut = !statut || r.statut === statut;
      const matchesEleve = !eleveId || r.eleveId === eleveId;
      return matchesStatut && matchesEleve;
    });
  });

  readonly guidesFiltres = computed(() => {
    const statut = this.guideFilter();
    return statut ? this.guides().filter((g) => g.statut === statut) : this.guides();
  });

  readonly aiQuestionTemplates = computed(() => {
    const objectif = this.aiObjectif();
    if (objectif === 'priorites_direction') {
      return [
        'Quelles recommandations valider en priorité et lesquelles corriger ?',
        'Quels signaux doivent être remontés à la direction cette semaine ?',
        'Quel message court peut être publié aux parents après validation ?',
      ];
    }
    if (objectif === 'resume_enseignant') {
      return [
        'Résume les difficultés observables et propose une remédiation de classe.',
        'Quelle activité maison courte puis-je proposer sans surcharger la famille ?',
        'Quels progrès vérifier dans 7 jours ?',
      ];
    }
    if (objectif === 'analyse_bulletin') {
      return [
        'Explique les résultats avec des mots simples pour préparer un échange parent.',
        'Quelles matières reprendre en priorité à la maison ?',
        'Quels points positifs dois-je valoriser avant de parler des difficultés ?',
      ];
    }
    return [
      'Construis un plan réaliste de 7 jours avec des séances courtes.',
      'Propose une routine de vacances réalisable avec un smartphone.',
      'Donne une progression jour par jour et un critère de réussite simple.',
    ];
  });

  ngOnInit(): void {
    this.loadAll();
  }

  setTab(tab: StaffAideTab): void {
    this.activeTab.set(tab);
    this.success.set(null);
    this.error.set(null);
  }

  loadAll(): void {
    const ecoleId = this.auth.currentUser()?.ecoleId ?? '';
    if (!ecoleId) {
      this.error.set("Aucun établissement n'est rattaché à ce compte.");
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    forkJoin({
      eleves: this.elevesApi.getEleves(ecoleId),
      guides: this.aideMaisonApi.listGuides(),
      recommandations: this.aideMaisonApi.listRecommendations(),
      impact: this.canManage() ? this.aideMaisonApi.impact() : of(null),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ eleves, guides, recommandations, impact }) => {
          this.eleves.set(eleves);
          this.guides.set(guides);
          this.recommandations.set(recommandations);
          this.impact.set(impact);
          if (!this.selectedEleveId()) this.selectedEleveId.set(eleves[0]?._id ?? '');
        },
        error: () => this.error.set("Impossible de charger l'espace Aide maison."),
      });
  }

  runDiagnostic(): void {
    const eleveId = this.selectedEleveId();
    if (!eleveId) return;

    this.actionLoading.set('diagnostic');
    this.error.set(null);
    this.success.set(null);
    this.aideMaisonApi
      .runDiagnostic(eleveId)
      .pipe(finalize(() => this.actionLoading.set(null)))
      .subscribe({
        next: (res) => {
          this.success.set(`${res.total} recommandation(s) générée(s) pour validation.`);
          this.recommandations.update((list) => this.mergeRecommendations(list, res.candidates));
          this.activeTab.set('recommandations');
        },
        error: () => this.error.set('Diagnostic impossible pour cet élève.'),
      });
  }

  askAssistant(): void {
    const eleveId = this.selectedEleveId();
    if (!eleveId) return;

    const question = this.buildAssistantQuestion(eleveId);
    this.actionLoading.set('assistant');
    this.error.set(null);
    this.aideMaisonApi
      .assistantIa(eleveId, {
        objectif: this.aiObjectif(),
        question: question || undefined,
      })
      .pipe(finalize(() => this.actionLoading.set(null)))
      .subscribe({
        next: (response) => this.aiResponse.set(this.normalizeAi(response)),
        error: () => this.error.set("L'assistant IA n'a pas pu répondre pour le moment."),
      });
  }

  createGuide(): void {
    if (!this.canManage()) return;
    const payload = this.buildGuidePayload();
    if (!payload.titre || !payload.objectifParent || payload.activites.length === 0) {
      this.error.set('Titre, objectif parent et au moins une activité sont obligatoires.');
      return;
    }

    this.actionLoading.set('create-guide');
    this.aideMaisonApi
      .createGuide(payload)
      .pipe(finalize(() => this.actionLoading.set(null)))
      .subscribe({
        next: (guide) => {
          this.guides.update((list) => [guide, ...list]);
          this.resetGuideDraft();
          this.success.set('Guide créé en brouillon.');
        },
        error: () => this.error.set('Création du guide impossible.'),
      });
  }

  validateGuide(guide: GuidePedagogique): void {
    if (!this.canManage()) return;
    this.actionLoading.set(`guide:${guide._id}`);
    this.aideMaisonApi
      .validateGuide(guide._id)
      .pipe(finalize(() => this.actionLoading.set(null)))
      .subscribe({
        next: (updated) => {
          this.guides.update((list) => list.map((g) => (g._id === updated._id ? updated : g)));
          this.success.set('Guide validé.');
        },
        error: () => this.error.set('Validation du guide impossible.'),
      });
  }

  validateRecommendation(reco: RecommandationStaff): void {
    this.updateRecommendation(reco._id, 'validate', () =>
      this.aideMaisonApi.validateRecommendation(reco._id),
    );
  }

  publishRecommendation(reco: RecommandationStaff): void {
    this.updateRecommendation(reco._id, 'publish', () =>
      this.aideMaisonApi.publishRecommendation(reco._id),
    );
  }

  refuseRecommendation(reco: RecommandationStaff): void {
    this.updateRecommendation(reco._id, 'refuse', () =>
      this.aideMaisonApi.refuseRecommendation(reco._id, this.refusMotif),
    );
  }

  addActivity(): void {
    this.guideDraft.activites.push({ titre: '', consigne: '', dureeMinutes: 10 });
  }

  removeActivity(index: number): void {
    this.guideDraft.activites.splice(index, 1);
  }

  useQuestionTemplate(question: string): void {
    this.aiQuestion.set(question);
  }

  fillGuideFromAssistant(ai: AssistantIaResponse): void {
    const draft = ai.reponse.brouillonGuide;
    const firstAdvice = ai.reponse.conseilsParent[0];
    if (!draft && !firstAdvice) {
      this.error.set("Aucune proposition IA exploitable pour créer un guide.");
      return;
    }

    const pedagogicalContext = this.bestRecommendationForSelectedStudent();
    this.guideDraft = {
      titre: draft?.titre || firstAdvice?.titre || 'Guide maison Doniso',
      domaine: pedagogicalContext?.domaine || '',
      matiere: pedagogicalContext?.matiere || '',
      competence: pedagogicalContext?.competence || '',
      langue: 'FR',
      dureeMinutes: draft?.dureeMinutes || firstAdvice?.dureeMinutes || 15,
      materiel: draft?.materiel || firstAdvice?.materiel || [],
      objectifParent:
        draft?.objectifParent ||
        firstAdvice?.action ||
        'Aider l’enfant avec une activité courte et réalisable à la maison.',
      activites:
        (draft?.activites?.length ?? 0) > 0
          ? (draft?.activites ?? []).map((activite) => ({ ...activite }))
          : [
              {
                titre: firstAdvice?.titre || 'Activité maison',
                consigne: firstAdvice?.action || 'Faire une activité courte avec l’enfant.',
                dureeMinutes: firstAdvice?.dureeMinutes || 15,
              },
            ],
    };
    this.materielText = (this.guideDraft.materiel ?? []).join(', ');
    this.activeTab.set('guides');
    this.success.set('Brouillon de guide prérempli depuis la réponse IA.');
  }

  eleveLabel(eleveId: string): string {
    const e = this.eleves().find((item) => item._id === eleveId);
    return e ? `${e.prenom} ${e.nom}` : 'Élève';
  }

  guideLabel(guide: GuidePedagogique | string | null): string {
    if (!guide) return 'Guide à associer';
    if (typeof guide === 'string') {
      return this.guides().find((g) => g._id === guide)?.titre ?? 'Guide associé';
    }
    return guide.titre;
  }

  statutRecoLabel(statut: StatutRecommandationParentale): string {
    return (
      {
        candidate: 'À valider',
        validee: 'Validée',
        publiee: 'Publiée',
        refusee: 'Refusée',
      } satisfies Record<StatutRecommandationParentale, string>
    )[statut];
  }

  statutGuideLabel(statut: StatutGuidePedagogique): string {
    return (
      {
        brouillon: 'Brouillon',
        valide: 'Validé',
        archive: 'Archivé',
      } satisfies Record<StatutGuidePedagogique, string>
    )[statut];
  }

  aiModeLabel(response: AssistantIaResponse): string {
    return response.externalCall ? 'IA externe active' : 'Mode sécurisé Doniso';
  }

  private updateRecommendation(
    id: string,
    action: 'validate' | 'publish' | 'refuse',
    request: () => ReturnType<AideMaisonApiService['validateRecommendation']>,
  ): void {
    if (!this.canManage()) return;
    this.actionLoading.set(`reco:${id}:${action}`);
    this.error.set(null);
    request()
      .pipe(finalize(() => this.actionLoading.set(null)))
      .subscribe({
        next: (updated) => {
          this.recommandations.update((list) =>
            list.map((r) => (r._id === updated._id ? updated : r)),
          );
          this.success.set('Recommandation mise à jour.');
          this.refusMotif = '';
        },
        error: () => this.error.set('Mise à jour de la recommandation impossible.'),
      });
  }

  private buildGuidePayload(): GuidePedagogiquePayload {
    return {
      ...this.guideDraft,
      domaine: this.guideDraft.domaine || null,
      matiere: this.guideDraft.matiere || null,
      competence: this.guideDraft.competence || null,
      materiel: this.materielText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      activites: this.guideDraft.activites.filter((a) => a.titre.trim() && a.consigne.trim()),
    };
  }

  private resetGuideDraft(): void {
    this.guideDraft = structuredClone(EMPTY_GUIDE);
    this.materielText = '';
  }

  private mergeRecommendations(
    current: RecommandationStaff[],
    incoming: RecommandationStaff[],
  ): RecommandationStaff[] {
    const byId = new Map(current.map((r) => [r._id, r]));
    for (const reco of incoming) byId.set(reco._id, reco);
    return [...byId.values()];
  }

  private buildAssistantQuestion(eleveId: string): string | undefined {
    const manualQuestion = this.aiQuestion().trim();
    const recoContext = this.recommandations()
      .filter((r) => r.eleveId === eleveId && r.statut !== 'refusee')
      .slice(0, 3)
      .map((r) => {
        const cible = [r.matiere ?? r.domaine, r.competence].filter(Boolean).join(' / ');
        return `${r.statut}: ${cible || r.domaine} (${r.scorePriorite}/100)`;
      })
      .join('; ');
    const parts = [
      manualQuestion,
      recoContext ? `Recommandations Donisô existantes: ${recoContext}.` : '',
    ].filter(Boolean);
    const merged = parts.join(' ');
    return merged ? merged.slice(0, 500) : undefined;
  }

  private normalizeAi(response: AssistantIaResponse): AssistantIaResponse {
    const normalizedGuide = response.reponse?.brouillonGuide;
    return {
      ...response,
      reponse: {
        resume: response.reponse?.resume ?? 'Synthèse Doniso prête.',
        forces: Array.isArray(response.reponse?.forces) ? response.reponse.forces : [],
        pointsAttention: Array.isArray(response.reponse?.pointsAttention)
          ? response.reponse.pointsAttention
          : [],
        conseilsParent: Array.isArray(response.reponse?.conseilsParent)
          ? response.reponse.conseilsParent
          : [],
        planEtude7Jours: Array.isArray(response.reponse?.planEtude7Jours)
          ? response.reponse.planEtude7Jours
          : [],
        alertes: Array.isArray(response.reponse?.alertes) ? response.reponse.alertes : [],
        prochainsPas: Array.isArray(response.reponse?.prochainsPas)
          ? response.reponse.prochainsPas
          : [],
        preuvesUtilisees: Array.isArray(response.reponse?.preuvesUtilisees)
          ? response.reponse.preuvesUtilisees
          : [],
        messageParentPret:
          typeof response.reponse?.messageParentPret === 'string'
            ? response.reponse.messageParentPret
            : '',
        brouillonGuide:
          normalizedGuide && Array.isArray(normalizedGuide.activites)
            ? {
                titre: normalizedGuide.titre ?? 'Guide maison Doniso',
                objectifParent:
                  normalizedGuide.objectifParent ??
                  'Aider l’enfant avec une activité courte et réalisable.',
                dureeMinutes: normalizedGuide.dureeMinutes ?? 15,
                materiel: Array.isArray(normalizedGuide.materiel) ? normalizedGuide.materiel : [],
                activites: normalizedGuide.activites,
              }
            : undefined,
        limites: Array.isArray(response.reponse?.limites) ? response.reponse.limites : [],
      },
    };
  }

  private bestRecommendationForSelectedStudent(): RecommandationStaff | null {
    const eleveId = this.selectedEleveId();
    return (
      this.recommandations()
        .filter((r) => r.eleveId === eleveId && r.statut !== 'refusee')
        .sort((a, b) => b.scorePriorite - a.scorePriorite)[0] ?? null
    );
  }
}
