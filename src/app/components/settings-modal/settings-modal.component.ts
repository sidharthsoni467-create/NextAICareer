import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../interfaces/user';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings-modal.component.html',
  styleUrl: './settings-modal.component.scss'
})
export class SettingsModalComponent implements OnInit {
  @Input() isOpen = false;
  @Output() closeEvent = new EventEmitter<void>();

  resetPasswordData = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  passwordResetMessage = '';
  passwordResetError = '';

  currentUser: User | null = null;
  activeSection = 'login-security';

  // Form data
  emailAlerts = true;
  weeklyDigest = true;
  alertFrequency = 'daily';

  sections = [
    { id: 'login-security', icon: 'shield', label: 'Login & Security' },
    { id: 'subscriptions', icon: 'credit-card', label: 'Subscriptions' },
    { id: 'job-alerts', icon: 'bell', label: 'Job Alerts Preference' },
    { id: 'privacy', icon: 'file-text', label: 'Privacy Policy' },
    { id: 'logout', icon: 'log-out', label: 'Log Out' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
    });
  }

  setActiveSection(sectionId: string) {
    this.activeSection = sectionId;
  }

  closeModal() {
    this.closeEvent.emit();
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.closeModal();
      this.router.navigate(['/signin']);
    });
  }

  getIcon(iconName: string): string {
    const icons: { [key: string]: string } = {
      'shield': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      </svg>`,
      'credit-card': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
        <line x1="1" y1="10" x2="23" y2="10"></line>
      </svg>`,
      'bell': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
      </svg>`,
      'file-text': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14,2 14,8 20,8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10,9 9,9 8,9"></polyline>
      </svg>`,
      'log-out': `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
        <polyline points="16,17 21,12 16,7"></polyline>
        <line x1="21" y1="12" x2="9" y2="12"></line>
      </svg>`
    };

    return icons[iconName] || '';
  }

  resetPassword() {
    const { currentPassword, newPassword, confirmPassword } = this.resetPasswordData;

    if (newPassword !== confirmPassword) {
      this.passwordResetError = "Passwords do not match.";
      return;
    }

    this.authService.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.passwordResetMessage = "Password updated successfully.";
        this.passwordResetError = '';
        this.resetPasswordData = { currentPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: err => {
        this.passwordResetError = err.error?.detail || "Failed to update password.";
        this.passwordResetMessage = '';
      }
    });
  }


  deleteAccount() {
    if (!confirm("Are you sure you want to delete your account? This action is irreversible.")) return;

    this.authService.deleteAccount().subscribe({
      next: () => {
        this.logout(); // Already implemented
      },
      error: (err: any) => {
        console.error("Error deleting account", err);
      }
    });
  }

}