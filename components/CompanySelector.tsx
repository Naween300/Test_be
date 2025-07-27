'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Building2, Plus, Check, Settings, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { toast } from '@/hooks/use-toast';

// Real companies data loaded from API

interface Company {
  id: string;
  name: string;
  industry?: string;
  logo?: string;
  isActive?: boolean;
  role: string;
}

interface CompanySelectorProps {
  onCompanyChange: (companyId: string) => void;
  currentCompanyId: string;
}

export default function CompanySelector({ onCompanyChange, currentCompanyId }: CompanySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);

  // Load user's current company from API
  const loadCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user (which has company_id)
      const user = await apiClient.getCurrentUser();
      
      if (!user.company_id) {
        // No company associated with user
        setCompanies([]);
        return;
      }

      // Get company details
      const companyResponse = await apiClient.request(`/companies/${user.company_id}`);
      const companyData = (companyResponse as any).data;
      
      // For now, create a single company entry since the current API 
      // structure supports one company per user
      const companies = [{
        id: user.company_id,
        name: companyData.name || 'Your Company',
        industry: companyData.industry,
        logo: companyData.logo,
        isActive: true,
        role: 'Owner' // Default role since current API doesn't specify user roles
      }];
      
      setCompanies(companies);
    } catch (error: any) {
      console.error('Failed to load company:', error);
      setError('Failed to load company');
      
      // Don't show error toast for now, just log it
      console.warn('Company selector: Using fallback mode due to API limitations');
      
      // Create fallback company data
      setCompanies([{
        id: currentCompanyId,
        name: 'Your Company',
        industry: 'Technology',
        logo: undefined,
        isActive: true,
        role: 'Owner'
      }]);
    } finally {
      setLoading(false);
    }
  }, [currentCompanyId]);

  // Handle company switch (simplified for single company mode)
  const handleCompanySwitch = async (companyId: string) => {
    if (companyId === currentCompanyId) {
      setIsOpen(false);
      return;
    }

    // For now, since the API only supports one company per user,
    // we'll just close the dropdown and show a message
    setIsOpen(false);
    
    toast({
      title: "Info",
      description: "Company switching will be available when multiple companies are supported.",
    });
  };

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const currentCompany = companies.find(company => company.id === currentCompanyId) || companies[0];

  // Show loading state
  if (loading) {
    return (
      <Button variant="ghost" className="flex items-center space-x-2 px-3 py-2 h-auto" disabled>
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading...</span>
      </Button>
    );
  }

  // Show error state
  if (error || companies.length === 0) {
    return (
      <Button variant="ghost" className="flex items-center space-x-2 px-3 py-2 h-auto" onClick={loadCompanies}>
        <Building2 className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          {error ? 'Retry' : 'No companies'}
        </span>
      </Button>
    );
  }

  // Normal render with company data
  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center space-x-2 px-3 py-2 h-auto">
          <div className="flex items-center space-x-2">
            <Avatar className="w-6 h-6">
              <AvatarImage src={currentCompany?.logo || undefined} />
              <AvatarFallback className="text-xs">
                {currentCompany?.name?.split(' ').map((word: string) => word[0]).join('') || 'C'}
              </AvatarFallback>
            </Avatar>
            <div className="text-left">
              <div className="text-sm font-medium">{currentCompany?.name || 'Select Company'}</div>
              <div className="text-xs text-muted-foreground">{currentCompany?.role || 'Role'}</div>
            </div>
          </div>
          <Building2 className="w-4 h-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="p-2">
          <div className="text-sm font-medium mb-2">Current Company</div>
          <div className="space-y-1">
            {companies.map((company) => (
              <DropdownMenuItem
                key={company.id}
                onClick={() => handleCompanySwitch(company.id)}
                className="flex items-center space-x-3 p-3 cursor-pointer"
                disabled={switching}
              >
                <Avatar className="w-8 h-8">
                  <AvatarImage src={company.logo || undefined} />
                  <AvatarFallback className="text-xs">
                    {company.name?.split(' ').map((word: string) => word[0]).join('') || 'C'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium truncate">{company.name}</span>
                    <Badge variant="secondary" className="text-xs">Current</Badge>
                  </div>
                  {company.industry && (
                    <div className="text-xs text-muted-foreground">{company.industry}</div>
                  )}
                  <div className="text-xs text-muted-foreground">{company.role}</div>
                </div>
                <Check className="w-4 h-4 text-primary" />
              </DropdownMenuItem>
            ))}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center space-x-2 p-3" disabled>
          <Plus className="w-4 h-4" />
          <span className="text-muted-foreground">Multiple companies coming soon</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 