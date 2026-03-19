const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const { app } = require('electron');

function getUploadFolder() {
    const folder = path.join(app.getPath('userData'), 'uploadfailed');
    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
    return folder;
}

async function uploadFile(filePath, apiUrl, log, isRetry = false) {
    try {
        if (!fs.existsSync(filePath)) {
            return log(`⚠️ File not found: ${filePath}`);
        }

        const form = new FormData();
        form.append('file', fs.createReadStream(filePath));

        await axios.post(`${apiUrl}/upload`, form, {
            headers: form.getHeaders(),
            timeout: 10000
        });

        log(`✅ Uploaded: ${filePath}`);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            log(`🗑️ Deleted: ${filePath}`);
        }
    } catch (err) {
        log(`❌ Failed: ${filePath}`);

        if (!isRetry) {
            try {
                const folder = getUploadFolder();
                const newName = `${Date.now()}-${path.basename(filePath)}`;
                const newPath = path.join(folder, newName);

                if (fs.existsSync(filePath)) {
                    fs.renameSync(filePath, newPath);
                    log(`📦 Saved to pending: ${newPath}`);
                }
            } catch (e) {
                log(`❌ Failed to save pending file: ${e.message}`);
            }
        } else {
            log(`🔁 Retry failed: ${filePath}`);
        }
    }
}

module.exports = { uploadFile };