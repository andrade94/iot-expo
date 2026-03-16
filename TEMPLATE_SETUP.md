# Template Setup Guide

Get your app running in 5 minutes with this step-by-step setup guide.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** or **yarn** (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **Expo Go** app on your phone (optional, for testing on device)
  - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
  - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

### Optional (for native builds):
- **Xcode** (Mac only, for iOS development)
- **Android Studio** (for Android development)

## Step 1: Clone the Template

```bash
# Clone the repository
git clone https://github.com/yourusername/expo-mobile-template.git my-app

# Navigate to the project directory
cd my-app

# Remove the template's git history (optional)
rm -rf .git
git init
git add .
git commit -m "Initial commit from expo-mobile-template"
```

## Step 2: Install Dependencies

```bash
# Install Node modules
npm install

# This will install all dependencies including:
# - Expo SDK 54
# - React Native
# - NativeWind (Tailwind CSS)
# - TypeScript
# - Testing libraries
```

Expected time: 2-3 minutes

## Step 3: Configure Environment

```bash
# Copy the example environment file
cp .env.example .env
```

### Edit `.env` file:

```env
# Minimum configuration to get started
EXPO_PUBLIC_API_URL=http://localhost:8000/api
EXPO_PUBLIC_ENV=development
EXPO_PUBLIC_DEBUG_MODE=true
EXPO_PUBLIC_LOG_API_CALLS=true
```

### Common API URLs:

| Backend | URL Example |
|---------|-------------|
| **Local Laravel** | `http://localhost:8000/api` |
| **Laravel Herd** | `http://your-app.test/api` |
| **ngrok tunnel** | `https://abc123.ngrok-free.app/api` |
| **Local Node.js** | `http://localhost:3000/api` |
| **Production** | `https://api.yourdomain.com` |

> **Note**: For physical devices, you'll need to use a tunnel service like ngrok or your local network IP.

## Step 4: Add App Assets (Required for Building)

Before you can build the app, you need to add app icons and splash screens.

**Quick Option:** Use placeholder assets for now:
```bash
# The template will work in development without assets
# But you'll need them before building for production
```

**For Production:** Create proper assets:
1. See `assets/images/README.md` for detailed instructions
2. Create your app icon (1024x1024 PNG)
3. Generate all required sizes
4. Place in `assets/images/` directory

Files needed:
- `icon.png` (1024x1024)
- `splash-icon.png` (200x200+)
- `adaptive-icon.png` (1024x1024 for Android)
- `favicon.png` (48x48 for web)

See the [Assets README](./assets/images/README.md) for tools and tutorials.

## Step 5: Start Development Server

```bash
# Start Expo development server
npm start
```

You should see:

```
› Metro waiting on exp://192.168.1.100:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web

› Press r │ reload app
› Press m │ toggle menu
› Press o │ open Expo Go
```

## Step 6: Run the App

### Option A: iOS Simulator (Mac only)

```bash
# Press 'i' in the terminal
# Or run:
npm run ios
```

First time setup will:
1. Install iOS dependencies
2. Build the app
3. Launch iOS Simulator
4. Open the app

### Option B: Android Emulator

```bash
# Press 'a' in the terminal
# Or run:
npm run android
```

Make sure you have an Android emulator running in Android Studio first.

### Option C: Physical Device (Recommended for testing)

1. Install **Expo Go** app on your phone
2. Scan the QR code from your terminal
3. App will load on your device

> **Important**: Your phone and computer must be on the same WiFi network.

## Step 7: Test the Login

The template comes with a working login screen:

### Development Mode (auto-filled):
- Email: `demo@example.com`
- Password: `password`

> **Note**: This won't work until you connect to a real backend API. See [Backend Setup](#step-7-connect-to-backend) below.

### Testing without a Backend:

The template includes mock authentication for testing. You can modify `src/services/auth.ts` to return mock data:

```typescript
// Temporary mock for testing UI
async login(email: string, password: string): Promise<LoginResponse> {
  // Return mock data instead of API call
  return {
    token: 'mock-token-123',
    user: {
      id: 1,
      name: 'Test User',
      email: email,
    },
  };
}
```

## Step 8: Connect to Backend

### Laravel Backend

1. **Start your Laravel server:**
   ```bash
   cd /path/to/laravel-project
   php artisan serve
   ```

2. **Update `.env`:**
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:8000/api
   ```

3. **Ensure CORS is configured** in Laravel's `config/cors.php`

4. **Test connection** using the "Test API Connection" button in dev mode

See [docs/BACKEND_SETUP.md](./docs/BACKEND_SETUP.md) for detailed Laravel integration.

### Node.js/Express Backend

1. **Start your Node server:**
   ```bash
   cd /path/to/node-project
   npm start
   ```

2. **Update `.env`:**
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:3000/api
   ```

3. **Enable CORS** in your Express app:
   ```javascript
   const cors = require('cors');
   app.use(cors());
   ```

### Other Backends

The template works with any REST API. Just ensure your backend provides:
- `POST /login` - Returns `{ token, user }`
- `GET /user` - Returns current user (requires auth)
- `POST /logout` - Optional, revokes token

## Step 9: Customize the Template

### Update App Information

1. **Edit `app.json`:**
   ```json
   {
     "expo": {
       "name": "My Awesome App",
       "slug": "my-awesome-app",
       "ios": {
         "bundleIdentifier": "com.mycompany.myapp"
       },
       "android": {
         "package": "com.mycompany.myapp"
       }
     }
   }
   ```

2. **Edit `package.json`:**
   ```json
   {
     "name": "my-awesome-app",
     "version": "1.0.0"
   }
   ```

### Replace Assets

1. **App Icon**: Replace `assets/images/icon.png` (1024x1024)
2. **Splash Screen**: Replace `assets/images/splash-icon.png`
3. **Adaptive Icon** (Android): Replace `assets/images/adaptive-icon.png`
4. **Favicon** (Web): Replace `assets/images/favicon.png`

### Customize Theme

Edit `tailwind.config.js` to customize colors:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#your-color',
        secondary: '#your-color',
      },
    },
  },
};
```

## Step 10: Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

The template includes integration tests for the authentication service.

## Common Issues & Solutions

### Issue: "Unable to resolve module"

**Solution:**
```bash
# Clear cache and restart
npm start -- --clear
```

### Issue: "Cannot connect to API"

**Solutions:**
1. Check that your backend is running
2. Verify the API URL in `.env`
3. Ensure your device and computer are on the same network
4. Check CORS configuration on your backend

### Issue: "Metro bundler fails to start"

**Solution:**
```bash
# Kill any running Metro processes
killall node

# Clear watchman cache (if installed)
watchman watch-del-all

# Restart
npm start -- --clear
```

### Issue: "iOS build fails"

**Solution:**
```bash
cd ios
pod install
cd ..
npm run ios
```

## Next Steps

Now that your template is set up:

1. ✅ **Review the architecture** - Read `docs/ARCHITECTURE.md`
2. ✅ **Add your screens** - Create new files in `app/` directory
3. ✅ **Explore examples** - Check `docs/examples/` for code patterns
4. ✅ **Customize styling** - Modify NativeWind classes
5. ✅ **Connect your API** - Follow `docs/BACKEND_SETUP.md`

## Development Workflow

```bash
# Daily workflow
1. Start backend API server
2. Run: npm start
3. Press 'i' or 'a' to open simulator
4. Make code changes (hot reload enabled)
5. Test on device with Expo Go app
6. Run tests: npm test
7. Commit changes
```

## Getting Help

- 📖 **Documentation**: Check the `docs/` folder
- 💬 **Examples**: Review `docs/examples/` for code patterns
- 🐛 **Issues**: Create an issue on GitHub
- 📝 **TypeScript errors**: Check `tsconfig.json` settings

## Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)

---

**Congratulations! 🎉**

Your Expo mobile app is now set up and ready for development. Start building your features!
