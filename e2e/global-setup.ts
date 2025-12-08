/**
 * Global Setup for E2E Tests
 *
 * This runs before all tests to ensure the dev server is fully ready.
 * It makes multiple requests with retries to handle SSR race conditions
 * where the server responds before React is fully initialized.
 */

async function globalSetup() {
  const baseURL = "http://localhost:3000";
  const maxRetries = 10;
  const retryDelay = 2000; // 2 seconds between retries

  console.log("Waiting for server to be fully ready...");

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Make a request and check for successful HTML response
      const response = await fetch(baseURL, {
        headers: {
          Accept: "text/html",
        },
      });

      if (response.ok) {
        const html = await response.text();

        // Check that the response contains expected HTML markers
        // indicating React has fully rendered (not just server responding)
        if (html.includes("<!DOCTYPE html>") || html.includes("<html")) {
          // Make a second request to a different route to warm up SSR
          try {
            await fetch(`${baseURL}/login`, {
              headers: { Accept: "text/html" },
            });
          } catch {
            // Ignore errors on warmup request
          }

          // Add a small delay to ensure SSR is fully warmed up
          await new Promise((resolve) => setTimeout(resolve, 1000));

          console.log(`Server ready after ${attempt} attempt(s)`);
          return;
        }
      }

      console.log(
        `Attempt ${attempt}/${maxRetries}: Server not ready yet (status: ${response.status})`
      );
    } catch (error) {
      console.log(
        `Attempt ${attempt}/${maxRetries}: Server not reachable yet`
      );
    }

    if (attempt < maxRetries) {
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
  }

  throw new Error(
    `Server failed to become ready after ${maxRetries} attempts`
  );
}

export default globalSetup;
