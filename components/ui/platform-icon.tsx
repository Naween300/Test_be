'use client';

import Image from 'next/image';
import { useState } from 'react';

interface PlatformIconProps {
  platform: string;
  size?: number;
  className?: string;
}

export function PlatformIcon({ platform, size = 16, className = '' }: PlatformIconProps) {
  const [imageError, setImageError] = useState(false);

  // Fallback icons if images aren't available yet
  const fallbackIcons = {
    facebook: '📘',
    instagram: '📸', 
    linkedin: '💼',
    twitter: '🐦'
  };

  const iconPath = `/images/platforms/${platform}/${platform}-icon.svg`;

  if (imageError) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
        <span className="text-sm">
          {fallbackIcons[platform as keyof typeof fallbackIcons] || '🌐'}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <Image
        src={iconPath}
        alt={`${platform} icon`}
        width={size}
        height={size}
        className="object-contain"
        onError={() => setImageError(true)}
      />
    </div>
  );
}