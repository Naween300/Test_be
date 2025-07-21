'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import BusinessClassification from '@/components/onboarding/BusinessClassification';
import Header from '@/components/layout/Header';
import OfferingDetails from '@/components/onboarding/OfferingDetails';
import MarketIntelligence from '@/components/onboarding/MarketIntelligence';
import GoalsBrandIdentity from '@/components/onboarding/GoalsBrandIdentity';
import BrandSetup from '@/components/onboarding/BrandSetup';
import OptimizationSettings from '@/components/onboarding/OptimizationSettings';
import { config } from '@/lib/config';

const STEPS = [
  { id: 1, title: 'Business Classification', description: 'What do you offer?' },
  { id: 2, title: 'Offering Details', description: 'Tell us about your products/services' },
  { id: 3, title: 'Market Intelligence', description: 'Who do you serve?' },
  { id: 4, title: 'Goals & Brand Identity', description: 'Your objectives and personality' },
  { id: 5, title: 'Brand Setup', description: 'Visual identity and contact info' },
  { id: 6, title: 'Optimization Settings', description: 'Final configuration' }
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Record<number, any>>({});

  const progress = (currentStep / STEPS.length) * 100;

  const handleNext = (stepData: any) => {
    setFormData(prev => ({ ...prev, [currentStep]: stepData }));
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <BusinessClassification onNext={handleNext} data={formData[1]} />;
      case 2:
        return <OfferingDetails onNext={handleNext} onPrevious={handlePrevious} data={formData[2]} businessType={formData[1]?.businessType} />;
      case 3:
        return <MarketIntelligence onNext={handleNext} onPrevious={handlePrevious} data={formData[3]} />;
      case 4:
        return <GoalsBrandIdentity onNext={handleNext} onPrevious={handlePrevious} data={formData[4]} />;
      case 5:
        return <BrandSetup onNext={handleNext} onPrevious={handlePrevious} data={formData[5]} />;
      case 6:
        return <OptimizationSettings onNext={handleNext} onPrevious={handlePrevious} data={formData[6]} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        variant="onboarding"
        showBackButton
        backHref="/"
        step={currentStep}
        totalSteps={STEPS.length}
      />

      {/* Progress Bar */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">
              {STEPS[currentStep - 1].title}
            </h1>
            <span className="text-primary font-medium">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2 mb-2" />
          <p className="text-muted-foreground">
            {STEPS[currentStep - 1].description}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8">
              {renderStep()}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2">
        <div className="flex items-center space-x-2 bg-background border rounded-full px-4 py-2 shadow-lg">
          {STEPS.map((step) => (
            <div
              key={step.id}
              className={`w-3 h-3 rounded-full transition-all ${
                step.id === currentStep
                  ? 'bg-primary scale-125'
                  : step.id < currentStep
                  ? 'bg-primary/60'
                  : 'bg-muted'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}