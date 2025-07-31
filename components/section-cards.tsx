'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Users, Activity, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  description: string;
}

function MetricCard({ title, value, change, trend, description }: MetricCardProps) {
  const isPositive = trend === 'up';
  const TrendIcon = isPositive ? ArrowUpRight : ArrowDownRight;
  const trendColor = isPositive ? 'text-green-600' : 'text-red-600';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <TrendIcon className={`h-4 w-4 ${trendColor}`} />
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-2xl font-bold">{value}</div>
          <div className="flex items-center space-x-2">
            <Badge 
              variant="secondary" 
              className={`text-xs ${isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
            >
              {change}
            </Badge>
            <span className="text-xs text-muted-foreground">this month</span>
          </div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function SectionCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <MetricCard 
        title="Total Revenue"
        value="$1,250.00"
        change="+12.5%"
        trend="up"
        description="Trending up this month"
      />
      <MetricCard 
        title="New Customers"
        value="1,234"
        change="-20%"
        trend="down"
        description="Acquisition needs attention"
      />
      <MetricCard 
        title="Active Accounts"
        value="45,678"
        change="+125%"
        trend="up"
        description="Strong user retention"
      />
      <MetricCard 
        title="Growth Rate"
        value="4.5%"
        change="+4.5%"
        trend="up"
        description="Steady performance increase"
      />
    </div>
  );
}