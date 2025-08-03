const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  user_id?: string; // Your backend uses user_id
  clerk_user_id?: string;
  company_id?: string;
  role: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    user_id: string;
    email: string;
    first_name: string;
    last_name: string;
    role?: string;
    is_active?: boolean;
  };
}

export interface UserProfileResponse {
  success: boolean;
  data: {
    user: User;
  };
}

export interface AuthResponse {
  message: string;
  user: User;
  requires_onboarding: boolean;
  token?: string;
  access_token?: string;
}

export interface ApiError {
  detail: string;
  status_code: number;
}

// Onboarding interfaces
export interface OnboardingStep1 {
  businessType: 'products' | 'services' | 'both';
  industry: string;
  businessName: string;
  locationType: 'physical' | 'online' | 'both';
  location?: string;
}

export interface OnboardingStep2 {
  selectedProductTypes?: string[];
  selectedProductChannels?: string[];
  productFrequency?: string;
  productPriceRange?: string;
  selectedServiceTypes?: string[];
  selectedServiceDelivery?: string[];
  serviceEngagementType?: string;
  servicePriceRange?: string;
  primaryFocus?: number[];
  connectionType?: string;
}

export interface OnboardingStep3 {
  customerType: 'consumers' | 'businesses' | 'both';
  selectedIdealCustomers: string[];
  customerChallenge: string;
  competitors: Array<{
    platform?: string;
    url: string;
    description: string;
  }>;
  selectedContentTopics: string[];
}

export interface OnboardingStep4 {
  goalRankings: Array<{
    value: string;
    label: string;
    emoji: string;
  }>;
  mainGoal: string;
  selectedPersonality: string[];
  selectedDifferentiators: string[];
}

export interface OnboardingStep5 {
  primaryColor: string;
  secondaryColor: string;
  website: string;
  phone: string;
  socialHandles: string;
  socialActivity: {
    facebook: number;
    instagram: number;
    linkedin: number;
    twitter?: number;
  };
}

export interface OnboardingStep6 {
  teamSize: 'solo' | 'small' | 'medium' | 'large';
  businessAge: 'new' | 'early' | 'established' | 'mature';
  projectTimeline: string;
  budget: number;
  resultsTimeline: 'quick' | 'steady' | 'longterm';
}

export interface OnboardingData {
  step1: OnboardingStep1;
  step2: OnboardingStep2;
  step3: OnboardingStep3;
  step4: OnboardingStep4;
  step5: OnboardingStep5;
  step6: OnboardingStep6;
}

export interface OnboardingProgress {
  isComplete: boolean;
  completedSteps: string[];
  currentStep: string;
  totalSteps: number;
  progressPercentage: number;
  stepData?: Record<string, any>;
}

export interface OnboardingOptions {
  industries: Array<{ value: string; label: string; emoji: string }>;
  businessTypes: Array<{ value: string; label: string; description: string }>;
  productTypes: Array<{ value: string; label: string; emoji: string }>;
  serviceTypes: Array<{ value: string; label: string; emoji: string }>;
  customerTypes: Array<{ value: string; label: string; emoji: string }>;
  contentTopics: Array<{ value: string; label: string; emoji: string }>;
  personalities: Array<{ value: string; label: string; emoji: string }>;
  differentiators: Array<{ value: string; label: string; emoji: string }>;
}

// Strategy and Content Template Interfaces
export interface ContentTemplate {
  id: string;
  template_key: string;
  template_name: string;
  template_emoji?: string;
  template_description?: string;
  prompt_content: string;
  required_onboarding_fields: string[];
  caption_structure?: string;
  image_design_notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StrategyTemplate {
  id: string;
  template_key: string;
  name: string;
  description: string;
  posting_frequency: number;
  complexity: 'low' | 'medium' | 'high';
  decision_criteria: Record<string, any>;
  platform_priority: string[];
  budget_min: number;
  budget_max: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StrategyContentMix {
  id: string;
  strategy_template_id: string;
  content_template_id: string;
  percentage: number;
  created_at: string;
  content_template: {
    template_key: string;
    template_name: string;
    template_emoji?: string;
    template_description?: string;
    prompt_content?: string;
  };
}

export interface CompanyStrategy {
  id: string;
  company_id: string;
  strategy_template_id: string;
  custom_name?: string;
  custom_posting_frequency?: number;
  custom_content_mix: Record<string, any>;
  is_active: boolean;
  assigned_at: string;
  created_at: string;
  updated_at: string;
  strategy_template: StrategyTemplate;
}

export interface StrategySelection {
  selected_strategy: StrategyTemplate;
  confidence_score: number;
  reasoning: string;
}

// Content Generation interfaces
export interface ContentGenerationRequest {
  company_id: string;
  template_id: string;
  template_key: string;
  platform?: string;
  custom_instructions?: string;
  include_image?: boolean;
}

export interface GeneratedContent {
  caption: string;
  hashtags: string[];
  image_description?: string;
  image_url?: string;
  platform: string;
  content_type: string;
  generation_metadata?: Record<string, any>;
}

export interface ContentGenerationResponse {
  id?: string;
  generated_content: GeneratedContent;
  generation_time_ms: number;
  status: string;
  error_message?: string;
}

export interface GenerationHistoryItem {
  id: string;
  template_key: string;
  generated_content: GeneratedContent;
  created_at: string;
  generation_time_ms: number;
  status: string;
  prompt_used?: string;
}

class ApiClient {
  getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      // Try localStorage first, then cookies as fallback
      const tokenFromStorage = localStorage.getItem('auth_token');
      if (tokenFromStorage) return tokenFromStorage;
      
      // Check cookies as fallback
      const cookies = document.cookie.split(';');
      const authCookie = cookies.find(cookie => cookie.trim().startsWith('auth_token='));
      if (authCookie) {
        return authCookie.split('=')[1];
      }
    }
    return null;
  }

  setAuthToken(token: string | null) {
    if (typeof window !== 'undefined') {
      if (token) {
        // Store in both localStorage and cookies
        localStorage.setItem('auth_token', token);
        // Set cookie with 7 days expiry and secure options
        const expires = new Date();
        expires.setDate(expires.getDate() + 7);
        document.cookie = `auth_token=${token}; expires=${expires.toUTCString()}; path=/; SameSite=Lax${
          window.location.protocol === 'https:' ? '; Secure' : ''
        }`;
      } else {
        // Clear both localStorage and cookies
        localStorage.removeItem('auth_token');
        document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      }
    }
  }

  private async getAuthHeaders() {
    const token = this.getAuthToken();
    
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const headers = await this.getAuthHeaders();
    const url = `${API_BASE_URL}${endpoint}`;
    
    console.log('API Request:', {
      url,
      method: options.method || 'GET',
      headers,
      body: options.body
    });
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      console.log('API Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error('API Fetch Error:', error);
      throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      // Handle your backend's specific error format
      let errorMessage = `HTTP ${response.status}`;
      
      try {
        const errorData = await response.json();
        
        // Handle different error response formats
        if (errorData.detail) {
          // If detail is an array (FastAPI validation errors)
          if (Array.isArray(errorData.detail)) {
            errorMessage = errorData.detail.map((err: any) => 
              typeof err === 'object' ? 
                `${err.loc ? err.loc.join('.') + ': ' : ''}${err.msg || err.message || JSON.stringify(err)}` : 
                String(err)
            ).join('; ');
          } else {
            errorMessage = String(errorData.detail);
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          // Handle structured error objects from our backend
          if (typeof errorData.error === 'object') {
            if (errorData.error.details && Array.isArray(errorData.error.details)) {
              // Show specific field validation errors
              errorMessage = errorData.error.details.map((detail: any) => 
                `${detail.field}: ${detail.message}`
              ).join(', ');
            } else if (errorData.error.message) {
              // Use the error message from the structured error
              errorMessage = errorData.error.message;
            } else {
              // Fallback to JSON string representation
              errorMessage = JSON.stringify(errorData.error);
            }
          } else {
            errorMessage = String(errorData.error);
          }
        } else {
          // If the entire error response is an array
          if (Array.isArray(errorData)) {
            errorMessage = errorData.map(err => 
              typeof err === 'object' ? JSON.stringify(err) : String(err)
            ).join('; ');
          } else {
            errorMessage = JSON.stringify(errorData);
          }
        }
      } catch (e) {
        // If we can't parse JSON, use status text
        errorMessage = response.statusText || errorMessage;
      }

      // Handle specific status codes
      if (response.status === 401) {
        // Clear token on unauthorized
        this.setAuthToken(null);
        throw new Error('Invalid credentials. Please log in again.');
      } else if (response.status === 403) {
        throw new Error('Access denied. Please check your permissions.');
      } else if (response.status === 404) {
        throw new Error('Endpoint not found. Please check your configuration.');
      } else if (response.status === 422) {
        throw new Error(`Validation Error: ${errorMessage}`);
      } else if (response.status >= 500) {
        throw new Error(`Server error (${response.status}). Please check if your backend is running on localhost:8000 and try again.`);
      }

      throw new Error(errorMessage);
    }

    return response.json();
  }

  // Authentication methods using your backend API
  async login(data: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await this.request<LoginResponse>('/auth/clerk/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    // Store the JWT token from your backend
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    // Transform your backend response to match our interface
    return {
      message: response.message,
      user: {
        id: response.user.user_id,
        email: response.user.email,
        first_name: response.user.first_name,
        last_name: response.user.last_name,
        user_id: response.user.user_id,
        role: response.user.role || 'user',
        is_active: response.user.is_active ?? true,
      },
      requires_onboarding: !response.user.role || response.user.role === 'user',
      token: response.token,
    };
  }

  async register(data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    company_id?: string;
  }): Promise<AuthResponse> {
    const response = await this.request<LoginResponse>('/auth/clerk/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    // Store the JWT token from your backend
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    // Transform your backend response to match our interface
    return {
      message: response.message,
      user: {
        id: response.user.user_id,
        email: response.user.email,
        first_name: response.user.first_name,
        last_name: response.user.last_name,
        user_id: response.user.user_id,
        role: response.user.role || 'user',
        is_active: response.user.is_active ?? true,
        company_id: data.company_id,
      },
      requires_onboarding: !data.company_id,
      token: response.token,
    };
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.request<UserProfileResponse>('/auth/clerk/me');
    
    // Transform your backend response format
    if (response.success && response.data?.user) {
      return {
        id: response.data.user.id,
        email: response.data.user.email,
        first_name: response.data.user.first_name,
        last_name: response.data.user.last_name,
        user_id: response.data.user.user_id || response.data.user.id,
        role: response.data.user.role,
        is_active: response.data.user.is_active,
        company_id: response.data.user.company_id,
        created_at: response.data.user.created_at,
        updated_at: response.data.user.updated_at,
      };
    }
    
    throw new Error('Invalid user data received from server');
  }

  async syncUser(): Promise<{ message: string; user: User }> {
    return this.request('/auth/clerk/sync-user', {
      method: 'POST',
    });
  }

  async refreshToken(): Promise<{ message: string }> {
    return this.request('/auth/clerk/refresh', {
      method: 'POST',
    });
  }

  async logout(): Promise<{ message: string }> {
    try {
      const response = await this.request<{ message: string }>('/auth/clerk/logout', {
        method: 'POST',
      });
      
      // Clear the token regardless of response
      this.setAuthToken(null);
      
      return response;
    } catch (error) {
      // Clear token even if logout request fails
      this.setAuthToken(null);
      throw error;
    }
  }

  // User methods
  async updateProfile(data: Partial<User>): Promise<User> {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getUserProfile(userId: string): Promise<User> {
    return this.request(`/users/${userId}`);
  }

  // Company methods
  async createCompany(data: {
    name: string;
    industry: string;
    business_type: string;
    location_type: string;
    location?: string;
    onboarding_data?: Record<string, any>;
  }): Promise<any> {
    return this.request('/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getCompanies(): Promise<any[]> {
    return this.request('/companies');
  }

  async getCompany(companyId: string): Promise<any> {
    return this.request(`/companies/${companyId}`);
  }

  async updateCompany(companyId: string, data: any): Promise<any> {
    return this.request(`/companies/${companyId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Onboarding methods
  async getOnboardingProgress(companyId: string): Promise<any> {
    return this.request(`/companies/${companyId}/onboarding/progress`);
  }

  async updateOnboardingStep(companyId: string, step: string, data: any): Promise<any> {
    return this.request(`/companies/${companyId}/onboarding/${step}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async completeOnboarding(companyId: string): Promise<any> {
    return this.request(`/companies/${companyId}/onboarding/complete`, {
      method: 'POST',
    });
  }

  async getOnboardingOptions(): Promise<any> {
    return this.request('/onboarding/options');
  }

  async validateOnboardingStep(step: string, data: any): Promise<any> {
    return this.request('/onboarding/validate', {
      method: 'POST',
      body: JSON.stringify({ step, data }),
    });
  }

  async submitCompleteOnboarding(onboardingData: any): Promise<any> {
    return this.request('/companies/onboarding', {
      method: 'POST',
      body: JSON.stringify(onboardingData),
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    return this.request('/health');
  }

  // Strategy and Content Template Methods
  async getStrategyTemplates(): Promise<{ success: boolean; data: { templates: StrategyTemplate[]; total: number } }> {
    return this.request('/strategies/templates');
  }

  async getContentTemplates(): Promise<{ success: boolean; data: { templates: ContentTemplate[]; total: number } }> {
    return this.request('/strategies/content-templates');
  }

  async getCompanyStrategy(companyId: string): Promise<{ success: boolean; data: { company_strategy: CompanyStrategy } }> {
    return this.request(`/strategies/company/${companyId}`);
  }

  async selectStrategyForCompany(companyId: string, onboardingData?: any): Promise<{ success: boolean; data: StrategySelection }> {
    return this.request('/strategies/select', {
      method: 'POST',
      body: JSON.stringify({
        company_id: companyId,
        onboarding_data: onboardingData
      }),
    });
  }

  async getStrategyContentMix(strategyTemplateId: string): Promise<{ success: boolean; data: { content_mix: StrategyContentMix[]; total: number } }> {
    return this.request(`/strategies/templates/${strategyTemplateId}/content-mix`);
  }

  async updateCompanyStrategy(companyId: string, updateData: {
    custom_name?: string;
    custom_posting_frequency?: number;
    custom_content_mix?: any;
    is_active?: boolean;
  }): Promise<{ success: boolean; data: { message: string } }> {
    return this.request(`/strategies/company/${companyId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async getStrategyHealthCheck(): Promise<{ success: boolean; data: { health_checks: any[] } }> {
    return this.request('/strategies/health');
  }

  async assignDefaultStrategy(companyId: string): Promise<{ success: boolean; data: { message: string; assignment_id?: string } }> {
    return this.request(`/strategies/assign-default/${companyId}`, {
      method: 'POST',
    });
  }

  // Utility function to replace prompt variables with company data
  replacePromptVariables(promptContent: string, companyData: any, onboardingData: any): string {
    console.log('=== VARIABLE REPLACEMENT DEBUG ===');
    console.log('Prompt Content Length:', promptContent?.length);
    console.log('Company Data:', companyData);
    console.log('Onboarding Data:', onboardingData);
    
    if (!promptContent) {
      console.log('No prompt content - returning empty');
      return promptContent;
    }

    // Even without full onboarding data, we can still use basic company info
    let processedPrompt = promptContent;

    // Handle different onboarding data structures
    let step1: any = {};
    let step2: any = {};
    let step3: any = {};
    let step4: any = {};
    let step5: any = {};
    let step6: any = {};

    if (onboardingData) {
      // Handle structured onboarding data with steps
      if (onboardingData.step1) {
        step1 = onboardingData.step1 || {};
        step2 = onboardingData.step2 || {};
        step3 = onboardingData.step3 || {};
        step4 = onboardingData.step4 || {};
        step5 = onboardingData.step5 || {};
        step6 = onboardingData.step6 || {};
      } else {
        // Handle the actual onboarding data structure from the API - FIXED to match backend
        step1 = onboardingData.businessClassification || {};
        step2 = onboardingData.offeringDetails || {};
        step3 = onboardingData.marketIntelligence || {};
        step4 = onboardingData.goalsBrandIdentity || {};  
        step5 = onboardingData.optimizationSettings || {};  // FIXED: was brandSetup
        step6 = onboardingData.brandSetup || {};  // FIXED: was optimizationSettings
      }
    }

    // Define variable mappings with fallbacks to company data
    const variableMap: Record<string, string> = {
      // Company basics - use company data as primary fallback
      '{business_name}': step1.businessName || companyData.name || companyData.business_name || '',
      '{company_name}': step1.businessName || companyData.name || companyData.business_name || '',
      '{brand_name}': step1.businessName || companyData.name || companyData.business_name || '',
      
      // NEW FORMAT: Direct onboarding data structure access
      '{businessClassification.businessName}': step1.businessName || companyData.name || '',
      '{businessClassification.businessType}': step1.businessType || step1.business_type || '',
      '{businessClassification.industry}': step1.industry || '',
      '{businessClassification.locationType}': step1.locationType || step1.location_type || '',
      '{businessClassification.location}': step1.location || step1.location_details || '',
      
      // Offering Details
      '{offeringDetails.selectedProductTypes}': step2.selectedProductTypes?.join(', ') || 'products',
      '{offeringDetails.selectedServiceTypes}': step2.selectedServiceTypes?.join(', ') || '',
      '{offeringDetails.productPriceRange}': step2.productPriceRange || '',
      '{offeringDetails.servicePriceRange}': step2.servicePriceRange || '',
      '{offeringDetails.selectedProductChannels}': step2.selectedProductChannels?.join(', ') || '',
      '{offeringDetails.selectedServiceDelivery}': step2.selectedServiceDelivery?.join(', ') || '',
      
      // Market Intelligence
      '{marketIntelligence.customerType}': step3.customerType || step3.customer_type || '',
      '{marketIntelligence.selectedIdealCustomers}': step3.selectedIdealCustomers?.join(', ') || '',
      '{marketIntelligence.customerChallenge}': step3.customerChallenge || step3.customer_challenge || '',
      '{marketIntelligence.selectedContentTopics}': step3.selectedContentTopics?.join(', ') || '',
      
      // Goals & Brand Identity
      '{goalsBrandIdentity.mainGoal}': step4.mainGoal || step4.main_goal || '',
      '{goalsBrandIdentity.goalRankings}': step4.goalRankings?.map(g => g.label || g.value).join(', ') || '',
      '{goalsBrandIdentity.selectedPersonality}': step4.selectedPersonality?.join(', ') || '',
      '{goalsBrandIdentity.selectedDifferentiators}': step4.selectedDifferentiators?.join(', ') || '',
      
      // Brand Setup
      '{brandSetup.primaryColor}': step6.primaryColor || step6.primary_color || '',
      '{brandSetup.secondaryColor}': step6.secondaryColor || step6.secondary_color || '',
      '{brandSetup.website}': step6.website || '',
      '{brandSetup.phone}': step6.phone || '',
      '{brandSetup.socialHandles}': step6.socialHandles || step6.social_handles || '',
      
      // Optimization Settings
      '{optimizationSettings.teamSize}': step5.teamSize || step5.team_size || '',
      '{optimizationSettings.businessAge}': step5.businessAge || step5.business_age || '',
      '{optimizationSettings.budget}': step5.budget?.toString() || step5.monthly_budget?.toString() || '',
      '{optimizationSettings.projectTimeline}': step5.projectTimeline || step5.project_timeline || '',
      '{optimizationSettings.resultsTimeline}': step5.resultsTimeline || step5.results_timeline || '',
      '{business_category}': step1.businessType || step1.business_type || companyData.business_type || '',
      '{business_offering}': (() => {
        // Get business type from multiple possible sources
        const businessType = step1.businessType || step1.business_type || companyData.business_type || '';
        
        // Also check offeringDetails for more specific information
        const hasProducts = step2.selectedProductTypes?.length > 0;
        const hasServices = step2.selectedServiceTypes?.length > 0;
        
        if (hasProducts && hasServices) {
          return 'products and services';
        } else if (hasProducts) {
          return 'products';
        } else if (hasServices) {
          return 'services';
        } else if (businessType === 'products') {
          return 'products';
        } else if (businessType === 'services') {
          return 'services';
        } else if (businessType === 'both') {
          return 'products and services';
        } else {
          return 'products and services';
        }
      })(),
      '{industry}': step1.industry || companyData.industry || '',
      '{location_type}': step1.locationType || step1.location_type || companyData.location_type || '',
      '{location_details}': step1.location || step1.location_details || companyData.location || 'online presence',
      '{business_age}': step6.businessAge || step6.business_age || 'established',

      // Customer information with defaults
      '{customer_type}': step3.customerType || step3.customer_type || 'businesses and consumers',
      '{ideal_customers}': step3.selectedIdealCustomers?.join(', ') || step3.ideal_customers?.join(', ') || 'our target customers',
      '{target_audience}': step3.selectedIdealCustomers?.join(', ') || step3.ideal_customers?.join(', ') || 'our target audience',

      // Brand personality and differentiation with defaults
      '{brand_personality}': step4.selectedPersonality?.join(', ') || step4.brand_personality?.join(', ') || 'professional and friendly',
      '{differentiators}': step4.selectedDifferentiators?.join(', ') || step4.differentiators?.join(', ') || 'quality service and expertise',
      '{unique_selling_points}': step4.selectedDifferentiators?.join(', ') || step4.differentiators?.join(', ') || 'quality service and expertise',
      '{main_goal}': step4.mainGoal || step4.main_goal || 'building strong customer relationships',

      // Brand colors and contact (FIXED to use step6 for brandSetup)
      '{brandColors.primary}': step6.primaryColor || step6.primary_color || companyData.primary_color || '',
      '{brandColors.secondary}': step6.secondaryColor || step6.secondary_color || companyData.secondary_color || '',
      '{logo}': companyData.logo_url || step6.logo || '[Your Company Logo]',
      '{website}': step6.website || companyData.website || '',
      '{phone}': step6.phone || companyData.phone || '',
      '{social_handles}': step6.socialHandles || step6.social_handles || companyData.social_handles || '',

      // Content topics and challenges
      '{content_topics}': step3.selectedContentTopics?.join(', ') || step3.content_topics?.join(', ') || '',
      '{customer_challenge}': step3.customerChallenge || step3.customer_challenge || '',
      '{customer_purchase_pattern}': step3.customerChallenge || step3.customer_challenge || 'value quality',

      // Product/Service specifics
      '{product_types}': step2.selectedProductTypes?.join(', ') || step2.product_types?.join(', ') || 'products',
      '{service_types}': step2.selectedServiceTypes?.join(', ') || step2.service_types?.join(', ') || '',
      '{price_range}': step2.productPriceRange || step2.servicePriceRange || step2.price_range || '',
      
      // Missing service-related variables (ADDED to match backend)
      '{service_delivery_methods}': step2.selectedServiceDelivery?.join(', ') || 'professional delivery',
      '{service_engagement_type}': step2.serviceEngagementType || 'personalized consultation',
      '{service_price_range}': step2.servicePriceRange || 'competitive rates',
      '{project_duration}': step5.projectTimeline || step6.projectTimeline || 'efficient timeline',
      '{product_price_range}': step2.productPriceRange || 'competitive pricing',
      '{product_sales_channels}': step2.selectedProductChannels?.join(', ') || 'various channels',

      // Team and budget (FIXED step references)
      '{team_size}': step5.teamSize || step5.team_size || '',
      '{budget}': step5.budget?.toString() || step5.monthly_budget?.toString() || '',
      '{project_timeline}': step5.projectTimeline || step5.project_timeline || '',
      '{results_timeline}': step5.resultsTimeline || step5.results_timeline || '',

      // Rules file placeholders (will be replaced by platform-specific logic)
      '{rules_file.caption_length}': 'platform-specific rules',
      '{rules_file.hashtag_count}': 'platform-specific count', 
      '{rules_file.emoji_rules}': 'platform-specific emoji rules',
      '{rules_file.brand_mention_frequency}': 'platform-specific mention frequency',
      '{rules_file.product_mention_rules}': 'platform-specific product rules',
      '{rules_file.tone_style}': 'platform-specific tone',
      '{rules_file.call_to_action_style}': 'platform-specific CTA style'
    };

    // Replace all variables
    console.log('Variable Map:', variableMap);
    console.log('Processing prompt of length:', processedPrompt.length);
    
    Object.entries(variableMap).forEach(([variable, value]) => {
      console.log(`Checking variable ${variable} with value: "${value}"`);
      if (value) {
        const regex = new RegExp(variable.replace(/[{}]/g, '\\$&'), 'g');
        const beforeCount = (processedPrompt.match(regex) || []).length;
        console.log(`Found ${beforeCount} instances of ${variable} in prompt`);
        
        processedPrompt = processedPrompt.replace(regex, value);
        const afterCount = (processedPrompt.match(regex) || []).length;
        
        if (beforeCount > afterCount) {
          console.log(`✅ Replaced ${beforeCount} instances of ${variable} with "${value}"`);
        } else if (beforeCount > 0) {
          console.log(`❌ Failed to replace ${variable} (found ${beforeCount}, still ${afterCount})`);
        }
      } else {
        console.log(`⚠️ No value for ${variable}`);
      }
    });

    console.log('=== REPLACEMENT COMPLETE ===');
    return processedPrompt;
  }

  // Content Generation Methods
  async generateContent(request: ContentGenerationRequest): Promise<ContentGenerationResponse> {
    try {
      const response = await this.request<{
        success: boolean;
        data: ContentGenerationResponse;
      }>('/ai/generate-content', {
        method: 'POST',
        body: JSON.stringify({
          company_id: request.company_id,
          template_id: request.template_id,
          template_key: request.template_key,
          platform: request.platform || 'facebook',
          custom_instructions: request.custom_instructions,
          include_image: request.include_image ?? true
        })
      });

      if (response.success) {
        return response.data;
      } else {
        throw new Error('Content generation failed');
      }
    } catch (error) {
      console.error('Error generating content:', error);
      throw error;
    }
  }

  async getGenerationHistory(companyId: string, limit: number = 10): Promise<GenerationHistoryItem[]> {
    console.log('API: Fetching generation history for company:', companyId);
    try {
      const response = await this.request<{
        success: boolean;
        data: {
          history: GenerationHistoryItem[];
          total: number;
        };
      }>(`/ai/generation-history/${companyId}?limit=${limit}`);

      if (response.success) {
        return response.data.history;
      } else {
        throw new Error('Failed to get generation history');
      }
    } catch (error) {
      console.error('Error getting generation history:', error);
      return [];
    }
  }

  async testContentGeneration(prompt: string, platform: string = 'facebook'): Promise<GeneratedContent> {
    try {
      const response = await this.request<{
        success: boolean;
        data: {
          generated_content: GeneratedContent;
          prompt_used: string;
          platform: string;
        };
      }>(`/ai/test-content-generation?prompt=${encodeURIComponent(prompt)}&platform=${platform}`, {
        method: 'POST'
      });

      if (response.success) {
        return response.data.generated_content;
      } else {
        throw new Error('Test content generation failed');
      }
    } catch (error) {
      console.error('Error testing content generation:', error);
      throw error;
    }
  }

  async deleteGeneratedContent(contentId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<{
        success: boolean;
        message: string;
      }>(`/ai/generated-content/${contentId}`, {
        method: 'DELETE'
      });

      if (response.success) {
        return response;
      } else {
        throw new Error('Failed to delete generated content');
      }
    } catch (error) {
      console.error('Error deleting generated content:', error);
      throw error;
    }
  }

  // RSS Feed Methods
  async getRSSFeedForCompany(companyId: string): Promise<{
    success: boolean;
    data: {
      articles: Array<{
        id: string;
        title: string;
        description: string;
        url: string;
        date: string;
        author?: string;
        category?: string;
        image?: string;
        feedSource?: string;
      }>;
      industry: string;
      totalCount: number;
      lastUpdated: string;
    };
  }> {
    try {
      const response = await this.request<{
        success: boolean;
        data: {
          articles: Array<{
            id: string;
            title: string;
            description: string;
            url: string;
            date: string;
            author?: string;
            category?: string;
            image?: string;
            feedSource?: string;
          }>;
          industry: string;
          totalCount: number;
          lastUpdated: string;
        };
      }>(`/rss/company/${companyId}`);

      return response;
    } catch (error) {
      console.error('Error fetching RSS feed for company:', error);
      throw error;
    }
  }

  async getRSSFeedByIndustry(industry: string, limit: number = 20): Promise<{
    success: boolean;
    data: {
      articles: Array<{
        id: string;
        title: string;
        description: string;
        url: string;
        date: string;
        author?: string;
        category?: string;
        image?: string;
        feedSource?: string;
      }>;
      industry: string;
      totalCount: number;
      lastUpdated: string;
    };
  }> {
    try {
      const response = await this.request<{
        success: boolean;
        data: {
          articles: Array<{
            id: string;
            title: string;
            description: string;
            url: string;
            date: string;
            author?: string;
            category?: string;
            image?: string;
            feedSource?: string;
          }>;
          industry: string;
          totalCount: number;
          lastUpdated: string;
        };
      }>(`/rss/industry/${industry}?limit=${limit}`);

      return response;
    } catch (error) {
      console.error('Error fetching RSS feed by industry:', error);
      throw error;
    }
  }

  async refreshRSSFeed(industry: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<{
        success: boolean;
        message: string;
      }>(`/rss/refresh/${industry}`, {
        method: 'POST'
      });

      return response;
    } catch (error) {
      console.error('Error refreshing RSS feed:', error);
      throw error;
    }
  }

  // Enhanced Article Content
  async getEnhancedArticleContent(articleUrl: string): Promise<{
    success: boolean;
    data: {
      url: string;
      title?: string;
      full_content?: string;
      content_available: boolean;
      word_count?: number;
      reading_time?: number;
      images?: string[];
      featured_image?: string;
      sections?: Array<{
        level: string;
        text: string;
      }>;
      tags?: string[];
      author?: string;
      published_date?: string;
      summary?: string;
      extracted_at: string;
    };
  }> {
    try {
      const response = await this.request<{
        success: boolean;
        data: any;
      }>('/rss/article/enhanced', {
        method: 'POST',
        body: JSON.stringify({
          article_url: articleUrl
        })
      });

      return response;
    } catch (error) {
      console.error('Error fetching enhanced article content:', error);
      throw error;
    }
  }
}

export const apiClient = new ApiClient();
