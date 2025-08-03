'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useTemplate } from '@/contexts/TemplateContext';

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
  const router = useRouter();
  const { setSelectedTemplate } = useTemplate();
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
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    templateData?: any;
  }>({ open: false });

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
    
    try {
      // Check if intelligent selection would pick a different strategy
      if (onboardingData && currentCompanyId) {
        console.log('=== STRATEGY REFRESH - INTELLIGENT RE-EVALUATION ===');
        console.log('Current strategy:', strategy?.strategy_template?.name);
        console.log('Onboarding data available:', !!onboardingData);
        
        try {
          console.log('=== MAKING STRATEGY SELECTION API CALL ===');
          console.log('Company ID:', currentCompanyId);
          console.log('Onboarding Data structure:', Object.keys(onboardingData || {}));
          console.log('User object:', user);
          console.log('User ID:', user?.id);
          console.log('User email:', user?.email);
          console.log('User company_id:', user?.company_id);
          
          const authToken = apiClient.getAuthToken();
          console.log('Auth token available:', !!authToken);
          console.log('Auth token preview:', authToken ? authToken.substring(0, 50) + '...' : 'NONE');
          
          // Check if we have authentication
          if (!authToken) {
            console.error('❌ NO AUTH TOKEN FOUND');
            console.error('localStorage auth_token:', localStorage.getItem('auth_token'));
            console.error('Document cookies:', document.cookie);
            throw new Error('No authentication token available. Please log in again.');
          }
          
          console.log('✅ Auth token found:', authToken.substring(0, 20) + '...');
          
          // Test API accessibility first
          try {
            console.log('Testing API accessibility...');
            const healthCheck = await apiClient.request('/health');
            console.log('Health check successful:', healthCheck);
          } catch (healthError) {
            console.error('Health check failed:', healthError);
            throw new Error(`API not accessible: ${healthError.message}`);
          }
          
          // Test strategy templates endpoint (should work)
          console.log('=== TESTING STRATEGY TEMPLATES ENDPOINT ===');
          console.log('About to call getStrategyTemplates()...');
          
          try {
            const templatesCheck = await apiClient.getStrategyTemplates();
            console.log('✅ Strategy templates check successful:', templatesCheck.success);
            console.log('Templates data:', templatesCheck);
          } catch (templatesError: any) {
            console.error('❌ Strategy templates failed:', templatesError);
            console.error('Templates error type:', typeof templatesError);
            console.error('Templates error message:', templatesError?.message);
            console.error('Templates error stack:', templatesError?.stack);
            throw new Error(`Strategy API not working: ${templatesError.message}`);
          }
          
          const newSelection = await apiClient.selectStrategyForCompany(currentCompanyId, onboardingData);
          
          console.log('=== STRATEGY SELECTION RESPONSE ===');
          console.log('Full response:', newSelection);
          console.log('Success:', newSelection?.success);
          console.log('Selected strategy:', newSelection?.data?.selected_strategy);
          
          if (!newSelection?.success) {
            throw new Error(`Strategy selection failed: ${JSON.stringify(newSelection)}`);
          }
          
          if (!newSelection?.data?.selected_strategy) {
            throw new Error(`No strategy returned in response: ${JSON.stringify(newSelection.data)}`);
          }
          
          const currentStrategyKey = strategy?.strategy_template?.template_key;
          const newStrategyKey = newSelection.data.selected_strategy.template_key;
          const confidenceScore = newSelection.data.confidence_score;
          const reasoning = newSelection.data.reasoning;
          
          console.log('Current strategy key:', currentStrategyKey);
          console.log('New recommended strategy key:', newStrategyKey);
          console.log('Confidence score:', confidenceScore);
          console.log('Reasoning:', reasoning);
          
          if (currentStrategyKey !== newStrategyKey) {
            // Show prompt to update to better strategy
            const shouldUpdate = confirm(
              `A better strategy is available: "${newSelection.data.selected_strategy.name}" ` +
              `(${Math.round(confidenceScore * 100)}% match).\n\n` +
              `Would you like to update from "${strategy?.strategy_template?.name}"?\n\n` +
              `Reason: ${reasoning}`
            );
            
            if (shouldUpdate) {
              console.log('User confirmed strategy update');
              toast.success(`Updating to ${newSelection.data.selected_strategy.name}!`, {
                description: `${Math.round(confidenceScore * 100)}% compatibility match`
              });
              
              // The selectStrategyForCompany call already assigned the new strategy
              // Just reload the data to reflect the change
              await loadStrategyData();
              return;
            } else {
              console.log('User declined strategy update');
              toast.info('Keeping your current strategy', {
                description: 'You can refresh again anytime to re-evaluate'
              });
            }
          } else {
            console.log('Current strategy is still the best match');
            toast.success('Your current strategy is still the best match!', {
              description: `${Math.round(confidenceScore * 100)}% compatibility`
            });
          }
        } catch (strategyError: any) {
          console.error('=== STRATEGY SELECTION ERROR ===');
          console.error('Error object:', strategyError);
          console.error('Error message:', strategyError?.message);
          console.error('Error response:', strategyError?.response);
          console.error('Full error:', JSON.stringify(strategyError, null, 2));
          
          // Better error handling
          let errorMessage = 'Could not re-evaluate strategy';
          let errorTitle = 'Strategy Refresh Failed';
          
          if (strategyError?.message) {
            if (strategyError.message.includes('Not authenticated') || strategyError.message.includes('401') || strategyError.message.includes('403')) {
              errorTitle = 'Authentication Issue';
              errorMessage = 'Please refresh the page and try logging in again.';
            } else if (strategyError.message.includes('404') || strategyError.message.includes('Endpoint not found')) {
              errorTitle = 'Feature Not Available';
              errorMessage = 'Strategy re-evaluation is temporarily unavailable.';
            } else if (strategyError.message.includes('500')) {
              errorTitle = 'Server Error';
              errorMessage = 'The server is having issues. Please try again in a moment.';
            } else if (strategyError.message.includes('Network error') || strategyError.message.includes('fetch')) {
              errorTitle = 'Connection Error';
              errorMessage = 'Cannot connect to server. Please check your internet connection.';
            } else {
              // Ensure we don't show strategy names as error messages
              const cleanMessage = strategyError.message;
              if (cleanMessage && !cleanMessage.toLowerCase().includes('builder') && !cleanMessage.toLowerCase().includes('dominator')) {
                errorMessage = `Error: ${cleanMessage}`;
              } else {
                errorMessage = 'An unexpected error occurred. Please try again.';
              }
            }
          }
          
          toast.error(errorTitle, {
            description: errorMessage
          });
        }
      } else {
        console.log('No onboarding data available for intelligent refresh');
        toast.info('Strategy refreshed', {
          description: 'Complete your onboarding for intelligent strategy recommendations'
        });
      }
      
      // Always reload current data
      await loadStrategyData();
      
    } catch (error: any) {
      console.error('Refresh failed:', error);
      toast.error('Refresh failed', {
        description: error.message || 'Please try again'
      });
    } finally {
      setRefreshing(false);
    }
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
      
      console.log('=== STRATEGY SELECTION DEBUG ===');
      console.log('Company ID:', currentCompanyId);
      console.log('Company Data:', companyData);
      console.log('Onboarding Data:', onboardingData);
      
      // Try intelligent strategy selection with onboarding data, fallback to default if endpoints don't exist
      if (onboardingData) {
        console.log('Attempting intelligent strategy selection with onboarding data');
        try {
          const strategySelection = await apiClient.selectStrategyForCompany(currentCompanyId, onboardingData);
          console.log('Strategy selection result:', strategySelection);
          
          toast.success(`Strategy Selected: ${strategySelection.data.selected_strategy.name}`, {
            description: `Confidence: ${Math.round(strategySelection.data.confidence_score * 100)}% - ${strategySelection.data.reasoning}`
          });
        } catch (strategyError: any) {
          console.warn('Intelligent strategy selection failed, trying default assignment:', strategyError);
          if (strategyError.message?.includes('404') || strategyError.message?.includes('Endpoint not found')) {
            try {
              await apiClient.assignDefaultStrategy(currentCompanyId);
              toast.success('Default strategy assigned', {
                description: 'Strategy endpoints not available - using fallback assignment'
              });
            } catch (defaultError: any) {
              console.error('Default strategy assignment also failed:', defaultError);
              throw new Error('Strategy system not available. Please contact support.');
            }
          } else {
            throw strategyError;
          }
        }
      } else {
        console.log('No onboarding data available, using default strategy assignment');
        try {
          await apiClient.assignDefaultStrategy(currentCompanyId);
          toast.success('Default strategy assigned', {
            description: 'Complete your onboarding for personalized strategy selection'
          });
        } catch (defaultError: any) {
          console.error('Default strategy assignment failed:', defaultError);
          if (defaultError.message?.includes('404') || defaultError.message?.includes('Endpoint not found')) {
            throw new Error('Strategy system not yet implemented. Database setup required.');
          } else {
            throw defaultError;
          }
        }
      }
      
      // Reload strategy data after assignment
      await loadStrategyData();
    } catch (err: any) {
      console.error('Failed to generate strategy:', err);
      setError(err.message || 'Failed to generate strategy');
      toast.error('Strategy generation failed', {
        description: err.message || 'Please try again'
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleConfirmNavigation = () => {
    if (confirmDialog.templateData) {
      // Set template data in context
      setSelectedTemplate(confirmDialog.templateData);
      // Navigate to create page
      router.push('/content/create');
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
          {error && error.includes('not yet implemented') ? (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
              <p className="text-blue-800 text-sm">
                <strong>Coming Soon:</strong> The intelligent strategy selection system is being developed. 
                For now, you can create content manually using templates.
              </p>
            </div>
          ) : (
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
          )}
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
              title="Re-evaluate strategy based on your current onboarding data"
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
            
            <div className="grid gap-3">
              {contentMix
                .filter(item => item.percentage > 0)
                .sort((a, b) => b.percentage - a.percentage)
                .map((item) => {
                  // Debug logging
                  console.log('Content mix item:', item);
                  console.log('Template ID:', item.content_template?.template_key);
                  console.log('Template Key:', item.content_template?.template_key);
                  
                  const handleTemplateClick = () => {
                    const templateData = {
                      id: item.content_template_id,
                      template_name: item.content_template.template_name,
                      template_emoji: item.content_template.template_emoji,
                      template_key: item.content_template.template_key,
                      prompt_content: item.content_template.prompt_content,
                      template_description: item.content_template.template_description,
                      strategyPercentage: item.percentage,
                      companyId: currentCompanyId || ''
                    };
                    
                    // Show confirmation dialog
                    setConfirmDialog({
                      open: true,
                      templateData
                    });
                  };
                  
                  // Get card color based on ranking and content type
                  const getCardColor = (index: number) => {
                    const colors = [
                      // Light theme: subtle backgrounds with dark text, Dark theme: the original dark colors
                      'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200 dark:bg-[#192334] dark:text-white dark:border-[#2a3441] dark:hover:bg-[#243040]', // Primary - light slate
                      'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100 dark:bg-[#1e1b2e] dark:text-white dark:border-[#2d2a3a] dark:hover:bg-[#252233]', // Secondary - light purple
                      'bg-green-50 text-green-800 border-green-200 hover:bg-green-100 dark:bg-[#1a2e1e] dark:text-white dark:border-[#293a2d] dark:hover:bg-[#213325]', // Tertiary - light green  
                      'bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100 dark:bg-[#2e251a] dark:text-white dark:border-[#3a322a] dark:hover:bg-[#332921]', // Quaternary - light orange
                      'bg-red-50 text-red-800 border-red-200 hover:bg-red-100 dark:bg-[#2e1a1a] dark:text-white dark:border-[#3a2929] dark:hover:bg-[#332121]' // Quinary - light red
                    ];
                    return colors[index % colors.length];
                  };

                  const cardIndex = contentMix
                    .filter(item => item.percentage > 0)
                    .sort((a, b) => b.percentage - a.percentage)
                    .findIndex(sortedItem => sortedItem.id === item.id);

                  return (
                    <Alert 
                      key={item.id} 
                      className={`cursor-pointer transition-all duration-200 border-2 ${getCardColor(cardIndex)}`}
                      onClick={handleTemplateClick}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">
                            {item.content_template.template_emoji}
                          </span>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold">
                              {item.content_template.template_name}
                            </span>
                            <AlertDescription className="text-xs opacity-70 mt-0">
                              {item.content_template.template_description || 'Click to create content'}
                            </AlertDescription>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary" className="text-xs bg-white/20 text-current border-current/30 dark:bg-white/20 dark:text-white dark:border-white/30">
                            {item.percentage}%
                          </Badge>
                          <Eye className="w-4 h-4 opacity-70" />
                        </div>
                      </div>
                    </Alert>
                  );
                })}
              
            </div>
          </div>
        )}


        <div className="text-xs text-muted-foreground text-center pt-2">
          Strategy assigned on {new Date(strategy.assigned_at).toLocaleDateString()}
        </div>
      </CardContent>

      {/* Template Selection Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog({ open })}
        title={`Create ${confirmDialog.templateData?.template_name} Content?`}
        description={`This will take you to the content editor where you can customize and generate your ${confirmDialog.templateData?.template_name.toLowerCase()} content.\n\nYou'll be able to:\n• Customize platform settings\n• Add custom instructions\n• Preview the personalized prompt\n• Generate AI-powered content`}
        confirmText="Continue to Editor"
        cancelText="Cancel"
        onConfirm={handleConfirmNavigation}
      />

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