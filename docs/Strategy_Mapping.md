-- =============================================
-- CONTENT CREATION STRATEGIES DATABASE SCHEMA
-- =============================================

-- 1. Content prompt templates table (already provided, enhanced)
CREATE TABLE content_prompt_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key VARCHAR(50) NOT NULL UNIQUE,
  template_name VARCHAR(255) NOT NULL,
  template_emoji VARCHAR(10),
  template_description TEXT,
  prompt_content TEXT NOT NULL,
  required_onboarding_fields TEXT[] NOT NULL,
  caption_structure TEXT,
  image_design_notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Strategy templates table
CREATE TABLE strategy_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  posting_frequency INTEGER NOT NULL,
  complexity VARCHAR(20) NOT NULL CHECK (complexity IN ('low', 'medium', 'high')),
  
  -- Decision criteria stored as JSONB for flexibility
  decision_criteria JSONB NOT NULL DEFAULT '{}',
  
  -- Platform priorities
  platform_priority TEXT[] NOT NULL DEFAULT '{}',
  
  -- Budget range
  budget_min INTEGER DEFAULT 0,
  budget_max INTEGER DEFAULT 0,
  
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Strategy content mix table (junction table with percentages)
CREATE TABLE strategy_content_mix (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_template_id UUID NOT NULL REFERENCES strategy_templates(id) ON DELETE CASCADE,
  content_template_id UUID NOT NULL REFERENCES content_prompt_templates(id) ON DELETE CASCADE,
  percentage INTEGER NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique combination of strategy and content template
  UNIQUE(strategy_template_id, content_template_id)
);

-- 4. Company assigned strategies table
CREATE TABLE company_strategies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  strategy_template_id UUID NOT NULL REFERENCES strategy_templates(id) ON DELETE CASCADE,
  
  -- Allow customization of strategy for specific company
  custom_name VARCHAR(255),
  custom_posting_frequency INTEGER,
  custom_content_mix JSONB DEFAULT '{}', -- Override content mix if needed
  
  is_active BOOLEAN DEFAULT TRUE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create partial unique index to ensure one active strategy per company
CREATE UNIQUE INDEX idx_company_strategies_one_active_per_company 
ON company_strategies (company_id) 
WHERE is_active = TRUE;

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Content templates indexes
CREATE INDEX idx_content_templates_key ON content_prompt_templates(template_key);
CREATE INDEX idx_content_templates_active ON content_prompt_templates(is_active);

-- Strategy templates indexes
CREATE INDEX idx_strategy_templates_key ON strategy_templates(template_key);
CREATE INDEX idx_strategy_templates_active ON strategy_templates(is_active);
CREATE INDEX idx_strategy_templates_complexity ON strategy_templates(complexity);

-- Strategy content mix indexes
CREATE INDEX idx_strategy_content_mix_strategy ON strategy_content_mix(strategy_template_id);
CREATE INDEX idx_strategy_content_mix_content ON strategy_content_mix(content_template_id);

-- Company strategies indexes
CREATE INDEX idx_company_strategies_company ON company_strategies(company_id);
CREATE INDEX idx_company_strategies_strategy ON company_strategies(strategy_template_id);
CREATE INDEX idx_company_strategies_active ON company_strategies(is_active);

-- =============================================
-- INSERT CONTENT TEMPLATES
-- =============================================

INSERT INTO content_prompt_templates (
  template_key, template_name, template_emoji, template_description, 
  prompt_content, required_onboarding_fields, caption_structure, image_design_notes
) VALUES 
(
  'business_introduction',
  'Business Introduction Post',
  '🏢',
  'Creates professional business introduction posts with brand consistency',
  'You are a Facebook marketing expert creating a business introduction post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Business Name: {business_name}
- Category: {business_category}
- Offering: {business_offering} (products/services/both)
- Differentiators: {differentiators}
- Customer Type: {customer_type}
- Ideal Customers: {ideal_customers}
- Brand Personality: {brand_personality}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Location Type: {location_type}
- Location Details: {location_details}
- Business Age: {business_age}

CAPTION REQUIREMENTS:
- Length: 150-200 characters
- Tone: Match {brand_personality} (professional/friendly/creative/etc.)
- Include compelling hook in first line
- Mention key differentiator from {differentiators}
- End with clear call-to-action

HASHTAG REQUIREMENTS:
- Total: 8-12 hashtags
- Mix: 4 category-specific, 3 local (if location_type is "local"), 2 branded, 3 general business
- Format: #CategorySpecific #LocalCity #BrandName #GeneralBusiness

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [8-12 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['business_name', 'business_category', 'business_offering', 'differentiators', 'brand_personality', 'customer_type', 'location_type', 'business_age'],
  'Meet {business_name}! We''re a {business_category} business offering {business_offering}. What makes us different: {differentiators}. Perfect for {customer_type} who need quality solutions.',
  'Create a professional business introduction image with: Background: Clean gradient using {brandColors.primary} to {brandColors.secondary}, Logo Placement: {logo} positioned top-left 15% of image width, Main Text: "{business_name}" in bold modern font centered, Subtitle: "Your {business_category} Expert" below main text, Visual Elements: Category-appropriate icons/graphics in {brandColors.primary}, Layout: 1080x1080px mobile-optimized, Style: Professional welcoming matches {brand_personality}'
),
(
  'product_showcase',
  'Product Showcase Post',
  '🎯',
  'Creates compelling product showcase posts with pricing and availability information',
  'You are a Facebook marketing expert creating a product showcase post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Business Name: {business_name}
- Product Types: {product_types}
- Price Range: {product_price_range}
- Sales Channels: {product_sales_channels}
- Purchase Pattern: {customer_purchase_pattern}
- Ideal Customers: {ideal_customers}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Brand Personality: {brand_personality}

CAPTION REQUIREMENTS:
- Length: 125-175 characters
- Lead with product benefit/problem solved
- Include price range if {product_price_range} is "under_25" or "25_100"
- Mention availability/sales channel from {product_sales_channels}
- Create urgency or desire
- Clear purchase call-to-action

HASHTAG REQUIREMENTS:
- Total: 10-15 hashtags
- Mix: 5 product-specific, 3 industry, 2 branded, 3 buying intent, 2 lifestyle

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [10-15 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['business_name', 'product_types', 'product_price_range', 'product_sales_channels', 'customer_purchase_pattern', 'ideal_customers', 'brand_personality'],
  'Featuring our {product_types}! Price range: {product_price_range}. Available: {product_sales_channels}. Perfect for customers who {customer_purchase_pattern}. Shop now!',
  'Create a product showcase image with: Background: Clean white or light gradient with {brandColors.primary} accents, Logo: {logo} in top-right corner subtle but visible, Product Display: Feature main {product_types} prominently high-quality mockup, Price Badge: If {product_price_range} is under_25 or 25_100 add attractive price badge in {brandColors.secondary}, Text Overlay: "Available Now" or "Shop {product_sales_channels}" in modern font, Visual Style: Clean professional product-focused, Color Scheme: Consistent with {brandColors.primary} and {brandColors.secondary} throughout, Layout: 1080x1080px product centered negative space optimized'
),
(
  'service_process',
  'Service Process Post',
  '🛠️',
  'Creates trust-building service process posts with clear timelines and engagement types',
  'You are a Facebook marketing expert creating a service process post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Business Name: {business_name}
- Service Types: {service_types}
- Delivery Methods: {service_delivery_methods}
- Engagement Type: {service_engagement_type}
- Price Range: {service_price_range}
- Project Duration: {project_duration}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Ideal Customers: {ideal_customers}

CAPTION REQUIREMENTS:
- Length: 175-225 characters
- Open with client pain point/need
- Outline 3-step simple process
- Include timeline from {project_duration} and engagement type
- Professional, trustworthy tone
- Consultation/contact call-to-action

HASHTAG REQUIREMENTS:
- Total: 8-12 hashtags
- Mix: 4 service-specific, 3 industry, 2 branded, 3 local/target market

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [8-12 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['business_name', 'service_types', 'service_delivery_methods', 'service_engagement_type', 'project_duration', 'ideal_customers'],
  'Our {service_types} process is simple: Consult → Create → Deliver. We provide {service_delivery_methods} service with {service_engagement_type} approach. Timeline: {project_duration}. Ready to get started?',
  'Create a service process infographic with: Background: Professional gradient from {brandColors.primary} to lighter shade, Logo: {logo} positioned top-center professional sizing, Process Steps: 3 numbered circles in {brandColors.secondary} with icons, Step Labels: "Consult → Create → Deliver" or similar for {service_types}, Timeline Badge: "{project_duration}" formatted as readable text in contrasting color, Delivery Method Icon: Visual representation of {service_delivery_methods}, Typography: Clean modern font hierarchy, Layout: 1080x1080px vertical flow easy to read on mobile'
),
(
  'brand_personality',
  'Brand Personality Post',
  '🎨',
  'Creates authentic brand personality posts showcasing company values and team culture',
  'You are a Facebook marketing expert creating a brand personality post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Business Name: {business_name}
- Brand Personality: {brand_personality}
- Business Age: {business_age}
- Team Size: {team_size}
- Differentiators: {differentiators}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Business Category: {business_category}

CAPTION REQUIREMENTS:
- Length: 150-200 characters
- Tone: Authentically match {brand_personality}
- Share behind-the-scenes or values
- Include experience/credibility from {business_age}
- Personal connection with audience
- Relationship-building call-to-action

HASHTAG REQUIREMENTS:
- Total: 10-12 hashtags
- Mix: 3 personality-based, 4 industry, 2 branded, 3 community/values

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [10-12 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['business_name', 'brand_personality', 'business_age', 'team_size', 'differentiators', 'business_category'],
  'At {business_name}, we''re {brand_personality} by nature. With {business_age} of experience and a team of {team_size}, we bring authentic {brand_personality} approach to {business_category}. What makes us different: {differentiators}.',
  'Create a brand personality showcase with: Background: Warm approachable design reflecting {brand_personality}, Color Palette: Dominant {brandColors.primary} with {brandColors.secondary} accents, Logo: {logo} integrated naturally not dominating, Main Element: Team photo placeholder or personality-driven graphic, Text Overlay: "{business_age} of {brand_personality} Service" formatted as readable text, Visual Style: Matches personality (Professional=clean Friendly=warm Creative=artistic), Personality Indicators: Visual elements that reinforce {brand_personality}, Layout: 1080x1080px balanced composition authentic feel'
),
(
  'goal_aligned',
  'Goal-Aligned Post',
  '🎯',
  'Creates goal-focused posts that address customer challenges and align with business objectives',
  'You are a Facebook marketing expert creating a goal-focused post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Main Goal: {main_goal}
- Top Goals: {top_goals}
- Ideal Customers: {ideal_customers}
- Customer Biggest Challenge: {customer_biggest_challenge}
- Customer Challenge Other: {customer_biggest_challenge_other}
- Business Name: {business_name}
- Business Offering: {business_offering}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Differentiators: {differentiators}

CAPTION REQUIREMENTS:
- Length: 175-225 characters
- Open with target market pain point from {customer_biggest_challenge}
- Position business as solution
- Align message with {main_goal}
- Include social proof or credibility
- Goal-specific call-to-action

HASHTAG REQUIREMENTS:
- Total: 12-15 hashtags
- Mix: 5 goal-specific, 4 target market, 2 branded, 4 solution-focused

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [12-15 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['main_goal', 'ideal_customers', 'customer_biggest_challenge', 'business_name', 'business_offering', 'differentiators'],
  'Struggling with {customer_biggest_challenge}? At {business_name}, we help {ideal_customers} overcome this challenge through our {business_offering}. Our focus: {main_goal}. What sets us apart: {differentiators}. Let''s solve this together!',
  'Create a goal-aligned promotional image with: Background: Dynamic gradient using {brandColors.primary} and {brandColors.secondary}, Logo: {logo} positioned strategically brand-consistent, Main Message: Solution to {customer_biggest_challenge} prominently displayed, Goal Element: Visual representation of {main_goal} achievement, Target Market Visual: Imagery that resonates with {ideal_customers}, Action Indicator: Arrow button or visual cue supporting call-to-action, Color Consistency: Strict adherence to {brandColors.primary} and {brandColors.secondary}, Layout: 1080x1080px conversion-optimized mobile-first design'
),
(
  'hashtags_trending',
  'Trending Hashtags Post',
  '📈',
  'Creates posts that leverage trending hashtags and current social media trends',
  'You are a Facebook marketing expert creating a trending hashtags post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Business Name: {business_name}
- Business Category: {business_category}
- Brand Personality: {brand_personality}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Current Trends: {current_trends}
- Industry: {industry}

CAPTION REQUIREMENTS:
- Length: 100-150 characters
- Connect trending topic to business naturally
- Maintain brand voice while being trendy
- Include relevant emoji
- Engagement-driving call-to-action

HASHTAG REQUIREMENTS:
- Total: 15-20 hashtags
- Mix: 8 trending, 5 industry-specific, 3 branded, 4 engagement hashtags

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [15-20 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['business_name', 'business_category', 'brand_personality', 'industry'],
  'Jumping on the latest trend! At {business_name}, we stay current with {industry} innovations. What''s trending in your world? #TrendingNow',
  'Create a trending topic image with: Background: Modern gradient with {brandColors.primary} and {brandColors.secondary}, Logo: {logo} positioned prominently, Trend Element: Visual representation of current trend, Text Overlay: Trending topic or hashtag in bold font, Social Media Style: Instagram/TikTok inspired design elements, Brand Integration: Seamlessly connect trend to {business_category}, Layout: 1080x1080px social media optimized with high engagement potential'
),
(
  'industry_news',
  'Industry News Post',
  '📰',
  'Creates informative posts about industry updates, news, and insights',
  'You are a Facebook marketing expert creating an industry news post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Business Name: {business_name}
- Industry: {industry}
- Business Category: {business_category}
- Brand Personality: {brand_personality}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Expertise Areas: {expertise_areas}

CAPTION REQUIREMENTS:
- Length: 200-250 characters
- Share valuable industry insight
- Position business as knowledgeable
- Add business perspective or opinion
- Encourage discussion/engagement

HASHTAG REQUIREMENTS:
- Total: 10-12 hashtags
- Mix: 6 industry-specific, 2 news/update, 2 branded, 2 thought leadership

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [10-12 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['business_name', 'industry', 'business_category', 'brand_personality'],
  'Industry Update: Latest developments in {industry} are changing how we approach {business_category}. At {business_name}, we''re staying ahead of these trends. What''s your take on these changes?',
  'Create a professional news-style image with: Background: Clean professional design with {brandColors.primary} accents, Logo: {logo} positioned as news source, News Element: Newspaper or digital news style layout, Industry Visual: Icons or graphics representing {industry}, Text Overlay: "Industry Update" or "Latest News" in news-style font, Information Design: Professional layout suggesting expertise and credibility, Layout: 1080x1080px designed for professional sharing and engagement'
),
(
  'seasonal_post',
  'Seasonal Post',
  '🎄',
  'Creates seasonal and holiday-themed posts that connect business to current celebrations',
  'You are a Facebook marketing expert creating a seasonal post. Generate a complete Facebook post including caption, hashtags, and detailed image description.

ONBOARDING DATA VARIABLES:
- Business Name: {business_name}
- Business Category: {business_category}
- Business Offering: {business_offering}
- Brand Personality: {brand_personality}
- Primary Brand Color: {brandColors.primary}
- Secondary Brand Color: {brandColors.secondary}
- Logo: {logo}
- Current Season: {current_season}
- Location Type: {location_type}

CAPTION REQUIREMENTS:
- Length: 125-175 characters
- Connect season/holiday to business naturally
- Maintain festive but professional tone
- Include seasonal call-to-action
- Appropriate seasonal emoji

HASHTAG REQUIREMENTS:
- Total: 12-15 hashtags
- Mix: 5 seasonal, 4 business category, 2 branded, 4 celebratory/community

OUTPUT FORMAT:
CAPTION: [Generated caption following requirements]
HASHTAGS: [12-15 hashtags following requirements]
IMAGE DESCRIPTION: [Detailed image generation prompt following specifications]',
  ARRAY['business_name', 'business_category', 'business_offering', 'brand_personality', 'location_type'],
  'This {current_season} season, {business_name} is celebrating with special {business_offering}! Join us in making this season memorable. Perfect timing for {business_category} needs! 🎉',
  'Create a festive seasonal image with: Background: Seasonal theme appropriate to {current_season} with {brandColors.primary} integration, Logo: {logo} decorated with subtle seasonal elements, Seasonal Graphics: Holiday/season appropriate decorations and symbols, Business Integration: Connect seasonal theme to {business_category} naturally, Festive Text: Seasonal greeting or message in celebratory font, Color Harmony: Blend seasonal colors with {brandColors.primary} and {brandColors.secondary}, Layout: 1080x1080px festive yet professional design that maintains brand consistency'
);

-- =============================================
-- INSERT STRATEGY TEMPLATES
-- =============================================

INSERT INTO strategy_templates (
  template_key, name, description, posting_frequency, complexity, 
  decision_criteria, platform_priority, budget_min, budget_max
) VALUES 
(
  'local_market_dominator',
  'Local Market Dominator',
  'Dominate your local market with location-based content and community engagement',
  5,
  'medium',
  '{
    "industry": ["restaurant", "retail", "healthcare", "beauty", "automotive"],
    "businessOffering": ["products", "services", "both"],
    "targetMarket": ["b2c", "both"],
    "locationType": ["local"],
    "goals": ["brand_awareness", "direct_sales", "build_relationships"],
    "primaryGoal": ["grow_customer_base", "build_brand_awareness"],
    "businessAge": ["less_1_year", "1_3_years"],
    "teamSize": ["just_me", "2_5_members"]
  }',
  ARRAY['facebook', 'instagram', 'google_business'],
  200,
  800
),
(
  'b2b_thought_leadership',
  'B2B Thought Leadership',
  'Establish authority and generate leads through professional content and industry insights',
  4,
  'high',
  '{
    "industry": ["technology", "professional", "finance", "education"],
    "businessOffering": ["services", "both"],
    "targetMarket": ["b2b"],
    "goals": ["thought_leadership", "generate_leads", "build_relationships"],
    "primaryGoal": ["grow_customer_base", "increase_revenue"],
    "businessAge": ["3_10_years", "10_plus"],
    "teamSize": ["2_5_members", "6_20_members", "20_plus"]
  }',
  ARRAY['linkedin', 'twitter', 'youtube'],
  500,
  2000
),
(
  'ecommerce_growth_engine',
  'E-commerce Growth Engine',
  'Drive online sales through product showcases, customer reviews, and promotional content',
  7,
  'medium',
  '{
    "industry": ["retail", "beauty", "fashion", "home_goods"],
    "businessOffering": ["products"],
    "targetMarket": ["b2c", "both"],
    "locationType": ["online"],
    "goals": ["direct_sales", "brand_awareness"],
    "primaryGoal": ["increase_revenue", "grow_customer_base"]
  }',
  ARRAY['instagram', 'facebook', 'tiktok', 'pinterest'],
  400,
  1500
),
(
  'service_authority_builder',
  'Service Authority Builder',
  'Build trust and credibility for service-based businesses through expertise demonstration',
  3,
  'low',
  '{
    "industry": ["healthcare", "professional", "creative", "consulting"],
    "businessOffering": ["services"],
    "targetMarket": ["b2c", "b2b"],
    "goals": ["thought_leadership", "build_relationships", "generate_leads"],
    "primaryGoal": ["build_brand_awareness", "grow_customer_base"],
    "teamSize": ["just_me", "2_5_members"]
  }',
  ARRAY['linkedin', 'facebook', 'instagram'],
  100,
  600
),
(
  'startup_momentum_builder',
  'Startup Momentum Builder',
  'Build awareness and community for new businesses with limited resources',
  4,
  'low',
  '{
    "industry": ["technology", "creative", "retail", "professional"],
    "businessOffering": ["products", "services", "both"],
    "targetMarket": ["b2c", "b2b", "both"],
    "businessAge": ["less_1_year"],
    "goals": ["brand_awareness", "build_relationships"],
    "primaryGoal": ["build_brand_awareness", "grow_customer_base"],
    "teamSize": ["just_me", "2_5_members"]
  }',
  ARRAY['instagram', 'linkedin', 'twitter'],
  0,
  400
);

-- =============================================
-- INSERT STRATEGY CONTENT MIX
-- =============================================

-- Local Market Dominator content mix
INSERT INTO strategy_content_mix (strategy_template_id, content_template_id, percentage)
SELECT 
  st.id,
  cpt.id,
  CASE cpt.template_key
    WHEN 'business_introduction' THEN 15
    WHEN 'product_showcase' THEN 20
    WHEN 'service_process' THEN 15
    WHEN 'brand_personality' THEN 10
    WHEN 'goal_aligned' THEN 15
    WHEN 'hashtags_trending' THEN 10
    WHEN 'industry_news' THEN 5
    WHEN 'seasonal_post' THEN 10
  END
FROM strategy_templates st
CROSS JOIN content_prompt_templates cpt
WHERE st.template_key = 'local_market_dominator'
  AND cpt.template_key IN ('business_introduction', 'product_showcase', 'service_process', 'brand_personality', 'goal_aligned', 'hashtags_trending', 'industry_news', 'seasonal_post');

-- B2B Thought Leadership content mix
INSERT INTO strategy_content_mix (strategy_template_id, content_template_id, percentage)
SELECT 
  st.id,
  cpt.id,
  CASE cpt.template_key
    WHEN 'business_introduction' THEN 10
    WHEN 'product_showcase' THEN 5
    WHEN 'service_process' THEN 25
    WHEN 'brand_personality' THEN 15
    WHEN 'goal_aligned' THEN 20
    WHEN 'hashtags_trending' THEN 5
    WHEN 'industry_news' THEN 15
    WHEN 'seasonal_post' THEN 5
  END
FROM strategy_templates st
CROSS JOIN content_prompt_templates cpt
WHERE st.template_key = 'b2b_thought_leadership'
  AND cpt.template_key IN ('business_introduction', 'product_showcase', 'service_process', 'brand_personality', 'goal_aligned', 'hashtags_trending', 'industry_news', 'seasonal_post');

-- E-commerce Growth Engine content mix
INSERT INTO strategy_content_mix (strategy_template_id, content_template_id, percentage)
SELECT 
  st.id,
  cpt.id,
  CASE cpt.template_key
    WHEN 'business_introduction' THEN 10
    WHEN 'product_showcase' THEN 35
    WHEN 'service_process' THEN 5
    WHEN 'brand_personality' THEN 15
    WHEN 'goal_aligned' THEN 20
    WHEN 'hashtags_trending' THEN 10
    WHEN 'industry_news' THEN 0
    WHEN 'seasonal_post' THEN 5
  END
FROM strategy_templates st
CROSS JOIN content_prompt_templates cpt
WHERE st.template_key = 'ecommerce_growth_engine'
  AND cpt.template_key IN ('business_introduction', 'product_showcase', 'service_process', 'brand_personality', 'goal_aligned', 'hashtags_trending', 'seasonal_post');

-- Service Authority Builder content mix
INSERT INTO strategy_content_mix (strategy_template_id, content_template_id, percentage)
SELECT 
  st.id,
  cpt.id,
  CASE cpt.template_key
    WHEN 'business_introduction' THEN 15
    WHEN 'product_showcase' THEN 5
    WHEN 'service_process' THEN 30
    WHEN 'brand_personality' THEN 20
    WHEN 'goal_aligned' THEN 15
    WHEN 'hashtags_trending' THEN 5
    WHEN 'industry_news' THEN 10
    WHEN 'seasonal_post' THEN 0
  END
FROM strategy_templates st
CROSS JOIN content_prompt_templates cpt
WHERE st.template_key = 'service_authority_builder'
  AND cpt.template_key IN ('business_introduction', 'product_showcase', 'service_process', 'brand_personality', 'goal_aligned', 'hashtags_trending', 'industry_news');

-- Startup Momentum Builder content mix
INSERT INTO strategy_content_mix (strategy_template_id, content_template_id, percentage)
SELECT 
  st.id,
  cpt.id,
  CASE cpt.template_key
    WHEN 'business_introduction' THEN 25
    WHEN 'product_showcase' THEN 20
    WHEN 'service_process' THEN 15
    WHEN 'brand_personality' THEN 25
    WHEN 'goal_aligned' THEN 10
    WHEN 'hashtags_trending' THEN 5
    WHEN 'industry_news' THEN 0
    WHEN 'seasonal_post' THEN 0
  END
FROM strategy_templates st
CROSS JOIN content_prompt_templates cpt
WHERE st.template_key = 'startup_momentum_builder'
  AND cpt.template_key IN ('business_introduction', 'product_showcase', 'service_process', 'brand_personality', 'goal_aligned', 'hashtags_trending');

-- =============================================
-- FUNCTIONS FOR STRATEGY MATCHING
-- =============================================

-- Function to match company with appropriate strategy
CREATE OR REPLACE FUNCTION match_company_strategy(company_uuid UUID)
RETURNS UUID AS $
DECLARE
    company_data RECORD;
    matched_strategy_id UUID;
BEGIN
    -- Get company data
    SELECT * INTO company_data FROM companies WHERE id = company_uuid;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Company not found';
    END IF;
    
    -- Strategy matching logic based on company attributes
    SELECT st.id INTO matched_strategy_id
    FROM strategy_templates st
    WHERE st.is_active = TRUE
    AND (
        -- Match industry
        (company_data.industry = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'industry'))))
        OR
        -- Match business offering
        (company_data.business_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'businessOffering'))))
        OR
        -- Match location type
        (company_data.location_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'locationType'))))
        OR
        -- Match budget range
        (
            COALESCE((company_data.onboarding_data->>'monthly_budget')::INTEGER, 0) >= st.budget_min 
            AND COALESCE((company_data.onboarding_data->>'monthly_budget')::INTEGER, 0) <= st.budget_max
        )
    )
    ORDER BY 
        -- Prioritize exact matches
        CASE 
            WHEN company_data.industry = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'industry'))) THEN 3
            WHEN company_data.business_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'businessOffering'))) THEN 2
            WHEN company_data.location_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'locationType'))) THEN 1
            ELSE 0
        END DESC,
        -- Secondary sort by complexity (simpler for newer businesses)
        CASE 
            WHEN COALESCE(company_data.onboarding_data->>'business_age', 'less_1_year') = 'less_1_year' 
            THEN CASE st.complexity WHEN 'low' THEN 3 WHEN 'medium' THEN 2 WHEN 'high' THEN 1 END
            ELSE CASE st.complexity WHEN 'high' THEN 3 WHEN 'medium' THEN 2 WHEN 'low' THEN 1 END
        END DESC
    LIMIT 1;
    
    -- Fallback to startup strategy if no match found
    IF matched_strategy_id IS NULL THEN
        SELECT id INTO matched_strategy_id 
        FROM strategy_templates 
        WHERE template_key = 'startup_momentum_builder' AND is_active = TRUE;
    END IF;
    
    RETURN matched_strategy_id;
END;
$ LANGUAGE plpgsql;
    END IF;
    
    -- Strategy matching logic based on company attributes
    SELECT st.id INTO matched_strategy_id
    FROM strategy_templates st
    WHERE st.is_active = TRUE
    AND (
        -- Match industry
        (company_data.industry = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'industry'))))
        OR
        -- Match business offering
        (company_data.business_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'businessOffering'))))
        OR
        -- Match location type
        (company_data.location_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'locationType'))))
        OR
        -- Match budget range
        (
            COALESCE((company_data.onboarding_data->>'monthly_budget')::INTEGER, 0) >= st.budget_min 
            AND COALESCE((company_data.onboarding_data->>'monthly_budget')::INTEGER, 0) <= st.budget_max
        )
    )
    ORDER BY 
        -- Prioritize exact matches
        CASE 
            WHEN company_data.industry = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'industry'))) THEN 3
            WHEN company_data.business_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'businessOffering'))) THEN 2
            WHEN company_data.location_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'locationType'))) THEN 1
            ELSE 0
        END DESC,
        -- Secondary sort by complexity (simpler for newer businesses)
        CASE 
            WHEN COALESCE(company_data.onboarding_data->>'business_age', 'less_1_year') = 'less_1_year' 
            THEN CASE st.complexity WHEN 'low' THEN 3 WHEN 'medium' THEN 2 WHEN 'high' THEN 1 END
            ELSE CASE st.complexity WHEN 'high' THEN 3 WHEN 'medium' THEN 2 WHEN 'low' THEN 1 END
        END DESC
    LIMIT 1;
    
    -- Fallback to startup strategy if no match found
    IF matched_strategy_id IS NULL THEN
        SELECT id INTO matched_strategy_id 
        FROM strategy_templates 
        WHERE template_key = 'startup_momentum_builder' AND is_active = TRUE;
    END IF;
    
    RETURN matched_strategy_id;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- FUNCTION TO ASSIGN STRATEGY TO COMPANY
-- =============================================

CREATE OR REPLACE FUNCTION assign_strategy_to_company(company_uuid UUID)
RETURNS UUID AS $
DECLARE
    strategy_id UUID;
    assignment_id UUID;
BEGIN
    -- Find matching strategy
    SELECT match_company_strategy(company_uuid) INTO strategy_id;
    
    -- Deactivate any existing active strategies
    UPDATE company_strategies 
    SET is_active = FALSE, updated_at = NOW()
    WHERE company_id = company_uuid AND is_active = TRUE;
    
    -- Assign new strategy
    INSERT INTO company_strategies (company_id, strategy_template_id, is_active)
    VALUES (company_uuid, strategy_id, TRUE)
    RETURNING id INTO assignment_id;
    
    RETURN assignment_id;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- VIEWS FOR EASY DATA RETRIEVAL
-- =============================================

-- View to get company's current strategy with content mix
CREATE OR REPLACE VIEW company_strategy_details AS
SELECT 
    c.id as company_id,
    c.name as company_name,
    c.industry,
    c.business_type,
    c.location_type,
    cs.id as assignment_id,
    st.template_key as strategy_key,
    st.name as strategy_name,
    st.description as strategy_description,
    st.posting_frequency,
    st.complexity,
    st.platform_priority,
    st.budget_min,
    st.budget_max,
    cs.custom_posting_frequency,
    cs.assigned_at
FROM companies c
JOIN company_strategies cs ON c.id = cs.company_id
JOIN strategy_templates st ON cs.strategy_template_id = st.id
WHERE cs.is_active = TRUE;

-- View to get content mix for a company's strategy
CREATE OR REPLACE VIEW company_content_mix AS
SELECT 
    csd.company_id,
    csd.company_name,
    csd.strategy_name,
    cpt.template_key,
    cpt.template_name,
    cpt.template_emoji,
    cpt.template_description,
    scm.percentage,
    cpt.prompt_content,
    cpt.required_onboarding_fields,
    cpt.caption_structure,
    cpt.image_design_notes
FROM company_strategy_details csd
JOIN strategy_templates st ON csd.strategy_key = st.template_key
JOIN strategy_content_mix scm ON st.id = scm.strategy_template_id
JOIN content_prompt_templates cpt ON scm.content_template_id = cpt.id
WHERE cpt.is_active = TRUE
ORDER BY csd.company_id, scm.percentage DESC;

-- =============================================
-- TRIGGERS FOR AUTOMATIC STRATEGY ASSIGNMENT
-- =============================================

-- Function to auto-assign strategy when onboarding is completed
CREATE OR REPLACE FUNCTION auto_assign_strategy_on_onboarding()
RETURNS TRIGGER AS $
BEGIN
    -- Check if onboarding was just completed
    IF OLD.is_onboarding_complete = FALSE AND NEW.is_onboarding_complete = TRUE THEN
        -- Assign strategy automatically
        PERFORM assign_strategy_to_company(NEW.id);
    END IF;
    
    RETURN NEW;
END;
$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER trigger_auto_assign_strategy
    AFTER UPDATE ON companies
    FOR EACH ROW
    EXECUTE FUNCTION auto_assign_strategy_on_onboarding();

-- =============================================
-- UTILITY FUNCTIONS
-- =============================================

-- Function to get content template by key
CREATE OR REPLACE FUNCTION get_content_template(template_key_param VARCHAR)
RETURNS content_prompt_templates AS $
DECLARE
    template_record content_prompt_templates;
BEGIN
    SELECT * INTO template_record
    FROM content_prompt_templates
    WHERE template_key = template_key_param AND is_active = TRUE;
    
    RETURN template_record;
END;
$ LANGUAGE plpgsql;

-- Function to get company's content mix with percentages
CREATE OR REPLACE FUNCTION get_company_content_distribution(company_uuid UUID)
RETURNS TABLE(
    template_key VARCHAR,
    template_name VARCHAR,
    percentage INTEGER,
    posts_per_week NUMERIC
) AS $
DECLARE
    company_strategy RECORD;
BEGIN
    -- Get company's current strategy
    SELECT * INTO company_strategy
    FROM company_strategy_details
    WHERE company_id = company_uuid;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'No active strategy found for company';
    END IF;
    
    -- Return content distribution
    RETURN QUERY
    SELECT 
        ccm.template_key,
        ccm.template_name,
        ccm.percentage,
        ROUND((ccm.percentage::NUMERIC / 100.0) * company_strategy.posting_frequency, 2) as posts_per_week
    FROM company_content_mix ccm
    WHERE ccm.company_id = company_uuid
    ORDER BY ccm.percentage DESC;
END;
$ LANGUAGE plpgsql;

-- Function to update company strategy
CREATE OR REPLACE FUNCTION update_company_strategy(
    company_uuid UUID, 
    new_strategy_key VARCHAR DEFAULT NULL,
    new_posting_frequency INTEGER DEFAULT NULL
)
RETURNS BOOLEAN AS $
DECLARE
    new_strategy_id UUID;
BEGIN
    -- If new strategy key provided, find the strategy
    IF new_strategy_key IS NOT NULL THEN
        SELECT id INTO new_strategy_id
        FROM strategy_templates
        WHERE template_key = new_strategy_key AND is_active = TRUE;
        
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Strategy template not found: %', new_strategy_key;
        END IF;
        
        -- Deactivate current strategy
        UPDATE company_strategies 
        SET is_active = FALSE, updated_at = NOW()
        WHERE company_id = company_uuid AND is_active = TRUE;
        
        -- Assign new strategy
        INSERT INTO company_strategies (company_id, strategy_template_id, is_active)
        VALUES (company_uuid, new_strategy_id, TRUE);
    END IF;
    
    -- Update posting frequency if provided
    IF new_posting_frequency IS NOT NULL THEN
        UPDATE company_strategies
        SET custom_posting_frequency = new_posting_frequency, updated_at = NOW()
        WHERE company_id = company_uuid AND is_active = TRUE;
    END IF;
    
    RETURN TRUE;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- SAMPLE QUERIES FOR TESTING
-- =============================================

/*
-- Example: Get all available strategies
SELECT template_key, name, description, posting_frequency, complexity 
FROM strategy_templates 
WHERE is_active = TRUE;

-- Example: Get content templates
SELECT template_key, template_name, template_emoji, template_description 
FROM content_prompt_templates 
WHERE is_active = TRUE;

-- Example: Assign strategy to a company (replace with actual company ID)
SELECT assign_strategy_to_company('your-company-uuid-here');

-- Example: Get company's strategy details
SELECT * FROM company_strategy_details WHERE company_id = 'your-company-uuid-here';

-- Example: Get company's content mix
SELECT * FROM company_content_mix WHERE company_id = 'your-company-uuid-here';

-- Example: Get content distribution for a company
SELECT * FROM get_company_content_distribution('your-company-uuid-here');

-- Example: Update company strategy
SELECT update_company_strategy('your-company-uuid-here', 'b2b_thought_leadership', 6);
*/

-- =============================================
-- ENHANCED ONBOARDING DATA VALIDATION
-- =============================================

-- Function to validate required onboarding fields for content generation
CREATE OR REPLACE FUNCTION validate_onboarding_completeness(company_uuid UUID)
RETURNS TABLE(
    is_complete BOOLEAN,
    missing_fields TEXT[],
    template_key VARCHAR,
    template_name VARCHAR
) AS $
BEGIN
    RETURN QUERY
    WITH company_strategy AS (
        SELECT st.template_key as strategy_key
        FROM companies c
        JOIN company_strategies cs ON c.id = cs.company_id
        JOIN strategy_templates st ON cs.strategy_template_id = st.id
        WHERE c.id = company_uuid AND cs.is_active = TRUE
    ),
    required_fields_check AS (
        SELECT 
            cpt.template_key,
            cpt.template_name,
            cpt.required_onboarding_fields,
            c.onboarding_data
        FROM company_strategy cs_main
        JOIN strategy_templates st ON cs_main.strategy_key = st.template_key
        JOIN strategy_content_mix scm ON st.id = scm.strategy_template_id
        JOIN content_prompt_templates cpt ON scm.content_template_id = cpt.id
        JOIN companies c ON c.id = company_uuid
        WHERE cpt.is_active = TRUE
    )
    SELECT 
        CASE WHEN array_length(missing, 1) IS NULL THEN TRUE ELSE FALSE END as is_complete,
        COALESCE(missing, ARRAY[]::TEXT[]) as missing_fields,
        rfc.template_key,
        rfc.template_name
    FROM required_fields_check rfc
    CROSS JOIN LATERAL (
        SELECT array_agg(field) as missing
        FROM unnest(rfc.required_onboarding_fields) as field
        WHERE NOT (rfc.onboarding_data ? field)
    ) missing_check;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- ENHANCED STRATEGY MATCHING WITH SCORING
-- =============================================

-- Improved strategy matching with weighted scoring
CREATE OR REPLACE FUNCTION match_company_strategy_enhanced(company_uuid UUID)
RETURNS TABLE(
    strategy_id UUID,
    strategy_name VARCHAR,
    match_score INTEGER,
    match_reasons TEXT[]
) AS $
DECLARE
    company_data RECORD;
BEGIN
    -- Get company data with budget as integer
    SELECT 
        *,
        COALESCE((onboarding_data->>'monthly_budget')::INTEGER, 0) as budget_int,
        COALESCE(onboarding_data->>'business_age', 'less_1_year') as business_age_str,
        COALESCE(onboarding_data->>'team_size', 'just_me') as team_size_str
    INTO company_data 
    FROM companies 
    WHERE id = company_uuid;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Company not found';
    END IF;
    
    RETURN QUERY
    SELECT 
        st.id,
        st.name::VARCHAR,
        (
            -- Industry match (40 points)
            CASE WHEN company_data.industry = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'industry'))) 
                 THEN 40 ELSE 0 END +
            -- Business type match (30 points)
            CASE WHEN company_data.business_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'businessOffering'))) 
                 THEN 30 ELSE 0 END +
            -- Location type match (20 points)
            CASE WHEN company_data.location_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'locationType'))) 
                 THEN 20 ELSE 0 END +
            -- Budget range match (10 points)
            CASE WHEN company_data.budget_int >= st.budget_min AND company_data.budget_int <= st.budget_max 
                 THEN 10 ELSE 0 END +
            -- Business age match (5 points)
            CASE WHEN company_data.business_age_str = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'businessAge'))) 
                 THEN 5 ELSE 0 END +
            -- Team size match (5 points)
            CASE WHEN company_data.team_size_str = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'teamSize'))) 
                 THEN 5 ELSE 0 END
        ) as match_score,
        ARRAY[
            CASE WHEN company_data.industry = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'industry'))) 
                 THEN 'Industry Match: ' || company_data.industry ELSE NULL END,
            CASE WHEN company_data.business_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'businessOffering'))) 
                 THEN 'Business Type: ' || company_data.business_type ELSE NULL END,
            CASE WHEN company_data.location_type = ANY(ARRAY(SELECT jsonb_array_elements_text(st.decision_criteria->'locationType'))) 
                 THEN 'Location: ' || company_data.location_type ELSE NULL END,
            CASE WHEN company_data.budget_int >= st.budget_min AND company_data.budget_int <= st.budget_max 
                 THEN 'Budget Range:  || st.budget_min || '- || st.budget_max ELSE NULL END
        ]::TEXT[] as match_reasons
    FROM strategy_templates st
    WHERE st.is_active = TRUE
    ORDER BY match_score DESC, st.complexity ASC;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- CONTENT GENERATION HELPER FUNCTIONS
-- =============================================

-- Function to get next content template based on strategy and recent posts
CREATE OR REPLACE FUNCTION get_next_content_template(
    company_uuid UUID,
    exclude_recent_templates TEXT[] DEFAULT ARRAY[]::TEXT[]
)
RETURNS TABLE(
    template_key VARCHAR,
    template_name VARCHAR,
    template_emoji VARCHAR,
    percentage INTEGER,
    prompt_content TEXT,
    required_fields TEXT[],
    caption_structure TEXT,
    image_design_notes TEXT
) AS $
BEGIN
    RETURN QUERY
    SELECT 
        ccm.template_key,
        ccm.template_name,
        ccm.template_emoji,
        ccm.percentage,
        ccm.prompt_content,
        ccm.required_onboarding_fields,
        ccm.caption_structure,
        ccm.image_design_notes
    FROM company_content_mix ccm
    WHERE ccm.company_id = company_uuid
      AND NOT (ccm.template_key = ANY(exclude_recent_templates))
      AND ccm.percentage > 0
    ORDER BY 
        ccm.percentage DESC,
        RANDOM()  -- Add randomness for variety
    LIMIT 1;
END;
$ LANGUAGE plpgsql;

-- Function to process template variables with company data
CREATE OR REPLACE FUNCTION process_template_variables(
    template_content TEXT,
    company_uuid UUID
)
RETURNS TEXT AS $
DECLARE
    company_data RECORD;
    processed_content TEXT;
    brand_colors JSONB;
BEGIN
    -- Get company data
    SELECT 
        *,
        jsonb_build_object(
            'primary', COALESCE(primary_color, '#2563eb'),
            'secondary', COALESCE(secondary_color, '#3b82f6')
        ) as brand_colors_obj
    INTO company_data 
    FROM companies 
    WHERE id = company_uuid;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Company not found';
    END IF;
    
    -- Start with original template
    processed_content := template_content;
    
    -- Replace basic company fields
    processed_content := replace(processed_content, '{business_name}', COALESCE(company_data.name, '[Business Name]'));
    processed_content := replace(processed_content, '{industry}', COALESCE(company_data.industry, '[Industry]'));
    processed_content := replace(processed_content, '{business_type}', COALESCE(company_data.business_type, '[Business Type]'));
    processed_content := replace(processed_content, '{location_type}', COALESCE(company_data.location_type, '[Location Type]'));
    processed_content := replace(processed_content, '{location}', COALESCE(company_data.location, '[Location]'));
    processed_content := replace(processed_content, '{logo}', COALESCE(company_data.logo_url, '[Logo URL]'));
    processed_content := replace(processed_content, '{website}', COALESCE(company_data.website, '[Website]'));
    
    -- Replace brand colors
    processed_content := replace(processed_content, '{brandColors.primary}', COALESCE(company_data.primary_color, '#2563eb'));
    processed_content := replace(processed_content, '{brandColors.secondary}', COALESCE(company_data.secondary_color, '#3b82f6'));
    
    -- Replace onboarding data fields
    IF company_data.onboarding_data IS NOT NULL THEN
        -- Replace each key in onboarding_data
        FOR key_name IN SELECT jsonb_object_keys(company_data.onboarding_data) LOOP
            processed_content := replace(
                processed_content, 
                '{' || key_name || '}', 
                COALESCE(company_data.onboarding_data->>key_name, '[' || key_name || ']')
            );
        END LOOP;
    END IF;
    
    RETURN processed_content;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- ANALYTICS AND REPORTING FUNCTIONS
-- =============================================

-- Function to get strategy effectiveness metrics
CREATE OR REPLACE FUNCTION get_strategy_analytics()
RETURNS TABLE(
    strategy_name VARCHAR,
    total_companies BIGINT,
    avg_budget NUMERIC,
    most_common_industry TEXT,
    complexity_level VARCHAR
) AS $
BEGIN
    RETURN QUERY
    SELECT 
        st.name::VARCHAR,
        COUNT(cs.company_id) as total_companies,
        AVG(COALESCE((c.onboarding_data->>'monthly_budget')::INTEGER, 0)) as avg_budget,
        MODE() WITHIN GROUP (ORDER BY c.industry) as most_common_industry,
        st.complexity::VARCHAR
    FROM strategy_templates st
    LEFT JOIN company_strategies cs ON st.id = cs.strategy_template_id AND cs.is_active = TRUE
    LEFT JOIN companies c ON cs.company_id = c.id
    WHERE st.is_active = TRUE
    GROUP BY st.id, st.name, st.complexity
    ORDER BY total_companies DESC;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- MIGRATION AND DATA INTEGRITY FUNCTIONS
-- =============================================

-- Function to migrate existing companies to strategies
CREATE OR REPLACE FUNCTION migrate_existing_companies_to_strategies()
RETURNS TABLE(
    company_id UUID,
    company_name TEXT,
    assigned_strategy VARCHAR,
    success BOOLEAN,
    error_message TEXT
) AS $
DECLARE
    company_record RECORD;
    strategy_id UUID;
    error_msg TEXT;
BEGIN
    FOR company_record IN 
        SELECT id, name 
        FROM companies 
        WHERE is_onboarding_complete = TRUE 
        AND id NOT IN (SELECT company_id FROM company_strategies WHERE is_active = TRUE)
    LOOP
        BEGIN
            -- Try to assign strategy
            SELECT assign_strategy_to_company(company_record.id) INTO strategy_id;
            
            -- Get strategy name
            company_id := company_record.id;
            company_name := company_record.name;
            SELECT st.name INTO assigned_strategy
            FROM company_strategies cs
            JOIN strategy_templates st ON cs.strategy_template_id = st.id
            WHERE cs.company_id = company_record.id AND cs.is_active = TRUE;
            
            success := TRUE;
            error_message := NULL;
            
            RETURN NEXT;
            
        EXCEPTION WHEN OTHERS THEN
            company_id := company_record.id;
            company_name := company_record.name;
            assigned_strategy := NULL;
            success := FALSE;
            error_message := SQLERRM;
            
            RETURN NEXT;
        END;
    END LOOP;
END;
$ LANGUAGE plpgsql;

-- =============================================
-- ROW LEVEL SECURITY POLICIES
-- =============================================

-- Enable RLS on all new tables
ALTER TABLE content_prompt_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_content_mix ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_strategies ENABLE ROW LEVEL SECURITY;

-- Content templates - readable by all authenticated users (admin-managed)
CREATE POLICY "Content templates are readable by authenticated users"
  ON content_prompt_templates FOR SELECT
  TO authenticated
  USING (is_active = TRUE);

-- Strategy templates - readable by all authenticated users (admin-managed)
CREATE POLICY "Strategy templates are readable by authenticated users"
  ON strategy_templates FOR SELECT
  TO authenticated
  USING (is_active = TRUE);

-- Strategy content mix - readable by all authenticated users (derived from templates)
CREATE POLICY "Strategy content mix is readable by authenticated users"
  ON strategy_content_mix FOR SELECT
  TO authenticated
  USING (TRUE);

-- Company strategies - users can only access their own company's strategies
CREATE POLICY "Users can read their company strategies"
  ON company_strategies FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT c.id FROM companies c 
      JOIN auth.users u ON u.id = auth.uid()
      WHERE c.id = company_id
    )
  );

-- =============================================
-- ADDITIONAL INDEXES FOR OPTIMIZATION
-- =============================================

-- Composite indexes for better query performance
CREATE INDEX idx_company_strategies_company_active ON company_strategies(company_id, is_active);
CREATE INDEX idx_strategy_templates_criteria ON strategy_templates USING gin(decision_criteria);
CREATE INDEX idx_companies_onboarding ON companies(is_onboarding_complete, is_active);
CREATE INDEX idx_companies_industry_type ON companies(industry, business_type, location_type);

-- JSONB indexes for onboarding data queries
CREATE INDEX idx_companies_onboarding_data ON companies USING gin(onboarding_data);
CREATE INDEX idx_companies_monthly_budget ON companies((onboarding_data->>'monthly_budget'));
CREATE INDEX idx_companies_business_age ON companies((onboarding_data->>'business_age'));
CREATE INDEX idx_companies_team_size ON companies((onboarding_data->>'team_size'));

-- =============================================
-- MONITORING AND MAINTENANCE
-- =============================================

-- Function to check system health
CREATE OR REPLACE FUNCTION content_strategy_health_check()
RETURNS TABLE(
    check_name TEXT,
    status TEXT,
    details TEXT,
    recommendation TEXT
) AS $
BEGIN
    -- Check 1: Companies without strategies
    RETURN QUERY
    SELECT 
        'Companies without strategies'::TEXT,
        CASE WHEN missing_count = 0 THEN 'HEALTHY' ELSE 'NEEDS_ATTENTION' END::TEXT,
        missing_count || ' companies completed onboarding but have no active strategy'::TEXT,
        CASE WHEN missing_count > 0 THEN 'Run migrate_existing_companies_to_strategies()' ELSE 'No action needed' END::TEXT
    FROM (
        SELECT COUNT(*) as missing_count
        FROM companies c
        WHERE c.is_onboarding_complete = TRUE
        AND NOT EXISTS (
            SELECT 1 FROM company_strategies cs 
            WHERE cs.company_id = c.id AND cs.is_active = TRUE
        )
    ) missing;
    
    -- Check 2: Inactive content templates
    RETURN QUERY
    SELECT 
        'Inactive content templates'::TEXT,
        CASE WHEN inactive_count = 0 THEN 'HEALTHY' ELSE 'WARNING' END::TEXT,
        inactive_count || ' content templates are inactive'::TEXT,
        CASE WHEN inactive_count > 0 THEN 'Review and reactivate if needed' ELSE 'All templates active' END::TEXT
    FROM (
        SELECT COUNT(*) as inactive_count
        FROM content_prompt_templates 
        WHERE is_active = FALSE
    ) inactive;
    
    -- Check 3: Strategy content mix totals
    RETURN QUERY
    SELECT 
        'Strategy content mix validation'::TEXT,
        CASE WHEN invalid_count = 0 THEN 'HEALTHY' ELSE 'ERROR' END::TEXT,
        invalid_count || ' strategies have content mix not totaling 100%'::TEXT,
        CASE WHEN invalid_count > 0 THEN 'Fix content mix percentages' ELSE 'All strategies have valid content mix' END::TEXT
    FROM (
        SELECT COUNT(*) as invalid_count
        FROM (
            SELECT strategy_template_id, SUM(percentage) as total_pct
            FROM strategy_content_mix
            GROUP BY strategy_template_id
            HAVING SUM(percentage) != 100
        ) invalid_totals
    ) invalid;
END;
$ LANGUAGE plpgsql;