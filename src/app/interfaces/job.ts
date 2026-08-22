export interface Company {
  id: number;
  name: string;
  description?: string;
  industry?: string;
  company_size?: string;
  headquarters?: string;
  website_url?: string;
  logo_url?: string;
  stage?: string;
  created_at: string;
}

export interface Job {
  id: number;
  company_id?: number;
  linkedin_job_id?: string;
  title: string;
  description?: string;
  requirements?: string;
  benefits?: string;
  location?: string;
  location_type?: string;
  job_type?: string;
  experience_level?: string;
  department?: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  salary_period?: string;
  application_url?: string;
  applicants_count?: number;
  cluster_id?: number;
  is_active?: boolean;
  scraped_at?: string;
  created_at: string;
  company: Company;
  match_score?: number;
  match_type?: string;
  experience_score?: number;
  skills_score?: number;
  education_score?: number;
  projects_score?: number;
  certifications_score?: number;
}

export interface JobFilters {
  location?: string[];
  job_type?: string[];
  experience_level?: string[];
  department?: string[];
  company?: string[];
  salary_min?: number;
  salary_max?: number;
  level?: any;
}

export interface JobApplicationCreate {
  job_id: number;
}

export interface SavedJobCreate {
  job_id: number;
}

// interfaces/job.ts

export interface Company {
  id: number;
  name: string;
  description?: string;
  industry?: string;
  company_size?: string;
  headquarters?: string;
  website_url?: string;
  logo_url?: string;
  stage?: string;
  created_at: string;
}

export interface Job {
  id: number;
  company_id?: number;
  platform_job_id?: string;
  platform?: string;
  title: string;
  description?: string;
  requirements?: string;
  benefits?: string;
  location?: string;
  location_type?: string;
  job_type?: string;
  experience_level?: string;
  department?: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  salary_period?: string;
  application_url?: string;
  applicants_count?: number;
  cluster_id?: number;
  is_active?: boolean;
  posted_at?: string;
  scraped_at?: string;
  created_at: string;
  company: Company;
  
  // Scoring fields
  match_score?: number;
  match_type?: string;
  experience_score?: number;
  skills_score?: number;
  education_score?: number;
  projects_score?: number;
  certifications_score?: number;
  
  // Optional fields for applied/saved job details
  application?: {
    id: number;
    status: string;
    applied_at: string;
  };
  saved?: {
    id: number;
    saved_at: string;
  };
}

export interface JobFilters {
  location?: string[];
  job_type?: string[];
  experience_level?: string[];
  department?: string[];
  company?: string[];
  salary_min?: number;
  salary_max?: number;
}

export interface JobSearchResponse {
  jobs: Job[];
  total: number;
  page: number;
  total_pages: number;
  filters: {
    locations: string[];
    job_types: string[];
    experience_levels: string[];
    departments: string[];
    companies: string[];
  };
}

export interface JobApplicationResponse {
  id: number;
  user_id: number;
  job_id: number;
  status: string;
  applied_at: string;
}

export interface SavedJobResponse {
  id: number;
  user_id: number;
  job_id: number;
  saved_at: string;
  job?: {
    id: number;
    title: string;
    company: {
      id?: number;
      name?: string;
    };
    location?: string;
    job_type?: string;
    posted_at?: string;
    created_at: string;
  };
}