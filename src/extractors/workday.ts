import { JobData } from "../types.js";

export function extract(): JobData {
  console.log("[Job Tracker] Workday extractor called");

  const url = window.location.href;
  const parsedUrl = new URL(url);

  // Extract company name from hostname (e.g., "company" from "company.myworkdayjobs.com")
  const hostname = parsedUrl.hostname.toLowerCase();
  let company = hostname.split(".")[0] || "";

  // Try to get company from page as well
  const companySelectors = [
    '[data-automation-id="jobPostingHeader"] span',
    ".css-129m7dg span",
    '[data-automation-id="jobTitle"]',
    'h2[data-automation-id="jobPostingHeader"] span',
  ];

  for (const selector of companySelectors) {
    const companyElement = document.querySelector(selector);
    if (companyElement) {
      const companyText = companyElement.textContent?.trim();
      // Sometimes company name might be in the header, extract it if it looks like a company
      if (companyText && companyText.length > 0) {
        // This is a fallback - URL-based extraction is more reliable
      }
    }
  }

  console.log("[Job Tracker] Workday - Company from hostname:", company);

  // Try multiple selectors for job ID
  const jobIdSelectors = [
    'div[data-automation-id="requisitionId"] dd.css-129m7dg',
    'dd[data-automation-id="requisitionId"]',
    '[data-automation-id="requisitionId"]',
    "dd.css-129m7dg",
  ];

  let jobIdElement: Element | null = null;
  let jobId = "";

  for (const selector of jobIdSelectors) {
    jobIdElement = document.querySelector(selector);
    if (jobIdElement) {
      jobId = jobIdElement.textContent?.trim() || "";
      break;
    }
  }

  // Also try to extract from URL if available
  if (!jobId) {
    const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
    if (pathParts.length > 0) {
      jobId = pathParts[pathParts.length - 1];
    }
  }

  console.log("[Job Tracker] Workday - Job ID element found:", !!jobIdElement);
  console.log("[Job Tracker] Workday - Job ID:", jobId);

  // Try multiple selectors for job title
  const titleSelectors = [
    'h2[data-automation-id="jobPostingHeader"]',
    'h1[data-automation-id="jobPostingHeader"]',
    '[data-automation-id="jobPostingHeader"]',
    "h2.job-title",
    ".job-title h2",
    '[data-automation-id="jobTitle"]',
    "h1.job-title",
  ];

  let titleElement: Element | null = null;
  let title = "";

  for (const selector of titleSelectors) {
    titleElement = document.querySelector(selector);
    if (titleElement) {
      // Get text content, but might need to extract just the title part if there's company name
      const text = titleElement.textContent?.trim() || "";
      // Sometimes title might include company name, try to clean it up
      title = text.split(" at ")[0].trim(); // Remove " at Company Name" if present
      if (title) break;
    }
  }

  console.log("[Job Tracker] Workday - Title element found:", !!titleElement);
  console.log("[Job Tracker] Workday - Title:", title);

  // Try multiple selectors for location
  const locationSelectors = [
    'div[data-automation-id="locations"] dd.css-129m7dg',
    'dd[data-automation-id="locations"]',
    '[data-automation-id="locations"]',
    'div[data-automation-id="locations"]',
    '[data-automation-id="jobLocation"]',
    '.css-129m7dg[data-automation-id="locations"]',
  ];

  let locationElement: Element | null = null;
  let location = "";

  for (const selector of locationSelectors) {
    locationElement = document.querySelector(selector);
    if (locationElement) {
      location = locationElement.textContent?.trim() || "";
      if (location) break;
    }
  }

  console.log(
    "[Job Tracker] Workday - Location element found:",
    !!locationElement
  );
  console.log("[Job Tracker] Workday - Location:", location);

  const result: JobData = {
    company: company || "",
    jobTitle: title || "",
    location: location || "",
    jobId: jobId || "",
    dateApplied: new Date(),
    jobUrl: url || "",
  };

  console.log("[Job Tracker] Workday - Final result:", result);
  return result;
}
