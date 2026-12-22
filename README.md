# Dawat-e-Khaas

Luxury Pakistani restaurant website built with React, Vite, TypeScript, Tailwind CSS, and Firebase.

## Important: Why opening `index.html` directly shows a blank page

This is a **React + Vite** project, not a plain static HTML file. Double-clicking `index.html` from a downloaded ZIP folder will show a blank dark screen because browsers cannot run TypeScript/JSX (`/src/main.tsx`) directly.

## Run Locally on Your Computer

1. Make sure **Node.js (v20 or v22)** is installed.
2. Open a terminal inside this project folder.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open the local URL shown in the terminal (usually `http://localhost:3000`).

To create a production build:
```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

A workflow is already included at `.github/workflows/deploy.yml`.

1. Push this project to your GitHub repository (`main` or `master` branch).
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Wait ~1–2 minutes for the workflow in the **Actions** tab to finish, then open the published GitHub Pages URL.

## Deploy to Vercel / Netlify

- **Framework**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

*(Note: For Google Sign-In in the Admin Portal to work on a new domain, add your GitHub Pages / Vercel domain under Firebase Console → Authentication → Settings → Authorized domains.)*
