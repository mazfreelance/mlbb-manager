import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS } from "../shared/constants";
import type { ApiRequest, ApiResponse } from "../shared/api";

const electronAPI = {
  ping: () => ipcRenderer.invoke(IPC_CHANNELS.APP_PING) as Promise<string>,
  getAppVersion: () =>
    ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION) as Promise<string>,
  quitApp: () => ipcRenderer.invoke(IPC_CHANNELS.APP_QUIT) as Promise<boolean>,
  apiRequest: (request: ApiRequest) =>
    ipcRenderer.invoke(
      IPC_CHANNELS.API_REQUEST,
      request
    ) as Promise<ApiResponse>
};

contextBridge.exposeInMainWorld("electronAPI", electronAPI);
