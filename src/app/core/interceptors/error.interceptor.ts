import { Injectable } from '@angular/core';
import {
  HttpInterceptor, HttpRequest, HttpHandler,
  HttpEvent, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private redirectingTo401 = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          if (!this.redirectingTo401) {
            this.redirectingTo401 = true;
            this.auth.logout();
            this.router.navigate(['/login']).then(() => {
              this.redirectingTo401 = false;
            });
          }
        } else if (error.status === 500) {
          this.toast.error('Server error. Please try again.');
        } else {
          const msg = this.extractMessage(error);
          if (msg) this.toast.error(msg);
        }
        return throwError(() => error);
      })
    );
  }

  private extractMessage(error: HttpErrorResponse): string {
    const body = error.error;
    if (typeof body === 'string' && body.length > 0) return body;
    if (body && typeof body === 'object') {
      if (body['message']) return body['message'];
      if (body['error']) return body['error'];
    }
    return error.message || 'An unexpected error occurred.';
  }
}
