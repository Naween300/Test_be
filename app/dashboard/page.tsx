'use client';

import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Building2, Users, BarChart3, Wifi, WifiOff, Plus, TrendingUp, Calendar, FileText, Server, Activity, User } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { SectionCards } from '@/components/section-cards';
import { ChartAreaInteractive } from '@/components/chart-area-interactive';
import { DataTable } from '@/components/data-table';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import CompanySelector from '@/components/CompanySelector';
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
  const [currentCompanyId, setCurrentCompanyId] = useState('1');
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [apiInfo, setApiInfo] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [backendHealth, setBackendHealth] = useState<'unknown' | 'healthy' | 'unhealthy'>('unknown');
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

  // Comprehensive backend and API testing
  useEffect(() => {
    if (!mounted) return;
    
    const runDiagnostics = async () => {
      console.log('Running comprehensive backend diagnostics...');
      
      // 1. Test backend health first
      try {
        console.log('Step 1: Checking backend health...');
        const healthResponse = await fetch('http://localhost:8000/health', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (healthResponse.ok) {
          setBackendHealth('healthy');
          console.log('✓ Backend health check passed');
        } else {
          setBackendHealth('unhealthy');
          setConnectionStatus('disconnected');
          console.log('✗ Backend health check failed with status:', healthResponse.status);
          return; // Don't proceed if backend is unhealthy
        }
      } catch (error) {
        setBackendHealth('unhealthy');
        setConnectionStatus('disconnected');
        console.error('✗ Backend health check failed:', error);
        return; // Don't proceed if backend is unreachable
      }

      // 2. Test API connection if backend is healthy and user is loaded
      if (!isLoading) {
        try {
          const token = apiClient.getAuthToken();
          console.log('Step 2: Testing API connection with token:', token ? 'Present' : 'Missing');
          
          if (token && user) {
            console.log('Step 3: Making authenticated API call...');
            const userInfo = await apiClient.getCurrentUser();
            setApiInfo(userInfo);
            setConnectionStatus('connected');
            console.log('✓ Full API integration test successful:', userInfo);
          } else {
            console.log('⚠ No token or user available for API test');
            setConnectionStatus('disconnected');
          }
        } catch (error) {
          console.error('✗ API connection test failed:', error);
          setConnectionStatus('disconnected');
          
          // Provide specific error guidance
          if (error instanceof Error) {
            if (error.message.includes('Server error')) {
              console.log('Backend server error - check backend logs for details');
            } else if (error.message.includes('Invalid credentials')) {
              console.log('Token is invalid - clearing stored token');
              apiClient.setAuthToken(null);
            } else if (error.message.includes('fetch')) {
              console.log('Network error - backend may not be accessible');
            }
          }
        }
      }
    };

    runDiagnostics();
  }, [mounted, isLoading, user]);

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

        {/* Interactive Chart */}
        <ChartAreaInteractive />

        {/* Removed static DataTable - replaced with real analytics when available */}

        {/* API Diagnostics Section */}
        <Card>
          <CardHeader>
            <CardTitle>API Diagnostics</CardTitle>
            <p className="text-sm text-muted-foreground">
              Real-time connection status and system information
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="text-sm font-medium mb-2">Connection Status</h4>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Status:</span>
                      <Badge 
                        variant={connectionStatus === 'connected' ? 'default' : 'destructive'}
                      >
                        {connectionStatus}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Backend Health:</span>
                      <Badge 
                        variant={
                          backendHealth === 'healthy' ? 'default' : 
                          backendHealth === 'unhealthy' ? 'destructive' : 
                          'secondary'
                        }
                      >
                        {backendHealth}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Authentication:</span>
                      <Badge 
                        variant={apiClient.getAuthToken() ? 'default' : 'destructive'}
                      >
                        {apiClient.getAuthToken() ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">System Info</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Environment:</span>
                      <span className="font-mono">development</span>
                    </div>
                    <div className="flex justify-between">
                      <span>API Version:</span>
                      <span className="font-mono">{apiInfo?.version || 'Unknown'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>User ID:</span>
                      <span className="font-mono">{user?.user_id || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {apiInfo && (
                <div>
                  <h4 className="text-sm font-medium mb-2">Raw API Response</h4>
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-auto">
                    {JSON.stringify(apiInfo, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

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
