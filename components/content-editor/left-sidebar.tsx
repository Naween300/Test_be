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
import { PlatformIcon } from '@/components/ui/platform-icon';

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

// Helper function to get template icons based on template key
const getTemplateIcon = (templateKey: string): string => {
  const iconMap: Record<string, string> = {
    'custom': '✏️',
    'goal_aligned_post': '🎯',
    'product_showcase': '✨',
    'service_showcase': '🔧',
    'service_process_post': '⚙️',
    'brand_personality_post': '💫',
    'business_introduction_post': '🏢',
    'educational_post': '🧠',
    'community_engagement_post': '👥',
    'behind_the_scenes_post': '🎬',
    'customer_testimonial_post': '⭐',
    'promotional_post': '📢',
    'seasonal_holiday_post': '🎉',
    'event_promotion_post': '📅',
    'industry_insights_post': '📊',
    'how_to_guide_post': '📝',
    'user_generated_content_post': '📸',
    'company_culture_post': '🤝',
    'trending_topic_post': '🔥',
    'milestone_celebration_post': '🏆'
  };
  return iconMap[templateKey] || '📝';
};

// Helper function to filter templates based on business type
const filterTemplatesByBusinessType = (templates: any[], businessType: string): any[] => {
  console.log('[LeftSidebar] Filtering templates for business type:', businessType);
  console.log('[LeftSidebar] Available templates before filtering:', templates.map(t => t.template_key));
  
  // Always include custom template
  const customTemplate = templates.find(t => t.template_key === 'custom');
  const otherTemplates = templates.filter(t => t.template_key !== 'custom');
  
  // Define which templates are appropriate for which business types
  const templateBusinessTypeMap: Record<string, string[]> = {
    'product_showcase': ['products', 'both'],
    'service_showcase': ['services', 'both'],
    'service_process_post': ['services', 'both'],
    'goal_aligned_post': ['products', 'services', 'both'], // Universal
    'brand_personality_post': ['products', 'services', 'both'], // Universal
    'business_introduction_post': ['products', 'services', 'both'], // Universal
    'educational_post': ['products', 'services', 'both'], // Universal
    'community_engagement_post': ['products', 'services', 'both'], // Universal
    'behind_the_scenes_post': ['products', 'services', 'both'], // Universal
    'customer_testimonial_post': ['products', 'services', 'both'], // Universal
    'promotional_post': ['products', 'services', 'both'], // Universal
    'seasonal_holiday_post': ['products', 'services', 'both'], // Universal
    'event_promotion_post': ['products', 'services', 'both'], // Universal
    'industry_insights_post': ['products', 'services', 'both'], // Universal
    'how_to_guide_post': ['services', 'both'], // More relevant for services
    'user_generated_content_post': ['products', 'both'], // More relevant for products
    'company_culture_post': ['products', 'services', 'both'], // Universal
    'trending_topic_post': ['products', 'services', 'both'], // Universal
    'milestone_celebration_post': ['products', 'services', 'both'] // Universal
  };
  
  // Filter templates based on business type
  const filteredTemplates = otherTemplates.filter(template => {
    const allowedBusinessTypes = templateBusinessTypeMap[template.template_key];
    if (!allowedBusinessTypes) {
      // If not in the map, assume it's universal
      return true;
    }
    return allowedBusinessTypes.includes(businessType);
  });
  
  console.log('[LeftSidebar] Filtered templates:', filteredTemplates.map(t => t.template_key));
  
  // Return custom template first, then filtered templates
  return customTemplate ? [customTemplate, ...filteredTemplates] : filteredTemplates;
};

export function LeftSidebar({ selectedTemplate, onTemplateSelect, onGenerateFromTemplate, activeTab = 'templates', onTabChange, onContentGenerate }: LeftSidebarProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const { selectedTemplate: templateData, isLoading: templateLoading } = useTemplate();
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
  const [availableTemplates, setAvailableTemplates] = useState<any[]>([
    // Custom template as the first option
    {
      template_key: 'custom',
      template_name: 'Custom',
      template_emoji: '✏️',
      template_description: 'Create your own custom content without pre-built templates',
      strategyPercentage: 0,
      isCustom: true
    },
    // Fallback templates in case database templates aren't available
    {
      template_key: 'goal_aligned_post',
      template_name: 'Goal-Aligned Post',
      template_emoji: '🎯',
      template_description: 'Creates goal-oriented posts aligned with business objectives',
      strategyPercentage: 25,
      prompt_content: 'You are a social media content expert creating a goal-aligned post. Generate a complete post including caption, hashtags, and detailed image description that aligns with the business goals and follows {rules_file.content_structure}.'
    },
    {
      template_key: 'product_showcase',
      template_name: 'Product Showcase',
      template_emoji: '✨',
      template_description: 'Creates compelling product showcase posts using exact onboarding data with rules compliance',
      strategyPercentage: 35,
      prompt_content: 'You are a social media content expert creating a product showcase post. Generate a complete post including caption, hashtags, and detailed image description that showcases products effectively following {rules_file.content_structure}.'
    },
    {
      template_key: 'brand_personality_post',
      template_name: 'Brand Personality Post',
      template_emoji: '💫',  
      template_description: 'Showcases brand personality and values',
      strategyPercentage: 20,
      prompt_content: 'You are a social media content expert creating a brand personality post. Generate a complete post including caption, hashtags, and detailed image description that reflects the brand personality and follows {rules_file.content_structure}.'
    },
    {
      template_key: 'business_introduction_post',
      template_name: 'Business Introduction',
      template_emoji: '🏢',
      template_description: 'Introduces your business to new audiences',
      strategyPercentage: 20,
      prompt_content: 'You are a social media content expert creating a business introduction post. Generate a complete post including caption, hashtags, and detailed image description that introduces the business effectively and follows {rules_file.content_structure}.'
    }
  ]);
  const [currentTemplate, setCurrentTemplate] = useState<any>(null);
  
  const platforms = [
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'twitter', label: 'Twitter/X' }
  ];
  
  // Fetch company data and available templates when template is selected
  useEffect(() => {
    console.log('[LeftSidebar] === CHECKING TEMPLATE FETCH TRIGGER ===');
    console.log('[LeftSidebar] templateLoading:', templateLoading);
    console.log('[LeftSidebar] templateData:', !!templateData);
    console.log('[LeftSidebar] templateData.companyId:', templateData?.companyId);
    console.log('[LeftSidebar] companyData:', !!companyData);
    
    // Only proceed if template loading is complete and we have template data
    if (!templateLoading && templateData && templateData.companyId) {
      if (!companyData) {
        console.log('[LeftSidebar] Calling fetchCompanyData');
        fetchCompanyData();
      }
      console.log('[LeftSidebar] Calling fetchAvailableTemplates');
      fetchAvailableTemplates();
    } else if (!templateLoading && !templateData) {
      console.log('[LeftSidebar] Template loading complete but no template data found');
      
      // If user is available but no template is selected, fetch real templates for direct access
      if (user?.company_id) {
        console.log('[LeftSidebar] Setting up templates for direct access - fetching real database templates');
        
        // First, fetch company data if needed
        if (!companyData) {
          console.log('[LeftSidebar] Calling fetchCompanyData for direct access');
          fetchCompanyData();
        }
        
        // Then fetch real database templates using user's company_id
        fetchAvailableTemplatesForDirectAccess(user.company_id);
      }
    }
  }, [templateData, companyData, templateLoading, user?.company_id]);
  
  // Initialize current template when templateData changes
  useEffect(() => {
    console.log('[LeftSidebar] === TEMPLATE INITIALIZATION DEBUG ===');
    console.log('[LeftSidebar] templateData:', templateData);
    console.log('[LeftSidebar] availableTemplates:', availableTemplates);
    console.log('[LeftSidebar] currentTemplate:', currentTemplate);
    
    if (templateData) {
      // Find matching template in availableTemplates or create one
      const matchingTemplate = availableTemplates.find(t => t.template_key === templateData.template_key);
      console.log('[LeftSidebar] matchingTemplate found:', matchingTemplate);
      
      if (matchingTemplate) {
        console.log('[LeftSidebar] Using matching template from availableTemplates');
        setCurrentTemplate(matchingTemplate);
      } else {
        console.log('[LeftSidebar] No matching template found, creating from templateData');
        const createdTemplate = {
          template_key: templateData.template_key,
          template_name: templateData.template_name,
          template_emoji: templateData.template_emoji,
          template_description: templateData.template_description,
          strategyPercentage: templateData.strategyPercentage,
          prompt_content: templateData.prompt_content,
          isCustom: templateData.isCustom
        };
        console.log('[LeftSidebar] Created template:', createdTemplate);
        setCurrentTemplate(createdTemplate);
      }
    } else if (!currentTemplate && availableTemplates.length > 0) {
      // If no templateData and no currentTemplate, default to Custom template
      const customTemplate = availableTemplates.find(t => t.template_key === 'custom');
      if (customTemplate) {
        console.log('[LeftSidebar] Setting default custom template');
        setCurrentTemplate(customTemplate);
      }
    }
  }, [templateData, availableTemplates]);
  
  // Update personalized prompt when data changes
  useEffect(() => {
    // Use currentTemplate if it exists (selected template), otherwise use templateData (database)
    const activeTemplate = currentTemplate || templateData;
    console.log('[LeftSidebar] === PROMPT PROCESSING DEBUG ===');
    console.log('[LeftSidebar] templateData:', templateData);
    console.log('[LeftSidebar] currentTemplate:', currentTemplate);
    console.log('[LeftSidebar] activeTemplate:', activeTemplate);
    console.log('[LeftSidebar] activeTemplate.prompt_content:', activeTemplate?.prompt_content);
    console.log('[LeftSidebar] activeTemplate.isCustom:', activeTemplate?.isCustom);
    console.log('[LeftSidebar] Processing prompt with:', {
      hasPrompt: !!activeTemplate?.prompt_content,
      hasCompanyData: !!companyData,
      hasOnboardingData: !!onboardingData,
      platform,
      activeTemplate: activeTemplate?.template_key,
      isCustomTemplate: !!activeTemplate?.isCustom,
      usingDatabaseTemplate: !!templateData?.prompt_content,
      usingFallbackTemplate: !templateData?.prompt_content && !!currentTemplate?.prompt_content,
      promptPreview: activeTemplate?.prompt_content?.substring(0, 150) + '...'
    });
    
    // Skip prompt processing for custom templates
    if (activeTemplate?.isCustom) {
      console.log('[LeftSidebar] Skipping prompt processing for custom template');
      setPersonalizedPrompt('');
      return;
    }
    
    if (activeTemplate?.prompt_content) {
      try {
        let processedPrompt = activeTemplate.prompt_content;
        
        if (companyData && onboardingData) {
          console.log('[LeftSidebar] Replacing variables with real data...');
          processedPrompt = apiClient.replacePromptVariables(
            activeTemplate.prompt_content, 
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
        setPersonalizedPrompt(activeTemplate?.prompt_content || '');
      }
    } else {
      setPersonalizedPrompt('');
    }
  }, [currentTemplate?.prompt_content, templateData?.prompt_content, companyData, onboardingData, platform, currentTemplate, templateData]);
  
  const fetchCompanyData = async () => {
    const companyId = templateData?.companyId || user?.company_id;
    if (!companyId) return;
    
    try {
      console.log('[LeftSidebar] Fetching company data for:', companyId);
      const company = await apiClient.getCompany(companyId);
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
  
  const fetchAvailableTemplates = async () => {
    if (!templateData?.companyId) return;
    
    try {
      console.log('[LeftSidebar] Fetching real templates from company strategy:', templateData.companyId);
      
      // Create custom template for this company
      const customTemplate = {
        template_key: 'custom',
        template_name: 'Custom',
        template_emoji: '✏️',
        template_description: 'Create your own custom content without pre-built templates',
        strategyPercentage: 0,
        companyId: templateData.companyId,
        isCustom: true
      };
      
      // Get the actual company strategy first
      const strategyResponse = await apiClient.getCompanyStrategy(templateData.companyId);
      console.log('[LeftSidebar] Company strategy response:', strategyResponse);
      
      if (strategyResponse.success && strategyResponse.data?.company_strategy) {
        const companyStrategy = strategyResponse.data.company_strategy;
        console.log('[LeftSidebar] Company strategy found:', companyStrategy.strategy_template?.name);
        
        // Now get the content mix for this strategy template
        if (companyStrategy.strategy_template_id) {
          console.log('[LeftSidebar] Fetching content mix for strategy template:', companyStrategy.strategy_template_id);
          
          try {
            const contentMixResponse = await apiClient.getStrategyContentMix(companyStrategy.strategy_template_id);
            console.log('[LeftSidebar] Strategy content mix response:', contentMixResponse);
            
            if (contentMixResponse.success && contentMixResponse.data?.content_mix) {
              const contentMix = contentMixResponse.data.content_mix;
              console.log('[LeftSidebar] Real database templates from content mix:', contentMix);
              
              // Convert content mix to templates format
              const formattedTemplates = contentMix.map((mixItem: any) => {
                const template = mixItem.content_template;
                console.log('[LeftSidebar] Processing template from mix:', template.template_key, 'prompt length:', template.prompt_content?.length);
                return {
                  id: mixItem.content_template_id,
                  template_key: template.template_key,
                  template_name: template.template_name,
                  template_emoji: template.template_emoji || getTemplateIcon(template.template_key),
                  template_description: template.template_description || `Template for ${template.template_name}`,
                  strategyPercentage: mixItem.percentage || 25,
                  prompt_content: template.prompt_content,
                  companyId: templateData.companyId
                };
              });
              
              console.log('[LeftSidebar] Formatted real templates from content mix:', formattedTemplates);
              console.log('[LeftSidebar] Sample template prompt:', formattedTemplates[0]?.prompt_content?.substring(0, 200));
              
              // Filter templates based on company's business type
              const businessType = onboardingData?.businessClassification?.businessType || 
                                 onboardingData?.step1?.businessType || 
                                 companyData?.business_type || 
                                 'both'; // Default to 'both' if no business type found
              
              console.log('[LeftSidebar] Company business type for filtering:', businessType);
              
              // Apply business type filtering
              const filteredTemplates = filterTemplatesByBusinessType([customTemplate, ...formattedTemplates], businessType);
              setAvailableTemplates(filteredTemplates);
              return;
            } else {
              console.warn('[LeftSidebar] No content mix found for strategy template');
            }
          } catch (mixError) {
            console.error('[LeftSidebar] Error fetching strategy content mix:', mixError);
          }
        } else {
          console.warn('[LeftSidebar] No strategy_template_id found in company strategy');
        }
        
        // Fallback: Check if content_templates exists directly (legacy)
        if (companyStrategy.content_templates) {
          const realTemplates = companyStrategy.content_templates;
          console.log('[LeftSidebar] Found legacy content_templates:', realTemplates);
          
          const formattedTemplates = realTemplates.map((template: any) => {
            console.log('[LeftSidebar] Processing legacy template:', template.template_key, 'prompt length:', template.prompt_content?.length);
            return {
              id: template.id,
              template_key: template.template_key,
              template_name: template.template_name,
              template_emoji: template.template_emoji || getTemplateIcon(template.template_key),
              template_description: template.template_description || `Template for ${template.template_name}`,
              strategyPercentage: template.strategyPercentage || 25,
              prompt_content: template.prompt_content || template.template_content || template.content || template.prompt,
              companyId: templateData.companyId
            };
          });
          
          // Filter templates based on company's business type
          const businessType = onboardingData?.businessClassification?.businessType || 
                             onboardingData?.step1?.businessType || 
                             companyData?.business_type || 
                             'both';
          
          console.log('[LeftSidebar] Legacy - Company business type for filtering:', businessType);
          const filteredTemplates = filterTemplatesByBusinessType([customTemplate, ...formattedTemplates], businessType);
          setAvailableTemplates(filteredTemplates);
          return;
        }
        
        console.warn('[LeftSidebar] No templates found in company strategy response');
        console.log('[LeftSidebar] Strategy response structure:', JSON.stringify(strategyResponse, null, 2));
        
        // Even if no strategy templates, always show Custom + fallback templates
        const fallbackTemplates = availableTemplates.filter(t => t.template_key !== 'custom');
        setAvailableTemplates([customTemplate, ...fallbackTemplates]);
      } else {
        console.warn('[LeftSidebar] No company strategy found in response');
        
        // Even if no strategy templates, always show Custom + fallback templates
        const fallbackTemplates = availableTemplates.filter(t => t.template_key !== 'custom');
        setAvailableTemplates([customTemplate, ...fallbackTemplates]);
      }
    } catch (error) {
      console.error('Failed to fetch company strategy templates:', error);
      
      // On error, still ensure Custom is available with current fallback templates
      const customTemplate = {
        template_key: 'custom',
        template_name: 'Custom',
        template_emoji: '✏️',
        template_description: 'Create your own custom content without pre-built templates',
        strategyPercentage: 0,
        companyId: templateData.companyId,
        isCustom: true
      };
      const fallbackTemplates = availableTemplates.filter(t => t.template_key !== 'custom');
      setAvailableTemplates([customTemplate, ...fallbackTemplates]);
    }
  };
  
  const fetchAvailableTemplatesForDirectAccess = async (companyId: string) => {
    try {
      console.log('[LeftSidebar] Fetching real templates for direct access, company:', companyId);
      
      // First fetch company data to get business type
      let directAccessCompanyData = null;
      let directAccessOnboardingData = null;
      
      try {
        directAccessCompanyData = await apiClient.getCompany(companyId);
        console.log('[LeftSidebar] Direct access company data:', directAccessCompanyData);
        
        // Handle nested API response structure
        const actualCompanyData = directAccessCompanyData.data?.company || directAccessCompanyData.data || directAccessCompanyData;
        directAccessCompanyData = actualCompanyData;
        directAccessOnboardingData = actualCompanyData.onboarding_data || {};
      } catch (error) {
        console.warn('[LeftSidebar] Could not fetch company data for direct access:', error);
      }
      
      // Create custom template for this company
      const customTemplate = {
        template_key: 'custom',
        template_name: 'Custom',
        template_emoji: '✏️',
        template_description: 'Create your own custom content without pre-built templates', 
        strategyPercentage: 0,
        companyId: companyId,
        isCustom: true
      };
      
      // Get the actual company strategy first
      const strategyResponse = await apiClient.getCompanyStrategy(companyId);
      console.log('[LeftSidebar] Direct access strategy response:', strategyResponse);
      
      if (strategyResponse.success && strategyResponse.data?.company_strategy) {
        const companyStrategy = strategyResponse.data.company_strategy;
        console.log('[LeftSidebar] Direct access company strategy found:', companyStrategy.strategy_template?.name);
        
        // Now get the content mix for this strategy template
        if (companyStrategy.strategy_template_id) {
          console.log('[LeftSidebar] Direct access fetching content mix for strategy template:', companyStrategy.strategy_template_id);
          
          try {
            const contentMixResponse = await apiClient.getStrategyContentMix(companyStrategy.strategy_template_id);
            console.log('[LeftSidebar] Direct access strategy content mix response:', contentMixResponse);
            
            if (contentMixResponse.success && contentMixResponse.data?.content_mix) {
              const contentMix = contentMixResponse.data.content_mix;
              console.log('[LeftSidebar] Direct access real database templates from content mix:', contentMix);
              
              // Convert content mix to templates format
              const formattedTemplates = contentMix.map((mixItem: any) => {
                const template = mixItem.content_template;
                console.log('[LeftSidebar] Direct access processing template from mix:', template.template_key, 'prompt length:', template.prompt_content?.length);
                return {
                  id: mixItem.content_template_id,
                  template_key: template.template_key,
                  template_name: template.template_name,
                  template_emoji: template.template_emoji || getTemplateIcon(template.template_key),
                  template_description: template.template_description || `Template for ${template.template_name}`,
                  strategyPercentage: mixItem.percentage || 25,
                  prompt_content: template.prompt_content,
                  companyId: companyId
                };
              });
              
              console.log('[LeftSidebar] Direct access formatted real templates from content mix:', formattedTemplates);
              console.log('[LeftSidebar] Direct access sample template prompt:', formattedTemplates[0]?.prompt_content?.substring(0, 200));
              
              // Filter templates based on company's business type
              const businessType = directAccessOnboardingData?.businessClassification?.businessType || 
                                 directAccessOnboardingData?.step1?.businessType || 
                                 directAccessCompanyData?.business_type || 
                                 'both'; // Default to 'both' if no business type found
              
              console.log('[LeftSidebar] Direct access company business type for filtering:', businessType);
              
              // Apply business type filtering
              const filteredTemplates = filterTemplatesByBusinessType([customTemplate, ...formattedTemplates], businessType);
              setAvailableTemplates(filteredTemplates);
              return;
            } else {
              console.warn('[LeftSidebar] Direct access no content mix found for strategy template');
            }
          } catch (mixError) {
            console.error('[LeftSidebar] Direct access error fetching strategy content mix:', mixError);
          }
        } else {
          console.warn('[LeftSidebar] Direct access no strategy_template_id found in company strategy');
        }
        
        // Fallback: Check if content_templates exists directly (legacy)
        if (companyStrategy.content_templates) {
          const realTemplates = companyStrategy.content_templates;
          console.log('[LeftSidebar] Direct access found legacy content_templates:', realTemplates);
          
          const formattedTemplates = realTemplates.map((template: any) => {
            console.log('[LeftSidebar] Direct access processing legacy template:', template.template_key, 'prompt length:', template.prompt_content?.length);
            return {
              id: template.id,
              template_key: template.template_key,
              template_name: template.template_name,
              template_emoji: template.template_emoji || getTemplateIcon(template.template_key),
              template_description: template.template_description || `Template for ${template.template_name}`,
              strategyPercentage: template.strategyPercentage || 25,
              prompt_content: template.prompt_content || template.template_content || template.content || template.prompt,
              companyId: companyId
            };
          });
          
          // Filter templates based on company's business type
          const businessType = directAccessOnboardingData?.businessClassification?.businessType || 
                             directAccessOnboardingData?.step1?.businessType || 
                             directAccessCompanyData?.business_type || 
                             'both';
          
          console.log('[LeftSidebar] Direct access legacy - Company business type for filtering:', businessType);
          const filteredTemplates = filterTemplatesByBusinessType([customTemplate, ...formattedTemplates], businessType);
          setAvailableTemplates(filteredTemplates);
          return;
        }
        
        console.warn('[LeftSidebar] Direct access - No templates found in company strategy response');
        console.log('[LeftSidebar] Direct access strategy response structure:', JSON.stringify(strategyResponse, null, 2));
        
        // Even if no strategy templates, always show Custom + fallback templates
        const fallbackTemplates = availableTemplates.filter(t => t.template_key !== 'custom');
        setAvailableTemplates([customTemplate, ...fallbackTemplates]);
      } else {
        console.warn('[LeftSidebar] Direct access - No company strategy found in response');
        
        // Even if no strategy templates, always show Custom + fallback templates
        const fallbackTemplates = availableTemplates.filter(t => t.template_key !== 'custom');
        setAvailableTemplates([customTemplate, ...fallbackTemplates]);
      }
    } catch (error) {
      console.error('Failed to fetch company strategy templates for direct access:', error);
      
      // On error, still ensure Custom is available with current fallback templates
      const customTemplate = {
        template_key: 'custom',
        template_name: 'Custom',
        template_emoji: '✏️',
        template_description: 'Create your own custom content without pre-built templates',
        strategyPercentage: 0,
        companyId: companyId,
        isCustom: true
      };
      const fallbackTemplates = availableTemplates.filter(t => t.template_key !== 'custom');
      setAvailableTemplates([customTemplate, ...fallbackTemplates]);
    }
  };
  
  const handleTemplateSwitch = (newTemplateKey: string) => {
    console.log('[LeftSidebar] === TEMPLATE SWITCHING DEBUG ===');
    console.log('[LeftSidebar] Switching to template:', newTemplateKey);
    console.log('[LeftSidebar] Current database template:', templateData?.template_key);
    console.log('[LeftSidebar] Current selected template:', currentTemplate?.template_key);
    console.log('[LeftSidebar] Available templates count:', availableTemplates.length);
    console.log('[LeftSidebar] Available templates:', availableTemplates.map(t => ({ 
      key: t.template_key, 
      name: t.template_name, 
      hasPrompt: !!t.prompt_content,
      isCustom: !!t.isCustom,
      promptPreview: t.prompt_content?.substring(0, 50) + '...'
    })));
    
    // Find the template in availableTemplates (which now contains real database templates)
    const selectedTemplate = availableTemplates.find(t => t.template_key === newTemplateKey);
    
    if (selectedTemplate) {
      console.log('[LeftSidebar] ✅ Found template:', selectedTemplate.template_name);
      console.log('[LeftSidebar] Template type:', selectedTemplate.isCustom ? 'Custom' : 'Database');
      console.log('[LeftSidebar] Template has prompt_content:', !!selectedTemplate.prompt_content);
      console.log('[LeftSidebar] Template prompt length:', selectedTemplate.prompt_content?.length || 0);
      console.log('[LeftSidebar] Template prompt preview:', selectedTemplate.prompt_content?.substring(0, 150));
      
      // For custom templates, don't try to process prompts
      if (selectedTemplate.isCustom) {
        console.log('[LeftSidebar] Setting custom template - no prompt processing needed');
        setCurrentTemplate(selectedTemplate);
        setPersonalizedPrompt(''); // Clear any previous prompt
      } else {
        console.log('[LeftSidebar] Setting database template - will process prompt');
        console.log('[LeftSidebar] About to set currentTemplate to:', {
          template_key: selectedTemplate.template_key,
          template_name: selectedTemplate.template_name,
          has_prompt_content: !!selectedTemplate.prompt_content
        });
        
        // Set the selected template
        setCurrentTemplate(selectedTemplate);
        
        // Clear personalized prompt to force regeneration
        setPersonalizedPrompt('');
      }
    } else {
      console.error('[LeftSidebar] ❌ Template not found in available templates:', newTemplateKey);
      console.error('[LeftSidebar] Available template keys:', availableTemplates.map(t => t.template_key));
      console.error('[LeftSidebar] This is why you\'re seeing fallback templates!');
    }
  };
  
  const getTemplateIcon = (templateKey: string) => {
    const templateIcons = {
      'custom': '✏️',
      'goal_aligned_post': '🎯',
      'product_showcase': '✨',
      'brand_personality_post': '💫',
      'business_introduction_post': '🏢'
    };
    return templateIcons[templateKey as keyof typeof templateIcons] || '📝';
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
    // Use currentTemplate if it exists (selected template), otherwise use templateData (database)
    const activeTemplate = currentTemplate || templateData;
    if (!user || !activeTemplate) {
      console.error('[LeftSidebar] Missing user or template data:', { user: !!user, activeTemplate: !!activeTemplate });
      return;
    }
    
    // Use the personalized prompt if available, otherwise fall back to original
    const promptToUse = personalizedPrompt || activeTemplate.prompt_content;
    
    console.log('[LeftSidebar] Generating content with:', {
      company_id: activeTemplate.companyId || templateData.companyId,
      template_id: activeTemplate.id || templateData.id,
      template_key: activeTemplate.template_key,
      platform,
      custom_instructions: customInstructions.trim() || undefined,
      include_image: includeImage,
      using_personalized_prompt: !!personalizedPrompt
    });
    
    console.log('[LeftSidebar] Prompt being used (first 200 chars):', promptToUse?.substring(0, 200));
    
    setIsGenerating(true);
    try {
      const response = await apiClient.generateContent({
        company_id: activeTemplate.companyId || templateData.companyId,
        template_id: activeTemplate.id || templateData.id,
        template_key: activeTemplate.template_key,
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
            {templateLoading ? (
              /* Loading Template Data */
              <div className="space-y-4">
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 mx-auto mb-4 text-muted-foreground animate-spin" />
                  <h3 className="text-sm font-medium mb-2">Loading Template</h3>
                  <p className="text-xs text-muted-foreground">
                    Restoring your content template...
                  </p>
                </div>
              </div>
            ) : templateData ? (
              /* Selected Template Generation Settings */
              <div className="space-y-4">
                {/* Platform Selection - Moved to top outside cards */}
                <div className="space-y-2">
                  <Label htmlFor="platform" className="text-xs font-medium">Platform</Label>
                  <Select value={platform} onValueChange={setPlatform}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Select platform">
                        <div className="flex items-center gap-2">
                          <PlatformIcon platform={platform} size={16} />
                          <span>{platforms.find(p => p.value === platform)?.label}</span>
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {platforms.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <div className="flex items-center gap-2">
                            <PlatformIcon platform={p.value} size={16} />
                            <span className="text-xs">{p.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* Template Selection */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Select Template</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Template Switcher - Moved to top */}
                    <div>
                      <Select 
                        value={(() => {
                          const preferredValue = currentTemplate?.template_key || templateData?.template_key || 'custom';
                          console.log('[LeftSidebar] Preferred Select value:', preferredValue);
                          console.log('[LeftSidebar] Available template keys:', availableTemplates.map(t => t.template_key));
                          
                          // Check if preferred value exists in available options
                          const valueExists = availableTemplates.some(t => t.template_key === preferredValue);
                          console.log('[LeftSidebar] Preferred value exists in options:', valueExists);
                          
                          if (valueExists) {
                            return preferredValue;
                          } else if (availableTemplates.length > 0) {
                            // Fall back to first available template if preferred doesn't exist
                            console.log('[LeftSidebar] Falling back to first available template:', availableTemplates[0].template_key);
                            return availableTemplates[0].template_key;
                          } else {
                            // If no templates available yet, return empty string to show placeholder
                            console.log('[LeftSidebar] No templates available yet, showing placeholder');
                            return '';
                          }
                        })()} 
                        onValueChange={handleTemplateSwitch}
                      >
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue placeholder="Choose template" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.isArray(availableTemplates) && availableTemplates.map((template) => (
                            <SelectItem key={template.template_key} value={template.template_key}>
                              <div className="flex items-center gap-2">
                                <span>{getTemplateIcon(template.template_key)}</span>
                                <span className="text-sm">{template.template_name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Template Details - Moved below dropdown */}
                    <div className="pt-2 border-t space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Strategy Usage</span>
                        <Badge variant="secondary" className="text-xs">
                          {currentTemplate?.strategyPercentage || templateData.strategyPercentage}% of strategy
                        </Badge>
                      </div>
                      
                      {(currentTemplate?.template_description || templateData.template_description) && (
                        <p className="text-xs text-muted-foreground">
                          {currentTemplate?.template_description || templateData.template_description}
                        </p>
                      )}
                    </div>
                    
                    {/* Show Prompt Preview Toggle - Only show for non-custom templates */}
                    {!((currentTemplate || templateData)?.isCustom) && (
                      <div className="pt-2 border-t">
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
                        {showPromptPreview && (
                          <div className="space-y-2 mt-3">
                            <div className="bg-muted p-3 rounded-md text-xs max-h-32 overflow-y-auto">
                              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
                                {personalizedPrompt || (currentTemplate || templateData)?.prompt_content || 'Loading personalized prompt...'}
                              </pre>
                            </div>
                            {personalizedPrompt ? (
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
                            ) : (
                              <div className="flex items-center gap-2 text-xs">
                                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                <span className="text-blue-600">Raw template prompt (not yet personalized)</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    
                    
                    {/* Include Image Toggle - Moved to template card */}
                    <div className="pt-2 border-t">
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
                    </div>
                  </CardContent>
                </Card>

                {/* Generate Content Button - Moved outside cards but inside left panel */}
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

              </div>
            ) : user?.company_id ? (
              /* Direct Access - Show Platform and Template Controls */
              <div className="space-y-4">
                {/* Platform Selection - Always visible for direct access */}
                <div className="space-y-2">
                  <Label htmlFor="platform" className="text-xs font-medium">Platform</Label>
                  <Select value={platform} onValueChange={setPlatform}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Select platform">
                        <div className="flex items-center gap-2">
                          <PlatformIcon platform={platform} size={16} />
                          <span>{platforms.find(p => p.value === platform)?.label}</span>
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {platforms.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <div className="flex items-center gap-2">
                            <PlatformIcon platform={p.value} size={16} />
                            <span className="text-xs">{p.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Template Selection */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Select Template</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Template Switcher */}
                    <div>
                      <Select 
                        value={(() => {
                          const preferredValue = currentTemplate?.template_key || 'custom';
                          console.log('[LeftSidebar] Direct access preferred Select value:', preferredValue);
                          console.log('[LeftSidebar] Direct access available template keys:', availableTemplates.map(t => t.template_key));
                          
                          // Check if preferred value exists in available options
                          const valueExists = availableTemplates.some(t => t.template_key === preferredValue);
                          console.log('[LeftSidebar] Direct access preferred value exists in options:', valueExists);
                          
                          if (valueExists) {
                            return preferredValue;
                          } else if (availableTemplates.length > 0) {
                            // Fall back to first available template if preferred doesn't exist
                            console.log('[LeftSidebar] Direct access falling back to first available template:', availableTemplates[0].template_key);
                            return availableTemplates[0].template_key;
                          } else {
                            // If no templates available yet, return custom
                            console.log('[LeftSidebar] Direct access no templates available yet, defaulting to custom');
                            return 'custom';
                          }
                        })()} 
                        onValueChange={handleTemplateSwitch}
                      >
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue placeholder="Choose template" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.isArray(availableTemplates) && availableTemplates.map((template) => (
                            <SelectItem key={template.template_key} value={template.template_key}>
                              <div className="flex items-center gap-2">
                                <span className="text-sm">{template.template_emoji}</span>
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium">{template.template_name}</span>
                                  {template.strategyPercentage > 0 && (
                                    <span className="text-xs text-muted-foreground">
                                      {template.strategyPercentage}% of strategy
                                    </span>
                                  )}
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Template Description */}
                    {currentTemplate && (
                      <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
                        {currentTemplate.template_description}
                      </div>
                    )}

                    {/* Custom Instructions */}
                    <div>
                      <Label htmlFor="custom-instructions" className="text-xs font-medium">
                        Custom Instructions (Optional)
                      </Label>
                      <Textarea
                        id="custom-instructions"
                        placeholder="Add any specific instructions or requirements..."
                        value={customInstructions}
                        onChange={(e) => setCustomInstructions(e.target.value)}
                        className="mt-1 text-xs min-h-[60px] resize-none"
                      />
                    </div>
                    
                    {/* Include Image Toggle */}
                    <div className="pt-2 border-t">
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
                    </div>
                  </CardContent>
                </Card>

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
              </div>
            ) : (
              /* No User/Company - Show Error */
              <div className="space-y-4">
                <div className="text-center py-8">
                  <Layout className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium mb-2">No Company Access</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Please ensure you have a company assigned to access the AI Content Editor
                  </p>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" onClick={() => window.history.back()}>
                      Back to Dashboard
                    </Button>
                  </div>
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