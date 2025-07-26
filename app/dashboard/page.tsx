'use client';

import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Building2, Users, BarChart3, Wifi, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [apiInfo, setApiInfo] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [backendHealth, setBackendHealth] = useState<'unknown' | 'healthy' | 'unhealthy'>('unknown');

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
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
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="w-full px-8 sm:px-16 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Welcome back, {user.first_name}!
              </h1>
              <p className="text-muted-foreground mt-1">
                Here&apos;s what&apos;s happening with your business today.
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {/* Backend Connection Status */}
              <div className="flex items-center space-x-2">
                {!mounted && (
                  <Badge variant="secondary" className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    <span>Loading...</span>
                  </Badge>
                )}
                {mounted && connectionStatus === 'checking' && (
                  <Badge variant="secondary" className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                    <span>Checking...</span>
                  </Badge>
                )}
                {mounted && connectionStatus === 'connected' && (
                  <Badge variant="outline" className="flex items-center space-x-1 border-green-500 text-green-700">
                    <Wifi className="w-3 h-3" />
                    <span>Backend Connected</span>
                  </Badge>
                )}
                {mounted && connectionStatus === 'disconnected' && (
                  <Badge variant="destructive" className="flex items-center space-x-1">
                    <WifiOff className="w-3 h-3" />
                    <span>Backend Offline</span>
                  </Badge>
                )}
              </div>
              
              <Link href="/company/profile">
                <Button variant="outline">
                  <Building2 className="w-4 h-4 mr-2" />
                  Company Profile
                </Button>
              </Link>
              <Link href="/onboarding">
                <Button>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Complete Setup
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="w-full px-8 sm:px-16 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* API Integration Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                API Integration
              </CardTitle>
              <CardDescription>Backend connection status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    !mounted ? 'bg-gray-300' :
                    backendHealth === 'healthy' ? 'bg-green-500' :
                    backendHealth === 'unhealthy' ? 'bg-red-500' :
                    'bg-yellow-500 animate-pulse'
                  }`}></div>
                  <span className="text-sm">
                    Backend Server {!mounted ? 'Loading...' :
                    backendHealth === 'healthy' ? 'Running' :
                    backendHealth === 'unhealthy' ? 'Offline' : 'Checking...'}
                  </span>
                </div>
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    !mounted ? 'bg-gray-300' :
                    connectionStatus === 'connected' ? 'bg-green-500' :
                    connectionStatus === 'checking' ? 'bg-yellow-500 animate-pulse' :
                    'bg-red-500'
                  }`}></div>
                  <span className="text-sm">
                    API Connection {!mounted ? 'Loading...' :
                    connectionStatus === 'connected' ? 'Connected' : 
                    connectionStatus === 'checking' ? 'Connecting...' : 'Disconnected'}
                  </span>
                </div>
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    !mounted ? 'bg-gray-300' :
                    apiClient.getAuthToken() ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <span className="text-sm">JWT Authentication {!mounted ? 'Loading...' : apiClient.getAuthToken() ? 'Active' : 'Inactive'}</span>
                </div>
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    !mounted ? 'bg-gray-300' :
                    apiInfo ? 'bg-green-500' : 'bg-yellow-500'
                  }`}></div>
                  <span className="text-sm">User Data {!mounted ? 'Loading...' : apiInfo ? 'Synchronized' : 'Pending'}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  API Base: http://localhost:8000/api/v1
                </p>
                {mounted && backendHealth === 'unhealthy' && (
                  <p className="text-xs text-red-600 mt-2">
                    ⚠️ Backend server is not running on localhost:8000
                  </p>
                )}
                {mounted && backendHealth === 'healthy' && connectionStatus === 'disconnected' && (
                  <p className="text-xs text-yellow-600 mt-2">
                    ⚠️ Backend is running but authentication failed
                  </p>
                )}
                {mounted && connectionStatus === 'connected' && apiInfo && (
                  <p className="text-xs text-green-600 mt-2">
                    ✓ Successfully connected to backend
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* User Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Profile
              </CardTitle>
              <CardDescription>Your account information</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>Name:</strong> {user.first_name} {user.last_name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> {user.role}</p>
                <p><strong>Status:</strong> {user.is_active ? 'Active' : 'Inactive'}</p>
                {user.company_id && (
                  <p><strong>Company ID:</strong> {user.company_id}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="w-5 h-5 mr-2" />
                Quick Actions
              </CardTitle>
              <CardDescription>Get started with BissWise</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/onboarding">
                <Button variant="outline" className="w-full justify-start">
                  <Building2 className="w-4 h-4 mr-2" />
                  Complete Onboarding
                </Button>
              </Link>
              <Link href="/company/profile">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Update Profile
                </Button>
              </Link>
              <Button variant="outline" className="w-full justify-start" disabled>
                <BarChart3 className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
            </CardContent>
          </Card>

          {/* Getting Started Card */}
          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
              <CardDescription>Complete these steps to unlock BissWise features</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-sm">Account created</span>
                </div>
                <div className="flex items-center">
                  <div className={`w-2 h-2 ${user.company_id ? 'bg-green-500' : 'bg-gray-300'} rounded-full mr-3`}></div>
                  <span className="text-sm">Company setup</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-gray-300 rounded-full mr-3"></div>
                  <span className="text-sm">First content created</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-gray-300 rounded-full mr-3"></div>
                  <span className="text-sm">Team invited</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Welcome Message */}
        <Card>
          <CardHeader>
            <CardTitle>Welcome to BissWise</CardTitle>
            <CardDescription>
              Your AI-powered content generation platform is ready to transform your business presence.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              You&apos;ve successfully authenticated with your backend API! Your account is connected and ready to use.
              Complete the onboarding process to unlock all features.
            </p>
            <div className="flex space-x-3">
              <Link href="/onboarding">
                <Button>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start Onboarding
                </Button>
              </Link>
              <Button variant="outline" disabled>
                View Tutorial
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Debug Information Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Debug Information</CardTitle>
            <CardDescription>Technical details for troubleshooting</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <h4 className="font-semibold mb-2">Authentication</h4>
                <div className="space-y-1 font-mono">
                  <p>Token: {mounted && apiClient.getAuthToken() ? '✓ Present' : '✗ Missing'}</p>
                  <p>User ID: {user?.user_id || 'N/A'}</p>
                  <p>Connection: {connectionStatus}</p>
                  <p>Backend Health: {backendHealth}</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">API Response</h4>
                <div className="space-y-1 font-mono">
                  <p>Backend URL: http://localhost:8000/api/v1</p>
                  <p>API Info: {apiInfo ? '✓ Loaded' : '✗ Not loaded'}</p>
                  {mounted && <p>Timestamp: {new Date().toLocaleTimeString()}</p>}
                  {mounted && backendHealth === 'unhealthy' && (
                    <p className="text-red-600">⚠️ Start your backend server</p>
                  )}
                </div>
              </div>
            </div>
            {mounted && apiInfo && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium">Raw API Data</summary>
                <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
                  {JSON.stringify(apiInfo, null, 2)}
                </pre>
              </details>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
