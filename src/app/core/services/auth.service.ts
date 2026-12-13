import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../envirnments/env.local';

interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

interface AuthResponse {
  token: string;
  userId: number;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.baseUrl}${environment.port}/api/Auth`;

  constructor(private http: HttpClient) {}

  login(loginData: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(
        `${this.apiUrl}/login`,
        loginData
      )
      .pipe(
        tap(response => {
          localStorage.setItem(
            'token',
            response.token
          );

          localStorage.setItem(
            'user',
            JSON.stringify({
              userId: response.userId,
              email: response.email,
              role: response.role
            })
          );
        })
      );
  }

  register(
    registerData: RegisterRequest
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      registerData
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getRole(): string {
    return this.getUser()?.role || '';
  }

  isAdmin(): boolean {
    return this.getRole().toLowerCase() === 'admin';
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
  forgotPassword(email: string): Observable<any> {
  return this.http.post<any>(
    `${this.apiUrl}/forgot-password`,
    { email }
  );
}

resetPassword(
  email: string,
  token: string,
  newPassword: string
): Observable<any> {
  return this.http.post<any>(
    `${this.apiUrl}/reset-password`,
    {
      email,
      token,
      newPassword
    }
  );
}
changePassword(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Observable<any> {
  return this.http.post<any>(
    `${this.apiUrl}/change-password`,
    {
      currentPassword,
      newPassword,
      confirmPassword
    }
  );
}
}