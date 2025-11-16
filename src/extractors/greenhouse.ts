import { JobData } from "../types.js";

export function extract(): JobData {
  console.log("[Job Tracker] Greenhouse extractor called");

  const url = window.location.href;
  const parsedUrl = new URL(url);

  // Extract job ID and company from URL
  const path = parsedUrl.pathname;
  const parts = path.split("/").filter(Boolean);
  const jobId = parts[parts.length - 1] || "";
  const company = parts[0] || "";

  console.log("[Job Tracker] Greenhouse - Job ID from URL:", jobId);
  console.log("[Job Tracker] Greenhouse - Company from URL:", company);

  // Try multiple selectors for job title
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

  let titleElement: Element | null = null;
  let title = "";

  for (const selector of titleSelectors) {
    titleElement = document.querySelector(selector);
    if (titleElement) {
      title = titleElement.textContent?.trim() || "";
      break;
    }
  }

  console.log(
    "[Job Tracker] Greenhouse - Title element found:",
    !!titleElement
  );
  console.log("[Job Tracker] Greenhouse - Title:", title);

  // Try multiple selectors for location
  const locationSelectors = [
    "div.job__location div",
    ".job__location",
    "[data-qa='job-location']",
    ".job-location",
    "div.job-location",
    ".job-metadata-location",
    "[itemprop='jobLocation']",
  ];

  let locationElement: Element | null = null;
  let location = "";

  for (const selector of locationSelectors) {
    locationElement = document.querySelector(selector);
    if (locationElement) {
      location = locationElement.textContent?.trim() || "";
      break;
    }
  }

  console.log(
    "[Job Tracker] Greenhouse - Location element found:",
    !!locationElement
  );
  console.log("[Job Tracker] Greenhouse - Location:", location);

  const result: JobData = {
    company: company || "",
    jobTitle: title || "",
    location: location || "",
    jobId: jobId || "",
    dateApplied: new Date(),
    jobUrl: url || "",
  };

  console.log("[Job Tracker] Greenhouse - Final result:", result);
  return result;
}
