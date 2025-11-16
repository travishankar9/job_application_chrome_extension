# OAuth "Failed to get auth token" Troubleshooting

## Quick Fixes

### 1. Check Extension ID Match (Most Common Issue)

The OAuth client in Google Cloud Console **must** use the exact Extension ID from Chrome.

**Steps:**
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Find your extension and copy the **Extension ID** (long string like `abcdefghijklmnopqrstuvwxyz123456`)
4. Go to [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
5. Find your OAuth 2.0 Client ID (the one that matches your client_id in manifest.json)
6. Click to edit it
7. Under "Application type" → "Chrome App"
8. Verify the "Application ID" field matches your Extension ID exactly
9. If it doesn't match, update it and save
10. **Reload your extension** in Chrome (`chrome://extensions/` → click reload icon)

### 2. Verify OAuth Consent Screen is Configured

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to "APIs & Services" → "OAuth consent screen"
3. Ensure:
   - App name is set
   - User support email is set
   - Your email is added to "Test users" (if app is in testing mode)
   - App domain and scopes are configured
4. Click "Save and Continue" through all steps

### 3. Check Google Sheets API is Enabled

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to "APIs & Services" → "Library"
3. Search for "Google Sheets API"
4. Ensure it shows "Enabled" (if not, click "Enable")

### 4. Verify Manifest.json Client ID

1. Open `manifest.json` in your project
2. Check that the `client_id` in the `oauth2` section matches your OAuth client ID from Google Cloud Console
3. Make sure there are no extra spaces or quotes
4. **Rebuild the extension**: `npm run build`
5. **Reload the extension** in Chrome

### 5. Clear Cached Tokens

Sometimes cached tokens cause issues:

1. In Chrome, go to `chrome://extensions/`
2. Find your extension
3. Click "Details"
4. Scroll down and click "Inspect views: service worker" (if available)
5. In the console, type: `chrome.identity.getAuthToken({interactive: false}, console.log)`
6. If there's a cached token, you might see it
7. Try signing out and signing in again from the extension

### 6. Check Browser Console for Detailed Errors

1. Open the extension popup
2. Right-click on the popup and select "Inspect"
3. Go to the Console tab
4. Click "Sign in with Google"
5. Look for error messages - they should now be more detailed

Common error messages:
- **"OAuth2 client ID not found"** → Extension ID mismatch
- **"Access denied"** → OAuth consent screen not configured or you're not a test user
- **"Invalid client"** → Client ID in manifest doesn't match Google Cloud Console
- **"redirect_uri_mismatch"** → Extension ID in OAuth client doesn't match actual Extension ID

## Debugging Steps

1. **Check the Extension ID:**
   - The extension now logs its ID to the console when you click "Sign in"
   - Compare this ID with the one in Google Cloud Console OAuth client

2. **Verify OAuth Client Configuration:**
   - In Google Cloud Console → Credentials
   - Find your OAuth client with the ID: `309096905956-48gs0p7p4q6ntsdjocagjndescht3n1h`
   - Check that "Application type" is "Chrome App"
   - Verify "Application ID" matches your extension ID

3. **Test with a Fresh Extension:**
   - Remove the extension from Chrome
   - Rebuild: `npm run build`
   - Load it again as unpacked
   - Get the new Extension ID
   - Update Google Cloud Console OAuth client with the new ID

## Still Not Working?

If you're still getting errors after checking all the above:

1. **Check the error message in the browser console** - it should now show more details
2. **Verify the error message format** - look for specific OAuth error codes
3. **Make sure you're using the latest manifest.json** - the one in `dist/` should match the source

The most common issue is #1 (Extension ID mismatch) - double-check this first!
