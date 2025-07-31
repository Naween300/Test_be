# Layout Components Documentation

This document describes the reusable layout components used throughout the BissWise application.

## Overview

The layout components are organized into two main categories:
- **Layout Components**: Header, Navbar, Footer for page structure
- **Theme Components**: ThemeProvider and ThemeToggle for theme management

## Component Architecture

```
components/
├── layout/
│   ├── Header.tsx          # Reusable header with variants
│   ├── Navbar.tsx          # Navigation bar component
│   ├── Footer.tsx          # Footer component
│   ├── dashboard-layout.tsx # Dashboard wrapper layout
│   └── index.ts           # Layout exports
├── content-editor/         # AI Content Editor Components
│   ├── content-canvas.tsx  # Interactive canvas with zoom/pan
│   ├── ai-chat.tsx        # Real-time AI chat interface
│   ├── left-sidebar.tsx   # Templates and tools sidebar
│   └── right-sidebar.tsx  # Properties and settings sidebar
├── theme/
│   ├── ThemeProvider.tsx   # Consolidated theme provider
│   ├── ThemeToggle.tsx     # Simple sun/moon toggle
│   └── index.ts           # Theme exports
└── index.ts               # Main component exports
```

## Theme System

### ThemeProvider
**Location:** `components/theme/ThemeProvider.tsx`

A consolidated theme provider that wraps `next-themes` with:
- System theme as default
- Class-based theme switching
- Disabled transitions on theme change

**Usage:**
```tsx
import { ThemeProvider } from '@/components/theme';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### ThemeToggle
**Location:** `components/theme/ThemeToggle.tsx`

A simple sun/moon toggle button that cycles between light and dark themes:
- No dropdown menu
- Smooth icon transitions
- Hydration-safe rendering
- System theme is the default (users can toggle to light/dark)

**Usage:**
```tsx
import { ThemeToggle } from '@/components/theme';

function Header() {
  return (
    <header>
      <ThemeToggle />
    </header>
  );
}
```

## Layout Components

### Header
**Location:** `components/layout/Header.tsx`

A flexible header component with multiple variants:

**Variants:**
- `default`: Standard header with logo and theme toggle
- `onboarding`: Header for onboarding flow with progress indicator
- `company`: Header for company pages with company selector

**Props:**
```tsx
interface HeaderProps {
  variant?: 'default' | 'onboarding' | 'company';
  showBackButton?: boolean;
  backHref?: string;
  title?: string;
  subtitle?: string;
  step?: number;
  totalSteps?: number;
  companySelector?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}
```

**Usage Examples:**

Default Header:
```tsx
import { Header } from '@/components/layout';

<Header />
```

Onboarding Header:
```tsx
<Header 
  variant="onboarding"
  showBackButton
  backHref="/onboarding"
  step={2}
  totalSteps={6}
/>
```

Company Header:
```tsx
<Header 
  variant="company"
  companySelector={<CompanySelector />}
  actions={<SettingsButton />}
/>
```

### Navbar
**Location:** `components/layout/Navbar.tsx`

A responsive navigation bar with mobile menu support.

**Props:**
```tsx
interface NavbarProps {
  variant?: 'default' | 'company';
  className?: string;
}
```

**Usage:**
```tsx
import { Navbar } from '@/components/layout';

<Navbar variant="company" />
```

### Footer
**Location:** `components/layout/Footer.tsx`

A footer component with links and branding.

**Props:**
```tsx
interface FooterProps {
  variant?: 'default' | 'minimal';
  className?: string;
}
```

**Usage:**
```tsx
import { Footer } from '@/components/layout';

<Footer variant="default" />
```

## Import Patterns

### Recommended Imports
```tsx
// For layout components
import { Header, Navbar, Footer } from '@/components/layout';

// For theme components
import { ThemeProvider, ThemeToggle } from '@/components/theme';

// For all components
import { Header, Navbar, Footer, ThemeProvider, ThemeToggle } from '@/components';
```

### Page Structure Example
```tsx
import { Header, Navbar, Footer } from '@/components/layout';

export default function CompanyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header variant="company" />
      <Navbar variant="company" />
      
      <main className="flex-1">
        {/* Page content */}
      </main>
      
      <Footer />
    </div>
  );
}
```

## Theme Configuration

The theme system is configured with:
- **Default Theme**: System (follows OS preference)
- **Available Themes**: Light, Dark, System
- **Toggle Behavior**: Cycles between Light ↔ Dark (System is default)
- **Storage**: Uses localStorage for persistence
- **Transitions**: Disabled on theme change for better UX

## AI Content Editor Components

### ContentCanvas
**Location:** `components/content-editor/content-canvas.tsx`

The main interactive canvas component with advanced zoom/pan controls:

**Features:**
- **Advanced Zoom System**: Mouse wheel zoom with 0.95/1.05 sensitivity factors for stability
- **Pan Controls**: Drag-to-pan functionality with smooth transitions  
- **Touch Support**: Pinch-to-zoom and multi-touch gestures for mobile devices
- **Auto-fit Algorithm**: Smart content sizing with 80% padding factor and 60-150% zoom range
- **Facebook-style Layout**: Caption-first design matching real social media platforms
- **Unified Editing**: Combined caption/hashtag editing with auto-extraction
- **Platform Support**: Optimized layouts for Facebook, Instagram, Twitter, LinkedIn

**Props:**
```tsx
interface ContentCanvasProps {
  content: GeneratedContent;
  onContentUpdate: (updates: Partial<GeneratedContent>) => void;
  isLoading: boolean;
}
```

**Usage:**
```tsx
import { ContentCanvas } from '@/components/content-editor/content-canvas';

<ContentCanvas 
  content={currentContent}
  onContentUpdate={handleContentUpdate}
  isLoading={isLoading}
/>
```

### AIChat
**Location:** `components/content-editor/ai-chat.tsx`

Compact AI chat interface for real-time content modification:

**Features:**
- **Compact Design**: Reduced height (~100px) for optimal screen usage
- **Quick Prompts**: Pre-built prompt buttons with theme-aware colors
- **Single-line Input**: Expandable textarea that grows with content
- **Loading States**: Visual feedback during AI processing
- **Theme Integration**: Full dark/light mode support

**Props:**
```tsx
interface AIChatProps {
  onSendMessage: (message: string, type?: string) => void;
  isLoading: boolean;
}
```

### LeftSidebar
**Location:** `components/content-editor/left-sidebar.tsx`

Template selection and tools sidebar:

**Features:**
- **Template Categories**: Business, Engagement, Promotional, Seasonal templates
- **Template Previews**: Visual previews with descriptions
- **Popular Templates**: Highlighted popular content templates
- **Independent Scrolling**: ScrollArea for isolated sidebar scrolling
- **Coming Soon Sections**: Elements and Text styling sections

**Props:**
```tsx
interface LeftSidebarProps {
  selectedTemplate: string | null;
  onTemplateSelect: (template: string) => void;
  onGenerateFromTemplate: (template: string) => void;
}
```

### RightSidebar
**Location:** `components/content-editor/right-sidebar.tsx`

Properties and settings panel:

**Features:**
- **Content Type Selection**: Post, Story, Reel, Carousel options
- **Image Settings**: Image description and auto-generation controls
- **Hashtag Management**: Custom hashtags with trending suggestions
- **Publishing Options**: Scheduling and publishing controls
- **Analytics Tab**: Performance predictions and optimization tips

**Props:**
```tsx
interface RightSidebarProps {
  content: GeneratedContent;
  onContentUpdate: (updates: Partial<GeneratedContent>) => void;
}
```

## Best Practices

1. **Use Variants**: Choose appropriate header/navbar variants for different contexts
2. **Consistent Imports**: Use the recommended import patterns
3. **Theme Integration**: Always include ThemeToggle in headers for user accessibility
4. **Responsive Design**: Components are mobile-responsive by default
5. **Accessibility**: All components include proper ARIA labels and keyboard navigation
6. **Content Editor**: Use the complete content editor system for consistent UX
7. **State Management**: Implement proper loading states and error handling
8. **Touch Support**: Ensure mobile compatibility with touch gestures

## Migration Notes

- All theme-related components are now consolidated in `components/theme/`
- ThemeToggle is simplified to sun/moon toggle (no dropdown)
- System theme is the default
- Duplicate exports have been removed
- Use `@/components/theme` for theme imports
- Use `@/components/layout` for layout imports
- Use `@/components/content-editor` for AI content editor imports
- AI Content Editor requires Suspense wrapper due to useSearchParams usage 