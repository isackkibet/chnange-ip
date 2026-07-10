const { trialButtonSelector } = require("./selectors");
const {
  waitForSelectorWithRefresh,
} = require("../wait-for-selecor-with-refresh");
const {
  retryActionUntilCondition,
} = require("../retry-action-until-condition");
const config = require("../../../config");

async function startTrial(browser) {
  console.log("Opening new page...");
  const pageStart = Date.now();
  const page = await browser.newPage();

  const pageTime = Date.now() - pageStart;
  console.log(`New page opened in ${pageTime}ms`);

  console.log("Navigating to FreeNet captive portal...");
  const navStart = Date.now();
  let retries = 10;
  while (retries > 0) {
    try {
      await page.goto("http://www.msftconnecttest.com/redirect", {
        timeout: 10000,
      });
      break;
    } catch (error) {
      console.log(`Navigation failed (${error.message}), retrying...`);
      retries--;
      if (retries > 0) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }
  if (retries === 0) {
    throw new Error("Failed to navigate to captive portal after retries");
  }
  const navTime = Date.now() - navStart;
  console.log(`Navigation completed in ${navTime}ms`);

  const redirectedUrl = page.url();
  console.log(`Redirected URL: ${redirectedUrl}`);

  console.log("Waiting for trial button...");
  const waitStart = Date.now();
  await waitForSelectorWithRefresh(page, trialButtonSelector, {
    timeout: 15000,
    maxRetries: 2,
  }).catch((e) => {
    console.log(
      "Failed to initiate trial. Are you really connected to FreeNet?\n\n\n\n\n"
    );

    throw e;
  });
  const waitTime = Date.now() - waitStart;
  console.log(`Trial button found in ${waitTime}ms`);

  console.log("Retrying refresh until on packages page...");
  const refreshAction = async () => {
    console.log("reloading");
    await page.reload();
  };
  const urlCondition = () => {
    const url = page.url();
    return url.includes("centipidtechnologies.com/buy/packages");
  };
  try {
    await retryActionUntilCondition(page, refreshAction, urlCondition, {
      timeout: 60000, // 1 minute
      retryInterval: 2000, // 2 seconds
    });
  } catch (error) {
    console.log(
      `Failed to reach packages page after retries: ${error.message}`
    );
    console.log("Assuming trial already started.");
  }
  const currentUrl = page.url();
  console.log(`Current URL: ${currentUrl}`);
  if (currentUrl.includes("centipidtechnologies.com/buy/packages")) {
    console.log(
      "On packages page, clicking trial button until redirected to" +
        config.successRedirect +
        "..."
    );
    const action = async () => {
      console.log("Clicking trial button...");
      await page.evaluate((selector) => {
        const element = document.querySelector(selector);
        if (element) {
          element.click();
        } else {
          throw new Error(`Element not found: ${selector}`);
        }
      }, trialButtonSelector);
      console.log("Waiting for navigation...");
      await page.waitForNavigation({ timeout: 10000 });
    };
    const condition = () => {
      try {
        const url = new URL(page.url());
        return url.hostname.includes(config.successRedirect);
      } catch {
        return false;
      }
    };
    const clickStart = Date.now();
    await retryActionUntilCondition(page, action, condition, {
      timeout: 120000, // 2 minutes
      retryInterval: 5000, // 5 seconds between attempts
    });
    const clickTime = Date.now() - clickStart;
    console.log(`Trial activation completed in ${clickTime}ms`);
  } else {
    console.log("Not on packages page, assuming trial already started.");
  }

  console.log("Trial started successfully!");
  const finalUrl = page.url();
  console.log(`Final URL: ${finalUrl}`);

  await page.close();
}

module.exports = { startTrial };
