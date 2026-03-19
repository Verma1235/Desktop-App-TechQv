const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {

    selectFolder: () => ipcRenderer.invoke('select-folder'),

    startWatch: (path) => ipcRenderer.send('start-watch', path),

    onLog: (callback) => {
        ipcRenderer.on('log', (event, message) => {
            callback(message);
        })
    },
    // 🔥 new
    getPendingFiles: () => ipcRenderer.invoke('get-pending-files'),
    onPendingUpdate: (callback) => ipcRenderer.on('pending-update', (_, data) => callback(data)),


    // ✅ NEW: load saved config
    loadConfig: (callback) => ipcRenderer.on('load-config', (event, config) => callback(config))
});