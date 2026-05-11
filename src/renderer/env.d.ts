/// <reference types="vite/client" />
import type { ApiRequest, ApiResponse } from "@shared/api";

declare global {
  interface ElectronAPI {
    ping: () => Promise<string>;
    getAppVersion: () => Promise<string>;
    quitApp: () => Promise<boolean>;
    apiRequest: (request: ApiRequest) => Promise<ApiResponse>;
  }

  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
