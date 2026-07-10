/**
 * Retries an action until a condition is met, with a timeout.
 * @param {Page} page - The Puppeteer page instance.
 * @param {Function} action - Async function to perform the action (e.g., clicking a button).
 * @param {Function} condition - Function that returns true when the desired state is reached.
 * @param {Object} options - Options for retrying.
 * @param {number} options.timeout - Total timeout in milliseconds (default: 60000).
 * @param {number} options.retryInterval - Interval between retries in milliseconds (default: 2000).
 * @returns {Promise<void>}
 * @throws {Error} If the condition is not met within the timeout.
 */
async function retryActionUntilCondition(page, action, condition, options = {}) {
  const { timeout = 60000, retryInterval = 2000 } = options;
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (condition()) {
      console.log("Condition already met.");
      return;
    }

    try {
      await action();
      await new Promise(resolve => setTimeout(resolve, retryInterval));
    } catch (error) {
      console.log(`Action failed: ${error.message}`);
    }
  }

  throw new Error(`Condition not met within ${timeout}ms.`);
}

module.exports = { retryActionUntilCondition };