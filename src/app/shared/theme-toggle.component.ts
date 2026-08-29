import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ThemePreference, ThemeService } from './theme.service';

/**
 * Cycles the theme preference. The icon shows the *current* preference —
 * a monitor while following the OS — and the tooltip names what a click
 * will switch to, so the third state is discoverable rather than hidden.
 */
@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <button
      type="button"
      class="theme-toggle tooltips"
      [attr.data-tooltip]="'Switch to ' + labelFor(next)"
      [attr.aria-label]="'Theme: ' + labelFor(theme.preference) + '. Switch to ' + labelFor(next) + '.'"
      (click)="theme.cycle()">
      <lucide-icon [name]="iconFor(theme.preference)" [size]="18" [strokeWidth]="1.75"></lucide-icon>
    </button>
  `,
  styles: [`
    .theme-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      background: none;
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      cursor: pointer;
      transition: background-color var(--transition-fast), color var(--transition-fast),
                  border-color var(--transition-fast);
    }

    .theme-toggle:hover {
      background-color: var(--hover);
      border-color: var(--border);
      color: var(--text-primary);
    }
  `]
})
export class ThemeToggleComponent {
  constructor(public theme: ThemeService) {}

  public get next(): ThemePreference {
    const order: ThemePreference[] = ['system', 'light', 'dark'];
    return order[(order.indexOf(this.theme.preference) + 1) % order.length];
  }

  public iconFor(preference: ThemePreference): string {
    switch (preference) {
      case 'light': return 'sun';
      case 'dark': return 'moon';
      default: return 'monitor';
    }
  }

  public labelFor(preference: ThemePreference): string {
    switch (preference) {
      case 'light': return 'light';
      case 'dark': return 'dark';
      default: return 'system';
    }
  }
}
