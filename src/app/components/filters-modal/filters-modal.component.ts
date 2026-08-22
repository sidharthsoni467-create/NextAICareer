import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JobFilters } from '../../interfaces/job';

interface FilterOption {
  value: string;
  label: string;
  selected: boolean;
}

interface LocationFilter {
  location: string;
  radius: number;
}

@Component({
  selector: 'app-filters-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './filters-modal.component.html',
  styleUrl: './filters-modal.component.scss'
})
export class FiltersModalComponent implements OnInit {
  @Input() isOpen = false;
  @Input() currentFilters: JobFilters = {};
  @Input() availableFilters!: any;  
  @Output() closeEvent = new EventEmitter<void>();
  @Output() filtersChanged = new EventEmitter<JobFilters>();

  // Form data
  selectedJobFunctions: string[] = ['AI Engineer', 'Machine Learning'];
  availableJobFunctions = ['AI Engineer', 'Machine Learning', 'Data Scientist', 'Software Engineer', 'ML Engineer', 'Full Stack Developer', 'Backend Developer', 'Frontend Developer'];
  jobFunctionSearch = '';
  showExcludedTitle = false;
  excludedTitles = '';
  
  minSalary: number | null = null;
  requiresSponsorship = false;
  
  areasOfInterest = ['Machine Learning', 'Deep Learning', 'Natural Language Processing', 'Computer Vision', 'Data Science', 'AI Research', 'MLOps'];
  selectedInterests: string[] = ['Machine Learning'];
  customInterest = '';
  
  companySizes = ['Startup (1-50)', 'Small (51-200)', 'Medium (201-1000)', 'Large (1000+)'];
  selectedCompanySizes: string[] = [];
  excludeStaffingAgency = false;
  
  selectedJobTypes: string[] = ['Internship'];
  selectedWorkModels: string[] = ['Remote'];
  
  selectedLocations: LocationFilter[] = [];
  locationSearch = 'Indianapolis, IN';
  locationRadius = 25;
  
  experienceLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Lead/Principal', 'Manager', 'Director'];
  selectedExperienceLevels: string[] = [];

  ngOnInit() {
    this.initializeFromCurrentFilters();
  }

  initializeFromCurrentFilters() {
    if (this.currentFilters.job_type) {
      this.selectedJobTypes = [...this.currentFilters.job_type];
    }
    if (this.currentFilters.location) {
      this.selectedLocations = this.currentFilters.location.map(loc => ({
        location: loc,
        radius: 25
      }));
    }
    if (this.currentFilters?.salary_min) {
      this.minSalary = this.currentFilters.salary_min;
    }
  }

  closeFilters() {
    this.closeEvent.emit();
  }

  getFilterCount(): number {
    let count = 0;
    count += this.selectedJobFunctions.length;
    count += this.selectedJobTypes.length;
    count += this.selectedWorkModels.length;
    count += this.selectedInterests.length;
    count += this.selectedCompanySizes.length;
    count += this.selectedExperienceLevels.length;
    count += this.selectedLocations.length;
    if (this.minSalary) count++;
    if (this.requiresSponsorship) count++;
    if (this.excludeStaffingAgency) count++;
    if (this.excludedTitles.trim()) count++;
    return count;
  }

  // Job Function methods
  isJobFunctionSelected(func: string): boolean {
    return this.selectedJobFunctions.includes(func);
  }

  toggleJobFunction(func: string) {
    const index = this.selectedJobFunctions.indexOf(func);
    if (index > -1) {
      this.selectedJobFunctions.splice(index, 1);
    } else {
      this.selectedJobFunctions.push(func);
    }
  }

  removeJobFunction(func: string) {
    const index = this.selectedJobFunctions.indexOf(func);
    if (index > -1) {
      this.selectedJobFunctions.splice(index, 1);
    }
  }

  toggleExcludedTitle() {
    this.showExcludedTitle = !this.showExcludedTitle;
  }

  // Interest methods
  isInterestSelected(interest: string): boolean {
    return this.selectedInterests.includes(interest);
  }

  toggleInterest(interest: string) {
    const index = this.selectedInterests.indexOf(interest);
    if (index > -1) {
      this.selectedInterests.splice(index, 1);
    } else {
      this.selectedInterests.push(interest);
    }
  }

  addCustomInterest() {
    if (this.customInterest.trim() && !this.areasOfInterest.includes(this.customInterest.trim())) {
      this.areasOfInterest.push(this.customInterest.trim());
      this.selectedInterests.push(this.customInterest.trim());
      this.customInterest = '';
    }
  }

  // Company Size methods
  isCompanySizeSelected(size: string): boolean {
    return this.selectedCompanySizes.includes(size);
  }

  toggleCompanySize(size: string) {
    const index = this.selectedCompanySizes.indexOf(size);
    if (index > -1) {
      this.selectedCompanySizes.splice(index, 1);
    } else {
      this.selectedCompanySizes.push(size);
    }
  }

  // Job Type methods
  isJobTypeSelected(type: string): boolean {
    return this.selectedJobTypes.includes(type);
  }

  toggleJobType(type: string) {
    const index = this.selectedJobTypes.indexOf(type);
    if (index > -1) {
      this.selectedJobTypes.splice(index, 1);
    } else {
      this.selectedJobTypes.push(type);
    }
  }

  // Work Model methods
  isWorkModelSelected(model: string): boolean {
    return this.selectedWorkModels.includes(model);
  }

  toggleWorkModel(model: string) {
    const index = this.selectedWorkModels.indexOf(model);
    if (index > -1) {
      this.selectedWorkModels.splice(index, 1);
    } else {
      this.selectedWorkModels.push(model);
    }
  }

  // Location methods
  addLocation() {
    if (this.locationSearch.trim()) {
      this.selectedLocations.push({
        location: this.locationSearch.trim(),
        radius: this.locationRadius
      });
      this.locationSearch = '';
    }
  }

  removeLocation(index: number) {
    this.selectedLocations.splice(index, 1);
  }

  // Experience Level methods
  isExperienceLevelSelected(level: string): boolean {
    return this.selectedExperienceLevels.includes(level);
  }

  toggleExperienceLevel(level: string) {
    const index = this.selectedExperienceLevels.indexOf(level);
    if (index > -1) {
      this.selectedExperienceLevels.splice(index, 1);
    } else {
      this.selectedExperienceLevels.push(level);
    }
  }

  clearAllFilters() {
    this.selectedJobFunctions = [];
    this.selectedJobTypes = [];
    this.selectedWorkModels = [];
    this.selectedInterests = [];
    this.selectedCompanySizes = [];
    this.selectedExperienceLevels = [];
    this.selectedLocations = [];
    this.minSalary = null;
    this.requiresSponsorship = false;
    this.excludeStaffingAgency = false;
    this.excludedTitles = '';
    this.locationSearch = '';
    this.customInterest = '';
  }

  applyFilters() {
    const filters: JobFilters = {
      job_type: this.selectedJobTypes.length > 0 ? this.selectedJobTypes : undefined,
      location: this.selectedLocations.length > 0 ? this.selectedLocations.map(l => l.location) : undefined,
      level: this.selectedExperienceLevels.length > 0 ? this.selectedExperienceLevels : undefined,
      // salary: this.minSalary ? { min: this.minSalary } : undefined
    };

    this.filtersChanged.emit(filters);
    this.closeFilters();
  }
}