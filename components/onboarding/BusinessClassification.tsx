'use client';

import { useForm, Controller } from 'react-hook-form';
import { ArrowRight } from 'lucide-react';

// Enhanced onboarding options
const businessTypes = [
  { id: 'restaurant', name: 'Restaurant/Food', icon: '🍽️', category: 'food' },
  { id: 'retail', name: 'Retail/Store', icon: '🛍️', category: 'retail' },
  { id: 'healthcare', name: 'Healthcare', icon: '🏥', category: 'health' },
  { id: 'tech', name: 'Tech/Software', icon: '💻', category: 'technology' },
  { id: 'professional', name: 'Professional Services', icon: '💼', category: 'services' },
  { id: 'creative', name: 'Creative/Design', icon: '🎨', category: 'creative' },
  { id: 'construction', name: 'Construction/Home', icon: '🏗️', category: 'construction' },
  { id: 'finance', name: 'Finance/Insurance', icon: '💰', category: 'finance' },
  { id: 'education', name: 'Education', icon: '📚', category: 'education' },
  { id: 'automotive', name: 'Automotive', icon: '🚗', category: 'automotive' },
  { id: 'manufacturing', name: 'Manufacturing', icon: '🏭', category: 'manufacturing' },
  { id: 'nonprofit', name: 'Non-profit', icon: '❤️', category: 'nonprofit' },
  { id: 'travel', name: 'Travel/Tourism', icon: '✈️', category: 'travel' },
  { id: 'beauty', name: 'Beauty/Fashion', icon: '💄', category: 'beauty' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', category: 'entertainment' },
];

// Add at the top: What do you offer?
const offeringOptions = [
  { value: 'products', label: '📦 Products', description: 'Physical/digital items customers buy' },
  { value: 'services', label: '🛠️ Services', description: 'Work you do for customers' },
  { value: 'both', label: '🔄 Both', description: 'Products and services combined' },
];

interface BusinessClassificationProps {
  onNext: (data: any) => void;
  data?: any;
  loading?: boolean;
}

export default function BusinessClassification({ onNext, data, loading = false }: BusinessClassificationProps) {
  const { 
    register, 
    handleSubmit, 
    control,
    formState: { errors, isValid }, 
    watch,
    setValue,
    trigger
  } = useForm({
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      business_offering: data?.business_offering || data?.offeringType || data?.businessType || 'products',
      business_category: data?.business_category || data?.businessCategory || data?.industry || '',
      business_name: data?.business_name || data?.businessName || '',
      location_type: data?.location_type || data?.locationDetails?.locationType || data?.locationType || 'online',
      location_details: data?.location_details || data?.locationDetails?.specificLocation || data?.location || '',
    },
  });

  const formValues = watch();
  
  const onSubmit = (formData: any) => {
    // Convert to match backend API structure
    const output = {
      businessType: formData.business_offering,     // Backend expects businessType
      industry: formData.business_category,         // Backend expects industry
      businessName: formData.business_name,         // ✅ Already matches
      locationType: formData.location_type,         // Backend expects flat locationType
      location: formData.location_type === 'local' ? formData.location_details : '' // Backend expects flat location
    };
    onNext(output);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* --- What do you offer? --- */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">
          What do you offer? *
        </label>
        <Controller
          name="business_offering"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <div className="flex gap-4">
              {offeringOptions.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => field.onChange(option.value)}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all text-left ${
                    field.value === option.value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="text-xl mb-1">{option.label}</div>
                  <div className="text-xs text-muted-foreground">{option.description}</div>
                </button>
              ))}
            </div>
          )}
        />
        {errors.business_offering && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            ⚠️ Please select what you offer.
          </p>
        )}
      </div>

      {/* --- What's your business? (business type grid) --- */}
      <div className="mb-6">
        <fieldset>
          <legend id="business-type-legend" className="block text-sm font-medium text-foreground mb-4">
            What's your business? *
            <span className="text-xs text-muted-foreground ml-2">
              (Selected: {formValues.business_category || 'None'})
            </span>
          </legend>
          <input
            {...register('business_category', { required: 'Please select your business type' })}
            type="hidden"
            id="business_category"
            name="business_category"
            value={formValues.business_category}
          />
          <div className="grid grid-cols-5 gap-3" role="radiogroup" aria-labelledby="business-type-legend">
            {businessTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                role="radio"
                aria-checked={formValues.business_category === type.id}
                aria-labelledby={`business-type-${type.id}`}
                onClick={() => {
                  setValue('business_category', type.id, { shouldValidate: true });
                  trigger('business_category');
                }}
                className={`p-4 rounded-lg border-2 transition-all duration-200 text-center hover:shadow-md ${
                  formValues.business_category === type.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border hover:border-border/80'
                }`}
              >
                <div className="text-2xl mb-2">{type.icon}</div>
                <div id={`business-type-${type.id}`} className="text-xs font-medium">{type.name}</div>
              </button>
            ))}
          </div>
          {errors.business_category && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              ⚠️ {errors.business_category.message}
            </p>
          )}
        </fieldset>
      </div>

      {/* --- Business Name --- */}
      <div className="mb-6">
        <label htmlFor="business_name" className="block text-sm font-medium text-foreground mb-2">
          Business Name *
        </label>
        <input
          {...register('business_name', { required: 'Business name is required' })}
          id="business_name"
          name="business_name"
          type="text"
          className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
          placeholder="Enter your business name"
          aria-describedby={errors.business_name ? "business_name-error" : undefined}
        />
        {errors.business_name && (
          <p id="business_name-error" className="mt-2 text-sm text-red-600" role="alert">
            ⚠️ {errors.business_name.message}
          </p>
        )}
      </div>

      {/* --- Location --- */}
      <div className="mb-6">
        <fieldset>
          <legend className="block text-sm font-medium text-foreground mb-4">
            Location *
          </legend>
          <Controller
            name="location_type"
            control={control}
            render={({ field }) => (
              <div className="flex gap-4" role="radiogroup">
                <button
                  type="button"
                  role="radio"
                  aria-checked={field.value === 'local'}
                  aria-label="Local business"
                  onClick={() => field.onChange('local')}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all duration-200 ${
                    field.value === 'local'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-border/80'
                  }`}
                >
                  <div className="text-xl mb-2">📍</div>
                  <div className="font-medium">Local business</div>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={field.value === 'online'}
                  aria-label="Online/Remote business"
                  onClick={() => field.onChange('online')}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all duration-200 ${
                    field.value === 'online'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-border/80'
                  }`}
                >
                  <div className="text-xl mb-2">🌐</div>
                  <div className="font-medium">Online/Remote</div>
                </button>
              </div>
            )}
          />
        </fieldset>
      </div>

      {/* Location Input for Local */}
      {formValues.location_type === 'local' && (
        <div className="mb-6">
          <label htmlFor="location_details" className="block text-sm font-medium text-foreground mb-2">
            City/Location
          </label>
          <input
            {...register('location_details', { 
              required: formValues.location_type === 'local' ? 'Location is required for local business' : false 
            })}
            id="location_details"
            name="location_details"
            type="text"
            className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
            placeholder="Enter your city/location"
            aria-describedby={errors.location_details ? "location_details-error" : undefined}
          />
          {errors.location_details && (
            <p id="location_details-error" className="mt-2 text-sm text-red-600" role="alert">
              ⚠️ {errors.location_details.message}
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!isValid || loading}
          className={`px-6 py-2 rounded-md transition-colors duration-200 flex items-center ${
            isValid && !loading
              ? 'bg-primary text-primary-foreground hover:bg-primary/90'
              : 'bg-muted text-muted-foreground cursor-not-allowed'
          }`}
        >
          {loading ? 'Saving...' : 'Continue'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </form>
  );
}