import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '@core/services/api.service';
import { ToastService } from '@core/services/toast.service';
import { Fournisseur } from '@core/models';

@Component({
  selector: 'app-fournisseurs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="page-header" style="display:flex;align-items:flex-start;justify-content:space-between">
        <div>
          <h1 class="page-title">Fournisseurs</h1>
          <p class="page-subtitle">{{ fournisseurs().length }} fournisseur(s) enregistré(s)</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nouveau
        </button>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th style="width:80px"></th>
              </tr>
            </thead>
            <tbody>
              @for (f of fournisseurs(); track getId(f)) {
                <tr>
                  <td class="mono" style="color:var(--text-muted)">{{ getId(f) }}</td>
                  <td>{{ f.nom }}</td>
                  <td>
                    <button class="btn btn-danger btn-sm" (click)="delete(f)" title="Supprimer">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                        <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                      </svg>
                    </button>
                  </td>
                </tr>
              } @empty {
                @if (!loading()) {
                  <tr>
                    <td colspan="3" class="empty">Aucun fournisseur</td>
                  </tr>
                }
              }

              @if (loading()) {
                <tr>
                  <td colspan="3" class="empty">Chargement...</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    @if (showModal()) {
      <div class="modal-backdrop" (click)="closeModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2 class="modal-title">Nouveau fournisseur</h2>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-grid">
              <div class="form-group">
                <label for="nom">Nom</label>
                <input id="nom" formControlName="nom" placeholder="ex: Société ABC" autofocus />
                @if (form.get('nom')?.invalid && form.get('nom')?.touched) {
                  <div class="invalid-feedback">
                    @if (form.get('nom')?.errors?.['required']) { <span>Le nom est requis</span> }
                    @if (form.get('nom')?.errors?.['minlength']) { <span>Minimum 2 caractères</span> }
                  </div>
                }
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-ghost" (click)="closeModal()">Annuler</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">
                {{ saving() ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class FournisseursComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  fournisseurs = signal<Fournisseur[]>([]);
  showModal = signal(false);
  loading = signal(false);
  saving = signal(false);
  error = signal('');

  form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]]
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getFournisseurs().subscribe({
      next: data => { this.fournisseurs.set(data); this.loading.set(false); },
      error: () => { 
        this.toast.error('Erreur de chargement des fournisseurs');
        this.loading.set(false); 
      }
    });
  }

  getId(f: Fournisseur): number {
    return Number(f._links?.self.href.split('/').pop());
  }

  openModal() {
    this.form.reset({ nom: '' });
    this.showModal.set(true);
    this.error.set('');
  }

  closeModal() { this.showModal.set(false); }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const nom = this.form.value.nom?.trim() ?? '';
    this.api.createFournisseur({ nom }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Fournisseur créé avec succès');
        this.closeModal();
        this.load();
      },
      error: err => {
        this.saving.set(false);
        const msg = err?.error?.errors?.[0]?.message ?? 'Erreur lors de la création';
        this.toast.error(msg);
      }
    });
  }

  delete(f: Fournisseur) {
    const id = this.getId(f);
    if (!confirm(`Supprimer "${f.nom}" ?`)) return;
    this.api.deleteFournisseur(id).subscribe({
      next: () => {
        this.toast.success('Fournisseur supprimé');
        this.load();
      },
      error: () => this.toast.error('Impossible de supprimer ce fournisseur')
    });
  }
}
