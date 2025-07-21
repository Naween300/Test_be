'use client';

import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme';
import { Sparkles, Building2, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';

interface NavbarProps {
  variant?: 'default' | 'landing';
  className?: string;
}

export default function Navbar({ variant = 'default', className = '' }: NavbarProps) {
  const renderLogo = () => (
    <div className="flex items-center space-x-2">
      <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
        <Sparkles className="w-5 h-5 text-primary-foreground" />
      </div>
      <span className="text-xl font-semibold text-foreground">
        {config.app.name}
      </span>
    </div>
  );

  const renderDefaultNav = () => (
    <div className="flex items-center justify-between">
      {renderLogo()}
      
      <div className="flex items-center space-x-3">
        <ThemeToggle />
        <Link href="/auth/login">
          <Button variant="ghost" size="sm">
            Sign In
          </Button>
        </Link>
        <Link href="/onboarding">
          <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Building2 className="w-4 h-4 mr-2" />
            Company Setup
          </Button>
        </Link>
        <Link href="/auth/register">
          <Button variant="outline" size="sm">
            <UserPlus className="w-4 h-4 mr-2" />
            Join Platform
          </Button>
        </Link>
      </div>
    </div>
  );

  const renderLandingNav = () => (
    <div className="flex items-center justify-between">
      {renderLogo()}
      
      <div className="flex items-center space-x-3">
        <ThemeToggle />
        <Link href="/auth/login">
          <Button variant="ghost" size="sm">
            Sign In
          </Button>
        </Link>
        <Link href="/onboarding">
          <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Building2 className="w-4 h-4 mr-2" />
            Get Started
          </Button>
        </Link>
      </div>
    </div>
  );

  const renderNavContent = () => {
    switch (variant) {
      case 'landing':
        return renderLandingNav();
      default:
        return renderDefaultNav();
    }
  };

  return (
    <nav className={`border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 ${className}`}>
      <div className="w-full px-8 sm:px-16 py-4">
        {renderNavContent()}
      </div>
    </nav>
  );
} 