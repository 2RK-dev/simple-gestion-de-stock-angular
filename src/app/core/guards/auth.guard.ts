import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.navigate(['/login']);
};

export const guestGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  const redirectPath = authService.isAdmin() ? '/dashboard' : '/produits';
  return router.navigate([redirectPath]);
};

export const roleGuard = (allowedRoles: ('ADMIN' | 'USER')[]) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const role = authService.role();

  if (role && allowedRoles.includes(role)) {
    return true;
  }

  const redirectPath = authService.isAdmin() ? '/dashboard' : '/produits';
  return router.navigate([redirectPath]);
};
