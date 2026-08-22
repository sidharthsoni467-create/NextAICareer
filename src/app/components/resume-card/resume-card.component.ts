import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Resume } from '../../interfaces/resume';
import { ResumeService } from '../../services/resume.service';

@Component({
  selector: 'app-resume-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resume-card.component.html',
  styleUrl: './resume-card.component.scss'
})
export class ResumeCardComponent {
  @Input() resume!: Resume;
  @Output() resumeDeleted = new EventEmitter<number>();
  @Output() primaryResumeUpdated = new EventEmitter<number>();
  
  showDropdown = false;
  isProcessing = false;

  constructor(private resumeService: ResumeService) {}

  onEdit() {
    // Handle UI logic or open a modal. Actual editing logic would be elsewhere.
    console.log('Edit clicked:', this.resume.id);
    // You might want to emit an event here for the parent to handle editing
  }

  onDownload() {
    this.isProcessing = true;
    this.resumeService.downloadResume(Number(this.resume.id)).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = this.resume.name || 'resume';
        document.body.appendChild(a); // Add to DOM for Firefox compatibility
        a.click();
        document.body.removeChild(a); // Clean up
        window.URL.revokeObjectURL(url);
        this.isProcessing = false;
      },
      error: (error) => {
        console.error('Download failed:', error);
        this.isProcessing = false;
        // You might want to show an error message to the user
      }
    });
  }

  onSetPrimary() {
    this.isProcessing = true;
    this.resumeService.setPrimaryResume(Number(this.resume.id)).subscribe({
      next: (response) => {
        console.log(`Set ${this.resume.id} as primary:`, response);
        this.primaryResumeUpdated.emit(Number(this.resume.id));
        this.isProcessing = false;
      },
      error: (error) => {
        console.error('Failed to set primary resume:', error);
        this.isProcessing = false;
        // You might want to show an error message to the user
      }
    });
    this.showDropdown = false;
  }

  onDuplicate() {
    // Since duplication requires the original file, we can't actually duplicate
    // without downloading and re-uploading. For now, we'll show this functionality
    // is not available or implement it differently.
    console.log('Duplicate functionality needs backend support');
    
    // Alternative: Use the reparse functionality as a placeholder
    this.isProcessing = true;
    this.resumeService.reparseResume(Number(this.resume.id)).subscribe({
      next: (response) => {
        console.log('Resume reparsed:', response);
        this.isProcessing = false;
        // You might want to refresh the resume data
      },
      error: (error) => {
        console.error('Failed to reparse resume:', error);
        this.isProcessing = false;
      }
    });

    this.showDropdown = false;
  }

  onDelete() {
    if (confirm('Are you sure you want to delete this resume?')) {
      this.isProcessing = true;
      this.resumeService.deleteResume(Number(this.resume.id)).subscribe({
        next: (response) => {
          console.log(`Resume ${this.resume.id} deleted:`, response);
          this.resumeDeleted.emit(Number(this.resume.id));
          this.isProcessing = false;
        },
        error: (error) => {
          console.error('Failed to delete resume:', error);
          this.isProcessing = false;
          // You might want to show an error message to the user
        }
      });
    }
    this.showDropdown = false;
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  // Close dropdown when clicking outside
  onDocumentClick(event: Event) {
    if (!this.showDropdown) return;
    
    const target = event.target as HTMLElement;
    const dropdown = target.closest('.dropdown');
    
    if (!dropdown) {
      this.showDropdown = false;
    }
  }

  getTimeAgo(date: any): string {
    if (!date) return '—';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) return '—';
    
    const now = new Date();
    const diffInMs = now.getTime() - dateObj.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;

    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;

    const diffInMonths = Math.floor(diffInDays / 30);
    return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
  }
}