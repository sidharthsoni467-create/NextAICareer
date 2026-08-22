import { Component, ElementRef, ViewChild, AfterViewInit, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule } from "@ionic/angular";
import { Subject, takeUntil } from 'rxjs';

import { 
  ProfileService, 
  UserProfile, 
  Education, 
  Experience, 
  EqualEmployment,
  Projects,
} from '../../services/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements AfterViewInit, OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  activeTab = 0;
  tabs = ['Personal', 'Education', 'Work Experience', 'Projects', 'Skills', 'Equal Employment'];
  editSection: string | null = null;
  isLoading = false;
  error: string | null = null;

  profile: UserProfile = {};
  user = {
    name: '',
    location: '',
    email: '',
    phone: '',
    linkedin: '',
    github: '',
  };

  education: Education[] = [];
  experience: Experience[] = [];
  skills: string[] = [];
  equalEmployment: EqualEmployment = {};
  projects: Projects[] = [];

  skillsString = '';
  originalData: any = {};

  @ViewChild('scrollContainer', { static: false }) scrollContainer!: ElementRef;
  @ViewChild('personalSection', { static: false }) personalSection!: ElementRef;
  @ViewChild('educationSection', { static: false }) educationSection!: ElementRef;
  @ViewChild('experienceSection', { static: false }) experienceSection!: ElementRef;
  @ViewChild('projectsSection', { static: false }) projectsSection!: ElementRef;
  @ViewChild('skillsSection', { static: false }) skillsSection!: ElementRef;
  @ViewChild('equalSection', { static: false }) equalSection!: ElementRef;

  sectionRefs: ElementRef[] = [];

  constructor(
    private router: Router,
    private profileService: ProfileService
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  ngAfterViewInit() {
    this.sectionRefs = [
      this.personalSection,
      this.educationSection,
      this.experienceSection,
      this.projectsSection,
      this.skillsSection,
      this.equalSection
    ];
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProfile() {
    this.isLoading = true;
    this.error = null;

    this.profileService.loadProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (profile) => {
          this.profile = profile;
          this.mapProfileToComponent(profile);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading profile:', error);
          this.error = 'Failed to load profile data';
          this.isLoading = false;
          this.setDefaultData();
        }
      });
  }

  private mapProfileToComponent(profile: UserProfile) {
    this.user = {
      name: profile.name || '',
      location: profile.location || '',
      email: profile.email || '',
      phone: profile.phone || '',
      linkedin: profile.linkedin || '',
      github: profile.github || '',
    };

    this.education = (profile.education || []).map((ed: any) => ({
      school: ed.institution || '',
      stream: ed.field_of_study || '',
      degree: ed.degree || '',
      start: ed.start_date || '',
      end: ed.end_date || '',
      location: ed.location || '',
      score: ed.gpa || '',
    }));

    this.experience = (profile.experience || []).map((exp: any) => ({
      company: exp.company || '',
      title: exp.position || '',
      start: exp.start_date || '',
      end: exp.end_date || '',
      location: exp.location || '',
      description: exp.description || '',
    }));

    this.projects = (profile.projects || []).map(project => ({
      name: project.name || '',
      description: project.description || '',
      technologies: project.technologies || [],
      start: project.start_date || project.start || '',
      end: project.end_date || project.end || '',
      url: project.url || '',
      keyFeatures: project.key_features || project.keyFeatures || [],
    }));

    this.skills = profile.skills || [];
    this.skillsString = this.skills.join(', ');

    this.equalEmployment = profile.equal_employment || {};
  }

  private setDefaultData() {
    this.user = {
      name: '',
      location: '',
      email: '',
      phone: '',
      linkedin: '',
      github: '',
    };
    this.education = [];
    this.experience = [];
    this.projects = [];
    this.skills = [];
    this.skillsString = '';
    this.equalEmployment = {};
  }

  saveProfile() {
    const profileData: Partial<UserProfile> = {
      name: this.user.name,
      location: this.user.location,
      email: this.user.email,
      phone: this.user.phone,
      linkedin: this.user.linkedin,
      github: this.user.github,
      education: this.education,
      experience: this.experience,
      skills: this.skills,
      projects: this.projects,
      equal_employment: this.equalEmployment
    };

    this.isLoading = true;
    this.profileService.updateProfile(profileData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedProfile: any) => {
          this.profile = updatedProfile;
          this.isLoading = false;
          console.log('Profile updated successfully');
        },
        error: (error: any) => {
          console.error('Error updating profile:', error);
          this.error = 'Failed to update profile';
          this.isLoading = false;
        }
      });
  }

  // Improved onScroll using getBoundingClientRect
  onScroll() {
    const containerEl = this.scrollContainer.nativeElement;
    const containerTop = containerEl.getBoundingClientRect().top;

    let selectedIndex = 0;
    for (let i = 0; i < this.sectionRefs.length; i++) {
      const el = this.sectionRefs[i]?.nativeElement;
      if (el) {
        const rect = el.getBoundingClientRect();
        // Compare section top relative to container viewport top + threshold (60px)
        if (rect.top - containerTop <= 60) {
          selectedIndex = i;
        }
      }
    }
    this.activeTab = selectedIndex;
  }

  // Scroll to section with offset to avoid sticky tabs hiding titles
  scrollToSection(idx: number) {
    const el = this.sectionRefs[idx]?.nativeElement;
    if (el) {
      const containerEl = this.scrollContainer.nativeElement;
      const offsetTop = el.offsetTop;
      const scrollOffset = 70;
      containerEl.scrollTo({ top: offsetTop - scrollOffset, behavior: 'smooth' });
    }
  }

  setEdit(section: string) {
    switch(section) {
      case 'personal':
        this.originalData = { ...this.user };
        break;
      case 'education':
        this.originalData = JSON.parse(JSON.stringify(this.education));
        break;
      case 'experience':
        this.originalData = JSON.parse(JSON.stringify(this.experience));
        break;
      case 'skills':
        this.originalData = [...this.skills];
        this.skillsString = this.skills.join(', ');
        break;
      case 'projects':
        this.originalData = JSON.parse(JSON.stringify(this.projects));
        break;
      case 'equal':
        this.originalData = { ...this.equalEmployment };
        break;
    }
    this.editSection = section;
  }

  saveEdit(section: string) {
    if (section === 'projects') {
      this.projects.forEach(p => {
        if (typeof p.technologies === 'string')
          p.technologies = (p.technologies as string).split(',').map(t => t.trim());
        if (typeof p.keyFeatures === 'string')
          p.keyFeatures = (p.keyFeatures as string).split('\n').map(k => k.trim());
      });
      this.editSection = null;
      this.saveProfile();
      return;
    }
    if (section === 'skills') {
      this.updateSkillsAndSave();
      return;
    }
    this.editSection = null;
    this.saveProfile();
  }

  cancelEdit() {
    if (this.editSection && this.originalData) {
      switch(this.editSection) {
        case 'personal':
          this.user = { ...this.originalData };
          break;
        case 'education':
          this.education = JSON.parse(JSON.stringify(this.originalData));
          break;
        case 'experience':
          this.experience = JSON.parse(JSON.stringify(this.originalData));
          break;
        case 'skills':
          this.skills = [...this.originalData];
          this.skillsString = this.skills.join(', ');
          break;
        case 'projects':
          this.projects = JSON.parse(JSON.stringify(this.originalData));
          break;
        case 'equal':
          this.equalEmployment = { ...this.originalData };
          break;
      }
    }
    this.editSection = null;
    this.originalData = {};
  }

  updateSkillsAndSave() {
    if (this.skillsString.trim()) {
      this.skills = this.skillsString
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0);
    } else {
      this.skills = [];
    }
    this.editSection = null;
    this.saveProfile();
  }

  addEducation() {
    this.education.push({
      school: '',
      degree: '',
      start: '',
      end: '',
      location: '',
      score: '',
      stream: ''
    });
  }

  removeEducation(index: number) {
    this.education.splice(index, 1);
  }

  addExperience() {
    this.experience.push({
      company: '',
      title: '',
      start: '',
      end: '',
      location: '',
      description: ''
    });
  }

  removeExperience(index: number) {
    this.experience.splice(index, 1);
  }

  addProject() {
    this.projects.push({
      name: '',
      description: '',
      technologies: [],
      start: '',
      end: '',
      url: '',
      keyFeatures: []
    });
  }

  removeProject(index: number) {
    this.projects.splice(index, 1);
  }

  onTechnologiesStringChange(i: number) {
    this.projects[i].technologies = (this.projects[i].technologiesString || '')
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);
  }

  onKeyFeaturesStringChange(i: number) {
    this.projects[i].keyFeatures = (this.projects[i].keyFeaturesString || '')
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);
  }

  goToResume() {
    this.router.navigate(['/resume']);
  }

  isEditing(section: string): boolean {
    return this.editSection === section;
  }

  hasData(section: string): boolean {
    switch(section) {
      case 'education':
        return this.education.length > 0;
      case 'experience':
        return this.experience.length > 0;
      case 'projects':
        return this.projects.length > 0;
      case 'skills':
        return this.skills.length > 0;
      case 'equal':
        return this.hasEqualEmploymentData();
      default:
        return true;
    }
  }

  hasEqualEmploymentData(): boolean {
    if (!this.equalEmployment) return false;
    return Object.keys(this.equalEmployment).some(key => 
      this.equalEmployment[key as keyof EqualEmployment] &&
      this.equalEmployment[key as keyof EqualEmployment] !== ''
    );
  }

}
