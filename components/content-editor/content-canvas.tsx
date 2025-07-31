'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Download, Share, Copy, RotateCcw, Loader2, ZoomIn, ZoomOut, RotateCw, Move } from 'lucide-react';
import { useState, useRef, useEffect, useCallback } from 'react';

interface GeneratedContent {
  id?: string;
  caption: string;
  hashtags: string[];
  image_description?: string;
  image_url?: string;
  platform: string;
  content_type: string;
}

interface ContentCanvasProps {
  content: GeneratedContent;
  onContentUpdate: (updates: Partial<GeneratedContent>) => void;
  isLoading: boolean;
}

export function ContentCanvas({ content, onContentUpdate, isLoading }: ContentCanvasProps) {
  const [isEditingCaption, setIsEditingCaption] = useState(false);
  const [isEditingHashtags, setIsEditingHashtags] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isAutoFitted, setIsAutoFitted] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleCaptionSave = (newCaption: string) => {
    // Extract hashtags from caption text
    const hashtagRegex = /#(\w+)/g;
    const hashtags: string[] = [];
    let match;
    
    while ((match = hashtagRegex.exec(newCaption)) !== null) {
      hashtags.push(match[1]);
    }
    
    onContentUpdate({ 
      caption: newCaption,
      hashtags: hashtags 
    });
    setIsEditingCaption(false);
  };

  // Get full caption with hashtags for display
  const getFullCaption = () => {
    if (!content.caption && (!content.hashtags || content.hashtags.length === 0)) {
      return '';
    }
    
    let fullText = content.caption || '';
    if (content.hashtags && content.hashtags.length > 0) {
      const hashtagText = content.hashtags.map(tag => `#${tag}`).join(' ');
      fullText = fullText + (fullText ? '\n\n' : '') + hashtagText;
    }
    return fullText;
  };

  // Auto-fit content when component loads
  const autoFitContent = useCallback(() => {
    if (!canvasRef.current || !contentRef.current) return;
    
    const canvas = canvasRef.current;
    const canvasRect = canvas.getBoundingClientRect();
    
    // Calculate optimal content size based on screen size
    let baseContentWidth = 384; // max-w-sm (24rem = 384px)
    if (canvasRect.width >= 768) baseContentWidth = 448; // max-w-md (28rem = 448px) 
    if (canvasRect.width >= 1024) baseContentWidth = 512; // max-w-lg (32rem = 512px)
    
    // Calculate zoom to fit with padding - more generous padding
    const paddingFactor = 0.8; // 80% of available space (was 85%)
    const scaleX = (canvasRect.width * paddingFactor) / baseContentWidth;
    const scaleY = (canvasRect.height * paddingFactor) / 600; // Reduced content height estimate
    const optimalZoom = Math.min(scaleX, scaleY, 1.0) * 100; // Max 100% for initial fit
    
    const finalZoom = Math.max(60, Math.min(150, optimalZoom)); // Better zoom range
    setZoomLevel(finalZoom);
    setPanOffset({ x: 0, y: 0 }); // Center the content
    setIsAutoFitted(true);
  }, []);

  // Auto-fit on mount only (not on resize to prevent zoom issues)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!isAutoFitted) {
        autoFitContent();
      }
    }, 100); // Small delay to ensure DOM is ready
    
    return () => {
      clearTimeout(timeoutId);
    };
  }, [autoFitContent, isAutoFitted]);

  // Mouse wheel zoom - reduced sensitivity
  const handleWheel = useCallback((e: WheelEvent) => {
    if (!canvasRef.current?.contains(e.target as Node)) return;
    
    e.preventDefault();
    const delta = e.deltaY;
    // Reduced sensitivity: smaller zoom increments for more stability
    const zoomFactor = delta > 0 ? 0.95 : 1.05; // Changed from 0.9/1.1 to 0.95/1.05
    const newZoom = Math.max(50, Math.min(200, zoomLevel * zoomFactor));
    
    setZoomLevel(newZoom);
    setIsAutoFitted(false);
  }, [zoomLevel]);

  // Touch/trackpad gestures
  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch1.clientX - touch2.clientX,
        touch1.clientY - touch2.clientY
      );
      (e.target as any).initialPinchDistance = distance;
      (e.target as any).initialZoom = zoomLevel;
    }
  }, [zoomLevel]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch1.clientX - touch2.clientX,
        touch1.clientY - touch2.clientY
      );
      
      const target = e.target as any;
      if (target.initialPinchDistance && target.initialZoom) {
        const scale = distance / target.initialPinchDistance;
        const newZoom = Math.max(50, Math.min(200, target.initialZoom * scale));
        setZoomLevel(newZoom);
        setIsAutoFitted(false);
      }
    }
  }, []);

  // Mouse drag to pan
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left mouse button
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    setIsAutoFitted(false);
  }, [panOffset]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Event listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleWheel, handleTouchStart, handleTouchMove, handleMouseMove, handleMouseUp, isDragging]);

  const resetView = () => {
    setIsAutoFitted(false); // Reset the auto-fitted state first
    setTimeout(() => {
      autoFitContent();
    }, 50); // Small delay to ensure state is updated
  };

  const handleZoomIn = () => {
    const newZoom = Math.min(200, zoomLevel + 10);
    setZoomLevel(newZoom);
    setIsAutoFitted(false);
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(50, zoomLevel - 10);
    setZoomLevel(newZoom);
    setIsAutoFitted(false);
  };

  const getPlatformDimensions = () => {
    switch (content.platform) {
      case 'instagram':
        return 'aspect-square'; // 1:1
      case 'twitter':
        return 'aspect-[16/9]'; // 16:9
      case 'linkedin':
        return 'aspect-[4/3]'; // 4:3
      default:
        return 'aspect-[4/5]'; // Facebook 4:5
    }
  };

  const getPlatformColor = () => {
    switch (content.platform) {
      case 'instagram':
        return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'twitter':
        return 'bg-blue-500';
      case 'linkedin':
        return 'bg-blue-700';
      default:
        return 'bg-blue-600';
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background dark:bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-foreground" />
          <p className="text-muted-foreground">Generating your content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background dark:bg-background">
      {/* Zoom Controls */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 50}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground min-w-[60px] text-center">
            {Math.round(zoomLevel)}%
          </span>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 200}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={resetView}
            title="Fit to screen"
          >
            <RotateCw className="h-4 w-4 mr-1" />
            Fit
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Move className="h-3 w-3" />
          <span>Drag to pan • Scroll to zoom</span>
        </div>
      </div>

      <div 
        ref={canvasRef}
        className="flex-1 overflow-hidden relative cursor-move"
        onMouseDown={handleMouseDown}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px)`
          }}
        >
          <div 
            ref={contentRef}
            className="w-full max-w-sm sm:max-w-md lg:max-w-lg transition-transform duration-200 ease-in-out"
            style={{ 
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: 'center center'
            }}
          >
            {/* Platform Indicator */}
            <div className="flex items-center justify-between mb-4">
              <Badge className={`${getPlatformColor()} text-white`}>
                {content.platform.charAt(0).toUpperCase() + content.platform.slice(1)} Post
              </Badge>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Regenerate
                </Button>
              </div>
            </div>

            {/* Post Preview Card - Facebook Style Layout */}
            <Card className="overflow-hidden bg-card dark:bg-card shadow-lg border border-border">
              {/* Post Header (simulating social media UI) */}
              <div className="p-4 border-b border-border bg-card">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                    B
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground">BissWise</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>
              </div>

              {/* Caption Section First (Facebook Style) */}
              <div className="p-4 bg-card">
                {isEditingCaption ? (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">
                        Caption & Hashtags
                      </label>
                      <Textarea
                        value={getFullCaption()}
                        onChange={(e) => onContentUpdate({ caption: e.target.value })}
                        placeholder="Write your caption and add hashtags like #business #marketing..."
                        rows={4}
                        className="resize-none text-sm focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                      <p className="text-xs text-muted-foreground">
                        Add hashtags anywhere in your caption using #hashtag format
                      </p>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleCaptionSave(getFullCaption())}
                        className="px-4"
                      >
                        Save
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setIsEditingCaption(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="cursor-pointer hover:bg-muted/30 p-3 rounded-lg -m-3 transition-all duration-200 border-2 border-transparent hover:border-primary/20"
                    onClick={() => setIsEditingCaption(true)}
                  >
                    {getFullCaption() ? (
                      <div className="text-sm leading-relaxed text-card-foreground whitespace-pre-line">
                        {getFullCaption().split(/(#\w+)/g).map((part, index) => (
                          part.startsWith('#') ? (
                            <span key={index} className="text-primary font-medium">
                              {part}
                            </span>
                          ) : (
                            <span key={index}>{part}</span>
                          )
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        Click to add caption and hashtags...
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Image Area Below Caption (Facebook Style) */}
              {content.image_url ? (
                <div className={`w-full ${getPlatformDimensions()} relative overflow-hidden`}>
                  <img 
                    src={content.image_url} 
                    alt={content.image_description || 'Generated content'}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className={`w-full ${getPlatformDimensions()} bg-gradient-to-br from-muted/30 to-muted/60 flex items-center justify-center`}>
                  <div className="text-center p-8">
                    <div className="w-16 h-16 bg-muted rounded-lg mx-auto mb-4 flex items-center justify-center">
                      <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {content.image_description || 'AI will generate an image based on your content'}
                    </p>
                  </div>
                </div>
              )}

              {/* Post Actions */}
              <div className="p-4 border-t border-border bg-muted/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>👍 24 likes</span>
                    <span>💬 5 comments</span>
                    <span>🔄 2 shares</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-2 mt-6">
              <Button variant="outline" size="sm">
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button size="sm">
                <Share className="h-4 w-4 mr-2" />
                Schedule Post
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}