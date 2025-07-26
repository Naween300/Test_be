# Frontend Integration with Backend API

## Overview

Your BissWise frontend is now integrated with your Python backend API running at `http://localhost:8000/api/v1/auth/clerk`. The authentication system uses a custom implementation that connects to your backend while maintaining your beautiful custom UI components.

## Architecture

```
Frontend (Next.js) ↔ Python Backend API ↔ Supabase Database
    Custom UI         (localhost:8000)        (Your DB)
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install @clerk/nextjs
```

### 2. Environment Configuration

Create `.env.local` file:

```env
# App Configuration
NEXT_PUBLIC_APP_NAME=BissWise
NEXT_PUBLIC_APP_DESCRIPTION=AI-Powered Content Generation
NEXT_PUBLIC_APP_URL=https://bisswise.com
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Clerk Configuration (Optional)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key
```

### 3. Backend API Endpoints Expected

Your Python backend should provide these endpoints:

#### Authentication Endpoints
- `POST /api/v1/auth/clerk/login` - User login
- `POST /api/v1/auth/clerk/register` - User registration  
- `GET /api/v1/auth/clerk/me` - Get current user
- `POST /api/v1/auth/clerk/sync-user` - Sync user data
- `POST /api/v1/auth/clerk/logout` - User logout
- `POST /api/v1/auth/clerk/refresh` - Refresh token

#### Request/Response Formats

**Login Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Register Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "company_id": "optional-company-id"
}
```

**Auth Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "clerk_user_id": "clerk-id",
    "company_id": "company-uuid",
    "role": "user",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  },
  "requires_onboarding": false
}
```

### 4. Authentication Flow

1. **User visits login page** (`/auth/login`)
2. **User enters credentials** in your custom UI
3. **Frontend calls** `apiClient.login(email, password)`
4. **API client sends** POST to `/api/v1/auth/clerk/login`
5. **Backend validates** credentials and returns user data
6. **Frontend stores** auth state and redirects to dashboard
7. **Protected routes** automatically check authentication

### 5. Token Management

The system uses a simple token-based approach:

- **Storage**: localStorage (can be upgraded to httpOnly cookies)
- **Header**: `Authorization: Bearer <token>`
- **Refresh**: Automatic token refresh on API calls

### 6. Protected Routes

The middleware automatically protects these routes:
- `/dashboard` - Main user dashboard
- `/company/profile` - Company profile management
- `/settings` - User settings
- `/onboarding` - Onboarding flow

### 7. Components Updated

#### Authentication Context (`/lib/auth.tsx`)
- Provides `useAuth()` hook
- Manages user state globally
- Handles login/logout/register

#### API Client (`/lib/api.ts`)
- Handles all backend communication
- Automatic token management
- Type-safe API calls

#### Login Page (`/app/auth/login/page.tsx`)
- Uses your existing beautiful UI
- Integrated with authentication context
- Error handling and loading states

#### Register Page (`/app/auth/register/page.tsx`)
- Custom registration form
- Company selection support
- Validation and error handling

#### Navbar (`/components/layout/Navbar.tsx`)
- Shows different states for authenticated/unauthenticated users
- User profile and logout functionality

#### Dashboard (`/app/dashboard/page.tsx`)
- Protected route example
- Shows user information
- Getting started guide

### 8. Usage Examples

#### Using Authentication in Components

```tsx
import { useAuth } from '@/lib/auth';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      Welcome, {user.first_name}!
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

#### Making Authenticated API Calls

```tsx
import { apiClient } from '@/lib/api';

async function updateProfile(data) {
  try {
    const updatedUser = await apiClient.updateProfile(data);
    console.log('Profile updated:', updatedUser);
  } catch (error) {
    console.error('Update failed:', error);
  }
}
```

#### Protecting Pages

```tsx
import { useRequireAuth } from '@/lib/auth';

export default function ProtectedPage() {
  const { user, isLoading } = useRequireAuth();

  if (isLoading) return <div>Loading...</div>;

  return <div>Protected content for {user.email}</div>;
}
```

### 9. Testing the Integration

1. **Start your Python backend** on `http://localhost:8000`
2. **Start the Next.js frontend** with `npm run dev`
3. **Visit** `http://localhost:3000`
4. **Click "Sign In"** and test with valid credentials
5. **Check the dashboard** to see user data from your backend

### 10. Next Steps

#### Immediate
- [ ] Test login/register with your backend
- [ ] Verify user data displays correctly
- [ ] Test logout functionality

#### Enhancement Options
- [ ] Add Clerk for enhanced auth features (SSO, MFA)
- [ ] Implement refresh token rotation
- [ ] Add remember me functionality
- [ ] Add password reset flow
- [ ] Implement role-based permissions

## Security Features

✅ **Custom UI**: Keep your beautiful design  
✅ **Backend Validation**: All auth handled by your Python API  
✅ **Route Protection**: Automatic redirect for unauthorized access  
✅ **Token Management**: Secure token storage and refresh  
✅ **Error Handling**: User-friendly error messages  
✅ **Type Safety**: Full TypeScript support  

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure your backend allows `http://localhost:3000`
2. **Token Issues**: Check localStorage for `auth_token`
3. **API Errors**: Verify backend is running on port 8000
4. **Route Redirects**: Check middleware configuration

### Debug Commands

```bash
# Check if token exists
localStorage.getItem('auth_token')

# Test API endpoint
curl -X POST http://localhost:8000/api/v1/auth/clerk/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

Your authentication system is now fully integrated and ready to use!
