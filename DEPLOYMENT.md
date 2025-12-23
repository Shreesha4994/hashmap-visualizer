# Deployment Guide - HashMap Visualizer

This guide will help you deploy your HashMap Visualizer to Render.com for **FREE FOREVER**.

## Prerequisites

- GitHub account (free)
- Email address
- **NO credit card required!**

## Step-by-Step Deployment

### Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and log in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Repository settings:
   - Name: `hashmap-visualizer` (or your preferred name)
   - Description: "Real-time In-Memory Key-Value Store Visualization"
   - Visibility: **Public** (required for free Render hosting)
   - ✅ Initialize with README: **NO** (we already have one)
4. Click **"Create repository"**

### Step 2: Push Your Code to GitHub

Open your terminal in the project directory and run these commands:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Create your first commit
git commit -m "Initial commit - HashMap Visualizer"

# Add your GitHub repository as remote
# Replace YOUR_USERNAME and YOUR_REPO_NAME with your actual values
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Example:**
If your GitHub username is `john` and repo name is `hashmap-visualizer`:
```bash
git remote add origin https://github.com/john/hashmap-visualizer.git
```

### Step 3: Deploy on Render

1. **Sign up for Render**
   - Go to [Render.com](https://render.com)
   - Click **"Get Started for Free"**
   - Sign up with GitHub (easiest) or email
   - **NO CREDIT CARD REQUIRED!**

2. **Create New Web Service**
   - Click **"New +"** button → **"Web Service"**
   - Connect your GitHub account (if not already connected)
   - Find and select your `hashmap-visualizer` repository

3. **Configure the Service**
   - **Name:** `hashmap-visualizer` (or your preferred name)
   - **Region:** Choose closest to you
   - **Branch:** `main`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `gunicorn --worker-class eventlet -w 1 --bind 0.0.0.0:$PORT backend.app:app`
   - **Instance Type:** **Free**

4. **Environment Variables (Optional)**
   - Click **"Advanced"**
   - Add if needed (none required for basic setup)

5. **Deploy!**
   - Click **"Create Web Service"**
   - Wait 3-5 minutes for deployment
   - Render will build and deploy your app

### Step 4: Access Your App

Once deployed, your app will be available at:
```
https://your-app-name.onrender.com
```

Example: `https://hashmap-visualizer.onrender.com`

## Important Notes

### Free Tier Limitations

✅ **What you get:**
- Forever free hosting
- 750 hours/month (enough for 1 always-running app)
- Automatic HTTPS
- Custom domain support

⚠️ **Limitations:**
- App sleeps after 15 minutes of inactivity
- Takes ~30 seconds to wake up on first visit
- Perfect for portfolio/demo projects!

### Keep Your App Awake (Optional)

To prevent sleeping, you can:
1. Use a free uptime monitoring service (like UptimeRobot)
2. Ping your app every 14 minutes
3. Upgrade to paid tier ($7/month for always-on)

## Troubleshooting

### Deployment Failed

**Check build logs:**
1. Go to your Render dashboard
2. Click on your service
3. Click "Logs" tab
4. Look for error messages

**Common issues:**
- Wrong Python version → Set to 3.11 in environment variables
- Missing dependencies → Check requirements.txt
- Port issues → Ensure app uses `$PORT` environment variable

### App Not Loading

1. Check Render dashboard for service status
2. View logs for errors
3. Ensure WebSocket is connecting (check browser console)

### Updates Not Showing

1. Make changes locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update description"
   git push
   ```
3. Render auto-deploys from GitHub (takes 2-3 minutes)

## Updating Your App

Whenever you make changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

Render will automatically detect the push and redeploy (takes ~3 minutes).

## Custom Domain (Optional)

1. Go to Render dashboard → Your service
2. Click "Settings"
3. Scroll to "Custom Domain"
4. Add your domain and follow DNS instructions

## Support

- **Render Docs:** https://render.com/docs
- **GitHub Issues:** Create issues in your repository
- **Community:** Render Community Forum

## Your App is Now Live! 🎉

Share your link:
```
https://your-app-name.onrender.com
```

**Features:**
- ✅ Free forever
- ✅ HTTPS included
- ✅ Auto-deploys from GitHub
- ✅ Professional hosting
- ✅ No credit card required

Enjoy your deployed HashMap Visualizer!
