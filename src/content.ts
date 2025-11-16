import { extractJobData } from "./extractors/index.js";
import { JobData, Message } from "./types.js";

// check if page is loaded and then initialise data
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

// gets initial data on page load
function init() {
  setTimeout(() => {
    const url = window.location.href;

    const jobData = extractJobData(url);

    if (jobData) {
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
    if (message.type === "EXTRACT_JOB_DATA") {
      const url = window.location.href;

      try {
        const jobData = extractJobData(url);

        if (jobData) {
          sendResponse({ type: "JOB_DATA", payload: jobData });
        } else {
          sendResponse({
            type: "ERROR",
            error: "Could not extract job data from this page",
          });
        }
      } catch (error) {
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
