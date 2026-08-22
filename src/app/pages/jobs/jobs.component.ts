import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, finalize } from 'rxjs';
import { JobService } from '../../services/job.service';
import { Job, JobFilters, JobSearchResponse } from '../../interfaces/job';
import { JobCardComponent } from '../../components/job-card/job-card.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { FiltersModalComponent } from '../../components/filters-modal/filters-modal.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, JobCardComponent, PaginationComponent, FiltersModalComponent],
  templateUrl: './jobs.component.html',
  styleUrl: './jobs.component.scss'
})
export class JobsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  jobs: Job[] = [];
  loading = false;
  currentPage = 1;
  totalPages = 1;
  totalJobs = 0;
  itemsPerPage = 10;
  
  activeTab = 'recommended';
  currentSort = 'recommended';
  showSortDropdown = false;
  showFilters = false;
  showOrionModal = false;
  selectedJobForOrion: Job | null = null;
  
  availableFilters: any = null;
  selectedFilters: JobFilters = {};
  
  // Job counts for tabs
  appliedJobsCount = 0;
  likedJobsCount = 0;
  externalJobsCount = 0;

  sortOptions = [
    { value: 'recommended', label: 'Recommended' },
    { value: 'newest', label: 'Most Recent' },
    { value: 'match', label: 'Top Matched' }
  ];
  Math=Math;

  constructor(private jobService: JobService) {}

  ngOnInit() {
    this.loadJobs();
    this.loadJobCounts();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadJobs() {
    this.loading = true;
    
    if (this.activeTab === 'recommended') {
      this.loadRecommendedJobs();
    } else if (this.activeTab === 'applied') {
      this.loadAppliedJobs();
    } else if (this.activeTab === 'liked') {
      this.loadSavedJobs();
    }
  }

  private loadRecommendedJobs() {
    // Use search API with sorting and pagination for recommended jobs
    this.jobService.searchJobs(
      this.currentPage,
      this.itemsPerPage,
      this.currentSort,
      this.selectedFilters
    ).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response: JobSearchResponse) => {
        this.jobs = response.jobs;
        this.totalJobs = response.total;
        this.totalPages = response.total_pages;
        this.availableFilters = response.filters;
      },
      error: (error) => {
        console.error('Error loading recommended jobs:', error);
        this.jobs = [];
        this.totalJobs = 0;
        this.totalPages = 1;
      }
    });
  }

  private loadAppliedJobs() {
    // Fixed: Use the detailed endpoint with proper response handling
    this.jobService.getMyApplicationsDetailed(this.currentPage, this.itemsPerPage).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response: JobSearchResponse) => {
        // Fixed: Handle JobSearchResponse instead of array
        this.jobs = response.jobs;
        this.totalJobs = response.total;
        this.totalPages = response.total_pages;
        // Clear filters for applied jobs tab
        this.availableFilters = null;
      },
      error: (error) => {
        console.error('Error loading applied jobs:', error);
        this.jobs = [];
        this.totalJobs = 0;
        this.totalPages = 1;
      }
    });
  }

  private loadSavedJobs() {
    // Fixed: Use the detailed endpoint with proper response handling
    this.jobService.getMySavedJobsDetailed(this.currentPage, this.itemsPerPage).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response: JobSearchResponse) => {
        // Fixed: Handle JobSearchResponse instead of array
        this.jobs = response.jobs;
        this.totalJobs = response.total;
        this.totalPages = response.total_pages;
        // Clear filters for saved jobs tab
        this.availableFilters = null;
      },
      error: (error) => {
        console.error('Error loading saved jobs:', error);
        this.jobs = [];
        this.totalJobs = 0;
        this.totalPages = 1;
      }
    });
  }

  private loadJobCounts() {
    // Load applied jobs count
    this.jobService.getMyApplications().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (applications) => {
        this.appliedJobsCount = applications.length;
      },
      error: (error) => {
        console.error('Error loading applied jobs count:', error);
        this.appliedJobsCount = 0;
      }
    });

    // Load saved jobs count
    this.jobService.getMySavedJobs().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (savedJobs: any) => {
        this.likedJobsCount = savedJobs.length;
      },
      error: (error) => {
        console.error('Error loading saved jobs count:', error);
        this.likedJobsCount = 0;
      }
    });

    // External jobs count - placeholder for now
    this.externalJobsCount = 0;
  }

  public hasFilters(): boolean {
    return !!(
      this.selectedFilters.location?.length ||
      this.selectedFilters.job_type?.length ||
      this.selectedFilters.experience_level?.length ||
      this.selectedFilters.department?.length ||
      this.selectedFilters.company?.length ||
      this.selectedFilters.salary_min ||
      this.selectedFilters.salary_max
    );
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.currentPage = 1; // Reset to first page when changing tabs
    
    // Reset sort to appropriate default when switching tabs
    if (tab !== 'recommended') {
      this.currentSort = 'newest'; // Use newest for applied/saved jobs
    } else {
      this.currentSort = 'recommended';
    }
    
    // Clear filters when switching away from recommended
    if (tab !== 'recommended') {
      this.selectedFilters = {};
    }
    
    this.loadJobs();
  }

  toggleSortDropdown() {
    this.showSortDropdown = !this.showSortDropdown;
  }

  setSortOption(value: string) {
    this.currentSort = value;
    this.showSortDropdown = false;
    this.currentPage = 1; // Reset to first page when changing sort
    this.loadJobs();
  }

  getSortLabel(): string {
    const option = this.sortOptions.find(opt => opt.value === this.currentSort);
    return option ? option.label : 'Recommended';
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  closeFilters() {
    this.showFilters = false;
  }

  onFiltersChanged(filters: JobFilters) {
    this.selectedFilters = filters;
    this.currentPage = 1; // Reset to first page when applying filters
    this.loadJobs();
  }

  getFilterCount(): number {
    let count = 0;
    if (this.selectedFilters.job_type?.length) count += this.selectedFilters.job_type.length;
    if (this.selectedFilters.location?.length) count += this.selectedFilters.location.length;
    if (this.selectedFilters.experience_level?.length) count += this.selectedFilters.experience_level.length;
    if (this.selectedFilters.department?.length) count += this.selectedFilters.department.length;
    if (this.selectedFilters.company?.length) count += this.selectedFilters.company.length;
    if (this.selectedFilters.salary_min) count += 1;
    if (this.selectedFilters.salary_max) count += 1;
    return count;
  }

  getJobTypeChips() {
    if (!this.availableFilters?.job_types) return [];
    
    // Create chips based on available job types
    return this.availableFilters.job_types.map((jobType: any) => ({
      label: this.formatJobTypeLabel(jobType),
      value: jobType,
      count: this.getJobTypeCount(jobType)
    }));
  }

  private formatJobTypeLabel(jobType: string): string {
    // Convert backend job type to display label
    const labelMap: { [key: string]: string } = {
      'full-time': 'Full-time',
      'part-time': 'Part-time',
      'contract': 'Contract',
      'internship': 'Internship',
      'temporary': 'Temporary'
    };
    return labelMap[jobType.toLowerCase()] || jobType;
  }

  private getJobTypeCount(jobType: string): number {
    // Count jobs with this job type
    return this.jobs.filter(job => job.job_type === jobType).length;
  }

  isJobTypeSelected(value: string): boolean {
    return this.selectedFilters.job_type?.includes(value) || false;
  }

  toggleJobType(value: string) {
    if (!this.selectedFilters.job_type) {
      this.selectedFilters.job_type = [];
    }

    const index = this.selectedFilters.job_type.indexOf(value);
    if (index > -1) {
      this.selectedFilters.job_type.splice(index, 1);
    } else {
      this.selectedFilters.job_type.push(value);
    }

    this.currentPage = 1; // Reset to first page when changing job type filter
    this.loadJobs();
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadJobs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onPageSizeChange(newSize: number) {
    this.itemsPerPage = newSize;
    this.currentPage = 1; // Reset to first page when changing page size
    this.loadJobs();
  }

  onApplyToJob(jobId: number) {
    this.jobService.applyToJob(jobId).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        console.log(`Applied to job: ${jobId}`, response);
        this.jobService.updateAppliedJob(jobId);
        this.appliedJobsCount++;
        this.openApplicationUrl(jobId);
        // Optionally show a success message
      },
      error: (error: any) => {
        console.error('Error applying to job:', error);

        // Check if error is HttpErrorResponse and status is 400
        if (error instanceof HttpErrorResponse && error.status === 400) {
          // Possibly "already applied" error, so open URL anyway
          this.openApplicationUrl(jobId);
          // Optionally you can show a warning that user has already applied
        } else {
          // Handle other errors normally
          // Show error message to user as needed
        }
      }
    });
  }

  // Helper method to open application URL
  private openApplicationUrl(jobId: number): void {
    const job = this.jobs.find(j => j.id === jobId);
    if (job && job.application_url) {
      window.open(job.application_url, '_blank', 'noopener');
    } else {
      console.warn('Application URL not found for job:', jobId);
    }
  }

  onSaveJob(jobId: number) {
    const isCurrentlySaved = this.jobService.isJobSaved(jobId);
    
    if (isCurrentlySaved) {
      // Unsave job
      this.jobService.unsaveJob(jobId).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          console.log(`Unsaved job: ${jobId}`);
          this.jobService.updateSavedJob(jobId, false);
          this.likedJobsCount--;
          
          // If we're on the liked tab, reload the jobs to remove the unsaved job
          if (this.activeTab === 'liked') {
            this.loadJobs();
          }
        },
        error: (error) => console.error('Error unsaving job:', error)
      });
    } else {
      // Save job
      this.jobService.saveJob(jobId).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (response) => {
          console.log(`Saved job: ${jobId}`, response);
          this.jobService.updateSavedJob(jobId, true);
          this.likedJobsCount++;
        },
        error: (error) => console.error('Error saving job:', error)
      });
    }
  }

  onAskOrion(jobId: number) {
    this.selectedJobForOrion = this.jobs.find(job => job.id === jobId) || null;
    this.showOrionModal = true;
  }

  closeOrionModal() {
    this.showOrionModal = false;
    this.selectedJobForOrion = null;
  }

  getUserName(): string {
    // This should come from AuthService or UserService
    return 'User'; // Replace with actual user data
  }

  trackByJobId(index: number, job: Job): number {
    return job.id;
  }

  // Helper methods for template
  isJobApplied(jobId: number): boolean {
    return this.jobService.isJobApplied(jobId);
  }

  isJobSaved(jobId: number): boolean {
    return this.jobService.isJobSaved(jobId);
  }

  formatSalary(job: Job): string {
    return this.jobService.formatSalary(job);
  }

  getTimeAgo(dateString: string): string {
    return this.jobService.getTimeAgo(dateString);
  }

  getMatchTypeColor(matchType: any): string {
    return this.jobService.getMatchTypeColor(matchType);
  }

  // Check if sorting should be visible (only for recommended tab)
  shouldShowSort(): boolean {
    return this.activeTab === 'recommended';
  }

  // Check if filters should be visible (only for recommended tab)
  shouldShowFilters(): boolean {
    return this.activeTab === 'recommended';
  }

  // New helper method to get tab-specific status messages
  getTabStatusMessage(): string {
    if (this.loading) return '';
    
    switch (this.activeTab) {
      case 'recommended':
        return this.totalJobs > 0 
          ? `Found ${this.totalJobs} recommended jobs matching your profile`
          : 'No recommended jobs found. We\'re working on finding the perfect matches for you!';
      
      case 'applied':
        return this.totalJobs > 0 
          ? `You have applied to ${this.totalJobs} jobs`
          : 'You haven\'t applied to any jobs yet. Start exploring recommended jobs!';
      
      case 'liked':
        return this.totalJobs > 0 
          ? `You have ${this.totalJobs} saved jobs`
          : 'You haven\'t saved any jobs yet. Save interesting positions for later!';
      
      case 'external':
        return 'External applications will be tracked here';
      
      default:
        return '';
    }
  }
}