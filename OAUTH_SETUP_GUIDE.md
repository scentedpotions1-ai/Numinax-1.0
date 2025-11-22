# OAuth Configuration Guide

## Setup Google OAuth

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API

### 2. Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **External** user type
3. Fill in application details:
   - App name: **Numinax**
   - User support email: Your email
   - Developer contact: Your email
4. Add scopes:
   - `openid`
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
5. Save and continue

### 3. Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Application type: **Web application**
4. Name: **Numinax Web Client**
5. Authorized JavaScript origins:
   - `http://localhost:3000` (development)
   - `https://yourdomain.com` (production)
6. Authorized redirect URIs:
   - `http://localhost:3000/auth/callback` (development)
   - `https://nhxlxrjrghqzmtsnkisq.supabase.co/auth/v1/callback` (Supabase callback)
   - `https://yourdomain.com/auth/callback` (production)
7. Click **Create**
8. Copy your **Client ID** and **Client Secret**

### 4. Configure in Supabase

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: **nhxlxrjrghqzmtsnkisq**
3. Go to **Authentication** → **Providers**
4. Find **Google** and enable it
5. Paste your **Client ID** and **Client Secret**
6. Save

### 5. Environment Variables

Add to `.env.local`:

```bash
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
```

---

## Setup Apple OAuth

### 1. Apple Developer Account

1. Go to [Apple Developer Portal](https://developer.apple.com/)
2. Sign in with your Apple Developer account
3. Go to **Certificates, Identifiers & Profiles**

### 2. Create App ID

1. Click **Identifiers** → **+** (Add)
2. Select **App IDs** → Continue
3. Description: **Numinax**
4. Bundle ID: `com.yourcompany.numinax`
5. Enable **Sign in with Apple**
6. Save

### 3. Create Services ID

1. Click **Identifiers** → **+** (Add)
2. Select **Services IDs** → Continue
3. Description: **Numinax Web**
4. Identifier: `com.yourcompany.numinax.web`
5. Enable **Sign in with Apple**
6. Configure:
   - Primary App ID: Select your App ID from step 2
   - Domains: `yourdomain.com`, `nhxlxrjrghqzmtsnkisq.supabase.co`
   - Return URLs: 
     - `https://nhxlxrjrghqzmtsnkisq.supabase.co/auth/v1/callback`
     - `https://yourdomain.com/auth/callback`
7. Save

### 4. Create Private Key

1. Go to **Keys** → **+** (Add)
2. Key Name: **Numinax Sign in with Apple Key**
3. Enable **Sign in with Apple**
4. Configure: Select your Primary App ID
5. Save
6. Download the `.p8` key file (**download only once!**)
7. Note your **Key ID** (10 characters)

### 5. Get Team ID

1. Go to **Membership** in Apple Developer Portal
2. Copy your **Team ID** (10 characters)

### 6. Configure in Supabase

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: **nhxlxrjrghqzmtsnkisq**
3. Go to **Authentication** → **Providers**
4. Find **Apple** and enable it
5. Enter:
   - **Services ID**: `com.yourcompany.numinax.web`
   - **Team ID**: Your 10-character Team ID
   - **Key ID**: Your 10-character Key ID
   - **Private Key**: Paste contents of `.p8` file
6. Save

---

## Testing OAuth

### Test Google Sign In

1. Start dev server: `npm run dev`
2. Go to `http://localhost:3000/onboarding/welcome`
3. Click **Continue with Google**
4. Select Google account
5. Should redirect to `/onboarding/birth-data`

### Test Apple Sign In

1. Start dev server: `npm run dev`
2. Go to `http://localhost:3000/onboarding/welcome`
3. Click **Continue with Apple**
4. Enter Apple ID
5. Should redirect to `/onboarding/birth-data`

---

## Troubleshooting

### Google OAuth Issues

- **Redirect URI mismatch**: Ensure all URIs in Google Console match exactly
- **Invalid client**: Double-check Client ID and Secret in Supabase
- **Scope errors**: Make sure `openid` is manually added to scopes

### Apple OAuth Issues

- **Invalid client**: Verify Services ID matches exactly
- **Private key error**: Ensure `.p8` file contents are pasted correctly (including BEGIN/END lines)
- **Domain verification**: Apple requires HTTPS for domains (use localhost for dev)

---

## Production Deployment

### Before deploying:

1. ✅ Add production domain to Google OAuth authorized origins
2. ✅ Add production domain to Apple Services ID return URLs
3. ✅ Update environment variables in Vercel
4. ✅ Test OAuth flow in production

### Environment Variables for Vercel:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://nhxlxrjrghqzmtsnkisq.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_pk
STRIPE_SECRET_KEY=your_stripe_sk
STRIPE_WEBHOOK_SECRET=whsec_P1luwZIAQWyGz1z9eAl41Kxhbya69TIl
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id (optional)
```

---

## Security Notes

- Never commit `.p8` files to git
- Never expose Client Secrets in client-side code
- Use environment variables for all sensitive data
- Rotate keys if compromised
- Enable 2FA on all provider accounts
