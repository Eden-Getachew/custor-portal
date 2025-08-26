import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FileModel } from '../models/file.model';

@Injectable({
  providedIn: 'root',
})
export class FileService {
  private apiUrl = 'http://localhost:7294/api/projects';

  constructor(private http: HttpClient) {}

  getFiles(projectKey: number): Observable<FileModel[]> {
    return this.http.get<FileModel[]>(`${this.apiUrl}/${projectKey}/Files`);
  }

  uploadFile(formData: FormData, projectKey: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${projectKey}/Files`, formData);
  }
}