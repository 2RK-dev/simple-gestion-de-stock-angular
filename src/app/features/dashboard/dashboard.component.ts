import { Component, OnInit, signal, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '@core/services/api.service';
import { ToastService } from '@core/services/toast.service';
import { AuditEntry } from '@core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="page-header">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Vue d'ensemble des opérations d'audit</p>
      </div>

      @if (error()) {
        <div class="error-banner">{{ error() }}</div>
      }

      <!-- Stat cards -->
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-bottom:1rem">
        <div class="stat-card">
          <span class="stat-label">Insertions</span>
          <span class="stat-value stat-create">{{ stats().creates }}</span>
          <span style="font-size:0.875rem;color:var(--text-muted)">opérations CREATE</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Modifications</span>
          <span class="stat-value stat-update">{{ stats().updates }}</span>
          <span style="font-size:0.875rem;color:var(--text-muted)">opérations UPDATE</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Suppressions</span>
          <span class="stat-value stat-delete">{{ stats().deletes }}</span>
          <span style="font-size:0.875rem;color:var(--text-muted)">opérations DELETE</span>
        </div>
      </div>

      <!-- Total bar -->
      @if (total() > 0) {
        <div class="card" style="margin-bottom:1rem;padding:1.25rem">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem">
            <span
                style="font-size:0.8125rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em">
              Répartition des opérations
            </span>
            <span class="mono" style="font-size:0.875rem;color:var(--text-muted)">{{ total() }} total</span>
          </div>
          <div style="display:flex;height:8px;border-radius:4px;overflow:hidden;gap:2px">
            @if (stats().creates > 0) {
              <div [style.flex]="stats().creates"
                   style="background:var(--create-color);border-radius:4px 0 0 4px"></div>
            } @if (stats().updates > 0) {
            <div [style.flex]="stats().updates" style="background:var(--update-color)"></div>
          } @if (stats().deletes > 0) {
            <div [style.flex]="stats().deletes" style="background:var(--delete-color);border-radius:0 4px 4px 0"></div>
          }
          </div>
          <div style="display:flex;gap:1.5rem;margin-top:0.75rem">
            <div style="display:flex;align-items:center;gap:0.375rem;font-size:0.875rem;color:var(--text-muted)">
			  <span
                  style="width:8px;height:8px;border-radius:2px;background:var(--create-color);display:inline-block"></span>
              CREATE {{ createPct() }}%
            </div>
            <div style="display:flex;align-items:center;gap:0.375rem;font-size:0.875rem;color:var(--text-muted)">
			  <span
                  style="width:8px;height:8px;border-radius:2px;background:var(--update-color);display:inline-block"></span>
              UPDATE {{ updatePct() }}%
            </div>
            <div style="display:flex;align-items:center;gap:0.375rem;font-size:0.875rem;color:var(--text-muted)">
			  <span
                  style="width:8px;height:8px;border-radius:2px;background:var(--delete-color);display:inline-block"></span>
              DELETE {{ deletePct() }}%
            </div>
          </div>
        </div>
      }

      <!-- Audit log table -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Journal d'audit complet</span>
          <button class="btn btn-ghost btn-sm" (click)="load()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"/>
              <polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
            Actualiser
          </button>
        </div>
        <div class="table-wrap" style="max-height: calc(100vh - 450px); overflow-y: auto; position: relative;">
          <table style="position: relative; border-collapse: separate; border-spacing: 0;">
            <thead style="position: sticky; top: 0; z-index: 10; background: var(--surface);">
            <tr>
              <th style="border-bottom: 1px solid var(--border);">Opération</th>
              <th style="border-bottom: 1px solid var(--border);">Date</th>
              <th style="border-bottom: 1px solid var(--border);">Produit</th>
              <th style="border-bottom: 1px solid var(--border);">Fournisseur</th>
              <th style="border-bottom: 1px solid var(--border);">Quantité entrée</th>
              <th style="border-bottom: 1px solid var(--border);">Utilisateur</th>
            </tr>
            </thead>
            <tbody>
            @for (entry of auditLog(); track entry.id) {
              <tr>
                <td>
                    <span class="badge"
                          [class.badge-create]="entry.action === 'INSERT'"
                          [class.badge-update]="entry.action === 'UPDATE'"
                          [class.badge-delete]="entry.action === 'DELETE'">
                      {{ entry.action }}
                    </span>
                </td>
                <td style="color:var(--text-muted)">
                  {{ entry.date ? (entry.date | date:'dd/MM/yyyy HH:mm') : '—' }}
                </td>
                <td style="color:var(--text-muted)">
                  {{ entry.produitDesignation || '—' }}
                </td>
                <td style="color:var(--text-muted)">
                  {{ entry.nomFournisseur || '—' }}
                </td>
                <td>
                  <div style="display:grid; grid-template-columns:3ch auto 3ch; align-items:center; gap:0.5rem; justify-content:start">
                    <span class="mono" style="color:var(--text-muted); font-size:0.9375rem; text-align:right">
                      {{ entry.qteEntreeAncien != null ? entry.qteEntreeAncien : '0' }}
                    </span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color:var(--text-subtle)">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                    <span class="badge"
                          style="min-width:3.5ch; justify-content:center"
                          [class.badge-success]="(entry.qteEntreeNouveau ?? 0) > (entry.qteEntreeAncien ?? 0)"
                          [class.badge-danger]="(entry.qteEntreeNouveau ?? 0) < (entry.qteEntreeAncien ?? 0)"
                          [class.badge-neutral]="(entry.qteEntreeNouveau ?? 0) === (entry.qteEntreeAncien ?? 0)">
                      {{ entry.qteEntreeNouveau != null ? entry.qteEntreeNouveau : '0' }}
                    </span>
                  </div>
                </td>
                <td style="color:var(--text-muted)">
                  {{ entry.utilisateur || '—' }}
                </td>
              </tr>
            } @empty {
              @if (!loading()) {
                <tr>
                  <td colspan="6" class="empty">Aucune entrée d'audit</td>
                </tr>
              }
            } @if (loading()) {
              <tr>
                <td colspan="6" class="empty">Chargement...</td>
              </tr>
            }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  auditLog = signal<AuditEntry[]>([]);
  loading = signal(false);
  error = signal('');

  stats = computed(() => {
    const log = this.auditLog();
    return {
      creates: log.filter(e => e.action === 'INSERT').length,
      updates: log.filter(e => e.action === 'UPDATE').length,
      deletes: log.filter(e => e.action === 'DELETE').length,
    };
  });

  total = computed(() => this.auditLog().length);

  createPct = computed(() => this.total() > 0 ? Math.round(this.stats().creates / this.total() * 100) : 0);
  updatePct = computed(() => this.total() > 0 ? Math.round(this.stats().updates / this.total() * 100) : 0);
  deletePct = computed(() => this.total() > 0 ? Math.round(this.stats().deletes / this.total() * 100) : 0);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getAuditLog().subscribe({
      next: data => {
        this.auditLog.set(data);
        this.loading.set(false);
      },
      error: () => {
        const msg = 'Erreur de chargement du journal d\'audit';
        this.error.set(msg);
        this.toast.error(msg);
        this.loading.set(false);
      }
    });
  }
}
