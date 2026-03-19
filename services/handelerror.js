const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

const serverApp = express();

// ✅ Safe failed uploads folder
const failedDir = path.join(app.getPath('userData'), 'uploadfailed');
if (!fs.existsSync(failedDir)) fs.mkdirSync(failedDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, failedDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage });

serverApp.post('/uploadfailed', upload.single('file'), (req, res) => {
    console.log("📦 Failed saved:", req.file);
    res.json({ status: 'saved_failed', path: req.file.path });
});

serverApp.listen(7000, () => {
    console.log("🔴 Failed server running at http://localhost:7000");
});