const { app, BrowserWindow, dialog, shell, utilityProcess } = require("electron");
const path = require("node:path");
const net = require("node:net");

const PORT = 43127;
const HOST = "127.0.0.1";
let serverProcess;
let mainWindow;

function getServerDirectory() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "web")
    : path.resolve(__dirname, "../web/.next/standalone");
}

function waitForServer(url, timeoutMs = 45000) {
  const startedAt = Date.now();
  return new Promise((resolve, reject) => {
    const check = async () => {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
        if (response.status < 500) return resolve();
      } catch {}
      if (Date.now() - startedAt > timeoutMs) {
        return reject(new Error("Synapse local web service did not become ready."));
      }
      setTimeout(check, 350);
    };
    check();
  });
}

async function startLocalWebService() {
  const serverDirectory = getServerDirectory();
  const serverEntry = path.join(serverDirectory, "server.js");
  const fs = require("node:fs");
  if (!fs.existsSync(serverEntry)) {
    throw new Error("The Synapse web runtime is missing. Reinstall the application or rebuild the desktop package.");
  }

  serverProcess = utilityProcess.fork(serverEntry, [], {
    cwd: serverDirectory,
    serviceName: "Synapse Local Web Runtime",
    env: {
      ...process.env,
      HOSTNAME: HOST,
      PORT: String(PORT),
      NODE_ENV: "production"
    }
  });

  serverProcess.on("exit", (code) => {
    if (code && mainWindow && !mainWindow.isDestroyed()) {
      dialog.showErrorBox("Synapse runtime stopped", "The local Synapse service stopped unexpectedly. Restart the application to try again.");
    }
  });

  await waitForServer(`http://${HOST}:${PORT}`);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1480,
    height: 940,
    minWidth: 1080,
    minHeight: 700,
    backgroundColor: "#0B0B0F",
    title: "Synapse AI",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    const localOrigin = `http://${HOST}:${PORT}`;
    if (url !== localOrigin && !url.startsWith(localOrigin + "/")) {
      event.preventDefault();
    }
  });

  mainWindow.loadURL(`http://${HOST}:${PORT}`);
  mainWindow.on("closed", () => { mainWindow = null; });
}

app.whenReady().then(async () => {
  try {
    await startLocalWebService();
    createWindow();
  } catch (error) {
    dialog.showErrorBox(
      "Unable to start Synapse AI",
      error instanceof Error ? error.message : "An unexpected startup error occurred."
    );
    app.quit();
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("before-quit", () => {
  if (serverProcess) {
    try { serverProcess.kill(); } catch {}
    serverProcess = null;
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
