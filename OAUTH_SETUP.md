# OAuth Setup Guide for Google Sheets Integration

This guide will help you set up OAuth authentication so users can directly write to Google Sheets without needing to create Google Apps Script.

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter a project name (e.g., "Job Application Tracker")
4. Click "Create"

## Step 2: Enable Google Sheets API

1. In your project, go to "APIs & Services" → "Library"
2. Search for "Google Sheets API"
3. Click on it and press "Enable"

## Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - Choose "External" user type (unless you're in a Google Workspace)
   - Fill in the required app information
   - Add your email to test users (for testing before publishing)
   - Click "Save and Continue" through the scopes step
   - Click "Save and Continue" on the test users step
   - Click "Back to Dashboard"

4. Back in Credentials:
   - Application type: Select "Chrome App"
   - Name: "Job Application Tracker Extension"
   - **Important**: You need to get your Extension ID first (see Step 4)
   - Click "Create"

## Step 4: Get Your Extension ID

1. Load your extension in Chrome (unpacked)
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Find your extension and copy the "ID" (a long string like `abcdefghijklmnopqrstuvwxyz123456`)

## Step 5: Configure OAuth Client

1. Go back to Google Cloud Console → Credentials
2. Create OAuth 2.0 Client ID (or edit existing):
   - Application type: "Chrome App"
   - Application ID: Paste your Extension ID from Step 4
   - Click "Create"
3. Copy the **Client ID** (it looks like: `YOUR_CLIENT_ID.apps.googleusercontent.com`)

## Step 6: Update Manifest.json

1. Open `manifest.json` in your project
2. Find the `oauth2` section:
   ```json
   "oauth2": {
     "client_id": "YOUR_CLIENT_ID.apps.googleusercontent.com",
     "scopes": [
       "https://www.googleapis.com/auth/spreadsheets"
     ]
   }
   ```
3. Replace `YOUR_CLIENT_ID.apps.googleusercontent.com` with your actual Client ID from Step 5
4. Save the file

## Step 7: Test the Integration

1. Reload your extension in Chrome (`chrome://extensions/` → Reload)
2. Open the extension popup
3. Click "Sign in with Google"
4. Authorize the extension to access Google Sheets
5. Paste a Google Sheets URL
6. Try sending data to verify it works

## Troubleshooting

**"Invalid client" error:**
- Make sure you're using the correct Extension ID in the OAuth client configuration
- Ensure the Client ID in `manifest.json` matches your OAuth client ID

**"Access denied" error:**
- Make sure Google Sheets API is enabled in your Google Cloud project
- Verify the OAuth consent screen is configured
- Check that you've added yourself as a test user (if in testing phase)

**Token refresh issues:**
- The extension handles token refresh automatically
- If issues persist, try signing out and signing in again

## User Workflow

Once set up, users can:
1. Click "Sign in with Google" to authenticate
2. Paste their Google Sheets URL directly (no Apps Script needed!)
3. Click "Send to Sheets" to write data

The extension will automatically:
- Create headers if the sheet is empty
- Append new rows with job data
- Handle authentication and token refresh


