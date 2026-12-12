(() => {
  'use strict';

  // P-IDAS Zero-Build Spoke Configuration
  const APP_CONFIG = {
    appId: 'pidas-pocket',
    storageKey: 'pidas_micro_pidas_pocket_v1',
    schemaVersion: 1,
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
  };

  const LEAK_META = {
    none: { label: '누수 없음', isWarn: false },
    sleep_debt: { label: '수면·피로', isWarn: true },
    media_scroll: { label: '영상·SNS', isWarn: true },
    perfection_delay: { label: '완벽주의 지연', isWarn: true },
    unclear_goal: { label: '목표 불명확', isWarn: true },
    emotion_drain: { label: '감정 소모', isWarn: true },
  };

  const RATING_LABELS = {
    1: '1 · 매우 낮음',
    2: '2 · 낮음',
    3: '3 · 보통',
    4: '4 · 좋음',
    5: '5 · 매우 좋음',
  };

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
    sleepDecBtn: document.getElementById('sleep-dec-btn'),
    dailySleepInput: document.getElementById('daily-sleep-input'),
    sleepIncBtn: document.getElementById('sleep-inc-btn'),
    morningEnergyLabel: document.getElementById('morning-energy-label'),
    morningEnergyBtns: Array.from(document.querySelectorAll('[data-morning-energy]')),
    bodyFloorWrap: document.getElementById('body-floor-wrap'),
    dailyBodyFloor: document.getElementById('daily-body-floor'),
    bodyFloorStatus: document.getElementById('body-floor-status'),
    dailyTargetProgress: document.getElementById('daily-target-progress'),
    dailyTargetFill: document.getElementById('daily-target-fill'),
    targetForm: document.getElementById('target-form'),
    targetInput: document.getElementById('target-input'),
    targetAddBtn: document.getElementById('target-add-btn'),
    dailyTargetList: document.getElementById('daily-target-list'),
    outputRatingLabel: document.getElementById('output-rating-label'),
    outputRatingBtns: Array.from(document.querySelectorAll('[data-output-rating]')),
    leakChips: Array.from(document.querySelectorAll('[data-leak]')),
    dailyLeakNote: document.getElementById('daily-leak-note'),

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
      body_floor: false,
      targets: [],
      done_count: 0,
      output_rating: null,
      top_leak: '',
      leak_note: '',
      updatedAt: null,
      syncedAt: null,
    };
  }

  function normalizeSleepHours(val) {
    if (val === '' || val === null || val === undefined) return null;
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0 || num > 24) return null;
    return Math.round(num * 2) / 2;
  }

  function normalizeRating(val) {
    const num = Number(val);
    if (!Number.isInteger(num) || num < 1 || num > 5) return null;
    return num;
  }

  function normalizeDailyLog(dateStr, raw) {
    const base = createEmptyDailyLog(dateStr);
    if (!raw || typeof raw !== 'object') return base;

    const targets = Array.isArray(raw.targets)
      ? raw.targets
          .filter((t) => t && typeof t.text === 'string' && t.text.trim())
          .slice(0, APP_CONFIG.maxDailyTargets)
          .map((t) => ({
            id: typeof t.id === 'string' && t.id.trim() ? t.id.trim() : createId('tg'),
            text: t.text.trim().slice(0, 120),
            done: Boolean(t.done),
          }))
      : [];

    const topLeak = typeof raw.top_leak === 'string' && Object.prototype.hasOwnProperty.call(LEAK_META, raw.top_leak)
      ? raw.top_leak
      : '';

    return {
      date: dateStr,
      sleep_hours: normalizeSleepHours(raw.sleep_hours),
      morning_energy: normalizeRating(raw.morning_energy),
      body_floor: Boolean(raw.body_floor),
      targets,
      done_count: targets.filter((t) => t.done).length,
      output_rating: normalizeRating(raw.output_rating),
      top_leak: topLeak,
      leak_note: typeof raw.leak_note === 'string' ? raw.leak_note.slice(0, 200) : '',
      updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt.trim() ? raw.updatedAt.trim() : null,
      syncedAt: typeof raw.syncedAt === 'string' && raw.syncedAt.trim() ? raw.syncedAt.trim() : null,
    };
  }

  function hasDailyLogData(log) {
    if (!log) return false;
    return (
      log.sleep_hours !== null ||
      log.morning_energy !== null ||
      Boolean(log.body_floor) ||
      (Array.isArray(log.targets) && log.targets.length > 0) ||
      log.output_rating !== null ||
      Boolean(log.top_leak) ||
      Boolean(log.leak_note && log.leak_note.trim())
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
        captures: [],
        dailyLogs: {}, // { 'YYYY-MM-DD': DailyLog }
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
      const normalizedDailyLogs = {};
      if (r.dailyLogs && typeof r.dailyLogs === 'object') {
        for (const [dateKey, entry] of Object.entries(r.dailyLogs)) {
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
            const norm = normalizeDailyLog(dateKey, entry);
            if (hasDailyLogData(norm)) {
              normalizedDailyLogs[dateKey] = norm;
            }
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
          captures: Array.isArray(r.captures) ? r.captures : [],
          dailyLogs: normalizedDailyLogs,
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

  function getDailyLogForDate(dateStr) {
    return store.records.dailyLogs[dateStr] || createEmptyDailyLog(dateStr);
  }

  function mutateDailyLog(dateStr, mutator) {
    const current = store.records.dailyLogs[dateStr]
      ? normalizeDailyLog(dateStr, store.records.dailyLogs[dateStr])
      : createEmptyDailyLog(dateStr);
    mutator(current);
    current.done_count = current.targets.filter((t) => t.done).length;

    if (hasDailyLogData(current)) {
      current.updatedAt = new Date().toISOString();
      current.syncedAt = null;
      store.records.dailyLogs[dateStr] = current;
    } else {
      delete store.records.dailyLogs[dateStr];
    }
    saveStore();
    renderAll();
  }

  function countUnsyncedTotal() {
    const unsyncedCaptures = store.records.captures.filter((c) => !c.syncedAt).length;
    const unsyncedDaily = Object.values(store.records.dailyLogs).filter(
      (log) => hasDailyLogData(log) && !log.syncedAt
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

    const log = getDailyLogForDate(activeDate);
    if (log.targets.length > 0) {
      ui.badgeDaily.textContent = `${log.done_count}/${log.targets.length}`;
    } else if (hasDailyLogData(log)) {
      ui.badgeDaily.textContent = '기록';
    } else {
      ui.badgeDaily.textContent = '0/0';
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

  function renderDailyPanel() {
    const log = getDailyLogForDate(activeDate);
    const hasData = hasDailyLogData(log);

    // Sync pill
    ui.dailySyncPill.classList.remove('is-synced', 'is-pending');
    if (!hasData) {
      ui.dailySyncPill.textContent = '미기록';
    } else if (log.syncedAt) {
      ui.dailySyncPill.textContent = '환류됨';
      ui.dailySyncPill.classList.add('is-synced');
    } else {
      ui.dailySyncPill.textContent = '미전송';
      ui.dailySyncPill.classList.add('is-pending');
    }

    // Sleep
    const sleepVal = log.sleep_hours === null ? '' : String(log.sleep_hours);
    if (document.activeElement !== ui.dailySleepInput) {
      ui.dailySleepInput.value = sleepVal;
    }

    // Morning energy
    ui.morningEnergyLabel.textContent = log.morning_energy ? RATING_LABELS[log.morning_energy] : '미선택';
    ui.morningEnergyBtns.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.morningEnergy) === log.morning_energy);
    });

    // Body floor
    ui.dailyBodyFloor.checked = Boolean(log.body_floor);
    ui.bodyFloorWrap.classList.toggle('is-on', Boolean(log.body_floor));
    ui.bodyFloorStatus.textContent = log.body_floor ? 'O' : 'X';

    // Targets (max 3)
    const total = log.targets.length;
    const done = log.done_count;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    ui.dailyTargetProgress.textContent = total > 0 ? `${done}/${total} (${pct}%)` : '0/0';
    ui.dailyTargetFill.style.width = `${pct}%`;

    const isFull = total >= APP_CONFIG.maxDailyTargets;
    ui.targetInput.disabled = isFull;
    ui.targetAddBtn.disabled = isFull;
    ui.targetInput.placeholder = isFull
      ? '하루 핵심 목표 상한(3개)에 도달했습니다.'
      : '예: 자료구조 3장 요약 완료 (최대 3개)';

    if (total === 0) {
      ui.dailyTargetList.innerHTML = '<div class="empty-state">아침에 오늘 끝낼 핵심 목표 1~3개를 선언해 두세요.</div>';
    } else {
      ui.dailyTargetList.innerHTML = log.targets
        .map((t) => `
          <div class="target-item${t.done ? ' is-done' : ''}">
            <label class="target-check-label">
              <input type="checkbox" data-toggle-target="${escapeHtml(t.id)}" ${t.done ? 'checked' : ''}>
              <span>${escapeHtml(t.text)}</span>
            </label>
            <button type="button" class="del-btn" data-del-target="${escapeHtml(t.id)}">삭제</button>
          </div>
        `)
        .join('');
    }

    // Output rating
    ui.outputRatingLabel.textContent = log.output_rating ? RATING_LABELS[log.output_rating] : '미선택';
    ui.outputRatingBtns.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.outputRating) === log.output_rating);
    });

    // Top leak & note
    ui.leakChips.forEach((chip) => {
      const code = chip.dataset.leak;
      const active = code === log.top_leak;
      chip.classList.toggle('is-active', active);
      chip.classList.toggle('is-warn', Boolean(active && LEAK_META[code] && LEAK_META[code].isWarn));
    });

    if (document.activeElement !== ui.dailyLeakNote) {
      ui.dailyLeakNote.value = log.leak_note || '';
    }
  }

  // Pure Markdown Generator (STRICTLY NO YAML FRONTMATTER to prevent DUPLICATE_ITEM_ID in <DataRoot>/Inbox/)
  function buildPureMarkdownForDate(dateStr, onlyUnsynced = false) {
    const captures = store.records.captures.filter((c) => c.date === dateStr && (!onlyUnsynced || !c.syncedAt));
    const rawLog = store.records.dailyLogs[dateStr];
    const includeDaily = rawLog && hasDailyLogData(rawLog) && (!onlyUnsynced || !rawLog.syncedAt);

    const lines = [];
    lines.push(`# P-IDAS Pocket — ${dateStr}`);
    lines.push('');

    if (includeDaily) {
      const sleepStr = rawLog.sleep_hours !== null ? `${rawLog.sleep_hours}h` : '-';
      const energyStr = rawLog.morning_energy !== null ? `${rawLog.morning_energy}/5` : '-';
      const floorStr = rawLog.body_floor ? 'O' : 'X';
      const ratingStr = rawLog.output_rating !== null ? `${rawLog.output_rating}/5` : '-';

      lines.push('## 일일 체크인 (daily_log)');
      lines.push(`- 수면/기상: ${sleepStr} | 기상 컨디션 ${energyStr} | 신체 바닥선: ${floorStr}`);

      if (rawLog.targets.length > 0) {
        const pct = Math.round((rawLog.done_count / rawLog.targets.length) * 100);
        lines.push(`- 핵심 목표 (${rawLog.done_count}/${rawLog.targets.length} · ${pct}%):`);
        for (const t of rawLog.targets) {
          lines.push(`  - [${t.done ? 'x' : ' '}] ${t.text}`);
        }
      } else {
        lines.push('- 핵심 목표: 없음');
      }

      lines.push(`- 산출 만족도: ${ratingStr}`);

      if (rawLog.top_leak) {
        const leakLabel = LEAK_META[rawLog.top_leak] ? LEAK_META[rawLog.top_leak].label : rawLog.top_leak;
        const notePart = rawLog.leak_note && rawLog.leak_note.trim() ? ` — ${rawLog.leak_note.trim()}` : '';
        lines.push(`- 최대 누수: \`${rawLog.top_leak}\` (${leakLabel})${notePart}`);
      } else if (rawLog.leak_note && rawLog.leak_note.trim()) {
        lines.push(`- 최대 누수: 미선택 — ${rawLog.leak_note.trim()}`);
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

    // Unsynced across all dates
    const dateSet = new Set();
    store.records.captures.forEach((c) => { if (!c.syncedAt) dateSet.add(c.date); });
    Object.values(store.records.dailyLogs).forEach((log) => {
      if (hasDailyLogData(log) && !log.syncedAt) dateSet.add(log.date);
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
    renderDailyPanel();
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

  function applyUrlShortcutParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const focusParam = params.get('focus');
      let handled = false;

      if (tabParam && ['capture', 'daily', 'reflux'].includes(tabParam)) {
        setTab(tabParam);
        handled = true;
      }

      if (focusParam === '1') {
        handled = true;
        if (activeTab === 'capture' && ui.captureText) {
          requestAnimationFrame(() => ui.captureText.focus());
        } else if (activeTab === 'daily' && ui.dailySleepInput) {
          requestAnimationFrame(() => ui.dailySleepInput.focus());
        }
      }

      if (handled && window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // ignore URL/history errors on file://
    }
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

    for (const c of store.records.captures) {
      if (!c.syncedAt && (exportScope === 'unsynced' || c.date === activeDate)) {
        c.syncedAt = nowIso;
        marked += 1;
      }
    }

    for (const [dateKey, log] of Object.entries(store.records.dailyLogs)) {
      if (hasDailyLogData(log) && !log.syncedAt && (exportScope === 'unsynced' || dateKey === activeDate)) {
        log.syncedAt = nowIso;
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

  function exportJsonBackup() {
    const today = getKstDateString();
    const envelope = {
      source: APP_CONFIG.appId,
      schemaVersion: APP_CONFIG.schemaVersion,
      exportedAt: new Date().toISOString(),
      settings: store.settings,
      records: {
        captures: store.records.captures,
        dailyLogs: store.records.dailyLogs,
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
        if (parsed.records && typeof parsed.records === 'object') {
          next.records.captures = Array.isArray(parsed.records.captures) ? parsed.records.captures : [];
          if (parsed.records.dailyLogs && typeof parsed.records.dailyLogs === 'object') {
            for (const [dateKey, entry] of Object.entries(parsed.records.dailyLogs)) {
              if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
                const norm = normalizeDailyLog(dateKey, entry);
                if (hasDailyLogData(norm)) {
                  next.records.dailyLogs[dateKey] = norm;
                }
              }
            }
          }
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

  // Capture events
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
        saveStore();
        renderAll();
      }
    }
  });

  // Daily Log events
  function adjustSleep(delta) {
    mutateDailyLog(activeDate, (log) => {
      const base = log.sleep_hours === null ? 7.0 : log.sleep_hours;
      const next = Math.max(0, Math.min(24, Math.round((base + delta) * 2) / 2));
      log.sleep_hours = next;
    });
  }

  ui.sleepDecBtn.addEventListener('click', () => adjustSleep(-0.5));
  ui.sleepIncBtn.addEventListener('click', () => adjustSleep(0.5));

  ui.dailySleepInput.addEventListener('change', () => {
    const raw = ui.dailySleepInput.value.trim();
    mutateDailyLog(activeDate, (log) => {
      log.sleep_hours = raw === '' ? null : normalizeSleepHours(raw);
    });
  });

  ui.morningEnergyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.morningEnergy);
      mutateDailyLog(activeDate, (log) => {
        log.morning_energy = log.morning_energy === val ? null : val;
      });
    });
  });

  ui.dailyBodyFloor.addEventListener('change', () => {
    mutateDailyLog(activeDate, (log) => {
      log.body_floor = Boolean(ui.dailyBodyFloor.checked);
    });
  });

  ui.targetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = ui.targetInput.value.trim();
    if (!text) return;
    const current = getDailyLogForDate(activeDate);
    if (current.targets.length >= APP_CONFIG.maxDailyTargets) {
      showToast('하루 핵심 목표는 최대 3개까지만 등록할 수 있어요.');
      return;
    }
    mutateDailyLog(activeDate, (log) => {
      log.targets.push({ id: createId('tg'), text: text.slice(0, 120), done: false });
    });
    ui.targetInput.value = '';
  });

  ui.dailyTargetList.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-target]');
    if (delBtn) {
      const id = delBtn.dataset.delTarget;
      mutateDailyLog(activeDate, (log) => {
        log.targets = log.targets.filter((t) => t.id !== id);
      });
    }
  });

  ui.dailyTargetList.addEventListener('change', (e) => {
    const check = e.target.closest('[data-toggle-target]');
    if (!check) return;
    const id = check.dataset.toggleTarget;
    mutateDailyLog(activeDate, (log) => {
      const target = log.targets.find((t) => t.id === id);
      if (target) target.done = Boolean(check.checked);
    });
  });

  ui.outputRatingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.outputRating);
      mutateDailyLog(activeDate, (log) => {
        log.output_rating = log.output_rating === val ? null : val;
      });
    });
  });

  ui.leakChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const code = chip.dataset.leak || '';
      mutateDailyLog(activeDate, (log) => {
        log.top_leak = log.top_leak === code ? '' : code;
      });
    });
  });

  ui.dailyLeakNote.addEventListener('input', () => {
    const val = ui.dailyLeakNote.value.slice(0, 200);
    mutateDailyLog(activeDate, (log) => {
      log.leak_note = val;
    });
  });

  // Reflux & Backup events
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
  applyUrlShortcutParams();
})();
