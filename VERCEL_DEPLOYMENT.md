# Vercel Server Deployment Guide

## Issue Fixed
The "Route not found" error was occurring because Vercel needs the Express app to be configured as a serverless function.

## Files Created
1. `api/index.js` - Express app wrapped as a serverless function
2. `vercel.json` - Vercel configuration file

## Steps to Fix Deployment

### 1. Commit and Push Changes
```bash
cd server
git add api/index.js vercel.json
git commit -m "Add Vercel serverless function configuration"
git push
```

### 2. Update Vercel Environment Variables

In your Vercel dashboard for the server project, make sure these environment variables are set:

**Required Variables:**
- `MONGODB_URI` - Your MongoDB Atlas connection string
- `JWT_SECRET` - Your JWT secret key
- `CORS_ORIGIN` - `https://blood-donation-client-iota.vercel.app`
- `STRIPE_SECRET_KEY` - Your Stripe secret key
- `STRIPE_PUBLISHABLE_KEY` - Your Stripe publishable key
- `FIREBASE_API_KEY` - Your Firebase API key
- `FIREBASE_AUTH_DOMAIN` - Your Firebase auth domain
- `FIREBASE_PROJECT_ID` - Your Firebase project ID

**Optional:**
- `NODE_ENV` - Set to `production`
- `PORT` - Not needed for Vercel (handled automatically)

### 3. Redeploy on Vercel

After pushing the changes:
1. Go to your Vercel dashboard
2. The deployment should trigger automatically
3. If not, click "Redeploy" on the latest deployment

### 4. Update Client Environment Variables

In your Vercel dashboard for the **client** project, make sure:

- `REACT_APP_API_URL` = `https://blood-donation-server-self-theta.vercel.app/api`

**Important:** The `/api` suffix is important because your routes are defined as `/api/auth`, `/api/users`, etc.

### 5. Test the Server

After redeployment, test these endpoints:

1. **Root endpoint:**
   ```
   https://blood-donation-server-self-theta.vercel.app/
   ```
   Should return server info and available endpoints.

2. **Health check:**
   ```
   https://blood-donation-server-self-theta.vercel.app/health
   ```
   Should return: `{"status":"Server is running","timestamp":"..."}`

3. **API endpoint:**
   ```
   https://blood-donation-server-self-theta.vercel.app/api/auth/register
   ```
   Should not return "Route not found" (may return validation errors, which is expected).

## Troubleshooting

### If you still get "Route not found":

1. **Check Vercel logs:**
   - Go to Vercel dashboard → Your project → Deployments → Click on latest deployment → View Function Logs
   - Look for any errors during startup

2. **Verify file structure:**
   ```
   server/
   ├── api/
   │   └── index.js  ← Must exist
   ├── vercel.json   ← Must exist
   ├── routes/
   ├── models/
   └── ...
   ```

3. **Check MongoDB connection:**
   - Ensure `MONGODB_URI` is correctly set in Vercel
   - Check MongoDB Atlas IP whitelist (should allow all IPs: `0.0.0.0/0`)

4. **Verify CORS:**
   - Make sure `CORS_ORIGIN` matches your client URL exactly
   - Should be: `https://blood-donation-client-iota.vercel.app` (no trailing slash)

5. **Clear Vercel cache:**
   - In Vercel dashboard, go to Settings → Clear Build Cache
   - Redeploy

## Alternative: If the above doesn't work

If you're still having issues, you can try using Vercel's newer configuration format. Update `vercel.json`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/api/index.js"
    }
  ]
}
```

Then ensure your `api/index.js` exports a handler function:

```javascript
module.exports = (req, res) => {
  return app(req, res);
};
```

But the current setup should work with the standard Express app export.

## Notes

- The `api/index.js` file is the entry point for Vercel serverless functions
- All routes defined in your Express app will work as before
- The `vercel.json` routes all requests to the Express app
- Make sure to set all environment variables in Vercel dashboard

