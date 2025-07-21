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
│   └── index.ts           # Layout exports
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

## Best Practices

1. **Use Variants**: Choose appropriate header/navbar variants for different contexts
2. **Consistent Imports**: Use the recommended import patterns
3. **Theme Integration**: Always include ThemeToggle in headers for user accessibility
4. **Responsive Design**: Components are mobile-responsive by default
5. **Accessibility**: All components include proper ARIA labels and keyboard navigation

## Migration Notes

- All theme-related components are now consolidated in `components/theme/`
- ThemeToggle is simplified to sun/moon toggle (no dropdown)
- System theme is the default
- Duplicate exports have been removed
- Use `@/components/theme` for theme imports
- Use `@/components/layout` for layout imports 