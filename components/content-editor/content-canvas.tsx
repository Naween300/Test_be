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
  companyData?: any;
  onElementSelect?: (elementType: 'text' | 'image') => void;
}

export function ContentCanvas({ content, onContentUpdate, isLoading, companyData, onElementSelect }: ContentCanvasProps) {
  const [isEditingCaption, setIsEditingCaption] = useState(false);
  const [selectedElement, setSelectedElement] = useState<'text' | 'image' | null>(null);
  const [isEditingHashtags, setIsEditingHashtags] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [zoomLevel, setZoomLevel] = useState(100); // Start at 100% instead of auto-fit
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
    setSelectedElement(null);
  };

  // Center selected element in the canvas view
  const centerElementInView = useCallback((elementType: 'text' | 'image') => {
    if (!canvasRef.current || !contentRef.current) {
      console.log('Canvas or content ref not available');
      return;
    }
    
    console.log('=== CENTERING DEBUG ===');
    console.log('Centering element:', elementType);
    console.log('Current zoom level:', zoomLevel);
    console.log('Current pan offset:', panOffset);
    
    const canvas = canvasRef.current;
    const content = contentRef.current;
    
    // Find the specific element within the content
    let targetElement: HTMLElement | null = null;
    
    if (elementType === 'text') {
      targetElement = content.querySelector('[data-element="caption"]') as HTMLElement;
      console.log('Text - Found caption element:', targetElement);
      if (!targetElement) {
        console.log('Text - Trying alternative selectors...');
        targetElement = content.querySelector('.p-4.bg-card') as HTMLElement;
        console.log('Text - Alternative selector result:', targetElement);
      }
    } else if (elementType === 'image') {
      targetElement = content.querySelector('[data-element="image"]') as HTMLElement;
      console.log('Image - Found image element:', targetElement);
      if (!targetElement) {
        console.log('Image - Trying alternative selectors...');
        targetElement = content.querySelector('img') as HTMLElement;
        if (!targetElement) {
          targetElement = content.querySelector('[class*="aspect-"]') as HTMLElement;
        }
        console.log('Image - Alternative selector result:', targetElement);
      }
    }
    
    if (!targetElement) {
      console.log('ERROR: Target element not found for', elementType);
      return;
    }
    
    // Get canvas dimensions and center
    const canvasRect = canvas.getBoundingClientRect();
    const canvasCenterX = canvasRect.width / 2;
    const canvasCenterY = canvasRect.height / 2;
    
    console.log('Canvas center:', canvasCenterX, canvasCenterY);
    console.log('Canvas dimensions:', canvasRect.width, 'x', canvasRect.height);
    
    // Get target element position
    const targetRect = targetElement.getBoundingClientRect();
    console.log('Target element dimensions:', targetRect.width, 'x', targetRect.height);
    console.log('Target element position:', targetRect.left, targetRect.top);
    
    // Calculate current center of target element relative to canvas viewport
    const currentTargetCenterX = (targetRect.left + targetRect.width / 2) - canvasRect.left;
    const currentTargetCenterY = (targetRect.top + targetRect.height / 2) - canvasRect.top;
    
    console.log('Current target center (canvas relative):', currentTargetCenterX, currentTargetCenterY);
    
    // Calculate how much we need to move to center the element
    const moveX = canvasCenterX - currentTargetCenterX;
    const moveY = canvasCenterY - currentTargetCenterY;
    
    console.log('Movement needed:', moveX, moveY);
    console.log('Current pan offset before:', panOffset);
    
    // Apply the movement to current pan offset
    const newPanOffset = {
      x: panOffset.x + moveX,
      y: panOffset.y + moveY
    };
    
    console.log('New pan offset after:', newPanOffset);
    console.log('=== END CENTERING DEBUG ===');
    
    // CRITICAL: Set auto-fitted to false BEFORE updating pan offset to prevent conflicts
    setIsAutoFitted(false);
    setPanOffset(newPanOffset);
  }, [panOffset, zoomLevel]);

  const handleTextClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Text clicked, setting states...');
    
    // Disable auto-fit immediately to prevent conflicts
    setIsAutoFitted(false);
    setIsEditingCaption(true);
    setSelectedElement('text');
    onElementSelect?.('text');
    
    // Use requestAnimationFrame for more reliable DOM updates
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        console.log('Attempting to center text element...');
        centerElementInView('text');
      });
    });
  }, [centerElementInView, onElementSelect]);

  const handleImageClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('Image clicked, setting states...');
    
    // Disable auto-fit immediately to prevent conflicts
    setIsAutoFitted(false);
    setSelectedElement('image');
    onElementSelect?.('image');
    
    // Use requestAnimationFrame for more reliable DOM updates
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        console.log('Attempting to center image element...');
        centerElementInView('image');
      });
    });
  }, [centerElementInView, onElementSelect]);

  // Get company name from company data
  const getCompanyName = () => {
    // Only log if company data is available to reduce noise
    if (companyData) {
      console.log('=== COMPANY DATA DEBUG ===');
      console.log('Full company data:', JSON.stringify(companyData, null, 2));
      console.log('Company data keys:', companyData ? Object.keys(companyData) : 'No company data');
    }
    
    // If no company data at all, return fallback early
    if (!companyData) {
      return 'Your Company';
    }
    
    // Handle different API response structures
    let actualCompanyData = companyData;
    
    // Check if it's wrapped in a 'data' property
    if (companyData?.data) {
      actualCompanyData = companyData.data;
      console.log('Using companyData.data:', JSON.stringify(actualCompanyData, null, 2));
    }
    
    // Check if it's wrapped in a 'success' response
    if (companyData?.success && companyData?.data) {
      actualCompanyData = companyData.data;
      console.log('Using success response data:', JSON.stringify(actualCompanyData, null, 2));
    }
    
    console.log('Actual company data:', JSON.stringify(actualCompanyData, null, 2));
    console.log('Actual company data keys:', actualCompanyData ? Object.keys(actualCompanyData) : 'No actual company data');
    
    // Try multiple possible field names - FIXED to check nested company object
    const possibleNames = [
      actualCompanyData?.name,
      actualCompanyData?.business_name,
      actualCompanyData?.businessName,
      actualCompanyData?.company_name,
      // Check nested company object (the actual structure from API)
      actualCompanyData?.company?.name,
      actualCompanyData?.company?.business_name,
      actualCompanyData?.company?.businessName,
      actualCompanyData?.company?.onboarding_data?.businessClassification?.businessName,
      // Check onboarding data directly
      actualCompanyData?.onboarding_data?.businessName,
      actualCompanyData?.onboarding_data?.business_name,
      actualCompanyData?.onboarding_data?.businessClassification?.businessName,
      actualCompanyData?.onboarding_data?.step1?.businessName
    ];
    
    console.log('Possible names found:', possibleNames);
    
    for (const name of possibleNames) {
      if (name && typeof name === 'string' && name.trim() !== '') {
        console.log('Using company name:', name);
        return name;
      }
    }
    
    console.log('No valid company name found, using fallback');
    return 'Your Company';
  };

  // Get company initials for avatar
  const getCompanyInitials = () => {
    const name = getCompanyName();
    return name.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase();
  };

  // Auto-resize textarea when entering edit mode
  useEffect(() => {
    if (isEditingCaption && textareaRef.current) {
      const textarea = textareaRef.current;
      setTimeout(() => {
        textarea.focus();
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 300) + 'px';
      }, 100);
    }
  }, [isEditingCaption]);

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

  // Auto-fit COMPLETELY DISABLED to prevent zoom conflicts
  // useEffect(() => {
  //   // Only auto-fit if no manual interactions have occurred and content hasn't been centered
  //   if (!isAutoFitted && selectedElement === null && !isEditingCaption) {
  //     const timeoutId = setTimeout(() => {
  //       if (!isAutoFitted && selectedElement === null && !isEditingCaption) {
  //         autoFitContent();
  //       }
  //     }, 100);
      
  //     return () => {
  //       clearTimeout(timeoutId);
  //     };
  //   }
  // }, [autoFitContent, isAutoFitted, selectedElement, isEditingCaption]);

  // Mouse wheel zoom - reduced sensitivity
  const handleWheel = useCallback((e: WheelEvent) => {
    if (!canvasRef.current?.contains(e.target as Node)) return;
    
    // Check if in focus mode (editing or element selected)
    const isInFocusMode = isEditingCaption || selectedElement !== null;
    
    // Disable zoom when in focus mode - STRICT ENFORCEMENT
    if (isInFocusMode) {
      e.preventDefault();
      console.log('Zoom disabled - in focus mode');
      return;
    }
    
    e.preventDefault();
    const delta = e.deltaY;
    // Much reduced sensitivity: very small zoom increments for better control
    const zoomFactor = delta > 0 ? 0.98 : 1.02; // Changed from 0.95/1.05 to 0.98/1.02 for less sensitivity
    const newZoom = Math.max(50, Math.min(200, zoomLevel * zoomFactor));
    
    console.log('Zoom changing from', zoomLevel, 'to', newZoom);
    setIsAutoFitted(false); // Disable auto-fit before zoom change
    setZoomLevel(newZoom);
  }, [zoomLevel, isEditingCaption, selectedElement]);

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

  // Mouse drag to pan - disabled when in focus mode
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left mouse button
    
    // Check if in focus mode (editing or element selected)
    const isInFocusMode = isEditingCaption || selectedElement !== null;
    
    // Disable dragging when in focus mode - STRICT ENFORCEMENT
    if (isInFocusMode) {
      console.log('Pan disabled - in focus mode');
      // Allow deselection when clicking on canvas background or other non-interactive areas
      const target = e.target as HTMLElement;
      const isCanvasBackground = target === e.currentTarget;
      const isNonInteractiveArea = !target.closest('[data-element]') && !target.closest('textarea') && !target.closest('button');
      
      if (isCanvasBackground || isNonInteractiveArea) {
        console.log('Deselecting element - clicked on background');
        setSelectedElement(null);
        setIsEditingCaption(false);
        // Don't auto-fit on exit to prevent position jumping
      }
      return;
    }
    
    console.log('Starting pan drag');
    setIsAutoFitted(false); // Disable auto-fit before starting drag
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  }, [panOffset, isEditingCaption, selectedElement]);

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
    // Check if in focus mode (editing or element selected)
    const isInFocusMode = isEditingCaption || selectedElement !== null;
    // Disable reset when in focus mode
    if (isInFocusMode) return;
    
    // Force exit focus mode first
    setSelectedElement(null);
    setIsEditingCaption(false);
    
    // Manual reset to 100% zoom and center position instead of auto-fit
    setZoomLevel(100);
    setPanOffset({ x: 0, y: 0 });
    setIsAutoFitted(true); // Mark as fitted to prevent future auto-fits
  };

  const handleZoomIn = () => {
    // Check if in focus mode (editing or element selected)
    const isInFocusMode = isEditingCaption || selectedElement !== null;
    // Disable zoom controls when in focus mode
    if (isInFocusMode) return;
    const newZoom = Math.min(200, zoomLevel + 10);
    setZoomLevel(newZoom);
    setIsAutoFitted(false);
  };

  const handleZoomOut = () => {
    // Check if in focus mode (editing or element selected)
    const isInFocusMode = isEditingCaption || selectedElement !== null;
    // Disable zoom controls when in focus mode
    if (isInFocusMode) return;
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

  // Check if canvas is in locked focus state (editing or element selected)
  const isInFocusMode = isEditingCaption || selectedElement !== null;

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
            disabled={zoomLevel <= 50 || isInFocusMode}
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
            disabled={zoomLevel >= 200 || isInFocusMode}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={resetView}
            title="Fit to screen"
            disabled={isInFocusMode}
          >
            <RotateCw className="h-4 w-4 mr-1" />
            Fit
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isInFocusMode ? (
            <>
              <span className="text-primary font-medium">📝 Focus Mode</span>
              <span>Click outside to unlock</span>
            </>
          ) : (
            <>
              <Move className="h-3 w-3" />
              <span>Drag to pan • Scroll to zoom</span>
            </>
          )}
        </div>
      </div>

      <div 
        ref={canvasRef}
        className={`flex-1 overflow-hidden relative ${isInFocusMode ? 'cursor-default' : 'cursor-move'}`}
        onMouseDown={handleMouseDown}
        style={{ cursor: isInFocusMode ? 'default' : (isDragging ? 'grabbing' : 'grab') }}
      >
        <div 
          className="absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out"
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
                    {getCompanyInitials()}
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground">{getCompanyName()}</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>
              </div>

              {/* Caption Section First (Facebook Style) */}
              <div className="p-4 bg-card" data-element="caption">
                {isEditingCaption ? (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">
                        Caption & Hashtags
                      </label>
                      <Textarea
                        ref={textareaRef}
                        value={getFullCaption()}
                        onChange={(e) => {
                          onContentUpdate({ caption: e.target.value });
                          // Auto-resize functionality
                          const target = e.target as HTMLTextAreaElement;
                          target.style.height = 'auto';
                          target.style.height = Math.min(target.scrollHeight, 300) + 'px';
                        }}
                        placeholder="Write your caption and add hashtags like #business #marketing..."
                        className="resize-none text-sm focus:ring-2 focus:ring-primary/20 transition-all min-h-[120px] max-h-[300px] overflow-y-auto"
                        style={{ height: 'auto', minHeight: '120px' }}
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
                        onClick={() => {
                          setIsEditingCaption(false);
                          setSelectedElement(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div 
                    className={`cursor-pointer hover:bg-muted/30 p-3 rounded-lg -m-3 transition-all duration-200 border-2 ${
                      selectedElement === 'text' ? 'border-primary/50 bg-primary/10' : 'border-transparent hover:border-primary/20'
                    }`}
                    onClick={handleTextClick}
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
              <div data-element="image">
                {content.image_url ? (
                  <div 
                    className={`w-full ${getPlatformDimensions()} relative overflow-hidden cursor-pointer transition-all duration-200 border-2 ${
                      selectedElement === 'image' ? 'border-primary/50' : 'border-transparent hover:border-primary/20'
                    }`}
                    onClick={handleImageClick}
                  >
                    <img 
                      src={content.image_url} 
                      alt={content.image_description || 'Generated content'}
                      className="w-full h-full object-cover"
                      onLoad={() => console.log('✅ Image loaded successfully:', content.image_url?.substring(0, 100))}
                      onError={(e) => {
                        console.error('❌ Image failed to load:', content.image_url?.substring(0, 100));
                        console.error('Image URL type:', typeof content.image_url);
                        console.error('Image URL length:', content.image_url?.length);
                        console.error('Full error:', e);
                      }}
                    />
                    {/* Debug info */}
                    <div className="absolute top-2 left-2 bg-black/70 text-white text-xs p-1 rounded">
                      {content.image_url ? 
                        `IMG: ${content.image_url.substring(0, 20)}...` : 
                        'No image URL'
                      }
                    </div>
                  </div>
                ) : (
                  <div 
                    className={`w-full ${getPlatformDimensions()} bg-gradient-to-br from-muted/30 to-muted/60 flex items-center justify-center cursor-pointer transition-all duration-200 border-2 ${
                      selectedElement === 'image' ? 'border-primary/50 bg-primary/10' : 'border-transparent hover:border-primary/20'
                    }`}
                    onClick={handleImageClick}
                  >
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
              </div>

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