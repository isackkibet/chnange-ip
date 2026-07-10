/**
 * Waits for a selector to appear on the page, with retries on page refresh if it fails.
 * @param {Page} page - The Puppeteer page instance.
 * @param {string} selector - The CSS selector to wait for.
 * @param {Object} options - Options for waiting.
 * @param {number} options.timeout - Timeout in milliseconds for each wait attempt (default: 10000).
 * @param {number} options.maxRetries - Maximum number of retries after refresh (default: 3).
 * @returns {Promise<ElementHandle>} The element handle when found.
 * @throws {Error} If the selector is not found after all retries.
 */
async function waitForSelectorWithRefresh(page, selector, options = {}) {
  const { timeout = 10000, maxRetries = 3 } = options;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.log(
        `Attempt ${attempt + 1}/${
          maxRetries + 1
        }: Waiting for selector "${selector}"...`
      );
      const element = await page.waitForSelector(selector, { timeout });
      console.log(`Selector "${selector}" found successfully.`);
      return element;
    } catch (error) {
      console.log(`Attempt ${attempt + 1} failed: ${error.message}`);
      if (attempt < maxRetries) {
        console.log("Refreshing page and retrying...");
        await page.reload({ waitUntil: "networkidle0" });
      } else {
        throw new Error(
          `Failed to find selector "${selector}" after ${
            maxRetries + 1
          } attempts.`
        );
      }
    }
  }
}

module.exports = { waitForSelectorWithRefresh };
