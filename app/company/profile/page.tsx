'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  Building2, 
  Users, 
  Calendar, 
  FileText, 
  Settings, 
  Edit, 
  Globe, 
  Phone, 
  Mail, 
  MapPin,
  Sparkles,
  BarChart3,
  Target,
  TrendingUp,
  Activity,
  Plus,
  MoreHorizontal,
  Loader2
} from 'lucide-react';
import { config } from '@/lib/config';
import { Label } from '@/components/ui/label';
import CompanySelector from '@/components/CompanySelector';
import CreatePostForm from '@/components/CreatePostForm';
import Header from '@/components/layout/Header';
import { format } from 'date-fns';
import { apiClient } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

// Real data now loaded from API

export default function CompanyProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');
  const [currentCompanyId, setCurrentCompanyId] = useState('1');
  const [showCreatePost, setShowCreatePost] = useState(false);
  
  // State for real data from API
  const [companyData, setCompanyData] = useState<any>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load company profile data function
  const loadProfile = useCallback(async (companyId?: string) => {
    try {
      setLoading(true);
      setError(null);

      let targetCompanyId = companyId;

      // If no company ID provided, get current user's company
      if (!targetCompanyId) {
        const user = await apiClient.getCurrentUser();
        if (!user.company_id) {
          router.push('/onboarding');
          return;
        }
        targetCompanyId = user.company_id;
      }

      setCurrentCompanyId(targetCompanyId);

      // Load company profile data
      const [profileResponse, postsResponse] = await Promise.all([
        apiClient.request(`/companies/${targetCompanyId}/profile`),
        apiClient.request(`/posts?companyId=${targetCompanyId}&limit=5`)
      ]);

      setCompanyData((profileResponse as any).data.company);
      setTeamMembers((profileResponse as any).data.team?.members || []);
      setCalendarEvents((profileResponse as any).data.calendarEvents || []);
      setAnalytics((profileResponse as any).data.analytics);
      setPosts((postsResponse as any).data?.posts || []);

    } catch (error: any) {
      console.error('Failed to load company profile:', error);
      setError('Failed to load company data. Please try again.');
      
      toast({
        title: "Error",
        description: "Failed to load company profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Handle company change from selector
  const handleCompanyChange = useCallback((newCompanyId: string) => {
    if (newCompanyId !== currentCompanyId) {
      loadProfile(newCompanyId);
    }
  }, [currentCompanyId, loadProfile]);

  // Load company profile data on component mount
  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'meeting': return <Users className="w-4 h-4" />;
      case 'post': return <FileText className="w-4 h-4" />;
      case 'client': return <Building2 className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'meeting': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'post': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'client': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const handlePostCreated = (newPost: any) => {
    const postWithDetails = {
      ...newPost,
      title: newPost.content.substring(0, 50) + (newPost.content.length > 50 ? '...' : ''),
      platform: newPost.platforms.join(', '),
      status: newPost.status,
      date: newPost.scheduledDate ? format(new Date(newPost.scheduledDate), 'yyyy-MM-dd') : null,
      engagement: 0
    };
    setPosts([postWithDetails, ...posts]);
    setShowCreatePost(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          variant="company"
          companySelector={
            <CompanySelector 
              currentCompanyId={currentCompanyId}
              onCompanyChange={handleCompanyChange}
            />
          }
        />
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading company profile...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          variant="company"
          companySelector={
            <CompanySelector 
              currentCompanyId={currentCompanyId}
              onCompanyChange={handleCompanyChange}
            />
          }
        />
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="text-red-500 mb-4">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2">Error Loading Profile</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={() => loadProfile()}>Try Again</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        variant="company"
        companySelector={
          <CompanySelector 
            currentCompanyId={currentCompanyId}
            onCompanyChange={handleCompanyChange}
          />
        }
      />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-7xl mx-auto">
          {/* Company Overview Card */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={companyData?.logo || undefined} />
                    <AvatarFallback className="text-lg font-semibold">
                      {companyData?.name?.split(' ').map((word: string) => word[0]).join('') || 'C'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{companyData?.name || 'Company Name'}</CardTitle>
                    <CardDescription className="text-base">
                      {companyData?.industry || 'Industry'} • {companyData?.businessType || 'Business Type'}
                    </CardDescription>
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{companyData?.location || 'Location'}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span>{companyData?.teamSize || 'Team Size'}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <Button>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{companyData?.description || 'Company description not available.'}</p>
              
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">12</div>
                  <div className="text-sm text-muted-foreground">Posts This Month</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">1.2K</div>
                  <div className="text-sm text-muted-foreground">Total Engagement</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">4</div>
                  <div className="text-sm text-muted-foreground">Team Members</div>
                </div>
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary">85%</div>
                  <div className="text-sm text-muted-foreground">Goal Progress</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile" className="flex items-center space-x-2">
                <Building2 className="w-4 h-4" />
                <span>Profile</span>
              </TabsTrigger>
              <TabsTrigger value="posts" className="flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>Create Posts</span>
              </TabsTrigger>
              <TabsTrigger value="calendar" className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>Calendar</span>
              </TabsTrigger>
              <TabsTrigger value="team" className="flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Team</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Company Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Building2 className="w-5 h-5" />
                      <span>Company Details</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Industry</Label>
                        <p className="text-sm">{companyData?.industry || 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Business Type</Label>
                        <p className="text-sm">{companyData?.businessType || 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Founded</Label>
                        <p className="text-sm">{companyData?.founded || 'N/A'}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Team Size</Label>
                        <p className="text-sm">{companyData?.teamSize || 'N/A'}</p>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Globe className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{companyData?.website || 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{companyData?.phone || 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{companyData?.email || 'N/A'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Goals & Strategy */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Target className="w-5 h-5" />
                      <span>Goals & Strategy</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Primary Goals</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {companyData?.goals?.map((goal: string, index: number) => (
                          <Badge key={index} variant="secondary">
                            {goal}
                          </Badge>
                        )) || <span className="text-sm text-muted-foreground">No goals defined</span>}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Target Audience</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {companyData?.targetAudience?.map((audience: string, index: number) => (
                          <Badge key={index} variant="outline">
                            {audience}
                          </Badge>
                        )) || <span className="text-sm text-muted-foreground">No target audience defined</span>}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Content Topics</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {companyData?.contentTopics?.map((topic: string, index: number) => (
                          <Badge key={index} variant="outline">
                            {topic}
                          </Badge>
                        )) || <span className="text-sm text-muted-foreground">No content topics defined</span>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Analytics Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="w-5 h-5" />
                    <span>Analytics Overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">2.4K</div>
                      <div className="text-sm text-muted-foreground">Total Followers</div>
                      <div className="text-xs text-green-600 flex items-center justify-center mt-1">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +12% this month
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">156</div>
                      <div className="text-sm text-muted-foreground">Posts Published</div>
                      <div className="text-xs text-green-600 flex items-center justify-center mt-1">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +8% this month
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">8.2K</div>
                      <div className="text-sm text-muted-foreground">Total Engagement</div>
                      <div className="text-xs text-green-600 flex items-center justify-center mt-1">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +15% this month
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">5.3%</div>
                      <div className="text-sm text-muted-foreground">Engagement Rate</div>
                      <div className="text-xs text-green-600 flex items-center justify-center mt-1">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +2.1% this month
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Create Posts Tab */}
            <TabsContent value="posts" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Content Management</h2>
                  <p className="text-muted-foreground">Create and manage your social media content</p>
                </div>
                <Button onClick={() => setShowCreatePost(!showCreatePost)}>
                  <Plus className="w-4 h-4 mr-2" />
                  {showCreatePost ? 'Cancel' : 'Create New Post'}
                </Button>
              </div>

              {/* Create Post Form */}
              {showCreatePost && (
                <CreatePostForm 
                  onPostCreated={handlePostCreated}
                  onCancel={() => setShowCreatePost(false)}
                />
              )}

              {/* Recent Posts */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Posts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {posts.map((post) => (
                      <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium">{post.title}</h4>
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <span>{post.platform}</span>
                              <span>•</span>
                              <Badge variant={post.status === 'published' ? 'default' : post.status === 'scheduled' ? 'secondary' : 'outline'}>
                                {post.status}
                              </Badge>
                              {post.date && <span>• {post.date}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {post.engagement > 0 && (
                            <span className="text-sm text-muted-foreground">
                              {post.engagement} engagements
                            </span>
                          )}
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Calendar Tab */}
            <TabsContent value="calendar" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Content Calendar</h2>
                  <p className="text-muted-foreground">Schedule and manage your content timeline</p>
                </div>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Event
                </Button>
              </div>

              {/* Calendar Events */}
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Events</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {calendarEvents.length > 0 ? calendarEvents.map((event) => (
                      <div key={event.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getEventColor(event.type)}`}>
                          {getEventIcon(event.type)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{event.title}</h4>
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>{event.date} at {event.time}</span>
                            {event.platform && (
                              <>
                                <span>•</span>
                                <span>{event.platform}</span>
                              </>
                            )}
                          </div>
                          {event.attendees && (
                            <div className="flex items-center space-x-1 mt-1">
                              <Users className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {event.attendees.join(', ')}
                              </span>
                            </div>
                          )}
                        </div>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    )) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No upcoming events</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Team Tab */}
            <TabsContent value="team" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Team Management</h2>
                  <p className="text-muted-foreground">Manage your team members and their roles</p>
                </div>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Team Member
                </Button>
              </div>

              {/* Team Members */}
              <Card>
                <CardHeader>
                  <CardTitle>Team Members</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {teamMembers.length > 0 ? teamMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={member.avatar || undefined} />
                              <AvatarFallback>
                                {member.name?.split(' ').map((word: string) => word[0]).join('') || 'M'}
                              </AvatarFallback>
                            </Avatar>
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-background ${getStatusColor(member.status)}`} />
                          </div>
                          <div>
                            <h4 className="font-medium">{member.name}</h4>
                            <p className="text-sm text-muted-foreground">{member.role}</p>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={member.status === 'online' ? 'default' : 'secondary'}>
                            {member.status}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No team members found</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
} 