# BissWise - AI-Powered Social Media Management Platform

A comprehensive social media management platform with AI-powered content generation, strategy mapping, and business intelligence.

## Environment Configuration

The application uses environment variables for configuration. Copy `env.example` to `.env.local` and customize the values:

```bash
cp env.example .env.local
```

### Available Environment Variables

#### App Configuration
- `NEXT_PUBLIC_APP_NAME` - The name of your application (default: "BissWise")
- `NEXT_PUBLIC_APP_DESCRIPTION` - App description for metadata (default: "AI-Powered Content Generation")
- `NEXT_PUBLIC_APP_URL` - Your application's public URL (default: "https://bisswise.com")
- `NEXT_PUBLIC_API_URL` - API endpoint URL (default: "https://api.bisswise.com/v1")

#### Database Configuration
- `DATABASE_URL` - PostgreSQL connection string (default: "postgresql://username:password@localhost:5432/bisswise")

#### Authentication (if using NextAuth)
- `NEXTAUTH_SECRET` - Secret key for NextAuth.js
- `NEXTAUTH_URL` - Your application's URL for NextAuth

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp env.example .env.local
   # Edit .env.local with your configuration
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

### Authentication & User Management
- **Multi-tenant Architecture**: Support for multiple companies per user
- **Role-based Access Control**: Owner, Admin, Editor, User roles
- **Secure Authentication**: Powered by Clerk with social logins
- **Comprehensive Onboarding**: Multi-step company setup with business classification and strategy mapping

### Strategy & Content Management
- **AI Strategy Mapping**: Automated strategy assignment based on company profile and onboarding data
- **Content Template System**: Pre-built content templates with personalized prompts
- **Dynamic Variable Replacement**: Smart replacement of template variables with actual company data
- **Strategy Dashboard**: Visual display of assigned strategies and content templates
- **Prompt Preview**: Real-time preview of personalized content generation prompts

### Social Media Management
- **Multi-platform Support**: Create and schedule posts for LinkedIn, Facebook, Instagram, Twitter
- **Content Calendar**: Visual calendar interface for content planning
- **Media Library**: Upload and manage images, videos, and other media
- **Hashtag Management**: Smart hashtag suggestions and management

### Analytics & Insights
- **Performance Tracking**: Monitor engagement, reach, and growth metrics
- **Competitor Analysis**: Track and analyze competitor performance
- **Custom Reports**: Generate detailed analytics reports
- **Goal Tracking**: Set and monitor social media goals

### AI-Powered Features
- **Content Suggestions**: AI-generated post ideas and content
- **Personalized Prompts**: Context-aware content generation prompts based on company data
- **AI Content Editor**: Advanced Canva-like editor for social media post creation
- **Interactive Canvas**: Zoom, pan, and drag controls for precise content editing
- **Real-time AI Chat**: Integrated AI assistant for content modification
- **Template System**: Pre-built content templates for quick generation
- **Smart Hashtag Integration**: Automatic hashtag extraction and management
- **Multi-platform Support**: Optimized layouts for Facebook, Instagram, Twitter, LinkedIn
- **Optimal Timing**: AI-recommended posting times
- **Performance Predictions**: Predict post performance before publishing

## Architecture

BissWise follows a modern, scalable architecture with clear separation of concerns:

### Frontend (bisswise-fe)
- **Framework**: Next.js 14 with TypeScript and Tailwind CSS
- **UI Components**: shadcn/ui for consistent, accessible components
- **State Management**: React state with custom hooks
- **Authentication**: Clerk for secure user management
- **API Integration**: Comprehensive API client with error handling
- **Theme**: Dark/light mode support with next-themes
- **Focus**: Lightweight UI layer optimized for user experience

### Backend (bisswise-be)
- **Framework**: FastAPI with Python for heavy processing
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **AI Integration**: OpenAI GPT models for content generation
- **Focus**: Heavy computational tasks, AI processing, and data management

### Key Components
- **Strategy System**: Automated mapping of business profiles to content strategies
- **Variable Replacement Engine**: Dynamic personalization of content templates
- **Dashboard Integration**: Real-time strategy and template visualization
- **Onboarding Pipeline**: Multi-step company setup with data collection

## Project Structure

```
bisswise-fe/
├── app/                    # Next.js app directory
│   ├── dashboard/         # Main dashboard page
│   ├── content/           # Content management pages
│   │   └── create/        # AI content editor page
│   ├── onboarding/        # Multi-step onboarding flow
│   ├── auth/              # Authentication pages
│   └── layout.tsx         # Root layout with theme provider
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Header, navbar, footer components
│   ├── content-editor/   # AI content editor components
│   │   ├── content-canvas.tsx    # Main canvas with zoom/pan
│   │   ├── ai-chat.tsx          # AI chat interface
│   │   ├── left-sidebar.tsx     # Templates and tools
│   │   └── right-sidebar.tsx    # Properties and settings
│   ├── onboarding/       # Onboarding-specific components
│   ├── theme/            # Theme provider and toggle
│   └── StrategyCard.tsx  # Strategy display component
├── lib/                  # Utility functions and config
│   ├── api.ts            # API client with strategy endpoints
│   ├── utils.ts          # Utility functions
│   └── config.ts         # App configuration
├── hooks/                # Custom React hooks
└── docs/                 # Comprehensive documentation
    ├── ARCHITECTURE_GUIDE.md
    ├── DATABASE_SCHEMA.md
    ├── LAYOUT_COMPONENTS.md
    ├── COMPANY_PROFILE.md
    └── Strategy_Mapping.md
```

## Recent Implementation

### AI Content Editor System
Implemented comprehensive Canva-like content editor with:
- **Interactive Canvas**: Advanced zoom/pan controls with Figma-like experience
- **Real-time AI Chat**: Integrated AI assistant for content modification
- **Template System**: Pre-built content templates with categorization
- **Multi-platform Support**: Optimized layouts for Facebook, Instagram, Twitter, LinkedIn
- **Facebook-style Layout**: Caption-first design matching real social media platforms
- **Smart Hashtag Management**: Unified caption/hashtag editing with auto-extraction
- **Responsive Controls**: Mouse wheel zoom, trackpad gestures, drag-to-pan
- **Theme Integration**: Full dark/light mode support throughout editor

### Strategy System Integration
Implemented comprehensive strategy mapping system with:
- **API Integration**: Full CRUD operations for strategies and content templates
- **Dashboard Visualization**: StrategyCard component with real-time data
- **Variable Replacement**: 30+ variable mappings for personalized prompts
- **Error Handling**: Robust error handling with user-friendly messages

### Key Files Created/Modified
#### AI Content Editor Components
- `app/content/create/page.tsx`: Main AI content editor page with Suspense wrapper
- `components/content-editor/content-canvas.tsx`: Interactive canvas with zoom/pan controls
- `components/content-editor/ai-chat.tsx`: Compact AI chat interface
- `components/content-editor/left-sidebar.tsx`: Template selection sidebar
- `components/content-editor/right-sidebar.tsx`: Properties and settings panel
- `components/GeneratedContentCard.tsx`: Added edit functionality integration

#### Core System Components
- `lib/api.ts`: Added strategy and content template API methods
- `components/StrategyCard.tsx`: Created comprehensive strategy display component
- `app/dashboard/page.tsx`: Integrated strategy cards with onboarding flow fixes
- Multiple component fixes for HTML validation and hydration issues

### Technical Achievements
- **Advanced Zoom/Pan System**: Stable zoom controls with reduced sensitivity (0.95/1.05 factors)
- **Auto-fit Algorithm**: Smart content sizing with 80% padding factor and 60-150% zoom range
- **Touch Support**: Pinch-to-zoom and drag gestures for mobile devices
- **Performance Optimization**: Efficient event handling and state management
- **Cross-platform Compatibility**: Responsive design working across all devices

### Database Integration
- Connected to Supabase backend with Row Level Security policies
- Fixed RLS policies for proper data access
- Implemented comprehensive error handling for missing data scenarios

## Environment Setup

Create a `.env.local` file with the following variables:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/auth/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/auth/register
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# App Configuration
NEXT_PUBLIC_APP_NAME=BissWise
NEXT_PUBLIC_APP_DESCRIPTION=AI-Powered Social Media Management
NEXT_PUBLIC_APP_URL=https://bisswise.com
```

## Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   npm start
   ```

## Key Features Implemented

- ✅ **AI Content Editor**: Canva-like editor with advanced canvas controls
- ✅ **Interactive Canvas**: Zoom, pan, and drag functionality with Figma-like UX
- ✅ **Real-time AI Chat**: Integrated AI assistant for content modification
- ✅ **Template System**: Pre-built content templates with smart categorization
- ✅ **Multi-platform Support**: Optimized layouts for all major social platforms
- ✅ **Smart Hashtag Management**: Unified caption/hashtag editing with auto-extraction
- ✅ **Facebook-style Layout**: Authentic social media post preview
- ✅ **Advanced Zoom Controls**: Stable zoom system with mouse/trackpad support
- ✅ **Touch Gestures**: Pinch-to-zoom and drag support for mobile devices
- ✅ **Onboarding Flow**: Complete multi-step business setup
- ✅ **Strategy Mapping**: Automated strategy assignment based on company data
- ✅ **Dashboard Integration**: Strategy cards with real-time data visualization
- ✅ **Variable Replacement**: Dynamic personalization of content templates
- ✅ **Prompt Preview**: Real-time preview of personalized prompts
- ✅ **Error Handling**: Comprehensive error handling and user feedback
- ✅ **Theme Support**: Dark/light mode with system preference detection
- ✅ **Responsive Design**: Mobile-optimized interface 