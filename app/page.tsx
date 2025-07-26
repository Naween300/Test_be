'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Sparkles, Building2, ArrowRight, Brain, BarChart3, Zap, Globe, Calendar, Users } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/lib/auth';

// Mock data for news
const newsItems = [
  {
    title: "AI Content Generation Trends in 2024",
    summary: "How businesses are leveraging AI for social media success",
    category: "Industry Insights",
    time: "2 hours ago"
  },
  {
    title: "Social Media Algorithm Updates",
    summary: "Latest changes affecting content visibility and engagement",
    category: "Platform Updates",
    time: "5 hours ago"
  },
  {
    title: "B2B Content Strategy Best Practices",
    summary: "Proven methods for professional social media presence",
    category: "Strategy",
    time: "1 day ago"
  }
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [mounted, setMounted] = useState(false);
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect authenticated users to dashboard - only after hydration
  useEffect(() => {
    if (mounted && !isLoading && user) {
      console.log('User is authenticated, redirecting to dashboard');
      router.push('/dashboard');
    }
  }, [user, isLoading, router, mounted]);

  // Show loading while checking authentication or not mounted
  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Only show homepage if user is not authenticated
  if (user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="landing" />

      {/* Hero Section */}
      <section className="w-full px-8 sm:px-16 py-16 text-center">
        <div className="w-full fade-in">
          <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm mb-6">
            <Sparkles className="w-4 h-4 mr-2 text-primary" />
            AI-Powered Content Generation
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Create engaging social media content with{' '}
            <span className="text-primary">
              artificial intelligence
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
            Transform your business presence with intelligent content generation, 
            competitive insights, and data-driven strategies.
          </p>
          
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            <Badge variant="secondary" className="px-3 py-1">
              <Brain className="w-4 h-4 mr-2" />
              AI Content Generation
            </Badge>
            <Badge variant="secondary" className="px-3 py-1">
              <BarChart3 className="w-4 h-4 mr-2" />
              Performance Analytics
            </Badge>
            <Badge variant="secondary" className="px-3 py-1">
              <Zap className="w-4 h-4 mr-2" />
              Competitive Intelligence
            </Badge>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/onboarding">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Start Company Setup
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Button size="lg" variant="outline">
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full px-8 sm:px-16 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Everything you need to succeed</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Comprehensive tools for modern social media management
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-pastel-1 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <CardTitle>AI Content Generation</CardTitle>
              <CardDescription>
                Create engaging posts tailored to your audience and brand voice
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-pastel-2 flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <CardTitle>Performance Analytics</CardTitle>
              <CardDescription>
                Track engagement, reach, and ROI across all your social platforms
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover-lift">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-pastel-3 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <CardTitle>Competitive Intelligence</CardTitle>
              <CardDescription>
                Stay ahead with insights into competitor strategies and trends
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Main Content */}
      <section className="w-full px-8 sm:px-16 py-16">
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Content Feed */}
          <div className="lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-2xl font-semibold">Latest Insights</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
            </div>

            <div className="space-y-6">
              <Card className="hover-lift">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-pastel-1 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-base">Getting Started Guide</CardTitle>
                        <p className="text-sm text-muted-foreground">Platform Tutorial</p>
                      </div>
                    </div>
                    <Badge>New</Badge>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Learn how to set up your company profile and start generating AI-powered content 
                    that resonates with your audience and drives engagement.
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="secondary">#Tutorial</Badge>
                    <Badge variant="secondary">#Setup</Badge>
                    <Badge variant="secondary">#AI</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>5 min read</span>
                    <span>Just now</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-lift">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-pastel-2 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-base">AI Content Best Practices</CardTitle>
                        <p className="text-sm text-muted-foreground">Strategy Guide</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Discover proven strategies for creating authentic, engaging content using AI tools 
                    while maintaining your unique brand voice and personality.
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="secondary">#Strategy</Badge>
                    <Badge variant="secondary">#Content</Badge>
                    <Badge variant="secondary">#Branding</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>8 min read</span>
                    <span>2 hours ago</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Globe className="w-5 h-5 mr-2" />
                  Industry News
                </CardTitle>
                <CardDescription>
                  Latest trends and insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {newsItems.map((item, index) => (
                    <div key={index} className="border-b last:border-0 pb-4 last:pb-0">
                      <Badge variant="outline" className="mb-2 text-xs">
                        {item.category}
                      </Badge>
                      <h4 className="font-medium mb-1 text-sm leading-tight">{item.title}</h4>
                      <p className="text-muted-foreground text-xs mb-2">{item.summary}</p>
                      <span className="text-muted-foreground text-xs">{item.time}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="w-5 h-5 mr-2" />
                  Platform Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Content Types</span>
                    <span className="font-medium">15+</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">AI Models</span>
                    <span className="font-medium">Latest</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Platforms</span>
                    <span className="font-medium">4</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground text-sm">Languages</span>
                    <span className="font-medium">12+</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full px-8 sm:px-16 py-16">
        <Card className="bg-gradient-pastel-4 border-0 text-center">
          <CardContent className="py-12">
            <h3 className="text-3xl font-bold text-white mb-4">
              Ready to Transform Your Social Media?
            </h3>
            <p className="text-white/90 mb-8 text-lg max-w-2xl mx-auto">
              Join forward-thinking companies using AI to create engaging content 
              and drive real business results.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/onboarding">
                <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                  <Building2 className="w-5 h-5 mr-2" />
                  Start Company Setup
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 border-2 border-white">
                  <Users className="w-5 h-5 mr-2" />
                  Join as User
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      <Footer />
    </div>
  );
}