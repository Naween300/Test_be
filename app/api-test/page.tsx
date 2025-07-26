'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function ApiTestPage() {
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
  const { user } = useAuth();

  const runTest = async (testName: string, testFn: () => Promise<any>) => {
    setIsLoading(prev => ({ ...prev, [testName]: true }));
    try {
      const result = await testFn();
      setTestResults(prev => ({ 
        ...prev, 
        [testName]: { success: true, data: result, timestamp: new Date().toISOString() }
      }));
    } catch (error: any) {
      setTestResults(prev => ({ 
        ...prev, 
        [testName]: { success: false, error: error.message, timestamp: new Date().toISOString() }
      }));
    } finally {
      setIsLoading(prev => ({ ...prev, [testName]: false }));
    }
  };

  const tests = [
    {
      name: 'getCurrentUser',
      label: 'GET /api/v1/auth/clerk/me',
      description: 'Test authenticated user endpoint',
      fn: () => apiClient.getCurrentUser(),
    },
    {
      name: 'healthCheck',
      label: 'GET /api/v1/health',
      description: 'Test API health endpoint',
      fn: () => apiClient.healthCheck(),
    },
    {
      name: 'refreshToken',
      label: 'POST /api/v1/auth/clerk/refresh',
      description: 'Test token refresh endpoint',
      fn: () => apiClient.refreshToken(),
    },
    {
      name: 'syncUser',
      label: 'POST /api/v1/auth/clerk/sync-user',
      description: 'Test user sync endpoint',
      fn: () => apiClient.syncUser(),
    },
  ];

  const getStatusBadge = (result: any) => {
    if (!result) return <Badge variant="secondary">Not Tested</Badge>;
    if (result.success) return <Badge variant="default" className="bg-green-500">Success</Badge>;
    return <Badge variant="destructive">Failed</Badge>;
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">API Integration Test</h1>
          <p className="text-muted-foreground mt-2">
            Test your backend API endpoints to verify authentication and connectivity.
          </p>
        </div>

        {/* Current User Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Authentication Status</CardTitle>
            <CardDescription>Current user and token information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p><strong>User:</strong> {user ? `${user.first_name} ${user.last_name}` : 'Not authenticated'}</p>
              <p><strong>Email:</strong> {user?.email || 'N/A'}</p>
              <p><strong>User ID:</strong> {user?.id || 'N/A'}</p>
              <p><strong>Token:</strong> {apiClient.getAuthToken() ? '✅ Present' : '❌ Missing'}</p>
              <p><strong>API Base:</strong> {process.env.NEXT_PUBLIC_API_URL}</p>
            </div>
          </CardContent>
        </Card>

        {/* API Tests */}
        <div className="grid gap-6">
          {tests.map((test) => (
            <Card key={test.name}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{test.label}</CardTitle>
                    <CardDescription>{test.description}</CardDescription>
                  </div>
                  {getStatusBadge(testResults[test.name])}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button
                    onClick={() => runTest(test.name, test.fn)}
                    disabled={isLoading[test.name]}
                    className="w-full sm:w-auto"
                  >
                    {isLoading[test.name] ? 'Testing...' : 'Run Test'}
                  </Button>

                  {testResults[test.name] && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">
                          {testResults[test.name].success ? 'Success' : 'Error'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(testResults[test.name].timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <pre className="text-xs overflow-auto max-h-40 bg-background p-2 rounded">
                        {JSON.stringify(
                          testResults[test.name].success 
                            ? testResults[test.name].data 
                            : testResults[test.name].error, 
                          null, 
                          2
                        )}
                      </pre>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Run All Tests */}
        <Card className="mt-6">
          <CardContent className="pt-6">
            <Button
              onClick={() => {
                tests.forEach(test => {
                  setTimeout(() => runTest(test.name, test.fn), Math.random() * 1000);
                });
              }}
              className="w-full"
              size="lg"
            >
              Run All Tests
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
