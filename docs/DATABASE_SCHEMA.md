# BissWise - Database Schema

## Overview
This document outlines the complete database schema for BissWise using Supabase (PostgreSQL) with Row Level Security (RLS).

## Database Tables

### 1. companies
Stores company information and onboarding data.

```sql
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  business_type TEXT NOT NULL CHECK (business_type IN ('products', 'services', 'both')),
  location_type TEXT NOT NULL CHECK (location_type IN ('local', 'online')),
  location TEXT,
  
  -- Onboarding data (JSONB for flexible schema)
  onboarding_data JSONB NOT NULL DEFAULT '{}',
  
  -- Brand configuration
  primary_color TEXT DEFAULT '#2563eb',
  secondary_color TEXT DEFAULT '#3b82f6',
  logo_url TEXT,
  website TEXT,
  phone TEXT,
  email TEXT,
  social_handles TEXT,
  location TEXT,
  founded TEXT,
  description TEXT,
  team_size TEXT,
  monthly_budget TEXT,
  results_timeline TEXT,
  
  -- AI strategy configuration
  ai_strategy JSONB DEFAULT '{}',
  
  -- Goals and strategy
  goals TEXT[] DEFAULT '{}',
  target_audience TEXT[] DEFAULT '{}',
  content_topics TEXT[] DEFAULT '{}',
  
  -- Status flags
  is_onboarding_complete BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  
  -- Subscription info
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'enterprise')),
  subscription_expires_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_companies_industry ON companies(industry);
CREATE INDEX idx_companies_business_type ON companies(business_type);
CREATE INDEX idx_companies_subscription ON companies(subscription_tier);
CREATE INDEX idx_companies_created_at ON companies(created_at);

-- RLS Policies
CREATE POLICY "Companies can be read by their users"
  ON companies FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Companies can be updated by their admin users"
  ON companies FOR UPDATE
  TO authenticated
  USING (
    id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );
```

### 2. users
Stores user accounts linked to companies.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  
  -- User info
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  
  -- Role and permissions
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('owner', 'admin', 'editor', 'user')),
  permissions JSONB DEFAULT '{}',
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  last_login_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- RLS Policies
CREATE POLICY "Users can read their own data"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can read company members"
  ON users FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Users can update their own data"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can manage company users"
  ON users FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );
```

### 3. posts
Stores all social media posts and their metadata.

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Post content
  content TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'linkedin', 'twitter')),
  hashtags TEXT[] DEFAULT '{}',
  
  -- Media attachments
  images JSONB DEFAULT '[]', -- Array of {url, alt, width, height}
  
  -- Scheduling and status
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'failed')),
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  failed_reason TEXT,
  
  -- Platform-specific IDs
  platform_post_id TEXT, -- ID from the social media platform
  platform_url TEXT, -- Direct URL to the post
  
  -- AI-related fields
  ai_generated BOOLEAN DEFAULT false,
  ai_suggestion_id UUID, -- Reference to the AI suggestion used
  ai_prompt TEXT, -- Original prompt if custom generated
  
  -- Analytics (updated via webhooks)
  analytics JSONB DEFAULT '{}',
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_posts_company_id ON posts(company_id);
CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_platform ON posts(platform);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_scheduled_at ON posts(scheduled_at);
CREATE INDEX idx_posts_published_at ON posts(published_at);
CREATE INDEX idx_posts_ai_generated ON posts(ai_generated);

-- RLS Policies
CREATE POLICY "Users can read company posts"
  ON posts FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Users can create posts for their company"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    ) AND author_id = auth.uid()
  );

CREATE POLICY "Authors can update their own posts"
  ON posts FOR UPDATE
  TO authenticated
  USING (
    author_id = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );

CREATE POLICY "Authors and admins can delete posts"
  ON posts FOR DELETE
  TO authenticated
  USING (
    author_id = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );
```

### 4. ai_suggestions
Stores AI-generated content suggestions.

```sql
CREATE TABLE ai_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- AI generation details
  prompt TEXT NOT NULL,
  content TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'linkedin', 'twitter')),
  content_type TEXT NOT NULL, -- 'promotional', 'educational', 'behind_scenes', etc.
  hashtags TEXT[] DEFAULT '{}',
  
  -- AI model information
  model_used TEXT NOT NULL, -- 'gpt-4', 'claude-3', etc.
  generation_parameters JSONB DEFAULT '{}',
  
  -- Engagement predictions
  estimated_engagement JSONB DEFAULT '{}',
  
  -- Usage tracking
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMPTZ,
  post_id UUID REFERENCES posts(id), -- If used to create a post
  
  -- Feedback
  user_rating INTEGER CHECK (user_rating >= 1 AND user_rating <= 5),
  user_feedback TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '7 days')
);

-- Enable RLS
ALTER TABLE ai_suggestions ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_ai_suggestions_company_id ON ai_suggestions(company_id);
CREATE INDEX idx_ai_suggestions_platform ON ai_suggestions(platform);
CREATE INDEX idx_ai_suggestions_used ON ai_suggestions(used);
CREATE INDEX idx_ai_suggestions_created_at ON ai_suggestions(created_at);
CREATE INDEX idx_ai_suggestions_expires_at ON ai_suggestions(expires_at);

-- RLS Policies
CREATE POLICY "Users can read company AI suggestions"
  ON ai_suggestions FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "System can create AI suggestions"
  ON ai_suggestions FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Users can update AI suggestion feedback"
  ON ai_suggestions FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );
```

### 5. competitor_analysis
Stores competitive intelligence data.

```sql
CREATE TABLE competitor_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- Competitor information
  competitor_name TEXT NOT NULL,
  competitor_url TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'linkedin', 'twitter')),
  
  -- Analysis data
  analysis_data JSONB NOT NULL DEFAULT '{}',
  content_themes JSONB DEFAULT '[]',
  posting_patterns JSONB DEFAULT '{}',
  engagement_metrics JSONB DEFAULT '{}',
  
  -- Analysis metadata
  analysis_type TEXT NOT NULL, -- 'content_strategy', 'engagement_analysis', etc.
  timeframe TEXT NOT NULL, -- '7_days', '30_days', '90_days'
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  error_message TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE competitor_analysis ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_competitor_analysis_company_id ON competitor_analysis(company_id);
CREATE INDEX idx_competitor_analysis_competitor_url ON competitor_analysis(competitor_url);
CREATE INDEX idx_competitor_analysis_platform ON competitor_analysis(platform);
CREATE INDEX idx_competitor_analysis_status ON competitor_analysis(status);
CREATE INDEX idx_competitor_analysis_created_at ON competitor_analysis(created_at);

-- RLS Policies
CREATE POLICY "Users can read company competitor analysis"
  ON competitor_analysis FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Users can create competitor analysis"
  ON competitor_analysis FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );
```

### 6. media_library
Stores uploaded media files.

```sql
CREATE TABLE media_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- File information
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  
  -- Storage details
  storage_url TEXT NOT NULL,
  storage_provider TEXT DEFAULT 'supabase', -- 'supabase', 'aws-s3', etc.
  
  -- Image-specific metadata
  width INTEGER,
  height INTEGER,
  alt_text TEXT,
  
  -- Usage tracking
  usage_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE media_library ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_media_library_company_id ON media_library(company_id);
CREATE INDEX idx_media_library_uploaded_by ON media_library(uploaded_by);
CREATE INDEX idx_media_library_mime_type ON media_library(mime_type);
CREATE INDEX idx_media_library_created_at ON media_library(created_at);

-- RLS Policies
CREATE POLICY "Users can read company media"
  ON media_library FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Users can upload media for their company"
  ON media_library FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    ) AND uploaded_by = auth.uid()
  );

CREATE POLICY "Users can update their own media"
  ON media_library FOR UPDATE
  TO authenticated
  USING (
    uploaded_by = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );
```

### 7. analytics_snapshots
Stores periodic analytics snapshots for historical tracking.

```sql
CREATE TABLE analytics_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- Snapshot metadata
  snapshot_date DATE NOT NULL,
  snapshot_type TEXT NOT NULL CHECK (snapshot_type IN ('daily', 'weekly', 'monthly')),
  
  -- Analytics data
  total_posts INTEGER DEFAULT 0,
  total_engagement INTEGER DEFAULT 0,
  total_reach INTEGER DEFAULT 0,
  total_impressions INTEGER DEFAULT 0,
  
  -- Platform-specific metrics
  platform_metrics JSONB DEFAULT '{}',
  
  -- Content performance
  top_performing_posts JSONB DEFAULT '[]',
  content_type_performance JSONB DEFAULT '{}',
  hashtag_performance JSONB DEFAULT '{}',
  
  -- Growth metrics
  follower_growth JSONB DEFAULT '{}',
  engagement_rate NUMERIC(5,2) DEFAULT 0,
  
  -- Competitive metrics
  market_position_score NUMERIC(5,2),
  competitor_comparison JSONB DEFAULT '{}',
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE analytics_snapshots ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_analytics_snapshots_company_id ON analytics_snapshots(company_id);
CREATE INDEX idx_analytics_snapshots_date ON analytics_snapshots(snapshot_date);
CREATE INDEX idx_analytics_snapshots_type ON analytics_snapshots(snapshot_type);
CREATE UNIQUE INDEX idx_analytics_snapshots_unique ON analytics_snapshots(company_id, snapshot_date, snapshot_type);

-- RLS Policies
CREATE POLICY "Users can read company analytics"
  ON analytics_snapshots FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "System can create analytics snapshots"
  ON analytics_snapshots FOR INSERT
  TO service_role
  WITH CHECK (true);
```

### 8. activity_logs
Stores user activity and system events.

```sql
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Activity details
  action TEXT NOT NULL, -- 'post_created', 'user_invited', 'settings_updated', etc.
  entity_type TEXT, -- 'post', 'user', 'company', etc.
  entity_id UUID,
  
  -- Additional context
  metadata JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_activity_logs_company_id ON activity_logs(company_id);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);

-- RLS Policies
CREATE POLICY "Users can read company activity logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "System can create activity logs"
  ON activity_logs FOR INSERT
  TO service_role
  WITH CHECK (true);
```

### 9. integrations
Stores third-party service integrations and credentials.

```sql
CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- Integration details
  provider TEXT NOT NULL, -- 'facebook', 'instagram', 'linkedin', 'twitter', etc.
  provider_account_id TEXT NOT NULL,
  provider_account_name TEXT,
  
  -- Authentication tokens (encrypted)
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  
  -- Integration settings
  settings JSONB DEFAULT '{}',
  permissions JSONB DEFAULT '{}',
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  last_sync_at TIMESTAMPTZ,
  sync_status TEXT DEFAULT 'pending' CHECK (sync_status IN ('pending', 'syncing', 'completed', 'failed')),
  sync_error TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_integrations_company_id ON integrations(company_id);
CREATE INDEX idx_integrations_provider ON integrations(provider);
CREATE INDEX idx_integrations_active ON integrations(is_active);
CREATE UNIQUE INDEX idx_integrations_unique ON integrations(company_id, provider, provider_account_id);

-- RLS Policies
CREATE POLICY "Users can read company integrations"
  ON integrations FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Admins can manage integrations"
  ON integrations FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );
```

### 10. calendar_events
Stores company calendar events and content scheduling.

```sql
CREATE TABLE calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Event details
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL CHECK (event_type IN ('meeting', 'post', 'client', 'reminder', 'campaign')),
  
  -- Scheduling
  start_date DATE NOT NULL,
  start_time TIME,
  end_date DATE,
  end_time TIME,
  is_all_day BOOLEAN DEFAULT false,
  
  -- Post-specific fields (for scheduled posts)
  post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
  platform TEXT CHECK (platform IN ('facebook', 'instagram', 'linkedin', 'twitter')),
  
  -- Attendees and participants
  attendees JSONB DEFAULT '[]', -- Array of user IDs or external emails
  external_attendees TEXT[] DEFAULT '{}', -- Array of external email addresses
  
  -- Status and notifications
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  reminder_sent BOOLEAN DEFAULT false,
  reminder_time TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_calendar_events_company_id ON calendar_events(company_id);
CREATE INDEX idx_calendar_events_created_by ON calendar_events(created_by);
CREATE INDEX idx_calendar_events_start_date ON calendar_events(start_date);
CREATE INDEX idx_calendar_events_event_type ON calendar_events(event_type);
CREATE INDEX idx_calendar_events_status ON calendar_events(status);

-- RLS Policies
CREATE POLICY "Users can read company calendar events"
  ON calendar_events FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Users can create calendar events for their company"
  ON calendar_events FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    ) AND created_by = auth.uid()
  );

CREATE POLICY "Users can update their own events or company events"
  ON calendar_events FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );

CREATE POLICY "Users can delete their own events or company events"
  ON calendar_events FOR DELETE
  TO authenticated
  USING (
    created_by = auth.uid() OR
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );
```

### 11. user_company_associations
Stores user associations with multiple companies (for multi-company support).

```sql
CREATE TABLE user_company_associations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- Association details
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('owner', 'admin', 'editor', 'user')),
  permissions JSONB DEFAULT '{}',
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false, -- Whether this is the user's default company
  
  -- Invitation details (for pending associations)
  invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
  invited_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  invitation_token TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Constraints
  UNIQUE(user_id, company_id)
);

-- Enable RLS
ALTER TABLE user_company_associations ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_user_company_associations_user_id ON user_company_associations(user_id);
CREATE INDEX idx_user_company_associations_company_id ON user_company_associations(company_id);
CREATE INDEX idx_user_company_associations_role ON user_company_associations(role);
CREATE INDEX idx_user_company_associations_active ON user_company_associations(is_active);
CREATE INDEX idx_user_company_associations_default ON user_company_associations(is_default);

-- RLS Policies
CREATE POLICY "Users can read their own associations"
  ON user_company_associations FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Company admins can read company associations"
  ON user_company_associations FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );

CREATE POLICY "Company admins can manage associations"
  ON user_company_associations FOR ALL
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users 
      WHERE auth.uid() = id AND role IN ('admin', 'owner')
    )
  );

CREATE POLICY "Users can update their own association preferences"
  ON user_company_associations FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());
```

### 12. company_analytics
Stores real-time company analytics and metrics.

```sql
CREATE TABLE company_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  
  -- Analytics data
  total_followers INTEGER DEFAULT 0,
  total_posts INTEGER DEFAULT 0,
  total_engagement INTEGER DEFAULT 0,
  engagement_rate NUMERIC(5,2) DEFAULT 0,
  
  -- Platform breakdown
  platform_metrics JSONB DEFAULT '{}', -- {linkedin: {followers, posts, engagement}, facebook: {...}}
  
  -- Monthly stats
  monthly_stats JSONB DEFAULT '{}', -- {posts_this_month, engagement_this_month, growth_rates}
  
  -- Goal tracking
  goal_progress NUMERIC(5,2) DEFAULT 0, -- Percentage of goals achieved
  goals_metrics JSONB DEFAULT '{}', -- Detailed goal tracking
  
  -- Last updated
  last_calculated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Constraints
  UNIQUE(company_id)
);

-- Enable RLS
ALTER TABLE company_analytics ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX idx_company_analytics_company_id ON company_analytics(company_id);
CREATE INDEX idx_company_analytics_last_calculated ON company_analytics(last_calculated_at);

-- RLS Policies
CREATE POLICY "Users can read company analytics"
  ON company_analytics FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "System can update analytics"
  ON company_analytics FOR UPDATE
  TO service_role
  USING (true);
```

## Database Functions and Triggers

### Update timestamp trigger
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at column
CREATE TRIGGER update_companies_updated_at 
  BEFORE UPDATE ON companies 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at 
  BEFORE UPDATE ON users 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at 
  BEFORE UPDATE ON posts 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_media_library_updated_at 
  BEFORE UPDATE ON media_library 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_integrations_updated_at 
  BEFORE UPDATE ON integrations 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_calendar_events_updated_at 
  BEFORE UPDATE ON calendar_events 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_company_associations_updated_at 
  BEFORE UPDATE ON user_company_associations 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_analytics_updated_at 
  BEFORE UPDATE ON company_analytics 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### Analytics calculation function
```sql
CREATE OR REPLACE FUNCTION calculate_engagement_rate(
  likes INTEGER, 
  shares INTEGER, 
  comments INTEGER, 
  reach INTEGER
)
RETURNS NUMERIC AS $$
BEGIN
  IF reach = 0 THEN
    RETURN 0;
  END IF;
  
  RETURN ROUND(
    ((likes + shares + comments)::NUMERIC / reach::NUMERIC) * 100, 
    2
  );
END;
$$ LANGUAGE plpgsql;
```

### Auto-expire AI suggestions
```sql
CREATE OR REPLACE FUNCTION cleanup_expired_ai_suggestions()
RETURNS VOID AS $$
BEGIN
  DELETE FROM ai_suggestions 
  WHERE expires_at < now() AND used = false;
END;
$$ LANGUAGE plpgsql;

-- Create a scheduled job to run this function daily
-- This would be set up in the application or using pg_cron extension
```

## Sample Data Queries

### Get company dashboard analytics
```sql
SELECT 
  c.name as company_name,
  COUNT(p.id) as total_posts,
  COUNT(CASE WHEN p.status = 'published' THEN 1 END) as published_posts,
  COUNT(CASE WHEN p.status = 'scheduled' THEN 1 END) as scheduled_posts,
  AVG(
    CASE 
      WHEN (p.analytics->>'reach')::INTEGER > 0 
      THEN calculate_engagement_rate(
        (p.analytics->>'likes')::INTEGER,
        (p.analytics->>'shares')::INTEGER,
        (p.analytics->>'comments')::INTEGER,
        (p.analytics->>'reach')::INTEGER
      )
      ELSE 0 
    END
  ) as avg_engagement_rate
FROM companies c
LEFT JOIN posts p ON c.id = p.company_id
WHERE c.id = $1
GROUP BY c.id, c.name;
```

### Get top performing posts
```sql
SELECT 
  p.id,
  p.content,
  p.platform,
  p.published_at,
  (p.analytics->>'likes')::INTEGER as likes,
  (p.analytics->>'shares')::INTEGER as shares,
  (p.analytics->>'comments')::INTEGER as comments,
  calculate_engagement_rate(
    (p.analytics->>'likes')::INTEGER,
    (p.analytics->>'shares')::INTEGER,
    (p.analytics->>'comments')::INTEGER,
    (p.analytics->>'reach')::INTEGER
  ) as engagement_rate
FROM posts p
WHERE p.company_id = $1 
  AND p.status = 'published'
  AND p.published_at >= now() - INTERVAL '30 days'
ORDER BY engagement_rate DESC
LIMIT 10;
```

### Get user's companies with roles
```sql
SELECT 
  c.id,
  c.name,
  c.industry,
  c.logo_url,
  uca.role,
  uca.is_active,
  uca.is_default,
  COUNT(u.id) as user_count,
  COUNT(p.id) as posts_count
FROM user_company_associations uca
JOIN companies c ON uca.company_id = c.id
LEFT JOIN users u ON c.id = u.company_id
LEFT JOIN posts p ON c.id = p.company_id
WHERE uca.user_id = $1
GROUP BY c.id, c.name, c.industry, c.logo_url, uca.role, uca.is_active, uca.is_default
ORDER BY uca.is_default DESC, c.name;
```

### Get company calendar events
```sql
SELECT 
  ce.id,
  ce.title,
  ce.description,
  ce.event_type,
  ce.start_date,
  ce.start_time,
  ce.end_date,
  ce.end_time,
  ce.is_all_day,
  ce.platform,
  ce.status,
  u.first_name || ' ' || u.last_name as created_by_name,
  ce.attendees,
  ce.external_attendees
FROM calendar_events ce
JOIN users u ON ce.created_by = u.id
WHERE ce.company_id = $1
  AND ce.start_date >= $2
  AND ce.start_date <= $3
ORDER BY ce.start_date, ce.start_time;
```

### Get company profile with analytics
```sql
SELECT 
  c.*,
  ca.total_followers,
  ca.total_posts,
  ca.total_engagement,
  ca.engagement_rate,
  ca.platform_metrics,
  ca.monthly_stats,
  ca.goal_progress,
  ca.goals_metrics,
  COUNT(DISTINCT u.id) as team_members,
  COUNT(DISTINCT p.id) as total_posts_count
FROM companies c
LEFT JOIN company_analytics ca ON c.id = ca.company_id
LEFT JOIN users u ON c.id = u.company_id
LEFT JOIN posts p ON c.id = p.company_id
WHERE c.id = $1
GROUP BY c.id, ca.total_followers, ca.total_posts, ca.total_engagement, 
         ca.engagement_rate, ca.platform_metrics, ca.monthly_stats, 
         ca.goal_progress, ca.goals_metrics;
```

## Supabase Configuration

### Storage Buckets
```sql
-- Create storage bucket for media files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('media', 'media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']),
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png']);
```

### Storage Policies
```sql
-- Media bucket policies
CREATE POLICY "Users can upload media to their company bucket"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'media' AND
    (storage.foldername(name))[1] IN (
      SELECT company_id::text FROM users WHERE auth.uid() = id
    )
  );

CREATE POLICY "Users can read their company media"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'media' AND
    (storage.foldername(name))[1] IN (
      SELECT company_id::text FROM users WHERE auth.uid() = id
    )
  );

-- Avatar bucket policies
CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'avatars');
```

## Clerk Configuration Instructions

### 1. Set up Clerk Authentication

1. **Create Clerk Application:**
   - Go to [Clerk Dashboard](https://dashboard.clerk.com)
   - Create a new application
   - Choose "Social Media Platform" as template
   - Select authentication methods: Email, Google, LinkedIn

2. **Configure Environment Variables:**
   ```bash
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/auth/login
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/auth/register
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding
   ```

3. **Database Integration:**
   ```javascript
   // In your webhook handler
   import { WebhookEvent } from '@clerk/nextjs/server';
   
   export async function POST(req: Request) {
     const payload = await req.json();
     const { type, data } = payload as WebhookEvent;
     
     if (type === 'user.created') {
       // Create user in Supabase
       await supabase.from('users').insert({
         id: data.id,
         email: data.email_addresses[0].email_address,
         first_name: data.first_name,
         last_name: data.last_name,
         avatar_url: data.image_url
       });
     }
   }
   ```

4. **Supabase Integration:**
   ```sql
   -- Create function to handle Clerk webhook
   CREATE OR REPLACE FUNCTION handle_clerk_user()
   RETURNS TRIGGER AS $$
   BEGIN
     -- Sync user data from Clerk
     INSERT INTO users (
       id, 
       email, 
       first_name, 
       last_name, 
       avatar_url
     ) VALUES (
       NEW.id,
       NEW.raw_user_meta_data->>'email',
       NEW.raw_user_meta_data->>'first_name',
       NEW.raw_user_meta_data->>'last_name',
       NEW.raw_user_meta_data->>'avatar_url'
     );
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql;
   
   -- Trigger on auth.users insert
   CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW EXECUTE FUNCTION handle_clerk_user();
   ```

This comprehensive database schema provides a solid foundation for the BissWise platform with proper security, relationships, and scalability considerations.