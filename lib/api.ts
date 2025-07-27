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
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      // Handle your backend's specific error format
      let errorMessage = `HTTP ${response.status}`;
      
      try {
        const errorData = await response.json();
        
        // Handle different error response formats
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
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
}

export const apiClient = new ApiClient();
