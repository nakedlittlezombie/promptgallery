'use strict';

(function () {
  const $ = (id) => document.getElementById(id);

  // ---- DOM refs ----
  const galleryView = $('gallery-view');
  const detailView = $('detail-view');
  const galleryGrid = $('gallery-grid');
  const galleryEmpty = $('gallery-empty');
  const galleryEmptyTitle = $('gallery-empty-title');
  const galleryEmptyText = $('gallery-empty-text');
  const galleryCountBadge = $('gallery-count-badge');
  const searchInput = $('search-input-01');
  const searchForm = $('gallery-search-form');
  const mobileSearchInput = $('search-input-mobile');
  const mobileSearchForm = $('gallery-search-form-mobile');
  const directoryInput = $('directory-input');
  const uploadDirBtn = $('upload-dir-btn');
  const uploadStatusBanner = $('upload-status-banner');
  const uploadStatusIcon = $('upload-status-icon');
  const uploadStatusText = $('upload-status-text');
  const uploadProgressPercent = $('upload-progress-percent');
  const uploadProgressTrack = $('upload-progress-track');
  const uploadProgressFill = $('upload-progress-fill');
  const dismissStatusBtn = $('dismiss-status-btn');
  const brandHomeBtn = $('brand-home-btn');
  const themeToggleBtn = $('theme-toggle-btn');
  const themeToggleIcon = $('theme-toggle-icon');

  const backToGalleryBtn = $('back-to-gallery-btn');
  const detailTitle = $('detail-title');
  const detailSubtitle = $('detail-subtitle');
  const detailImage = $('detail-image');
  const detailDimensions = $('detail-dimensions');
  const detailFilesize = $('detail-filesize');
  const detailTxtFilename = $('detail-txt-filename');
  const detailPromptText = $('detail-prompt-text');
  const copyPromptBtn = $('copy-prompt-btn');
  const copyPromptIcon = $('copy-prompt-icon');
  const copyPromptLabel = $('copy-prompt-label');
  const extraImagesInput = $('extra-images-input');
  const addExtraImagesBtn = $('add-extra-images-btn');
  const extraDropzone = $('extra-dropzone');
  const extraThumbnailsGrid = $('extra-thumbnails-grid');

  const sdModal = $('sd-metadata-modal');
  const modalCloseIconBtn = $('modal-close-icon-btn');
  const modalCloseFooterBtn = $('modal-close-footer-btn');
  const modalImage = $('modal-image');
  const modalTitle = $('modal-standard-01-title');
  const modalDesc = $('modal-standard-01-desc');
  const modalPositivePrompt = $('modal-positive-prompt');
  const modalNegativePrompt = $('modal-negative-prompt');
  const modalMetaModel = $('modal-meta-model');
  const modalMetaSampler = $('modal-meta-sampler');
  const modalMetaStepsCfg = $('modal-meta-steps-cfg');
  const modalMetaSeed = $('modal-meta-seed');
  const modalMetaSize = $('modal-meta-size');
  const modalMetaFormat = $('modal-meta-format');
  const modalCopyPositiveBtn = $('modal-copy-positive-btn');
  const modalCopyPositiveLabel = $('modal-copy-positive-label');
  const modalCopyAllBtn = $('modal-copy-all-btn');
  const modalCopyAllLabel = $('modal-copy-all-label');

  // ---- State ----
  let items = [];
  let activeItemId = null;
  let activeExtra = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Theme (persisted, pre-applied in <head> to avoid flash) ----
  function applyTheme(isDark) {
    document.documentElement.classList.toggle('dark', isDark);
    themeToggleIcon.textContent = isDark ? 'light_mode' : 'dark_mode';
    try { localStorage.setItem('promptgallery-theme', isDark ? 'dark' : 'light'); } catch (e) {}
  }
  themeToggleBtn.addEventListener('click', () => {
    applyTheme(!document.documentElement.classList.contains('dark'));
  });

  // ---- Gallery ----
  async function loadItems() {
    try {
      const res = await fetch('/api/items');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      items = await res.json();
    } catch (err) {
      console.error('Failed to load library:', err);
      items = [];
    }
    renderGallery();
  }

  function currentQuery() {
    return (searchInput.value || mobileSearchInput.value || '').trim().toLowerCase();
  }

  function renderGallery() {
    const query = currentQuery();
    const filtered = items.filter((item) => {
      if (!query) return true;
      return (
        item.imageName.toLowerCase().includes(query) ||
        (item.prompt || '').toLowerCase().includes(query)
      );
    });

    galleryCountBadge.textContent = filtered.length + (filtered.length === 1 ? ' item' : ' items');
    galleryGrid.innerHTML = '';

    if (filtered.length === 0) {
      galleryEmpty.hidden = false;
      if (items.length === 0) {
        galleryEmptyTitle.textContent = 'Prompt archive is empty';
        galleryEmptyText.textContent = 'Upload a directory of images with matching .txt descriptions to get started.';
      } else {
        galleryEmptyTitle.textContent = 'No matching prompts';
        galleryEmptyText.textContent = 'Try clearing the filter or uploading a new directory.';
      }
      return;
    }
    galleryEmpty.hidden = true;

    for (const item of filtered) galleryGrid.appendChild(buildCard(item));
  }

  function buildCard(item) {
    const card = document.createElement('div');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('data-component-id', 'card-interactive-2');
    card.setAttribute('data-component-type', 'card');
    card.setAttribute('data-component-variant', 'interactive');
    card.setAttribute('aria-label', 'Open ' + item.imageName);
    card.className = 'group h-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low overflow-hidden flex flex-col cursor-pointer transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary';

    const extras = item.extras || [];
    const strip = extras.length > 0
      ? extras.slice(0, 5).map((extra) =>
          '<img src="' + escapeHtml(extra.thumbUrl || extra.imageUrl) + '" alt="" loading="lazy" class="w-8 h-8 rounded-sm object-cover border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container shrink-0" />'
        ).join('') + (extras.length > 5
          ? '<span class="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">+' + (extras.length - 5) + '</span>'
          : '')
      : '<span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant" data-design-text-token="body-sm">No extra images</span>';

    card.innerHTML =
      '<div class="p-gutter-sm flex flex-col gap-gutter-sm">' +
        '<div class="w-full aspect-[4/3] rounded-sm bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">' +
          '<img src="' + escapeHtml(item.thumbUrl) + '" alt="' + escapeHtml(item.imageName) + '" loading="lazy" class="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-[1.02]" />' +
        '</div>' +
        '<div class="flex items-center gap-gutter-xs overflow-hidden min-h-[32px]">' + strip + '</div>' +
      '</div>';

    card.addEventListener('click', () => openDetail(item.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail(item.id);
      }
    });
    return card;
  }

  // ---- Detail view ----
  async function openDetail(id) {
    let item;
    try {
      const res = await fetch('/api/items/' + encodeURIComponent(id));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      item = await res.json();
    } catch (err) {
      console.error('Failed to load item:', err);
      return;
    }
    activeItemId = item.id;

    detailTitle.textContent = item.imageName;
    detailSubtitle.textContent = item.width + ' \u00d7 ' + item.height;
    detailImage.src = item.imageUrl;
    detailImage.alt = item.imageName;
    detailDimensions.textContent = 'Resized image: ' + item.width + ' \u00d7 ' + item.height + ' px';
    detailFilesize.textContent = item.bytesLabel;
    detailTxtFilename.textContent = item.txtName || 'Prompt';
    detailPromptText.textContent = item.prompt || '(No description file found for this image.)';
    copyPromptLabel.textContent = 'Copy';
    copyPromptIcon.textContent = 'content_copy';

    renderExtraThumbnails(item);

    galleryView.hidden = true;
    detailView.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showGallery() {
    detailView.hidden = true;
    galleryView.hidden = false;
    activeItemId = null;
    activeExtra = null;
  }

  function renderExtraThumbnails(item) {
    extraThumbnailsGrid.innerHTML = '';
    for (const extra of item.extras || []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'group relative aspect-square rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container overflow-hidden hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary';
      btn.setAttribute('aria-label', 'Inspect generation details for ' + extra.name);
      btn.innerHTML =
        '<img src="' + escapeHtml(extra.thumbUrl || extra.imageUrl) + '" alt="' + escapeHtml(extra.name) + '" loading="lazy" class="w-full h-full object-cover" />' +
        (extra.hasMeta
          ? '<span class="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-dark-surface-container-lowest/80 text-dark-on-surface font-mono text-mono-sm">SD</span>'
          : '');
      btn.addEventListener('click', () => openMetadataModal(extra));
      extraThumbnailsGrid.appendChild(btn);
    }
  }

  // ---- Floating sdpromptreader modal ----
  function setText(el, value) {
    el.textContent = value || '\u2014';
  }

  function openMetadataModal(extra) {
    activeExtra = extra;
    const m = extra.sdMeta || {};
    modalTitle.textContent = extra.name;
    modalDesc.textContent = 'sdpromptreader \u00b7 ' + (m.format || 'PNG chunk inspector');
    modalImage.src = extra.imageUrl;
    modalImage.alt = extra.name;
    modalPositivePrompt.textContent = m.positive || '(none)';
    modalNegativePrompt.textContent = m.negative || '(none)';
    setText(modalMetaModel, m.model);
    setText(modalMetaSampler, m.sampler);
    const stepsCfg = [m.steps ? m.steps + ' steps' : '', m.cfg ? 'CFG ' + m.cfg : ''].filter(Boolean).join(' \u00b7 ');
    setText(modalMetaStepsCfg, stepsCfg);
    setText(modalMetaSeed, m.seed);
    setText(modalMetaSize, m.size);
    setText(modalMetaFormat, m.format);
    modalCopyPositiveLabel.textContent = 'Copy';
    modalCopyAllLabel.textContent = 'Copy all parameters';

    if (typeof sdModal.showModal === 'function') sdModal.showModal();
    else sdModal.setAttribute('open', '');
  }

  function closeMetadataModal() {
    if (typeof sdModal.close === 'function') sdModal.close();
    else sdModal.removeAttribute('open');
  }

  modalCloseIconBtn.addEventListener('click', closeMetadataModal);
  modalCloseFooterBtn.addEventListener('click', closeMetadataModal);
  sdModal.addEventListener('click', (e) => {
    if (e.target === sdModal) closeMetadataModal();
  });

  // ---- Copy helpers (codeblock-style feedback) ----
  function copyText(text, labelEl, iconEl, defaultText, doneText) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    labelEl.textContent = doneText;
    if (iconEl) iconEl.textContent = 'check';
    setTimeout(() => {
      labelEl.textContent = defaultText;
      if (iconEl) iconEl.textContent = 'content_copy';
    }, 1600);
  }

  copyPromptBtn.addEventListener('click', () => {
    copyText(detailPromptText.textContent, copyPromptLabel, copyPromptIcon, 'Copy', 'Copied');
  });

  modalCopyPositiveBtn.addEventListener('click', () => {
    copyText(modalPositivePrompt.textContent, modalCopyPositiveLabel, null, 'Copy', 'Copied');
  });

  modalCopyAllBtn.addEventListener('click', () => {
    if (!activeExtra) return;
    const m = activeExtra.sdMeta || {};
    const block = m.raw || (
      (m.positive || '(none)') +
      '\nNegative prompt: ' + (m.negative || '(none)') +
      '\nSteps: ' + (m.steps || '\u2014') + ', Sampler: ' + (m.sampler || '\u2014') +
      ', CFG scale: ' + (m.cfg || '\u2014') + ', Seed: ' + (m.seed || '\u2014') +
      ', Size: ' + (m.size || '\u2014') + ', Model: ' + (m.model || '\u2014')
    );
    copyText(block, modalCopyAllLabel, null, 'Copy all parameters', 'Copied parameters');
  });

  // ---- Upload status banner ----
  function setUploadStatus(icon, message, pct, done) {
    uploadStatusBanner.hidden = false;
    uploadStatusIcon.textContent = icon;
    uploadStatusText.textContent = message;
    uploadProgressPercent.textContent = pct + '%';
    uploadProgressTrack.setAttribute('aria-valuenow', String(pct));
    uploadProgressFill.style.width = pct + '%';
  }

  dismissStatusBtn.addEventListener('click', () => {
    uploadStatusBanner.hidden = true;
  });

  // ---- Directory upload (image + same-stem .txt pairing happens server-side) ----
  uploadDirBtn.addEventListener('click', () => directoryInput.click());

  directoryInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    directoryInput.value = '';
    if (files.length) uploadDirectory(files);
  });

  function uploadDirectory(files) {
    setUploadStatus('sync', 'Uploading ' + files.length + ' files\u2026', 0, false);
    showGallery();

    const form = new FormData();
    for (const f of files) {
      // Third arg preserves the browser-sent relative path for .txt pairing.
      form.append('files', f, f.webkitRelativePath || f.name);
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadStatus('sync', 'Uploading files\u2026', Math.round((e.loaded / e.total) * 100), false);
      }
    };
    xhr.onload = () => {
      let result = null;
      try { result = JSON.parse(xhr.responseText); } catch (err) { /* non-JSON */ }
      if (xhr.status >= 200 && xhr.status < 300 && result) {
        const parts = [
          'Imported ' + result.imported + ' image' + (result.imported === 1 ? '' : 's'),
          result.withDescription + ' with descriptions',
        ];
        if (result.errors && result.errors.length) parts.push(result.errors.length + ' failed');
        setUploadStatus('check_circle', parts.join(' \u00b7 '), 100, true);
        loadItems();
      } else {
        const msg = (result && result.error) || ('HTTP ' + xhr.status);
        setUploadStatus('error', 'Upload failed: ' + msg, 100, true);
      }
    };
    xhr.onerror = () => setUploadStatus('error', 'Upload failed \u2014 network error', 100, true);
    xhr.send(form);
  }

  // ---- Extra images upload (button + dropzone) ----
  addExtraImagesBtn.addEventListener('click', () => extraImagesInput.click());
  extraDropzone.addEventListener('click', () => extraImagesInput.click());

  extraDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    extraDropzone.classList.add('border-light-primary', 'dark:border-dark-primary');
  });
  extraDropzone.addEventListener('dragleave', () => {
    extraDropzone.classList.remove('border-light-primary', 'dark:border-dark-primary');
  });
  extraDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    extraDropzone.classList.remove('border-light-primary', 'dark:border-dark-primary');
    handleExtraFiles(e.dataTransfer.files);
  });
  extraImagesInput.addEventListener('change', (e) => {
    handleExtraFiles(e.target.files);
    extraImagesInput.value = '';
  });

  // Keep the browser from navigating when files are dropped outside the dropzone.
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());

  async function handleExtraFiles(fileList) {
    if (!activeItemId) return;
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;

    const form = new FormData();
    for (const f of files) form.append('images', f, f.name);

    try {
      const res = await fetch('/api/items/' + encodeURIComponent(activeItemId) + '/extras', {
        method: 'POST',
        body: form,
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const result = await res.json();
      if (result.errors && result.errors.length) {
        console.warn('Some extra images failed:', result.errors);
      }
      // Refresh the open item (extras + parsed metadata) and the gallery strip.
      const refreshed = await (await fetch('/api/items/' + encodeURIComponent(activeItemId))).json();
      const idx = items.findIndex((x) => x.id === refreshed.id);
      if (idx >= 0) items[idx] = refreshed;
      else items.unshift(refreshed);
      renderExtraThumbnails(refreshed);
      renderGallery();
    } catch (err) {
      console.error('Extra image upload failed:', err);
    }
  }

  // ---- Search (header + mobile bars stay in sync) ----
  function onSearchInput(source) {
    const other = source === searchInput ? mobileSearchInput : searchInput;
    if (other.value !== source.value) other.value = source.value;
    renderGallery();
  }
  searchInput.addEventListener('input', () => onSearchInput(searchInput));
  mobileSearchInput.addEventListener('input', () => onSearchInput(mobileSearchInput));
  searchForm.addEventListener('submit', (e) => { e.preventDefault(); renderGallery(); });
  mobileSearchForm.addEventListener('submit', (e) => { e.preventDefault(); renderGallery(); });

  // ---- Navigation ----
  backToGalleryBtn.addEventListener('click', showGallery);
  brandHomeBtn.addEventListener('click', showGallery);

  // ---- Init ----
  applyTheme(document.documentElement.classList.contains('dark'));
  loadItems();
})();