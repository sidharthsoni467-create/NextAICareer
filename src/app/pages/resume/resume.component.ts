import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ResumeService } from '../../services/resume.service';
import { Resume, ResumeSlots } from '../../interfaces/resume';
import { ResumeCardComponent } from '../../components/resume-card/resume-card.component';

@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [CommonModule, FormsModule, ResumeCardComponent],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.scss'
})
export class ResumeComponent {
  resumes: Resume[] = [];
  slots: ResumeSlots = { used: 0, total: 5 };
  loading = false;
  uploading = false;
  uploadError = '';

  constructor(private resumeService: ResumeService) {}

  ngOnInit() {
    this.fetchResumes();
    // Only fetch slots if the endpoint exists, otherwise calculate from resumes
    this.fetchSlots();
  }

  fetchResumes() {
    this.loading = true;
    this.resumeService.getResumes().subscribe({
      next: (resumes) => {
        this.resumes = resumes.map((resume: any) => ({
          ...resume,
          name: resume.original_filename || resume.name,
          targetJobTitle: resume.target_job_title || resume.targetJobTitle,
          created: resume.created_at || resume.created,
          lastModified: resume.updated_at || resume.last_modified_at || resume.lastModified,
          isPrimary: resume.is_primary || resume.isPrimary
        }));
        
        // Update slots based on actual resume count
        this.slots.used = this.resumes.length;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error fetching resumes:', error);
        this.loading = false;
      }
    });
  }

  fetchSlots() {
    // Only call this if the endpoint exists in your backend
    this.resumeService.getResumeSlots().subscribe({
      next: (slots) => {
        this.slots = slots;
      },
      error: (error) => {
        console.warn('Slots endpoint not available, using calculated slots');
        // Fallback: calculate slots from resume count
        this.slots = { used: this.resumes.length, total: 5 };
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;
    
    console.log('File selected:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    });
    
    // Check slot availability
    if (this.slots.used >= this.slots.total) {
      this.uploadError = 'Maximum number of resumes reached. Please delete a resume before uploading a new one.';
      return;
    }
    
    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      this.uploadError = 'File size exceeds 10MB limit';
      return;
    }

    // Enhanced file type validation
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword' // .doc
    ];
    
    if (!allowedTypes.includes(file.type)) {
      this.uploadError = `Invalid file type: ${file.type}. Only PDF, DOC, and DOCX files are allowed`;
      return;
    }

    this.uploading = true;
    this.uploadError = '';
    
    this.resumeService.uploadResume(file).subscribe({
      next: (resume: any) => {
        console.log('Upload successful:', resume);
        
        const newResume = {
          ...resume,
          name: resume.original_filename || resume.name,
          targetJobTitle: resume.target_job_title || resume.targetJobTitle,
          created: resume.created_at || resume.created,
          lastModified: resume.updated_at || resume.lastModified,
          isPrimary: resume.is_primary || resume.isPrimary
        };
        
        this.resumes.push(newResume);
        this.slots.used = this.resumes.length;
        this.uploading = false;
        
        // Reset file input
        const fileInput = event.target;
        fileInput.value = '';
      },
      error: (error) => {
        console.error('Upload failed:', error);
        
        // Enhanced error handling
        if (error.status === 0) {
          this.uploadError = 'Cannot connect to server. Check if backend is running.';
        } else if (error.status === 401) {
          this.uploadError = 'Authentication failed. Please login again.';
        } else if (error.status === 413) {
          this.uploadError = 'File too large.';
        } else if (error.status === 422) {
          // Parse validation errors
          if (error.error?.detail && Array.isArray(error.error.detail)) {
            this.uploadError = error.error.detail.map((err: any) => 
              `${err.loc?.join('.')}: ${err.msg}`).join(', ');
          } else {
            this.uploadError = error.error?.detail || 'Validation error occurred.';
          }
        } else {
          this.uploadError = error.error?.detail || `Server error (${error.status})`;
        }
        
        this.uploading = false;
      }
    });
  }

  // Method to handle resume deletion from child component
  onResumeDeleted(resumeId: number) {
    this.resumes = this.resumes.filter((resume:any) => resume.id !== resumeId);
    this.slots.used = this.resumes.length;
  }

  // Method to handle primary resume update from child component
  onPrimaryResumeUpdated(resumeId: number) {
    this.resumes = this.resumes.map((resume:any) => ({
      ...resume,
      isPrimary: resume.id === resumeId
    }));
  }
}