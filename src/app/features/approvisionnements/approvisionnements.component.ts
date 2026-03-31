import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '@core/services/api.service';
import { Approvisionnement, Fournisseur, Produit } from '@core/models';

@Component({
  selector: 'app-approvisionnements',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="page-header" style="display:flex;align-items:flex-start;justify-content:space-between">
        <div>
          <h1 class="page-title">Approvisionnements</h1>
          <p class="page-subtitle">{{ items().length }} opération(s)</p>
        </div>
        <button class="btn btn-primary" (click)="openCreate()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nouveau
        </button>
      </div>

      @if (error()) {
        <div class="error-banner">{{ error() }}</div>
      }

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
            <tr>
              <th>#</th>
              <th>Fournisseur</th>
              <th>Produit</th>
              <th>Quantité</th>
              <th style="width:110px"></th>
            </tr>
            </thead>
            <tbody>
            @for (a of items(); track getId(a)) {
              <tr>
                <td class="mono" style="color:var(--text-muted)">{{ getId(a) }}</td>
                <td>{{ a.fournisseur?.nom ?? '—' }}</td>
                <td>{{ a.produit?.designation ?? '—' }}</td>
                <td class="mono">{{ a.quantite }}</td>
                <td style="display:flex;gap:0.25rem">
                  <button class="btn btn-ghost btn-sm" (click)="openEdit(a)" title="Modifier">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button class="btn btn-danger btn-sm" (click)="delete(a)" title="Supprimer">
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
                  <td colspan="5" class="empty">Aucun approvisionnement</td>
                </tr>
              }
            } @if (loading()) {
              <tr>
                <td colspan="5" class="empty">Chargement...</td>
              </tr>
            }
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    @if (showCreate()) {
      <div class="modal-backdrop" (click)="closeCreate()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2 class="modal-title">Nouvel approvisionnement</h2>
          <form [formGroup]="createForm" (ngSubmit)="submitCreate()">
            <div class="form-grid">
              <div class="form-group">
                <label for="fournisseurHref">Fournisseur</label>
                <select id="fournisseurHref" formControlName="fournisseurHref">
                  <option value="">-- Sélectionner --</option>
                  @for (f of fournisseurs(); track f._links?.self?.href) {
                    <option [value]="f._links?.self?.href">{{ f.nom }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label for="produitHref">Produit</label>
                <select id="produitHref" formControlName="produitHref">
                  <option value="">-- Sélectionner --</option>
                  @for (p of produits(); track p._links?.self?.href) {
                    <option [value]="p._links?.self?.href">{{ p.designation }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label for="quantiteCreate">Quantité</label>
                <input id="quantiteCreate" type="number" formControlName="quantite" min="1" placeholder="ex: 500"
                       autofocus/>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-ghost" (click)="closeCreate()">Annuler</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving() || createForm.invalid">
                {{ saving() ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Edit Modal (quantite only) -->
    @if (showEdit()) {
      <div class="modal-backdrop" (click)="closeEdit()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2 class="modal-title">Modifier la quantité</h2>
          <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:1rem">
            Seule la quantité peut être modifiée. Pour changer le produit ou le fournisseur, supprimez et recréez.
          </p>
          <form [formGroup]="editForm" (ngSubmit)="submitEdit()">
            <div class="form-grid">
              <div class="form-group">
                <label for="quantiteEdit">Nouvelle quantité</label>
                <input id="quantiteEdit" type="number" formControlName="quantite" min="1" autofocus/>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-ghost" (click)="closeEdit()">Annuler</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving() || editForm.invalid">
                {{ saving() ? 'Enregistrement...' : 'Modifier' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class ApprovisionnementsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  items = signal<Approvisionnement[]>([]);
  fournisseurs = signal<Fournisseur[]>([]);
  produits = signal<Produit[]>([]);

  showCreate = signal(false);
  showEdit = signal(false);
  loading = signal(false);
  saving = signal(false);
  error = signal('');

  createForm = this.fb.group({
    fournisseurHref: ['', Validators.required],
    produitHref: ['', Validators.required],
    quantite: [1, [Validators.required, Validators.min(1)]]
  });

  editForm = this.fb.group({
    id: [0, Validators.required],
    quantite: [1, [Validators.required, Validators.min(1)]]
  });

  ngOnInit() {
    this.load();
    this.api.getFournisseurs().subscribe(f => this.fournisseurs.set(f));
    this.api.getProduits().subscribe(p => this.produits.set(p));
  }

  load() {
    this.loading.set(true);
    this.api.getApprovisionnements().subscribe({
      next: data => { this.items.set(data); this.loading.set(false); },
      error: () => { this.error.set('Erreur de chargement'); this.loading.set(false); }
    });
  }

  getId(a: Approvisionnement): number {
    return Number(a._links?.self.href.split('/').pop());
  }

  openCreate() {
    this.createForm.reset({ fournisseurHref: '', produitHref: '', quantite: 1 });
    this.showCreate.set(true);
    this.error.set('');
  }
  closeCreate() { this.showCreate.set(false); }

  submitCreate() {
    if (this.createForm.invalid) return;
    this.saving.set(true);
    const val = this.createForm.value;
    this.api.createApprovisionnement({
      fournisseur: val.fournisseurHref!,
      produit: val.produitHref!,
      quantite: val.quantite!
    }).subscribe({
      next: () => { this.saving.set(false); this.closeCreate(); this.load(); },
      error: err => {
        this.saving.set(false);
        this.error.set(err?.error?.errors?.[0]?.message ?? 'Erreur lors de la création');
      }
    });
  }

  openEdit(a: Approvisionnement) {
    this.editForm.reset({ id: this.getId(a), quantite: a.quantite });
    this.showEdit.set(true);
    this.error.set('');
  }
  closeEdit() { this.showEdit.set(false); }

  submitEdit() {
    if (this.editForm.invalid) return;
    this.saving.set(true);
    const val = this.editForm.value;
    this.api.updateApprovisionnement(val.id!, val.quantite!).subscribe({
      next: () => { this.saving.set(false); this.closeEdit(); this.load(); },
      error: err => {
        this.saving.set(false);
        this.error.set(err?.error?.errors?.[0]?.message ?? 'Erreur lors de la mise à jour');
      }
    });
  }

  delete(a: Approvisionnement) {
    const id = this.getId(a);
    if (!confirm(`Supprimer cet approvisionnement (quantité: ${a.quantite}) ?`)) return;
    this.api.deleteApprovisionnement(id).subscribe({
      next: () => this.load(),
      error: () => this.error.set('Impossible de supprimer')
    });
  }
}
