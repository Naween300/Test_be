# BissWise Authentication Implementation Guide

## Architecture Overview (Secure Backend-Integrated)

```
Frontend (Next.js) ↔ Python Backend (FastAPI + Clerk SDK) ↔ Supabase
    Custom UI              JWT Validation              Database
```

## Phase 1: Backend Setup (Python FastAPI + Clerk)

### 1.1 Python Backend Structure
```
bisswise-backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── auth/
│   │   ├── __init__.py
│   │   ├── clerk_auth.py
│   │   └── middleware.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   └── company.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── users.py
│   │   └── companies.py
│   └── database/
│       ├── __init__.py
│       └── supabase.py
├── requirements.txt
└── .env
```

### 1.2 Requirements (requirements.txt)
```txt
fastapi==0.104.1
uvicorn==0.24.0
clerk-backend-api==1.0.0
supabase==2.0.0
pydantic==2.5.0
python-jose[cryptography]==3.3.0
python-multipart==0.0.6
python-dotenv==1.0.0
httpx==0.25.2
```

### 1.3 Environment Variables (.env)
```env
# Clerk Configuration
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key
CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
CLERK_JWT_VERIFICATION_KEY=your_jwt_verification_key

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_supabase_service_key

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
ENVIRONMENT=development
```

### 1.4 Clerk Authentication Helper (app/auth/clerk_auth.py)
```python
import os
from typing import Optional, Dict, Any
from clerk_backend_api import Clerk
from clerk_backend_api.models import User
from fastapi import HTTPException, status
import jwt

class ClerkAuth:
    def __init__(self):
        self.clerk = Clerk(bearer_auth=os.getenv("CLERK_SECRET_KEY"))
        self.jwt_key = os.getenv("CLERK_JWT_VERIFICATION_KEY")
    
    async def verify_token(self, token: str) -> Dict[str, Any]:
        """Verify JWT token from frontend"""
        try:
            # Verify JWT signature
            payload = jwt.decode(
                token, 
                self.jwt_key, 
                algorithms=["RS256"],
                audience="your-app-audience"
            )
            return payload
        except jwt.InvalidTokenError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token"
            )
    
    async def get_user(self, user_id: str) -> User:
        """Get user details from Clerk"""
        try:
            user = self.clerk.users.get(user_id)
            return user
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User not found: {str(e)}"
            )
    
    async def create_user(self, email: str, password: str, 
                         first_name: str, last_name: str) -> User:
        """Create user in Clerk"""
        try:
            user = self.clerk.users.create(
                email_address=[email],
                password=password,
                first_name=first_name,
                last_name=last_name
            )
            return user
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to create user: {str(e)}"
            )

clerk_auth = ClerkAuth()
```

### 1.5 Authentication Middleware (app/auth/middleware.py)
```python
from fastapi import Request, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .clerk_auth import clerk_auth
from typing import Dict, Any

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> Dict[str, Any]:
    """Middleware to extract and verify current user from JWT"""
    token = credentials.credentials
    payload = await clerk_auth.verify_token(token)
    
    # Extract user information from JWT payload
    user_data = {
        "id": payload.get("sub"),
        "email": payload.get("email"),
        "first_name": payload.get("given_name"),
        "last_name": payload.get("family_name"),
        "clerk_user_id": payload.get("sub")
    }
    
    return user_data

async def get_optional_user(
    request: Request
) -> Dict[str, Any] | None:
    """Optional authentication - returns None if not authenticated"""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
    
    try:
        token = auth_header.split(" ")[1]
        payload = await clerk_auth.verify_token(token)
        return {
            "id": payload.get("sub"),
            "email": payload.get("email"),
            "clerk_user_id": payload.get("sub")
        }
    except:
        return None
```

### 1.6 Supabase Database Helper (app/database/supabase.py)
```python
import os
from supabase import create_client, Client
from typing import Dict, Any, List, Optional

class SupabaseDB:
    def __init__(self):
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_SERVICE_KEY")
        self.supabase: Client = create_client(url, key)
    
    async def create_user(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create user in Supabase after Clerk registration"""
        try:
            result = self.supabase.table("users").insert(user_data).execute()
            return result.data[0] if result.data else None
        except Exception as e:
            raise Exception(f"Failed to create user in database: {str(e)}")
    
    async def get_user_by_clerk_id(self, clerk_id: str) -> Optional[Dict[str, Any]]:
        """Get user by Clerk ID"""
        try:
            result = self.supabase.table("users").select("*").eq("clerk_user_id", clerk_id).execute()
            return result.data[0] if result.data else None
        except Exception as e:
            raise Exception(f"Failed to get user: {str(e)}")
    
    async def update_user(self, clerk_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        """Update user data"""
        try:
            result = self.supabase.table("users").update(updates).eq("clerk_user_id", clerk_id).execute()
            return result.data[0] if result.data else None
        except Exception as e:
            raise Exception(f"Failed to update user: {str(e)}")
    
    async def create_company(self, company_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create company"""
        try:
            result = self.supabase.table("companies").insert(company_data).execute()
            return result.data[0] if result.data else None
        except Exception as e:
            raise Exception(f"Failed to create company: {str(e)}")

db = SupabaseDB()
```

### 1.7 Main FastAPI App (app/main.py)
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import auth, users, companies

app = FastAPI(title="BissWise API", version="1.0.0")

# CORS configuration for your Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-domain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(companies.router, prefix="/api/companies", tags=["Companies"])

@app.get("/")
async def root():
    return {"message": "BissWise API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
```

### 1.8 Authentication API Routes (app/api/auth.py)
```python
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr
from ..auth.clerk_auth import clerk_auth
from ..auth.middleware import get_current_user
from ..database.supabase import db
from typing import Dict, Any

router = APIRouter()

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    company_id: str | None = None

class LoginResponse(BaseModel):
    message: str
    user: Dict[str, Any]
    requires_onboarding: bool

@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    """Handle login - verification happens on frontend with Clerk"""
    # Note: Actual login happens on frontend with Clerk
    # This endpoint can be used for additional business logic
    return {
        "message": "Login successful",
        "user": {},
        "requires_onboarding": False
    }

@router.post("/register", response_model=LoginResponse)
async def register(request: RegisterRequest):
    """Create user in Clerk and sync to Supabase"""
    try:
        # Create user in Clerk
        clerk_user = await clerk_auth.create_user(
            email=request.email,
            password=request.password,
            first_name=request.first_name,
            last_name=request.last_name
        )
        
        # Create user record in Supabase
        user_data = {
            "clerk_user_id": clerk_user.id,
            "email": request.email,
            "first_name": request.first_name,
            "last_name": request.last_name,
            "company_id": request.company_id,
            "role": "user",
            "is_active": True
        }
        
        db_user = await db.create_user(user_data)
        
        return {
            "message": "Registration successful",
            "user": db_user,
            "requires_onboarding": not request.company_id
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.get("/me")
async def get_current_user_profile(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get current user profile"""
    try:
        # Get user from database
        db_user = await db.get_user_by_clerk_id(current_user["clerk_user_id"])
        if not db_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User profile not found"
            )
        
        return db_user
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/sync-user")
async def sync_user_from_clerk(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Sync user data from Clerk to Supabase (for existing Clerk users)"""
    try:
        # Check if user exists in our database
        db_user = await db.get_user_by_clerk_id(current_user["clerk_user_id"])
        
        if not db_user:
            # Create user in our database
            user_data = {
                "clerk_user_id": current_user["clerk_user_id"],
                "email": current_user["email"],
                "first_name": current_user["first_name"],
                "last_name": current_user["last_name"],
                "role": "user",
                "is_active": True
            }
            db_user = await db.create_user(user_data)
        
        return {
            "message": "User synced successfully",
            "user": db_user
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
```

## Phase 2: Frontend Integration (Keep Your Custom UI)

### 2.1 Install Clerk Frontend SDK
```bash
npm install @clerk/nextjs
```

### 2.2 Update Environment Variables (.env.local)
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### 2.3 Clerk Provider Setup (app/layout.tsx)
```tsx
import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import { ThemeProvider } from '@/components/theme';
import { config } from '@/lib/config';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: `${config.app.name} - ${config.app.description}`,
  description: 'Transform your business presence with intelligent content generation, competitive insights, and data-driven strategies.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
```

### 2.4 API Client Helper (lib/api.ts)
```typescript
import { auth } from '@clerk/nextjs';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private async getAuthHeaders() {
    const { getToken } = auth();
    const token = await getToken();
    
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const headers = await this.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Authentication methods
  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyId?: string;
  }) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  async syncUser() {
    return this.request('/auth/sync-user', {
      method: 'POST',
    });
  }

  // User methods
  async updateProfile(data: any) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Company methods
  async createCompany(data: any) {
    return this.request('/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();
```

### 2.5 Updated Login Page (Keep Your Custom UI)
```tsx
'use client';

import { useState } from 'react';
import { useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Sparkles, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';
import { apiClient } from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { signIn, setActive } = useSignIn();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;

    setIsLoading(true);
    setError('');

    try {
      // Sign in with Clerk
      const result = await signIn.create({
        identifier: email,
        password: password,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        
        // Sync user with backend
        try {
          await apiClient.syncUser();
        } catch (syncError) {
          console.warn('Failed to sync user:', syncError);
          // Continue anyway - user is authenticated
        }

        // Redirect to dashboard or onboarding
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back to Home */}
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to home
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
            <CardDescription>
              Sign in to your {config.app.name} account
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <div className="relative mt-2">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <div className="relative mt-2">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-sm">
                  <input type="checkbox" className="rounded" />
                  <span>Remember me</span>
                </label>
                <Link href="/auth/forgot-password" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full"
                size="lg"
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <div className="relative">
              <Separator />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-background px-2 text-muted-foreground text-sm">or</span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-muted-foreground text-sm mb-4">
                Don't have an account?
              </p>
              <div className="space-y-2">
                <Link href="/auth/register">
                  <Button variant="outline" className="w-full">
                    Create user account
                  </Button>
                </Link>
                <Link href="/onboarding">
                  <Button variant="outline" className="w-full">
                    Company setup
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

## Phase 3: Database Schema Updates

### 3.1 Updated Supabase Schema (for Clerk integration)
```sql
-- Update users table to include Clerk ID
ALTER TABLE users ADD COLUMN clerk_user_id TEXT UNIQUE;
ALTER TABLE users ADD COLUMN created_via TEXT DEFAULT 'registration';

-- Update RLS policies to use Clerk ID
DROP POLICY IF EXISTS "Users can read their own data" ON users;
CREATE POLICY "Users can read their own data"
  ON users FOR SELECT
  TO authenticated
  USING (clerk_user_id = auth.jwt() ->> 'sub');

-- Function to get current user ID from Clerk JWT
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS TEXT AS $$
BEGIN
  RETURN auth.jwt() ->> 'sub';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Phase 4: Protected Routes

### 4.1 Route Protection Middleware (middleware.ts)
```typescript
import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: ["/", "/auth/login", "/auth/register"],
  ignoredRoutes: ["/api/health"]
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
```

## Benefits of This Approach

✅ **Maximum Security**: JWT validation happens server-side  
✅ **Custom UI**: Keep all your beautiful components  
✅ **Full Control**: Complete control over auth flows  
✅ **Scalable**: Easy to add features like SSO, MFA  
✅ **Audit Trail**: Complete logging in your backend  
✅ **Business Logic**: Auth decisions in your backend  

## Next Steps

1. **Set up Python backend** with the provided code
2. **Install Clerk** in your Next.js app
3. **Update your login/register** components
4. **Test the integration**
5. **Add protected routes**

This gives you the security of backend validation while keeping your custom UI components!
