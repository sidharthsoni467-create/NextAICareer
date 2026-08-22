import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { IonContent } from "@ionic/angular/standalone";
import { environment } from '../../../../environments/environment';

declare const google: any;

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [IonContent, CommonModule, FormsModule, RouterModule],
  templateUrl: './signin.component.html',
  styleUrl: './signin.component.scss'
})
export class SignInComponent implements OnInit {
  email = '';
  password = '';
  rememberMe = false;
  showPassword = false;
  isLoading = false;
  isGoogleLoading = false;
  isGithubLoading = false;

  emailError = '';
  passwordError = '';
  generalError = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadGoogleScript();
  }

  private loadGoogleScript() {
    if (typeof google !== 'undefined') {
      this.initializeGoogleSignIn();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      this.initializeGoogleSignIn();
    };
    document.head.appendChild(script);
  }

  private initializeGoogleSignIn() {
    google.accounts.id.initialize({
      client_id: environment.googleAuthClientId, // Replace with your actual Google Client ID
      callback: (response: any) => this.handleGoogleResponse(response)
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  validateForm(): boolean {
    this.emailError = '';
    this.passwordError = '';
    this.generalError = '';

    if (!this.email) {
      this.emailError = 'Email is required';
      return false;
    }

    if (!this.email.includes('@')) {
      this.emailError = 'Please enter a valid email address';
      return false;
    }

    if (!this.password) {
      this.passwordError = 'Password is required';
      return false;
    }

    if (this.password.length < 6) {
      this.passwordError = 'Password must be at least 6 characters';
      return false;
    }

    return true;
  }

  isFormValid(): boolean {
    return this.email !== '' &&
           this.email.includes('@') &&
           this.password !== '' &&
           this.password.length >= 6;
  }

  onSignIn() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.generalError = '';

    this.authService.signIn(this.email, this.password).subscribe({
      next: (response) => {
        if (response.success) {
          if (this.rememberMe) {
            localStorage.setItem('rememberMe', 'true');
          }
          this.router.navigate(['/jobs']);
        } else {
          this.generalError = response.error || 'An error occurred during sign in';
        }
      },
      error: (error) => {
        this.generalError = error.error?.detail || 'An error occurred during sign in';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  signInWithGoogle() {
    this.isGoogleLoading = true;
    this.generalError = '';

    google.accounts.id.prompt((notification: any) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        // Fallback: show the One Tap dialog
        google.accounts.id.renderButton(
          document.getElementById('google-signin-button'),
          {
            theme: 'outline',
            size: 'large',
            width: '100%'
          }
        );
      }
      this.isGoogleLoading = false;
    });
  }

  private handleGoogleResponse(response: any) {
    this.isGoogleLoading = true;
    this.generalError = '';

    // The response contains the JWT token from Google
    const token = response.credential;

    // Send the token to your backend
    this.authService.googleAuth(token).subscribe({
      next: (authResponse) => {
        if (authResponse.success) {
          if (this.rememberMe) {
            localStorage.setItem('rememberMe', 'true');
          }
          this.router.navigate(['/jobs']);
        } else {
          this.generalError = authResponse.error || 'Google sign in failed';
        }
      },
      error: (error) => {
        this.generalError = error.error?.detail || 'Google sign in failed';
      },
      complete: () => {
        this.isGoogleLoading = false;
      }
    });
  }

  signInWithGithub() {
    this.isGithubLoading = true;
    this.generalError = 'GitHub sign in is not yet implemented';
    setTimeout(() => {
      this.isGithubLoading = false;
    }, 1000);
  }
}