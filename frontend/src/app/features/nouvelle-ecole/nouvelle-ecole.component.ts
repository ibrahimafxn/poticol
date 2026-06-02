import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminApiService, CreateSchoolPayload } from '../../core/services/admin-api.service';
import {
  DrenaAvecIepps,
  ReferentielTerritorialApiService,
} from '../../core/services/referentiel-territorial-api.service';
import { getBrowserCoordinates } from '../../shared/utils/browser-geolocation';

/**
 * Formulaire concepteur (SUPER_ADMIN) pour enrôler une école avec tous les
 * champs MENA-CI / STATMEN. Pas de flow email — création immédiate ;
 * un compte ADMIN école distinct devra être créé séparément ensuite.
 */
@Component({
  selector: 'app-nouvelle-ecole',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './nouvelle-ecole.component.html',
  styleUrls: ['./nouvelle-ecole.component.scss'],
})
export class NouvelleEcoleComponent implements OnInit {
  private api          = inject(AdminApiService);
  private referentiel  = inject(ReferentielTerritorialApiService);
  private router       = inject(Router);
  private fb           = inject(FormBuilder);

  saving  = signal(false);
  geoLocating = signal(false);
  geoMessage = signal<string | null>(null);
  error   = signal<string | null>(null);
  success = signal<string | null>(null);

  /** Pilote l'affichage et la validation des champs du compte ADMIN. */
  creerCompteAdmin = signal(true);

  // ── Référentiel territorial (cascade DRENA → IEPP) ─────────────────────────
  arborescence    = signal<DrenaAvecIepps[]>([]);
  drenaSelectionnee = signal<string>('');

  /** IEPP de la DRENA sélectionnée, pour le second menu déroulant. */
  ieppsDisponibles = computed(() => {
    const drena = this.arborescence().find((d) => d._id === this.drenaSelectionnee());
    return drena?.iepps ?? [];
  });

  /** Vrai tant que le référentiel n'a pas été peuplé (seed manquant). */
  referentielVide = computed(() => this.arborescence().length === 0);

  readonly form = this.fb.group({
    // Identité
    nom:               ['', [Validators.required, Validators.maxLength(160)]],
    ville:             ['', [Validators.required, Validators.maxLength(80)]],
    pays:              ['CI'],
    typeEtablissement: ['prescolaire', Validators.required],
    typeGestion:       ['prive_laic'],

    // Administrateur initial
    adminEmail: ['', [Validators.required, Validators.email]],

    // Coordonnées
    telephone: ['', [Validators.pattern(/^[+0-9 .()-]{6,20}$/)]],
    adresse:   ['', [Validators.maxLength(255)]],
    latitude:  this.fb.control<number | null>(null, [Validators.min(-90), Validators.max(90)]),
    longitude: this.fb.control<number | null>(null, [Validators.min(-180), Validators.max(180)]),

    // Rattachement territorial — l'IEPP dérive la DRENA + le code IEPP.
    ieppId:         [''],
    numeroAgrement: ['', [Validators.maxLength(60)]],

    // Compte de connexion ADMIN (créé en même temps si activé)
    adminPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    adminNom:      ['', [Validators.maxLength(80)]],
    adminPrenom:   ['', [Validators.maxLength(80)]],
  });

  ngOnInit(): void {
    this.referentiel.getArborescence().subscribe({
      next: (arbo) => this.arborescence.set(arbo),
      error: () => this.error.set('Référentiel territorial indisponible — le rattachement DRENA/IEPP sera vide.'),
    });
  }

  /** Quand la DRENA change, on réinitialise l'IEPP sélectionné. */
  onDrenaChange(drenaId: string): void {
    this.drenaSelectionnee.set(drenaId);
    this.form.get('ieppId')?.setValue('');
  }

  /** Active/désactive les validateurs du mot de passe selon la case à cocher. */
  toggleCompteAdmin(): void {
    const next = !this.creerCompteAdmin();
    this.creerCompteAdmin.set(next);
    const pwd = this.form.get('adminPassword');
    if (next) {
      pwd?.addValidators([Validators.required, Validators.minLength(8)]);
    } else {
      pwd?.clearValidators();
      pwd?.setValue('');
    }
    pwd?.updateValueAndValidity();
  }

  /**
   * Catalogue MENA-CI — système éducatif ivoirien :
   * préscolaire → primaire → secondaire (1er cycle = collège,
   * 2nd cycle = lycée).
   */
  readonly typeEtablissementOptions = [
    { value: 'prescolaire', label: 'Préscolaire (TPS · PS · MS · GS)' },
    { value: 'maternelle_primaire', label: 'Maternelle + primaire (TPS → CM2)' },
    { value: 'primaire',    label: 'Primaire (CP1 → CM2)' },
    { value: 'college',     label: 'Secondaire 1er cycle — Collège (6ᵉ → 3ᵉ)' },
    { value: 'lycee',       label: 'Secondaire 2nd cycle — Lycée (2ⁿᵈᵉ → Tle)' },
    { value: 'mixte',       label: 'Mixte (plusieurs niveaux)' },
  ];

  readonly typeGestionOptions = [
    { value: 'public',            label: 'Public' },
    { value: 'prive_laic',        label: 'Privé laïc' },
    { value: 'prive_catholique',  label: 'Privé catholique' },
    { value: 'prive_protestant',  label: 'Privé protestant' },
    { value: 'prive_musulman',    label: 'Privé musulman' },
    { value: 'communautaire',     label: 'Communautaire' },
  ];

  err(field: string): string | null {
    const ctrl = this.form.get(field);
    if (!ctrl || !ctrl.touched || !ctrl.errors) return null;
    if (ctrl.errors['required'])  return 'Champ obligatoire';
    if (ctrl.errors['email'])     return 'Email invalide';
    if (ctrl.errors['maxlength']) return `Trop long (${ctrl.errors['maxlength'].requiredLength} car. max)`;
    if (ctrl.errors['pattern'])   return 'Format invalide';
    return 'Valeur invalide';
  }

  async utiliserPositionActuelle(): Promise<void> {
    this.geoLocating.set(true);
    this.geoMessage.set(null);
    this.error.set(null);
    try {
      const position = await getBrowserCoordinates();
      this.form.patchValue({
        latitude: position.latitude,
        longitude: position.longitude,
      });
      this.geoMessage.set(`Position détectée à ${position.accuracy} m près. Elle sera soumise à validation.`);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Impossible de récupérer la position GPS.');
    } finally {
      this.geoLocating.set(false);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Corrigez les champs en rouge avant d\'envoyer.');
      return;
    }
    const latitude = this.form.get('latitude')?.value;
    const longitude = this.form.get('longitude')?.value;
    if ((latitude === null) !== (longitude === null)) {
      this.error.set('Renseignez la latitude et la longitude ensemble.');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    // On ne transmet pas les champs vides — le backend les laisse à null.
    const raw = { ...this.form.value } as Record<string, string | number | null | undefined>;
    // Si la création du compte ADMIN est désactivée, on purge ses champs.
    if (!this.creerCompteAdmin()) {
      delete raw['adminPassword'];
      delete raw['adminNom'];
      delete raw['adminPrenom'];
    }
    const payload: CreateSchoolPayload = Object.fromEntries(
      Object.entries(raw).filter(([, v]) => v !== '' && v !== null && v !== undefined),
    ) as unknown as CreateSchoolPayload;

    const compteCree = this.creerCompteAdmin();
    this.api.createSchool(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (ecole) => {
          this.success.set(
            `✓ Établissement "${ecole.nom}" créé en prévalidation pilote.`
            + (compteCree
              ? ` Compte ADMIN "${payload.adminEmail}" actif — connexion possible immédiatement.`
              : ' Aucun compte de connexion créé — à provisionner ensuite.'),
          );
          setTimeout(() => void this.router.navigate(['/supervision']), 2200);
        },
        error: (err) => {
          const message = err?.error?.message;
          this.error.set(Array.isArray(message) ? message.join(' · ') : (message ?? 'Erreur lors de la création.'));
        },
      });
  }

  annuler(): void {
    void this.router.navigate(['/supervision']);
  }
}
