'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Send, Sparkles, Image, Type, Palette, Loader2 } from 'lucide-react';

interface AIChatProps {
  onSendMessage: (message: string, type?: string) => void;
  isLoading: boolean;
}

interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: 'text' | 'image' | 'caption' | 'style';
}

export function AIChat({ onSendMessage, isLoading }: AIChatProps) {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: '1',
      content: "Hi! I'm your AI content assistant. I can help you create and modify social media posts. Try asking me to:\n\n• Generate a caption about your product\n• Create an image for your post\n• Change the style or tone\n• Add hashtags\n\nWhat would you like to create today?",
      sender: 'ai',
      timestamp: new Date(),
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSendMessage = () => {
    if (!message.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: message,
      sender: 'user',
      timestamp: new Date(),
    };

    setChatHistory(prev => [...prev, userMessage]);
    onSendMessage(message);
    setMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickPrompts = [
    {
      icon: Type,
      label: 'Generate Caption',
      prompt: 'Create an engaging caption for this post that matches my brand voice',
      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 border-blue-200 dark:border-blue-800'
    },
    {
      icon: Image,
      label: 'Create Image',
      prompt: 'Generate a professional image that would work well for social media',
      color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/50 hover:bg-green-100 dark:hover:bg-green-900/50 border-green-200 dark:border-green-800'
    },
    {
      icon: Palette,
      label: 'Change Style',
      prompt: 'Make this post more professional and business-focused',
      color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 dark:hover:bg-purple-900/50 border-purple-200 dark:border-purple-800'
    },
    {
      icon: Sparkles,
      label: 'Add Hashtags',
      prompt: 'Add relevant hashtags to increase visibility and engagement',
      color: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/50 hover:bg-orange-100 dark:hover:bg-orange-900/50 border-orange-200 dark:border-orange-800'
    }
  ];

  return (
    <Card className="border-t-0 rounded-t-none">
      {/* Compact AI Input */}
      <div className="p-3">
        {/* Quick Prompts - Compact row */}
        <div className="flex flex-wrap gap-1 mb-3">
          {quickPrompts.map((prompt, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              className={`h-7 px-2 text-xs ${prompt.color}`}
              onClick={() => {
                setMessage(prompt.prompt);
                setTimeout(() => textareaRef.current?.focus(), 100);
              }}
              disabled={isLoading}
            >
              <prompt.icon className="h-3 w-3 mr-1 shrink-0" />
              {prompt.label}
            </Button>
          ))}
        </div>

        {/* Message Input - Single row */}
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask AI to modify your post..."
            className="resize-none text-sm"
            rows={1}
            disabled={isLoading}
          />
          <Button 
            onClick={handleSendMessage}
            disabled={!message.trim() || isLoading}
            className="shrink-0"
            size="sm"
          >
            {isLoading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Send className="h-3 w-3" />
            )}
          </Button>
        </div>

        {/* Status indicator */}
        {isLoading && (
          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>AI is processing your request...</span>
          </div>
        )}
      </div>
    </Card>
  );
}