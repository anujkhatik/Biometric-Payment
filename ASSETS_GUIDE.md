# Assets Guide

This guide explains what asset files you need to create for the Expo apps.

## Wallet App Assets

Create these files in `wallet-app/assets/`:

1. **icon.png** (1024x1024px)
   - App icon
   - PNG format
   - Transparent background preferred

2. **splash.png** (1284x2778px or similar)
   - Splash screen image
   - Should contain your app branding
   - Background color: #6366f1

3. **adaptive-icon.png** (1024x1024px, Android)
   - Android adaptive icon foreground
   - Should work on both light and dark backgrounds

4. **favicon.png** (48x48px, Web)
   - Web favicon

## POS App Assets

Create these files in `pos-app/assets/`:

1. **icon.png** (1024x1024px)
   - App icon
   - PNG format
   - Different design from Wallet app

2. **splash.png** (1284x2778px or similar)
   - Splash screen image
   - Background color: #10b981

3. **adaptive-icon.png** (1024x1024px, Android)
   - Android adaptive icon foreground

4. **favicon.png** (48x48px, Web)
   - Web favicon

## Quick Solution (Temporary)

For quick testing, you can use placeholder images:

1. Create simple colored square images
2. Or use online tools:
   - [AppIcon.co](https://www.appicon.co/) - Generate app icons
   - [Canva](https://www.canva.com/) - Create splash screens
   - [Favicon.io](https://favicon.io/) - Generate favicons

## Tools to Create Assets

- **Figma** - Free design tool
- **Canva** - Easy drag-and-drop design
- **Photoshop/GIMP** - Professional image editing
- **Online generators** - Quick placeholder generation

## Minimum Requirements

For prototype/demo purposes, you can:
1. Create simple colored squares as placeholders
2. Use Expo's default assets (comment out asset paths in app.json)
3. Generate basic assets using online tools

The apps will work without custom assets, but may look less polished.

## Notes

- Assets are optional for prototype development
- Expo will use default assets if files are missing
- Replace placeholders before production deployment
