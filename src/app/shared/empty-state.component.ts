import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

/**
 * The shape shown when a region has no rows to render — because nothing exists,
 * because a search matched nothing, or because loading failed.
 *
 * Those are three different situations and each gets its own copy and its own
 * action. Collapsing them into one message is what the previous UI did, and it
 * made a failed search look identical to an empty database.
 */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="empty-state" [class.is-error]="tone === 'error'">
      <span class="empty-icon">
        <lucide-icon [name]="icon" [size]="26" [strokeWidth]="1.5"></lucide-icon>
      </span>
      <h2 class="empty-title">{{ title }}</h2>
      <p class="empty-body" *ngIf="body">{{ body }}</p>
      <button
        *ngIf="actionLabel"
        type="button"
        class="btn"
        [class.btn-primary]="tone !== 'error'"
        [class.btn-secondary]="tone === 'error'"
        (click)="action.emit()">
        <lucide-icon *ngIf="actionIcon" [name]="actionIcon" [size]="16" [strokeWidth]="1.75"></lucide-icon>
        {{ actionLabel }}
      </button>
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: var(--space-sm);
      padding: var(--space-3xl) var(--space-lg);
      background-color: var(--surface);
      border: 1px dashed var(--border-strong);
      border-radius: var(--radius-lg);
    }

    .empty-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      margin-bottom: var(--space-xs);
      border-radius: var(--radius-full);
      background-color: var(--accent-tint);
      color: var(--accent);
    }

    .is-error .empty-icon {
      background-color: var(--danger-tint);
      color: var(--danger);
    }

    .empty-title {
      font-size: var(--text-lg);
      font-weight: var(--fw-medium);
      color: var(--text-primary);
      margin: 0;
    }

    .empty-body {
      max-width: 42ch;
      font-size: var(--text-sm);
      color: var(--text-secondary);
      margin: 0 0 var(--space-sm);
      /* Search terms are user input and can be arbitrarily long. */
      overflow-wrap: anywhere;
    }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = '';
  @Input() body?: string;
  @Input() actionLabel?: string;
  @Input() actionIcon?: string;
  @Input() tone: 'default' | 'error' = 'default';

  @Output() action = new EventEmitter<void>();
}
