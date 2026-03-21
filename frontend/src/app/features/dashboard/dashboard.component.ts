import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { DashboardApiService, VueEnsemble } from '../../core/services/dashboard-api.service';
import { AuthService } from '../../core/auth/auth.service';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private dashboardApi = inject(DashboardApiService);
  readonly auth = inject(AuthService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  periode = signal('2025-2026');
  data = signal<VueEnsemble | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadVueEnsemble();
  }

  loadVueEnsemble(): void {
    this.loading.set(true);
    this.error.set(null);

    this.dashboardApi
      .getVueEnsemble(this.ecoleId, this.periode())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (d) => this.data.set(d),
        error: () => this.error.set('Impossible de charger le tableau de bord.'),
      });
  }
}
