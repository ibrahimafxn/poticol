import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  SchoolsApiService,
  SchoolProfile,
  TypeEtablissement,
  UpdateMonEcoleDto,
} from '../../core/services/schools-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { getBrowserCoordinates } from '../../shared/utils/browser-geolocation';

const TYPES: Array<{ value: TypeEtablissement; label: string }> = [
  { value: 'prescolaire', label: 'Préscolaire' },
  { value: 'maternelle', label: 'Maternelle' },
  { value: 'maternelle_primaire', label: 'Maternelle + primaire' },
  { value: 'primaire', label: 'Primaire' },
  { value: 'college', label: 'Collège' },
  { value: 'lycee', label: 'Lycée' },
  { value: 'mixte', label: 'Mixte (multi-cycles)' },
];

const GESTIONS: Array<{ value: string; label: string }> = [
  { value: 'prive_laic', label: 'Privé laïc' },
  { value: 'prive_catholique', label: 'Privé catholique' },
  { value: 'prive_protestant', label: 'Privé protestant' },
  { value: 'prive_musulman', label: 'Privé musulman' },
  { value: 'public', label: 'Public' },
  { value: 'communautaire', label: 'Communautaire' },
];

const DEFAULT_TYPE_ETABLISSEMENT: TypeEtablissement = 'prescolaire';
const DEFAULT_TYPE_GESTION = 'prive_laic';

@Component({
  selector: 'app-parametres-ecole',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './parametres-ecole.component.html',
  styleUrls: ['./parametres-ecole.component.scss'],
})
export class ParametresEcoleComponent implements OnInit {
  private api = inject(SchoolsApiService);
  readonly auth = inject(AuthService);

  readonly types = TYPES;
  readonly gestions = GESTIONS;

  ecole = signal<SchoolProfile | null>(null);

  // Modèle formulaire — pré-rempli depuis l'API au chargement.
  form = signal<UpdateMonEcoleDto>({});

  loading = signal(false);
  saving = signal(false);
  logoUploading = signal(false);
  visualUploading = signal(false);
  geoLocating = signal(false);
  geoMessage = signal<string | null>(null);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .getMonEcole()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.ecole.set(data);
          this.form.set({
            nom: data.nom,
            ville: data.ville,
            telephone: data.telephone ?? '',
            adresse: data.adresse ?? '',
            latitude: data.latitude ?? undefined,
            longitude: data.longitude ?? undefined,
            statutGeolocalisation: data.statutGeolocalisation ?? 'non_renseignee',
            sourceGeolocalisation: data.sourceGeolocalisation ?? undefined,
            typeEtablissement: data.typeEtablissement ?? DEFAULT_TYPE_ETABLISSEMENT,
            typeGestion: data.typeGestion ?? DEFAULT_TYPE_GESTION,
            numeroAgrement: data.numeroAgrement ?? '',
            codeIepp: data.codeIepp ?? '',
            regionDrena: data.regionDrena ?? '',
          });
        },
        error: () => this.error.set("Impossible de charger les informations de l'école."),
      });
  }

  setField<K extends keyof UpdateMonEcoleDto>(key: K, value: UpdateMonEcoleDto[K]): void {
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  coordinateValue(value: string): number | undefined {
    const parsed = Number(value);
    return value.trim() === '' || Number.isNaN(parsed) ? undefined : parsed;
  }

  async localiserEcole(): Promise<void> {
    this.geoLocating.set(true);
    this.geoMessage.set(null);
    this.error.set(null);
    try {
      const position = await getBrowserCoordinates();
      this.form.update((form) => ({
        ...form,
        latitude: position.latitude,
        longitude: position.longitude,
        statutGeolocalisation: 'a_valider',
        sourceGeolocalisation: 'gps_navigateur',
      }));
      this.geoMessage.set(
        `Position détectée à ${position.accuracy} m près. Enregistrez pour la transmettre.`,
      );
    } catch (error) {
      this.error.set(
        error instanceof Error ? error.message : 'Impossible de récupérer la position GPS.',
      );
    } finally {
      this.geoLocating.set(false);
    }
  }

  geolocationLabel(): string {
    const status = this.form().statutGeolocalisation ?? this.ecole()?.statutGeolocalisation;
    return status === 'validee'
      ? 'Validée'
      : status === 'a_valider'
        ? 'À valider'
        : status === 'a_verifier'
          ? 'À vérifier'
          : 'Non renseignée';
  }

  sauvegarder(): void {
    const data = this.form();
    if (!data.nom || data.nom.trim().length === 0) {
      this.error.set("Le nom de l'établissement est obligatoire.");
      return;
    }
    if (!data.ville || data.ville.trim().length === 0) {
      this.error.set('La ville est obligatoire.');
      return;
    }

    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);
    const payload = this.cleanForm(data);
    const current = this.ecole();
    if (
      current &&
      payload.latitude === (current.latitude ?? undefined) &&
      payload.longitude === (current.longitude ?? undefined)
    ) {
      delete payload.latitude;
      delete payload.longitude;
      delete payload.statutGeolocalisation;
      delete payload.sourceGeolocalisation;
    }
    this.api
      .updateMonEcole(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.ecole.set(updated);
          this.success.set('Informations enregistrées avec succès.');
        },
        error: (err) => {
          const msg = err?.error?.message ?? 'Échec de la mise à jour.';
          this.error.set(Array.isArray(msg) ? msg.join(' • ') : msg);
        },
      });
  }

  uploadLogo(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) return;
    this.logoUploading.set(true);
    this.error.set(null);
    this.api
      .uploadMonEcoleLogo(file)
      .pipe(
        finalize(() => {
          this.logoUploading.set(false);
          if (input) input.value = '';
        }),
      )
      .subscribe({
        next: ({ school }) => {
          this.ecole.set(school);
          this.success.set('Logo de connexion mis à jour.');
        },
        error: () => this.error.set('Impossible de téléverser le logo.'),
      });
  }

  uploadLoginVisual(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];
    if (!file) return;
    this.visualUploading.set(true);
    this.error.set(null);
    this.api
      .uploadMonEcoleLoginVisual(file)
      .pipe(
        finalize(() => {
          this.visualUploading.set(false);
          if (input) input.value = '';
        }),
      )
      .subscribe({
        next: ({ school }) => {
          this.ecole.set(school);
          this.success.set('Visuel marketing de connexion mis à jour.');
        },
        error: () => this.error.set('Impossible de téléverser le visuel marketing.'),
      });
  }

  /** Vide les chaînes vides → ne pas pousser pour ne pas écraser avec "". */
  private cleanForm(dto: UpdateMonEcoleDto): UpdateMonEcoleDto {
    const out: UpdateMonEcoleDto = {};
    for (const [k, v] of Object.entries(dto)) {
      if (v === undefined || v === null) continue;
      if (typeof v === 'string' && v.trim() === '') continue;
      (out as Record<string, unknown>)[k] = typeof v === 'string' ? v.trim() : v;
    }
    return out;
  }
}
