import { Injectable } from '@angular/core';
import { Observable, of, delay, tap, catchError, throwError } from 'rxjs';
import { Resume, ResumeSlots } from '../interfaces/resume';
import { environment } from '../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ResumeService {
  private apiUrl = environment.backendUrl + '/api/resumes'; 

  constructor(private http: HttpClient) {}

  getResumes(): Observable<Resume[]> {
    return this.http.get<Resume[]>(`${this.apiUrl}/`);
  }

  // Note: This endpoint doesn't exist in the backend - you may need to implement it
  getResumeSlots(): Observable<ResumeSlots> {
    return this.http.get<ResumeSlots>(`${this.apiUrl}/slots`);
  }

  uploadResume(file: File, targetJobTitle?: string): Observable<Resume> {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    
    // DON'T manually set Content-Type for multipart/form-data
    let headers = new HttpHeaders();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    const formData = new FormData();
    formData.append('file', file);  // This matches the FastAPI parameter name
    if (targetJobTitle) {
      formData.append('target_job_title', targetJobTitle);
    }

    return this.http.post<Resume>(`${this.apiUrl}/upload`, formData, { 
      headers,
    }).pipe(
      tap(response => console.log('Upload success:', response)),
      catchError((error) => {
        console.error('Upload error details:', error);
        return throwError(() => error);
      })
    );
  }

  getResume(id: number): Observable<Resume> {
    return this.http.get<Resume>(`${this.apiUrl}/${id}`);
  }

  getParsedResumeData(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/parsed-data`);
  }

  downloadResume(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/download`, { responseType: 'blob' });
  }

  setPrimaryResume(id: number): Observable<{message: string}> {
    return this.http.put<{message: string}>(`${this.apiUrl}/${id}/set-primary`, {});
  }

  deleteResume(id: number): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.apiUrl}/${id}`);
  }

  reparseResume(id: number): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${this.apiUrl}/${id}/reparse`, {});
  }

  // Note: This method doesn't have a corresponding backend endpoint
  // You may need to implement PATCH endpoint in FastAPI or remove this method
  updateResume(id: number, updates: Partial<Resume>): Observable<Resume | null> {
    // This endpoint doesn't exist in your FastAPI backend
    return this.http.patch<Resume>(`${this.apiUrl}/${id}`, updates);
  }
}