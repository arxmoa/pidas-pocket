(() => {
  'use strict';

  // P-IDAS Zero-Build Spoke Configuration
  const APP_CONFIG = {
    appId: 'pidas-pocket',
    storageKey: 'pidas_micro_pidas_pocket_v1',
    schemaVersion: 2,
    defaultProjectLink: '',
    defaultExpiresAt: '',
    maxDailyTargets: 3,
  };

  const THEMES = [
    { id: 'cream', label: '크림', color: '#faf7f2' },
    { id: 'slate', label: '다크', color: '#0f141e' },
    { id: 'focus', label: '집중', color: '#f4f5f7' },
  ];

  const TYPE_LABELS = {
    note: '메모',
    task: '할 일',
    idea: '아이디어',
    reflection: '회고', // legacy read compatibility
  };

  // Frozen 6-category top_leak enum (4-week schema stability)
  const LEAK_LABELS = {
    none: '누수 없음',
    sleep_debt: '수면 · 피로',
    media_scroll: '영상 · SNS',
    perfection_delay: '완벽주의 지연',
    unclear_goal: '목표 불명확',
    emotion_drain: '감정 소모',
  };

  const VALID_LEAKS = new Set(Object.keys(LEAK_LABELS));

  const ui = {
    themeMeta: document.querySelector('meta[name="theme-color"]'),
    pwaBtn: document.getElementById('pwa-btn'),
    themeBtn: document.getElementById('theme-btn'),
    settingsBtn: document.getElementById('settings-btn'),
    expiryBanner: document.getElementById('expiry-banner'),

    datePrevBtn: document.getElementById('date-prev-btn'),
    datePicker: document.getElementById('date-picker'),
    dateMeta: document.getElementById('date-meta'),
    dateTodayBtn: document.getElementById('date-today-btn'),
    dateNextBtn: document.getElementById('date-next-btn'),

    tabBtns: Array.from(document.querySelectorAll('[data-tab]')),
    badgeCapture: document.getElementById('badge-capture'),
    badgeDaily: document.getElementById('badge-daily'),
    badgeUnsynced: document.getElementById('badge-unsynced'),

    panelCapture: document.getElementById('panel-capture'),
    panelDaily: document.getElementById('panel-daily'),
    panelReflux: document.getElementById('panel-reflux'),

    captureForm: document.getElementById('capture-form'),
    typeChips: Array.from(document.querySelectorAll('[data-capture-type]')),
    captureText: document.getElementById('capture-text'),
    captureTags: document.getElementById('capture-tags'),
    captureCountLabel: document.getElementById('capture-count-label'),
    captureList: document.getElementById('capture-list'),

    dailySyncPill: document.getElementById('daily-sync-pill'),
    sleepDisplay: document.getElementById('sleep-display'),
    sleepDecBtn: document.getElementById('sleep-dec-btn'),
    sleepIncBtn: document.getElementById('sleep-inc-btn'),
    sleepHoursInput: document.getElementById('sleep-hours-input'),
    sleepPresetBtns: Array.from(document.querySelectorAll('[data-sleep-preset]')),
    morningEnergyBtns: Array.from(document.querySelectorAll('[data-morning-energy]')),

    targetProgressText: document.getElementById('target-progress-text'),
    targetForm: document.getElementById('target-form'),
    targetInput: document.getElementById('target-input'),
    targetAddBtn: document.getElementById('target-add-btn'),
    targetList: document.getElementById('target-list'),
    outputRatingBtns: Array.from(document.querySelectorAll('[data-output-rating]')),

    bodyFloorBtn: document.getElementById('body-floor-btn'),
    bodyFloorSub: document.getElementById('body-floor-sub'),
    leakChips: Array.from(document.querySelectorAll('[data-top-leak]')),
    leakNoteInput: document.getElementById('leak-note-input'),

    scopeBtns: Array.from(document.querySelectorAll('[data-export-scope]')),
    exportFilename: document.getElementById('export-filename'),
    markdownPreview: document.getElementById('markdown-preview'),
    shareMdBtn: document.getElementById('share-md-btn'),
    downloadMdBtn: document.getElementById('download-md-btn'),
    copyMdBtn: document.getElementById('copy-md-btn'),
    markSyncedBtn: document.getElementById('mark-synced-btn'),
    exportJsonBtn: document.getElementById('export-json-btn'),
    importJsonInput: document.getElementById('import-json-input'),

    settingsOverlay: document.getElementById('settings-overlay'),
    closeSettingsBtn: document.getElementById('close-settings-btn'),
    settingProjectLink: document.getElementById('setting-project-link'),
    settingExpiresAt: document.getElementById('setting-expires-at'),
    themeChips: Array.from(document.querySelectorAll('[data-theme-choice]')),
    resetNamespaceBtn: document.getElementById('reset-namespace-btn'),

    toast: document.getElementById('app-toast'),
  };

  function getKstDateString(date = new Date()) {
    try {
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const out = fmt.format(date);
      if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
    } catch {
      // fallback below
    }
    const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
    return `${kst.getUTCFullYear()}-${String(kst.getUTCMonth() + 1).padStart(2, '0')}-${String(kst.getUTCDate()).padStart(2, '0')}`;
  }

  function getKstTimeString(date = new Date()) {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Seoul',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date);
    } catch {
      const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
      return `${String(kst.getUTCHours()).padStart(2, '0')}:${String(kst.getUTCMinutes()).padStart(2, '0')}`;
    }
  }

  function shiftDateString(dateStr, deltaDays) {
    const parts = String(dateStr || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return getKstDateString();
    const utc = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
    return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, '0')}-${String(utc.getUTCDate()).padStart(2, '0')}`;
  }

  function createId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function createEmptyDailyLog(dateStr) {
    return {
      date: dateStr,
      sleep_hours: null,
      morning_energy: null,
      targets: [],
      done_count: 0,
      target_count: 0,
      output_rating: null,
      body_floor: false,
      top_leak: '',
      leak_note: '',
      updatedAt: null,
      syncedAt: null,
    };
  }

  function clampHalfHour(raw) {
    if (raw === '' || raw === null || raw === undefined) return null;
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0 || num > 16) return null;
    return Math.round(num * 2) / 2;
  }

  function clampRating(raw) {
    const num = Number(raw);
    if (!Number.isInteger(num) || num < 1 || num > 5) return null;
    return num;
  }

  function normalizeDailyLog(dateStr, raw) {
    const base = createEmptyDailyLog(dateStr);
    if (!raw || typeof raw !== 'object') return base;

    const rawTargets = Array.isArray(raw.targets) ? raw.targets : [];
    const targets = rawTargets
      .slice(0, APP_CONFIG.maxDailyTargets)
      .map((t) => {
        if (typeof t === 'string') {
          const text = t.trim().slice(0, 120);
          return text ? { id: createId('tg'), text, done: false } : null;
        }
        if (t && typeof t === 'object') {
          const text = String(t.text || '').trim().slice(0, 120);
          if (!text) return null;
          return {
            id: typeof t.id === 'string' && t.id.trim() ? t.id.trim() : createId('tg'),
            text,
            done: Boolean(t.done),
          };
        }
        return null;
      })
      .filter(Boolean);

    const leak = typeof raw.top_leak === 'string' && VALID_LEAKS.has(raw.top_leak) ? raw.top_leak : '';
    const doneCount = targets.filter((t) => t.done).length;

    return {
      date: dateStr,
      sleep_hours: clampHalfHour(raw.sleep_hours),
      morning_energy: clampRating(raw.morning_energy),
      targets,
      done_count: doneCount,
      target_count: targets.length,
      output_rating: clampRating(raw.output_rating),
      body_floor: Boolean(raw.body_floor),
      top_leak: leak,
      leak_note: typeof raw.leak_note === 'string' ? raw.leak_note.trim().slice(0, 200) : '',
      updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : null,
      syncedAt: typeof raw.syncedAt === 'string' && raw.syncedAt ? raw.syncedAt : null,
    };
  }

  function isDailyLogPopulated(log) {
    if (!log) return false;
    return (
      log.sleep_hours !== null ||
      log.morning_energy !== null ||
      log.targets.length > 0 ||
      log.output_rating !== null ||
      log.body_floor === true ||
      Boolean(log.top_leak) ||
      Boolean(log.leak_note)
    );
  }

  function createDefaultStore() {
    return {
      schemaVersion: APP_CONFIG.schemaVersion,
      settings: {
        theme: 'cream',
        projectLink: APP_CONFIG.defaultProjectLink,
        expiresAt: APP_CONFIG.defaultExpiresAt,
      },
      records: {
        dailyLogs: {}, // { 'YYYY-MM-DD': DailyLog }
        captures: [],
      },
    };
  }

  function loadStore() {
    const base = createDefaultStore();
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKey);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const s = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
      const r = parsed.records && typeof parsed.records === 'object' ? parsed.records : {};

      const validTheme = THEMES.some((t) => t.id === s.theme) ? s.theme : 'cream';
      const dailyLogs = {};

      if (r.dailyLogs && typeof r.dailyLogs === 'object') {
        for (const [dateKey, val] of Object.entries(r.dailyLogs)) {
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
            const norm = normalizeDailyLog(dateKey, val);
            if (isDailyLogPopulated(norm)) dailyLogs[dateKey] = norm;
          }
        }
      }

      return {
        schemaVersion: APP_CONFIG.schemaVersion,
        settings: {
          theme: validTheme,
          projectLink: typeof s.projectLink === 'string' ? s.projectLink.trim() : '',
          expiresAt: typeof s.expiresAt === 'string' ? s.expiresAt.trim() : '',
        },
        records: {
          dailyLogs,
          captures: Array.isArray(r.captures) ? r.captures : [],
        },
      };
    } catch {
      return base;
    }
  }

  let store = loadStore();
  let activeTab = 'capture';
  let activeDate = getKstDateString();
  let selectedCaptureType = 'note';
  let exportScope = 'date'; // 'date' | 'unsynced'
  let resetArmed = false;
  let resetArmTimer = null;
  let toastTimer = null;

  // PWA Install & Update State
  const isHttpOrigin = /^https?:$/.test(window.location.protocol);
  let deferredInstallPrompt = null;
  let waitingWorker = null;
  let updateNotified = false;

  function isStandaloneMode() {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      return true;
    }
    return Boolean(window.navigator && window.navigator.standalone);
  }

  function isIosSafari() {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isWebkit = /WebKit/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    return isIos && isWebkit;
  }

  function syncPwaButton() {
    if (!ui.pwaBtn) return;
    if (waitingWorker) {
      ui.pwaBtn.hidden = false;
      ui.pwaBtn.textContent = '업데이트';
      ui.pwaBtn.classList.remove('is-install');
      ui.pwaBtn.classList.add('is-update');
      return;
    }
    if (!isHttpOrigin || isStandaloneMode()) {
      ui.pwaBtn.hidden = true;
      return;
    }
    ui.pwaBtn.hidden = false;
    ui.pwaBtn.textContent = '설치';
    ui.pwaBtn.classList.remove('is-update');
    ui.pwaBtn.classList.add('is-install');
  }

  async function handlePwaButtonClick() {
    if (waitingWorker) {
      try {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } catch {
        window.location.reload();
      }
      return;
    }
    if (isStandaloneMode()) {
      showToast('이미 홈 화면 앱으로 실행 중입니다.');
      return;
    }
    if (deferredInstallPrompt) {
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      syncPwaButton();
      try {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showToast('홈 화면에 P-IDAS Pocket을 추가했습니다.');
        }
      } catch {
        // ignore prompt errors
      }
      return;
    }
    if (isIosSafari()) {
      showToast('Safari 공유 버튼(□↑) → "홈 화면에 추가"로 설치하세요.', 3000);
      return;
    }
    showToast('브라우저 메뉴에서 "홈 화면에 추가" 또는 "앱 설치"를 선택하세요.', 2800);
  }

  function bindPwaLifecycle() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      syncPwaButton();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      syncPwaButton();
      showToast('P-IDAS Pocket 설치가 완료되었습니다.');
    });

    window.addEventListener('offline', () => {
      showToast('오프라인 상태에서도 로컬 기록·환류 준비가 계속 동작합니다.');
    });

    if (isHttpOrigin && 'serviceWorker' in navigator) {
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js', { scope: './' })
          .then((reg) => {
            if (reg.waiting) {
              waitingWorker = reg.waiting;
              syncPwaButton();
              if (!updateNotified) {
                updateNotified = true;
                showToast('새 버전이 준비됐어요! 상단 [업데이트]를 눌러 적용하세요.', 3200);
              }
            }
            reg.addEventListener('updatefound', () => {
              const installing = reg.installing;
              if (!installing) return;
              installing.addEventListener('statechange', () => {
                if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                  waitingWorker = reg.waiting || installing;
                  syncPwaButton();
                  if (!updateNotified) {
                    updateNotified = true;
                    showToast('새 버전이 다운로드됐어요! 상단 [업데이트]를 눌러 적용하세요.', 3200);
                  }
                }
              });
            });
          })
          .catch(() => {});
      });
    }

    syncPwaButton();
  }

  function saveStore() {
    try {
      localStorage.setItem(APP_CONFIG.storageKey, JSON.stringify(store));
    } catch {
      showToast('로컬 저장 공간이 부족해 저장에 실패했어요.');
    }
  }

  function showToast(msg, duration = 2200) {
    clearTimeout(toastTimer);
    ui.toast.textContent = msg;
    ui.toast.hidden = false;
    toastTimer = setTimeout(() => {
      ui.toast.hidden = true;
    }, duration);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseTags(raw) {
    if (!raw) return [];
    const tokens = String(raw)
      .split(/[\s,]+/)
      .map((t) => t.replace(/^#+/, '').trim())
      .filter(Boolean);
    return Array.from(new Set(tokens)).slice(0, 8);
  }

  function getDailyLog(dateStr) {
    return store.records.dailyLogs[dateStr] || createEmptyDailyLog(dateStr);
  }

  function mutateDailyLog(dateStr, mutator) {
    const log = store.records.dailyLogs[dateStr]
      ? store.records.dailyLogs[dateStr]
      : createEmptyDailyLog(dateStr);

    mutator(log);
    log.done_count = log.targets.filter((t) => t.done).length;
    log.target_count = log.targets.length;

    if (isDailyLogPopulated(log)) {
      log.updatedAt = new Date().toISOString();
      log.syncedAt = null;
      store.records.dailyLogs[dateStr] = log;
    } else {
      delete store.records.dailyLogs[dateStr];
    }

    saveStore();
    renderBadges();
    renderDailyLog();
    if (activeTab === 'reflux') renderRefluxPanel();
  }

  function applyTheme(themeId) {
    const found = THEMES.find((t) => t.id === themeId) || THEMES[0];
    store.settings.theme = found.id;
    document.documentElement.setAttribute('data-theme', found.id);
    if (ui.themeMeta) ui.themeMeta.setAttribute('content', found.color);
    ui.themeBtn.textContent = found.label;
    ui.themeChips.forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.themeChoice === found.id);
    });
    saveStore();
  }

  function renderExpiryBanner() {
    const exp = store.settings.expiresAt;
    if (!exp) {
      ui.expiryBanner.hidden = true;
      return;
    }
    const today = getKstDateString();
    ui.expiryBanner.hidden = false;
    if (today > exp) {
      ui.expiryBanner.textContent = `만료일(${exp})이 지났습니다. 남은 기록을 <DataRoot>/Inbox/로 환류한 뒤 Spoke 정리를 권장합니다.`;
    } else if (today === exp) {
      ui.expiryBanner.textContent = `오늘(${exp})이 Spoke 만료 예정일입니다. 기록을 Inbox로 환류해 주세요.`;
    } else {
      ui.expiryBanner.textContent = `Spoke 만료 예정일: ${exp} (종료 시 순수 마크다운 환류 후 정리)`;
    }
  }

  function getCapturesForDate(dateStr) {
    return store.records.captures.filter((c) => c.date === dateStr);
  }

  function countUnsyncedTotal() {
    const unsyncedCaptures = store.records.captures.filter((c) => !c.syncedAt).length;
    const unsyncedDaily = Object.values(store.records.dailyLogs).filter(
      (log) => isDailyLogPopulated(log) && !log.syncedAt
    ).length;
    return unsyncedCaptures + unsyncedDaily;
  }

  function renderDateHeader() {
    ui.datePicker.value = activeDate;
    const today = getKstDateString();
    if (activeDate === today) {
      ui.dateMeta.textContent = 'KST 오늘';
    } else if (activeDate === shiftDateString(today, -1)) {
      ui.dateMeta.textContent = '어제';
    } else if (activeDate === shiftDateString(today, 1)) {
      ui.dateMeta.textContent = '내일';
    } else {
      ui.dateMeta.textContent = '선택일';
    }
  }

  function renderBadges() {
    const dayCaptures = getCapturesForDate(activeDate);
    ui.badgeCapture.textContent = String(dayCaptures.length);

    const log = getDailyLog(activeDate);
    if (log.target_count > 0) {
      ui.badgeDaily.textContent = `${log.done_count}/${log.target_count}`;
    } else if (isDailyLogPopulated(log)) {
      ui.badgeDaily.textContent = '기록됨';
    } else {
      ui.badgeDaily.textContent = '미기록';
    }

    const unsynced = countUnsyncedTotal();
    ui.badgeUnsynced.hidden = unsynced === 0;
    ui.badgeUnsynced.textContent = String(unsynced);
  }

  function renderCaptureList() {
    const items = getCapturesForDate(activeDate);
    ui.captureCountLabel.textContent = `${items.length}건`;

    if (items.length === 0) {
      ui.captureList.innerHTML = '<div class="empty-state">이 날짜에 기록된 캡처가 없습니다. 위에서 빠르게 남겨보세요.</div>';
      return;
    }

    ui.captureList.innerHTML = items
      .map((item) => {
        const typeLabel = TYPE_LABELS[item.type] || '메모';
        const syncBadge = item.syncedAt
          ? '<span class="pill is-synced">환류됨</span>'
          : '<span class="pill is-pending">미전송</span>';
        const tagsHtml = Array.isArray(item.tags) && item.tags.length > 0
          ? `<div class="entry-tags">${item.tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join('')}</div>`
          : '';
        const checkHtml = item.type === 'task'
          ? `<input class="task-check" type="checkbox" data-toggle-task="${escapeHtml(item.id)}" ${item.done ? 'checked' : ''} aria-label="할 일 완료 전환">`
          : '';

        return `
          <article class="entry-item${item.done ? ' is-done' : ''}">
            <div class="entry-top">
              <div class="entry-badges">
                <span class="pill">${typeLabel}</span>
                ${syncBadge}
                <span class="entry-time">${escapeHtml(item.time || '')}</span>
              </div>
              <button type="button" class="del-btn" data-del-capture="${escapeHtml(item.id)}">삭제</button>
            </div>
            <div class="entry-main">
              ${checkHtml}
              <div class="entry-body">${escapeHtml(item.text)}</div>
            </div>
            ${tagsHtml}
          </article>
        `;
      })
      .join('');
  }

  function renderDailyLog() {
    const log = getDailyLog(activeDate);
    const populated = isDailyLogPopulated(log);

    // Sync status pill
    ui.dailySyncPill.classList.remove('is-synced', 'is-pending');
    if (!populated) {
      ui.dailySyncPill.textContent = '미기록';
    } else if (log.syncedAt) {
      ui.dailySyncPill.textContent = '환류됨';
      ui.dailySyncPill.classList.add('is-synced');
    } else {
      ui.dailySyncPill.textContent = '미전송';
      ui.dailySyncPill.classList.add('is-pending');
    }

    // Sleep & morning energy
    ui.sleepDisplay.textContent = log.sleep_hours !== null ? `${log.sleep_hours}h` : '-';
    const activeEl = document.activeElement;
    if (activeEl !== ui.sleepHoursInput) {
      ui.sleepHoursInput.value = log.sleep_hours !== null ? String(log.sleep_hours) : '';
    }
    ui.sleepPresetBtns.forEach((btn) => {
      const val = Number(btn.dataset.sleepPreset);
      btn.classList.toggle('is-active', log.sleep_hours !== null && log.sleep_hours === val);
    });
    ui.morningEnergyBtns.forEach((btn) => {
      const val = Number(btn.dataset.morningEnergy);
      btn.classList.toggle('is-active', log.morning_energy === val);
    });

    // Core targets (1..3)
    const pct = log.target_count > 0 ? Math.round((log.done_count / log.target_count) * 100) : 0;
    ui.targetProgressText.textContent = log.target_count > 0
      ? `${log.done_count}/${log.target_count} (${pct}%)`
      : '0/3';

    const atLimit = log.targets.length >= APP_CONFIG.maxDailyTargets;
    ui.targetInput.disabled = atLimit;
    ui.targetAddBtn.disabled = atLimit;
    ui.targetInput.placeholder = atLimit
      ? '최대 3개 등록됨 — 끝낼 수 있는 단위만 유지하세요'
      : '예: 자료구조 3장 요약 완료 (최대 3개)';

    if (log.targets.length === 0) {
      ui.targetList.innerHTML = '<div class="empty-state">아침 30초: 오늘 실제로 끝낼 핵심 목표 1~3개를 적어두세요.</div>';
    } else {
      ui.targetList.innerHTML = log.targets
        .map((t) => `
          <div class="target-item${t.done ? ' is-done' : ''}">
            <input type="checkbox" data-toggle-target="${escapeHtml(t.id)}" ${t.done ? 'checked' : ''} aria-label="목표 완료 체크">
            <span class="target-text">${escapeHtml(t.text)}</span>
            <button type="button" class="del-btn" data-del-target="${escapeHtml(t.id)}">삭제</button>
          </div>
        `)
        .join('');
    }

    // Output rating
    ui.outputRatingBtns.forEach((btn) => {
      const val = Number(btn.dataset.outputRating);
      btn.classList.toggle('is-active', log.output_rating === val);
    });

    // Body floor
    ui.bodyFloorBtn.classList.toggle('is-on', log.body_floor);
    ui.bodyFloorBtn.setAttribute('aria-pressed', String(log.body_floor));
    const indicator = ui.bodyFloorBtn.querySelector('.floor-indicator');
    if (indicator) indicator.textContent = log.body_floor ? 'O' : 'X';
    ui.bodyFloorSub.textContent = log.body_floor
      ? '달성 (O) — 오늘 신체 바닥선을 지켰습니다'
      : '미달성 (X) — 운동·외출 중 1개 이상 완료 시 탭';

    // Top leak 6-enum & 1-line note
    ui.leakChips.forEach((chip) => {
      chip.classList.toggle('is-active', log.top_leak === chip.dataset.topLeak);
    });
    if (activeEl !== ui.leakNoteInput) {
      ui.leakNoteInput.value = log.leak_note || '';
    }
  }

  // Pure Markdown Generator (STRICTLY NO YAML FRONTMATTER to prevent DUPLICATE_ITEM_ID in <DataRoot>/Inbox/)
  function buildPureMarkdownForDate(dateStr, onlyUnsynced = false) {
    const log = store.records.dailyLogs[dateStr] || null;
    const includeDaily = log && isDailyLogPopulated(log) && (!onlyUnsynced || !log.syncedAt);
    const captures = store.records.captures.filter((c) => c.date === dateStr && (!onlyUnsynced || !c.syncedAt));

    const lines = [];
    lines.push(`# P-IDAS Pocket — ${dateStr}`);
    lines.push('');

    if (includeDaily) {
      lines.push('## 데일리 로그');
      const sleepStr = log.sleep_hours !== null ? `${log.sleep_hours}h` : '-';
      const energyStr = log.morning_energy !== null ? `${log.morning_energy}/5` : '-';
      const floorStr = log.body_floor ? 'O' : 'X';
      lines.push(`- 수면/기상: ${sleepStr} | 컨디션 ${energyStr} | 바닥선(운동·외출): ${floorStr}`);

      if (log.targets.length > 0) {
        const targetSummary = log.targets
          .map((t) => `[${t.done ? 'x' : ' '}] ${t.text}`)
          .join(' / ');
        lines.push(`- 핵심 목표(${log.targets.length}): ${targetSummary}`);
      } else {
        lines.push('- 핵심 목표(0): -');
      }

      const pct = log.target_count > 0 ? Math.round((log.done_count / log.target_count) * 100) : 0;
      const donePart = log.target_count > 0 ? `${log.done_count}/${log.target_count} (${pct}%)` : '0/0';
      const ratingPart = log.output_rating !== null ? `${log.output_rating}/5` : '-';
      lines.push(`- 완료/만족: ${donePart} | 산출 만족도 ${ratingPart}`);

      if (log.top_leak) {
        const leakLabel = LEAK_LABELS[log.top_leak] || log.top_leak;
        const notePart = log.leak_note ? ` — ${log.leak_note}` : '';
        lines.push(`- 최대 누수: \`${log.top_leak}\` (${leakLabel})${notePart}`);
      } else if (log.leak_note) {
        lines.push(`- 최대 누수: - — ${log.leak_note}`);
      } else {
        lines.push('- 최대 누수: -');
      }
      lines.push('');
    }

    if (captures.length > 0) {
      lines.push('## 빠른 캡처');
      for (const c of captures) {
        const tagSuffix = Array.isArray(c.tags) && c.tags.length > 0
          ? ' ' + c.tags.map((t) => `#${t}`).join(' ')
          : '';
        const textOneLine = String(c.text || '').replace(/\r?\n/g, ' / ');
        if (c.type === 'task') {
          lines.push(`- [${c.done ? 'x' : ' '}] (${c.time || '--:--'}) ${textOneLine}${tagSuffix}`);
        } else {
          const label = TYPE_LABELS[c.type] || '메모';
          lines.push(`- [${label} · ${c.time || '--:--'}] ${textOneLine}${tagSuffix}`);
        }
      }
      lines.push('');
    }

    if (!includeDaily && captures.length === 0) {
      lines.push('_기록된 항목이 없습니다._');
      lines.push('');
    }

    return lines.join('\n').trimEnd();
  }

  function buildRefluxPayload() {
    const projectLink = (store.settings.projectLink || '').trim();
    const prefix = projectLink ? `${projectLink}\n\n` : '';

    if (exportScope === 'date') {
      const filename = `${activeDate}_${APP_CONFIG.appId}.md`;
      const body = `${prefix}${buildPureMarkdownForDate(activeDate, false)}\n`;
      return { filename, body, targetDates: [activeDate] };
    }

    // Unsynced across all dates (both dailyLogs and captures)
    const dateSet = new Set();
    for (const [d, log] of Object.entries(store.records.dailyLogs)) {
      if (isDailyLogPopulated(log) && !log.syncedAt) dateSet.add(d);
    }
    store.records.captures.forEach((c) => {
      if (!c.syncedAt) dateSet.add(c.date);
    });
    const dates = Array.from(dateSet).sort();
    const today = getKstDateString();
    const filename = `${today}_${APP_CONFIG.appId}.md`;

    if (dates.length === 0) {
      return {
        filename,
        body: `${prefix}# P-IDAS Pocket — 미전송 기록 없음\n\n_모든 기록이 이미 환류 완료 상태입니다._\n`,
        targetDates: [],
      };
    }

    const sections = dates.map((d) => buildPureMarkdownForDate(d, true));
    return {
      filename,
      body: `${prefix}${sections.join('\n\n---\n\n')}\n`,
      targetDates: dates,
    };
  }

  function renderRefluxPanel() {
    const payload = buildRefluxPayload();
    ui.exportFilename.textContent = payload.filename;
    ui.markdownPreview.textContent = payload.body;
  }

  function renderAll() {
    renderExpiryBanner();
    renderDateHeader();
    renderBadges();
    renderCaptureList();
    renderDailyLog();
    renderRefluxPanel();
  }

  function setTab(nextTab) {
    activeTab = nextTab;
    ui.tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === nextTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    ui.panelCapture.hidden = nextTab !== 'capture';
    ui.panelDaily.hidden = nextTab !== 'daily';
    ui.panelReflux.hidden = nextTab !== 'reflux';
    if (nextTab === 'reflux') renderRefluxPanel();
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function shareMarkdown() {
    const { filename, body } = buildRefluxPayload();
    try {
      const file = typeof File !== 'undefined'
        ? new File([body], filename, { type: 'text/markdown;charset=utf-8' })
        : null;

      if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: filename, files: [file] });
        showToast(`${filename} 파일을 공유했습니다.`);
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: filename, text: body });
        showToast('마크다운 텍스트를 공유했습니다.');
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    triggerDownload(filename, body, 'text/markdown;charset=utf-8');
    showToast(`공유 미지원 환경 — ${filename}을 다운로드했습니다.`);
  }

  async function copyMarkdown() {
    const { body } = buildRefluxPayload();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(body);
      } else {
        const ta = document.createElement('textarea');
        ta.value = body;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('순수 마크다운을 클립보드에 복사했습니다.');
    } catch {
      showToast('클립보드 복사에 실패했어요.');
    }
  }

  function markSynced() {
    const nowIso = new Date().toISOString();
    let marked = 0;

    for (const [dateKey, log] of Object.entries(store.records.dailyLogs)) {
      if (isDailyLogPopulated(log) && !log.syncedAt && (exportScope === 'unsynced' || dateKey === activeDate)) {
        log.syncedAt = nowIso;
        marked += 1;
      }
    }
    for (const c of store.records.captures) {
      if (!c.syncedAt && (exportScope === 'unsynced' || c.date === activeDate)) {
        c.syncedAt = nowIso;
        marked += 1;
      }
    }

    if (marked === 0) {
      showToast('이미 모든 항목이 전송 완료 상태입니다.');
      return;
    }
    saveStore();
    renderAll();
    showToast(`${marked}건의 기록을 전송 완료로 표시했습니다.`);
  }

  // Flat analytical array for Python/pandas directly inside Spoke JSON backup
  function buildFlatDailyLogsArray() {
    return Object.keys(store.records.dailyLogs)
      .sort()
      .map((dateKey) => {
        const log = store.records.dailyLogs[dateKey];
        return {
          date: dateKey,
          sleep_hours: log.sleep_hours,
          morning_energy: log.morning_energy,
          targets: log.targets.map((t) => t.text),
          target_count: log.target_count,
          done_count: log.done_count,
          completion_rate: log.target_count > 0 ? Number((log.done_count / log.target_count).toFixed(3)) : null,
          output_rating: log.output_rating,
          body_floor: log.body_floor ? 1 : 0,
          top_leak: log.top_leak || null,
          leak_note: log.leak_note || '',
          syncedAt: log.syncedAt,
        };
      });
  }

  function exportJsonBackup() {
    const today = getKstDateString();
    const envelope = {
      source: APP_CONFIG.appId,
      schemaVersion: APP_CONFIG.schemaVersion,
      exportedAt: new Date().toISOString(),
      settings: store.settings,
      records: {
        daily_logs: buildFlatDailyLogsArray(),
        dailyLogs: store.records.dailyLogs,
        captures: store.records.captures,
      },
    };
    const filename = `${today}_${APP_CONFIG.appId}_backup.json`;
    triggerDownload(filename, JSON.stringify(envelope, null, 2), 'application/json;charset=utf-8');
    showToast(`${filename} 백업을 저장했습니다.`);
  }

  function importJsonBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || !parsed.records) {
          showToast('올바른 P-IDAS Pocket 백업 파일이 아닙니다.');
          return;
        }
        const next = createDefaultStore();
        if (parsed.settings && typeof parsed.settings === 'object') {
          next.settings.theme = THEMES.some((t) => t.id === parsed.settings.theme) ? parsed.settings.theme : 'cream';
          next.settings.projectLink = typeof parsed.settings.projectLink === 'string' ? parsed.settings.projectLink.trim() : '';
          next.settings.expiresAt = typeof parsed.settings.expiresAt === 'string' ? parsed.settings.expiresAt.trim() : '';
        }

        const r = parsed.records;
        if (r && typeof r === 'object') {
          if (r.dailyLogs && typeof r.dailyLogs === 'object') {
            for (const [dateKey, val] of Object.entries(r.dailyLogs)) {
              if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
                const norm = normalizeDailyLog(dateKey, val);
                if (isDailyLogPopulated(norm)) next.records.dailyLogs[dateKey] = norm;
              }
            }
          } else if (Array.isArray(r.daily_logs)) {
            for (const row of r.daily_logs) {
              if (row && typeof row.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.date)) {
                const norm = normalizeDailyLog(row.date, row);
                if (isDailyLogPopulated(norm)) next.records.dailyLogs[row.date] = norm;
              }
            }
          }
          next.records.captures = Array.isArray(r.captures) ? r.captures : [];
        }

        store = next;
        saveStore();
        applyTheme(store.settings.theme);
        renderAll();
        showToast('JSON 백업을 복원했습니다.');
      } catch {
        showToast('JSON 파싱에 실패했습니다.');
      }
    };
    reader.readAsText(file);
  }

  function openSettings() {
    resetArmed = false;
    clearTimeout(resetArmTimer);
    ui.resetNamespaceBtn.textContent = '이 앱 데이터 초기화';
    ui.settingProjectLink.value = store.settings.projectLink || '';
    ui.settingExpiresAt.value = store.settings.expiresAt || '';
    ui.settingsOverlay.hidden = false;
  }

  function closeSettings() {
    store.settings.projectLink = ui.settingProjectLink.value.trim();
    store.settings.expiresAt = ui.settingExpiresAt.value.trim();
    saveStore();
    ui.settingsOverlay.hidden = true;
    renderAll();
  }

  // Event Wiring
  if (ui.pwaBtn) {
    ui.pwaBtn.addEventListener('click', handlePwaButtonClick);
  }

  ui.themeBtn.addEventListener('click', () => {
    const idx = THEMES.findIndex((t) => t.id === store.settings.theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    applyTheme(next.id);
  });

  ui.settingsBtn.addEventListener('click', openSettings);
  ui.closeSettingsBtn.addEventListener('click', closeSettings);
  ui.settingsOverlay.addEventListener('click', (e) => {
    if (e.target === ui.settingsOverlay) closeSettings();
  });

  ui.datePrevBtn.addEventListener('click', () => {
    activeDate = shiftDateString(activeDate, -1);
    renderAll();
  });
  ui.dateNextBtn.addEventListener('click', () => {
    activeDate = shiftDateString(activeDate, 1);
    renderAll();
  });
  ui.dateTodayBtn.addEventListener('click', () => {
    activeDate = getKstDateString();
    renderAll();
  });
  ui.datePicker.addEventListener('change', () => {
    if (ui.datePicker.value) {
      activeDate = ui.datePicker.value;
      renderAll();
    }
  });

  ui.tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });

  // Tab 1: Capture events
  ui.typeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedCaptureType = chip.dataset.captureType || 'note';
      ui.typeChips.forEach((c) => c.classList.toggle('is-active', c === chip));
    });
  });

  ui.captureText.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      ui.captureForm.requestSubmit();
    }
  });

  ui.captureForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = ui.captureText.value.trim();
    if (!text) {
      showToast('내용을 입력해 주세요.');
      return;
    }
    const tags = parseTags(ui.captureTags.value);
    store.records.captures.unshift({
      id: createId('cap'),
      date: activeDate,
      time: getKstTimeString(),
      type: selectedCaptureType,
      text,
      tags,
      done: false,
      syncedAt: null,
      createdAt: new Date().toISOString(),
    });
    saveStore();
    ui.captureText.value = '';
    ui.captureTags.value = '';
    renderAll();
    showToast('캡처를 로컬에 저장했습니다.');
  });

  ui.captureList.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-capture]');
    if (delBtn) {
      const id = delBtn.dataset.delCapture;
      store.records.captures = store.records.captures.filter((c) => c.id !== id);
      saveStore();
      renderAll();
      return;
    }
    const check = e.target.closest('[data-toggle-task]');
    if (check) {
      const id = check.dataset.toggleTask;
      const item = store.records.captures.find((c) => c.id === id);
      if (item) {
        item.done = Boolean(check.checked);
        item.syncedAt = null;
        saveStore();
        renderAll();
      }
    }
  });

  // Tab 2: Daily Log events
  function adjustSleep(delta) {
    mutateDailyLog(activeDate, (log) => {
      const base = log.sleep_hours !== null ? log.sleep_hours : 7;
      log.sleep_hours = clampHalfHour(Math.max(0, Math.min(16, base + delta)));
    });
  }

  ui.sleepDecBtn.addEventListener('click', () => adjustSleep(-0.5));
  ui.sleepIncBtn.addEventListener('click', () => adjustSleep(0.5));

  ui.sleepHoursInput.addEventListener('change', () => {
    const raw = ui.sleepHoursInput.value.trim();
    mutateDailyLog(activeDate, (log) => {
      log.sleep_hours = raw === '' ? null : clampHalfHour(raw);
    });
  });

  ui.sleepPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = clampHalfHour(btn.dataset.sleepPreset);
      mutateDailyLog(activeDate, (log) => {
        log.sleep_hours = log.sleep_hours === val ? null : val;
      });
    });
  });

  ui.morningEnergyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = clampRating(btn.dataset.morningEnergy);
      mutateDailyLog(activeDate, (log) => {
        log.morning_energy = log.morning_energy === val ? null : val;
      });
    });
  });

  ui.targetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = ui.targetInput.value.trim();
    if (!text) return;
    const current = getDailyLog(activeDate);
    if (current.targets.length >= APP_CONFIG.maxDailyTargets) {
      showToast('핵심 목표는 하루 최대 3개까지만 등록할 수 있습니다.');
      return;
    }
    mutateDailyLog(activeDate, (log) => {
      log.targets.push({ id: createId('tg'), text: text.slice(0, 120), done: false });
    });
    ui.targetInput.value = '';
  });

  ui.targetList.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-target]');
    if (delBtn) {
      const id = delBtn.dataset.delTarget;
      mutateDailyLog(activeDate, (log) => {
        log.targets = log.targets.filter((t) => t.id !== id);
      });
      return;
    }
    const check = e.target.closest('[data-toggle-target]');
    if (check) {
      const id = check.dataset.toggleTarget;
      mutateDailyLog(activeDate, (log) => {
        const target = log.targets.find((t) => t.id === id);
        if (target) target.done = Boolean(check.checked);
      });
    }
  });

  ui.outputRatingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = clampRating(btn.dataset.outputRating);
      mutateDailyLog(activeDate, (log) => {
        log.output_rating = log.output_rating === val ? null : val;
      });
    });
  });

  ui.bodyFloorBtn.addEventListener('click', () => {
    mutateDailyLog(activeDate, (log) => {
      log.body_floor = !log.body_floor;
    });
  });

  ui.leakChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.dataset.topLeak;
      if (!VALID_LEAKS.has(val)) return;
      mutateDailyLog(activeDate, (log) => {
        log.top_leak = log.top_leak === val ? '' : val;
      });
    });
  });

  ui.leakNoteInput.addEventListener('input', () => {
    const val = ui.leakNoteInput.value.slice(0, 200);
    mutateDailyLog(activeDate, (log) => {
      log.leak_note = val.trim();
    });
  });

  // Tab 3: Reflux & Backup events
  ui.scopeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      exportScope = btn.dataset.exportScope || 'date';
      ui.scopeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderRefluxPanel();
    });
  });

  ui.shareMdBtn.addEventListener('click', shareMarkdown);
  ui.downloadMdBtn.addEventListener('click', () => {
    const { filename, body } = buildRefluxPayload();
    triggerDownload(filename, body, 'text/markdown;charset=utf-8');
    showToast(`${filename} 파일을 저장했습니다.`);
  });
  ui.copyMdBtn.addEventListener('click', copyMarkdown);
  ui.markSyncedBtn.addEventListener('click', markSynced);
  ui.exportJsonBtn.addEventListener('click', exportJsonBackup);
  ui.importJsonInput.addEventListener('change', () => {
    const file = ui.importJsonInput.files && ui.importJsonInput.files[0];
    if (file) importJsonBackup(file);
    ui.importJsonInput.value = '';
  });

  ui.themeChips.forEach((chip) => {
    chip.addEventListener('click', () => applyTheme(chip.dataset.themeChoice));
  });

  // Namespace-isolated reset: removes ONLY APP_CONFIG.storageKey
  ui.resetNamespaceBtn.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      ui.resetNamespaceBtn.textContent = '한 번 더 누르면 이 앱 데이터 삭제';
      clearTimeout(resetArmTimer);
      resetArmTimer = setTimeout(() => {
        resetArmed = false;
        ui.resetNamespaceBtn.textContent = '이 앱 데이터 초기화';
      }, 3200);
      return;
    }
    try {
      localStorage.removeItem(APP_CONFIG.storageKey);
    } catch {
      // ignore
    }
    store = createDefaultStore();
    resetArmed = false;
    clearTimeout(resetArmTimer);
    ui.resetNamespaceBtn.textContent = '이 앱 데이터 초기화';
    applyTheme(store.settings.theme);
    closeSettings();
    showToast('pidas_micro_pidas_pocket_v1 데이터만 초기화했습니다.');
  });

  // Init
  bindPwaLifecycle();
  applyTheme(store.settings.theme);
  renderAll();
})();
