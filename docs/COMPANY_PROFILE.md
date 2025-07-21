# Company Profile Page

## Overview

The Company Profile page (`/company/profile`) is the main dashboard where users land after completing onboarding or logging in. It provides a comprehensive view of company data and social media management tools.

## Features

### 1. Company Overview
- **Company Information**: Display company name, industry, business type, location, and team size
- **Quick Stats**: Shows key metrics like posts published, total engagement, team members, and goal progress
- **Company Avatar**: Displays company logo or initials fallback

### 2. Multi-Company Support
- **Company Selector**: Dropdown menu to switch between multiple companies
- **Role-based Access**: Shows user role for each company (Owner, Admin, Member)
- **Active Status**: Indicates which company is currently active

### 3. Navigation Tabs

#### Profile Tab
- **Company Details**: Industry, business type, founded date, team size
- **Contact Information**: Website, phone, email
- **Goals & Strategy**: Primary goals, target audience, content topics
- **Analytics Overview**: Followers, posts, engagement metrics with growth indicators

#### Create Posts Tab
- **Post Creation Form**: Multi-platform content creation
- **Platform Selection**: LinkedIn, Facebook, Instagram, Twitter
- **Post Types**: Text, image, video, link posts
- **Scheduling**: Option to schedule posts for later
- **Character Limits**: Twitter-compatible character counting
- **Recent Posts**: List of created posts with status and engagement

#### Calendar Tab
- **Content Calendar**: Schedule and manage content timeline
- **Event Types**: Meetings, posts, client interactions
- **Date/Time Management**: Visual calendar interface
- **Attendee Management**: Track meeting participants

#### Team Tab
- **Team Members**: List all team members with roles
- **Online Status**: Real-time status indicators
- **Contact Information**: Email addresses for team members
- **Role Management**: Owner, Admin, Member roles

## Technical Implementation

### Components Used
- `CompanySelector`: Dropdown for switching between companies
- `CreatePostForm`: Form for creating new social media posts
- `ThemeToggle`: Dark/light mode switching
- Various UI components from shadcn/ui

### State Management
- Company switching with `currentCompanyId` state
- Post creation with `showCreatePost` and `posts` state
- Tab navigation with `activeTab` state

### Mock Data
Currently uses mock data for demonstration:
- Company information
- Team members
- Recent posts
- Calendar events

## Future Enhancements

1. **Real API Integration**: Replace mock data with actual API calls
2. **Real-time Updates**: WebSocket integration for live data
3. **Advanced Analytics**: Detailed performance metrics and charts
4. **Team Collaboration**: Real-time team activity and messaging
5. **Content Templates**: Pre-built post templates
6. **Automation Rules**: Automated posting based on triggers
7. **Integration APIs**: Connect with actual social media platforms

## File Structure

```
app/company/profile/
├── page.tsx                 # Main company profile page
components/
├── CompanySelector.tsx      # Company switching dropdown
├── CreatePostForm.tsx       # Post creation form
└── onboarding/             # Onboarding components
```

## Usage

1. **After Onboarding**: Users are automatically redirected to `/company/profile`
2. **After Login**: Users land on their active company's profile page
3. **Company Switching**: Use the company selector to switch between companies
4. **Content Creation**: Navigate to "Create Posts" tab to create new content
5. **Team Management**: Use "Team" tab to manage team members and roles

## Styling

The page uses:
- **Theme-aware styling**: Compatible with light/dark modes
- **Responsive design**: Works on desktop and mobile devices
- **Consistent spacing**: Uses Tailwind CSS utility classes
- **Professional appearance**: Clean, modern UI with proper hierarchy 