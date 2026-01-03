import { contextBridge } from "electron";

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire project
contextBridge.exposeInMainWorld('electronAPI', {
    // Add any APIs you need to expose to the renderer process here
    // Example:
    // getVersion: () => process.version.electron,
});