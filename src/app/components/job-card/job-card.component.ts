import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Job } from '../../interfaces/job';
import { MatchScoreComponent } from '../match-score/match-score.component';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-job-card',
  standalone: true,
  imports: [CommonModule, MatchScoreComponent, IonicModule, FormsModule],
  templateUrl: './job-card.component.html',
  styleUrl: './job-card.component.scss'
})
export class JobCardComponent {
  @Input() job!: Job;
  @Input() isApplied!: boolean;
  @Input() isSaved!: boolean;
  @Output() apply = new EventEmitter<number>();
  @Output() save = new EventEmitter<number>();
  @Output() askOrionClicked = new EventEmitter<number>();

  applyNow() {
    this.apply.emit(this.job.id);
  }

  toggleSave() {
    this.save.emit(this.job.id);
  }

  askOrion() {
    this.askOrionClicked.emit(this.job.id);
  }

  getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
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

  formatSalary(job: Job): string {
    if (!job.salary_min && !job.salary_max) {
      return 'Salary not disclosed';
    }

    const currency = job.salary_currency || 'USD';
    const period = job.salary_period || 'year';
    const symbol = currency === 'USD' ? '$' : currency;

    const formatAmount = (amount: number) => {
      if (amount >= 1000) {
        return `${(amount / 1000).toFixed(0)}k`;
      }
      return amount.toString();
    };

    if (job.salary_min && job.salary_max) {
      return `${symbol}${formatAmount(job.salary_min)} - ${symbol}${formatAmount(job.salary_max)} / ${period}`;
    } else if (job.salary_min) {
      return `${symbol}${formatAmount(job.salary_min)}+ / ${period}`;
    } else if (job.salary_max) {
      return `Up to ${symbol}${formatAmount(job.salary_max)} / ${period}`;
    }

    return 'Salary not disclosed';
  }

  toggleBookmark() {
    // Implement your logic here
    // For example: toggle a bookmark state, show a menu, etc.

    console.log('Bookmark clicked for job:', this.job.id);
  }
}
