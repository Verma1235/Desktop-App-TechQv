async function selectFolder() {
    const path = await window.electronAPI.selectFolder();

    document.getElementById('path').innerText = path;

    window.electronAPI.startWatch(path);
}

// logs listener
window.electronAPI.onLog((msg) => {
    document.getElementById('logs').innerHTML += `<p>${msg}</p>`;
});