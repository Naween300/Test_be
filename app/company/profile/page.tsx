'use client';

import { useState } from 'react';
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
  MoreHorizontal
} from 'lucide-react';
import { config } from '@/lib/config';
import { Label } from '@/components/ui/label';
import CompanySelector from '@/components/CompanySelector';
import CreatePostForm from '@/components/CreatePostForm';
import Header from '@/components/layout/Header';
import { format } from 'date-fns';

// Mock company data - in real app this would come from API
const mockCompanyData = {
  id: '1',
  name: 'TechCorp Solutions',
  industry: 'Technology',
  businessType: 'Services',
  description: 'Leading technology solutions provider specializing in digital transformation and cloud services.',
  logo: null,
  website: 'https://techcorp-solutions.com',
  phone: '+1 (555) 123-4567',
  email: 'contact@techcorp-solutions.com',
  location: 'San Francisco, CA',
  founded: '2020',
  teamSize: '6-20 team members',
  primaryColor: '#2563eb',
  secondaryColor: '#3b82f6',
  socialHandles: '@techcorp_solutions',
  goals: ['Brand awareness', 'Generate leads', 'Build relationships'],
  targetAudience: ['Business owners', 'Marketing managers', 'Large corporations'],
  contentTopics: ['Tips & tutorials', 'Industry news', 'Success stories'],
  monthlyBudget: '$500',
  resultsTimeline: 'Steady (3-6mo)',
  socialActivity: {
    facebook: 1,
    instagram: 2,
    linkedin: 2
  }
};

// Mock team members
const mockTeamMembers = [
  {
    id: '1',
    name: 'Sarah Johnson',
    role: 'CEO & Founder',
    email: 'sarah@techcorp-solutions.com',
    avatar: null,
    status: 'online'
  },
  {
    id: '2',
    name: 'Mike Chen',
    role: 'Marketing Director',
    email: 'mike@techcorp-solutions.com',
    avatar: null,
    status: 'online'
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    role: 'Content Manager',
    email: 'emily@techcorp-solutions.com',
    avatar: null,
    status: 'offline'
  },
  {
    id: '4',
    name: 'David Kim',
    role: 'Social Media Specialist',
    email: 'david@techcorp-solutions.com',
    avatar: null,
    status: 'online'
  }
];

// Mock recent posts
const mockRecentPosts = [
  {
    id: '1',
    title: '5 Ways to Improve Your Digital Marketing Strategy',
    platform: 'LinkedIn',
    status: 'published',
    date: '2024-01-15',
    engagement: 234
  },
  {
    id: '2',
    title: 'The Future of Cloud Computing in 2024',
    platform: 'Facebook',
    status: 'scheduled',
    date: '2024-01-20',
    engagement: 0
  },
  {
    id: '3',
    title: 'Customer Success Story: How We Helped XYZ Corp',
    platform: 'Instagram',
    status: 'draft',
    date: null,
    engagement: 0
  }
];

// Mock calendar events
const mockCalendarEvents = [
  {
    id: '1',
    title: 'Content Planning Meeting',
    date: '2024-01-18',
    time: '10:00 AM',
    type: 'meeting',
    attendees: ['Sarah Johnson', 'Mike Chen']
  },
  {
    id: '2',
    title: 'Post: Industry Trends Report',
    date: '2024-01-19',
    time: '2:00 PM',
    type: 'post',
    platform: 'LinkedIn'
  },
  {
    id: '3',
    title: 'Client Presentation',
    date: '2024-01-22',
    time: '11:00 AM',
    type: 'client',
    attendees: ['Sarah Johnson']
  }
];

export default function CompanyProfilePage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [currentCompanyId, setCurrentCompanyId] = useState('1');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [posts, setPosts] = useState(mockRecentPosts);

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

  return (
    <div className="min-h-screen bg-background">
      <Header 
        variant="company"
        companySelector={
          <CompanySelector 
            currentCompanyId={currentCompanyId}
            onCompanyChange={setCurrentCompanyId}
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
                    <AvatarImage src={mockCompanyData.logo || undefined} />
                    <AvatarFallback className="text-lg font-semibold">
                      {mockCompanyData.name.split(' ').map(word => word[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{mockCompanyData.name}</CardTitle>
                    <CardDescription className="text-base">
                      {mockCompanyData.industry} • {mockCompanyData.businessType}
                    </CardDescription>
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{mockCompanyData.location}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span>{mockCompanyData.teamSize}</span>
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
              <p className="text-muted-foreground mb-4">{mockCompanyData.description}</p>
              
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
                        <p className="text-sm">{mockCompanyData.industry}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Business Type</Label>
                        <p className="text-sm">{mockCompanyData.businessType}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Founded</Label>
                        <p className="text-sm">{mockCompanyData.founded}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">Team Size</Label>
                        <p className="text-sm">{mockCompanyData.teamSize}</p>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Globe className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{mockCompanyData.website}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{mockCompanyData.phone}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{mockCompanyData.email}</span>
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
                        {mockCompanyData.goals.map((goal, index) => (
                          <Badge key={index} variant="secondary">
                            {goal}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Target Audience</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {mockCompanyData.targetAudience.map((audience, index) => (
                          <Badge key={index} variant="outline">
                            {audience}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Content Topics</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {mockCompanyData.contentTopics.map((topic, index) => (
                          <Badge key={index} variant="outline">
                            {topic}
                          </Badge>
                        ))}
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
                    {mockCalendarEvents.map((event) => (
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
                    ))}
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
                    {mockTeamMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={member.avatar || undefined} />
                              <AvatarFallback>
                                {member.name.split(' ').map(word => word[0]).join('')}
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
                    ))}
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