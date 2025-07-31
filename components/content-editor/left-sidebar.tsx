'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Layout, 
  Image, 
  Type, 
  Palette, 
  Star, 
  TrendingUp,
  Heart,
  MessageCircle,
  Calendar,
  Gift
} from 'lucide-react';

interface LeftSidebarProps {
  selectedTemplate: string | null;
  onTemplateSelect: (template: string) => void;
  onGenerateFromTemplate: (template: string) => void;
}

interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  preview: string;
  color: string;
  icon: any;
  isPopular?: boolean;
}

const templates: Template[] = [
  {
    id: 'announcement',
    name: 'Announcement',
    category: 'business',
    description: 'Share important news and updates',
    preview: '📢 Big news to share!',
    color: 'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300',
    icon: TrendingUp,
    isPopular: true
  },
  {
    id: 'product-showcase',
    name: 'Product Showcase',
    category: 'business',
    description: 'Highlight your products beautifully',
    preview: '✨ Check out our latest!',
    color: 'bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300',
    icon: Star,
    isPopular: true
  },
  {
    id: 'behind-the-scenes',
    name: 'Behind the Scenes',
    category: 'engagement',
    description: 'Show your process and team',
    preview: '👀 Behind the scenes...',
    color: 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300',
    icon: Heart
  },
  {
    id: 'question-poll',
    name: 'Question & Poll',
    category: 'engagement',
    description: 'Engage audience with questions',
    preview: '🤔 What do you think?',
    color: 'bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300',
    icon: MessageCircle
  },
  {
    id: 'seasonal-holiday',
    name: 'Seasonal/Holiday',
    category: 'seasonal',
    description: 'Celebrate holidays and seasons',
    preview: '🎉 Happy holidays!',
    color: 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300',
    icon: Gift
  },
  {
    id: 'event-promotion',
    name: 'Event Promotion',
    category: 'promotional',
    description: 'Promote events and webinars',
    preview: '📅 Join us for...',
    color: 'bg-cyan-100 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300',
    icon: Calendar
  }
];

const categories = [
  { id: 'all', name: 'All Templates', count: templates.length },
  { id: 'business', name: 'Business', count: templates.filter(t => t.category === 'business').length },
  { id: 'engagement', name: 'Engagement', count: templates.filter(t => t.category === 'engagement').length },
  { id: 'promotional', name: 'Promotional', count: templates.filter(t => t.category === 'promotional').length },
  { id: 'seasonal', name: 'Seasonal', count: templates.filter(t => t.category === 'seasonal').length }
];

export function LeftSidebar({ selectedTemplate, onTemplateSelect, onGenerateFromTemplate }: LeftSidebarProps) {
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredTemplates = activeCategory === 'all' 
    ? templates 
    : templates.filter(t => t.category === activeCategory);

  return (
    <div className="w-80 border-r bg-background">
      <Tabs defaultValue="templates" className="h-full flex flex-col">
        <div className="border-b px-4 py-3">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="templates" className="text-xs">
              <Layout className="h-4 w-4 mr-1" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="elements" className="text-xs">
              <Image className="h-4 w-4 mr-1" />
              Elements
            </TabsTrigger>
            <TabsTrigger value="text" className="text-xs">
              <Type className="h-4 w-4 mr-1" />
              Text
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <TabsContent value="templates" className="p-4 space-y-4 m-0">
            {/* Category Filter */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Categories</h3>
              <div className="grid grid-cols-1 gap-1">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={activeCategory === category.id ? "default" : "ghost"}
                    size="sm"
                    className="justify-between h-8"
                    onClick={() => setActiveCategory(category.id)}
                  >
                    <span className="text-xs">{category.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {category.count}
                    </Badge>
                  </Button>
                ))}
              </div>
            </div>

            {/* Templates Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">
                  {activeCategory === 'all' ? 'All Templates' : categories.find(c => c.id === activeCategory)?.name}
                </h3>
                {filteredTemplates.some(t => t.isPopular) && (
                  <Badge variant="outline" className="text-xs">
                    Popular
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3">
                {filteredTemplates.map((template) => (
                  <Card 
                    key={template.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedTemplate === template.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => onTemplateSelect(template.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${template.color}`}>
                          <template.icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-sm font-medium truncate">
                              {template.name}
                            </h4>
                            {template.isPopular && (
                              <Badge variant="secondary" className="text-xs ml-2">
                                Popular
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {template.description}
                          </p>
                          <div className="bg-muted rounded p-2 mb-2">
                            <p className="text-xs italic">{template.preview}</p>
                          </div>
                          <Button 
                            size="sm" 
                            className="w-full text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              onGenerateFromTemplate(template.id);
                            }}
                          >
                            Use Template
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="elements" className="p-4 space-y-4 m-0">
            <div className="text-center py-8">
              <Image className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-sm font-medium mb-2">Visual Elements</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Add shapes, icons, and graphics to your post
              </p>
              <Button variant="outline" size="sm">
                Coming Soon
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="text" className="p-4 space-y-4 m-0">
            <div className="text-center py-8">
              <Type className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-sm font-medium mb-2">Text Styles</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Customize fonts, colors, and text effects
              </p>
              <Button variant="outline" size="sm">
                Coming Soon
              </Button>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}