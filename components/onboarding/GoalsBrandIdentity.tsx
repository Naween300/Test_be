'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Target, Sparkles } from 'lucide-react';

const businessGoals = [
  { value: 'brand-awareness', label: 'Brand awareness', emoji: '📈' },
  { value: 'leads', label: 'Generate leads', emoji: '🎯' },
  { value: 'sales', label: 'Direct sales', emoji: '💰' },
  { value: 'relationships', label: 'Build relationships', emoji: '🤝' },
  { value: 'thought-leadership', label: 'Thought leadership', emoji: '🧠' },
  { value: 'support', label: 'Customer support', emoji: '🛠' }
];

const mainGoals = [
  { value: 'grow-customers', label: 'Grow customer base', emoji: '📈' },
  { value: 'increase-revenue', label: 'Increase revenue', emoji: '💰' },
  { value: 'brand-awareness', label: 'Build brand awareness', emoji: '🌟' },
  { value: 'launch-product', label: 'Launch new product/service', emoji: '🎯' },
  { value: 'retention', label: 'Improve customer retention', emoji: '🔄' },
  { value: 'scale', label: 'Scale operations', emoji: '🚀' }
];

const brandPersonality = [
  { value: 'professional', label: 'Professional', emoji: '💼' },
  { value: 'friendly', label: 'Friendly', emoji: '😊' },
  { value: 'creative', label: 'Creative', emoji: '🎨' },
  { value: 'innovative', label: 'Innovative', emoji: '🚀' },
  { value: 'authentic', label: 'Authentic', emoji: '🌱' },
  { value: 'premium', label: 'Premium', emoji: '✨' },
  { value: 'bold', label: 'Bold', emoji: '💪' },
  { value: 'trustworthy', label: 'Trustworthy', emoji: '🤝' }
];

const differentiators = [
  { value: 'faster', label: 'Faster service', emoji: '⚡' },
  { value: 'pricing', label: 'Better pricing', emoji: '💰' },
  { value: 'quality', label: 'Higher quality', emoji: '🏆' },
  { value: 'attention', label: 'Personal attention', emoji: '🤝' },
  { value: 'experience', label: 'More experience', emoji: '🎓' },
  { value: 'technology', label: 'Latest technology', emoji: '🚀' },
  { value: 'approach', label: 'Unique approach', emoji: '🌟' }
];

interface GoalsBrandIdentityProps {
  onNext: (data: any) => void;
  onPrevious: () => void;
  data?: any;
}

export default function GoalsBrandIdentity({ onNext, onPrevious, data }: GoalsBrandIdentityProps) {
  const [goalRankings, setGoalRankings] = useState(data?.goalRankings || []);
  const [mainGoal, setMainGoal] = useState(data?.mainGoal || '');
  const [selectedPersonality, setSelectedPersonality] = useState(data?.selectedPersonality || []);
  const [selectedDifferentiators, setSelectedDifferentiators] = useState(data?.selectedDifferentiators || []);

  const [draggedItem, setDraggedItem] = useState<any>(null);

  const toggleSelection = (value: string, selected: string[], setSelected: (items: string[]) => void, maxItems: number) => {
    if (selected.includes(value)) {
      setSelected(selected.filter(item => item !== value));
    } else if (selected.length < maxItems) {
      setSelected([...selected, value]);
    }
  };

  const handleDragStart = (e: React.DragEvent, goal: any) => {
    setDraggedItem(goal);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (!draggedItem) return;

    const newRankings = [...goalRankings];
    const dragIndex = newRankings.findIndex(item => item.value === draggedItem.value);
    
    if (dragIndex !== -1) {
      newRankings.splice(dragIndex, 1);
    }
    
    newRankings.splice(dropIndex, 0, draggedItem);
    setGoalRankings(newRankings);
    setDraggedItem(null);
  };

  const addToRanking = (goal: any) => {
    if (goalRankings.length < 3 && !goalRankings.find((item: any) => item.value === goal.value)) {
      setGoalRankings([...goalRankings, goal]);
    }
  };

  const removeFromRanking = (goalValue: string) => {
    setGoalRankings(goalRankings.filter((item: any) => item.value !== goalValue));
  };

  const handleNext = () => {
    onNext({
      goalRankings,
      mainGoal,
      selectedPersonality,
      selectedDifferentiators
    });
  };

  const isValid = goalRankings.length >= 3 && mainGoal && selectedPersonality.length > 0 && selectedDifferentiators.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-2 mb-6">
        <Target className="w-6 h-6 text-primary" />
        <h3 className="text-xl font-semibold">Goals & Brand Identity</h3>
      </div>

      {/* Goal Rankings */}
      <div>
        <h4 className="text-lg font-medium mb-3">Top 3 goals (drag to rank):</h4>
        
        {/* Available Goals */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          {businessGoals.map((goal) => {
            const isSelected = goalRankings.find((item: any) => item.value === goal.value);
            return (
              <Card
                key={goal.value}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  isSelected
                    ? 'opacity-50 bg-muted/50'
                    : 'hover:bg-muted/50'
                } ${goalRankings.length >= 3 && !isSelected ? 'opacity-30' : ''}`}
                draggable={!isSelected}
                onDragStart={(e) => !isSelected && handleDragStart(e, goal)}
                onClick={() => !isSelected && addToRanking(goal)}
              >
                <CardContent className="p-3 text-center">
                  <div className="text-lg mb-1">{goal.emoji}</div>
                  <div className="text-sm font-medium text-foreground">{goal.label}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Ranking Area */}
        <div className="bg-muted/30 border border-border rounded-lg p-4">
          <h5 className="font-medium mb-3">Your Top 3 Goals (in order of priority):</h5>
          <div className="space-y-2">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className={`min-h-[60px] border-2 border-dashed border-border rounded-lg p-3 flex items-center justify-between transition-all ${
                  goalRankings[index] ? 'bg-primary/10 border-primary' : 'bg-muted/20'
                }`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
              >
                {goalRankings[index] ? (
                  <>
                    <div className="flex items-center space-x-3">
                      <span className="text-primary font-bold">#{index + 1}</span>
                      <span className="text-lg">{goalRankings[index].emoji}</span>
                      <span className="text-foreground">{goalRankings[index].label}</span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFromRanking(goalRankings[index].value)}
                      className="text-destructive hover:text-destructive/80"
                    >
                      Remove
                    </Button>
                  </>
                ) : (
                  <span className="text-muted-foreground text-sm">
                    Drag a goal here or click to add (Priority #{index + 1})
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Business Goal */}
      <div>
        <h4 className="text-lg font-medium mb-3">What's your main business goal right now?</h4>
        <div className="grid md:grid-cols-2 gap-3">
          {mainGoals.map((goal) => (
            <Card
              key={goal.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                mainGoal === goal.value
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => setMainGoal(goal.value)}
            >
              <CardContent className="p-3 flex items-center space-x-3">
                <span className="text-lg">{goal.emoji}</span>
                <span className={`text-sm font-medium ${
                  mainGoal === goal.value ? 'text-primary' : 'text-foreground'
                }`}>
                  {goal.label}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Brand Personality */}
      <div>
        <h4 className="text-lg font-medium mb-3">How would you describe your brand personality? (max 3)</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {brandPersonality.map((personality) => (
            <Card
              key={personality.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedPersonality.includes(personality.value)
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              } ${selectedPersonality.length >= 3 && !selectedPersonality.includes(personality.value) ? 'opacity-50' : ''}`}
              onClick={() => toggleSelection(personality.value, selectedPersonality, setSelectedPersonality, 3)}
            >
              <CardContent className="p-3 text-center">
                <div className="text-lg mb-1">{personality.emoji}</div>
                <div className={`text-sm font-medium ${
                  selectedPersonality.includes(personality.value) ? 'text-primary' : 'text-foreground'
                }`}>
                  {personality.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-muted-foreground text-sm mt-2">Selected: {selectedPersonality.length}/3</p>
      </div>

      {/* Differentiators */}
      <div>
        <h4 className="text-lg font-medium mb-3">What makes you different from competitors? (max 3)</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {differentiators.map((differentiator) => (
            <Card
              key={differentiator.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedDifferentiators.includes(differentiator.value)
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              } ${selectedDifferentiators.length >= 3 && !selectedDifferentiators.includes(differentiator.value) ? 'opacity-50' : ''}`}
              onClick={() => toggleSelection(differentiator.value, selectedDifferentiators, setSelectedDifferentiators, 3)}
            >
              <CardContent className="p-3 text-center">
                <div className="text-lg mb-1">{differentiator.emoji}</div>
                <div className={`text-sm font-medium ${
                  selectedDifferentiators.includes(differentiator.value) ? 'text-primary' : 'text-foreground'
                }`}>
                  {differentiator.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-muted-foreground text-sm mt-2">Selected: {selectedDifferentiators.length}/3</p>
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