import { JobData } from "../types.js";

export function extract(): JobData {
  console.log("[Job Tracker] LinkedIn extractor called");

  // extract url
  const url = window.location.href;
  const parsedUrl = new URL(url);
  // Extract job ID from URL
  const jobId = parsedUrl.searchParams.get("currentJobId");
  console.log("[Job Tracker] LinkedIn - Job ID from URL:", jobId);

  // extract company - try multiple selectors
  let companyElement =
    document.querySelector(
      ".job-details-jobs-unified-top-card__company-name a"
    ) ||
    document.querySelector(".jobs-unified-top-card__company-name a") ||
    document.querySelector('a[data-control-name="job_poster"]') ||
    document.querySelector(
      ".job-details-jobs-unified-top-card__primary-description-without-tagline a"
    ) ||
    document.querySelector("a[data-tracking-control-name*='company']");

  let company = companyElement?.textContent?.trim() || "";

  // If not found, try getting from job poster link
  if (!company) {
    const posterLink = document.querySelector(
      'a[data-control-name="job_poster"]'
    );
    company = posterLink?.textContent?.trim() || "";
  }

  console.log(
    "[Job Tracker] LinkedIn - Company element found:",
    !!companyElement
  );
  console.log("[Job Tracker] LinkedIn - Company:", company);

  // Extract job title - try multiple selectors
  let titleElement =
    document.querySelector(".job-details-jobs-unified-top-card__job-title a") ||
    document.querySelector(".jobs-unified-top-card__job-title a") ||
    document.querySelector("h1.job-details-jobs-unified-top-card__job-title") ||
    document.querySelector("h1.jobs-details-top-card__job-title") ||
    document.querySelector(".jobs-details__main-content h1") ||
    document.querySelector('h1[data-test-id="job-title"]');

  let title = titleElement?.textContent?.trim() || "";
  console.log("[Job Tracker] LinkedIn - Title element found:", !!titleElement);
  console.log("[Job Tracker] LinkedIn - Title:", title);

  // extract location - try multiple selectors
  let locationElement =
    document.querySelector(
      "div.job-details-jobs-unified-top-card__primary-description-container span.tvm__text.tvm__text--low-emphasis"
    ) ||
    document.querySelector(
      ".job-details-jobs-unified-top-card__primary-description-without-tagline"
    ) ||
    document.querySelector(
      ".jobs-unified-top-card__primary-description-without-tagline"
    ) ||
    document.querySelector(
      ".jobs-details-top-card__primary-description-without-tagline"
    ) ||
    document.querySelector(
      ".jobs-details__main-content .jobs-details-top-card__job-info span"
    ) ||
    document.querySelector('span[data-test-id="job-location"]');

  let location = locationElement?.textContent?.trim() || "";
  console.log(
    "[Job Tracker] LinkedIn - Location element found:",
    !!locationElement
  );
  console.log("[Job Tracker] LinkedIn - Location:", location);

  const result = {
    company: company,
    jobTitle: title,
    location: location,
    jobId: jobId ?? "",
    dateApplied: new Date(),
    jobUrl: url,
  };

  console.log("[Job Tracker] LinkedIn - Final result:", result);
  return result;
}
