const fs = require('fs');

function clearPending() {
    const folder = 'pending';

    if (!fs.existsSync(folder)) return;

    const files = fs.readdirSync(folder);

    files.forEach(file => {
        fs.unlinkSync(`${folder}/${file}`);
    });

    console.log("🧹 Pending cleared");
}

module.exports = { clearPending };