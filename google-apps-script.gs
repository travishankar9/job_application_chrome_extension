/**
 * Google Apps Script for Job Application Tracker Extension
 * 
 * Setup Instructions:
 * 1. Go to https://script.google.com
 * 2. Create a new project
 * 3. Replace the default code with this code
 * 4. Update the SHEET_ID variable with your Google Sheet ID
 * 5. Deploy as a web app:
 *    - Click "Deploy" > "New deployment"
 *    - Select type "Web app"
 *    - Set "Execute as" to "Me"
 *    - Set "Who has access" to "Anyone"
 *    - Click "Deploy"
 * 6. Copy the web app URL and paste it into the extension
 */

// Replace this with your Google Sheet ID (found in the Sheet URL: /d/SHEET_ID/edit)
const SHEET_ID = 'YOUR_SHEET_ID_HERE';

// Name of the sheet tab where data should be written
const SHEET_NAME = 'Sheet1';

/**
 * Handle POST requests from the Chrome extension
 */
function doPost(e) {
  try {
    // Parse the JSON data from the request
    const data = JSON.parse(e.postData.contents);
    
    // Open the spreadsheet
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    
    // If the sheet doesn't exist, create it with headers
    if (!sheet) {
      throw new Error(`Sheet "${SHEET_NAME}" not found. Please create it or update SHEET_NAME.`);
    }
    
    // Check if headers exist (first row)
    if (sheet.getLastRow() === 0) {
      // Add headers if sheet is empty
      sheet.appendRow(['Company', 'Job Title', 'Location', 'Job ID', 'Date Applied', 'Job URL']);
    }
    
    // Append the job data
    sheet.appendRow([
      data.company || '',
      data.jobTitle || '',
      data.location || '',
      data.jobId || '',
      data.dateApplied || '',
      data.jobUrl || ''
    ]);
    
    // Return success response
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'Data added successfully'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // Return error response
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle GET requests (for testing)
 */
function doGet(e) {
  return ContentService.createTextOutput('Job Application Tracker - Web App is running').setMimeType(ContentService.MimeType.TEXT);
}
