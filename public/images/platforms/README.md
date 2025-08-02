# Social Media Platform Logos

This folder contains the official logos for social media platforms used throughout the application.

## Folder Structure

```
platforms/
├── facebook/
│   ├── facebook-icon.svg
│   ├── facebook-icon.png
│   └── facebook-logo.png
├── instagram/
│   ├── instagram-icon.svg
│   ├── instagram-icon.png
│   └── instagram-logo.png
├── linkedin/
│   ├── linkedin-icon.svg
│   ├── linkedin-icon.png
│   └── linkedin-logo.png
├── twitter/
│   ├── twitter-icon.svg
│   ├── twitter-icon.png
│   └── twitter-logo.png
└── README.md
```

## File Naming Convention

- `{platform}-icon.svg` - Small icon version (16x16, 24x24 pixels) in SVG format
- `{platform}-icon.png` - Small icon version (16x16, 24x24 pixels) in PNG format  
- `{platform}-logo.png` - Full logo version for larger displays

## Usage in Components

Import and use the logos like this:

```tsx
import Image from 'next/image';

// For small icons in dropdowns
<Image 
  src="/images/platforms/facebook/facebook-icon.svg" 
  alt="Facebook" 
  width={16} 
  height={16} 
/>

// For larger displays
<Image 
  src="/images/platforms/facebook/facebook-logo.png" 
  alt="Facebook" 
  width={100} 
  height={100} 
/>
```

## Logo Sources

Download official logos from:
- **Facebook**: [Facebook Brand Resources](https://about.meta.com/brand/resources/meta/logo/)
- **Instagram**: [Instagram Brand Resources](https://about.meta.com/brand/resources/instagram/instagram-brand/)
- **LinkedIn**: [LinkedIn Brand Guidelines](https://brand.linkedin.com/downloads)
- **Twitter/X**: [X Brand Guidelines](https://about.x.com/en/who-we-are/brand-toolkit)

## Guidelines

1. Always use official logos from the platform's brand guidelines
2. Respect each platform's brand guidelines and usage requirements
3. Use SVG format when possible for scalability
4. Keep file sizes optimized for web use
5. Use consistent naming convention across all platforms