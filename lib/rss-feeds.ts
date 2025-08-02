// RSS Feed configurations and utilities for backend integration

export interface RSSFeedConfig {
  industry: string;
  feedUrls: string[];
  displayName: string;
  icon: string;
}

export interface RSSArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  date: string;
  author?: string;
  category?: string;
  image?: string | null;
  feedSource?: string;
}

export interface RSSFeedResponse {
  success: boolean;
  data: {
    articles: RSSArticle[];
    industry: string;
    totalCount: number;
    lastUpdated: string;
  };
  error?: string;
}

// Industry to RSS feed mapping based on business types from onboarding
export const RSS_FEED_CONFIGS: Record<string, RSSFeedConfig> = {
  'technology': {
    industry: 'technology',
    displayName: 'Technology',
    icon: '💻',
    feedUrls: [
      'https://techcrunch.com/feed/',
      'https://feeds.feedburner.com/TechCrunch/',
      'https://www.wired.com/feed/rss',
      'https://www.theverge.com/rss/index.xml'
    ]
  },
  'marketing': {
    industry: 'marketing',
    displayName: 'Marketing',
    icon: '📈',
    feedUrls: [
      'https://marketingland.com/feed',
      'https://feeds.feedburner.com/socialmediaexaminer',
      'https://blog.hubspot.com/marketing/rss.xml',
      'https://contentmarketinginstitute.com/feed/'
    ]
  },
  'business': {
    industry: 'business',
    displayName: 'Business',
    icon: '🏢',
    feedUrls: [
      'https://feeds.feedburner.com/entrepreneur/latest',
      'https://www.inc.com/rss/homepage.xml',
      'https://feeds.feedburner.com/fastcompany/headlines'
    ]
  },
  'finance': {
    industry: 'finance',
    displayName: 'Finance',
    icon: '💰',
    feedUrls: [
      'https://feeds.feedburner.com/reuters/businessNews',
      'https://www.marketwatch.com/rss/topstories',
      'https://feeds.feedburner.com/TheMotleyFool',
      'https://www.pymnts.com/feed/'
    ]
  },
  'healthcare': {
    industry: 'healthcare',
    displayName: 'Healthcare',
    icon: '🏥',
    feedUrls: [
      'https://www.healthcarefinancenews.com/rss.xml',
      'https://feeds.feedburner.com/modernhealthcare',
      'https://www.fiercehealthcare.com/rss.xml',
      'https://www.healthleadersmedia.com/rss.xml'
    ]
  },
  'retail': {
    industry: 'retail',
    displayName: 'Retail',
    icon: '🛍️',
    feedUrls: [
      'https://www.retaildive.com/feeds/news/',
      'https://chainstoreage.com/rss.xml',
      'https://www.indiaretailing.com/feed/',
      'https://www.retailgazette.co.uk/feed/'
    ]
  },
  'restaurant': {
    industry: 'restaurant',
    displayName: 'Restaurant & Food',
    icon: '🍽️',
    feedUrls: [
      'https://www.restaurantbusinessonline.com/rss.xml',
      'https://www.fsrmagazine.com/rss.xml',
      'https://www.foodnavigator.com/rss'
    ]
  },
  'education': {
    industry: 'education',
    displayName: 'Education',
    icon: '🎓',
    feedUrls: [
      'https://www.edsurge.com/news/rss',
      'https://www.insidehighered.com/rss.xml',
      'https://www.chronicle.com/feed'
    ]
  },
  'construction': {
    industry: 'construction',
    displayName: 'Construction',
    icon: '🏗️',
    feedUrls: [
      'https://www.constructionnews.co.uk/rss',
      'https://www.enr.com/rss.xml'
    ]
  },
  'automotive': {
    industry: 'automotive',
    displayName: 'Automotive',
    icon: '🚗',
    feedUrls: [
      'https://www.autoblog.com/rss.xml',
      'https://www.motortrend.com/rss/'
    ]
  }
};

// Business type to industry mapping from onboarding data
export const BUSINESS_TYPE_TO_INDUSTRY_MAP: Record<string, string> = {
  'restaurant': 'restaurant',
  'retail': 'retail',
  'technology': 'technology',
  'healthcare': 'healthcare',
  'finance': 'finance',
  'education': 'education',
  'construction': 'construction',
  'automotive': 'automotive',
  'manufacturing': 'business',
  'nonprofit': 'business',
  'travel': 'business',
  'beauty': 'retail',
  'entertainment': 'marketing',
  'professional': 'business',
  'creative': 'marketing',
  'services': 'business',
  'products': 'business',
  'both': 'business'
};

// Helper function to get industry from business type
export function getIndustryFromBusinessType(businessType: string): string {
  return BUSINESS_TYPE_TO_INDUSTRY_MAP[businessType] || 'business';
}

// Helper function to get RSS feed config for a business type
export function getRSSFeedConfigForBusinessType(businessType: string): RSSFeedConfig {
  const industry = getIndustryFromBusinessType(businessType);
  return RSS_FEED_CONFIGS[industry] || RSS_FEED_CONFIGS['business'];
}

// Helper function to get all available industries
export function getAllIndustries(): RSSFeedConfig[] {
  return Object.values(RSS_FEED_CONFIGS);
}