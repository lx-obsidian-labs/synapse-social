const fs = require("node:fs");
const path = require("node:path");

const webRoot = path.resolve(__dirname, "../web");
const standalone = path.join(webRoot, ".next", "standalone");
const staging = path.join(__dirname, "staging", "web");

const serverCandidates = [
  path.join(standalone, "server.js"),
  path.join(standalone, "apps", "web", "server.js")
];
const serverEntry = serverCandidates.find((candidate) => fs.existsSync(candidate));

if (!serverEntry) {
  console.error("Next.js standalone server.js was not found. Inspect apps/web/.next/standalone after the production build.");
  process.exit(1);
}

fs.rmSync(staging, { recursive: true, force: true });
fs.mkdirSync(staging, { recursive: true });
fs.cpSync(standalone, staging, { recursive: true });

const serverRelative = path.relative(standalone, serverEntry);
const serverDirectoryRelative = path.dirname(serverRelative);
const runtimeRoot = serverDirectoryRelative === "." ? staging : path.join(staging, serverDirectoryRelative);

const staticSource = path.join(webRoot, ".next", "static");
const staticTarget = path.join(runtimeRoot, ".next", "static");
if (fs.existsSync(staticSource)) {
  fs.mkdirSync(path.dirname(staticTarget), { recursive: true });
  fs.cpSync(staticSource, staticTarget, { recursive: true });
}

const publicSource = path.join(webRoot, "public");
const publicTarget = path.join(runtimeRoot, "public");
if (fs.existsSync(publicSource)) {
  fs.cpSync(publicSource, publicTarget, { recursive: true });
}

console.log(`Prepared standalone Synapse runtime from ${serverRelative}.`);
