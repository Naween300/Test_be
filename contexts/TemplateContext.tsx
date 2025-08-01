'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface TemplateData {
  id: string;
  template_name: string;
  template_emoji: string;
  template_key: string;
  prompt_content?: string;
  template_description?: string;
  strategyPercentage?: number;
  companyId: string;
}

interface TemplateContextType {
  selectedTemplate: TemplateData | null;
  setSelectedTemplate: (template: TemplateData | null) => void;
  clearTemplate: () => void;
}

const TemplateContext = createContext<TemplateContextType | undefined>(undefined);

export function TemplateProvider({ children }: { children: ReactNode }) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateData | null>(null);

  const clearTemplate = () => {
    setSelectedTemplate(null);
  };

  return (
    <TemplateContext.Provider value={{
      selectedTemplate,
      setSelectedTemplate,
      clearTemplate
    }}>
      {children}
    </TemplateContext.Provider>
  );
}

export function useTemplate() {
  const context = useContext(TemplateContext);
  if (context === undefined) {
    throw new Error('useTemplate must be used within a TemplateProvider');
  }
  return context;
}