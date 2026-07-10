const config = require("../config");
const supportedNetworks = require("./supported-networks");
const { changeToRandomMac } = require("./change-mac");

function assetSupportedNetwork() {
  if (
    supportedNetworks.some((net) => net.name === config.targetWifi) === false
  ) {
    throw new Error(
      `Target WiFi network "${
        config.targetWifi
      }" is not supported. Please choose one of the supported networks: ${supportedNetworks
        .map((n) => n.name)
        .join(", ")}`
    );
  }
}

async function resetMacAndStartTrial(browser) {
  console.log("Starting the WiFi Anti-Deplete Script...");
  assetSupportedNetwork();

  let startTrial;

  console.log(`Target WiFi Network: ${config.targetWifi}`);
  switch (config.targetWifi) {
    case "FreeNet":
      startTrial = require("./start-trial/FreeNet").startTrial;
      break;
    default:
      throw new Error("Unsupported network");
  }

  console.log("Changing MAC...");
  const macStart = Date.now();
  await changeToRandomMac();
  const macTime = Date.now() - macStart;
  console.log(`MAC change completed in ${macTime}ms`);

  console.log("Starting trial...");
  const trialStart = Date.now();
  await startTrial(browser);
  const trialTime = Date.now() - trialStart;
  console.log(`Trial start completed in ${trialTime}ms`);

    // await browser.close();
}

module.exports = {resetMacAndStartTrial}