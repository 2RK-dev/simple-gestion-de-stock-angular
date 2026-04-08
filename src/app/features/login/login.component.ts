import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h1>Gestion de Stock</h1>
        <p>Connectez-vous pour accéder à votre inventaire</p>

        @if (error()) {
          <div class="error-banner" role="alert">
            {{ error() }}
          </div>
        }

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="form-grid">
          <div class="form-group">
            <label for="username">Nom d'utilisateur</label>
            <input 
              id="username" 
              type="text" 
              formControlName="username" 
              placeholder="Entrez votre nom d'utilisateur"
              [class.invalid]="isFieldInvalid('username')"
              aria-required="true"
              [attr.aria-invalid]="isFieldInvalid('username')"
            >
            @if (isFieldInvalid('username')) {
              <div class="invalid-feedback" role="alert">Le nom d'utilisateur est requis</div>
            }
          </div>

          <div class="form-group">
            <label for="password">Mot de passe</label>
            <input 
              id="password" 
              type="password" 
              formControlName="password" 
              placeholder="Entrez votre mot de passe"
              [class.invalid]="isFieldInvalid('password')"
              aria-required="true"
              [attr.aria-invalid]="isFieldInvalid('password')"
            >
            @if (isFieldInvalid('password')) {
              <div class="invalid-feedback" role="alert">Le mot de passe est requis</div>
            }
          </div>

          <button type="submit" [disabled]="loginForm.invalid || loading()" class="btn btn-primary">
            {{ loading() ? 'Connexion en cours...' : 'Se connecter' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background-color: var(--bg);
      padding: 1rem;
    }
    .login-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    h1 {
      margin-top: 0;
      margin-bottom: 0.5rem;
      font-size: 1.5rem;
      font-weight: 700;
      text-align: center;
    }
    p {
      color: var(--text-muted);
      text-align: center;
      margin-bottom: 2rem;
      font-size: 1rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    label {
      font-size: 0.9375rem;
      font-weight: 500;
    }
    input {
      padding: 0.75rem 1rem;
      border: 1px solid var(--border);
      border-radius: 6px;
      background-color: var(--surface);
      color: var(--text);
      font-size: 1rem;
    }
    input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 2px rgba(0, 102, 255, 0.1);
    }
    input.invalid {
      border-color: var(--danger);
    }
    button {
      margin-top: 1rem;
      padding: 0.75rem;
      font-weight: 600;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  loading = signal(false);
  error = signal<string | null>(null);

  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        const redirectPath = this.authService.isAdmin() ? '/dashboard' : '/produits';
        this.router.navigate([redirectPath]);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 401) {
          this.error.set('Identifiants incorrects');
        } else {
          this.error.set('Une erreur est survenue lors de la connexion');
        }
      }
    });
  }
}
