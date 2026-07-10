const { exec } = require('child_process');
const util = require('util');
const path = require('path');
const config = require('../config');
const execPromise = util.promisify(exec);

// Configure the path to tmac executable
const TMAC_PATH = config.tmacPath;

/**
 * Generates a random MAC address starting with 02
 * @returns {string} MAC address in format 02:XX:XX:XX:XX:XX
 */
function generateRandomMac() {
  // Generate 5 random bytes (we already have the first byte as 02)
  const randomBytes = [];
  for (let i = 0; i < 5; i++) {
    const byte = Math.floor(Math.random() * 256);
    randomBytes.push(byte.toString(16).padStart(2, '0').toUpperCase());
  }
  
  return `02:${randomBytes.join(':')}`;
}

/**
 * Changes MAC address using tmac utility
 * @param {string} adapterName - Network adapter name (e.g., "Wi-Fi")
 * @param {string} macAddress - MAC address to set
 * @param {boolean} persistent - Whether to make the change persistent (default: false)
 * @param {boolean} restart - Whether to restart the adapter (default: true)
 * @returns {Promise<{success: boolean, mac: string, stdout: string, stderr: string}>}
 */
async function changeMacAddress(adapterName, macAddress, persistent = false, restart = false) {
  const macOption = persistent ? '-m' : '-nm';
  const restartFlag = restart ? '-re' : '';
  const silentFlag = config.headless ? "-s" : "";

  // Escape adapter name if it contains spaces
  const escapedName = adapterName.includes(" ")
    ? `"${adapterName}"`
    : adapterName;

  // Wrap tmac path in quotes in case it has spaces
  const command =
    `"${TMAC_PATH}" -n ${escapedName} ${macOption} ${macAddress} ${restartFlag} ${silentFlag}`.trim();
  
  try {
    const { stdout, stderr } = await execPromise(command);
    return {
      success: true,
      mac: macAddress,
      stdout: stdout.trim(),
      stderr: stderr.trim()
    };
  } catch (error) {
    return {
      success: false,
      mac: macAddress,
      stdout: error.stdout || '',
      stderr: error.stderr || error.message
    };
  }
}

/**
 * Changes MAC address to a random one starting with 02
 * @param {string} adapterName - Network adapter name (e.g., "Wi-Fi")
 * @param {boolean} persistent - Whether to make the change persistent (default: false)
 * @param {boolean} restart - Whether to restart the adapter (default: true)
 * @returns {Promise<{success: boolean, mac: string, stdout: string, stderr: string}>}
 */
async function waitForAdapterOnline(adapterName, timeoutMs = 30000) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeoutMs) {
    try {
      // Try to ping localhost or check adapter status
      console.log("checking netsh inteface")
      const { stdout } = await execPromise(
        `netsh interface show interface "${adapterName}"`
      );
      console.log("checked netsh")
      // console.log(`Adapter status output: ${stdout}`);
      if (stdout.includes("Connected")) {
        console.log("adaptor  online")
        return true;
      }
    } catch (error) {
      // Adapter might not be ready yet
    }
    await new Promise((resolve) => setTimeout(resolve, 100)); // Check every 300ms
  }

  return false;
}

async function changeToRandomMac(
  adapterName = config.wifiInterfaceName,
  persistent = false,
  restart = true
) {
  const randomMac = generateRandomMac();
  console.log(`Generated MAC: ${randomMac}`);

  const changeStart = Date.now();
  const result = await changeMacAddress(
    adapterName,
    randomMac,
    persistent,
    restart
  );
  const changeTime = Date.now() - changeStart;
  console.log(`MAC address change command executed in ${changeTime}ms`);

  if (restart && result.success) {
    console.log("Waiting for adapter to come back online...");
    const waitStart = Date.now();
    const online = await waitForAdapterOnline(adapterName);
    const waitTime = Date.now() - waitStart;
    console.log(`Adapter came back online in ${waitTime}ms`);
    if (!online) {
      console.warn("Adapter did not come back online within timeout");
    }
  }

  return result;
}


// Export functions for use in other modules
module.exports = {
  generateRandomMac,
  changeMacAddress,
  changeToRandomMac
};
