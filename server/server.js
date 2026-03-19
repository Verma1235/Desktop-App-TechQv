const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { app: electronApp } = require('electron');

const serverApp = express();

// ✅ Yeh logic check karega ki app "build" hai ya "development" mein
// Build hone ke baad uploads hamesha 'userData' mein jayenge (Safe)
// Dev mode mein aapke project folder ke andar 'server/uploads' banega
const uploadDir = electronApp.isPackaged
    ? path.join(electronApp.getPath('userData'), 'server/uploads')
    : path.join(__dirname, 'uploads');

// Folder create karne ka logic
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage });

serverApp.post('/upload', upload.single('file'), (req, res) => {
    console.log("📤 Uploaded to:", req.file.path);
    res.json({ status: 'success' });
});

serverApp.listen(9000, () => {
    console.log("🟢 Server running at http://localhost:9000");
    console.log("📂 Current Upload Directory:", uploadDir);
});