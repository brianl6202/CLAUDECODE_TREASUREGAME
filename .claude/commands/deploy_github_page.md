Deploy this project to GitHub Pages by following these steps carefully:

## Project Credentials

- **GitHub Username:** brianl6202
- **Repository Name:** CLAUDECODE_TREASUREGAME
- **GitHub Pages URL:** https://brianl6202.github.io/CLAUDECODE_TREASUREGAME
- **Remote:** https://github.com/brianl6202/CLAUDECODE_TREASUREGAME.git

## Prerequisites Check

1. Ask the user for the following if not already known:
   - GitHub username
   - GitHub repository name (to be created)
   - Confirm the repo does NOT yet exist on GitHub

## Step 1 — Configure `vite.config.ts`

Add `base: '/<REPO_NAME>/'` as the first property inside `defineConfig({})`, directly above `plugins`. This ensures all asset paths are correct when served from a GitHub Pages subdirectory.

## Step 2 — Configure `package.json`

Make two changes:
- Add `"homepage": "https://<USERNAME>.github.io/<REPO_NAME>"` as a top-level field.
- Add these two scripts inside `"scripts"`:
  ```
  "predeploy": "npm run build",
  "deploy": "gh-pages -d build"
  ```
- Add `"gh-pages": "^6.3.0"` to `devDependencies` if not already present.

## Step 3 — Install Dependencies

Run `npm install` to install `gh-pages` and any other missing packages.

## Step 4 — Create GitHub Repository

Instruct the user to:
1. Go to https://github.com/new
2. Set Repository name to `<REPO_NAME>`
3. Select **Public**
4. Do **NOT** initialize with README, .gitignore, or license
5. Click **Create repository**

Wait for the user to confirm the repo is created before proceeding.

## Step 5 — Initialize Git and Push Source Code

Run the following in sequence:
```bash
git init
git add .
git commit -m "Initial commit: <project description>"
git remote set-url origin https://github.com/<USERNAME>/<REPO_NAME>.git
# (use 'git remote add origin ...' if no remote exists yet)
git branch -M main
git push -u origin main
```

## Step 6 — Deploy to GitHub Pages

Run:
```bash
npm run deploy
```

This triggers `predeploy` (builds the project) then publishes the `build/` directory to the `gh-pages` branch.

## Step 7 — Enable GitHub Pages in Repo Settings

Instruct the user to:
1. Go to `https://github.com/<USERNAME>/<REPO_NAME>/settings/pages`
2. Under **Source**, select `Deploy from a branch`
3. Set **Branch** to `gh-pages` → `/ (root)`
4. Click **Save**

## Done

After ~1 minute, the app will be live at:
`https://<USERNAME>.github.io/<REPO_NAME>/`

## Notes

- GitHub Pages only serves **static files** — the Express backend (auth, scores API) will not work after deployment. Only the frontend game is available.
- For future redeployments, simply run `npm run deploy` again after making changes.
- If the repo already has a remote configured, use `git remote set-url` instead of `git remote add`.
