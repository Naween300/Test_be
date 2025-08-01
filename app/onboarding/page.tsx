'use client';

import { useState, useEffect } from 'react';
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
import { apiClient, OnboardingData, OnboardingProgress } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';

const STEPS = [
  { id: 1, title: 'Step 1: Business Basics', description: 'Let\'s start with the fundamentals of your business' },
  { id: 2, title: 'Step 2: Offering Details', description: 'Tell us more about your specific products and services' },
  { id: 3, title: 'Step 3: Market Intelligence', description: 'Help us understand your customers and market' },
  { id: 4, title: 'Step 4: Goals & Brand Identity', description: 'Define your goals and brand personality' },
  { id: 5, title: 'Step 5: Brand Setup', description: 'Set up your brand visuals and contact information' },
  { id: 6, title: 'Step 6: Optimization Settings', description: 'Final details to optimize your AI content strategy' }
];

export default function OnboardingPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const [completing, setCompleting] = useState(false);

  const progress = (currentStep / STEPS.length) * 100;

  // Load existing onboarding progress on component mount
  useEffect(() => {
    const loadProgress = async () => {
      try {
        setInitialLoad(true);
        console.log('Onboarding: Loading progress...');
        
        // Try to get current user's company and onboarding progress
        const user = await apiClient.getCurrentUser();
        console.log('Onboarding: Current user:', user.email, 'company_id:', user.company_id);
        
        if (user.company_id) {
          const companyId = user.company_id;
          setCompanyId(companyId);
          
          try {
            // Load onboarding progress
            const progressResponse = await apiClient.getOnboardingProgress(companyId);
            const progress: OnboardingProgress = progressResponse.data;
            
            console.log('Onboarding: Progress loaded:', progress);
            
            if (progress.stepData) {
              // Convert step data to form data format
              const loadedFormData: Record<number, any> = {};
              Object.keys(progress.stepData).forEach(stepKey => {
                const stepNumber = parseInt(stepKey.replace('step', ''));
                loadedFormData[stepNumber] = progress.stepData![stepKey];
              });
              setFormData(loadedFormData);
            }
            
            // Set current step based on progress
            if (progress.isComplete) {
              console.log('Onboarding: Already complete, redirecting to dashboard...');
              router.replace('/dashboard');
              return;
            }
            
            const nextStep = progress.completedSteps.length + 1;
            setCurrentStep(Math.min(nextStep, STEPS.length));
            console.log('Onboarding: Set current step to:', nextStep);
          } catch (progressError) {
            console.log('Onboarding: No existing progress found, starting fresh');
            // If no progress exists, start from step 1 (this is normal for new users)
          }
        } else {
          console.log('Onboarding: No company_id found, starting fresh onboarding');
          // This is normal - user needs to complete onboarding to get a company_id
        }
      } catch (error) {
        console.error('Onboarding: Failed to load onboarding progress:', error);
        // If API call fails, start fresh onboarding
      } finally {
        setInitialLoad(false);
      }
    };

    loadProgress();
  }, [router]);

  const handleNext = async (stepData: any) => {
    setLoading(true);
    try {
      // Update form data locally
      const updatedFormData = { ...formData, [currentStep]: stepData };
      setFormData(updatedFormData);

      // If we have a company ID, save step data to backend
      if (companyId) {
        await apiClient.updateOnboardingStep(companyId, `step${currentStep}`, stepData);
        
        toast({
          title: "Progress Saved",
          description: `Step ${currentStep} completed successfully.`,
        });
      }

      // Move to next step or complete onboarding
      if (currentStep < STEPS.length) {
        setCurrentStep(currentStep + 1);
      } else {
        // Complete onboarding
        await completeOnboarding(updatedFormData);
      }
    } catch (error) {
      console.error('Failed to save step data:', error);
      toast({
        title: "Error",
        description: "Failed to save progress. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const completeOnboarding = async (finalFormData: Record<number, any>) => {
    try {
      setLoading(true);
      setCompleting(true);
      console.log('Onboarding: Completing onboarding...');
      
      // Format data for complete onboarding submission
      const onboardingData: OnboardingData = {
        step1: finalFormData[1],
        step2: finalFormData[2],
        step3: finalFormData[3],
        step4: finalFormData[4],
        step5: finalFormData[5],
        step6: finalFormData[6],
      };

      let response;
      if (companyId) {
        console.log('Onboarding: Completing existing onboarding for company:', companyId);
        // Complete existing onboarding
        response = await apiClient.completeOnboarding(companyId);
      } else {
        console.log('Onboarding: Submitting new complete onboarding');
        // Submit complete onboarding for new company
        response = await apiClient.submitCompleteOnboarding(onboardingData);
      }

      console.log('Onboarding: Completion response:', response);

      toast({
        title: "Onboarding Complete!",
        description: "Your company profile has been created successfully.",
      });

      // Refresh user data to get the updated company_id
      console.log('Onboarding: Refreshing user data...');
      
      // Small delay to ensure backend has processed the completion
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Refresh the user context to get updated company_id
      await refreshUser();
      
      // Auto-assign strategy based on onboarding data
      try {
        console.log('Onboarding: Auto-assigning strategy...');
        const companyIdToUse = response?.company_id || companyId;
        console.log('Onboarding: Company ID for strategy:', companyIdToUse);
        
        if (companyIdToUse) {
          console.log('Onboarding: Calling selectStrategyForCompany...');
          const strategySelection = await apiClient.selectStrategyForCompany(companyIdToUse, onboardingData);
          console.log('Onboarding: Strategy auto-assigned:', strategySelection.data.selected_strategy.name);
          
          toast({
            title: "Strategy Assigned!",
            description: `${strategySelection.data.selected_strategy.name} strategy has been selected for your business.`,
          });
        } else {
          console.warn('Onboarding: No company ID found for strategy assignment');
        }
      } catch (strategyError) {
        console.warn('Onboarding: Failed to auto-assign strategy:', strategyError);
        // Don't fail onboarding if strategy assignment fails
        toast({
          title: "Strategy Assignment",
          description: "You can assign a content strategy from your dashboard.",
        });
      }
      
      // Redirect to dashboard with replace to avoid back button issues
      console.log('Onboarding: Redirecting to dashboard...');
      console.log('Onboarding: Router object:', router);
      
      try {
        router.replace('/dashboard');
        console.log('Onboarding: Router.replace() called successfully');
      } catch (routerError) {
        console.error('Onboarding: Router.replace() failed:', routerError);
        // Fallback to window.location
        window.location.href = '/dashboard';
      }
      
    } catch (error) {
      console.error('Onboarding: Failed to complete onboarding:', error);
      toast({
        title: "Error",
        description: "Failed to complete onboarding. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setCompleting(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    const commonProps = {
      loading,
      onNext: handleNext,
      onPrevious: handlePrevious,
    };

    switch (currentStep) {
      case 1:
        return <BusinessClassification {...commonProps} data={formData[1]} />;
      case 2:
        return <OfferingDetails {...commonProps} data={formData[2]} businessType={formData[1]?.businessType || formData[1]?.offeringType} />;
      case 3:
        return <MarketIntelligence {...commonProps} data={formData[3]} />;
      case 4:
        return <GoalsBrandIdentity {...commonProps} data={formData[4]} />;
      case 5:
        return <BrandSetup {...commonProps} data={formData[5]} />;
      case 6:
        return <OptimizationSettings {...commonProps} data={formData[6]} isCompleting={currentStep === STEPS.length} />;
      default:
        return null;
    }
  };

  if (initialLoad) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <div className="w-8 h-8 bg-primary-foreground rounded-full"></div>
          </div>
          <p className="text-muted-foreground">Loading your onboarding progress...</p>
        </div>
      </div>
    );
  }

  if (completing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h2 className="text-2xl font-bold mb-2">Setting up your company...</h2>
          <p className="text-muted-foreground">This will just take a moment</p>
        </div>
      </div>
    );
  }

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