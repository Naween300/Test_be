# BissWise Frontend

🎨 **Next.js 15 frontend for BissWise's AI-powered social media management platform**

## 📋 Overview

The BissWise frontend is a modern, responsive web application built with Next.js 15 and TypeScript. It features an intuitive interface for AI content creation, comprehensive onboarding, and real-time analytics, all powered by a beautiful design system built on Tailwind CSS and shadcn/ui.

## ✨ Key Features

### 🚀 **Multi-Step Onboarding System**
- 6-step comprehensive business setup process
- Dynamic form validation with React Hook Form
- Real-time progress tracking and state management
- Business type to strategy mapping integration

### 🤖 **Advanced AI Content Editor**
- Canva-like visual editor with zoom/pan controls
- Template selection with business-type filtering
- Real-time content preview and generation
- Variable replacement system for personalization

### 📊 **Comprehensive Dashboard**
- Real-time system health monitoring
- API diagnostics and connection status
- Strategy overview with dynamic content
- Industry-specific RSS feed integration

### 📰 **RSS Feed Integration**
- Automatic industry selection based on business type
- 10+ industry categories with curated news sources
- Responsive grid layout with pagination
- Manual industry switching capabilities

### 🎨 **Modern Design System**
- 50+ shadcn/ui components with Radix UI primitives
- Dark/light theme support with system preference detection
- Mobile-first responsive design throughout
- WCAG 2.1 compliant accessibility features

## 🏗️ Architecture

### **Project Structure**
```
bisswise-fe/
├── app/                          # Next.js 15 App Router
│   ├── dashboard/               # Main Dashboard
│   ├── content/create/          # AI Content Editor
│   ├── onboarding/             # 6-Step Business Setup
│   │   ├── step1/ - step6/     # Individual onboarding steps
│   ├── auth/                   # Authentication Pages
│   ├── calendar/               # Content Calendar
│   ├── analytics/              # Performance Analytics
│   ├── settings/               # User & Company Settings
│   └── team/                   # Team Management
│
├── components/                  # React Components (60+ files)
│   ├── ui/                     # shadcn/ui Components (50+ files)
│   ├── layout/                 # Layout Components
│   ├── onboarding/             # Onboarding Components
│   ├── content-editor/         # Content Creation Components
│   └── [feature-components]    # Feature-specific components
│
├── lib/                        # Utilities & Configuration
│   ├── api.ts                  # API Client (1000+ lines)
│   ├── auth.ts                 # Authentication utilities
│   ├── utils.ts                # General utilities
│   └── rss-feeds.ts            # RSS feed configurations
│
└── public/                     # Static Assets
```

### **Component Architecture**
- **Page Components**: Route-specific layouts and logic
- **UI Components**: Reusable design system components
- **Feature Components**: Business logic components
- **Layout Components**: Consistent page structure and navigation

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+**
- **npm or yarn**
- Backend API running (see bisswise-be)

### Installation

1. **Navigate to frontend directory:**
```bash
cd bisswise-fe
```

2. **Install dependencies:**
```bash
npm install
# or
yarn install
```

3. **Configure environment variables:**
```bash
# Copy example environment file
cp .env.local.example .env.local

# Edit .env.local with your actual values
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

4. **Start development server:**
```bash
npm run dev
# or
yarn dev
```

🎉 **Application running at:** `http://localhost:3000`

## 🔧 Configuration

### **Environment Variables**

#### **Required Variables**
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx

# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1
```

#### **Optional Variables**
```env
# Analytics (if using)
NEXT_PUBLIC_GA_TRACKING_ID=G-XXXXXXXXXX

# Error Tracking (if using Sentry)
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx

# Environment
NODE_ENV=development
```

## 🎨 Design System

### **shadcn/ui Component Library**
The application uses a comprehensive design system built on shadcn/ui:

#### **Core Components Available:**
- **Layout**: Card, Container, Separator, Spacer
- **Navigation**: Button, Link, Breadcrumb, Tabs  
- **Forms**: Input, Select, Textarea, Checkbox, Radio, Switch
- **Feedback**: Alert, Badge, Toast, Progress, Skeleton
- **Overlay**: Dialog, Modal, Popover, Tooltip, Sheet
- **Data Display**: Table, Avatar, Calendar, Chart

#### **Advanced Components:**
- **Command Palette**: Quick navigation and actions
- **Data Table**: Sortable, filterable tables with pagination
- **Form Builder**: Dynamic form generation with validation
- **Date Picker**: Advanced date selection with calendar
- **Multi-Select**: Tag-based multi-selection inputs

### **Theme Configuration**
```typescript
// Tailwind CSS configuration with custom design tokens
const theme = {
  colors: {
    primary: { /* Custom primary color scale */ },
    secondary: { /* Custom secondary color scale */ },
    accent: { /* Custom accent color scale */ },
  },
  typography: {
    fontFamily: ['Inter', 'system-ui', 'sans-serif'],
  },
  // Custom spacing, border radius, and component styles
};
```

## 🔌 API Integration

### **Comprehensive API Client**
The application includes a robust API client (`/lib/api.ts`) with:

#### **Authentication Methods**
```typescript
// User authentication and management
async login(email: string, password: string)
async register(userData: RegisterData)
async getCurrentUser()
async updateUserProfile(userData: UserData)
```

#### **Company Management**
```typescript
// Company operations
async getCompany(companyId: string)
async updateCompany(companyId: string, data: CompanyData)
async getCompanyStrategy(companyId: string)
```

#### **Content Generation**
```typescript
// AI content creation
async generateContent(template: string, variables: object)
async getGeneratedContent(companyId: string)
async saveGeneratedContent(content: ContentData)
```

#### **RSS Feed Integration**
```typescript
// Industry news feeds
async getRSSFeedForCompany(companyId: string)
async getRSSFeedByIndustry(industry: string)
async refreshRSSFeed(industry: string)
```

### **Error Handling & Loading States**
```typescript
// Comprehensive error handling throughout
try {
  setLoading(true);
  const result = await apiClient.method(params);
  // Success handling
} catch (error) {
  console.error('Operation failed:', error);
  toast.error('User-friendly error message');
  // Fallback UI state
} finally {
  setLoading(false);
}
```

## 📱 Responsive Design

### **Mobile-First Approach**
```typescript
// Responsive breakpoints throughout components
<div className="
  grid grid-cols-1           // Mobile: 1 column
  md:grid-cols-2            // Tablet: 2 columns  
  lg:grid-cols-3            // Desktop: 3 columns
  xl:grid-cols-4            // Large: 4 columns
  gap-4 md:gap-6 lg:gap-8   // Responsive spacing
">
```

### **Component Responsiveness**
- **Dashboard**: Adaptive grid layouts for different screen sizes
- **Content Editor**: Touch-friendly controls on mobile devices  
- **Onboarding**: Step-by-step flow optimized for mobile
- **Navigation**: Collapsible sidebar with mobile hamburger menu
- **Tables**: Horizontal scroll and stacked layouts on mobile

## 🚀 Performance Optimization

### **Next.js 15 Optimizations**
```typescript
// App Router with streaming and suspense
export default function Layout({ children }) {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      {children}
    </Suspense>
  );
}

// Image optimization
import Image from 'next/image';
<Image
  src="/image.jpg"
  alt="Description"
  width={500}
  height={300}
  priority={true}        // Above-fold images
  placeholder="blur"     // Smooth loading
/>
```

### **Client-Side Optimizations**
- **Code Splitting**: Automatic route-based code splitting
- **Dynamic Imports**: Lazy loading of heavy components
- **Image Optimization**: Next.js automatic image optimization
- **Font Optimization**: Automatic font loading optimization
- **Bundle Analysis**: Regular bundle size monitoring

## 🧪 Testing

### **Testing Setup**
```bash
# Run tests
npm run test
# or
yarn test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### **Testing Strategy**
- **Unit Tests**: Component and utility function testing
- **Integration Tests**: API integration testing  
- **E2E Tests**: User journey testing with Playwright
- **Visual Regression**: Screenshot comparison testing

## 🔐 Security

### **Client-Side Security**
```typescript
// Secure token storage
const apiClient = new APIClient();
apiClient.setAuthToken(localStorage.getItem('auth_token'));

// XSS Prevention
import DOMPurify from 'dompurify';
const sanitizedHTML = DOMPurify.sanitize(userInput);

// CSRF Protection
const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
```

### **Route Protection**
```typescript
// Protected route middleware
export default function ProtectedPage() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <LoadingSpinner />;
  if (!user) redirect('/auth/login');
  
  return <PageContent />;
}
```

## 🚀 Deployment

### **Production Deployment Options**

#### **Option 1: Vercel (Recommended)**
```bash
# 1. Connect repository at https://vercel.com/dashboard
# 2. Configure build settings and environment variables
# 3. Deploy automatically on git push
```

#### **Option 2: Netlify**
```bash
# Create netlify.toml configuration
[build]
  publish = ".next"
  command = "npm run build"

# Connect repository and deploy
```

#### **Option 3: Docker**
```bash
# Build production image
docker build -t bisswise-frontend .

# Run container
docker run -p 3000:3000 bisswise-frontend
```

### **Build Configuration**
```json
// package.json scripts
{
  "scripts": {
    "dev": "next dev",
    "build": "next build", 
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  }
}
```

## 📊 Analytics & Monitoring

### **Performance Monitoring**
```typescript
// Web Vitals tracking
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);  // Cumulative Layout Shift
getFID(console.log);  // First Input Delay  
getFCP(console.log);  // First Contentful Paint
getLCP(console.log);  // Largest Contentful Paint
getTTFB(console.log); // Time to First Byte
```

### **User Analytics Integration**
- **Event Tracking**: User interaction monitoring
- **Performance Metrics**: Page load times and Core Web Vitals
- **Error Tracking**: Client-side error reporting
- **User Journey**: Onboarding completion rates

## 🔄 Current Implementation Status

### ✅ **Production Ready Features**
- [x] **Complete UI Component Library**: 50+ shadcn/ui components
- [x] **Multi-Step Onboarding**: 6-step business setup process
- [x] **Advanced Content Editor**: Canva-like content creation
- [x] **Comprehensive Dashboard**: Real-time system monitoring
- [x] **Authentication System**: Clerk integration with user sync
- [x] **RSS Feed Integration**: Industry-specific news aggregation
- [x] **Strategy Mapping**: Business type to content strategy
- [x] **Responsive Design**: Mobile-optimized throughout
- [x] **API Integration**: Complete backend integration
- [x] **Error Handling**: Comprehensive error management

### 🔄 **In Development**
- [ ] **Social Media Publishing**: Platform-specific posting
- [ ] **Advanced Analytics**: Performance dashboards
- [ ] **Real-time Collaboration**: Team features
- [ ] **Mobile App**: React Native implementation
- [ ] **Offline Support**: Progressive Web App features

## 🛠️ Development Workflow

### **Code Quality Tools**
```json
// Package.json scripts for quality assurance
{
  "scripts": {
    "lint": "next lint",
    "lint:fix": "next lint --fix",
    "type-check": "tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

### **Development Standards**
- **TypeScript**: Strict type checking enabled
- **ESLint**: Code quality and consistency
- **Prettier**: Automatic code formatting
- **Husky**: Pre-commit hooks for quality assurance
- **Conventional Commits**: Standardized commit messages

## 🤝 Contributing

### **Development Workflow**
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes following code standards
4. Run quality checks: `npm run lint && npm run type-check`
5. Commit changes: `git commit -am 'feat: add amazing feature'`
6. Push to branch: `git push origin feature/amazing-feature`
7. Create Pull Request

### **Component Development Guidelines**
- Follow the established component patterns
- Use TypeScript interfaces for all props
- Implement proper error boundaries
- Add comprehensive JSDoc comments
- Ensure accessibility compliance

## 📞 Support

### **Documentation**
- **Current State**: `CURRENT_STATE.md`
- **Component Storybook**: `http://localhost:6006` (if configured)
- **API Integration**: Review `/lib/api.ts` for all available methods

### **Need Help?**
- Check component documentation and examples
- Review the comprehensive API client implementation
- Examine existing pages for usage patterns
- Use TypeScript IntelliSense for prop documentation

---

**🎨 Built with Next.js 15 • 🎭 Styled with Tailwind CSS • 🧩 Components by shadcn/ui**

**Last Updated:** August 2, 2025 | **Version:** 1.0.0 | **Status:** Production Ready