import { JobData } from "../types.js";

export function extract(): JobData {
  const url = window.location.href;
  const parsedUrl = new URL(url);

  // Extract job ID and company from URL
  const path = parsedUrl.pathname;
  const parts = path.split("/").filter(Boolean);
  const jobId = parts[parts.length - 1] || "";
  const company = parts[0] || "";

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

  const result: JobData = {
    company: company || "",
    jobTitle: title || "",
    location: location || "",
    jobId: jobId || "",
    dateApplied: new Date(),
    jobUrl: url || "",
  };

  return result;
}
