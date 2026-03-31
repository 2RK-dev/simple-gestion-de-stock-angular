export interface HalLinks {
  self: { href: string };
  [key: string]: { href: string };
}

export interface Fournisseur {
  id?: number;
  nom: string;
  _links?: HalLinks;
}

export interface Produit {
  id?: number;
  designation: string;
  stock: number;
  _links?: HalLinks;
}

export interface Approvisionnement {
  id?: number;
  quantite: number;
  fournisseur?: Fournisseur;
  produit?: Produit;
  _links?: HalLinks;
}

export interface AuditEntry {
  id?: number;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  qteEntreeAncien?: number;
  qteEntreeNouveau?: number;
  date?: string;
  nomFournisseur: string,
  produitDesignation: string,
  utilisateur: string;
}

export interface AuditStats {
  totalCreates: number;
  totalUpdates: number;
  totalDeletes: number;
}

export interface HalPage<T> {
  _embedded: Record<string, T[]>;
  _links: HalLinks;
  page: { size: number; totalElements: number; totalPages: number; number: number };
}
