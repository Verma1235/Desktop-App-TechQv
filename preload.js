const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {

    selectFolder: () => ipcRenderer.invoke('select-folder'),

    startWatch: (path) => ipcRenderer.send('start-watch', path),

    onLog: (callback) => {
        ipcRenderer.on('log', (event, message) => {
            callback(message);
        });
    }
});