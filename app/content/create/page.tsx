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
  const { selectedTemplate: templateData, clearTemplate } = useTemplate();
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
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState<any>(null);
  const [activeLeftTab, setActiveLeftTab] = useState('templates');
  const [showExitDialog, setShowExitDialog] = useState(false);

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

  // Load existing content if editing
  useEffect(() => {
    if (contentId && user?.company_id) {
      loadExistingContent();
    }
  }, [contentId, user?.company_id]);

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
        setCurrentContent({
          id: existingContent.id,
          caption: existingContent.generated_content.caption,
          hashtags: existingContent.generated_content.hashtags,
          image_description: existingContent.generated_content.image_description,
          image_url: existingContent.generated_content.image_url,
          platform: existingContent.generated_content.platform,
          content_type: existingContent.generated_content.content_type || 'post'
        });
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
      const response = await apiClient.generateContent({
        company_id: user.company_id,
        template_id: template || 'default',
        template_key: template || 'default',
        platform: currentContent.platform,
        custom_instructions: prompt,
        include_image: true
      });

      if (response.generated_content) {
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
              <h1 className="text-xl font-semibold">AI Content Editor</h1>
              <p className="text-sm text-muted-foreground">
                Create and edit social media posts with AI assistance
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
            selectedTemplate={selectedTemplate}
            onTemplateSelect={setSelectedTemplate}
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