import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminApiService, CreateSchoolPayload } from '../../core/services/admin-api.service';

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
export class NouvelleEcoleComponent {
  private api    = inject(AdminApiService);
  private router = inject(Router);
  private fb     = inject(FormBuilder);

  saving  = signal(false);
  error   = signal<string | null>(null);
  success = signal<string | null>(null);

  readonly form = this.fb.group({
    // Identité
    nom:               ['', [Validators.required, Validators.maxLength(160)]],
    ville:             ['', [Validators.required, Validators.maxLength(80)]],
    pays:              ['CI'],
    typeEtablissement: ['maternelle', Validators.required],
    typeGestion:       ['prive_laic'],

    // Administrateur initial
    adminEmail: ['', [Validators.required, Validators.email]],

    // Coordonnées
    telephone: ['', [Validators.pattern(/^[+0-9 .()-]{6,20}$/)]],
    adresse:   ['', [Validators.maxLength(255)]],

    // Référentiel MENA
    numeroAgrement: ['', [Validators.maxLength(60)]],
    codeIepp:       ['', [Validators.maxLength(40)]],
    regionDrena:    [''],
  });

  /** Catalogue MENA-CI — listes déroulantes du formulaire. */
  readonly typeEtablissementOptions = [
    { value: 'prescolaire', label: 'Préscolaire (crèche / garderie)' },
    { value: 'maternelle',  label: 'Maternelle (TPS · PS · MS · GS)' },
    { value: 'primaire',    label: 'Primaire (CP1 → CM2)' },
    { value: 'college',     label: 'Collège (6ᵉ → 3ᵉ)' },
    { value: 'lycee',       label: 'Lycée (2ⁿᵈᵉ → Terminale)' },
    { value: 'mixte',       label: 'Mixte (plusieurs cycles)' },
  ];

  readonly typeGestionOptions = [
    { value: 'public',            label: 'Public' },
    { value: 'prive_laic',        label: 'Privé laïc' },
    { value: 'prive_catholique',  label: 'Privé catholique' },
    { value: 'prive_protestant',  label: 'Privé protestant' },
    { value: 'prive_musulman',    label: 'Privé musulman' },
    { value: 'communautaire',     label: 'Communautaire' },
  ];

  /** 26 DRENA officielles + 4 Abidjan, identique au catalogue carte scolaire. */
  readonly drenaOptions = [
    'Abidjan 1', 'Abidjan 2', 'Abidjan 3', 'Abidjan 4',
    'Bouaké', 'Korhogo', 'San-Pédro', 'Yamoussoukro',
    'Daloa', 'Gagnoa', 'Man', 'Bondoukou', 'Abengourou',
    'Aboisso', 'Divo', 'Odienné', 'Agboville', 'Dimbokro',
    'Adzopé', 'Soubré', 'Boundiali', 'Ferkessédougou',
    'Séguéla', 'Touba', 'Bouna',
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

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Corrigez les champs en rouge avant d\'envoyer.');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.success.set(null);

    // On ne transmet pas les champs vides — le backend les laisse à null.
    const raw = this.form.value as Record<string, string | null | undefined>;
    const payload: CreateSchoolPayload = Object.fromEntries(
      Object.entries(raw).filter(([, v]) => v !== '' && v !== null && v !== undefined),
    ) as unknown as CreateSchoolPayload;

    this.api.createSchool(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (ecole) => {
          this.success.set(`✓ Établissement "${ecole.nom}" créé. Statut initial : trial (30 jours).`);
          setTimeout(() => void this.router.navigate(['/supervision']), 1500);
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
