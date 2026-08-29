import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

const DEFAULT_DURATION = 4000;
/** Errors stay longer — they usually need reading, not just noticing. */
const ERROR_DURATION = 7000;

/**
 * Transient feedback for action outcomes. Replaces the native alert() calls
 * this app used for every failure path.
 *
 * Errors that belong to a specific form stay inline in that form; this service
 * is for outcomes of actions the user has already committed to.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  private timers = new Map<number, ReturnType<typeof setTimeout>>();

  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  public toasts$ = this.toastsSubject.asObservable();

  public success(message: string): void {
    this.show(message, 'success');
  }

  public error(message: string): void {
    this.show(message, 'error', ERROR_DURATION);
  }

  public info(message: string): void {
    this.show(message, 'info');
  }

  public show(message: string, kind: ToastKind = 'info', duration = DEFAULT_DURATION): void {
    const toast: Toast = { id: ++this.counter, kind, message };
    this.toastsSubject.next([...this.toastsSubject.value, toast]);

    this.timers.set(toast.id, setTimeout(() => this.dismiss(toast.id), duration));
  }

  public dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.toastsSubject.next(this.toastsSubject.value.filter(t => t.id !== id));
  }
}
