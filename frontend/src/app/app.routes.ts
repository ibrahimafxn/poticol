import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'eleves', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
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
  { path: '**', redirectTo: 'eleves' },
];
