# WiFi Anti-Deplete

Automatically renew free WiFi trial sessions by spoofing your MAC address and re-triggering the captive portal trial — on a loop.

This tool cycles your Wi-Fi adapter's MAC address and uses Puppeteer to automate the trial activation flow on supported captive portal networks, giving you perpetual free internet access.

## How It Works

1. **MAC Spoofing** — Changes your Wi-Fi adapter's MAC address to a random value using [Technitium MAC Address Changer (TMAC)](https://technitium.com/tmac/), making your device appear as a new client.
2. **Captive Portal Navigation** — Launches a headless Chrome browser via Puppeteer and navigates to the captive portal redirect URL.
3. **Trial Activation** — Automatically clicks the trial button on the portal page to start a new free trial session.
4. **Loop** — Waits until ~90% of the trial duration has passed, then repeats the process.

## Supported Networks

| Network    | Trial Duration |
|------------|---------------|
| **FreeNet** | 3 minutes     |

> Additional networks can be added by creating a new module under `src/start-trial/`.

## Prerequisites

- **Node.js** (v18+)
- **pnpm** (or npm)
- **Google Chrome** installed
- **Technitium MAC Address Changer (TMAC)** installed
- **Administrator / root privileges** (required to change MAC addresses)

## Installation

```bash
git clone https://github.com/isackkibet/chnange-ip.git
cd chnage-ip
pnpm install
```

## Configuration

Edit `config.js` to match your environment:

```js
const config = {
  wifiInterfaceName: "Wi-Fi",                           // Your Wi-Fi adapter name
  tmacPath: "C:\\Program Files (x86)\\Technitium\\TMACv6.0\\tmac.exe", // Path to TMAC
  targetWifi: "FreeNet",                                // Network to target
  chromeExecutablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,                                       // Run browser headless
  successRedirect: "merrychristmas.to",                 // URL that confirms success
};
```

## Usage

### Windows (Recommended)

Double-click `run.bat` — it will automatically request admin privileges and start the script.

### Manual

```bash
# Run with admin privileges
node src/start.js
```

### Using pnpm

```bash
pnpm start
```

## Project Structure

```
.
├── config.js                          # Configuration
├── run.bat                            # Windows launcher (auto-elevates to admin)
├── package.json
├── src/
│   ├── start.js                       # Main entry point — runs the reset loop
│   ├── change-mac.js                  # MAC address generation and spoofing
│   ├── reset-mac-and-trial.js         # Orchestrates MAC change + trial start
│   ├── supported-networks.js          # List of supported networks and trial limits
│   └── start-trial/
│       ├── retry-action-until-condition.js   # Generic retry utility
│       ├── wait-for-selecor-with-refresh.js  # Selector wait with page reload
│       └── FreeNet/
│           ├── index.js               # FreeNet captive portal automation
│           └── selectors.js           # CSS selectors for FreeNet portal
```

## Adding a New Network

1. Create a new folder under `src/start-trial/` (e.g., `src/start-trial/MyNetwork/`).
2. Add an `index.js` with a `startTrial(browser)` function.
3. Add a `selectors.js` with the relevant CSS selectors.
4. Register the network in `src/supported-networks.js`.
5. Add a case in `src/reset-mac-and-trial.js`.

## Disclaimer

This project is for **educational purposes only**. Use it responsibly and in compliance with your local laws and the terms of service of any network you connect to.

## License

ISC
