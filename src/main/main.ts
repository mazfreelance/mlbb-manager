import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import { APP_TITLE, IPC_CHANNELS } from "../shared/constants";
import { startLocalServer, type LocalServerHandle } from "./server/localServer";
import type { ApiRequest, ApiPath } from "../shared/api";
import { closeDatabase, initializeDatabase } from "./database/db";

const isDev = !!process.env.VITE_DEV_SERVER_URL;
let localServer: LocalServerHandle | null = null;

function createMainWindow() {
  const window = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1100,
    minHeight: 700,
    title: APP_TITLE,
    backgroundColor: "#020617",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (isDev) {
    window.loadURL(process.env.VITE_DEV_SERVER_URL as string);
  } else {
    window.loadFile(path.join(__dirname, "../dist/renderer/index.html"));
  }

  return window;
}

const allowedRoutes = new Set<ApiPath>([
  "/health",
  "/players",
  "/teams",
  "/heroes",
  "/game-state",
  "/advance-day",
  "/seed-world",
  "/reset-world",
  "/simulate-match",
  "/matches",
  "/create-season",
  "/league-season",
  "/fixtures",
  "/standings",
  "/advance-week",
  "/inbox",
  "/transfer-market",
  "/sign-player",
  "/careers",
  "/careers/create",
  "/careers/load",
  "/careers/delete",
  "/settings",
  "/settings/update",
  "/draft-state",
  "/draft/start",
  "/draft/ban",
  "/draft/pick",
  "/draft/finalize"
]);

function isDynamicMatchRoute(path: string) {
  return (
    /^\/matches\/\d+(\/events)?$/.test(path) ||
    /^\/inbox\/\d+\/read$/.test(path) ||
    /^\/players\/\d+\/profile$/.test(path)
  );
}

function validateApiRequest(payload: unknown): payload is ApiRequest {
  if (!payload || typeof payload !== "object") return false;
  const request = payload as Partial<ApiRequest>;
  const methodIsValid = request.method === "GET" || request.method === "POST";
  const pathIsValid =
    typeof request.path === "string" &&
    (allowedRoutes.has(request.path as ApiPath) ||
      isDynamicMatchRoute(request.path));
  return methodIsValid && pathIsValid;
}

async function proxyApiRequest(payload: unknown) {
  if (!validateApiRequest(payload)) {
    throw new Error("Invalid API request payload.");
  }
  if (!localServer) {
    throw new Error("Local backend is not running.");
  }

  const { method, path, body } = payload;
  const response = await fetch(`${localServer.baseUrl}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    body: method === "POST" ? JSON.stringify(body ?? {}) : undefined
  });

  const data = (await response.json()) as unknown;
  return { status: response.status, data };
}

function registerIpcHandlers() {
  ipcMain.handle(IPC_CHANNELS.APP_PING, async () => "pong");
  ipcMain.handle(IPC_CHANNELS.APP_GET_VERSION, async () => app.getVersion());
  ipcMain.handle(IPC_CHANNELS.APP_QUIT, async () => {
    app.quit();
    return true;
  });
  ipcMain.handle(IPC_CHANNELS.API_REQUEST, async (_event, payload) =>
    proxyApiRequest(payload)
  );
}

app.whenReady().then(async () => {
  initializeDatabase(app.getPath("userData"));
  localServer = await startLocalServer();
  registerIpcHandlers();
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
}).catch((error) => {
  console.error("Failed to start application:", error);
  app.quit();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", async () => {
  if (localServer) {
    await localServer.close();
    localServer = null;
  }
  closeDatabase();
});
