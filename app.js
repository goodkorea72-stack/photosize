/**
 * Photo Compress Master PRO - Client-side Image Processing & Optimization Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements - Navigation & Tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  // DOM Elements - Main Controls
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const btnSelectFiles = document.getElementById('btn-select-files');
  const resultSection = document.getElementById('result-section');
  const imageGrid = document.getElementById('image-grid');

  // Quick Download Banner & Auto Download
  const quickDownloadBanner = document.getElementById('quick-download-banner');
  const quickFileCount = document.getElementById('quick-file-count');
  const quickSizeDesc = document.getElementById('quick-size-desc');
  const btnQuickDownloadZip = document.getElementById('btn-quick-download-zip');
  const btnQuickDownloadEach = document.getElementById('btn-quick-download-each');
  const autoDownloadToggle = document.getElementById('auto-download-toggle');

  // Controls - Compression & Format
  const qualityRange = document.getElementById('quality-range');
  const qualityVal = document.getElementById('quality-val');
  const resizeSelect = document.getElementById('resize-select');
  const customSizeInput = document.getElementById('custom-size-input');
  const customMaxPx = document.getElementById('custom-max-px');
  const formatSelect = document.getElementById('format-select');
  const presetButtons = document.querySelectorAll('.btn-preset');

  // Controls - Target Size Mode (KB)
  const targetModeToggle = document.getElementById('target-mode-toggle');
  const targetKbValue = document.getElementById('target-kb-value');
  const quickKbPills = document.querySelectorAll('.btn-pill');

  // Controls - Effects & Filters
  const brightnessRange = document.getElementById('brightness-range');
  const brightnessVal = document.getElementById('brightness-val');
  const contrastRange = document.getElementById('contrast-range');
  const contrastVal = document.getElementById('contrast-val');
  const saturationRange = document.getElementById('saturation-range');
  const saturationVal = document.getElementById('saturation-val');
  const btnRotateLeft = document.getElementById('btn-rotate-left');
  const btnRotateRight = document.getElementById('btn-rotate-right');
  const chkSharpen = document.getElementById('chk-sharpen');
  const chkGrayscale = document.getElementById('chk-grayscale');
  const btnResetEffects = document.getElementById('btn-reset-effects');

  // Controls - Watermark & Naming
  const watermarkToggle = document.getElementById('watermark-toggle');
  const watermarkOptions = document.getElementById('watermark-options');
  const watermarkText = document.getElementById('watermark-text');
  const watermarkPosition = document.getElementById('watermark-position');
  const watermarkColor = document.getElementById('watermark-color');
  const namingPattern = document.getElementById('naming-pattern');

  // Stats & Bulk Actions
  const statCount = document.getElementById('stat-count');
  const statOrigSize = document.getElementById('stat-orig-size');
  const statCompSize = document.getElementById('stat-comp-size');
  const statSavedPct = document.getElementById('stat-saved-pct');
  const btnDownloadAll = document.getElementById('btn-download-all');
  const btnDownloadEachAll = document.getElementById('btn-download-each-all');
  const btnClearAll = document.getElementById('btn-clear-all');

  // Modal - Split Screen Viewer
  const compareModal = document.getElementById('compare-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const modalFilename = document.getElementById('modal-filename');
  const splitViewer = document.getElementById('split-viewer');
  const modalImgOrig = document.getElementById('modal-img-orig');
  const modalImgComp = document.getElementById('modal-img-comp');
  const splitOverlay = document.getElementById('split-overlay');
  const splitHandle = document.getElementById('split-handle');
  const modalOrigInfo = document.getElementById('modal-orig-info');
  const modalCompInfo = document.getElementById('modal-comp-info');

  // State
  let items = []; // Array of processed image items
  let currentRotation = 0; // Current rotation in degrees
  let isDraggingSplit = false;
  let autoDownloadTriggered = false;

  // --------------------------------------------------------------------------
  // Tab Navigation
  // --------------------------------------------------------------------------
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetTab = document.getElementById(btn.dataset.tab);
      if (targetTab) targetTab.classList.add('active');
    });
  });

  // --------------------------------------------------------------------------
  // Event Listeners - Controls & Settings
  // --------------------------------------------------------------------------
  qualityRange.addEventListener('input', (e) => {
    qualityVal.textContent = `${e.target.value}%`;
    recompressAll();
  });

  resizeSelect.addEventListener('change', () => {
    if (resizeSelect.value === 'custom') {
      customSizeInput.classList.remove('hidden');
    } else {
      customSizeInput.classList.add('hidden');
      recompressAll();
    }
  });

  customMaxPx.addEventListener('change', recompressAll);
  formatSelect.addEventListener('change', recompressAll);
  namingPattern.addEventListener('change', recompressAll);

  // Presets
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      presetButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const preset = btn.dataset.preset;
      targetModeToggle.checked = false;

      if (preset === 'balanced') {
        qualityRange.value = 80;
        resizeSelect.value = '1920';
        formatSelect.value = 'original';
      } else if (preset === 'max-compression') {
        qualityRange.value = 60;
        resizeSelect.value = '1280';
        formatSelect.value = 'image/webp';
      } else if (preset === 'high-quality') {
        qualityRange.value = 92;
        resizeSelect.value = 'original';
        formatSelect.value = 'original';
      } else if (preset === 'avif-ultra') {
        qualityRange.value = 75;
        resizeSelect.value = '1920';
        formatSelect.value = 'image/avif';
      }

      customSizeInput.classList.add('hidden');
      qualityVal.textContent = `${qualityRange.value}%`;
      recompressAll();
    });
  });

  // Target KB Mode Controls
  targetModeToggle.addEventListener('change', recompressAll);
  targetKbValue.addEventListener('change', recompressAll);

  quickKbPills.forEach(pill => {
    pill.addEventListener('click', () => {
      targetModeToggle.checked = true;
      targetKbValue.value = pill.dataset.kb;
      recompressAll();
    });
  });

  // Effects & Filter Sliders
  brightnessRange.addEventListener('input', (e) => {
    brightnessVal.textContent = `${e.target.value}%`;
    recompressAll();
  });

  contrastRange.addEventListener('input', (e) => {
    contrastVal.textContent = `${e.target.value}%`;
    recompressAll();
  });

  saturationRange.addEventListener('input', (e) => {
    saturationVal.textContent = `${e.target.value}%`;
    recompressAll();
  });

  btnRotateLeft.addEventListener('click', () => {
    currentRotation = (currentRotation - 90 + 360) % 360;
    recompressAll();
  });

  btnRotateRight.addEventListener('click', () => {
    currentRotation = (currentRotation + 90) % 360;
    recompressAll();
  });

  chkSharpen.addEventListener('change', recompressAll);
  chkGrayscale.addEventListener('change', recompressAll);

  btnResetEffects.addEventListener('click', () => {
    brightnessRange.value = 100;
    brightnessVal.textContent = '100%';
    contrastRange.value = 100;
    contrastVal.textContent = '100%';
    saturationRange.value = 100;
    saturationVal.textContent = '100%';
    currentRotation = 0;
    chkSharpen.checked = true;
    chkGrayscale.checked = false;
    recompressAll();
  });

  // Watermark Toggle
  watermarkToggle.addEventListener('change', (e) => {
    if (e.target.checked) {
      watermarkOptions.classList.remove('hidden');
    } else {
      watermarkOptions.classList.add('hidden');
    }
    recompressAll();
  });

  watermarkText.addEventListener('change', recompressAll);
  watermarkPosition.addEventListener('change', recompressAll);
  watermarkColor.addEventListener('change', recompressAll);

  // --------------------------------------------------------------------------
  // Drag & Drop & File Selection (Robust File Dialog Cancel Handling)
  // --------------------------------------------------------------------------
  btnSelectFiles.addEventListener('click', () => {
    fileInput.value = '';
    fileInput.click();
  });

  dropZone.addEventListener('click', (e) => {
    if (e.target !== btnSelectFiles && !btnSelectFiles.contains(e.target)) {
      fileInput.value = '';
      fileInput.click();
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
    fileInput.value = '';
  });

  fileInput.addEventListener('cancel', () => {
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('dragover');
    }, false);
  });

  dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = Array.from(dt.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
      handleFiles(files);
    }
  });

  // Clear & Cancel All Handlers
  btnClearAll.addEventListener('click', () => {
    items.forEach(item => {
      if (item.compUrl) URL.revokeObjectURL(item.compUrl);
      if (item.origUrl) URL.revokeObjectURL(item.origUrl);
    });
    items = [];
    autoDownloadTriggered = false;
    renderGrid();
    updateSummary();
  });

  btnDownloadAll.addEventListener('click', downloadZip);
  btnQuickDownloadZip.addEventListener('click', downloadZip);

  btnQuickDownloadEach.addEventListener('click', downloadAllFilesIndividually);
  if (btnDownloadEachAll) {
    btnDownloadEachAll.addEventListener('click', downloadAllFilesIndividually);
  }

  // Modal close & Cancel Handlers
  const closeModal = () => {
    compareModal.classList.add('hidden');
    isDraggingSplit = false;
  };

  btnCloseModal.addEventListener('click', closeModal);
  document.querySelector('.modal-backdrop').addEventListener('click', closeModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // --------------------------------------------------------------------------
  // Advanced Canvas Processing Engine (With Async Cancellation Safeguards)
  // --------------------------------------------------------------------------

  function detectOriginalMime(item) {
    if (item.file.type && item.file.type.startsWith('image/')) {
      const t = item.file.type;
      if (t === 'image/png') return 'image/png';
      if (t === 'image/webp') return 'image/webp';
      if (t === 'image/avif') return 'image/avif';
      if (t === 'image/jpeg' || t === 'image/jpg') return 'image/jpeg';
    }
    const ext = item.name.substring(item.name.lastIndexOf('.')).toLowerCase();
    if (ext === '.png') return 'image/png';
    if (ext === '.webp') return 'image/webp';
    if (ext === '.avif') return 'image/avif';
    return 'image/jpeg';
  }

  function isItemValid(item) {
    return items.some(i => i.id === item.id);
  }

  function handleFiles(newFiles) {
    autoDownloadTriggered = false;
    const newItems = newFiles.map(file => ({
      id: Math.random().toString(36).substring(2, 9),
      file: file,
      name: file.name,
      origSize: file.size,
      origUrl: URL.createObjectURL(file),
      compBlob: null,
      compUrl: null,
      compSize: 0,
      origWidth: 0,
      origHeight: 0,
      compWidth: 0,
      compHeight: 0,
      outputMime: 'image/jpeg',
      status: 'pending'
    }));

    items.push(...newItems);
    resultSection.classList.remove('hidden');
    renderGrid();

    newItems.forEach(item => processItem(item));
  }

  function getMaxDimension() {
    const val = resizeSelect.value;
    if (val === 'original') return null;
    if (val === 'custom') {
      const px = parseInt(customMaxPx.value);
      return px && px > 0 ? px : null;
    }
    return parseInt(val);
  }

  function applySharpening(ctx, width, height) {
    try {
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      const copy = new Uint8ClampedArray(data);
      
      const weights = [
        0, -0.2, 0,
        -0.2, 1.8, -0.2,
        0, -0.2, 0
      ];

      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          let r = 0, g = 0, b = 0;
          for (let cy = -1; cy <= 1; cy++) {
            for (let cx = -1; cx <= 1; cx++) {
              const idx = ((y + cy) * width + (x + cx)) * 4;
              const w = weights[(cy + 1) * 3 + (cx + 1)];
              r += copy[idx] * w;
              g += copy[idx + 1] * w;
              b += copy[idx + 2] * w;
            }
          }
          const targetIdx = (y * width + x) * 4;
          data[targetIdx] = Math.min(255, Math.max(0, r));
          data[targetIdx + 1] = Math.min(255, Math.max(0, g));
          data[targetIdx + 2] = Math.min(255, Math.max(0, b));
        }
      }
      ctx.putImageData(imageData, 0, 0);
    } catch (e) {}
  }

  function drawWatermark(ctx, width, height) {
    if (!watermarkToggle.checked) return;
    const text = watermarkText.value.trim();
    if (!text) return;

    ctx.save();
    const fontSize = Math.max(14, Math.round(width / 35));
    ctx.font = `600 ${fontSize}px Pretendard, sans-serif`;
    const textMetrics = ctx.measureText(text);
    const padding = 12;

    let x = width - textMetrics.width - padding * 2;
    let y = height - padding * 2;

    const pos = watermarkPosition.value;
    if (pos === 'bottom-left') {
      x = padding * 2;
      y = height - padding * 2;
    } else if (pos === 'center') {
      x = (width - textMetrics.width) / 2;
      y = height / 2;
    } else if (pos === 'top-right') {
      x = width - textMetrics.width - padding * 2;
      y = fontSize + padding * 2;
    }

    ctx.fillStyle = watermarkColor.value;
    ctx.fillRect(x - padding, y - fontSize, textMetrics.width + padding * 2, fontSize + padding);

    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  async function processItem(item) {
    // 1. Cancellation Check: If item was removed before starting
    if (!isItemValid(item)) return;

    item.status = 'processing';
    updateCardUI(item);

    try {
      let initialQuality = parseInt(qualityRange.value) / 100;
      let maxDim = getMaxDimension();

      let outputMime = formatSelect.value;
      if (outputMime === 'original') {
        outputMime = detectOriginalMime(item);
      }
      item.outputMime = outputMime;

      const img = new Image();
      img.src = item.origUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // 2. Cancellation Check: If item was removed while image was loading
      if (!isItemValid(item)) return;

      item.origWidth = img.naturalWidth;
      item.origHeight = img.naturalHeight;

      let baseW = img.naturalWidth;
      let baseH = img.naturalHeight;
      if (currentRotation === 90 || currentRotation === 270) {
        baseW = img.naturalHeight;
        baseH = img.naturalWidth;
      }

      let scale = 1.0;
      if (maxDim && (baseW > maxDim || baseH > maxDim)) {
        scale = maxDim / Math.max(baseW, baseH);
      }

      let renderCanvas = async (qVal, sFactor) => {
        const targetW = Math.max(10, Math.round(baseW * sFactor));
        const targetH = Math.max(10, Math.round(baseH * sFactor));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        let filterStr = `brightness(${brightnessRange.value}%) contrast(${contrastRange.value}%) saturate(${saturationRange.value}%)`;
        if (chkGrayscale.checked) {
          filterStr += ' grayscale(100%)';
        }
        ctx.filter = filterStr;

        if (outputMime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }

        ctx.save();
        ctx.translate(targetW / 2, targetH / 2);
        ctx.rotate((currentRotation * Math.PI) / 180);

        if (currentRotation === 90 || currentRotation === 270) {
          ctx.drawImage(img, -targetH / 2, -targetW / 2, targetH, targetW);
        } else {
          ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
        }
        ctx.restore();
        ctx.filter = 'none';

        if (chkSharpen.checked && sFactor < 1.0) {
          applySharpening(ctx, targetW, targetH);
        }

        drawWatermark(ctx, targetW, targetH);

        return new Promise((res) => {
          canvas.toBlob((blob) => {
            res({ blob, width: targetW, height: targetH });
          }, outputMime, qVal);
        });
      };

      let finalBlob = null;
      let finalW = 0;
      let finalH = 0;

      if (targetModeToggle.checked && targetKbValue.value) {
        const targetMaxBytes = parseInt(targetKbValue.value) * 1024;
        let lowQ = 0.05;
        let highQ = 0.95;
        let currentSFactor = scale;
        let bestResult = null;

        for (let iteration = 0; iteration < 7; iteration++) {
          if (!isItemValid(item)) return; // Cancellation check mid-loop
          const testQ = (lowQ + highQ) / 2;
          const res = await renderCanvas(testQ, currentSFactor);

          if (res.blob.size <= targetMaxBytes) {
            bestResult = res;
            lowQ = testQ;
          } else {
            highQ = testQ;
          }
        }

        if (!bestResult || bestResult.blob.size > targetMaxBytes) {
          while (currentSFactor > 0.1) {
            if (!isItemValid(item)) return;
            currentSFactor *= 0.85;
            const res = await renderCanvas(0.5, currentSFactor);
            if (res.blob.size <= targetMaxBytes || currentSFactor <= 0.15) {
              bestResult = res;
              break;
            }
          }
        }

        finalBlob = bestResult ? bestResult.blob : (await renderCanvas(0.1, scale * 0.5)).blob;
        finalW = bestResult ? bestResult.width : Math.round(baseW * scale * 0.5);
        finalH = bestResult ? bestResult.height : Math.round(baseH * scale * 0.5);

      } else {
        const res = await renderCanvas(initialQuality, scale);
        finalBlob = res.blob;
        finalW = res.width;
        finalH = res.height;
      }

      // 3. Cancellation Check: Before updating item and creating URL
      if (!isItemValid(item)) return;

      if (item.compUrl) URL.revokeObjectURL(item.compUrl);

      item.compBlob = finalBlob;
      item.compSize = finalBlob.size;
      item.compUrl = URL.createObjectURL(finalBlob);
      item.compWidth = finalW;
      item.compHeight = finalH;
      item.status = 'done';

    } catch (err) {
      if (!isItemValid(item)) return;
      console.error('Compression error:', err);
      item.status = 'error';
    }

    // 4. Final Cancellation Check: Before updating UI
    if (!isItemValid(item)) return;

    updateCardUI(item);
    updateSummary();
    checkAutoDownload();
  }

  function recompressAll() {
    autoDownloadTriggered = false;
    items.forEach(item => {
      processItem(item);
    });
  }

  function checkAutoDownload() {
    if (!autoDownloadToggle.checked || autoDownloadTriggered) return;
    const allDone = items.length > 0 && items.every(i => i.status === 'done');
    if (allDone) {
      autoDownloadTriggered = true;
      setTimeout(() => {
        downloadZip();
      }, 300);
    }
  }

  // --------------------------------------------------------------------------
  // UI Rendering & Card Updates
  // --------------------------------------------------------------------------

  function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function getExtensionFromMime(mime, originalName) {
    if (mime === 'image/png') return '.png';
    if (mime === 'image/webp') return '.webp';
    if (mime === 'image/avif') return '.avif';
    if (mime === 'image/jpeg') return '.jpg';
    if (originalName && originalName.includes('.')) {
      return originalName.substring(originalName.lastIndexOf('.'));
    }
    return '.jpg';
  }

  function getFormatLabel(mime) {
    if (mime === 'image/png') return 'PNG';
    if (mime === 'image/webp') return 'WebP';
    if (mime === 'image/avif') return 'AVIF';
    return 'JPG';
  }

  function renderGrid() {
    if (items.length === 0) {
      resultSection.classList.add('hidden');
      quickDownloadBanner.classList.add('hidden');
      imageGrid.innerHTML = '';
      return;
    }
    resultSection.classList.remove('hidden');
    quickDownloadBanner.classList.remove('hidden');

    const currentIds = items.map(i => i.id);
    Array.from(imageGrid.children).forEach(card => {
      if (!currentIds.includes(card.dataset.id)) {
        card.remove();
      }
    });

    items.forEach(item => {
      let card = imageGrid.querySelector(`[data-id="${item.id}"]`);
      if (!card) {
        card = createCardElement(item);
        imageGrid.appendChild(card);
      }
    });
  }

  function createCardElement(item) {
    const card = document.createElement('div');
    card.className = 'img-card';
    card.dataset.id = item.id;

    card.innerHTML = `
      <div class="img-card-header">
        <img class="card-thumb" src="${item.origUrl}" alt="thumb">
        <div class="card-title-group">
          <div class="card-filename" title="${item.name}">${item.name}</div>
          <div class="card-dimens card-dimens-val">처리 중...</div>
        </div>
        <button type="button" class="btn-icon-danger btn-remove" title="삭제/취소"><i class="fa-solid fa-xmark"></i></button>
      </div>

      <div class="progress-container">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill"></div>
        </div>
      </div>

      <div class="card-stats">
        <div>
          <span class="size-orig">${formatBytes(item.origSize)}</span> ➔
          <span class="size-comp">-</span>
        </div>
        <span class="pct-badge">-</span>
      </div>

      <div class="card-actions">
        <button type="button" class="btn btn-outline btn-card btn-compare" disabled>
          <i class="fa-solid fa-arrows-left-right"></i> 화질 비교
        </button>
        <button type="button" class="btn btn-primary btn-card btn-download" disabled>
          <i class="fa-solid fa-download"></i> 다운로드
        </button>
      </div>
    `;

    // Item Remove / Cancel Event
    card.querySelector('.btn-remove').addEventListener('click', () => {
      if (item.compUrl) URL.revokeObjectURL(item.compUrl);
      if (item.origUrl) URL.revokeObjectURL(item.origUrl);
      items = items.filter(i => i.id !== item.id);
      card.remove();
      updateSummary();
      if (items.length === 0) {
        resultSection.classList.add('hidden');
        quickDownloadBanner.classList.add('hidden');
      }
    });

    card.querySelector('.btn-download').addEventListener('click', () => downloadSingle(item));
    card.querySelector('.btn-compare').addEventListener('click', () => openCompareModal(item));

    return card;
  }

  function updateCardUI(item) {
    const card = imageGrid.querySelector(`[data-id="${item.id}"]`);
    if (!card) return;

    const progressFill = card.querySelector('.progress-bar-fill');
    const dimensVal = card.querySelector('.card-dimens-val');
    const sizeOrig = card.querySelector('.size-orig');
    const sizeComp = card.querySelector('.size-comp');
    const pctBadge = card.querySelector('.pct-badge');
    const btnCompare = card.querySelector('.btn-compare');
    const btnDownload = card.querySelector('.btn-download');

    if (item.status === 'processing') {
      progressFill.style.width = '50%';
      dimensVal.textContent = '최적화 계산 중...';
      btnCompare.disabled = true;
      btnDownload.disabled = true;
    } else if (item.status === 'done') {
      progressFill.style.width = '100%';
      const fmtTag = getFormatLabel(item.outputMime);
      dimensVal.textContent = `[${fmtTag}] ${item.origWidth}x${item.origHeight} ➔ ${item.compWidth}x${item.compHeight}`;
      sizeOrig.textContent = formatBytes(item.origSize);
      sizeComp.textContent = formatBytes(item.compSize);

      const savedRatio = Math.round(((item.origSize - item.compSize) / item.origSize) * 100);
      pctBadge.textContent = savedRatio >= 0 ? `-${savedRatio}%` : `+${Math.abs(savedRatio)}%`;
      
      if (savedRatio < 0) {
        pctBadge.style.background = 'rgba(245, 158, 11, 0.2)';
        pctBadge.style.color = '#fbbf24';
      } else {
        pctBadge.style.background = 'rgba(16, 185, 129, 0.2)';
        pctBadge.style.color = '#34d399';
      }

      btnCompare.disabled = false;
      btnDownload.disabled = false;
    }
  }

  function updateSummary() {
    statCount.textContent = `${items.length}장`;
    quickFileCount.textContent = `${items.length}`;

    const totalOrig = items.reduce((acc, curr) => acc + curr.origSize, 0);
    const totalComp = items.reduce((acc, curr) => acc + (curr.compSize || 0), 0);

    statOrigSize.textContent = formatBytes(totalOrig);
    statCompSize.textContent = formatBytes(totalComp);

    if (totalOrig > 0 && totalComp > 0) {
      const savedPct = Math.round(((totalOrig - totalComp) / totalOrig) * 100);
      const text = `${savedPct >= 0 ? savedPct : 0}% 절감 (${formatBytes(Math.max(0, totalOrig - totalComp))} 절약)`;
      statSavedPct.textContent = text;
      quickSizeDesc.textContent = `총 원본 ${formatBytes(totalOrig)} ➔ 압축 후 ${formatBytes(totalComp)} (${text})`;
    } else {
      statSavedPct.textContent = '0% 절감';
      quickSizeDesc.textContent = '한 번의 클릭으로 전체 파일을 다운로드하세요';
    }
  }

  // --------------------------------------------------------------------------
  // Custom Filenames & Format-Preserving Download Logic
  // --------------------------------------------------------------------------

  function getCustomFilename(item, index = 0) {
    const ext = getExtensionFromMime(item.outputMime, item.name);
    const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
    const pattern = namingPattern.value;

    if (pattern === 'suffix-opt') {
      return `${baseName}_opt${ext}`;
    } else if (pattern === 'prefix-compressed') {
      return `compressed_${baseName}${ext}`;
    } else if (pattern === 'numbered') {
      const numStr = String(index + 1).padStart(2, '0');
      return `photo_${numStr}${ext}`;
    }
    return `${baseName}_min${ext}`;
  }

  function downloadSingle(item) {
    if (!item.compBlob || !isItemValid(item)) return;
    const index = items.findIndex(i => i.id === item.id);
    const downloadName = getCustomFilename(item, index);

    const a = document.createElement('a');
    a.href = item.compUrl;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function downloadZip() {
    const readyItems = items.filter(i => i.compBlob && isItemValid(i));
    if (readyItems.length === 0) return;

    btnDownloadAll.disabled = true;
    btnQuickDownloadZip.disabled = true;
    btnQuickDownloadZip.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ZIP 파일 묶는 중...`;

    try {
      const zip = new JSZip();

      readyItems.forEach((item, idx) => {
        const fileName = getCustomFilename(item, idx);
        zip.file(fileName, item.compBlob);
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `photos_compressed_${new Date().toISOString().slice(0,10)}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setTimeout(() => URL.revokeObjectURL(zipUrl), 1000);
    } catch (err) {
      alert('ZIP 파일 생성 중 오류가 발생했습니다: ' + err.message);
    } finally {
      btnDownloadAll.disabled = false;
      btnQuickDownloadZip.disabled = false;
      btnQuickDownloadZip.innerHTML = `<i class="fa-solid fa-file-zipper"></i> ⚡ 전체 한번에 다운로드 (ZIP 묶음)`;
    }
  }

  function downloadAllFilesIndividually() {
    const readyItems = items.filter(i => i.compBlob && isItemValid(i));
    if (readyItems.length === 0) return;

    readyItems.forEach((item, index) => {
      setTimeout(() => {
        if (isItemValid(item)) {
          downloadSingle(item);
        }
      }, index * 150);
    });
  }

  // --------------------------------------------------------------------------
  // Interactive Split Screen Comparison Modal
  // --------------------------------------------------------------------------

  function openCompareModal(item) {
    if (!isItemValid(item)) return;
    modalFilename.textContent = `화질 비교 - ${item.name}`;
    modalImgOrig.src = item.origUrl;
    modalImgComp.src = item.compUrl;

    modalOrigInfo.textContent = `${item.origWidth}x${item.origHeight} | ${formatBytes(item.origSize)}`;
    modalCompInfo.textContent = `${item.compWidth}x${item.compHeight} | ${formatBytes(item.compSize)}`;

    setSplitPosition(50);
    compareModal.classList.remove('hidden');
  }

  function setSplitPosition(pct) {
    const clampedPct = Math.max(0, Math.min(100, pct));
    splitOverlay.style.width = `${clampedPct}%`;
    splitHandle.style.left = `${clampedPct}%`;
  }

  const handleMove = (clientX) => {
    if (!isDraggingSplit) return;
    const rect = splitViewer.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = (x / rect.width) * 100;
    setSplitPosition(pct);
  };

  splitHandle.addEventListener('mousedown', () => { isDraggingSplit = true; });
  splitViewer.addEventListener('mousedown', (e) => {
    isDraggingSplit = true;
    handleMove(e.clientX);
  });

  window.addEventListener('mousemove', (e) => {
    if (isDraggingSplit) handleMove(e.clientX);
  });

  window.addEventListener('mouseup', () => { isDraggingSplit = false; });
  window.addEventListener('mouseleave', () => { isDraggingSplit = false; });

  splitViewer.addEventListener('touchstart', (e) => {
    isDraggingSplit = true;
    if (e.touches.length > 0) handleMove(e.touches[0].clientX);
  });

  window.addEventListener('touchmove', (e) => {
    if (isDraggingSplit && e.touches.length > 0) handleMove(e.touches[0].clientX);
  });

  window.addEventListener('touchend', () => { isDraggingSplit = false; });
  window.addEventListener('touchcancel', () => { isDraggingSplit = false; });
});
