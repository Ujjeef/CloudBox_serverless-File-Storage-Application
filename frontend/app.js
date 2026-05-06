// Paste your API Gateway base URL here after creating the HTTP API.
// Example: const API_URL = "https://abc123.execute-api.ap-south-1.amazonaws.com";
const API_URL = "https://p18muufptc.execute-api.ap-south-1.amazonaws.com/default";

const fileInput = document.getElementById("fileInput");
const selectedFileName = document.getElementById("selectedFileName");
const dropZone = document.getElementById("dropZone");
const fileGrid = document.getElementById("fileGrid");
const statusMessage = document.getElementById("statusMessage");
const toast = document.getElementById("toast");
const progressWrap = document.getElementById("progressWrap");
const progressBar = document.getElementById("progressBar");
const totalFiles = document.getElementById("totalFiles");
const totalSize = document.getElementById("totalSize");

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  selectedFileName.textContent = file ? file.name : "Choose or drop your file here";
});

["dragenter", "dragover"].forEach(eventName => {
  dropZone.addEventListener(eventName, event => {
    event.preventDefault();
    dropZone.classList.add("drag-over");
  });
});

["dragleave", "drop"].forEach(eventName => {
  dropZone.addEventListener(eventName, event => {
    event.preventDefault();
    dropZone.classList.remove("drag-over");
  });
});

dropZone.addEventListener("drop", event => {
  const file = event.dataTransfer.files[0];
  if (!file) return;

  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(file);
  fileInput.files = dataTransfer.files;
  selectedFileName.textContent = file.name;
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}

function formatBytes(bytes = 0) {
  if (bytes === 0) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${units[index]}`;
}

function fileEmoji(fileName = "") {
  const ext = fileName.split(".").pop().toLowerCase();
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return "🖼️";
  if (["pdf"].includes(ext)) return "📕";
  if (["doc", "docx"].includes(ext)) return "📘";
  if (["xls", "xlsx", "csv"].includes(ext)) return "📊";
  if (["zip", "rar", "7z"].includes(ext)) return "🗜️";
  if (["mp4", "mov", "mkv"].includes(ext)) return "🎬";
  if (["mp3", "wav"].includes(ext)) return "🎵";
  return "📄";
}

async function uploadFile() {
  if (API_URL.includes("PASTE_YOUR_API_GATEWAY_URL_HERE")) {
    showToast("First paste your API Gateway URL in frontend/app.js");
    return;
  }

  const file = fileInput.files[0];
  if (!file) {
    showToast("Please select a file first");
    return;
  }

  try {
    progressWrap.style.display = "block";
    progressBar.style.width = "20%";

    const urlResponse = await fetch(`${API_URL}/upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type || "application/octet-stream"
      })
    });

    if (!urlResponse.ok) throw new Error("Could not get upload URL");

    const { uploadUrl } = await urlResponse.json();
    progressBar.style.width = "55%";

    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file
    });

    if (!uploadResponse.ok) throw new Error("Upload to S3 failed");

    progressBar.style.width = "100%";
    showToast("File uploaded successfully");
    fileInput.value = "";
    selectedFileName.textContent = "Choose or drop your file here";
    await loadFiles();
  } catch (error) {
    console.error(error);
    showToast(error.message || "Upload failed");
  } finally {
    setTimeout(() => {
      progressWrap.style.display = "none";
      progressBar.style.width = "0%";
    }, 800);
  }
}

async function loadFiles() {
  if (API_URL.includes("PASTE_YOUR_API_GATEWAY_URL_HERE")) {
    statusMessage.style.display = "block";
    statusMessage.textContent = "Paste your API Gateway URL in frontend/app.js to load files.";
    return;
  }

  try {
    statusMessage.style.display = "block";
    statusMessage.textContent = "Loading files...";
    fileGrid.innerHTML = "";

    const response = await fetch(`${API_URL}/files`);
    if (!response.ok) throw new Error("Could not load files");

    const data = await response.json();
    const files = data.files || [];

    totalFiles.textContent = files.length;
    totalSize.textContent = formatBytes(files.reduce((sum, file) => sum + (file.size || 0), 0));

    if (files.length === 0) {
      statusMessage.textContent = "No files uploaded yet.";
      return;
    }

    statusMessage.style.display = "none";

    files.forEach(file => {
      const card = document.createElement("article");
      card.className = "file-card";
      card.innerHTML = `
        <div class="file-top">
          <div class="file-icon">${fileEmoji(file.name)}</div>
          <div>
            <div class="file-name">${file.name}</div>
            <div class="file-meta">${formatBytes(file.size)} • ${file.lastModified ? new Date(file.lastModified).toLocaleString() : "Recently"}</div>
          </div>
        </div>
        <div class="file-actions">
          <button class="download-btn" onclick="downloadFile('${encodeURIComponent(file.name)}')">Download</button>
          <button class="delete-btn" onclick="deleteFile('${encodeURIComponent(file.name)}')">Delete</button>
        </div>
      `;
      fileGrid.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    statusMessage.style.display = "block";
    statusMessage.textContent = error.message || "Something went wrong.";
  }
}

async function downloadFile(encodedFileName) {
  const fileName = decodeURIComponent(encodedFileName);

  try {
    const response = await fetch(`${API_URL}/download-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName })
    });

    if (!response.ok) throw new Error("Could not get download URL");

    const { downloadUrl } = await response.json();
    window.open(downloadUrl, "_blank");
  } catch (error) {
    console.error(error);
    showToast(error.message || "Download failed");
  }
}

async function deleteFile(encodedFileName) {
  const fileName = decodeURIComponent(encodedFileName);
  const confirmed = confirm(`Delete ${fileName}?`);
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_URL}/files`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName })
    });

    if (!response.ok) throw new Error("Delete failed");

    showToast("File deleted successfully");
    await loadFiles();
  } catch (error) {
    console.error(error);
    showToast(error.message || "Delete failed");
  }
}

loadFiles();
