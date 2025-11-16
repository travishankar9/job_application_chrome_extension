/**
 * class acts as message handler for different messages, will receive messages
 * and act accordingly
 */

import { Message, JobData } from "./types.js";

// Listen for JOB_DATA message and store the job data in local storage for frontend to read
chrome.runtime.onMessage.addListener(
  (message: Message, sender, sendResponse) => {
    if (message.type === "JOB_DATA") {
      if (message.payload) {
        chrome.storage.local.set({ jobData: message.payload }, () => {
          console.log("Job data stored:", message.payload);
        });
      }
    }

    // if user opens popup send message to get fresh data
    if (message.type === "GET_JOB_DATA") {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(
            tabs[0].id,
            { type: "EXTRACT_JOB_DATA" },
            (response) => {
              if (response) {
                sendResponse(response);
              }
            }
          );
        }
      });
      return true;
    }

    return true;
  }
);

// check for tab change and clears job data if appropriate
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // delete on new tab load and new tab has valid url
  if (changeInfo.status === "complete" && tab.url) {
    chrome.storage.local.remove("jobData");
  }
});
