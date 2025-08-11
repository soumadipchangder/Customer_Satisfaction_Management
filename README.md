# Customer Satisfaction Management System

## Quick Vercel Deployment

### Method 1: Vercel CLI (Recommended)
```bash
# Install Vercel CLI globally
npm i -g vercel

# Navigate to this directory
cd customer-satisfaction-system

# Deploy
vercel
```

### Method 2: Vercel Dashboard
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project" 
3. Upload this folder or connect your GitHub repo
4. Deploy (no build configuration needed)

### Method 3: GitHub Integration
1. Push these files to a GitHub repository
2. Import the repository in Vercel dashboard
3. Deploy automatically

## File Structure (Optimized for Vercel)
```
root/
├── index.html     ← Entry point (required in root)
├── style.css      ← Styles
├── app.js         ← JavaScript functionality  
├── vercel.json    ← Vercel configuration
├── package.json   ← Project metadata
└── README.md      ← This file
```

## Features
- ✅ Task 1: Branch data analysis with weighted scoring
- ✅ Task 2: Case-insensitive keyword search
- ✅ File upload with drag & drop
- ✅ Sample data for testing
- ✅ Downloadable reports
- ✅ Responsive design
- ✅ No build step required

## Scoring System
- Feedback Score: 25% weight
- Staff Courtesy Score: 30% weight
- Product Availability Review: 20% weight
- Overall Satisfaction Rating: 25% weight
- Satisfaction Threshold: 60/100

## Browser Support
- Chrome, Firefox, Safari, Edge (latest versions)
- Mobile responsive

## Troubleshooting
If you encounter 404 errors:
1. Ensure `index.html` is in the root directory
2. Check that all files are uploaded correctly
3. Clear deployment cache in Vercel dashboard
4. Verify the domain is pointing to the correct deployment

The application works entirely in the browser with no server-side dependencies.
