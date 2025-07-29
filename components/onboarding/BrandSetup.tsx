'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, Upload, Palette, Globe, Phone, AtSign } from 'lucide-react';

const socialPlatforms = [
  { platform: 'Facebook', levels: ['None', 'Some', 'Active'], colors: ['⚪', '🟡', '🟢'] },
  { platform: 'Instagram', levels: ['None', 'Some', 'Active'], colors: ['⚪', '🟡', '🟢'] },
  { platform: 'LinkedIn', levels: ['None', 'Some', 'Active'], colors: ['⚪', '🟡', '🟢'] }
];

const suggestedColors = [
  { name: 'Ocean Blue', primary: '#2563eb', secondary: '#3b82f6' },
  { name: 'Purple Gradient', primary: '#7c3aed', secondary: '#a855f7' },
  { name: 'Green Growth', primary: '#059669', secondary: '#10b981' },
  { name: 'Orange Energy', primary: '#ea580c', secondary: '#f97316' },
  { name: 'Pink Modern', primary: '#db2777', secondary: '#ec4899' },
  { name: 'Teal Professional', primary: '#0891b2', secondary: '#06b6d4' }
];

interface BrandSetupProps {
  onNext: (data: any) => void;
  onPrevious: () => void;
  data?: any;
}

export default function BrandSetup({ onNext, onPrevious, data }: BrandSetupProps) {
  const [logoFile, setLogoFile] = useState<File | null>(data?.logoFile || null);
  const [primaryColor, setPrimaryColor] = useState(data?.primaryColor || '#2563eb');
  const [secondaryColor, setSecondaryColor] = useState(data?.secondaryColor || '#3b82f6');
  const [website, setWebsite] = useState(data?.website || '');
  const [phone, setPhone] = useState(data?.phone || '');
  const [socialHandles, setSocialHandles] = useState(data?.socialHandles || '');
  const [socialActivity, setSocialActivity] = useState(data?.socialActivity || {
    facebook: 0,
    instagram: 0,
    linkedin: 0
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.size <= 5 * 1024 * 1024) { // 5MB limit
      setLogoFile(file);
    }
  };

  const selectColorPalette = (palette: typeof suggestedColors[0]) => {
    setPrimaryColor(palette.primary);
    setSecondaryColor(palette.secondary);
  };

  const updateSocialActivity = (platform: string, level: number) => {
    setSocialActivity((prev: any) => ({
      ...prev,
      [platform]: level
    }));
  };

  const handleNext = () => {
    onNext({
      logoFile,
      primaryColor,
      secondaryColor,
      website,
      phone,
      socialHandles,
      socialActivity
    });
  };

  const isValid = primaryColor && secondaryColor;

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-2 mb-6">
        <Palette className="w-6 h-6 text-primary" />
        <h3 className="text-xl font-semibold">Brand Setup</h3>
      </div>

      {/* Logo Upload */}
      <div>
        <Label className="text-base font-medium mb-3 block">Upload logo:</Label>
        <Card className="border-dashed border-2 border-border">
          <CardContent className="p-8">
            <div className="text-center">
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.svg"
                onChange={handleFileUpload}
                className="hidden"
                id="logo-upload"
              />
              <label
                htmlFor="logo-upload"
                className="cursor-pointer flex flex-col items-center space-y-4"
              >
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                  <Upload className="w-8 h-8 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-medium mb-1">
                    {logoFile ? logoFile.name : 'Drag & drop or click to upload'}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    PNG, JPG, SVG (max 5MB)
                  </p>
                </div>
              </label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Brand Colors */}
      <div>
        <Label className="text-base font-medium mb-3 block">Brand colors:</Label>
        
        {/* Suggested Color Palettes */}
        <div className="mb-4">
          <p className="text-muted-foreground text-sm mb-3">Quick palettes:</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {suggestedColors.map((palette) => (
              <Card
                key={palette.name}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  primaryColor === palette.primary
                    ? 'ring-2 ring-primary bg-primary/5'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => selectColorPalette(palette)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex space-x-1">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: palette.primary }}
                      />
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: palette.secondary }}
                      />
                    </div>
                    <span className="text-sm font-medium text-foreground">{palette.name}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Custom Color Inputs */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium mb-2 block">Primary Color:</Label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-12 h-10 rounded border border-border bg-transparent"
              />
              <Input
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                placeholder="#2563eb"
                className="flex-1"
              />
            </div>
          </div>
          
          <div>
            <Label className="text-sm font-medium mb-2 block">Secondary Color:</Label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="w-12 h-10 rounded border border-border bg-transparent"
              />
              <Input
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                placeholder="#3b82f6"
                className="flex-1"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div>
        <Label className="text-base font-medium mb-3 block">Contact info:</Label>
        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-2 block">Website:</Label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourwebsite.com"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">Phone:</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">Social Media Handles:</Label>
            <div className="relative">
              <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                value={socialHandles}
                onChange={(e) => setSocialHandles(e.target.value)}
                placeholder="@yourcompany"
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Social Media Activity */}
      <div>
        <Label className="text-base font-medium mb-3 block">Current social media activity:</Label>
        <div className="space-y-4">
          {socialPlatforms.map((platform) => (
            <div key={platform.platform} className="flex items-center justify-between">
              <span className="text-sm font-medium">{platform.platform}:</span>
              <div className="flex space-x-2">
                {platform.levels.map((level, index) => (
                  <button
                    key={level}
                    onClick={() => updateSocialActivity(platform.platform.toLowerCase(), index)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      socialActivity[platform.platform.toLowerCase() as keyof typeof socialActivity] === index
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {platform.colors[index]} {level}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button
          onClick={onPrevious}
          variant="outline"
          size="lg"
          className="min-w-32"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!isValid}
          size="lg"
          className="min-w-32"
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}