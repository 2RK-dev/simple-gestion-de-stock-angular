import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'fournisseurs',
    loadComponent: () => import('./features/fournisseurs/fournisseurs.component').then(m => m.FournisseursComponent)
  },
  {
    path: 'produits',
    loadComponent: () => import('./features/produits/produits.component').then(m => m.ProduitsComponent)
  },
  {
    path: 'approvisionnements',
    loadComponent: () => import('./features/approvisionnements/approvisionnements.component').then(m => m.ApprovisionnementsComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
