(function() {
'use strict';
const STORAGE_KEY = 'loopHabitTracker.v3';
const SETTINGS_KEY = 'loopHabitTracker.settings';
const COLORS = [
  { name: 'أزرق', value: 'var(--blue)' }, { name: 'أخضر', value: 'var(--green)' },
  { name: 'برتقالي', value: 'var(--orange)' }, { name: 'أحمر', value: 'var(--red)' },
  { name: 'بنفسجي', value: 'var(--purple)' }, { name: 'وردي', value: 'var(--pink)' },
  { name: 'سماوي', value: 'var(--teal)' }, { name: 'نيلي', value: 'var(--indigo)' }
];
const WEEKDAY_LABELS = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
const WEEKDAY_FULL = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS_SHORT = ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'];
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

const State = {
  habits: [],
  editingHabitId: null,
  detailHabitId: null,
  pendingDayAction: null,
  activeFilter: 'all',
  sortMode: 'streak',
  currentView: 'home',
  formDraft: {
    color: COLORS[1].value, scheduleType: 'daily', weeklyDays: [0,1,2,3,4,5,6],
    frequency: 3, hType: 'normal', target: 8, unit: 'أكواب', stack: '', reminder: ''
  },
  unlockedAchievements: new Set()
};

const Settings = {
  data: { theme: 'auto', sound: true, haptic: true },
  load() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) this.data = { ...this.data, ...JSON.parse(raw) };
    } catch(e) {}
  },
  save() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.data)); } catch(e) {} },
  apply() {
    if (this.data.theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', this.data.theme);
  }
};

const DateUtils = {
  format(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },
  parse(str) { const [y, m, d] = str.split('-').map(Number); return new Date(y, m - 1, d); },
  addDays(date, days) { const d = new Date(date); d.setDate(d.getDate() + days); return d; },
  isSameDay(a, b) { return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); },
  isToday(date) { return this.isSameDay(date, new Date()); },
  todayStr() { return this.format(new Date()); },
  startOfDay(date) { return new Date(date.getFullYear(), date.getMonth(), date.getDate()); },
  formatArabic(date) { return `${WEEKDAY_FULL[date.getDay()]}، ${date.getDate()} ${MONTHS[date.getMonth()]}`; },
  greeting() {
    const h = new Date().getHours();
    if (h < 5) return 'ليلة هادئة';
    if (h < 12) return 'صباح الخير';
    if (h < 17) return 'نهارك سعيد';
    if (h < 21) return 'مساء الخير';
    return 'ليلة هادئة';
  }
};

const SCHEMA_VERSION = 3;
const LEGACY_KEY_V2 = 'loopHabitTracker.v2';
const BACKUP_KEY = 'loopHabitTracker.v3.backup';
// معرّفات الإنجازات القديمة التي تغيّرت (المسافة في المعرّف كانت خطأ)
const ACHIEVEMENT_ID_FIX = { 'journal keeper': 'journal_keeper' };

const Storage = {
  _saveTimer: null,
  _locked: false, // true عند وجود بيانات من إصدار أحدث: لا نكتب فوقها
  // تحميل مع ترحيل آمن: كل إصدار يُحوَّل إلى SCHEMA_VERSION قبل استخدامه
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        const v2raw = localStorage.getItem(LEGACY_KEY_V2);
        if (v2raw !== null) {
          this._apply(this._migrate(JSON.parse(v2raw), 2));
          this.saveNow();
          localStorage.removeItem(LEGACY_KEY_V2);
        }
        return;
      }
      const parsed = JSON.parse(raw);
      const from = Number(parsed.schemaVersion) || SCHEMA_VERSION;
      if (from > SCHEMA_VERSION) {
        this._locked = true;
        setTimeout(() => UI.toast('بياناتك من إصدار أحدث — حدّث التطبيق لتجنب فقدانها', 'error'), 800);
        return;
      }
      this._apply(this._migrate(parsed, from));
    } catch (e) {
      console.error('فشل تحميل البيانات:', e);
      // نحفظ نسخة من البيانات التالفة قبل أي كتابة جديدة
      try {
        const bad = localStorage.getItem(STORAGE_KEY);
        if (bad !== null) { localStorage.setItem(STORAGE_KEY + '.corrupt', bad); if (localStorage.getItem(BACKUP_KEY) === null) localStorage.setItem(BACKUP_KEY, bad); }
        this._locked = true;
        setTimeout(() => UI.toast('تعذّرت قراءة بياناتك. حفظناها كما هي ولن نكتب فوقها. استرجع النسخة الاحتياطية من الإعدادات', 'error'), 800);
      } catch (err) {}
    }
  },
  _migrate(data, fromVersion) {
    if (!data || typeof data !== 'object') throw new Error('بنية البيانات غير صحيحة');
    const habits = Array.isArray(data.habits) ? data.habits.map(h => Storage.normalizeHabit(h)) : [];
    const ach = Array.isArray(data.unlockedAchievements)
      ? data.unlockedAchievements.map(id => ACHIEVEMENT_ID_FIX[id] || id)
      : [];
    return { habits, unlockedAchievements: ach, schemaVersion: SCHEMA_VERSION, fromVersion };
  },
  dedupeIds(list) {
    const seen = new Set();
    list.forEach(h => { if (seen.has(h.id)) h.id = generateId(); seen.add(h.id); });
    return list;
  },
  _apply(model) {
    State.habits = this.dedupeIds(model.habits);
    State.unlockedAchievements = new Set(model.unlockedAchievements);
  },
  normalizeHabit(h) {
    return {
      id: (typeof h.id === 'string' && /^[a-zA-Z0-9_\-]+$/.test(h.id)) ? h.id : generateId(),
      name: h.name || 'عادة',
      color: safeColor(h.color || COLORS[1].value),
      createdAt: h.createdAt || Date.now(),
      hType: ['normal', 'quant', 'negative'].includes(h.hType) ? h.hType : 'normal',
      target: (Number(h.target) > 0 && isFinite(Number(h.target))) ? Number(h.target) : 1,
      unit: h.unit || '',
      stack: h.stack || '',
      reminder: h.reminder || '',
      schedule: {
        type: (h.schedule && ['daily', 'weekly', 'frequency'].includes(h.schedule.type)) ? h.schedule.type : 'daily',
        days: (h.schedule && Array.isArray(h.schedule.days) && h.schedule.days.filter(x => Number.isInteger(x) && x >= 0 && x <= 6).length) ? h.schedule.days.filter(x => Number.isInteger(x) && x >= 0 && x <= 6) : [0,1,2,3,4,5,6],
        frequency: (h.schedule && h.schedule.frequency) || 3
      },
      completions: (h.completions && typeof h.completions === 'object') ? h.completions : {},
      journals: (h.journals && typeof h.journals === 'object') ? h.journals : {},
      times: (h.times && typeof h.times === 'object') ? h.times : {}
    };
  },
  save() {
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this.saveNow(), 150);
  },
  saveNow() {
    clearTimeout(this._saveTimer);
    if (this._locked) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        schemaVersion: SCHEMA_VERSION,
        habits: State.habits,
        unlockedAchievements: Array.from(State.unlockedAchievements)
      }));
    } catch (e) {
      console.error('فشل حفظ البيانات:', e);
      UI.toast('تعذّر الحفظ', 'error');
    }
  },
  exportJSON() {
    this.saveNow();
    const data = JSON.stringify({ habits: State.habits, unlockedAchievements: Array.from(State.unlockedAchievements), plan: (typeof Plan !== 'undefined' && Plan.data) ? Plan.data : undefined, exportedAt: new Date().toISOString(), version: SCHEMA_VERSION }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `habits-backup-${DateUtils.todayStr()}.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  // إصلاح: سطر جديد صريح \n بدل سطر فعلي داخل نص الاقتباس الواحد (كان خطأ نحويًا)
  exportCSV() {
    this.saveNow();
    let csv = '\uFEFFالهوية,اسم العادة,اللون,التاريخ,الحالة,القيمة,ملاحظة\n';
    State.habits.forEach(h => {
      Object.keys(h.completions).sort().forEach(date => {
        const status = h.completions[date];
        const journal = (h.journals && h.journals[date]) || '';
        const journalEsc = '"' + journal.replace(/"/g, '""') + '"';
        const nameEsc = '"' + h.name.replace(/"/g, '""') + '"';
        const isNum = typeof status === 'number';
        const st = isNum ? (status >= h.target ? 'completed' : 'partial') : status;
        csv += `${h.id},${nameEsc},${h.color},${date},${st},${isNum ? status : 1},${journalEsc}\n`;
      });
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `habits-${DateUtils.todayStr()}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  importJSON(file, cb) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!Array.isArray(parsed.habits)) throw new Error('بنية الملف غير صحيحة');
        // نسخة احتياطية تلقائية من البيانات الحالية قبل الاستبدال
        try { const prev = localStorage.getItem(STORAGE_KEY); if (prev !== null) localStorage.setItem(BACKUP_KEY, prev); } catch(e) {}
        State.habits = parsed.habits.map(h => Storage.normalizeHabit(h));
        if (Array.isArray(parsed.unlockedAchievements)) State.unlockedAchievements = new Set(parsed.unlockedAchievements);
        if (parsed.plan && typeof Plan !== 'undefined') Plan.replace(parsed.plan);
        Storage.saveNow(); cb(true);
      } catch (err) { cb(false); }
    };
    reader.onerror = () => cb(false);
    reader.readAsText(file);
  },
  importLoopDB(file, cb) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const trimmed = text.trim();
        if (/\.db$/i.test(file.name)) throw new Error('ملف .db غير مدعوم — صدّر من تطبيق Loop بصيغة JSON أو CSV');
        let mapped;
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) mapped = this._parseLoopJSON(JSON.parse(trimmed));
        else mapped = this._parseLoopCSV(text);
        if (!mapped.length) throw new Error('لا توجد عادات صالحة');
        try { const prev = localStorage.getItem(STORAGE_KEY); if (prev !== null) localStorage.setItem(BACKUP_KEY, prev); } catch (e) {}
        State.habits = this.dedupeIds(State.habits.concat(mapped));
        Storage.saveNow(); cb(true, mapped.length);
      } catch (err) { cb(false, 0); }
    };
    reader.onerror = () => cb(false, 0);
    reader.readAsText(file);
  },
  _parseLoopJSON(parsed) {
    const habits = parsed.habits || parsed;
    if (!Array.isArray(habits)) return [];
    const loopIds = {};
    const mapped = habits.filter(h => h && h.name).map(h => ({
      id: generateId(),
      name: String(h.name),
      color: COLORS[Math.floor(Math.random() * COLORS.length)].value,
      createdAt: h.createdAt ? (new Date(h.createdAt).getTime() || Date.now()) : Date.now(),
      hType: 'normal', target: 1, unit: '', stack: '', reminder: '',
      schedule: { type: 'daily', days: [0,1,2,3,4,5,6], frequency: 7 },
      completions: {}, journals: {}, times: {}
    }));
    habits.filter(h => h && h.name).forEach((h, i) => { if (h.id !== undefined) loopIds[String(h.id)] = mapped[i]; });
    if (Array.isArray(parsed.repetitions)) {
      parsed.repetitions.forEach(r => {
        if (!r || !r.timestamp) return;
        const target = loopIds[String(r.habit)];
        if (!target) return;
        const ts = Number(r.timestamp);
        const key = Number.isFinite(ts) && ts > 1e9 ? DateUtils.format(new Date(ts)) : String(r.timestamp).substring(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(key)) target.completions[key] = 'completed';
      });
    }
    // بدء العادة من أقدم يوم مسجّل حتى لا تضيع السلاسل القديمة
    mapped.forEach(m => {
      const ks = Object.keys(m.completions).sort();
      if (ks.length) { const t = DateUtils.parse(ks[0]).getTime(); if (t < m.createdAt) m.createdAt = t; }
    });
    return mapped;
  },
  _parseLoopCSV(text) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim() !== '');
    if (!lines.length) return [];
    const dateRe = /^\d{4}-\d{1,2}-\d{1,2}$/;
    const pad = s => { const p = s.split('-'); return p[0] + '-' + p[1].padStart(2,'0') + '-' + p[2].padStart(2,'0'); };
    const splitCsv = l => {
      const out = []; let cur = '', q = false;
      for (let i = 0; i < l.length; i++) {
        const ch = l[i];
        if (q) { if (ch === '"') { if (l[i+1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
        else { if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch; }
      }
      out.push(cur); return out;
    };
    const byName = {};
    const head = splitCsv(lines[0]);
    const dateCols = head.map((h, i) => dateRe.test(h.trim()) ? i : -1).filter(i => i >= 0);
    if (dateCols.length) {
      for (let li = 1; li < lines.length; li++) {
        const cols = splitCsv(lines[li]);
        const name = (cols[0] || '').trim(); if (!name) continue;
        byName[name] = byName[name] || {};
        dateCols.forEach(i => {
          const v = (cols[i] || '').trim();
          if (v === '' || v === '0') return;
          byName[name][pad(head[i].trim())] = 'completed';
        });
      }
    } else {
      lines.forEach(line => {
        const cols = splitCsv(line);
        if (cols.length < 2) return;
        const d = (cols[0] || '').trim();
        if (!dateRe.test(d)) return;
        const name = (cols[1] || '').trim(); if (!name) return;
        byName[name] = byName[name] || {};
        byName[name][pad(d)] = 'completed';
      });
    }
    return Object.keys(byName).map(name => ({
      id: generateId(), name,
      color: COLORS[Math.floor(Math.random() * COLORS.length)].value,
      createdAt: Date.now(), hType: 'normal', target: 1, unit: '', stack: '', reminder: '',
      schedule: { type: 'daily', days: [0,1,2,3,4,5,6], frequency: 7 },
      completions: byName[name], journals: {}, times: {}
    }));
  }
};

function generateId() { return 'h_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8); }
function escapeHtml(str) { const div = document.createElement('div'); div.textContent = str; return div.innerHTML; }
// حماية: اللون يُدخل في سمة style، فنسمح فقط بصيغ ألوان آمنة (مثل var(--blue) أو #hex)
function safeColor(c) { return (typeof c === 'string' && /^[#a-zA-Z0-9(),.\s%\-]+$/.test(c)) ? c : 'var(--green)'; }

const Feedback = {
  haptic(pattern) {
    if (!Settings.data.haptic) return;
    if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch(e) {} }
  },
  playSound(type) {
    if (!Settings.data.sound) return;
    try {
      const ctx = this._ctx || (this._ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (ctx.state === 'suspended') ctx.resume();
      if (type === 'complete') {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.setValueAtTime(880, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.08);
        g.gain.setValueAtTime(0.15, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        o.start(); o.stop(ctx.currentTime + 0.15);
      } else if (type === 'undo') {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.setValueAtTime(440, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.1);
        g.gain.setValueAtTime(0.1, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        o.start(); o.stop(ctx.currentTime + 0.12);
      } else if (type === 'achievement') {
        [523, 659, 784, 1047].forEach((freq, i) => {
          setTimeout(() => {
            try {
              const osc = ctx.createOscillator(), gain = ctx.createGain();
              osc.connect(gain); gain.connect(ctx.destination);
              osc.frequency.value = freq;
              gain.gain.setValueAtTime(0.2, ctx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
              osc.start(); osc.stop(ctx.currentTime + 0.3);
            } catch(e) {}
          }, i * 100);
        });
      }
    } catch(e) {}
  },
  celebrate(colors = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#FF2D55']) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);
    const pieces = 50;
    for (let i = 0; i < pieces; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.animationDelay = Math.random() * 0.5 + 's';
      piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.width = (Math.random() * 10 + 5) + 'px';
      piece.style.height = (Math.random() * 10 + 5) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      container.appendChild(piece);
      setTimeout(() => piece.remove(), 4000);
    }
    setTimeout(() => container.remove(), 4500);
  },
  showAchievement() {
    const overlay = document.createElement('div');
    overlay.className = 'celebration-overlay';
    document.body.appendChild(overlay);
    const badge = document.createElement('div');
    badge.className = 'achievement-badge';
    badge.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor" stroke="none"/></svg>';
    badge.style.position = 'fixed';
    badge.style.top = '50%';
    badge.style.left = '50%';
    badge.style.transform = 'translate(-50%, -50%)';
    badge.style.zIndex = '99999';
    document.body.appendChild(badge);
    this.playSound('achievement');
    this.celebrate();
    setTimeout(() => { badge.remove(); overlay.remove(); }, 2000);
  }
};

const Habits = {
  _cache: new WeakMap(),
  _cacheInvalid: true,
  _invalidateCache() {
    this._cache = new WeakMap();
    this._cacheInvalid = false;
  },
  _getCached(habit, key, computer) {
    if (this._cacheInvalid) this._invalidateCache();
    let entry = this._cache.get(habit);
    if (!entry) { entry = {}; this._cache.set(habit, entry); }
    if (entry[key] === undefined) entry[key] = computer();
    return entry[key];
  },
  create(data) {
    const habit = {
      id: generateId(),
      name: (data.name || '').trim() || 'عادة جديدة',
      color: data.color || COLORS[1].value,
      createdAt: Date.now(),
      hType: data.hType || 'normal',
      target: data.target || 1,
      unit: data.unit || '',
      stack: data.stack || '',
      reminder: data.reminder || '',
      schedule: {
        type: data.scheduleType || 'daily',
        days: data.weeklyDays || [0,1,2,3,4,5,6],
        frequency: data.frequency || 3
      },
      completions: {},
      journals: {},
      times: {}
    };
    State.habits.push(habit);
    this._invalidateCache();
    Storage.save();
    return habit;
  },
  update(id, data) {
    const h = this.getById(id); if (!h) return;
    if (data.name !== undefined) h.name = (data.name || '').trim() || h.name;
    if (data.color) h.color = data.color;
    if (data.hType) h.hType = data.hType;
    if (data.target !== undefined) h.target = Math.max(1, data.target);
    if (data.unit !== undefined) h.unit = data.unit;
    if (data.stack !== undefined) h.stack = data.stack;
    if (data.reminder !== undefined) h.reminder = data.reminder;
    if (data.scheduleType) h.schedule.type = data.scheduleType;
    if (data.weeklyDays) h.schedule.days = [...data.weeklyDays];
    if (data.frequency !== undefined) h.schedule.frequency = Math.max(1, Math.min(7, data.frequency));
    this._invalidateCache();
    Storage.save();
  },
  delete(id) {
    State.habits = State.habits.filter(h => h.id !== id);
    this._invalidateCache();
    Storage.save();
  },
  getById(id) { return State.habits.find(h => h.id === id); },
  getCompletion(habit, dateStr) {
    const v = habit.completions[dateStr];
    return v === undefined ? null : v;
  },
  setCompletion(habit, dateStr, status) {
    if (status === null) delete habit.completions[dateStr];
    else habit.completions[dateStr] = status;
    // إصلاح: تسجيل وقت الإكمال لتفعيل إنجازَي early_bird و night_owl
    if (status === 'completed' && dateStr === DateUtils.todayStr()) {
      habit.times = habit.times || {};
      if (!habit.times[dateStr]) habit.times[dateStr] = Date.now();
    }
    this._invalidateCache();
    Storage.save();
  },
  setQuantValue(habit, dateStr, value) {
    if (value <= 0) delete habit.completions[dateStr];
    else {
      habit.completions[dateStr] = value;
      if (value >= habit.target && dateStr === DateUtils.todayStr()) {
        habit.times = habit.times || {};
        if (!habit.times[dateStr]) habit.times[dateStr] = Date.now();
      }
    }
    this._invalidateCache();
    Storage.save();
  },
  // خطوة العادة الكمية: 1، وللأهداف الكبيرة عُشر الهدف
  quantStep(habit) { return habit.target > 20 ? Math.max(1, Math.round(habit.target / 10)) : 1; },
  tapQuant(habit, dateStr) {
    const cur = this.getCompletion(habit, dateStr);
    const v = typeof cur === 'number' ? cur : 0;
    if (v >= habit.target) { UI.toast('اكتمل الهدف. اضغط مطوّلاً للتعديل أو الإلغاء', 'success'); return false; }
    const next = Math.min(habit.target, v + this.quantStep(habit));
    this.setQuantValue(habit, dateStr, next);
    if (next >= habit.target) setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
    return true;
  },
  toggle(habit, dateStr) {
    if (habit.hType === 'quant') {
      const current = this.getCompletion(habit, dateStr);
      const wasDone = typeof current === 'number' && current >= habit.target;
      // جزئي ← يكمل للهدف. مكتمل ← يصفّر بقصد. ما نصفّر التقدم الجزئي
      this.setQuantValue(habit, dateStr, wasDone ? 0 : habit.target);
      if (!wasDone && habit.target > 0) {
        setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
      }
      return;
    }
    if (habit.hType === 'negative') {
      // الضغط الثاني يلغي دائماً. اليوم: معلّق ← صمدت ← يلغي. يوم ماضٍ بلا تسجيل (صمدت ضمناً) ← زلّة ← يلغي
      const cur = this.getCompletion(habit, dateStr);
      let next;
      if (cur === 'completed' || cur === 'slipped' || cur === 'skipped') next = null;
      else if (DateUtils.isToday(DateUtils.parse(dateStr))) next = 'completed';
      else next = 'slipped';
      this.setCompletion(habit, dateStr, next);
      if (next === 'completed') setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
      return;
    }
    const current = this.getCompletion(habit, dateStr);
    this.setCompletion(habit, dateStr, current === 'completed' ? null : 'completed');
    if (current !== 'completed') {
      setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
    }
  },
  // إصلاح: دالة موحّدة لـ"مكتمل؟" — التخطي يُحتسب مكتملًا في كل المكانات،
  // والكمية تُقاس رقميًا. كانت هناك 6 نسخ متضاربة من هذا الشرط.
  // يوم الراحة مجاني فقط إن كان قبله أقل من يومي راحة في آخر 6 أيام، وإلا يُحتسب ناقصاً
  existedOn(habit, date) { return date >= DateUtils.startOfDay(new Date(habit.createdAt)); },
  _skipIsFree(habit, dateStr) {
    const d = DateUtils.parse(dateStr);
    let n = 0;
    for (let i = 1; i <= 6; i++) {
      if (this.getCompletion(habit, DateUtils.format(DateUtils.addDays(d, -i))) === 'skipped') n++;
    }
    return n < 2;
  },
  // العادة السلبية تبدأ العدّ من أول تسجيل فعلي (صمدت أو زلّة)، لا من تاريخ الإنشاء
  _negAnchor(habit) {
    let min = null;
    for (const k in habit.completions) {
      const v = habit.completions[k];
      if ((v === 'completed' || v === 'slipped') && (min === null || k < min)) min = k;
    }
    return min;
  },
  isDoneOn(habit, dateStr) {
    const s = this.getCompletion(habit, dateStr);
    if (s === 'skipped') return this._skipIsFree(habit, dateStr);
    if (habit.hType === 'negative') {
      // عادة سلبية: اليوم الماضي بلا تسجيل = صمدت. «زلّة» تفشّله. اليوم الحالي معلّق حتى تضغط
      if (s === 'slipped') return false;
      if (s === 'completed') return true;
      if (s === null || s === undefined) {
        const d = DateUtils.parse(dateStr);
        const anchor = this._negAnchor(habit);
        if (anchor === null) return false;
        return d < DateUtils.startOfDay(new Date()) && dateStr > anchor && d >= DateUtils.startOfDay(new Date(habit.createdAt));
      }
      return false;
    }
    if (habit.hType === 'quant') return typeof s === 'number' && s >= habit.target;
    return s === 'completed';
  },
  isQuantComplete(habit, dateStr) {
    const v = this.getCompletion(habit, dateStr);
    return typeof v === 'number' && v >= habit.target;
  },
  isScheduled(habit, date) {
    const s = habit.schedule;
    if (s.type === 'daily') return true;
    if (s.type === 'weekly') return s.days.includes(date.getDay());
    if (s.type === 'frequency') {
      if (date > new Date() && !DateUtils.isToday(date)) return false;
      // الأسبوع من السبت إلى الجمعة. بعد بلوغ الهدف تختفي العادة لبقية الأسبوع
      return this._weekDoneBefore(habit, date) < s.frequency;
    }
    return true;
  },
  _weekStart(date) { return DateUtils.addDays(DateUtils.startOfDay(date), -((date.getDay() + 1) % 7)); },
  _weekDoneBefore(habit, date) {
    const ws = this._weekStart(date);
    const d0 = DateUtils.startOfDay(date);
    let real = 0, rest = 0;
    for (let d = new Date(ws); d < d0; d = DateUtils.addDays(d, 1)) {
      const ds = DateUtils.format(d);
      if (this.isDoneOn(habit, ds)) { if (this.getCompletion(habit, ds) === 'skipped') rest++; else real++; }
    }
    return real + (real >= 1 ? rest : 0);
  },
  _computeWeeklyStreak(habit) {
    const f = habit.schedule.frequency;
    const today = DateUtils.startOfDay(new Date());
    const first = this._weekStart(new Date(habit.createdAt));
    const thisWeek = this._weekStart(today);
    let best = 0, running = 0, safety = 0;
    for (let w = new Date(first); w <= thisWeek && safety < 800; w = DateUtils.addDays(w, 7), safety++) {
      let real = 0, rest = 0;
      for (let i = 0; i < 7; i++) {
        const d = DateUtils.addDays(w, i);
        if (d > today) break;
        const ds = DateUtils.format(d);
        if (this.isDoneOn(habit, ds)) { if (this.getCompletion(habit, ds) === 'skipped') rest++; else real++; }
      }
      const n = real + (real >= 1 ? rest : 0);
      const createdDay = DateUtils.startOfDay(new Date(habit.createdAt));
      let avail = 0;
      for (let i = 0; i < 7; i++) { const d = DateUtils.addDays(w, i); if (d >= createdDay && d <= today) avail++; }
      const need = Math.max(1, Math.min(f, avail || 1));
      const isThis = w.getTime() === thisWeek.getTime();
      if (n >= need) { running++; if (running > best) best = running; }
      else if (!isThis) running = 0;
    }
    return { current: running, best };
  },
  scheduleLabel(habit) {
    const s = habit.schedule;
    if (s.type === 'daily') return 'كل يوم';
    if (s.type === 'weekly') {
      if (s.days.length === 7) return 'كل يوم';
      if (s.days.length === 0) return 'غير مجدولة';
      return s.days.map(d => WEEKDAY_LABELS[d]).join('، ');
    }
    if (s.type === 'frequency') return `${s.frequency} مرات أسبوعياً`;
    return '';
  },
  typeLabel(habit) {
    if (habit.hType === 'quant') return `كمية (${habit.target} ${escapeHtml(habit.unit)})`;
    if (habit.hType === 'negative') return 'سلبية';
    return 'عادية';
  },
  calculateStreak(habit) {
    return this._getCached(habit, 'streak', () => this._computeStreak(habit));
  },
  _computeStreak(habit) {
    if (habit.schedule.type === 'frequency') return this._computeWeeklyStreak(habit);
    const today = DateUtils.startOfDay(new Date());
    const createdDate = DateUtils.startOfDay(new Date(habit.createdAt));
    const startDate = createdDate > today ? today : createdDate;
    let best = 0, running = 0, cursor = new Date(startDate), safety = 0;
    while (cursor <= today && safety < 5000) {
      safety++;
      if (this.isScheduled(habit, cursor)) {
        const dateStr = DateUtils.format(cursor);
        const isToday = DateUtils.isSameDay(cursor, today);
        if (this.isDoneOn(habit, dateStr)) { running++; if (running > best) best = running; }
        else if (isToday && !this.getCompletion(habit, dateStr)) { /* معلّق */ }
        else { running = 0; }
      }
      cursor = DateUtils.addDays(cursor, 1);
    }
    let current = 0; cursor = new Date(today); safety = 0;
    while (safety < 5000) {
      safety++;
      if (cursor < startDate) break;
      if (this.isScheduled(habit, cursor)) {
        const dateStr = DateUtils.format(cursor);
        const isToday = DateUtils.isSameDay(cursor, today);
        if (this.isDoneOn(habit, dateStr)) current++;
        else if (isToday && !this.getCompletion(habit, dateStr)) { /* معلّق */ }
        else break;
      }
      cursor = DateUtils.addDays(cursor, -1);
    }
    return { current, best };
  },
  calculateStrength(habit) {
    return this._getCached(habit, 'strength', () => this._computeStrength(habit));
  },
  _computeStrength(habit) {
    const ALPHA = 0.35, MAX_DAYS = 90;
    const today = DateUtils.startOfDay(new Date());
    let weightedSum = 0, totalWeight = 0, weight = 1;
    let cursor = new Date(today);
    for (let i = 0; i < MAX_DAYS; i++) {
      if (this.isScheduled(habit, cursor)) {
        const dateStr = DateUtils.format(cursor);
        const status = this.getCompletion(habit, dateStr);
        if (i === 0 && !this.isDoneOn(habit, dateStr)) { cursor = DateUtils.addDays(cursor, -1); continue; }
        let score = 0;
        if (habit.hType === 'quant') {
          if (typeof status === 'number') score = Math.min(1, status / habit.target);
          else if (status === 'skipped') score = this._skipIsFree(habit, dateStr) ? 1 : 0;
        } else {
          score = this.isDoneOn(habit, dateStr) ? 1 : 0;
        }
        weightedSum += weight * score;
        totalWeight += weight;
        weight *= (1 - ALPHA);
        if (weight < 0.001) break;
      }
      cursor = DateUtils.addDays(cursor, -1);
      const created = DateUtils.startOfDay(new Date(habit.createdAt));
      if (cursor < created) break;
      if (habit.hType === 'negative') { const an = this._negAnchor(habit); if (an === null || DateUtils.format(cursor) < an) break; }
    }
    if (totalWeight === 0) return 0;
    return Math.round(Math.pow(weightedSum / totalWeight, 0.7) * 100);
  },
  dailyStats() {
    const today = new Date();
    const todayStr = DateUtils.todayStr();
    let scheduled = 0, done = 0;
    State.habits.forEach(h => {
      if (this.isScheduled(h, today)) {
        scheduled++;
        if (this.isDoneOn(h, todayStr)) done++;
      }
    });
    return { scheduled, done, pending: scheduled - done, percent: scheduled ? Math.round((done / scheduled) * 100) : 0 };
  },
  totalCompletions() {
    let total = 0, skips = 0;
    State.habits.forEach(h => {
      Object.values(h.completions).forEach(s => {
        if (s === 'completed' || (typeof s === 'number' && s >= h.target)) total++;
        if (s === 'skipped') skips++;
      });
    });
    return { total, skips };
  },
  totalJournals() {
    let total = 0;
    State.habits.forEach(h => { if (h.journals) total += Object.keys(h.journals).length; });
    return total;
  },
  bestStreakAcross() {
    let best = 0, max = 0;
    State.habits.forEach(h => {
      const s = this.calculateStreak(h);
      if (s.best > best) best = s.best;
      if (s.current > max) max = s.current;
    });
    return { best, current: max };
  },
  maxStrength() {
    let max = 0;
    State.habits.forEach(h => { const s = this.calculateStrength(h); if (s > max) max = s; });
    return max;
  },
  countPerfectDays() {
    const dayMap = {};
    State.habits.forEach(h => {
      const created = DateUtils.startOfDay(new Date(h.createdAt));
      const today = new Date();
      let cursor = new Date(created), safety = 0;
      while (cursor <= today && safety < 5000) {
        safety++;
        if (this.isScheduled(h, cursor)) {
          const dateStr = DateUtils.format(cursor);
          if (!dayMap[dateStr]) dayMap[dateStr] = { scheduled: 0, done: 0 };
          dayMap[dateStr].scheduled++;
          if (this.isDoneOn(h, dateStr)) dayMap[dateStr].done++;
        }
        cursor = DateUtils.addDays(cursor, 1);
      }
    });
    let perfect = 0;
    Object.values(dayMap).forEach(d => { if (d.scheduled > 0 && d.done === d.scheduled) perfect++; });
    return perfect;
  },
  // إصلاح: كانت تُعيد 0 دائمًا — الآن تُحسب فعليًا من خريطة الأوقات
  earlyLateCompletes() {
    let early = 0, late = 0;
    State.habits.forEach(h => {
      if (!h.times) return;
      Object.values(h.times).forEach(ts => {
        const hour = new Date(ts).getHours();
        if (hour < 9) early++;
        else if (hour >= 22) late++;
      });
    });
    return { early, late };
  },
  isCompletedToday(habit) {
    return this.isDoneOn(habit, DateUtils.todayStr());
  },
  getDisplayList() {
    let list = [...State.habits];
    const today = new Date();
    const todayStr = DateUtils.todayStr();
    if (State.activeFilter !== 'all') {
      list = list.filter(h => {
        const strength = this.calculateStrength(h);
        const scheduled = this.isScheduled(h, today);
        const isDone = this.isDoneOn(h, todayStr);
        switch (State.activeFilter) {
          case 'today': return scheduled;
          case 'pending': return scheduled && !isDone;
          case 'strong': return strength >= 70;
          case 'weak': return strength < 40;
          default: return true;
        }
      });
    }
    list.sort((a, b) => {
      switch (State.sortMode) {
        case 'streak': return this.calculateStreak(b).current - this.calculateStreak(a).current;
        case 'strength': return this.calculateStrength(b) - this.calculateStrength(a);
        case 'name': return a.name.localeCompare(b.name, 'ar');
        case 'created': return b.createdAt - a.createdAt;
        default: return 0;
      }
    });
    return list;
  }
};

const Notifications = {
  _timers: [],
  async requestPermission() {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    try {
      const result = await Notification.requestPermission();
      return result === 'granted';
    } catch(e) { return false; }
  },
  scheduleAll() {
    this.cancelAll();
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = DateUtils.addDays(today, i);
      State.habits.forEach(h => {
        if (!h.reminder) return;
        // إصلاح: عادات "X/أسبوع" كانت تُستبعد من التذكيرات المستقبلية
        const scheduled = h.schedule.type === 'frequency' ? true : Habits.isScheduled(h, date);
        if (!scheduled) return;
        const parts = h.reminder.split(':').map(Number);
        // إصلاح: حماية من توقيت غير صالح (NaN) كان يطلق إشعارًا فوريًا
        if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return;
        const fireTime = new Date(date);
        fireTime.setHours(parts[0], parts[1], 0, 0);
        if (fireTime > new Date()) {
          const delay = fireTime.getTime() - Date.now();
          const habitId = h.id;
          const timer = setTimeout(() => {
            // إصلاح: التحقق أن العادة ما زالت موجودة ومجدولة وقت الإطلاق
            const habit = Habits.getById(habitId);
            if (!habit) return;
            if (Habits.isDoneOn(habit, DateUtils.todayStr()) && habit.hType !== 'negative') return;
            if (habit.schedule.type === 'frequency' || Habits.isScheduled(habit, new Date())) {
              this.show('عاداتي برو 🔔', `حان وقت: ${habit.name}`);
            }
          }, delay);
          this._timers.push(timer);
        }
      });
    }
  },
  cancelAll() {
    this._timers.forEach(t => clearTimeout(t));
    this._timers = [];
  },
  show(title, body) {
    try {
      new Notification(title, { body });
      Feedback.haptic([30, 50, 30]);
    } catch(e) {}
  }
};

/* ============ الدراسة والمهام: مفتاح تخزين مستقل لا يمس مفتاح العادات ============ */
const PLAN_KEY = 'loopHabitTracker.plan';
const EXAM_DATE = '2027-01-23';

const Plan = {
  data: null,
  _timer: null,
  _seed() {
    const n = (t) => ({ t, done: null });
    const seq = (count, label) => Array.from({ length: count }, (_, i) => n(label + ' ' + (i + 1)));
    // أسماء المواد بترتيبها، والمحاضرات فقط حيث عدّها معروف من ملفاتك. الباقي تضيفه من تبويب الدراسة
    return {
      v: 1,
      examDate: EXAM_DATE,
      courses: [
        { id: 'c_econ', name: 'الاقتصاد الهندسي', perWeek: 2, items: seq(8, 'المحاضرة') },
        { id: 'c_heat', name: 'انتقال الحرارة والكتلة', perWeek: 2, items: [] },
        { id: 'c_design', name: 'التصميم الهندسي 2', perWeek: 2, items: [
          n('التصنيع في التصميم'), n('المسامير الحاملة'), n('المحامل الدحرجية'), n('المحامل الانزلاقية'), n('مكونات محرك الاحتراق الداخلي')
        ] },
        { id: 'c_comb', name: 'عمليات الاحتراق', perWeek: 2, items: [] },
        { id: 'c_vib', name: 'الاهتزازات', perWeek: 2, items: [] },
        { id: 'c_eth', name: 'أخلاقيات المهنة', perWeek: 1, items: [] },
        { id: 'c_matlab', name: 'تطبيقات الحاسوب (ماتلاب)', perWeek: 1, items: [
          n('الأساسيات والمصفوفات'), n('الدوال الجاهزة وكثيرات الحدود'), n('المصفوفات المتقدمة والأنظمة الخطية والرسم'),
          n('ملفات M والدوال'), n('جمل التحكم والمخططات الانسيابية'), n('الرياضيات الرمزية'), n('Simulink')
        ] },
        { id: 'c_elast', name: 'نظرية المرونة', perWeek: 1, items: [] }
      ],
      tasks: []
    };
  },
  normalize(raw) {
    const base = this._seed();
    if (!raw || typeof raw !== 'object') return base;
    const out = { v: 1, examDate: /^\d{4}-\d{2}-\d{2}$/.test(raw.examDate) ? raw.examDate : EXAM_DATE, courses: [], tasks: [] };
    const cs = Array.isArray(raw.courses) ? raw.courses : base.courses;
    cs.forEach(c => {
      if (!c || typeof c !== 'object') return;
      out.courses.push({
        id: (typeof c.id === 'string' && /^[a-zA-Z0-9_\-]+$/.test(c.id)) ? c.id : generateId(),
        name: String(c.name || 'مادة').slice(0, 80),
        perWeek: Math.max(0, Math.min(14, Number(c.perWeek) || 0)),
        items: (Array.isArray(c.items) ? c.items : []).map(i => ({ t: String((i && i.t) || 'محاضرة').slice(0, 120), done: (i && Number(i.done)) || null }))
      });
    });
    (Array.isArray(raw.tasks) ? raw.tasks : []).forEach(t => {
      if (!t || typeof t !== 'object') return;
      out.tasks.push({ id: (typeof t.id === 'string' && /^[a-zA-Z0-9_\-]+$/.test(t.id)) ? t.id : generateId(), t: String(t.t || '').slice(0, 200), done: (Number(t.done) || null) });
    });
    return out;
  },
  load() {
    let raw = null;
    try { const s = localStorage.getItem(PLAN_KEY); if (s !== null) raw = JSON.parse(s); }
    catch (e) {
      try { localStorage.setItem(PLAN_KEY + '.corrupt', localStorage.getItem(PLAN_KEY)); } catch (x) {}
      this._locked = true;
    }
    this.data = this.normalize(raw);
  },
  replace(raw) { this.data = this.normalize(raw); this._locked = false; this.saveNow(); },
  save() { clearTimeout(this._timer); this._timer = setTimeout(() => this.saveNow(), 150); },
  saveNow() {
    clearTimeout(this._timer);
    if (this._locked) return;
    try { localStorage.setItem(PLAN_KEY, JSON.stringify(this.data)); } catch (e) { UI.toast('تعذّر الحفظ', 'error'); }
    // نفس مسار النسخ السحابي: Storage.saveNow مُغلَّف في sync.js
    try { if (window.HabitsSync) window.HabitsSync.touch(); } catch (e) {}
  },
  // ===== الأسبوع: من السبت إلى الجمعة =====
  weekStartMs() { return Habits._weekStart(new Date()).getTime(); },
  doneThisWeek(c) { const ws = this.weekStartMs(); return c.items.filter(i => i.done && i.done >= ws).length; },
  nextItem(c) { return c.items.find(i => !i.done) || null; },
  markNext(c) { const i = this.nextItem(c); if (!i) return false; i.done = Date.now(); this.save(); return true; },
  undoLast(c) {
    let best = null;
    c.items.forEach(i => { if (i.done && (!best || i.done > best.done)) best = i; });
    if (best) { best.done = null; this.save(); }
    return !!best;
  },
  progress(c) { const total = c.items.length; const done = c.items.filter(i => i.done).length; return { total, done }; },
  daysToExam() {
    const [y, m, d] = this.data.examDate.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    return Math.round((target - DateUtils.startOfDay(new Date())) / 864e5);
  },
  addTask(t) { t = (t || '').trim(); if (!t) return; this.data.tasks.unshift({ id: generateId(), t, done: null }); this.save(); },
  toggleTask(id) { const t = this.data.tasks.find(x => x.id === id); if (!t) return; t.done = t.done ? null : Date.now(); this.save(); },
  deleteTask(id) { this.data.tasks = this.data.tasks.filter(x => x.id !== id); this.save(); },
  clearDoneTasks() { this.data.tasks = this.data.tasks.filter(x => !x.done); this.save(); }
};
/* ============ الواجهة: شاشة اليوم + العادات + الدراسة + الإعدادات ============ */
const $id = (id) => document.getElementById(id);
const ICON = {
  today: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
  habits: '<svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>',
  study: '<svg viewBox="0 0 24 24"><path d="M4 5h7a3 3 0 013 3v11a2 2 0 00-2-2H4zM20 5h-7a3 3 0 00-3 3v11a2 2 0 012-2h8z"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></svg>'
};
const VT = { tab: 'today', detail: null, form: null, studyOpen: null };
let formDraft = null;

const UI = {
  toast(msg, type = 'info') {
    const c = $id('toasts'); if (!c) return;
    const t = document.createElement('div');
    t.className = 'toast ' + type;
    t.setAttribute('role', 'status');
    t.textContent = msg;
    c.appendChild(t);
    if (type === 'error') Feedback.haptic([30, 50, 30]);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, type === 'error' ? 5000 : 2400);
  },
  showAchievement() {},
  closeSettings() {},
  render() {
    if (!$id('view')) return;
    Habits._cacheInvalid = true;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.tab === VT.tab && !VT.detail));
    document.querySelectorAll('.tab-static').forEach(s => { s.hidden = !(VT.tab === 'settings' && !VT.detail && !VT.form); });
    $id('view').hidden = VT.tab === 'settings' && !VT.detail && !VT.form;
    if (VT.form) { $id('view').innerHTML = this.formHTML(); return; }
    if (VT.detail) { $id('view').innerHTML = this.detailHTML(VT.detail); return; }
    if (VT.tab === 'today') $id('view').innerHTML = this.todayHTML();
    else if (VT.tab === 'habits') $id('view').innerHTML = this.habitsHTML();
    else if (VT.tab === 'study') $id('view').innerHTML = this.studyHTML();
    else this.renderSettings();
  },

  /* ---------- اليوم ---------- */
  habitSub(h) {
    const st = Habits.calculateStreak(h);
    const parts = [];
    if (h.hType === 'negative') parts.push('سلبية');
    if (st.current > 0) parts.push('🔥 ' + st.current);
    return parts.join(' · ');
  },
  todayRow(h) {
    const ds = DateUtils.todayStr();
    const cur = Habits.getCompletion(h, ds);
    const done = Habits.isDoneOn(h, ds) && cur !== null && cur !== undefined;
    const name = escapeHtml(h.name);
    const col = safeColor(h.color);
    let ctl = '', body = '';
    if (h.hType === 'quant') {
      const v = typeof cur === 'number' ? cur : 0;
      const pct = Math.min(100, Math.round(v / h.target * 100));
      const full = v >= h.target;
      body = `<div class="sub">${v} / ${h.target} ${escapeHtml(h.unit || '')}</div><div class="bar"><i style="width:${pct}%;background:${col}"></i></div>`;
      ctl = `${v > 0 ? `<button class="mini" data-act="q-minus" data-id="${h.id}" aria-label="إنقاص">−</button>` : ''}` +
        (full ? `<button class="chk on" data-act="q-reset" data-id="${h.id}" style="--c:${col}" aria-label="إلغاء">✓</button>` : `<button class="chk plus" data-act="q-plus" data-id="${h.id}" style="--c:${col}" aria-label="زيادة">+</button>`);
    } else if (h.hType === 'negative') {
      const slip = cur === 'slipped', ok = cur === 'completed';
      body = `<div class="sub">${escapeHtml(this.habitSub(h))}${slip ? ' · <b class="neg">زلّة اليوم</b>' : ok ? ' · صمدت اليوم' : ''}</div>`;
      ctl = `<button class="chk ${slip ? 'bad on' : 'bad'}" data-act="n-slip" data-id="${h.id}" aria-label="زلّة">✗</button><button class="chk ${ok ? 'on' : ''}" data-act="n-ok" data-id="${h.id}" style="--c:${col}" aria-label="صمدت">✓</button>`;
    } else {
      const skipped = cur === 'skipped';
      body = `<div class="sub">${escapeHtml(this.habitSub(h))}${skipped ? ' · يوم راحة' : ''}</div>`;
      ctl = `<button class="chk ${done ? 'on' : ''}" data-act="n-tog" data-id="${h.id}" style="--c:${col}" aria-label="تم">✓</button>`;
    }
    return `<div class="row ${done ? 'is-done' : ''}"><button class="row-main" data-act="open-habit" data-id="${h.id}"><span class="name">${name}</span>${body}</button><div class="ctl">${ctl}</div></div>`;
  },
  todayHTML() {
    const today = new Date();
    const days = Plan.daysToExam();
    let habits = State.habits.filter(h => Habits.isScheduled(h, today));
    const isDone = (h) => { const c = Habits.getCompletion(h, DateUtils.todayStr()); return c !== null && Habits.isDoneOn(h, DateUtils.todayStr()); };
    habits = habits.slice().sort((a, b) => isDone(a) - isDone(b));
    const doneN = habits.filter(isDone).length;
    const cd = days > 0
      ? `<div class="cd-num">${days}</div><div class="cd-text">يوم على بداية النهائي<small>${DateUtils.formatArabic(Plan.examDateObj())}</small></div>`
      : days === 0 ? `<div class="cd-text"><b>النهائي يبدأ اليوم</b></div>` : `<div class="cd-text">بدأ النهائي</div>`;
    const habitHTML = habits.length
      ? habits.map(h => this.todayRow(h)).join('')
      : `<div class="empty">${State.habits.length ? 'ما في عادات مجدولة اليوم' : 'ما أضفت عادات بعد'}<button class="btn" data-act="new-habit">+ عادة جديدة</button></div>`;
    const studyHTML = Plan.data.courses.map(c => this.studyRow(c)).join('');
    const tasks = Plan.data.tasks;
    const taskHTML = tasks.map(t => `<div class="row task ${t.done ? 'is-done' : ''}"><button class="chk ${t.done ? 'on' : ''}" data-act="task-tog" data-id="${t.id}" aria-label="تم">✓</button><div class="row-main static"><span class="name">${escapeHtml(t.t)}</span></div><button class="mini" data-act="task-del" data-id="${t.id}" aria-label="حذف">✕</button></div>`).join('');
    return `
      <header class="top"><div><div class="date">${DateUtils.formatArabic(today)}</div><h1>${DateUtils.greeting()}</h1></div></header>
      <section class="card countdown">${cd}</section>
      <section class="block">
        <div class="block-head"><h2>العادات</h2><span class="head-r"><span class="pill">${doneN} / ${habits.length}</span><button class="link" data-act="new-habit">+ عادة</button></span></div>
        <div class="card list">${habitHTML}</div>
      </section>
      <section class="block">
        <div class="block-head"><h2>الدراسة هذا الأسبوع</h2><button class="link" data-act="goto-study">تعديل</button></div>
        <div class="card list">${studyHTML}</div>
      </section>
      <section class="block">
        <div class="block-head"><h2>المهام</h2>${tasks.some(t => t.done) ? '<button class="link" data-act="task-clear">مسح المنجز</button>' : ''}</div>
        <div class="card list">${taskHTML}<form class="add-row" data-form="task"><input id="taskInput" type="text" maxlength="200" placeholder="أضف مهمة…" autocomplete="off"><button class="btn small" type="submit">إضافة</button></form></div>
      </section>`;
  },
  studyRow(c) {
    const nx = Plan.nextItem(c);
    const wk = Plan.doneThisWeek(c);
    const met = c.perWeek > 0 && wk >= c.perWeek;
    const dots = c.perWeek > 0 ? Array.from({ length: Math.min(c.perWeek, 14) }, (_, i) => `<i class="${i < wk ? 'on' : ''}"></i>`).join('') : '';
    let main, btn;
    if (!c.items.length) { main = '<div class="sub warn">أضف المحاضرات من تبويب الدراسة</div>'; btn = ''; }
    else if (!nx) { main = '<div class="sub">خلصت كل المحاضرات ✓</div>'; btn = ''; }
    else { main = `<div class="sub">${escapeHtml(nx.t)}</div>`; btn = `<button class="btn small ${met ? 'ghost' : ''}" data-act="study-done" data-id="${c.id}">تم</button>`; }
    const undo = wk > 0 ? `<button class="mini" data-act="study-undo" data-id="${c.id}" aria-label="تراجع">↶</button>` : '';
    return `<div class="row study ${met ? 'is-done' : ''}"><div class="row-main static"><span class="name">${escapeHtml(c.name)}</span>${main}<div class="dots">${dots}</div></div><div class="ctl">${undo}${btn}</div></div>`;
  },

  /* ---------- العادات ---------- */
  habitsHTML() {
    const list = State.habits.slice().sort((a, b) => Habits.calculateStreak(b).current - Habits.calculateStreak(a).current);
    const rows = list.map(h => {
      const st = Habits.calculateStreak(h);
      return `<div class="row"><button class="row-main" data-act="open-habit" data-id="${h.id}"><span class="name"><i class="dot" style="background:${safeColor(h.color)}"></i>${escapeHtml(h.name)}</span><div class="sub">${escapeHtml(Habits.typeLabel(h))} · ${escapeHtml(Habits.scheduleLabel(h))}</div></button><div class="ctl stat"><b>${st.current}</b><small>سلسلة</small><b>${Habits.calculateStrength(h)}%</b><small>قوة</small></div></div>`;
    }).join('');
    return `<header class="top"><h1>العادات</h1><button class="btn small" data-act="new-habit">+ جديدة</button></header>
      <div class="card list">${rows || '<div class="empty">ما في عادات بعد<button class="btn" data-act="new-habit">+ عادة جديدة</button></div>'}</div>`;
  },
  recentRows(h) {
    let html = '';
    for (let i = 0; i < 14; i++) {
      const d = DateUtils.addDays(new Date(), -i);
      const ds = DateUtils.format(d);
      if (d < DateUtils.startOfDay(new Date(h.createdAt)) && i > 0) break;
      const sched = Habits.isScheduled(h, d) || h.schedule.type === 'frequency';
      const st = Habits.getCompletion(h, ds);
      let label = '', cls = '';
      if (!sched && st === null) { label = 'غير مجدول'; }
      else if (h.hType === 'quant') {
        if (typeof st === 'number') { label = `${st} / ${h.target} ${escapeHtml(h.unit || '')}` + (st >= h.target ? ' ✓' : ' (جزئي)'); if (st >= h.target) cls = 'ok'; }
        else if (st === 'skipped') { label = Habits._skipIsFree(h, ds) ? '⏭ يوم راحة' : '⏭ تخطّي (فوق الحد، يكسر السلسلة)'; cls = Habits._skipIsFree(h, ds) ? 'skip' : 'bad'; }
        else label = i === 0 ? 'بانتظار الإكمال' : '✗ غير مكتمل';
      } else if (st === 'skipped') { label = Habits._skipIsFree(h, ds) ? '⏭ يوم راحة' : '⏭ تخطّي (فوق الحد، يكسر السلسلة)'; cls = Habits._skipIsFree(h, ds) ? 'skip' : 'bad'; }
      else if (h.hType === 'negative') {
        if (st === 'slipped') { label = '✗ زلّة'; cls = 'bad'; }
        else if (Habits.isDoneOn(h, ds)) { label = '✓ صمدت'; cls = 'ok'; }
        else if (i === 0) label = 'بانتظار الإكمال';
        else label = 'لم يبدأ العدّ بعد';
      } else if (st === 'completed') { label = '✓ مكتمل'; cls = 'ok'; }
      else label = i === 0 ? 'بانتظار الإكمال' : '✗ غير مكتمل';
      const when = i === 0 ? 'اليوم' : i === 1 ? 'أمس' : DateUtils.formatArabic(d);
      let btns;
      if (h.hType === 'negative') btns = `<button class="mini ${st === 'slipped' ? 'on bad' : ''}" data-act="d-slip" data-id="${h.id}" data-date="${ds}" aria-label="زلّة">✗</button><button class="mini ${(st === 'completed') ? 'on' : ''}" data-act="d-ok" data-id="${h.id}" data-date="${ds}" aria-label="صمدت">✓</button>`;
      else btns = `<button class="mini ${st === 'skipped' ? 'on skip' : ''}" data-act="d-skip" data-id="${h.id}" data-date="${ds}" aria-label="يوم راحة">⏭</button><button class="mini ${Habits.isDoneOn(h, ds) && st !== 'skipped' ? 'on' : ''}" data-act="d-tog" data-id="${h.id}" data-date="${ds}" aria-label="تم">✓</button>`;
      html += `<div class="row day"><div class="row-main static"><span class="name">${when}</span><div class="sub ${cls}">${label}</div></div><div class="ctl">${btns}</div></div>`;
    }
    return html;
  },
  heatmap(h) {
    const WEEKS = 13, today = new Date();
    const start = DateUtils.addDays(today, -((WEEKS - 1) * 7 + today.getDay()));
    let html = '';
    for (let day = 0; day < 7; day++) {
      html += '<div class="hm-row">';
      for (let w = 0; w < WEEKS; w++) {
        const d = DateUtils.addDays(start, w * 7 + day);
        const ds = DateUtils.format(d);
        const future = d > today && !DateUtils.isSameDay(d, today);
        const st = Habits.getCompletion(h, ds);
        let c = 'hm';
        if (future) c += ' f';
        else if (st === 'skipped') c += ' s';
        else if (st === 'slipped') c += ' x';
        else if (h.hType === 'quant' && typeof st === 'number') c += st >= h.target ? ' l4' : st >= h.target / 2 ? ' l3' : ' l2';
        else if (Habits.isDoneOn(h, ds) && (st !== null || h.hType === 'negative')) c += ' l4';
        else if (Habits.isScheduled(h, d)) c += ' l1';
        html += `<i class="${c}" title="${ds}"></i>`;
      }
      html += '</div>';
    }
    return `<div class="heat" style="--hc:${safeColor(h.color)}">${html}</div>`;
  },
  detailHTML(id) {
    const h = Habits.getById(id);
    if (!h) { VT.detail = null; return this.habitsHTML(); }
    const st = Habits.calculateStreak(h), strength = Habits.calculateStrength(h);
    let total = 0;
    Object.values(h.completions).forEach(s => { if (s === 'completed' || (typeof s === 'number' && s >= h.target)) total++; });
    const note = h.hType === 'negative' ? '<div class="note">عادة سلبية: ✓ = صمدت، ✗ = زلّة. العدّ يبدأ من أول يوم تسجّله، وبعده الأيام بدون تسجيل تُحسب صمدت. الضغط مرة ثانية على اليوم يلغي التسجيل.</div>' : '';
    return `<header class="top"><button class="back" data-act="back">‹ رجوع</button><div class="top-actions"><button class="btn small ghost" data-act="edit-habit" data-id="${h.id}">تعديل</button><button class="btn small danger" data-act="del-habit" data-id="${h.id}">حذف</button></div></header>
      <h1 class="detail-title"><i class="dot" style="background:${safeColor(h.color)}"></i>${escapeHtml(h.name)}</h1>
      <div class="detail-sub">${escapeHtml(Habits.typeLabel(h))} · ${escapeHtml(Habits.scheduleLabel(h))}${h.reminder ? ' · 🔔 ' + escapeHtml(h.reminder) : ''}</div>
      <section class="stats"><div class="card stat-box"><b>${st.current}</b><small>السلسلة</small></div><div class="card stat-box"><b>${st.best}</b><small>أفضل سلسلة</small></div><div class="card stat-box"><b>${strength}%</b><small>القوة</small></div><div class="card stat-box"><b>${total}</b><small>إكمالات</small></div></section>
      <section class="block"><div class="block-head"><h2>آخر 13 أسبوع</h2></div><div class="card pad">${this.heatmap(h)}</div></section>
      <section class="block"><div class="block-head"><h2>آخر 14 يوم</h2></div>${note}<div class="card list">${this.recentRows(h)}</div></section>`;
  },

  /* ---------- نموذج العادة ---------- */
  formHTML() {
    const f = formDraft;
    const seg = (name, opts, cur) => `<div class="seg" role="group">${opts.map(o => `<button type="button" class="${o[0] === cur ? 'on' : ''}" data-act="f-set" data-k="${name}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
    const days = WEEKDAY_FULL.map((n, i) => `<button type="button" class="chip ${f.weeklyDays.includes(i) ? 'on' : ''}" data-act="f-day" data-v="${i}">${n}</button>`).join('');
    const colors = COLORS.map(c => `<button type="button" class="sw ${f.color === c.value ? 'on' : ''}" data-act="f-set" data-k="color" data-v="${c.value}" style="background:${c.value}" aria-label="${c.name}"></button>`).join('');
    return `<header class="top"><button class="back" data-act="f-cancel">‹ إلغاء</button><h1 class="small-title">${f.id ? 'تعديل العادة' : 'عادة جديدة'}</h1></header>
      <form class="card pad form" data-form="habit">
        <label>الاسم<input id="fName" type="text" maxlength="60" value="${escapeHtml(f.name)}" placeholder="مثال: قراءة"></label>
        <div class="lbl">النوع</div>${seg('hType', [['normal', 'عادية'], ['quant', 'كمية'], ['negative', 'سلبية (أتركها)']], f.hType)}
        ${f.hType === 'quant' ? `<div class="two"><label>الهدف<input id="fTarget" type="number" min="1" max="100000" inputmode="numeric" value="${f.target}"></label><label>الوحدة<input id="fUnit" type="text" maxlength="20" value="${escapeHtml(f.unit)}" placeholder="أكواب"></label></div>` : ''}
        <div class="lbl">الجدول</div>${seg('scheduleType', [['daily', 'كل يوم'], ['weekly', 'أيام محددة'], ['frequency', 'مرات أسبوعياً']], f.scheduleType)}
        ${f.scheduleType === 'weekly' ? `<div class="chips">${days}</div>` : ''}
        ${f.scheduleType === 'frequency' ? `<label>عدد المرات في الأسبوع (سبت–جمعة)<input id="fFreq" type="number" min="1" max="7" inputmode="numeric" value="${f.frequency}"></label>` : ''}
        <label>تذكير (اختياري)<input id="fRem" type="time" value="${escapeHtml(f.reminder)}"></label>
        <div class="lbl">اللون</div><div class="swatches">${colors}</div>
        <button class="btn block-btn" type="submit">حفظ</button>
      </form>`;
  },
  openForm(id) {
    const h = id ? Habits.getById(id) : null;
    formDraft = h ? { id: h.id, name: h.name, hType: h.hType, target: h.target, unit: h.unit || '', scheduleType: h.schedule.type, weeklyDays: [...h.schedule.days], frequency: h.schedule.frequency, reminder: h.reminder || '', color: h.color }
      : { id: null, name: '', hType: 'normal', target: 8, unit: 'أكواب', scheduleType: 'daily', weeklyDays: [0, 1, 2, 3, 4, 5, 6], frequency: 3, reminder: '', color: COLORS[1].value };
    VT.form = true; this.render(); window.scrollTo(0, 0);
  },
  readForm() {
    const f = formDraft, v = (i) => { const e = $id(i); return e ? e.value : null; };
    if (v('fName') !== null) f.name = v('fName');
    if (v('fTarget') !== null) f.target = Math.max(1, parseInt(v('fTarget'), 10) || 1);
    if (v('fUnit') !== null) f.unit = v('fUnit');
    if (v('fFreq') !== null) f.frequency = Math.max(1, Math.min(7, parseInt(v('fFreq'), 10) || 3));
    if (v('fRem') !== null) f.reminder = v('fRem');
  },

  /* ---------- الدراسة ---------- */
  studyHTML() {
    const d = Plan.data;
    const cards = d.courses.map((c, ci) => {
      const p = Plan.progress(c);
      const open = VT.studyOpen === c.id;
      const items = open ? c.items.map((it, ii) => `<div class="row item ${it.done ? 'is-done' : ''}"><button class="chk ${it.done ? 'on' : ''}" data-act="it-tog" data-id="${c.id}" data-i="${ii}" aria-label="تم">✓</button><div class="row-main static"><span class="name">${escapeHtml(it.t)}</span></div><button class="mini" data-act="it-del" data-id="${c.id}" data-i="${ii}" aria-label="حذف">✕</button></div>`).join('') : '';
      const pct = p.total ? Math.round(p.done / p.total * 100) : 0;
      return `<div class="card course"><button class="course-head" data-act="course-open" data-id="${c.id}"><span class="name">${escapeHtml(c.name)}</span><span class="sub">${p.done} / ${p.total} محاضرة · ${c.perWeek} أسبوعياً</span><div class="bar"><i style="width:${pct}%"></i></div></button>
        ${open ? `<div class="course-body">${items || '<div class="sub pad">ما في محاضرات بعد</div>'}
          <form class="add-row" data-form="item" data-id="${c.id}"><input type="text" maxlength="120" placeholder="اسم محاضرة جديدة…" autocomplete="off"><button class="btn small" type="submit">إضافة</button></form>
          <form class="add-row" data-form="bulk" data-id="${c.id}"><input type="number" min="1" max="60" inputmode="numeric" placeholder="أو عدد المحاضرات (تُضاف بالأرقام)"><button class="btn small ghost" type="submit">إضافة</button></form>
          <div class="course-tools"><label>أسبوعياً<input type="number" min="0" max="14" inputmode="numeric" value="${c.perWeek}" data-act="perweek" data-id="${c.id}"></label>
          <button class="mini" data-act="course-up" data-id="${c.id}" ${ci === 0 ? 'disabled' : ''} aria-label="أعلى">↑</button><button class="mini" data-act="course-down" data-id="${c.id}" ${ci === d.courses.length - 1 ? 'disabled' : ''} aria-label="أسفل">↓</button>
          <button class="mini" data-act="course-rename" data-id="${c.id}">اسم</button><button class="mini danger" data-act="course-del" data-id="${c.id}">حذف</button></div></div>` : ''}</div>`;
    }).join('');
    return `<header class="top"><h1>الدراسة</h1></header>
      <div class="card pad exam-row"><label>بداية النهائي<input type="date" id="examDate" value="${escapeHtml(d.examDate)}"></label></div>
      <div class="block-head"><h2>المواد بالترتيب</h2><button class="link" data-act="course-add">+ مادة</button></div>
      ${cards}`;
  },

  renderSettings() {
    const h = State.habits.length;
    const el = $id('statHabitsCount'); if (el) el.textContent = String(h);
    document.querySelectorAll('.theme-option').forEach(o => o.classList.toggle('selected', o.dataset.theme === Settings.data.theme));
    const s = $id('soundToggle'), ha = $id('hapticToggle');
    if (s) s.classList.toggle('on', Settings.data.sound);
    if (ha) ha.classList.toggle('on', Settings.data.haptic);
    if (window.HabitsPush) window.HabitsPush.render();
    if (window.HabitsSync) window.HabitsSync.render();
  }
};
Plan.examDateObj = function () { const [y, m, d] = this.data.examDate.split('-').map(Number); return new Date(y, m - 1, d); };

/* ============ الأحداث ============ */
const Events = {
  go(tab) { VT.tab = tab; VT.detail = null; VT.form = null; UI.render(); window.scrollTo(0, 0); },
  habitAct(act, id, date) {
    const h = Habits.getById(id); if (!h) return;
    const ds = date || DateUtils.todayStr();
    if (act === 'n-tog') Habits.toggle(h, ds);
    else if (act === 'n-ok') { Habits.setCompletion(h, ds, Habits.getCompletion(h, ds) === 'completed' ? null : 'completed'); }
    else if (act === 'n-slip' || act === 'd-slip') Habits.setCompletion(h, ds, Habits.getCompletion(h, ds) === 'slipped' ? null : 'slipped');
    else if (act === 'd-ok') Habits.setCompletion(h, ds, Habits.getCompletion(h, ds) === 'completed' ? null : 'completed');
    else if (act === 'd-tog') Habits.toggle(h, ds);
    else if (act === 'd-skip') Habits.setCompletion(h, ds, Habits.getCompletion(h, ds) === 'skipped' ? null : 'skipped');
    else if (act === 'q-plus') Habits.tapQuant(h, ds);
    else if (act === 'q-minus') { const c = Habits.getCompletion(h, ds); const v = typeof c === 'number' ? c : 0; Habits.setQuantValue(h, ds, Math.max(0, v - Habits.quantStep(h))); }
    else if (act === 'q-reset') Habits.setQuantValue(h, ds, 0);
    Storage.save();
    Notifications.scheduleAll();
    UI.render();
  },
  init() {
    document.addEventListener('click', (e) => {
      const nav = e.target.closest('.nav-item');
      if (nav) { this.go(nav.dataset.tab); return; }
      const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
      const act = b.dataset.act, id = b.dataset.id;
      const D = Plan.data;
      const course = () => D.courses.find(c => c.id === id);
      switch (act) {
        case 'n-tog': case 'n-ok': case 'n-slip': case 'q-plus': case 'q-minus': case 'q-reset': case 'd-slip': case 'd-ok': case 'd-tog': case 'd-skip':
          this.habitAct(act, id, b.dataset.date); break;
        case 'open-habit': VT.detail = id; UI.render(); window.scrollTo(0, 0); break;
        case 'back': VT.detail = null; UI.render(); break;
        case 'new-habit': UI.openForm(null); break;
        case 'edit-habit': UI.openForm(id); break;
        case 'del-habit': { const h = Habits.getById(id); if (h && confirm('حذف «' + h.name + '» نهائياً مع سجلها؟')) { Habits.delete(id); Storage.saveNow(); VT.detail = null; Notifications.scheduleAll(); UI.render(); } break; }
        case 'goto-study': this.go('study'); break;
        case 'task-tog': Plan.toggleTask(id); UI.render(); break;
        case 'task-del': Plan.deleteTask(id); UI.render(); break;
        case 'task-clear': Plan.clearDoneTasks(); UI.render(); break;
        case 'study-done': { const c = course(); if (c && Plan.markNext(c)) { Feedback.haptic(30); } UI.render(); break; }
        case 'study-undo': { const c = course(); if (c) Plan.undoLast(c); UI.render(); break; }
        case 'course-open': VT.studyOpen = VT.studyOpen === id ? null : id; UI.render(); break;
        case 'it-tog': { const c = course(); const it = c && c.items[+b.dataset.i]; if (it) { it.done = it.done ? null : Date.now(); Plan.save(); UI.render(); } break; }
        case 'it-del': { const c = course(); if (c) { c.items.splice(+b.dataset.i, 1); Plan.save(); UI.render(); } break; }
        case 'course-up': case 'course-down': { const i = D.courses.findIndex(c => c.id === id); const j = act === 'course-up' ? i - 1 : i + 1; if (i >= 0 && j >= 0 && j < D.courses.length) { [D.courses[i], D.courses[j]] = [D.courses[j], D.courses[i]]; Plan.save(); UI.render(); } break; }
        case 'course-rename': { const c = course(); const n = c && prompt('اسم المادة', c.name); if (n && n.trim()) { c.name = n.trim().slice(0, 80); Plan.save(); UI.render(); } break; }
        case 'course-del': { const c = course(); if (c && confirm('حذف «' + c.name + '» وكل محاضراتها؟')) { D.courses = D.courses.filter(x => x.id !== id); Plan.save(); UI.render(); } break; }
        case 'course-add': { const n = prompt('اسم المادة'); if (n && n.trim()) { const c = { id: generateId(), name: n.trim().slice(0, 80), perWeek: 1, items: [] }; D.courses.push(c); VT.studyOpen = c.id; Plan.save(); UI.render(); } break; }
        case 'f-set': UI.readForm(); formDraft[b.dataset.k] = b.dataset.v; UI.render(); break;
        case 'f-day': { UI.readForm(); const v = +b.dataset.v; const a = formDraft.weeklyDays; formDraft.weeklyDays = a.includes(v) ? a.filter(x => x !== v) : a.concat(v).sort(); UI.render(); break; }
        case 'f-cancel': VT.form = null; formDraft = null; UI.render(); break;
      }
    });
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'examDate' && /^\d{4}-\d{2}-\d{2}$/.test(t.value)) { Plan.data.examDate = t.value; Plan.save(); }
      if (t.dataset && t.dataset.act === 'perweek') { const c = Plan.data.courses.find(x => x.id === t.dataset.id); if (c) { c.perWeek = Math.max(0, Math.min(14, parseInt(t.value, 10) || 0)); Plan.save(); } }
    });
    document.addEventListener('submit', (e) => {
      const f = e.target.closest('form[data-form]'); if (!f) return;
      e.preventDefault();
      const kind = f.dataset.form;
      const inp = f.querySelector('input');
      if (kind === 'task') { Plan.addTask(inp.value); UI.render(); const n = $id('taskInput'); if (n) n.focus(); }
      else if (kind === 'item') { const c = Plan.data.courses.find(x => x.id === f.dataset.id); const v = inp.value.trim(); if (c && v) { c.items.push({ t: v.slice(0, 120), done: null }); Plan.save(); UI.render(); } }
      else if (kind === 'bulk') { const c = Plan.data.courses.find(x => x.id === f.dataset.id); const n = Math.max(0, Math.min(60, parseInt(inp.value, 10) || 0)); if (c && n) { const base = c.items.length; for (let i = 1; i <= n; i++) c.items.push({ t: 'المحاضرة ' + (base + i), done: null }); Plan.save(); UI.render(); } }
      else if (kind === 'habit') {
        UI.readForm();
        const fd = formDraft;
        if (!fd.name.trim()) { UI.toast('اكتب اسم العادة', 'error'); return; }
        const data = { name: fd.name, color: fd.color, hType: fd.hType, target: fd.hType === 'quant' ? fd.target : 1, unit: fd.hType === 'quant' ? fd.unit : '', reminder: fd.reminder, scheduleType: fd.scheduleType, weeklyDays: fd.weeklyDays.length ? fd.weeklyDays : [0, 1, 2, 3, 4, 5, 6], frequency: fd.frequency, stack: '' };
        if (fd.id) Habits.update(fd.id, data); else Habits.create(data);
        Storage.saveNow(); Notifications.scheduleAll();
        VT.form = null; formDraft = null; UI.render();
        if (!fd.id && fd.reminder) Notifications.requestPermission().then(ok => { if (ok) Notifications.scheduleAll(); });
      }
    });
    // الإعدادات
    $id('themeRow').addEventListener('click', (e) => { const o = e.target.closest('.theme-option'); if (!o) return; Settings.data.theme = o.dataset.theme; Settings.save(); Settings.apply(); UI.renderSettings(); });
    $id('soundToggle').addEventListener('click', () => { Settings.data.sound = !Settings.data.sound; Settings.save(); UI.renderSettings(); });
    $id('hapticToggle').addEventListener('click', () => { Settings.data.haptic = !Settings.data.haptic; Settings.save(); UI.renderSettings(); });
    $id('exportRow').addEventListener('click', () => Storage.exportJSON());
    $id('exportCsvRow').addEventListener('click', () => Storage.exportCSV());
    $id('importRow').addEventListener('click', () => $id('importFile').click());
    $id('importLoopRow').addEventListener('click', () => $id('importLoopFile').click());
    $id('importFile').addEventListener('change', (e) => {
      const file = e.target.files[0]; if (!file) return;
      if (!confirm('الاستيراد سيستبدل كل بياناتك الحالية. سنحفظ نسخة احتياطية منها تلقائياً قبل الاستبدال. متابعة؟')) { e.target.value = ''; return; }
      Storage.importJSON(file, (ok) => {
        if (ok) { Notifications.scheduleAll(); UI.toast('تم الاستيراد ✓ (بياناتك السابقة محفوظة كنسخة احتياطية)', 'success'); VT.tab = 'today'; UI.render(); }
        else UI.toast('فشل الاستيراد، تأكد من صحة الملف', 'error');
        e.target.value = '';
      });
    });
    $id('importLoopFile').addEventListener('change', (e) => {
      const file = e.target.files[0]; if (!file) return;
      if (!confirm('سنضيف عادات الملف إلى عاداتك الحالية (لن نحذف شيئاً). سنحفظ نسخة احتياطية قبل الإضافة. متابعة؟')) { e.target.value = ''; return; }
      Storage.importLoopDB(file, (ok, count) => {
        if (ok) { Notifications.scheduleAll(); UI.toast('تم استيراد ' + count + ' عادة ✓', 'success'); VT.tab = 'today'; UI.render(); }
        else UI.toast('تعذّر الاستيراد، تأكد أن الملف JSON أو CSV مُصدَّر من تطبيق Loop', 'error');
        e.target.value = '';
      });
    });
    $id('restoreLocalRow').addEventListener('click', () => {
      const bak = localStorage.getItem(BACKUP_KEY);
      if (!bak) { UI.toast('ما في نسخة احتياطية محلية', 'error'); return; }
      let n = 0;
      try { n = (JSON.parse(bak).habits || []).length; } catch (err) { UI.toast('النسخة الاحتياطية تالفة', 'error'); return; }
      if (!confirm('استرجاع النسخة الاحتياطية المحلية (' + n + ' عادة)؟ بياناتك الحالية ستُحفظ مكانها كنسخة احتياطية.')) return;
      const cur = localStorage.getItem(STORAGE_KEY);
      try {
        localStorage.setItem(STORAGE_KEY, bak);
        if (cur !== null) localStorage.setItem(BACKUP_KEY, cur);
        Storage._locked = false; Storage.load(); Notifications.scheduleAll(); VT.tab = 'today'; UI.render();
        UI.toast('تم استرجاع النسخة الاحتياطية ✓', 'success');
      } catch (err) { UI.toast('تعذّر الاسترجاع', 'error'); }
    });
  }
};

/* ============ الإقلاع ============ */
window.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.nav-item').forEach(n => { n.innerHTML = ICON[n.dataset.tab] + '<span>' + n.dataset.label + '</span>'; });
  Settings.load(); Settings.apply();
  Storage.load();
  Plan.load();
  Events.init();
  UI.render();
  Notifications.scheduleAll();
  const ld = $id('boot'); if (ld) ld.remove();
});
window.addEventListener('beforeunload', () => { Storage.saveNow(); Plan.saveNow(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { Storage.saveNow(); Plan.saveNow(); } else { UI.render(); } });
(function () { let day = DateUtils.todayStr(); setInterval(() => { const n = DateUtils.todayStr(); if (n !== day) { day = n; try { UI.render(); Notifications.scheduleAll(); } catch (e) {} } }, 30000); })();
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (ev) => {
  if (ev.data && ev.data.type === 'push-resubscribe' && window.HabitsPush) { try { window.HabitsPush.sync().catch(() => {}); } catch (e) {} }
  if (ev.data && ev.data.type === 'sw-updated') UI.toast('تم تحديث التطبيق. أعد فتحه لتفعيل التحديث', 'info');
});
document.addEventListener('DOMContentLoaded', () => {
  const el = $id('offlineState'); if (!el) return;
  const upd = async () => { let ok = false; try { const r = await navigator.serviceWorker.getRegistration(); ok = !!(r && r.active) && !!(await caches.keys()).length; } catch (e) {} el.textContent = ok ? 'جاهز ✓' : 'غير جاهز بعد'; };
  upd(); setTimeout(upd, 3000);
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}); });
window.HabitsApp = { State, Storage, UI, Notifications, Habits, DateUtils, Plan, STORAGE_KEY, BACKUP_KEY, SCHEMA_VERSION };
})();
