const { app, BrowserWindow, ipcMain, dialog, Tray, Menu, nativeImage } = require('electron');
const { startWatching } = require('./watcher/watcher');
const { uploadFile } = require('./services/uploadService');
const { clearPending } = require('./services/cleanup');
const { startRetryPending } = require('./services/retryPending');
const path = require('path');
const fs = require('fs');

require('./server/server');
require('./services/handelerror');

let watcher;
let mainWindow;
let tray;
let isQuiting = false; // ✅ Force exit ko track karne ke liye

const configPath = path.join(app.getPath('userData'), 'config.json');

function getConfig() {
    if (fs.existsSync(configPath)) {
        return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
    return {};
}

function saveConfig(config) {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

function getUploadFolder() {
    const folder = path.join(app.getPath('userData'), 'uploadfailed');
    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
    return folder;
}

// ✅ Exit Confirmation Dialog
async function confirmExit() {
    const choice = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['Yes, Close App', 'No, Keep Running'],
        title: 'Confirm Exit - TechQv',
        message: 'Do you really want to close the Auto Uploader? Background watching will stop.',
        defaultId: 1,
        cancelId: 1
    });

    if (choice.response === 0) {
        isQuiting = true; // Flag true karein taaki window close ho sake
        app.quit();       // Poori app band karein
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 600,
        height: 500,
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: true
        }
    });

    global.mainWindow = mainWindow;
    mainWindow.loadFile('renderer/index.html');

    const config = getConfig();
    if (config.watchFolder && fs.existsSync(config.watchFolder)) {
        startWatchingFolder(config.watchFolder, config.apiUrl || '');
    }

    mainWindow.webContents.on('did-finish-load', () => {
        mainWindow.webContents.send('load-config', getConfig());
    });

    // ✅ Close Button: App ko band nahi karega, sirf Tray mein hide karega
    mainWindow.on('close', (e) => {
        if (!isQuiting) {
            e.preventDefault();
            mainWindow.hide(); // Background mein chalta rahega
        }
    });
}

function startWatchingFolder(folderPath, apiUrl) {
    if (watcher) watcher.close();
    const log = (msg) => mainWindow.webContents.send('log', msg);

    watcher = startWatching(folderPath, async (filePath) => {
        log("📸 Detected: " + filePath);
        await uploadFile(filePath, apiUrl, log);
    });

    startRetryPending(apiUrl, log);
}

// ✅ Tray Setup (Quit/Exit options ke sath)
function createTray() {
    const iconPath = path.join(__dirname, 'assist/butterfly.png');
    const trayIcon = nativeImage.createFromPath(iconPath);
    tray = new Tray(trayIcon);

    const contextMenu = Menu.buildFromTemplate([
        { label: 'Show TechQv App', click: () => mainWindow.show() },
        { type: 'separator' },
        {
            label: 'Exit / Quit App',
            click: () => confirmExit() // Confirmation ke baad hi band hoga
        }
    ]);

    tray.setToolTip('TechQv - Auto File Uploader (Running)');
    tray.setContextMenu(contextMenu);

    tray.on('double-click', () => {
        mainWindow.show();
    });
}

app.whenReady().then(() => {
    clearPending();
    createWindow();
    createTray();

    app.setLoginItemSettings({
        openAtLogin: true,
        path: app.getPath('exe'),
        args: []
    });
});

// IPC: Handlers
ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] });
    if (!result.canceled && result.filePaths.length > 0) {
        return result.filePaths[0];
    }
    return null;
});

ipcMain.on('start-watch', (event, { folderPath, apiUrl }) => {
    if (!folderPath) return;
    const config = getConfig();
    config.watchFolder = folderPath;
    config.apiUrl = apiUrl;
    saveConfig(config);
    startWatchingFolder(folderPath, apiUrl);
});

ipcMain.handle('get-pending-files', () => {
    const folder = getUploadFolder();
    return fs.existsSync(folder) ? fs.readdirSync(folder) : [];
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});