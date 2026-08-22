export interface User {
  id: string;
  name: string;
  email: string;
  full_name?: string;
  avatar?: string;
  preferences?: {
    jobTypes: string[];
    locations: string[];
    salaryRange: {
      min: number;
      max: number;
    };
  };
}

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
  projects?: Project[];
  certifications?: Certification[];
  equal_employment?: EqualEmployment;
  created_at?: string;
  updated_at?: string;
}

export interface Education {
  id?: string;
  school: string;
  degree: string;
  start: string;
  end: string;
  location?: string;
  score?: string;
  description?: string;
}

export interface Experience {
  id?: string;
  company: string;
  title: string;
  start: string;
  end: string;
  location: string;
  description?: string;
  skills?: string[];
}

export interface Project {
  id?: string;
  name: string;
  description?: string;
  technologies?: string[];
  start_date?: string;
  end_date?: string;
  url?: string;
  github_url?: string;
}

export interface Certification {
  id?: string;
  name: string;
  issuer: string;
  issue_date?: string;
  expiry_date?: string;
  credential_id?: string;
  url?: string;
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

export interface UserScore {
  id: string;
  user_id: string;
  cluster_id?: string;
  job_id?: string;
  skill_score: number;
  experience_score: number;
  education_score: number;
  final_score: number;
  created_at: string;
  updated_at: string;
}