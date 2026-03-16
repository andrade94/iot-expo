# Backend Setup Guide

Complete guide for connecting your Expo mobile app to a Laravel backend with Sanctum authentication.

## Table of Contents

- [Overview](#overview)
- [Laravel + Sanctum Setup](#laravel--sanctum-setup)
- [API Endpoints Required](#api-endpoints-required)
- [CORS Configuration](#cors-configuration)
- [Development with ngrok](#development-with-ngrok)
- [Environment Configuration](#environment-configuration)
- [Testing the Connection](#testing-the-connection)
- [Troubleshooting](#troubleshooting)

## Overview

This template is designed to work with any REST API backend, but this guide focuses on **Laravel with Sanctum** authentication - the most common setup for modern mobile apps.

### What You Need

- Laravel 10+ application
- Laravel Sanctum installed
- API routes configured
- CORS properly set up
- (Optional) ngrok for testing on physical devices

### Authentication Flow

```
Mobile App → Login Request → Laravel API
    ↓
Sanctum creates token
    ↓
Token stored in SecureStore
    ↓
All future requests include token
    ↓
Laravel validates token → Returns data
```

## Laravel + Sanctum Setup

### Step 1: Install Laravel Sanctum

If you haven't already installed Sanctum in your Laravel project:

```bash
cd /path/to/your/laravel-project

# Install Sanctum
composer require laravel/sanctum

# Publish configuration
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# Run migrations
php artisan migrate
```

### Step 2: Configure Sanctum

Edit `config/sanctum.php`:

```php
<?php

return [
    // Stateful domains (web app)
    'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
        '%s%s',
        'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
        env('APP_URL') ? ','.parse_url(env('APP_URL'), PHP_URL_HOST) : ''
    ))),

    // Token expiration (optional)
    'expiration' => null, // null = never expires

    // Middleware
    'middleware' => [
        'verify_csrf_token' => App\Http\Middleware\VerifyCsrfToken::class,
        'encrypt_cookies' => App\Http\Middleware\EncryptCookies::class,
    ],
];
```

### Step 3: Add Sanctum to User Model

Edit `app/Models/User.php`:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens; // Add this

class User extends Authenticatable
{
    use HasApiTokens; // Add this trait

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];
}
```

### Step 4: Create Authentication Controller

Create `app/Http/Controllers/Api/AuthController.php`:

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Login and create token
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
            'device_name' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        // Create token
        $token = $user->createToken($request->device_name)->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
        ]);
    }

    /**
     * Get authenticated user
     */
    public function user(Request $request)
    {
        return response()->json([
            'user' => $request->user(),
        ]);
    }

    /**
     * Logout (revoke token)
     */
    public function logout(Request $request)
    {
        // Revoke current token
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    /**
     * Logout from all devices (revoke all tokens)
     */
    public function logoutAll(Request $request)
    {
        // Revoke all tokens
        $request->user()->tokens()->delete();

        return response()->json([
            'message' => 'Logged out from all devices',
        ]);
    }
}
```

### Step 5: Define API Routes

Edit `routes/api.php`:

```php
<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

// Public routes (no authentication required)
Route::post('/login', [AuthController::class, 'login']);

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/logout-all', [AuthController::class, 'logoutAll']);

    // Add your other API routes here
    // Route::apiResource('tasks', TaskController::class);
});
```

### Step 6: Protect API Routes

Ensure `app/Http/Kernel.php` has Sanctum middleware (Laravel 10 does this automatically):

```php
protected $middlewareGroups = [
    'api' => [
        \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        'throttle:api',
        \Illuminate\Routing\Middleware\SubstituteBindings::class,
    ],
];
```

## API Endpoints Required

Your Laravel API must provide these endpoints for the template to work:

### Authentication Endpoints

#### POST /api/login
Login and receive a token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password",
  "device_name": "iPhone 14 Pro (iOS)"
}
```

**Response (200):**
```json
{
  "token": "1|abc123...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "created_at": "2025-01-01T00:00:00.000000Z",
    "updated_at": "2025-01-01T00:00:00.000000Z"
  }
}
```

**Error Response (422):**
```json
{
  "message": "The provided credentials are incorrect.",
  "errors": {
    "email": ["The provided credentials are incorrect."]
  }
}
```

#### GET /api/user
Get current authenticated user.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

#### POST /api/logout
Revoke current token.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

## CORS Configuration

### Step 1: Install Laravel CORS (if not already installed)

Laravel 10+ includes CORS support by default. Verify `config/cors.php` exists.

### Step 2: Configure CORS

Edit `config/cors.php`:

```php
<?php

return [
    // Paths that should have CORS applied
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    // Allowed methods
    'allowed_methods' => ['*'],

    // Allowed origins
    'allowed_origins' => [
        'http://localhost:8081',           // Expo web
        'http://192.168.*.*:8081',        // Local network
        'exp://localhost:8081',            // Expo Go
        'exp://192.168.*.*:8081',         // Expo Go on network
        // Add your ngrok URL when using it:
        // 'https://your-url.ngrok-free.app',
    ],

    // Or use patterns
    'allowed_origins_patterns' => [
        '/^http:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/',
        '/^exp:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/',
        '/^https:\/\/.*\.ngrok-free\.app$/',
    ],

    // Allowed headers
    'allowed_headers' => ['*'],

    // Exposed headers
    'exposed_headers' => [],

    // Max age
    'max_age' => 0,

    // Support credentials
    'supports_credentials' => false,
];
```

### Step 3: Enable CORS Middleware

Ensure `app/Http/Kernel.php` includes CORS middleware:

```php
protected $middleware = [
    // ...
    \Illuminate\Foundation\Http\Middleware\HandleCors::class,
    // ...
];
```

## Development with ngrok

ngrok creates a secure tunnel to your local Laravel server, allowing you to test on physical devices.

### Step 1: Install ngrok

```bash
# macOS (with Homebrew)
brew install ngrok

# Or download from https://ngrok.com/download
```

### Step 2: Sign Up and Get Auth Token

1. Sign up at https://ngrok.com
2. Get your auth token from the dashboard
3. Add auth token:

```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN
```

### Step 3: Start Laravel Server

```bash
cd /path/to/laravel-project

# Start Laravel on port 8000
php artisan serve
```

### Step 4: Start ngrok Tunnel

In a **new terminal**:

```bash
# Create tunnel to Laravel server
ngrok http 8000
```

You'll see output like:

```
Session Status                online
Account                       your@email.com
Forwarding                    https://abc123.ngrok-free.app -> http://localhost:8000
```

### Step 5: Update Mobile App Environment

Copy the **https** URL from ngrok and update your mobile app's `.env`:

```env
EXPO_PUBLIC_API_URL=https://abc123.ngrok-free.app/api
```

### Step 6: Update Laravel CORS

Add your ngrok URL to `config/cors.php`:

```php
'allowed_origins' => [
    'https://abc123.ngrok-free.app',
],
```

Or use the pattern already in the config:
```php
'allowed_origins_patterns' => [
    '/^https:\/\/.*\.ngrok-free\.app$/',
],
```

### Step 7: Restart Mobile App

```bash
cd /path/to/expo-mobile-template
npm start -- --clear
```

Now you can test on physical devices using the ngrok URL!

### ngrok Tips

- Free tier: URL changes each restart
- Paid tier: Get a fixed subdomain
- Keep ngrok running while testing
- Check Laravel logs for API errors: `tail -f storage/logs/laravel.log`

## Environment Configuration

### Mobile App (.env)

Update your mobile app's `.env` file:

```env
# For local development (simulator/emulator only)
EXPO_PUBLIC_API_URL=http://localhost:8000/api

# For Laravel Herd
# EXPO_PUBLIC_API_URL=http://your-app.test/api

# For ngrok (physical devices)
# EXPO_PUBLIC_API_URL=https://your-url.ngrok-free.app/api

# Development settings
EXPO_PUBLIC_ENV=development
EXPO_PUBLIC_DEBUG_MODE=true
EXPO_PUBLIC_LOG_API_CALLS=true
```

### Laravel (.env)

Ensure your Laravel `.env` has:

```env
APP_URL=http://localhost:8000

# For ngrok, update to:
# APP_URL=https://your-url.ngrok-free.app

# Database
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Sanctum
SANCTUM_STATEFUL_DOMAINS=localhost:3000
```

## Testing the Connection

### Method 1: Use Dev Tools in App

The login screen has a built-in connection test (development mode only):

1. Start your mobile app: `npm start`
2. Open on simulator/device
3. On login screen, tap "Development Tools"
4. Tap "Test API Connection"
5. Check the response

### Method 2: Manual API Test

Test your Laravel API directly:

```bash
# Test login endpoint
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password",
    "device_name": "Test Device"
  }'

# Should return:
# {"token":"1|abc123...","user":{...}}
```

### Method 3: Check Laravel Logs

Watch for API requests in real-time:

```bash
cd /path/to/laravel-project
tail -f storage/logs/laravel.log
```

## Troubleshooting

### Issue: CORS Error

**Symptoms:**
- "Network request failed"
- "CORS policy" error in console

**Solutions:**
1. Verify `config/cors.php` includes your origin
2. Clear Laravel config cache: `php artisan config:clear`
3. Check CORS middleware is enabled
4. For ngrok, add the URL to allowed origins

### Issue: 401 Unauthorized

**Symptoms:**
- Login works, but other endpoints fail
- "Unauthenticated" error

**Solutions:**
1. Check token is being stored: Look in SecureStore
2. Verify Authorization header is being sent
3. Check Sanctum middleware is on routes
4. Look at Laravel logs for details

### Issue: 419 Page Expired (CSRF)

**Symptoms:**
- 419 error on API calls

**Solutions:**
1. API routes should use `auth:sanctum`, not `auth:web`
2. CSRF protection should not apply to API routes
3. Verify routes are in `routes/api.php`, not `routes/web.php`

### Issue: Connection Refused (Physical Device)

**Symptoms:**
- Works on simulator, fails on physical device
- "Connection refused" or "Network error"

**Solutions:**
1. Use ngrok for physical devices
2. Ensure phone and computer are on same Wi-Fi
3. Check firewall isn't blocking connections
4. Use HTTPS (ngrok) instead of HTTP

### Issue: 500 Internal Server Error

**Symptoms:**
- 500 error on login or other endpoints

**Solutions:**
1. Check Laravel logs: `tail -f storage/logs/laravel.log`
2. Enable debug mode: `APP_DEBUG=true` in Laravel `.env`
3. Run `php artisan config:clear`
4. Check database connection is working

### Issue: ngrok Free Tier Warnings

**Symptoms:**
- "Visit Site" warning page before API calls

**Solutions:**
1. This is normal for ngrok free tier
2. Click "Visit Site" once to bypass
3. Or upgrade to ngrok paid plan ($8/month)
4. Or use `ngrok http 8000 --domain=your-custom-domain.ngrok-free.app` (requires paid plan)

## Next Steps

Once your backend is connected:

1. **Test authentication** - Login and logout work
2. **Add more endpoints** - Create resources (tasks, posts, etc.)
3. **Add validation** - Use Laravel Form Requests
4. **Add tests** - Test your API endpoints
5. **Deploy** - Deploy Laravel to production (Laravel Forge, DigitalOcean, etc.)

See [CUSTOMIZATION.md](./CUSTOMIZATION.md) for how to add new features to your mobile app.

## Additional Resources

- [Laravel Sanctum Documentation](https://laravel.com/docs/sanctum)
- [ngrok Documentation](https://ngrok.com/docs)
- [Laravel CORS Documentation](https://laravel.com/docs/routing#cors)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)

---

**Need help?** Check the troubleshooting section above or create an issue on GitHub.
