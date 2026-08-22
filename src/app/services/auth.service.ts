import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map, tap, catchError, of, switchMap, filter, take } from 'rxjs';
import { User } from '../interfaces/user';
import { environment } from '../../environments/environment'; 

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.backendUrl + '/api/auth'; 
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  private authCheckComplete = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {
    this.checkAuthStatus();
  }

  private checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    if (token) {
      this.fetchCurrentUser().subscribe({
        next: () => {
          // User is authenticated
          this.authCheckComplete.next(true);
        },
        error: () => {
          // Token is invalid, clear it
          localStorage.removeItem('authToken');
          this.isAuthenticatedSubject.next(false);
          this.currentUserSubject.next(null);
          this.authCheckComplete.next(true);
        }
      });
    } else {
      // No token, user is not authenticated
      this.isAuthenticatedSubject.next(false);
      this.authCheckComplete.next(true);
    }
  }

  signIn(email: string, password: string): Observable<{ success: boolean; user?: User; error?: string }> {
    const formData = new FormData();
    formData.append('username', email); // FastAPI OAuth2 expects 'username'
    formData.append('password', password);

    return this.http.post<{ access_token: string }>(`${this.apiUrl}/login`, formData).pipe(
      switchMap(response => {
        if (response.access_token) {
          localStorage.setItem('authToken', response.access_token);
          this.isAuthenticatedSubject.next(true);
          
          // Fetch user data after successful login
          return this.fetchCurrentUser().pipe(
            map(user => ({ success: true, user })),
            catchError(error => {
              console.error('Error fetching user after login:', error);
              this.logout();
              return of({ success: false, error: 'Failed to fetch user data' });
            })
          );
        }
        return of({ success: false, error: 'No access token received' });
      }),
      catchError(error => {
        console.error('Login error:', error);
        return of({
          success: false,
          error: error.error?.detail || 'An error occurred during sign in'
        });
      })
    );
  }

  googleAuth(googleToken: string): Observable<{ success: boolean; user?: User; error?: string }> {
    return this.http.post<{ access_token: string }>(`${this.apiUrl}/google`, { 
      access_token: googleToken 
    }).pipe(
      switchMap(response => {
        if (response.access_token) {
          console.log('Google auth successful, token:', response.access_token);
          localStorage.setItem('authToken', response.access_token);
          this.isAuthenticatedSubject.next(true);
          
          // Fetch user data after successful Google auth
          return this.fetchCurrentUser().pipe(
            map(user => ({ success: true, user })),
            catchError(error => {
              console.error('Error fetching user after Google auth:', error);
              this.logout();
              return of({ success: false, error: 'Failed to fetch user data' });
            })
          );
        }
        return of({ success: false, error: 'No access token received' });
      }),
      catchError(error => {
        console.error('Google auth error:', error);
        return of({
          success: false,
          error: error.error?.detail || 'Google authentication failed'
        });
      })
    );
  }

  private fetchCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/me`).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        this.isAuthenticatedSubject.next(true);
      }),
      catchError(error => {
        this.currentUserSubject.next(null);
        this.isAuthenticatedSubject.next(false);
        localStorage.removeItem('authToken');
        throw error; // Re-throw to handle in calling methods
      })
    );
  }

  getCurrentUser(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  isAuthenticated(): Observable<boolean> {
    return this.authCheckComplete.pipe(
      filter(complete => complete),
      switchMap(() => this.isAuthenticatedSubject.asObservable()),
      take(1)
    );
  }

  getAuthStatus(): Observable<boolean> {
    return this.isAuthenticatedSubject.asObservable();
  }

  signUp(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    jobTitle?: string;
  }): Observable<{ success: boolean; user?: User; error?: string }> {
    const registerData = {
      email: userData.email,
      password: userData.password,
      full_name: `${userData.firstName} ${userData.lastName}`,
      job_title: userData.jobTitle || ''
    };

    return this.http.post<User>(`${this.apiUrl}/register`, registerData).pipe(
      switchMap(user => {
        // After successful registration, automatically sign in
        return this.signIn(userData.email, userData.password);
      }),
      catchError(error => {
        const message = error.error?.detail || 'An error occurred during registration';
        return of({ success: false, error: message });
      })
    );
  }

  updateUser(updates: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/me`, updates).pipe(
      tap(user => this.currentUserSubject.next(user))
    );
  }

  logout(): Observable<boolean> {
    localStorage.removeItem('authToken');
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('newsletterSubscription');
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    
    return this.http.post<boolean>(`${this.apiUrl}/logout`, {}).pipe(
      map(() => true),
      catchError(() => of(true)) // Always consider logout successful
    );
  }


  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/change-password`, {
      current_password: currentPassword,
      new_password: newPassword
    });
  }

  deleteAccount(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete-account`);
  }

}