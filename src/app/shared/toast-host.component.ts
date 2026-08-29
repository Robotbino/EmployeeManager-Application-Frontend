import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Toast, ToastService } from './toast.service';

/**
 * Renders the live toast stack. Mounted once, in the app shell.
 *
 * aria-live="polite" so outcomes are announced without stealing focus; the
 * region itself is never focusable, so it cannot trap a keyboard user.
 */
@Component({
  selector: 'app-toast-host',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="toast-host" role="status" aria-live="polite" aria-atomic="false">
      <div
        *ngFor="let toast of toasts$ | async; trackBy: trackById"
        class="toast"
        [class.is-success]="toast.kind === 'success'"
        [class.is-error]="toast.kind === 'error'">
        <lucide-icon
          class="toast-icon"
          [name]="iconFor(toast)"
          [size]="18"
          [strokeWidth]="1.75"></lucide-icon>
        <span class="toast-message">{{ toast.message }}</span>
        <button
          type="button"
          class="toast-close"
          aria-label="Dismiss notification"
          (click)="toasts.dismiss(toast.id)">
          <lucide-icon name="x" [size]="14" [strokeWidth]="2"></lucide-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-host {
      position: fixed;
      right: var(--space-lg);
      bottom: var(--space-lg);
      z-index: var(--z-toast);
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--space-sm);
      pointer-events: none;
    }

    @keyframes toast-slide-in {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }

    .toast {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: var(--space-sm);
      width: min(380px, calc(100vw - var(--space-xl)));
      padding: var(--space-md);
      background-color: var(--raised);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg), var(--highlight-top);
      color: var(--text-primary);
      font-size: var(--text-sm);
      animation: toast-slide-in var(--transition-base);
    }

    /* Kind is carried by the icon colour; the border only tints to match,
       consistent with .modal-content.is-danger. */
    .toast.is-success { border-color: var(--accent-border); }
    .toast.is-error   { border-color: var(--danger-border); }

    .toast-icon { flex-shrink: 0; margin-top: 1px; color: var(--text-secondary); }
    .is-success .toast-icon { color: var(--accent); }
    .is-error .toast-icon   { color: var(--danger); }

    .toast-message {
      flex: 1;
      line-height: 1.5;
      /* Server error strings can be long and unbroken (URLs, stack fragments). */
      overflow-wrap: anywhere;
    }

    .toast-close {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-xs);
      margin: calc(var(--space-xs) * -1);
      background: none;
      border: none;
      border-radius: var(--radius-sm);
      color: var(--text-tertiary);
      cursor: pointer;
      transition: color var(--transition-fast), background-color var(--transition-fast);
    }

    .toast-close:hover {
      color: var(--text-primary);
      background-color: var(--hover);
    }

    @media (max-width: 640px) {
      .toast-host {
        right: var(--space-md);
        left: var(--space-md);
        bottom: var(--space-md);
        align-items: stretch;
      }
      .toast { width: auto; }
    }
  `]
})
export class ToastHostComponent {
  public toasts$;

  constructor(public toasts: ToastService) {
    this.toasts$ = this.toasts.toasts$;
  }

  public iconFor(toast: Toast): string {
    switch (toast.kind) {
      case 'success': return 'circle-check';
      case 'error': return 'circle-alert';
      default: return 'info';
    }
  }

  public trackById(_index: number, toast: Toast): number {
    return toast.id;
  }
}
