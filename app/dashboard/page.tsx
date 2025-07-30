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
import Header from '@/components/layout/Header';
import CompanySelector from '@/components/CompanySelector';
import StrategyCard from '@/components/StrategyCard';
import { GeneratedContentCard } from '@/components/GeneratedContentCard';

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
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user.first_name}!
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Backend Connection Status Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Backend Connection
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {!mounted && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      <span className="text-sm">Loading...</span>
                    </div>
                  )}
                  {mounted && connectionStatus === 'checking' && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                      <span className="text-sm">Checking...</span>
                    </div>
                  )}
                  {mounted && connectionStatus === 'connected' && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Connected</span>
                    </div>
                  )}
                  {mounted && connectionStatus === 'disconnected' && (
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-sm">Disconnected</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {apiInfo ? `Version: ${apiInfo.version || 'Unknown'}` : 'No API info'}
                </p>
              </div>
            </CardContent>
          </Card>
          {/* API Integration Status Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                API Integration
              </CardTitle>
              <Server className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div 
                    className={`h-3 w-3 rounded-full ${
                      backendHealth === 'healthy' ? 'bg-green-500' : 
                      backendHealth === 'unhealthy' ? 'bg-red-500' : 
                      'bg-yellow-500'
                    }`}
                  />
                  <span className="text-sm">
                    {backendHealth === 'healthy' ? 'Backend Online' : 
                     backendHealth === 'unhealthy' ? 'Backend Offline' : 
                     'Checking...'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  API Base: http://localhost:8000/api/v1
                </p>
                {mounted && backendHealth === 'unhealthy' && (
                  <p className="text-xs text-red-600">
                    ⚠️ Backend server is not running
                  </p>
                )}
                {mounted && connectionStatus === 'connected' && (
                  <p className="text-xs text-green-600">
                    ✓ Successfully connected
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* User Profile Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                User Profile
              </CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl font-bold">{user?.first_name} {user?.last_name}</div>
                <p className="text-xs text-muted-foreground">
                  {user?.email}
                </p>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={user?.is_active ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {user?.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {user?.role}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Strategy Card - Show strategy information for registered users */}
          {user?.company_id && (
            <StrategyCard 
              companyId={user.company_id} 
              className="lg:col-span-2" 
            />
          )}

          {/* Generated Content Card - Show generated posts history */}
          {user?.company_id && (
            <GeneratedContentCard 
              companyId={user.company_id} 
              className="lg:col-span-1" 
            />
          )}

          {/* API Integration Guide Card - Only show if user has company setup */}
          {user?.company_id && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  API Integration
                </CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-2xl font-bold">Ready to Build</div>
                  <p className="text-xs text-muted-foreground">
                    Your company profile is set up. Start integrating with our APIs.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>Authentication configured</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>Company data available</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>Strategy & Posts APIs ready</span>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Badge variant="outline" className="text-xs">
                      API Base: localhost:8000/api/v1
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Getting Started Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Getting Started
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Account created</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 ${user?.company_id ? 'bg-green-500' : 'bg-gray-300'} rounded-full`}></div>
                  <span className="text-sm">Company setup</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  <span className="text-sm">First content created</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  <span className="text-sm">Team invited</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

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

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <p className="text-sm text-muted-foreground">
              Get started with BissWise features
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <Link href="/onboarding">
                <Button variant="outline" className="w-full justify-start">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Complete Onboarding
                </Button>
              </Link>
              <Link href="/company/profile">
                <Button variant="outline" className="w-full justify-start">
                  <Building2 className="w-4 h-4 mr-2" />
                  Company Profile
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
