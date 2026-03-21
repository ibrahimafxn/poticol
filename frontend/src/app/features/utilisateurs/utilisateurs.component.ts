import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { UtilisateursApiService, UtilisateurStaff, RoleStaff } from '../../core/services/utilisateurs-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './utilisateurs.component.html',
})
export class UtilisateursComponent implements OnInit {
  private api       = inject(UtilisateursApiService);
  readonly auth     = inject(AuthService);
  private confirmSvc = inject(ConfirmService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  users      = signal<UtilisateurStaff[]>([]);
  loading    = signal(false);
  error      = signal<string | null>(null);
  success    = signal<string | null>(null);
  showForm   = signal(false);
  saving     = signal(false);

  // Filtre par rôle
  filterRole = signal<string>('');

  filteredUsers = computed(() => {
    const role = this.filterRole();
    return role
      ? this.users().filter((u) => u.roles.includes(role))
      : this.users().filter((u) => !u.roles.includes('PARENT'));
  });

  // Formulaire
  formPrenom   = signal('');
  formNom      = signal('');
  formEmail    = signal('');
  formPassword = signal('');
  formRole     = signal<RoleStaff>('ENSEIGNANT');

  readonly roleOptions: { value: RoleStaff; label: string }[] = [
    { value: 'ENSEIGNANT', label: 'Enseignant(e)' },
    { value: 'ATSEM',      label: 'ATSEM' },
    { value: 'DIRECTEUR',  label: 'Directeur / Directrice' },
  ];

  readonly roleFilterOptions = [
    { value: '',           label: 'Tous le staff' },
    { value: 'ENSEIGNANT', label: 'Enseignants' },
    { value: 'ATSEM',      label: 'ATSEM' },
    { value: 'DIRECTEUR',  label: 'Directeurs' },
    { value: 'ADMIN',      label: 'Admins' },
  ];

  roleLabel(roles: string[]): string {
    const map: Record<string, string> = {
      ADMIN: 'Admin', DIRECTEUR: 'Directeur', ENSEIGNANT: 'Enseignant', ATSEM: 'ATSEM', PARENT: 'Parent',
    };
    return roles.map((r) => map[r] ?? r).join(', ');
  }

  roleColor(roles: string[]): string {
    if (roles.includes('ADMIN'))      return '#c62828';
    if (roles.includes('DIRECTEUR'))  return '#1565c0';
    if (roles.includes('ENSEIGNANT')) return '#2e7d32';
    if (roles.includes('ATSEM'))      return '#6a1b9a';
    return '#546e7a';
  }

  initiales(u: UtilisateurStaff): string {
    if (u.prenom && u.nom) return (u.prenom[0] + u.nom[0]).toUpperCase();
    return u.email[0].toUpperCase();
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.api.list().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (data) => this.users.set(data),
      error: () => this.error.set('Impossible de charger les utilisateurs.'),
    });
  }

  async createUser(): Promise<void> {
    if (!this.formEmail() || !this.formPassword()) return;
    const ok = await this.confirmSvc.confirm({
      title: 'Créer le compte',
      message: `Créer le compte ${this.roleOptions.find(r => r.value === this.formRole())?.label} pour ${this.formEmail()} ?`,
    });
    if (!ok) return;

    this.saving.set(true);
    this.api.create({
      email:    this.formEmail(),
      password: this.formPassword(),
      nom:      this.formNom() || undefined,
      prenom:   this.formPrenom() || undefined,
      roles:    [this.formRole()],
      ecoleId:  this.ecoleId,
    }).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.success.set('Compte créé avec succès.');
        this.showForm.set(false);
        this.resetForm();
        this.loadUsers();
      },
      error: (err) => this.error.set(err.error?.message ?? 'Erreur lors de la création.'),
    });
  }

  async deleteUser(u: UtilisateurStaff): Promise<void> {
    const ok = await this.confirmSvc.confirm({
      title: 'Supprimer le compte',
      message: `Supprimer le compte de ${u.prenom ?? ''} ${u.nom ?? ''} (${u.email}) ? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      type: 'danger',
    });
    if (!ok) return;
    this.api.delete(u._id).subscribe({
      next: () => {
        this.success.set('Compte supprimé.');
        this.users.update((list) => list.filter((x) => x._id !== u._id));
      },
      error: (err) => this.error.set(err.error?.message ?? 'Impossible de supprimer ce compte.'),
    });
  }

  private resetForm(): void {
    this.formPrenom.set(''); this.formNom.set('');
    this.formEmail.set(''); this.formPassword.set('');
    this.formRole.set('ENSEIGNANT');
  }
}
