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

  // Load existing content if editing
  useEffect(() => {
    if (contentId && user?.company_id) {
      loadExistingContent();
    }
  }, [contentId, user?.company_id]);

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

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] flex flex-col">
        {/* Header */}
        <div className="border-b bg-background px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">AI Content Editor</h1>
              <p className="text-sm text-muted-foreground">
                Create and edit social media posts with AI assistance
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select 
                value={currentContent.platform}
                onChange={(e) => handleContentUpdate({ platform: e.target.value })}
                className="px-3 py-1 border rounded-md text-sm"
              >
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="twitter">Twitter</option>
                <option value="linkedin">LinkedIn</option>
              </select>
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
          />

          {/* Center Canvas Area */}
          <div className="flex-1 flex flex-col">
            <ContentCanvas 
              content={currentContent}
              onContentUpdate={handleContentUpdate}
              isLoading={isLoading}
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