import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Approvisionnement, AuditEntry, Fournisseur, HalPage, Produit } from '../models';
import { environment } from "@environment";

const BASE = environment.apiBaseUrl + "/api";

@Injectable({providedIn: 'root'})
export class ApiService {
    private readonly http = inject(HttpClient);

    // ── Fournisseurs ──────────────────────────────────────────────────────────

    getFournisseurs(): Observable<Fournisseur[]> {
        return this.http.get<HalPage<Fournisseur>>(`${BASE}/fournisseurs?size=100&sort=nom`).pipe(
            map(r => r._embedded?.["fournisseurs"] ?? [])
        );
    }

    createFournisseur(f: Fournisseur): Observable<Fournisseur> {
        return this.http.post<Fournisseur>(`${BASE}/fournisseurs`, f);
    }

    deleteFournisseur(id: number): Observable<void> {
        return this.http.delete<void>(`${BASE}/fournisseurs/${id}`);
    }

    // ── Produits ──────────────────────────────────────────────────────────────

    getProduits(): Observable<Produit[]> {
        return this.http.get<HalPage<Produit>>(`${BASE}/produits?size=100&sort=designation`).pipe(
            map(r => r._embedded?.["produits"] ?? [])
        );
    }

    createProduit(p: Produit): Observable<Produit> {
        return this.http.post<Produit>(`${BASE}/produits`, p);
    }

    deleteProduit(id: number): Observable<void> {
        return this.http.delete<void>(`${BASE}/produits/${id}`);
    }

    // ── Approvisionnements ────────────────────────────────────────────────────

    getApprovisionnements(): Observable<Approvisionnement[]> {
        return this.http.get<HalPage<Approvisionnement>>(`${BASE}/approvisionnements?size=100`).pipe(
            map(r => r._embedded?.["approvisionnements"] ?? [])
        );
    }

    createApprovisionnement(a: {
        fournisseur: string;
        produit: string;
        quantite: number
    }): Observable<Approvisionnement> {
        return this.http.post<Approvisionnement>(`${BASE}/approvisionnements`, a);
    }

    updateApprovisionnement(id: number, quantite: number): Observable<Approvisionnement> {
        return this.http.put<Approvisionnement>(`${BASE}/approvisionnements/${id}`, {quantite});
    }

    deleteApprovisionnement(id: number): Observable<void> {
        return this.http.delete<void>(`${BASE}/approvisionnements/${id}`);
    }

    // ── Audit ─────────────────────────────────────────────────────────────────

    getAuditLog(): Observable<AuditEntry[]> {
        return this.http.get<AuditEntry[]>(`${BASE}/appro-audits?size=200&sort=date,desc`);
    }
}
