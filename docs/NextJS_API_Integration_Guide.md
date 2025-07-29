# Next.js Integration Guide for BissWise FastAPI Backend

## Overview
This guide provides a comprehensive walkthrough for integrating your newly stabilized FastAPI backend APIs with a Next.js frontend. It covers authentication, company profile creation, and how to use existing user and company data to interact with the API for advanced features (e.g., strategy selector, content mix, posts) after the company profile is created.

---

## 1. Prerequisites
- **Next.js** project set up (TypeScript recommended)
- **Axios** or **fetch** for API calls
- User has completed onboarding and company profile is created (company ID available)
- API base URL (e.g., `http://localhost:8000/api/v1`)
- Auth token available (from Clerk or your auth provider)

---

## 2. Authentication & Token Handling
- Store the JWT token (from login/register) securely (e.g., in HttpOnly cookies or localStorage for dev)
- Attach the token to the `Authorization` header for all protected API requests:

```ts
const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json',
};
```

---

## 3. Fetching User & Company Data
After onboarding, fetch the user's company profile:

```ts
import axios from 'axios';

async function getCompanyProfile(companyId: string, token: string) {
  const res = await axios.get(`${API_BASE_URL}/companies/${companyId}`, { headers });
  return res.data.data.company;
}
```

---

## 4. Using the Strategy Selector API
### Select a Strategy
```ts
async function selectStrategy(companyId: string, onboardingData: any, token: string) {
  const res = await axios.post(
    `${API_BASE_URL}/strategy/select`,
    { company_id: companyId, ...onboardingData },
    { headers }
  );
  return res.data.data.strategy;
}
```

### Get Strategy Templates
```ts
async function getStrategyTemplates(token: string) {
  const res = await axios.get(`${API_BASE_URL}/strategy/templates`, { headers });
  return res.data.data.templates;
}
```

---

## 5. Working with Posts
### List Posts for a Company
```ts
async function listPosts(companyId: string, token: string) {
  const res = await axios.get(`${API_BASE_URL}/posts`, {
    headers,
    params: { companyId, page: 1, limit: 20 },
  });
  return res.data.data.items;
}
```

### Create a Post
```ts
async function createPost(companyId: string, postData: any, token: string) {
  const res = await axios.post(
    `${API_BASE_URL}/posts/`,
    { company_id: companyId, ...postData },
    { headers }
  );
  return res.data.data.post;
}
```

---

## 6. Example: React Hook for Authenticated API Calls
```ts
import { useState, useEffect } from 'react';
import axios from 'axios';

export function useCompanyData(companyId: string, token: string) {
  const [company, setCompany] = useState(null);
  useEffect(() => {
    if (companyId && token) {
      getCompanyProfile(companyId, token).then(setCompany);
    }
  }, [companyId, token]);
  return company;
}
```

---

## 7. Error Handling
- Use `try/catch` blocks around API calls
- Handle 401/403 by redirecting to login or showing an auth error
- Handle 404 for missing company/profile gracefully

---

## 8. Advanced: Content Mix & Templates
- Fetch content mix or templates for a company using similar API patterns as above
- Use results to drive UI/UX for campaign planning, content suggestions, etc.

---

## 9. Security & Production Notes
- Always validate tokens server-side (middleware in Next.js API routes)
- Never expose secrets or tokens in client-side code
- Use HTTPS in production

---

## 10. References
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [Next.js Docs](https://nextjs.org/docs)
- [Axios Docs](https://axios-http.com/)

---

**This guide is tailored for your stabilized BissWise API and Next.js frontend. Adapt the code snippets as needed for your specific UI and user flows.**
