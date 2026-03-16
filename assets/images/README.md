# App Assets Guide

This directory should contain your app's icon, splash screen, and other branding assets.

## Required Assets

Your app needs the following assets for a complete build:

### 1. App Icon (`icon.png`)
- **Size:** 1024x1024 pixels
- **Format:** PNG (with transparency)
- **Purpose:** Main app icon for iOS and Android
- **Used in:** App stores, home screen

**How to create:**
```bash
# Use any design tool (Figma, Sketch, Photoshop) to create a 1024x1024 PNG
# Or use an online icon generator
# Save as: assets/images/icon.png
```

### 2. Splash Screen Icon (`splash-icon.png`)
- **Size:** 200x200 pixels minimum (can be larger)
- **Format:** PNG (with transparency)
- **Purpose:** Shown in the center of splash screen
- **Background:** Will be placed on white background

**How to create:**
```bash
# Create a simplified version of your app icon
# Recommended: 400x400 pixels for better quality
# Save as: assets/images/splash-icon.png
```

### 3. Android Adaptive Icon (`adaptive-icon.png`)
- **Size:** 1024x1024 pixels
- **Format:** PNG (with transparency)
- **Purpose:** Android adaptive icon (can be shaped by Android)
- **Important:** Design should work when cropped to circle or rounded square

**How to create:**
```bash
# Same as icon.png but ensure important content is in the center
# Leave ~20% safe area around edges (will be cropped on some devices)
# Save as: assets/images/adaptive-icon.png
```

### 4. Web Favicon (`favicon.png`)
- **Size:** 48x48 pixels
- **Format:** PNG or ICO
- **Purpose:** Browser tab icon for web version
- **Optional:** Can also be 32x32 or 16x16

**How to create:**
```bash
# Downscale your app icon to 48x48
# Simplify if needed for visibility at small size
# Save as: assets/images/favicon.png
```

## Quick Start: Using Expo's Asset Generator

The easiest way to generate all required assets is using Expo:

```bash
# 1. Create your main icon (1024x1024) and save it somewhere
# 2. Install expo-cli globally if you haven't
npm install -g expo-cli

# 3. Generate all assets from your icon
npx expo-splash-screen --help

# Or manually add your icon and let Expo generate splash screen
```

## Using a Design Tool

### Option 1: Figma Template (Recommended)
1. Use this free Figma template: [App Icon Template](https://www.figma.com/community/file/1155362909441341285)
2. Design your icon
3. Export as PNG at 1024x1024

### Option 2: Canva (Easy)
1. Go to [Canva](https://www.canva.com)
2. Create custom size: 1024x1024
3. Design your icon
4. Download as PNG

### Option 3: Online Generators
- [MakeAppIcon](https://makeappicon.com/) - Upload one image, get all sizes
- [AppIcon.co](https://appicon.co/) - Free app icon generator
- [IconKitchen](https://icon.kitchen/) - Android and iOS icons

## Asset Specifications

| Asset | iOS Size | Android Size | Web Size |
|-------|----------|--------------|----------|
| App Icon | 1024x1024 | 1024x1024 (round) | 512x512 |
| Splash | Full screen | Full screen | Not used |
| Favicon | - | - | 48x48 |

## Current app.json Configuration

Your `app.json` expects these files:

```json
{
  "icon": "./assets/images/icon.png",
  "splash": {
    "image": "./assets/images/splash-icon.png"
  },
  "android": {
    "adaptiveIcon": {
      "foregroundImage": "./assets/images/adaptive-icon.png"
    }
  },
  "web": {
    "favicon": "./assets/images/favicon.png"
  }
}
```

## Temporary Development Solution

If you want to test the app before creating proper assets:

1. **Use a simple colored square** (not recommended for production):
   - Create any 1024x1024 PNG image
   - Name it `icon.png`, copy to `adaptive-icon.png` and `splash-icon.png`
   - Create 48x48 version for `favicon.png`

2. **Or use Expo's defaults** (modify app.json):
   - Comment out the icon paths temporarily
   - Expo will use default icon during development

## Design Guidelines

### Do's ✅
- Use simple, recognizable designs
- Ensure good contrast
- Test icon at small sizes (48x48)
- Leave safe area on adaptive icon
- Use PNG with transparency
- High resolution (1024x1024)

### Don'ts ❌
- Don't use text (hard to read at small sizes)
- Don't use photos (doesn't scale well)
- Don't use gradients excessively
- Don't place critical elements at edges (adaptive icon)
- Don't use low resolution images

## Next Steps

1. **Design your app icon** using any tool above
2. **Export at correct sizes**:
   - `icon.png` → 1024x1024
   - `splash-icon.png` → 200x200 (or larger)
   - `adaptive-icon.png` → 1024x1024
   - `favicon.png` → 48x48
3. **Place files in this directory** (`assets/images/`)
4. **Run your app** to see the new branding!

## Resources

- [Expo Icon Guidelines](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/)
- [iOS Human Interface Guidelines - App Icon](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- [Android Adaptive Icons](https://developer.android.com/develop/ui/views/launch/icon_design_adaptive)
- [Material Design - Product Icons](https://m3.material.io/styles/icons/designing-icons)

## Questions?

Check the main README or create an issue on GitHub.

---

**Remember:** These assets are the first thing users see. Take time to create something professional that represents your brand!
