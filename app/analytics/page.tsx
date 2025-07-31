'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, Eye, Heart, MessageCircle } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics & Insights</h1>
          <p className="text-muted-foreground">
            Track your social media performance and content effectiveness.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reach</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12,543</div>
              <p className="text-xs text-muted-foreground">
                +20% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Engagement</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2,847</div>
              <p className="text-xs text-muted-foreground">
                +15% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Comments</CardTitle>
              <MessageCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">486</div>
              <p className="text-xs text-muted-foreground">
                +8% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Followers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3,247</div>
              <p className="text-xs text-muted-foreground">
                +12% from last month
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
              <CardDescription>
                Your content performance over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-[4/3] rounded-lg border bg-muted/10 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                  <h3 className="text-lg font-semibold">Analytics Chart</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Interactive charts showing engagement trends, reach metrics, and performance analytics will be displayed here.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Performing Content</CardTitle>
              <CardDescription>
                Your best performing posts this month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4 p-3 rounded-lg border">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Product Launch Announcement</p>
                    <p className="text-xs text-muted-foreground">1,247 engagements • 8,543 reach</p>
                  </div>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </div>
                
                <div className="flex items-center space-x-4 p-3 rounded-lg border">
                  <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Customer Success Story</p>
                    <p className="text-xs text-muted-foreground">892 engagements • 5,234 reach</p>
                  </div>
                  <TrendingUp className="h-4 w-4 text-blue-500" />
                </div>
                
                <div className="flex items-center space-x-4 p-3 rounded-lg border">
                  <div className="w-3 h-3 bg-orange-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Behind the Scenes</p>
                    <p className="text-xs text-muted-foreground">673 engagements • 4,156 reach</p>
                  </div>
                  <TrendingUp className="h-4 w-4 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Platform Performance</CardTitle>
            <CardDescription>
              How your content performs across different platforms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="text-center p-4 rounded-lg border">
                <div className="text-2xl mb-2">📘</div>
                <h3 className="font-semibold">Facebook</h3>
                <p className="text-sm text-muted-foreground">4,523 reach</p>
                <p className="text-xs text-green-600">+18% this month</p>
              </div>
              
              <div className="text-center p-4 rounded-lg border">
                <div className="text-2xl mb-2">📷</div>
                <h3 className="font-semibold">Instagram</h3>
                <p className="text-sm text-muted-foreground">3,847 reach</p>
                <p className="text-xs text-green-600">+22% this month</p>
              </div>
              
              <div className="text-center p-4 rounded-lg border">
                <div className="text-2xl mb-2">💼</div>
                <h3 className="font-semibold">LinkedIn</h3>
                <p className="text-sm text-muted-foreground">2,156 reach</p>
                <p className="text-xs text-green-600">+15% this month</p>
              </div>
              
              <div className="text-center p-4 rounded-lg border">
                <div className="text-2xl mb-2">🐦</div>
                <h3 className="font-semibold">Twitter</h3>
                <p className="text-sm text-muted-foreground">2,017 reach</p>
                <p className="text-xs text-green-600">+12% this month</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}