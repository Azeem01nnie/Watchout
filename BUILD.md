# APK Build & Deployment Guide

This guide explains how to build and deploy the Watch Out app as an Android APK.

## Prerequisites

1. **Expo Account**: Sign up at [expo.dev](https://expo.dev)
2. **EAS CLI**: Installed globally or use npx
3. **Android Device**: For testing the APK

## Setup

### 1. Install EAS CLI

```bash
npm install -g eas-cli
```

Or use npx (no installation required):
```bash
npx eas-cli
```

### 2. Login to Expo

```bash
eas login
```

Enter your Expo account credentials when prompted.

### 3. Configure Project

The project is already configured with:
- `eas.json` - Build profiles for APK generation
- `app.json` - Android package configuration

**Important**: Update the `extra.eas.projectId` in `app.json` with your actual Expo project ID after creating the project on expo.dev.

## Build Commands

### Build APK for Testing (Preview)

```bash
npm run build:preview
```

Or with EAS CLI directly:
```bash
eas build --platform android --profile preview
```

### Build Production APK

```bash
npm run build:android
```

Or with EAS CLI directly:
```bash
eas build --platform android --profile production
```

## Build Process

1. **Initial Setup** (first time only):
   - EAS will ask you to create a project on expo.dev
   - Follow the prompts to link your local project

2. **Build Execution**:
   - Code is uploaded to EAS Build servers
   - Android build environment is prepared
   - APK is built and signed
   - Download link is provided upon completion

3. **Download APK**:
   - Use the provided URL to download the APK
   - Or run `eas build:list` to see recent builds

## Build Profiles

### Preview Profile (`eas.json`)
```json
{
  "preview": {
    "distribution": "internal",
    "android": {
      "buildType": "apk"
    }
  }
}
```
- Creates unsigned APK for internal testing
- No Google Play Store requirements
- Quick build time

### Production Profile (`eas.json`)
```json
{
  "production": {
    "android": {
      "buildType": "apk"
    }
  }
}
```
- Creates production-ready APK
- Can be distributed via Play Store or sideloading

## Installing the APK

### Method 1: Direct Download
1. Download APK from build URL
2. Transfer to Android device
3. Open file manager and tap APK to install
4. Enable "Install from unknown sources" if prompted

### Method 2: ADB (Developer)
```bash
adb install app-release.apk
```

### Method 3: Expo Go (Development)
For development testing without building:
```bash
npx expo start
# Scan QR code with Expo Go app
```

## Troubleshooting

### Build Failures

1. **Clear cache and retry**:
   ```bash
   eas build --platform android --profile preview --clear-cache
   ```

2. **Check dependencies**:
   ```bash
   npm install
   ```

3. **Verify app.json configuration**:
   - Ensure `android.package` is set
   - Check icon paths exist

### Common Errors

**Error**: "Project ID not found"
- Solution: Run `eas init` or manually add project ID to app.json

**Error**: "Invalid slug"
- Solution: Use lowercase letters, numbers, and hyphens only in slug

**Error**: "Icon not found"
- Solution: Ensure `./assets/images/icon.png` exists (1024x1024 recommended)

## App Configuration

### Current Settings (`app.json`)

| Setting | Value |
|---------|-------|
| App Name | Watch Out |
| Package | com.supabasedatasys.app |
| Version | 1.0.0 |
| Orientation | Portrait |
| Theme | Dark Mode |

### Required Assets

Ensure these files exist in `./assets/images/`:
- `icon.png` - App icon (1024x1024)
- `splash-icon.png` - Splash screen icon
- `android-icon-foreground.png` - Android adaptive icon foreground
- `android-icon-background.png` - Android adaptive icon background
- `favicon.png` - Web favicon

## Environment Variables

The app uses these environment variables (set in `.env`):
```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

**Note**: Environment variables are embedded at build time. Update them before building.

## Distribution Options

### 1. Direct APK Sharing
- Build with `preview` profile
- Download and share APK file
- Users install manually

### 2. Google Play Store
- Build with `production` profile (AAB format recommended)
- Sign up for Google Play Developer account ($25)
- Upload to Play Console

### 3. Internal Distribution (Expo)
- Use `preview` profile
- Share build URL with team members
- Install via Expo Go or direct download

## Monitoring Builds

View build status:
```bash
eas build:list
```

View specific build details:
```bash
eas build:view [BUILD_ID]
```

Cancel a build:
```bash
eas build:cancel [BUILD_ID]
```

## Security Notes

- Keep your Expo credentials secure
- Don't commit sensitive API keys to version control
- Use environment variables for secrets
- Regularly update dependencies for security patches

## Next Steps

1. Run preview build: `npm run build:preview`
2. Test APK on Android device
3. Configure production signing (optional)
4. Distribute to users

For more help, visit [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
