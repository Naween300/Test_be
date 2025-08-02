'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
  Edit,
  Search,
  Filter,
  Download,
  Share2
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { PlatformIcon } from '@/components/ui/platform-icon';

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

export default function GeneratedContentPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<GeneratedPost | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [templateFilter, setTemplateFilter] = useState('all');
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.company_id) {
      loadGeneratedPosts();
    }
  }, [user?.company_id]);

  const loadGeneratedPosts = async () => {
    if (!user?.company_id) {
      console.log('No company ID available');
      return;
    }

    try {
      setError(null);
      const posts = await apiClient.getGenerationHistory(user.company_id); // Use same API call as dashboard
      console.log('Generated posts loaded:', posts.length);
      setGeneratedPosts(posts);
    } catch (err: any) {
      console.error('Error loading generated posts:', err);
      setError(err.message || 'Failed to load generated content');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    await loadGeneratedPosts();
  };

  const copyPostContent = (post: GeneratedPost) => {
    const hashtagText = post.generated_content.hashtags.slice(0, 5).map(h => `#${h}`).join(' ');
    const content = `${post.generated_content.caption}\n\n${hashtagText}`;
    navigator.clipboard.writeText(content);
    toast.success('Content copied to clipboard!');
  };

  const handleEditPost = (post: GeneratedPost) => {
    router.push(`/content/create?contentId=${post.id}`);
  };

  const handleDeletePost = async (post: GeneratedPost) => {
    if (!user?.company_id) {
      toast.error('Unable to delete content');
      return;
    }

    try {
      setDeletingPostId(post.id);
      await apiClient.deleteGeneratedContent(post.id);
      
      setGeneratedPosts(prev => prev.filter(p => p.id !== post.id));
      toast.success('Content deleted successfully');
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
      year: 'numeric',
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

  // Filter posts based on search and filters
  const filteredPosts = generatedPosts.filter(post => {
    const matchesSearch = searchQuery === '' || 
      post.generated_content.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.template_key.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPlatform = platformFilter === 'all' || 
      post.generated_content.platform === platformFilter;
    
    const matchesTemplate = templateFilter === 'all' || 
      post.template_key === templateFilter;

    return matchesSearch && matchesPlatform && matchesTemplate;
  });

  // Get unique platforms and templates for filters
  const platforms = [...new Set(generatedPosts.map(p => p.generated_content.platform))];
  const templates = [...new Set(generatedPosts.map(p => p.template_key))];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Generated Content</h1>
            <p className="text-muted-foreground">
              Manage and view all your AI-generated social media posts
            </p>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="w-full h-4 bg-muted rounded animate-pulse" />
                    <div className="w-3/4 h-3 bg-muted rounded animate-pulse" />
                    <div className="w-1/2 h-3 bg-muted rounded animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Generated Content</h1>
            <p className="text-muted-foreground">
              Manage and view all your AI-generated social media posts
            </p>
          </div>
          
          <Card className="border-yellow-200">
            <CardContent className="p-6 text-center">
              <Sparkles className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Unable to load content</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Generated Content</h1>
            <p className="text-muted-foreground">
              Manage and view all your AI-generated social media posts ({filteredPosts.length} posts)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button asChild>
              <a href="/content/create">
                <Sparkles className="w-4 h-4 mr-2" />
                Create New
              </a>
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search content..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Platforms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              {platforms.map(platform => (
                <SelectItem key={platform} value={platform}>
                  <div className="flex items-center gap-2">
                    <PlatformIcon platform={platform} size={16} />
                    <span className="capitalize">{platform}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={templateFilter} onValueChange={setTemplateFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Templates" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Templates</SelectItem>
              {templates.map(template => (
                <SelectItem key={template} value={template}>
                  <span className="capitalize">{template.replace(/_/g, ' ')}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Content Grid */}
        {filteredPosts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Sparkles className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {searchQuery || platformFilter !== 'all' || templateFilter !== 'all' 
                  ? 'No matching content found' 
                  : 'No generated content yet'
                }
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || platformFilter !== 'all' || templateFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Start generating content from your strategy templates to see them here'
                }
              </p>
              {(searchQuery || platformFilter !== 'all' || templateFilter !== 'all') && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery('');
                    setPlatformFilter('all');
                    setTemplateFilter('all');
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PlatformIcon platform={post.generated_content.platform} size={20} />
                        <Badge variant="secondary" className="text-xs capitalize">
                          {post.template_key.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {post.generated_content.platform}
                      </Badge>
                    </div>
                    
                    {/* Content Preview */}
                    <p className="text-sm line-clamp-3 leading-relaxed">
                      {post.generated_content.caption}
                    </p>
                    
                    {/* Metadata */}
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
                    
                    {/* Actions */}
                    <div className="flex items-center gap-1 pt-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditPost(post)}
                        className="h-8 flex-1"
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedPost(post)}
                            className="h-8 flex-1"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <PlatformIcon platform={post.generated_content.platform} size={20} />
                              Generated Content Details
                            </DialogTitle>
                            <DialogDescription>
                              Created on {formatDate(post.created_at)} • Generated in {post.generation_time_ms}ms
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            {/* Full Content */}
                            <div className="space-y-2">
                              <h4 className="font-medium flex items-center gap-2">
                                <MessageSquare className="w-4 h-4" />
                                Caption & Hashtags
                              </h4>
                              <div className="bg-muted/30 p-4 rounded-lg">
                                <p className="text-sm leading-relaxed whitespace-pre-line">
                                  {post.generated_content.caption}
                                </p>
                                {post.generated_content.hashtags.length > 0 && (
                                  <div className="mt-3 pt-3 border-t border-border">
                                    <div className="flex flex-wrap gap-1">
                                      {post.generated_content.hashtags.map((hashtag, index) => (
                                        <Badge key={index} variant="secondary" className="text-xs">
                                          #{hashtag}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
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
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                      const parent = target.parentElement;
                                      if (parent && !parent.querySelector('.image-error')) {
                                        const errorDiv = document.createElement('div');
                                        errorDiv.className = 'image-error text-center text-sm text-muted-foreground p-4 border border-dashed border-muted-foreground/20 rounded-lg';
                                        errorDiv.innerHTML = `
                                          <div class="flex flex-col items-center gap-2">
                                            <span class="text-xl">🖼️</span>
                                            <span>Image temporarily unavailable</span>
                                            <span class="text-xs">DALL-E URLs expire after a short time</span>
                                          </div>
                                        `;
                                        parent.appendChild(errorDiv);
                                      }
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2 pt-4">
                              <Button 
                                onClick={() => copyPostContent(post)}
                                className="flex-1"
                              >
                                <Copy className="w-4 h-4 mr-2" />
                                Copy Content
                              </Button>
                              <Button 
                                variant="outline"
                                onClick={() => handleEditPost(post)}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => copyPostContent(post)}
                        className="h-8 px-2"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeletePost(post)}
                        disabled={deletingPostId === post.id}
                        className="h-8 px-2 text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
                      >
                        <Trash2 className={`w-3 h-3 ${deletingPostId === post.id ? 'animate-pulse' : ''}`} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}