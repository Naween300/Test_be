'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Wand2, AlertTriangle, RefreshCw } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ContentGenerationModal } from '@/components/ContentGenerationModal';

interface SafeContentGenerationModalProps {
  template: {
    id: string;
    template_name: string;
    template_emoji: string;
    template_key: string;
    prompt_content?: string;
    template_description?: string;
  };
  companyId: string;
  trigger?: React.ReactNode;
  strategyPercentage?: number;
}

// Fallback component for when ContentGenerationModal fails
function ContentGenerationFallback({ error, resetError }: { error: Error; resetError: () => void }) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-7 px-2 text-xs border-red-300 text-red-700 hover:bg-red-50"
      onClick={resetError}
    >
      <AlertTriangle className="w-3 h-3 mr-1" />
      Error
    </Button>
  );
}

export function SafeContentGenerationModal({ 
  template, 
  companyId, 
  trigger,
  strategyPercentage
}: SafeContentGenerationModalProps) {
  return (
    <ErrorBoundary fallback={ContentGenerationFallback}>
      <ContentGenerationModal 
        template={template}
        companyId={companyId}
        trigger={trigger}
        strategyPercentage={strategyPercentage}
      />
    </ErrorBoundary>
  );
}

export default SafeContentGenerationModal;