'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ThemeToggle } from '@/components/theme';
import { UserMenu } from '@/components/layout/UserMenu';
import { Sparkles, ArrowLeft, Settings } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';

interface HeaderProps {
  variant?: 'default' | 'onboarding' | 'company';
  showBackButton?: boolean;
  backHref?: string;
  title?: string;
  subtitle?: string;
  step?: number;
  totalSteps?: number;
  companySelector?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export default function Header({
  variant = 'default',
  showBackButton = false,
  backHref = '/',
  title,
  subtitle,
  step,
  totalSteps,
  companySelector,
  actions,
  className = ''
}: HeaderProps) {
  const renderLogo = () => (
    <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
      <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
        <Sparkles className="w-5 h-5 text-primary-foreground" />
      </div>
      <span className="text-xl font-semibold text-foreground">
        {config.app.name}
      </span>
    </Link>
  );

  const renderBackButton = () => {
    if (!showBackButton) return null;
    
    return (
      <Link href={backHref} className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-5 h-5" />
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-semibold text-foreground">
            {config.app.name}
          </span>
        </div>
      </Link>
    );
  };

  const renderDefaultHeader = () => (
    <div className="flex items-center justify-between">
      {showBackButton ? renderBackButton() : renderLogo()}
      
      <div className="flex items-center space-x-4">
        {actions}
        <UserMenu />
        <ThemeToggle />
      </div>
    </div>
  );

  const renderOnboardingHeader = () => (
    <div className="flex items-center justify-between">
      {renderBackButton()}
      
      <div className="flex items-center space-x-4">
        <Badge variant="outline">
          Company Setup
        </Badge>
        {step && totalSteps && (
          <span className="text-sm text-muted-foreground">
            Step {step} of {totalSteps}
          </span>
        )}
        <UserMenu />
        <ThemeToggle />
      </div>
    </div>
  );

  const renderCompanyHeader = () => (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        {renderLogo()}
        <Separator orientation="vertical" className="h-6" />
        {companySelector}
      </div>
      
      <div className="flex items-center space-x-4">
        {actions || (
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        )}
        <UserMenu />
        <ThemeToggle />
      </div>
    </div>
  );

  const renderHeaderContent = () => {
    switch (variant) {
      case 'onboarding':
        return renderOnboardingHeader();
      case 'company':
        return renderCompanyHeader();
      default:
        return renderDefaultHeader();
    }
  };

  return (
    <div className={`border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 ${className}`}>
      <div className="container mx-auto px-4 py-4">
        {renderHeaderContent()}
      </div>
      
      {/* Optional title section */}
      {(title || subtitle) && (
        <div className="container mx-auto px-4 py-6">
          <div className="max-w-4xl mx-auto">
            {title && (
              <h1 className="text-2xl font-bold mb-2">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-muted-foreground">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 