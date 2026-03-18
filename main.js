const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { startWatching } = require('./watcher/watcher');
const { uploadFile } = require('./services/uploadService');
const path = require('path');

let watcher;

function createWindow() {
    const win = new BrowserWindow({
        width: 600,
        height: 400,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: true,
            contextIsolation: true
        }
    });

    win.loadFile('renderer/index.html');
}

app.whenReady().then(createWindow);

// select folder
ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog({
        properties: ['openDirectory']
    });
    return result.filePaths[0];
});

// start watching
ipcMain.on('start-watch', (event, folderPath) => {
    if (watcher) watcher.close();

    watcher = startWatching(folderPath, async (filePath) => {
        event.sender.send('log', "📸 Detected: " + filePath);

        await uploadFile(filePath);

        event.sender.send('log', "🚀 Uploaded: " + filePath);
    });
});