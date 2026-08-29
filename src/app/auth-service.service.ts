import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { environment } from '../environments/environment.development';

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface AuthenticationRequest {
  email: string;
  password: string;
}

export interface AuthenticationResponse {
  access_token: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

/**
 * The signed-in person. Distinct from Employee: a User authenticates,
 * an Employee is a record being managed. See CONTEXT.md.
 */
export interface AuthUser {
  firstName: string;
  lastName: string;
  email: string;
}

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiServerUrl = environment.apiBaseUrl;

  private tokenSubject = new BehaviorSubject<string | null>(this.getStoredToken());
  public token$ = this.tokenSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<AuthUser | null>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) { }

  /**
   * Register a new user
   */
  public register(request: RegisterRequest): Observable<AuthenticationResponse> {
    return this.http.post<AuthenticationResponse>(
      `${this.apiServerUrl}/api/v1/auth/register`,
      request
    ).pipe(
      tap(response => this.handleAuthenticationSuccess(response, request))
    );
  }

  /**
   * Authenticate an existing user
   */
  public authenticate(request: AuthenticationRequest): Observable<AuthenticationResponse> {
    return this.http.post<AuthenticationResponse>(
      `${this.apiServerUrl}/api/v1/auth/authenticate`,
      request
    ).pipe(
      tap(response => this.handleAuthenticationSuccess(response, request))
    );
  }

  /**
   * Store the token AND the identity that came back with it.
   *
   * The API returns firstName/lastName/email alongside the token, but they are
   * optional on the response, so we fall back to what the caller submitted and
   * finally to the local part of the email — the UI must always have something
   * to address the person by.
   */
  private handleAuthenticationSuccess(
    response: AuthenticationResponse,
    request?: Partial<RegisterRequest & AuthenticationRequest>
  ): void {
    if (!response.access_token) {
      return;
    }

    localStorage.setItem(TOKEN_KEY, response.access_token);
    this.tokenSubject.next(response.access_token);

    const email = response.email ?? request?.email ?? '';
    const user: AuthUser = {
      firstName: response.firstName ?? request?.firstName ?? this.nameFromEmail(email),
      lastName: response.lastName ?? request?.lastName ?? '',
      email,
    };

    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  private nameFromEmail(email: string): string {
    const local = email.split('@')[0] ?? '';
    return local ? local.charAt(0).toUpperCase() + local.slice(1) : 'Account';
  }

  /**
   * Get stored token from localStorage
   */
  private getStoredToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  /**
   * Get the stored identity. Tolerates corrupt/absent JSON — a bad cached user
   * must never prevent the app from booting.
   */
  private getStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }

  /**
   * Get current token value
   */
  public getToken(): string | null {
    return this.tokenSubject.value;
  }

  /**
   * Get current user value
   */
  public getCurrentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if user is authenticated
   */
  public isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /**
   * Logout user
   */
  public logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.tokenSubject.next(null);
    this.currentUserSubject.next(null);
  }
}
