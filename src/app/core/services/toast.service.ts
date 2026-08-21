import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  private readonly toastsSubject = new BehaviorSubject<Toast[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  /** Show a success toast */
  success(message: string): void {
    this.add('success', message);
  }

  /** Show an error toast */
  error(message: string): void {
    this.add('error', message);
  }

  /** Show an info toast */
  info(message: string): void {
    this.add('info', message);
  }

  private add(type: ToastType, message: string): void {
    const id = ++this.counter;
    const current = this.toastsSubject.getValue();
    // Prevent duplicate messages
    if (current.some(t => t.message === message && t.type === type)) return;
    this.toastsSubject.next([...current, { id, type, message }]);
    setTimeout(() => this.remove(id), 3500);
  }

  remove(id: number): void {
    const current = this.toastsSubject.getValue();
    this.toastsSubject.next(current.filter(t => t.id !== id));
  }
}
