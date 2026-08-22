import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, map, tap } from 'rxjs';
import { Job, JobFilters, JobSearchResponse, JobApplicationResponse, SavedJobResponse } from '../interfaces/job';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private apiUrl = `${environment.backendUrl}/api/jobs`;
  private appliedJobsSubject = new BehaviorSubject<number[]>([]);
  private savedJobsSubject = new BehaviorSubject<number[]>([]);

  public appliedJobs$ = this.appliedJobsSubject.asObservable();
  public savedJobs$ = this.savedJobsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserJobStatus();
  }

  /**
   * Search jobs with filters, pagination, and sorting
   */
  searchJobs(
    page: number = 1,
    limit: number = 10,
    sort: string = 'recommended',
    filters?: JobFilters
  ): Observable<JobSearchResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('sort', sort);

    if (filters) {
      if (filters.location?.length) {
        filters.location.forEach(loc => {
          params = params.append('location', loc);
        });
      }
      if (filters.job_type?.length) {
        filters.job_type.forEach(type => {
          params = params.append('job_type', type);
        });
      }
      if (filters.experience_level?.length) {
        filters.experience_level.forEach(level => {
          params = params.append('experience_level', level);
        });
      }
      if (filters.department?.length) {
        filters.department.forEach(dept => {
          params = params.append('department', dept);
        });
      }
      if (filters.company?.length) {
        filters.company.forEach(comp => {
          params = params.append('company', comp);
        });
      }
      if (filters.salary_min) {
        params = params.set('salary_min', filters.salary_min.toString());
      }
      if (filters.salary_max) {
        params = params.set('salary_max', filters.salary_max.toString());
      }
    }

    return this.http.get<JobSearchResponse>(`${this.apiUrl}/search`, { params });
  }

  /**
   * Get recommended jobs for the user
   */
  getRecommendedJobs(limit: number = 20): Observable<Job[]> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<Job[]>(`${this.apiUrl}/recommended`, { params });
  }

  /**
   * Get job details by ID
   */
  getJobById(jobId: number): Observable<Job> {
    return this.http.get<Job>(`${this.apiUrl}/${jobId}`);
  }

  /**
   * Apply to a job
   */
  applyToJob(jobId: number): Observable<JobApplicationResponse> {
    const body = { job_id: jobId };
    return this.http.post<JobApplicationResponse>(`${this.apiUrl}/apply`, body).pipe(
      tap(() => {
        // Update local state immediately upon successful application
        this.updateAppliedJob(jobId);
      })
    );
  }

  /**
   * Get user's job applications (basic list) - for counts
   */
  getMyApplications(): Observable<JobApplicationResponse[]> {
    return this.http.get<JobApplicationResponse[]>(`${this.apiUrl}/applications/my`);
  }

  /**
   * Get user's job applications with full job details and pagination
   */
  getMyApplicationsDetailed(page: number = 1, limit: number = 10): Observable<JobSearchResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
    
    return this.http.get<JobSearchResponse>(`${this.apiUrl}/applications/my/detailed`, { params });
  }

  /**
   * Save a job for later
   */
  saveJob(jobId: number): Observable<SavedJobResponse> {
    const body = { job_id: jobId };
    return this.http.post<SavedJobResponse>(`${this.apiUrl}/save`, body).pipe(
      tap(() => {
        // Update local state immediately upon successful save
        this.updateSavedJob(jobId, true);
      })
    );
  }

  /**
   * Get user's saved jobs (basic list) - for counts
   */
  getMySavedJobs(): Observable<SavedJobResponse[]> {
    return this.http.get<SavedJobResponse[]>(`${this.apiUrl}/saved/my`);
  }

  /**
   * Get user's saved jobs with full job details and pagination
   */
  getMySavedJobsDetailed(page: number = 1, limit: number = 10): Observable<JobSearchResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
    
    return this.http.get<JobSearchResponse>(`${this.apiUrl}/saved/my/detailed`, { params });
  }

  /**
   * Remove a job from saved jobs
   */
  unsaveJob(jobId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/saved/${jobId}`).pipe(
      tap(() => {
        // Update local state immediately upon successful unsave
        this.updateSavedJob(jobId, false);
      })
    );
  }

  /**
   * Check if a job is applied to
   */
  isJobApplied(jobId: number): boolean {
    return this.appliedJobsSubject.value.includes(jobId);
  }

  /**
   * Check if a job is saved
   */
  isJobSaved(jobId: number): boolean {
    return this.savedJobsSubject.value.includes(jobId);
  }

  /**
   * Update applied jobs list
   */
  updateAppliedJob(jobId: number): void {
    const currentApplied = this.appliedJobsSubject.value;
    if (!currentApplied.includes(jobId)) {
      this.appliedJobsSubject.next([...currentApplied, jobId]);
    }
  }

  /**
   * Update saved jobs list
   */
  updateSavedJob(jobId: number, isSaved: boolean): void {
    const currentSaved = this.savedJobsSubject.value;
    if (isSaved && !currentSaved.includes(jobId)) {
      this.savedJobsSubject.next([...currentSaved, jobId]);
    } else if (!isSaved) {
      this.savedJobsSubject.next(currentSaved.filter(id => id !== jobId));
    }
  }

  /**
   * Load user's job status (applied and saved jobs)
   */
  private loadUserJobStatus(): void {
    // Load applied jobs
    this.getMyApplications().subscribe({
      next: (applications) => {
        const appliedJobIds = applications.map(app => app.job_id);
        this.appliedJobsSubject.next(appliedJobIds);
      },
      error: (error) => console.error('Error loading applied jobs:', error)
    });

    // Load saved jobs
    this.getMySavedJobs().subscribe({
      next: (savedJobs) => {
        const savedJobIds = savedJobs.map(saved => saved.job_id);
        this.savedJobsSubject.next(savedJobIds);
      },
      error: (error) => console.error('Error loading saved jobs:', error)
    });
  }

  /**
   * Refresh user job status - call this after major operations
   */
  refreshUserJobStatus(): void {
    this.loadUserJobStatus();
  }

  /**
   * Get total counts for tabs (cached version)
   */
  getJobCounts(): Observable<{applied: number, saved: number}> {
    return new Observable(observer => {
      let appliedCount = 0;
      let savedCount = 0;
      let completed = 0;

      const checkComplete = () => {
        completed++;
        if (completed === 2) {
          observer.next({ applied: appliedCount, saved: savedCount });
          observer.complete();
        }
      };

      // Get applied jobs count
      this.getMyApplications().subscribe({
        next: (applications) => {
          appliedCount = applications.length;
          checkComplete();
        },
        error: (error) => {
          console.error('Error loading applied jobs count:', error);
          checkComplete();
        }
      });

      // Get saved jobs count
      this.getMySavedJobs().subscribe({
        next: (savedJobs) => {
          savedCount = savedJobs.length;
          checkComplete();
        },
        error: (error) => {
          console.error('Error loading saved jobs count:', error);
          checkComplete();
        }
      });
    });
  }

  /**
   * Format salary for display
   */
  formatSalary(job: Job): string {
    if (!job.salary_min && !job.salary_max) {
      return 'Salary not disclosed';
    }

    const currency = job.salary_currency || 'USD';
    const period = job.salary_period || 'year';
    const symbol = currency === 'USD' ? '$' : currency;

    if (job.salary_min && job.salary_max) {
      return `${symbol}${this.formatNumber(job.salary_min)} - ${symbol}${this.formatNumber(job.salary_max)} per ${period}`;
    } else if (job.salary_min) {
      return `${symbol}${this.formatNumber(job.salary_min)}+ per ${period}`;
    } else if (job.salary_max) {
      return `Up to ${symbol}${this.formatNumber(job.salary_max)} per ${period}`;
    }

    return 'Salary not disclosed';
  }

  /**
   * Format number with commas
   */
  private formatNumber(num: number): string {
    return num.toLocaleString();
  }

  /**
   * Get time ago string for job posting date
   */
  getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    } else {
      const diffInWeeks = Math.floor(diffInDays / 7);
      return `${diffInWeeks}w ago`;
    }
  }

  /**
   * Get match type color class
   */
  getMatchTypeColor(matchType: string): string {
    switch (matchType?.toLowerCase()) {
      case 'perfect match':
        return 'perfect-match';
      case 'strong match':
        return 'strong-match';
      case 'good match':
        return 'good-match';
      default:
        return 'default-match';
    }
  }

  /**
   * Helper method to determine if pagination should be shown
   */
  shouldShowPagination(response: JobSearchResponse): boolean {
    return response.total > response.jobs.length || response.total_pages > 1;
  }

  /**
   * Helper method to get pagination info text
   */
  getPaginationInfo(response: JobSearchResponse): string {
    if (response.total === 0) return 'No jobs found';
    
    const start = (response.page - 1) * response.jobs.length + 1;
    const end = Math.min(response.page * response.jobs.length, response.total);
    
    return `Showing ${start}-${end} of ${response.total} jobs`;
  }
}