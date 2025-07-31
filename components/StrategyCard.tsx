'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Target, 
  Calendar, 
  TrendingUp, 
  Users, 
  Zap, 
  BarChart3, 
  RefreshCw,
  Settings,
  ChevronRight,
  Sparkles,
  Eye,
  Wand2
} from 'lucide-react';
import { apiClient, CompanyStrategy, StrategyContentMix, OnboardingData, ContentGenerationRequest, ContentGenerationResponse } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import dynamic from 'next/dynamic';
import { SafeContentGenerationModal } from '@/components/SafeContentGenerationModal';
import { toast } from 'sonner';

// Dynamic import to prevent SSR issues and chunk loading errors
const ContentGenerationModal = dynamic(
  () => import('@/components/ContentGenerationModal').then(mod => ({ default: mod.ContentGenerationModal })),
  { 
    ssr: false,
    loading: () => (
      <Button
        variant="outline"
        size="sm"
        className="h-7 px-2 text-xs opacity-50"
        disabled
      >
        <Sparkles className="w-3 h-3 mr-1" />
        Loading...
      </Button>
    )
  }
);

interface StrategyCardProps {
  companyId?: string;
  className?: string;
}

export default function StrategyCard({ companyId, className = '' }: StrategyCardProps) {
  const { user } = useAuth();
  console.log('StrategyCard - Current user:', user);
  console.log('StrategyCard - User company_id:', user?.company_id);
  console.log('StrategyCard - Provided companyId:', companyId);
  const [strategy, setStrategy] = useState<CompanyStrategy | null>(null);
  const [contentMix, setContentMix] = useState<StrategyContentMix[]>([]);
  const [companyData, setCompanyData] = useState<any>(null);
  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [generatingItems, setGeneratingItems] = useState<Set<string>>(new Set());
  const [generatedContent, setGeneratedContent] = useState<ContentGenerationResponse | null>(null);
  const [showGeneratedContent, setShowGeneratedContent] = useState(false);
  const [hashtagCount, setHashtagCount] = useState(3);

  const currentCompanyId = companyId || user?.company_id;

  useEffect(() => {
    if (currentCompanyId) {
      loadStrategyData();
    }
  }, [currentCompanyId]);

  const loadStrategyData = async () => {
    if (!currentCompanyId) {
      console.warn('StrategyCard: No company ID provided');
      return;
    }

    console.log('Loading strategy data for company ID:', currentCompanyId);

    try {
      setLoading(true);
      setError(null);

      // Load company data and onboarding information in parallel
      const [strategyResponse, companyResponse] = await Promise.all([
        apiClient.getCompanyStrategy(currentCompanyId).catch((err) => {
          console.log('Strategy API error:', err);
          return null;
        }),
        apiClient.getCompany(currentCompanyId).catch((err) => {
          console.log('Company API error:', err);
          alert(`Company API Error: ${err.message}\nCompany ID: ${currentCompanyId}`);
          return null;
        })
      ]);

      // Set company data if available
      if (companyResponse) {
        console.log('Company Response:', companyResponse);
        
        // Handle nested API response structure - company data is in response.data.company
        const actualCompanyData = companyResponse.data?.company || companyResponse.data || companyResponse;
        console.log('Actual Company Data:', actualCompanyData);
        
        setCompanyData(actualCompanyData);
        setOnboardingData(actualCompanyData.onboarding_data || null);
      }

      // Load company strategy
      if (strategyResponse?.success) {
        const companyStrategy = strategyResponse.data.company_strategy;
        setStrategy(companyStrategy);

        // Load content mix for this strategy
        try {
          const contentMixResponse = await apiClient.getStrategyContentMix(
            companyStrategy.strategy_template_id
          );
          
          if (contentMixResponse.success) {
            setContentMix(contentMixResponse.data.content_mix);
          }
        } catch (contentMixError: any) {
          // Content mix is optional, don't fail the whole component
          console.warn('Could not load content mix:', contentMixError?.message || contentMixError);
          setContentMix([]);
        }
      }
    } catch (err: any) {
      
      // Check if this is a "no strategy found" error (404)
      if (err.message && (
        err.message.includes('No active strategy found for this company') ||
        err.message.includes('Endpoint not found') ||
        err.message.includes('404')
      )) {
        // This means tables exist but no strategy is assigned - let the component show "Generate Strategy"
        setStrategy(null);
        setError(null);
      } else if (err.message && err.message.includes('Not authenticated')) {
        setError('Authentication required. Please log in again.');
      } else if (err.message && err.message.includes('Invalid authentication token')) {
        setError('Invalid authentication. Please log in again.');
      } else if (err.message && (
        err.message.includes('relation') && err.message.includes('does not exist') ||
        err.message.includes('table') && err.message.includes('not found') ||
        err.message.includes('500')
      )) {
        setError('Strategy system not yet set up. Database tables need to be created.');
      } else {
        setError(err.message || 'Failed to load strategy information');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadStrategyData();
    setRefreshing(false);
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPlatformIcon = (platform: string) => {
    // You can expand this with actual platform icons
    switch (platform.toLowerCase()) {
      case 'facebook':
        return '📘';
      case 'instagram':
        return '📷';
      case 'linkedin':
        return '💼';
      case 'twitter':
        return '🐦';
      case 'tiktok':
        return '🎵';
      case 'youtube':
        return '📺';
      default:
        return '🌐';
    }
  };

  if (loading) {
    return (
      <Card className={`${className}`}>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-primary" />
            <CardTitle>Content Strategy</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="w-full h-4 bg-muted rounded animate-pulse" />
            <div className="w-3/4 h-4 bg-muted rounded animate-pulse" />
            <div className="w-1/2 h-4 bg-muted rounded animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={`${className} border-red-200`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-red-500" />
              <CardTitle className="text-red-700">Strategy Setup Required</CardTitle>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-red-600 text-sm mb-3">{error}</p>
          {error.includes('Strategy system not yet set up') && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-3">
              <p className="text-yellow-800 text-xs">
                <strong>Setup Required:</strong> The strategy database tables need to be created. 
                Please ask your administrator to run the database initialization.
              </p>
            </div>
          )}
          <Button 
            variant="outline" 
            className="mt-3" 
            onClick={handleRefresh}
            disabled={refreshing}
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleGenerateStrategy = async () => {
    if (!currentCompanyId) return;
    
    try {
      setRefreshing(true);
      setError(null);
      
      await apiClient.assignDefaultStrategy(currentCompanyId);
      
      // Reload strategy data after assignment
      await loadStrategyData();
    } catch (err: any) {
      console.error('Failed to generate strategy:', err);
      setError(err.message || 'Failed to generate strategy');
    } finally {
      setRefreshing(false);
    }
  };

  const handleDirectGenerate = async (item: any) => {
    if (!user || !user.id || !currentCompanyId) {
      toast.error('Please make sure you are logged in');
      return;
    }

    // Debug the actual data structure
    console.log('Full item data:', item);
    console.log('Template ID options:', {
      contentTemplateId: item.content_template?.id,
      content_template_id: item.content_template_id,
      templateId: item.template_id,
      id: item.id
    });
    console.log('Template Key options:', {
      contentTemplateKey: item.content_template?.template_key,
      templateKey: item.template_key,
      itemTemplateKey: item.template_key
    });

    // Try different possible locations for template data - based on StrategyContentMix interface
    const templateId = item.content_template_id || item.content_template?.id || item.template_id || item.id;
    const templateKey = item.content_template?.template_key;
    
    console.log('Selected values:', { templateId, templateKey });

    if (!templateId || !templateKey) {
      toast.error(`Template data is incomplete. Missing: ${!templateId ? 'ID' : ''} ${!templateKey ? 'Key' : ''}. Please refresh the page and try again.`);
      return;
    }

    // Add to generating set
    setGeneratingItems(prev => new Set(prev).add(templateId));

    try {
      const request: ContentGenerationRequest = {
        company_id: currentCompanyId,
        template_id: templateId,
        template_key: templateKey,
        platform: 'facebook', // Default platform
        include_image: true
      };

      const response = await apiClient.generateContent(request);
      
      if (response.status === 'success') {
        toast.success('Content generated successfully!', {
          description: `Generated in ${response.generation_time_ms}ms`
        });
        
        // Store the generated content and show modal
        setGeneratedContent(response);
        setShowGeneratedContent(true);
        console.log('Generated content:', response.generated_content);
      } else {
        throw new Error(response.error_message || 'Generation failed');
      }
    } catch (error) {
      console.error('Content generation error:', error);
      toast.error('Failed to generate content', {
        description: error instanceof Error ? error.message : 'Please try again'
      });
    } finally {
      // Remove from generating set
      setGeneratingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(templateId);
        return newSet;
      });
    }
  };

  if (!strategy) {
    return (
      <Card className={`${className} border-yellow-200`}>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            <CardTitle>Strategy Setup</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            No content strategy assigned yet. Let's create one based on your company profile.
          </p>
          <Button 
            onClick={handleGenerateStrategy}
            disabled={refreshing}
            className="w-full"
          >
            {refreshing ? (
              <RefreshCw className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Target className="w-4 h-4 mr-2" />
            )}
            Generate Strategy
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${className}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-primary" />
            <div>
              <CardTitle className="text-lg">
                {strategy.custom_name || strategy.strategy_template.name}
              </CardTitle>
              <CardDescription>
                Active Content Strategy
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge 
              variant="outline" 
              className={getComplexityColor(strategy.strategy_template.complexity)}
            >
              {strategy.strategy_template.complexity} complexity
            </Badge>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Strategy Overview */}
        <div>
          <p className="text-sm text-muted-foreground mb-3">
            {strategy.strategy_template.description}
          </p>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium">
                  {strategy.custom_posting_frequency || strategy.strategy_template.posting_frequency} posts/week
                </p>
                <p className="text-xs text-muted-foreground">Posting frequency</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">
                  ${strategy.strategy_template.budget_min}-${strategy.strategy_template.budget_max}
                </p>
                <p className="text-xs text-muted-foreground">Budget range</p>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Platform Priority */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h4 className="font-medium">Priority Platforms</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {strategy.strategy_template.platform_priority.map((platform, index) => (
              <Badge key={platform} variant="secondary" className="text-xs">
                <span className="mr-1">{getPlatformIcon(platform)}</span>
                {platform}
                {index === 0 && <span className="ml-1 text-xs">🥇</span>}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Content Mix */}
        {contentMix.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-purple-500" />
                <h4 className="font-medium">Content Mix</h4>
              </div>
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-3">
              {contentMix
                .filter(item => item.percentage > 0)
                .sort((a, b) => b.percentage - a.percentage)
                .slice(0, 4) // Show top 4
                .map((item) => {
                  // Debug logging
                  console.log('Content mix item:', item);
                  console.log('Template ID:', item.content_template?.template_key);
                  console.log('Template Key:', item.content_template?.template_key);
                  
                  return (
                <div key={item.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Dialog>
                      <DialogTrigger asChild>
                        <div className="flex items-center space-x-2 cursor-pointer hover:bg-muted/50 rounded p-1 -m-1">
                          <span className="text-sm">
                            {item.content_template.template_emoji}
                          </span>
                          <span className="text-sm font-medium hover:text-primary">
                            {item.content_template.template_name}
                          </span>
                          <Eye className="w-3 h-3 text-muted-foreground" />
                        </div>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle className="flex items-center space-x-2">
                            <span>{item.content_template.template_emoji}</span>
                            <span>{item.content_template.template_name}</span>
                          </DialogTitle>
                          <DialogDescription>
                            {item.content_template.template_description}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">Content Generation Prompt:</h4>
                              {companyData ? (
                                <Badge variant="secondary" className={`text-xs ${onboardingData ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                  {onboardingData ? 'Fully Personalized' : 'Partially Personalized'}
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-xs">
                                  Template View
                                </Badge>
                              )}
                            </div>
                            <div className="bg-muted p-3 rounded-md text-sm max-h-96 overflow-y-auto">
                              <pre className="whitespace-pre-wrap font-mono">
                                {companyData && item.content_template.prompt_content
                                  ? apiClient.replacePromptVariables(
                                      item.content_template.prompt_content,
                                      companyData,
                                      onboardingData
                                    )
                                  : item.content_template.prompt_content || 'No prompt content available'
                                }
                              </pre>
                            </div>
                            {!companyData ? (
                              <div className="text-xs text-muted-foreground mt-2 space-y-1">
                                <p>ℹ️ No company data available for personalization.</p>
                                <p className="text-red-500">Debug: CompanyData={companyData ? 'Present' : 'Missing'}, OnboardingData={onboardingData ? 'Present' : 'Missing'}</p>
                              </div>
                            ) : !onboardingData ? (
                              <div className="text-xs text-muted-foreground mt-2 space-y-1">
                                <p>⚠️ Using basic company info. Complete onboarding for full personalization.</p>
                                <p className="text-blue-500">Some variables replaced with company data and defaults.</p>
                              </div>
                            ) : (
                              <p className="text-xs text-green-600 mt-2">
                                ✅ Prompt fully personalized with your business data
                              </p>
                            )}
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Usage in Strategy:</h4>
                            <p className="text-sm text-muted-foreground">
                              This content type represents <strong>{item.percentage}%</strong> of your content strategy mix.
                            </p>
                          </div>
                          
                          {/* Generate Content Section */}
                          <div className="border-t pt-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium text-sm">Ready to Generate Content</h4>
                                <p className="text-xs text-muted-foreground">
                                  Create AI-powered content using this personalized prompt
                                </p>
                              </div>
                              <Button 
                                className="h-9 px-4"
                                onClick={() => handleDirectGenerate(item)}
                                disabled={generatingItems.has(item.content_template_id)}
                              >
                                {generatingItems.has(item.content_template_id) ? (
                                  <>
                                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                    Generating...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Generate Content
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    {/* Actions - Just show percentage */}
                    <div className="flex items-center">
                      <span className="text-sm text-muted-foreground">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                </div>
                  );
                })}
              
              {contentMix.filter(item => item.percentage > 0).length > 4 && (
                <Button variant="ghost" size="sm" className="w-full mt-2">
                  <ChevronRight className="w-4 h-4 mr-1" />
                  View all {contentMix.length} content types
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="pt-2">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm">
              <Users className="w-4 h-4 mr-2" />
              View Details
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Customize
            </Button>
          </div>
        </div>

        <div className="text-xs text-muted-foreground text-center pt-2">
          Strategy assigned on {new Date(strategy.assigned_at).toLocaleDateString()}
        </div>
      </CardContent>

      {/* Generated Content Modal */}
      <Dialog open={showGeneratedContent} onOpenChange={setShowGeneratedContent}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Generated Content
            </DialogTitle>
            <DialogDescription>
              AI-generated content ready for your social media
            </DialogDescription>
          </DialogHeader>
          
          {generatedContent && (
            <div className="space-y-6">
              {/* Generation Info */}
              <div className="flex items-center justify-between text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                <span>Generated in {generatedContent.generation_time_ms}ms</span>
                <span className="capitalize">{generatedContent.generated_content.platform}</span>
              </div>

              {/* Caption with Hashtags */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Caption & Hashtags
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Hashtags:</span>
                    <select 
                      className="bg-background border rounded px-2 py-1 text-xs"
                      value={hashtagCount}
                      onChange={(e) => setHashtagCount(parseInt(e.target.value))}
                    >
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                    </select>
                  </div>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <p className="text-sm leading-relaxed whitespace-pre-line">
                    {generatedContent.generated_content.caption}
                    
                    {generatedContent.generated_content.hashtags.slice(0, hashtagCount).map(hashtag => `#${hashtag}`).join(' ')}
                  </p>
                </div>
              </div>

              {/* Generated Image */}
              {generatedContent.generated_content.image_url && (
                <div className="space-y-2">
                  <h4 className="font-medium">Generated Image</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <img 
                      src={generatedContent.generated_content.image_url} 
                      alt="Generated content image"
                      className="w-full max-w-md mx-auto rounded-lg shadow-sm"
                      onError={(e) => {
                        console.error('Image failed to load:', generatedContent.generated_content.image_url);
                        e.currentTarget.style.display = 'none';
                        // Create error message element if not already exists
                        if (!e.currentTarget.parentElement?.querySelector('.image-error')) {
                          const errorDiv = document.createElement('div');
                          errorDiv.className = 'image-error text-center text-sm text-muted-foreground p-4 border border-dashed border-muted-foreground/20 rounded-lg';
                          errorDiv.innerHTML = `
                            <div class="flex flex-col items-center gap-2">
                              <span class="text-xl">🖼️</span>
                              <span>Image temporarily unavailable</span>
                              <span class="text-xs">DALL-E URLs expire after a short time</span>
                            </div>
                          `;
                          e.currentTarget.parentElement?.appendChild(errorDiv);
                        }
                      }}
                      onLoad={() => {
                        console.log('Image loaded successfully:', generatedContent.generated_content.image_url);
                      }}
                    />
                  </div>
                </div>
              )}


              {/* Content Type */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Content Type:</span>
                <Badge variant="outline" className="capitalize">
                  {generatedContent.generated_content.content_type}
                </Badge>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={() => {
                    const hashtagText = generatedContent.generated_content.hashtags.slice(0, hashtagCount).map(h => `#${h}`).join(' ');
                    navigator.clipboard.writeText(
                      `${generatedContent.generated_content.caption}\n\n${hashtagText}`
                    );
                    toast.success('Content copied to clipboard!');
                  }}
                  className="flex-1"
                >
                  Copy Content
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setShowGeneratedContent(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}