'use client';

import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import StrategyCard from '@/components/StrategyCard';
import { GeneratedContentCard } from '@/components/GeneratedContentCard';
import { RSSFeedWidget } from '@/components/RSSFeedWidget';
import dataJson from './data.json';

const data = dataJson as Array<{
  id: string;
  header: string;
  sectionType: string;
  status: 'In Progress' | 'Done' | 'Pending';
  target: number;
  limit: number;
  reviewer: string;
}>;

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [onboardingCheck, setOnboardingCheck] = useState<'checking' | 'complete' | 'incomplete'>('checking');

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check onboarding status and redirect if needed
  useEffect(() => {
    if (!mounted || isLoading || !user || onboardingCheck !== 'checking') return;

    const checkOnboardingStatus = async () => {
      try {
        console.log('Dashboard: Checking onboarding status for user:', user.email);
        
        // Check if user has completed onboarding by checking if they have a company
        if (!user.company_id) {
          console.log('Dashboard: User has no company_id, redirecting to onboarding...');
          setOnboardingCheck('incomplete');
          router.replace('/onboarding'); // Use replace to avoid history issues
          return;
        }

        console.log('Dashboard: User has company_id:', user.company_id, 'onboarding complete');
        setOnboardingCheck('complete');
      } catch (error) {
        console.error('Dashboard: Error checking onboarding status:', error);
        setOnboardingCheck('complete'); // Default to complete on error to avoid infinite loop
      }
    };

    checkOnboardingStatus();
  }, [mounted, isLoading, user, router, onboardingCheck]);


  if (isLoading || onboardingCheck === 'checking') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">
            {isLoading ? 'Loading dashboard...' : 'Checking setup status...'}
          </p>
        </div>
      </div>
    );
  }

  // Don't render dashboard if onboarding is incomplete (user will be redirected)
  if (onboardingCheck === 'incomplete') {
    return null;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Please log in to access the dashboard.</p>
          <Link href="/auth/login">
            <Button className="mt-4">Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user.first_name}!
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </div>

        {/* Removed static metric cards: Total Revenue, New Customers, Active Accounts, Growth Rate */}

        {/* Removed system status cards: Backend Connection, API Integration, User Profile */}

        {/* Strategy and Generated Content Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Strategy Card - Show strategy information for registered users */}
          {user?.company_id && (
            <div className="lg:col-span-2">
              <StrategyCard 
                companyId={user.company_id} 
                className="h-full" 
              />
            </div>
          )}

          {/* Generated Content Card - Show generated posts history */}
          {user?.company_id && (
            <GeneratedContentCard 
              companyId={user.company_id} 
              className="h-full" 
            />
          )}
        </div>

        {/* RSS Feed Widget - Industry News */}
        {user?.company_id && (
          <RSSFeedWidget 
            companyId={user.company_id}
            className="w-full"
            maxArticles={6}
          />
        )}

        {/* Removed static DataTable and Interactive Chart - replaced with real analytics when available */}


        {/* Quick Actions - Removed Complete Onboarding, moved Company Profile to profile page */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <p className="text-sm text-muted-foreground">
              Get started with content creation
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <Link href="/content/create">
                <Button variant="outline" className="w-full justify-start">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Create Content
                </Button>
              </Link>
              <Link href="/analytics">
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
