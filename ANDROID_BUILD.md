# Android Build Commands

This file contains all the commands needed to build and deploy the Financial Planner app to Android.

## Pre-requisites
- Node.js and npm installed
- Android Studio installed
- JDK installed

## Build Commands (Run in Order)

### Step 1: Build the Web App
```bash
npm run build
```

### Step 2: Add Android Platform (First Time Only)
```bash
npx cap add android
```

### Step 3: Sync Web Assets to Android (Run every time after rebuilding)
```bash
npx cap sync
```

### Step 4: Open in Android Studio
```bash
npx cap open android
```

### Step 5: Build APK/AAB in Android Studio
1. Wait for Gradle sync to complete
2. Build > Build Bundle(s) / APK(s)
3. Select your build type

## Quick Rebuild After Code Changes

```bash
npm run build && npx cap sync
```

Then refresh the app in Android Studio or rebuild APK.

## Common Issues

### Issue: "Could not find or load main class"
- Make sure JDK is properly installed and JAVA_HOME is set

### Issue: Gradle sync failed
- Update Android Studio and Gradle to latest versions
- Check `android/build.gradle` for compatibility

### Issue: App not reflecting changes
- Run `npx cap sync` after every `npm run build`
- Clean and rebuild in Android Studio
