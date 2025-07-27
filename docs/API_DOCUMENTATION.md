# BissWise - Backend API Documentation

## Overview
This document outlines the complete backend API structure for BissWise, a social media posting platform with AI-based post suggestions.

## Base URL
```
https://api.bisswise.com/v1
```

## Authentication
All authenticated endpoints require Bearer token authentication:
```
Authorization: Bearer <jwt_token>
```

## API Endpoints

### 1. Authentication & User Management

#### POST /auth/register
Create a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe", 
  "email": "john@example.com",
  "password": "securePassword123",
  "companyId": "company_uuid"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_uuid",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "companyId": "company_uuid",
      "role": "user",
      "isActive": true,
      "createdAt": "2025-01-20T10:00:00Z",
      "updatedAt": "2025-01-20T10:00:00Z"
    },
    "token": "jwt_token_here",
    "expiresIn": 86400
  }
}
```

#### POST /auth/login
Authenticate user and return JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_uuid",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "companyId": "company_uuid",
      "company": {
        "id": "company_uuid",
        "name": "TechCorp Solutions",
        "industry": "tech"
      },
      "role": "user"
    },
    "token": "jwt_token_here",
    "expiresIn": 86400
  }
}
```

#### POST /auth/logout
Invalidate current JWT token.

**Response (200):**
```json
{
  "success": true,
  "message": "Successfully logged out"
}
```

#### GET /auth/me
Get current user information.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_uuid",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "companyId": "company_uuid",
      "company": {
        "id": "company_uuid",
        "name": "TechCorp Solutions",
        "industry": "tech",
        "logoUrl": "https://cdn.example.com/logo.png"
      },
      "role": "user",
      "permissions": ["read_posts", "create_posts", "edit_own_posts"]
    }
  }
}
```

### 2. Company Onboarding

#### POST /companies/onboarding
Create a new company through onboarding process.

**Request Body:**
```json
{
  "step1": {
    "businessType": "both",
    "industry": "tech",
    "businessName": "TechCorp Solutions",
    "locationType": "online",
    "location": null
  },
  "step2": {
    "selectedProductTypes": ["software", "digital"],
    "selectedProductChannels": ["online", "mobile"],
    "productFrequency": "subscription",
    "productPriceRange": "100-500",
    "selectedServiceTypes": ["consulting", "technical"],
    "selectedServiceDelivery": ["virtual", "video"],
    "serviceEngagementType": "retainer",
    "servicePriceRange": "2500-10000",
    "primaryFocus": [70],
    "connectionType": "services-support-products"
  },
  "step3": {
    "customerType": "both",
    "selectedIdealCustomers": ["business-owners", "startups", "professionals"],
    "customerChallenge": "technical",
    "competitors": [
      {
        "facebook": "https://facebook.com/competitor1",
        "description": "Main competitor in our space"
      }
    ],
    "selectedContentTopics": ["tips", "trends", "growth", "problems", "news"]
  },
  "step4": {
    "goalRankings": [
      {"value": "leads", "label": "Generate leads", "emoji": "🎯"},
      {"value": "brand-awareness", "label": "Brand awareness", "emoji": "📈"},
      {"value": "thought-leadership", "label": "Thought leadership", "emoji": "🧠"}
    ],
    "mainGoal": "grow-customers",
    "selectedPersonality": ["professional", "innovative", "trustworthy"],
    "selectedDifferentiators": ["technology", "quality", "experience"]
  },
  "step5": {
    "primaryColor": "#2563eb",
    "secondaryColor": "#3b82f6",
    "website": "https://techcorp.com",
    "phone": "+1-555-123-4567",
    "socialHandles": "@techcorp",
    "socialActivity": {
      "facebook": 1,
      "instagram": 2,
      "linkedin": 2
    }
  },
  "step6": {
    "teamSize": "medium",
    "businessAge": "established",
    "projectTimeline": "month",
    "budget": 75,
    "resultsTimeline": "steady"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "company_uuid",
      "name": "TechCorp Solutions",
      "industry": "tech",
      "businessType": "both",
      "onboardingData": {
        "businessClassification": { /* step1 data */ },
        "offeringDetails": { /* step2 data */ },
        "marketIntelligence": { /* step3 data */ },
        "goalsBrandIdentity": { /* step4 data */ },
        "brandSetup": { /* step5 data */ },
        "optimizationSettings": { /* step6 data */ }
      },
      "isOnboardingComplete": true,
      "createdAt": "2025-01-20T10:00:00Z",
      "updatedAt": "2025-01-20T10:00:00Z"
    },
    "aiStrategy": {
      "contentPersona": "professional, innovative, trustworthy",
      "targetAudience": "business owners, startups, professionals",
      "contentTopics": ["tips", "trends", "growth", "problems", "news"],
      "postingFrequency": "daily",
      "optimalTimes": ["09:00", "13:00", "17:00"]
    }
  }
}
```

#### GET /companies
List all companies (admin only).

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page (default: 20, max: 100)
- `search` (string): Search by company name
- `industry` (string): Filter by industry

**Response (200):**
```json
{
  "success": true,
  "data": {
    "companies": [
      {
        "id": "company_uuid",
        "name": "TechCorp Solutions",
        "industry": "tech",
        "businessType": "both",
        "isOnboardingComplete": true,
        "userCount": 5,
        "postsCount": 127,
        "createdAt": "2025-01-20T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "pages": 1
    }
  }
}
```

#### GET /companies/:id
Get company details.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "company_uuid",
      "name": "TechCorp Solutions",
      "industry": "tech",
      "businessType": "both",
      "onboardingData": { /* full onboarding data */ },
      "brandConfig": {
        "primaryColor": "#2563eb",
        "secondaryColor": "#3b82f6",
        "logoUrl": "https://cdn.example.com/logo.png"
      },
      "aiStrategy": { /* AI configuration */ },
      "analytics": {
        "totalPosts": 127,
        "totalEngagement": 5420,
        "averageEngagementRate": 4.2,
        "topPerformingPosts": 3
      },
      "createdAt": "2025-01-20T10:00:00Z",
      "updatedAt": "2025-01-20T10:00:00Z"
    }
  }
}
```

#### PUT /companies/:id
Update company profile information.

**Request Body:**
```json
{
  "name": "Updated Company Name",
  "industry": "tech",
  "businessType": "both",
  "website": "https://updated-website.com",
  "phone": "+1-555-987-6543",
  "email": "contact@updated-company.com",
  "location": "New York, NY",
  "description": "Updated company description",
  "logoUrl": "https://cdn.example.com/new-logo.png",
  "primaryColor": "#1e40af",
  "secondaryColor": "#3b82f6"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "company_uuid",
      "name": "Updated Company Name",
      "industry": "tech",
      "businessType": "both",
      "website": "https://updated-website.com",
      "phone": "+1-555-987-6543",
      "email": "contact@updated-company.com",
      "location": "New York, NY",
      "description": "Updated company description",
      "logoUrl": "https://cdn.example.com/new-logo.png",
      "primaryColor": "#1e40af",
      "secondaryColor": "#3b82f6",
      "updatedAt": "2025-01-20T10:00:00Z"
    }
  }
}
```

### 4. Company Profile & Analytics

#### GET /companies/:id/profile
Get comprehensive company profile with analytics and team data.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "company_uuid",
      "name": "TechCorp Solutions",
      "industry": "Technology",
      "businessType": "Services",
      "description": "Leading technology solutions provider specializing in digital transformation and cloud services.",
      "logoUrl": "https://cdn.example.com/logo.png",
      "website": "https://techcorp-solutions.com",
      "phone": "+1 (555) 123-4567",
      "email": "contact@techcorp-solutions.com",
      "location": "San Francisco, CA",
      "founded": "2020",
      "teamSize": "6-20 team members",
      "primaryColor": "#2563eb",
      "secondaryColor": "#3b82f6",
      "socialHandles": "@techcorp_solutions",
      "goals": ["Brand awareness", "Generate leads", "Build relationships"],
      "targetAudience": ["Business owners", "Marketing managers", "Large corporations"],
      "contentTopics": ["Tips & tutorials", "Industry news", "Success stories"],
      "monthlyBudget": "$500",
      "resultsTimeline": "Steady (3-6mo)",
      "socialActivity": {
        "facebook": 1,
        "instagram": 2,
        "linkedin": 2
      }
    },
    "analytics": {
      "overview": {
        "totalFollowers": 2400,
        "totalPosts": 156,
        "totalEngagement": 8200,
        "engagementRate": 5.3,
        "teamMembers": 4,
        "goalProgress": 85
      },
      "monthlyStats": {
        "postsThisMonth": 12,
        "engagementThisMonth": 1200,
        "followerGrowth": 12,
        "engagementGrowth": 15
      },
      "platformBreakdown": {
        "linkedin": {
          "followers": 1200,
          "posts": 89,
          "engagement": 4200,
          "engagementRate": 6.2
        },
        "facebook": {
          "followers": 800,
          "posts": 45,
          "engagement": 2800,
          "engagementRate": 4.8
        },
        "instagram": {
          "followers": 400,
          "posts": 22,
          "engagement": 1200,
          "engagementRate": 3.9
        }
      }
    },
    "team": {
      "members": [
        {
          "id": "user_uuid",
          "name": "Sarah Johnson",
          "role": "CEO & Founder",
          "email": "sarah@techcorp-solutions.com",
          "avatarUrl": "https://cdn.example.com/avatar1.jpg",
          "status": "online",
          "lastActive": "2025-01-20T10:00:00Z",
          "permissions": ["read_posts", "create_posts", "edit_posts", "delete_posts"]
        }
      ],
      "roles": {
        "owner": 1,
        "admin": 1,
        "editor": 1,
        "user": 1
      }
    },
    "recentPosts": [
      {
        "id": "post_uuid",
        "title": "5 Ways to Improve Your Digital Marketing Strategy",
        "platform": "LinkedIn",
        "status": "published",
        "date": "2025-01-15",
        "engagement": 234,
        "content": "Here are 5 proven strategies...",
        "hashtags": ["#Marketing", "#Strategy", "#Digital"]
      }
    ],
    "calendarEvents": [
      {
        "id": "event_uuid",
        "title": "Content Planning Meeting",
        "date": "2025-01-18",
        "time": "10:00 AM",
        "type": "meeting",
        "attendees": ["Sarah Johnson", "Mike Chen"],
        "description": "Weekly content planning session"
      }
    ]
  }
}
```

#### GET /users/companies
Get all companies associated with the current user.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "companies": [
      {
        "id": "company_uuid_1",
        "name": "TechCorp Solutions",
        "industry": "Technology",
        "logoUrl": "https://cdn.example.com/logo1.png",
        "isActive": true,
        "role": "Owner",
        "userCount": 4,
        "postsCount": 127
      },
      {
        "id": "company_uuid_2",
        "name": "GreenEarth Co",
        "industry": "Environmental",
        "logoUrl": "https://cdn.example.com/logo2.png",
        "isActive": false,
        "role": "Admin",
        "userCount": 8,
        "postsCount": 45
      }
    ],
    "activeCompanyId": "company_uuid_1"
  }
}
```

#### POST /users/companies/:id/switch
Switch to a different company context.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Successfully switched to TechCorp Solutions",
    "company": {
      "id": "company_uuid",
      "name": "TechCorp Solutions",
      "role": "Owner"
    }
  }
}
```

### 3. Onboarding Progress & Management

#### GET /companies/:id/onboarding/progress
Get onboarding completion status and current step.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "isComplete": false,
    "completedSteps": ["step1", "step2", "step3"],
    "currentStep": "step4",
    "totalSteps": 6,
    "progressPercentage": 50,
    "stepData": {
      "step1": {
        "businessType": "both",
        "industry": "tech",
        "businessName": "TechCorp Solutions",
        "locationType": "online",
        "location": null
      },
      "step2": { /* step2 data */ },
      "step3": { /* step3 data */ }
    }
  }
}
```

#### PUT /companies/:id/onboarding/:step
Update specific onboarding step data.

**URL Parameters:**
- `step`: "step1" | "step2" | "step3" | "step4" | "step5" | "step6"

**Request Body (varies by step):**
```json
{
  // Step 1 example
  "businessType": "both",
  "industry": "tech", 
  "businessName": "TechCorp Solutions",
  "locationType": "online",
  "location": null
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "company_uuid",
      "onboardingData": {
        "businessClassification": { /* updated step1 data */ },
        "offeringDetails": { /* existing step2 data */ },
        "marketIntelligence": { /* existing step3 data */ }
      },
      "updatedAt": "2025-01-20T10:00:00Z"
    },
    "progress": {
      "completedSteps": ["step1", "step2", "step3"],
      "currentStep": "step4",
      "progressPercentage": 50
    }
  }
}
```

#### POST /companies/:id/onboarding/complete
Mark onboarding as complete and generate AI strategy.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "id": "company_uuid",
      "isOnboardingComplete": true,
      "updatedAt": "2025-01-20T10:00:00Z"
    },
    "aiStrategy": {
      "contentPersona": "professional, innovative, trustworthy",
      "targetAudience": "business owners, startups, professionals",
      "contentTopics": ["tips", "trends", "growth", "problems", "news"],
      "postingFrequency": "daily",
      "optimalTimes": ["09:00", "13:00", "17:00"]
    },
    "redirectUrl": "/company/profile"
  }
}
```

#### GET /onboarding/options
Get all available options for onboarding dropdowns and selections.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "industries": [
      { "value": "restaurant", "label": "Restaurant/Food", "emoji": "🍽" },
      { "value": "retail", "label": "Retail/Store", "emoji": "🛍" },
      { "value": "healthcare", "label": "Healthcare", "emoji": "🏥" },
      { "value": "tech", "label": "Tech/Software", "emoji": "💻" },
      { "value": "professional", "label": "Professional Services", "emoji": "💼" },
      { "value": "creative", "label": "Creative/Design", "emoji": "🎨" },
      { "value": "construction", "label": "Construction/Home", "emoji": "🏗" },
      { "value": "finance", "label": "Finance/Insurance", "emoji": "💰" },
      { "value": "education", "label": "Education", "emoji": "📚" },
      { "value": "automotive", "label": "Automotive", "emoji": "🚗" },
      { "value": "manufacturing", "label": "Manufacturing", "emoji": "🏭" },
      { "value": "nonprofit", "label": "Non-profit", "emoji": "❤" },
      { "value": "travel", "label": "Travel/Tourism", "emoji": "✈" },
      { "value": "beauty", "label": "Beauty/Fashion", "emoji": "💄" },
      { "value": "entertainment", "label": "Entertainment", "emoji": "🎬" }
    ],
    "businessTypes": [
      { "value": "products", "label": "Products", "description": "Physical/digital items customers buy" },
      { "value": "services", "label": "Services", "description": "Work you do for customers" },
      { "value": "both", "label": "Both", "description": "Products and services combined" }
    ],
    "productTypes": [
      { "value": "physical", "label": "Physical goods", "emoji": "📦" },
      { "value": "digital", "label": "Digital products", "emoji": "💻" },
      { "value": "software", "label": "Software/Apps", "emoji": "📱" },
      { "value": "educational", "label": "Educational materials", "emoji": "📚" },
      { "value": "creative", "label": "Creative assets", "emoji": "🎨" },
      { "value": "food", "label": "Food/Beverages", "emoji": "🍽" },
      { "value": "fashion", "label": "Fashion/Apparel", "emoji": "👕" },
      { "value": "home", "label": "Home goods", "emoji": "🏠" }
    ],
    "serviceTypes": [
      { "value": "consulting", "label": "Consulting/Advisory", "emoji": "🤝" },
      { "value": "technical", "label": "Technical services", "emoji": "🔧" },
      { "value": "creative", "label": "Creative services", "emoji": "🎨" },
      { "value": "education", "label": "Education/Training", "emoji": "📚" },
      { "value": "healthcare", "label": "Healthcare services", "emoji": "🏥" },
      { "value": "professional", "label": "Professional services", "emoji": "💼" },
      { "value": "home", "label": "Home services", "emoji": "🏠" },
      { "value": "digital", "label": "Digital services", "emoji": "💻" }
    ],
    "customerTypes": [
      { "value": "business-owners", "label": "Business owners", "emoji": "💼" },
      { "value": "startups", "label": "Startups", "emoji": "🚀" },
      { "value": "professionals", "label": "Professionals", "emoji": "👔" },
      { "value": "consumers", "label": "Consumers", "emoji": "👥" },
      { "value": "enterprises", "label": "Large enterprises", "emoji": "🏢" }
    ],
    "contentTopics": [
      { "value": "tips", "label": "Tips & tutorials", "emoji": "💡" },
      { "value": "trends", "label": "Industry trends", "emoji": "📈" },
      { "value": "growth", "label": "Business growth", "emoji": "🚀" },
      { "value": "problems", "label": "Problem solving", "emoji": "🔧" },
      { "value": "news", "label": "Industry news", "emoji": "📰" },
      { "value": "behind-scenes", "label": "Behind the scenes", "emoji": "🎬" },
      { "value": "testimonials", "label": "Customer stories", "emoji": "💬" }
    ],
    "personalities": [
      { "value": "professional", "label": "Professional", "emoji": "💼" },
      { "value": "innovative", "label": "Innovative", "emoji": "💡" },
      { "value": "trustworthy", "label": "Trustworthy", "emoji": "🤝" },
      { "value": "friendly", "label": "Friendly", "emoji": "😊" },
      { "value": "authoritative", "label": "Authoritative", "emoji": "👑" },
      { "value": "creative", "label": "Creative", "emoji": "🎨" }
    ],
    "differentiators": [
      { "value": "technology", "label": "Technology", "emoji": "💻" },
      { "value": "quality", "label": "Quality", "emoji": "⭐" },
      { "value": "experience", "label": "Experience", "emoji": "🏆" },
      { "value": "price", "label": "Price", "emoji": "💰" },
      { "value": "service", "label": "Service", "emoji": "🤝" },
      { "value": "innovation", "label": "Innovation", "emoji": "💡" }
    ]
  }
}
```

#### POST /onboarding/validate
Validate onboarding step data before submission.

**Request Body:**
```json
{
  "step": "step1",
  "data": {
    "businessType": "both",
    "industry": "tech",
    "businessName": "TechCorp Solutions",
    "locationType": "online",
    "location": null
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "valid": true,
  "errors": []
}
```

**Response (400) - Validation Failed:**
```json
{
  "success": false,
  "valid": false,
  "errors": [
    {
      "field": "businessName",
      "message": "Business name is required"
    },
    {
      "field": "industry",
      "message": "Please select an industry"
    }
  ]
}
```

### 5. AI Content Generation

#### POST /ai/generate-post
Generate AI post suggestions based on company profile.

**Request Body:**
```json
{
  "type": "suggestion", // "suggestion" | "custom"
  "topic": "industry_trends", // optional for suggestions
  "customPrompt": "Create a post about our new feature", // required for custom type
  "platform": "facebook", // "facebook" | "instagram" | "linkedin" | "twitter"
  "contentStyle": "professional", // "professional" | "casual" | "promotional"
  "includeHashtags": true,
  "includeEmojis": true,
  "maxLength": 280 // optional, platform-specific defaults
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "id": "suggestion_uuid",
        "content": "🚀 The future of tech is here! Our latest AI-powered analytics platform is helping businesses increase engagement by 340%. Ready to transform your data strategy? #AI #Analytics #TechInnovation #BusinessGrowth",
        "hashtags": ["#AI", "#Analytics", "#TechInnovation", "#BusinessGrowth"],
        "platform": "facebook",
        "contentType": "promotional",
        "estimatedEngagement": {
          "likes": 45,
          "shares": 12,
          "comments": 8,
          "score": 85
        },
        "suggestions": {
          "bestTimeToPost": "2025-01-20T13:00:00Z",
          "audience": "business_owners",
          "tone": "professional_excited"
        },
        "generatedAt": "2025-01-20T10:00:00Z"
      },
      {
        "id": "suggestion_uuid_2",
        "content": "Behind the scenes at TechCorp! Our development team just shipped a feature that took 3 months of innovation. The power of collaboration and cutting-edge technology coming together. 💻✨ #BehindTheScenes #TeamWork #Innovation",
        "hashtags": ["#BehindTheScenes", "#TeamWork", "#Innovation"],
        "platform": "facebook",
        "contentType": "behind_scenes",
        "estimatedEngagement": {
          "likes": 38,
          "shares": 8,
          "comments": 15,
          "score": 78
        },
        "suggestions": {
          "bestTimeToPost": "2025-01-20T17:00:00Z",
          "audience": "general",
          "tone": "authentic_proud"
        },
        "generatedAt": "2025-01-20T10:00:00Z"
      }
    ],
    "competitorInsights": {
      "trending_topics": ["AI automation", "business efficiency", "data analytics"],
      "engagement_patterns": {
        "best_performing_content": "tutorial_posts",
        "optimal_posting_frequency": "daily",
        "top_hashtags": ["#AI", "#BusinessGrowth", "#TechTips"]
      }
    }
  }
}
```

#### POST /ai/analyze-competitor
Analyze competitor content and provide insights.

**Request Body:**
```json
{
  "competitorUrl": "https://facebook.com/competitor",
  "analysisType": "content_strategy", // "content_strategy" | "engagement_analysis" | "posting_frequency"
  "timeframe": "30_days" // "7_days" | "30_days" | "90_days"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "competitor": {
      "name": "Competitor Inc",
      "url": "https://facebook.com/competitor",
      "followers": 15420,
      "industry": "tech"
    },
    "analysis": {
      "posting_frequency": {
        "posts_per_week": 5.2,
        "most_active_days": ["Tuesday", "Thursday"],
        "optimal_times": ["10:00", "14:00", "18:00"]
      },
      "content_themes": [
        {
          "theme": "product_updates",
          "percentage": 35,
          "engagement_rate": 4.8
        },
        {
          "theme": "industry_insights",
          "percentage": 28,
          "engagement_rate": 6.2
        },
        {
          "theme": "behind_scenes",
          "percentage": 22,
          "engagement_rate": 3.4
        },
        {
          "theme": "user_generated_content",
          "percentage": 15,
          "engagement_rate": 7.1
        }
      ],
      "top_performing_posts": [
        {
          "content": "Just launched our new dashboard! Here's what changed...",
          "engagement": 342,
          "post_type": "product_update",
          "posted_at": "2025-01-15T14:00:00Z"
        }
      ],
      "hashtag_analysis": {
        "most_used": ["#TechNews", "#Innovation", "#ProductUpdate"],
        "highest_engagement": ["#BehindTheScenes", "#TechTips", "#UserStory"]
      }
    },
    "recommendations": [
      "Increase behind-the-scenes content for higher engagement",
      "Post during competitor's low-activity periods",
      "Use #BehindTheScenes and #TechTips hashtags for better reach"
    ],
    "analyzedAt": "2025-01-20T10:00:00Z"
  }
}
```

### 6. Posts Management

#### GET /posts
Get posts for the current user's company.

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page (default: 20)
- `status` (string): Filter by status ("draft" | "scheduled" | "published" | "failed")
- `platform` (string): Filter by platform
- `author` (string): Filter by author ID
- `startDate` (string): Filter from date (ISO 8601)
- `endDate` (string): Filter to date (ISO 8601)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": "post_uuid",
        "content": "🚀 Exciting news! Our AI-powered analytics platform just helped a client increase their engagement by 340%...",
        "platform": "facebook",
        "status": "published",
        "hashtags": ["#AI", "#Analytics", "#BusinessGrowth"],
        "images": [
          {
            "url": "https://cdn.example.com/image1.jpg",
            "alt": "Analytics dashboard screenshot"
          }
        ],
        "scheduledAt": null,
        "publishedAt": "2025-01-20T10:00:00Z",
        "author": {
          "id": "user_uuid",
          "firstName": "John",
          "lastName": "Doe"
        },
        "analytics": {
          "views": 1250,
          "likes": 89,
          "shares": 23,
          "comments": 12,
          "engagementRate": 9.8,
          "reach": 2840
        },
        "aiGenerated": true,
        "aiSuggestionId": "suggestion_uuid",
        "createdAt": "2025-01-20T09:45:00Z",
        "updatedAt": "2025-01-20T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 127,
      "pages": 7
    },
    "analytics": {
      "totalPosts": 127,
      "publishedPosts": 98,
      "scheduledPosts": 15,
      "draftPosts": 14,
      "averageEngagementRate": 7.2
    }
  }
}
```

#### POST /posts
Create a new post.

**Request Body:**
```json
{
  "content": "🚀 Exciting news! Our new feature is live...",
  "platform": "facebook",
  "hashtags": ["#Innovation", "#TechNews"],
  "images": [
    {
      "url": "https://cdn.example.com/upload123.jpg",
      "alt": "Feature screenshot"
    }
  ],
  "scheduledAt": "2025-01-21T14:00:00Z", // optional, null for immediate publish
  "aiSuggestionId": "suggestion_uuid", // optional, if based on AI suggestion
  "targetAudience": "business_owners" // optional
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "post": {
      "id": "post_uuid",
      "content": "🚀 Exciting news! Our new feature is live...",
      "platform": "facebook",
      "status": "scheduled",
      "hashtags": ["#Innovation", "#TechNews"],
      "images": [
        {
          "url": "https://cdn.example.com/upload123.jpg",
          "alt": "Feature screenshot"
        }
      ],
      "scheduledAt": "2025-01-21T14:00:00Z",
      "publishedAt": null,
      "author": {
        "id": "user_uuid",
        "firstName": "John",
        "lastName": "Doe"
      },
      "aiGenerated": true,
      "aiSuggestionId": "suggestion_uuid",
      "createdAt": "2025-01-20T10:30:00Z",
      "updatedAt": "2025-01-20T10:30:00Z"
    }
  }
}
```

#### GET /posts/:id
Get a specific post.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "post": {
      "id": "post_uuid",
      "content": "Full post content...",
      "platform": "facebook",
      "status": "published",
      "hashtags": ["#AI", "#Innovation"],
      "images": [ /* image objects */ ],
      "scheduledAt": null,
      "publishedAt": "2025-01-20T10:00:00Z",
      "author": { /* author object */ },
      "analytics": {
        "views": 1250,
        "likes": 89,
        "shares": 23,
        "comments": 12,
        "engagementRate": 9.8,
        "reach": 2840,
        "impressions": 3200,
        "clickThroughRate": 2.3,
        "demographics": {
          "age_groups": {
            "18-24": 15,
            "25-34": 35,
            "35-44": 28,
            "45-54": 15,
            "55+": 7
          },
          "locations": {
            "US": 45,
            "CA": 20,
            "UK": 15,
            "Other": 20
          }
        }
      },
      "aiGenerated": true,
      "aiSuggestionId": "suggestion_uuid",
      "createdAt": "2025-01-20T09:45:00Z",
      "updatedAt": "2025-01-20T10:00:00Z"
    }
  }
}
```

#### PUT /posts/:id
Update a post (only drafts and scheduled posts).

**Request Body:**
```json
{
  "content": "Updated post content...",
  "hashtags": ["#Updated", "#NewHashtag"],
  "scheduledAt": "2025-01-22T15:00:00Z"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "post": {
      "id": "post_uuid",
      "content": "Updated post content...",
      // ... other post fields
      "updatedAt": "2025-01-20T11:00:00Z"
    }
  }
}
```

#### DELETE /posts/:id
Delete a post (only drafts and scheduled posts).

**Response (200):**
```json
{
  "success": true,
  "message": "Post deleted successfully"
}
```

### 7. Analytics & Insights

#### GET /analytics/dashboard
Get company dashboard analytics.

**Query Parameters:**
- `timeframe` (string): "7_days" | "30_days" | "90_days" | "1_year" (default: "30_days")

**Response (200):**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalPosts": 127,
      "totalEngagement": 15420,
      "averageEngagementRate": 7.2,
      "totalReach": 45300,
      "followerGrowth": 8.5,
      "topPerformingPost": {
        "id": "post_uuid",
        "content": "Our AI breakthrough...",
        "engagementRate": 15.8
      }
    },
    "engagement_trends": {
      "daily_data": [
        {
          "date": "2025-01-20",
          "posts": 3,
          "likes": 145,
          "shares": 23,
          "comments": 18,
          "reach": 2840
        }
        // ... more daily data
      ]
    },
    "platform_performance": {
      "facebook": {
        "posts": 45,
        "engagement": 5420,
        "engagementRate": 8.1,
        "reach": 18200
      },
      "instagram": {
        "posts": 38,
        "engagement": 4230,
        "engagementRate": 9.2,
        "reach": 15400
      },
      "linkedin": {
        "posts": 44,
        "engagement": 5770,
        "engagementRate": 6.8,
        "reach": 11700
      }
    },
    "content_performance": {
      "top_content_types": [
        {
          "type": "behind_scenes",
          "posts": 15,
          "avgEngagementRate": 12.4
        },
        {
          "type": "tips_tutorials",
          "posts": 28,
          "avgEngagementRate": 9.8
        },
        {
          "type": "product_updates",
          "posts": 22,
          "avgEngagementRate": 8.2
        }
      ],
      "top_hashtags": [
        {
          "hashtag": "#AI",
          "usage": 45,
          "avgEngagementRate": 9.2
        },
        {
          "hashtag": "#TechTips",
          "usage": 32,
          "avgEngagementRate": 11.5
        }
      ]
    },
    "ai_insights": {
      "content_suggestions": [
        "Increase behind-the-scenes content for 40% higher engagement",
        "Post between 1-3 PM for optimal reach",
        "Use #TechTips hashtag for 25% more engagement"
      ],
      "competitor_analysis": {
        "market_position": "strong",
        "content_gap_opportunities": ["video content", "user testimonials"],
        "trending_topics": ["AI automation", "remote work tools"]
      }
    }
  }
}
```

#### GET /analytics/posts/:id
Get detailed analytics for a specific post.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "post": {
      "id": "post_uuid",
      "content": "Post content...",
      "platform": "facebook",
      "publishedAt": "2025-01-20T10:00:00Z"
    },
    "analytics": {
      "engagement": {
        "total": 164,
        "likes": 89,
        "shares": 23,
        "comments": 12,
        "reactions": {
          "love": 25,
          "laugh": 8,
          "wow": 6,
          "sad": 1,
          "angry": 0
        }
      },
      "reach": {
        "total": 2840,
        "organic": 2340,
        "paid": 500,
        "viral": 890
      },
      "impressions": {
        "total": 4200,
        "unique": 2840,
        "frequency": 1.48
      },
      "demographics": {
        "age_groups": {
          "18-24": 15,
          "25-34": 35,
          "35-44": 28,
          "45-54": 15,
          "55+": 7
        },
        "gender": {
          "male": 52,
          "female": 46,
          "other": 2
        },
        "locations": {
          "US": 45,
          "CA": 20,
          "UK": 15,
          "DE": 8,
          "Other": 12
        }
      },
      "engagement_timeline": [
        {
          "hour": 0,
          "engagement": 12
        },
        {
          "hour": 1,
          "engagement": 25
        }
        // ... hourly data for 24 hours
      ],
      "comparison": {
        "vs_company_average": {
          "engagement_rate": "+2.6%",
          "reach": "+15%",
          "shares": "+40%"
        },
        "vs_industry_average": {
          "engagement_rate": "+1.8%",
          "reach": "+8%",
          "shares": "+22%"
        }
      }
    }
  }
}
```

### 8. Media Management

#### POST /media/upload
Upload images for posts.

**Request:**
- Content-Type: multipart/form-data
- Body: file (image), alt (optional string)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "media": {
      "id": "media_uuid",
      "url": "https://cdn.example.com/uploads/image123.jpg",
      "alt": "Uploaded image description",
      "filename": "dashboard-screenshot.jpg",
      "size": 245760,
      "mimeType": "image/jpeg",
      "dimensions": {
        "width": 1200,
        "height": 800
      },
      "uploadedBy": "user_uuid",
      "createdAt": "2025-01-20T10:00:00Z"
    }
  }
}
```

#### GET /media
Get uploaded media for the company.

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page (default: 20)
- `type` (string): Filter by type ("image" | "video")

**Response (200):**
```json
{
  "success": true,
  "data": {
    "media": [
      {
        "id": "media_uuid",
        "url": "https://cdn.example.com/uploads/image123.jpg",
        "alt": "Dashboard screenshot",
        "filename": "dashboard.jpg",
        "size": 245760,
        "mimeType": "image/jpeg",
        "dimensions": {
          "width": 1200,
          "height": 800
        },
        "uploadedBy": {
          "id": "user_uuid",
          "firstName": "John",
          "lastName": "Doe"
        },
        "usageCount": 3,
        "createdAt": "2025-01-20T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    }
  }
}
```

### 9. Public Content Feed

#### GET /public/posts
Get public posts feed (no authentication required).

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page (default: 20, max: 50)
- `industry` (string): Filter by industry
- `trending` (boolean): Show only trending posts

**Response (200):**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": "post_uuid",
        "content": "🚀 Exciting news! Our AI-powered analytics platform just helped a client increase their engagement by 340%...",
        "company": {
          "name": "TechCorp Solutions",
          "industry": "tech",
          "logoUrl": "https://cdn.example.com/logo.jpg"
        },
        "hashtags": ["#AI", "#Analytics", "#TechNews"],
        "engagement": {
          "likes": 156,
          "shares": 23,
          "comments": 12
        },
        "trending": true,
        "publishedAt": "2025-01-20T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 450,
      "pages": 23
    }
  }
}
```

#### GET /public/news
Get industry news and insights (no authentication required).

**Query Parameters:**
- `category` (string): Filter by category ("industry" | "platform" | "research")
- `limit` (integer): Items to return (default: 10, max: 50)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "news": [
      {
        "id": "news_uuid",
        "title": "AI Content Generation Market Reaches $2.1B",
        "summary": "Social media AI tools show 300% growth in enterprise adoption",
        "category": "industry",
        "source": "TechCrunch",
        "url": "https://techcrunch.com/ai-content-market",
        "publishedAt": "2025-01-20T08:00:00Z",
        "relevanceScore": 95
      }
    ]
  }
}
```

### 10. Webhooks

#### POST /webhooks/social-platforms
Receive webhooks from social media platforms for analytics updates.

**Request Body (varies by platform):**
```json
{
  "platform": "facebook",
  "event": "post_engagement_update",
  "data": {
    "postId": "platform_post_id",
    "engagement": {
      "likes": 89,
      "shares": 23,
      "comments": 12
    },
    "timestamp": "2025-01-20T10:30:00Z"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

## Error Responses

All endpoints return consistent error responses:

**400 Bad Request:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "details": [
      {
        "field": "email",
        "message": "Valid email is required"
      }
    ]
  }
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  }
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Insufficient permissions"
  }
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred"
  }
}
```

## Rate Limiting

- **General API calls:** 1000 requests per hour per user
- **AI generation:** 50 requests per hour per company
- **Media uploads:** 100 uploads per hour per company
- **Public endpoints:** 500 requests per hour per IP

Rate limit headers are included in all responses:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642694400
```

## Environment Variables Required

```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/bisswise
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRATION=24h

# External Services
OPENAI_API_KEY=your-openai-api-key
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
INSTAGRAM_CLIENT_ID=your-instagram-client-id
INSTAGRAM_CLIENT_SECRET=your-instagram-client-secret
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret

# Storage
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_S3_BUCKET=your-s3-bucket-name
AWS_REGION=us-east-1

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key

# Monitoring
SENTRY_DSN=your-sentry-dsn
```

This API documentation provides a comprehensive overview of all endpoints, request/response formats, and integration requirements for the BissWise platform.