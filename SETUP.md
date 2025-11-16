# Job Application Tracker Extension - Setup Guide

## Google Sheets Integration Setup

To enable sending job data to Google Sheets, you need to create a Google Apps Script web app.

### Step 1: Create a Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Copy the Sheet ID from the URL (the long string between `/d/` and `/edit`)
   - Example: `https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit`

### Step 2: Create Google Apps Script
1. Go to [Google Apps Script](https://script.google.com)
2. Click "New Project"
3. Replace the default code with the contents of `google-apps-script.gs`
4. Update the `SHEET_ID` variable with your actual Sheet ID
5. Optionally update `SHEET_NAME` if your sheet tab has a different name

### Step 3: Deploy as Web App
1. Click "Deploy" > "New deployment"
2. Click the gear icon ⚙️ next to "Select type" and choose "Web app"
3. Set the following:
   - **Execute as**: Me
   - **Who has access**: Anyone
4. Click "Deploy"
5. Copy the Web app URL (it looks like: `https://script.google.com/macros/s/.../exec`)
6. Click "Authorize access" if prompted and follow the authorization steps

### Step 4: Configure Extension
1. Open the extension popup
2. Paste the Web app URL into the "Google Sheets URL" field
3. Click "Save"
4. You're all set!

## Using the Extension

1. **Navigate to a job posting** on LinkedIn, Greenhouse, or Workday
2. **Open the extension** - it will automatically extract job data
3. **Review and edit** the extracted data if needed
4. **Click "Refresh Data"** to re-extract from the current page
5. **Click "Send to Sheets"** to save the data to your Google Sheet

## Features

- ✅ Automatic job data extraction
- ✅ Editable fields before saving
- ✅ Persistent Google Sheets URL storage
- ✅ Success/error notifications
- ✅ Data refresh functionality
- ✅ Clean, modern UI

## Supported Job Sites

- LinkedIn
- Greenhouse
- Workday

## Troubleshooting

**"Google Sheets URL not configured" error:**
- Make sure you've saved a valid Google Apps Script web app URL

**"Invalid URL format" error:**
- Ensure the URL starts with `https://script.google.com/macros/s/.../exec`

**Data not appearing in Google Sheet:**
- Verify the Sheet ID in your Apps Script matches your actual sheet
- Check that the sheet tab name matches the `SHEET_NAME` variable
- Make sure the web app is deployed with "Anyone" access
