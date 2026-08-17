const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('meccgAPI', {
  loadData: () => ipcRenderer.invoke('load-data'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  saveCollection: (collection) => ipcRenderer.invoke('save-collection', collection),
  exportJson: (collection) => ipcRenderer.invoke('export-json', collection),
  importJson: () => ipcRenderer.invoke('import-json'),
  exportXlsx: (rows) => ipcRenderer.invoke('export-xlsx', rows),
  showCollectionFolder: () => ipcRenderer.invoke('show-collection-folder'),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  copyToClipboard: (text) => ipcRenderer.invoke('copy-to-clipboard', text),
});
