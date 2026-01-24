# GitHub App Setup Instructions

## Step 1: Create a GitHub App

1. Go to [GitHub Apps Settings](https://github.com/settings/apps/new)
2. Fill in the app details:
   - **App Name**: MergeShip (or your preferred name)
   - **Homepage URL**: `http://localhost:3000` (or your production URL)
   - **Callback URL**: `http://localhost:3000/api/github/install/callback`
   - **Setup URL**: `http://localhost:3000/maintainer/onboarding`
   - **Webhook**: Disable for now (can enable later)

## Step 2: Configure Permissions

Grant the following permissions:

### Repository Permissions:
- **Contents**: Read
- **Issues**: Read & Write
- **Pull Requests**: Read & Write
- **Metadata**: Read

### Organization Permissions:
- **Members**: Read
- **Administration**: Read

## Step 3: Install App

1. After creating the app, note down:
   - App ID
   - Client ID
   - Client Secret
   - Generate and download Private Key

2. Update your `.env.local`:
   ```bash
   GITHUB_APP_ID=123456
   GITHUB_APP_CLIENT_ID=Iv1.abc123def456
   GITHUB_APP_CLIENT_SECRET=your_secret_here
   GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"
   ```

3. Convert the private key file to a single line:
   ```bash
   awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' your-app.pem
   ```

## Step 4: Run Database Migration

Apply the schema updates to add GitHub App support:

```bash
# If using Supabase CLI
supabase db push

# Or manually run the SQL in Supabase Dashboard
# Copy content from supabase-schema-updates.sql
```

## Step 5: Test the Flow

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to `/maintainer/onboarding`

3. Click "Install GitHub App"

4. Select your organization and authorize

5. You should be redirected to the dashboard with real data!

## Troubleshooting

### "Installation ID is missing"
- Make sure your callback URL is correct in GitHub App settings
- Check that the redirect is properly configured

### "Failed to fetch GitHub data"
- Verify your Private Key is correctly formatted
- Ensure the App has the necessary permissions
- Check that the installation is active

### Token Expired
- Tokens are valid for 8 hours
- The system automatically refreshes them
- If issues persist, reconnect the organization

## Production Deployment

1. Update URLs in GitHub App settings to your production domain
2. Set `NEXT_PUBLIC_APP_URL` to your production URL
3. Ensure all environment variables are set in your hosting provider
4. Test the flow thoroughly before going live
