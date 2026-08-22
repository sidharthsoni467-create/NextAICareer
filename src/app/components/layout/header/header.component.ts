import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../interfaces/user';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  currentUser: User | null = null;
  showPromoBanner = true;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
    });
  }

  getPageTitle(): string {
    const route = this.router.url;
    if (route.includes('/jobs')) return 'JOBS';
    if (route.includes('/resume')) return 'RESUME';
    if (route.includes('/profile')) return 'PROFILE';
    return 'DASHBOARD';
  }

  getUserInitials(): string {
    if (!this.currentUser || !this.currentUser.full_name) return '';
    return this.currentUser.full_name
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  closeBanner() {
    this.showPromoBanner = false;
  }
}