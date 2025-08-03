'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { ContentCanvas } from '@/components/content-editor/content-canvas';
import { LeftSidebar } from '@/components/content-editor/left-sidebar';
import { RightSidebar } from '@/components/content-editor/right-sidebar';
import { AIChat } from '@/components/content-editor/ai-chat';
import { useAuth } from '@/lib/auth';
import { apiClient } from '@/lib/api';
import { useTemplate } from '@/contexts/TemplateContext';
import { useRouter } from 'next/navigation';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface GeneratedContent {
  id?: string;
  caption: string;
  hashtags: string[];
  image_description?: string;
  image_url?: string;
  platform: string;
  content_type: string;
}

function CreateContentPageContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const contentId = searchParams.get('contentId');
  const source = searchParams.get('source');
  const { selectedTemplate: templateData, setSelectedTemplate, setCustomTemplate, clearTemplate, isLoading: templateLoading } = useTemplate();
  const router = useRouter();
  
  const [currentContent, setCurrentContent] = useState<GeneratedContent>({
    caption: '',
    hashtags: [],
    image_description: '',
    image_url: '',
    platform: 'facebook',
    content_type: 'post'
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState<any>(null);
  const [activeLeftTab, setActiveLeftTab] = useState('templates');
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [articleContext, setArticleContext] = useState<any>(null);

  // Add beforeunload event listener for unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (currentContent.caption || currentContent.hashtags.length > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [currentContent.caption, currentContent.hashtags]);

  // Load company data when user is available
  useEffect(() => {
    console.log('=== USER DEBUG ===');
    console.log('User object:', JSON.stringify(user, null, 2));
    console.log('User company_id:', user?.company_id);
    console.log('Has company_id?', !!user?.company_id);
    
    if (user?.company_id) {
      console.log('Calling loadCompanyData...');
      loadCompanyData();
    } else {
      console.log('No company_id found, not loading company data');
    }
  }, [user?.company_id]);

  // Set default custom template if no template is selected and not editing existing content
  useEffect(() => {
    console.log('=== TEMPLATE DEFAULT CHECK ===');
    console.log('templateLoading:', templateLoading);
    console.log('templateData:', templateData);
    console.log('contentId:', contentId);
    console.log('user.company_id:', user?.company_id);
    
    // Only set custom template if:
    // 1. Template loading is complete
    // 2. No template is currently selected
    // 3. Not editing existing content
    // 4. User has company_id
    if (!templateLoading && !templateData && !contentId && user?.company_id) {
      console.log('[CreatePage] Setting default custom template');
      setCustomTemplate(user.company_id);
    }
  }, [templateLoading, templateData, contentId, user?.company_id, setCustomTemplate]);

  // Load existing content if editing
  useEffect(() => {
    if (contentId && user?.company_id) {
      loadExistingContent();
    }
  }, [contentId, user?.company_id]);

  // Load article context if coming from RSS feed
  useEffect(() => {
    if (source === 'article') {
      try {
        const storedContext = localStorage.getItem('article_context');
        if (storedContext) {
          const context = JSON.parse(storedContext);
          setArticleContext(context);
          console.log('Loaded article context:', context);
          
          // Create smart initial caption with article link and business context
          const createInitialCaption = () => {
            const businessHook = context.industry ? 
              `As a ${context.industry} business, this caught our attention:` : 
              'This industry insight is worth sharing:';
            
            // Create properly formatted caption
            const formattedCaption = [
              businessHook,
              '',
              `"${context.title}"`,
              '',
              context.description?.substring(0, 150) + '...',
              '',
              'What are your thoughts on this trend? 💭',
              '',
              `📖 Read the full article: ${context.url}`,
              '',
              `#${context.industry || 'business'} #insights #trending`
            ].join('\n');
            
            return formattedCaption;
          };
          
          // Set initial content based on article with better integration
          setCurrentContent(prev => ({
            ...prev,
            caption: createInitialCaption(),
            hashtags: [
              context.industry || 'business',
              'insights', 
              'trending',
              ...(context.tags?.slice(0, 2) || [])
            ],
            content_type: 'news_post',
            image_description: `Create a professional, modern graphic with the headline "${context.title}" for ${context.industry || 'business'} industry. Use clean design with readable text overlay and professional color scheme suitable for social media.`
          }));
          
          // Clear the stored context
          localStorage.removeItem('article_context');
          
          toast.success('Article loaded for social media creation!', {
            description: 'Caption, hashtags, and image prompt ready'
          });
        }
      } catch (error) {
        console.error('Error loading article context:', error);
      }
    }
  }, [source]);

  // Handle RSS generation flow - auto-generate content when coming from RSS
  useEffect(() => {
    if (source === 'rss_generation' && user?.company_id) {
      const handleRSSGeneration = async () => {
        try {
          const pendingContext = localStorage.getItem('pending_generation_context');
          if (pendingContext) {
            const context = JSON.parse(pendingContext);
            console.log('🔄 Processing RSS generation context:', context);
            
            // Set article context for UI
            setArticleContext(context.article_data);
            
            // Clear the pending context
            localStorage.removeItem('pending_generation_context');
            
            // Start generation immediately
            setIsLoading(true);
            toast.info('Generating content from RSS article...', {
              description: 'This may take a few moments'
            });

            // Generate content using the Industry News Commentary template
            const response = await apiClient.generateContent({
              company_id: context.company_id,
              template_id: context.template_key,
              template_key: context.template_key,
              platform: context.platform,
              custom_instructions: `RSS Article Data: ${JSON.stringify(context.article_data)}`,
              include_image: context.include_image
            });

            if (response.status === 'success') {
              setCurrentContent(response.generated_content);
              toast.success('Content generated successfully!', {
                description: 'RSS article transformed into social media post'
              });
            } else {
              throw new Error(response.error_message || 'Content generation failed');
            }
          }
        } catch (error) {
          console.error('Error in RSS generation flow:', error);
          toast.error('Failed to generate content from RSS article', {
            description: 'You can still create content manually'
          });
        } finally {
          setIsLoading(false);
        }
      };

      handleRSSGeneration();
    }
  }, [source, user?.company_id]);

  const loadCompanyData = async () => {
    try {
      console.log('Loading company data for company_id:', user!.company_id!);
      const company = await apiClient.getCompany(user!.company_id!);
      console.log('Raw API response for company:', JSON.stringify(company, null, 2));
      console.log('Company data type:', typeof company);
      console.log('Company data keys:', company ? Object.keys(company) : 'No company data');
      setCompanyData(company);
    } catch (error) {
      console.error('Error loading company data:', error);
    }
  };

  const loadExistingContent = async () => {
    try {
      setIsLoading(true);
      // In a real implementation, you would fetch the specific content by ID
      // For now, we'll fetch the generation history and find the matching content
      const history = await apiClient.getGenerationHistory(user!.company_id!, 50);
      const existingContent = history.find(item => item.id === contentId);
      
      if (existingContent) {
        console.log('[CreatePage] Loading existing content for edit:', existingContent);
        
        setCurrentContent({
          id: existingContent.id,
          caption: existingContent.generated_content.caption,
          hashtags: existingContent.generated_content.hashtags,
          image_description: existingContent.generated_content.image_description,
          image_url: existingContent.generated_content.image_url,
          platform: existingContent.generated_content.platform,
          content_type: existingContent.generated_content.content_type || 'post'
        });
        
        // Set the template that was used to generate this content
        if (existingContent.template_key && user?.company_id) {
          console.log('[CreatePage] Setting template for edit:', existingContent.template_key);
          
          // Try to get the template data from the strategy API
          try {
            const strategyResponse = await apiClient.getCompanyStrategy(user.company_id);
            if (strategyResponse.success && strategyResponse.data?.company_strategy?.content_templates) {
              const templates = strategyResponse.data.company_strategy.content_templates;
              const matchingTemplate = templates.find((t: any) => t.template_key === existingContent.template_key);
              
              if (matchingTemplate) {
                const templateData = {
                  id: matchingTemplate.id || existingContent.template_key,
                  template_name: matchingTemplate.template_name || existingContent.template_key.replace(/_/g, ' '),
                  template_emoji: matchingTemplate.template_emoji || '📝',
                  template_key: matchingTemplate.template_key,
                  prompt_content: matchingTemplate.prompt_content,
                  template_description: matchingTemplate.template_description,
                  strategyPercentage: matchingTemplate.strategyPercentage || 25,
                  companyId: user.company_id
                };
                
                console.log('[CreatePage] Setting template data for edit:', templateData);
                setSelectedTemplate(templateData);
              } else {
                console.log('[CreatePage] Template not found in strategy, setting custom template');
                setCustomTemplate(user.company_id);
              }
            } else {
              console.log('[CreatePage] No strategy templates found, setting custom template');
              setCustomTemplate(user.company_id);
            }
          } catch (error) {
            console.error('[CreatePage] Error loading template for edit:', error);
            setCustomTemplate(user.company_id);
          }
        } else {
          console.log('[CreatePage] No template_key found, setting custom template');
          setCustomTemplate(user.company_id);
        }
      }
    } catch (error) {
      console.error('Error loading existing content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateContent = async (prompt: string, template?: string) => {
    if (!user?.company_id) return;
    
    setIsLoading(true);
    try {
      // Enhance prompt with article context and company information
      let enhancedPrompt = prompt;
      
      if (articleContext) {
        // Get company name for better business integration
        const companyName = companyData?.data?.company?.name || companyData?.data?.name || companyData?.name || 'our company';
        
        enhancedPrompt = `
${prompt}

ARTICLE CONTEXT - Create engaging social media content that connects this industry news to our business:

📰 ARTICLE DETAILS:
- Title: ${articleContext.title}
- Source: ${articleContext.source_name}
- Industry: ${articleContext.industry}
- URL: ${articleContext.url}
- Content Preview: ${articleContext.content?.substring(0, 400)}...
- Key Topics: ${articleContext.tags?.join(', ') || 'Industry trends, business insights'}

🏢 BUSINESS CONTEXT:
- Company: ${companyName}
- Industry Focus: ${articleContext.industry}
- Target Audience: ${articleContext.industry} professionals and businesses

📝 CONTENT REQUIREMENTS:
1. Start with a business-relevant hook that connects the news to our industry
2. Include the article title in quotes on a new line
3. Add meaningful commentary or insights that position ${companyName} as industry-aware
4. Ask an engaging question to encourage interaction (add emoji)
5. Include the article URL as "📖 Read the full article: ${articleContext.url}" on a new line
6. Use relevant hashtags including #${articleContext.industry} on a new line
7. Keep tone professional but engaging
8. FORMAT: Use line breaks between sections for clean formatting
9. STRUCTURE: Hook → Title → Commentary → Question → Article Link → Hashtags

🖼️ IMAGE REQUIREMENTS:
Create a professional, branded graphic that includes:
- Article headline or key insight
- Modern, clean design suitable for ${articleContext.industry} professionals
- Professional color scheme
- Readable text overlay on suitable background

Make the content feel authentic and valuable, showing that ${companyName} stays current with industry trends.
        `.trim();
      }

      const response = await apiClient.generateContent({
        company_id: user.company_id,
        template_id: template || 'default',
        template_key: template || 'default',
        platform: currentContent.platform,
        custom_instructions: enhancedPrompt,
        include_image: true
      });

      if (response.generated_content) {
        console.log('🔍 Generated content received:', response.generated_content);
        console.log('📸 Image URL received:', response.generated_content.image_url?.substring(0, 100));
        console.log('🖼️ Image description:', response.generated_content.image_description);
        setCurrentContent(response.generated_content);
      }
    } catch (error) {
      console.error('Error generating content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContentUpdate = (updates: Partial<GeneratedContent>) => {
    setCurrentContent(prev => ({ ...prev, ...updates }));
  };
  
  const handleGeneratedContent = (generatedContent: GeneratedContent) => {
    setCurrentContent(generatedContent);
  };
  
  const handleBackToHome = () => {
    const hasContent = currentContent.caption || currentContent.hashtags.length > 0;
    
    if (hasContent) {
      setShowExitDialog(true);
    } else {
      clearTemplate();
      router.push('/');
    }
  };
  
  const handleConfirmExit = () => {
    clearTemplate();
    router.push('/');
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] flex flex-col">
        {/* Header */}
        <div className="border-b bg-background px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <button 
                  onClick={handleBackToHome}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Home
                </button>
                <span className="text-muted-foreground">/</span>
                <span className="text-sm text-muted-foreground">Content</span>
                <span className="text-muted-foreground">/</span>
                <span className="text-sm font-medium">Create</span>
              </div>
              <h1 className="text-xl font-semibold">
                {articleContext ? 'RSS Article to Social Media' : 'AI Content Editor'}
              </h1>
              <p className="text-sm text-muted-foreground">
                {articleContext 
                  ? `Creating content from: ${articleContext.article_title || articleContext.title || 'RSS Article'}${source === 'rss_generation' ? ' (Generating...)' : ''}`
                  : 'Create and edit social media posts with AI assistance'
                }
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline"
                onClick={() => {
                  // TODO: Implement save functionality
                  console.log('Save post:', currentContent);
                  toast.success('Post saved!');
                }}
                disabled={!currentContent.caption && currentContent.hashtags.length === 0}
              >
                Save Post
              </Button>
            </div>
          </div>
        </div>

        {/* Main Editor Layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Sidebar - Templates & Tools */}
          <LeftSidebar 
            selectedTemplate={selectedTemplateId}
            onTemplateSelect={setSelectedTemplateId}
            onGenerateFromTemplate={(template) => {
              handleGenerateContent(`Generate content using ${template} template`, template);
            }}
            activeTab={activeLeftTab}
            onTabChange={setActiveLeftTab}
            onContentGenerate={handleGeneratedContent}
          />

          {/* Center Canvas Area */}
          <div className="flex-1 flex flex-col">
            <ContentCanvas 
              content={currentContent}
              onContentUpdate={handleContentUpdate}
              isLoading={isLoading}
              companyData={companyData}
              onElementSelect={(elementType) => {
                if (elementType === 'text') {
                  setActiveLeftTab('text');
                } else if (elementType === 'image') {
                  setActiveLeftTab('elements');
                }
              }}
            />
            
            {/* AI Chat Interface */}
            <AIChat 
              onSendMessage={handleGenerateContent}
              isLoading={isLoading}
            />
          </div>

          {/* Right Sidebar - Properties & Assets */}
          <RightSidebar 
            content={currentContent}
            onContentUpdate={handleContentUpdate}
          />
        </div>
      </div>
      
      {/* Exit Confirmation Dialog */}
      <ConfirmationDialog
        open={showExitDialog}
        onOpenChange={setShowExitDialog}
        title="Unsaved Changes"
        description="You have unsaved changes. Are you sure you want to leave?\n\nYour generated content will be lost."
        confirmText="Leave Page"
        cancelText="Stay Here"
        variant="destructive"
        onConfirm={handleConfirmExit}
      />
    </DashboardLayout>
  );
}

export default function CreateContentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreateContentPageContent />
    </Suspense>
  );
}