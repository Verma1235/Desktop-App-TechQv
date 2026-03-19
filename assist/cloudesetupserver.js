const express = require('express');
const multer = require('multer');
const { google } = require('googleapis');
const stream = require('stream');
const path = require('path');

const serverApp = express();

// ✅ Google Drive Configuration
// 'service-account-key.json' file ko apne project folder mein rakhein
const KEYFILEPATH = path.join(__dirname, 'service-account-key.json');
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const auth = new google.auth.GoogleAuth({
    keyFile: KEYFILEPATH,
    scopes: SCOPES,
});

// ✅ Multer Memory Storage (Drive pe bhejane ke liye file RAM mein rakhein)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

/**
 * Function to upload file to Google Drive
 */
async function uploadToDrive(fileObject, folderId) {
    const bufferStream = new stream.PassThrough();
    bufferStream.end(fileObject.buffer);

    const drive = google.drive({ version: 'v3', auth });

    const response = await drive.files.create({
        requestBody: {
            name: `${Date.now()}-${fileObject.originalname}`,
            parents: [folderId], // Google Drive folder ki ID jahan save karna hai
        },
        media: {
            mimeType: fileObject.mimetype,
            body: bufferStream,
        },
        fields: 'id, webViewLink',
    });

    return response.data;
}

// ✅ Upload API
serverApp.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ status: 'error', message: 'No file uploaded' });
        }

        // ⚠️ Google Drive Folder ID yahan dalein (Folder open karke URL se ID copy karein)
        const FOLDER_ID = 'YOUR_GOOGLE_DRIVE_FOLDER_ID';

        const result = await uploadToDrive(req.file, FOLDER_ID);

        console.log("📂 Drive File ID:", result.id);

        res.json({
            status: 'success',
            fileId: result.id,
            url: result.webViewLink // Ye link view karne ke liye hai
        });

    } catch (error) {
        console.error("❌ Drive Upload Error:", error);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

serverApp.listen(1500, () => {
    console.log("🌐 Google Drive Bridge running at http://localhost:1500");
});