'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Palette, 
  Hash, 
  Clock,
  Target,
  BarChart3,
  Tag,
  Calendar,
  Zap
} from 'lucide-react';

interface GeneratedContent {
  id?: string;
  caption: string;
  hashtags: string[];
  image_description?: string;
  image_url?: string;
  platform: string;
  content_type: string;
}

interface RightSidebarProps {
  content: GeneratedContent;
  onContentUpdate: (updates: Partial<GeneratedContent>) => void;
}

export function RightSidebar({ content, onContentUpdate }: RightSidebarProps) {
  const handleHashtagsChange = (hashtagsText: string) => {
    const hashtags = hashtagsText
      .split(/[,\s]+/)
      .map(tag => tag.replace('#', '').trim())
      .filter(tag => tag.length > 0);
    onContentUpdate({ hashtags });
  };

  const trendingHashtags = [
    '#trending', '#viral', '#business', '#entrepreneur', '#marketing',
    '#socialmedia', '#success', '#motivation', '#innovation', '#growth'
  ];

  const contentTypes = [
    { id: 'post', name: 'Regular Post', icon: '📝' },
    { id: 'story', name: 'Story', icon: '📸' },
    { id: 'reel', name: 'Reel/Video', icon: '🎥' },
    { id: 'carousel', name: 'Carousel', icon: '🎠' }
  ];

  return (
    <div className="w-80 border-l bg-background">
      <Tabs defaultValue="properties" className="h-full flex flex-col">
        <div className="border-b px-4 py-3">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="properties" className="text-xs">
              <Settings className="h-4 w-4 mr-1" />
              Properties
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs">
              <BarChart3 className="h-4 w-4 mr-1" />
              Analytics
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <TabsContent value="properties" className="p-4 space-y-6 m-0">
            
            {/* Content Type */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Content Type
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {contentTypes.map((type) => (
                    <Button
                      key={type.id}
                      variant={content.content_type === type.id ? "default" : "outline"}
                      size="sm"
                      className="h-auto py-2 flex flex-col items-center gap-1"
                      onClick={() => onContentUpdate({ content_type: type.id })}
                    >
                      <span className="text-lg">{type.icon}</span>
                      <span className="text-xs">{type.name}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Image Settings */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Image & Design
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs">Image Description</Label>
                  <Textarea
                    value={content.image_description || ''}
                    onChange={(e) => onContentUpdate({ image_description: e.target.value })}
                    placeholder="Describe the image you want AI to generate..."
                    rows={3}
                    className="text-xs resize-none"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Auto-generate image</Label>
                  <Switch defaultChecked />
                </div>
                
                <Button variant="outline" size="sm" className="w-full text-xs">
                  <Zap className="h-3 w-3 mr-2" />
                  Regenerate Image
                </Button>
              </CardContent>
            </Card>

            {/* Hashtags */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  Hashtags
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs">Custom Hashtags</Label>
                  <Textarea
                    value={content.hashtags.join(', ')}
                    onChange={(e) => handleHashtagsChange(e.target.value)}
                    placeholder="Add hashtags separated by commas..."
                    rows={2}
                    className="text-xs resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    {content.hashtags.length}/30 hashtags
                  </p>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label className="text-xs">Trending Hashtags</Label>
                  <div className="flex flex-wrap gap-1">
                    {trendingHashtags.map((tag) => (
                      <Button
                        key={tag}
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        onClick={() => {
                          const newTag = tag.replace('#', '');
                          if (!content.hashtags.includes(newTag)) {
                            onContentUpdate({ 
                              hashtags: [...content.hashtags, newTag] 
                            });
                          }
                        }}
                      >
                        {tag}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button variant="outline" size="sm" className="w-full text-xs">
                  <Target className="h-3 w-3 mr-2" />
                  Suggest Hashtags
                </Button>
              </CardContent>
            </Card>

            {/* Scheduling */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Publishing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Schedule for later</Label>
                  <Switch />
                </div>
                
                <div className="space-y-2 opacity-50">
                  <Label className="text-xs">Date & Time</Label>
                  <Input 
                    type="datetime-local" 
                    className="text-xs"
                    disabled
                  />
                </div>

                <Button className="w-full text-xs">
                  <Calendar className="h-3 w-3 mr-2" />
                  Publish Now
                </Button>
              </CardContent>
            </Card>

          </TabsContent>

          <TabsContent value="analytics" className="p-4 space-y-6 m-0">
            
            {/* Performance Prediction */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Predicted Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Engagement Rate</span>
                    <Badge variant="secondary">4.2%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Reach</span>
                    <Badge variant="secondary">1.2K</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Best Time</span>
                    <Badge variant="secondary">2PM</Badge>
                  </div>
                </div>
                
                <Separator />
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 mb-1">85</div>
                  <p className="text-xs text-muted-foreground">Content Score</p>
                  <p className="text-xs text-green-600 mt-1">Excellent potential</p>
                </div>
              </CardContent>
            </Card>

            {/* Optimization Tips */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Optimization Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p className="text-xs">Good hashtag variety</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p className="text-xs">Consider adding a call-to-action</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p className="text-xs">Image quality is excellent</p>
                  </div>
                </div>
              </CardContent>
            </Card>

          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}