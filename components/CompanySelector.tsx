'use client';

import { useState } from 'react';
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
import { Building2, Plus, Check, Settings } from 'lucide-react';

// Mock companies data - in real app this would come from API
const mockCompanies = [
  {
    id: '1',
    name: 'TechCorp Solutions',
    industry: 'Technology',
    logo: null,
    isActive: true,
    role: 'Owner'
  },
  {
    id: '2',
    name: 'GreenEarth Co',
    industry: 'Environmental',
    logo: null,
    isActive: false,
    role: 'Admin'
  },
  {
    id: '3',
    name: 'DesignStudio Pro',
    industry: 'Creative',
    logo: null,
    isActive: false,
    role: 'Member'
  }
];

interface CompanySelectorProps {
  onCompanyChange: (companyId: string) => void;
  currentCompanyId: string;
}

export default function CompanySelector({ onCompanyChange, currentCompanyId }: CompanySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentCompany = mockCompanies.find(company => company.id === currentCompanyId) || mockCompanies[0];

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center space-x-2 px-3 py-2 h-auto">
          <div className="flex items-center space-x-2">
            <Avatar className="w-6 h-6">
              <AvatarImage src={currentCompany.logo || undefined} />
              <AvatarFallback className="text-xs">
                {currentCompany.name.split(' ').map(word => word[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="text-left">
              <div className="text-sm font-medium">{currentCompany.name}</div>
              <div className="text-xs text-muted-foreground">{currentCompany.role}</div>
            </div>
          </div>
          <Building2 className="w-4 h-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="p-2">
          <div className="text-sm font-medium mb-2">Switch Company</div>
          <div className="space-y-1">
            {mockCompanies.map((company) => (
              <DropdownMenuItem
                key={company.id}
                onClick={() => {
                  onCompanyChange(company.id);
                  setIsOpen(false);
                }}
                className="flex items-center space-x-3 p-3 cursor-pointer"
              >
                <Avatar className="w-8 h-8">
                  <AvatarImage src={company.logo || undefined} />
                  <AvatarFallback className="text-xs">
                    {company.name.split(' ').map(word => word[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium truncate">{company.name}</span>
                    {company.isActive && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">{company.industry}</div>
                  <div className="text-xs text-muted-foreground">{company.role}</div>
                </div>
                {company.id === currentCompanyId && (
                  <Check className="w-4 h-4 text-primary" />
                )}
              </DropdownMenuItem>
            ))}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center space-x-2 p-3">
          <Plus className="w-4 h-4" />
          <span>Add New Company</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center space-x-2 p-3">
          <Settings className="w-4 h-4" />
          <span>Company Settings</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 