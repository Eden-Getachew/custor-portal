import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl='http://localhost:7294/api/users';
  private currentUser: User | null = null;

  constructor(private http:HttpClient,private router: Router) {
    const token=localStorage.getItem('token');
    const user=localStorage.getItem('user');
    if(token && user){
      this.currentUser=JSON.parse(user);
    }
  }


  login(email: string, password: string): Observable<{token: string; user: User}> {
     return this.http
     .post<{token: string; user: User}>(`${this.apiUrl}/login`, { email, password })
     .pipe(
       tap(response => {
        this.currentUser = response.user;
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      })
     );
    
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user')
    this.router.navigate(['/login']);
  }

  getCurrentUser(): User | null {
    const userJson = localStorage.getItem('user');
    console.log('AuthService: User from localStorage:', userJson);
    const user = userJson ? JSON.parse(userJson) : null;
    console.log('AuthService: Parsed user object:', user);
    return user;
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }


  hasRole(role: string): boolean {
    return this.currentUser?.role === role;
  }
}