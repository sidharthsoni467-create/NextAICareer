import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserProfile {
  id?: string;
  user_id?: string;
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  skills?: string[];
  experience?: Experience[];
  education?: Education[];
  projects?: any[];
  certifications?: any[];
  equal_employment?: EqualEmployment;
  created_at?: string;
  updated_at?: string;
}

export interface Education {
  school: string;
  stream: string;
  degree: string;
  start: string;
  end: string;
  location?: string;
  score?: string;
}

export interface Experience {
  company: string;
  title: string;
  start: string;
  end: string;
  location: string;
  description?: string;
}

export interface Projects {
  name: string;
  description: string;
  technologies: any[];
  start: string;
  end: string;
  url?: string;
  keyFeatures?: any[];
  technologiesString?: string;
  keyFeaturesString?: string;
}

export interface EqualEmployment {
  usWorkAuth?: string;
  disability?: string;
  gender?: string;
  visa?: string;
  lgbtq?: string;
  veteran?: string;
  race?: string;
  hispanic?: string;
}

export interface DashboardStats {
  resume_count: number;
  application_count: number;
  saved_jobs_count: number;
  top_match_score: number;
  total_jobs_available: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = environment.backendUrl + '/api/users';
  private profileSubject = new BehaviorSubject<UserProfile | null>(null);
  public profile$ = this.profileSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get current user's profile
   */
  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/profile`);
  }

  /**
   * Update user profile
   */
  updateProfile(profileData: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.apiUrl}/profile`, profileData);
  }

  /**
   * Get user's job scores
   */
  getUserScores(limit: number = 20): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/scores?limit=${limit}`);
  }

  /**
   * Manually trigger recalculation of user's job scores
   */
  recalculateScores(): Observable<{message: string}> {
    return this.http.post<{message: string}>(`${this.apiUrl}/recalculate-scores`, {});
  }

  /**
   * Get dashboard statistics
   */
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard-stats`);
  }

  /**
   * Delete user account
   */
  deleteAccount(): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.apiUrl}/account`);
  }

  /**
   * Update the profile subject with new data
   */
  updateProfileSubject(profile: UserProfile): void {
    this.profileSubject.next(profile);
  }

  /**
   * Get current profile from subject
   */
  getCurrentProfile(): UserProfile | null {
    return this.profileSubject.value;
  }

  /**
   * Load and cache profile data
   */
  loadProfile(): Observable<UserProfile> {
    const profile$ = this.getProfile();
    profile$.subscribe(profile => {
      this.updateProfileSubject(profile);
    });
    return profile$;
  }
}