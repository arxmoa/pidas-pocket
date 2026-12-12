(() => {
  'use strict';

  // P-IDAS Zero-Build Spoke Configuration
  const APP_CONFIG = {
    appId: 'pidas-pocket',
    storageKey: 'pidas_micro_pidas_pocket_v1',
    schemaVersion: 1,
    defaultProjectLink: '',
    defaultExpiresAt: '',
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
    reflection: '회고',
  };

  const DEFAULT_ROUTINES = [
    { id: 'rt_plan', label: '오늘 할 일 확인' },
    { id: 'rt_focus', label: '집중 작업 1블록' },
    { id: 'rt_activity', label: '가벼운 운동 · 스트레칭' },
    { id: 'rt_review', label: '하루 기록 정리' },
  ];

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
    badgeRoutine: document.getElementById('badge-routine'),
    badgeUnsynced: document.getElementById('badge-unsynced'),

    panelCapture: document.getElementById('panel-capture'),
    panelRoutine: document.getElementById('panel-routine'),
    panelReflux: document.getElementById('panel-reflux'),

    captureForm: document.getElementById('capture-form'),
    typeChips: Array.from(document.querySelectorAll('[data-capture-type]')),
    captureText: document.getElementById('capture-text'),
    captureTags: document.getElementById('capture-tags'),
    captureCountLabel: document.getElementById('capture-count-label'),
    captureList: document.getElementById('capture-list'),

    routineProgressText: document.getElementById('routine-progress-text'),
    routineProgressFill: document.getElementById('routine-progress-fill'),
    routineList: document.getElementById('routine-list'),

    workoutForm: document.getElementById('workout-form'),
    workoutName: document.getElementById('workout-name'),
    workoutMin: document.getElementById('workout-min'),
    workoutMemo: document.getElementById('workout-memo'),
    intensityChips: Array.from(document.querySelectorAll('[data-intensity]')),
    workoutCountLabel: document.getElementById('workout-count-label'),
    workoutList: document.getElementById('workout-list'),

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
    newRoutineInput: document.getElementById('new-routine-input'),
    addRoutineBtn: document.getElementById('add-routine-btn'),
    settingsRoutineList: document.getElementById('settings-routine-list'),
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

  function createDefaultStore() {
    return {
      schemaVersion: APP_CONFIG.schemaVersion,
      settings: {
        theme: 'cream',
        projectLink: APP_CONFIG.defaultProjectLink,
        expiresAt: APP_CONFIG.defaultExpiresAt,
        routineItems: DEFAULT_ROUTINES.map((r) => ({ ...r })),
      },
      records: {
        captures: [],
        routineLogs: {}, // { 'YYYY-MM-DD': { [routineId]: true } }
        workouts: [],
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
      const routineItems = Array.isArray(s.routineItems) && s.routineItems.length > 0
        ? s.routineItems.filter((it) => it && typeof it.id === 'string' && typeof it.label === 'string')
        : base.settings.routineItems;

      return {
        schemaVersion: APP_CONFIG.schemaVersion,
        settings: {
          theme: validTheme,
          projectLink: typeof s.projectLink === 'string' ? s.projectLink.trim() : '',
          expiresAt: typeof s.expiresAt === 'string' ? s.expiresAt.trim() : '',
          routineItems,
        },
        records: {
          captures: Array.isArray(r.captures) ? r.captures : [],
          routineLogs: r.routineLogs && typeof r.routineLogs === 'object' ? r.routineLogs : {},
          workouts: Array.isArray(r.workouts) ? r.workouts : [],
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
  let selectedIntensity = '보통';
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

  function getWorkoutsForDate(dateStr) {
    return store.records.workouts.filter((w) => w.date === dateStr);
  }

  function countUnsyncedTotal() {
    const unsyncedCaptures = store.records.captures.filter((c) => !c.syncedAt).length;
    const unsyncedWorkouts = store.records.workouts.filter((w) => !w.syncedAt).length;
    return unsyncedCaptures + unsyncedWorkouts;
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

    const routines = store.settings.routineItems;
    const dayLog = store.records.routineLogs[activeDate] || {};
    const doneCount = routines.filter((r) => Boolean(dayLog[r.id])).length;
    ui.badgeRoutine.textContent = `${doneCount}/${routines.length}`;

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

  function renderRoutineAndWorkouts() {
    const routines = store.settings.routineItems;
    const dayLog = store.records.routineLogs[activeDate] || {};
    const doneCount = routines.filter((r) => Boolean(dayLog[r.id])).length;
    const pct = routines.length > 0 ? Math.round((doneCount / routines.length) * 100) : 0;

    ui.routineProgressText.textContent = `${pct}% (${doneCount}/${routines.length})`;
    ui.routineProgressFill.style.width = `${pct}%`;

    if (routines.length === 0) {
      ui.routineList.innerHTML = '<div class="empty-state">설정에서 데일리 루틴 항목을 추가해 주세요.</div>';
    } else {
      ui.routineList.innerHTML = routines
        .map((r) => {
          const checked = Boolean(dayLog[r.id]);
          return `
            <label class="routine-item${checked ? ' is-checked' : ''}">
              <input type="checkbox" data-toggle-routine="${escapeHtml(r.id)}" ${checked ? 'checked' : ''}>
              <span>${escapeHtml(r.label)}</span>
            </label>
          `;
        })
        .join('');
    }

    const workouts = getWorkoutsForDate(activeDate);
    ui.workoutCountLabel.textContent = `${workouts.length}건`;

    if (workouts.length === 0) {
      ui.workoutList.innerHTML = '<div class="empty-state">이 날짜에 기록된 운동 세션이 없습니다.</div>';
      return;
    }

    ui.workoutList.innerHTML = workouts
      .map((w) => {
        const syncBadge = w.syncedAt
          ? '<span class="pill is-synced">환류됨</span>'
          : '<span class="pill is-pending">미전송</span>';
        return `
          <article class="entry-item">
            <div class="entry-top">
              <div class="entry-badges">
                <span class="pill">${escapeHtml(w.intensity || '보통')}</span>
                <span class="pill">${Number(w.minutes) || 0}분</span>
                ${syncBadge}
                <span class="entry-time">${escapeHtml(w.time || '')}</span>
              </div>
              <button type="button" class="del-btn" data-del-workout="${escapeHtml(w.id)}">삭제</button>
            </div>
            <div class="entry-body"><strong>${escapeHtml(w.name)}</strong>${w.memo ? `\n${escapeHtml(w.memo)}` : ''}</div>
          </article>
        `;
      })
      .join('');
  }

  // Pure Markdown Generator (STRICTLY NO YAML FRONTMATTER to prevent DUPLICATE_ITEM_ID in <DataRoot>/Inbox/)
  function buildPureMarkdownForDate(dateStr, onlyUnsynced = false) {
    const captures = store.records.captures.filter((c) => c.date === dateStr && (!onlyUnsynced || !c.syncedAt));
    const workouts = store.records.workouts.filter((w) => w.date === dateStr && (!onlyUnsynced || !w.syncedAt));
    const routines = store.settings.routineItems;
    const dayLog = store.records.routineLogs[dateStr] || {};
    const checkedAny = routines.some((r) => Boolean(dayLog[r.id]));

    const lines = [];
    lines.push(`# P-IDAS Pocket — ${dateStr}`);
    lines.push('');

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

    if (!onlyUnsynced && (checkedAny || routines.length > 0)) {
      const doneCnt = routines.filter((r) => Boolean(dayLog[r.id])).length;
      lines.push(`## 데일리 루틴 (${doneCnt}/${routines.length})`);
      for (const r of routines) {
        lines.push(`- [${dayLog[r.id] ? 'x' : ' '}] ${r.label}`);
      }
      lines.push('');
    }

    if (workouts.length > 0) {
      lines.push('## 운동 세션');
      for (const w of workouts) {
        const memoPart = w.memo ? ` — ${w.memo}` : '';
        lines.push(`- (${w.time || '--:--'}) **${w.name}** · ${w.minutes}분 · 강도 ${w.intensity}${memoPart}`);
      }
      lines.push('');
    }

    if (captures.length === 0 && workouts.length === 0 && (onlyUnsynced || !checkedAny)) {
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
    store.records.workouts.forEach((w) => { if (!w.syncedAt) dateSet.add(w.date); });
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

  function renderSettingsRoutineList() {
    const items = store.settings.routineItems;
    if (items.length === 0) {
      ui.settingsRoutineList.innerHTML = '<div class="empty-state">등록된 루틴 항목이 없습니다.</div>';
      return;
    }
    ui.settingsRoutineList.innerHTML = items
      .map((r) => `
        <div class="settings-routine-row">
          <span>${escapeHtml(r.label)}</span>
          <button type="button" class="del-btn" data-remove-routine="${escapeHtml(r.id)}">제거</button>
        </div>
      `)
      .join('');
  }

  function renderAll() {
    renderExpiryBanner();
    renderDateHeader();
    renderBadges();
    renderCaptureList();
    renderRoutineAndWorkouts();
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
    ui.panelRoutine.hidden = nextTab !== 'routine';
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

    // Fallback to direct download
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
    for (const w of store.records.workouts) {
      if (!w.syncedAt && (exportScope === 'unsynced' || w.date === activeDate)) {
        w.syncedAt = nowIso;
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
      records: store.records,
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
          if (Array.isArray(parsed.settings.routineItems) && parsed.settings.routineItems.length > 0) {
            next.settings.routineItems = parsed.settings.routineItems;
          }
        }
        if (parsed.records && typeof parsed.records === 'object') {
          next.records.captures = Array.isArray(parsed.records.captures) ? parsed.records.captures : [];
          next.records.routineLogs = parsed.records.routineLogs && typeof parsed.records.routineLogs === 'object' ? parsed.records.routineLogs : {};
          next.records.workouts = Array.isArray(parsed.records.workouts) ? parsed.records.workouts : [];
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
    renderSettingsRoutineList();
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

  ui.routineList.addEventListener('change', (e) => {
    const input = e.target.closest('[data-toggle-routine]');
    if (!input) return;
    const rid = input.dataset.toggleRoutine;
    if (!store.records.routineLogs[activeDate]) {
      store.records.routineLogs[activeDate] = {};
    }
    store.records.routineLogs[activeDate][rid] = Boolean(input.checked);
    saveStore();
    renderAll();
  });

  ui.intensityChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedIntensity = chip.dataset.intensity || '보통';
      ui.intensityChips.forEach((c) => c.classList.toggle('is-active', c === chip));
    });
  });

  ui.workoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = ui.workoutName.value.trim();
    const minutes = Math.max(1, Math.min(360, Number(ui.workoutMin.value) || 30));
    const memo = ui.workoutMemo.value.trim();
    if (!name) {
      showToast('운동 종목을 입력해 주세요.');
      return;
    }
    store.records.workouts.unshift({
      id: createId('wk'),
      date: activeDate,
      time: getKstTimeString(),
      name,
      minutes,
      intensity: selectedIntensity,
      memo,
      syncedAt: null,
      createdAt: new Date().toISOString(),
    });
    saveStore();
    ui.workoutName.value = '';
    ui.workoutMemo.value = '';
    renderAll();
    showToast('운동 세션을 기록했습니다.');
  });

  ui.workoutList.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-workout]');
    if (!delBtn) return;
    const id = delBtn.dataset.delWorkout;
    store.records.workouts = store.records.workouts.filter((w) => w.id !== id);
    saveStore();
    renderAll();
  });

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

  ui.addRoutineBtn.addEventListener('click', () => {
    const label = ui.newRoutineInput.value.trim();
    if (!label) return;
    store.settings.routineItems.push({ id: createId('rt'), label });
    ui.newRoutineInput.value = '';
    saveStore();
    renderSettingsRoutineList();
    renderAll();
  });

  ui.settingsRoutineList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-routine]');
    if (!btn) return;
    const id = btn.dataset.removeRoutine;
    store.settings.routineItems = store.settings.routineItems.filter((r) => r.id !== id);
    saveStore();
    renderSettingsRoutineList();
    renderAll();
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
