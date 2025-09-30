# Deployment Guide

Complete guide for deploying the Ideas Platform application.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Production Build](#production-build)
- [Deployment Options](#deployment-options)
- [Environment Configuration](#environment-configuration)
- [Backend Integration](#backend-integration)
- [Database Setup](#database-setup)
- [Security Checklist](#security-checklist)

---

## Prerequisites

### Required Software
- Node.js 18+ or 20+
- npm 9+ or yarn 1.22+
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Optional
- Git for version control
- VS Code or preferred IDE

---

## Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or another port if 5173 is in use).

### 3. Access the Application
- Open browser to `http://localhost:5173`
- Login with default admin: `admin@example.com` / `admin123`
- Or register a new account

### 4. Development Features
- Hot Module Replacement (HMR)
- Fast refresh on file changes
- TypeScript type checking
- ESLint for code quality

---

## Production Build

### 1. Build the Application
```bash
npm run build
```

This creates an optimized production build in the `dist` directory.

### 2. Preview Production Build
```bash
npm run preview
```

### 3. Build Output
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── [images]
└── [other static assets]
```

---

## Deployment Options

### Option 1: Vercel (Recommended)

#### Using Vercel CLI
```bash
npm install -g vercel
vercel
```

#### Using GitHub Integration
1. Push code to GitHub
2. Import repository in Vercel
3. Deploy automatically on push

**Configuration:**
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

---

### Option 2: Netlify

#### Using Netlify CLI
```bash
npm install -g netlify-cli
netlify deploy --prod
```

#### Using GitHub Integration
1. Connect repository to Netlify
2. Configure build settings
3. Deploy

**Configuration:**
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### Option 3: GitHub Pages

#### 1. Update `vite.config.ts`
```typescript
export default defineConfig({
  base: '/your-repo-name/',
  // ... other config
});
```

#### 2. Deploy Script
```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

#### 3. Install gh-pages
```bash
npm install --save-dev gh-pages
```

#### 4. Deploy
```bash
npm run deploy
```

---

### Option 4: AWS S3 + CloudFront

#### 1. Build Application
```bash
npm run build
```

#### 2. Create S3 Bucket
```bash
aws s3 mb s3://your-bucket-name
```

#### 3. Upload Build
```bash
aws s3 sync dist/ s3://your-bucket-name
```

#### 4. Configure CloudFront
- Create distribution
- Set S3 bucket as origin
- Configure error pages (redirect 404 to index.html)

---

### Option 5: Docker

#### Dockerfile
```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

#### Build and Run
```bash
docker build -t ideas-platform .
docker run -p 80:80 ideas-platform
```

---

### Option 6: Traditional Web Server

#### Apache (.htaccess)
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

#### Nginx (nginx.conf)
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/ideas-platform;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## Environment Configuration

### Environment Variables

Create `.env` file for different environments:

#### Development (.env.development)
```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=Ideas Platform (Dev)
VITE_ENABLE_DEBUG=true
```

#### Production (.env.production)
```env
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME=Ideas Platform
VITE_ENABLE_DEBUG=false
```

### Accessing Environment Variables
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
const appName = import.meta.env.VITE_APP_NAME;
```

---

## Backend Integration

### Current State
The application uses **localStorage** for data persistence. This is suitable for:
- Demos and prototypes
- Local development
- Single-user applications

### Production Backend Requirements

#### 1. API Server Setup

**Recommended Stack:**
- Node.js + Express
- PostgreSQL or MongoDB
- JWT authentication
- RESTful or GraphQL API

#### 2. API Endpoints to Implement

```
POST   /api/auth/register      - Register user
POST   /api/auth/login         - Login user
POST   /api/auth/logout        - Logout user
GET    /api/auth/me            - Get current user

GET    /api/ideas              - List ideas
POST   /api/ideas              - Create idea
PATCH  /api/ideas/:id          - Update idea
DELETE /api/ideas/:id          - Delete idea

GET    /api/teams              - List teams
POST   /api/teams              - Create team
PATCH  /api/teams/:id          - Update team
DELETE /api/teams/:id          - Delete team
POST   /api/teams/:id/join     - Join team

GET    /api/admin/users        - List all users
PATCH  /api/admin/users/:id    - Update user
GET    /api/admin/teams/:id/ideas - Get team ideas
```

#### 3. Update API Client

Replace `lib/api.ts` to use real HTTP requests:

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

export const loginUser = async (email: string, password: string) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.response?.data?.message };
  }
};

// ... implement other endpoints
```

---

## Database Setup

### PostgreSQL Schema

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Teams table
CREATE TABLE teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ideas table
CREATE TABLE ideas (
  id SERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_team ON users(team_id);
CREATE INDEX idx_ideas_user ON ideas(user_id);
CREATE INDEX idx_teams_name ON teams(name);
```

### MongoDB Schema

```javascript
// User schema
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  isAdmin: { type: Boolean, default: false },
}, { timestamps: true });

// Team schema
const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Idea schema
const ideaSchema = new mongoose.Schema({
  content: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
}, { timestamps: true });
```

---

## Security Checklist

### Authentication
- [ ] Implement password hashing (bcrypt, argon2)
- [ ] Use JWT or secure sessions
- [ ] Implement token refresh
- [ ] Add rate limiting for login attempts
- [ ] Implement account lockout after failed attempts
- [ ] Add email verification
- [ ] Implement password reset flow
- [ ] Use secure password requirements

### API Security
- [ ] Validate all inputs server-side
- [ ] Sanitize user inputs
- [ ] Implement CORS properly
- [ ] Add CSRF protection
- [ ] Use HTTPS only in production
- [ ] Implement rate limiting
- [ ] Add request size limits
- [ ] Log security events

### Data Protection
- [ ] Never store passwords in plain text
- [ ] Encrypt sensitive data at rest
- [ ] Use environment variables for secrets
- [ ] Implement proper access controls
- [ ] Add audit logging
- [ ] Implement data backup
- [ ] Add data retention policies

### Frontend Security
- [ ] Sanitize all user-generated content
- [ ] Implement Content Security Policy (CSP)
- [ ] Prevent XSS attacks
- [ ] Validate inputs client-side (in addition to server)
- [ ] Use secure cookies
- [ ] Implement logout on all devices
- [ ] Add session timeout

### Infrastructure
- [ ] Use HTTPS with valid SSL certificate
- [ ] Keep dependencies updated
- [ ] Regular security audits
- [ ] Implement monitoring and alerting
- [ ] Use Web Application Firewall (WAF)
- [ ] Regular backups
- [ ] Disaster recovery plan

---

## Performance Optimization

### Build Optimization
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'ui': ['./src/components/ui'],
        }
      }
    },
    chunkSizeWarningLimit: 1000,
  }
});
```

### Code Splitting
```typescript
// Lazy load components
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));

// Use with Suspense
<Suspense fallback={<Loading />}>
  <AdminDashboard />
</Suspense>
```

### Caching Strategy
```nginx
# Nginx caching
location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

---

## Monitoring and Analytics

### Error Tracking
```typescript
// Sentry integration
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
});
```

### Analytics
```typescript
// Google Analytics
import ReactGA from 'react-ga4';

ReactGA.initialize(import.meta.env.VITE_GA_ID);
```

### Performance Monitoring
```typescript
// Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

---

## Continuous Integration/Deployment

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build
        env:
          VITE_API_URL: ${{ secrets.API_URL }}
          
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

---

## Troubleshooting

### Common Issues

#### 1. Blank Page After Deployment
**Cause:** Incorrect base path for assets  
**Solution:** Set correct `base` in `vite.config.ts`

#### 2. 404 on Refresh
**Cause:** Server not configured for SPA  
**Solution:** Configure server to redirect all routes to index.html

#### 3. Environment Variables Not Working
**Cause:** Variables must start with `VITE_`  
**Solution:** Rename variables: `VITE_API_URL` instead of `API_URL`

#### 4. CORS Errors
**Cause:** Backend not allowing frontend origin  
**Solution:** Configure CORS on backend API

#### 5. localStorage Data Loss
**Cause:** User cleared browser data  
**Solution:** Migrate to backend API for persistence

---

## Rollback Procedure

### Vercel
```bash
vercel rollback [deployment-url]
```

### Netlify
```bash
netlify rollback
```

### Manual Rollback
1. Checkout previous commit
2. Rebuild application
3. Redeploy

---

## Maintenance

### Regular Tasks
- Update dependencies monthly
- Security audit quarterly
- Performance review quarterly
- Backup verification monthly
- Log review weekly

### Dependency Updates
```bash
# Check for updates
npm outdated

# Update all dependencies
npm update

# Update major versions
npx npm-check-updates -u
npm install
```

---

## Support and Resources

### Documentation
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Vite Documentation](https://vitejs.dev)

### Community
- [Stack Overflow](https://stackoverflow.com/questions/tagged/reactjs)
- [React Discord](https://discord.gg/react)
- [GitHub Discussions](https://github.com/facebook/react/discussions)

---

## License and Legal

### Terms of Use
- Application is for demonstration purposes
- Not suitable for production without proper backend
- No warranty provided
- Use at your own risk

### Data Privacy
- Inform users about data collection
- Comply with GDPR, CCPA regulations
- Provide data export/deletion options
- Maintain privacy policy

---

**Last Updated:** January 2025  
**Version:** 1.0