'use client';

import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme';
import { Sparkles, Building2, UserPlus, User, LogOut } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';
import { useAuth } from '@/lib/auth';

interface NavbarProps {
  variant?: 'default' | 'landing';
  className?: string;
}

export default function Navbar({ variant = 'default', className = '' }: NavbarProps) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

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

  const renderAuthenticatedNav = () => (
    <div className="flex items-center justify-between">
      {renderLogo()}
      
      <div className="flex items-center space-x-3">
        <ThemeToggle />
        <span className="text-sm text-muted-foreground">
          Welcome, {user?.first_name}
        </span>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
        <Link href="/company/profile">
          <Button variant="outline" size="sm">
            <User className="w-4 h-4 mr-2" />
            Profile
          </Button>
        </Link>
      </div>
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
    // Show loading state while checking authentication
    if (isLoading) {
      return (
        <div className="flex items-center justify-between">
          {renderLogo()}
          <div className="flex items-center space-x-3">
            <ThemeToggle />
            <div className="w-16 h-8 bg-muted animate-pulse rounded"></div>
          </div>
        </div>
      );
    }

    if (isAuthenticated) {
      return renderAuthenticatedNav();
    }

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