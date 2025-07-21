'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Sparkles, Github, Twitter, Linkedin, Mail, Heart } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';

interface FooterProps {
  variant?: 'default' | 'minimal';
  className?: string;
}

export default function Footer({ variant = 'default', className = '' }: FooterProps) {
  const currentYear = new Date().getFullYear();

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

  const renderMinimalFooter = () => (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        {renderLogo()}
        <span className="text-sm text-muted-foreground">
          © {currentYear} {config.app.name}. All rights reserved.
        </span>
      </div>
      
      <div className="flex items-center space-x-4">
        <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Privacy
        </Link>
        <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Terms
        </Link>
        <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Contact
        </Link>
      </div>
    </div>
  );

  const renderDefaultFooter = () => (
    <div className="space-y-8">
      {/* Main footer content */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Company info */}
        <div className="space-y-4">
          {renderLogo()}
          <p className="text-sm text-muted-foreground max-w-xs">
            Transform your business presence with intelligent content generation, 
            competitive insights, and data-driven strategies.
          </p>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="text-xs">
              AI-Powered
            </Badge>
            <Badge variant="secondary" className="text-xs">
              Social Media
            </Badge>
          </div>
        </div>

        {/* Product */}
        <div className="space-y-4">
          <h3 className="font-semibold">Product</h3>
          <div className="space-y-2">
            <Link href="/features" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="/pricing" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
            <Link href="/integrations" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Integrations
            </Link>
            <Link href="/api" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              API
            </Link>
          </div>
        </div>

        {/* Resources */}
        <div className="space-y-4">
          <h3 className="font-semibold">Resources</h3>
          <div className="space-y-2">
            <Link href="/docs" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Documentation
            </Link>
            <Link href="/blog" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Blog
            </Link>
            <Link href="/tutorials" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Tutorials
            </Link>
            <Link href="/support" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Support
            </Link>
          </div>
        </div>

        {/* Company */}
        <div className="space-y-4">
          <h3 className="font-semibold">Company</h3>
          <div className="space-y-2">
            <Link href="/about" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              About
            </Link>
            <Link href="/careers" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Careers
            </Link>
            <Link href="/contact" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </Link>
            <Link href="/press" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Press
            </Link>
          </div>
        </div>
      </div>

      <Separator />

      {/* Bottom section */}
      <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <span className="text-sm text-muted-foreground">
            © {currentYear} {config.app.name}. All rights reserved.
          </span>
          <div className="flex items-center space-x-4">
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            <Link href="/cookies" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-sm text-muted-foreground">
            Made with <Heart className="w-4 h-4 inline text-red-500" /> by the {config.app.name} team
          </span>
          <div className="flex items-center space-x-2">
            <Link href="https://github.com" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm">
                <Github className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm">
                <Twitter className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm">
                <Linkedin className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="mailto:contact@bisswise.com">
              <Button variant="ghost" size="sm">
                <Mail className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFooterContent = () => {
    switch (variant) {
      case 'minimal':
        return renderMinimalFooter();
      default:
        return renderDefaultFooter();
    }
  };

  return (
    <footer className={`bg-background border-t ${className}`}>
      <div className="container mx-auto px-4 py-8">
        {renderFooterContent()}
      </div>
    </footer>
  );
} 