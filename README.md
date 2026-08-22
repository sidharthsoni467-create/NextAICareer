# NextAICareer 

A modern job search platform built with Angular 18, TypeScript, and SCSS.

## 🚀 Features

### Core Functionality
- **Job Search & Matching**: Browse jobs with AI-powered match scores
- **Resume Management**: Upload, manage, and organize multiple resumes
- **Advanced Filtering**: Filter jobs by type, location, salary, and more
- **Match Scoring**: Visual match percentage with detailed scoring
- **Responsive Design**: Mobile-first approach with modern UI

### Pages & Components
- **Jobs Page**: Job listings with pagination, filtering, and search
- **Resume Page**: Resume management with upload, download, and organization
- **Sidebar Navigation**: Clean navigation with active states
- **Settings Modal**: User preferences and account management
- **Filters Modal**: Advanced job filtering with multiple criteria

## 🛠️ Technology Stack

- **Frontend**: Angular 18 (Standalone Components)
- **Language**: TypeScript
- **Styling**: SCSS with modern CSS features
- **Icons**: Custom SVG icons
- **State Management**: Angular Services with RxJS
- **Build Tool**: Angular CLI

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Angular CLI (v18)

### 1. Install Angular CLI
```bash
npm install -g @angular/cli@latest
```

### 2. Create the Project
```bash
# Create new Angular project
ng new NextAICareer --routing=true --style=scss --skip-tests=true

# Navigate to project directory
cd NextAICareer
```

### 3. Generate Components and Services
```bash
# Generate layout components
ng generate component components/layout/sidebar
ng generate component components/layout/header
ng generate component components/layout/main-layout

# Generate page components
ng generate component pages/jobs
ng generate component pages/resume

# Generate feature components
ng generate component components/job-card
ng generate component components/resume-card
ng generate component components/pagination
ng generate component components/match-score
ng generate component components/filters-modal
ng generate component components/settings-modal

# Generate services
ng generate service services/job
ng generate service services/resume
ng generate service services/auth

# Generate interfaces
ng generate interface interfaces/job
ng generate interface interfaces/resume
ng generate interface interfaces/user
```

### 4. Install Dependencies
```bash
# Install additional dependencies (optional)
npm install @angular/material @angular/cdk @angular/animations
```

### 5. File Structure
After setup, your project structure should look like this:

```
src/
├── app/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── header/
│   │   │   ├── sidebar/
│   │   │   └── main-layout/
│   │   ├── job-card/
│   │   ├── resume-card/
│   │   ├── pagination/
│   │   ├── match-score/
│   │   ├── filters-modal/
│   │   └── settings-modal/
│   ├── pages/
│   │   ├── jobs/
│   │   └── resume/
│   ├── services/
│   │   ├── job.service.ts
│   │   ├── resume.service.ts
│   │   └── auth.service.ts
│   ├── interfaces/
│   │   ├── job.ts
│   │   ├── resume.ts
│   │   └── user.ts
│   ├── app.component.ts
│   ├── app.component.scss
│   └── app.routes.ts
├── styles.scss
└── main.ts
```

## 🚀 Running the Application

### Development Server
```bash
ng serve
```
Navigate to `http://localhost:4200/`. The application will automatically reload if you change any source files.

### Build for Production
```bash
ng build
```
The build artifacts will be stored in the `dist/` directory.

### Run Tests
```bash
ng test
```

### Code Linting
```bash
ng lint
```

## 🎨 Design System

### Color Palette
- **Primary Green**: `#10b981` (Emerald 500)
- **Primary Green Dark**: `#059669` (Emerald 600)
- **Background**: `#f8f9fa` (Gray 50)
- **Text Primary**: `#111827` (Gray 900)
- **Text Secondary**: `#6b7280` (Gray 500)
- **Border**: `#e5e7eb` (Gray 200)

### Typography
- **Font Family**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700
- **Base Size**: 14px
- **Line Height**: 1.5

### Components
- **Border Radius**: 8px (cards), 6px (buttons)
- **Box Shadow**: Subtle shadows with hover effects
- **Transitions**: 0.2s ease for all interactions

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 480px
- **Tablet**: < 768px
- **Desktop**: < 1024px
- **Large Desktop**: > 1024px

### Features
- Mobile-first approach
- Responsive sidebar navigation
- Adaptive card layouts
- Touch-friendly interactions

## 🔧 Key Features Implementation

### Job Matching System
- Visual match scores with circular progress indicators
- Color-coded match types (Good, Strong, Perfect)
- Detailed job information cards with company insights

### Resume Management
- Drag-and-drop file upload
- Multiple resume support with primary selection
- File type validation (PDF, DOC, DOCX)
- Resume slots management (1/5 used)

### Advanced Filtering
- Multi-criteria filtering (job type, location, salary)
- Real-time filter count indicators
- Persistent filter state
- Mobile-optimized filter modal

### Mock API Services
- Realistic job data with multiple companies
- Resume upload simulation with file handling
- Authentication service with user management
- Observable-based architecture with RxJS

## 🚀 Deployment

### Build for Production
```bash
ng build --configuration=production
```

### Deploy to GitHub Pages
```bash
ng add angular-cli-ghpages
ng deploy --base-href=https://yourusername.github.io/NextAICareer/
```

### Deploy to Netlify
1. Build the project: `ng build --configuration=production`
2. Upload the `dist/NextAICareer` folder to Netlify
3. Configure redirects for Angular routing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with Angular 18 standalone components
- Uses modern CSS and responsive design principles
- Implements best practices for scalable Angular applications

## 📞 Support

If you encounter any issues or have questions:
1. Check the console for error messages
2. Ensure all dependencies are installed correctly  
3. Verify Angular CLI version compatibility
4. Check the browser developer tools for any runtime errors

---

**Made with ❤️ using Angular 18 and TypeScript**