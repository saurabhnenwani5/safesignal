# SafeSignal — Intelligent Personal Safety & Emergency Response System

Cross-platform **Public Website (GitHub Pages / PWA) + Downloadable Android (.apk/.aab) & iOS (.ipa)** built with React, Vite, Tailwind CSS, Leaflet (OpenStreetMap), and Capacitor.

---

## Publish as a Real Public Website on GitHub Pages (Free HTTPS URL for Everyone)

A pre-configured GitHub Actions workflow is already included at `.github/workflows/deploy.yml` (and `vite.config.js` uses `base: './'`).

1. **Create a new GitHub repository** (e.g., `safesignal`) on https://github.com/new (set visibility to **Public**).
2. **Push this project from your Mac Terminal:**
   ```bash
   cd /Users/saurabhnenwani/.gemini/antigravity/scratch/safesignal
   git init
   git add .
   git commit -m "SafeSignal: full website, Vashi map, CAPTCHA auth & mobile builds"
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/safesignal.git
   git push -u origin main
   ```
3. **Turn on GitHub Pages:**
   - Open your repo on GitHub → **Settings** → **Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
4. **Access your live public website (after ~1 minute):**
   - `https://<YOUR_GITHUB_USERNAME>.github.io/safesignal/`
   - Opens on any **laptop, Android, or iPhone** anywhere in the world over HTTPS!

---

## Run Locally on Mac
```bash
cd /Users/saurabhnenwani/.gemini/antigravity/scratch/safesignal
npm install
npm run dev
```

## Build Downloadable Android App (.apk)
```bash
npm run cap:android
```
In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Build Downloadable iOS App (.ipa)
```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
npm run cap:sync
npx cap open ios
```
In Xcode: select your Team under **Signing & Capabilities** → **Product → Archive → Distribute App**.
