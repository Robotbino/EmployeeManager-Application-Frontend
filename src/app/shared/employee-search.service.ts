import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * The live employee search term.
 *
 * Search moved into the topbar (global chrome) while the list it filters lives
 * in a routed child, so the term travels through here rather than through an
 * input binding.
 *
 * Note this holds the *term*, never a filtered list. The previous
 * implementation searched by overwriting the employee array in place, which
 * made "no matches" indistinguishable from "no employees" and silently
 * restored the full list on an empty result.
 */
@Injectable({ providedIn: 'root' })
export class EmployeeSearchService {
  private termSubject = new BehaviorSubject<string>('');
  public term$ = this.termSubject.asObservable();

  public get term(): string {
    return this.termSubject.value;
  }

  public setTerm(term: string): void {
    this.termSubject.next(term);
  }

  public clear(): void {
    this.termSubject.next('');
  }
}
