'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Layout, 
  Image, 
  Type, 
  Palette, 
  Star, 
  TrendingUp,
  Heart,
  MessageCircle,
  Calendar,
  Gift,
  Sparkles,
  Eye,
  Loader2
} from 'lucide-react';
import { useTemplate } from '@/contexts/TemplateContext';
import { useAuth } from '@/lib/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

interface LeftSidebarProps {
  selectedTemplate: string | null;
  onTemplateSelect: (template: string) => void;
  onGenerateFromTemplate: (template: string) => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onContentGenerate?: (generatedContent: any) => void;
}

interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  preview: string;
  color: string;
  icon: any;
  isPopular?: boolean;
}

const templates: Template[] = [
  {
    id: 'announcement',
    name: 'Announcement',
    category: 'business',
    description: 'Share important news and updates',
    preview: '📢 Big news to share!',
    color: 'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300',
    icon: TrendingUp,
    isPopular: true
  },
  {
    id: 'product-showcase',
    name: 'Product Showcase',
    category: 'business',
    description: 'Highlight your products beautifully',
    preview: '✨ Check out our latest!',
    color: 'bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300',
    icon: Star,
    isPopular: true
  },
  {
    id: 'behind-the-scenes',
    name: 'Behind the Scenes',
    category: 'engagement',
    description: 'Show your process and team',
    preview: '👀 Behind the scenes...',
    color: 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300',
    icon: Heart
  },
  {
    id: 'question-poll',
    name: 'Question & Poll',
    category: 'engagement',
    description: 'Engage audience with questions',
    preview: '🤔 What do you think?',
    color: 'bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300',
    icon: MessageCircle
  },
  {
    id: 'seasonal-holiday',
    name: 'Seasonal/Holiday',
    category: 'seasonal',
    description: 'Celebrate holidays and seasons',
    preview: '🎉 Happy holidays!',
    color: 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300',
    icon: Gift
  },
  {
    id: 'event-promotion',
    name: 'Event Promotion',
    category: 'promotional',
    description: 'Promote events and webinars',
    preview: '📅 Join us for...',
    color: 'bg-cyan-100 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300',
    icon: Calendar
  }
];

const categories = [
  { id: 'all', name: 'All Templates', count: templates.length },
  { id: 'business', name: 'Business', count: templates.filter(t => t.category === 'business').length },
  { id: 'engagement', name: 'Engagement', count: templates.filter(t => t.category === 'engagement').length },
  { id: 'promotional', name: 'Promotional', count: templates.filter(t => t.category === 'promotional').length },
  { id: 'seasonal', name: 'Seasonal', count: templates.filter(t => t.category === 'seasonal').length }
];

export function LeftSidebar({ selectedTemplate, onTemplateSelect, onGenerateFromTemplate, activeTab = 'templates', onTabChange, onContentGenerate }: LeftSidebarProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const { selectedTemplate: templateData } = useTemplate();
  const { user } = useAuth();
  
  // Generation Settings State
  const [platform, setPlatform] = useState('facebook');
  const [customInstructions, setCustomInstructions] = useState('');
  const [includeImage, setIncludeImage] = useState(true);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [companyData, setCompanyData] = useState<any>(null);
  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [personalizedPrompt, setPersonalizedPrompt] = useState<string>('');
  
  const platforms = [
    { value: 'facebook', label: 'Facebook', icon: '📘' },
    { value: 'instagram', label: 'Instagram', icon: '📷' },
    { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
    { value: 'twitter', label: 'Twitter/X', icon: '🐦' }
  ];
  
  // Fetch company data when template is selected
  useEffect(() => {
    if (templateData && templateData.companyId && !companyData) {
      fetchCompanyData();
    }
  }, [templateData, companyData]);
  
  // Update personalized prompt when data changes
  useEffect(() => {
    console.log('[LeftSidebar] Processing prompt with:', {
      hasPrompt: !!templateData?.prompt_content,
      hasCompanyData: !!companyData,
      hasOnboardingData: !!onboardingData,
      platform
    });
    
    if (templateData?.prompt_content) {
      try {
        let processedPrompt = templateData.prompt_content;
        
        if (companyData && onboardingData) {
          console.log('[LeftSidebar] Replacing variables with real data...');
          processedPrompt = apiClient.replacePromptVariables(
            templateData.prompt_content, 
            companyData, 
            onboardingData
          );
          console.log('[LeftSidebar] After variable replacement:', processedPrompt.substring(0, 200) + '...');
        } else {
          console.log('[LeftSidebar] Missing data for variable replacement:', {
            companyData: !!companyData,
            onboardingData: !!onboardingData
          });
        }
        
        // Replace platform-specific rules
        const platformRules = getPlatformRules(platform);
        console.log('[LeftSidebar] Applying platform rules:', platformRules);
        
        // Replace all rules_file placeholders
        Object.entries(platformRules).forEach(([key, value]) => {
          const placeholder = `{rules_file.${key}}`;
          const beforeCount = (processedPrompt.match(new RegExp(placeholder.replace(/[{}]/g, '\\\\$&'), 'g')) || []).length;
          processedPrompt = processedPrompt.replace(new RegExp(placeholder.replace(/[{}]/g, '\\\\$&'), 'g'), value);
          if (beforeCount > 0) {
            console.log(`[LeftSidebar] Replaced ${beforeCount} instances of ${placeholder} with "${value}"`);
          }
        });
        
        // Replace generic platform-specific placeholders
        const platformReplacements = {
          'platform-specific rules': platformRules.caption_length,
          'platform-specific count': platformRules.hashtag_count,
          'platform-specific emoji rules': platformRules.emoji_rules,
          'platform-specific mention frequency': platformRules.brand_mention_frequency,
          'platform-specific product rules': platformRules.product_mention_rules,
          'platform-specific tone': platformRules.tone_style,
          'platform-specific CTA style': platformRules.call_to_action_style,
          // Add any remaining placeholders that might be missed
          '{rules_file.content_structure}': platformRules.content_structure
        };
        
        // Apply generic replacements
        Object.entries(platformReplacements).forEach(([placeholder, value]) => {
          const regex = new RegExp(placeholder, 'g');
          const beforeCount = (processedPrompt.match(regex) || []).length;
          processedPrompt = processedPrompt.replace(regex, value);
          if (beforeCount > 0) {
            console.log(`[LeftSidebar] Replaced ${beforeCount} instances of "${placeholder}" with "${value}"`);
          }
        });
        
        console.log('[LeftSidebar] Final processed prompt length:', processedPrompt.length);
        setPersonalizedPrompt(processedPrompt);
      } catch (error) {
        console.error('Error processing prompt:', error);
        setPersonalizedPrompt(templateData.prompt_content || '');
      }
    } else {
      setPersonalizedPrompt('');
    }
  }, [templateData?.prompt_content, companyData, onboardingData, platform]);
  
  const fetchCompanyData = async () => {
    if (!templateData?.companyId) return;
    
    try {
      console.log('[LeftSidebar] Fetching company data for:', templateData.companyId);
      const company = await apiClient.getCompany(templateData.companyId);
      console.log('[LeftSidebar] Company data received:', company);
      
      // Handle nested API response structure - company data might be in response.data.company
      const actualCompanyData = company.data?.company || company.data || company;
      console.log('[LeftSidebar] Actual company data:', actualCompanyData);
      
      setCompanyData(actualCompanyData);
      setOnboardingData(actualCompanyData.onboarding_data || {});
      
      console.log('[LeftSidebar] Onboarding data set:', actualCompanyData.onboarding_data);
    } catch (error) {
      console.error('Failed to fetch company data:', error);
    }
  };
  
  const getPlatformRules = (platformValue: string) => {
    const rules = {
      facebook: {
        caption_length: '2200 characters max',
        hashtag_count: '3-5 hashtags',
        emoji_rules: 'Use 2-3 relevant emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Natural integration',
        tone_style: 'Conversational and engaging',
        call_to_action_style: 'Clear and direct',
        content_structure: 'Hook + Value + CTA structure'
      },
      instagram: {
        caption_length: '2200 characters max',
        hashtag_count: '5-10 hashtags',
        emoji_rules: 'Use 3-5 relevant emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Visual-first approach',
        tone_style: 'Visual and inspiring',
        call_to_action_style: 'Story-driven',
        content_structure: 'Visual story + Engagement + Action'
      },
      linkedin: {
        caption_length: '1300 characters max',
        hashtag_count: '3-5 hashtags',
        emoji_rules: 'Use 1-2 professional emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Professional context',
        tone_style: 'Professional and insightful',
        call_to_action_style: 'Business-focused',
        content_structure: 'Insight + Evidence + Professional CTA'
      },
      twitter: {
        caption_length: '280 characters max',
        hashtag_count: '1-3 hashtags',
        emoji_rules: 'Use 1-2 relevant emojis',
        brand_mention_frequency: 'Once per post',
        product_mention_rules: 'Concise mention',
        tone_style: 'Concise and engaging',
        call_to_action_style: 'Short and punchy',
        content_structure: 'Quick hook + Value + Brief CTA'
      }
    };
    
    return rules[platformValue as keyof typeof rules] || rules.facebook;
  };
  
  const handleGenerateContent = async () => {
    if (!user || !templateData) {
      console.error('[LeftSidebar] Missing user or template data:', { user: !!user, templateData: !!templateData });
      return;
    }
    
    // Use the personalized prompt if available, otherwise fall back to original
    const promptToUse = personalizedPrompt || templateData.prompt_content;
    
    console.log('[LeftSidebar] Generating content with:', {
      company_id: templateData.companyId,
      template_id: templateData.id,
      template_key: templateData.template_key,
      platform,
      custom_instructions: customInstructions.trim() || undefined,
      include_image: includeImage,
      using_personalized_prompt: !!personalizedPrompt
    });
    
    console.log('[LeftSidebar] Prompt being used (first 200 chars):', promptToUse?.substring(0, 200));
    
    setIsGenerating(true);
    try {
      const response = await apiClient.generateContent({
        company_id: templateData.companyId,
        template_id: templateData.id,
        template_key: templateData.template_key,
        platform,
        custom_instructions: customInstructions.trim() || undefined,
        include_image: includeImage,
        personalized_prompt: personalizedPrompt // Send the processed prompt
      });
      
      console.log('[LeftSidebar] Generation response:', response);
      
      if (response.status === 'success' && onContentGenerate) {
        onContentGenerate(response.generated_content);
        // Show success message
        toast.success('Content generated successfully!', {
          description: `Generated in ${response.generation_time_ms}ms`
        });
      } else {
        console.error('[LeftSidebar] Generation failed:', response);
        toast.error('Content generation failed', {
          description: response.error_message || 'Please try again'
        });
      }
    } catch (error: any) {
      console.error('Content generation error:', error);
      toast.error('Content generation failed', {
        description: error.message || 'Please try again'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const filteredTemplates = activeCategory === 'all' 
    ? templates 
    : templates.filter(t => t.category === activeCategory);

  return (
    <div className="w-80 border-r bg-background">
      <Tabs value={activeTab} onValueChange={onTabChange} className="h-full flex flex-col">
        <div className="border-b px-4 py-3">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="templates" className="text-xs">
              <Layout className="h-4 w-4 mr-1" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="elements" className="text-xs">
              <Image className="h-4 w-4 mr-1" />
              Elements
            </TabsTrigger>
            <TabsTrigger value="text" className="text-xs">
              <Type className="h-4 w-4 mr-1" />
              Text
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <TabsContent value="templates" className="p-4 space-y-4 m-0">
            {templateData ? (
              /* Selected Template Generation Settings */
              <div className="space-y-4">
                {/* Template Selection */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Selected Template</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{templateData.template_emoji}</span>
                      <div className="flex-1">
                        <div className="font-medium text-sm">{templateData.template_name}</div>
                        <Badge variant="secondary" className="text-xs mt-1">
                          {templateData.strategyPercentage}% of strategy
                        </Badge>
                      </div>
                    </div>
                    
                    {templateData.template_description && (
                      <p className="text-xs text-muted-foreground">
                        {templateData.template_description}
                      </p>
                    )}
                    
                    {/* Template Switcher */}
                    <div className="pt-2 border-t">
                      <Label className="text-xs font-medium mb-2 block">Switch Template</Label>
                      <Select value={templateData.template_key} onValueChange={(value) => {
                        // TODO: Add template switching logic
                        console.log('Switch to template:', value);
                      }}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Choose different template" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="goal_aligned_post">
                            <div className="flex items-center gap-2">
                              <span>🎯</span>
                              <span className="text-xs">Goal-Aligned Post</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="product_showcase">
                            <div className="flex items-center gap-2">
                              <span>✨</span>
                              <span className="text-xs">Product Showcase</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="brand_personality">
                            <div className="flex items-center gap-2">
                              <span>💫</span>
                              <span className="text-xs">Brand Personality Post</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="business_introduction">
                            <div className="flex items-center gap-2">
                              <span>🏢</span>
                              <span className="text-xs">Business Introduction</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Generation Settings */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Generation Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Platform Selection */}
                    <div className="space-y-2">
                      <Label htmlFor="platform" className="text-xs font-medium">Platform</Label>
                      <Select value={platform} onValueChange={setPlatform}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Select platform" />
                        </SelectTrigger>
                        <SelectContent>
                          {platforms.map((p) => (
                            <SelectItem key={p.value} value={p.value}>
                              <div className="flex items-center gap-2">
                                <span>{p.icon}</span>
                                <span className="text-xs">{p.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                    </div>


                    {/* Show Prompt Preview Toggle */}
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="show-prompt" className="text-xs font-medium">Show Prompt Preview</Label>
                        <p className="text-xs text-muted-foreground">
                          View personalized prompt
                        </p>
                      </div>
                      <Switch
                        id="show-prompt"
                        checked={showPromptPreview}
                        onCheckedChange={setShowPromptPreview}
                      />
                    </div>

                    {/* Prompt Preview - Moved here */}
                    {showPromptPreview && personalizedPrompt && (
                      <div className="space-y-2">
                        <div className="bg-muted p-3 rounded-md text-xs max-h-32 overflow-y-auto">
                          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
                            {personalizedPrompt || 'Loading personalized prompt...'}
                          </pre>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          {personalizedPrompt.includes('{') ? (
                            <>
                              <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                              <span className="text-yellow-600">Some placeholders not replaced - check company data</span>
                            </>
                          ) : (
                            <>
                              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                              <span className="text-green-600">Fully personalized with your business data</span>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Include Image Toggle */}
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="include-image" className="text-xs font-medium">Include Image</Label>
                        <p className="text-xs text-muted-foreground">
                          Generate AI image descriptions
                        </p>
                      </div>
                      <Switch
                        id="include-image"
                        checked={includeImage}
                        onCheckedChange={setIncludeImage}
                      />
                    </div>

                    {/* Generate Content Button */}
                    <Button 
                      onClick={handleGenerateContent}
                      disabled={isGenerating}
                      className="w-full"
                      size="sm"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 mr-2" />
                          Generate Content
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

              </div>
            ) : (
              /* No Template Selected - Show Categories */
              <div className="space-y-4">
                <div className="text-center py-8">
                  <Layout className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium mb-2">No Template Selected</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Select a template from your content strategy to get started
                  </p>
                  <Button variant="outline" size="sm" onClick={() => window.history.back()}>
                    Back to Strategy
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="elements" className="p-4 space-y-4 m-0">
            <div className="text-center py-8">
              <Image className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-sm font-medium mb-2">Visual Elements</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Add shapes, icons, and graphics to your post
              </p>
              <Button variant="outline" size="sm">
                Coming Soon
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="text" className="p-4 space-y-4 m-0">
            <div className="text-center py-8">
              <Type className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-sm font-medium mb-2">Text Styles</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Customize fonts, colors, and text effects
              </p>
              <Button variant="outline" size="sm">
                Coming Soon
              </Button>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}