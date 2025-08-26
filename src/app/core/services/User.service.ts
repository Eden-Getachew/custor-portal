import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = 'http://localhost:7294/api/users'; // Adjust if backend has a different endpoint

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  addUser(user: User, password: string): Observable<boolean> {
    return this.http.post<boolean>(`${this.apiUrl}`, {
      email: user.email,
      role: user.role,
      password, // In a real app, hash password on backend
    });
  }

  updateRole(user: User): Observable<boolean> {
    return this.http.put<boolean>(`${this.apiUrl}/${user.userKey}`, {
      role: user.role,
    });
  }
}