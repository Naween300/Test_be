'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface TemplateData {
  id: string;
  template_name: string;
  template_emoji: string;
  template_key: string;
  prompt_content?: string;
  template_description?: string;
  strategyPercentage?: number;
  companyId: string;
  isCustom?: boolean; // For custom templates without pre-built prompts
}

interface TemplateContextType {
  selectedTemplate: TemplateData | null;
  setSelectedTemplate: (template: TemplateData | null) => void;
  setCustomTemplate: (companyId: string) => void;
  clearTemplate: () => void;
  isLoading: boolean;
}

const TemplateContext = createContext<TemplateContextType | undefined>(undefined);

const TEMPLATE_STORAGE_KEY = 'selected_template_data';

// Helper function to create default custom template
const createCustomTemplate = (companyId?: string): TemplateData => ({
  id: 'custom',
  template_name: 'Custom',
  template_emoji: '✏️',
  template_key: 'custom',
  template_description: 'Create your own custom content without pre-built templates',
  strategyPercentage: 0,
  companyId: companyId || '',
  isCustom: true
});

export function TemplateProvider({ children }: { children: ReactNode }) {
  const [selectedTemplate, setSelectedTemplateState] = useState<TemplateData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load template data from localStorage on mount
  useEffect(() => {
    const loadPersistedTemplate = () => {
      try {
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem(TEMPLATE_STORAGE_KEY);
          if (stored) {
            const templateData = JSON.parse(stored);
            console.log('[TemplateContext] Loaded persisted template:', templateData.template_name);
            setSelectedTemplateState(templateData);
          } else {
            console.log('[TemplateContext] No persisted template found');
          }
        }
      } catch (error) {
        console.error('[TemplateContext] Error loading persisted template:', error);
        // Clear corrupted data
        if (typeof window !== 'undefined') {
          localStorage.removeItem(TEMPLATE_STORAGE_KEY);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadPersistedTemplate();
  }, []);

  const setSelectedTemplate = (template: TemplateData | null) => {
    console.log('[TemplateContext] Setting template:', template?.template_name || 'null');
    setSelectedTemplateState(template);
    
    // Persist to localStorage
    try {
      if (typeof window !== 'undefined') {
        if (template) {
          localStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(template));
          console.log('[TemplateContext] Template persisted to localStorage');
        } else {
          localStorage.removeItem(TEMPLATE_STORAGE_KEY);
          console.log('[TemplateContext] Template removed from localStorage');
        }
      }
    } catch (error) {
      console.error('[TemplateContext] Error persisting template:', error);
    }
  };

  const setCustomTemplate = (companyId: string) => {
    console.log('[TemplateContext] Setting custom template for company:', companyId);
    const customTemplate = createCustomTemplate(companyId);
    setSelectedTemplate(customTemplate);
  };

  const clearTemplate = () => {
    console.log('[TemplateContext] Clearing template');
    setSelectedTemplate(null);
  };

  return (
    <TemplateContext.Provider value={{
      selectedTemplate,
      setSelectedTemplate,
      setCustomTemplate,
      clearTemplate,
      isLoading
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

// Export helper function for external use
export { createCustomTemplate };