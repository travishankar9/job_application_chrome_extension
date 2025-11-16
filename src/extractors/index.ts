import { JobData, Extractor } from "../types.js";
import { extract as extractLinkedIn } from "./linkedin.js";
import { extract as extractGreenhouse } from "./greenhouse.js";
import { extract as extractWorkday } from "./workday.js";

// returns appropriate extractor based of the host url
export function getExtractor(url: string): Extractor {
  const hostname = new URL(url).hostname.toLowerCase();
  console.log("[Job Tracker] Hostname:", hostname);

  if (
    hostname.includes("greenhouse.io") ||
    hostname.includes("boards.greenhouse.io") ||
    hostname.includes("job-boards.greenhouse.io")
  ) {
    console.log("[Job Tracker] Using Greenhouse extractor");
    return extractGreenhouse;
  }
  if (
    hostname.includes("myworkdayjobs.com") ||
    hostname.includes("workday.com")
  ) {
    console.log("[Job Tracker] Using Workday extractor");
    return extractWorkday;
  } else {
    console.log("[Job Tracker] Using LinkedIn extractor");
    return extractLinkedIn;
  }
}

// gets the appropriate extractor function for the url
export function extractJobData(url: string): JobData | null {
  console.log("[Job Tracker] extractJobData called with URL:", url);

  const extractor = getExtractor(url);

  if (!extractor) {
    console.error("[Job Tracker] No extractor found for URL");
    return null;
  }

  try {
    const result = extractor();
    console.log("[Job Tracker] Extraction result:", result);
    return result;
  } catch (error) {
    console.error("[Job Tracker] Error extracting job data:", error);
    return null;
  }
}
