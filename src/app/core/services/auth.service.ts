import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoginRequest, UserRequest, UserResponse, SessionUser, UserRole } from '../models/user.model';

const SESSION_KEY = 'its_session_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient) {}

  /**
   * POST /api/users/login — returns UserResponse on success
   * Note: Backend LoginRequest has only {email, password}; role is in the response.
   */
  login(request: LoginRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>('/api/users/login', request).pipe(
      tap(user => this.saveSession(user))
    );
  }

  /** POST /api/users — create user (signup) */
  signup(request: UserRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>('/api/users', request);
  }

  /** Save a sanitized session object — never stores password */
  private saveSession(user: UserResponse): void {
    const session: SessionUser = {
      userId: user.userId,
      name: user.name,
      email: user.email,
      profile: user.profile,
      role: user.role
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  /** Retrieve the current logged-in user from sessionStorage */
  getSessionUser(): SessionUser | null {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionUser;
    } catch {
      return null;
    }
  }

  /** Returns true if a session exists */
  isLoggedIn(): boolean {
    return this.getSessionUser() !== null;
  }

  /** Returns the logged-in user's ID */
  getCurrentUserId(): number | null {
    return this.getSessionUser()?.userId ?? null;
  }

  /** Returns the logged-in user's role */
  getCurrentUserRole(): UserRole | null {
    return this.getSessionUser()?.role ?? null;
  }

  /** Clears the session */
  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
  }
}
