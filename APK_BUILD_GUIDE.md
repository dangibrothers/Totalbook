# TotalBook — Android APK Build Guide

TotalBook is already configured as an installable **PWA (Progressive Web App)** and includes `capacitor.config.ts` so you can generate a real Android `.apk` anytime.

## Option 1: Instant Mobile Install (No Tools Needed)
1. Host `dist/` on any HTTPS URL (Firebase Hosting, Netlify, Vercel, or GitHub Pages).
2. Open the link in **Chrome on Android**.
3. Tap **Install App** (inside TotalBook or Chrome menu → *Add to Home screen*).
4. It installs full-screen with the TotalBook icon and offline support!

## Option 2: Build a Real `.apk` with PWABuilder (Easiest)
1. Deploy your TotalBook website to HTTPS.
2. Go to [pwabuilder.com](https://www.pwabuilder.com) and enter your live URL.
3. Click **Package for Stores → Android → Generate APK**.
4. Download and install the `.apk` on any Android phone.

## Option 3: Build Locally with Capacitor + Android Studio
```bash
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```
Inside Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Connecting Real Google Sign-In & Cloud Chats Later
Replace the placeholder values in `src/config/firebase.ts` with your Firebase project config to enable live Google Sign-In (Firebase Auth) and cross-device group chats (Cloud Firestore).
