import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from '@core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [() => roleGuard(['ADMIN'])]
      },
      {
        path: 'fournisseurs',
        loadComponent: () => import('./features/fournisseurs/fournisseurs.component').then(m => m.FournisseursComponent),
        canActivate: [() => roleGuard(['USER'])]
      },
      {
        path: 'produits',
        loadComponent: () => import('./features/produits/produits.component').then(m => m.ProduitsComponent),
        canActivate: [() => roleGuard(['USER'])]
      },
      {
        path: 'approvisionnements',
        loadComponent: () => import('./features/approvisionnements/approvisionnements.component').then(m => m.ApprovisionnementsComponent),
        canActivate: [() => roleGuard(['USER'])]
      },
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
