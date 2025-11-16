// OAuth helper functions for Google authentication

// Gets OAuth token using Chrome Identity API
export function getAuthToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken(
      { interactive: true },
      (result: string | chrome.identity.GetAuthTokenResult | undefined) => {
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message || "Unknown error";
          console.error("OAuth Error:", chrome.runtime.lastError);
          reject(new Error(`OAuth error: ${errorMsg}`));
          return;
        }
        // Handle both string token (legacy) and GetAuthTokenResult object
        if (typeof result === "string") {
          resolve(result);
          return;
        }
        if (result && typeof result === "object" && result.token) {
          resolve(result.token);
          return;
        }
        console.error("No token in result:", result);
        reject(new Error("Failed to get auth token: No token returned"));
      }
    );
  });
}

// Removes OAuth token (logout)
export function removeAuthToken(): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken(
      { interactive: false },
      (result: string | chrome.identity.GetAuthTokenResult | undefined) => {
        let token: string | undefined;
        if (typeof result === "string") {
          token = result;
        } else if (result && typeof result === "object" && result.token) {
          token = result.token;
        }
        if (token) {
          chrome.identity.removeCachedAuthToken({ token }, () => {
            resolve();
          });
        } else {
          resolve();
        }
      }
    );
  });
}

// Checks if user is authenticated
export function isAuthenticated(): Promise<boolean> {
  return new Promise((resolve) => {
    chrome.identity.getAuthToken(
      { interactive: false },
      (result: string | chrome.identity.GetAuthTokenResult | undefined) => {
        if (chrome.runtime.lastError) {
          resolve(false);
          return;
        }
        let token: string | undefined;
        if (typeof result === "string") {
          token = result;
        } else if (result && typeof result === "object" && result.token) {
          token = result.token;
        }
        if (!token) {
          resolve(false);
          return;
        }
        // Verify token is still valid
        verifyToken(token)
          .then(resolve)
          .catch(() => resolve(false));
      }
    );
  });
}

// Verifies token is still valid by making a simple API call
async function verifyToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(
      "https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=" + token
    );
    return response.ok;
  } catch {
    return false;
  }
}
