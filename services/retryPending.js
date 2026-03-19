const fs = require('fs');
const path = require('path');
const { uploadFile } = require('./uploadService');
const { app } = require('electron');

function getUploadFolder() {
    const folder = path.join(app.getPath('userData'), 'uploadfailed');
    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
    return folder;
}

function startRetryPending(apiUrl, log, notifyUI) {
    const folder = getUploadFolder();

    setInterval(async () => {
        try {
            if (!fs.existsSync(folder)) return;

            const files = fs.readdirSync(folder);
            if (!files.length) return;

            log(`🔄 Checking pending files... (${files.length})`);

            for (const file of files) {
                const filePath = path.join(folder, file);
                log(`🔁 Retrying: ${file}`);
                await uploadFile(filePath, apiUrl, log, true);

                if (notifyUI) notifyUI();
            }
        } catch (err) {
            log(`❌ Retry system error: ${err.message}`);
        }
    }, 10000); // every 10 sec
}

module.exports = { startRetryPending };