import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { IonContent } from "@ionic/angular/standalone";
import { environment } from '../../../../environments/environment';

declare const google: any;

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [IonContent, CommonModule, FormsModule, RouterModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss'
})
export class SignUpComponent implements OnInit {
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  confirmPassword = '';
  jobTitle = '';
  agreeToTerms = false;
  subscribeToNewsletter = true;
  showPassword = false;
  isLoading = false;
  isGoogleLoading = false;
  isGithubLoading = false;

  firstNameError = '';
  lastNameError = '';
  emailError = '';
  passwordError = '';
  confirmPasswordError = '';
  generalError = '';

  passwordStrength = {
    percentage: 0,
    text: '',
    class: ''
  };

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

  checkPasswordStrength() {
    const password = this.password;
    let score = 0;
    let feedback = '';

    if (password.length >= 8) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    switch (score) {
      case 0:
      case 1:
        this.passwordStrength = {
          percentage: 20,
          text: 'Very weak',
          class: 'very-weak'
        };
        break;
      case 2:
        this.passwordStrength = {
          percentage: 40,
          text: 'Weak',
          class: 'weak'
        };
        break;
      case 3:
        this.passwordStrength = {
          percentage: 60,
          text: 'Fair',
          class: 'fair'
        };
        break;
      case 4:
        this.passwordStrength = {
          percentage: 80,
          text: 'Good',
          class: 'good'
        };
        break;
      case 5:
        this.passwordStrength = {
          percentage: 100,
          text: 'Strong',
          class: 'strong'
        };
        break;
    }
  }

  validateForm(): boolean {
    this.firstNameError = '';
    this.lastNameError = '';
    this.emailError = '';
    this.passwordError = '';
    this.confirmPasswordError = '';
    this.generalError = '';

    let isValid = true;

    if (!this.firstName.trim()) {
      this.firstNameError = 'First name is required';
      isValid = false;
    }

    if (!this.lastName.trim()) {
      this.lastNameError = 'Last name is required';
      isValid = false;
    }

    if (!this.email) {
      this.emailError = 'Email is required';
      isValid = false;
    } else if (!this.email.includes('@')) {
      this.emailError = 'Please enter a valid email address';
      isValid = false;
    }

    if (!this.password) {
      this.passwordError = 'Password is required';
      isValid = false;
    } else if (this.password.length < 8) {
      this.passwordError = 'Password must be at least 8 characters';
      isValid = false;
    }

    if (!this.confirmPassword) {
      this.confirmPasswordError = 'Please confirm your password';
      isValid = false;
    } else if (this.password !== this.confirmPassword) {
      this.confirmPasswordError = 'Passwords do not match';
      isValid = false;
    }

    if (!this.agreeToTerms) {
      this.generalError = 'You must agree to the Terms of Service and Privacy Policy';
      isValid = false;
    }

    return isValid;
  }

  isFormValid(): boolean {
    return this.firstName.trim() !== '' &&
           this.lastName.trim() !== '' &&
           this.email !== '' &&
           this.email.includes('@') &&
           this.password !== '' &&
           this.password.length >= 8 &&
           this.confirmPassword !== '' &&
           this.password === this.confirmPassword &&
           this.agreeToTerms;
  }

  onSignUp() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.generalError = '';

    const userData = {
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email,
      password: this.password,
      jobTitle: this.jobTitle.trim()
    };

    this.authService.signUp(userData).subscribe({
      next: (response) => {
        if (response.success) {
          // Store newsletter preference if needed
          if (this.subscribeToNewsletter) {
            localStorage.setItem('newsletterSubscription', 'true');
          }
          this.router.navigate(['/jobs']);
        } else {
          this.generalError = response.error || 'An error occurred during registration';
        }
      },
      error: (error) => {
        this.generalError = error.error?.detail || 'An error occurred during registration';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  signUpWithGoogle() {
    if (!this.agreeToTerms) {
      this.generalError = 'You must agree to the Terms of Service and Privacy Policy';
      return;
    }

    this.isGoogleLoading = true;
    this.generalError = '';

    google.accounts.id.prompt((notification: any) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        // Fallback: show the One Tap dialog
        google.accounts.id.renderButton(
          document.getElementById('google-signup-button'),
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

    console.log('Google Sign Up Token:', token);
    
    // Send the token to your backend
    this.authService.googleAuth(token).subscribe({
      next: (authResponse) => {
        if (authResponse.success) {
          // Store newsletter preference if needed
          if (this.subscribeToNewsletter) {
            localStorage.setItem('newsletterSubscription', 'true');
          }
          this.router.navigate(['/jobs']);
        } else {
          this.generalError = authResponse.error || 'Google sign up failed';
        }
      },
      error: (error) => {
        this.generalError = error.error?.detail || 'Google sign up failed';
      },
      complete: () => {
        this.isGoogleLoading = false;
      }
    });
  }

  signUpWithGithub() {
    this.isGithubLoading = true;
    this.generalError = 'GitHub sign up is not yet implemented';
    setTimeout(() => {
      this.isGithubLoading = false;
    }, 1000);
  }
}