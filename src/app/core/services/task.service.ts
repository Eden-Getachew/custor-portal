import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private apiUrl = 'http://localhost:7294/api/tasks';

  constructor(private http: HttpClient) {}

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl);
  }

  updateTask(task: Task): Observable<boolean> {
    return this.http.put<boolean>(`${this.apiUrl}/${task.id}`, {
      title: task.title,
      description: task.description,
      status: task.status,
      deadline: task.deadline,
    });
  }

  createTask(task: any): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl, task);
  }
}