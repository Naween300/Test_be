export const config = {
  app: {
    name: process.env.NEXT_PUBLIC_APP_NAME || 'BissWise',
    description: process.env.NEXT_PUBLIC_APP_DESCRIPTION || 'AI-Powered Content Generation',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://bisswise.com',
    apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
  },
  database: {
    url: process.env.DATABASE_URL || 'postgresql://username:password@localhost:5432/bisswise',
  },
} as const; 