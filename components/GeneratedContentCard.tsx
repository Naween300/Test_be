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
  Calendar,
  Trash2,
  Edit
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface GeneratedPost {
  id: string;
  template_key: string;
  generated_content: {
    caption: string;
    hashtags: string[];
    platform: string;
    content_type: string;
    image_description?: string;
    image_url?: string;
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
  const router = useRouter();
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPost, setSelectedPost] = useState<GeneratedPost | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<GeneratedPost | null>(null);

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
    const hashtagText = post.generated_content.hashtags.slice(0, 3).map(h => `#${h}`).join(' ');
    const content = `${post.generated_content.caption}\n\n${hashtagText}`;
    navigator.clipboard.writeText(content);
    toast.success('Content copied to clipboard!');
  };

  const handleEditPost = (post: GeneratedPost) => {
    // Navigate to the content editor with the post data
    router.push(`/content/create?contentId=${post.id}`);
  };

  const openDeleteDialog = (post: GeneratedPost) => {
    setPostToDelete(post);
    setDeleteDialogOpen(true);
  };

  const handleDeletePost = async () => {
    if (!postToDelete || !currentCompanyId) {
      toast.error('Unable to delete content');
      return;
    }

    try {
      setDeletingPostId(postToDelete.id);
      await apiClient.deleteGeneratedContent(postToDelete.id);
      
      // Remove the post from the local state
      setGeneratedPosts(prev => prev.filter(post => post.id !== postToDelete.id));
      toast.success('Content deleted successfully');
      
      // Close dialog and reset state
      setDeleteDialogOpen(false);
      setPostToDelete(null);
    } catch (error: any) {
      console.error('Error deleting post:', error);
      toast.error(error.message || 'Failed to delete content');
    } finally {
      setDeletingPostId(null);
    }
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
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1 space-y-2 min-w-0">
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
                  
                  <div className="flex items-center gap-1 sm:ml-2 flex-wrap sm:flex-nowrap justify-center sm:justify-start">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditPost(post)}
                      title="Edit in AI Content Editor"
                      className="h-8 w-8 p-0 shrink-0"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedPost(post)}
                          title="View Details"
                          className="h-8 w-8 p-0 shrink-0"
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
                          {/* Caption with Hashtags */}
                          <div className="space-y-2">
                            <h4 className="font-medium flex items-center gap-2">
                              <MessageSquare className="w-4 h-4" />
                              Caption & Hashtags
                            </h4>
                            <div className="bg-muted/30 p-4 rounded-lg">
                              <p className="text-sm leading-relaxed whitespace-pre-line">
                                {post.generated_content.caption}
                                
                                {post.generated_content.hashtags.slice(0, 3).map(hashtag => `#${hashtag}`).join(' ')}
                              </p>
                            </div>
                          </div>

                          {/* Generated Image */}
                          {post.generated_content.image_url && (
                            <div className="space-y-2">
                              <h4 className="font-medium flex items-center gap-2">
                                <ImageIcon className="w-4 h-4" />
                                Generated Image
                              </h4>
                              <div className="bg-muted/30 p-4 rounded-lg">
                                <img 
                                  src={post.generated_content.image_url} 
                                  alt="Generated content image"
                                  className="w-full max-w-md mx-auto rounded-lg shadow-sm"
                                  onError={(e) => {
                                    console.error('Image failed to load:', post.generated_content.image_url);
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
                                />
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
                      variant="outline" 
                      size="sm"
                      onClick={() => copyPostContent(post)}
                      title="Copy Content"
                      className="h-8 w-8 p-0 shrink-0"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openDeleteDialog(post)}
                      disabled={deletingPostId === post.id}
                      title="Delete Content"
                      className="h-8 w-8 p-0 shrink-0 text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
                    >
                      <Trash2 className={`w-4 h-4 ${deletingPostId === post.id ? 'animate-pulse' : ''}`} />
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              Delete Generated Content
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this generated content? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          {postToDelete && (
            <div className="space-y-4">
              {/* Content Preview */}
              <div className="bg-muted/50 p-4 rounded-lg border border-border">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">
                    {getPlatformIcon(postToDelete.generated_content.platform)}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {postToDelete.template_key.replace(/_/g, ' ')}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {postToDelete.generated_content.platform}
                  </Badge>
                </div>
                
                <p className="text-sm text-foreground leading-relaxed line-clamp-3 mb-2">
                  {postToDelete.generated_content.caption}
                </p>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    {postToDelete.generated_content.hashtags.length} hashtags
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(postToDelete.created_at)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setDeleteDialogOpen(false)}
                  disabled={deletingPostId === postToDelete.id}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  onClick={handleDeletePost}
                  disabled={deletingPostId === postToDelete.id}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {deletingPostId === postToDelete.id ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Content
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}