# 🚀 RecipeExplorer - Deployment Guide

## Quick Deployment Steps

### Step 1: Create GitHub Repository (One-time setup)

1. Go to [GitHub.com](https://github.com) and sign in
2. Click **"+"** icon in the top right → **"New repository"**
3. Repository name: **`RecipeExplorer`**
4. Select **Public** (recommended for GitHub Pages)
5. Click **"Create repository"**

### Step 2: Push Code to GitHub

Run these commands in your terminal:

```bash
cd /Users/shubhamshinde/Desktop/RecipeExplorer

# The remote is already configured from initial setup
# If needed, add it manually:
# git remote add origin https://github.com/shindeshubham582/RecipeExplorer.git

# Push all commits
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Navigate to **Settings** → **Pages**
3. Under "Build and deployment":
   - **Source**: Select **Deploy from a branch**
   - **Branch**: Select **`gh-pages`** (will be created after first deploy)
   - **Folder**: Select **`/ (root)`**
4. Click **Save**

### Step 4: Deploy to GitHub Pages

Run the deployment command:

```bash
npm run deploy
```

This will:
- 🔨 Build the React app (`npm run build`)
- 📤 Push to `gh-pages` branch automatically
- 🌐 Deploy to GitHub Pages

**Your site will be live at:** https://shindeshubham582.github.io/RecipeExplorer

## What Gets Deployed

✅ Production-optimized React build
✅ All CSS styles and animations
✅ API integration with TheMealDB
✅ Responsive design for all devices
✅ Search, filtering, infinite scroll
✅ Skeleton loading states
✅ Error handling UI
✅ Keyboard shortcuts

## Deployment Scripts

```json
{
  "predeploy": "npm run build",    // Builds before deploying
  "deploy": "gh-pages -d build"    // Pushes build to gh-pages
}
```

## Troubleshooting

### Issue: "Repository not found"
**Solution:** Create the repository on GitHub first (Step 1)

### Issue: Changes not appearing on website
**Solution:** 
1. Wait 30-60 seconds for deployment to complete
2. Hard refresh browser: `Cmd+Shift+R` (Mac) or `Ctrl+Shift+R` (Windows)
3. Clear browser cache if still not updated

### Issue: 404 Error on deployed site
**Solution:**
1. Make sure GitHub Pages is enabled in Settings
2. Check that `gh-pages` branch exists
3. Verify homepage URL in package.json matches your GitHub URL

### Issue: API not working on deployed site
**Solution:**
- TheMealDB is a public API, should work fine
- Check browser console for CORS errors
- Verify internet connection
- Try the API directly: https://www.themealdb.com/api/json/v1/1/search.php?s=chicken

## Future Deployments

Every time you make changes:

```bash
# 1. Commit your changes
git add -A
git commit -m "your commit message"

# 2. Push to GitHub
git push origin main

# 3. Deploy to GitHub Pages
npm run deploy
```

## Environment

- **Node.js**: Uses legacy OpenSSL due to React Scripts 4.0.3
- **React**: 17.0.2
- **Build**: `export NODE_OPTIONS=--openssl-legacy-provider`
- **Deployment**: GitHub Pages (free)

## Current Status

✅ All features implemented and tested
✅ Production build optimized
✅ GitHub Pages configured
✅ Ready for deployment

---

**Happy Deploying! 🎉**
