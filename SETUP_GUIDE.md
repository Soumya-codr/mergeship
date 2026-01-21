# 🚀 MergeShip GitHub Authentication Setup Guide

## Prerequisites
- GitHub account
- Supabase account (free tier works)

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign in with GitHub
4. Click "New project"
5. Fill details:
   - **Name**: `mergeship`
   - **Database Password**: Create a strong password
   - **Region**: Choose closest to your location
6. Wait for project to be created (2-3 minutes)

## Step 2: Get Supabase Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (starts with https://...)
   - **anon public key** (starts with eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)
   - **service_role key** (starts with eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)

## Step 3: Create GitHub App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **GitHub Apps** → **New GitHub App**
3. Fill the form:

### Basic Information
```
App name: MergeShip-[YourUsername]
Homepage URL: http://localhost:3000
User authorization callback URL: http://localhost:3000/auth/callback
Setup URL (optional): http://localhost:3000/auth/setup
Webhook URL: http://localhost:3000/api/webhooks/github
Webhook secret: mergeship-webhook-secret-2024
```

### Repository Permissions
- **Contents**: Read
- **Issues**: Read & Write  
- **Pull requests**: Read & Write
- **Metadata**: Read

### Account Permissions
- **Email addresses**: Read
- **Profile**: Read

### Subscribe to Events
- [x] Issues
- [x] Pull requests  
- [x] Push
- [x] Repository

4. Click **Create GitHub App**

## Step 4: Get GitHub App Credentials

After creating the app:

1. **App ID**: Copy from the app settings page
2. **Client ID**: Copy from the app settings page  
3. **Client Secret**: Click "Generate a new client secret" and copy it
4. **Private Key**: Click "Generate a private key" and download the .pem file

## Step 5: Configure Supabase GitHub OAuth

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Find **GitHub** and toggle it ON
3. Enter:
   - **Client ID**: Your GitHub App Client ID
   - **Client Secret**: Your GitHub App Client Secret
4. Click **Save**

## Step 6: Update Environment Variables

Update your `.env.local` file with real values:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# GitHub App Configuration  
GITHUB_APP_ID=your-app-id-here
GITHUB_CLIENT_ID=your-client-id-here
GITHUB_CLIENT_SECRET=your-client-secret-here
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
your-private-key-content-here
-----END RSA PRIVATE KEY-----"
GITHUB_WEBHOOK_SECRET=mergeship-webhook-secret-2024

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-here

# Environment
NODE_ENV=development
```

## Step 7: Run Database Migrations

```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

## Step 8: Test the Setup

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Go to `http://localhost:3000/auth/signin`
3. Click "Continue with GitHub"
4. You should be redirected to GitHub for authorization
5. After authorization, you should be redirected back to your app

## Troubleshooting

### Common Issues:

1. **"Invalid redirect URI"**
   - Make sure callback URL in GitHub App matches exactly: `http://localhost:3000/auth/callback`

2. **"Application not found"**
   - Check if GitHub App Client ID and Secret are correct in Supabase

3. **"Database connection failed"**
   - Verify Supabase URL and keys are correct
   - Make sure database migrations are applied

4. **"Webhook delivery failed"**
   - This is normal during development, webhooks will work once deployed

### Need Help?
- Check browser console for errors
- Check terminal for server errors
- Verify all environment variables are set correctly

---

**Next Steps After Setup:**
- Test sign-in flow
- Check user creation in Supabase dashboard
- Test role-based redirects (contributor/maintainer)