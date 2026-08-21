import { Component } from '@angular/core';

@Component({
  selector: 'app-not-found',
  template: `
    <div class="not-found">
      <h1 class="not-found__code">404</h1>
      <p class="not-found__message">Page not found.</p>
      <a routerLink="/login" class="btn btn--primary">Go to Login</a>
    </div>
  `,
  styles: [`
    .not-found {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 80vh;
      text-align: center;
    }
    .not-found__code { font-size: 6rem; font-weight: 800; color: #e5e7eb; margin: 0; }
    .not-found__message { font-size: 1.25rem; color: #6b7280; margin-bottom: 2rem; }
  `]
})
export class NotFoundComponent {}
