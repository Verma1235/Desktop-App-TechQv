const express = require('express');
const multer = require('multer');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.post('/upload', upload.single('file'), (req, res) => {
    console.log(req.file);

    res.json({ status: 'ok' });
});
let port = 5000;
app.listen(port, () => {
    console.log(`server run at http://localhost:${port}`)
});