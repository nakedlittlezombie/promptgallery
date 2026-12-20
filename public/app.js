'use strict';

(function () {
  const $ = (id) => document.getElementById(id);

  // ---- DOM refs ----
  const galleryView = $('gallery-view');
  const galleryDropOverlay = $('gallery-drop-overlay');
  const galleryDropTarget = $('gallery-drop-target');
  const galleryDropHint = $('gallery-drop-hint');
  const trashView = $('trash-view');
  const detailView = $('detail-view');
  const galleryGrid = $('gallery-grid');
  const galleryEmpty = $('gallery-empty');
  const galleryEmptyTitle = $('gallery-empty-title');
  const galleryEmptyText = $('gallery-empty-text');
  const galleryHeading = $('gallery-heading');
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
  const uploadStatusTitle = $('upload-status-title');
  const uploadStatusText = $('upload-status-text');
  const uploadProgressPercent = $('upload-progress-percent');
  const uploadProgressTrack = $('upload-progress-track');
  const uploadProgressFill = $('upload-progress-fill');
  const uploadProgressFillServer = $('upload-progress-fill-server');
  const uploadQueueList = $('upload-queue-list');
  const dismissStatusBtn = $('dismiss-status-btn');
  const dirConfirmModal = $('dir-confirm-modal');
  const dirConfirmTitle = $('dir-confirm-title');
  const dirConfirmCount = $('dir-confirm-count');
  const dirConfirmCancelBtn = $('dir-confirm-cancel-btn');
  const dirConfirmUploadBtn = $('dir-confirm-upload-btn');
  const appConfirmModal = $('app-confirm-modal');
  const appConfirmTitle = $('app-confirm-title');
  const appConfirmMessage = $('app-confirm-message');
  const appConfirmNote = $('app-confirm-note');
  const appConfirmCancelBtn = $('app-confirm-cancel-btn');
  const appConfirmOkBtn = $('app-confirm-ok-btn');
  const toastEl = $('toast');
  const toastIcon = $('toast-icon');
  const toastText = $('toast-text');
  const miniPreview = $('mini-hover-preview');
  const miniPreviewImg = $('mini-hover-preview-img');
  const brandHomeBtn = $('brand-home-btn');
  const themeSelectorWrap = $('theme-selector-wrap');
  const themeSelectorBtn = $('theme-selector-btn');
  const themeMenu = $('theme-menu');
  const themeActiveLabel = $('theme-active-label');
  const logoutBtn = $('logout-btn');

  const selectModeBtn = $('select-mode-btn');
  const selectActionBar = $('select-action-bar');
  const selectCount = $('select-count');
  const selectGallerySelect = $('select-gallery-select');
  const selectMoveBtn = $('select-move-btn');
  const selectDeleteBtn = $('select-delete-btn');
  const selectClearBtn = $('select-clear-btn');
  const selectAllBtn = $('select-all-btn');
  const selectNoneBtn = $('select-none-btn');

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
  const navComfyBtn = $('nav-comfyui-btn');
  const galleriesList = $('galleries-list');
  const newGalleryForm = $('new-gallery-form');
  const newGalleryInput = $('new-gallery-input');
  const sidebarWrap = $('sidebar-wrap');
  const sidebar = $('sidebar');
  const sidebarEdge = $('sidebar-edge');
  const sidebarPinBtn = $('sidebar-pin-btn');
  const sidebarPinIcon = $('sidebar-pin-icon');
  const sidebarCollapseBtn = $('sidebar-collapse-btn');
  const filtersList = $('filters-list');

  const sortSelect = $('sort-select');
  const sortDirBtn = $('sort-dir-btn');
  const sortDirIcon = $('sort-dir-icon');

  const trashGrid = $('trash-grid');
  const trashEmpty = $('trash-empty');
  const trashCountBadge = $('trash-count-badge');
  const emptyTrashBtn = $('empty-trash-btn');

  const backToGalleryBtn = $('back-to-gallery-btn');
  const detailPrevBtn = $('detail-prev-btn');
  const detailNextBtn = $('detail-next-btn');
  const detailTitle = $('detail-title');
  const detailSubtitle = $('detail-subtitle');
  const detailImage = $('detail-image');
  const imageLightbox = $('image-lightbox');
  const lightboxImage = $('lightbox-image');
  const detailDimensions = $('detail-dimensions');
  const detailFilesize = $('detail-filesize');
  const detailFilmstrip = $('detail-filmstrip');
  const detailTxtFilename = $('detail-txt-filename');
  const detailPromptText = $('detail-prompt-text');
  const copyPromptBtn = $('copy-prompt-btn');
  const copyPromptIcon = $('copy-prompt-icon');
  const copyPromptLabel = $('copy-prompt-label');
  const detailFavBtn = $('detail-fav-btn');
  const detailFavIcon = $('detail-fav-icon');
  const panelFavBtn = $('panel-fav-btn');
  const panelFavIcon = $('panel-fav-icon');
  const panelRatingBox = $('panel-rating');
  const lightboxStarsBox = $('lightbox-stars');
  const slideshowBtn = $('detail-slideshow-btn');
  const slideshowDurationSelect = $('slideshow-duration');
  const detailDeleteBtn = $('detail-delete-btn');
  const detailSdCard = $('detail-sd-card');
  const detailPromptCard = $('detail-prompt-card');
  const detailSdPositive = $('detail-sd-positive');
  const detailSdNegative = $('detail-sd-negative');
  const detailSdModel = $('detail-sd-model');
  const detailSdSampler = $('detail-sd-sampler');
  const detailSdStepsCfg = $('detail-sd-steps-cfg');
  const detailSdSeed = $('detail-sd-seed');
  const detailSdSize = $('detail-sd-size');
  const detailSdFormat = $('detail-sd-format');
  const detailSdCopyPositiveBtn = $('detail-sd-copy-positive-btn');
  const detailSdCopyPositiveLabel = $('detail-sd-copy-positive-label');
  const detailSdCopyAllBtn = $('detail-sd-copy-all-btn');
  const detailSdCopyAllLabel = $('detail-sd-copy-all-label');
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

  const comfyView = $('comfyui-view');
  const comfyUrlInput = $('comfy-url-input');
  const comfyTestBtn = $('comfy-test-btn');
  const comfyStatusText = $('comfy-status-text');
  const comfyWorkflowName = $('comfy-workflow-name');
  const comfyWorkflowFile = $('comfy-workflow-file');
  const comfyWorkflowFileBtn = $('comfy-workflow-file-btn');
  const comfyWorkflowFilename = $('comfy-workflow-filename');
  const comfyWorkflowUploadBtn = $('comfy-workflow-upload-btn');
  const comfyWorkflowList = $('comfy-workflow-list');
  const comfyModelEditor = $('comfy-model-editor');
  const comfyModelWorkflowName = $('comfy-model-workflow-name');
  const comfyModelHint = $('comfy-model-hint');
  const comfyModelFields = $('comfy-model-fields');
  const comfyModelField = $('comfy-model-field');
  const comfyModelValue = $('comfy-model-value');
  const comfyModelSaveBtn = $('comfy-model-save-btn');
  const comfyActiveWorkflowEl = $('comfy-active-workflow');
  const comfyParamSteps = $('comfy-param-steps');
  const comfyParamCfg = $('comfy-param-cfg');
  const comfyParamSampler = $('comfy-param-sampler');
  const comfyParamSeed = $('comfy-param-seed');
  const detailGenerateBtn = $('detail-generate-btn');
  const selectGenerateBtn = $('select-generate-btn');
  const comfyResultsModal = $('comfy-results-modal');
  const comfyResultsSummary = $('comfy-results-summary');
  const comfyStatCount = $('comfy-stat-count');
  const comfyStatImported = $('comfy-stat-imported');
  const comfyResultsList = $('comfy-results-list');
  const comfyResultsCloseBtn = $('comfy-results-close-btn');
  const comfyResultsDoneBtn = $('comfy-results-done-btn');
  const genStatusBanner = $('gen-status-banner');
  const genStatusIcon = $('gen-status-icon');
  const genStatusTitle = $('gen-status-title');
  const genStatusCounter = $('gen-status-counter');
  const genStatusText = $('gen-status-text');
  const genProgressPercent = $('gen-progress-percent');
  const genProgressTrack = $('gen-progress-track');
  const genProgressFill = $('gen-progress-fill');
  const genStatusDismissBtn = $('gen-status-dismiss-btn');

  // ---- State ----
  let items = [];        // active (non-trashed) items
  let galleries = [];
  let trashItems = [];
  let view = { type: 'library', id: null }; // library | gallery | trash
  let sortKey = 'upload';   // upload | created | size | images
  let sortDir = 'desc';     // desc | asc
  let activeItemId = null;
  let activeExtra = null;
  let selectMode = false;
  const selectedIds = new Set();
  const activeFilters = new Set(); // sidebar view filters: 'favs' | '1'–'5', OR-combined

  // ---- Section (Caption / Prompt): each section talks to its own library ----
  let section = 'caption'; // caption | civai

  /** Prefix a library API path with the active section's namespace. */
  function libUrl(path) {
    return section === 'civiai' ? '/api/civiai' + path.replace(/^\/api/, '') : path;
  }

  // ComfyUI client state
  let comfyState = { url: '', connected: false, error: null, info: null, workflow: null };
  let comfyWorkflows = [];
  let comfyActiveWorkflowId = null;
  let comfySelectedWorkflowId = null; // row whose model is shown in the editor
  const COMFY_MODEL_NO_FIELD_HINT = 'This workflow has no model field to edit.';
  const comfyUnreported = new Set(); // job ids whose outcome the user has not been told about yet
  const comfyApplied = new Set();   // done-job ids whose extras were already pulled into the UI
  let comfyPollTimer = null;
  let genBannerDismissed = false;   // user hid the progress banner for the current batch
  let genHideTimer = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Theme selector (persisted, pre-applied in <head> to avoid flash) ----
  // Four light + four dark themes. The two defaults need no overrides; the
  // others retint the design-token utility classes through an injected
  // stylesheet so the whole UI follows the palette.
  const THEMES = {
    'archival-emerald': { id: 'archival-emerald', name: 'Archival Emerald', isDark: false, isDefault: true },
    'warm-studio': {
      id: 'warm-studio', name: 'Warm Studio Paper', isDark: false, isDefault: false,
      surface: '#FAF8F5', containerLowest: '#FFFFFF', containerLow: '#F3EFE8', container: '#E7E1D6',
      onSurface: '#1C1917', onSurfaceVariant: '#57534E', primary: '#C2410C', onPrimary: '#FFFFFF', outlineVariant: '#D6CFC2'
    },
    'nordic-mist': {
      id: 'nordic-mist', name: 'Nordic Mist', isDark: false, isDefault: false,
      surface: '#F4F7F9', containerLowest: '#FFFFFF', containerLow: '#EBF0F4', container: '#DCE4EC',
      onSurface: '#0F172A', onSurfaceVariant: '#475569', primary: '#1D4ED8', onPrimary: '#FFFFFF', outlineVariant: '#CBD5E1'
    },
    'rosewood-gallery': {
      id: 'rosewood-gallery', name: 'Rosewood Gallery', isDark: false, isDefault: false,
      surface: '#FDF8F8', containerLowest: '#FFFFFF', containerLow: '#F6ECEE', container: '#ECDCE0',
      onSurface: '#261619', onSurfaceVariant: '#63484E', primary: '#9F1239', onPrimary: '#FFFFFF', outlineVariant: '#DFC7CC'
    },
    'obsidian-mint': { id: 'obsidian-mint', name: 'Obsidian Mint', isDark: true, isDefault: true },
    'espresso-amber': {
      id: 'espresso-amber', name: 'Espresso Amber', isDark: true, isDefault: false,
      surface: '#161210', containerLowest: '#100D0B', containerLow: '#1F1A17', container: '#29221E',
      onSurface: '#F5EFEA', onSurfaceVariant: '#B8ACA4', primary: '#F59E0B', onPrimary: '#291700', outlineVariant: '#3B312B'
    },
    'midnight-cobalt': {
      id: 'midnight-cobalt', name: 'Midnight Cobalt', isDark: true, isDefault: false,
      surface: '#0E131F', containerLowest: '#090D16', containerLow: '#141B2D', container: '#1C253B',
      onSurface: '#EEF2FF', onSurfaceVariant: '#94A3B8', primary: '#60A5FA', onPrimary: '#092247', outlineVariant: '#283552'
    },
    'forest-slate': {
      id: 'forest-slate', name: 'Forest Slate', isDark: true, isDefault: false,
      surface: '#0F1714', containerLowest: '#0A100E', containerLow: '#16211D', container: '#1E2C27',
      onSurface: '#ECFDF5', onSurfaceVariant: '#99B3A8', primary: '#34D399', onPrimary: '#022C22', outlineVariant: '#2B3E37'
    }
  };

  function buildThemeCss(theme) {
    if (theme.isDefault) return '';
    const p = theme.isDark ? '.dark .dark\\:' : '.';
    const hp = theme.isDark ? '.dark .dark\\:hover\\:' : '.hover\\:';
    return [
      (theme.isDark ? 'html.dark body' : 'body') + ' { background-color: ' + theme.surface + ' !important; color: ' + theme.onSurface + ' !important; }',
      p + 'bg-' + (theme.isDark ? 'dark' : 'light') + '-surface { background-color: ' + theme.surface + ' !important; }',
      p + 'bg-' + (theme.isDark ? 'dark' : 'light') + '-surface-container-lowest { background-color: ' + theme.containerLowest + ' !important; }',
      p + 'bg-' + (theme.isDark ? 'dark' : 'light') + '-surface-container-low { background-color: ' + theme.containerLow + ' !important; }',
      p + 'bg-' + (theme.isDark ? 'dark' : 'light') + '-surface-container { background-color: ' + theme.container + ' !important; }',
      p + 'text-' + (theme.isDark ? 'dark' : 'light') + '-on-surface { color: ' + theme.onSurface + ' !important; }',
      p + 'text-' + (theme.isDark ? 'dark' : 'light') + '-on-surface-variant { color: ' + theme.onSurfaceVariant + ' !important; }',
      p + 'bg-' + (theme.isDark ? 'dark' : 'light') + '-primary { background-color: ' + theme.primary + ' !important; }',
      p + 'text-' + (theme.isDark ? 'dark' : 'light') + '-primary { color: ' + theme.primary + ' !important; }',
      p + 'text-' + (theme.isDark ? 'dark' : 'light') + '-on-primary { color: ' + theme.onPrimary + ' !important; }',
      p + 'border-' + (theme.isDark ? 'dark' : 'light') + '-outline-variant { border-color: ' + theme.outlineVariant + ' !important; }',
      p + 'border-' + (theme.isDark ? 'dark' : 'light') + '-primary { border-color: ' + theme.primary + ' !important; }',
      hp + 'border-' + (theme.isDark ? 'dark' : 'light') + '-primary:hover { border-color: ' + theme.primary + ' !important; }',
      hp + 'bg-' + (theme.isDark ? 'dark' : 'light') + '-surface-container' + (theme.isDark ? '' : '-low') + ':hover { background-color: ' + (theme.isDark ? theme.container : theme.containerLow) + ' !important; }'
    ].join('\n');
  }

  function applyThemeById(themeId) {
    const theme = THEMES[themeId] || THEMES['archival-emerald'];
    document.documentElement.classList.toggle('dark', theme.isDark);
    if (themeActiveLabel) themeActiveLabel.textContent = theme.name;

    let styleEl = document.getElementById('pg-theme-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'pg-theme-style';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = buildThemeCss(theme);

    themeMenu.querySelectorAll('[data-theme-id]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-theme-id') === theme.id;
      btn.setAttribute('aria-checked', isMatch ? 'true' : 'false');
      const checkIcon = btn.querySelector('.theme-check-icon');
      if (checkIcon) checkIcon.classList.toggle('hidden', !isMatch);
    });

    try {
      localStorage.setItem('promptgallery-theme-id', theme.id);
    } catch (e) { /* storage unavailable */ }
  }

  function closeThemeMenu() {
    themeMenu.classList.add('hidden');
    themeSelectorBtn.setAttribute('aria-expanded', 'false');
  }

  // Restore the saved theme, migrating the old dark/light preference.
  (function restoreTheme() {
    let savedId = null;
    try {
      savedId = localStorage.getItem('promptgallery-theme-id');
      if (!savedId && localStorage.getItem('promptgallery-theme') === 'dark') savedId = 'obsidian-mint';
    } catch (e) { /* storage unavailable — keep whatever <head> painted */ }
    applyThemeById(savedId && THEMES[savedId] ? savedId : 'archival-emerald');
  })();

  themeSelectorBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !themeMenu.classList.contains('hidden');
    themeMenu.classList.toggle('hidden', isOpen);
    themeSelectorBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  });

  themeMenu.querySelectorAll('[data-theme-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyThemeById(btn.getAttribute('data-theme-id'));
      closeThemeMenu();
    });
  });

  document.addEventListener('click', (e) => {
    if (themeSelectorWrap && !themeSelectorWrap.contains(e.target)) closeThemeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeThemeMenu();
  });

  // ---- Data loading ----
  async function loadItems() {
    try {
      const res = await fetch(libUrl('/api/items'));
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
      const res = await fetch(libUrl('/api/galleries'));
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
      const res = await fetch(libUrl('/api/trash'));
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
    else {
      updateGalleryHeading();
      renderGallery();
    }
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

  /** Sidebar filters combine with OR; an empty selection matches everything. */
  function matchesFilters(item) {
    if (activeFilters.size === 0) return true;
    for (const f of activeFilters) {
      if (f === 'favs') {
        if (item.favorite) return true;
      } else if ((item.rating || 0) === Number(f)) {
        return true;
      }
    }
    return false;
  }

  function visibleItems() {
    const query = currentQuery();
    const base = view.type === 'gallery'
      ? items.filter((item) => item.galleryId === view.id)
      : items.filter((item) => !item.galleryId);
    const filtered = base.filter((item) => {
      if (!matchesFilters(item)) return false;
      if (!query) return true;
      return (
        item.imageName.toLowerCase().includes(query) ||
        (item.prompt || '').toLowerCase().includes(query)
      );
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return filtered.slice().sort((a, b) => (sortValue(a) - sortValue(b)) * dir);
  }

  function renderGallery() {
    const sorted = visibleItems();
    const query = currentQuery();

    galleryCountBadge.textContent = sorted.length + (sorted.length === 1 ? ' item' : ' items');
    hideMiniPreview(); // cards are about to be rebuilt; any pending preview is stale
    galleryGrid.innerHTML = '';

    if (sorted.length === 0) {
      galleryEmpty.hidden = false;
      if (activeFilters.size > 0) {
        galleryEmptyTitle.textContent = 'No images match the filters';
        galleryEmptyText.textContent = 'Deselect one or more filters in the sidebar.';
      } else if (query) {
        galleryEmptyTitle.textContent = 'No matching prompts';
        galleryEmptyText.textContent = 'Try clearing the filter.';
      } else if (view.type === 'gallery') {
        galleryEmptyTitle.textContent = 'This gallery is empty';
        galleryEmptyText.textContent = 'Drag images from the main library onto this gallery in the sidebar.';
      } else if (section === 'civiai') {
        galleryEmptyTitle.textContent = 'Prompt archive is empty';
        galleryEmptyText.textContent = 'Upload a directory of generated images with embedded SD prompts to get started.';
      } else {
        galleryEmptyTitle.textContent = 'Caption archive is empty';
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
          '<img src="' + escapeHtml(extra.thumbUrl || extra.imageUrl) + '" alt="" loading="lazy" class="mini-extra-thumb w-8 h-8 rounded-sm object-cover border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container shrink-0" />'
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
            '<span class="material-symbols-outlined !text-[12px]" style="font-variation-settings: \'FILL\' ' + (fav ? 1 : 0) + ';" aria-hidden="true">favorite</span>' +
          '</button>' +
          '<span class="select-badge absolute top-1 left-1 z-10 flex items-center justify-center w-6 h-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow" hidden aria-hidden="true">' +
            '<span class="material-symbols-outlined text-[14px]">check</span>' +
          '</span>' +
          '<span class="rate-strip absolute bottom-1 left-1 z-10 inline-flex items-center gap-[1px] drop-shadow" role="group" aria-label="Rate image from 1 to 5 stars"></span>' +
        '</div>' +
        '<div class="flex items-center gap-gutter-xs overflow-hidden min-h-[32px]">' + strip + '</div>' +
      '</div>';

    card.querySelector('.fav-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(item.id);
    });
    // Always-visible rating strip: click a star to rate, click the current
    // value to clear — same interaction as the lightbox stars.
    const rateStrip = card.querySelector('.rate-strip');
    const cardStars = [];
    for (let n = 1; n <= 5; n++) {
      const b = makeRateStar(n, (k) => setRating(item.id, (item.rating || 0) === k ? 0 : k));
      cardStars.push(b);
      rateStrip.appendChild(b);
    }
    paintRateStrip(cardStars, item.rating || 0);
    card.querySelector('.select-badge').hidden = !(selectMode && selectedIds.has(item.id));

    // Mini child-image thumbs: hover 1s for the floating preview, click for its details.
    card.querySelectorAll('.mini-extra-thumb').forEach((img, i) => {
      const extra = extras[i];
      img.addEventListener('mouseenter', () => scheduleMiniPreview(item, img, extra));
      img.addEventListener('mouseleave', scheduleMiniPreviewHide);
      img.addEventListener('click', (e) => {
        e.stopPropagation(); // don't also open the parent item's detail view
        hideMiniPreview();
        openChildDetail(item, extra);
      });
    });

    card.draggable = true;
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', item.id);
      e.dataTransfer.effectAllowed = 'move';
      hideMiniPreview();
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

  // ---- Floating hover preview for mini child images + the detail filmstrip
  // (design: #mini-hover-preview) ----
  const MINI_PREVIEW_DELAY = 1000; // show only after a sustained 1s hover
  const MINI_PREVIEW_HIDE_GRACE = 220; // let the pointer travel from thumb onto the preview
  let miniPreviewTimer = null;
  let miniPreviewHideTimer = null;
  let miniPreviewTarget = null;

  /** opts: { delay?, filmstrip? } — delay 0 shows the preview instantly;
   *  filmstrip marks detail-strip previews, whose click navigates instead of
   *  opening the child-image modal. */
  function scheduleMiniPreview(item, img, extra, opts = {}) {
    clearTimeout(miniPreviewTimer);
    clearTimeout(miniPreviewHideTimer);
    miniPreviewTarget = { item, img, extra, filmstrip: !!opts.filmstrip };
    const delay = opts.delay === undefined ? MINI_PREVIEW_DELAY : opts.delay;
    if (delay <= 0) showMiniPreview();
    else miniPreviewTimer = setTimeout(showMiniPreview, delay);
  }

  function showMiniPreview() {
    const t = miniPreviewTarget;
    if (!t || !t.img.isConnected) return; // card was re-rendered while hovering
    miniPreviewImg.src = t.extra.imageUrl || t.extra.thumbUrl || '';
    miniPreviewImg.alt = t.extra.name || '';
    miniPreview.hidden = false;
    const rect = t.img.getBoundingClientRect();
    const pw = miniPreview.offsetWidth || 192;
    const ph = miniPreview.offsetHeight || 152;
    const left = Math.min(window.innerWidth - pw - 12, Math.max(12, rect.left + rect.width / 2 - pw / 2));
    let top = rect.top - ph - 8 > 12 ? rect.top - ph - 8 : rect.bottom + 8;
    top = Math.min(window.innerHeight - ph - 12, Math.max(12, top));
    miniPreview.style.left = left + 'px';
    miniPreview.style.top = top + 'px';
  }

  function scheduleMiniPreviewHide() {
    clearTimeout(miniPreviewTimer);
    clearTimeout(miniPreviewHideTimer);
    miniPreviewHideTimer = setTimeout(hideMiniPreview, MINI_PREVIEW_HIDE_GRACE);
  }

  function hideMiniPreview() {
    clearTimeout(miniPreviewTimer);
    clearTimeout(miniPreviewHideTimer);
    miniPreviewTarget = null;
    miniPreview.hidden = true;
  }

  miniPreview.addEventListener('mouseenter', () => clearTimeout(miniPreviewHideTimer));
  miniPreview.addEventListener('mouseleave', hideMiniPreview);
  miniPreview.addEventListener('click', () => {
    const t = miniPreviewTarget;
    hideMiniPreview();
    if (!t) return;
    if (t.filmstrip) openDetail(t.item.id); // strip preview click navigates
    else openChildDetail(t.item, t.extra);
  });
  window.addEventListener('scroll', () => {
    if (!miniPreview.hidden) hideMiniPreview();
  }, { passive: true });

  /** Open the floating details modal for one child image of a gallery card. */
  async function openChildDetail(item, extra) {
    try {
      // The list payload omits sdMeta; fetch the fresh item so the modal is complete.
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(item.id)));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const fresh = await res.json();
      const idx = items.findIndex((x) => x.id === fresh.id);
      if (idx >= 0) items[idx] = fresh;
      const ex = (fresh.extras || []).find((x) => x.id === extra.id);
      if (!ex) throw new Error('Extra image no longer exists');
      openMetadataModal(ex);
    } catch (err) {
      console.error('Failed to open image details:', err);
      showToast('Could not open image details', 'error');
    }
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
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id) + '/favorite'), {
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
      showToast('Could not update favorite', 'error');
    }
  }

  /** The image the floating lightbox controls act on: whichever image the
   *  lightbox is showing (arrow-key browsing or the slideshow may have moved
   *  past the detail view's active item), else the active item. */
  function lightboxItemId() {
    return imageLightbox.open && slideshowCurrentId ? slideshowCurrentId : activeItemId;
  }

  /** Paints one heart button from an item's favorite flag. */
  function paintFavHeart(btn, icon, item) {
    const fav = !!(item && item.favorite);
    btn.setAttribute('aria-pressed', String(fav));
    icon.style.fontVariationSettings = "'FILL' " + (fav ? 1 : 0);
  }

  // Both hearts follow their own target: the lightbox heart tracks whichever
  // image the lightbox is showing, the detail-toolbar heart the active item.
  function syncDetailFav() {
    paintFavHeart(detailFavBtn, detailFavIcon, items.find((x) => x.id === lightboxItemId()));
    paintFavHeart(panelFavBtn, panelFavIcon, items.find((x) => x.id === activeItemId));
  }

  detailFavBtn.addEventListener('click', () => {
    const id = lightboxItemId();
    if (id) toggleFavorite(id);
  });

  panelFavBtn.addEventListener('click', () => {
    if (activeItemId) toggleFavorite(activeItemId);
  });

  // ---- Rating (1–5 stars; 0 = unrated) ----
  // Stars render gallery-card style — small filled/outline icons directly on
  // the image, no background — on gallery cards and on the lightbox image.
  const RATE_ON = 'text-light-secondary-container dark:text-dark-secondary-container';
  const RATE_OFF = 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

  function currentRating() {
    const item = items.find((x) => x.id === lightboxItemId());
    return item ? (item.rating || 0) : 0;
  }

  /** One clickable 1–5 star button for a rating strip. iconClass sets the
   *  star size ('!text-[12px]' on cards; '!text-[16px]' on the detail
   *  toolbar and lightbox, where the stars match the heart). */
  function makeRateStar(n, onPick, iconClass) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rate-star inline-flex items-center justify-center transition-colors duration-state-change ease-state-change';
    btn.dataset.star = String(n);
    btn.setAttribute('aria-label', 'Rate ' + n + (n === 1 ? ' star' : ' stars'));
    btn.title = n + (n === 1 ? ' star' : ' stars') + ' — click again to clear';
    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined ' + (iconClass || '!text-[12px]');
    icon.style.fontVariationSettings = "'FILL' 0";
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = 'star';
    btn.appendChild(icon);
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // a gallery-card star must not also open the detail view
      onPick(n);
    });
    return btn;
  }

  /** Paints a strip's five stars for the given rating (0 = all outline). */
  function paintRateStrip(btns, rating) {
    btns.forEach((btn, i) => {
      const on = i < rating;
      for (const cls of RATE_ON.split(' ')) btn.classList.toggle(cls, on);
      for (const cls of RATE_OFF.split(' ')) btn.classList.toggle(cls, !on);
      btn.querySelector('span').style.fontVariationSettings = "'FILL' " + (on ? 1 : 0);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  // The lightbox strip sits on the image itself and acts on whichever image
  // the lightbox is showing; the detail-toolbar strip acts on the active
  // item. Both use 16px stars to match their hearts.
  const lightboxRateStars = [];
  for (let n = 1; n <= 5; n++) {
    const b = makeRateStar(n, (k) => {
      const id = lightboxItemId();
      if (!id) return;
      setRating(id, currentRating() === k ? 0 : k); // clicking the current rating clears it
    }, '!text-[16px]');
    lightboxRateStars.push(b);
    lightboxStarsBox.appendChild(b);
  }
  const panelRateStars = [];
  for (let n = 1; n <= 5; n++) {
    const b = makeRateStar(n, (k) => {
      const item = items.find((x) => x.id === activeItemId);
      if (!item) return;
      setRating(item.id, (item.rating || 0) === k ? 0 : k); // clicking the current rating clears it
    }, '!text-[16px]');
    panelRateStars.push(b);
    panelRatingBox.appendChild(b);
  }

  function syncDetailRating() {
    const lb = items.find((x) => x.id === lightboxItemId());
    paintRateStrip(lightboxRateStars, lb ? lb.rating || 0 : 0);
    const pn = items.find((x) => x.id === activeItemId);
    paintRateStrip(panelRateStars, pn ? pn.rating || 0 : 0);
  }
  syncDetailRating();

  async function setRating(id, rating) {
    const item = items.find((x) => x.id === id);
    if (!item || (item.rating || 0) === rating) return;
    const prev = item.rating || 0;
    item.rating = rating;
    renderGallery();
    renderFilters();
    syncDetailRating();
    try {
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id) + '/rating'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: rating }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
    } catch (err) {
      item.rating = prev;
      renderGallery();
      renderFilters();
      syncDetailRating();
      console.error('Failed to update rating:', err);
      showToast('Could not update rating', 'error');
    }
  }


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
    updateComfyGenerateVisibility();
  }

  selectModeBtn.addEventListener('click', () => setSelectMode(!selectMode));

  selectClearBtn.addEventListener('click', () => setSelectMode(false));

  selectAllBtn.addEventListener('click', () => {
    for (const it of visibleItems()) selectedIds.add(it.id);
    renderGallery();
    updateSelectBar();
  });

  selectNoneBtn.addEventListener('click', () => {
    selectedIds.clear();
    renderGallery();
    updateSelectBar();
  });

  selectMoveBtn.addEventListener('click', async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    const galleryId = selectGallerySelect.value || null;
    const opt = selectGallerySelect.options[selectGallerySelect.selectedIndex];
    const whereName = opt ? opt.text : 'Main library';
    let failed = 0;
    for (const id of ids) {
      try {
        const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id)), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ galleryId }),
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } catch (err) {
        failed++;
        console.error('Failed to move item:', err);
      }
    }
    selectedIds.clear();
    updateSelectBar();
    await refreshAll();
    if (failed) showToast('Moved ' + (ids.length - failed) + ' of ' + ids.length + ' items \u2014 ' + failed + ' failed', 'error');
    else showToast('Moved ' + ids.length + ' item' + (ids.length === 1 ? '' : 's') + ' to ' + whereName, 'success');
  });

  selectDeleteBtn.addEventListener('click', async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    if (!(await askConfirm('Move ' + ids.length + ' image' + (ids.length === 1 ? '' : 's') + ' to the Trash?', { title: 'Move to Trash' }))) return;
    let failed = 0;
    for (const id of ids) {
      try {
        const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id)), { method: 'DELETE' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } catch (err) {
        failed++;
        console.error('Failed to delete item:', err);
      }
    }
    selectedIds.clear();
    updateSelectBar();
    await refreshAll();
    if (failed) showToast('Moved ' + (ids.length - failed) + ' of ' + ids.length + ' to Trash \u2014 ' + failed + ' failed', 'error');
    else showToast('Moved ' + ids.length + ' image' + (ids.length === 1 ? '' : 's') + ' to Trash', 'success');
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

  const FILTER_DEFS = [
    { id: 'favs', icon: 'favorite', label: 'Favorites', match: (i) => !!i.favorite },
    { id: '1', icon: 'star', stars: 1, label: '1 star', match: (i) => (i.rating || 0) === 1 },
    { id: '2', icon: 'star', stars: 2, label: '2 stars', match: (i) => (i.rating || 0) === 2 },
    { id: '3', icon: 'star', stars: 3, label: '3 stars', match: (i) => (i.rating || 0) === 3 },
    { id: '4', icon: 'star', stars: 4, label: '4 stars', match: (i) => (i.rating || 0) === 4 },
    { id: '5', icon: 'star', stars: 5, label: '5 stars', match: (i) => (i.rating || 0) === 5 },
  ];
  const FILTER_ON = 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary';
  const FILTER_OFF = 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface';

  function renderFilters() {
    filtersList.innerHTML = '';
    for (const def of FILTER_DEFS) {
      const on = activeFilters.has(def.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-view-btn flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-transparent font-label text-label-sm transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ' + (on ? FILTER_ON : FILTER_OFF);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', (on ? 'Deselect filter: ' : 'Select filter: ') + def.label);
      const fill = on ? 1 : 0;
      let icons = '';
      for (let k = 0; k < (def.stars || 1); k++) {
        icons += '<span class="material-symbols-outlined !text-[16px]" style="font-variation-settings: \'FILL\' ' + fill + ';" aria-hidden="true">' + def.icon + '</span>';
      }
      btn.innerHTML = '<span class="flex items-center gap-[1px]">' + icons + '</span>';
      btn.addEventListener('click', () => {
        if (activeFilters.has(def.id)) activeFilters.delete(def.id);
        else activeFilters.add(def.id);
        if (view.type === 'trash' || view.type === 'comfyui') {
          setView('library'); // filters only apply to the gallery views
          return;
        }
        renderFilters();
        renderGallery();
      });
      filtersList.appendChild(btn);
    }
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
    setActiveNav(navComfyBtn, view.type === 'comfyui');
    renderFilters();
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
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id)), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ galleryId: target }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const g = galleries.find((x) => x.id === target);
      showToast('Moved "' + item.imageName + '" to ' + (g ? g.name : 'Main library'), 'success');
    } catch (err) {
      item.galleryId = prev;
      renderAll();
      console.error('Failed to move image:', err);
      showToast('Could not move "' + item.imageName + '"', 'error');
    }
  }

  newGalleryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = newGalleryInput.value.trim();
    if (!name) return;
    newGalleryInput.value = '';
    try {
      const res = await fetch(libUrl('/api/galleries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const gallery = await res.json();
      galleries.push(gallery);
      setView('gallery', gallery.id);
      showToast('Gallery "' + name + '" created', 'success');
    } catch (err) {
      console.error('Failed to create gallery:', err);
      showToast('Could not create gallery', 'error');
    }
  });

  async function deleteGallery(id) {
    const g = galleries.find((x) => x.id === id);
    if (!g) return;
    const inside = items.filter((i) => i.galleryId === id).length;
    if (!(await askConfirm('Delete gallery "' + g.name + '"?', {
      title: 'Delete gallery',
      note: inside ? 'Its ' + inside + ' image' + (inside === 1 ? '' : 's') + ' will return to the main library.' : '',
    }))) return;
    try {
      const res = await fetch(libUrl('/api/galleries/' + encodeURIComponent(id)), { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      galleries = galleries.filter((x) => x.id !== id);
      for (const i of items) if (i.galleryId === id) i.galleryId = null;
      if (view.type === 'gallery' && view.id === id) view = { type: 'library', id: null };
      renderAll();
      updateGalleryHeading();
      showToast('Gallery "' + g.name + '" deleted', 'success');
    } catch (err) {
      console.error('Failed to delete gallery:', err);
      showToast('Could not delete gallery', 'error');
    }
  }

  // ---- Views (library / gallery / trash) ----
  function updateGalleryHeading() {
    if (view.type === 'gallery') {
      const g = galleries.find((x) => x.id === view.id);
      galleryHeading.textContent = g ? g.name : 'Gallery';
    } else if (section === 'civiai') {
      galleryHeading.textContent = 'Prompt archive';
    } else {
      galleryHeading.textContent = 'Caption archive';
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
      comfyView.hidden = true;
      renderTrash();
    } else if (type === 'comfyui') {
      galleryView.hidden = true;
      trashView.hidden = true;
      comfyView.hidden = false;
      loadComfyWorkflows();
      refreshComfyStatus();
    } else {
      galleryView.hidden = false;
      trashView.hidden = true;
      comfyView.hidden = true;
      updateGalleryHeading();
      renderGallery();
    }
    renderSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navLibraryBtn.addEventListener('click', () => setView('library'));
  navTrashBtn.addEventListener('click', () => setView('trash'));
  navComfyBtn.addEventListener('click', () => setView('comfyui'));
  makeDropTarget(navLibraryBtn, (id) => moveItemToGallery(id, null));
  makeDropTarget(navTrashBtn, (id) => softDeleteItem(id, { confirm: false }));

  // ---- Section switcher (Caption / Prompt) ----
  const sectionCaptionBtn = $('section-caption-btn');
  const sectionCiviaiBtn = $('section-civiai-btn');
  const TAB_ACTIVE = 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary';
  const TAB_IDLE = 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface';

  function updateSectionTabs() {
    const pairs = [[sectionCaptionBtn, section === 'caption'], [sectionCiviaiBtn, section === 'civiai']];
    for (const [btn, on] of pairs) {
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.classList.remove(...TAB_ACTIVE.split(' '), ...TAB_IDLE.split(' '));
      btn.classList.add(...(on ? TAB_ACTIVE : TAB_IDLE).split(' '));
    }
  }

  async function setSection(next) {
    if (next === section) return;
    section = next;
    try { localStorage.setItem('promptgallery-section', section); } catch (e) {}
    updateSectionTabs();
    await refreshAll();
    setView('library');
  }

  sectionCaptionBtn.addEventListener('click', () => setSection('caption'));
  sectionCiviaiBtn.addEventListener('click', () => setSection('civiai'));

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
    const trashed = trashItems.find((x) => x.id === id);
    const name = trashed ? trashed.imageName : 'image';
    try {
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id) + '/restore'), { method: 'POST' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const restored = await res.json();
      trashItems = trashItems.filter((x) => x.id !== id);
      if (!items.some((x) => x.id === id)) items.push(restored);
      renderAll();
      showToast('Restored "' + name + '"', 'success');
    } catch (err) {
      console.error('Failed to restore image:', err);
      showToast('Could not restore "' + name + '"', 'error');
    }
  }

  emptyTrashBtn.addEventListener('click', async () => {
    if (trashItems.length === 0) return;
    const n = trashItems.length;
    if (!(await askConfirm('Permanently delete ' + n + ' image' + (n === 1 ? '' : 's') + '?', { title: 'Empty trash', note: 'This cannot be undone.' }))) return;
    try {
      const res = await fetch(libUrl('/api/trash'), { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      trashItems = [];
      renderAll();
      showToast('Trash emptied \u2014 ' + n + ' image' + (n === 1 ? '' : 's') + ' permanently deleted', 'success');
    } catch (err) {
      console.error('Failed to empty trash:', err);
      showToast('Could not empty trash', 'error');
    }
  });

  // ---- Sort controls (persisted) ----
  function persistSortPrefs() {
    try {
      localStorage.setItem('promptgallery-sort', sortKey);
      localStorage.setItem('promptgallery-sort-dir', sortDir);
    } catch (e) {}
  }

  function updateSortDirBtn() {
    const desc = sortDir === 'desc';
    sortDirIcon.textContent = desc ? 'arrow_downward' : 'arrow_upward';
    sortDirBtn.setAttribute('aria-label', 'Sort direction: ' + (desc ? 'descending' : 'ascending'));
    sortDirBtn.title = desc ? 'Descending — newest / largest first' : 'Ascending — oldest / smallest first';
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

  // ---- Sidebar: collapse, left-edge hover flyout, pin open (desktop) ----
  const DESKTOP_MQ = window.matchMedia('(min-width: 768px)');
  let sidebarPinned = true;
  let sidebarFlyoutOpen = false;
  let sidebarFlyoutTimer = 0;
  // Tailwind classes for the flyout surface; kept in JS so the theme
  // override pass (buildThemeCss) applies to them like any other utility.
  const FLYOUT_CLASSES = ['sidebar-flyout', 'open', 'border-r', 'border-light-outline-variant', 'dark:border-dark-outline-variant'];

  function sidebarCollapsed() {
    return !sidebarPinned && DESKTOP_MQ.matches;
  }

  function openSidebarFlyout() {
    if (!sidebarCollapsed() || sidebarFlyoutOpen) return;
    sidebarFlyoutOpen = true;
    clearTimeout(sidebarFlyoutTimer);
    for (const cls of FLYOUT_CLASSES) sidebar.classList.add(cls);
  }

  function closeSidebarFlyout() {
    if (!sidebarFlyoutOpen) return;
    sidebarFlyoutOpen = false;
    clearTimeout(sidebarFlyoutTimer);
    for (const cls of FLYOUT_CLASSES) sidebar.classList.remove(cls);
  }

  /** Grace period so the pointer can travel from the edge strip onto the flyout. */
  function scheduleSidebarFlyoutClose() {
    if (!sidebarFlyoutOpen) return;
    clearTimeout(sidebarFlyoutTimer);
    sidebarFlyoutTimer = setTimeout(closeSidebarFlyout, 300);
  }

  function applySidebar() {
    const collapsed = sidebarCollapsed();
    sidebarWrap.classList.toggle('sidebar-collapsed', collapsed);
    sidebarEdge.hidden = !collapsed;
    if (!collapsed) closeSidebarFlyout();
  }

  function updateSidebarPinBtn() {
    const label = sidebarPinned ? 'Unpin sidebar' : 'Pin sidebar open';
    sidebarPinBtn.setAttribute('aria-pressed', String(sidebarPinned));
    sidebarPinBtn.title = label;
    sidebarPinBtn.setAttribute('aria-label', label);
    sidebarPinIcon.style.fontVariationSettings = "'FILL' " + (sidebarPinned ? 1 : 0);
    for (const cls of ['text-light-primary', 'dark:text-dark-primary']) sidebarPinBtn.classList.toggle(cls, sidebarPinned);
    for (const cls of ['text-light-on-surface-variant', 'dark:text-dark-on-surface-variant']) sidebarPinBtn.classList.toggle(cls, !sidebarPinned);
  }

  function persistSidebarPin() {
    try {
      localStorage.setItem('promptgallery-sidebar-pinned', sidebarPinned ? '1' : '0');
    } catch (e) {}
  }

  sidebarPinBtn.addEventListener('click', () => {
    sidebarPinned = !sidebarPinned;
    persistSidebarPin();
    if (!sidebarPinned) closeSidebarFlyout();
    applySidebar();
    updateSidebarPinBtn();
  });

  sidebarCollapseBtn.addEventListener('click', () => {
    sidebarPinned = false;
    persistSidebarPin();
    closeSidebarFlyout();
    applySidebar();
    updateSidebarPinBtn();
  });

  sidebarEdge.addEventListener('mouseenter', openSidebarFlyout);
  sidebarEdge.addEventListener('click', openSidebarFlyout);
  sidebarEdge.addEventListener('mouseleave', scheduleSidebarFlyoutClose);
  sidebar.addEventListener('mouseenter', () => clearTimeout(sidebarFlyoutTimer));
  sidebar.addEventListener('mouseleave', scheduleSidebarFlyoutClose);
  DESKTOP_MQ.addEventListener('change', applySidebar);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSidebarFlyout();
  });

  // ---- Detail view ----
  let galleryScrollTop = 0;

  function updateDetailNav() {
    const list = visibleItems();
    const idx = list.findIndex((x) => x.id === activeItemId);
    detailPrevBtn.disabled = idx <= 0;
    detailNextBtn.disabled = idx < 0 || idx >= list.length - 1;
  }

  function stepDetail(delta) {
    const list = visibleItems();
    const idx = list.findIndex((x) => x.id === activeItemId);
    const next = list[idx + delta];
    if (next) openDetail(next.id);
  }

  // ---- Detail filmstrip ----
  // Small thumbnails of every visible image, under the resolution/filesize
  // row. Click navigates; hover opens the shared floating preview with no
  // delay (the card child-image preview machinery in instant mode).
  function renderDetailFilmstrip() {
    const list = visibleItems();
    detailFilmstrip.innerHTML = '';
    if (list.length < 2) {
      detailFilmstrip.hidden = true; // nothing to navigate between
      return;
    }
    detailFilmstrip.hidden = false;
    for (const it of list) {
      const active = it.id === activeItemId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filmstrip-thumb shrink-0 h-12 w-16 overflow-hidden rounded-sm border transition-opacity duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ' + (active
        ? 'border-light-primary dark:border-dark-primary'
        : 'border-light-outline-variant dark:border-dark-outline-variant opacity-60 hover:opacity-100');
      btn.title = it.imageName;
      btn.setAttribute('aria-label', 'View ' + it.imageName);
      if (active) btn.setAttribute('aria-current', 'true');
      const img = document.createElement('img');
      img.src = it.thumbUrl || it.imageUrl;
      img.alt = '';
      img.loading = 'lazy';
      img.draggable = false;
      img.className = 'w-full h-full object-cover pointer-events-none';
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        hideMiniPreview();
        openDetail(it.id);
      });
      // The preview is tiny — use the cached thumbnail, never the full-res
      // original, so hovering the strip can't stall the detail image load.
      btn.addEventListener('mouseenter', () => scheduleMiniPreview(it, btn, { imageUrl: it.thumbUrl || it.imageUrl, thumbUrl: it.thumbUrl, name: it.imageName }, { delay: 0, filmstrip: true }));
      btn.addEventListener('mouseleave', scheduleMiniPreviewHide);
      detailFilmstrip.appendChild(btn);
    }
    centerFilmstripOnActive();
  }

  /** Maps the mousewheel over the filmstrip to horizontal panning. Page
   *  scrolling is left untouched when the strip fits (nothing to pan). */
  detailFilmstrip.addEventListener('wheel', (e) => {
    if (detailFilmstrip.hidden || detailFilmstrip.scrollWidth <= detailFilmstrip.clientWidth) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;
    e.preventDefault();
    detailFilmstrip.scrollLeft += delta;
  }, { passive: false });

  /** Scrolls the filmstrip so the viewed image's thumb sits in the middle. */
  function centerFilmstripOnActive() {
    const active = detailFilmstrip.querySelector('[aria-current="true"]');
    if (!active || detailFilmstrip.hidden) return;
    const strip = detailFilmstrip.getBoundingClientRect();
    const thumb = active.getBoundingClientRect();
    const target = detailFilmstrip.scrollLeft + (thumb.left - strip.left) - (strip.width - thumb.width) / 2;
    detailFilmstrip.scrollLeft = Math.max(0, target);
  }

  /** Upgrades the detail image to the item's full-resolution original once
   *  it loads; the activeItemId guard skips stale swaps after navigation. */
  function loadFullResolution(item) {
    const full = new Image();
    full.onload = () => {
      if (activeItemId === item.id) detailImage.src = item.imageUrl;
    };
    full.src = item.imageUrl;
  }

  async function openDetail(id) {
    let item;
    try {
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id)));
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
    // Show the (usually cached) thumbnail immediately, then swap in the
    // full-resolution original once it has downloaded and decoded — huge
    // originals would otherwise leave the image blank for seconds.
    detailImage.src = item.thumbUrl || item.imageUrl;
    detailImage.alt = item.imageName;
    loadFullResolution(item);
    detailDimensions.textContent = item.width + ' \u00d7 ' + item.height + ' px';
    detailFilesize.textContent = item.bytesLabel;
    detailTxtFilename.textContent = item.txtName || 'Prompt';
    detailPromptText.textContent = item.prompt || '(No description file found for this image.)';
    copyPromptLabel.textContent = 'Copy';
    copyPromptIcon.textContent = 'content_copy';
    // Prompt: embedded SD metadata is the primary view — no "SD data" button.
    // Caption keeps the prompt card plus the "SD data" button/modal.
    const sdPrimary = section === 'civiai' && !!item.sdMeta;
    detailSdCard.hidden = !sdPrimary;
    detailPromptCard.hidden = sdPrimary;
    detailSdBtn.hidden = sdPrimary || !item.sdMeta;
    if (sdPrimary) renderDetailSdCard(item);
    syncDetailFav();
    syncDetailRating();

    renderExtraThumbnails(item);
    updateDetailNav();
    if (detailView.hidden) galleryScrollTop = window.scrollY;

    galleryView.hidden = true;
    trashView.hidden = true;
    comfyView.hidden = true;
    detailView.hidden = false;
    // Render the filmstrip only now that the detail view is visible: the
    // centering pass measures the active thumb against the strip's box, and
    // every rect reads zero while the view is still hidden.
    renderDetailFilmstrip();
    updateComfyGenerateVisibility();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---- Full-resolution lightbox ----
  // Clicking (or pressing Enter/Space on) the detail image opens it at
  // native size in a floating window; Esc (native <dialog> cancel) or a
  // click outside the image closes it.
  function openImageLightbox() {
    if (!detailImage.getAttribute('src')) return;
    // Always target the full-resolution original — the detail image may
    // still be showing its thumbnail placeholder while the original loads.
    const item = items.find((x) => x.id === lightboxItemId());
    lightboxImage.src = (item && item.imageUrl) || detailImage.src;
    lightboxImage.alt = detailImage.alt;
    // Outside a slideshow the lightbox opens on the active item; arrow-key
    // browsing then moves slideshowCurrentId away from it.
    if (!slideshowActive) slideshowCurrentId = activeItemId;
    if (typeof imageLightbox.showModal === 'function') imageLightbox.showModal();
    else imageLightbox.setAttribute('open', '');
    syncDetailFav();
    syncDetailRating();
  }

  function closeImageLightbox() {
    if (typeof imageLightbox.close === 'function') imageLightbox.close();
    else imageLightbox.removeAttribute('open');
  }

  detailImage.addEventListener('click', openImageLightbox);
  detailImage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openImageLightbox();
    }
  });
  imageLightbox.addEventListener('click', (e) => {
    if (e.target === imageLightbox) closeImageLightbox();
  });

  // ---- Slideshow: auto-advance the lightbox through the visible images ----
  // Started from the detail view; arrow keys browse (wrapping), Esc or an
  // outside click exits and the detail view reopens on the last shown image.
  let slideshowTimer = 0;
  let slideshowActive = false;
  let slideshowCurrentId = null;
  let slideshowDuration = 3; // seconds per image

  function slideshowShow(id) {
    const item = items.find((x) => x.id === id);
    if (!item) return;
    slideshowCurrentId = id;
    lightboxImage.src = item.imageUrl;
    lightboxImage.alt = item.imageName;
    // The floating fav/rating controls follow the image being shown.
    syncDetailFav();
    syncDetailRating();
  }

  function slideshowSchedule() {
    clearTimeout(slideshowTimer);
    slideshowTimer = setTimeout(slideshowAdvance, slideshowDuration * 1000);
  }

  function slideshowAdvance() {
    if (!slideshowActive) return;
    slideshowStep(1);
  }

  function slideshowStep(delta) {
    const list = visibleItems();
    if (list.length === 0) return;
    let idx = list.findIndex((x) => x.id === slideshowCurrentId);
    if (idx < 0) idx = 0;
    else idx = (idx + delta + list.length) % list.length; // wrap around
    slideshowShow(list[idx].id);
    if (slideshowActive) slideshowSchedule();
  }

  function startSlideshow() {
    if (!activeItemId || visibleItems().length === 0) return;
    slideshowActive = true;
    imageLightbox.classList.add('slideshow-fit'); // scale the image to fill the window
    slideshowShow(activeItemId);
    openImageLightbox();
    slideshowSchedule();
  }

  function stopSlideshow() {
    clearTimeout(slideshowTimer);
    slideshowActive = false;
    imageLightbox.classList.remove('slideshow-fit');
  }

  slideshowBtn.addEventListener('click', startSlideshow);

  slideshowDurationSelect.addEventListener('change', () => {
    const n = Math.min(10, Math.max(1, parseInt(slideshowDurationSelect.value, 10) || 3));
    slideshowDuration = n;
    slideshowDurationSelect.value = String(n);
    try { localStorage.setItem('promptgallery-slideshow-duration', String(n)); } catch (e) {}
    if (slideshowActive) slideshowSchedule(); // apply the new interval immediately
  });

  // Keyboard while the lightbox is open: arrow keys browse, F toggles the
  // favorite, 1–5 rate (pressing the current rating clears it). The
  // detail-view handler stands down whenever a dialog is open, so the two
  // never conflict.
  document.addEventListener('keydown', (e) => {
    if (!imageLightbox.open) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); slideshowStep(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); slideshowStep(1); }
    else if (e.ctrlKey || e.metaKey || e.altKey) return; // leave browser shortcuts (Ctrl+F etc.) alone
    else if (e.key === 'f' || e.key === 'F') {
      const id = lightboxItemId();
      if (id) toggleFavorite(id);
    } else if (e.key >= '1' && e.key <= '5') {
      const id = lightboxItemId();
      if (!id) return;
      const n = Number(e.key);
      setRating(id, currentRating() === n ? 0 : n);
    }
  });

  // On any close (Esc, outside click): stop the slideshow and reopen the
  // detail view on whichever image was shown last.
  imageLightbox.addEventListener('close', () => {
    const lastId = slideshowCurrentId;
    const wasSlideshow = slideshowActive;
    stopSlideshow();
    if (!wasSlideshow || !lastId || lastId === activeItemId) return;
    if (detailView.hidden) return;
    openDetail(lastId);
  });

  function showGallery() {
    detailView.hidden = true;
    activeItemId = null;
    activeExtra = null;
    if (view.type === 'trash') {
      galleryView.hidden = true;
      trashView.hidden = false;
      comfyView.hidden = true;
    } else if (view.type === 'comfyui') {
      galleryView.hidden = true;
      trashView.hidden = true;
      comfyView.hidden = false;
    } else {
      galleryView.hidden = false;
      trashView.hidden = true;
      comfyView.hidden = true;
    }
    if (view.type !== 'comfyui') window.scrollTo({ top: galleryScrollTop, behavior: 'auto' });
  }

  async function softDeleteItem(id, opts) {
    const item = items.find((x) => x.id === id);
    const name = item ? item.imageName : 'this image';
    if (opts.confirm !== false && !(await askConfirm('Delete ' + name + ' and its extra images?', { title: 'Delete image', note: 'It will move to the Trash.' }))) return;
    try {
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(id)), { method: 'DELETE' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      items = items.filter((x) => x.id !== id);
      await loadTrash(); // keep the trash badge and view in sync
      showGallery();
      renderAll();
      showToast('Moved "' + name + '" to Trash', 'success');
    } catch (err) {
      console.error('Failed to delete image:', err);
      showToast('Could not delete "' + name + '"', 'error');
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
    if (!(await askConfirm('Remove "' + extra.name + '" from this item?', { title: 'Remove extra image', note: 'The image file is deleted.' }))) return;
    try {
      const res = await fetch(
        libUrl('/api/items/' + encodeURIComponent(item.id) + '/extras/' + encodeURIComponent(extra.id)),
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error('HTTP ' + res.status);
      item.extras = (item.extras || []).filter((x) => x.id !== extra.id);
      item.imageCount = 1 + item.extras.length;
      renderExtraThumbnails(item);
      renderGallery();
      showToast('Removed "' + extra.name + '"', 'success');
    } catch (err) {
      console.error('Failed to remove extra image:', err);
      showToast('Could not remove "' + extra.name + '"', 'error');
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

  // ---- Detail SD data card (Prompt primary view) ----
  let activeDetailSdMeta = null;

  function sdParameterBlock(name, m) {
    return (
      (m.positive || '(none)') +
      '\nNegative prompt: ' + (m.negative || '(none)') +
      '\nSteps: ' + (m.steps || '\u2014') + ', Sampler: ' + (m.sampler || '\u2014') +
      ', CFG scale: ' + (m.cfg || '\u2014') + ', Seed: ' + (m.seed || '\u2014') +
      ', Size: ' + (m.size || '\u2014') + ', Model: ' + (m.model || '\u2014')
    );
  }

  function renderDetailSdCard(item) {
    const m = item.sdMeta || {};
    activeDetailSdMeta = m;
    detailSdPositive.textContent = m.positive || '(none)';
    detailSdNegative.textContent = m.negative || '(none)';
    setText(detailSdModel, m.model);
    setText(detailSdSampler, m.sampler);
    const stepsCfg = [m.steps ? m.steps + ' steps' : '', m.cfg ? 'CFG ' + m.cfg : ''].filter(Boolean).join(' \u00b7 ');
    setText(detailSdStepsCfg, stepsCfg);
    setText(detailSdSeed, m.seed);
    setText(detailSdSize, m.size);
    setText(detailSdFormat, m.format);
    detailSdCopyPositiveLabel.textContent = 'Copy';
    detailSdCopyAllLabel.textContent = 'Copy all parameters';
  }

  detailSdCopyPositiveBtn.addEventListener('click', () => {
    copyText(detailSdPositive.textContent, detailSdCopyPositiveLabel, null, 'Copy', 'Copied');
  });

  detailSdCopyAllBtn.addEventListener('click', () => {
    if (!activeDetailSdMeta) return;
    const block = activeDetailSdMeta.raw || sdParameterBlock('detail', activeDetailSdMeta);
    copyText(block, detailSdCopyAllLabel, null, 'Copy all parameters', 'Copied parameters');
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
    const block = m.raw || sdParameterBlock('extra', m);
    copyText(block, modalCopyAllLabel, null, 'Copy all parameters', 'Copied parameters');
  });

  // ---- Centered result toast (in-app; appears over whichever view is open) ----
  const TOAST_VARIANTS = {
    success: { glyph: 'check_circle', borderCls: 'border-light-primary dark:border-dark-primary', iconCls: 'text-light-primary dark:text-dark-primary' },
    error: { glyph: 'error', borderCls: 'border-light-error dark:border-dark-error', iconCls: 'text-light-error dark:text-dark-error' },
    info: { glyph: 'info', borderCls: 'border-light-outline-variant dark:border-dark-outline-variant', iconCls: 'text-light-on-surface-variant dark:text-dark-on-surface-variant' },
  };
  const TOAST_ALL_CLS = Object.values(TOAST_VARIANTS).flatMap((v) => (v.borderCls + ' ' + v.iconCls).split(' '));
  let toastTimer = null;
  let toastHideTimer = null;

  function showToast(message, kind, ms) {
    const v = TOAST_VARIANTS[kind] || TOAST_VARIANTS.success;
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    toastEl.classList.remove(...TOAST_ALL_CLS);
    toastEl.classList.add(...v.borderCls.split(' '));
    toastIcon.classList.remove(...TOAST_ALL_CLS);
    toastIcon.classList.add(...v.iconCls.split(' '));
    toastIcon.textContent = v.glyph;
    toastText.textContent = message;
    toastEl.hidden = false;
    toastEl.classList.remove('toast-enter', 'toast-exit');
    void toastEl.offsetWidth; // reflow so the enter animation restarts
    toastEl.classList.add('toast-enter');
    toastTimer = setTimeout(hideToast, ms || (kind === 'error' ? 5000 : 3200));
  }

  function hideToast() {
    clearTimeout(toastTimer);
    if (toastEl.hidden) return;
    toastEl.classList.remove('toast-enter');
    toastEl.classList.add('toast-exit');
    toastHideTimer = setTimeout(() => {
      toastEl.hidden = true;
      toastEl.classList.remove('toast-exit');
    }, 160);
  }

  toastEl.addEventListener('click', hideToast);

  // ---- Upload status banner (top-right card; auto-hides once finished) ----
  let uploadStatusHideTimer = null;
  const UPLOAD_FINAL_ICONS = new Set(['check_circle', 'info', 'error', 'lock']);

  function hideUploadStatus() {
    clearTimeout(uploadStatusHideTimer);
    uploadStatusHideTimer = null;
    uploadStatusBanner.hidden = true;
  }

  function setUploadStatus(icon, title, message, pct) {
    clearTimeout(uploadStatusHideTimer);
    uploadStatusHideTimer = null;
    uploadStatusBanner.hidden = false;
    uploadStatusIcon.textContent = icon;
    uploadStatusTitle.textContent = title;
    uploadStatusText.textContent = message || '';
    uploadProgressPercent.textContent = pct + '%';
    uploadProgressTrack.setAttribute('aria-valuenow', String(pct));
    uploadProgressFill.style.width = pct + '%';
    if (UPLOAD_FINAL_ICONS.has(icon)) {
      // Finished: linger briefly so the result is readable, then dismiss.
      uploadStatusHideTimer = setTimeout(hideUploadStatus, icon === 'error' || icon === 'lock' ? 9000 : 5000);
    }
  }

  /**
   * Server-side processing progress: a darker green fill rising over the
   * upload fill inside the same bar, driven by the upload's ndjson
   * `progress` events. The server streams one event per file while it
   * parses, matches, and encodes — work that happens after all bytes have
   * been sent, which is why the send fill alone saturates at 100% early.
   */
  function setUploadProcessing(pct) {
    uploadProgressFillServer.style.width = pct + '%';
    uploadProgressPercent.textContent = pct + '%';
    uploadProgressTrack.setAttribute('aria-valuenow', String(pct));
  }

  function resetUploadProcessing() {
    uploadProgressFillServer.style.width = '0%';
  }

  /**
   * Incrementally parse the ndjson progress stream off an in-flight upload
   * XHR. `onEvent` receives every streamed event; call `pump()` from the
   * XHR's onprogress handler and `takeResult()` once it finishes — the
   * latter falls back to a plain-JSON body for errors raised before the
   * server starts streaming.
   */
  function pumpUploadStream(xhr, onEvent) {
    let offset = 0;
    let result = null;
    function pump() {
      const body = xhr.responseText || '';
      let nl;
      while ((nl = body.indexOf('\n', offset)) !== -1) {
        const line = body.slice(offset, nl).trim();
        offset = nl + 1;
        if (!line) continue;
        let ev = null;
        try { ev = JSON.parse(line); } catch (_) { continue; }
        if (!ev) continue;
        if (ev.type === 'result') result = ev;
        else if (onEvent) onEvent(ev);
      }
    }
    return {
      pump,
      takeResult() {
        pump();
        if (result) return result;
        try { return JSON.parse(xhr.responseText); } catch (_) { return null; }
      },
    };
  }

  dismissStatusBtn.addEventListener('click', hideUploadStatus);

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
    pickDirectoryThenConfirm(uploadDirectory);
  });

  // ---- Directory picking + in-app confirm (replaces the browser's native
  // "Upload N files to this site?" prompt; the input fallback keeps working
  // in browsers without the File System Access API) ----
  const UPLOADABLE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.tif', '.tiff', '.txt']);
  // Generated uploads accept images only — .txt sidecars belong to caption imports.
  const GENERATED_IMAGE_EXTS = new Set([...UPLOADABLE_EXTS].filter((e) => e !== '.txt'));

  let dirConfirmAction = null;

  function closeDirConfirmModal() {
    dirConfirmAction = null;
    if (typeof dirConfirmModal.close === 'function') dirConfirmModal.close();
    else dirConfirmModal.removeAttribute('open');
  }

  function openDirConfirmModal(count, folderName, action) {
    dirConfirmAction = action;
    dirConfirmTitle.textContent = 'Upload ' + count + ' file' + (count === 1 ? '' : 's') + ' to this site?';
    dirConfirmCount.textContent = folderName
      ? 'This will upload all files from \u201C' + folderName + '\u201D.'
      : 'Check the selection, then press Upload to begin.';
    if (typeof dirConfirmModal.showModal === 'function') dirConfirmModal.showModal();
    else dirConfirmModal.setAttribute('open', '');
  }

  dirConfirmCancelBtn.addEventListener('click', closeDirConfirmModal);
  dirConfirmModal.addEventListener('click', (e) => {
    if (e.target === dirConfirmModal) closeDirConfirmModal();
  });
  dirConfirmUploadBtn.addEventListener('click', () => {
    const action = dirConfirmAction;
    closeDirConfirmModal();
    if (action) action();
  });

  // ---- Generic in-app confirm (replaces every window.confirm call) ----
  let appConfirmResolve = null;

  function finishAppConfirm(result) {
    const resolve = appConfirmResolve;
    appConfirmResolve = null;
    appConfirmModal.removeEventListener('click', onAppConfirmBackdrop);
    appConfirmModal.removeEventListener('close', onAppConfirmClose);
    appConfirmOkBtn.removeEventListener('click', onAppConfirmOk);
    appConfirmCancelBtn.removeEventListener('click', onAppConfirmCancel);
    if (typeof appConfirmModal.close === 'function') appConfirmModal.close();
    else appConfirmModal.removeAttribute('open');
    if (resolve) resolve(result);
  }

  function onAppConfirmBackdrop(e) {
    if (e.target === appConfirmModal) finishAppConfirm(false);
  }
  function onAppConfirmClose() { finishAppConfirm(false); } // Esc or programmatic close
  function onAppConfirmOk() { finishAppConfirm(true); }
  function onAppConfirmCancel() { finishAppConfirm(false); }

  function askConfirm(message, opts) {
    opts = opts || {};
    appConfirmTitle.textContent = opts.title || 'Are you sure?';
    appConfirmMessage.textContent = message;
    if (opts.note) {
      appConfirmNote.textContent = opts.note;
      appConfirmNote.hidden = false;
    } else {
      appConfirmNote.hidden = true;
    }
    appConfirmOkBtn.textContent = opts.confirmLabel || 'Confirm';
    appConfirmModal.addEventListener('click', onAppConfirmBackdrop);
    appConfirmModal.addEventListener('close', onAppConfirmClose);
    appConfirmOkBtn.addEventListener('click', onAppConfirmOk);
    appConfirmCancelBtn.addEventListener('click', onAppConfirmCancel);
    if (typeof appConfirmModal.showModal === 'function') appConfirmModal.showModal();
    else appConfirmModal.setAttribute('open', '');
    appConfirmOkBtn.focus();
    return new Promise((resolve) => { appConfirmResolve = resolve; });
  }

  async function collectDirectoryEntries(dirHandle) {
    const out = [];
    async function walk(handle, prefix) {
      for await (const [name, entry] of handle.entries()) {
        if (entry.kind === 'file') {
          const dot = name.lastIndexOf('.');
          const ext = dot === -1 ? '' : name.slice(dot).toLowerCase();
          if (UPLOADABLE_EXTS.has(ext)) {
            const file = await entry.getFile();
            out.push({ file, relPath: prefix + name });
          }
        } else {
          await walk(entry, prefix + name + '/');
        }
      }
    }
    await walk(dirHandle, '');
    return out;
  }

  async function pickDirectoryThenConfirm(runAction, imagesOnly = false) {
    if (!window.showDirectoryPicker) {
      directoryInput.click(); // fallback: plain multi-file input (in-app confirm follows)
      return;
    }
    let dirHandle;
    try {
      dirHandle = await window.showDirectoryPicker();
    } catch (err) {
      return; // user cancelled the folder picker
    }
    let entries;
    try {
      entries = await collectDirectoryEntries(dirHandle);
    } catch (err) {
      console.error('Could not read the folder:', err);
      showToast('Could not read that folder', 'error');
      return;
    }
    if (imagesOnly) entries = entries.filter((en) => GENERATED_IMAGE_EXTS.has(extOfPath(en.relPath)));
    if (!entries.length) {
      showToast('No images or .txt descriptions found in that folder', 'info');
      return;
    }
    openDirConfirmModal(entries.length, dirHandle.name, () => runAction(entries));
  }

  // Fallback path: webkitdirectory inputs for browsers without the File
  // System Access API. Chrome's native folder-upload confirm is unavoidable
  // there; the in-app dialog still follows the selection.
  directoryInput.addEventListener('change', (e) => {
    const entries = Array.from(e.target.files || []).map((f) => ({ file: f, relPath: f.webkitRelativePath || f.name }));
    directoryInput.value = '';
    if (entries.length) openDirConfirmModal(entries.length, null, () => uploadDirectory(entries));
  });

  uploadGeneratedBtn.addEventListener('click', () => {
    if (window.showDirectoryPicker) pickDirectoryThenConfirm(uploadGenerated, true);
    else generatedDirectoryInput.click();
  });
  generatedDirectoryInput.addEventListener('change', (e) => {
    const entries = Array.from(e.target.files || [])
      .map((f) => ({ file: f, relPath: f.webkitRelativePath || f.name }))
      .filter((en) => GENERATED_IMAGE_EXTS.has(extOfPath(en.relPath)));
    generatedDirectoryInput.value = '';
    if (entries.length) openDirConfirmModal(entries.length, null, () => uploadGenerated(entries));
  });

  // ---- Upload results modal (design: #upload-results-modal) ----
  const uploadResultsModal = $('upload-results-modal');
  const uploadResultsTitle = $('upload-results-title');
  const uploadResultsSummary = $('upload-results-summary');
  const resultsStatCountLabel = $('results-stat-count-label');
  const resultsStatCount = $('results-stat-count');
  const resultsStatMatchedLabel = $('results-stat-matched-label');
  const resultsStatMatched = $('results-stat-matched');
  const uploadResultsList = $('upload-results-list');
  const resultsCloseIconBtn = $('results-close-icon-btn');
  const resultsDoneBtn = $('results-done-btn');

  /**
   * Show the persistent upload results modal.
   * opts: { title, summary, countLabel, count, matchedLabel, matched, rows }
   * rows: [{ thumb?, icon?, kind: 'ok'|'skip'|'error', text, detail? }]
   * A row with `thumb` renders a file thumbnail with the detail on a second
   * line (design: filename over "640 × 480 · 85 KB"); other rows show an icon.
   */
  function openUploadResultsModal(opts) {
    uploadResultsTitle.textContent = opts.title || 'Upload results';
    uploadResultsSummary.textContent = opts.summary || '';
    resultsStatCountLabel.textContent = opts.countLabel || 'Images processed';
    resultsStatCount.textContent = String(opts.count != null ? opts.count : 0);
    resultsStatMatchedLabel.textContent = opts.matchedLabel || 'Details matched';
    resultsStatMatched.textContent = String(opts.matched != null ? opts.matched : 0);
    uploadResultsList.innerHTML = '';
    for (const row of opts.rows || []) {
      const li = document.createElement('li');
      li.className = 'flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface';

      if (row.thumb) {
        const img = document.createElement('img');
        img.src = row.thumb;
        img.alt = '';
        img.loading = 'lazy';
        img.className = 'w-10 h-10 rounded-sm object-cover shrink-0 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container';
        li.appendChild(img);
      } else {
        const icon = document.createElement('span');
        const iconColor = row.kind === 'error'
          ? 'text-light-error dark:text-dark-error'
          : row.kind === 'skip'
            ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            : 'text-light-primary dark:text-dark-primary';
        icon.className = 'material-symbols-outlined text-[18px] shrink-0 ' + iconColor;
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = row.icon || 'check_circle';
        li.appendChild(icon);
      }

      const col = document.createElement('div');
      col.className = 'min-w-0 flex-1 flex flex-col gap-0.5';

      const text = document.createElement('span');
      text.className = 'truncate font-mono text-body-sm font-medium text-light-on-surface dark:text-dark-on-surface';
      text.textContent = row.text;
      text.title = row.text;
      col.appendChild(text);

      if (row.detail) {
        const detail = document.createElement('span');
        detail.className = 'truncate font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant';
        detail.textContent = row.detail;
        detail.title = row.detail;
        col.appendChild(detail);
      }
      li.appendChild(col);

      uploadResultsList.appendChild(li);
    }
    if (typeof uploadResultsModal.showModal === 'function') uploadResultsModal.showModal();
    else uploadResultsModal.setAttribute('open', '');
  }

  resultsCloseIconBtn.addEventListener('click', () => {
    if (typeof uploadResultsModal.close === 'function') uploadResultsModal.close();
  });
  resultsDoneBtn.addEventListener('click', () => {
    if (typeof uploadResultsModal.close === 'function') uploadResultsModal.close();
  });

  // Uploads run one at a time (they share the status banner and results
  // modal); anything started while one is running is queued and runs when
  // the slot frees up.
  let uploadInFlight = false;
  const uploadQueue = [];

  /** Redraw the queued-task rows shown below the running task in the banner. */
  function renderUploadQueue() {
    uploadQueueList.textContent = '';
    uploadQueueList.hidden = uploadQueue.length === 0;
    if (!uploadQueue.length) return;
    const head = document.createElement('span');
    head.className = 'font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant';
    head.textContent = 'Queued';
    uploadQueueList.appendChild(head);
    for (const item of uploadQueue) {
      const row = document.createElement('div');
      row.className = 'flex items-center gap-gutter-xs min-w-0';
      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'hourglass_empty';
      const text = document.createElement('span');
      text.className = 'truncate font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant';
      text.textContent = item.label;
      text.title = item.label;
      row.append(icon, text);
      uploadQueueList.appendChild(row);
    }
  }

  /** Start the next queued upload, or release the slot when none remain. */
  function runNextUpload() {
    const next = uploadQueue.shift();
    if (next) uploadInFlight = true;
    else uploadInFlight = false;
    renderUploadQueue();
    if (next) next.job();
  }

  function startUpload(job, label) {
    if (uploadInFlight) {
      uploadQueue.push({ job, label: label || 'Upload' });
      renderUploadQueue();
      showToast('Upload queued \u2014 it starts when the current upload finishes', 'info');
      return;
    }
    uploadInFlight = true;
    job();
  }

  /**
   * Upload [{ file, relPath }] entries to the active section's /api/upload.
   * `destOverride` ({ mode: 'main' } or { mode: 'gallery', galleryId }) comes
   * from drag-and-drop onto the open gallery/library; the Upload button flow
   * passes nothing and uses the destination remembered in localStorage.
   */
  function uploadDirectory(entries, destOverride) {
    let label = 'Upload ' + entries.length + ' file' + (entries.length === 1 ? '' : 's');
    if (destOverride && destOverride.mode === 'gallery') {
      const g = galleries.find((x) => x.id === destOverride.galleryId);
      if (g) label += ' \u2192 ' + g.name;
    }
    startUpload(() => runDirectoryUpload(entries, destOverride), label);
  }

  function runDirectoryUpload(entries, destOverride) {
    resetUploadProcessing();
    setUploadStatus('sync', 'Image upload', 'Uploading ' + entries.length + ' files\u2026', 0);
    showGallery();

    const form = new FormData();
    for (const entry of entries) {
      // Third arg preserves the relative path for .txt pairing.
      form.append('files', entry.file, entry.relPath);
    }
    const dest = destOverride || readUploadDest();
    if (dest.mode === 'new' && dest.galleryName) form.append('galleryName', dest.galleryName);
    else if (dest.mode === 'gallery' && dest.galleryId) form.append('galleryId', dest.galleryId);

    const xhr = new XMLHttpRequest();
    const stream = pumpUploadStream(xhr, (ev) => {
      if (ev.type === 'start') uploadStatusText.textContent = 'Processing 0/' + ev.total + ' \u2026';
      else if (ev.type === 'progress') {
        setUploadProcessing(ev.total > 0 ? Math.round((ev.done / ev.total) * 100) : 0);
        uploadStatusText.textContent = 'Processing ' + ev.done + '/' + ev.total + ' \u2014 ' + ev.file;
      }
    });
    xhr.open('POST', libUrl('/api/upload'));
    xhr.onprogress = () => stream.pump();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadStatus('sync', 'Image upload', 'Uploading files\u2026', Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const result = stream.takeResult();
        if (xhr.status === 401) {
          uploadQueue.length = 0; // queued uploads would all fail with 401 too
          setUploadStatus('lock', 'Image upload', 'Session expired \u2014 sign in again', 100);
          requireLogin();
          return;
        }
        if (xhr.status >= 200 && xhr.status < 300 && result) {
          const n = result.imported;
          const galName = dest.mode === 'gallery' ? ((galleries.find((g) => g.id === dest.galleryId) || {}).name || '') : '';
          const destLabel = result.galleryName || galName;
          const destText = destLabel ? '\u201C' + destLabel + '\u201D' : 'the main library';
          let msg = 'Imported ' + n + ' image' + (n === 1 ? '' : 's') + ' into ' + destText + '.';
          if (result.duplicates && result.duplicates.length) {
            msg += ' ' + result.duplicates.length + ' duplicate' + (result.duplicates.length === 1 ? '' : 's') + ' skipped.';
          }
          if (result.errors && result.errors.length) msg += ' ' + result.errors.length + ' failed.';
          setUploadStatus(n > 0 ? 'check_circle' : 'info', 'Image upload', msg, 100);
          const skippedImages = (result.skipped || []).filter((s) => !/\.txt$/i.test(s.file));
          openUploadResultsModal({
            title: 'Upload results',
            summary: n + ' image' + (n === 1 ? '' : 's') + ' imported to ' + destText,
            countLabel: 'Images processed',
            count: n + (result.duplicates || []).length + skippedImages.length + (result.errors || []).length,
            matchedLabel: 'Details matched',
            matched: n,
            rows: [
              ...(result.importedFiles || []).map((f) => ({ thumb: f.thumbUrl, kind: 'ok', text: f.file, detail: f.dimensions + ' \u00b7 ' + f.bytesLabel })),
              ...(result.duplicates || []).map((d) => ({ icon: 'content_copy', kind: 'skip', text: d.file, detail: d.reason })),
              ...skippedImages.map((s) => ({ icon: 'block', kind: 'skip', text: s.file, detail: s.reason })),
              ...(result.errors || []).map((e) => ({ icon: 'error', kind: 'error', text: e.file, detail: e.error })),
            ],
          });
          refreshAll();
        } else {
          const msg = (result && result.error) || ('HTTP ' + xhr.status);
          setUploadStatus('error', 'Image upload', 'Upload failed: ' + msg, 100);
          showToast('Upload failed: ' + msg, 'error');
        }
      } finally {
        runNextUpload();
      }
    };
    xhr.onerror = () => {
      try {
        setUploadStatus('error', 'Image upload', 'Upload failed \u2014 network error', 100);
        showToast('Upload failed \u2014 network error', 'error');
      } finally {
        runNextUpload();
      }
    };
    xhr.send(form);
  }

  // ---- Drag-and-drop upload: dropping image files (or folders) from the OS
  // onto the open gallery/library view uploads them to that destination.
  // Card moves drag text/plain item ids and never match isFileDrag, so the
  // existing sidebar drop targets keep working untouched. ----
  function isFileDrag(e) {
    return !!e.dataTransfer && Array.from(e.dataTransfer.types || []).indexOf('Files') !== -1;
  }

  function extOfPath(p) {
    const dot = p.lastIndexOf('.');
    return dot === -1 ? '' : p.slice(dot).toLowerCase();
  }

  function showGalleryDropOverlay() {
    const target = view.type === 'gallery'
      ? ((galleries.find((g) => g.id === view.id) || {}).name || 'Gallery')
      : 'Main library';
    galleryDropTarget.textContent = 'Uploads to \u201C' + target + '\u201D';
    const civiai = section === 'civiai';
    galleryDropHint.hidden = !civiai;
    if (civiai) galleryDropHint.textContent = 'Only images with embedded SD prompts are imported.';
    galleryDropOverlay.hidden = false;
  }

  function hideGalleryDropOverlay() {
    galleryDropOverlay.hidden = true;
  }

  // Collect dropped files/folders into [{ file, relPath }] upload entries,
  // keeping folder structure so same-stem .txt pairing still works.
  async function collectDroppedEntries(dataTransfer) {
    const out = [];
    const entries = Array.from(dataTransfer.items || [])
      .map((item) => (typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null))
      .filter(Boolean);
    async function walk(entry, prefix) {
      if (entry.isFile) {
        const file = await new Promise((resolve, reject) => entry.file(resolve, reject));
        const relPath = prefix + entry.name;
        if (UPLOADABLE_EXTS.has(extOfPath(relPath))) out.push({ file, relPath });
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        for (;;) {
          const children = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
          if (!children.length) break;
          for (const child of children) await walk(child, prefix + entry.name + '/');
        }
      }
    }
    if (entries.length) {
      for (const entry of entries) await walk(entry, '');
      return out;
    }
    // Fallback for browsers without webkitGetAsEntry: the flat file list.
    for (const file of Array.from(dataTransfer.files || [])) {
      if (UPLOADABLE_EXTS.has(extOfPath(file.name))) out.push({ file, relPath: file.name });
    }
    return out;
  }

  async function handleGalleryFilesDrop(e) {
    const entries = await collectDroppedEntries(e.dataTransfer);
    if (!entries.length) {
      showToast('Nothing to upload — drop image files or folders', 'info');
      return;
    }
    const dest = view.type === 'gallery' ? { mode: 'gallery', galleryId: view.id } : { mode: 'main' };
    uploadDirectory(entries, dest);
  }

  galleryView.addEventListener('dragenter', (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    showGalleryDropOverlay();
  });
  galleryView.addEventListener('dragover', (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    showGalleryDropOverlay();
  });
  galleryView.addEventListener('dragleave', (e) => {
    if (!isFileDrag(e)) return;
    if (!galleryView.contains(e.relatedTarget)) hideGalleryDropOverlay();
  });
  galleryView.addEventListener('drop', (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    hideGalleryDropOverlay();
    handleGalleryFilesDrop(e);
  });

  /**
   * "Upload Generated": POST every selected image to /api/upload-generated
   * (.txt sidecars and other non-images are filtered out before upload).
   * The server files each image as a child (extra) of the library item
   * whose prompt best matches the image's embedded SD prompt (>= 90%);
   * images without an SD prompt — or without a match — are ignored.
   * `entries`: [{ file, relPath }] from the directory picker.
   */
  function uploadGenerated(entries) {
    startUpload(
      () => runGeneratedUpload(entries),
      'Upload ' + entries.length + ' generated image' + (entries.length === 1 ? '' : 's')
    );
  }

  function runGeneratedUpload(entries) {
    resetUploadProcessing();
    setUploadStatus('auto_awesome', 'Generated upload', 'Uploading ' + entries.length + ' generated images\u2026', 0);
    showGallery();

    const form = new FormData();
    for (const entry of entries) {
      // Third arg preserves the relative path.
      form.append('files', entry.file, entry.relPath);
    }

    const xhr = new XMLHttpRequest();
    const stream = pumpUploadStream(xhr, (ev) => {
      if (ev.type === 'start') uploadStatusText.textContent = 'Matching 0/' + ev.total + ' \u2026';
      else if (ev.type === 'progress') {
        setUploadProcessing(ev.total > 0 ? Math.round((ev.done / ev.total) * 100) : 0);
        uploadStatusText.textContent = 'Matching ' + ev.done + '/' + ev.total + ' \u2014 ' + ev.file;
      }
    });
    xhr.open('POST', libUrl('/api/upload-generated'));
    xhr.onprogress = () => stream.pump();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadStatus('auto_awesome', 'Generated upload', 'Uploading generated images\u2026', Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const result = stream.takeResult();
        if (xhr.status === 401) {
          uploadQueue.length = 0; // queued uploads would all fail with 401 too
          setUploadStatus('lock', 'Generated upload', 'Session expired \u2014 sign in again', 100);
          requireLogin();
          return;
        }
        if (xhr.status >= 200 && xhr.status < 300 && result) {
          const filed = (result.filed || []).length;
          const parts = [
            'Filed ' + filed + ' generated image' + (filed === 1 ? '' : 's') + ' as child' + (filed === 1 ? '' : 'ren'),
          ];
          if (result.ignored && result.ignored.length) parts.push(result.ignored.length + ' ignored (no SD prompt)');
          if (result.skipped && result.skipped.length) parts.push(result.skipped.length + ' already attached');
          if (result.unmatched && result.unmatched.length) parts.push(result.unmatched.length + ' no match');
          if (result.errors && result.errors.length) parts.push(result.errors.length + ' failed');
          const msg = parts.join(' \u00b7 ');
          setUploadStatus(filed > 0 ? 'check_circle' : 'info', 'Generated upload', msg, 100);
          openUploadResultsModal({
            title: 'Upload results',
            summary: filed + ' image' + (filed === 1 ? '' : 's') + ' imported to gallery',
            countLabel: 'Images processed',
            count: filed + (result.ignored || []).length + (result.skipped || []).length + (result.unmatched || []).length + (result.errors || []).length,
            matchedLabel: 'Details matched',
            matched: filed,
            rows: [
              ...(result.filed || []).map((f) => ({ thumb: f.thumbUrl || null, icon: 'check_circle', kind: 'ok', text: f.file, detail: '\u2192 ' + f.parent + ' (' + Math.round(f.similarity * 100) + '%)' })),
              ...(result.ignored || []).map((i) => ({ icon: 'block', kind: 'skip', text: i.file, detail: i.reason })),
              ...(result.skipped || []).map((s) => ({ icon: 'block', kind: 'skip', text: s.file, detail: s.reason })),
              ...(result.unmatched || []).map((u) => ({ icon: 'help', kind: 'skip', text: u.file, detail: 'best ' + u.best })),
              ...(result.errors || []).map((e) => ({ icon: 'error', kind: 'error', text: e.file, detail: e.error })),
            ],
          });
          refreshAll();
        } else {
          const errMsg = (result && result.error) || ('HTTP ' + xhr.status);
          setUploadStatus('error', 'Generated upload', 'Upload failed: ' + errMsg, 100);
          showToast('Upload failed: ' + errMsg, 'error');
        }
      } finally {
        runNextUpload();
      }
    };
    xhr.onerror = () => {
      try {
        setUploadStatus('error', 'Generated upload', 'Upload failed \u2014 network error', 100);
        showToast('Upload failed \u2014 network error', 'error');
      } finally {
        runNextUpload();
      }
    };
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
      const res = await fetch(libUrl('/api/items/' + encodeURIComponent(activeItemId) + '/extras'), {
        method: 'POST',
        body: form,
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const result = await res.json();
      const created = Number(result.created) || 0;
      const failed = (result.errors && result.errors.length) || 0;
      // Refresh the open item (extras + parsed metadata) and the gallery strip.
      const refreshed = await (await fetch(libUrl('/api/items/' + encodeURIComponent(activeItemId)))).json();
      const idx = items.findIndex((x) => x.id === refreshed.id);
      if (idx >= 0) items[idx] = refreshed;
      else items.unshift(refreshed);
      renderExtraThumbnails(refreshed);
      renderGallery();
      if (created && failed) showToast('Added ' + created + ' image' + (created === 1 ? '' : 's') + ' \u00b7 ' + failed + ' failed', 'info');
      else if (created) showToast('Added ' + created + ' image' + (created === 1 ? '' : 's'), 'success');
      else if (failed) showToast('Could not add ' + failed + ' image' + (failed === 1 ? '' : 's'), 'error');
    } catch (err) {
      console.error('Extra image upload failed:', err);
      showToast('Could not add images', 'error');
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
  detailPrevBtn.addEventListener('click', () => stepDetail(-1));
  detailNextBtn.addEventListener('click', () => stepDetail(1));
  document.addEventListener('keydown', (e) => {
    if (detailView.hidden || document.querySelector('dialog[open]')) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.key === 'ArrowLeft' && !detailPrevBtn.disabled) { e.preventDefault(); stepDetail(-1); }
    else if (e.key === 'ArrowRight' && !detailNextBtn.disabled) { e.preventDefault(); stepDetail(1); }
  });
  brandHomeBtn.addEventListener('click', () => setView('library'));

  // ---- Init ----
  try {
    const s = localStorage.getItem('promptgallery-sort');
    if (['upload', 'created', 'size', 'images'].includes(s)) sortKey = s;
    const d = localStorage.getItem('promptgallery-sort-dir');
    if (d === 'asc' || d === 'desc') sortDir = d;
    const sd = parseInt(localStorage.getItem('promptgallery-slideshow-duration'), 10);
    if (sd >= 1 && sd <= 10) {
      slideshowDuration = sd;
      slideshowDurationSelect.value = String(sd);
    }
    const pinned = localStorage.getItem('promptgallery-sidebar-pinned');
    if (pinned !== null) sidebarPinned = pinned === '1';
    localStorage.removeItem('promptgallery-pin-favs'); // removed "pin favorites" feature
    const sec = localStorage.getItem('promptgallery-section');
    if (sec === 'civiai') section = 'civiai';
  } catch (e) {}
  sortSelect.value = sortKey;
  updateSortDirBtn();
  updateSidebarPinBtn();
  applySidebar();
  updateSectionTabs();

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

  // ---- ComfyUI ----
  function comfyReady() {
    return !!(comfyState.connected && comfyState.url && comfyState.workflow);
  }

  // Generate buttons only appear when a workflow is loaded AND the server is reachable.
  function updateComfyGenerateVisibility() {
    const ready = comfyReady();
    detailGenerateBtn.hidden = !ready;
    selectGenerateBtn.hidden = !(ready && selectMode && selectedIds.size > 0);
  }

  async function refreshComfyStatus() {
    try {
      const res = await fetch('/api/comfyui/status');
      if (!res.ok) return;
      comfyState = await res.json();
      comfyUrlInput.value = comfyState.url || '';
      renderComfyStatus();
    } catch (_) { /* keep the last known state */ }
    updateComfyGenerateVisibility();
  }

  function renderComfyStatus() {
    const el = comfyStatusText;
    el.classList.remove('text-light-error', 'dark:text-dark-error');
    if (!comfyState.url) {
      el.textContent = 'No server URL set yet.';
    } else if (comfyState.connected) {
      const version = comfyState.info && comfyState.info.comfyui_version ? ' \u00b7 ComfyUI ' + comfyState.info.comfyui_version : '';
      el.textContent = 'Connected to ' + comfyState.url + version + '.';
    } else {
      el.textContent = 'Cannot reach ' + comfyState.url + (comfyState.error ? ' \u2014 ' + comfyState.error : '') + '.';
      el.classList.add('text-light-error', 'dark:text-dark-error');
    }
    comfyActiveWorkflowEl.textContent = comfyState.workflow
      ? 'Loaded workflow: ' + comfyState.workflow.name
      : 'No workflow loaded.';
  }

  async function loadComfyWorkflows() {
    try {
      const res = await fetch('/api/comfyui/workflows');
      if (!res.ok) return;
      const data = await res.json();
      comfyWorkflows = data.workflows || [];
      comfyActiveWorkflowId = data.activeWorkflowId || null;
      if (comfySelectedWorkflowId && !comfyWorkflows.some((w) => w.id === comfySelectedWorkflowId)) {
        comfySelectedWorkflowId = null;
        comfyModelEditor.hidden = true;
      }
      renderComfyWorkflows();
    } catch (err) {
      console.error('Failed to load workflows:', err);
    }
  }

  function applyComfyRowSelection(li, selected) {
    li.classList.toggle('border-light-primary', selected);
    li.classList.toggle('dark:border-dark-primary', selected);
    li.classList.toggle('border-light-outline-variant', !selected);
    li.classList.toggle('dark:border-dark-outline-variant', !selected);
  }

  function markSelectedComfyWorkflow() {
    for (const li of comfyWorkflowList.children) {
      applyComfyRowSelection(li, li.dataset.workflowId === comfySelectedWorkflowId);
    }
  }

  async function selectComfyWorkflow(wf) {
    if (comfySelectedWorkflowId === wf.id) return;
    comfySelectedWorkflowId = wf.id;
    markSelectedComfyWorkflow();
    comfyModelWorkflowName.textContent = wf.name;
    comfyModelEditor.hidden = false;
    comfyModelHint.textContent = COMFY_MODEL_NO_FIELD_HINT;
    comfyModelHint.hidden = true;
    comfyModelFields.hidden = true;
    comfyModelValue.value = '';
    comfyModelSaveBtn.disabled = true;
    try {
      const res = await fetch('/api/comfyui/workflows/' + encodeURIComponent(wf.id) + '/model');
      const data = await res.json().catch(() => ({}));
      if (comfySelectedWorkflowId !== wf.id) return; // user picked another row meanwhile
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      if (!data.field) {
        comfyModelHint.hidden = false;
        return;
      }
      comfyModelField.value = data.field;
      comfyModelValue.value = data.value || '';
      comfyModelFields.hidden = false;
      comfyModelSaveBtn.disabled = false;
    } catch (err) {
      if (comfySelectedWorkflowId !== wf.id) return;
      comfyModelHint.textContent = err.message;
      comfyModelHint.hidden = false;
    }
  }

  comfyModelSaveBtn.addEventListener('click', async () => {
    const id = comfySelectedWorkflowId;
    if (!id) return;
    const value = comfyModelValue.value.trim();
    if (!value) {
      showToast('Enter a model name', 'error');
      comfyModelValue.focus();
      return;
    }
    comfyModelSaveBtn.disabled = true;
    try {
      const res = await fetch('/api/comfyui/workflows/' + encodeURIComponent(id) + '/model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      comfyModelValue.value = data.value || value;
      showToast('Model saved \u2014 load the workflow to use it', 'success');
    } catch (err) {
      showToast('Could not save model: ' + err.message, 'error');
    } finally {
      comfyModelSaveBtn.disabled = false;
    }
  });

  function renderComfyWorkflows() {
    comfyWorkflowList.innerHTML = '';
    if (!comfyWorkflows.length) {
      const hint = document.createElement('li');
      hint.className = 'font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-gutter-sm py-gutter-xs';
      hint.textContent = 'No workflows uploaded yet.';
      comfyWorkflowList.appendChild(hint);
      return;
    }
    for (const wf of comfyWorkflows) {
      const active = wf.id === comfyActiveWorkflowId;
      const li = document.createElement('li');
      li.className = 'flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded border cursor-pointer bg-light-surface dark:bg-dark-surface';
      li.dataset.workflowId = wf.id;
      applyComfyRowSelection(li, wf.id === comfySelectedWorkflowId);
      li.addEventListener('click', () => selectComfyWorkflow(wf));

      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined text-[16px] shrink-0 ' + (active ? 'text-light-primary dark:text-dark-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = 'account_tree';
      li.appendChild(icon);

      const name = document.createElement('span');
      name.className = 'min-w-0 flex-1 truncate font-body text-body-sm text-light-on-surface dark:text-dark-on-surface';
      name.textContent = wf.name;
      li.appendChild(name);

      if (active) {
        const badge = document.createElement('span');
        badge.className = 'shrink-0 font-mono text-mono-sm text-light-primary dark:text-dark-primary';
        badge.textContent = 'Loaded';
        li.appendChild(badge);
      } else {
        const load = document.createElement('button');
        load.type = 'button';
        load.className = 'shrink-0 px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container';
        load.textContent = 'Load';
        load.addEventListener('click', (e) => { e.stopPropagation(); loadComfyWorkflow(wf); });
        li.appendChild(load);
      }

      const del = document.createElement('button');
      del.type = 'button';
      del.setAttribute('aria-label', 'Delete workflow ' + wf.name);
      del.title = 'Delete workflow';
      del.className = 'inline-flex items-center justify-center w-7 h-7 shrink-0 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error';
      const delIcon = document.createElement('span');
      delIcon.className = 'material-symbols-outlined text-[16px]';
      delIcon.setAttribute('aria-hidden', 'true');
      delIcon.textContent = 'delete';
      del.appendChild(delIcon);
      del.addEventListener('click', (e) => { e.stopPropagation(); deleteComfyWorkflow(wf); });
      li.appendChild(del);

      comfyWorkflowList.appendChild(li);
    }
  }

  async function loadComfyWorkflow(wf) {
    try {
      const res = await fetch('/api/comfyui/workflows/' + encodeURIComponent(wf.id) + '/load', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      comfyActiveWorkflowId = wf.id;
      showToast('Workflow "' + wf.name + '" loaded', 'success');
      renderComfyWorkflows();
      await refreshComfyStatus();
    } catch (err) {
      console.error('Failed to load workflow:', err);
      showToast('Could not load workflow: ' + err.message, 'error');
    }
  }

  async function deleteComfyWorkflow(wf) {
    if (!(await askConfirm('Delete workflow "' + wf.name + '"?', { title: 'Delete workflow', note: 'The JSON file is removed from the server.' }))) return;
    try {
      const res = await fetch('/api/comfyui/workflows/' + encodeURIComponent(wf.id), { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      showToast('Workflow "' + wf.name + '" deleted', 'success');
      await loadComfyWorkflows();
      await refreshComfyStatus();
    } catch (err) {
      console.error('Failed to delete workflow:', err);
      showToast('Could not delete workflow: ' + err.message, 'error');
    }
  }

  comfyTestBtn.addEventListener('click', async () => {
    comfyTestBtn.disabled = true;
    comfyStatusText.textContent = 'Testing connection\u2026';
    try {
      const res = await fetch('/api/comfyui/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: comfyUrlInput.value.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      comfyState.url = data.url;
      comfyState.connected = !!data.ok;
      comfyState.error = data.error || null;
      comfyState.info = data.info || null;
      renderComfyStatus();
      showToast(data.ok ? 'Connected to ComfyUI' : 'Cannot reach ComfyUI' + (data.error ? ': ' + data.error : ''), data.ok ? 'success' : 'error');
    } catch (err) {
      console.error('ComfyUI test failed:', err);
      showToast('Test failed: ' + err.message, 'error');
      renderComfyStatus();
    } finally {
      comfyTestBtn.disabled = false;
      updateComfyGenerateVisibility();
    }
  });

  comfyWorkflowFileBtn.addEventListener('click', () => comfyWorkflowFile.click());

  comfyWorkflowFile.addEventListener('change', () => {
    const f = comfyWorkflowFile.files && comfyWorkflowFile.files[0];
    comfyWorkflowFilename.textContent = f ? f.name : 'No file chosen';
    if (f && !comfyWorkflowName.value.trim()) {
      comfyWorkflowName.value = f.name.replace(/\.json$/i, '').slice(0, 80);
    }
  });

  comfyWorkflowUploadBtn.addEventListener('click', async () => {
    const f = comfyWorkflowFile.files && comfyWorkflowFile.files[0];
    if (!f) {
      showToast('Choose a workflow JSON file first', 'error');
      return;
    }
    const fd = new FormData();
    fd.append('name', comfyWorkflowName.value.trim());
    fd.append('workflow', f);
    comfyWorkflowUploadBtn.disabled = true;
    try {
      const res = await fetch('/api/comfyui/workflows', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      showToast('Workflow "' + data.workflow.name + '" uploaded', 'success');
      comfyWorkflowFile.value = '';
      comfyWorkflowFilename.textContent = 'No file chosen';
      comfyWorkflowName.value = '';
      await loadComfyWorkflows();
    } catch (err) {
      console.error('Workflow upload failed:', err);
      showToast('Could not upload workflow: ' + err.message, 'error');
    } finally {
      comfyWorkflowUploadBtn.disabled = false;
    }
  });

  // ---- Generation parameters (steps / CFG / sampler / seed overrides) ----
  const COMFY_PARAMS_KEY = 'promptgallery-comfy-params';

  function loadComfyParams() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(COMFY_PARAMS_KEY) || '{}') || {}; } catch (_) { saved = {}; }
    comfyParamSteps.value = saved.steps != null ? String(saved.steps) : '';
    comfyParamCfg.value = saved.cfg != null ? String(saved.cfg) : '';
    comfyParamSampler.value = saved.samplerName != null ? String(saved.samplerName) : '';
    comfyParamSeed.value = saved.seed != null ? String(saved.seed) : '-1';
  }

  function saveComfyParams() {
    try {
      localStorage.setItem(COMFY_PARAMS_KEY, JSON.stringify({
        steps: comfyParamSteps.value.trim(),
        cfg: comfyParamCfg.value.trim(),
        samplerName: comfyParamSampler.value.trim(),
        seed: comfyParamSeed.value.trim(),
      }));
    } catch (_) { /* storage blocked — params just won't persist */ }
  }

  /** Current field values as request params; empty fields stay null so the
   *  server keeps the loaded workflow's own values. */
  function readComfyParams() {
    const num = (v) => (v === '' ? null : Number(v));
    return {
      steps: num(comfyParamSteps.value.trim()),
      cfg: num(comfyParamCfg.value.trim()),
      samplerName: comfyParamSampler.value.trim() || null,
      seed: num(comfyParamSeed.value.trim()),
    };
  }

  for (const inp of [comfyParamSteps, comfyParamCfg, comfyParamSampler, comfyParamSeed]) {
    inp.addEventListener('change', saveComfyParams);
  }
  loadComfyParams();

  // ---- Generation progress banner (bottom-right card; live batch status) ----
  function hideGenStatus() {
    clearTimeout(genHideTimer);
    genHideTimer = null;
    genStatusBanner.hidden = true;
  }

  genStatusDismissBtn.addEventListener('click', () => {
    genBannerDismissed = true;
    hideGenStatus();
  });

  /**
   * Live progress for the batch we queued: how many are finished, which one
   * is running, and how many are still waiting. Called right after queueing
   * and on every queue poll, so the banner appears immediately and tracks
   * each job as it completes.
   */
  function renderGenProgress(known) {
    if (genBannerDismissed) return;
    const total = known.length;
    const done = known.filter((j) => j.status === 'done').length;
    const failed = known.filter((j) => j.status === 'error').length;
    const finished = done + failed;
    const running = known.find((j) => j.status === 'running');
    const queuedCount = known.filter((j) => j.status === 'queued').length;
    const allDone = total > 0 && finished === total;
    const pct = total > 0 ? Math.round((finished / total) * 100) : 0;

    clearTimeout(genHideTimer);
    genStatusBanner.hidden = false;
    genStatusIcon.textContent = allDone ? (failed ? 'error' : 'check_circle') : 'sync';
    genStatusIcon.classList.toggle('animate-spin', !allDone);
    genStatusTitle.textContent = 'Generating';
    // Batch counter rides right after the title at the title's weight and size.
    if (running) {
      genStatusCounter.textContent = (finished + 1) + '/' + total;
      genStatusCounter.hidden = false;
    } else {
      genStatusCounter.hidden = true;
    }
    let message;
    let messageHtml = null;
    if (running) {
      message = 'Generating ' + running.itemName;
      messageHtml = 'Generating ' + escapeHtml(running.itemName);
    } else if (allDone) {
      message = done + ' of ' + total + ' generation' + (total === 1 ? '' : 's') + ' complete' +
        (failed ? ' \u00b7 ' + failed + ' failed' : '');
    } else {
      message = finished + '/' + total + ' complete \u00b7 ' + queuedCount + ' queued';
    }
    if (messageHtml) genStatusText.innerHTML = messageHtml;
    else genStatusText.textContent = message;
    genStatusText.title = message;
    genProgressPercent.textContent = pct + '%';
    genProgressTrack.setAttribute('aria-valuenow', String(pct));
    genProgressFill.style.width = pct + '%';
    if (allDone) {
      // Linger briefly so the final state is readable, then dismiss — the
      // results toast / results window reports the outcome.
      genHideTimer = setTimeout(hideGenStatus, failed ? 6000 : 4000);
    }
  }

  function queueComfyGeneration(ids) {
    if (!ids.length) return;
    fetch('/api/comfyui/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemIds: ids, section: section, params: readComfyParams() }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
        return data;
      })
      .then((data) => {
        const jobs = data.jobs || [];
        for (const j of jobs) comfyUnreported.add(j.id);
        comfyApplied.clear();
        const queued = data.queued || 0;
        if (queued > 0) {
          // The banner is the progress notification; show it immediately
          // from the queue response instead of waiting for the first poll.
          genBannerDismissed = false;
          renderGenProgress(jobs);
        } else {
          showToast('No images could be queued for generation', 'error');
        }
        startComfyPolling();
      })
      .catch((err) => {
        console.error('Failed to queue generation:', err);
        showToast('Could not start generation: ' + err.message, 'error');
      });
  }

  detailGenerateBtn.addEventListener('click', () => {
    if (activeItemId) queueComfyGeneration([activeItemId]);
  });

  selectGenerateBtn.addEventListener('click', () => {
    queueComfyGeneration(Array.from(selectedIds));
  });

  function startComfyPolling() {
    if (comfyPollTimer) return;
    comfyPollTimer = setInterval(pollComfyQueue, 2000);
    pollComfyQueue();
  }

  function stopComfyPolling() {
    if (comfyPollTimer) {
      clearInterval(comfyPollTimer);
      comfyPollTimer = null;
    }
  }

  /**
   * A job just finished: pull fresh library data so its newly generated
   * child images appear right away (gallery card strip + the open detail
   * view's thumbnail grid), without waiting for the rest of the batch.
   */
  async function applyComfyJobResult(job) {
    try {
      await loadItems();
      renderAll();
      if (!detailView.hidden && activeItemId === job.itemId) {
        const fresh = items.find((x) => x.id === job.itemId);
        if (fresh) renderExtraThumbnails(fresh);
      }
    } catch (err) {
      console.error('Failed to refresh library after generation:', err);
    }
  }

  // Poll until every job we queued has a result AND the whole server queue
  // has drained. Each finished job is applied to the library UI as soon as
  // it lands — generated children show up one by one instead of only at
  // the end of the batch — and the batch is reported once everything is
  // done (toast for a single job, the floating results window for a batch).
  async function pollComfyQueue() {
    let jobs;
    try {
      const res = await fetch('/api/comfyui/queue');
      if (!res.ok) return;
      jobs = (await res.json()).jobs || [];
    } catch (_) {
      return; // transient network issue; try again next tick
    }
    const byId = new Map(jobs.map((j) => [j.id, j]));
    const known = Array.from(comfyUnreported).map((id) => byId.get(id)).filter(Boolean);
    if (!known.length) {
      // The server forgot these jobs (e.g. it restarted) — nothing to report.
      comfyUnreported.clear();
      comfyApplied.clear();
      hideGenStatus();
      stopComfyPolling();
      return;
    }
    for (const j of known) {
      if (j.status === 'done' && !comfyApplied.has(j.id)) {
        comfyApplied.add(j.id);
        await applyComfyJobResult(j);
      }
    }
    renderGenProgress(known);
    const queueBusy = jobs.some((j) => j.status === 'queued' || j.status === 'running');
    const allTerminal = known.every((j) => j.status === 'done' || j.status === 'error');
    if (queueBusy || !allTerminal) return;

    comfyUnreported.clear();
    comfyApplied.clear();
    stopComfyPolling();
    reportComfyBatch(known);
  }

  function reportComfyBatch(jobs) {
    const done = jobs.filter((j) => j.status === 'done');
    const failed = jobs.length - done.length;
    const imported = done.reduce((n, j) => n + (j.imported || 0), 0);
    if (jobs.length === 1) {
      const j = jobs[0];
      if (j.status === 'done') {
        showToast('Imported ' + j.imported + ' generated image' + (j.imported === 1 ? '' : 's') + ' under "' + j.itemName + '"', 'success');
      } else {
        showToast('Generation failed for "' + j.itemName + '": ' + (j.error || 'unknown error'), 'error');
      }
      return;
    }
    comfyStatCount.textContent = String(jobs.length);
    comfyStatImported.textContent = String(imported);
    comfyResultsSummary.textContent = done.length + ' completed \u00b7 ' + failed + ' failed \u00b7 ' + imported + ' image' + (imported === 1 ? '' : 's') + ' imported';
    comfyResultsList.innerHTML = '';
    for (const j of jobs) {
      const ok = j.status === 'done';
      const li = document.createElement('li');
      li.className = 'flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface';

      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined text-[18px] shrink-0 ' + (ok ? 'text-light-primary dark:text-dark-primary' : 'text-light-error dark:text-dark-error');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = ok ? 'check_circle' : 'error';
      li.appendChild(icon);

      const name = document.createElement('span');
      name.className = 'min-w-0 flex-1 truncate font-body text-body-sm text-light-on-surface dark:text-dark-on-surface';
      name.textContent = j.itemName;
      name.title = j.itemName;
      li.appendChild(name);

      const detail = document.createElement('span');
      detail.className = 'shrink-0 font-mono text-mono-sm ' + (ok ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant' : 'text-light-error dark:text-dark-error');
      detail.textContent = ok ? '+' + (j.imported || 0) + ' image' + ((j.imported || 0) === 1 ? '' : 's') : (j.error || 'failed');
      if (!ok) detail.title = j.error || '';
      li.appendChild(detail);

      comfyResultsList.appendChild(li);
    }
    if (typeof comfyResultsModal.showModal === 'function') comfyResultsModal.showModal();
    else comfyResultsModal.setAttribute('open', '');
  }

  comfyResultsCloseBtn.addEventListener('click', () => {
    if (typeof comfyResultsModal.close === 'function') comfyResultsModal.close();
  });
  comfyResultsDoneBtn.addEventListener('click', () => {
    if (typeof comfyResultsModal.close === 'function') comfyResultsModal.close();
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
      refreshComfyStatus();
    } else if (status && status.hasUsers) {
      showAuthForm('login');
    } else {
      showAuthForm('setup');
    }
  }

  bootAuth();
  // Keep the generate-button visibility in sync if ComfyUI connects/disconnects
  // or a workflow gets loaded from another tab.
  setInterval(refreshComfyStatus, 15000);
})();