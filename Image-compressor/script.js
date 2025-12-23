// ==========================
// AMBIL ELEMEN HTML
// ==========================
const upload = document.getElementById("upload");

// CANVAS PREVIEW (HASIL KOMPRESI)
const canvas = document.getElementById("canvasAfter");
const ctx = canvas.getContext("2d");

// INPUT & BUTTON
const qualityInput = document.getElementById("quality");
const compressBtn = document.getElementById("compressBtn");
const resetBtn = document.getElementById("resetBtn");

// INFORMASI
const infoBefore = document.getElementById("infoBefore");
const infoAfter = document.getElementById("infoAfter");
const statusText = document.getElementById("statusText");

// ESTIMASI
const estimateText = document.getElementById("estimateText");
const estimateSizeText = document.getElementById("estimateSizeText");
const progressBar = document.getElementById("progressBar");

// OPSI
const maxWidthInput = document.getElementById("maxWidth");
const formatSelect = document.getElementById("format");

// ==========================
// VARIABEL GLOBAL
// ==========================
let uploadedImage = null;
let originalSize = 0;
let compressedSize = 0;
let lastPreviewDataUrl = null;
let isRendering = false;

compressBtn.disabled = true;

// ==========================
// VALIDASI FILE
// ==========================
function validateFile(file) {
  if (!file.type.startsWith("image/")) {
    alert("File harus berupa gambar!");
    return false;
  }
  if (file.size > 5 * 1024 * 1024) {
    alert("Ukuran gambar maksimal 5MB!");
    return false;
  }
  return true;
}

// ==========================
// ESTIMASI KOMPRESI (UNTUK LOSSY)
// ==========================
function estimateCompression(quality) {
  return Math.round((1 - quality / 100) * 100);
}

// ==========================
// UPDATE ESTIMASI
// ==========================
function updateEstimate() {
  const qualityValue = qualityInput.value;
  const format = formatSelect.value;

  if (format === "png") {
    estimateText.innerText = "PNG bersifat lossless (tanpa penurunan kualitas)";
    estimateSizeText.innerText = "";
    progressBar.style.width = "0%";
    return;
  }

  const percent = estimateCompression(qualityValue);
  estimateText.innerText =
    "Perkiraan pengurangan ukuran: " + percent + "%";

  progressBar.style.width = percent + "%";

  if (originalSize > 0) {
    const estimatedSize = originalSize * (qualityValue / 100);
    estimateSizeText.innerText =
      "Perkiraan ukuran akhir: ±" +
      (estimatedSize / 1024).toFixed(2) +
      " KB";
  }
}

// ==========================
// LIVE PREVIEW KOMPRESI
// ==========================
function previewCompressed() {
  if (!uploadedImage || isRendering) return;
  isRendering = true;

  let width = uploadedImage.width;
  let height = uploadedImage.height;

  const maxWidth = parseInt(maxWidthInput.value);
  if (!isNaN(maxWidth) && maxWidth > 0 && width > maxWidth) {
    height = Math.round((maxWidth / width) * height);
    width = maxWidth;
  }

  canvas.width = width;
  canvas.height = height;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(uploadedImage, 0, 0, width, height);

  const quality = qualityInput.value / 100;
  const format = formatSelect.value;

  // ==========================
  // FORMAT HANDLING
  // ==========================
  if (format === "png") {
    lastPreviewDataUrl = canvas.toDataURL("image/png");

    infoAfter.innerText =
      "PNG (Lossless): kualitas tidak diturunkan, ukuran bisa tetap atau bertambah.";

  } else if (format === "webp") {
    lastPreviewDataUrl = canvas.toDataURL("image/webp", quality);

    compressedSize = Math.round((lastPreviewDataUrl.length * 3) / 4);
    const ratio =
      ((1 - compressedSize / originalSize) * 100).toFixed(2);

    infoAfter.innerText =
      "WebP: " +
      (compressedSize / 1024).toFixed(2) +
      " KB | Pengurangan: " +
      ratio +
      "%";

  } else {
    lastPreviewDataUrl = canvas.toDataURL("image/jpeg", quality);

    compressedSize = Math.round((lastPreviewDataUrl.length * 3) / 4);
    const ratio =
      ((1 - compressedSize / originalSize) * 100).toFixed(2);

    infoAfter.innerText =
      "JPEG: " +
      (compressedSize / 1024).toFixed(2) +
      " KB | Pengurangan: " +
      ratio +
      "%";
  }

  canvas.style.display = "block";
  statusText.innerText = "Preview hasil kompresi (real-time)";
  isRendering = false;
}

// ==========================
// EVENT INPUT
// ==========================
qualityInput.addEventListener("input", () => {
  updateEstimate();
  previewCompressed();
});

maxWidthInput.addEventListener("input", previewCompressed);

formatSelect.addEventListener("change", () => {
  updateEstimate();
  previewCompressed();
});

// ==========================
// UPLOAD GAMBAR
// ==========================
upload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file || !validateFile(file)) return;

  originalSize = file.size;
  compressBtn.disabled = false;

  infoBefore.innerText =
    "Ukuran Asli: " + (originalSize / 1024).toFixed(2) + " KB";

  statusText.innerText = "Memuat gambar...";

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      uploadedImage = img;
      updateEstimate();
      previewCompressed();
      statusText.innerText = "Gambar siap & preview aktif";
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

// ==========================
// DOWNLOAD
// ==========================
compressBtn.addEventListener("click", () => {
  if (!lastPreviewDataUrl) return;
  downloadImage(lastPreviewDataUrl, formatSelect.value);
  statusText.innerText = "File berhasil diunduh";
});

function downloadImage(dataUrl, format) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = "compressed." + format;
  link.click();
}

// ==========================
// RESET
// ==========================
resetBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  canvas.style.display = "none";
  upload.value = "";

  uploadedImage = null;
  originalSize = 0;
  compressedSize = 0;
  lastPreviewDataUrl = null;

  infoBefore.innerText = "";
  infoAfter.innerText = "";
  estimateText.innerText = "";
  estimateSizeText.innerText = "";
  statusText.innerText = "Aplikasi direset";

  progressBar.style.width = "0%";
  compressBtn.disabled = true;
  maxWidthInput.value = "";
});
