const chokidar = require('chokidar');

const allowedTypes = ['.jpg', '.png', '.jpeg', '.mp4', '.mov'];

function startWatching(folderPath, onFile) {
    const watcher = chokidar.watch(folderPath, {
        ignoreInitial: true
    });

    watcher.on('add', (filePath) => {
        const ext = filePath.substring(filePath.lastIndexOf('.')).toLowerCase();

        if (allowedTypes.includes(ext)) {
            onFile(filePath);
        }
    });

    return watcher;
}

module.exports = { startWatching };