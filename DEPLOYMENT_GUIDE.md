# 🚀 LUVIONX 7+ - Deployment Guide

---

## 📍 Local Ishlatish

### 1. **Development Mode (Dev Server)**
```bash
npm install
npm run dev
```
- URL: http://localhost:5173
- Auto-refresh: ✅ Enabled
- Hot Module Replacement (HMR): ✅ Enabled

---

## 🏗️ Production Build

### 1. **Build Qilish**
```bash
npm run build
```
- Output: `dist/index.html` (Single HTML file)
- Size: ~700 KB (gzipped: ~205 KB)
- Optimized: ✅ Minified + Code-split

### 2. **Build Natijasini Test Qilish**
```bash
npm run preview
```
- URL: http://localhost:4173
- Production build ko'rinishi

---

## ☁️ Cloud Deployment

### **1️⃣ Vercel (Recommended)**

#### Setup:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

#### `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

**Pros:**
- ✅ Free tier mavjud
- ✅ Automatic deployments
- ✅ Edge functions
- ✅ Built-in analytics

---

### **2️⃣ Netlify**

#### Setup:
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

#### `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[dev]
  framework = "vite"
  port = 3000
```

**Pros:**
- ✅ Unlimited deployments
- ✅ Form handling
- ✅ Functions
- ✅ Identity

---

### **3️⃣ GitHub Pages**

#### Setup:
```bash
# 1. Build
npm run build

# 2. Deploy dist folder to gh-pages branch
npx gh-pages -d dist
```

#### `package.json`:
```json
{
  "homepage": "https://yourusername.github.io/luvionx7",
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

---

### **4️⃣ Docker & Self-Hosted**

#### `Dockerfile`:
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve stage
FROM node:18-alpine
RUN npm install -g serve
COPY --from=builder /app/dist /app/dist
WORKDIR /app
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

#### `docker-compose.yml`:
```yaml
version: '3.8'
services:
  luvionx:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    restart: always
```

#### Deploy:
```bash
docker build -t luvionx7 .
docker run -p 3000:3000 luvionx7
```

---

### **5️⃣ AWS**

#### S3 + CloudFront:
```bash
# 1. Build
npm run build

# 2. Create S3 bucket
aws s3 mb s3://luvionx7-app

# 3. Upload dist
aws s3 sync dist/ s3://luvionx7-app/

# 4. Create CloudFront distribution
# (Using AWS Console)
```

#### EC2 (Server):
```bash
# SSH into EC2
ssh -i your-key.pem ec2-user@your-instance

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install nodejs

# Clone repo
git clone https://github.com/yourusername/luvionx7.git
cd luvionx7

# Build
npm install
npm run build

# Serve with Nginx
sudo apt install nginx
# Configure nginx.conf to serve dist/
```

---

### **6️⃣ Azure Static Web Apps**

#### Setup:
```bash
# Install Azure CLI
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Login
az login

# Deploy
az staticwebapp create --name luvionx7 --source . --location centralus
```

---

## 🔧 Environment Variables

### `.env` (Local):
```env
VITE_API_URL=http://localhost:3001
VITE_APP_NAME=LUVIONX 7+
VITE_APP_VERSION=7.1.0
```

### `.env.production` (Production):
```env
VITE_API_URL=https://api.luvionx7.com
VITE_APP_NAME=LUVIONX 7+ Production
VITE_APP_VERSION=7.1.0
```

### React da ishlatish:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

---

## 📊 Performance Optimization

### 1. **Code Splitting**
- ✅ Route-based: React Router lazy loading
- ✅ Component-based: Suspense + lazy()

### 2. **Lazy Loading**
```typescript
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
```

### 3. **Image Optimization**
- WebP format
- Responsive images
- Lazy loading attribute

### 4. **CSS/JS Minification**
- ✅ Vite automatic qiladi

### 5. **Caching Strategy**
```javascript
// Service Worker (optional)
// Cache assets for 30 days
```

---

## 🔐 Security Checklist

- [ ] HTTPS enabled
- [ ] CORS configured
- [ ] Security headers set
  ```
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  X-XSS-Protection: 1; mode=block
  ```
- [ ] CSRF protection
- [ ] Input validation
- [ ] SQL injection prevention (Backend)
- [ ] Rate limiting (Backend)
- [ ] Session timeout
- [ ] Secrets not exposed in frontend

---

## 📈 Monitoring & Analytics

### Google Analytics:
```bash
npm install react-ga4
```

```typescript
import GA from 'react-ga4';
GA.initialize('GA_MEASUREMENT_ID');
GA.send("pageview");
```

### Sentry (Error Tracking):
```bash
npm install @sentry/react
```

```typescript
import * as Sentry from "@sentry/react";
Sentry.init({ dsn: 'YOUR_SENTRY_DSN' });
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions (`.github/workflows/deploy.yml`):
```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        run: npm i -g vercel && vercel --prod
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
```

---

## 📞 Troubleshooting

### Build fails:
```bash
# Clear cache
rm -rf node_modules dist
npm install
npm run build
```

### Port already in use:
```bash
# Change port
npm run dev -- --port 3001
```

### CORS errors:
```
Frontend → API CORS headers kerak bo'ladi
Backend: app.use(cors({ origin: 'http://localhost:5173' }))
```

---

## 🎯 Recommended Deployment

**Small Projects:**
- ✅ Vercel yoki Netlify

**Medium Projects:**
- ✅ AWS S3 + CloudFront

**Large Projects:**
- ✅ Docker + Kubernetes
- ✅ AWS ECS
- ✅ Google Cloud Run

---

## 📝 Domain & SSL

### Domain qo'shish (GoDaddy, Namecheap, etc.):
1. DNS records o'zgartirish
2. CNAME yoki A record qo'shish
3. SSL sertifikat o'rnatish (Let's Encrypt - free)

### SSL Auto-Renewal:
- ✅ Vercel/Netlify automatic qiladi
- ✅ Docker uchun certbot ishlatish

---

## 🚀 Launch Checklist

- [ ] Build successful
- [ ] No console errors
- [ ] All pages accessible
- [ ] Responsive design tested
- [ ] Performance optimized
- [ ] Security configured
- [ ] Analytics enabled
- [ ] Backup strategy
- [ ] Monitoring set up
- [ ] Documentation complete

---

**Deployment muvaffaqiyatli bo'lsin!** 🎉
