import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Person avatar with an initials fallback.
 *
 * Falls back whenever there is no image URL or the image fails to load. The
 * seeded data points every employee at a service that returns a different face
 * per request, so the fallback is not a rare edge case here — it is load-bearing.
 */
@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="avatar"
      [style.width.px]="size"
      [style.height.px]="size"
      [style.font-size.px]="size * 0.36">
      <img
        *ngIf="imageUrl && !failed; else initialsTpl"
        class="avatar-img"
        [src]="imageUrl"
        [alt]="name || 'Employee'"
        (error)="failed = true" />
      <ng-template #initialsTpl>
        <span class="avatar-initials" aria-hidden="true">{{ initials }}</span>
        <span class="visually-hidden">{{ name || 'Unknown employee' }}</span>
      </ng-template>
    </span>
  `,
  styles: [`
    .avatar {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border-radius: var(--radius-full);
      overflow: hidden;
      background-color: var(--accent-tint);
      border: 1px solid var(--border-strong);
    }

    .avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .avatar-initials {
      font-family: var(--ff-heading);
      font-weight: var(--fw-medium);
      color: var(--accent);
      line-height: 1;
      letter-spacing: 0.01em;
    }
  `]
})
export class AvatarComponent implements OnChanges {
  @Input() name?: string;
  @Input() imageUrl?: string;
  @Input() size = 36;

  public failed = false;

  /** A new URL deserves a fresh attempt, even if the previous one failed. */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['imageUrl']) {
      this.failed = false;
    }
  }

  public get initials(): string {
    if (!this.name) {
      return '?';
    }
    const parts = this.name.trim().split(/\s+/);
    const first = parts[0]?.charAt(0) ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
    return (first + last).toUpperCase() || '?';
  }
}
