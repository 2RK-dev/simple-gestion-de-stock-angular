import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '@core/services/api.service';
import { ToastService } from '@core/services/toast.service';
import { Produit } from '@core/models';

@Component({
  selector: 'app-produits',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="page-header" style="display:flex;align-items:flex-start;justify-content:space-between">
        <div>
          <h1 class="page-title">Produits</h1>
          <p class="page-subtitle">{{ produits().length }} produit(s) enregistré(s)</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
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
              <th>Stock</th>
              <th style="width:80px"></th>
            </tr>
            </thead>
            <tbody>
            @for (p of produits(); track getId(p)) {
              <tr>
                <td class="mono" style="color:var(--text-muted)">{{ getId(p) }}</td>
                <td>{{ p.designation }}</td>
                <td>
                    <span class="mono"
                          [style.color]="p.stock === 0 ? 'var(--danger)' : p.stock < 50 ? 'var(--warning)' : 'var(--success)'">
                      {{ p.stock }}
                    </span>
                </td>
                <td>
                  <button class="btn btn-danger btn-sm" (click)="delete(p)" title="Supprimer">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14H6L5 6"/>
                      <path d="M10 11v6"/>
                      <path d="M14 11v6"/>
                      <path d="M9 6V4h6v2"/>
                    </svg>
                  </button>
                </td>
              </tr>
            } @empty {
              @if (!loading()) {
                <tr>
                  <td colspan="4" class="empty">Aucun produit</td>
                </tr>
              }
            } @if (loading()) {
              <tr>
                <td colspan="4" class="empty">Chargement...</td>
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
          <h2 class="modal-title">Nouveau produit</h2>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-grid">
              <div class="form-group">
                <label for="nom">Nom</label>
                <input id="nom" formControlName="nom" placeholder="ex: Ciment Portland" autofocus/>
                @if (form.get('nom')?.invalid && form.get('nom')?.touched) {
                  <div class="invalid-feedback">
                    @if (form.get('nom')?.errors?.['required']) { <span>Le nom est requis</span> }
                    @if (form.get('nom')?.errors?.['minlength']) { <span>Minimum 2 caractères</span> }
                  </div>
                }
              </div>
              <div class="form-group">
                <label for="stock">Stock initial</label>
                <input id="stock" type="number" formControlName="stock" placeholder="0" min="0"/>
                @if (form.get('stock')?.invalid && form.get('stock')?.touched) {
                  <div class="invalid-feedback">
                    @if (form.get('stock')?.errors?.['required']) { <span>Le stock est requis</span> }
                    @if (form.get('stock')?.errors?.['min']) { <span>Le stock ne peut pas être négatif</span> }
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
export class ProduitsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  produits = signal<Produit[]>([]);
  showModal = signal(false);
  loading = signal(false);
  saving = signal(false);
  error = signal('');

  form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    stock: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.getProduits().subscribe({
      next: data => { this.produits.set(data); this.loading.set(false); },
      error: () => { 
        this.toast.error('Erreur de chargement des produits');
        this.loading.set(false); 
      }
    });
  }

  getId(p: Produit): number {
    return Number(p._links?.self.href.split('/').pop());
  }

  openModal() {
    this.form.reset({ nom: '', stock: 0 });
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
    const val = this.form.value;
    this.api.createProduit({
      designation: val.nom?.trim() ?? '',
      stock: val.stock ?? 0
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Produit créé avec succès');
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

  delete(p: Produit) {
    const id = this.getId(p);
    if (!confirm(`Supprimer "${p.designation}" ?`)) return;
    this.api.deleteProduit(id).subscribe({
      next: () => {
        this.toast.success('Produit supprimé');
        this.load();
      },
      error: () => this.toast.error('Impossible de supprimer ce produit')
    });
  }
}
