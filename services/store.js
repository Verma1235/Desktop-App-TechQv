// services/store.js
const Store = require('electron-store');
const store = new Store();

/**
 * Save folder path and API URL persistently
 * @param {string} folderPath - Path to watch folder
 * @param {string} apiUrl - API URL for uploads
 */
function saveSettings(folderPath, apiUrl) {
    store.set('folderPath', folderPath);
    store.set('apiUrl', apiUrl);
}

/**
 * Load folder path and API URL
 * @returns {{folderPath: string, apiUrl: string}}
 */
function loadSettings() {
    return {
        folderPath: store.get('folderPath') || '',
        apiUrl: store.get('apiUrl') || ''
    };
}

module.exports = { saveSettings, loadSettings };