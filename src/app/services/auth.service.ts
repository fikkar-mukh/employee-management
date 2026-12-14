import { Injectable } from '@angular/core';

const AUTH_KEY = 'peopledesk_authenticated';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Demo credentials only. Never hardcode real credentials in a production frontend.
  private readonly demoUsername = 'admin';
  private readonly demoPassword = 'admin123';

  login(username: string, password: string): boolean {
    const valid = username.trim() === this.demoUsername && password === this.demoPassword;
    if (valid) localStorage.setItem(AUTH_KEY, 'true');
    return valid;
  }

  isAuthenticated(): boolean {
    return localStorage.getItem(AUTH_KEY) === 'true';
  }

  logout(): void {
    localStorage.removeItem(AUTH_KEY);
  }
}
