'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ExternalLink, 
  RefreshCw, 
  Calendar,
  User,
  ChevronLeft,
  ChevronRight,
  Eye,
  Clock,
  Rss
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';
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
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
  const [articles, setArticles] = useState<RSSArticle[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState<any>(null);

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
                <a 
                  key={article.id}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-muted/30 rounded-lg p-4 hover:bg-muted/50 transition-colors group"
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
                    <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary flex-shrink-0 ml-2 mt-1" />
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
                </a>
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
    </Card>
  );
}