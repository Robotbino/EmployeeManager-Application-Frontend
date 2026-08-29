import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

/**
 * Theme preference and the resolved theme it produces.
 *
 * Three states, not two. "System" is a real preference, not the absence of
 * one — while it is active the app tracks the OS switching between light and
 * dark live. An explicit choice always wins over the OS.
 *
 * The CSS mirrors this: no `data-theme` attribute means follow
 * `prefers-color-scheme`; `data-theme="light|dark"` overrides it.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly query = window.matchMedia('(prefers-color-scheme: dark)');

  private preferenceSubject = new BehaviorSubject<ThemePreference>(this.stored());
  public preference$ = this.preferenceSubject.asObservable();

  private resolvedSubject = new BehaviorSubject<ResolvedTheme>('light');
  public resolved$ = this.resolvedSubject.asObservable();

  constructor() {
    this.apply(this.preferenceSubject.value);
    // Only meaningful while the preference is "system", but harmless otherwise:
    // apply() recomputes from the current preference either way.
    this.query.addEventListener('change', () => this.apply(this.preferenceSubject.value));
  }

  public get preference(): ThemePreference {
    return this.preferenceSubject.value;
  }

  public get resolved(): ResolvedTheme {
    return this.resolvedSubject.value;
  }

  /** system → light → dark → system */
  public cycle(): void {
    const order: ThemePreference[] = ['system', 'light', 'dark'];
    const next = order[(order.indexOf(this.preference) + 1) % order.length];
    this.set(next);
  }

  public set(preference: ThemePreference): void {
    this.preferenceSubject.next(preference);
    if (preference === 'system') {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, preference);
    }
    this.apply(preference);
  }

  private apply(preference: ThemePreference): void {
    const root = document.documentElement;
    if (preference === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', preference);
    }
    this.resolvedSubject.next(
      preference === 'system' ? (this.query.matches ? 'dark' : 'light') : preference
    );
  }

  /** A corrupt or unknown stored value must never break booting. */
  private stored(): ThemePreference {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === 'light' || raw === 'dark' ? raw : 'system';
  }
}
