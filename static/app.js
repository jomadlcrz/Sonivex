(() => {
  const el = {
    banner: document.getElementById("status-banner"),
    bannerText: document.getElementById("status-banner-text"),
    engineDot: document.getElementById("engine-status-dot"),
    settingsEngineInfo: document.getElementById("settings-engine-info"),
    settingsLanUrl: document.getElementById("settings-lan-url"),
    copyLanUrlBtn: document.getElementById("copy-lan-url-btn"),
    updateYtdlpBtn: document.getElementById("update-ytdlp-btn"),

    brandHome: document.getElementById("brand-home"),
    tabButtons: document.querySelectorAll(".tab-btn"),
    tabQueueBadge: document.getElementById("tab-queue-badge"),
    viewWorkspace: document.getElementById("view-workspace"),
    viewSettings: document.getElementById("view-settings"),
    paneConvert: document.getElementById("pane-convert"),
    paneAi: document.getElementById("pane-ai"),

    toggleOptionsBtn: document.getElementById("toggle-options-btn"),
    optionsDrawer: document.getElementById("converter-options-drawer"),
    optionsActiveBadge: document.getElementById("options-active-badge"),

    themeToggleBtn: document.getElementById("theme-toggle-btn"),
    themeIconMoon: document.getElementById("theme-icon-moon"),
    themeIconSun: document.getElementById("theme-icon-sun"),
    settingsFolder: document.getElementById("settings-folder"),
    browseFolderBtn: document.getElementById("browse-folder-btn"),
    settingsBackupFolder: document.getElementById("settings-backup-folder"),
    browseBackupBtn: document.getElementById("browse-backup-btn"),
    settingsCleanTitles: document.getElementById("settings-clean-titles"),
    settingsDvdSafe: document.getElementById("settings-dvd-safe"),
    settingsSponsorblock: document.getElementById("settings-sponsorblock"),
    settingsNormalize: document.getElementById("settings-normalize"),
    settingsSkipDuplicates: document.getElementById("settings-skip-duplicates"),
    settingsCookies: document.getElementById("settings-cookies"),
    settingsArchiveCount: document.getElementById("settings-archive-count"),
    clearArchiveBtn: document.getElementById("clear-archive-btn"),
    settingsAiProvider: document.getElementById("settings-ai-provider"),
    settingsAiModel: document.getElementById("settings-ai-model"),
    settingsAiKeyWrap: document.getElementById("settings-ai-key-wrap"),
    settingsAiKey: document.getElementById("settings-ai-key"),
    settingsAiKeyStatus: document.getElementById("settings-ai-key-status"),
    settingsOllamaUrlWrap: document.getElementById("settings-ollama-url-wrap"),
    settingsOllamaUrl: document.getElementById("settings-ollama-url"),
    backupLibraryBtn: document.getElementById("backup-library-btn"),
    shutdownServerBtn: document.getElementById("shutdown-server-btn"),
    resetFolderBtn: document.getElementById("reset-folder-btn"),
    saveSettingsBtn: document.getElementById("save-settings-btn"),
    usbDriveSelect: document.getElementById("usb-drive-select"),
    refreshUsbBtn: document.getElementById("refresh-usb-btn"),
    syncUsbBtn: document.getElementById("sync-usb-btn"),
    ejectUsbBtn: document.getElementById("eject-usb-btn"),
    usbSyncStatus: document.getElementById("usb-sync-status"),
    reencodeLibraryBtn: document.getElementById("reencode-library-btn"),
    reencodeStatusText: document.getElementById("reencode-status-text"),

    aiForm: document.getElementById("ai-form"),
    aiPrompt: document.getElementById("ai-prompt"),
    aiRunBtn: document.getElementById("ai-run-btn"),
    aiClearBtn: document.getElementById("ai-clear-btn"),
    aiSetupBtn: document.getElementById("ai-setup-btn"),
    aiChips: document.getElementById("ai-chips"),
    aiResponse: document.getElementById("ai-response"),
    aiChatThread: document.getElementById("ai-chat-thread"),

    form: document.getElementById("convert-form"),
    singleRow: document.getElementById("single-input-row"),
    batchRow: document.getElementById("batch-input-row"),
    urlInput: document.getElementById("youtube-url"),
    batchInput: document.getElementById("batch-urls"),
    batchCount: document.getElementById("batch-count"),
    pasteBtn: document.getElementById("paste-btn"),
    convertBtn: document.getElementById("convert-btn"),
    batchConvertBtn: document.getElementById("batch-convert-btn"),

    previewCard: document.getElementById("preview-card"),
    previewThumb: document.getElementById("preview-thumb"),
    previewTitle: document.getElementById("preview-title"),
    previewMeta: document.getElementById("preview-meta"),
    previewClose: document.getElementById("preview-close"),

    searchWrap: document.getElementById("search-results-wrap"),
    searchLabel: document.getElementById("search-results-label"),
    searchList: document.getElementById("search-results-list"),
    searchCloseBtn: document.getElementById("search-close-btn"),

    formatSelector: document.getElementById("format-selector"),
    bitrateGroup: document.getElementById("bitrate-group"),
    bitrateSelector: document.getElementById("bitrate-selector"),
    optBatch: document.getElementById("opt-batch"),
    optPlaylist: document.getElementById("opt-playlist"),
    optTrim: document.getElementById("opt-trim"),
    chipThumbnail: document.getElementById("chip-thumbnail"),
    optThumbnail: document.getElementById("opt-thumbnail"),
    optMetadata: document.getElementById("opt-metadata"),
    trimRow: document.getElementById("trim-row"),
    trimStart: document.getElementById("trim-start"),
    trimEnd: document.getElementById("trim-end"),
    trimClearBtn: document.getElementById("trim-clear-btn"),
    trimVisualWrap: document.getElementById("trim-visual-wrap"),
    trimRangeStart: document.getElementById("trim-range-start"),
    trimRangeEnd: document.getElementById("trim-range-end"),
    trimSliderFill: document.getElementById("trim-slider-fill"),
    trimDurationLabel: document.getElementById("trim-duration-label"),
    trimPreviewBtn: document.getElementById("trim-preview-btn"),
    formError: document.getElementById("form-error"),

    queueSection: document.getElementById("queue-section"),
    queueSummary: document.getElementById("queue-summary"),
    queueList: document.getElementById("queue-list"),
    clearQueueBtn: document.getElementById("clear-queue-btn"),

    libraryList: document.getElementById("library-list"),
    librarySummary: document.getElementById("library-summary"),
    librarySearchWrap: document.getElementById("library-search-wrap"),
    librarySearch: document.getElementById("library-search"),
    sortLibraryBtn: document.getElementById("sort-library-btn"),
    selectModeBtn: document.getElementById("select-mode-btn"),
    bulkActionsBar: document.getElementById("bulk-actions-bar"),
    bulkSelectAllBtn: document.getElementById("bulk-select-all-btn"),
    bulkCountLabel: document.getElementById("bulk-count-label"),
    bulkMoveBtn: document.getElementById("bulk-move-btn"),
    bulkZipBtn: document.getElementById("bulk-zip-btn"),
    bulkDeleteBtn: document.getElementById("bulk-delete-btn"),
    bulkMoveRow: document.getElementById("bulk-move-row"),
    bulkMoveInput: document.getElementById("bulk-move-input"),
    bulkMoveApplyBtn: document.getElementById("bulk-move-apply-btn"),
    bulkMoveCancelBtn: document.getElementById("bulk-move-cancel-btn"),
    libraryFolders: document.getElementById("library-folders"),
    filterCorruptedBtn: document.getElementById("filter-corrupted-btn"),
    corruptedActionsBar: document.getElementById("corrupted-actions-bar"),
    deleteAllCorruptedBtn: document.getElementById("delete-all-corrupted-btn"),
    downloadZipBtn: document.getElementById("download-zip-btn"),
    openFolderBtn: document.getElementById("open-folder-btn"),
    libraryPlayerBar: document.getElementById("library-player-bar"),
    libraryPlayerThumb: document.getElementById("library-player-thumb"),
    playerMetaJump: document.getElementById("player-meta-jump"),
    libraryPlayerTitle: document.getElementById("library-player-title"),
    libraryPlayerClose: document.getElementById("library-player-close"),
    playerShuffleBtn: document.getElementById("player-shuffle-btn"),
    playerPrevBtn: document.getElementById("player-prev-btn"),
    playerPlayBtn: document.getElementById("player-play-btn"),
    playerNextBtn: document.getElementById("player-next-btn"),
    playerRepeatBtn: document.getElementById("player-repeat-btn"),
    playerSeek: document.getElementById("player-seek"),
    playerCurrentTime: document.getElementById("player-current-time"),
    playerDuration: document.getElementById("player-duration"),
    playerMuteBtn: document.getElementById("player-mute-btn"),
    playerVolume: document.getElementById("player-volume"),
    playerLyricsBtn: document.getElementById("player-lyrics-btn"),
    sheetLyricsCard: document.getElementById("sheet-lyrics-card"),
    sheetLyricsBody: document.getElementById("sheet-lyrics-body"),
    sheetLyricsSyncPill: document.getElementById("sheet-lyrics-sync-pill"),
    sheetLyricsExpandBtn: document.getElementById("sheet-lyrics-expand-btn"),
    lyricsMobileCloseBtn: document.getElementById("lyrics-mobile-close-btn"),
    lyricsMobilePlayBtn: document.getElementById("lyrics-mobile-play-btn"),
    lyricsMobileSeek: document.getElementById("lyrics-mobile-seek"),
    lyricsMobileCurrentTime: document.getElementById("lyrics-mobile-current-time"),
    lyricsMobileDuration: document.getElementById("lyrics-mobile-duration"),
    lyricsModal: document.getElementById("lyrics-modal"),
    lyricsModalTitle: document.getElementById("lyrics-modal-title"),
    lyricsModalSub: document.getElementById("lyrics-modal-sub"),
    lyricsRefreshBtn: document.getElementById("lyrics-refresh-btn"),
    lyricsSyncPill: document.getElementById("lyrics-sync-pill"),
    lyricsBody: document.getElementById("lyrics-body"),
    stickyMiniProgressFill: document.getElementById("sticky-mini-progress-fill"),
    mobilePlayerSheet: document.getElementById("mobile-player-sheet"),
    sheetCollapseBtn: document.getElementById("sheet-collapse-btn"),
    sheetCloseBtn: document.getElementById("sheet-close-btn"),
    sheetCoverImg: document.getElementById("sheet-cover-img"),
    sheetCoverFallback: document.getElementById("sheet-cover-fallback"),
    sheetTitle: document.getElementById("sheet-title"),
    sheetSub: document.getElementById("sheet-sub"),
    sheetSeek: document.getElementById("sheet-seek"),
    sheetCurrentTime: document.getElementById("sheet-current-time"),
    sheetDuration: document.getElementById("sheet-duration"),
    sheetShuffleBtn: document.getElementById("sheet-shuffle-btn"),
    sheetPrevBtn: document.getElementById("sheet-prev-btn"),
    sheetPlayBtn: document.getElementById("sheet-play-btn"),
    sheetNextBtn: document.getElementById("sheet-next-btn"),
    sheetRepeatBtn: document.getElementById("sheet-repeat-btn"),
    libraryAudio: document.getElementById("library-audio"),

    bookmarkletLink: document.getElementById("bookmarklet-link"),
    shortcutsModal: document.getElementById("shortcuts-modal"),
    shortcutsModalClose: document.getElementById("shortcuts-modal-close"),
    unsavedModal: document.getElementById("unsaved-modal"),
    unsavedModalClose: document.getElementById("unsaved-modal-close"),
    unsavedDiscardBtn: document.getElementById("unsaved-discard-btn"),
    unsavedSaveBtn: document.getElementById("unsaved-save-btn"),
    confirmModal: document.getElementById("confirm-modal"),
    confirmModalTitle: document.getElementById("confirm-modal-title"),
    confirmModalDesc: document.getElementById("confirm-modal-desc"),
    confirmModalClose: document.getElementById("confirm-modal-close"),
    confirmCancelBtn: document.getElementById("confirm-cancel-btn"),
    confirmOkBtn: document.getElementById("confirm-ok-btn"),
    toastContainer: document.getElementById("toast-container"),
  };

  const DEFAULT_TITLE = "Sonivex — Local YouTube to Audio";
  let engineReady = false;
  let selectedBitrate = localStorage.getItem("sonivex_bitrate") || "320";
  let selectedFormat = localStorage.getItem("sonivex_format") || "mp3";
  let currentlyPlayingFile = null;
  let playRequestToken = 0;
  let knownCompletedIds = new Set();
  let knownErrorIds = new Set();
  let queueInitialized = false;
  let queueEventSource = null;
  let allLibraryFiles = [];
  let libraryFoldersList = [];
  let selectedFolder = ""; // "" = All, "__root__" = Root only, else subfolder name
  let librarySort = localStorage.getItem("sonivex_sort") || "newest"; // "newest" | "az"
  let selectMode = false;
  let selectedTrackFiles = new Set();
  let lastRenderedLibraryFiles = [];
  let aiChatHistory = []; // [{ role: "user"|"assistant", text, steps? }]
  let lastSearchResults = [];
  let diskFreeBytes = 0;
  let driveLabel = "";
  let corruptedOnlyFilter = false;
  let previewDebounce = null;
  let lastPreviewedUrl = "";
  let currentPreviewData = null;
  let trimPreviewEndSec = null;
  let shuffleEnabled = localStorage.getItem("sonivex_shuffle") === "1";
  let repeatMode = localStorage.getItem("sonivex_repeat") || "off"; // "off" | "all" | "one"
  let defaultOutputDir = "";
  let savedSettingsSnapshot = "";
  let pendingTabAfterUnsaved = null;
  let reencodePollTimer = null;
  let lastTrackRestored = false;
  let lastSavedTimeTick = 0;

  if (localStorage.getItem("sonivex_thumbnail") === "0") el.optThumbnail.checked = false;
  if (localStorage.getItem("sonivex_metadata") === "0") el.optMetadata.checked = false;

  // Build live bookmarklet matching current host/port
  const origin = window.location.origin;
  el.bookmarkletLink.href = `javascript:(()=>{window.open('${origin}/?auto=1&url='+encodeURIComponent(location.href),'_blank')})();`;
  el.bookmarkletLink.addEventListener("click", (e) => {
    e.preventDefault();
    showToast("Drag this button up to your browser's bookmarks bar", "info", 3500);
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderInlineMarkdown(line) {
    let out = escapeHtml(line);
    // Inline code
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    // Links [label](https://...)
    out = out.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    // Bold **text** or __text__
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    // Italic *text*
    out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
    return out;
  }

  function renderMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let listType = null; // "ul" | "ol" | null

    const closeList = () => {
      if (listType) {
        html.push(`</${listType}>`);
        listType = null;
      }
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        closeList();
        continue;
      }

      const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (headingMatch) {
        closeList();
        const level = Math.min(4, headingMatch[1].length + 2);
        html.push(`<h${level}>${renderInlineMarkdown(headingMatch[2])}</h${level}>`);
        continue;
      }

      const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (listType !== "ul") {
          closeList();
          listType = "ul";
          html.push("<ul>");
        }
        html.push(`<li>${renderInlineMarkdown(ulMatch[1])}</li>`);
        continue;
      }

      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        if (listType !== "ol") {
          closeList();
          listType = "ol";
          html.push("<ol>");
        }
        html.push(`<li>${renderInlineMarkdown(olMatch[1])}</li>`);
        continue;
      }

      closeList();
      html.push(`<p>${renderInlineMarkdown(trimmed)}</p>`);
    }

    closeList();
    return html.join("");
  }

  function showToast(message, type = "info", duration = 3200) {
    const toast = document.createElement("div");
    toast.className = `toast is-${type}`;
    const text = document.createElement("span");
    text.className = "toast-text";
    text.textContent = message;
    toast.append(text);
    el.toastContainer.append(toast);

    requestAnimationFrame(() => toast.classList.add("is-visible"));

    setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    let val = bytes;
    let i = 0;
    while (val >= 1024 && i < units.length - 1) {
      val /= 1024;
      i += 1;
    }
    return i === 0 ? `${Math.round(val)} ${units[i]}` : `${val.toFixed(1)} ${units[i]}`;
  }

  function formatDuration(seconds) {
    if (!seconds || seconds <= 0) return "";
    const total = Math.round(seconds);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function isYouTubeUrl(value) {
    try {
      const parsed = new URL(value.trim());
      const host = parsed.hostname.toLowerCase();
      return (
        (parsed.protocol === "http:" || parsed.protocol === "https:") &&
        (host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com"))
      );
    } catch {
      return false;
    }
  }

  function setError(message) {
    if (!message) {
      el.formError.textContent = "";
      el.formError.classList.add("hidden");
      return;
    }
    el.formError.textContent = message;
    el.formError.classList.remove("hidden");
  }

  function applyFormat(fmt) {
    selectedFormat = fmt;
    localStorage.setItem("sonivex_format", fmt);
    el.formatSelector.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.format === fmt);
    });
    const isWav = fmt === "wav";
    el.bitrateGroup.classList.toggle("is-disabled", isWav);
    el.chipThumbnail.classList.toggle("is-disabled", isWav);
  }

  function applyBitrate(bitrate) {
    selectedBitrate = bitrate;
    localStorage.setItem("sonivex_bitrate", bitrate);
    el.bitrateSelector.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.bitrate === bitrate);
    });
  }

  function updatePrimaryButtonLabel() {
    const val = el.urlInput.value.trim();
    if (!val || isYouTubeUrl(val)) {
      el.convertBtn.textContent = "Convert";
    } else {
      el.convertBtn.textContent = "Search";
    }
  }

  function updateBatchCount() {
    const lines = el.batchInput.value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    el.batchCount.textContent = `${lines.length} ${lines.length === 1 ? "link" : "links"}`;
  }

  function hidePreview() {
    el.previewCard.classList.add("hidden");
    lastPreviewedUrl = "";
    currentPreviewData = null;
    if (el.trimVisualWrap) el.trimVisualWrap.classList.add("hidden");
  }

  function hideSearchResults() {
    el.searchWrap.classList.add("hidden");
    el.searchList.innerHTML = "";
  }

  async function fetchPreview(url) {
    if (!isYouTubeUrl(url) || url === lastPreviewedUrl) return;
    lastPreviewedUrl = url;
    try {
      const res = await fetch(`/api/preview?url=${encodeURIComponent(url)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (el.urlInput.value.trim() !== url) return;

      el.previewThumb.src = data.thumbnail || "";
      el.previewTitle.textContent = data.title || "YouTube Video";
      const metaParts = [];
      if (data.channel) metaParts.push(data.channel);
      if (data.is_playlist) {
        metaParts.push(`Playlist · ${data.playlist_count} videos`);
      } else if (data.duration) {
        metaParts.push(formatDuration(data.duration));
      }
      el.previewMeta.textContent = metaParts.join("  •  ");
      el.previewCard.classList.remove("hidden");
      currentPreviewData = data;
      syncVisualTrimFromPreview();
    } catch {
      // Ignore transient preview errors
    }
  }

  function schedulePreviewCheck() {
    updatePrimaryButtonLabel();
    const val = el.urlInput.value.trim();
    clearTimeout(previewDebounce);
    if (!isYouTubeUrl(val)) {
      hidePreview();
      return;
    }
    hideSearchResults();
    previewDebounce = setTimeout(() => fetchPreview(val), 350);
  }

  async function runSearch(query) {
    setError("");
    hidePreview();
    el.convertBtn.disabled = true;
    el.convertBtn.textContent = "Searching...";

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=5`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Search failed.");

      const results = data.results || [];
      lastSearchResults = results;
      el.searchLabel.textContent = `Top results for "${query}"`;
      el.searchList.innerHTML = "";

      if (results.length === 0) {
        el.searchList.innerHTML =
          '<div class="search-item"><div class="search-meta">No YouTube videos found.</div></div>';
      } else {
        results.forEach((item) => {
          const row = document.createElement("div");
          row.className = "search-item";
          const previewKey = `stream:${item.url}`;
          row.dataset.streamKey = previewKey;

          const playBtn = document.createElement("button");
          playBtn.type = "button";
          playBtn.className = "play-btn";
          playBtn.title = "Preview audio before downloading";
          playBtn.setAttribute("aria-label", `Preview ${item.title}`);
          playBtn.innerHTML =
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
          playBtn.addEventListener("click", () => {
            playLibraryFile({
              filename: previewKey,
              title: `Preview: ${item.title}`,
              url: `/api/stream?url=${encodeURIComponent(item.url)}`,
              cover_url: item.thumbnail || "",
              isStream: true,
            });
          });

          const thumb = document.createElement("img");
          thumb.className = "search-thumb";
          thumb.src = item.thumbnail || "";
          thumb.alt = "";

          const info = document.createElement("div");
          info.className = "search-info";

          const title = document.createElement("div");
          title.className = "search-title";
          title.textContent = item.title;
          title.title = item.title;

          const meta = document.createElement("div");
          meta.className = "search-meta";
          const parts = [];
          if (item.channel) parts.push(item.channel);
          if (item.duration) parts.push(formatDuration(item.duration));
          meta.textContent = parts.join("  •  ");

          info.append(title, meta);

          const actions = document.createElement("div");
          actions.className = "search-actions";

          const selectBtn = document.createElement("button");
          selectBtn.type = "button";
          selectBtn.className = "btn btn-secondary btn-sm";
          selectBtn.textContent = "Select";
          selectBtn.title = "Load link into box (useful for Trimming)";
          selectBtn.addEventListener("click", () => {
            el.urlInput.value = item.url;
            hideSearchResults();
            updatePrimaryButtonLabel();
            fetchPreview(item.url);
            el.urlInput.focus();
          });

          const queueBtn = document.createElement("button");
          queueBtn.type = "button";
          queueBtn.className = "btn btn-primary btn-sm";
          queueBtn.textContent = "Queue";
          queueBtn.addEventListener("click", async () => {
            queueBtn.disabled = true;
            queueBtn.textContent = "Added ✓";
            await enqueueUrls([item.url]);
            setTimeout(() => {
              queueBtn.disabled = false;
              queueBtn.textContent = "Queue";
            }, 900);
          });

          const thumbWrap = document.createElement("div");
          thumbWrap.className = "search-thumb-wrap";
          playBtn.classList.add("on-cover");
          thumbWrap.append(thumb, playBtn);

          actions.append(selectBtn, queueBtn);
          row.append(thumbWrap, info, actions);
          el.searchList.append(row);
        });
      }

      el.searchWrap.classList.remove("hidden");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Search failed.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      el.convertBtn.disabled = false;
      updatePrimaryButtonLabel();
    }
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem("sonivex_theme", isDark ? "dark" : "light");
    el.themeIconMoon.classList.toggle("hidden", isDark);
    el.themeIconSun.classList.toggle("hidden", !isDark);
  }

  function getSettingsFormSnapshot() {
    return JSON.stringify({
      output_dir: el.settingsFolder.value.trim(),
      backup_dir: el.settingsBackupFolder.value.trim(),
      clean_titles: el.settingsCleanTitles.checked,
      dvd_safe_names: el.settingsDvdSafe.checked,
      sponsorblock_music: el.settingsSponsorblock.checked,
      normalize_audio: el.settingsNormalize.checked,
      skip_duplicates: el.settingsSkipDuplicates.checked,
      cookies_browser: el.settingsCookies.value,
      ai_provider: el.settingsAiProvider.value,
      ai_model: el.settingsAiModel.value.trim(),
      ai_ollama_url: el.settingsOllamaUrl.value.trim(),
      ai_api_key: el.settingsAiKey.value.trim(),
    });
  }

  function isSettingsDirty() {
    if (!savedSettingsSnapshot) return false;
    return getSettingsFormSnapshot() !== savedSettingsSnapshot;
  }

  function syncSaveSettingsBtnLabel() {
    if (!el.saveSettingsBtn) return;
    el.saveSettingsBtn.textContent = isSettingsDirty() ? "Save Settings •" : "Save Settings";
  }

  const overlayStack = [];
  let topModalZ = 1320;

  function getOverlayNodeById(id) {
    if (id === "confirm") return el.confirmModal;
    if (id === "unsaved") return el.unsavedModal;
    if (id === "shortcuts") return el.shortcutsModal;
    if (id === "lyrics") return el.lyricsModal;
    if (id === "sheet") return el.mobilePlayerSheet;
    return null;
  }

  function trackOverlayOpen(id, open) {
    const idx = overlayStack.indexOf(id);
    if (idx !== -1) overlayStack.splice(idx, 1);
    const node = getOverlayNodeById(id);
    const isDynamicModal = id === "confirm" || id === "unsaved" || id === "shortcuts";
    if (open) {
      overlayStack.push(id);
      if (isDynamicModal && node) {
        topModalZ += 1;
        node.style.zIndex = String(topModalZ);
      }
    } else if (isDynamicModal && node) {
      node.style.zIndex = "";
      if (overlayStack.length === 0) topModalZ = 1320;
    }
  }

  function syncBodyModalOpen() {
    const anyOpen = [
      el.shortcutsModal,
      el.unsavedModal,
      el.confirmModal,
      el.mobilePlayerSheet,
      el.lyricsModal,
    ].some((node) => node && !node.classList.contains("hidden"));
    document.body.classList.toggle("modal-open", anyOpen);
    document.documentElement.classList.toggle("modal-open", anyOpen);
  }

  function setUnsavedModalOpen(open) {
    if (!el.unsavedModal) return;
    el.unsavedModal.classList.toggle("hidden", !open);
    trackOverlayOpen("unsaved", open);
    syncBodyModalOpen();
    if (!open) pendingTabAfterUnsaved = null;
  }

  function syncAiProviderFields() {
    const isOllama = el.settingsAiProvider.value === "ollama";
    el.settingsAiKeyWrap.classList.toggle("hidden", isOllama);
    el.settingsOllamaUrlWrap.classList.toggle("hidden", !isOllama);
    el.settingsAiModel.placeholder = isOllama ? "llama3.2" : "gemini-2.5-flash";
  }

  async function loadSettings() {
    try {
      const res = await fetch("/api/settings");
      if (!res.ok) return;
      const data = await res.json();
      el.settingsFolder.value = data.output_dir || "";
      defaultOutputDir = data.default_dir || "";
      el.settingsBackupFolder.value = data.backup_dir || "";
      el.settingsCleanTitles.checked = Boolean(data.clean_titles);
      el.settingsDvdSafe.checked = Boolean(data.dvd_safe_names);
      const sbAvail = data.sponsorblock_available !== false;
      el.settingsSponsorblock.checked = sbAvail && Boolean(data.sponsorblock_music);
      el.settingsSponsorblock.disabled = !sbAvail;
      const sbChip = el.settingsSponsorblock.closest(".toggle-chip");
      if (sbChip) {
        sbChip.classList.toggle("is-disabled", !sbAvail);
        sbChip.title = sbAvail
          ? "Automatically skip non-music intros, outros, and talking"
          : "Requires full FFmpeg + ffprobe installed on system PATH (bundled FFmpeg does not include ffprobe)";
      }
      el.settingsNormalize.checked = Boolean(data.normalize_audio);
      el.settingsSkipDuplicates.checked = Boolean(data.skip_duplicates);
      el.settingsCookies.value = data.cookies_browser || "";
      const count = data.archive_count || 0;
      el.settingsArchiveCount.textContent = `${count} ${count === 1 ? "track" : "tracks"} in archive`;

      el.settingsAiProvider.value = data.ai_provider || "gemini";
      el.settingsAiModel.value = data.ai_model || "gemini-2.5-flash";
      el.settingsOllamaUrl.value = data.ai_ollama_url || "http://127.0.0.1:11434";
      el.settingsAiKey.value = "";
      el.settingsAiKeyStatus.textContent = data.ai_has_key ? "(saved)" : "(not set)";
      syncAiProviderFields();
      savedSettingsSnapshot = getSettingsFormSnapshot();
      syncSaveSettingsBtnLabel();
    } catch {
      // Ignore
    }
  }

  let pendingConfirmResolve = null;

  function closeConfirmModal(result = false) {
    if (!el.confirmModal) return;
    el.confirmModal.classList.add("hidden");
    trackOverlayOpen("confirm", false);
    syncBodyModalOpen();
    const resolver = pendingConfirmResolve;
    pendingConfirmResolve = null;
    if (resolver) resolver(Boolean(result));
  }

  function showConfirmModal({
    title = "Confirm Action",
    message = "",
    confirmText = "Confirm",
    cancelText = "Cancel",
    danger = false,
  } = {}) {
    if (!el.confirmModal) return Promise.resolve(window.confirm(message || title));
    if (pendingConfirmResolve) closeConfirmModal(false);
    el.confirmModalTitle.textContent = title;
    el.confirmModalDesc.textContent = message;
    el.confirmCancelBtn.textContent = cancelText;
    el.confirmOkBtn.textContent = confirmText;
    el.confirmOkBtn.classList.toggle("btn-danger-ghost", Boolean(danger));
    el.confirmOkBtn.classList.toggle("btn-primary", !danger);
    el.confirmModal.classList.remove("hidden");
    trackOverlayOpen("confirm", true);
    syncBodyModalOpen();
    el.confirmOkBtn.focus();
    return new Promise((resolve) => {
      pendingConfirmResolve = resolve;
    });
  }

  if (el.confirmModalClose) {
    el.confirmModalClose.addEventListener("click", () => closeConfirmModal(false));
  }
  if (el.confirmCancelBtn) {
    el.confirmCancelBtn.addEventListener("click", () => closeConfirmModal(false));
  }
  if (el.confirmOkBtn) {
    el.confirmOkBtn.addEventListener("click", () => closeConfirmModal(true));
  }
  if (el.confirmModal) {
    el.confirmModal.addEventListener("click", (e) => {
      if (e.target === el.confirmModal) closeConfirmModal(false);
    });
  }

  async function saveSettings() {
    const nextFolder = el.settingsFolder.value.trim();
    const prevFolder = savedSettingsSnapshot ? savedSettingsSnapshot.output_dir : "";
    if (savedSettingsSnapshot && nextFolder !== prevFolder) {
      const targetLabel = nextFolder || "default downloads folder";
      const ok = await showConfirmModal({
        title: "Switch Output Folder?",
        message: `Your Saved Audio library and new downloads will point to ${targetLabel}.`,
        confirmText: "Switch Folder",
      });
      if (!ok) return false;
    }
    el.saveSettingsBtn.disabled = true;
    try {
      const payload = {
        output_dir: el.settingsFolder.value.trim(),
        backup_dir: el.settingsBackupFolder.value.trim(),
        clean_titles: el.settingsCleanTitles.checked,
        dvd_safe_names: el.settingsDvdSafe.checked,
        sponsorblock_music: el.settingsSponsorblock.checked,
        normalize_audio: el.settingsNormalize.checked,
        skip_duplicates: el.settingsSkipDuplicates.checked,
        cookies_browser: el.settingsCookies.value,
        ai_provider: el.settingsAiProvider.value,
        ai_model: el.settingsAiModel.value.trim(),
        ai_ollama_url: el.settingsOllamaUrl.value.trim(),
      };
      if (el.settingsAiKey.value.trim()) {
        payload.ai_api_key = el.settingsAiKey.value.trim();
      }
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Could not save settings.");
      el.settingsFolder.value = data.output_dir || "";
      el.settingsBackupFolder.value = data.backup_dir || "";
      el.settingsAiKey.value = "";
      el.settingsAiKeyStatus.textContent = data.ai_has_key ? "(saved)" : "(not set)";
      const count = data.archive_count || 0;
      el.settingsArchiveCount.textContent = `${count} ${count === 1 ? "track" : "tracks"} in archive`;
      savedSettingsSnapshot = getSettingsFormSnapshot();
      syncSaveSettingsBtnLabel();
      showToast("Settings saved", "success");
      loadLibrary();
      checkHealth();
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save settings.", "error", 4000);
      return false;
    } finally {
      el.saveSettingsBtn.disabled = false;
    }
  }

  function renderAiChatThread(pendingText = "") {
    if (aiChatHistory.length === 0 && !pendingText) {
      el.aiResponse.classList.add("hidden");
      el.aiClearBtn.classList.add("hidden");
      el.aiChatThread.innerHTML = "";
      return;
    }

    el.aiResponse.classList.remove("hidden");
    el.aiClearBtn.classList.toggle("hidden", aiChatHistory.length === 0);
    el.aiChatThread.innerHTML = "";

    aiChatHistory.forEach((turn) => {
      if (turn.role === "user") {
        const bubble = document.createElement("div");
        bubble.className = "ai-turn-user";
        bubble.textContent = turn.text;
        el.aiChatThread.append(bubble);
      } else {
        const card = document.createElement("div");
        card.className = "ai-turn-assistant";
        const body = document.createElement("div");
        body.className = "ai-reply-text";
        body.innerHTML = renderMarkdown(turn.text);
        card.append(body);
        if (turn.steps && turn.steps.length > 0) {
          const ul = document.createElement("ul");
          ul.className = "ai-steps-list";
          turn.steps.forEach((step) => {
            const li = document.createElement("li");
            li.textContent = step;
            ul.append(li);
          });
          card.append(ul);
        }
        el.aiChatThread.append(card);
      }
    });

    if (pendingText) {
      const card = document.createElement("div");
      card.className = "ai-turn-assistant";
      card.textContent = pendingText;
      el.aiChatThread.append(card);
    }

    el.aiResponse.scrollTop = el.aiResponse.scrollHeight;
  }

  async function handleAiSubmit(event) {
    event.preventDefault();
    const prompt = el.aiPrompt.value.trim();
    if (!prompt) {
      el.aiPrompt.focus();
      return;
    }

    const priorHistory = aiChatHistory.slice(-10).map((t) => ({ role: t.role, text: t.text }));
    aiChatHistory.push({ role: "user", text: prompt });
    el.aiPrompt.value = "";
    renderAiChatThread("AI DJ is searching and planning...");

    el.aiRunBtn.disabled = true;
    el.aiRunBtn.textContent = "Working...";

    try {
      const res = await fetch("/api/ai/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          history: priorHistory,
          bitrate: selectedBitrate,
          audio_format: selectedFormat,
          embed_metadata: el.optMetadata.checked,
          embed_thumbnail: el.optThumbnail.checked,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "AI DJ request failed.");
      }

      aiChatHistory.push({
        role: "assistant",
        text: data.reply || "Done.",
        steps: data.steps || [],
      });
      renderAiChatThread();

      if (data.queued_count > 0) {
        showToast(
          `AI DJ queued ${data.queued_count} ${data.queued_count === 1 ? "track" : "tracks"}`,
          "success",
          3500
        );
        fetch("/api/queue")
          .then((r) => (r.ok ? r.json() : null))
          .then((q) => {
            if (q) renderQueue(q);
          })
          .catch(() => {});
      }
      if (data.modified_library) {
        loadLibrary();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AI DJ request failed.";
      aiChatHistory.push({ role: "assistant", text: `**Error:** ${msg}`, steps: [] });
      renderAiChatThread();
      showToast(msg, "error", 4500);
    } finally {
      el.aiRunBtn.disabled = false;
      el.aiRunBtn.textContent = "Ask AI";
      el.aiPrompt.focus();
    }
  }

  function switchTab(tabName, forceLeave = false) {
    const target = ["convert", "ai", "settings"].includes(tabName) ? tabName : "convert";
    const currentlyInSettings = !el.viewSettings.classList.contains("hidden");
    if (!forceLeave && currentlyInSettings && target !== "settings" && isSettingsDirty()) {
      pendingTabAfterUnsaved = target;
      setUnsavedModalOpen(true);
      return;
    }
    if (el.lyricsModal && !el.lyricsModal.classList.contains("hidden")) {
      setLyricsModalOpen(false);
    }
    el.tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === target;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    const isSettings = target === "settings";
    el.viewWorkspace.classList.toggle("hidden", isSettings);
    el.viewSettings.classList.toggle("hidden", !isSettings);

    if (!isSettings) {
      el.paneConvert.classList.toggle("hidden", target !== "convert");
      el.paneAi.classList.toggle("hidden", target !== "ai");
      if (target === "convert") {
        el.urlInput.focus();
      } else if (target === "ai") {
        el.aiPrompt.focus();
      }
    } else {
      loadSettings();
      loadUsbDrives();
      pollReencodeStatus();
    }
  }

  function syncOptionsBadge() {
    const hasActive = el.optBatch.checked || el.optPlaylist.checked || el.optTrim.checked;
    el.optionsActiveBadge.classList.toggle("hidden", !hasActive);
  }

  async function checkHealth() {
    try {
      const res = await fetch("/api/health");
      if (!res.ok) throw new Error("Health check failed");
      const data = await res.json();
      if (!data.ffmpeg) {
        engineReady = false;
        el.engineDot.classList.add("is-error");
        el.engineDot.title = "FFmpeg missing";
        el.banner.classList.remove("hidden");
        el.bannerText.textContent =
          "FFmpeg is missing. Install FFmpeg or run pip install imageio-ffmpeg.";
        el.settingsEngineInfo.textContent = "FFmpeg missing";
        return false;
      }
      engineReady = true;
      el.engineDot.classList.remove("is-error");
      el.banner.classList.add("hidden");
      const sourceLabel = data.ffmpeg_source === "bundled" ? "bundled FFmpeg" : "system FFmpeg";
      const ver = data.ytdlp_version ? ` ${data.ytdlp_version}` : "";
      const summary = `yt-dlp${ver} · ${sourceLabel}`;
      el.engineDot.title = `Ready locally — ${summary}`;
      el.settingsEngineInfo.textContent = summary;
      if (data.lan_url) {
        el.settingsLanUrl.textContent = data.lan_url;
      }
      return true;
    } catch {
      engineReady = false;
      el.engineDot.classList.add("is-error");
      el.engineDot.title = "Backend unavailable";
      el.banner.classList.remove("hidden");
      el.bannerText.textContent = "Local backend is unavailable. Make sure app.py is running.";
      el.settingsEngineInfo.textContent = "Backend unavailable";
      return false;
    }
  }

  async function handleUpdateYtdlp() {
    const originalLabel = el.updateYtdlpBtn.textContent;
    el.updateYtdlpBtn.disabled = true;
    el.updateYtdlpBtn.textContent = "Updating...";

    try {
      const res = await fetch("/api/update-ytdlp", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Failed to update yt-dlp.");

      if (data.status === "updated") {
        el.settingsEngineInfo.textContent = `Updated yt-dlp (${data.before} → ${data.after}). Restart app.py to load.`;
        showToast(`Updated yt-dlp to ${data.after}`, "success", 4500);
      } else {
        el.settingsEngineInfo.textContent = `yt-dlp ${data.after} is up to date`;
        showToast(`yt-dlp ${data.after} is already up to date`, "success");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not update yt-dlp.";
      showToast(msg, "error", 4500);
    } finally {
      el.updateYtdlpBtn.disabled = false;
      el.updateYtdlpBtn.textContent = originalLabel;
    }
  }

  async function openDownloadsFolder() {
    try {
      const res = await fetch("/api/open-folder", { method: "POST" });
      if (res.ok) showToast("Opened save folder", "info", 2200);
    } catch {
      showToast("Could not open folder", "error");
    }
  }

  async function enqueueUrls(urls) {
    if (!engineReady) {
      setError("Converter engine is not ready. Check the status banner above.");
      return false;
    }

    const payload = {
      urls,
      bitrate: selectedBitrate,
      audio_format: selectedFormat,
      embed_metadata: el.optMetadata.checked,
      embed_thumbnail: el.optThumbnail.checked,
      allow_playlist: el.optPlaylist.checked,
      start_time: el.optTrim.checked ? el.trimStart.value.trim() : "",
      end_time: el.optTrim.checked ? el.trimEnd.value.trim() : "",
    };

    const res = await fetch("/api/convert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.detail || "Failed to queue conversion.");
    }

    fetch("/api/queue")
      .then((r) => (r.ok ? r.json() : null))
      .then((q) => {
        if (q) renderQueue(q);
      })
      .catch(() => {});

    showToast(
      urls.length === 1
        ? `Added to queue (${selectedFormat.toUpperCase()})`
        : `Added ${urls.length} links to queue`,
      "info",
      2400
    );
    return true;
  }

  function renderQueue(snapshot) {
    const jobs = snapshot.jobs || [];
    const activeCount = snapshot.active_count || 0;
    el.tabQueueBadge.textContent = String(activeCount);
    el.tabQueueBadge.classList.toggle("hidden", activeCount === 0);

    if (jobs.length === 0) {
      el.queueSection.classList.add("hidden");
      document.title = DEFAULT_TITLE;
      queueInitialized = true;
      return;
    }

    el.queueSection.classList.remove("hidden");

    const finishedCount = jobs.length - activeCount;
    if (activeCount > 0) {
      el.queueSummary.textContent = `${activeCount} active  •  ${finishedCount} finished`;
      const runningJob = jobs.find((j) => j.status === "running");
      if (runningJob && runningJob.stage === "downloading" && runningJob.percent > 0) {
        document.title = `(${Math.round(runningJob.percent)}%) Sonivex`;
      } else {
        document.title = "Converting... — Sonivex";
      }
    } else {
      el.queueSummary.textContent = `${finishedCount} finished`;
      document.title = DEFAULT_TITLE;
    }
    el.clearQueueBtn.classList.toggle("hidden", finishedCount === 0);

    let shouldRefreshLibrary = false;
    el.queueList.innerHTML = "";

    jobs.forEach((job) => {
      if (job.status === "completed" && !knownCompletedIds.has(job.job_id)) {
        knownCompletedIds.add(job.job_id);
        if (queueInitialized) {
          shouldRefreshLibrary = true;
          const label =
            job.results && job.results.length > 1
              ? `Saved ${job.results.length} audio files`
              : `Saved: ${job.title || "Audio ready"}`;
          showToast(label, "success", 3800);
        }
      }
      if (job.status === "error" && !knownErrorIds.has(job.job_id)) {
        knownErrorIds.add(job.job_id);
        if (queueInitialized) {
          showToast(job.error || "Conversion failed", "error", 4500);
        }
      }

      const card = document.createElement("div");
      card.className = "job-card";
      if (job.status === "running") card.classList.add("is-running");
      if (job.status === "error") card.classList.add("is-error");

      const top = document.createElement("div");
      top.className = "job-top";

      if (job.thumbnail) {
        const jThumb = document.createElement("img");
        jThumb.className = "job-thumb";
        jThumb.src = job.thumbnail;
        jThumb.alt = "";
        jThumb.loading = "lazy";
        jThumb.onerror = () => jThumb.remove();
        top.append(jThumb);
      }

      const info = document.createElement("div");
      info.className = "job-info";

      const title = document.createElement("div");
      title.className = "job-title";
      title.textContent = job.title || job.url;
      title.title = job.title || job.url;

      const sub = document.createElement("div");
      sub.className = "job-sub";

      const statusBadge = document.createElement("span");
      statusBadge.className = "job-badge";
      const fmtUpper = (job.audio_format || "mp3").toUpperCase();
      if (job.status === "completed") {
        statusBadge.classList.add("is-done");
        statusBadge.textContent =
          job.results && job.results.length > 1
            ? `Done (${job.results.length} files)`
            : "Done";
      } else if (job.status === "skipped") {
        statusBadge.textContent = "Skipped (duplicate)";
      } else if (job.status === "error") {
        statusBadge.classList.add("is-error");
        statusBadge.textContent = "Failed";
      } else if (job.status === "cancelled") {
        statusBadge.textContent = "Cancelled";
      } else if (job.status === "queued") {
        statusBadge.textContent = "Queued";
      } else {
        statusBadge.classList.add("is-running");
        const stageLabels = {
          fetching: "Fetching info...",
          downloading: "Downloading",
          sponsorblock: "SponsorBlock trim...",
          converting: `Converting ${fmtUpper}...`,
          tagging: "Writing metadata...",
          artwork: "Embedding cover art...",
          done: "Finishing...",
        };
        let label = stageLabels[job.stage] || "Processing...";
        if (job.total_items > 1) {
          label = `${job.current_index}/${job.total_items} ${label}`;
        }
        statusBadge.innerHTML = `<span class="mini-spinner" aria-hidden="true"></span><span>${label}</span>`;
      }

      sub.append(statusBadge);

      const fmtSpan = document.createElement("span");
      fmtSpan.textContent =
        job.audio_format === "wav" ? "WAV" : `${fmtUpper} ${job.bitrate} kbps`;
      sub.append(fmtSpan);

      if (job.start_time || job.end_time) {
        const trimSpan = document.createElement("span");
        trimSpan.textContent = `Trim ${job.start_time || "0:00"}–${job.end_time || "end"}`;
        sub.append(trimSpan);
      }

      if (job.status === "running" && (job.speed || job.eta)) {
        const stats = document.createElement("span");
        stats.textContent = [job.speed, job.eta ? `ETA ${job.eta}` : ""].filter(Boolean).join(" · ");
        sub.append(stats);
      }

      if (job.status === "completed" && job.results && job.results.length === 1) {
        const r = job.results[0];
        if (r.size_bytes) {
          const sizeSpan = document.createElement("span");
          sizeSpan.textContent = formatBytes(r.size_bytes);
          sub.append(sizeSpan);
        }
      }

      info.append(title, sub);

      const actions = document.createElement("div");
      actions.className = "job-actions";

      if (job.status === "queued" || job.status === "running") {
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn btn-secondary btn-sm";
        cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", () => {
          cancelBtn.disabled = true;
          cancelBtn.textContent = "Cancelling...";
          fetch(`/api/jobs/${encodeURIComponent(job.job_id)}/cancel`, { method: "POST" })
            .then(() => showToast("Cancelling conversion...", "info", 2000));
        });
        actions.append(cancelBtn);
      } else {
        if (job.status === "completed" && job.results && job.results.length === 1) {
          const item = job.results[0];
          const fileUrl = `/api/files/${encodeURIComponent(item.filename)}`;

          const playBtn = document.createElement("button");
          playBtn.type = "button";
          playBtn.className = "icon-btn";
          playBtn.title = "Play";
          playBtn.setAttribute("aria-label", `Play ${item.title}`);
          playBtn.innerHTML =
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
          playBtn.addEventListener("click", () =>
            playLibraryFile({
              filename: item.filename,
              title: item.title,
              url: fileUrl,
              cover_url: job.thumbnail || item.thumbnail || `/api/cover/${encodeRelPath(item.filename)}`,
            })
          );

          const dlLink = document.createElement("a");
          dlLink.className = "icon-btn";
          dlLink.href = `${fileUrl}?download=1`;
          dlLink.setAttribute("download", item.filename);
          dlLink.title = "Download";
          dlLink.setAttribute("aria-label", `Download ${item.title}`);
          dlLink.innerHTML =
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';

          actions.append(playBtn, dlLink);
        }

        if (job.status === "skipped") {
          const forceBtn = document.createElement("button");
          forceBtn.type = "button";
          forceBtn.className = "btn btn-secondary btn-sm";
          forceBtn.textContent = "Download Anyway";
          forceBtn.addEventListener("click", () => {
            forceBtn.disabled = true;
            forceBtn.textContent = "Queuing...";
            fetch(`/api/jobs/${encodeURIComponent(job.job_id)}/retry?force=1`, { method: "POST" })
              .then((r) => {
                if (!r.ok) throw new Error();
                showToast("Queued (duplicate override)", "info", 2400);
              })
              .catch(() => {
                forceBtn.disabled = false;
                forceBtn.textContent = "Download Anyway";
              });
          });
          actions.append(forceBtn);
        }

        if (job.status === "error" || job.status === "cancelled") {
          const retryBtn = document.createElement("button");
          retryBtn.type = "button";
          retryBtn.className = "btn btn-secondary btn-sm";
          retryBtn.textContent = "Retry";
          retryBtn.addEventListener("click", () => {
            retryBtn.disabled = true;
            retryBtn.textContent = "Retrying...";
            fetch(`/api/jobs/${encodeURIComponent(job.job_id)}/retry`, { method: "POST" })
              .then((r) => {
                if (!r.ok) throw new Error();
                showToast("Re-queued conversion", "info", 2000);
              })
              .catch(() => {
                retryBtn.disabled = false;
                retryBtn.textContent = "Retry";
                showToast("Could not retry job", "error");
              });
          });
          actions.append(retryBtn);
        }

        const dismissBtn = document.createElement("button");
        dismissBtn.type = "button";
        dismissBtn.className = "icon-btn";
        dismissBtn.title = "Dismiss";
        dismissBtn.setAttribute("aria-label", "Dismiss job");
        dismissBtn.innerHTML = "&times;";
        dismissBtn.addEventListener("click", () => {
          fetch(`/api/jobs/${encodeURIComponent(job.job_id)}`, { method: "DELETE" });
        });
        actions.append(dismissBtn);
      }

      top.append(info, actions);
      card.append(top);

      if (job.status === "running") {
        const pct = Math.max(0, Math.min(100, Math.round(job.percent || 0)));
        const isIndeterminate =
          job.stage === "fetching" ||
          job.stage === "sponsorblock" ||
          job.stage === "converting" ||
          job.stage === "tagging" ||
          job.stage === "artwork" ||
          (job.stage === "downloading" && pct === 0);
        const progRow = document.createElement("div");
        progRow.className = "job-progress-row";
        progRow.innerHTML = `
          <div class="progress-track"><div class="progress-fill ${isIndeterminate ? "is-indeterminate" : ""}" style="width:${pct}%"></div></div>
          <span class="progress-pct">${isIndeterminate ? "..." : `${pct}%`}</span>
        `;
        card.append(progRow);
      }

      if (job.status === "error" && job.error) {
        const errEl = document.createElement("div");
        errEl.className = "job-error-text";
        errEl.textContent = job.error;
        card.append(errEl);
      } else if (job.status === "skipped" && job.error) {
        const skipEl = document.createElement("div");
        skipEl.className = "archive-hint";
        skipEl.textContent = job.error;
        card.append(skipEl);
      }

      el.queueList.append(card);
    });

    queueInitialized = true;
    if (shouldRefreshLibrary) {
      loadLibrary();
    }
  }

  function connectQueueStream() {
    if (queueEventSource) queueEventSource.close();
    const es = new EventSource("/api/queue/events");
    queueEventSource = es;

    es.onmessage = (event) => {
      try {
        renderQueue(JSON.parse(event.data));
      } catch {
        // Ignore malformed event
      }
    };

    es.onerror = () => {
      es.close();
      setTimeout(connectQueueStream, 3000);
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const isBatch = el.optBatch.checked;
    if (!isBatch) {
      const single = el.urlInput.value.trim();
      if (!single) {
        setError("Paste a YouTube link or type a song name to search.");
        return;
      }
      if (!isYouTubeUrl(single)) {
        await runSearch(single);
        return;
      }
    }

    let urls = [];
    if (isBatch) {
      urls = el.batchInput.value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    } else {
      urls = [el.urlInput.value.trim()];
    }

    if (urls.length === 0) {
      setError("Paste at least one YouTube link.");
      return;
    }

    const badUrl = urls.find((u) => !isYouTubeUrl(u));
    if (badUrl) {
      setError("Enter valid YouTube URLs (youtube.com or youtu.be).");
      return;
    }

    const submitBtn = isBatch ? el.batchConvertBtn : el.convertBtn;
    const origBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Adding...";

    try {
      await enqueueUrls(urls);

      submitBtn.textContent = "Queued ✓";
      setTimeout(() => {
        submitBtn.textContent = origBtnText;
        submitBtn.disabled = false;
        if (!isBatch) updatePrimaryButtonLabel();
      }, 650);

      if (isBatch) {
        el.batchInput.value = "";
        updateBatchCount();
        el.batchInput.focus();
      } else {
        el.urlInput.value = "";
        hidePreview();
        el.urlInput.focus();
      }
    } catch (err) {
      submitBtn.textContent = origBtnText;
      submitBtn.disabled = false;
      const msg = err instanceof Error ? err.message : "Failed to queue conversion.";
      setError(msg);
      showToast(msg, "error");
    }
  }

  function sortLibraryList(list) {
    if (librarySort === "az") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));
    }
    return list;
  }

  function getPlayableLibraryFiles() {
    const query = el.librarySearch.value.trim().toLowerCase();
    const filtered = allLibraryFiles.filter((f) => {
      if (f.corrupted) return false;
      if (selectedFolder === "__root__" && f.folder) return false;
      if (selectedFolder && selectedFolder !== "__root__" && f.folder !== selectedFolder) return false;
      if (query && !f.filename.toLowerCase().includes(query)) return false;
      return true;
    });
    return sortLibraryList(filtered);
  }

  function playAdjacentTrack(delta, fromEnded = false) {
    if (!currentlyPlayingFile) return false;
    if (currentlyPlayingFile.startsWith("stream:")) {
      if (lastSearchResults.length === 0) return false;
      const idx = lastSearchResults.findIndex((item) => `stream:${item.url}` === currentlyPlayingFile);
      const nextIdx = idx === -1 ? 0 : (idx + delta + lastSearchResults.length) % lastSearchResults.length;
      const next = lastSearchResults[nextIdx];
      playLibraryFile({
        filename: `stream:${next.url}`,
        title: `Preview: ${next.title}`,
        url: `/api/stream?url=${encodeURIComponent(next.url)}`,
        cover_url: next.thumbnail || "",
        isStream: true,
      });
      return true;
    }
    const playable = getPlayableLibraryFiles();
    if (playable.length === 0) return false;
    const idx = playable.findIndex((f) => f.filename === currentlyPlayingFile);
    if (shuffleEnabled && playable.length > 1) {
      let randIdx = idx;
      for (let i = 0; i < 6 && randIdx === idx; i++) {
        randIdx = Math.floor(Math.random() * playable.length);
      }
      playLibraryFile(playable[randIdx]);
      return true;
    }
    if (idx === -1) {
      playLibraryFile(playable[0]);
      return true;
    }
    const rawNext = idx + delta;
    if (fromEnded && repeatMode === "off" && rawNext >= playable.length) {
      return false;
    }
    const nextIdx = (rawNext + playable.length) % playable.length;
    playLibraryFile(playable[nextIdx]);
    return true;
  }

  let lastPlayedFileObj = null;

  function setMobileSheetOpen(open) {
    if (!el.mobilePlayerSheet) return;
    el.mobilePlayerSheet.style.transition = "";
    el.mobilePlayerSheet.style.transform = "";
    el.mobilePlayerSheet.style.opacity = "";
    el.mobilePlayerSheet.style.borderRadius = "";
    el.mobilePlayerSheet.style.boxShadow = "";
    el.mobilePlayerSheet.classList.toggle("hidden", !open);
    trackOverlayOpen("sheet", open);
    syncBodyModalOpen();
    if (open) {
      el.mobilePlayerSheet.scrollTop = 0;
      if (typeof setSheetLyricsDetached === "function") setSheetLyricsDetached(false);
      if (typeof loadLyricsForCurrentTrack === "function") loadLyricsForCurrentTrack(false);
    } else if (typeof isAnyLyricsSurfaceOpen === "function" && !isAnyLyricsSurfaceOpen()) {
      if (typeof setSheetLyricsDetached === "function") setSheetLyricsDetached(false);
      if (typeof stopLyricsRaf === "function") stopLyricsRaf();
    }
  }

  function saveLastTrackState(filename, timeSec = 0) {
    if (!filename || filename.startsWith("stream:") || filename.startsWith("trim:")) return;
    try {
      localStorage.setItem(
        "sonivex_last_track",
        JSON.stringify({ filename, time: Math.max(0, Math.floor(timeSec || 0)) })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  function clearLastTrackState() {
    try {
      localStorage.removeItem("sonivex_last_track");
    } catch {
      // Ignore
    }
  }

  function restoreLastPlayedTrackIfIdle() {
    if (lastTrackRestored || currentlyPlayingFile) return;
    lastTrackRestored = true;
    try {
      const raw = localStorage.getItem("sonivex_last_track");
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || !saved.filename) return;
      const match = allLibraryFiles.find((f) => f.filename === saved.filename && !f.corrupted);
      if (!match) return;
      currentlyPlayingFile = match.filename;
      lastPlayedFileObj = match;
      el.libraryPlayerTitle.textContent = match.title;
      const artUrl = match.cover_url || "";
      if (el.libraryPlayerThumb) {
        if (artUrl) {
          el.libraryPlayerThumb.src = artUrl;
          el.libraryPlayerThumb.classList.remove("hidden");
        } else {
          el.libraryPlayerThumb.classList.add("hidden");
        }
      }
      if (el.sheetTitle) el.sheetTitle.textContent = match.title;
      if (el.sheetSub) el.sheetSub.textContent = match.folder ? `Saved Audio · ${match.folder}` : "Saved Audio";
      if (el.sheetCoverImg && el.sheetCoverFallback) {
        if (artUrl) {
          el.sheetCoverImg.src = artUrl;
          el.sheetCoverImg.classList.remove("hidden");
          el.sheetCoverFallback.classList.add("hidden");
        } else {
          el.sheetCoverImg.classList.add("hidden");
          el.sheetCoverFallback.classList.remove("hidden");
        }
      }
      el.libraryAudio.src = match.url;
      const resumeSec = Number(saved.time) || 0;
      if (resumeSec > 0) {
        const applyResume = () => {
          if (Number.isFinite(el.libraryAudio.duration) && resumeSec < el.libraryAudio.duration - 2) {
            el.libraryAudio.currentTime = resumeSec;
          }
          syncCustomPlayerUi();
          el.libraryAudio.removeEventListener("loadedmetadata", applyResume);
        };
        el.libraryAudio.addEventListener("loadedmetadata", applyResume);
      }
      setStickyPlayerVisible(true);
      updateMediaSession(match);
      updatePlayingRowHighlight();
    } catch {
      // Ignore malformed stored state
    }
  }

  function stopAndClosePlayer() {
    setMobileSheetOpen(false);
    if (typeof setLyricsModalOpen === "function") setLyricsModalOpen(false);
    clearLastTrackState();
    el.libraryAudio.pause();
    el.libraryAudio.removeAttribute("src");
    el.libraryAudio.load();
    setStickyPlayerVisible(false);
    currentlyPlayingFile = null;
    lastPlayedFileObj = null;
    trimPreviewEndSec = null;
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.playbackState = "none";
      } catch {
        // Ignore
      }
    }
    updatePlayingRowHighlight();
  }

  function updateMediaSession(file) {
    if (!("mediaSession" in navigator)) return;
    if (file) lastPlayedFileObj = file;
    const current = file || lastPlayedFileObj;
    if (!current) return;
    try {
      const artRaw = current.cover_url || current.thumbnail || "";
      const artwork = artRaw
        ? [{ src: new URL(artRaw, window.location.origin).href, sizes: "512x512", type: "image/jpeg" }]
        : [];
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current.title || "Sonivex Audio",
        artist: current.isStream ? "YouTube Preview" : "Sonivex Local",
        album: current.folder || "Saved Audio",
        artwork,
      });
      navigator.mediaSession.setActionHandler("play", () => {
        el.libraryAudio.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        el.libraryAudio.pause();
      });
      navigator.mediaSession.setActionHandler("previoustrack", () => {
        playAdjacentTrack(-1);
      });
      navigator.mediaSession.setActionHandler("nexttrack", () => {
        playAdjacentTrack(1);
      });
      navigator.mediaSession.setActionHandler("seekbackward", (details) => {
        const offset = (details && details.seekOffset) || 10;
        el.libraryAudio.currentTime = Math.max(0, (el.libraryAudio.currentTime || 0) - offset);
        syncCustomPlayerUi();
        syncMediaSessionState();
      });
      navigator.mediaSession.setActionHandler("seekforward", (details) => {
        const offset = (details && details.seekOffset) || 10;
        const dur = Number.isFinite(el.libraryAudio.duration) ? el.libraryAudio.duration : Infinity;
        el.libraryAudio.currentTime = Math.min(dur, (el.libraryAudio.currentTime || 0) + offset);
        syncCustomPlayerUi();
        syncMediaSessionState();
      });
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (details && typeof details.seekTime === "number" && Number.isFinite(el.libraryAudio.duration)) {
          el.libraryAudio.currentTime = Math.max(0, Math.min(el.libraryAudio.duration, details.seekTime));
          syncCustomPlayerUi();
          syncMediaSessionState();
        }
      });
      navigator.mediaSession.setActionHandler("stop", () => {
        stopAndClosePlayer();
      });
    } catch {
      // Ignore unsupported Media Session properties
    }
  }

  function syncMediaSessionState() {
    if (!("mediaSession" in navigator)) return;
    try {
      const audio = el.libraryAudio;
      navigator.mediaSession.playbackState = !audio.paused && !audio.ended ? "playing" : "paused";
      if (
        typeof navigator.mediaSession.setPositionState === "function" &&
        Number.isFinite(audio.duration) &&
        audio.duration > 0 &&
        Number.isFinite(audio.currentTime)
      ) {
        navigator.mediaSession.setPositionState({
          duration: audio.duration,
          playbackRate: audio.playbackRate || 1,
          position: Math.min(audio.duration, Math.max(0, audio.currentTime)),
        });
      }
    } catch {
      // Ignore invalid position state transitions
    }
  }

  function setStickyPlayerVisible(visible) {
    el.libraryPlayerBar.classList.toggle("hidden", !visible);
    document.body.classList.toggle("has-sticky-player", visible);
    const shell = document.querySelector(".app-shell");
    if (shell) shell.classList.toggle("has-player", visible);
  }

  function playLibraryFile(file) {
    if (file.corrupted) {
      showToast(
        "This file is corrupted (all-zero bytes on disk) and cannot be played.",
        "error",
        4200
      );
      return;
    }

    const isSameFile = currentlyPlayingFile === file.filename;
    if (isSameFile) {
      if (!el.libraryAudio.paused && !el.libraryAudio.ended) {
        el.libraryAudio.pause();
        updatePlayingRowHighlight();
        return;
      }
      if (el.libraryAudio.ended) {
        el.libraryAudio.currentTime = 0;
      }
      setStickyPlayerVisible(true);
      el.libraryAudio.play().catch((err) => {
        if (err && err.name === "AbortError") return;
        showToast("Could not resume audio playback", "error");
        console.error(err);
      });
      updatePlayingRowHighlight();
      return;
    }

    currentlyPlayingFile = file.filename;
    if (!file.isTrimPreview) {
      trimPreviewEndSec = null;
    }
    el.libraryPlayerTitle.textContent = file.title;
    const artUrl = file.cover_url || file.thumbnail || "";
    if (el.libraryPlayerThumb) {
      if (artUrl) {
        el.libraryPlayerThumb.src = artUrl;
        el.libraryPlayerThumb.classList.remove("hidden");
      } else {
        el.libraryPlayerThumb.removeAttribute("src");
        el.libraryPlayerThumb.classList.add("hidden");
      }
    }
    if (el.sheetTitle) el.sheetTitle.textContent = file.title || "Now Playing";
    if (el.sheetSub) {
      el.sheetSub.textContent = file.isStream
        ? "YouTube Preview"
        : file.folder
          ? `Saved Audio · ${file.folder}`
          : "Saved Audio";
    }
    if (el.sheetCoverImg && el.sheetCoverFallback) {
      if (artUrl) {
        el.sheetCoverImg.src = artUrl;
        el.sheetCoverImg.classList.remove("hidden");
        el.sheetCoverFallback.classList.add("hidden");
      } else {
        el.sheetCoverImg.removeAttribute("src");
        el.sheetCoverImg.classList.add("hidden");
        el.sheetCoverFallback.classList.remove("hidden");
      }
    }
    const reqToken = ++playRequestToken;
    el.libraryAudio.pause();
    el.libraryAudio.src = file.url;
    el.libraryAudio.load();
    setStickyPlayerVisible(true);
    updateMediaSession(file);
    saveLastTrackState(file.filename, 0);
    if (file.isStream) {
      showToast("Loading audio preview...", "info", 2000);
    }
    const startPlayback = () => {
      if (reqToken !== playRequestToken) return;
      el.libraryAudio.play().catch((err) => {
        if (reqToken !== playRequestToken) return;
        if (err && err.name === "AbortError") {
          el.libraryAudio.addEventListener("canplay", startPlayback, { once: true });
          return;
        }
        showToast("Could not play this audio file", "error");
        console.error(err);
      });
    };
    startPlayback();
    updatePlayingRowHighlight();
    if (isAnyLyricsSurfaceOpen()) {
      loadLyricsForCurrentTrack(false);
    }
  }

  function syncCustomPlayerUi() {
    const audio = el.libraryAudio;
    const isPlaying = !audio.paused && !audio.ended;
    if (el.playerPlayBtn) {
      el.playerPlayBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
      el.playerPlayBtn.innerHTML = isPlaying
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
    }
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const cur = Number.isFinite(audio.currentTime) && audio.currentTime > 0 ? audio.currentTime : 0;
    const curLabel = formatDuration(cur) || "0:00";
    const durLabel = (dur > 0 && formatDuration(dur)) || "0:00";
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
    if (el.playerCurrentTime) el.playerCurrentTime.textContent = curLabel;
    if (el.playerDuration) el.playerDuration.textContent = durLabel;
    if (el.playerSeek) {
      el.playerSeek.value = String(pct);
      el.playerSeek.style.setProperty("--seek-pct", `${pct}%`);
    }
    if (el.stickyMiniProgressFill) {
      el.stickyMiniProgressFill.style.width = `${pct}%`;
    }
    if (el.sheetCurrentTime) el.sheetCurrentTime.textContent = curLabel;
    if (el.sheetDuration) el.sheetDuration.textContent = durLabel;
    if (el.sheetSeek) {
      el.sheetSeek.value = String(pct);
      el.sheetSeek.style.setProperty("--seek-pct", `${pct}%`);
    }
    if (el.lyricsMobileCurrentTime) el.lyricsMobileCurrentTime.textContent = curLabel;
    if (el.lyricsMobileDuration) el.lyricsMobileDuration.textContent = durLabel;
    if (el.lyricsMobileSeek) {
      el.lyricsMobileSeek.value = String(pct);
      el.lyricsMobileSeek.style.setProperty("--seek-pct", `${pct}%`);
    }
    if (el.sheetPlayBtn) {
      el.sheetPlayBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
      el.sheetPlayBtn.innerHTML = isPlaying
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
    }
    if (el.lyricsMobileSeek) {
    el.lyricsMobileSeek.addEventListener("input", () => {
      const pct = Number(el.lyricsMobileSeek.value) || 0;
      el.lyricsMobileSeek.style.setProperty("--seek-pct", `${pct}%`);
      const dur = Number.isFinite(el.libraryAudio.duration) ? el.libraryAudio.duration : 0;
      if (dur > 0) {
        const nextSec = (pct / 100) * dur;
        el.libraryAudio.currentTime = nextSec;
        if (el.lyricsMobileCurrentTime) el.lyricsMobileCurrentTime.textContent = formatDuration(nextSec) || "0:00";
      }
      syncActiveLyricLine(true);
    });
  }
  if (el.lyricsMobilePlayBtn) {
      el.lyricsMobilePlayBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
      el.lyricsMobilePlayBtn.innerHTML = isPlaying
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
    }
    if (el.playerMuteBtn) {
      const muted = audio.muted || audio.volume === 0;
      el.playerMuteBtn.setAttribute("aria-label", muted ? "Unmute" : "Mute");
      el.playerMuteBtn.innerHTML = muted
        ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
        : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
    if (el.playerVolume) {
      el.playerVolume.value = audio.muted ? "0" : String(audio.volume);
    }
  }

  function updatePlayingRowHighlight() {
    syncCustomPlayerUi();
    const isActuallyPlaying = !el.libraryAudio.paused && !el.libraryAudio.ended;
    const syncRow = (row, key) => {
      const isCurrent = key === currentlyPlayingFile;
      const showPause = isCurrent && isActuallyPlaying;
      row.classList.toggle("is-playing", showPause);
      const btn = row.querySelector(".play-btn");
      if (btn) {
        btn.setAttribute("aria-label", showPause ? "Pause" : "Play");
        btn.innerHTML = showPause
          ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
          : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
      }
    };
    el.libraryList.querySelectorAll(".track-row").forEach((row) => syncRow(row, row.dataset.filename));
    el.searchList.querySelectorAll(".search-item").forEach((row) => syncRow(row, row.dataset.streamKey));
  }

  function encodeRelPath(relPath) {
    return relPath.split("/").map(encodeURIComponent).join("/");
  }

  async function deleteLibraryFile(filename) {
    try {
      const res = await fetch(`/api/files/${encodeRelPath(filename)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (currentlyPlayingFile === filename) {
          el.libraryAudio.pause();
          setStickyPlayerVisible(false);
          currentlyPlayingFile = null;
        }
        showToast(`Deleted ${filename}`, "info", 2400);
        loadLibrary();
      }
    } catch {
      showToast("Could not delete file", "error");
    }
  }

  function startInlineRename(row, file) {
    const info = row.querySelector(".track-info");
    if (!info || info.querySelector(".rename-editor")) return;

    // Close any other open rename editor first
    el.libraryList.querySelectorAll(".track-row.is-renaming").forEach((other) => {
      const cancel = other.querySelector(".rename-cancel-btn");
      if (cancel) cancel.click();
    });

    const titleEl = info.querySelector(".track-title-row") || info.querySelector(".track-title");
    titleEl.classList.add("hidden");
    row.classList.add("is-renaming");

    const editor = document.createElement("div");
    editor.className = "rename-editor";

    const inputWrap = document.createElement("div");
    inputWrap.className = "rename-input-wrap";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "rename-input";
    input.value = file.title;
    input.setAttribute("aria-label", "New track name");

    const extBadge = document.createElement("span");
    extBadge.className = "rename-ext";
    extBadge.textContent = `.${file.format || "mp3"}`;
    inputWrap.append(input, extBadge);

    const footer = document.createElement("div");
    footer.className = "rename-footer";

    const hint = document.createElement("span");
    hint.className = "rename-hint";
    hint.textContent = "Enter to save · Esc to cancel";

    const btnGroup = document.createElement("div");
    btnGroup.className = "rename-btn-group";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn btn-secondary btn-sm rename-cancel-btn";
    cancelBtn.textContent = "Cancel";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn btn-primary btn-sm rename-save-btn";
    saveBtn.textContent = "Save";

    const cleanup = () => {
      editor.remove();
      row.classList.remove("is-renaming");
      titleEl.classList.remove("hidden");
    };

    const commit = async () => {
      const next = input.value.trim();
      if (!next || next === file.title) {
        cleanup();
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";
      try {
        const res = await fetch(`/api/files/${encodeRelPath(file.filename)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ new_name: next }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.detail || "Rename failed.");
        showToast(`Renamed to ${body.title}`, "success", 2400);
        loadLibrary();
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Rename failed.", "error");
        saveBtn.disabled = false;
        saveBtn.textContent = "Save";
      }
    };

    saveBtn.addEventListener("click", commit);
    cancelBtn.addEventListener("click", cleanup);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cleanup();
      }
    });

    btnGroup.append(cancelBtn, saveBtn);
    footer.append(hint, btnGroup);
    editor.append(inputWrap, footer);
    info.prepend(editor);
    input.focus();
    input.select();
  }

  function renderFolderPills() {
    if (libraryFoldersList.length === 0) {
      el.libraryFolders.classList.add("hidden");
      el.libraryFolders.innerHTML = "";
      selectedFolder = "";
      return;
    }

    if (
      selectedFolder &&
      selectedFolder !== "__root__" &&
      !libraryFoldersList.includes(selectedFolder)
    ) {
      selectedFolder = "";
    }

    el.libraryFolders.classList.remove("hidden");
    el.libraryFolders.innerHTML = "";

    const pills = [
      { key: "", label: "All" },
      { key: "__root__", label: "Root" },
      ...libraryFoldersList.map((f) => ({ key: f, label: f })),
    ];

    pills.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "folder-pill";
      if (selectedFolder === p.key) btn.classList.add("active");
      btn.textContent = p.label;
      btn.addEventListener("click", () => {
        selectedFolder = p.key;
        renderLibrary();
      });
      el.libraryFolders.append(btn);
    });
  }

  function renderLibrary() {
    renderFolderPills();
    const query = el.librarySearch.value.trim().toLowerCase();
    const totalCorrupted = allLibraryFiles.filter((f) => f.corrupted).length;

    if (totalCorrupted === 0 && corruptedOnlyFilter) {
      corruptedOnlyFilter = false;
    }

    el.filterCorruptedBtn.classList.toggle("hidden", totalCorrupted === 0);
    el.filterCorruptedBtn.classList.toggle("is-active", corruptedOnlyFilter);
    el.filterCorruptedBtn.textContent = corruptedOnlyFilter
      ? `Showing Corrupted (${totalCorrupted})`
      : `Corrupted (${totalCorrupted})`;

    el.corruptedActionsBar.classList.toggle("hidden", !(corruptedOnlyFilter && totalCorrupted > 0));
    el.deleteAllCorruptedBtn.textContent = `Delete All Corrupted (${totalCorrupted})`;

    let files = allLibraryFiles;
    if (selectedFolder === "__root__") {
      files = files.filter((f) => !f.folder);
    } else if (selectedFolder) {
      files = files.filter((f) => f.folder === selectedFolder);
    }
    if (corruptedOnlyFilter) {
      files = files.filter((f) => f.corrupted);
    }
    if (query) {
      files = files.filter((f) => f.filename.toLowerCase().includes(query));
    }
    files = sortLibraryList(files);
    lastRenderedLibraryFiles = files;
    el.sortLibraryBtn.textContent = librarySort === "az" ? "A–Z" : "Newest";

    el.librarySearchWrap.classList.toggle("hidden", allLibraryFiles.length === 0);
    el.downloadZipBtn.classList.toggle("hidden", files.length === 0);
    const zipParams = new URLSearchParams();
    if (query) zipParams.set("q", query);
    if (selectedFolder) zipParams.set("folder", selectedFolder);
    const zipQs = zipParams.toString();
    el.downloadZipBtn.href = zipQs ? `/api/files-zip?${zipQs}` : "/api/files-zip";

    if (allLibraryFiles.length === 0) {
      el.librarySummary.textContent = "No audio files saved yet";
      el.libraryList.innerHTML =
        '<div class="library-empty">Converted tracks will appear here automatically.</div>';
      return;
    }

    const totalBytes = files.reduce((sum, f) => sum + (f.size_bytes || 0), 0);
    const corruptedNote = totalCorrupted > 0 ? `  •  ${totalCorrupted} corrupted` : "";
    const freeNote = diskFreeBytes > 0 ? `  •  ${formatBytes(diskFreeBytes).replace(/ /g, "\u00A0")}\u00A0free` : "";
    el.librarySummary.textContent =
      query || corruptedOnlyFilter || selectedFolder
        ? `Showing ${files.length} of ${allLibraryFiles.length} tracks  •  ${formatBytes(totalBytes)}${freeNote}`
        : `${files.length} ${files.length === 1 ? "track" : "tracks"}${corruptedNote}  •  ${formatBytes(totalBytes)}${freeNote}`;

    if (files.length === 0) {
      el.libraryList.innerHTML =
        '<div class="library-empty">No saved tracks match your filter.</div>';
      return;
    }

    el.libraryList.innerHTML = "";
    files.forEach((file) => {
      const row = document.createElement("div");
      row.className = "track-row";
      if (file.corrupted) row.classList.add("is-corrupted");
      if (selectMode && selectedTrackFiles.has(file.filename)) row.classList.add("is-selected");
      row.dataset.filename = file.filename;

      const main = document.createElement("div");
      main.className = "track-main";
      main.addEventListener("click", (e) => {
        if (row.classList.contains("is-renaming")) return;
        if (selectMode) {
          if (e.target.closest(".track-select-cb")) return;
          toggleTrackSelection(file.filename, row);
          return;
        }
        if (e.target.closest(".play-btn") || e.target.closest(".rename-editor")) return;
        playLibraryFile(file);
      });

      if (selectMode) {
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "track-select-cb";
        cb.checked = selectedTrackFiles.has(file.filename);
        cb.setAttribute("aria-label", `Select ${file.title}`);
        cb.addEventListener("change", () => {
          toggleTrackSelection(file.filename, row, cb.checked);
        });
        main.append(cb);
      }

      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "play-btn";
      playBtn.setAttribute("aria-label", file.corrupted ? "Corrupted file" : "Play");
      if (file.corrupted) {
        playBtn.title = "File is corrupted (all-zero bytes on disk)";
      }
      playBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
      playBtn.addEventListener("click", (e) => {
        if (selectMode) return;
        e.stopPropagation();
        playLibraryFile(file);
      });

      const info = document.createElement("div");
      info.className = "track-info";

      const titleRow = document.createElement("div");
      titleRow.className = "track-title-row";

      const titleEl = document.createElement("div");
      titleEl.className = "track-title";
      titleEl.textContent = file.title;
      titleEl.title = file.filename;

      const eqBars = document.createElement("span");
      eqBars.className = "eq-bars";
      eqBars.setAttribute("aria-hidden", "true");
      eqBars.innerHTML = '<span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span>';

      titleRow.append(titleEl, eqBars);

      const metaEl = document.createElement("div");
      metaEl.className = "track-meta";

      if (file.corrupted) {
        const badPill = document.createElement("span");
        badPill.className = "corrupted-pill";
        badPill.textContent = "CORRUPTED";
        metaEl.append(badPill);
      } else {
        const fmtPill = document.createElement("span");
        fmtPill.className = "fmt-pill";
        fmtPill.textContent = (file.format || "mp3").toUpperCase();
        metaEl.append(fmtPill);
      }

      if (file.folder && !selectedFolder) {
        const folderPill = document.createElement("span");
        folderPill.className = "track-folder-pill";
        folderPill.textContent = file.folder;
        metaEl.append(folderPill);
      }

      const metaParts = [];
      if (file.duration) metaParts.push(formatDuration(file.duration));
      if (file.bitrate && file.format !== "wav") metaParts.push(`${file.bitrate} kbps`);
      metaParts.push(formatBytes(file.size_bytes));
      const metaText = document.createElement("span");
      metaText.textContent = metaParts.join("  •  ");
      metaEl.append(metaText);

      info.append(titleRow, metaEl);
      if (file.cover_url && !file.corrupted) {
        const artWrap = document.createElement("div");
        artWrap.className = "track-art-wrap";
        const img = document.createElement("img");
        img.className = "track-cover";
        img.src = file.cover_url;
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => {
          img.remove();
          playBtn.classList.remove("on-cover");
          artWrap.replaceWith(playBtn);
        };
        playBtn.classList.add("on-cover");
        artWrap.append(img, playBtn);
        main.append(artWrap, info);
      } else {
        main.append(playBtn, info);
      }

      const actions = document.createElement("div");
      actions.className = "track-actions";

      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.className = "icon-btn";
      renameBtn.title = "Rename";
      renameBtn.setAttribute("aria-label", `Rename ${file.title}`);
      renameBtn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
      renameBtn.addEventListener("click", () => startInlineRename(row, file));

      const dlLink = document.createElement("a");
      dlLink.className = "icon-btn";
      dlLink.href = file.download_url;
      dlLink.setAttribute("download", file.filename);
      dlLink.title = "Download";
      dlLink.setAttribute("aria-label", `Download ${file.title}`);
      dlLink.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "icon-btn danger";
      delBtn.title = "Delete file";
      delBtn.setAttribute("aria-label", `Delete ${file.title}`);
      delBtn.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
      delBtn.addEventListener("click", () => deleteLibraryFile(file.filename));

      actions.append(renameBtn, dlLink, delBtn);
      row.append(main, actions);
      el.libraryList.append(row);
    });

    updatePlayingRowHighlight();
  }

  async function loadLibrary() {
    try {
      const res = await fetch("/api/files");
      if (!res.ok) throw new Error();
      const data = await res.json();
      allLibraryFiles = data.files || [];
      libraryFoldersList = data.folders || [];
      diskFreeBytes = data.disk_free_bytes || 0;
      driveLabel = data.drive_label || "";
      renderLibrary();
      restoreLastPlayedTrackIfIdle();
      refreshUsbDiff();
    } catch {
      el.librarySummary.textContent = "Could not load saved files";
    }
  }

  // Event Listeners
  el.form.addEventListener("submit", handleSubmit);
  el.updateYtdlpBtn.addEventListener("click", handleUpdateYtdlp);
  el.urlInput.addEventListener("input", schedulePreviewCheck);
  el.previewClose.addEventListener("click", hidePreview);
  el.searchCloseBtn.addEventListener("click", hideSearchResults);
  el.librarySearch.addEventListener("input", renderLibrary);
  el.sortLibraryBtn.addEventListener("click", () => {
    librarySort = librarySort === "newest" ? "az" : "newest";
    localStorage.setItem("sonivex_sort", librarySort);
    renderLibrary();
  });
  el.filterCorruptedBtn.addEventListener("click", () => {
    corruptedOnlyFilter = !corruptedOnlyFilter;
    renderLibrary();
  });

  el.deleteAllCorruptedBtn.addEventListener("click", async () => {
    const count = allLibraryFiles.filter((f) => f.corrupted).length;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Delete all ${count} corrupted audio files from your save folder?\n\nValid audio files will NOT be touched.`
    );
    if (!confirmed) return;

    el.deleteAllCorruptedBtn.disabled = true;
    el.deleteAllCorruptedBtn.textContent = "Deleting...";
    try {
      const res = await fetch("/api/files/delete-corrupted", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Could not delete corrupted files.");
      corruptedOnlyFilter = false;
      showToast(
        `Deleted ${data.deleted_count} corrupted files (${formatBytes(data.freed_bytes)} freed)`,
        "success",
        4500
      );
      loadLibrary();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    } finally {
      el.deleteAllCorruptedBtn.disabled = false;
    }
  });

  el.brandHome.addEventListener("click", (e) => {
    e.preventDefault();
    switchTab("convert");
  });

  el.tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  el.toggleOptionsBtn.addEventListener("click", () => {
    const willOpen = el.optionsDrawer.classList.contains("hidden");
    el.optionsDrawer.classList.toggle("hidden", !willOpen);
    el.toggleOptionsBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  });

  el.browseFolderBtn.addEventListener("click", async () => {
    el.browseFolderBtn.disabled = true;
    el.browseFolderBtn.textContent = "Opening...";
    try {
      const res = await fetch("/api/pick-folder", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Could not open folder picker");
      }
      if (data.output_dir) {
        el.settingsFolder.value = data.output_dir;
        syncSaveSettingsBtnLabel();
        showToast("Folder selected — click Save Settings to apply", "info", 3000);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not open folder picker", "error", 4000);
    } finally {
      el.browseFolderBtn.disabled = false;
      el.browseFolderBtn.textContent = "Browse";
    }
  });

  el.resetFolderBtn.addEventListener("click", () => {
    el.settingsFolder.value = defaultOutputDir;
    syncSaveSettingsBtnLabel();
  });

  el.saveSettingsBtn.addEventListener("click", saveSettings);
  el.settingsAiProvider.addEventListener("change", () => {
    syncAiProviderFields();
    if (el.settingsAiProvider.value === "ollama" && el.settingsAiModel.value.startsWith("gemini")) {
      el.settingsAiModel.value = "llama3.2";
    } else if (el.settingsAiProvider.value === "gemini" && !el.settingsAiModel.value.startsWith("gemini")) {
      el.settingsAiModel.value = "gemini-2.5-flash";
    }
  });

  el.aiForm.addEventListener("submit", handleAiSubmit);
  el.aiClearBtn.addEventListener("click", () => {
    aiChatHistory = [];
    renderAiChatThread();
    showToast("Started a new AI DJ chat", "info", 2000);
    el.aiPrompt.focus();
  });
  el.aiSetupBtn.addEventListener("click", () => {
    switchTab("settings");
    el.settingsAiProvider.focus();
  });
  el.aiChips.addEventListener("click", (event) => {
    const chip = event.target.closest(".ai-chip");
    if (!chip) return;
    el.aiPrompt.value = chip.dataset.prompt || "";
    el.aiPrompt.focus();
  });

  el.themeToggleBtn.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    applyTheme(isDark ? "light" : "dark");
  });

  el.clearArchiveBtn.addEventListener("click", async () => {
    const ok = await showConfirmModal({
      title: "Clear Download History?",
      message: "This clears your duplicate-skip archive so previously downloaded songs can be downloaded again.",
      confirmText: "Clear History",
      danger: true,
    });
    if (!ok) return;
    try {
      const res = await fetch("/api/clear-archive", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        el.settingsArchiveCount.textContent = "0 tracks in archive";
        showToast(`Cleared ${data.cleared || 0} archive entries`, "info");
      }
    } catch {
      showToast("Could not clear archive", "error");
    }
  });

  el.browseBackupBtn.addEventListener("click", async () => {
    el.browseBackupBtn.disabled = true;
    el.browseBackupBtn.textContent = "Opening...";
    try {
      const res = await fetch("/api/pick-folder?target=backup", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Could not open folder picker");
      if (data.output_dir) {
        el.settingsBackupFolder.value = data.output_dir;
        syncSaveSettingsBtnLabel();
        showToast("Backup folder selected — click Save Settings to apply", "info", 3000);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not open folder picker", "error", 4000);
    } finally {
      el.browseBackupBtn.disabled = false;
      el.browseBackupBtn.textContent = "Browse";
    }
  });

  el.backupLibraryBtn.addEventListener("click", async () => {
    const orig = el.backupLibraryBtn.textContent;
    el.backupLibraryBtn.disabled = true;
    el.backupLibraryBtn.textContent = "Backing up...";
    try {
      if (el.settingsBackupFolder.value.trim()) {
        await fetch("/api/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ backup_dir: el.settingsBackupFolder.value.trim() }),
        });
      }
      const res = await fetch("/api/backup", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Backup failed.");
      if (data.copied_count > 0) {
        showToast(
          `Backed up ${data.copied_count} new ${data.copied_count === 1 ? "track" : "tracks"} (${formatBytes(data.copied_bytes)}) to ${data.backup_dir}`,
          "success",
          5000
        );
      } else {
        showToast(
          `Backup is already up to date (${data.skipped_count} tracks)`,
          "info",
          3500
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Backup failed.", "error", 4500);
    } finally {
      el.backupLibraryBtn.disabled = false;
      el.backupLibraryBtn.textContent = orig;
    }
  });

  el.copyLanUrlBtn.addEventListener("click", async () => {
    const url = (el.settingsLanUrl.textContent || "").trim();
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Copied ${url}`, "success", 2400);
    } catch {
      showToast(url, "info", 3500);
    }
  });

  el.shutdownServerBtn.addEventListener("click", async () => {
    const ok = await showConfirmModal({
      title: "Stop Local Server?",
      message: "Sonivex will stop running until you launch start_silent.vbs or start.bat again.",
      confirmText: "Stop Server",
      danger: true,
    });
    if (!ok) return;
    el.shutdownServerBtn.disabled = true;
    try {
      await fetch("/api/shutdown", { method: "POST" });
      el.engineDot.classList.add("is-error");
      el.banner.classList.remove("hidden");
      el.bannerText.textContent = "Server stopped. Launch start_silent.vbs or start.bat to restart.";
      showToast("Local server stopped", "info", 5000);
    } catch {
      el.shutdownServerBtn.disabled = false;
    }
  });

  el.formatSelector.addEventListener("click", (event) => {
    const btn = event.target.closest(".seg-btn");
    if (!btn) return;
    applyFormat(btn.dataset.format);
  });

  el.bitrateSelector.addEventListener("click", (event) => {
    const btn = event.target.closest(".seg-btn");
    if (!btn) return;
    applyBitrate(btn.dataset.bitrate);
  });

  el.optBatch.addEventListener("change", () => {
    const isBatch = el.optBatch.checked;
    el.singleRow.classList.toggle("hidden", isBatch);
    el.batchRow.classList.toggle("hidden", !isBatch);
    hidePreview();
    hideSearchResults();
    setError("");
    syncOptionsBadge();
    if (isBatch) {
      el.batchInput.focus();
      updateBatchCount();
    } else {
      el.urlInput.focus();
    }
  });

  el.optPlaylist.addEventListener("change", syncOptionsBadge);

  el.optTrim.addEventListener("change", () => {
    el.trimRow.classList.toggle("hidden", !el.optTrim.checked);
    syncOptionsBadge();
    if (el.optTrim.checked) el.trimStart.focus();
  });

  el.trimClearBtn.addEventListener("click", () => {
    el.trimStart.value = "";
    el.trimEnd.value = "";
    if (el.trimRangeStart && el.trimRangeEnd) {
      el.trimRangeStart.value = "0";
      el.trimRangeEnd.value = el.trimRangeEnd.max || "100";
      updateTrimSliderUi(false);
    }
    el.trimStart.focus();
  });

  function parseTsToSec(str) {
    const t = String(str || "").trim();
    if (!t) return null;
    const parts = t.split(":").map((p) => Number(p));
    if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return null;
  }

  function syncVisualTrimFromPreview() {
    if (!el.trimVisualWrap) return;
    const dur =
      currentPreviewData && !currentPreviewData.is_playlist
        ? Math.floor(currentPreviewData.duration || 0)
        : 0;
    if (dur <= 0) {
      el.trimVisualWrap.classList.add("hidden");
      return;
    }
    el.trimVisualWrap.classList.remove("hidden");
    el.trimRangeStart.max = String(dur);
    el.trimRangeEnd.max = String(dur);
    el.trimRangeStart.value = "0";
    el.trimRangeEnd.value = String(dur);
    updateTrimSliderUi(false);
  }

  function updateTrimSliderUi(syncInputs = true) {
    if (!el.trimRangeStart || !el.trimRangeEnd) return;
    const max = Math.max(1, Number(el.trimRangeEnd.max) || 100);
    let s = Number(el.trimRangeStart.value) || 0;
    let e = Number(el.trimRangeEnd.value) || max;
    if (s >= e) {
      s = Math.max(0, e - 1);
      el.trimRangeStart.value = String(s);
    }
    const leftPct = (s / max) * 100;
    const rightPct = 100 - (e / max) * 100;
    el.trimSliderFill.style.left = `${leftPct}%`;
    el.trimSliderFill.style.right = `${rightPct}%`;
    el.trimDurationLabel.textContent = `Clip: ${formatDuration(s)} – ${formatDuration(e)} (${formatDuration(e - s)})`;
    if (syncInputs) {
      el.trimStart.value = s > 0 ? formatDuration(s) : "";
      el.trimEnd.value = e < max ? formatDuration(e) : "";
    }
  }

  function syncTrimSlidersFromInputs() {
    if (!el.trimVisualWrap || el.trimVisualWrap.classList.contains("hidden")) return;
    const max = Math.max(1, Number(el.trimRangeEnd.max) || 100);
    const s = parseTsToSec(el.trimStart.value);
    const e = parseTsToSec(el.trimEnd.value);
    el.trimRangeStart.value = String(s !== null ? Math.min(max - 1, Math.max(0, Math.floor(s))) : 0);
    el.trimRangeEnd.value = String(e !== null ? Math.min(max, Math.max(1, Math.floor(e))) : max);
    updateTrimSliderUi(false);
  }

  if (el.trimRangeStart && el.trimRangeEnd) {
    el.trimRangeStart.addEventListener("input", () => updateTrimSliderUi(true));
    el.trimRangeEnd.addEventListener("input", () => updateTrimSliderUi(true));
    el.trimStart.addEventListener("input", syncTrimSlidersFromInputs);
    el.trimEnd.addEventListener("input", syncTrimSlidersFromInputs);
  }

  if (el.trimPreviewBtn) {
    el.trimPreviewBtn.addEventListener("click", () => {
      const url = (currentPreviewData && currentPreviewData.url) || el.urlInput.value.trim();
      if (!isYouTubeUrl(url)) return;
      const startSec = Number(el.trimRangeStart.value) || 0;
      const endSec = Number(el.trimRangeEnd.value) || 0;
      const maxSec = Number(el.trimRangeEnd.max) || 0;
      trimPreviewEndSec = endSec > startSec && endSec < maxSec ? endSec : null;
      const streamKey = `trim:${url}`;
      const isAlreadyLoaded = currentlyPlayingFile === streamKey;
      if (isAlreadyLoaded) {
        el.libraryAudio.currentTime = startSec;
        el.libraryAudio.play().catch(() => {});
        return;
      }
      playLibraryFile({
        filename: streamKey,
        title: `Clip: ${(currentPreviewData && currentPreviewData.title) || "Preview"}`,
        url: `/api/stream?url=${encodeURIComponent(url)}`,
        cover_url: (currentPreviewData && currentPreviewData.thumbnail) || "",
        isStream: true,
        isTrimPreview: true,
      });
      const seekOnce = () => {
        el.libraryAudio.currentTime = startSec;
        el.libraryAudio.removeEventListener("loadedmetadata", seekOnce);
      };
      el.libraryAudio.addEventListener("loadedmetadata", seekOnce);
    });
  }

  el.optThumbnail.addEventListener("change", () => {
    localStorage.setItem("sonivex_thumbnail", el.optThumbnail.checked ? "1" : "0");
  });

  el.optMetadata.addEventListener("change", () => {
    localStorage.setItem("sonivex_metadata", el.optMetadata.checked ? "1" : "0");
  });

  el.batchInput.addEventListener("input", updateBatchCount);
  el.batchInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      el.form.requestSubmit();
    }
  });

  el.pasteBtn.addEventListener("click", async () => {
    setError("");
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (text) {
        el.urlInput.value = text;
        el.urlInput.focus();
        schedulePreviewCheck();
        el.pasteBtn.textContent = "Pasted ✓";
        setTimeout(() => {
          el.pasteBtn.textContent = "Paste";
        }, 900);
      } else {
        showToast("Clipboard is empty", "info", 2000);
      }
    } catch {
      el.urlInput.focus();
      setError("Clipboard access was blocked by the browser. Press Ctrl+V to paste.");
    }
  });

  el.clearQueueBtn.addEventListener("click", () => {
    fetch("/api/queue/clear", { method: "POST" })
      .then(() => showToast("Cleared finished jobs", "info", 2000));
  });

  el.openFolderBtn.addEventListener("click", openDownloadsFolder);

  el.libraryPlayerClose.addEventListener("click", stopAndClosePlayer);

  function syncPlayerModeButtons() {
    [el.playerShuffleBtn, el.sheetShuffleBtn].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle("is-active", shuffleEnabled);
      btn.title = shuffleEnabled ? "Shuffle: On" : "Shuffle: Off";
    });
    const repTitle =
      repeatMode === "one" ? "Repeat: One" : repeatMode === "all" ? "Repeat: All" : "Repeat: Off";
    const repSvg = (sz) =>
      repeatMode === "one"
        ? `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><text x="10" y="15" font-size="8" fill="currentColor" stroke="none">1</text></svg>`
        : `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
    if (el.playerRepeatBtn) {
      el.playerRepeatBtn.classList.toggle("is-active", repeatMode !== "off");
      el.playerRepeatBtn.title = repTitle;
      el.playerRepeatBtn.innerHTML = repSvg(14);
    }
    if (el.sheetRepeatBtn) {
      el.sheetRepeatBtn.classList.toggle("is-active", repeatMode !== "off");
      el.sheetRepeatBtn.title = repTitle;
      el.sheetRepeatBtn.innerHTML = repSvg(18);
    }
  }
  syncPlayerModeButtons();

  const handleToggleShuffle = () => {
    shuffleEnabled = !shuffleEnabled;
    localStorage.setItem("sonivex_shuffle", shuffleEnabled ? "1" : "0");
    syncPlayerModeButtons();
    showToast(`Shuffle ${shuffleEnabled ? "On" : "Off"}`, "info", 1800);
  };
  const handleCycleRepeat = () => {
    repeatMode = repeatMode === "off" ? "all" : repeatMode === "all" ? "one" : "off";
    localStorage.setItem("sonivex_repeat", repeatMode);
    syncPlayerModeButtons();
    showToast(`Repeat: ${repeatMode.toUpperCase()}`, "info", 1800);
  };
  if (el.playerShuffleBtn) el.playerShuffleBtn.addEventListener("click", handleToggleShuffle);
  if (el.sheetShuffleBtn) el.sheetShuffleBtn.addEventListener("click", handleToggleShuffle);
  if (el.playerRepeatBtn) el.playerRepeatBtn.addEventListener("click", handleCycleRepeat);
  if (el.sheetRepeatBtn) el.sheetRepeatBtn.addEventListener("click", handleCycleRepeat);

  function handleMiniPlayerTap() {
    if (!currentlyPlayingFile) return;
    if (window.matchMedia("(max-width: 640px)").matches) {
      setMobileSheetOpen(true);
      return;
    }
    jumpToActiveTrack();
  }

  function jumpToActiveTrack() {
    if (!currentlyPlayingFile || currentlyPlayingFile.startsWith("stream:") || currentlyPlayingFile.startsWith("trim:")) {
      return;
    }
    if (!el.viewSettings.classList.contains("hidden")) {
      switchTab("convert");
    }
    const rows = Array.from(el.libraryList.querySelectorAll(".track-row"));
    const match = rows.find((r) => r.dataset.filename === currentlyPlayingFile);
    if (match) {
      match.scrollIntoView({ behavior: "smooth", block: "center" });
      match.classList.remove("is-jump-flash");
      void match.offsetWidth;
      match.classList.add("is-jump-flash");
    }
  }
  if (el.playerMetaJump) el.playerMetaJump.addEventListener("click", handleMiniPlayerTap);
  if (el.libraryPlayerThumb) el.libraryPlayerThumb.addEventListener("click", handleMiniPlayerTap);

  if (el.sheetCollapseBtn) el.sheetCollapseBtn.addEventListener("click", () => setMobileSheetOpen(false));
  if (el.sheetCloseBtn) el.sheetCloseBtn.addEventListener("click", stopAndClosePlayer);

  // Swipe / drag down to dismiss Mobile Now Playing Sheet
  if (el.mobilePlayerSheet) {
    let dragStartY = 0;
    let dragStartTime = 0;
    let dragDeltaY = 0;
    let isDraggingSheet = false;

    el.mobilePlayerSheet.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        if (e.target && e.target.closest('input[type="range"]')) return;
        if (e.target && e.target.closest("#sheet-lyrics-card")) return;
        if (el.mobilePlayerSheet.scrollTop > 0) return;
        dragStartY = e.touches[0].clientY;
        dragStartTime = performance.now();
        dragDeltaY = 0;
        isDraggingSheet = true;
        el.mobilePlayerSheet.style.transition = "none";
      },
      { passive: true }
    );

    el.mobilePlayerSheet.addEventListener(
      "touchmove",
      (e) => {
        if (!isDraggingSheet || e.touches.length !== 1) return;
        const dy = e.touches[0].clientY - dragStartY;
        if (dy < -6 || el.mobilePlayerSheet.scrollTop > 0) {
          isDraggingSheet = false;
          dragDeltaY = 0;
          el.mobilePlayerSheet.style.transform = "";
          el.mobilePlayerSheet.style.borderRadius = "";
          el.mobilePlayerSheet.style.boxShadow = "";
          return;
        }
        if (dy <= 0) return;
        e.preventDefault();
        dragDeltaY = dy;
        const radius = Math.min(22, Math.round(dy * 0.25));
        el.mobilePlayerSheet.style.transform = `translateY(${dy}px)`;
        el.mobilePlayerSheet.style.borderRadius = `${radius}px ${radius}px 0 0`;
        el.mobilePlayerSheet.style.boxShadow = "0 -12px 32px rgba(0, 0, 0, 0.28)";
      },
      { passive: false }
    );

    const finishSheetDrag = () => {
      if (!isDraggingSheet) return;
      isDraggingSheet = false;
      const elapsed = Math.max(1, performance.now() - dragStartTime);
      const velocity = dragDeltaY / elapsed;
      if (dragDeltaY >= 110 || (dragDeltaY > 45 && velocity > 0.55)) {
        el.mobilePlayerSheet.style.transition = "transform 0.2s ease-out";
        el.mobilePlayerSheet.style.transform = "translateY(100%)";
        el.mobilePlayerSheet.style.borderRadius = "22px 22px 0 0";
        setTimeout(() => setMobileSheetOpen(false), 200);
      } else {
        el.mobilePlayerSheet.style.transition = "transform 0.2s ease-out, border-radius 0.2s ease-out";
        el.mobilePlayerSheet.style.transform = "translateY(0)";
        el.mobilePlayerSheet.style.borderRadius = "0px";
        el.mobilePlayerSheet.style.boxShadow = "";
      }
      dragDeltaY = 0;
    };

    el.mobilePlayerSheet.addEventListener("touchend", finishSheetDrag, { passive: true });
    el.mobilePlayerSheet.addEventListener("touchcancel", finishSheetDrag, { passive: true });
  }
  if (el.sheetPrevBtn) el.sheetPrevBtn.addEventListener("click", () => playAdjacentTrack(-1));
  if (el.sheetNextBtn) el.sheetNextBtn.addEventListener("click", () => playAdjacentTrack(1));
  if (el.sheetPlayBtn) {
    el.sheetPlayBtn.addEventListener("click", () => {
      if (!currentlyPlayingFile) return;
      if (el.libraryAudio.paused || el.libraryAudio.ended) {
        if (el.libraryAudio.ended) el.libraryAudio.currentTime = 0;
        el.libraryAudio.play().catch(() => {});
      } else {
        el.libraryAudio.pause();
      }
    });
  }
  if (el.sheetSeek) {
    el.sheetSeek.addEventListener("input", () => {
      const dur = el.libraryAudio.duration;
      const pct = Number(el.sheetSeek.value) || 0;
      el.sheetSeek.style.setProperty("--seek-pct", `${pct}%`);
      if (Number.isFinite(dur) && dur > 0) {
        el.libraryAudio.currentTime = (pct / 100) * dur;
        syncCustomPlayerUi();
      }
    });
  }

  // Restore saved volume (ignore null/0 so fresh sessions never start muted)
  const rawSavedVol = localStorage.getItem("sonivex_volume");
  if (rawSavedVol !== null) {
    const savedVol = Number(rawSavedVol);
    if (Number.isFinite(savedVol) && savedVol > 0 && savedVol <= 1) {
      el.libraryAudio.volume = savedVol;
    }
  }
  if (el.playerVolume) {
    el.playerVolume.value = String(el.libraryAudio.volume);
    el.playerVolume.addEventListener("input", () => {
      const v = Number(el.playerVolume.value);
      el.libraryAudio.volume = Math.max(0, Math.min(1, v));
      if (v > 0 && el.libraryAudio.muted) el.libraryAudio.muted = false;
      localStorage.setItem("sonivex_volume", String(el.libraryAudio.volume));
      syncCustomPlayerUi();
    });
  }

  el.playerPrevBtn.addEventListener("click", () => playAdjacentTrack(-1));
  el.playerNextBtn.addEventListener("click", () => playAdjacentTrack(1));
  if (el.playerPlayBtn) {
    el.playerPlayBtn.addEventListener("click", () => {
      if (!currentlyPlayingFile) return;
      if (el.libraryAudio.paused || el.libraryAudio.ended) {
        if (el.libraryAudio.ended) el.libraryAudio.currentTime = 0;
        el.libraryAudio.play().catch(() => {});
      } else {
        el.libraryAudio.pause();
      }
    });
  }
  if (el.playerSeek) {
    el.playerSeek.addEventListener("input", () => {
      const dur = el.libraryAudio.duration;
      const pct = Number(el.playerSeek.value) || 0;
      el.playerSeek.style.setProperty("--seek-pct", `${pct}%`);
      if (Number.isFinite(dur) && dur > 0) {
        el.libraryAudio.currentTime = (pct / 100) * dur;
        if (el.playerCurrentTime) el.playerCurrentTime.textContent = formatDuration(el.libraryAudio.currentTime);
      }
    });
  }
  if (el.playerMuteBtn) {
    el.playerMuteBtn.addEventListener("click", () => {
      el.libraryAudio.muted = !el.libraryAudio.muted;
      syncCustomPlayerUi();
    });
  }

  el.libraryAudio.addEventListener("play", () => {
    updateMediaSession();
    syncMediaSessionState();
    updatePlayingRowHighlight();
  });
  el.libraryAudio.addEventListener("playing", () => {
    updateMediaSession();
    syncMediaSessionState();
    updatePlayingRowHighlight();
  });
  el.libraryAudio.addEventListener("pause", () => {
    syncMediaSessionState();
    if (currentlyPlayingFile) saveLastTrackState(currentlyPlayingFile, el.libraryAudio.currentTime);
    updatePlayingRowHighlight();
  });
  el.libraryAudio.addEventListener("timeupdate", () => {
    if (trimPreviewEndSec !== null && el.libraryAudio.currentTime >= trimPreviewEndSec) {
      el.libraryAudio.pause();
      el.libraryAudio.currentTime = trimPreviewEndSec;
      trimPreviewEndSec = null;
    }
    const now = Date.now();
    if (currentlyPlayingFile && now - lastSavedTimeTick >= 5000) {
      lastSavedTimeTick = now;
      saveLastTrackState(currentlyPlayingFile, el.libraryAudio.currentTime);
    }
    syncCustomPlayerUi();
    syncActiveLyricLine();
  });
  el.libraryAudio.addEventListener("loadedmetadata", () => {
    syncCustomPlayerUi();
    syncMediaSessionState();
  });
  el.libraryAudio.addEventListener("volumechange", syncCustomPlayerUi);
  el.libraryAudio.addEventListener("ended", () => {
    if (repeatMode === "one" && currentlyPlayingFile) {
      el.libraryAudio.currentTime = 0;
      el.libraryAudio.play().catch(() => {});
      return;
    }
    if (currentlyPlayingFile && currentlyPlayingFile.startsWith("stream:")) {
      const idx = lastSearchResults.findIndex((item) => `stream:${item.url}` === currentlyPlayingFile);
      if (idx !== -1 && idx + 1 < lastSearchResults.length) {
        const next = lastSearchResults[idx + 1];
        playLibraryFile({
          filename: `stream:${next.url}`,
          title: `Preview: ${next.title}`,
          url: `/api/stream?url=${encodeURIComponent(next.url)}`,
          cover_url: next.thumbnail || "",
          isStream: true,
        });
        return;
      }
    } else if (currentlyPlayingFile) {
      if (playAdjacentTrack(1, true)) return;
    }
    updatePlayingRowHighlight();
  });
  el.libraryAudio.addEventListener("error", () => {
    showToast("Audio playback error — file may be missing or unsupported", "error");
    updatePlayingRowHighlight();
  });

  function toggleShortcutsModal(force) {
    if (!el.shortcutsModal) return;
    const isHidden = el.shortcutsModal.classList.contains("hidden");
    const shouldShow = typeof force === "boolean" ? force : isHidden;
    el.shortcutsModal.classList.toggle("hidden", !shouldShow);
    trackOverlayOpen("shortcuts", shouldShow);
    syncBodyModalOpen();
    if (shouldShow) {
      el.shortcutsModal.scrollTop = 0;
    }
  }

  [
    el.settingsFolder,
    el.settingsBackupFolder,
    el.settingsCleanTitles,
    el.settingsDvdSafe,
    el.settingsSponsorblock,
    el.settingsNormalize,
    el.settingsSkipDuplicates,
    el.settingsCookies,
    el.settingsAiProvider,
    el.settingsAiModel,
    el.settingsAiKey,
    el.settingsOllamaUrl,
  ].forEach((field) => {
    if (!field) return;
    field.addEventListener("input", syncSaveSettingsBtnLabel);
    field.addEventListener("change", syncSaveSettingsBtnLabel);
  });

  if (el.unsavedModalClose) {
    el.unsavedModalClose.addEventListener("click", () => setUnsavedModalOpen(false));
  }
  if (el.unsavedModal) {
    el.unsavedModal.addEventListener("click", (e) => {
      if (e.target === el.unsavedModal) setUnsavedModalOpen(false);
    });
  }
  if (el.unsavedDiscardBtn) {
    el.unsavedDiscardBtn.addEventListener("click", async () => {
      const dest = pendingTabAfterUnsaved || "convert";
      setUnsavedModalOpen(false);
      await loadSettings();
      switchTab(dest, true);
    });
  }
  if (el.unsavedSaveBtn) {
    el.unsavedSaveBtn.addEventListener("click", async () => {
      const dest = pendingTabAfterUnsaved || "convert";
      el.unsavedSaveBtn.disabled = true;
      const ok = await saveSettings();
      el.unsavedSaveBtn.disabled = false;
      if (ok) {
        setUnsavedModalOpen(false);
        switchTab(dest, true);
      }
    });
  }
  window.addEventListener("beforeunload", (e) => {
    if (!el.viewSettings.classList.contains("hidden") && isSettingsDirty()) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  let lastUsbDrivePaths = null;

  function renderUsbDrives(drives, announceChanges = false) {
    if (!el.usbDriveSelect) return;
    const list = Array.isArray(drives) ? drives : [];
    const prevSelected = el.usbDriveSelect.value;
    const nextPaths = list.map((d) => d.path);

    if (announceChanges && lastUsbDrivePaths !== null) {
      const added = list.filter((d) => !lastUsbDrivePaths.includes(d.path));
      const removed = lastUsbDrivePaths.filter((p) => !nextPaths.includes(p));
      if (added.length > 0) {
        showToast(`USB connected: ${added[0].label} (${added[0].letter})`, "info", 3200);
      } else if (removed.length > 0) {
        showToast("USB drive disconnected", "info", 2600);
      }
    }
    lastUsbDrivePaths = nextPaths;

    el.usbDriveSelect.innerHTML = "";
    if (list.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "No removable USB drives detected";
      el.usbDriveSelect.append(opt);
      el.syncUsbBtn.disabled = true;
      if (el.ejectUsbBtn) el.ejectUsbBtn.disabled = true;
    } else {
      list.forEach((dr) => {
        const opt = document.createElement("option");
        opt.value = dr.path;
        opt.textContent = `${dr.label} (${dr.letter}) · ${formatBytes(dr.free_bytes)} free`;
        el.usbDriveSelect.append(opt);
      });
      if (prevSelected && nextPaths.includes(prevSelected)) {
        el.usbDriveSelect.value = prevSelected;
      }
      el.syncUsbBtn.disabled = false;
      if (el.ejectUsbBtn) el.ejectUsbBtn.disabled = false;
      refreshUsbDiff();
    }
  }

  async function refreshUsbDiff() {
    if (!el.usbDriveSelect || !el.usbSyncStatus) return;
    const drivePath = el.usbDriveSelect.value;
    if (!drivePath) {
      el.usbSyncStatus.textContent = "Plug in a USB drive to sync new tracks with DVD-safe names & verification.";
      return;
    }
    try {
      const dvdSafe = Boolean(el.settingsDvdSafe && el.settingsDvdSafe.checked);
      const q = new URLSearchParams({
        drive_path: drivePath,
        subfolder: "Sonivex Music",
        dvd_safe: dvdSafe ? "true" : "false",
      });
      const r = await fetch(`/api/usb/diff?${q.toString()}`);
      if (!r.ok) return;
      const d = await r.json();
      if (d.same_drive) {
        el.usbSyncStatus.textContent =
          "Output folder is on this same drive — switch Output folder to C: to sync.";
      } else if (d.new_count === 0) {
        el.usbSyncStatus.textContent =
          d.total_count > 0
            ? `USB is up to date (${d.total_count} ${d.total_count === 1 ? "track" : "tracks"}) · ${formatBytes(d.usb_free_bytes)} free`
            : `Ready to sync · ${formatBytes(d.usb_free_bytes)} free`;
      } else {
        const spaceWarn = d.enough_space ? "" : " — not enough USB space";
        el.usbSyncStatus.textContent = `${d.new_count} new ${d.new_count === 1 ? "track" : "tracks"} ready to sync (${formatBytes(d.new_bytes)})${spaceWarn} · ${formatBytes(d.usb_free_bytes)} free`;
      }
    } catch {
      // Ignore transient diff errors
    }
  }

  if (el.usbDriveSelect) el.usbDriveSelect.addEventListener("change", refreshUsbDiff);
  if (el.settingsDvdSafe) el.settingsDvdSafe.addEventListener("change", refreshUsbDiff);

  function updateBulkActionsUi() {
    if (!el.bulkActionsBar) return;
    el.bulkActionsBar.classList.toggle("hidden", !selectMode);
    if (el.selectModeBtn) {
      el.selectModeBtn.textContent = selectMode ? "Done" : "Select";
      el.selectModeBtn.classList.toggle("btn-primary", selectMode);
      el.selectModeBtn.classList.toggle("btn-secondary", !selectMode);
    }
    const validNames = new Set(allLibraryFiles.map((f) => f.filename));
    for (const name of Array.from(selectedTrackFiles)) {
      if (!validNames.has(name)) selectedTrackFiles.delete(name);
    }
    const count = selectedTrackFiles.size;
    if (el.bulkCountLabel) el.bulkCountLabel.textContent = `${count} selected`;
    if (el.bulkMoveBtn) el.bulkMoveBtn.disabled = count === 0;
    if (el.bulkZipBtn) el.bulkZipBtn.disabled = count === 0;
    if (el.bulkDeleteBtn) el.bulkDeleteBtn.disabled = count === 0;
    if (el.bulkSelectAllBtn) {
      const visibleCount = lastRenderedLibraryFiles.length;
      el.bulkSelectAllBtn.textContent =
        visibleCount > 0 && count >= visibleCount ? "Clear All" : "Select All";
    }
    if (count === 0 && el.bulkMoveRow) el.bulkMoveRow.classList.add("hidden");
  }

  function toggleTrackSelection(filename, rowEl, forceChecked) {
    const next = typeof forceChecked === "boolean" ? forceChecked : !selectedTrackFiles.has(filename);
    if (next) selectedTrackFiles.add(filename);
    else selectedTrackFiles.delete(filename);
    if (rowEl) {
      rowEl.classList.toggle("is-selected", next);
      const cb = rowEl.querySelector(".track-select-cb");
      if (cb) cb.checked = next;
    }
    updateBulkActionsUi();
  }

  if (el.selectModeBtn) {
    el.selectModeBtn.addEventListener("click", () => {
      selectMode = !selectMode;
      if (!selectMode) {
        selectedTrackFiles.clear();
        if (el.bulkMoveRow) el.bulkMoveRow.classList.add("hidden");
      }
      updateBulkActionsUi();
      renderLibrary();
    });
  }

  if (el.bulkSelectAllBtn) {
    el.bulkSelectAllBtn.addEventListener("click", () => {
      const visible = lastRenderedLibraryFiles;
      const allSelected = visible.length > 0 && visible.every((f) => selectedTrackFiles.has(f.filename));
      if (allSelected) {
        selectedTrackFiles.clear();
      } else {
        visible.forEach((f) => selectedTrackFiles.add(f.filename));
      }
      updateBulkActionsUi();
      renderLibrary();
    });
  }

  if (el.bulkMoveBtn && el.bulkMoveRow) {
    el.bulkMoveBtn.addEventListener("click", () => {
      el.bulkMoveRow.classList.toggle("hidden");
      if (!el.bulkMoveRow.classList.contains("hidden") && el.bulkMoveInput) {
        el.bulkMoveInput.value = "";
        el.bulkMoveInput.focus();
      }
    });
  }

  if (el.bulkMoveCancelBtn && el.bulkMoveRow) {
    el.bulkMoveCancelBtn.addEventListener("click", () => {
      el.bulkMoveRow.classList.add("hidden");
    });
  }

  if (el.bulkMoveApplyBtn) {
    el.bulkMoveApplyBtn.addEventListener("click", async () => {
      const filenames = Array.from(selectedTrackFiles);
      if (filenames.length === 0) return;
      const targetFolder = (el.bulkMoveInput && el.bulkMoveInput.value.trim()) || "";
      el.bulkMoveApplyBtn.disabled = true;
      try {
        const r = await fetch("/api/files/bulk-move", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filenames, target_folder: targetFolder }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || "Move failed.");
        const destLabel = d.folder || "root folder";
        showToast(`Moved ${d.moved} ${d.moved === 1 ? "track" : "tracks"} to ${destLabel}`, "success");
        selectedTrackFiles.clear();
        if (el.bulkMoveRow) el.bulkMoveRow.classList.add("hidden");
        selectMode = false;
        updateBulkActionsUi();
        await loadLibrary();
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Could not move tracks", "error");
      } finally {
        el.bulkMoveApplyBtn.disabled = false;
      }
    });
  }

  if (el.bulkZipBtn) {
    el.bulkZipBtn.addEventListener("click", async () => {
      const filenames = Array.from(selectedTrackFiles);
      if (filenames.length === 0) return;
      el.bulkZipBtn.disabled = true;
      const orig = el.bulkZipBtn.textContent;
      el.bulkZipBtn.textContent = "Zipping...";
      try {
        const r = await fetch("/api/files/zip-selected", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filenames }),
        });
        if (!r.ok) throw new Error("Could not create ZIP.");
        const blob = await r.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "sonivex-selected.zip";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        showToast(`Downloaded ZIP (${filenames.length} tracks)`, "success");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "ZIP failed", "error");
      } finally {
        el.bulkZipBtn.textContent = orig;
        updateBulkActionsUi();
      }
    });
  }

  if (el.bulkDeleteBtn) {
    el.bulkDeleteBtn.addEventListener("click", async () => {
      const filenames = Array.from(selectedTrackFiles);
      if (filenames.length === 0) return;
      const ok = await showConfirmModal({
        title: `Delete ${filenames.length} ${filenames.length === 1 ? "Track" : "Tracks"}?`,
        message: "Selected audio files will be permanently deleted from your save folder.",
        confirmText: "Delete Selected",
        danger: true,
      });
      if (!ok) return;
      if (currentlyPlayingFile && selectedTrackFiles.has(currentlyPlayingFile)) {
        stopAndClosePlayer();
      }
      el.bulkDeleteBtn.disabled = true;
      try {
        const r = await fetch("/api/files/bulk-delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filenames }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || "Delete failed.");
        showToast(`Deleted ${d.deleted} ${d.deleted === 1 ? "track" : "tracks"}`, "info");
        selectedTrackFiles.clear();
        selectMode = false;
        updateBulkActionsUi();
        await loadLibrary();
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Delete failed", "error");
      } finally {
        updateBulkActionsUi();
      }
    });
  }

  async function loadUsbDrives() {
    if (!el.usbDriveSelect) return;
    try {
      const r = await fetch("/api/usb/drives");
      if (!r.ok) return;
      const d = await r.json();
      renderUsbDrives(d.drives || [], false);
    } catch {
      // Ignore
    }
  }

  if (el.refreshUsbBtn) el.refreshUsbBtn.addEventListener("click", loadUsbDrives);
  if (el.ejectUsbBtn) {
    el.ejectUsbBtn.addEventListener("click", async () => {
      const drivePath = el.usbDriveSelect.value;
      if (!drivePath) return;
      const driveLabelText = el.usbDriveSelect.options[el.usbDriveSelect.selectedIndex]?.textContent || drivePath;
      const ok = await showConfirmModal({
        title: "Safely Eject USB?",
        message: `Unmount ${driveLabelText} so you can unplug it safely.`,
        confirmText: "Eject USB",
      });
      if (!ok) return;
      el.ejectUsbBtn.disabled = true;
      el.ejectUsbBtn.textContent = "Ejecting...";
      try {
        const r = await fetch("/api/usb/eject", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ drive_path: drivePath }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || "Could not eject USB drive.");
        el.usbSyncStatus.textContent = `Safely ejected ${d.label} (${d.ejected}). You can unplug it now.`;
        showToast(`Safely ejected ${d.label} (${d.ejected})`, "success", 4000);
        setTimeout(loadUsbDrives, 1200);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not eject USB drive.";
        showToast(msg, "error", 4500);
      } finally {
        el.ejectUsbBtn.disabled = false;
        el.ejectUsbBtn.textContent = "Eject";
      }
    });
  }
  if (el.syncUsbBtn) {
    el.syncUsbBtn.addEventListener("click", async () => {
      const drivePath = el.usbDriveSelect.value;
      if (!drivePath) {
        showToast("Plug in a USB drive and click Scan", "info");
        return;
      }
      el.syncUsbBtn.disabled = true;
      el.syncUsbBtn.textContent = "Syncing...";
      el.usbSyncStatus.textContent = "Copying & verifying tracks on USB...";
      try {
        const r = await fetch("/api/usb/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            drive_path: drivePath,
            subfolder: "Sonivex Music",
            dvd_safe: Boolean(el.settingsDvdSafe && el.settingsDvdSafe.checked),
          }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || "USB sync failed.");
        el.usbSyncStatus.textContent = `Synced ${d.copied_count} new (${d.skipped_count} up to date, ${d.verified_count} verified) · ${formatBytes(d.usb_free_bytes)} free`;
        showToast(`USB Sync complete (${d.copied_count} new, ${d.verified_count} verified)`, "success", 4500);
        loadUsbDrives();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "USB sync failed.";
        el.usbSyncStatus.textContent = msg;
        showToast(msg, "error", 4500);
      } finally {
        el.syncUsbBtn.disabled = false;
        el.syncUsbBtn.textContent = "Sync USB";
      }
    });
  }

  let isReencodingNow = false;

  async function pollReencodeStatus() {
    if (!el.reencodeStatusText) return;
    try {
      const r = await fetch("/api/files/reencode/status");
      if (!r.ok) return;
      const d = await r.json();
      isReencodingNow = Boolean(d.running);
      if (d.running) {
        el.reencodeLibraryBtn.disabled = false;
        el.reencodeLibraryBtn.classList.remove("btn-secondary");
        el.reencodeLibraryBtn.classList.add("btn-danger-ghost");
        el.reencodeLibraryBtn.textContent = `Cancel (${d.done}/${d.total})`;
        el.reencodeStatusText.textContent = `Re-encoding (${d.done}/${d.total}): ${d.current || ""}`;
        clearTimeout(reencodePollTimer);
        reencodePollTimer = setTimeout(pollReencodeStatus, 1500);
      } else {
        el.reencodeLibraryBtn.disabled = false;
        el.reencodeLibraryBtn.classList.remove("btn-danger-ghost");
        el.reencodeLibraryBtn.classList.add("btn-secondary");
        el.reencodeLibraryBtn.textContent = "Re-Encode All";
        if (d.total > 0 || d.skipped > 0) {
          const skipNote = d.skipped ? `, ${d.skipped} already normalized` : "";
          const failNote = d.failed ? `, ${d.failed} skipped/locked` : "";
          const stateLabel = d.cancelled ? "Cancelled" : "Done";
          el.reencodeStatusText.textContent = `${stateLabel}: ${d.done}/${d.total} normalized${skipNote}${failNote}`;
        }
      }
    } catch {
      // Ignore
    }
  }

  if (el.reencodeLibraryBtn) {
    el.reencodeLibraryBtn.addEventListener("click", async () => {
      if (isReencodingNow) {
        el.reencodeLibraryBtn.disabled = true;
        el.reencodeLibraryBtn.textContent = "Cancelling...";
        await fetch("/api/files/reencode/cancel", { method: "POST" }).catch(() => {});
        showToast("Stopping after current track...", "info", 2500);
        pollReencodeStatus();
        return;
      }
      const confirmed = await showConfirmModal({
        title: "Fix & Normalize Library?",
        message:
          "Re-encode un-normalized tracks in your save folder to 44.1 kHz MP3 (ID3v2.3) with -14 LUFS loudness normalization. Already-normalized tracks are skipped automatically.",
        confirmText: "Start Re-Encode",
      });
      if (!confirmed) return;
      // Release any active playback handle so Windows never locks a file being replaced
      if (currentlyPlayingFile) {
        stopAndClosePlayer();
      }
      el.reencodeLibraryBtn.disabled = true;
      try {
        const r = await fetch("/api/files/reencode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bitrate: selectedBitrate,
            normalize: true,
            dvd_safe_names: Boolean(el.settingsDvdSafe && el.settingsDvdSafe.checked),
          }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || "Could not start re-encode.");
        if (d.already_normalized) {
          el.reencodeLibraryBtn.disabled = false;
          el.reencodeStatusText.textContent = `All ${d.skipped} tracks are already normalized.`;
          showToast(`All ${d.skipped} tracks are already normalized!`, "success", 3500);
          return;
        }
        showToast(`Started normalizing ${d.total} tracks (${d.skipped || 0} skipped)`, "info", 3500);
        pollReencodeStatus();
      } catch (err) {
        el.reencodeLibraryBtn.disabled = false;
        showToast(err instanceof Error ? err.message : "Re-encode failed", "error");
      }
    });
  }

  // Synced Lyrics Modal (LRCLIB + Offline Cache + 60fps RAF + Tap-to-Seek)
  let currentLyricsFilename = null;
  let currentLyricsLines = [];
  let activeLyricIndex = -1;
  let lyricsRafId = null;
  let userLyricsScrollUntil = 0;
  let lyricsManualDetached = false;
  let sheetLyricsDetached = false;
  let lyricsIdleTimer = null;

  function setLyricsDetached(detached) {
    lyricsManualDetached = Boolean(detached);
    if (el.lyricsSyncPill) {
      const show =
        lyricsManualDetached &&
        currentLyricsLines.length > 0 &&
        el.lyricsModal &&
        !el.lyricsModal.classList.contains("hidden");
      el.lyricsSyncPill.classList.toggle("hidden", !show);
    }
  }

  function setSheetLyricsDetached(detached) {
    sheetLyricsDetached = Boolean(detached);
    if (el.sheetLyricsSyncPill) {
      const show =
        sheetLyricsDetached &&
        currentLyricsLines.length > 0 &&
        el.mobilePlayerSheet &&
        !el.mobilePlayerSheet.classList.contains("hidden");
      el.sheetLyricsSyncPill.classList.toggle("hidden", !show);
    }
  }

  function clearLyricsIdle() {
    clearTimeout(lyricsIdleTimer);
    lyricsIdleTimer = null;
    document.body.classList.remove("lyrics-idle");
  }

  function scheduleLyricsIdle() {
    clearTimeout(lyricsIdleTimer);
    document.body.classList.remove("lyrics-idle");
    const isDesktopStageOpen =
      el.lyricsModal && !el.lyricsModal.classList.contains("hidden") && window.innerWidth > 640;
    const isPlayingNow =
      el.libraryAudio && !el.libraryAudio.paused && !el.libraryAudio.ended;
    if (!isDesktopStageOpen || !isPlayingNow) return;
    lyricsIdleTimer = setTimeout(() => {
      const stillOpen =
        el.lyricsModal && !el.lyricsModal.classList.contains("hidden") && window.innerWidth > 640;
      const stillPlaying =
        el.libraryAudio && !el.libraryAudio.paused && !el.libraryAudio.ended;
      if (stillOpen && stillPlaying) {
        document.body.classList.add("lyrics-idle");
      }
    }, 3000);
  }

  ["mousemove", "mousedown", "keydown", "wheel", "touchstart"].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        if (el.lyricsModal && !el.lyricsModal.classList.contains("hidden")) {
          scheduleLyricsIdle();
        }
      },
      { passive: true }
    );
  });

  [el.lyricsModal, el.sheetLyricsBody].forEach((box) => {
    if (!box) return;
    const pauseAutoScroll = () => {
      userLyricsScrollUntil = Date.now() + 4000;
      if (currentLyricsLines.length > 0) {
        if (box === el.lyricsModal) setLyricsDetached(true);
        else if (box === el.sheetLyricsBody) setSheetLyricsDetached(true);
      }
    };
    box.addEventListener("wheel", pauseAutoScroll, { passive: true });
    box.addEventListener("touchstart", pauseAutoScroll, { passive: true });
  });

  if (el.lyricsSyncPill) {
    el.lyricsSyncPill.addEventListener("click", () => {
      userLyricsScrollUntil = 0;
      setLyricsDetached(false);
      syncActiveLyricLine(true);
    });
  }
  if (el.sheetLyricsSyncPill) {
    el.sheetLyricsSyncPill.addEventListener("click", () => {
      userLyricsScrollUntil = 0;
      setSheetLyricsDetached(false);
      syncActiveLyricLine(true);
    });
  }

  function isAnyLyricsSurfaceOpen() {
    const modalOpen = Boolean(el.lyricsModal && !el.lyricsModal.classList.contains("hidden"));
    const sheetOpen = Boolean(el.mobilePlayerSheet && !el.mobilePlayerSheet.classList.contains("hidden"));
    return modalOpen || sheetOpen;
  }

  function stopLyricsRaf() {
    if (lyricsRafId !== null) {
      cancelAnimationFrame(lyricsRafId);
      lyricsRafId = null;
    }
  }

  function startLyricsRaf() {
    stopLyricsRaf();
    const tick = () => {
      if (!isAnyLyricsSurfaceOpen() || !currentLyricsLines.length) {
        lyricsRafId = null;
        return;
      }
      syncActiveLyricLine(false);
      if (el.libraryAudio && !el.libraryAudio.paused && !el.libraryAudio.ended) {
        lyricsRafId = requestAnimationFrame(tick);
      } else {
        lyricsRafId = null;
      }
    };
    lyricsRafId = requestAnimationFrame(tick);
  }

  if (el.libraryAudio) {
    el.libraryAudio.addEventListener("play", () => {
      if (isAnyLyricsSurfaceOpen() && currentLyricsLines.length) {
        startLyricsRaf();
      }
      if (el.lyricsModal && !el.lyricsModal.classList.contains("hidden")) {
        scheduleLyricsIdle();
      }
    });
    el.libraryAudio.addEventListener("pause", () => {
      stopLyricsRaf();
      clearLyricsIdle();
    });
    el.libraryAudio.addEventListener("ended", () => {
      stopLyricsRaf();
      clearLyricsIdle();
    });
  }

  function setLyricsModalOpen(open) {
    if (!el.lyricsModal) return;
    el.lyricsModal.classList.toggle("hidden", !open);
    if (el.playerLyricsBtn) el.playerLyricsBtn.classList.toggle("is-active", open);
    trackOverlayOpen("lyrics", open);
    syncBodyModalOpen();
    if (open) {
      setLyricsDetached(false);
      loadLyricsForCurrentTrack(false);
      scheduleLyricsIdle();
    } else {
      setLyricsDetached(false);
      clearLyricsIdle();
      if (!isAnyLyricsSurfaceOpen()) stopLyricsRaf();
    }
  }

  function getLyricsContainers() {
    return [el.lyricsBody, el.sheetLyricsBody].filter(Boolean);
  }

  function syncActiveLyricLine(forceScroll = false) {
    if (!isAnyLyricsSurfaceOpen()) return;
    if (!currentLyricsLines.length || !el.libraryAudio) return;
    const now = (el.libraryAudio.currentTime || 0) + 0.12;
    let nextIdx = -1;
    for (let i = 0; i < currentLyricsLines.length; i++) {
      if (currentLyricsLines[i].time <= now) nextIdx = i;
      else break;
    }
    if (nextIdx === activeLyricIndex && !forceScroll) return;
    activeLyricIndex = nextIdx;
    getLyricsContainers().forEach((container) => {
      const nodes = container.querySelectorAll(".lyric-line");
      nodes.forEach((node, idx) => {
        node.classList.toggle("is-active", idx === activeLyricIndex);
        node.classList.toggle("is-past", activeLyricIndex >= 0 && idx < activeLyricIndex);
      });
      if (activeLyricIndex >= 0 && nodes[activeLyricIndex] && container.offsetParent !== null) {
        const isDesktop = container === el.lyricsBody;
        const canAutoScroll = isDesktop
          ? forceScroll || !lyricsManualDetached
          : forceScroll || !sheetLyricsDetached;
        if (canAutoScroll) {
          const activeEl = nodes[activeLyricIndex];
          const scroller = isDesktop && el.lyricsModal ? el.lyricsModal : container;
          const sRect = scroller.getBoundingClientRect();
          const aRect = activeEl.getBoundingClientRect();
          const targetTop =
            scroller.scrollTop + (aRect.top - sRect.top) - scroller.clientHeight / 2 + aRect.height / 2;
          scroller.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
        }
      }
    });
  }

  let streamLyricsPollTimer = null;

  function stopStreamLyricsPoll() {
    if (streamLyricsPollTimer !== null) {
      clearTimeout(streamLyricsPollTimer);
      streamLyricsPollTimer = null;
    }
  }

  function renderSyncedLyricLines(lines) {
    currentLyricsLines = lines;
    activeLyricIndex = -1;
    renderLyricsContainers((container) => {
      lines.forEach((line) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lyric-line";
        btn.dataset.time = String(line.time);
        btn.textContent = line.text || "♪";
        btn.addEventListener("click", () => {
          if (!el.libraryAudio) return;
          el.libraryAudio.currentTime = line.time;
          if (el.libraryAudio.paused) el.libraryAudio.play().catch(() => {});
          setLyricsDetached(false);
          setSheetLyricsDetached(false);
          syncActiveLyricLine(true);
          startLyricsRaf();
        });
        container.append(btn);
      });
    });
    syncActiveLyricLine(true);
    startLyricsRaf();
  }

  function pollStreamLyricsAlignment(fname, pollUrl, attempt = 0) {
    stopStreamLyricsPoll();
    if (attempt >= 30 || currentLyricsFilename !== fname) return;
    streamLyricsPollTimer = setTimeout(async () => {
      streamLyricsPollTimer = null;
      if (currentLyricsFilename !== fname) return;
      try {
        const r = await fetch(pollUrl);
        if (!r.ok) return;
        const d = await r.json();
        if (currentLyricsFilename !== fname) return;
        if (d.aligned && d.synced && Array.isArray(d.lines) && d.lines.length > 0) {
          renderSyncedLyricLines(d.lines);
          return;
        }
        if (d.aligning) {
          pollStreamLyricsAlignment(fname, pollUrl, attempt + 1);
        }
      } catch {
        // Ignore transient poll error
      }
    }, 2500);
  }

  function renderLyricsContainers(htmlOrBuilder) {
    getLyricsContainers().forEach((container) => {
      if (typeof htmlOrBuilder === "string") {
        container.innerHTML = htmlOrBuilder;
      } else {
        container.innerHTML = "";
        htmlOrBuilder(container);
      }
    });
  }

  async function loadLyricsForCurrentTrack(forceRefresh = false) {
    const containers = getLyricsContainers();
    if (!containers.length) return;
    const fname = currentlyPlayingFile;
    if (!fname) {
      stopStreamLyricsPoll();
      currentLyricsFilename = null;
      currentLyricsLines = [];
      activeLyricIndex = -1;
      stopLyricsRaf();
      if (el.lyricsModalTitle) el.lyricsModalTitle.textContent = "Lyrics";
      if (el.lyricsModalSub) {
        el.lyricsModalSub.textContent = "";
        el.lyricsModalSub.classList.add("hidden");
      }
      renderLyricsContainers('<p class="lyrics-status">Play a track to view lyrics.</p>');
      return;
    }
    const isStreamPreview = String(fname).startsWith("stream:") || String(fname).startsWith("trim:");
    if (!forceRefresh && currentLyricsFilename === fname && (currentLyricsLines.length > 0 || containers[0].querySelector(".lyrics-plain"))) {
      syncActiveLyricLine(true);
      if (currentLyricsLines.length > 0) startLyricsRaf();
      return;
    }
    stopStreamLyricsPoll();
    currentLyricsFilename = fname;
    currentLyricsLines = [];
    activeLyricIndex = -1;
    stopLyricsRaf();
    const rawTitle = (el.libraryPlayerTitle && el.libraryPlayerTitle.textContent) || fname;
    const displayTitle = rawTitle.replace(/^(?:Preview|Clip)\s*:\s*/i, "").trim() || fname;
    if (el.lyricsModalTitle) el.lyricsModalTitle.textContent = displayTitle;
    if (el.lyricsModalSub) {
      el.lyricsModalSub.textContent = "";
      el.lyricsModalSub.classList.add("hidden");
    }
    renderLyricsContainers('<p class="lyrics-status">Loading lyrics...</p>');

    try {
      let url;
      let pollUrl = "";
      if (isStreamPreview) {
        const dur = Number.isFinite(el.libraryAudio && el.libraryAudio.duration)
          ? Math.round(el.libraryAudio.duration)
          : 0;
        const streamYtUrl = String(fname).startsWith("stream:")
          ? String(fname).slice("stream:".length)
          : ((el.urlInput && el.urlInput.value.trim()) || "");
        const qs = new URLSearchParams({ title: displayTitle, duration: String(dur) });
        if (streamYtUrl) qs.set("url", streamYtUrl);
        pollUrl = `/api/lyrics-query?${qs.toString()}`;
        if (forceRefresh) qs.set("refresh", "1");
        url = `/api/lyrics-query?${qs.toString()}`;
      } else {
        const encoded = fname.split("/").map(encodeURIComponent).join("/");
        url = forceRefresh ? `/api/lyrics/${encoded}?refresh=1` : `/api/lyrics/${encoded}`;
      }
      const r = await fetch(url);
      if (!r.ok) throw new Error("Lyrics unavailable");
      const d = await r.json();
      if (currentLyricsFilename !== fname) return;

      if (d.title) {
        el.lyricsModalTitle.textContent = d.artist ? `${d.artist} — ${d.title}` : d.title;
      }
      if (d.found && d.synced && Array.isArray(d.lines) && d.lines.length > 0) {
        if (el.lyricsModalSub) {
          el.lyricsModalSub.textContent = "";
          el.lyricsModalSub.classList.add("hidden");
        }
        renderSyncedLyricLines(d.lines);
        if (isStreamPreview && d.aligning && pollUrl) {
          pollStreamLyricsAlignment(fname, pollUrl, 0);
        }
      } else if (d.found && d.plain) {
        if (el.lyricsModalSub) {
          el.lyricsModalSub.textContent = "";
          el.lyricsModalSub.classList.add("hidden");
        }
        renderLyricsContainers((container) => {
          const pre = document.createElement("pre");
          pre.className = "lyrics-plain";
          pre.textContent = d.plain;
          container.append(pre);
        });
        if (isStreamPreview && d.aligning && pollUrl) {
          pollStreamLyricsAlignment(fname, pollUrl, 0);
        }
      } else {
        if (el.lyricsModalSub) {
          el.lyricsModalSub.textContent = "";
          el.lyricsModalSub.classList.add("hidden");
        }
        renderLyricsContainers('<p class="lyrics-status">No lyrics found for this track yet.</p>');
      }
    } catch {
      if (currentLyricsFilename !== fname) return;
      if (el.lyricsModalSub) {
        el.lyricsModalSub.textContent = "";
        el.lyricsModalSub.classList.add("hidden");
      }
      renderLyricsContainers('<p class="lyrics-status">Could not fetch lyrics right now. Check your internet connection or tap Refresh.</p>');
    }
  }

  if (el.playerLyricsBtn) {
    el.playerLyricsBtn.addEventListener("click", () => {
      const isOpen = el.lyricsModal && !el.lyricsModal.classList.contains("hidden");
      setLyricsModalOpen(!isOpen);
    });
  }
  if (el.sheetLyricsExpandBtn) {
    el.sheetLyricsExpandBtn.addEventListener("click", () => {
      setLyricsModalOpen(true);
    });
  }
  if (el.lyricsMobileCloseBtn) {
    el.lyricsMobileCloseBtn.addEventListener("click", () => {
      setLyricsModalOpen(false);
    });
  }
  if (el.lyricsMobileSeek) {
    el.lyricsMobileSeek.addEventListener("input", () => {
      const pct = Number(el.lyricsMobileSeek.value) || 0;
      el.lyricsMobileSeek.style.setProperty("--seek-pct", `${pct}%`);
      const dur = Number.isFinite(el.libraryAudio.duration) ? el.libraryAudio.duration : 0;
      if (dur > 0) {
        const nextSec = (pct / 100) * dur;
        el.libraryAudio.currentTime = nextSec;
        if (el.lyricsMobileCurrentTime) el.lyricsMobileCurrentTime.textContent = formatDuration(nextSec) || "0:00";
      }
      syncActiveLyricLine(true);
    });
  }
  if (el.lyricsMobilePlayBtn) {
    el.lyricsMobilePlayBtn.addEventListener("click", () => {
      if (!el.libraryAudio) return;
      if (el.libraryAudio.paused || el.libraryAudio.ended) {
        if (el.libraryAudio.ended) el.libraryAudio.currentTime = 0;
        el.libraryAudio.play().catch(() => {});
      } else {
        el.libraryAudio.pause();
      }
    });
  }
  if (el.sheetLyricsRefresh) {
    el.sheetLyricsRefresh.addEventListener("click", () => loadLyricsForCurrentTrack(true));
  }
  if (el.lyricsModalClose) {
    el.lyricsModalClose.addEventListener("click", () => setLyricsModalOpen(false));
  }
  if (el.lyricsRefreshBtn) {
    el.lyricsRefreshBtn.addEventListener("click", () => loadLyricsForCurrentTrack(true));
  }

  if (el.shortcutsModalClose) {
    el.shortcutsModalClose.addEventListener("click", () => toggleShortcutsModal(false));
  }
  if (el.shortcutsModal) {
    el.shortcutsModal.addEventListener("click", (e) => {
      if (e.target === el.shortcutsModal) toggleShortcutsModal(false);
    });
  }

  // Global Keyboard Shortcuts (ignored while typing in inputs/textareas/selects)
  document.addEventListener("keydown", (event) => {
    // Ctrl + / (or Cmd + /) toggles Keyboard Shortcuts modal anywhere
    if ((event.ctrlKey || event.metaKey) && event.key === "/") {
      event.preventDefault();
      toggleShortcutsModal();
      return;
    }

    const target = event.target;
    const isTyping =
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable);

    if (event.key === "Escape") {
      const closeById = {
        confirm: () => closeConfirmModal(false),
        unsaved: () => setUnsavedModalOpen(false),
        shortcuts: () => toggleShortcutsModal(false),
        lyrics: () => setLyricsModalOpen(false),
        sheet: () => setMobileSheetOpen(false),
      };
      const nodeById = {
        confirm: el.confirmModal,
        unsaved: el.unsavedModal,
        shortcuts: el.shortcutsModal,
        lyrics: el.lyricsModal,
        sheet: el.mobilePlayerSheet,
      };
      while (overlayStack.length > 0) {
        const topId = overlayStack[overlayStack.length - 1];
        const node = nodeById[topId];
        if (node && !node.classList.contains("hidden")) {
          closeById[topId]();
          return;
        }
        overlayStack.pop();
      }
      if (!el.viewSettings.classList.contains("hidden")) {
        switchTab("convert");
      } else if (!el.searchWrap.classList.contains("hidden")) {
        hideSearchResults();
      } else if (isTyping) {
        target.blur();
      }
      return;
    }

    if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === "?") {
      event.preventDefault();
      toggleShortcutsModal();
    } else if (event.key === "/") {
      event.preventDefault();
      switchTab("convert");
      if (el.optBatch.checked) {
        el.batchInput.focus();
      } else {
        el.urlInput.focus();
        el.urlInput.select();
      }
    } else if ((event.key === "l" || event.key === "L") && currentlyPlayingFile) {
      event.preventDefault();
      const isOpen = el.lyricsModal && !el.lyricsModal.classList.contains("hidden");
      setLyricsModalOpen(!isOpen);
    } else if (event.code === "Space" && currentlyPlayingFile) {
      event.preventDefault();
      if (el.libraryAudio.paused || el.libraryAudio.ended) {
        if (el.libraryAudio.ended) el.libraryAudio.currentTime = 0;
        el.libraryAudio.play().catch(() => {});
      } else {
        el.libraryAudio.pause();
      }
    } else if (event.shiftKey && event.key === "ArrowLeft" && currentlyPlayingFile) {
      event.preventDefault();
      playAdjacentTrack(-1);
    } else if (event.shiftKey && event.key === "ArrowRight" && currentlyPlayingFile) {
      event.preventDefault();
      playAdjacentTrack(1);
    }
  });

  // Live Dynamic Sync (Library, USB Drives, Settings, Re-encode & Asset Hot-Reload)
  let liveEventSource = null;
  let liveStateCache = null;
  let pendingAutoReload = false;
  let pendingLibraryRefresh = false;

  function hotSwapStylesheet(cssVersion) {
    const link = document.querySelector('link[rel="stylesheet"][href*="/static/styles.css"]');
    if (!link) return;
    const nextHref = `/static/styles.css?v=${encodeURIComponent(cssVersion)}`;
    if (link.getAttribute("href") !== nextHref) {
      link.setAttribute("href", nextHref);
    }
  }

  function isSafeToAutoReload() {
    const isPlayingAudio =
      Boolean(currentlyPlayingFile) &&
      el.libraryAudio &&
      !el.libraryAudio.paused &&
      !el.libraryAudio.ended;
    const isRenaming = Boolean(document.querySelector(".rename-inline-input"));
    const hasUnsavedSettings =
      el.viewSettings && !el.viewSettings.classList.contains("hidden") && isSettingsDirty();
    return !isPlayingAudio && !isRenaming && !hasUnsavedSettings;
  }

  function maybeApplyPendingReload() {
    if (pendingAutoReload && isSafeToAutoReload()) {
      pendingAutoReload = false;
      window.location.reload();
    }
  }

  if (el.libraryAudio) {
    el.libraryAudio.addEventListener("pause", () => {
      if (pendingAutoReload) setTimeout(maybeApplyPendingReload, 400);
    });
    el.libraryAudio.addEventListener("ended", () => {
      if (pendingAutoReload) setTimeout(maybeApplyPendingReload, 400);
    });
  }

  function handleLiveStateUpdate(state) {
    if (!state || typeof state !== "object") return;
    if (!liveStateCache) {
      liveStateCache = state;
      if (Array.isArray(state.usb_drives)) {
        renderUsbDrives(state.usb_drives, false);
      }
      if (state.reencode_running && !isReencodingNow) {
        pollReencodeStatus();
      }
      return;
    }

    const prev = liveStateCache;
    liveStateCache = state;

    // 1. Live CSS hot-swap (zero page reload, zero audio interruption)
    if (state.css_v && prev.css_v && state.css_v !== prev.css_v) {
      hotSwapStylesheet(state.css_v);
    }

    // 2. Backend restart or JS/HTML update -> auto-reload cleanly when idle
    const codeChanged =
      (state.boot_id && prev.boot_id && state.boot_id !== prev.boot_id) ||
      (state.js_v && prev.js_v && state.js_v !== prev.js_v) ||
      (state.html_v && prev.html_v && state.html_v !== prev.html_v);
    if (codeChanged) {
      if (isSafeToAutoReload()) {
        window.location.reload();
        return;
      }
      if (!pendingAutoReload) {
        pendingAutoReload = true;
        showToast("App updated — will refresh automatically when idle", "info", 4000);
      }
    }

    // 3. Dynamic Saved Audio library refresh on external/remote file changes
    if (state.library_sig !== prev.library_sig || pendingLibraryRefresh) {
      if (!document.querySelector(".rename-inline-input")) {
        pendingLibraryRefresh = false;
        loadLibrary();
      } else {
        pendingLibraryRefresh = true;
      }
    }

    // 4. Dynamic USB plug-in / unplug / free-space updates
    if (JSON.stringify(state.usb_drives || []) !== JSON.stringify(prev.usb_drives || [])) {
      renderUsbDrives(state.usb_drives || [], true);
    }

    // 5. Dynamic cross-tab / cross-device settings sync
    if (state.settings_rev !== prev.settings_rev && !isSettingsDirty()) {
      loadSettings();
    }

    // 6. Auto-attach to re-encode progress if started elsewhere
    if (state.reencode_running && !isReencodingNow) {
      pollReencodeStatus();
    }
  }

  function connectLiveStream() {
    if (liveEventSource) liveEventSource.close();
    const es = new EventSource("/api/live/events");
    liveEventSource = es;

    es.onopen = () => {
      if (el.engineDot && el.engineDot.classList.contains("is-error")) {
        checkHealth();
      }
    };

    es.onmessage = (event) => {
      try {
        handleLiveStateUpdate(JSON.parse(event.data));
      } catch {
        // Ignore malformed event
      }
    };

    es.onerror = () => {
      es.close();
      setTimeout(connectLiveStream, 1500);
    };
  }

  // Auto-close mobile-only Now Playing sheet when viewport resizes to Desktop (> 640px)
  window.addEventListener("resize", () => {
    if (window.innerWidth > 640) {
      if (el.mobilePlayerSheet && !el.mobilePlayerSheet.classList.contains("hidden")) {
        setMobileSheetOpen(false);
      }
      if (el.lyricsModal && !el.lyricsModal.classList.contains("hidden")) {
        scheduleLyricsIdle();
      }
    } else if (typeof clearLyricsIdle === "function") {
      clearLyricsIdle();
    }
  });

  // Initialize + Handle Bookmarklet (?url=...&auto=1)
  applyTheme(localStorage.getItem("sonivex_theme") || "light");
  applyFormat(selectedFormat);
  applyBitrate(selectedBitrate);
  loadSettings();
  loadLibrary();
  connectQueueStream();
  connectLiveStream();

  const params = new URLSearchParams(window.location.search);
  const incomingUrl = (params.get("url") || "").trim();
  const autoQueue = params.get("auto") === "1";

  checkHealth().then(async (ok) => {
    if (incomingUrl && isYouTubeUrl(incomingUrl)) {
      window.history.replaceState({}, "", "/");
      if (autoQueue && ok) {
        try {
          await enqueueUrls([incomingUrl]);
        } catch (err) {
          showToast(err instanceof Error ? err.message : "Could not queue link.", "error");
        }
      } else {
        el.urlInput.value = incomingUrl;
        schedulePreviewCheck();
      }
    }
  });
})();
