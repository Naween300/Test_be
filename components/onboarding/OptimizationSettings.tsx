'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { ArrowLeft, CheckCircle, Settings, Users, Calendar, DollarSign, Target } from 'lucide-react';
import { useRouter } from 'next/navigation';

const teamSizes = [
  { value: 'solo', label: 'Just me', emoji: '👤' },
  { value: 'small', label: '2-5 team members', emoji: '👥' },
  { value: 'medium', label: '6-20 team members', emoji: '🏢' },
  { value: 'large', label: '20+ team members', emoji: '🏭' }
];

const businessAges = [
  { value: 'new', label: 'Less than 1 year', emoji: '🆕' },
  { value: 'early', label: '1-3 years', emoji: '📅' },
  { value: 'established', label: '3-10 years', emoji: '🏢' },
  { value: 'mature', label: '10+ years', emoji: '🏆' }
];

const projectTimelines = [
  { value: 'same-day', label: 'Same day', emoji: '📅' },
  { value: 'week', label: '2-7 days', emoji: '📅' },
  { value: 'month', label: '1-4 weeks', emoji: '📅' },
  { value: 'quarter', label: '1-3 months', emoji: '📅' },
  { value: 'long', label: '3+ months', emoji: '📅' },
  { value: 'ongoing', label: 'Ongoing service', emoji: '🔄' }
];

const budgetRanges = [
  { value: 0, label: '$0' },
  { value: 25, label: '$100' },
  { value: 50, label: '$500' },
  { value: 75, label: '$1000' },
  { value: 100, label: '$1000+' }
];

const timelineOptions = [
  { value: 'quick', label: 'Quick (1-3mo)', emoji: '🏃', description: 'Fast results, immediate impact' },
  { value: 'steady', label: 'Steady (3-6mo)', emoji: '📈', description: 'Consistent growth, sustainable approach' },
  { value: 'longterm', label: 'Long-term (6+mo)', emoji: '🏗', description: 'Strategic building, lasting foundation' }
];

interface OptimizationSettingsProps {
  onNext: (data: any) => void;
  onPrevious: () => void;
  data?: any;
  loading?: boolean;
  isCompleting?: boolean;
}

export default function OptimizationSettings({ onNext, onPrevious, data, loading = false, isCompleting = false }: OptimizationSettingsProps) {
  const router = useRouter();
  const [teamSize, setTeamSize] = useState(data?.teamSize || '');
  const [businessAge, setBusinessAge] = useState(data?.businessAge || '');
  const [projectTimeline, setProjectTimeline] = useState(data?.projectTimeline || '');
  const [budget, setBudget] = useState(() => {
    if (data?.budget) {
      // Ensure budget is always an array
      return Array.isArray(data.budget) ? data.budget : [data.budget];
    }
    return [25];
  });
  const [resultsTimeline, setResultsTimeline] = useState(data?.resultsTimeline || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getBudgetLabel = (value: number) => {
    const range = budgetRanges.find(r => r.value === value);
    return range ? range.label : '$100';
  };

  const handleComplete = async () => {
    if (!isValid) return;
    
    setIsSubmitting(true);
    
    const finalData = {
      teamSize,
      businessAge,
      projectTimeline,
      budget: Array.isArray(budget) ? budget[0] : budget,
      resultsTimeline
    };

    try {
      // Pass data to parent component which handles API submission
      await onNext(finalData);
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = teamSize && businessAge && projectTimeline && resultsTimeline;

  if (isSubmitting || (loading && isCompleting)) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
          <CheckCircle className="w-8 h-8 text-primary-foreground" />
        </div>
        <h3 className="text-2xl font-bold mb-4">Creating Your AI Content Strategy...</h3>
        <p className="text-muted-foreground mb-6">We&apos;re analyzing your inputs and setting up your personalized content engine.</p>
        <div className="max-w-md mx-auto bg-muted rounded-full h-2 overflow-hidden">
          <div className="bg-primary h-full animate-pulse" style={{ width: '100%' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-2 mb-6">
        <Settings className="w-6 h-6 text-primary" />
        <h3 className="text-xl font-semibold">Optimization Settings</h3>
      </div>

      {/* Team Size */}
      <div>
        <h4 className="text-lg font-medium mb-3 flex items-center">
          <Users className="w-5 h-5 mr-2 text-primary" />
          Your business has:
        </h4>
        <div className="grid md:grid-cols-2 gap-3">
          {teamSizes.map((size) => (
            <Card
              key={size.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                teamSize === size.value
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setTeamSize(size.value)}
            >
              <CardContent className="p-4 flex items-center space-x-3">
                <span className="text-xl">{size.emoji}</span>
                <span className={`text-sm font-medium ${
                  teamSize === size.value ? 'text-primary' : 'text-foreground'
                }`}>
                  {size.label}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Business Age */}
      <div>
        <h4 className="text-lg font-medium mb-3 flex items-center">
          <Calendar className="w-5 h-5 mr-2 text-primary" />
          How long have you been in business?
        </h4>
        <div className="grid md:grid-cols-2 gap-3">
          {businessAges.map((age) => (
            <Card
              key={age.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                businessAge === age.value
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setBusinessAge(age.value)}
            >
              <CardContent className="p-4 flex items-center space-x-3">
                <span className="text-xl">{age.emoji}</span>
                <span className={`text-sm font-medium ${
                  businessAge === age.value ? 'text-primary' : 'text-foreground'
                }`}>
                  {age.label}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Project Timeline */}
      <div>
        <h4 className="text-lg font-medium mb-3">Your typical project/service takes:</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {projectTimelines.map((timeline) => (
            <Card
              key={timeline.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                projectTimeline === timeline.value
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setProjectTimeline(timeline.value)}
            >
              <CardContent className="p-3 text-center">
                <div className="text-lg mb-1">{timeline.emoji}</div>
                <div className={`text-xs font-medium ${
                  projectTimeline === timeline.value ? 'text-primary' : 'text-foreground'
                }`}>
                  {timeline.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Budget & Timeline */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-lg font-medium mb-3 flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-primary" />
            Monthly budget:
          </h4>
          <Card className="bg-muted/30 border border-border p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Budget Range:</span>
                <span className="text-lg font-bold text-primary">{getBudgetLabel(Array.isArray(budget) ? budget[0] : budget)}</span>
              </div>
              {mounted ? (
                <Slider
                  value={Array.isArray(budget) ? budget : [budget]}
                  onValueChange={(value) => setBudget(Array.isArray(value) ? value : [value])}
                  max={100}
                  step={25}
                  className="w-full"
                />
              ) : (
                <div className="w-full h-6 bg-muted rounded-full animate-pulse" />
              )}
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>$0</span>
                <span>$100</span>
                <span>$500</span>
                <span>$1000</span>
                <span>$1000+</span>
              </div>
            </div>
          </Card>
        </div>

        <div>
          <h4 className="text-lg font-medium mb-3 flex items-center">
            <Target className="w-5 h-5 mr-2 text-primary" />
            Results timeline:
          </h4>
          <div className="space-y-3">
            {timelineOptions.map((option) => (
              <Card
                key={option.value}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  resultsTimeline === option.value
                    ? 'ring-2 ring-primary bg-primary/5'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => setResultsTimeline(option.value)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-lg">{option.emoji}</span>
                    <span className={`text-sm font-medium ${
                      resultsTimeline === option.value ? 'text-primary' : 'text-foreground'
                    }`}>
                      {option.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button
          onClick={onPrevious}
          variant="outline"
          size="lg"
          className="min-w-32"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleComplete}
          disabled={!isValid || isSubmitting || loading}
          size="lg"
          className="min-w-32"
        >
          {isSubmitting || loading ? 'Setting up...' : 'Complete Setup'}
        </Button>
      </div>
    </div>
  );
}