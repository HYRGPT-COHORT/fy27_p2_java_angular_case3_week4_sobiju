import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRole: UserRole = route.data['role'];
    const currentRole = this.auth.getCurrentUserRole();

    if (!currentRole) {
      this.router.navigate(['/login']);
      return false;
    }

    if (requiredRole && currentRole !== requiredRole) {
      // Redirect to the correct dashboard based on actual role
      if (currentRole === UserRole.ProjectOwner) {
        this.router.navigate(['/owner/dashboard']);
      } else {
        this.router.navigate(['/assignee/dashboard']);
      }
      return false;
    }

    return true;
  }
}
