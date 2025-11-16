import { extractJobData } from "./extractors/index.js";
import { JobData, Message } from "./types.js";

console.log("[Job Tracker] Content script loaded");

// check if page is loaded and then initialise data
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

// gets initial data on page load
function init() {
  console.log("[Job Tracker] Initializing content script");
  setTimeout(() => {
    const url = window.location.href;
    console.log("[Job Tracker] Extracting job data from:", url);

    const jobData = extractJobData(url);

    if (jobData) {
      console.log("[Job Tracker] Job data extracted:", jobData);
      chrome.runtime.sendMessage(
        {
          type: "JOB_DATA",
          payload: jobData,
        } as Message,
        (response) => {
          if (chrome.runtime.lastError) {
            console.error(
              "[Job Tracker] Error sending message:",
              chrome.runtime.lastError
            );
          } else {
            console.log("[Job Tracker] Job data sent successfully");
          }
        }
      );
    } else {
      console.warn("[Job Tracker] No job data extracted from page");
    }
  }, 1000);
}

// Set up message listener immediately (before page loads)
chrome.runtime.onMessage.addListener(
  (message: Message, sender, sendResponse) => {
    console.log("[Job Tracker] Message received:", message.type);

    if (message.type === "EXTRACT_JOB_DATA") {
      const url = window.location.href;
      console.log("[Job Tracker] Extracting job data on request from:", url);

      try {
        const jobData = extractJobData(url);
        console.log("[Job Tracker] Extracted job data:", jobData);

        if (jobData) {
          sendResponse({ type: "JOB_DATA", payload: jobData });
        } else {
          console.warn("[Job Tracker] No job data could be extracted");
          sendResponse({
            type: "ERROR",
            error: "Could not extract job data from this page",
          });
        }
      } catch (error) {
        console.error("[Job Tracker] Error extracting job data:", error);
        sendResponse({
          type: "ERROR",
          error: `Error extracting job data: ${
            error instanceof Error ? error.message : String(error)
          }`,
        });
      }

      return true; // Indicates we will send a response asynchronously
    }

    return false;
  }
);
