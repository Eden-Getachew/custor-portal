import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRoles = route.data['roles'] as string[];
    if (this.authService.isAuthenticated() && requiredRoles.includes(this.authService.getCurrentUser()?.role || '')) {
      return true;
    }
    alert('Access denied: Insufficient permissions');
    this.router.navigate(['/kanban']);
    return false;
  }
}