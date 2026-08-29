import { Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { AvatarComponent } from './avatar.component';
import { AuthUser } from '../auth-service.service';

/**
 * Identity affordance in the topbar: shows who is signed in, and holds Log out.
 *
 * The app previously knew the user's name (the API returns it on login) and
 * displayed it nowhere, while logout hid in the sidebar footer.
 */
@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, AvatarComponent],
  template: `
    <div class="user-menu">
      <button
        type="button"
        class="user-trigger"
        [attr.aria-expanded]="open"
        aria-haspopup="menu"
        (click)="toggle()">
        <app-avatar [name]="displayName" [size]="30"></app-avatar>
        <span class="user-trigger-name">{{ displayName }}</span>
        <lucide-icon
          class="user-chevron"
          [class.is-open]="open"
          name="chevron-down"
          [size]="16"
          [strokeWidth]="1.75"></lucide-icon>
      </button>

      <div class="user-dropdown" *ngIf="open" role="menu">
        <div class="user-identity">
          <span class="user-identity-name">{{ displayName }}</span>
          <span class="user-identity-email" *ngIf="user?.email">{{ user?.email }}</span>
        </div>
        <button type="button" class="user-action" role="menuitem" (click)="onLogout()">
          <lucide-icon name="log-out" [size]="16" [strokeWidth]="1.75"></lucide-icon>
          Log out
        </button>
      </div>
    </div>
  `,
  styles: [`
    .user-menu { position: relative; }

    .user-trigger {
      display: inline-flex;
      align-items: center;
      gap: var(--space-sm);
      padding: var(--space-xs) var(--space-sm);
      background: none;
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      color: var(--text-primary);
      font-family: var(--ff-body);
      font-size: var(--text-sm);
      font-weight: var(--fw-medium);
      cursor: pointer;
      transition: background-color var(--transition-fast), border-color var(--transition-fast);
    }

    .user-trigger:hover {
      background-color: var(--hover);
      border-color: var(--border);
    }

    .user-trigger-name {
      max-width: 14ch;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-chevron {
      color: var(--text-tertiary);
      transition: transform var(--transition-fast);
    }

    .user-chevron.is-open { transform: rotate(180deg); }

    @keyframes menu-drop-in {
      from { opacity: 0; transform: translateY(-4px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .user-dropdown {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      min-width: 220px;
      padding: var(--space-xs);
      background-color: var(--raised);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg), var(--highlight-top);
      z-index: var(--z-tooltip);
      animation: menu-drop-in var(--transition-fast);
    }

    .user-identity {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: var(--space-sm);
      border-bottom: 1px solid var(--border);
      margin-bottom: var(--space-xs);
    }

    .user-identity-name {
      font-size: var(--text-sm);
      font-weight: var(--fw-medium);
      color: var(--text-primary);
    }

    .user-identity-email {
      font-size: var(--text-xs);
      color: var(--text-secondary);
      overflow-wrap: anywhere;
    }

    .user-action {
      display: flex;
      align-items: center;
      gap: var(--space-sm);
      width: 100%;
      padding: var(--space-sm);
      background: none;
      border: none;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-family: var(--ff-body);
      font-size: var(--text-sm);
      text-align: left;
      cursor: pointer;
      transition: background-color var(--transition-fast), color var(--transition-fast);
    }

    .user-action:hover {
      background-color: var(--danger-tint);
      color: var(--danger-strong);
    }

    @media (max-width: 640px) {
      .user-trigger-name { display: none; }
    }
  `]
})
export class UserMenuComponent {
  @Input() user: AuthUser | null = null;
  @Output() logout = new EventEmitter<void>();

  public open = false;

  constructor(private host: ElementRef<HTMLElement>) {}

  public get displayName(): string {
    if (!this.user) {
      return 'Account';
    }
    const full = `${this.user.firstName ?? ''} ${this.user.lastName ?? ''}`.trim();
    return full || this.user.email || 'Account';
  }

  public toggle(): void {
    this.open = !this.open;
  }

  public onLogout(): void {
    this.open = false;
    this.logout.emit();
  }

  @HostListener('document:click', ['$event'])
  public onDocumentClick(event: MouseEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node)) {
      this.open = false;
    }
  }

  @HostListener('document:keydown.escape')
  public onEscape(): void {
    this.open = false;
  }
}
