import { inject, Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from "@environment";

export interface User {
  username: string;
  accessToken: string;
  role: "ADMIN" | "USER";
}

export interface LoginCredentials {
  username: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private _user = signal<User | null>(this.loadUser());

  user = this._user.asReadonly();
  isAuthenticated = computed(() => !!this._user());
  role = computed(() => this._user()?.role ?? null);
  isAdmin = computed(() => this.role() === 'ADMIN');
  
  private loadUser(): User | null {
    const userJson = localStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  }
  
  login(credentials: LoginCredentials): Observable<User> {
    return this.http.post<User>(`${environment.apiBaseUrl}/api/auth/login`, credentials).pipe(
      tap(user => {
        this._user.set(user);
        localStorage.setItem('user', JSON.stringify(user));
      })
    );
  }
  
  logout(): void {
    this._user.set(null);
    localStorage.removeItem('user');
    void this.router.navigate(['/login']);
  }
  
  getAccessToken(): string | null {
    return this._user()?.accessToken ?? null;
  }
}
