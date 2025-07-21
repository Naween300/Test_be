# BissWise - AI-Powered Content Generation Platform

A modern web application for AI-powered content generation and business intelligence.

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

- **AI-Powered Content Generation** - Generate intelligent content for your business
- **Business Intelligence** - Get insights and competitive analysis
- **User Management** - Secure authentication and user profiles
- **Company Onboarding** - Multi-step setup process for businesses
- **Responsive Design** - Works on desktop and mobile devices
- **Dark/Light Theme** - Toggle between themes

## Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Icons**: Lucide React
- **State Management**: React hooks
- **Authentication**: NextAuth.js (configurable)

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── components/        # App-specific components
│   ├── onboarding/        # Onboarding flow
│   └── layout.tsx         # Root layout
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   └── onboarding/       # Onboarding components
├── lib/                  # Utility functions and config
├── hooks/                # Custom React hooks
└── docs/                 # Documentation
```

## Customization

The application name and branding can be easily customized by setting the environment variables in your `.env.local` file. The configuration is centralized in `lib/config.ts` and used throughout the application. 