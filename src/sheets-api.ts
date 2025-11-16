import { getAuthToken } from "./oauth.js";

interface SheetsData {
  company: string;
  jobTitle: string;
  location: string;
  jobId: string;
  dateApplied: string;
  jobUrl: string;
}

// Extracts sheet ID from Google Sheets URL
export function extractSheetId(url: string): string | null {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

// Appends a row to Google Sheet using Sheets API v4
export async function appendToSheet(
  sheetId: string,
  data: SheetsData
): Promise<void> {
  let token = await getAuthToken();

  // First, ensure headers exist
  await ensureHeaders(sheetId, token);

  // Append the data
  const values = [
    [
      data.company,
      data.jobTitle,
      data.location || "",
      data.jobId || "",
      data.dateApplied,
      data.jobUrl,
    ],
  ];

  // Use just the sheet name for append - Google Sheets will automatically append to the next row
  const range = encodeURIComponent("Sheet1");
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      values: values,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    if (response.status === 401) {
      // Token expired, remove it and get a new one
      chrome.identity.removeCachedAuthToken({ token }, async () => {
        try {
          const newToken = await getAuthToken();
          return appendToSheet(sheetId, data);
        } catch (error) {
          throw new Error("Failed to refresh authentication token");
        }
      });
      // Return early - the retry will happen in the callback
      return;
    }
    throw new Error(
      errorData.error?.message || "Failed to write to Google Sheets"
    );
  }
}

// Ensures headers exist in the sheet
async function ensureHeaders(sheetId: string, token: string): Promise<void> {
  // Check if sheet has data
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!A1:F1`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.ok) {
    const data = await response.json();
    // If no headers exist, add them
    if (!data.values || data.values.length === 0) {
      await updateSheetRange(sheetId, token, "Sheet1!A1:F1", [
        [
          "Company",
          "Job Title",
          "Location",
          "Job ID",
          "Date Applied",
          "Job URL",
        ],
      ]);
    }
  }
}

// Updates a specific range in the sheet, used to update headers initially
async function updateSheetRange(
  sheetId: string,
  token: string,
  range: string,
  values: string[][]
): Promise<void> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}?valueInputOption=USER_ENTERED`;

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      values: values,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error?.message || "Failed to update Google Sheets"
    );
  }
}
