const config = require("../config");
const { resetMacAndStartTrial } = require("./reset-mac-and-trial");
const supportedNetworks = require("./supported-networks");
const { default: puppeteer } = require("puppeteer");

async function start() {
  const network = supportedNetworks.find(
    (net) => net.name === config.targetWifi
  );
  if (!network) {
    throw new Error(
      `Network ${config.targetWifi} not found in supported networks`
    );
  }
  
  const trialMinutes = network.trialLimitMinutes;
  const trialMs = trialMinutes * 60 * 1000 * 0.9; // 90% of the trial time 

  console.log("Launching browser...");
  const browserStart = Date.now();
  const browser = await puppeteer.launch({
    executablePath: config.chromeExecutablePath,
    headless: config.headless,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--single-process",
      "--disable-features=TranslateUI",
      "--disable-ipc-flooding-protection",
    ],
  });
  const browserTime = Date.now() - browserStart;
  console.log(`Browser launched in ${browserTime}ms`);
  
  while (true) {
    try {
      const resetTime = Date.now();
      await resetMacAndStartTrial(browser);
      const executionTime = Date.now() - resetTime;
      
      console.log(`Trial reset completed in ${executionTime}ms`);
      console.log(`Trial reset at ${new Date().toLocaleTimeString()}`);
      
      const nextResetTime = Date.now() + trialMs;
      console.log(`Next reset in ${trialMinutes} minutes (at ${new Date(nextResetTime).toLocaleTimeString()})`);
      
      // Subtract execution time to maintain accurate intervals
      const adjustedWait = Math.max(0, trialMs - executionTime );
      await new Promise(resolve => setTimeout(resolve, adjustedWait));
    } catch (error) {
      console.error("Error resetting trial:", error);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

start();