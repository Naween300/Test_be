'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  ExternalLink, 
  RefreshCw, 
  Calendar,
  User,
  ChevronLeft,
  ChevronRight,
  Eye,
  Clock,
  Rss,
  BookOpen,
  Image,
  Hash,
  FileText,
  Loader2,
  Sparkles,
  Share2,
  Wand2
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { RSS_FEED_CONFIGS, getIndustryFromBusinessType, getAllIndustries } from '@/lib/rss-feeds';

interface RSSArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  date: string;
  author?: string;
  category?: string;
  image?: string;
  feedSource?: string;
}

interface RSSFeedWidgetProps {
  companyId?: string;
  className?: string;
  hideIndustrySelector?: boolean;
  maxArticles?: number;
}

export function RSSFeedWidget({ 
  companyId, 
  className = '', 
  hideIndustrySelector = false,
  maxArticles = 6 
}: RSSFeedWidgetProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [articles, setArticles] = useState<RSSArticle[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<RSSArticle | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [enhancedContent, setEnhancedContent] = useState<any>(null);
  const [loadingEnhanced, setLoadingEnhanced] = useState(false);
  const [showEnhancedView, setShowEnhancedView] = useState(false);

  // Pagination configuration
  const ARTICLES_PER_PAGE = maxArticles;
  const ARTICLES_PER_ROW = 3;

  // Calculate pagination data
  const totalPages = Math.ceil(articles.length / ARTICLES_PER_PAGE);
  const startIndex = (currentPage - 1) * ARTICLES_PER_PAGE;
  const endIndex = startIndex + ARTICLES_PER_PAGE;
  const currentArticles = articles.slice(startIndex, endIndex);

  const currentCompanyId = companyId || user?.company_id;

  // Auto-select industry based on company's onboarding data
  useEffect(() => {
    const autoSelectIndustry = async () => {
      if (!currentCompanyId) return;

      try {
        console.log('[RSSFeedWidget] Auto-selecting industry based on company data...', currentCompanyId);
        
        // Get company data to determine business type
        const company = await apiClient.getCompany(currentCompanyId);
        console.log('[RSSFeedWidget] Company data received:', company);
        
        // Handle nested API response structure
        const actualCompanyData = company.data?.company || company.data || company;
        setCompanyData(actualCompanyData);
        
        const onboardingData = actualCompanyData.onboarding_data || {};
        
        // Determine business type from various possible locations
        const businessType = onboardingData?.businessClassification?.businessType || 
                           onboardingData?.step1?.businessType || 
                           actualCompanyData?.business_type || 
                           'business';
        
        console.log('[RSSFeedWidget] Detected business type:', businessType);
        
        // Map business type to industry for RSS feeds
        const industry = getIndustryFromBusinessType(businessType);
        console.log('[RSSFeedWidget] Selected industry for RSS:', industry);
        
        setSelectedIndustry(industry);

      } catch (error) {
        console.error('[RSSFeedWidget] Error auto-selecting industry:', error);
        setSelectedIndustry('business'); // Default fallback
      }
    };

    autoSelectIndustry();
  }, [currentCompanyId]);

  // Fetch RSS feed articles
  const fetchArticles = async (industry: string) => {
    if (!industry) return;
    
    setLoading(true);
    setError(null);
    setCurrentPage(1);
    
    try {
      console.log('[RSSFeedWidget] Fetching RSS articles for industry:', industry);
      
      let response;
      if (currentCompanyId) {
        // Try company-specific RSS feed first
        try {
          response = await apiClient.getRSSFeedForCompany(currentCompanyId);
        } catch (companyError) {
          console.warn('[RSSFeedWidget] Company RSS feed failed, falling back to industry feed:', companyError);
          // Fallback to industry-specific feed
          response = await apiClient.getRSSFeedByIndustry(industry, 50);
        }
      } else {
        // Use industry-specific feed
        response = await apiClient.getRSSFeedByIndustry(industry, 50);
      }
      
      if (response.success && response.data.articles) {
        console.log('[RSSFeedWidget] Fetched articles:', response.data.articles.length);
        
        // Sort articles by date (newest first)
        const sortedArticles = response.data.articles.sort((a, b) => {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return dateB - dateA;
        });
        
        setArticles(sortedArticles);
      } else {
        throw new Error('No articles found in response');
      }

    } catch (error: any) {
      console.error('[RSSFeedWidget] Error fetching RSS articles:', error);
      setError(`Failed to load ${industry} news. Please try again later.`);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch articles when industry is selected
  useEffect(() => {
    if (selectedIndustry) {
      fetchArticles(selectedIndustry);
    }
  }, [selectedIndustry]);

  // Handle manual refresh
  const handleRefresh = async () => {
    if (!selectedIndustry) return;
    
    setRefreshing(true);
    try {
      // Refresh the RSS feed cache
      await apiClient.refreshRSSFeed(selectedIndustry);
      // Fetch fresh articles
      await fetchArticles(selectedIndustry);
      toast.success('RSS feed refreshed successfully!');
    } catch (error) {
      console.error('[RSSFeedWidget] Error refreshing RSS feed:', error);
      toast.error('Failed to refresh RSS feed');
    } finally {
      setRefreshing(false);
    }
  };

  // Handle article click - open in modal instead of external link
  const handleArticleClick = (article: RSSArticle) => {
    setSelectedArticle(article);
    setEnhancedContent(null);
    setShowEnhancedView(false);
    setIsModalOpen(true);
  };

  // Handle enhanced view loading
  const handleLoadEnhancedContent = async () => {
    if (!selectedArticle || loadingEnhanced) return;

    setLoadingEnhanced(true);
    try {
      console.log('[RSSFeedWidget] Fetching enhanced content for:', selectedArticle.url);
      
      const response = await apiClient.getEnhancedArticleContent(selectedArticle.url);
      
      if (response.success && response.data) {
        setEnhancedContent(response.data);
        setShowEnhancedView(true);
        
        if (response.data.content_available) {
          toast.success('Enhanced content loaded successfully!');
        } else if (response.data.fallback_content) {
          toast.info('Showing enhanced view with available information');
        } else {
          toast.warning('Enhanced content partially available');
        }
      } else {
        // Create fallback enhanced content when API fails
        console.log('[RSSFeedWidget] API failed, creating fallback content');
        const fallbackContent = {
          title: selectedArticle.title,
          url: selectedArticle.url,
          content_available: false,
          fallback_content: true,
          full_content: selectedArticle.description || 'Full content not available. This article summary shows the key information from the RSS feed.',
          summary: selectedArticle.description,
          author: selectedArticle.author,
          images: selectedArticle.image ? [selectedArticle.image] : [],
          featured_image: selectedArticle.image,
          source_name: selectedArticle.feedSource,
          extracted_at: new Date().toISOString(),
          word_count: selectedArticle.description ? selectedArticle.description.split(' ').length : 0,
          reading_time: selectedArticle.description ? Math.max(1, Math.ceil(selectedArticle.description.split(' ').length / 200)) : 1,
          sections: [],
          tags: [selectedIndustry || 'business', 'news', 'industry'],
          metadata: {
            source: selectedArticle.feedSource,
            published: selectedArticle.date,
            category: selectedArticle.category || selectedIndustry
          }
        };
        
        setEnhancedContent(fallbackContent);
        setShowEnhancedView(true);
        toast.info('Enhanced view ready with available content', {
          description: 'Full article extraction is temporarily unavailable'
        });
      }
    } catch (error) {
      console.error('[RSSFeedWidget] Error loading enhanced content:', error);
      
      // Create fallback content even on error
      const fallbackContent = {
        title: selectedArticle.title,
        url: selectedArticle.url,
        content_available: false,
        fallback_content: true,
        full_content: selectedArticle.description || 'Content extraction temporarily unavailable. Please visit the original article for full details.',
        summary: selectedArticle.description,
        author: selectedArticle.author,
        images: selectedArticle.image ? [selectedArticle.image] : [],
        featured_image: selectedArticle.image,
        source_name: selectedArticle.feedSource,
        extracted_at: new Date().toISOString(),
        word_count: selectedArticle.description ? selectedArticle.description.split(' ').length : 0,
        reading_time: selectedArticle.description ? Math.max(1, Math.ceil(selectedArticle.description.split(' ').length / 200)) : 1,
        sections: [],
        tags: [selectedIndustry || 'business', 'news', 'industry'],
        metadata: {
          source: selectedArticle.feedSource,
          published: selectedArticle.date,
          category: selectedArticle.category || selectedIndustry
        }
      };
      
      setEnhancedContent(fallbackContent);
      setShowEnhancedView(true);
      toast.warning('Enhanced view loaded with limited content', {
        description: 'Database setup required for full article extraction'
      });
    } finally {
      setLoadingEnhanced(false);
    }
  };

  // Handle external link click (for "Visit Original" button)
  const handleExternalLinkClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Handle creating social media post from article using Industry News Template
  const handleCreateSocialPost = async (article: RSSArticle, enhancedContent?: any) => {
    if (!user?.company_id) {
      toast.error('Please log in to create social media posts');
      return;
    }

    try {
      // Prepare RSS article data for the Industry News Commentary template
      const rssArticleData = {
        article_title: enhancedContent?.title || article.title,
        article_description: enhancedContent?.summary || article.description,
        article_url: article.url,
        article_source: article.feedSource,
        article_industry: selectedIndustry || 'business',
        article_date: article.date,
        article_tags: enhancedContent?.tags || [selectedIndustry || 'business', 'news', 'insights']
      };

      console.log('🔄 Preparing RSS data for content generation:', rssArticleData);

      // Store RSS article data and generation request in localStorage
      const generationContext = {
        source: 'rss_generation_pending',
        article_data: rssArticleData,
        template_key: 'industry_news_commentary',
        company_id: user.company_id,
        platform: 'facebook', // Default platform - user can change later
        include_image: true
      };

      localStorage.setItem('pending_generation_context', JSON.stringify(generationContext));
      
      // Close modal first
      setIsModalOpen(false);
      
      // Immediately navigate to content editor
      router.push('/content/create?source=rss_generation&from=rss');
      
      toast.success('Redirecting to content editor...', {
        description: 'Content will be generated on the editor page'
      });

    } catch (error) {
      console.error('Error preparing RSS content generation:', error);
      toast.error('Failed to prepare content generation', {
        description: 'Please try again or use manual content creation'
      });
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  // Pagination handlers
  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      handlePageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  // Get all available industries for tab switching
  const industries = getAllIndustries();
  const currentIndustryConfig = selectedIndustry ? RSS_FEED_CONFIGS[selectedIndustry] : null;

  // Loading state
  if (!selectedIndustry) {
    return (
      <Card className={`${className}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Rss className="w-5 h-5 text-orange-600" />
            <CardTitle className="text-lg">Industry News Feed</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-48"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="space-y-2">
                  <div className="h-20 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rss className="w-5 h-5 text-orange-600" />
            <div>
              <CardTitle className="text-lg">Industry News Feed</CardTitle>
              <CardDescription className="flex items-center gap-2">
                {currentIndustryConfig && (
                  <span className="flex items-center gap-1">
                    <span>{currentIndustryConfig.icon}</span>
                    <span>{currentIndustryConfig.displayName}</span>
                    <span className="text-muted-foreground">•</span>
                  </span>
                )}
                <span>{articles.length} articles</span>
                {totalPages > 1 && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span>Page {currentPage} of {totalPages}</span>
                  </>
                )}
              </CardDescription>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {/* Industry Selector Tabs */}
        {!hideIndustrySelector && (
          <div className="flex flex-wrap gap-2 mb-6">
            {industries.map((industry) => (
              <button
                key={industry.industry}
                onClick={() => setSelectedIndustry(industry.industry)}
                className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all
                  ${selectedIndustry === industry.industry
                    ? 'bg-orange-100 text-orange-800 border-2 border-orange-300'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }
                `}
              >
                <span>{industry.icon}</span>
                <span>{industry.displayName}</span>
              </button>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700 text-sm">{error}</p>
            <Button 
              onClick={() => selectedIndustry && fetchArticles(selectedIndustry)}
              variant="outline"
              size="sm"
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="space-y-4">
            {/* Loading skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: ARTICLES_PER_ROW }, (_, i) => (
                <div key={i} className="bg-muted/30 rounded-lg p-4 animate-pulse">
                  <div className="h-16 bg-muted rounded mb-3"></div>
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-3 bg-muted rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        ) : articles.length === 0 ? (
          /* Empty State */
          <div className="text-center py-12">
            <Rss className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">No articles available</h3>
            <p className="text-sm text-muted-foreground mb-4">
              We couldn't find any recent articles for {currentIndustryConfig?.displayName || selectedIndustry}.
            </p>
            <Button onClick={() => selectedIndustry && fetchArticles(selectedIndustry)} variant="outline" size="sm">
              Try Again
            </Button>
          </div>
        ) : (
          <>
            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {currentArticles.map((article) => (
                <button
                  key={article.id}
                  onClick={() => handleArticleClick(article)}
                  className="block bg-muted/30 rounded-lg p-4 hover:bg-muted/50 transition-colors group text-left w-full"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium text-sm leading-tight mb-2 group-hover:text-primary line-clamp-2">
                        {article.title}
                      </h3>
                      {article.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                          {article.description}
                        </p>
                      )}
                    </div>
                    <Eye className="w-3 h-3 text-muted-foreground group-hover:text-primary flex-shrink-0 ml-2 mt-1" />
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      <span>{formatDate(article.date)}</span>
                    </div>
                    {article.feedSource && (
                      <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                        {article.feedSource}
                      </Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1}-{Math.min(endIndex, articles.length)} of {articles.length} articles
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Previous Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  {/* Page Numbers */}
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      const pageNumber = i + 1;
                      return (
                        <Button
                          key={pageNumber}
                          variant={pageNumber === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => handlePageChange(pageNumber)}
                          className="w-8 h-8 p-0"
                        >
                          {pageNumber}
                        </Button>
                      );
                    })}
                    {totalPages > 5 && (
                      <span className="px-2 py-1 text-sm text-muted-foreground">
                        ...{totalPages}
                      </span>
                    )}
                  </div>

                  {/* Next Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>

      {/* Article Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden">
          {selectedArticle && (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold leading-tight pr-8">
                  {showEnhancedView && enhancedContent?.title ? enhancedContent.title : selectedArticle.title}
                </DialogTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(selectedArticle.date)}</span>
                  </span>
                  {selectedArticle.feedSource && (
                    <Badge variant="secondary" className="text-xs">
                      {selectedArticle.feedSource}
                    </Badge>
                  )}
                  {(selectedArticle.author || enhancedContent?.author) && (
                    <span className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{enhancedContent?.author || selectedArticle.author}</span>
                    </span>
                  )}
                  {enhancedContent?.reading_time && (
                    <span className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      <span>{enhancedContent.reading_time} min read</span>
                    </span>
                  )}
                  {enhancedContent?.word_count && (
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      <span>{enhancedContent.word_count} words</span>
                    </span>
                  )}
                </div>
              </DialogHeader>

              <div className="flex flex-wrap gap-2 mb-4">
                {!showEnhancedView && (
                  <Button 
                    onClick={handleLoadEnhancedContent}
                    disabled={loadingEnhanced}
                    variant="outline"
                    size="sm"
                  >
                    {loadingEnhanced ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <BookOpen className="w-4 h-4 mr-2" />
                    )}
                    {loadingEnhanced ? 'Loading...' : 'Enhanced View'}
                  </Button>
                )}
                {showEnhancedView && (
                  <Button 
                    onClick={() => setShowEnhancedView(false)}
                    variant="outline"
                    size="sm"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Summary View
                  </Button>
                )}
                
                {/* Create Social Media Post Button - Primary CTA */}
                <Button 
                  onClick={() => handleCreateSocialPost(selectedArticle, enhancedContent)}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
                  size="sm"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  Create Social Media Post
                </Button>
                
                <Button 
                  onClick={() => handleExternalLinkClick(selectedArticle.url)}
                  variant="outline"
                  size="sm"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Visit Original
                </Button>
              </div>

              <ScrollArea className="max-h-[60vh] pr-4">
                <div className="space-y-4">
                  {/* Enhanced Content View */}
                  {showEnhancedView && enhancedContent ? (
                    <div className="space-y-6">
                      {/* Content Analytics */}
                      {(enhancedContent.word_count || enhancedContent.reading_time) && (
                        <div className="bg-muted/30 rounded-lg p-3">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Article Analytics</span>
                            <div className="flex items-center gap-4">
                              {enhancedContent.word_count && (
                                <span className="flex items-center gap-1">
                                  <FileText className="w-3 h-3" />
                                  {enhancedContent.word_count} words
                                </span>
                              )}
                              {enhancedContent.reading_time && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {enhancedContent.reading_time} min read
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Featured Image */}
                      {enhancedContent.featured_image && (
                        <div className="w-full">
                          <img 
                            src={enhancedContent.featured_image} 
                            alt={enhancedContent.title || selectedArticle.title}
                            className="w-full h-auto rounded-lg object-cover max-h-96 shadow-sm"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      )}

                      {/* Content Status Banner */}
                      {enhancedContent.fallback_content && (
                        <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                          <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-amber-800">
                            <FileText className="w-4 h-4" />
                            Enhanced View (Limited)
                          </h4>
                          <p className="text-sm text-amber-700 leading-relaxed">
                            Showing enhanced view with available RSS content. Full article extraction requires database setup.
                          </p>
                        </div>
                      )}

                      {/* Article Summary */}
                      {enhancedContent.summary && (
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
                          <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-blue-800">
                            <Sparkles className="w-4 h-4" />
                            {enhancedContent.content_available ? 'Key Insights' : 'Article Summary'}
                          </h4>
                          <p className="text-sm text-blue-700 leading-relaxed">
                            {enhancedContent.summary}
                          </p>
                        </div>
                      )}

                      {/* Full Content */}
                      {enhancedContent.full_content && (
                        <div className="prose prose-sm max-w-none">
                          <div className="text-foreground leading-relaxed space-y-4">
                            {enhancedContent.full_content.split('\n\n').map((paragraph: string, index: number) => (
                              <p key={index} className="text-sm leading-relaxed">
                                {paragraph.trim()}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Article Sections */}
                      {enhancedContent.sections && enhancedContent.sections.length > 0 && (
                        <div className="bg-muted/20 rounded-lg p-4">
                          <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                            <Hash className="w-4 h-4" />
                            Article Sections
                          </h4>
                          <div className="space-y-1">
                            {enhancedContent.sections.map((section: any, index: number) => (
                              <div key={index} className="text-sm">
                                <span className="text-muted-foreground">{section.level.toUpperCase()}:</span>
                                <span className="ml-2">{section.text}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Additional Images */}
                      {enhancedContent.images && enhancedContent.images.length > 1 && (
                        <div className="space-y-3">
                          <h4 className="font-medium text-sm flex items-center gap-2">
                            <Image className="w-4 h-4" />
                            Additional Images
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            {enhancedContent.images.slice(1, 5).map((imageUrl: string, index: number) => (
                              <img 
                                key={index}
                                src={imageUrl} 
                                alt={`Article image ${index + 1}`}
                                className="w-full h-32 rounded-lg object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Tags */}
                      {enhancedContent.tags && enhancedContent.tags.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm flex items-center gap-2">
                            <Hash className="w-4 h-4" />
                            Tags
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {enhancedContent.tags.slice(0, 8).map((tag: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Basic RSS Content View */
                    <div className="space-y-4">
                      {selectedArticle.image && (
                        <div className="w-full max-w-2xl mx-auto">
                          <img 
                            src={selectedArticle.image} 
                            alt={selectedArticle.title}
                            className="w-full h-auto rounded-lg object-cover shadow-sm"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                      
                      {selectedArticle.description && (
                        <div className="prose prose-sm max-w-none">
                          <p className="text-foreground leading-relaxed text-sm">
                            {selectedArticle.description}
                          </p>
                        </div>
                      )}

                      {/* Social Media Creation CTA */}
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <Wand2 className="w-4 h-4 text-white" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm text-blue-800 mb-1">
                              Turn this into social media content
                            </h4>
                            <p className="text-xs text-blue-600 mb-3 leading-relaxed">
                              Use AI to transform this industry news into engaging social media posts for your audience. 
                              Perfect for staying relevant and sharing valuable insights.
                            </p>
                            <Button 
                              onClick={() => handleCreateSocialPost(selectedArticle)}
                              size="sm"
                              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
                            >
                              <Share2 className="w-3 h-3 mr-2" />
                              Create Social Media Post
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="bg-muted/30 rounded-lg p-4 border-l-4 border-primary">
                        <p className="text-sm text-muted-foreground mb-2">
                          📖 Want more details? Click "Enhanced View" to see the full article content, images, and sections.
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Enhanced view provides complete article analysis, key insights, and better context for content creation.
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedArticle.category && (
                    <div className="flex items-center gap-2 pt-4 border-t">
                      <span className="text-sm text-muted-foreground">Category:</span>
                      <Badge variant="outline" className="text-xs">
                        {selectedArticle.category}
                      </Badge>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}