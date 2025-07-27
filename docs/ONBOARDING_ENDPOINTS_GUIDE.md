# BissWise Onboarding & Company Management API Endpoints

## Overview
This document provides a comprehensive guide for all API endpoints required to handle the complete company onboarding process, including data submission, retrieval, and management operations.

## Authentication
All endpoints require Bearer token authentication:
```
Authorization: Bearer <jwt_token>
```

---

## 1. Company Onboarding Endpoints

### POST /companies/onboarding
**Purpose**: Submit complete onboarding data and create company profile

**Request Body Structure:**
```json
{
  "step1": {
    "businessType": "products" | "services" | "both",
    "industry": "string", // From predefined list
    "businessName": "string",
    "locationType": "physical" | "online" | "both",
    "location": "string" // Optional, required if locationType includes 'physical'
  },
  "step2": {
    // Product-related fields (if businessType includes 'products')
    "selectedProductTypes": ["physical", "digital", "software", "educational", "creative", "food", "fashion", "home"],
    "selectedProductChannels": ["store", "online", "mobile", "marketplace", "direct", "wholesale"],
    "productFrequency": "once" | "repeat" | "bulk" | "seasonal" | "subscription",
    "productPriceRange": "under25" | "25-100" | "100-500" | "500plus" | "varies",
    
    // Service-related fields (if businessType includes 'services')
    "selectedServiceTypes": ["consulting", "technical", "creative", "education", "healthcare", "professional", "home", "digital"],
    "selectedServiceDelivery": ["inperson", "virtual", "phone", "video", "mobile", "location"],
    "serviceEngagementType": "project" | "retainer" | "package" | "hourly" | "custom" | "subscription",
    "servicePriceRange": "under500" | "500-2500" | "2500-10000" | "10000plus" | "varies",
    
    // Both products and services
    "primaryFocus": [number], // 0-100 slider value
    "connectionType": "services-support-products" | "products-support-services" | "separate" | "bundled" | "custom-products"
  },
  "step3": {
    "customerType": "consumers" | "businesses" | "both",
    "selectedIdealCustomers": ["business-owners", "startups", "professionals", "consumers", "enterprises"],
    "customerChallenge": "string", // Main challenge customers face
    "competitors": [
      {
        "platform": "facebook" | "instagram" | "linkedin" | "twitter",
        "url": "string",
        "description": "string"
      }
    ],
    "selectedContentTopics": ["tips", "trends", "growth", "problems", "news", "behind-scenes", "testimonials"]
  },
  "step4": {
    "goalRankings": [
      {
        "value": "string",
        "label": "string",
        "emoji": "string"
      }
    ],
    "mainGoal": "grow-customers" | "brand-awareness" | "engagement" | "leads" | "sales",
    "selectedPersonality": ["professional", "innovative", "trustworthy", "friendly", "authoritative", "creative"],
    "selectedDifferentiators": ["technology", "quality", "experience", "price", "service", "innovation"]
  },
  "step5": {
    "primaryColor": "string", // Hex color code
    "secondaryColor": "string", // Hex color code
    "website": "string", // URL
    "phone": "string",
    "socialHandles": "string", // @username format
    "socialActivity": {
      "facebook": number, // 0-3 activity level
      "instagram": number,
      "linkedin": number,
      "twitter": number
    }
  },
  "step6": {
    "teamSize": "solo" | "small" | "medium" | "large",
    "businessAge": "new" | "early" | "established" | "mature",
    "projectTimeline": "same-day" | "week" | "month" | "quarter" | "long" | "ongoing",
    "budget": number, // 0-100 slider value
    "resultsTimeline": "quick" | "steady" | "longterm"
  }
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "uuid",
      "name": "string",
      "industry": "string",
      "businessType": "string",
      "onboardingData": {
        "businessClassification": { /* step1 data */ },
        "offeringDetails": { /* step2 data */ },
        "marketIntelligence": { /* step3 data */ },
        "goalsBrandIdentity": { /* step4 data */ },
        "brandSetup": { /* step5 data */ },
        "optimizationSettings": { /* step6 data */ }
      },
      "brandConfig": {
        "primaryColor": "string",
        "secondaryColor": "string",
        "logoUrl": "string"
      },
      "isOnboardingComplete": true,
      "createdAt": "ISO 8601",
      "updatedAt": "ISO 8601"
    },
    "aiStrategy": {
      "contentPersona": "string",
      "targetAudience": "string",
      "contentTopics": ["string"],
      "postingFrequency": "string",
      "optimalTimes": ["string"]
    },
    "user": {
      "id": "uuid",
      "role": "owner",
      "companyId": "uuid"
    }
  }
}
```

**Error Responses:**
```json
// 400 - Validation Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid onboarding data",
    "details": [
      {
        "step": "step1",
        "field": "businessName",
        "message": "Business name is required"
      }
    ]
  }
}

// 409 - Company Already Exists
{
  "success": false,
  "error": {
    "code": "COMPANY_EXISTS",
    "message": "User already has a company"
  }
}
```

---

## 2. Company Data Retrieval Endpoints

### GET /companies/:id
**Purpose**: Get complete company information including onboarding data

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "uuid",
      "name": "string",
      "industry": "string",
      "businessType": "string",
      "location": "string",
      "website": "string",
      "phone": "string",
      "email": "string",
      "description": "string",
      "logoUrl": "string",
      "onboardingData": {
        "businessClassification": { /* complete step1 data */ },
        "offeringDetails": { /* complete step2 data */ },
        "marketIntelligence": { /* complete step3 data */ },
        "goalsBrandIdentity": { /* complete step4 data */ },
        "brandSetup": { /* complete step5 data */ },
        "optimizationSettings": { /* complete step6 data */ }
      },
      "brandConfig": {
        "primaryColor": "string",
        "secondaryColor": "string",
        "logoUrl": "string"
      },
      "aiStrategy": {
        "contentPersona": "string",
        "targetAudience": "string",
        "contentTopics": ["string"],
        "postingFrequency": "string",
        "optimalTimes": ["string"]
      },
      "isOnboardingComplete": boolean,
      "isActive": boolean,
      "subscriptionTier": "free" | "pro" | "enterprise",
      "createdAt": "ISO 8601",
      "updatedAt": "ISO 8601"
    }
  }
}
```

### GET /companies/:id/profile
**Purpose**: Get company profile with analytics and team data

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "uuid",
      "name": "string",
      "industry": "string",
      "businessType": "string",
      "description": "string",
      "logoUrl": "string",
      "website": "string",
      "phone": "string",
      "email": "string",
      "location": "string",
      "founded": "string",
      "teamSize": "string",
      "primaryColor": "string",
      "secondaryColor": "string",
      "socialHandles": "string",
      "goals": ["string"],
      "targetAudience": ["string"],
      "contentTopics": ["string"],
      "monthlyBudget": "string",
      "resultsTimeline": "string",
      "socialActivity": {
        "facebook": number,
        "instagram": number,
        "linkedin": number,
        "twitter": number
      }
    },
    "analytics": {
      "overview": {
        "totalFollowers": number,
        "totalPosts": number,
        "totalEngagement": number,
        "engagementRate": number,
        "teamMembers": number,
        "goalProgress": number
      },
      "monthlyStats": {
        "postsThisMonth": number,
        "engagementThisMonth": number,
        "followerGrowth": number,
        "engagementGrowth": number
      },
      "platformBreakdown": {
        "linkedin": {
          "followers": number,
          "posts": number,
          "engagement": number,
          "engagementRate": number
        },
        "facebook": { /* same structure */ },
        "instagram": { /* same structure */ },
        "twitter": { /* same structure */ }
      }
    },
    "team": {
      "members": [
        {
          "id": "uuid",
          "name": "string",
          "role": "string",
          "email": "string",
          "avatarUrl": "string",
          "status": "online" | "offline",
          "lastActive": "ISO 8601",
          "permissions": ["string"]
        }
      ],
      "roles": {
        "owner": number,
        "admin": number,
        "editor": number,
        "user": number
      }
    }
  }
}
```

### GET /users/companies
**Purpose**: Get all companies associated with current user

**Response (200):**
```json
{
  "success": true,
  "data": {
    "companies": [
      {
        "id": "uuid",
        "name": "string",
        "industry": "string",
        "logoUrl": "string",
        "isActive": boolean,
        "role": "owner" | "admin" | "editor" | "user",
        "userCount": number,
        "postsCount": number,
        "isOnboardingComplete": boolean
      }
    ],
    "activeCompanyId": "uuid"
  }
}
```

---

## 3. Company Data Update Endpoints

### PUT /companies/:id
**Purpose**: Update company profile information

**Request Body:**
```json
{
  "name": "string", // Optional
  "industry": "string", // Optional
  "businessType": "string", // Optional
  "website": "string", // Optional
  "phone": "string", // Optional
  "email": "string", // Optional
  "location": "string", // Optional
  "description": "string", // Optional
  "logoUrl": "string", // Optional
  "primaryColor": "string", // Optional
  "secondaryColor": "string" // Optional
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "uuid",
      "name": "string",
      // ... all updated fields
      "updatedAt": "ISO 8601"
    }
  }
}
```

### PUT /companies/:id/onboarding
**Purpose**: Update specific onboarding step data

**Request Body:**
```json
{
  "step": "step1" | "step2" | "step3" | "step4" | "step5" | "step6",
  "data": {
    // Step-specific data structure as defined in onboarding flow
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "uuid",
      "onboardingData": {
        // Updated onboarding data
      },
      "updatedAt": "ISO 8601"
    },
    "aiStrategy": {
      // Regenerated AI strategy if applicable
    }
  }
}
```

### PATCH /companies/:id/brand-config
**Purpose**: Update brand configuration (colors, logo, etc.)

**Request Body:**
```json
{
  "primaryColor": "string", // Optional
  "secondaryColor": "string", // Optional
  "logoUrl": "string", // Optional
  "website": "string", // Optional
  "phone": "string", // Optional
  "socialHandles": "string" // Optional
}
```

---

## 4. Company Management Endpoints

### POST /users/companies/:id/switch
**Purpose**: Switch to different company context

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Successfully switched to [Company Name]",
    "company": {
      "id": "uuid",
      "name": "string",
      "role": "string"
    }
  }
}
```

### DELETE /companies/:id
**Purpose**: Delete company (owner only)

**Response (200):**
```json
{
  "success": true,
  "message": "Company deleted successfully"
}
```

---

## 5. Onboarding Progress Endpoints

### GET /companies/:id/onboarding/progress
**Purpose**: Get onboarding completion status

**Response (200):**
```json
{
  "success": true,
  "data": {
    "isComplete": boolean,
    "completedSteps": ["step1", "step2", "step3"],
    "currentStep": "step4",
    "totalSteps": 6,
    "progressPercentage": 50
  }
}
```

### POST /companies/:id/onboarding/complete
**Purpose**: Mark onboarding as complete and generate AI strategy

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "uuid",
      "isOnboardingComplete": true,
      "updatedAt": "ISO 8601"
    },
    "aiStrategy": {
      "contentPersona": "string",
      "targetAudience": "string",
      "contentTopics": ["string"],
      "postingFrequency": "string",
      "optimalTimes": ["string"]
    },
    "redirectUrl": "/company/profile"
  }
}
```

---

## 6. Data Validation & Helper Endpoints

### GET /onboarding/options
**Purpose**: Get all available options for dropdowns and selections

**Response (200):**
```json
{
  "success": true,
  "data": {
    "industries": [
      { "value": "tech", "label": "Tech/Software", "emoji": "💻" }
    ],
    "businessTypes": [
      { "value": "products", "label": "Products", "description": "Physical/digital items customers buy" }
    ],
    "productTypes": [
      { "value": "physical", "label": "Physical goods", "emoji": "📦" }
    ],
    "serviceTypes": [
      { "value": "consulting", "label": "Consulting/Advisory", "emoji": "🤝" }
    ],
    "customerTypes": [
      { "value": "business-owners", "label": "Business owners", "emoji": "💼" }
    ],
    "contentTopics": [
      { "value": "tips", "label": "Tips & tutorials", "emoji": "💡" }
    ],
    "personalities": [
      { "value": "professional", "label": "Professional", "emoji": "💼" }
    ],
    "differentiators": [
      { "value": "technology", "label": "Technology", "emoji": "💻" }
    ]
  }
}
```

### POST /onboarding/validate
**Purpose**: Validate onboarding step data before submission

**Request Body:**
```json
{
  "step": "step1" | "step2" | "step3" | "step4" | "step5" | "step6",
  "data": {
    // Step-specific data
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "valid": boolean,
  "errors": [
    {
      "field": "string",
      "message": "string"
    }
  ]
}
```

---

## 7. Error Handling

### Common Error Codes:
- `VALIDATION_ERROR` (400): Invalid request data
- `UNAUTHORIZED` (401): Missing or invalid authentication
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Company not found
- `COMPANY_EXISTS` (409): User already has a company
- `ONBOARDING_INCOMPLETE` (422): Cannot perform action, onboarding not complete
- `INTERNAL_ERROR` (500): Server error

### Error Response Format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": [] // Optional array of specific field errors
  }
}
```

---

## 8. Frontend Integration Guide

### API Client Methods to Implement:

```typescript
// In lib/api.ts
class ApiClient {
  // Onboarding
  async submitOnboarding(data: OnboardingData): Promise<OnboardingResponse>
  async updateOnboardingStep(companyId: string, step: string, data: any): Promise<Company>
  async getOnboardingProgress(companyId: string): Promise<OnboardingProgress>
  async completeOnboarding(companyId: string): Promise<OnboardingCompletion>
  
  // Company Management
  async getCompany(companyId: string): Promise<Company>
  async getCompanyProfile(companyId: string): Promise<CompanyProfile>
  async updateCompany(companyId: string, data: Partial<Company>): Promise<Company>
  async updateBrandConfig(companyId: string, config: BrandConfig): Promise<Company>
  async deleteCompany(companyId: string): Promise<void>
  
  // Multi-company
  async getUserCompanies(): Promise<UserCompanies>
  async switchCompany(companyId: string): Promise<SwitchResponse>
  
  // Helpers
  async getOnboardingOptions(): Promise<OnboardingOptions>
  async validateOnboardingStep(step: string, data: any): Promise<ValidationResult>
}
```

### TypeScript Interfaces:

```typescript
interface OnboardingData {
  step1: BusinessClassification;
  step2: OfferingDetails;
  step3: MarketIntelligence;
  step4: GoalsBrandIdentity;
  step5: BrandSetup;
  step6: OptimizationSettings;
}

interface Company {
  id: string;
  name: string;
  industry: string;
  businessType: string;
  onboardingData: OnboardingData;
  brandConfig: BrandConfig;
  aiStrategy: AIStrategy;
  isOnboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}
```

---

## 9. Database Schema Requirements

Based on the API endpoints, ensure these database tables exist:

### companies table:
```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  business_type TEXT NOT NULL,
  location_type TEXT,
  location TEXT,
  onboarding_data JSONB DEFAULT '{}',
  primary_color TEXT DEFAULT '#2563eb',
  secondary_color TEXT DEFAULT '#3b82f6',
  logo_url TEXT,
  website TEXT,
  phone TEXT,
  email TEXT,
  social_handles TEXT,
  description TEXT,
  ai_strategy JSONB DEFAULT '{}',
  is_onboarding_complete BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  subscription_tier TEXT DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

This comprehensive API documentation provides all the endpoints needed to handle the complete onboarding flow, company management, and data operations for the BissWise platform.
