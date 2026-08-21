import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty-state">
      <div class="empty-state__icon">📋</div>
      <h3 class="empty-state__title">{{ title }}</h3>
      <p class="empty-state__message">{{ message }}</p>
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      color: #6b7280;
    }
    .empty-state__icon { font-size: 3rem; margin-bottom: 1rem; }
    .empty-state__title { font-size: 1.125rem; font-weight: 600; color: #374151; margin-bottom: 0.5rem; }
    .empty-state__message { font-size: 0.875rem; }
  `]
})
export class EmptyStateComponent {
  @Input() title = 'No items found';
  @Input() message = 'Nothing to display here.';
}
