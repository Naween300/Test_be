'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, ArrowRight, Users, Building2, Target, Globe } from 'lucide-react';

const customerTypes = [
  { value: 'b2b', label: 'Businesses (B2B)', emoji: '🏢' },
  { value: 'b2c', label: 'Consumers (B2C)', emoji: '👥' },
  { value: 'both', label: 'Both', emoji: '🔄' }
];

const idealCustomers = [
  { value: 'business-owners', label: 'Business owners', emoji: '👔' },
  { value: 'marketing-managers', label: 'Marketing managers', emoji: '🎯' },
  { value: 'consumers', label: 'Individual consumers', emoji: '👥' },
  { value: 'corporations', label: 'Large corporations', emoji: '🏢' },
  { value: 'startups', label: 'Startups', emoji: '🚀' },
  { value: 'professionals', label: 'Professionals', emoji: '👨‍💼' },
  { value: 'students', label: 'Students', emoji: '👩‍🎓' },
  { value: 'families', label: 'Families', emoji: '👪' },
  { value: 'homeowners', label: 'Homeowners', emoji: '🏠' },
  { value: 'freelancers', label: 'Freelancers', emoji: '💼' }
];

const customerChallenges = [
  { value: 'affordable', label: 'Finding affordable solutions', emoji: '💰' },
  { value: 'time', label: 'Saving time', emoji: '⏰' },
  { value: 'results', label: 'Getting results', emoji: '🎯' },
  { value: 'trust', label: 'Finding trustworthy providers', emoji: '🤝' },
  { value: 'learning', label: 'Learning new skills', emoji: '📚' },
  { value: 'technical', label: 'Technical problems', emoji: '🔧' }
];

const contentTopics = [
  { value: 'tips', label: 'Tips & tutorials', emoji: '💡' },
  { value: 'news', label: 'Industry news', emoji: '📊' },
  { value: 'stories', label: 'Success stories', emoji: '🎯' },
  { value: 'savings', label: 'Cost-saving ideas', emoji: '💰' },
  { value: 'trends', label: 'New trends', emoji: '🚀' },
  { value: 'problems', label: 'Problem-solving', emoji: '🔧' },
  { value: 'behind', label: 'Behind-the-scenes', emoji: '🏆' },
  { value: 'growth', label: 'Business growth', emoji: '📈' },
  { value: 'networking', label: 'Networking', emoji: '🤝' },
  { value: 'inspiration', label: 'Inspiration', emoji: '🎨' }
];

interface MarketIntelligenceProps {
  onNext: (data: any) => void;
  onPrevious: () => void;
  data?: any;
}

export default function MarketIntelligence({ onNext, onPrevious, data }: MarketIntelligenceProps) {
  const [customerType, setCustomerType] = useState(data?.customerType || '');
  const [selectedIdealCustomers, setSelectedIdealCustomers] = useState(data?.selectedIdealCustomers || []);
  const [customerChallenge, setCustomerChallenge] = useState(data?.customerChallenge || '');
  const [otherChallenge, setOtherChallenge] = useState(data?.otherChallenge || '');
  const [competitors, setCompetitors] = useState(data?.competitors || [
    { facebook: '', description: '' },
    { facebook: '', description: '' },
    { facebook: '', description: '' }
  ]);
  const [selectedContentTopics, setSelectedContentTopics] = useState(data?.selectedContentTopics || []);

  const toggleSelection = (value: string, selected: string[], setSelected: (items: string[]) => void, maxItems: number) => {
    if (selected.includes(value)) {
      setSelected(selected.filter(item => item !== value));
    } else if (selected.length < maxItems) {
      setSelected([...selected, value]);
    }
  };

  const updateCompetitor = (index: number, field: 'facebook' | 'description', value: string) => {
    const newCompetitors = [...competitors];
    newCompetitors[index] = { ...newCompetitors[index], [field]: value };
    setCompetitors(newCompetitors);
  };

  const handleNext = () => {
    onNext({
      customerType,
      selectedIdealCustomers,
      customerChallenge,
      otherChallenge,
      competitors,
      selectedContentTopics
    });
  };

  const isValid = customerType && selectedIdealCustomers.length > 0 && customerChallenge && selectedContentTopics.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-2 mb-6">
        <Target className="w-6 h-6 text-primary" />
        <h3 className="text-xl font-semibold">Market Intelligence</h3>
      </div>

      {/* Customer Type */}
      <div>
        <h4 className="text-lg font-medium mb-3">You serve:</h4>
        <div className="grid md:grid-cols-3 gap-4">
          {customerTypes.map((type) => (
            <Card
              key={type.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                customerType === type.value
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setCustomerType(type.value)}
            >
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-2">{type.emoji}</div>
                <div className={`text-sm font-medium ${
                  customerType === type.value ? 'text-primary' : 'text-foreground'
                }`}>
                  {type.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Ideal Customers */}
      <div>
        <h4 className="text-lg font-medium mb-3">Who's your ideal customer? (max 4)</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {idealCustomers.map((customer) => (
            <Card
              key={customer.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedIdealCustomers.includes(customer.value)
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              } ${selectedIdealCustomers.length >= 4 && !selectedIdealCustomers.includes(customer.value) ? 'opacity-50' : ''}`}
              onClick={() => toggleSelection(customer.value, selectedIdealCustomers, setSelectedIdealCustomers, 4)}
            >
              <CardContent className="p-3 text-center">
                <div className="text-lg mb-1">{customer.emoji}</div>
                <div className={`text-xs font-medium ${
                  selectedIdealCustomers.includes(customer.value) ? 'text-primary' : 'text-foreground'
                }`}>
                  {customer.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-muted-foreground text-sm mt-2">Selected: {selectedIdealCustomers.length}/4</p>
      </div>

      {/* Customer Challenge */}
      <div>
        <h4 className="text-lg font-medium mb-3">Your customers' biggest challenge is:</h4>
        <div className="space-y-2">
          {customerChallenges.map((challenge) => (
            <Card
              key={challenge.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                customerChallenge === challenge.value
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setCustomerChallenge(challenge.value)}
            >
              <CardContent className="p-3 flex items-center space-x-3">
                <span className="text-lg">{challenge.emoji}</span>
                <span className={`text-sm font-medium ${
                  customerChallenge === challenge.value ? 'text-primary' : 'text-foreground'
                }`}>
                  {challenge.label}
                </span>
              </CardContent>
            </Card>
          ))}
          
          {/* Other option */}
          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              customerChallenge === 'other'
                ? 'ring-2 ring-primary bg-primary/5'
                : 'hover:bg-muted/50'
            }`}
            onClick={() => setCustomerChallenge('other')}
          >
            <CardContent className="p-3">
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-lg">✏</span>
                <span className={`text-sm font-medium ${
                  customerChallenge === 'other' ? 'text-primary' : 'text-foreground'
                }`}>
                  Other:
                </span>
              </div>
              {customerChallenge === 'other' && (
                <Input
                  value={otherChallenge}
                  onChange={(e) => setOtherChallenge(e.target.value)}
                  placeholder="Describe the challenge..."
                  className="mt-2"
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Competitors */}
      <div>
        <h4 className="text-lg font-medium mb-3">Who are your main competitors? (optional)</h4>
        <div className="space-y-4">
          {competitors.map((competitor: any, index: number) => (
            <div key={index} className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Competitor {index + 1} Facebook/Instagram</Label>
                <Input
                  value={competitor.facebook}
                  onChange={(e) => updateCompetitor(index, 'facebook', e.target.value)}
                  placeholder="e.g., @competitor_name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">What they do well</Label>
                <Input
                  value={competitor.description}
                  onChange={(e) => updateCompetitor(index, 'description', e.target.value)}
                  placeholder="e.g., Great customer service, innovative products"
                  className="mt-1"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Content Topics */}
      <div>
        <h4 className="text-lg font-medium mb-3">What content topics interest your audience? (max 5)</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {contentTopics.map((topic) => (
            <Card
              key={topic.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedContentTopics.includes(topic.value)
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              } ${selectedContentTopics.length >= 5 && !selectedContentTopics.includes(topic.value) ? 'opacity-50' : ''}`}
              onClick={() => toggleSelection(topic.value, selectedContentTopics, setSelectedContentTopics, 5)}
            >
              <CardContent className="p-3 text-center">
                <div className="text-lg mb-1">{topic.emoji}</div>
                <div className={`text-xs font-medium ${
                  selectedContentTopics.includes(topic.value) ? 'text-primary' : 'text-foreground'
                }`}>
                  {topic.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-muted-foreground text-sm mt-2">Selected: {selectedContentTopics.length}/5</p>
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