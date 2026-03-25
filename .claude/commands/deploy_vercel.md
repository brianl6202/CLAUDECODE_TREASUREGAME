Deploy this project to Vercel by following these steps carefully:

## Step 1 — Check Vercel CLI

Run: `vercel --version`

If the command fails, install it globally: `npm install -g vercel`

## Step 2 — Create vercel.json if it doesn't exist

Check if `vercel.json` exists at the project root. If not, create it with this content:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "framework": null,
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

This deploys the frontend as a static site (SPA). The Express/SQLite backend cannot run on Vercel serverless — if API features (auth, scores) are needed, a separate backend host (Railway, Render, Fly.io) would be required.

## Step 3 — Build the project

Run: `npm run build`

If the build fails, show the error and stop.

## Step 4 — Deploy to Vercel

Run: `vercel --prod`

- If the user is not logged in, Vercel will prompt for login — tell the user to follow the interactive login steps in their terminal by typing `! vercel --prod`
- When prompted "Set up and deploy?", confirm with defaults (no need to override build settings since vercel.json is already configured)
- Wait for deployment to complete

## Step 5 — Report the URL

After successful deployment, extract and display the production URL from the Vercel output (it will look like `https://your-project-name.vercel.app`).

Tell the user:
- The **live URL** where they can view the game
- That the **backend API** (auth, score saving) is not deployed — it only works locally. If they want full functionality online, suggest deploying the Express server to Railway or Render.
