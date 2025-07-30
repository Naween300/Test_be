'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Sparkles, 
  Clock, 
  Eye, 
  Copy, 
  RefreshCw,
  Image as ImageIcon,
  MessageSquare,
  Hash,
  Calendar
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';

interface GeneratedPost {
  id: string;
  template_key: string;
  generated_content: {
    caption: string;
    hashtags: string[];
    platform: string;
    content_type: string;
    image_description?: string;
  };
  generation_time_ms: number;
  status: string;
  created_at: string;
}

interface GeneratedContentCardProps {
  companyId?: string;
  className?: string;
}

export function GeneratedContentCard({ companyId, className = '' }: GeneratedContentCardProps) {
  const { user } = useAuth();
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPost, setSelectedPost] = useState<GeneratedPost | null>(null);

  const currentCompanyId = companyId || user?.company_id;

  useEffect(() => {
    if (currentCompanyId) {
      loadGeneratedPosts();
    }
  }, [currentCompanyId]);

  const loadGeneratedPosts = async () => {
    if (!currentCompanyId) {
      console.log('GeneratedContentCard: No company ID available');
      return;
    }

    console.log('GeneratedContentCard: Loading posts for company:', currentCompanyId);
    
    try {
      setError(null);
      const posts = await apiClient.getGenerationHistory(currentCompanyId);
      console.log('GeneratedContentCard: Received posts:', posts.length, posts);
      setGeneratedPosts(posts);
    } catch (err: any) {
      console.error('GeneratedContentCard: Error loading generated posts:', err);
      setError(err.message || 'Failed to load generated content');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadGeneratedPosts();
    setRefreshing(false);
  };

  const copyPostContent = (post: GeneratedPost) => {
    const content = `${post.generated_content.caption}\n\n${post.generated_content.hashtags.map(h => `#${h}`).join(' ')}`;
    navigator.clipboard.writeText(content);
    toast.success('Content copied to clipboard!');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'facebook':
        return '📘';
      case 'instagram':
        return '📷';
      case 'linkedin':
        return '💼';
      case 'twitter':
        return '🐦';
      default:
        return '🌐';
    }
  };

  if (loading) {
    return (
      <Card className={`${className}`}>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <CardTitle>Generated Content</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="w-full h-4 bg-muted rounded animate-pulse" />
                <div className="w-3/4 h-3 bg-muted rounded animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={`${className} border-yellow-200`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <CardTitle>Generated Content</CardTitle>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
              Retry
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {error}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${className}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <div>
              <CardTitle className="text-lg">Generated Content</CardTitle>
              <CardDescription>
                AI-generated posts and content history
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
        {generatedPosts.length === 0 ? (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-2">No generated content yet</p>
            <p className="text-xs text-muted-foreground">
              Start generating content from your strategy templates to see them here
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {generatedPosts.slice(0, 5).map((post) => (
              <div 
                key={post.id} 
                className="border rounded-lg p-3 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {getPlatformIcon(post.generated_content.platform)}
                      </span>
                      <Badge variant="secondary" className="text-xs capitalize">
                        {post.template_key.replace(/_/g, ' ')}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {post.generated_content.platform}
                      </Badge>
                    </div>
                    
                    <p className="text-sm line-clamp-2 text-muted-foreground">
                      {post.generated_content.caption}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(post.created_at)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Hash className="w-3 h-3" />
                        {post.generated_content.hashtags.length}
                      </span>
                      {post.generated_content.image_description && (
                        <span className="flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          Image
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 ml-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedPost(post)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <span className="text-lg">
                              {getPlatformIcon(post.generated_content.platform)}
                            </span>
                            Generated Content
                          </DialogTitle>
                          <DialogDescription>
                            Created on {formatDate(post.created_at)} • Generated in {post.generation_time_ms}ms
                          </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-6">
                          {/* Caption */}
                          <div className="space-y-2">
                            <h4 className="font-medium flex items-center gap-2">
                              <MessageSquare className="w-4 h-4" />
                              Caption
                            </h4>
                            <div className="bg-muted/30 p-4 rounded-lg">
                              <p className="text-sm leading-relaxed">
                                {post.generated_content.caption}
                              </p>
                            </div>
                          </div>

                          {/* Hashtags */}
                          {post.generated_content.hashtags.length > 0 && (
                            <div className="space-y-2">
                              <h4 className="font-medium">Hashtags</h4>
                              <div className="flex flex-wrap gap-2">
                                {post.generated_content.hashtags.map((hashtag, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    #{hashtag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Image Description */}
                          {post.generated_content.image_description && (
                            <div className="space-y-2">
                              <h4 className="font-medium flex items-center gap-2">
                                <ImageIcon className="w-4 h-4" />
                                Image Description
                              </h4>
                              <div className="bg-muted/30 p-4 rounded-lg">
                                <p className="text-sm text-muted-foreground">
                                  {post.generated_content.image_description}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2 pt-4">
                            <Button 
                              onClick={() => copyPostContent(post)}
                              className="flex-1"
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              Copy Content
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => copyPostContent(post)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {generatedPosts.length > 5 && (
              <Button variant="ghost" size="sm" className="w-full mt-2">
                View all {generatedPosts.length} generated posts
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}