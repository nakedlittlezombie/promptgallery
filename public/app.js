'use strict';

(function () {
  const $ = (id) => document.getElementById(id);

  // ---- DOM refs ----
  const galleryView = $('gallery-view');
  const trashView = $('trash-view');
  const detailView = $('detail-view');
  const galleryGrid = $('gallery-grid');
  const galleryEmpty = $('gallery-empty');
  const galleryEmptyTitle = $('gallery-empty-title');
  const galleryEmptyText = $('gallery-empty-text');
  const galleryHeading = $('gallery-heading');
  const gallerySubtitle = $('gallery-subtitle');
  const galleryCountBadge = $('gallery-count-badge');
  const searchInput = $('search-input-01');
  const searchForm = $('gallery-search-form');
  const mobileSearchInput = $('search-input-mobile');
  const mobileSearchForm = $('gallery-search-form-mobile');
  const directoryInput = $('directory-input');
  const uploadDirBtn = $('upload-dir-btn');
  const uploadGeneratedBtn = $('upload-generated-btn');
  const generatedDirectoryInput = $('generated-directory-input');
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
  const logoutBtn = $('logout-btn');

  const selectModeBtn = $('select-mode-btn');
  const selectActionBar = $('select-action-bar');
  const selectCount = $('select-count');
  const selectGallerySelect = $('select-gallery-select');
  const selectMoveBtn = $('select-move-btn');
  const selectDeleteBtn = $('select-delete-btn');
  const selectClearBtn = $('select-clear-btn');

  const authOverlay = $('auth-overlay');
  const authOverlaySubtitle = $('auth-overlay-subtitle');
  const authSetupForm = $('auth-setup-form');
  const authSetupToken = $('auth-setup-token');
  const authSetupUsername = $('auth-setup-username');
  const authSetupPassword = $('auth-setup-password');
  const authSetupError = $('auth-setup-error');
  const authLoginForm = $('auth-login-form');
  const authLoginUsername = $('auth-login-username');
  const authLoginPassword = $('auth-login-password');
  const authLoginError = $('auth-login-error');

  const uploadDestModal = $('upload-destination-modal');
  const uploadDestSelect = $('upload-dest-select');
  const uploadDestNewLabel = $('upload-dest-new-label');
  const uploadDestNewName = $('upload-dest-new-name');
  const uploadDestCancelBtn = $('upload-dest-cancel-btn');
  const uploadDestConfirmBtn = $('upload-dest-confirm-btn');
  const detailSdBtn = $('detail-sd-btn');

  const navLibraryBtn = $('nav-library-btn');
  const navLibraryCount = $('nav-library-count');
  const navTrashBtn = $('nav-trash-btn');
  const navTrashCount = $('nav-trash-count');
  const galleriesList = $('galleries-list');
  const newGalleryForm = $('new-gallery-form');
  const newGalleryInput = $('new-gallery-input');

  const sortSelect = $('sort-select');
  const sortDirBtn = $('sort-dir-btn');
  const sortDirIcon = $('sort-dir-icon');
  const pinFavsBtn = $('pin-favs-btn');
  const pinFavsIcon = $('pin-favs-icon');

  const trashGrid = $('trash-grid');
  const trashEmpty = $('trash-empty');
  const trashCountBadge = $('trash-count-badge');
  const emptyTrashBtn = $('empty-trash-btn');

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
  const detailFavBtn = $('detail-fav-btn');
  const detailFavIcon = $('detail-fav-icon');
  const detailFavLabel = $('detail-fav-label');
  const detailDeleteBtn = $('detail-delete-btn');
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
  let items = [];        // active (non-trashed) items
  let galleries = [];
  let trashItems = [];
  let view = { type: 'library', id: null }; // library | gallery | trash
  let sortKey = 'upload';   // upload | created | size | images
  let sortDir = 'desc';     // desc | asc
  let pinFavs = false;
  let activeItemId = null;
  let activeExtra = null;
  let selectMode = false;
  const selectedIds = new Set();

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

  // ---- Data loading ----
  async function loadItems() {
    try {
      const res = await fetch('/api/items');
      if (res.status === 401) { requireLogin(); return; }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      items = await res.json();
    } catch (err) {
      console.error('Failed to load library:', err);
      items = [];
    }
  }

  async function loadGalleries() {
    try {
      const res = await fetch('/api/galleries');
      if (res.status === 401) { requireLogin(); return; }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      galleries = await res.json();
    } catch (err) {
      console.error('Failed to load galleries:', err);
      galleries = [];
    }
  }

  async function loadTrash() {
    try {
      const res = await fetch('/api/trash');
      if (res.status === 401) { requireLogin(); return; }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      trashItems = await res.json();
    } catch (err) {
      console.error('Failed to load trash:', err);
      trashItems = [];
    }
  }

  /** Refetch everything and repaint (used after mutations). */
  async function refreshAll() {
    await Promise.all([loadItems(), loadGalleries(), loadTrash()]);
    renderAll();
  }

  function renderAll() {
    renderSidebar();
    if (view.type === 'trash') renderTrash();
    else renderGallery();
  }

  // ---- Gallery ----
  function currentQuery() {
    return (searchInput.value || mobileSearchInput.value || '').trim().toLowerCase();
  }

  function sortValue(item) {
    switch (sortKey) {
      case 'size': return Number(item.bytes) || 0;
      case 'images': return Number(item.imageCount) || 1;
      case 'created': return Date.parse(item.fileCreatedAt || '') || 0;
      default: return Date.parse(item.createdAt || '') || 0;
    }
  }

  function renderGallery() {
    const query = currentQuery();
    const base = view.type === 'gallery'
      ? items.filter((item) => item.galleryId === view.id)
      : items.filter((item) => !item.galleryId);
    const filtered = base.filter((item) => {
      if (!query) return true;
      return (
        item.imageName.toLowerCase().includes(query) ||
        (item.prompt || '').toLowerCase().includes(query)
      );
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    const sorted = filtered.slice().sort((a, b) => (sortValue(a) - sortValue(b)) * dir);
    if (pinFavs) sorted.sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));

    galleryCountBadge.textContent = sorted.length + (sorted.length === 1 ? ' item' : ' items');
    galleryGrid.innerHTML = '';

    if (sorted.length === 0) {
      galleryEmpty.hidden = false;
      if (query) {
        galleryEmptyTitle.textContent = 'No matching prompts';
        galleryEmptyText.textContent = 'Try clearing the filter.';
      } else if (view.type === 'gallery') {
        galleryEmptyTitle.textContent = 'This gallery is empty';
        galleryEmptyText.textContent = 'Drag images from the main library onto this gallery in the sidebar.';
      } else {
        galleryEmptyTitle.textContent = 'Prompt archive is empty';
        galleryEmptyText.textContent = 'Upload a directory of images with matching .txt descriptions to get started.';
      }
      return;
    }
    galleryEmpty.hidden = true;

    for (const item of sorted) galleryGrid.appendChild(buildCard(item));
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

    if (selectMode && selectedIds.has(item.id)) {
      card.classList.add('ring-2', 'ring-inset', 'ring-light-primary', 'dark:ring-dark-primary');
    }

    const extras = item.extras || [];
    const strip = extras.length > 0
      ? extras.slice(0, 5).map((extra) =>
          '<img src="' + escapeHtml(extra.thumbUrl || extra.imageUrl) + '" alt="" loading="lazy" class="w-8 h-8 rounded-sm object-cover border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container shrink-0" />'
        ).join('') + (extras.length > 5
          ? '<span class="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">+' + (extras.length - 5) + '</span>'
          : '')
      : '<span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant" data-design-text-token="body-sm">No extra images</span>';

    const fav = !!item.favorite;
    card.innerHTML =
      '<div class="p-gutter-sm flex flex-col gap-gutter-sm">' +
        '<div class="relative w-full aspect-[4/3] rounded-sm bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">' +
          '<img src="' + escapeHtml(item.thumbUrl) + '" alt="' + escapeHtml(item.imageName) + '" loading="lazy" draggable="false" class="w-full h-full object-cover transition-transform duration-surface-enter group-hover:scale-[1.02]" />' +
          '<button type="button" class="fav-toggle absolute top-1 right-1 z-10 inline-flex items-center justify-center w-6 h-6 bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface drop-shadow transition-colors duration-state-change ease-state-change" aria-label="' + (fav ? 'Remove from favorites' : 'Add to favorites') + '" aria-pressed="' + fav + '">' +
            '<span class="material-symbols-outlined text-[16px]" style="font-variation-settings: \'FILL\' ' + (fav ? 1 : 0) + ';" aria-hidden="true">star</span>' +
          '</button>' +
          '<span class="select-badge absolute top-1 left-1 z-10 flex items-center justify-center w-6 h-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow" hidden aria-hidden="true">' +
            '<span class="material-symbols-outlined text-[14px]">check</span>' +
          '</span>' +
        '</div>' +
        '<div class="flex items-center gap-gutter-xs overflow-hidden min-h-[32px]">' + strip + '</div>' +
      '</div>';

    card.querySelector('.fav-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(item.id);
    });
    card.querySelector('.select-badge').hidden = !(selectMode && selectedIds.has(item.id));

    card.draggable = true;
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', item.id);
      e.dataTransfer.effectAllowed = 'move';
      card.classList.add('opacity-50');
    });
    card.addEventListener('dragend', () => card.classList.remove('opacity-50'));

    card.addEventListener('click', () => {
      if (selectMode) toggleSelect(item.id);
      else openDetail(item.id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.target !== card) return; // let inner controls handle their own keys
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (selectMode) toggleSelect(item.id);
        else openDetail(item.id);
      }
    });
    return card;
  }

  // ---- Favorites ----
  async function toggleFavorite(id) {
    const item = items.find((x) => x.id === id);
    if (!item) return;
    const prev = item.favorite;
    item.favorite = !prev;
    renderGallery();
    syncDetailFav();
    try {
      const res = await fetch('/api/items/' + encodeURIComponent(id) + '/favorite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ favorite: item.favorite }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
    } catch (err) {
      item.favorite = prev;
      renderGallery();
      syncDetailFav();
      console.error('Failed to update favorite:', err);
    }
  }

  function syncDetailFav() {
    const item = items.find((x) => x.id === activeItemId);
    const fav = !!(item && item.favorite);
    detailFavBtn.setAttribute('aria-pressed', String(fav));
    detailFavIcon.style.fontVariationSettings = "'FILL' " + (fav ? 1 : 0);
    detailFavLabel.textContent = fav ? 'Favorited' : 'Favorite';
  }

  detailFavBtn.addEventListener('click', () => {
    if (activeItemId) toggleFavorite(activeItemId);
  });

  // ---- Multi-select ----
  const SELECT_BTN_ACTIVE = 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary';

  function toggleSelect(id) {
    if (selectedIds.has(id)) selectedIds.delete(id);
    else selectedIds.add(id);
    renderGallery();
    updateSelectBar();
  }

  function setSelectMode(on) {
    selectMode = on;
    if (!on) selectedIds.clear();
    selectModeBtn.setAttribute('aria-pressed', String(on));
    for (const cls of SELECT_BTN_ACTIVE.split(' ')) {
      selectModeBtn.classList.toggle(cls, on);
    }
    selectModeBtn.title = on ? 'Done selecting' : 'Select multiple images';
    updateSelectBar();
    renderGallery();
  }

  function fillSelectGalleryOptions() {
    selectGallerySelect.innerHTML =
      '<option value="">Main library</option>' +
      galleries.map((g) => '<option value="' + escapeHtml(g.id) + '">' + escapeHtml(g.name) + '</option>').join('');
  }

  function updateSelectBar() {
    selectActionBar.hidden = !selectMode;
    selectCount.textContent = selectedIds.size + ' selected';
    fillSelectGalleryOptions();
  }

  selectModeBtn.addEventListener('click', () => setSelectMode(!selectMode));

  selectClearBtn.addEventListener('click', () => {
    selectedIds.clear();
    updateSelectBar();
    renderGallery();
  });

  selectMoveBtn.addEventListener('click', async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    const galleryId = selectGallerySelect.value || null;
    for (const id of ids) {
      try {
        const res = await fetch('/api/items/' + encodeURIComponent(id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ galleryId }),
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } catch (err) {
        console.error('Failed to move item:', err);
      }
    }
    selectedIds.clear();
    updateSelectBar();
    await refreshAll();
  });

  selectDeleteBtn.addEventListener('click', async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    if (!window.confirm('Move ' + ids.length + ' image' + (ids.length === 1 ? '' : 's') + ' to the Trash?')) return;
    for (const id of ids) {
      try {
        const res = await fetch('/api/items/' + encodeURIComponent(id), { method: 'DELETE' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } catch (err) {
        console.error('Failed to delete item:', err);
      }
    }
    selectedIds.clear();
    updateSelectBar();
    await refreshAll();
  });

  // ---- Galleries (sidebar) ----
  function setActiveNav(btn, active) {
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }

  /** Make an element a drag-and-drop target for card drags. */
  function makeDropTarget(el, onDrop) {
    const on = ['ring-2', 'ring-inset', 'ring-light-primary', 'dark:ring-dark-primary'];
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      el.classList.add(...on);
    });
    el.addEventListener('dragleave', (e) => {
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
      el.classList.remove(...on);
    });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove(...on);
      const id = e.dataTransfer.getData('text/plain');
      if (id) onDrop(id);
    });
  }

  function renderSidebar() {
    navLibraryCount.textContent = String(items.filter((i) => !i.galleryId).length);
    setActiveNav(navLibraryBtn, view.type === 'library');

    galleriesList.innerHTML = '';
    if (galleries.length === 0) {
      const hint = document.createElement('p');
      hint.className = 'font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-gutter-sm py-gutter-xs';
      hint.textContent = 'No galleries yet — create one below.';
      galleriesList.appendChild(hint);
    }
    for (const g of galleries) galleriesList.appendChild(buildGalleryRow(g));

    navTrashCount.textContent = String(trashItems.length);
    setActiveNav(navTrashBtn, view.type === 'trash');
  }

  function buildGalleryRow(g) {
    const row = document.createElement('div');
    row.className = 'group flex items-center gap-gutter-xs shrink-0 rounded';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-view-btn flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded border border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary';
    btn.setAttribute('aria-label', 'Open gallery ' + g.name);
    if (view.type === 'gallery' && view.id === g.id) btn.setAttribute('aria-current', 'page');
    const count = items.filter((i) => i.galleryId === g.id).length;
    btn.innerHTML =
      '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">folder</span>' +
      '<span class="max-w-[140px] md:max-w-none md:flex-1 text-left truncate" data-design-text-token="label-lg">' + escapeHtml(g.name) + '</span>' +
      '<span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums" data-design-text-token="mono-sm">' + count + '</span>';
    btn.addEventListener('click', () => setView('gallery', g.id));

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'inline-flex items-center justify-center w-7 h-7 shrink-0 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-light-error dark:hover:text-dark-error transition-opacity duration-state-change ease-state-change';
    del.setAttribute('aria-label', 'Delete gallery ' + g.name);
    del.innerHTML = '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteGallery(g.id);
    });

    row.append(btn, del);
    makeDropTarget(row, (id) => moveItemToGallery(id, g.id));
    return row;
  }

  async function moveItemToGallery(id, galleryId) {
    const item = items.find((x) => x.id === id);
    if (!item) return;
    const target = galleryId || null;
    if ((item.galleryId || null) === target) return;
    const prev = item.galleryId || null;
    item.galleryId = target;
    renderAll();
    try {
      const res = await fetch('/api/items/' + encodeURIComponent(id), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ galleryId: target }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
    } catch (err) {
      item.galleryId = prev;
      renderAll();
      console.error('Failed to move image:', err);
    }
  }

  newGalleryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = newGalleryInput.value.trim();
    if (!name) return;
    newGalleryInput.value = '';
    try {
      const res = await fetch('/api/galleries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const gallery = await res.json();
      galleries.push(gallery);
      setView('gallery', gallery.id);
    } catch (err) {
      console.error('Failed to create gallery:', err);
    }
  });

  async function deleteGallery(id) {
    const g = galleries.find((x) => x.id === id);
    if (!g) return;
    const inside = items.filter((i) => i.galleryId === id).length;
    const msg = inside
      ? 'Delete gallery "' + g.name + '"? Its ' + inside + ' image' + (inside === 1 ? '' : 's') + ' will return to the main library.'
      : 'Delete gallery "' + g.name + '"?';
    if (!window.confirm(msg)) return;
    try {
      const res = await fetch('/api/galleries/' + encodeURIComponent(id), { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      galleries = galleries.filter((x) => x.id !== id);
      for (const i of items) if (i.galleryId === id) i.galleryId = null;
      if (view.type === 'gallery' && view.id === id) view = { type: 'library', id: null };
      renderAll();
      updateGalleryHeading();
    } catch (err) {
      console.error('Failed to delete gallery:', err);
    }
  }

  // ---- Views (library / gallery / trash) ----
  function updateGalleryHeading() {
    if (view.type === 'gallery') {
      const g = galleries.find((x) => x.id === view.id);
      galleryHeading.textContent = g ? g.name : 'Gallery';
      gallerySubtitle.textContent = 'Images in this gallery are hidden from the main library. Drag a card onto "Main library" to move it back.';
    } else {
      galleryHeading.textContent = 'Prompt archive';
      gallerySubtitle.textContent = 'Select a directory to resize and import images with descriptions, or click any card to inspect prompts and extra images.';
    }
  }

  function setView(type, id) {
    if (selectMode) setSelectMode(false);
    view = { type: type, id: id || null };
    detailView.hidden = true;
    activeItemId = null;
    activeExtra = null;
    if (type === 'trash') {
      galleryView.hidden = true;
      trashView.hidden = false;
      renderTrash();
    } else {
      galleryView.hidden = false;
      trashView.hidden = true;
      updateGalleryHeading();
      renderGallery();
    }
    renderSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navLibraryBtn.addEventListener('click', () => setView('library'));
  navTrashBtn.addEventListener('click', () => setView('trash'));
  makeDropTarget(navLibraryBtn, (id) => moveItemToGallery(id, null));
  makeDropTarget(navTrashBtn, (id) => softDeleteItem(id, { confirm: false }));

  // ---- Trash ----
  function renderTrash() {
    trashCountBadge.textContent = trashItems.length + (trashItems.length === 1 ? ' item' : ' items');
    trashGrid.innerHTML = '';
    if (trashItems.length === 0) {
      trashEmpty.hidden = false;
      return;
    }
    trashEmpty.hidden = true;
    for (const item of trashItems) trashGrid.appendChild(buildTrashCard(item));
  }

  function buildTrashCard(item) {
    const card = document.createElement('div');
    card.className = 'h-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low overflow-hidden flex flex-col';
    card.innerHTML =
      '<div class="w-full aspect-[4/3] bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">' +
        '<img src="' + escapeHtml(item.thumbUrl) + '" alt="' + escapeHtml(item.imageName) + '" loading="lazy" class="w-full h-full object-cover grayscale opacity-70" />' +
      '</div>' +
      '<div class="p-gutter-sm flex items-center justify-between gap-gutter-sm">' +
        '<span class="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">' + escapeHtml(item.imageName) + '</span>' +
        '<button type="button" class="restore-btn inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs shrink-0 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm transition-colors duration-state-change ease-state-change hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary" aria-label="Restore ' + escapeHtml(item.imageName) + '">' +
          '<span class="material-symbols-outlined text-[15px]" aria-hidden="true">restore</span>' +
          '<span data-design-text-token="label-sm">Restore</span>' +
        '</button>' +
      '</div>';
    card.querySelector('.restore-btn').addEventListener('click', () => restoreItem(item.id));
    return card;
  }

  async function restoreItem(id) {
    try {
      const res = await fetch('/api/items/' + encodeURIComponent(id) + '/restore', { method: 'POST' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const restored = await res.json();
      trashItems = trashItems.filter((x) => x.id !== id);
      if (!items.some((x) => x.id === id)) items.push(restored);
      renderAll();
    } catch (err) {
      console.error('Failed to restore image:', err);
    }
  }

  emptyTrashBtn.addEventListener('click', async () => {
    if (trashItems.length === 0) return;
    if (!window.confirm('Permanently delete ' + trashItems.length + ' image' + (trashItems.length === 1 ? '' : 's') + '? This cannot be undone.')) return;
    try {
      const res = await fetch('/api/trash', { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      trashItems = [];
      renderAll();
    } catch (err) {
      console.error('Failed to empty trash:', err);
    }
  });

  // ---- Sort controls (persisted) ----
  function persistSortPrefs() {
    try {
      localStorage.setItem('promptgallery-sort', sortKey);
      localStorage.setItem('promptgallery-sort-dir', sortDir);
      localStorage.setItem('promptgallery-pin-favs', pinFavs ? '1' : '0');
    } catch (e) {}
  }

  function updateSortDirBtn() {
    const desc = sortDir === 'desc';
    sortDirIcon.textContent = desc ? 'arrow_downward' : 'arrow_upward';
    sortDirBtn.setAttribute('aria-label', 'Sort direction: ' + (desc ? 'descending' : 'ascending'));
    sortDirBtn.title = desc ? 'Descending — newest / largest first' : 'Ascending — oldest / smallest first';
  }

  function updatePinFavsBtn() {
    pinFavsBtn.setAttribute('aria-pressed', String(pinFavs));
    pinFavsIcon.style.fontVariationSettings = "'FILL' " + (pinFavs ? 1 : 0);
  }

  sortSelect.addEventListener('change', () => {
    sortKey = sortSelect.value;
    persistSortPrefs();
    renderGallery();
  });
  sortDirBtn.addEventListener('click', () => {
    sortDir = sortDir === 'desc' ? 'asc' : 'desc';
    updateSortDirBtn();
    persistSortPrefs();
    renderGallery();
  });
  pinFavsBtn.addEventListener('click', () => {
    pinFavs = !pinFavs;
    updatePinFavsBtn();
    persistSortPrefs();
    renderGallery();
  });

  // ---- Detail view ----
  async function openDetail(id) {
    let item;
    try {
      const res = await fetch('/api/items/' + encodeURIComponent(id));
      if (res.status === 401) { requireLogin(); return; }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      item = await res.json();
    } catch (err) {
      console.error('Failed to load item:', err);
      return;
    }
    activeItemId = item.id;
    const idx = items.findIndex((x) => x.id === item.id);
    if (idx >= 0) items[idx] = item;
    else items.unshift(item);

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
    detailSdBtn.hidden = !item.sdMeta;
    syncDetailFav();

    renderExtraThumbnails(item);

    galleryView.hidden = true;
    trashView.hidden = true;
    detailView.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showGallery() {
    detailView.hidden = true;
    activeItemId = null;
    activeExtra = null;
    if (view.type === 'trash') {
      galleryView.hidden = true;
      trashView.hidden = false;
    } else {
      galleryView.hidden = false;
      trashView.hidden = true;
    }
  }

  async function softDeleteItem(id, opts) {
    const item = items.find((x) => x.id === id);
    const name = item ? item.imageName : 'this image';
    if (opts.confirm !== false && !window.confirm('Delete ' + name + ' and its extra images? It will move to the Trash.')) return;
    try {
      const res = await fetch('/api/items/' + encodeURIComponent(id), { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      items = items.filter((x) => x.id !== id);
      await loadTrash(); // keep the trash badge and view in sync
      showGallery();
      renderAll();
    } catch (err) {
      console.error('Failed to delete image:', err);
    }
  }

  detailDeleteBtn.addEventListener('click', () => {
    if (!activeItemId) return;
    softDeleteItem(activeItemId, { confirm: true });
  });

  function renderExtraThumbnails(item) {
    extraThumbnailsGrid.innerHTML = '';
    for (const extra of item.extras || []) {
      const wrap = document.createElement('div');
      wrap.className = 'relative';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'group relative aspect-square w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container overflow-hidden hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary';
      btn.setAttribute('aria-label', 'Inspect generation details for ' + extra.name);
      btn.innerHTML =
        '<img src="' + escapeHtml(extra.thumbUrl || extra.imageUrl) + '" alt="' + escapeHtml(extra.name) + '" loading="lazy" class="w-full h-full object-cover" />' +
        (extra.hasMeta
          ? '<span class="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-dark-surface-container-lowest/80 text-dark-on-surface font-mono text-mono-sm">SD</span>'
          : '');
      btn.addEventListener('click', () => openMetadataModal(extra));

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'absolute top-1 right-1 z-10 inline-flex items-center justify-center w-5 h-5 rounded-full bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 text-light-on-surface-variant dark:text-dark-on-surface-variant shadow hover:text-light-error dark:hover:text-dark-error';
      rm.setAttribute('aria-label', 'Remove ' + extra.name);
      rm.innerHTML = '<span class="material-symbols-outlined text-[13px]" aria-hidden="true">close</span>';
      rm.addEventListener('click', (e) => {
        e.stopPropagation();
        removeExtra(item, extra);
      });

      wrap.append(btn, rm);
      extraThumbnailsGrid.appendChild(wrap);
    }
  }

  async function removeExtra(item, extra) {
    if (!window.confirm('Remove "' + extra.name + '" from this item? The image file is deleted.')) return;
    try {
      const res = await fetch(
        '/api/items/' + encodeURIComponent(item.id) + '/extras/' + encodeURIComponent(extra.id),
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error('HTTP ' + res.status);
      item.extras = (item.extras || []).filter((x) => x.id !== extra.id);
      item.imageCount = 1 + item.extras.length;
      renderExtraThumbnails(item);
      renderGallery();
    } catch (err) {
      console.error('Failed to remove extra image:', err);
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

  detailSdBtn.addEventListener('click', () => {
    const item = items.find((x) => x.id === activeItemId);
    if (item && item.sdMeta) {
      openMetadataModal({ name: item.imageName, imageUrl: item.imageUrl, sdMeta: item.sdMeta });
    }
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
  // The destination dialog picks an existing gallery, a new gallery, or the
  // main library; the choice is remembered in localStorage.
  const UPLOAD_DEST_KEY = 'promptgallery-upload-dest';

  function readUploadDest() {
    try {
      const d = JSON.parse(localStorage.getItem(UPLOAD_DEST_KEY) || 'null');
      if (d && typeof d === 'object') return d;
    } catch (e) {}
    return { mode: 'main' };
  }

  function writeUploadDest(d) {
    try { localStorage.setItem(UPLOAD_DEST_KEY, JSON.stringify(d)); } catch (e) {}
  }

  function fillUploadDestOptions() {
    const dest = readUploadDest();
    let html = '<option value="">Main library</option>';
    for (const g of galleries) {
      html += '<option value="' + escapeHtml(g.id) + '">' + escapeHtml(g.name) + '</option>';
    }
    html += '<option value="__new__">+ New gallery\u2026</option>';
    uploadDestSelect.innerHTML = html;

    let selected = '';
    if (dest.mode === 'new') selected = '__new__';
    else if (dest.mode === 'gallery' && dest.galleryId && galleries.some((g) => g.id === dest.galleryId)) selected = dest.galleryId;
    uploadDestSelect.value = selected;
    uploadDestNewLabel.hidden = selected !== '__new__';
    if (selected === '__new__') uploadDestNewName.value = dest.galleryName || '';
  }

  function closeUploadDestModal() {
    if (typeof uploadDestModal.close === 'function') uploadDestModal.close();
    else uploadDestModal.removeAttribute('open');
  }

  uploadDirBtn.addEventListener('click', () => {
    fillUploadDestOptions();
    if (typeof uploadDestModal.showModal === 'function') uploadDestModal.showModal();
    else uploadDestModal.setAttribute('open', '');
  });

  uploadDestSelect.addEventListener('change', () => {
    uploadDestNewLabel.hidden = uploadDestSelect.value !== '__new__';
    if (!uploadDestNewLabel.hidden) uploadDestNewName.focus();
  });

  uploadDestCancelBtn.addEventListener('click', closeUploadDestModal);
  uploadDestModal.addEventListener('click', (e) => {
    if (e.target === uploadDestModal) closeUploadDestModal();
  });

  uploadDestConfirmBtn.addEventListener('click', () => {
    const value = uploadDestSelect.value;
    if (value === '__new__') {
      const name = uploadDestNewName.value.trim();
      if (!name) { uploadDestNewName.focus(); return; }
      writeUploadDest({ mode: 'new', galleryName: name.slice(0, 80) });
    } else if (value) {
      writeUploadDest({ mode: 'gallery', galleryId: value });
    } else {
      writeUploadDest({ mode: 'main' });
    }
    closeUploadDestModal();
    directoryInput.click();
  });

  directoryInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    directoryInput.value = '';
    if (files.length) uploadDirectory(files);
  });

  uploadGeneratedBtn.addEventListener('click', () => generatedDirectoryInput.click());
  generatedDirectoryInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    generatedDirectoryInput.value = '';
    if (files.length) uploadGenerated(files);
  });

  function uploadDirectory(files) {
    setUploadStatus('sync', 'Uploading ' + files.length + ' files\u2026', 0, false);
    showGallery();

    const form = new FormData();
    for (const f of files) {
      // Third arg preserves the browser-sent relative path for .txt pairing.
      form.append('files', f, f.webkitRelativePath || f.name);
    }
    const dest = readUploadDest();
    if (dest.mode === 'new' && dest.galleryName) form.append('galleryName', dest.galleryName);
    else if (dest.mode === 'gallery' && dest.galleryId) form.append('galleryId', dest.galleryId);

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
      if (xhr.status === 401) {
        setUploadStatus('lock', 'Session expired \u2014 sign in again', 100, true);
        requireLogin();
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300 && result) {
        const parts = [
          'Imported ' + result.imported + ' image' + (result.imported === 1 ? '' : 's'),
          result.withDescription + ' with descriptions',
        ];
        if (result.duplicates && result.duplicates.length) {
          parts.push(result.duplicates.length + ' duplicate' + (result.duplicates.length === 1 ? '' : 's') + ' skipped');
        }
        if (result.errors && result.errors.length) parts.push(result.errors.length + ' failed');
        let msg = parts.join(' \u00b7 ');
        if (result.galleryName) msg += ' \u2192 ' + result.galleryName;
        setUploadStatus(result.imported > 0 ? 'check_circle' : 'info', msg, 100, true);
        refreshAll();
      } else {
        const msg = (result && result.error) || ('HTTP ' + xhr.status);
        setUploadStatus('error', 'Upload failed: ' + msg, 100, true);
      }
    };
    xhr.onerror = () => setUploadStatus('error', 'Upload failed \u2014 network error', 100, true);
    xhr.send(form);
  }

  /**
   * "Upload Generated": POST every selected file to /api/upload-generated.
   * The server files each image as a child (extra) of the library item
   * whose prompt best matches the image's embedded SD prompt (>= 90%);
   * images without an SD prompt — or without a match — are ignored.
   */
  function uploadGenerated(files) {
    setUploadStatus('auto_awesome', 'Uploading ' + files.length + ' generated images\u2026', 0, false);
    showGallery();

    const form = new FormData();
    for (const f of files) {
      // Third arg preserves the browser-sent relative path.
      form.append('files', f, f.webkitRelativePath || f.name);
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload-generated');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadStatus('auto_awesome', 'Uploading generated images\u2026', Math.round((e.loaded / e.total) * 100), false);
      }
    };
    xhr.onload = () => {
      let result = null;
      try { result = JSON.parse(xhr.responseText); } catch (err) { /* non-JSON */ }
      if (xhr.status === 401) {
        setUploadStatus('lock', 'Session expired \u2014 sign in again', 100, true);
        requireLogin();
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300 && result) {
        const filed = (result.filed || []).length;
        const parts = [
          'Filed ' + filed + ' generated image' + (filed === 1 ? '' : 's') + ' as child' + (filed === 1 ? '' : 'ren'),
        ];
        if (result.ignored && result.ignored.length) parts.push(result.ignored.length + ' ignored (no SD prompt)');
        if (result.unmatched && result.unmatched.length) parts.push(result.unmatched.length + ' no match');
        if (result.errors && result.errors.length) parts.push(result.errors.length + ' failed');
        setUploadStatus(filed > 0 ? 'check_circle' : 'info', parts.join(' \u00b7 '), 100, true);
        refreshAll();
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
  try {
    const s = localStorage.getItem('promptgallery-sort');
    if (['upload', 'created', 'size', 'images'].includes(s)) sortKey = s;
    const d = localStorage.getItem('promptgallery-sort-dir');
    if (d === 'asc' || d === 'desc') sortDir = d;
    pinFavs = localStorage.getItem('promptgallery-pin-favs') === '1';
  } catch (e) {}
  sortSelect.value = sortKey;
  updateSortDirBtn();
  updatePinFavsBtn();

  // ---- Auth ----
  function showAuthForm(mode) {
    authOverlay.hidden = false;
    authSetupForm.hidden = mode !== 'setup';
    authLoginForm.hidden = mode !== 'login';
    authOverlaySubtitle.textContent = mode === 'setup' ? 'Create your account' : 'Sign in to continue';
    (mode === 'setup' ? authSetupUsername : authLoginUsername).focus();
  }

  function requireLogin() {
    showAuthForm('login');
  }

  function hideAuthOverlay() {
    authOverlay.hidden = true;
    logoutBtn.hidden = false;
  }

  async function submitAuth(endpoint, body, errorEl) {
    errorEl.hidden = true;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        hideAuthOverlay();
        refreshAll();
        return;
      }
      errorEl.textContent = data.error || ('HTTP ' + res.status);
      errorEl.hidden = false;
    } catch (err) {
      errorEl.textContent = 'Network error \u2014 is the server running?';
      errorEl.hidden = false;
    }
  }

  authSetupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitAuth('/api/auth/setup', {
      token: authSetupToken.value.trim(),
      username: authSetupUsername.value.trim(),
      password: authSetupPassword.value,
    }, authSetupError);
  });

  authLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitAuth('/api/auth/login', {
      username: authLoginUsername.value.trim(),
      password: authLoginPassword.value,
    }, authLoginError);
  });

  logoutBtn.addEventListener('click', async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch (e) {}
    location.reload();
  });

  async function bootAuth() {
    let status = null;
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) status = await res.json();
    } catch (err) {
      console.error('Failed to check auth status:', err);
    }
    if (status && status.authenticated) {
      hideAuthOverlay();
      refreshAll();
    } else if (status && status.hasUsers) {
      showAuthForm('login');
    } else {
      showAuthForm('setup');
    }
  }

  bootAuth();
})();