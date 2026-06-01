'use strict';

const { contextBridge, ipcRenderer } = require('electron');

/**
 * A tiny, safe bridge between the renderer UI and the main process.
 * Nothing privileged is exposed beyond a couple of read-only helpers.
 */
contextBridge.exposeInMainWorld('socialite', {
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  platform: process.platform,
});
