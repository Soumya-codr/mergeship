# GitHub App Slug Configuration

## Quick Fix for "YOUR_APP_NAME" Error

When you see a 404 error after entering organization name, it means your GitHub App slug is not configured.

### Option 1: Add to .env.local (Recommended)

```bash
# Add this to your .env.local file
GITHUB_APP_SLUG=your-app-slug-here
```

To find your app slug:
1. Go to https://github.com/settings/apps
2. Click on your app
3. The slug is in the URL: `github.com/settings/apps/YOUR-SLUG-HERE`
4. Or it's the URL-friendly version of your app name

### Option 2: Use Default

If you named your GitHub App "mergeship" or "MergeShip", the code will automatically use `mergeship` as the slug.

### Testing

After adding the slug:
1. Restart your dev server: `npm run dev`
2. Go to `/maintainer/onboarding`
3. Enter org name and click "Install GitHub App"
4. You should be redirected to the correct GitHub installation page

### Example

If your app is named "MergeShip Pro", the slug might be:
- `mergeship-pro`
- `mergeship_pro`  
- `mergeshippr`

Check your GitHub App settings to confirm!
