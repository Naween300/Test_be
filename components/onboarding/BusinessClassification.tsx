'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package, Wrench, Layers, MapPin, Globe, ArrowRight } from 'lucide-react';

const businessTypes = [
  { value: 'products', label: 'Products', icon: Package, description: 'Physical/digital items customers buy' },
  { value: 'services', label: 'Services', icon: Wrench, description: 'Work you do for customers' },
  { value: 'both', label: 'Both', icon: Layers, description: 'Products and services combined' }
];

const industries = [
  { value: 'restaurant', label: 'Restaurant/Food', emoji: '🍽' },
  { value: 'retail', label: 'Retail/Store', emoji: '🛍' },
  { value: 'healthcare', label: 'Healthcare', emoji: '🏥' },
  { value: 'tech', label: 'Tech/Software', emoji: '💻' },
  { value: 'professional', label: 'Professional Services', emoji: '💼' },
  { value: 'creative', label: 'Creative/Design', emoji: '🎨' },
  { value: 'construction', label: 'Construction/Home', emoji: '🏗' },
  { value: 'finance', label: 'Finance/Insurance', emoji: '💰' },
  { value: 'education', label: 'Education', emoji: '📚' },
  { value: 'automotive', label: 'Automotive', emoji: '🚗' },
  { value: 'manufacturing', label: 'Manufacturing', emoji: '🏭' },
  { value: 'nonprofit', label: 'Non-profit', emoji: '❤' },
  { value: 'travel', label: 'Travel/Tourism', emoji: '✈' },
  { value: 'beauty', label: 'Beauty/Fashion', emoji: '💄' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎬' }
];

interface BusinessClassificationProps {
  onNext: (data: any) => void;
  data?: any;
  loading?: boolean;
}

export default function BusinessClassification({ onNext, data, loading = false }: BusinessClassificationProps) {
  const [businessType, setBusinessType] = useState(data?.businessType || '');
  const [industry, setIndustry] = useState(data?.industry || '');
  const [businessName, setBusinessName] = useState(data?.businessName || '');
  const [locationType, setLocationType] = useState(data?.locationType || '');
  const [location, setLocation] = useState(data?.location || '');

  const handleNext = () => {
    if (!businessType || !industry || !businessName || !locationType) return;
    
    onNext({
      businessType,
      industry,
      businessName,
      locationType,
      location
    });
  };

  const isValid = businessType && industry && businessName && locationType && (locationType === 'online' || location);

  return (
    <div className="space-y-8">
      {/* Business Type Selection */}
      <div>
        <h3 className="text-xl font-semibold mb-4">What do you offer?</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {businessTypes.map((type) => {
            const Icon = type.icon;
            return (
              <Card
                key={type.value}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  businessType === type.value
                    ? 'ring-2 ring-primary bg-primary/5'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => setBusinessType(type.value)}
              >
                <CardHeader className="text-center pb-2">
                  <Icon className={`w-8 h-8 mx-auto mb-2 ${
                    businessType === type.value ? 'text-primary' : 'text-muted-foreground'
                  }`} />
                  <CardTitle className="text-lg">{type.label}</CardTitle>
                  <CardDescription className="text-sm">
                    {type.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Industry Selection */}
      <div>
        <h3 className="text-xl font-semibold mb-4">What&apos;s your business?</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {industries.map((ind) => (
            <Card
              key={ind.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                industry === ind.value
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setIndustry(ind.value)}
            >
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-2">{ind.emoji}</div>
                <div className={`text-sm font-medium ${
                  industry === ind.value ? 'text-primary' : 'text-foreground'
                }`}>
                  {ind.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Business Details */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <Label htmlFor="businessName" className="text-base font-medium mb-3 block">Business Name</Label>
          <Input
            id="businessName"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Enter your business name"
            className="h-11"
          />
        </div>

        <div>
          <Label className="text-base font-medium mb-3 block">Location Type</Label>
          <div className="grid grid-cols-2 gap-3">
            <Card
              className={`cursor-pointer transition-all duration-200 ${
                locationType === 'local'
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setLocationType('local')}
            >
              <CardContent className="p-4 text-center">
                <MapPin className={`w-5 h-5 mx-auto mb-2 ${
                  locationType === 'local' ? 'text-primary' : 'text-muted-foreground'
                }`} />
                <div className={`text-sm font-medium ${
                  locationType === 'local' ? 'text-primary' : 'text-foreground'
                }`}>
                  Local Business
                </div>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all duration-200 ${
                locationType === 'online'
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setLocationType('online')}
            >
              <CardContent className="p-4 text-center">
                <Globe className={`w-5 h-5 mx-auto mb-2 ${
                  locationType === 'online' ? 'text-primary' : 'text-muted-foreground'
                }`} />
                <div className={`text-sm font-medium ${
                  locationType === 'online' ? 'text-primary' : 'text-foreground'
                }`}>
                  Online/Remote
                </div>
              </CardContent>
            </Card>
          </div>

          {locationType === 'local' && (
            <div className="mt-3">
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter your city/region"
                className="h-11"
              />
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-end pt-6">
        <Button
          onClick={handleNext}
          disabled={!isValid || loading}
          size="lg"
          className="min-w-32"
        >
          {loading ? 'Saving...' : 'Continue'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}