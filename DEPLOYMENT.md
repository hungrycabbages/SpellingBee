# Deployment Guide

This Spelling Bee web app can be deployed to various platforms. Here are the deployment options:

## Option 1: Static Hosting (Recommended for simple deployment)

### Netlify
1. Visit [netlify.com](https://netlify.com)
2. Drag and drop the entire project folder (excluding `node_modules`)
3. Your app will be live instantly

### Vercel
1. Visit [vercel.com](https://vercel.com)
2. Connect your Git repository or upload the project
3. Vercel will automatically deploy

### GitHub Pages
1. Push your code to a GitHub repository
2. Go to repository Settings > Pages
3. Select source branch and deploy

## Option 2: Node.js Hosting (Full server support)

### Heroku
1. Install Heroku CLI
2. Run these commands:
   ```bash
   heroku create your-app-name
   git add .
   git commit -m "Deploy spelling bee app"
   git push heroku main
   ```

### Railway
1. Visit [railway.app](https://railway.app)
2. Connect your GitHub repository
3. Deploy automatically

### DigitalOcean App Platform
1. Visit [digitalocean.com](https://digitalocean.com)
2. Create a new app
3. Connect your repository

## Option 3: Local Network Sharing

To share on your local network:
1. Run `npm start`
2. Find your local IP address
3. Share `http://[your-ip]:3000` with others on the same network

## Environment Variables

For production deployment, you may want to set:
- `PORT`: The port number (default: 3000)
- `NODE_ENV`: Set to "production" for production builds

## Notes

- The app works entirely client-side and doesn't require a backend
- It uses the free Dictionary API which doesn't require authentication
- Audio features require HTTPS in production (most hosting platforms provide this automatically)
- The app is mobile-responsive and works offline for previously searched words