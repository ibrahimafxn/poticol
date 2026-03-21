import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'messages',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/messages/messages.component').then((m) => m.MessagesComponent),
  },
  {
    path: 'presences',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/presences/presences.component').then((m) => m.PresencesComponent),
  },
  {
    path: 'acquis',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/acquis/acquis.component').then((m) => m.AcquisComponent),
  },
  {
    path: 'portfolio',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/portfolio/portfolio.component').then((m) => m.PortfolioComponent),
  },
  {
    path: 'sections',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/sections/sections.component').then((m) => m.SectionsComponent),
  },
  {
    path: 'agenda',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/agenda/agenda.component').then((m) => m.AgendaComponent),
  },
  {
    path: 'inscriptions',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/inscriptions/inscriptions.component').then(
        (m) => m.InscriptionsComponent,
      ),
  },
  {
    path: 'sante',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/sante/sante.component').then((m) => m.SanteComponent),
  },
  {
    path: 'eleves',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/eleves/eleves-list/eleves-list.component').then(
            (m) => m.ElevesListComponent,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./features/eleves/eleve-detail/eleve-detail.component').then(
            (m) => m.EleveDetailComponent,
          ),
      },
    ],
  },
  {
    path: 'referentiel',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/referentiel/referentiel.component').then((m) => m.ReferentielComponent),
  },
  {
    path: 'utilisateurs',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/utilisateurs/utilisateurs.component').then((m) => m.UtilisateursComponent),
  },
  { path: '**', redirectTo: 'dashboard' },
];
