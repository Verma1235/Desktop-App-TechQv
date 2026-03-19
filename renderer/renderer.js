/**
 * UI State Management - Glow and Enable Logic
 */
function handleInputChange() {
    const saveBtn = document.getElementById('saveBtn');
    const badge = document.getElementById('statusBadge');

    // ✅ Button Active aur Glow karega
    saveBtn.disabled = false;
    saveBtn.className = "btn-active glow-effect px-6 py-2 rounded font-bold transition-all flex-1 bg-green-500/50 cursor-pointer";

    // ✅ Badge pulsing start karega
    badge.innerText = "Changes Pending... Save Now";
    badge.className = "text-xs bg-yellow-600 px-2 py-1 rounded animate-pulse";
}

// 📂 Select folder (Triggers Glow, doesn't start watcher)
async function selectFolder() {
    const folderPath = await window.electronAPI.selectFolder();
    if (folderPath) {
        const pathInput = document.getElementById('path');
        pathInput.value = folderPath;
        pathInput.classList.remove('italic');
        pathInput.style.color = "#1e40af"; // Blue text for new selection

        handleInputChange(); // 🔥 Glow trigger
    }
}

// 💾 Save configuration (Stops Glow, Starts Watcher)
function saveAndStart() {
    const folderPath = document.getElementById('path').value;
    const apiUrl = document.getElementById('apiUrl').value.trim() || "http://localhost:1500/upload";

    if (!folderPath || folderPath === 'No folder selected' || folderPath === "") {
        alert("⚠️ Please select a folder first!");
        return;
    }

    // Trigger main process
    window.electronAPI.startWatch({ folderPath, apiUrl });

    // ✅ UI State Reset (Stop Glow and Lock Button)
    const saveBtn = document.getElementById('saveBtn');
    saveBtn.disabled = true;
    saveBtn.className = "btn-disabled px-6 py-2 rounded font-bold transition-all flex-1";

    const badge = document.getElementById('statusBadge');
    badge.innerText = "Running";
    badge.className = "text-xs bg-green-600 px-2 py-1 rounded";
    badge.classList.remove('animate-pulse');

    addLog("✅ Configuration Saved. Watcher Restarted.");
}

/**
 * Log System
 */
function addLog(message) {
    const logBox = document.getElementById('logs');
    let color = "text-blue-300";

    if (message.includes("Uploaded") || message.includes("Saved")) color = "text-green-400";
    else if (message.includes("Pending")) color = "text-yellow-400";
    else if (message.includes("Failed") || message.includes("Error")) color = "text-red-400";
    else if (message.includes("Detected")) color = "text-cyan-400";

    const line = document.createElement("div");
    line.className = `mb-1 ${color}`;
    line.innerHTML = `<span class="opacity-50">[${new Date().toLocaleTimeString()}]</span> ${message}`;

    logBox.appendChild(line);
    logBox.scrollTop = logBox.scrollHeight;
}

window.electronAPI.onLog((msg) => addLog(msg));

/**
 * Pending Files Logic
 */
async function loadPending() {
    const files = await window.electronAPI.getPendingFiles();
    const container = document.getElementById('pendingList');
    const count = document.getElementById('pendingCount');

    count.innerText = files.length;

    if (!files.length) {
        container.innerHTML = `<p class="text-gray-400 text-center mt-10 italic">Queue is empty</p>`;
        return;
    }

    container.innerHTML = files.map(file => `
        <div class="flex justify-between items-center bg-white px-3 py-2 mb-1 rounded border-l-4 border-yellow-500 shadow-sm">
            <span class="text-xs truncate w-40">📄 ${file}</span>
            <span class="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-bold">RETRYING</span>
        </div>
    `).join('');
}

loadPending();
window.electronAPI.onPendingUpdate(() => loadPending());

/**
 * Initial Config Load - Startup state (Silent)
 */
window.electronAPI.loadConfig((config) => {
    const pathInput = document.getElementById('path');
    const apiInput = document.getElementById('apiUrl');
    const saveBtn = document.getElementById('saveBtn');

    if (config.watchFolder) {
        pathInput.value = config.watchFolder;
        document.getElementById('selectBtn').innerText = "Change Folder";
        document.getElementById('statusBadge').innerText = "Running";
        document.getElementById('statusBadge').className = "text-xs bg-green-600 px-2 py-1 rounded";
    }

    if (config.apiUrl) {
        apiInput.value = config.apiUrl;
    }

    // 🔥 Startup: Button hamesha disabled aur silent rahega jab tak edit na ho
    saveBtn.disabled = true;
    saveBtn.className = "btn-disabled px-6 py-2 rounded font-bold transition-all flex-1";
});

function clearLogs() {
    if (confirm('Are you sure you want to clear the logs?')) {
        document.getElementById('logs').innerHTML = "";
    }
}

// Add event listener for API URL input manually to ensure handleInputChange is caught
document.getElementById('apiUrl').addEventListener('input', handleInputChange);