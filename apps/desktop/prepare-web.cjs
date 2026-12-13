const fs = require("node:fs");
const path = require("node:path");

const webRoot = path.resolve(__dirname, "../web");
const standalone = path.join(webRoot, ".next", "standalone");
const staging = path.join(__dirname, "staging", "web");
const standaloneServer = path.join(standalone, "server.js");

if (!fs.existsSync(standaloneServer)) {
  console.error("Next.js standalone output is missing. Run the Synapse web production build first.");
  process.exit(1);
}

fs.rmSync(staging, { recursive: true, force: true });
fs.mkdirSync(staging, { recursive: true });
fs.cpSync(standalone, staging, { recursive: true });

const staticSource = path.join(webRoot, ".next", "static");
const staticTarget = path.join(staging, ".next", "static");
if (fs.existsSync(staticSource)) {
  fs.mkdirSync(path.dirname(staticTarget), { recursive: true });
  fs.cpSync(staticSource, staticTarget, { recursive: true });
}

const publicSource = path.join(webRoot, "public");
const publicTarget = path.join(staging, "public");
if (fs.existsSync(publicSource)) {
  fs.cpSync(publicSource, publicTarget, { recursive: true });
}

console.log("Prepared standalone Synapse web runtime for desktop packaging.");
