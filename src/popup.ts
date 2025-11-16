import { JobData, Message } from "./types.js";
import { getAuthToken, removeAuthToken, isAuthenticated } from "./oauth.js";
import { extractSheetId, appendToSheet } from "./sheets-api.js";

interface SheetsData {
  company: string;
  jobTitle: string;
  location: string;
  jobId: string;
  dateApplied: string;
  jobUrl: string;
}

// Formats a Date object as YYYY-MM-DD (date only, no timestamp)
function formatDateOnly(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const elements = {
  sheetsUrl: document.getElementById("sheetsUrl") as HTMLInputElement,
  saveSheetsUrl: document.getElementById("saveSheetsUrl") as HTMLButtonElement,
  company: document.getElementById("company") as HTMLInputElement,
  jobTitle: document.getElementById("jobTitle") as HTMLInputElement,
  location: document.getElementById("location") as HTMLInputElement,
  jobId: document.getElementById("jobId") as HTMLInputElement,
  jobUrl: document.getElementById("jobUrl") as HTMLInputElement,
  refreshData: document.getElementById("refreshData") as HTMLButtonElement,
  sendToSheets: document.getElementById("sendToSheets") as HTMLButtonElement,
  notification: document.getElementById("notification") as HTMLDivElement,
  authButton: document.getElementById("authButton") as HTMLButtonElement,
  darkModeToggle: document.getElementById(
    "darkModeToggle"
  ) as HTMLButtonElement,
};

// Displays a notification message to the user with automatic hide for success/info types
function showNotification(message: string, type: "success" | "error" | "info") {
  elements.notification.textContent = message;
  elements.notification.className = `notification ${type}`;
  elements.notification.classList.remove("hidden");

  if (type === "success" || type === "info") {
    setTimeout(() => {
      // hide the notifcation after 3 sec
      elements.notification.classList.add("hidden");
    }, 3000);
  }
}

// Loads the saved Google Sheets URL from storage and populates the input field
function loadSheetsUrl(): void {
  chrome.storage.local.get("sheetsUrl", (result: { sheetsUrl?: string }) => {
    if (result.sheetsUrl) {
      elements.sheetsUrl.value = result.sheetsUrl;
    }
  });
}

// Validates and saves the Google Sheets URL to persistent storage
function saveSheetsUrl(): void {
  const url = elements.sheetsUrl.value.trim();
  if (!url) {
    showNotification("Please enter a valid Google Sheets URL", "error");
    return;
  }

  const sheetId = extractSheetId(url);
  if (!sheetId) {
    showNotification(
      "Invalid Google Sheets URL. Please paste a URL like: https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit",
      "error"
    );
    return;
  }

  chrome.storage.local.set({ sheetsUrl: url }, () => {
    showNotification("Google Sheets URL saved successfully", "success");
  });
}

// Loads job data from storage and populates all form fields
function loadJobData(): void {
  chrome.storage.local.get("jobData", (result: { jobData?: JobData }) => {
    if (result.jobData) {
      const jobData: JobData = result.jobData;
      elements.company.value = jobData.company || "";
      elements.jobTitle.value = jobData.jobTitle || "";
      elements.location.value = jobData.location || "";
      elements.jobId.value = jobData.jobId || "";
      elements.jobUrl.value = jobData.jobUrl || "";
    }
  });
}

// Requests fresh job data extraction from the current page via content script
async function refreshData(): Promise<void> {
  showNotification("Refreshing data...", "info");

  // First, get the active tab to ensure we're on the right page
  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    if (chrome.runtime.lastError || !tabs[0]?.id) {
      showNotification("Error: Could not get active tab", "error");
      return;
    }

    const tabId = tabs[0].id;
    const tabUrl = tabs[0].url || "";

    console.log("[Job Tracker Popup] Refreshing data from tab:", tabId, tabUrl);

    // Try to send message to content script first
    try {
      chrome.tabs.sendMessage(
        tabId,
        { type: "EXTRACT_JOB_DATA" } as Message,
        async (response: Message | undefined) => {
          if (chrome.runtime.lastError) {
            const errorMsg =
              chrome.runtime.lastError.message || "Unknown error";
            console.error(
              "[Job Tracker Popup] Error:",
              chrome.runtime.lastError
            );

            // Check if content script is not loaded - inject it programmatically
            if (
              errorMsg.includes("Receiving end does not exist") ||
              errorMsg.includes("Could not establish connection")
            ) {
              console.log(
                "[Job Tracker Popup] Content script not loaded, injecting..."
              );
              await injectContentScriptAndExtract(tabId);
              return;
            } else {
              showNotification(`Error: ${errorMsg}`, "error");
              return;
            }
          }

          handleExtractionResponse(response);
        }
      );
    } catch (error) {
      console.error("[Job Tracker Popup] Error sending message:", error);
      await injectContentScriptAndExtract(tabId);
    }
  });
}

// Injects content script and extracts data
async function injectContentScriptAndExtract(tabId: number): Promise<void> {
  try {
    console.log(
      "[Job Tracker Popup] Content script not loaded, extracting directly..."
    );

    // Wait a bit for LinkedIn's dynamic content to load
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Extract data directly from the page
    const results = await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: extractJobDataFromPage,
    });

    if (results && results[0]?.result) {
      const extractedData = results[0].result;
      if (extractedData && extractedData.jobUrl) {
        // Convert dateApplied string (YYYY-MM-DD) back to Date for JobData type
        // Parse YYYY-MM-DD format to create a date in local timezone
        const dateStr = extractedData.dateApplied;
        const [year, month, day] = dateStr.split("-").map(Number);
        const dateApplied = new Date(year, month - 1, day);

        const jobData: JobData = {
          ...extractedData,
          dateApplied: dateApplied,
        };
        handleExtractionResponse({
          type: "JOB_DATA",
          payload: jobData,
        } as Message);
      } else {
        showNotification(
          "Could not extract job data from this page. Make sure you're viewing a job posting.",
          "error"
        );
      }
    } else {
      showNotification(
        "Could not extract job data. Make sure you're on a valid job posting page.",
        "error"
      );
    }
  } catch (error) {
    console.error("[Job Tracker Popup] Error extracting data:", error);
    showNotification(
      "Error: Could not extract data from this page. Please try refreshing the page.",
      "error"
    );
  }
}

// Helper to find element using multiple selectors (runs in page context)
function findElement(selectors: string[]): Element | null {
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element;
    }
  }
  return null;
}

// Function to extract job data directly from the page (runs in page context)
// Must be self-contained - cannot call other functions from popup.ts
function extractJobDataFromPage() {
  console.log("[Job Tracker] Direct extraction started");

  // Helper function inline (must be self-contained)
  function findElement(selectors: string[]): Element | null {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element;
      }
    }
    return null;
  }

  // Format date as YYYY-MM-DD (date only, no timestamp)
  function formatDateOnly(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  const url = window.location.href;
  console.log("[Job Tracker] URL:", url);

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch (e) {
    console.error("[Job Tracker] Invalid URL:", e);
    return {
      company: "",
      jobTitle: "",
      location: "",
      jobId: "",
      dateApplied: formatDateOnly(new Date()),
      jobUrl: url,
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  console.log("[Job Tracker] Hostname:", hostname);

  // Detect platform
  let platform: "linkedin" | "greenhouse" | "workday" = "linkedin";

  if (
    hostname.includes("greenhouse.io") ||
    hostname.includes("boards.greenhouse.io") ||
    hostname.includes("job-boards.greenhouse.io")
  ) {
    platform = "greenhouse";
    console.log("[Job Tracker] Platform: Greenhouse");
  } else if (
    hostname.includes("myworkdayjobs.com") ||
    hostname.includes("workday.com")
  ) {
    platform = "workday";
    console.log("[Job Tracker] Platform: Workday");
  } else {
    platform = "linkedin";
    console.log("[Job Tracker] Platform: LinkedIn");
  }

  let company = "";
  let title = "";
  let location = "";
  let jobId = "";

  // Extract based on platform
  if (platform === "linkedin") {
    // LinkedIn extraction
    jobId = parsedUrl.searchParams.get("currentJobId") || "";

    const companySelectors = [
      ".job-details-jobs-unified-top-card__company-name a",
      ".jobs-unified-top-card__company-name a",
      'a[data-control-name="job_poster"]',
      ".job-details-jobs-unified-top-card__primary-description-without-tagline a",
      "a[data-tracking-control-name*='company']",
      ".jobs-details-top-card__company-name a",
      ".jobs-details__main-content a[data-control-name='job_poster']",
    ];

    let companyElement = findElement(companySelectors);
    company = companyElement?.textContent?.trim() || "";

    if (!company) {
      const posterLink = document.querySelector(
        'a[data-control-name="job_poster"]'
      );
      company = posterLink?.textContent?.trim() || "";
    }

    const titleSelectors = [
      ".job-details-jobs-unified-top-card__job-title a",
      ".jobs-unified-top-card__job-title a",
      "h1.job-details-jobs-unified-top-card__job-title",
      "h1.jobs-details-top-card__job-title",
      ".jobs-details__main-content h1",
      'h1[data-test-id="job-title"]',
      ".jobs-details-top-card__job-title",
      "h1.topcard__title",
    ];

    const titleElement = findElement(titleSelectors);
    title = titleElement?.textContent?.trim() || "";

    const locationSelectors = [
      "div.job-details-jobs-unified-top-card__primary-description-container span.tvm__text.tvm__text--low-emphasis",
      ".job-details-jobs-unified-top-card__primary-description-without-tagline",
      ".jobs-unified-top-card__primary-description-without-tagline",
      ".jobs-details-top-card__primary-description-without-tagline",
      ".jobs-details__main-content .jobs-details-top-card__job-info span",
      'span[data-test-id="job-location"]',
      ".jobs-details-top-card__job-info span",
      ".topcard__flavor--bullet",
    ];

    const locationElement = findElement(locationSelectors);
    location = locationElement?.textContent?.trim() || "";
  } else if (platform === "greenhouse") {
    // Greenhouse extraction
    const path = parsedUrl.pathname;
    const parts = path.split("/").filter(Boolean);
    jobId = parts[parts.length - 1] || "";
    company = parts[0] || "";

    const titleSelectors = [
      "div.job__title h1",
      "h1.job__title",
      "h1.job-title",
      ".job-title h1",
      "h2.job-title",
      "[data-qa='job-title']",
      ".job-detail-title h1",
      "h1[itemprop='title']",
    ];

    const titleElement = findElement(titleSelectors);
    title = titleElement?.textContent?.trim() || "";

    const locationSelectors = [
      "div.job__location div",
      ".job__location",
      "[data-qa='job-location']",
      ".job-location",
      "div.job-location",
      ".job-metadata-location",
      "[itemprop='jobLocation']",
    ];

    const locationElement = findElement(locationSelectors);
    location = locationElement?.textContent?.trim() || "";
  } else if (platform === "workday") {
    // Workday extraction
    company = hostname.split(".")[0] || "";

    const jobIdSelectors = [
      'div[data-automation-id="requisitionId"] dd.css-129m7dg',
      'dd[data-automation-id="requisitionId"]',
      '[data-automation-id="requisitionId"]',
      "dd.css-129m7dg",
    ];

    const jobIdElement = findElement(jobIdSelectors);
    jobId = jobIdElement?.textContent?.trim() || "";

    if (!jobId) {
      const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
      if (pathParts.length > 0) {
        jobId = pathParts[pathParts.length - 1];
      }
    }

    const titleSelectors = [
      'h2[data-automation-id="jobPostingHeader"]',
      'h1[data-automation-id="jobPostingHeader"]',
      '[data-automation-id="jobPostingHeader"]',
      "h2.job-title",
      ".job-title h2",
      '[data-automation-id="jobTitle"]',
      "h1.job-title",
    ];

    const titleElement = findElement(titleSelectors);
    if (titleElement) {
      const text = titleElement.textContent?.trim() || "";
      title = text.split(" at ")[0].trim();
    }

    const locationSelectors = [
      'div[data-automation-id="locations"] dd.css-129m7dg',
      'dd[data-automation-id="locations"]',
      '[data-automation-id="locations"]',
      'div[data-automation-id="locations"]',
      '[data-automation-id="jobLocation"]',
      '.css-129m7dg[data-automation-id="locations"]',
    ];

    const locationElement = findElement(locationSelectors);
    location = locationElement?.textContent?.trim() || "";
  }

  console.log("[Job Tracker] Extracted - Company:", company);
  console.log("[Job Tracker] Extracted - Title:", title);
  console.log("[Job Tracker] Extracted - Location:", location);
  console.log("[Job Tracker] Extracted - Job ID:", jobId);

  const result = {
    company: company || "",
    jobTitle: title || "",
    location: location || "",
    jobId: jobId || "",
    dateApplied: formatDateOnly(new Date()),
    jobUrl: url,
  };

  console.log("[Job Tracker] Direct extraction result:", result);
  return result;
}

// Handles the extraction response from content script
function handleExtractionResponse(response: Message | undefined): void {
  if (response && response.type === "JOB_DATA" && response.payload) {
    const jobData = response.payload;
    console.log("[Job Tracker Popup] Received job data:", jobData);

    chrome.storage.local.set({ jobData: jobData }, () => {
      loadJobData();
      showNotification("Data refreshed successfully", "success");
    });
  } else if (response && response.type === "ERROR") {
    showNotification(
      response.error || "Could not extract job data from this page",
      "error"
    );
  } else {
    console.warn("[Job Tracker Popup] Unexpected response:", response);
    showNotification("No job data found on this page", "error");
  }
}

// Clears all form fields
function clearFields(): void {
  elements.company.value = "";
  elements.jobTitle.value = "";
  elements.location.value = "";
  elements.jobId.value = "";
  elements.jobUrl.value = "";
}

// Extracts and returns job data from all form fields as SheetsData object
function getJobDataFromFields(): SheetsData {
  return {
    company: elements.company.value.trim(),
    jobTitle: elements.jobTitle.value.trim(),
    location: elements.location.value.trim(),
    jobId: elements.jobId.value.trim(),
    dateApplied: formatDateOnly(new Date()), // Always use today's date
    jobUrl: elements.jobUrl.value.trim(),
  };
}

// Validates that required fields (company, jobTitle, jobUrl) are filled
function validateJobData(data: SheetsData): boolean {
  if (!data.company) {
    showNotification("Company name is required", "error");
    return false;
  }
  if (!data.jobTitle) {
    showNotification("Job title is required", "error");
    return false;
  }
  if (!data.jobUrl) {
    showNotification("Job URL is required", "error");
    return false;
  }
  return true;
}

// Handles Google OAuth login/logout based on current state
async function handleAuth(): Promise<void> {
  // Check button state first - UI state takes precedence
  const buttonState = elements.authButton.getAttribute("data-signed-in");
  const isButtonSignedIn = buttonState === "true";
  
  // Also check actual auth state
  const authenticated = await isAuthenticated();
  
  // If button shows "Sign in", always try to sign in (ignore cached auth state)
  // This handles the case where we just signed out but token cache hasn't cleared
  if (!isButtonSignedIn) {
    // Sign in
    try {
      elements.authButton.disabled = true;
      const textSpan = elements.authButton.querySelector('.auth-button-text') as HTMLSpanElement;
      if (textSpan) textSpan.textContent = "Signing in...";

      console.log("Extension ID:", chrome.runtime.id);
      console.log("Attempting to get auth token...");

      await getAuthToken();
      
      // Update UI to reflect login state
      await updateAuthUI();
      
      showNotification("Successfully signed in!", "success");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to sign in";
      console.error("Login error:", error);
      showNotification(errorMessage, "error");
      // Update UI to reflect actual auth state
      await updateAuthUI();
    } finally {
      elements.authButton.disabled = false;
    }
    return; // Exit early - we signed in
  }
  
  // Button shows "Signed in" or we're actually authenticated - sign out
  if (isButtonSignedIn || authenticated) {
    // Sign out
    try {
      elements.authButton.disabled = true;
      const hoverText = elements.authButton.querySelector('.auth-button-hover') as HTMLSpanElement;
      const textSpan = elements.authButton.querySelector('.auth-button-text') as HTMLSpanElement;
      
      if (textSpan) textSpan.textContent = "Signing out...";
      if (hoverText) hoverText.textContent = "";

      await removeAuthToken();
      
      // Immediately update UI to show signed out state
      // Don't wait for isAuthenticated() since token cache might delay
      elements.authButton.setAttribute("data-signed-in", "false");
      if (textSpan) textSpan.textContent = "Sign in";
      if (hoverText) hoverText.style.display = "none";
      
      showNotification("Successfully signed out", "success");
    } catch (error) {
      showNotification("Failed to sign out", "error");
      // Still update UI on error - force signed out state
      elements.authButton.setAttribute("data-signed-in", "false");
      const errorTextSpan = elements.authButton.querySelector('.auth-button-text') as HTMLSpanElement;
      const errorHoverText = elements.authButton.querySelector('.auth-button-hover') as HTMLSpanElement;
      if (errorTextSpan) errorTextSpan.textContent = "Sign in";
      if (errorHoverText) errorHoverText.style.display = "none";
    } finally {
      elements.authButton.disabled = false;
    }
  }
}

// Updates authentication UI based on current auth status
async function updateAuthUI(): Promise<void> {
  const authenticated = await isAuthenticated();
  const textSpan = elements.authButton.querySelector('.auth-button-text') as HTMLSpanElement;
  const hoverSpan = elements.authButton.querySelector('.auth-button-hover') as HTMLSpanElement;
  
  if (authenticated) {
    elements.authButton.setAttribute("data-signed-in", "true");
    if (textSpan) textSpan.textContent = "Signed in";
    if (hoverSpan) {
      hoverSpan.textContent = "Sign out";
      hoverSpan.style.display = "inline-block";
    }
  } else {
    elements.authButton.setAttribute("data-signed-in", "false");
    if (textSpan) textSpan.textContent = "Sign in";
    if (hoverSpan) {
      hoverSpan.textContent = "Sign out";
      hoverSpan.style.display = "none";
    }
  }
}

// Sends job data to Google Sheets via Google Sheets API v4
async function sendToGoogleSheets(data: SheetsData): Promise<void> {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    throw new Error("Please sign in with Google first");
  }

  return new Promise(async (resolve, reject) => {
    chrome.storage.local.get(
      "sheetsUrl",
      async (result: { sheetsUrl?: string }) => {
        if (!result.sheetsUrl) {
          reject(new Error("Google Sheets URL not configured"));
          return;
        }

        try {
          const sheetsUrl = result.sheetsUrl.trim();
          const sheetId = extractSheetId(sheetsUrl);

          if (!sheetId) {
            reject(
              new Error(
                "Invalid Google Sheets URL format. Please paste a valid Google Sheets URL."
              )
            );
            return;
          }

          await appendToSheet(sheetId, data);
          resolve();
        } catch (error) {
          reject(error);
        }
      }
    );
  });
}

// Handles the "Send to Sheets" button click: validates, sends data, clears fields, shows notifications
async function handleSendToSheets(): Promise<void> {
  const jobData = getJobDataFromFields();

  if (!validateJobData(jobData)) {
    return;
  }

  elements.sendToSheets.disabled = true;
  elements.sendToSheets.textContent = "Sending...";

  try {
    await sendToGoogleSheets(jobData);
    showNotification("Data sent to Google Sheets successfully!", "success");
    clearFields();
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to send data to Google Sheets";
    showNotification(errorMessage, "error");
  } finally {
    elements.sendToSheets.disabled = false;
    elements.sendToSheets.textContent = "Send to Sheets";
  }
}

// Loads dark mode preference from storage and applies it
function loadDarkMode(): void {
  chrome.storage.local.get("darkMode", (result: { darkMode?: boolean }) => {
    const isDarkMode = result.darkMode ?? false;
    applyDarkMode(isDarkMode);
  });
}

// Applies dark mode to the page
function applyDarkMode(isDark: boolean): void {
  if (isDark) {
    document.body.classList.add("dark");
  } else {
    document.body.classList.remove("dark");
  }
}

// Toggles dark mode and saves preference
function toggleDarkMode(): void {
  const isCurrentlyDark = document.body.classList.contains("dark");
  const newDarkModeState = !isCurrentlyDark;

  applyDarkMode(newDarkModeState);

  // Save preference
  chrome.storage.local.set({ darkMode: newDarkModeState }, () => {
    console.log("[Job Tracker] Dark mode preference saved:", newDarkModeState);
  });
}

// Initializes the popup: loads saved data, sets up event listeners
function init(): void {
  loadSheetsUrl();
  loadJobData();
  loadDarkMode(); // Load dark mode preference
  updateAuthUI(); // Check auth status on load

  elements.saveSheetsUrl.addEventListener("click", saveSheetsUrl);
  elements.refreshData.addEventListener("click", refreshData);
  elements.sendToSheets.addEventListener("click", handleSendToSheets);
  elements.authButton.addEventListener("click", handleAuth);
  elements.darkModeToggle.addEventListener("click", toggleDarkMode);

  elements.sheetsUrl.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      saveSheetsUrl();
    }
  });

  // Automatically refresh data when popup opens
  // Add a small delay to ensure popup is fully rendered
  setTimeout(() => {
    refreshData();
  }, 200);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
