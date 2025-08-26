import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Comment } from '../models/comment.model';

@Injectable({
  providedIn: 'root',
})
export class CommentService {
  private apiUrl = 'http://localhost:7294/api';

  constructor(private http: HttpClient) {}

  getComments(taskId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/tasks/${taskId}/comments`);
  }

  postComment(comment: Comment): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/tasks/${comment.taskId}/comments`, {
      text: comment.content,
      userId: comment.userId,
      mentions: comment.mentions ? comment.mentions : []
    });
  }

  deleteComment(commentId: string): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/tasks/1/comments/${commentId}`); // Replace '1' with actual task ID
  }
}