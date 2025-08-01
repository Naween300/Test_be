'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Loader2, Sparkles, Copy, Download, Eye, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import React, { Suspense } from 'react';
import { apiClient, ContentGenerationRequest, GeneratedContent } from '@/lib/api';

interface ContentGenerationModalProps {
  template: {
    id: string;
    template_name: string;
    template_emoji: string;
    template_key: string;
    prompt_content?: string;
    template_description?: string;
  };
  companyId: string;
  trigger?: React.ReactNode;
  strategyPercentage?: number; // Usage percentage in strategy
}

export function ContentGenerationModal({ 
  template, 
  companyId, 
  trigger,
  strategyPercentage = 35 // Default percentage
}: ContentGenerationModalProps) {
  console.log('[ContentGenerationModal] Component loaded with:', { template, companyId, strategyPercentage });
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [customInstructions, setCustomInstructions] = useState('');
  const [platform, setPlatform] = useState('facebook');
  const [includeImage, setIncludeImage] = useState(true);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  
  // New state for personalized content
  const [companyData, setCompanyData] = useState<any>(null);
  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [personalizedPrompt, setPersonalizedPrompt] = useState<string>('');

  const platforms = [
    { value: 'facebook', label: 'Facebook', icon: '📘' },
    { value: 'instagram', label: 'Instagram', icon: '📷' },
    { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
    { value: 'twitter', label: 'Twitter/X', icon: '🐦' }
  ];

  // Fetch company data when modal opens
  useEffect(() => {
    console.log('[ContentGenerationModal] useEffect triggered:', { isOpen, companyId, hasCompanyData: !!companyData });
    if (isOpen && companyId && !companyData) {
      const fetchCompanyData = async () => {
        console.log('[ContentGenerationModal] Fetching company data...');
        setIsLoadingData(true);
        try {
          const company = await apiClient.getCompany(companyId);
          console.log('[ContentGenerationModal] Company data fetched:', company);
          setCompanyData(company);
          setOnboardingData(company.onboarding_data || {});
        } catch (error) {
          console.error('Failed to fetch company data:', error);
          toast.error('Failed to load company data');
        } finally {
          setIsLoadingData(false);
        }
      };
      fetchCompanyData();
    }
  }, [isOpen, companyId, companyData]);

  // Update personalized prompt when data or platform changes
  useEffect(() => {
    console.log('[ContentGenerationModal] Processing prompt with data:', { 
      hasPromptContent: !!template.prompt_content,
      hasCompanyData: !!companyData,
      hasOnboardingData: !!onboardingData,
      platform 
    });
    
    if (template.prompt_content) {
      try {
        let processedPrompt = template.prompt_content;
        
        // If we have company and onboarding data, replace variables
        if (companyData && onboardingData) {
          console.log('[ContentGenerationModal] Replacing variables with real data...');
          processedPrompt = apiClient.replacePromptVariables(
            template.prompt_content, 
            companyData, 
            onboardingData
          );
        }
        
        // Replace platform-specific rules placeholders
        const platformRules = getPlatformRules(platform);
        
        // Replace rules file placeholders with actual platform rules
        Object.entries(platformRules).forEach(([key, value]) => {
          const placeholder = `{rules_file.${key}}`;
          processedPrompt = processedPrompt.replace(new RegExp(placeholder.replace(/[{}]/g, '\\\\$&'), 'g'), value);
        });
        
        console.log('[ContentGenerationModal] Final processed prompt length:', processedPrompt.length);
        setPersonalizedPrompt(processedPrompt);
      } catch (error) {
        console.error('Error processing prompt:', error);
        setPersonalizedPrompt(template.prompt_content || '');
      }
    } else {
      setPersonalizedPrompt('');
    }
  }, [template.prompt_content, companyData, onboardingData, platform]);

  // Platform-specific rules (temporary until backend integration)
  const getPlatformRules = (platformValue: string) => {
    const rules = {
      facebook: {
        caption_length: '2200 characters max',
        hashtag_count: '3-5 hashtags',
        emoji_rules: 'Use 2-3 relevant emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Natural integration',
        tone_style: 'Conversational and engaging',
        call_to_action_style: 'Clear and direct'
      },
      instagram: {
        caption_length: '2200 characters max',
        hashtag_count: '5-10 hashtags',
        emoji_rules: 'Use 3-5 relevant emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Visual-first approach',
        tone_style: 'Visual and inspiring',
        call_to_action_style: 'Story-driven'
      },
      linkedin: {
        caption_length: '1300 characters max',
        hashtag_count: '3-5 hashtags',
        emoji_rules: 'Use 1-2 professional emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Professional context',
        tone_style: 'Professional and insightful',
        call_to_action_style: 'Business-focused'
      },
      twitter: {
        caption_length: '280 characters max',
        hashtag_count: '1-3 hashtags',
        emoji_rules: 'Use 1-2 relevant emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Concise mention',
        tone_style: 'Concise and engaging',
        call_to_action_style: 'Short and punchy'
      }
    };
    
    return rules[platformValue as keyof typeof rules] || rules.facebook;
  };

  const handleGenerate = async () => {
    if (!user || !user.id || !companyId) {
      toast.error('Please make sure you are logged in');
      return;
    }

    // Debug logging
    console.log('Template data:', template);
    console.log('Company ID:', companyId);
    console.log('Template ID:', template.id);
    console.log('Template Key:', template.template_key);

    if (!template.id || !template.template_key) {
      toast.error('Template data is incomplete. Please refresh the page and try again.');
      return;
    }

    setIsGenerating(true);
    try {
      const request: ContentGenerationRequest = {
        company_id: companyId,
        template_id: template.id,
        template_key: template.template_key,
        platform,
        custom_instructions: customInstructions.trim() || undefined,
        include_image: includeImage
      };

      console.log('Request being sent:', request);

      const response = await apiClient.generateContent(request);
      
      if (response.status === 'success') {
        setGeneratedContent(response.generated_content);
        toast.success('Content generated successfully!', {
          description: `Generated in ${response.generation_time_ms}ms`
        });
      } else {
        throw new Error(response.error_message || 'Generation failed');
      }
    } catch (error) {
      console.error('Content generation error:', error);
      toast.error('Failed to generate content', {
        description: error instanceof Error ? error.message : 'Please try again'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyContent = async () => {
    if (!generatedContent) return;
    
    const contentText = `${generatedContent.caption}\n\n${generatedContent.hashtags.join(' ')}`;
    
    try {
      await navigator.clipboard.writeText(contentText);
      toast.success('Content copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy content');
    }
  };

  const handleReset = () => {
    setGeneratedContent(null);
    setCustomInstructions('');
    setShowPromptPreview(false);
  };

  const formatHashtags = (hashtags: string[]) => {
    return hashtags.map(tag => tag.startsWith('#') ? tag : `#${tag}`).join(' ');
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Generate Content
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{template.template_emoji}</span>
            {template.template_name}
            <Badge variant="destructive" className="ml-2">UPDATED</Badge>
          </DialogTitle>
          <DialogDescription>
            Create AI-powered content using your company data and this template
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Generation Settings */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Generation Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Platform Selection */}
                <div className="space-y-2">
                  <Label htmlFor="platform">Platform</Label>
                  <Select value={platform} onValueChange={setPlatform}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {platforms.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <div className="flex items-center gap-2">
                            <span>{p.icon}</span>
                            <span>{p.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {/* Platform Rules Preview */}
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-md text-xs">
                    <div className="font-medium text-blue-900 mb-1">
                      {platforms.find(p => p.value === platform)?.label} Rules:
                    </div>
                    <div className="text-blue-700 space-y-1">
                      <div>• {getPlatformRules(platform).caption_length}</div>
                      <div>• {getPlatformRules(platform).hashtag_count}</div>
                      <div>• {getPlatformRules(platform).tone_style} tone</div>
                    </div>
                  </div>
                </div>

                {/* Custom Instructions */}
                <div className="space-y-2">
                  <Label htmlFor="instructions">
                    Custom Instructions 
                    <span className="text-sm text-muted-foreground ml-1">(optional)</span>
                  </Label>
                  <Textarea
                    id="instructions"
                    placeholder="Add any specific requirements, tone adjustments, or additional context..."
                    value={customInstructions}
                    onChange={(e) => setCustomInstructions(e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Include Image Toggle */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="include-image">Include Image Description</Label>
                    <p className="text-sm text-muted-foreground">
                      Generate AI-powered image descriptions
                    </p>
                  </div>
                  <Switch
                    id="include-image"
                    checked={includeImage}
                    onCheckedChange={setIncludeImage}
                  />
                </div>

                {/* Prompt Preview Toggle */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="show-prompt">Show Prompt Preview</Label>
                    <p className="text-sm text-muted-foreground">
                      View the personalized prompt before generation
                    </p>
                  </div>
                  <Switch
                    id="show-prompt"
                    checked={showPromptPreview}
                    onCheckedChange={setShowPromptPreview}
                  />
                </div>


                {generatedContent && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handleReset}
                      className="flex-1"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Generate New
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Prompt Preview */}
            {showPromptPreview && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Content Generation Prompt
                    <Badge variant="secondary" className="ml-2">
                      Fully Personalized
                    </Badge>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Creates compelling {template.template_name.toLowerCase()} using exact onboarding data with rules compliance
                  </p>
                </CardHeader>
                <CardContent>
                  {/* Platform Selection - Added at top */}
                  <div className="mb-4 space-y-2">
                    <Label htmlFor="platform-select">Social Media Platform</Label>
                    <Select value={platform} onValueChange={setPlatform}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select platform" />
                      </SelectTrigger>
                      <SelectContent>
                        {platforms.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            <div className="flex items-center gap-2">
                              <span>{p.icon}</span>
                              <span>{p.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {/* Platform Rules Preview */}
                    <div className="bg-blue-50 border border-blue-200 p-3 rounded-md text-xs">
                      <div className="font-medium text-blue-900 mb-1">
                        {platforms.find(p => p.value === platform)?.label} Rules:
                      </div>
                      <div className="text-blue-700 space-y-1">
                        <div>• {getPlatformRules(platform).caption_length}</div>
                        <div>• {getPlatformRules(platform).hashtag_count}</div>
                        <div>• {getPlatformRules(platform).tone_style} tone</div>
                      </div>
                    </div>
                  </div>
                  {isLoadingData ? (
                    <div className="flex items-center justify-center p-8">
                      <Loader2 className="w-6 h-6 animate-spin mr-2" />
                      <span className="text-sm text-muted-foreground">Loading personalized content...</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {personalizedPrompt ? (
                        <>
                          <div className="bg-muted p-4 rounded-md text-sm max-h-64 overflow-y-auto">
                            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
                              {personalizedPrompt}
                            </pre>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-green-600">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            Prompt fully personalized with your business data
                          </div>
                        </>
                      ) : (
                        <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-md">
                          <p className="text-sm text-yellow-800">
                            ⚠️ Company data not yet loaded. Prompt will be personalized when data is available.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Usage in Strategy */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Usage in Strategy:</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  This content type represents <span className="font-semibold text-foreground">{strategyPercentage}%</span> of your content strategy mix.
                </p>
                <div className="space-y-3">
                  <div className="text-lg font-semibold">Ready to Generate Content</div>
                  <p className="text-sm text-muted-foreground">
                    Create AI-powered content using this personalized prompt
                  </p>
                  <Button 
                    onClick={handleGenerate} 
                    disabled={isGenerating || isLoadingData}
                    className="w-full"
                    size="lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating Content...
                      </>
                    ) : isLoadingData ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Loading Data...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate Content
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Generated Content */}
          <div className="space-y-6">
            {generatedContent ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Generated Content
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyContent}
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Platform Badge */}
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {platforms.find(p => p.value === generatedContent.platform)?.icon}
                      {platforms.find(p => p.value === generatedContent.platform)?.label}
                    </Badge>
                    <Badge variant="outline">
                      {generatedContent.content_type}
                    </Badge>
                  </div>

                  {/* Caption */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Caption</Label>
                    <div className="bg-muted p-3 rounded-md">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {generatedContent.caption}
                      </p>
                    </div>
                  </div>

                  {/* Hashtags */}
                  {generatedContent.hashtags && generatedContent.hashtags.length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Hashtags</Label>
                      <div className="bg-muted p-3 rounded-md">
                        <p className="text-sm text-blue-600 font-medium">
                          {formatHashtags(generatedContent.hashtags)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Image Description */}
                  {generatedContent.image_description && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Image Description</Label>
                      <div className="bg-muted p-3 rounded-md">
                        <p className="text-sm leading-relaxed">
                          {generatedContent.image_description}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Use this description with DALL-E, Midjourney, or other AI image generators
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Sparkles className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Ready to Generate</h3>
                  <p className="text-muted-foreground mb-4">
                    Click "Generate Content" to create AI-powered social media content using your company data
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Badge variant="outline">Personalized</Badge>
                    <Badge variant="outline">AI-Powered</Badge>
                    <Badge variant="outline">Platform-Optimized</Badge>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}