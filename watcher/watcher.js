const chokidar = require('chokidar');

const allowedTypes = ['.jpg', '.png', '.jpeg', '.mp4', '.mov'];
const processedFiles = new Set(); // 🔥 important

function startWatching(folderPath, onFile) {
    const watcher = chokidar.watch(folderPath, {
        ignoreInitial: true,
        awaitWriteFinish: {
            stabilityThreshold: 2000,
            pollInterval: 100
        }
    });

    watcher.on('add', (filePath) => {
        const ext = filePath.substring(filePath.lastIndexOf('.')).toLowerCase();

        if (!allowedTypes.includes(ext)) return;

        // 🔥 duplicate stop
        if (processedFiles.has(filePath)) return;

        processedFiles.add(filePath);

        onFile(filePath);
    });

    return watcher;
}

module.exports = { startWatching };