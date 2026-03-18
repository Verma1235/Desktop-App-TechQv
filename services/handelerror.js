const express = require('express');
const multer = require('multer');

const app = express();
const upload = multer({ dest: 'uploadfailed/' });

app.post('/uploadfailed', upload.single('file'), (req, res) => {
    console.log(req.file);

    res.json({ status: 'ok' });
});
let port = 7000;
app.listen(port, () => {
    console.log(`server run at http://localhost:${port}`);
});

// server run at http://localhost:5000
// {
//   fieldname: 'file',
//   originalname: 'Screenshot (277).png',
//   encoding: '7bit',
//   mimetype: 'image/png',
//   destination: 'uploads/',
//   filename: '7414dd256e1f90443b4baa4c2f32435e',
//   path: 'uploads\\7414dd256e1f90443b4baa4c2f32435e',
//   size: 330706
// }
