'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { ArrowLeft, ArrowRight, Package, Wrench } from 'lucide-react';

const productTypes = [
  { value: 'physical', label: 'Physical goods', emoji: '📦' },
  { value: 'digital', label: 'Digital products', emoji: '💻' },
  { value: 'software', label: 'Software/Apps', emoji: '📱' },
  { value: 'educational', label: 'Educational materials', emoji: '📚' },
  { value: 'creative', label: 'Creative assets', emoji: '🎨' },
  { value: 'food', label: 'Food/Beverages', emoji: '🍽' },
  { value: 'fashion', label: 'Fashion/Apparel', emoji: '👕' },
  { value: 'home', label: 'Home goods', emoji: '🏠' }
];

const productChannels = [
  { value: 'store', label: 'Physical store', emoji: '🏪' },
  { value: 'online', label: 'Online store', emoji: '🌐' },
  { value: 'mobile', label: 'Mobile app', emoji: '📱' },
  { value: 'marketplace', label: 'Marketplaces', emoji: '🛒' },
  { value: 'direct', label: 'Direct sales', emoji: '📞' },
  { value: 'wholesale', label: 'Wholesale/B2B', emoji: '🤝' }
];

const purchaseFrequency = [
  { value: 'once', label: 'Once and done', emoji: '💰' },
  { value: 'repeat', label: 'Regularly (repeat)', emoji: '🔄' },
  { value: 'bulk', label: 'In bulk/wholesale', emoji: '📦' },
  { value: 'seasonal', label: 'Seasonally', emoji: '🎁' },
  { value: 'subscription', label: 'On subscription', emoji: '📅' }
];

const productPriceRanges = [
  { value: 'under25', label: 'Under $25', emoji: '💵' },
  { value: '25-100', label: '$25-$100', emoji: '💰' },
  { value: '100-500', label: '$100-$500', emoji: '💎' },
  { value: '500plus', label: '$500+', emoji: '🏆' },
  { value: 'varies', label: 'Varies widely', emoji: '📊' }
];

const serviceTypes = [
  { value: 'consulting', label: 'Consulting/Advisory', emoji: '🤝' },
  { value: 'technical', label: 'Technical services', emoji: '🔧' },
  { value: 'creative', label: 'Creative services', emoji: '🎨' },
  { value: 'education', label: 'Education/Training', emoji: '📚' },
  { value: 'healthcare', label: 'Healthcare services', emoji: '🏥' },
  { value: 'professional', label: 'Professional services', emoji: '💼' },
  { value: 'home', label: 'Home services', emoji: '🏠' },
  { value: 'digital', label: 'Digital services', emoji: '💻' }
];

const serviceDelivery = [
  { value: 'inperson', label: 'In-person/on-site', emoji: '🏢' },
  { value: 'virtual', label: 'Virtual/online', emoji: '💻' },
  { value: 'phone', label: 'Phone consultations', emoji: '📞' },
  { value: 'video', label: 'Video calls', emoji: '🎥' },
  { value: 'mobile', label: 'Mobile app', emoji: '📱' },
  { value: 'location', label: 'At your location', emoji: '🏪' }
];

const serviceEngagement = [
  { value: 'project', label: 'One-time project', emoji: '⚡' },
  { value: 'retainer', label: 'Ongoing retainer', emoji: '🔄' },
  { value: 'package', label: 'Package/program', emoji: '📅' },
  { value: 'hourly', label: 'Hourly consultation', emoji: '🎯' },
  { value: 'custom', label: 'Custom contracts', emoji: '📊' },
  { value: 'subscription', label: 'Subscription model', emoji: '🔄' }
];

const servicePriceRanges = [
  { value: 'under500', label: 'Under $500', emoji: '💵' },
  { value: '500-2500', label: '$500-$2,500', emoji: '💰' },
  { value: '2500-10000', label: '$2,500-$10,000', emoji: '💎' },
  { value: '10000plus', label: '$10,000+', emoji: '🏆' },
  { value: 'varies', label: 'Varies by project', emoji: '📊' }
];

const connectionTypes = [
  { value: 'services-support-products', label: 'Services support product sales', emoji: '🔗' },
  { value: 'products-support-services', label: 'Products support service delivery', emoji: '📦' },
  { value: 'separate', label: 'Completely separate offerings', emoji: '🎯' },
  { value: 'bundled', label: 'Bundled together', emoji: '🔄' },
  { value: 'custom-products', label: 'Services create custom products', emoji: '💡' }
];

interface OfferingDetailsProps {
  onNext: (data: any) => void;
  onPrevious: () => void;
  data?: any;
  businessType?: string;
  loading?: boolean;
}

export default function OfferingDetails({ onNext, onPrevious, data, businessType, loading = false }: OfferingDetailsProps) {
  const [selectedProductTypes, setSelectedProductTypes] = useState(data?.selectedProductTypes || []);
  const [selectedProductChannels, setSelectedProductChannels] = useState(data?.selectedProductChannels || []);
  const [productFrequency, setProductFrequency] = useState(data?.productFrequency || '');
  const [productPriceRange, setProductPriceRange] = useState(data?.productPriceRange || '');
  
  const [selectedServiceTypes, setSelectedServiceTypes] = useState(data?.selectedServiceTypes || []);
  const [selectedServiceDelivery, setSelectedServiceDelivery] = useState(data?.selectedServiceDelivery || []);
  const [serviceEngagementType, setServiceEngagementType] = useState(data?.serviceEngagementType || '');
  const [servicePriceRange, setServicePriceRange] = useState(data?.servicePriceRange || '');
  
  const [primaryFocus, setPrimaryFocus] = useState(data?.primaryFocus || [50]);
  const [connectionType, setConnectionType] = useState(data?.connectionType || '');

  const toggleSelection = (value: string, selected: string[], setSelected: (items: string[]) => void, maxItems = 3) => {
    if (selected.includes(value)) {
      setSelected(selected.filter(item => item !== value));
    } else if (selected.length < maxItems) {
      setSelected([...selected, value]);
    }
  };

  const handleNext = () => {
    const formData: any = {};

    if (businessType === 'products' || businessType === 'both') {
      formData.selectedProductTypes = selectedProductTypes;
      formData.selectedProductChannels = selectedProductChannels;
      formData.productFrequency = productFrequency;
      formData.productPriceRange = productPriceRange;
    }

    if (businessType === 'services' || businessType === 'both') {
      formData.selectedServiceTypes = selectedServiceTypes;
      formData.selectedServiceDelivery = selectedServiceDelivery;
      formData.serviceEngagementType = serviceEngagementType;
      formData.servicePriceRange = servicePriceRange;
    }

    if (businessType === 'both') {
      formData.primaryFocus = primaryFocus;
      formData.connectionType = connectionType;
    }

    onNext(formData);
  };

  const isValid = () => {
    if (businessType === 'products') {
      return selectedProductTypes.length > 0 && selectedProductChannels.length > 0 && productFrequency && productPriceRange;
    }
    if (businessType === 'services') {
      return selectedServiceTypes.length > 0 && selectedServiceDelivery.length > 0 && serviceEngagementType && servicePriceRange;
    }
    if (businessType === 'both') {
      return selectedProductTypes.length > 0 && selectedProductChannels.length > 0 && productFrequency && productPriceRange &&
             selectedServiceTypes.length > 0 && selectedServiceDelivery.length > 0 && serviceEngagementType && servicePriceRange &&
             connectionType;
    }
    return false;
  };

  return (
    <div className="space-y-8">
      {/* Product Questions */}
      {(businessType === 'products' || businessType === 'both') && (
        <div className="space-y-6">
          <div className="flex items-center space-x-2 mb-4">
            <Package className="w-6 h-6 text-primary" />
            <h3 className="text-xl font-semibold">Product Details</h3>
          </div>

          <div>
            <h4 className="text-lg font-medium mb-3">What type of products do you sell? (max 3)</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {productTypes.map((type) => (
                <Card
                  key={type.value}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    selectedProductTypes.includes(type.value)
                      ? 'ring-2 ring-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  } ${selectedProductTypes.length >= 3 && !selectedProductTypes.includes(type.value) ? 'opacity-50' : ''}`}
                  onClick={() => toggleSelection(type.value, selectedProductTypes, setSelectedProductTypes, 3)}
                >
                  <CardContent className="p-3 text-center">
                    <div className="text-lg mb-1">{type.emoji}</div>
                    <div className={`text-sm font-medium ${
                      selectedProductTypes.includes(type.value) ? 'text-primary' : 'text-foreground'
                    }`}>
                      {type.label}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-muted-foreground text-sm mt-2">Selected: {selectedProductTypes.length}/3</p>
          </div>

          <div>
            <h4 className="text-lg font-medium mb-3">Where do customers buy your products?</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {productChannels.map((channel) => (
                <Card
                  key={channel.value}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    selectedProductChannels.includes(channel.value)
                      ? 'ring-2 ring-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => toggleSelection(channel.value, selectedProductChannels, setSelectedProductChannels, 6)}
                >
                  <CardContent className="p-3 text-center">
                    <div className="text-lg mb-1">{channel.emoji}</div>
                    <div className={`text-sm font-medium ${
                      selectedProductChannels.includes(channel.value) ? 'text-primary' : 'text-foreground'
                    }`}>
                      {channel.label}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-medium mb-3">Your typical customer buys:</h4>
              <div className="space-y-2">
                {purchaseFrequency.map((freq) => (
                  <Card
                    key={freq.value}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      productFrequency === freq.value
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setProductFrequency(freq.value)}
                  >
                    <CardContent className="p-3 flex items-center space-x-3">
                      <span className="text-lg">{freq.emoji}</span>
                      <span className={`text-sm font-medium ${
                        productFrequency === freq.value ? 'text-primary' : 'text-foreground'
                      }`}>
                        {freq.label}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-medium mb-3">Product price range:</h4>
              <div className="space-y-2">
                {productPriceRanges.map((range) => (
                  <Card
                    key={range.value}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      productPriceRange === range.value
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setProductPriceRange(range.value)}
                  >
                    <CardContent className="p-3 flex items-center space-x-3">
                      <span className="text-lg">{range.emoji}</span>
                      <span className={`text-sm font-medium ${
                        productPriceRange === range.value ? 'text-primary' : 'text-foreground'
                      }`}>
                        {range.label}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Service Questions */}
      {(businessType === 'services' || businessType === 'both') && (
        <div className="space-y-6">
          <div className="flex items-center space-x-2 mb-4">
            <Wrench className="w-6 h-6 text-primary" />
            <h3 className="text-xl font-semibold">Service Details</h3>
          </div>

          <div>
            <h4 className="text-lg font-medium mb-3">What type of services do you provide? (max 3)</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {serviceTypes.map((type) => (
                <Card
                  key={type.value}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    selectedServiceTypes.includes(type.value)
                      ? 'ring-2 ring-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => toggleSelection(type.value, selectedServiceTypes, setSelectedServiceTypes, 3)}
                >
                  <CardContent className="p-3 text-center">
                    <div className="text-lg mb-1">{type.emoji}</div>
                    <div className={`text-sm font-medium ${
                      selectedServiceTypes.includes(type.value) ? 'text-primary' : 'text-foreground'
                    }`}>
                      {type.label}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-muted-foreground text-sm mt-2">Selected: {selectedServiceTypes.length}/3</p>
          </div>

          <div>
            <h4 className="text-lg font-medium mb-3">How do you deliver your services?</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {serviceDelivery.map((delivery) => (
                <Card
                  key={delivery.value}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    selectedServiceDelivery.includes(delivery.value)
                      ? 'ring-2 ring-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => toggleSelection(delivery.value, selectedServiceDelivery, setSelectedServiceDelivery, 6)}
                >
                  <CardContent className="p-3 text-center">
                    <div className="text-lg mb-1">{delivery.emoji}</div>
                    <div className={`text-sm font-medium ${
                      selectedServiceDelivery.includes(delivery.value) ? 'text-primary' : 'text-foreground'
                    }`}>
                      {delivery.label}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-medium mb-3">Your typical service engagement:</h4>
              <div className="space-y-2">
                {serviceEngagement.map((engagement) => (
                  <Card
                    key={engagement.value}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      serviceEngagementType === engagement.value
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setServiceEngagementType(engagement.value)}
                  >
                    <CardContent className="p-3 flex items-center space-x-3">
                      <span className="text-lg">{engagement.emoji}</span>
                      <span className={`text-sm font-medium ${
                        serviceEngagementType === engagement.value ? 'text-primary' : 'text-foreground'
                      }`}>
                        {engagement.label}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-medium mb-3">Service price range:</h4>
              <div className="space-y-2">
                {servicePriceRanges.map((range) => (
                  <Card
                    key={range.value}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      servicePriceRange === range.value
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setServicePriceRange(range.value)}
                  >
                    <CardContent className="p-3 flex items-center space-x-3">
                      <span className="text-lg">{range.emoji}</span>
                      <span className={`text-sm font-medium ${
                        servicePriceRange === range.value ? 'text-primary' : 'text-foreground'
                      }`}>
                        {range.label}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Both Products and Services */}
      {businessType === 'both' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-4">Business Focus</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-medium mb-3">Primary focus between products and services:</h4>
                <div className="flex items-center space-x-4 mb-2">
                  <span className="text-sm font-medium">Products</span>
                  <div className="flex-1">
                    <Slider
                      value={primaryFocus}
                      onValueChange={setPrimaryFocus}
                      max={100}
                      step={10}
                      className="w-full"
                    />
                  </div>
                  <span className="text-sm font-medium">Services</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {primaryFocus[0] <= 30 ? 'Primarily products' : 
                   primaryFocus[0] >= 70 ? 'Primarily services' : 
                   'Balanced mix'}
                </p>
              </div>

              <div>
                <h4 className="text-lg font-medium mb-3">How do your products and services connect?</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {connectionTypes.map((connection) => (
                    <Card
                      key={connection.value}
                      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                        connectionType === connection.value
                          ? 'ring-2 ring-primary bg-primary/5'
                          : 'hover:bg-muted/50'
                      }`}
                      onClick={() => setConnectionType(connection.value)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{connection.emoji}</span>
                          <span className={`text-sm font-medium ${
                            connectionType === connection.value ? 'text-primary' : 'text-foreground'
                          }`}>
                            {connection.label}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button
          onClick={onPrevious}
          variant="outline"
          size="lg"
          className="min-w-32"
          disabled={loading}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!isValid() || loading}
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