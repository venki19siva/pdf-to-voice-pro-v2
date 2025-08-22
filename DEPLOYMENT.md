# 🚀 PDF-to-Voice Pro v2 - Deployment Guide

This guide will help you deploy your PDF-to-Voice application to free hosting platforms.

## 📋 Prerequisites

1. **GitHub Account** - [github.com](https://github.com)
2. **Node.js** - Version 18 or higher
3. **Git** - For version control

## 🎯 Recommended Free Hosting Platforms

### 1. **Render** (Best for Node.js apps)
- **Free Tier**: 750 hours/month
- **Auto-deploy**: Yes
- **Custom domains**: Yes
- **SSL**: Free

### 2. **Railway**
- **Free Tier**: $5 credit/month
- **Auto-deploy**: Yes
- **Custom domains**: Yes
- **SSL**: Free

### 3. **Vercel**
- **Free Tier**: Unlimited
- **Auto-deploy**: Yes
- **Custom domains**: Yes
- **SSL**: Free

### 4. **Netlify**
- **Free Tier**: Unlimited
- **Auto-deploy**: Yes
- **Custom domains**: Yes
- **SSL**: Free

## 🛠️ Step-by-Step Deployment

### Step 1: Prepare Your Code

1. **Initialize Git** (if not already done):
```bash
cd pdf-to-voice-pro-v2
git init
git add .
git commit -m "Initial commit"
```

2. **Create GitHub Repository**:
   - Go to [github.com](https://github.com)
   - Click "New repository"
   - Name it: `pdf-to-voice-pro-v2`
   - Make it public
   - Don't initialize with README (we already have one)

3. **Push to GitHub**:
```bash
git remote add origin https://github.com/YOUR_USERNAME/pdf-to-voice-pro-v2.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Render (Recommended)

1. **Sign up** at [render.com](https://render.com)

2. **Create New Web Service**:
   - Click "New Web Service"
   - Connect your GitHub repository
   - Select `pdf-to-voice-pro-v2`

3. **Configure Service**:
   - **Name**: `pdf-to-voice-pro-v2`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: Leave empty

4. **Deploy**:
   - Click "Create Web Service"
   - Wait for deployment (2-3 minutes)

5. **Your app will be live at**: `https://your-app-name.onrender.com`

### Step 3: Deploy to Railway (Alternative)

1. **Sign up** at [railway.app](https://railway.app)

2. **Deploy from GitHub**:
   - Click "Deploy from GitHub repo"
   - Select your repository
   - Railway will auto-detect it's a Node.js app

3. **Configure**:
   - Set root directory to `/` (root)
   - Railway will use the `start` script from package.json

4. **Your app will be live at**: `https://your-app-name.railway.app`

### Step 4: Deploy to Vercel (Alternative)

1. **Sign up** at [vercel.com](https://vercel.com)

2. **Import Project**:
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect the project

3. **Configure**:
   - Framework Preset: `Node.js`
   - Root Directory: `/`
   - Build Command: `npm install`
   - Output Directory: Leave empty

4. **Deploy**:
   - Click "Deploy"
   - Your app will be live in minutes

## 🔧 Environment Variables (Optional)

For production, you might want to set these environment variables:

- `PORT` - Server port (auto-set by hosting platforms)
- `NODE_ENV` - Set to `production`

## 📁 Project Structure

```
pdf-to-voice-pro-v2/
├── server.js          # Express server
├── package.json       # Dependencies & scripts
├── public/            # Frontend files
│   ├── index.html     # Main HTML
│   ├── app.js         # Frontend JavaScript
│   ├── styles.css     # Styling
│   └── assets/        # Static assets
├── tmp/               # Temporary files (auto-created)
└── node_modules/      # Dependencies (auto-created)
```

## 🌐 API Endpoints

Your deployed app will have these endpoints:

- `GET /` - Main application
- `POST /api/extract-text` - Extract text from PDF
- `POST /api/translate` - Translate text
- `POST /api/tts` - Text-to-speech conversion

## 🚨 Troubleshooting

### Common Issues:

1. **Build fails**:
   - Check Node.js version (needs 18+)
   - Verify all dependencies are in package.json

2. **App doesn't start**:
   - Check the start command in package.json
   - Verify PORT environment variable

3. **File upload issues**:
   - Check file size limits (25MB max)
   - Verify PDF file format

4. **CORS errors**:
   - CORS is already configured in server.js

### Getting Help:

- Check the hosting platform's logs
- Verify your code works locally first
- Check the platform's documentation

## 🎉 Success!

Once deployed, your PDF-to-Voice application will be:
- ✅ Accessible worldwide
- ✅ Free to host
- ✅ Auto-updating when you push to GitHub
- ✅ SSL secured
- ✅ Ready for production use

## 🔄 Updates

To update your deployed app:
1. Make changes to your code
2. Commit and push to GitHub
3. Your hosting platform will auto-deploy the changes

---

**Need help?** Check the hosting platform's documentation or create an issue in your GitHub repository.
