'use client';

import { useState } from 'react';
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
  };
  companyId: string;
  trigger?: React.ReactNode;
}

export function ContentGenerationModal({ 
  template, 
  companyId, 
  trigger 
}: ContentGenerationModalProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [customInstructions, setCustomInstructions] = useState('');
  const [platform, setPlatform] = useState('facebook');
  const [includeImage, setIncludeImage] = useState(true);
  const [showPromptPreview, setShowPromptPreview] = useState(false);

  const platforms = [
    { value: 'facebook', label: 'Facebook', icon: '📘' },
    { value: 'instagram', label: 'Instagram', icon: '📷' },
    { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
    { value: 'twitter', label: 'Twitter/X', icon: '🐦' }
  ];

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
            Generate {template.template_name}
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

                {/* Generate Button */}
                <Button 
                  onClick={handleGenerate} 
                  disabled={isGenerating}
                  className="w-full"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Content
                    </>
                  )}
                </Button>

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
            {showPromptPreview && template.prompt_content && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Prompt Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-3 rounded-md text-sm max-h-32 overflow-y-auto">
                    <pre className="whitespace-pre-wrap font-mono text-xs">
                      {template.prompt_content}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            )}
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