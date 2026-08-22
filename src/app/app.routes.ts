import { Routes } from '@angular/router';
import { JobsComponent } from './pages/jobs/jobs.component';
import { ResumeComponent } from './pages/resume/resume.component';
import { SignInComponent } from './pages/auth/signin/signin.component';
import { SignUpComponent } from './pages/auth/signup/signup.component';
import { MainLayoutComponent } from './components/layout/main-layout/main-layout.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Auth routes (without layout)
  { path: 'signin', component: SignInComponent },
  { path: 'signup', component: SignUpComponent },
  
    // Protected routes (with layout)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard], // Protect all child routes
    children: [
      { path: '', redirectTo: '/jobs', pathMatch: 'full' },
      { path: 'jobs', component: JobsComponent },
      { path: 'resume', component: ResumeComponent },
      { path: 'profile', component: ProfileComponent },
    ]
  },
  
  // Fallback
  { path: '**', redirectTo: '/signin' }
];