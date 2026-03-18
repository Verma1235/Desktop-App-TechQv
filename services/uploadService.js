const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const multer = require('multer');
const processing = multer({ dest: 'pending/' });
const uploaded = multer({ dest: 'success/' });
const failed = multer({ dest: 'uploadfailed/' });



async function uploadFile(filePath) {
    const form = new FormData();

    form.append('file', fs.createReadStream(filePath));

    try {
        const res = await axios.post('http://localhost:5000/upload', form, {
            headers: form.getHeaders()
        });

        console.log("✅ Uploaded:", filePath);
    } catch (err) {
        console.error("❌ Upload failed:", err.message);

        try {
            const newForm = new FormData();
            newForm.append('file', fs.createReadStream(filePath));

            await axios.post('http://localhost:7000/uploadfailed', newForm, {
                headers: newForm.getHeaders()
            });

            console.log("✅ saved failed file locally:", filePath);

        } catch (err) {
            console.error("❌ unable to save failed file:", err.message);
        }
    }
}

module.exports = { uploadFile };