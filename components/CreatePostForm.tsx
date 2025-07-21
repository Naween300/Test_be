'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Image, Link, Hash, Smile, Send, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const platforms = [
  { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
  { value: 'facebook', label: 'Facebook', icon: '📘' },
  { value: 'instagram', label: 'Instagram', icon: '📷' },
  { value: 'twitter', label: 'Twitter', icon: '🐦' }
];

const postTypes = [
  { value: 'text', label: 'Text Post' },
  { value: 'image', label: 'Image Post' },
  { value: 'video', label: 'Video Post' },
  { value: 'link', label: 'Link Post' }
];

interface CreatePostFormProps {
  onPostCreated?: (post: any) => void;
  onCancel?: () => void;
}

export default function CreatePostForm({ onPostCreated, onCancel }: CreatePostFormProps) {
  const [content, setContent] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [postType, setPostType] = useState('text');
  const [scheduledDate, setScheduledDate] = useState<Date>();
  const [isScheduled, setIsScheduled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const togglePlatform = (platform: string) => {
    if (selectedPlatforms.includes(platform)) {
      setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
    } else {
      setSelectedPlatforms([...selectedPlatforms, platform]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || selectedPlatforms.length === 0) return;

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const post = {
      id: Date.now().toString(),
      content,
      platforms: selectedPlatforms,
      type: postType,
      status: isScheduled ? 'scheduled' : 'draft',
      scheduledDate: isScheduled ? scheduledDate : null,
      createdAt: new Date().toISOString()
    };

    onPostCreated?.(post);
    setIsSubmitting(false);
    
    // Reset form
    setContent('');
    setSelectedPlatforms([]);
    setPostType('text');
    setScheduledDate(undefined);
    setIsScheduled(false);
  };

  const characterCount = content.length;
  const maxCharacters = 280; // Twitter limit
  const isOverLimit = characterCount > maxCharacters;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Post</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Platform Selection */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Select Platforms</Label>
            <div className="flex flex-wrap gap-2">
              {platforms.map((platform) => (
                <Button
                  key={platform.value}
                  type="button"
                  variant={selectedPlatforms.includes(platform.value) ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => togglePlatform(platform.value)}
                  className="flex items-center space-x-2"
                >
                  <span>{platform.icon}</span>
                  <span>{platform.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Post Type */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Post Type</Label>
            <Select value={postType} onValueChange={setPostType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {postTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Content */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Post Content</Label>
            <div className="relative">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind? Share your thoughts, insights, or updates..."
                className="min-h-[120px] resize-none"
                maxLength={maxCharacters}
              />
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center space-x-2">
                  <Button type="button" variant="ghost" size="sm">
                    <Image className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="sm">
                    <Link className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="sm">
                    <Hash className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="sm">
                    <Smile className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={cn(
                    "text-xs",
                    isOverLimit ? "text-red-500" : "text-muted-foreground"
                  )}>
                    {characterCount}/{maxCharacters}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Scheduling */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="schedule"
                checked={isScheduled}
                onChange={(e) => setIsScheduled(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="schedule" className="text-sm">Schedule for later</Label>
            </div>
            
            {isScheduled && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2">
                    <CalendarIcon className="w-4 h-4" />
                    <span>
                      {scheduledDate ? format(scheduledDate, 'PPP') : 'Pick a date'}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={scheduledDate}
                    onSelect={setScheduledDate}
                    initialFocus
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              disabled={!content.trim() || selectedPlatforms.length === 0 || isOverLimit || isSubmitting}
              className="flex items-center space-x-2"
            >
              {isScheduled ? (
                <>
                  <Clock className="w-4 h-4" />
                  <span>Schedule Post</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Create Post</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
} 