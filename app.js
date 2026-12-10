(function() {
'use strict';
/* ============================================================
00 - الثوابت والحالة العامة والإعدادات وأدوات التاريخ
- مفاتيح التخزين ثابتة ولا تتغير أبداً (بياناتك تُقرأ من نفس المفاتيح)
- State: الحالة الحية في الذاكرة (العادات + الإنجازات المفتوحة + حالة الواجهة)
- Settings: إعدادات المظهر والصوت والاهتزاز
- DateUtils: تواريخ بصيغة YYYY-MM-DD بالتوقيت المحلي
============================================================ */
const STORAGE_KEY = 'loopHabitTracker.v3';
const SETTINGS_KEY = 'loopHabitTracker.settings';
const DRAFT_KEY = 'loopHabitTracker.draft'; // مسودة محرر العادة المفتوح (مفتاح إضافي، مفاتيح البيانات لم تتغير)
const COLORS = [
  { name: 'أزرق', value: 'var(--blue)' }, { name: 'أخضر', value: 'var(--green)' },
  { name: 'برتقالي', value: 'var(--orange)' }, { name: 'أحمر', value: 'var(--red)' },
  { name: 'بنفسجي', value: 'var(--purple)' }, { name: 'وردي', value: 'var(--pink)' },
  { name: 'سماوي', value: 'var(--teal)' }, { name: 'نيلي', value: 'var(--indigo)' }
];
const WEEKDAY_LABELS = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
// ترتيب العرض: الأسبوع عندك يبدأ السبت (القيم هي getDay: الأحد 0 إلى السبت 6)
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];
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
    frequency: 3, hType: 'normal', target: 8, unit: 'أكواب', stack: '', reminders: []
  },
  unlockedAchievements: new Set(),
  moods: {},    // مزاج اليوم: { 'YYYY-MM-DD': 1..5 }
  reviews: {}   // المراجعة الأسبوعية: { 'تاريخ الجمعة': { a, b, c } }
};

/* أجزاء يقدر المستخدم يخفيها: مصدر واحد للإعداد والعرض والمزامنة. الإخفاء عرض فقط، البيانات ما بتتأثر */
const HIDE_OPTIONS = [
  { key: 'hideGarden', label: 'إخفاء الحديقة', sel: '.nav-item[data-view="garden"]' },
  { key: 'hideAchievements', label: 'إخفاء الإنجازات', sel: '.nav-item[data-view="achievements"]' },
  { key: 'hideShare', label: 'إخفاء زر المشاركة', sel: '#shareStreakBtn' },
  { key: 'hideQr', label: 'إخفاء رمز QR', sel: '#syncQrRow, #syncQrBox' }
];
const Settings = {
  data: { theme: 'auto', sound: true, haptic: true, riskAlert: true, hideGarden: false, hideAchievements: false, hideShare: false, hideQr: false },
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
    HIDE_OPTIONS.forEach(o => document.querySelectorAll(o.sel).forEach(el => { el.style.display = this.data[o.key] ? 'none' : ''; }));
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

const SCHEMA_VERSION = 5; // 5: إيقاف مؤقت، تكديس، مزاج، مراجعة أسبوعية. 4: تسجيلات متعددة، تذكيرات متعددة، جداول جديدة، حد أقصى، مؤقت
const LEGACY_KEY_V2 = 'loopHabitTracker.v2';
const BACKUP_KEY = 'loopHabitTracker.v3.backup';
// معرّفات الإنجازات القديمة التي تغيّرت (المسافة في المعرّف كانت خطأ)
const ACHIEVEMENT_ID_FIX = { 'journal keeper': 'journal_keeper' };

/* ============================================================
01 - التخزين: التحميل مع الترحيل الآمن، الحفظ، التصدير والاستيراد
- القفل Storage._locked: لو البيانات تالفة أو من إصدار أحدث، لا نكتب فوقها أبداً
- تُحفظ نسخة من التالف في ".corrupt" قبل أي كتابة
- شكل البيانات في loopHabitTracker.v3: { schemaVersion, habits[], unlockedAchievements[] }
- حقول العادة الاختيارية (الإصدار 4): multi/perDay/logs (تسجيلات متعددة)، reminders[]،
  schedule.interval/anchor/monthDays، qMode ('atLeast'|'atMost')، timer/timerStart (مؤقت)
============================================================ */
/* مسودة المحرر: تُحفظ مع كل تعديل وتُمسح عند الحفظ أو الإلغاء، وتُستعاد بعد إعادة التحميل.
   ملاحظة الجورنال تُحفظ تلقائياً في العادة نفسها أثناء الكتابة (انظر UI.saveJournal) */
const Drafts = {
  saveEditor() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ editingId: State.editingHabitId || null, form: State.formDraft, ts: Date.now() }));
    } catch (e) {}
  },
  clearEditor() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} },
  read() { try { const r = localStorage.getItem(DRAFT_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
};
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
    return { habits, unlockedAchievements: ach, moods: data.moods, reviews: data.reviews, schemaVersion: SCHEMA_VERSION, fromVersion };
  },
  // بيانات عامة غير مرتبطة بعادة معينة (المزاج والمراجعات): مصدر واحد للحفظ والتصدير والمزامنة
  // بيانات إضافية تُحفظ وتُصدَّر وتتزامن. الإعدادات (الثيم والأصوات) تتبع صاحبها لتلفون جديد. الرقم السري محلي ولا يدخل هنا
  extras() { return { moods: State.moods, reviews: State.reviews, settings: { theme: Settings.data.theme, sound: Settings.data.sound, haptic: Settings.data.haptic, riskAlert: Settings.data.riskAlert, ...Object.fromEntries(HIDE_OPTIONS.map(o => [o.key, Settings.data[o.key]])) } }; },
  applyExtras(d) {
    const moods = {}, reviews = {};
    if (d && d.moods && typeof d.moods === 'object') Object.keys(d.moods).forEach(k => { const v = Number(d.moods[k]); if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isInteger(v) && v >= 1 && v <= 5) moods[k] = v; });
    if (d && d.reviews && typeof d.reviews === 'object') Object.keys(d.reviews).forEach(k => {
      const r = d.reviews[k];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !r || typeof r !== 'object') return;
      reviews[k] = { a: String(r.a || '').slice(0, 600), b: String(r.b || '').slice(0, 600), c: String(r.c || '').slice(0, 600) };
    });
    State.moods = moods; State.reviews = reviews;
    const st = d && d.settings;
    if (st && typeof st === 'object') {
      if (['auto', 'light', 'dark', 'amoled'].includes(st.theme)) Settings.data.theme = st.theme;
      ['sound', 'haptic', 'riskAlert', ...HIDE_OPTIONS.map(o => o.key)].forEach(k => { if (typeof st[k] === 'boolean') Settings.data[k] = st[k]; });
      Settings.save(); Settings.apply();
    }
  },
  dedupeIds(list) {
    const seen = new Set();
    list.forEach(h => { if (seen.has(h.id)) h.id = generateId(); seen.add(h.id); });
    return list;
  },
  _apply(model) {
    State.habits = this.dedupeIds(model.habits);
    State.unlockedAchievements = new Set(model.unlockedAchievements);
    this.applyExtras(model);
  },
  normalizeHabit(h) {
    const hType = ['normal', 'quant', 'negative'].includes(h.hType) ? h.hType : 'normal';
    const sch = (h.schedule && typeof h.schedule === 'object') ? h.schedule : {};
    const type = ['daily', 'weekly', 'frequency', 'interval', 'monthdays'].includes(sch.type) ? sch.type : 'daily';
    const days = Array.isArray(sch.days) ? sch.days.filter(x => Number.isInteger(x) && x >= 0 && x <= 6) : [];
    const monthDays = Array.isArray(sch.monthDays) ? [...new Set(sch.monthDays.filter(x => Number.isInteger(x) && x >= 1 && x <= 32))].sort((a, b) => a - b) : [];
    const interval = (Number.isInteger(Number(sch.interval)) && Number(sch.interval) >= 2 && Number(sch.interval) <= 60) ? Number(sch.interval) : 2;
    const createdAt = h.createdAt || Date.now();
    // التذكيرات: قائمة أوقات HH:MM. العادات القديمة كان لها تذكير واحد في الحقل reminder
    const rawRem = Array.isArray(h.reminders) ? h.reminders : (h.reminder ? [h.reminder] : []);
    const reminders = [...new Set(rawRem.filter(t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)))].sort();
    const completions = (h.completions && typeof h.completions === 'object') ? h.completions : {};
    // التسجيلات المتعددة: تُقبل فقط للعادة العادية. ويجب أن يوافق كل يوم له تسجيلات حالة الإكمال
    // قائمة البنود (مثلاً الصلوات الخمس): للعادة العادية فقط، وتتعارض مع التسجيلات المتعددة (البنود تغلب)
    const items = [];
    if (hType === 'normal' && Array.isArray(h.items)) {
      h.items.forEach(it => {
        const name = it && typeof it.name === 'string' ? it.name.trim().slice(0, 40) : '';
        if (name && items.length < 12 && !items.some(x => x.name === name)) items.push({ id: (typeof it.id === 'string' && /^[a-zA-Z0-9_\-]+$/.test(it.id) && !items.some(x => x.id === it.id)) ? it.id : generateId(), name });
      });
    }
    const checks = {};
    if (items.length && h.checks && typeof h.checks === 'object') {
      Object.keys(h.checks).forEach(d => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !Array.isArray(h.checks[d])) return;
        const ids = items.map(x => x.id).filter(id => h.checks[d].includes(id));
        if (ids.length) checks[d] = ids;
      });
      // اليوم يكتمل فقط لو كل البنود مؤشّرة
      Object.keys(checks).forEach(d => {
        const done = checks[d].length === items.length;
        if (done && completions[d] !== 'completed') completions[d] = 'completed';
        else if (!done && completions[d] === 'completed') delete completions[d];
      });
    }
    const multi = hType === 'normal' && h.multi === true && !items.length;
    const perDay = (Number.isInteger(Number(h.perDay)) && Number(h.perDay) >= 1 && Number(h.perDay) <= 20) ? Number(h.perDay) : 1;
    const logs = {};
    if (h.logs && typeof h.logs === 'object') {
      Object.keys(h.logs).forEach(d => {
        const arr = h.logs[d];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !Array.isArray(arr)) return;
        const clean = arr.filter(t => typeof t === 'number' && isFinite(t)).slice(0, 100);
        if (clean.length) logs[d] = clean;
      });
    }
    if (multi) {
      Object.keys(logs).forEach(d => {
        const done = logs[d].length >= perDay;
        if (done && completions[d] !== 'completed') completions[d] = 'completed';
        else if (!done && completions[d] === 'completed') delete completions[d];
      });
    }
    return {
      id: (typeof h.id === 'string' && /^[a-zA-Z0-9_\-]+$/.test(h.id)) ? h.id : generateId(),
      name: h.name || 'عادة',
      color: safeColor(h.color || COLORS[1].value),
      createdAt,
      hType,
      target: (Number(h.target) > 0 && isFinite(Number(h.target))) ? Number(h.target) : 1,
      unit: h.unit || '',
      // العادة الكمية: على الأقل (الافتراضي) أو على الأكثر (حد لا تتجاوزه). المؤقت يضيف دقائق لعادة "على الأقل"
      qMode: (hType === 'quant' && h.qMode === 'atMost') ? 'atMost' : 'atLeast',
      timer: hType === 'quant' && h.qMode !== 'atMost' && h.timer === true,
      timerStart: (hType === 'quant' && h.timer === true && h.qMode !== 'atMost' && Number(h.timerStart) > 0) ? Number(h.timerStart) : null,
      multi, perDay: multi ? perDay : 1,
      logs: multi ? logs : {},
      items, checks,
      stack: h.stack || '',
      // التكديس: after = معرّف عادة «مرساة» (بعد ما تنجزها تذكّرك بهذي). tiny = نسخة الدقيقتين. identity = «أنا شخص...»
      after: (typeof h.after === 'string' && h.after !== h.id) ? h.after.slice(0, 60) : '',
      tiny: String(h.tiny || '').slice(0, 120),
      identity: String(h.identity || '').slice(0, 120),
      reminders,
      // فترات الإيقاف المؤقت: [من، إلى] بتاريخ YYYY-MM-DD، و«إلى» null = ما زالت موقوفة
      pauses: (Array.isArray(h.pauses) ? h.pauses : []).filter(p => Array.isArray(p) && /^\d{4}-\d{2}-\d{2}$/.test(p[0]) && (p[1] === null || /^\d{4}-\d{2}-\d{2}$/.test(p[1]))).map(p => [p[0], p[1]]).slice(-50),
      schedule: {
        type,
        days: days.length ? days : [0,1,2,3,4,5,6],
        frequency: Math.max(1, Math.min(7, Number(sch.frequency) || 3)),
        interval,
        // يوم بداية العد لعادة "كل N أيام"
        anchor: (typeof sch.anchor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(sch.anchor)) ? sch.anchor : DateUtils.format(new Date(createdAt)),
        monthDays: monthDays.length ? monthDays : [1]
      },
      completions,
      journals: (h.journals && typeof h.journals === 'object') ? h.journals : {},
      times: (h.times && typeof h.times === 'object') ? h.times : {},
      recordAt: (h.recordAt && typeof h.recordAt === 'object') ? h.recordAt : {},
      // التقدم الجزئي قبل الإكمال بالضغطة، لنرجعه لو أُلغي الإكمال (عادات كمية)
      prevPartial: (h.prevPartial && typeof h.prevPartial === 'object') ? h.prevPartial : {}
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
        unlockedAchievements: Array.from(State.unlockedAchievements),
        ...this.extras()
      }));
    } catch (e) {
      console.error('فشل حفظ البيانات:', e);
      UI.toast('تعذّر الحفظ', 'error');
    }
  },
  exportJSON() {
    this.saveNow();
    Settings.data.lastExport = Date.now(); Settings.save();
    const data = JSON.stringify({ habits: State.habits, unlockedAchievements: Array.from(State.unlockedAchievements), ...this.extras(), exportedAt: new Date().toISOString(), version: SCHEMA_VERSION }, null, 2);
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
        const st = isNum ? (Habits.quantDone(h, status) ? 'completed' : (h.qMode === 'atMost' ? 'exceeded' : 'partial')) : status;
        // القيمة: العادة الكمية قيمتها، والعادة المتعددة عدد تسجيلات اليوم، وغير ذلك 1
        const value = isNum ? status : (Habits.isMulti(h) ? Habits.logCount(h, date) : 1);
        csv += `${h.id},${nameEsc},${h.color},${date},${st},${value},${journalEsc}\n`;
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
        if (Array.isArray(parsed.unlockedAchievements)) {
          // حكم المجلس: إنجازات الملف تُعاد مراجعتها على البيانات المستوردة — ما لا يتحقق منها يُهمل (لا فتح بملف واحد)
          const ctx = Achievements._buildCtx();
          parsed.unlockedAchievements.map(id => ACHIEVEMENT_ID_FIX[id] || id).forEach(id => {
            const a = ACHIEVEMENTS.find(x => x.id === id);
            if (a && (a.retired || a.check(State, ctx))) State.unlockedAchievements.add(id);
          });
        }
        Storage.applyExtras(parsed);
        Storage.saveNow(); cb(true);
      } catch (err) { cb(false); }
    };
    reader.onerror = () => cb(false);
    reader.readAsText(file);
  },
  // يقبل ملفاً أو عدة ملفات (Habits.csv مع Checkmarks.csv يعطيان النوع والتكرار والأرقام والتاريخ)
  importLoopDB(files, cb) {
    files = Array.from(files);
    const read = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res({ name: f.name, text: String(r.result) }); r.onerror = rej; r.readAsText(f); });
    Promise.all(files.map(read)).then(list => {
      try {
        if (list.some(f => /\.db$/i.test(f.name))) throw new Error('ملف .db غير مدعوم — صدّر من تطبيق Loop بصيغة JSON أو CSV');
        let mapped;
        const first = list[0].text.trim();
        if (list.length === 1 && (first.startsWith('{') || first.startsWith('['))) {
          const json = JSON.parse(first);
          // ملف تصدير «عاداتي برو» نفسه: لا يُستورد من هنا (كان يكرّر كل العادات)
          if (this._isOwnExport(json)) { cb(false, 0, 'own'); return; }
          mapped = this._parseLoopJSON(json);
        } else mapped = this._parseLoopCSVs(list.map(f => f.text));
        if (!mapped.length) throw new Error('لا توجد عادات صالحة');
        // لا نضيف عادة اسمها موجود عندك (أو مكرر داخل الملف)
        const seen = new Set(State.habits.map(h => this._nameKey(h.name)));
        const fresh = mapped.filter(m => { const k = this._nameKey(m.name); if (seen.has(k)) return false; seen.add(k); return true; });
        const skipped = mapped.length - fresh.length;
        if (!fresh.length) { cb(false, 0, 'dup'); return; }
        try { const prev = localStorage.getItem(STORAGE_KEY); if (prev !== null) localStorage.setItem(BACKUP_KEY, prev); } catch (e) {}
        State.habits = this.dedupeIds(State.habits.concat(fresh.map(m => Storage.normalizeHabit(m))));
        Storage.saveNow(); cb(true, fresh.length, skipped);
      } catch (err) { cb(false, 0, 'bad'); }
    }).catch(() => cb(false, 0));
  },
  _nameKey(name) { return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase(); },
  // شكل تصدير التطبيق: كائن فيه habits[] كل عادة لها schedule وcompletions، مع exportedAt أو version
  _isOwnExport(json) {
    return !!json && !Array.isArray(json) && Array.isArray(json.habits) && json.habits.length > 0
      && (json.exportedAt !== undefined || json.version !== undefined)
      && json.habits.every(h => h && typeof h.schedule === 'object' && h.schedule && typeof h.completions === 'object');
  },
  // العادة المستوردة تبدأ من أقدم يوم في سجلها (لا يوجد سجل قبل ولادة العادة)
  _anchorCreatedAt(mapped) {
    mapped.forEach(m => {
      const ks = Object.keys(m.completions).sort();
      if (ks.length) { const t = DateUtils.parse(ks[0]).getTime(); if (t < m.createdAt) m.createdAt = t; }
    });
    return mapped;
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
      hType: 'normal', target: 1, unit: '', stack: '', reminders: [],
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
    return this._anchorCreatedAt(mapped);
  },
  _splitCsv(l) {
    const out = []; let cur = '', q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i];
      if (q) { if (ch === '"') { if (l[i+1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else { if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch; }
    }
    out.push(cur); return out;
  },
  // قيمة خلية Loop. نص (YES_MANUAL, YES_AUTO, NO, UNKNOWN, SKIP) أو أرقام قديمة (2 يدوي، 1 تلقائي من التكرار، 0 لا، -1 مجهول، 3 تخطي).
  // المحسوب «تم» هو اليدوي فقط (التلقائي أيام ما سجّلها أحد)، والتخطي يبقى تخطياً. للعادة الرقمية: الرقم نفسه لو أكبر من صفر
  _loopCell(raw, numeric) {
    const t = String(raw == null ? '' : raw).trim().toUpperCase();
    if (numeric) { const n = parseFloat(t.replace(',', '.')); return (isFinite(n) && n > 0) ? n : (t === 'SKIP' || t === '3' ? 'skipped' : null); }
    if (t === 'YES_MANUAL' || t === '2') return 'completed';
    if (t === 'SKIP' || t === 'SKIPPED' || t === '3') return 'skipped';
    return null;
  },
  // Habits.csv: النوع والتكرار والوحدة والهدف واللون. يعيد { الاسم: بيانات } أو null لو الملف مو جدول عادات
  _parseLoopHabitsTable(lines) {
    const head = this._splitCsv(lines[0]).map(h => h.trim());
    const col = n => head.findIndex(h => h.toLowerCase() === n.toLowerCase());
    const iName = col('Name'); if (iName < 0 || (col('FrequencyNumerator') < 0 && col('NumRepetitions') < 0)) return null;
    const iType = col('Type'), iNum = Math.max(col('FrequencyNumerator'), col('NumRepetitions')), iDen = Math.max(col('FrequencyDenominator'), col('Interval'));
    const iColor = col('Color'), iUnit = col('Unit'), iTT = col('Target Type'), iTV = col('Target Value'), iArch = col('Archived?');
    const out = [];
    out.archived = [];
    const archived = out.archived;
    for (let li = 1; li < lines.length; li++) {
      const c = this._splitCsv(lines[li]);
      const name = (c[iName] || '').trim(); if (!name) continue;
      if (iArch >= 0 && /^true$/i.test((c[iArch] || '').trim())) { archived.push(name); continue; } // العادات المؤرشفة ما تُستورد
      const type = iType >= 0 ? (c[iType] || '').trim().toUpperCase() : 'YES_NO';
      const num = parseInt(c[iNum], 10) || 1, den = parseInt(c[iDen], 10) || 1;
      out.push({ name, numeric: type === 'NUMERICAL', unit: iUnit >= 0 ? (c[iUnit] || '').trim() : '',
        target: iTV >= 0 ? parseFloat(c[iTV]) : NaN, atMost: iTT >= 0 && /MOST/i.test(c[iTT] || ''),
        color: iColor >= 0 ? (c[iColor] || '').trim() : '', num, den });
    }
    return out;
  },
  // تكرار Loop (مرات num كل den يوم) إلى جدول التطبيق: يومي، كل N أيام، أو عدد مرات بالأسبوع
  _loopSchedule(num, den) {
    if (num === 1 && den === 1) return { type: 'daily' };
    if (num === 1 && den >= 2 && den <= 60 && den !== 7) return { type: 'interval', interval: den };
    return { type: 'frequency', frequency: Math.max(1, Math.min(7, Math.round(num * 7 / den))) };
  },
  // الشكل الجانبي: Date ثم عمود لكل عادة (Checkmarks.csv). يعيد byName أو null لو الملف بشكل ثاني
  _parseLoopWide(lines, meta) {
    const head = this._splitCsv(lines[0]).map(h => h.trim());
    if (head[0].toLowerCase() !== 'date' || head.length < 2) return null;
    const dateRe = /^\d{4}-\d{1,2}-\d{1,2}$/;
    const byName = {};
    const cols = head.map((h, i) => ({ i, name: h })).filter(c => c.i > 0 && c.name && c.name.toLowerCase() !== 'notes' && c.name.toLowerCase() !== 'value');
    if (head.length === 3 && /^value$/i.test(head[1])) return null; // ملف عادة واحدة (Date,Value,Notes): الاسم غير معروف
    cols.forEach(c => { byName[c.name] = {}; });
    for (let li = 1; li < lines.length; li++) {
      const r = this._splitCsv(lines[li]); const d = (r[0] || '').trim(); if (!dateRe.test(d)) continue;
      const p = d.split('-'); const key = p[0] + '-' + p[1].padStart(2, '0') + '-' + p[2].padStart(2, '0');
      cols.forEach(c => { const v = this._loopCell(r[c.i], !!(meta[c.name] && meta[c.name].numeric)); if (v !== null) byName[c.name][key] = v; });
    }
    return byName;
  },
  // الأشكال القديمة: التواريخ أعمدة وكل صف عادة، أو صف لكل (تاريخ، عادة)
  _parseLoopLegacy(lines) {
    const dateRe = /^\d{4}-\d{1,2}-\d{1,2}$/;
    const pad = s => { const p = s.split('-'); return p[0] + '-' + p[1].padStart(2,'0') + '-' + p[2].padStart(2,'0'); };
    const byName = {};
    const head = this._splitCsv(lines[0]);
    const dateCols = head.map((h, i) => dateRe.test(h.trim()) ? i : -1).filter(i => i >= 0);
    if (dateCols.length) {
      for (let li = 1; li < lines.length; li++) {
        const cols = this._splitCsv(lines[li]);
        const name = (cols[0] || '').trim(); if (!name) continue;
        byName[name] = byName[name] || {};
        dateCols.forEach(i => { const v = this._loopCell(cols[i], false); if (v !== null) byName[name][pad(head[i].trim())] = v; });
      }
    } else {
      lines.forEach(line => {
        const cols = this._splitCsv(line);
        if (cols.length < 2) return;
        const d = (cols[0] || '').trim();
        if (!dateRe.test(d)) return;
        const name = (cols[1] || '').trim(); if (!name) return;
        byName[name] = byName[name] || {};
        byName[name][pad(d)] = 'completed';
      });
    }
    return byName;
  },
  // ملفات CSV من Loop (واحد أو أكثر): جدول العادات يعطي النوع والتكرار، وجدول الأيام يعطي السجل
  _parseLoopCSVs(texts) {
    const metaList = [], parsed = [];
    texts.forEach(t => {
      const lines = t.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim() !== '');
      if (lines.length) parsed.push(lines);
    });
    const archivedNames = new Set();
    parsed.forEach(lines => { const m = this._parseLoopHabitsTable(lines); if (m) { metaList.push(...m); m.archived.forEach(n => archivedNames.add(n)); } });
    const meta = {}; metaList.forEach(m => { meta[m.name] = m; });
    const byName = {};
    parsed.forEach(lines => {
      if (this._parseLoopHabitsTable(lines)) return;
      const w = this._parseLoopWide(lines, meta) || this._parseLoopLegacy(lines);
      Object.keys(w).forEach(n => { byName[n] = Object.assign(byName[n] || {}, w[n]); });
    });
    const names = [...new Set([...metaList.map(m => m.name), ...Object.keys(byName)])].filter(n => !archivedNames.has(n));
    return this._anchorCreatedAt(names.map(name => {
      const m = meta[name];
      const sch = m ? this._loopSchedule(m.num, m.den) : { type: 'daily' };
      const color = (m && /^#[0-9a-fA-F]{6}$/.test(m.color)) ? m.color : COLORS[Math.floor(Math.random() * COLORS.length)].value;
      const base = {
        id: generateId(), name, color, createdAt: Date.now(),
        hType: m && m.numeric ? 'quant' : 'normal',
        target: (m && m.numeric && m.target > 0) ? m.target : 1, unit: m ? m.unit : '', stack: '', reminders: [],
        qMode: m && m.numeric && m.atMost ? 'atMost' : 'atLeast',
        schedule: { type: sch.type, days: [0,1,2,3,4,5,6], frequency: sch.frequency || 7, interval: sch.interval || 2 },
        completions: byName[name] || {}, journals: {}, times: {}
      };
      return base;
    }));
  }
};

/* ============================================================
02 - دوال مساعدة (معرّف، تهريب HTML، لون آمن) والتغذية الراجعة (اهتزاز، صوت، احتفال)
============================================================ */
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

/* ============================================================
03 - منطق العادات (المصدر الوحيد للحقيقة)
- dayState: القاعدة الوحيدة لحالة اليوم: done | rest | pending | missed | before
  * before: يوم قبل إنشاء العادة. لا يُحسب ولا يُسجَّل فيه شي (السجلات القديمة تبقى محفوظة وتُتجاهل)
  * rest (تخطي مجاني): يوم راحة محايد. لا يكسر السلسلة ولا يزيد القوة ولا يُحسب منتظراً ولا منجزاً
  * التخطي الزائد عن يومين لكل 7 أيام يُحسب missed
  * pending: اليوم الحالي بلا إنجاز بعد (لا يكسر السلسلة قبل نهاية اليوم)
- isDoneOn = (dayState === 'done'). كل الشاشات تقرأ من هنا
- العادة السلبية: النجاح هو اليوم الذي ضغطت فيه «صمدت» فقط. اليوم بلا تسجيل ليس نجاحاً
- الأسابيع من السبت إلى الجمعة للعادات "X مرات أسبوعياً"
- السلسلة والقوة تُحسبان هنا فقط ثم تُخزَّنان مؤقتاً في _cache
- التسجيلات المتعددة (multi): الحالة تبقى في completions (مكتمل أو لا) وتُحسب منها السلسلة والإحصائيات،
  وlogs[date] قائمة التسجيلات. اليوم مكتمل لما يصل عدد التسجيلات إلى perDay (الافتراضي 1: مرة تكمل اليوم)
  ويُحسب يوماً واحداً مهما زادت التسجيلات. لا يوجد مسار آخر يكتب الحالة لهذه العادات (انظر _syncLogs)
- الكمية: على الأقل (qMode atLeast) تكتمل عند بلوغ الهدف ويمكن تجاوزه. على الأكثر (atMost) تنجح ما دامت القيمة ≤ الحد
============================================================ */
/* حزم جاهزة: كل حزمة تُضاف بخطوة واحدة، والعادات فيها مربوطة بالتكديس (كل عادة بعد اللي قبلها) */
const STARTER_PACKS = [
  { id: 'morning', icon: '🌅', title: 'صباح هادئ', habits: [
    { name: 'كوب موية', color: COLORS[0].value, tiny: 'رشفة وحدة', reminders: ['07:00'] },
    { name: 'تمدد خفيف', color: COLORS[1].value, tiny: 'تمدد ٣٠ ثانية' },
    { name: 'ترتيب السرير', color: COLORS[2].value, tiny: 'شد الملاية' } ] },
  { id: 'study', icon: '📚', title: 'تركيز ودراسة', habits: [
    { name: 'مراجعة', color: COLORS[4].value, hType: 'quant', target: 25, unit: 'دقيقة', timer: true, tiny: 'افتح الكتاب وبس' },
    { name: 'قراءة', color: COLORS[7].value, hType: 'quant', target: 10, unit: 'صفحة', tiny: 'صفحة وحدة' },
    { name: 'تجهيز بكرة', color: COLORS[6].value, tiny: 'جهّز الشنطة والمواعيد', reminders: ['21:30'] } ] },
  { id: 'health', icon: '💪', title: 'صحة', habits: [
    { name: 'مشي', color: COLORS[1].value, hType: 'quant', target: 20, unit: 'دقيقة', tiny: 'البس الحذاء واطلع' },
    { name: 'شرب الموية', color: COLORS[0].value, multi: true, perDay: 6 },
    { name: 'نوم بدري', color: COLORS[4].value, tiny: 'شيل الموبايل من السرير', reminders: ['22:30'] } ] }
];

/* قوالب جاهزة في محرر العادة: تملأ النموذج وتترك التعديل للمستخدم. شكل الحقول مثل defaultDraft */
const HABIT_TEMPLATES = [
  { id: 'fajr', icon: '🌅', title: 'صلاة الفجر', fields: { name: 'صلاة الفجر في وقتها', tiny: 'قوم وتوضأ بس' } },
  { id: 'prayers', icon: '🕌', title: 'الصلوات الخمس', fields: { name: 'الصلوات الخمس', itemsText: 'الفجر\nالظهر\nالعصر\nالمغرب\nالعشاء' } },
  { id: 'quran', icon: '📖', title: 'ورد القرآن', fields: { name: 'ورد القرآن', hType: 'quant', target: 1, unit: 'جزء', tiny: 'افتح المصحف واقرأ صفحة' } },
  { id: 'walk', icon: '🚶', title: 'مشي', fields: { name: 'مشي', hType: 'quant', target: 20, unit: 'دقيقة', timer: true, tiny: 'البس الحذاء واطلع' } },
  { id: 'sleep', icon: '🌙', title: 'نوم بدري', fields: { name: 'النوم قبل الساعة 10', reminders: ['21:45'], tiny: 'شيل الموبايل من السرير' } },
  { id: 'weekly', icon: '🏆', title: 'تحدي أسبوعي', fields: { name: 'تحدي الأسبوع', scheduleType: 'frequency', frequency: 3 } }
];
/* وحدات جاهزة للعادة الكمية، ومعها أزرار الإضافة السريعة على البطاقة */
const UNIT_PRESETS = ['ثانية', 'دقيقة', 'صفحة', 'جزء', 'كوب', 'كم', 'مرة'];
const QUICK_ADDS = { 'دقيقة': [5, 10], 'صفحة': [5, 10], 'كم': [1, 5] };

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
      createdAt: this._startMs(data) || Date.now(),
      hType: data.hType || 'normal',
      target: data.target || 1,
      unit: data.unit || '',
      stack: data.stack || '',
      after: data.after || '', tiny: data.tiny || '', identity: data.identity || '',
      reminders: data.reminders || [],
      multi: false, perDay: 1, logs: {},
      qMode: 'atLeast', timer: false, timerStart: null,
      schedule: {
        type: data.scheduleType || 'daily',
        days: data.weeklyDays || [0,1,2,3,4,5,6],
        frequency: data.frequency || 3,
        interval: data.intervalDays || 2,
        anchor: this._startMs(data) ? data.startDate : DateUtils.todayStr(),
        monthDays: data.monthDays || [1]
      },
      completions: {},
      journals: {},
      times: {},
      recordAt: {}
    };
    // نمرّرها على normalizeHabit ليطبّق قواعد الحقول (التسجيلات المتعددة للعادة العادية فقط وغيرها)
    Object.assign(habit, Storage.normalizeHabit({ ...habit, ...this._optionFields(data) }));
    State.habits.push(habit);
    this._invalidateCache();
    Storage.save();
    return habit;
  },
  // تاريخ البداية المطلوب بالملي ثانية، أو null لو غير صالح/مستقبلي. التاريخ لا يتجاوز أول يوم مسجّل فيه
  _startMs(data, completions) {
    if (!data.startDate || !/^\d{4}-\d{2}-\d{2}$/.test(data.startDate) || data.startDate > DateUtils.todayStr()) return null;
    const first = Object.keys(completions || {}).sort()[0];
    return DateUtils.parse(first && first < data.startDate ? first : data.startDate).getTime();
  },
  update(id, data) {
    const h = this.getById(id); if (!h) return;
    if (data.name !== undefined) h.name = (data.name || '').trim() || h.name;
    if (data.color) h.color = data.color;
    if (data.hType && data.hType !== h.hType) this._convertHistory(h, data.hType);
    if (data.hType) h.hType = data.hType;
    if (data.target !== undefined) h.target = Math.max(1, data.target);
    if (data.unit !== undefined) h.unit = data.unit;
    if (data.stack !== undefined) h.stack = data.stack;
    if (data.after !== undefined) h.after = data.after;
    if (data.tiny !== undefined) h.tiny = data.tiny;
    if (data.identity !== undefined) h.identity = data.identity;
    if (data.reminders !== undefined) h.reminders = [...data.reminders];
    const sm = this._startMs(data, h.completions); if (sm) h.createdAt = sm;
    if (data.scheduleType) h.schedule.type = data.scheduleType;
    if (data.weeklyDays) h.schedule.days = [...data.weeklyDays];
    if (data.frequency !== undefined) h.schedule.frequency = Math.max(1, Math.min(7, data.frequency));
    if (data.intervalDays !== undefined) h.schedule.interval = data.intervalDays;
    if (data.monthDays) h.schedule.monthDays = [...data.monthDays];
    const keep = h.timerStart;
    Object.assign(h, Storage.normalizeHabit({ ...h, ...this._optionFields(data) }));
    if (!h.timer) h.timerStart = null; else if (keep) h.timerStart = keep;
    // تغيير perDay أو نوع العادة يعيد مواءمة أيام التسجيلات مع حالة الإكمال
    if (h.multi) Object.keys(h.logs).forEach(d => this._syncLogs(h, d));
    this._invalidateCache();
    Storage.save();
  },
  // تحويل تاريخ العادة لنوع جديد بدون ما تضيع الأيام القديمة.
  // عادي/سلبي ← كمي: يوم «مكتمل» يصير قيمة الهدف. كمي ← عادي/سلبي: اليوم المحقق للهدف يصير «مكتمل» وغير المحقق يُشال.
  // عادي ↔ سلبي: «زلّة» تُشال عند الخروج من السلبي. التخطي يبقى كما هو.
  _convertHistory(h, toType) {
    const from = h.hType, c = h.completions;
    Object.keys(c).forEach(d => {
      const v = c[d];
      if (v === 'skipped') return;
      if (toType === 'quant') {
        if (v === 'completed') c[d] = Math.max(1, Number(h.target) || 1);
        else if (typeof v !== 'number') delete c[d];
      } else if (from === 'quant') {
        if (typeof v === 'number' && this.quantDone(h, v)) c[d] = 'completed'; else delete c[d];
      } else if (toType === 'normal' && v === 'slipped') delete c[d];
    });
    h.prevPartial = {};
  },
  // حقول الخيارات التي تمر عبر normalizeHabit (أوّل ما يُحفظ المحرر)
  _optionFields(data) {
    const o = {};
    ['multi', 'perDay', 'qMode', 'timer', 'items'].forEach(k => { if (data[k] !== undefined) o[k] = data[k]; });
    if (data.hType) o.hType = data.hType;
    return o;
  },
  // إضافة حزمة: تتخطى العادات الموجودة بنفس الاسم وتربط كل عادة بما قبلها
  addPack(packId) {
    const pack = STARTER_PACKS.find(p => p.id === packId); if (!pack) return 0;
    let prev = null, added = 0;
    pack.habits.forEach(d => {
      const ex = State.habits.find(h => h.name === d.name);
      if (ex) { prev = ex; return; }
      prev = this.create({ ...d, after: prev ? prev.id : '' });
      added++;
    });
    return added;
  },
  // «لا تفوّتها مرتين»: فاتت أمس وما اتسجلت اليوم
  missedYesterday(h) {
    if (h.hType === 'negative') return false;
    const y = DateUtils.addDays(new Date(), -1), now = new Date();
    return this.countsOn(h, y) && this.dayState(h, DateUtils.format(y)) === 'missed' &&
      this.isScheduled(h, now) && this.dayState(h, DateUtils.todayStr()) === 'pending';
  },
  // السلسلة في خطر: 3 أيام أو أكثر واليوم لسه ما اتسجل
  atRisk(h) {
    if (h.hType === 'negative' || !this.isScheduled(h, new Date())) return false;
    return this.dayState(h, DateUtils.todayStr()) === 'pending' && this.calculateStreak(h).current >= 3;
  },
  atRiskList() { return State.habits.filter(h => this.atRisk(h)); },
  nudgeText(h) {
    if (this.atRisk(h)) return `سلسلتك ${this.calculateStreak(h).current} يوم، لا تخليها تضيع اليوم`;
    if (this.missedYesterday(h)) return 'فاتتك أمس. اليوم لا تفوّتها مرتين';
    return '';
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
    if (this.dayState(habit, dateStr) === 'before') return false; // لا تسجيل قبل إنشاء العادة
    if (status === null) delete habit.completions[dateStr];
    else habit.completions[dateStr] = status;
    // العادة المتعددة: أي حالة غير «مكتمل» تمسح تسجيلات اليوم. «مكتمل» بلا تسجيلات يعني اليوم كله (يُحسب من perDay)
    if (status !== 'completed' && habit.logs) delete habit.logs[dateStr];
    // إصلاح: تسجيل وقت الإكمال لتفعيل إنجازَي early_bird و night_owl
    if (status === 'completed' && dateStr === DateUtils.todayStr()) {
      habit.times = habit.times || {};
      if (!habit.times[dateStr]) habit.times[dateStr] = Date.now();
    }
    this._recordSource(habit, dateStr);
    this._invalidateCache();
    Storage.save();
    return true;
  },
  setQuantValue(habit, dateStr, value) {
    if (this.dayState(habit, dateStr) === 'before') return false;
    if (habit.prevPartial) delete habit.prevPartial[dateStr]; // أي تعديل يدوي ينسي الجزئي المحفوظ
    const keepZero = habit.qMode === 'atMost' && value === 0; // في «على الأكثر» الصفر تسجيل صحيح (ما تجاوزت)
    if (value < 0 || (value === 0 && !keepZero)) delete habit.completions[dateStr];
    else {
      habit.completions[dateStr] = value;
      if (this.quantDone(habit, value) && dateStr === DateUtils.todayStr()) {
        habit.times = habit.times || {};
        if (!habit.times[dateStr]) habit.times[dateStr] = Date.now();
      }
    }
    this._recordSource(habit, dateStr);
    this._invalidateCache();
    Storage.save();
    return true;
  },
  // المسار الوحيد لإكمال/إلغاء إكمال عادة كمية بضغطة واحدة.
  // جزئي ← يكمل للهدف مع تذكّر الجزئي. إلغاء الإكمال ← يرجع للجزئي السابق (لا يمسحه). يعيد: كانت مكتملة؟
  toggleQuantComplete(habit, dateStr) {
    const current = this.getCompletion(habit, dateStr);
    const wasDone = typeof current === 'number' && this.quantDone(habit, current);
    if (habit.qMode === 'atMost') {
      // على الأكثر: الإكمال بالضغطة يسجّل صفراً (التزمت بالحد). إلغاؤه يمسح التسجيل
      this.setQuantValue(habit, dateStr, wasDone ? -1 : 0);
      return wasDone;
    }
    const prev = habit.prevPartial && habit.prevPartial[dateStr];
    if (wasDone) {
      const restore = (typeof prev === 'number' && prev > 0 && prev < habit.target) ? prev : 0;
      this.setQuantValue(habit, dateStr, restore);
    } else {
      this.setQuantValue(habit, dateStr, habit.target);
      if (typeof current === 'number' && current > 0) { habit.prevPartial = habit.prevPartial || {}; habit.prevPartial[dateStr] = current; Storage.save(); }
    }
    return wasDone;
  },
  // وحدة المؤقت: ثواني لو وحدة العادة بالثواني، وإلا دقائق (كان يسجّل بالدقائق دائماً فتضيع عادة هدفها ثواني)
  timerInSeconds(habit) { return /ثاني|ثوان|ثوا/.test(habit.unit || ''); },
  // مؤقت عادة كمية (ثواني أو دقائق): بدء/إيقاف. وقت البدء يُحفظ مع العادة فيستمر لو أُغلق التطبيق
  timerToggle(habit) {
    if (!habit.timer) return null;
    const today = DateUtils.todayStr();
    if (habit.timerStart) {
      const sec = this.timerInSeconds(habit);
      const min = Math.round((Date.now() - habit.timerStart) / (sec ? 1000 : 60000));
      habit.timerStart = null;
      Storage.save();
      if (min >= 1) {
        const cur = this.getCompletion(habit, today);
        const wasDone = this.quantDone(habit, cur);
        this.setQuantValue(habit, today, Math.min(99999, (typeof cur === 'number' ? cur : 0) + min));
        if (!wasDone && this.isQuantComplete(habit, today)) setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
      }
      return { added: min, label: sec ? 'ثانية' : 'دقيقة' };
    }
    habit.timerStart = Date.now();
    Storage.save();
    return { running: true };
  },
  // زيادة قيمة اليوم بمقدار delta (أو ضبطها بـ setTo). يعيد { value, justDone }
  addQuant(habit, dateStr, delta, setTo) {
    const cur = this.getCompletion(habit, dateStr);
    const wasDone = this.quantDone(habit, cur);
    const base = typeof cur === 'number' ? cur : 0;
    const next = Math.max(0, Math.min(99999, setTo !== undefined ? setTo : base + delta));
    this.setQuantValue(habit, dateStr, (next === 0 && habit.qMode !== 'atMost') ? -1 : next);
    return { value: next, justDone: !wasDone && this.quantDone(habit, next) };
  },
  // قيم القائمة المنسدلة: من 1 إلى ضعف الهدف (بخطوة تكبر مع الهدف الكبير، بحد أقصى ~20 خيار) مع الهدف نفسه دائماً
  quantOptions(habit) {
    const max = Math.max(2, Math.ceil(habit.target * 2));
    const step = Math.max(1, Math.ceil(max / 20));
    const set = new Set([habit.target]);
    for (let n = step; n <= max; n += step) set.add(n);
    return [...set].sort((a, b) => a - b);
  },
  quickAdds(habit) { return QUICK_ADDS[(habit.unit || '').trim()] || [5, 10]; },
  // خطوة العادة الكمية: 1، وللأهداف الكبيرة عُشر الهدف
  quantStep(habit) { return habit.target > 20 ? Math.max(1, Math.round(habit.target / 10)) : 1; },
  tapQuant(habit, dateStr) {
    const cur = this.getCompletion(habit, dateStr);
    const v = typeof cur === 'number' ? cur : 0;
    const wasDone = this.quantDone(habit, cur);
    const next = Math.min(99999, v + this.quantStep(habit));
    this.setQuantValue(habit, dateStr, next);
    if (habit.qMode === 'atMost') {
      if (next > habit.target) UI.toast('تجاوزت الحد الأقصى', 'error');
    } else if (!wasDone && next >= habit.target) setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
    return true;
  },
  toggle(habit, dateStr) {
    if (this.isChecklist(habit)) {
      // زر ✓ العام: يكمل كل البنود، أو يمسحها كلها لو اليوم مكتمل
      const r = this.setChecked(habit, dateStr, this.checkedIds(habit, dateStr).length === habit.items.length ? [] : habit.items.map(i => i.id));
      if (r && r.justDone) setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
      return;
    }
    if (this.isMulti(habit)) {
      const before = this.logCount(habit, dateStr);
      if (!this.addLog(habit, dateStr)) return;
      if (before < habit.perDay && this.logCount(habit, dateStr) >= habit.perDay) setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
      return;
    }
    if (habit.hType === 'quant') {
      const wasDone = this.toggleQuantComplete(habit, dateStr);
      if (wasDone === false && habit.target > 0 && this.isQuantComplete(habit, dateStr)) {
        setTimeout(() => { Feedback.celebrate(); Feedback.haptic(50); }, 100);
      }
      return;
    }
    if (habit.hType === 'negative') {
      // بلا تسجيل ← صمدت. أي تسجيل موجود ← يلغي (الضغط الثاني يلغي دائماً)
      const cur = this.getCompletion(habit, dateStr);
      const next = (cur === null) ? 'completed' : null;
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
  // ---- قائمة بنود (عادة عادية لها items) ----
  isChecklist(habit) { return habit.hType === 'normal' && Array.isArray(habit.items) && habit.items.length > 0; },
  // البنود المؤشّرة في يوم. يوم «مكتمل» بلا قائمة (قديم أو من زر ✓) يُعدّ كل بنوده مؤشّرة
  checkedIds(habit, dateStr) {
    const c = habit.checks && habit.checks[dateStr];
    if (Array.isArray(c)) return c;
    return habit.completions[dateStr] === 'completed' ? habit.items.map(i => i.id) : [];
  },
  // المسار الوحيد لتغيير البنود المؤشّرة: يكتب checks ثم يوائم الإكمال. يعيد { done, justDone } أو null
  setChecked(habit, dateStr, ids) {
    if (!this.isChecklist(habit) || this.dayState(habit, dateStr) === 'before') return null;
    const wasDone = habit.completions[dateStr] === 'completed';
    const valid = habit.items.map(i => i.id).filter(id => ids.includes(id));
    habit.checks = habit.checks || {};
    if (valid.length) habit.checks[dateStr] = valid; else delete habit.checks[dateStr];
    const done = valid.length === habit.items.length;
    if (done) {
      habit.completions[dateStr] = 'completed';
      if (dateStr === DateUtils.todayStr()) { habit.times = habit.times || {}; if (!habit.times[dateStr]) habit.times[dateStr] = Date.now(); }
    } else {
      if (wasDone || (valid.length && habit.completions[dateStr] === 'skipped')) { delete habit.completions[dateStr]; if (habit.times) delete habit.times[dateStr]; }
    }
    this._recordSource(habit, dateStr);
    this._invalidateCache(); Storage.save();
    return { done, justDone: done && !wasDone };
  },
  toggleItem(habit, dateStr, itemId) {
    const cur = this.checkedIds(habit, dateStr);
    return this.setChecked(habit, dateStr, cur.includes(itemId) ? cur.filter(x => x !== itemId) : [...cur, itemId]);
  },
  // ---- التسجيلات المتعددة في اليوم ----
  isMulti(habit) { return habit.multi === true && habit.hType === 'normal'; },
  // عدد تسجيلات اليوم. يوم «مكتمل» بلا قائمة تسجيلات (قديم أو من زر ✓) يُعدّ مكتملاً بكامل perDay
  logCount(habit, dateStr) {
    const l = habit.logs && habit.logs[dateStr];
    if (Array.isArray(l)) return l.length;
    return habit.completions[dateStr] === 'completed' ? (habit.perDay || 1) : 0;
  },
  // أوقات التسجيلات (ms). -1 = بلا وقت (يوم سابق أُضيف يدوياً)
  logEntries(habit, dateStr) {
    const l = habit.logs && habit.logs[dateStr];
    return Array.isArray(l) ? l : [];
  },
  // المسار الوحيد لمواءمة completions مع logs لعادة متعددة
  _syncLogs(habit, dateStr) {
    const l = habit.logs && habit.logs[dateStr];
    const n = Array.isArray(l) ? l.length : 0;
    if (n === 0 && habit.logs) delete habit.logs[dateStr];
    if (n >= (habit.perDay || 1)) {
      habit.completions[dateStr] = 'completed';
      if (dateStr === DateUtils.todayStr()) {
        habit.times = habit.times || {};
        if (!habit.times[dateStr]) habit.times[dateStr] = Date.now();
      }
    } else if (habit.completions[dateStr] === 'completed') {
      delete habit.completions[dateStr];
      if (habit.times) delete habit.times[dateStr];
    }
  },
  // يضيف تسجيلاً لليوم. يعيد false لو غير مسموح
  addLog(habit, dateStr) {
    if (!this.isMulti(habit) || this.dayState(habit, dateStr) === 'before') return false;
    habit.logs = habit.logs || {};
    let arr = habit.logs[dateStr];
    // يوم مكتمل بلا قائمة (قديم أو من ✓): نحوّله إلى تسجيلات بلا وقت قبل الإضافة حتى لا يضيع شي
    if (!Array.isArray(arr)) arr = habit.completions[dateStr] === 'completed' ? new Array(habit.perDay || 1).fill(-1) : [];
    if (arr.length >= 50) { UI.toast('وصلت الحد الأقصى لتسجيلات اليوم', 'error'); return false; }
    if (habit.completions[dateStr] === 'skipped') delete habit.completions[dateStr]; // التسجيل يلغي التخطي
    arr = arr.concat(dateStr === DateUtils.todayStr() ? Date.now() : -1);
    habit.logs[dateStr] = arr;
    this._syncLogs(habit, dateStr);
    this._recordSource(habit, dateStr);
    this._invalidateCache(); Storage.save();
    return true;
  },
  // يحذف آخر تسجيل (أو تسجيلاً بعينه). يعيد false لو لا يوجد
  removeLog(habit, dateStr, index) {
    if (!this.isMulti(habit)) return false;
    habit.logs = habit.logs || {};
    let arr = habit.logs[dateStr];
    if (!Array.isArray(arr)) arr = habit.completions[dateStr] === 'completed' ? new Array(habit.perDay || 1).fill(-1) : [];
    if (!arr.length) return false;
    arr = arr.slice();
    arr.splice(index === undefined ? arr.length - 1 : index, 1);
    habit.logs[dateStr] = arr;
    this._syncLogs(habit, dateStr);
    this._recordSource(habit, dateStr);
    this._invalidateCache(); Storage.save();
    return true;
  },
  // ---- العادة الكمية ----
  // القاعدة الوحيدة لنجاح قيمة كمية: على الأقل ≥ الهدف، على الأكثر ≤ الحد
  quantDone(habit, v) {
    if (typeof v !== 'number') return false;
    return habit.qMode === 'atMost' ? v <= habit.target : v >= habit.target;
  },
  // إصلاح: دالة موحّدة لـ"مكتمل؟" — التخطي يُحتسب مكتملًا في كل المكانات،
  // والكمية تُقاس رقميًا. كانت هناك 6 نسخ متضاربة من هذا الشرط.
  // يوم الراحة مجاني فقط إن كان قبله أقل من يومي راحة في آخر 6 أيام، وإلا يُحتسب ناقصاً
  existedOn(habit, date) { return date >= DateUtils.startOfDay(new Date(habit.createdAt)); },
  // ---- الإيقاف المؤقت: أيام الإيقاف محايدة (مثل يوم الراحة): لا تكسر السلسلة ولا تُحسب ولا تصل تذكيرات ----
  isPausedOn(habit, dateStr) {
    if ((habit.pauses || []).some(p => dateStr >= p[0] && (p[1] === null || dateStr <= p[1]))) return true;
    const f = this._frozenSince(habit);
    return f !== '' && dateStr >= f; // نافذة التجميد محايدة من لحظة دخوله
  },
  isManuallyPaused(habit) { return (habit.pauses || []).some(p => p[1] === null); },
  isPaused(habit) { return this.isManuallyPaused(habit) || this.isFrozen(habit); },
  // «التجميد» (حكم المجلس بند 11 وقرارا محمد 10 ديسمبر): عادة عمرها 30+ يوم ومرّ عليها 30 يوماً
  // بلا أي تسجيل (أي إدخال في completions — مكتمل أو تخطٍّ أو زلة أو رقم — يُعتد به مهما كان
  // مصدره) تدخل التجميد: تختفي من القوائم النشطة، أيامها منذ لحظة التجميد محايدة مثل الإيقاف
  // المؤقت، وترجع تلقائياً بأول تسجيل جديد. مشتقة من البيانات فقط (بلا حقل مخزن) فتُحسب
  // بالمنطق نفسه على كل الأجهزة فلا تتعارض مع المزامنة.
  _frozenSince(habit) {
    return this._getCached(habit, 'frzSince', () => {
      const DAY = 86400000;
      const today = DateUtils.startOfDay(new Date());
      const created = DateUtils.startOfDay(new Date(habit.createdAt));
      if (today - created < 30 * DAY) return '';
      let last = created.getTime();
      for (const d in habit.completions) {
        const t = DateUtils.startOfDay(DateUtils.parse(d)).getTime();
        if (t > last) last = t;
      }
      const since = new Date(last + 30 * DAY);
      return since <= today ? DateUtils.format(since) : '';
    });
  },
  isFrozen(habit) { return this._frozenSince(habit) !== ''; },
  pause(habit) {
    if (this.isPaused(habit)) return;
    habit.pauses = habit.pauses || [];
    habit.pauses.push([DateUtils.todayStr(), null]);
    this._invalidateCache(); Storage.save();
  },
  resume(habit) {
    const open = (habit.pauses || []).find(p => p[1] === null);
    if (!open) return;
    const today = DateUtils.todayStr();
    // لو أُوقفت واستُؤنفت في اليوم نفسه نحذف الفترة، وإلا تنتهي أمس فيعود اليوم عادياً
    if (open[0] >= today) habit.pauses = habit.pauses.filter(p => p !== open);
    else open[1] = DateUtils.format(DateUtils.addDays(new Date(), -1));
    this._invalidateCache(); Storage.save();
  },
  // كم يوم راحة مجاني بقي (القاعدة: يومان في أي 6 أيام قبل اليوم)
  restLeft(habit, dateStr) {
    const d = DateUtils.parse(dateStr);
    let n = 0;
    for (let i = 1; i <= 6; i++) {
      if (this.getCompletion(habit, DateUtils.format(DateUtils.addDays(d, -i))) === 'skipped') n++;
    }
    return Math.max(0, 2 - n);
  },
  anchorOf(habit) { return habit.after ? this.getById(habit.after) : null; },
  dependentsOf(habit) { return State.habits.filter(h => h.after === habit.id); },
  // ترتيب اليوم: كل عادة تابعة تأتي مباشرة بعد مرساتها
  orderStacked(list) {
    const ids = new Set(list.map(h => h.id));
    const out = [], placed = new Set();
    const place = (h) => {
      if (placed.has(h.id)) return;
      placed.add(h.id); out.push(h);
      list.filter(d => d.after === h.id).forEach(place);
    };
    list.filter(h => !h.after || !ids.has(h.after)).forEach(place);
    list.forEach(place); // احتياط لأي دائرة
    return out;
  },
  activeCount() { return State.habits.filter(h => !this.isPaused(h)).length; },
  // الروتين = سلسلة عادات مكدّسة (كل واحدة بعد اللي قبلها). الخطوات: جذر السلسلة وتوابعه المجدولة اليوم
  routineChain(root) {
    const today = new Date(), out = [], seen = new Set();
    const walk = (h) => { if (seen.has(h.id)) return; seen.add(h.id); out.push(h); this.dependentsOf(h).forEach(walk); };
    walk(root);
    return out.filter(h => this.isScheduled(h, today) && !this.isPaused(h));
  },
  routines() {
    const today = new Date(), ts = DateUtils.todayStr();
    return State.habits
      .filter(h => !this.anchorOf(h) && this.dependentsOf(h).length && this.isScheduled(h, today) && !this.isPaused(h))
      .map(root => { const steps = this.routineChain(root); return { root, steps, pending: steps.filter(s => !this.isDoneOn(s, ts)).length }; })
      .filter(r => r.steps.length >= 2 && r.pending > 0);
  },
  // مدة الخطوة: لو العادة بالدقائق فهدفها، وإلا نسخة الدقيقتين
  stepMinutes(h) { return (h.hType === 'quant' && /دقيق/.test(h.unit || '')) ? Math.max(1, Number(h.target) || 2) : 2; },
  _skipIsFree(habit, dateStr) {
    const d = DateUtils.parse(dateStr);
    let n = 0;
    for (let i = 1; i <= 6; i++) {
      if (this.getCompletion(habit, DateUtils.format(DateUtils.addDays(d, -i))) === 'skipped') n++;
    }
    return n < 2;
  },
  // القاعدة الوحيدة لحالة اليوم (انظر أعلى الملف)
  _createdStr(habit) {
    if (habit._cs === undefined || habit._csFor !== habit.createdAt) {
      Object.defineProperty(habit, '_cs', { value: DateUtils.format(new Date(habit.createdAt)), writable: true, enumerable: false, configurable: true });
      Object.defineProperty(habit, '_csFor', { value: habit.createdAt, writable: true, enumerable: false, configurable: true });
    }
    return habit._cs;
  },
  dayState(habit, dateStr) {
    if (dateStr < this._createdStr(habit)) return 'before'; // YYYY-MM-DD تُقارَن نصّياً
    const s = this.getCompletion(habit, dateStr);
    if (s === 'skipped') return this._skipIsFree(habit, dateStr) ? 'rest' : 'missed';
    const done = habit.hType === 'quant' ? this.quantDone(habit, s) : s === 'completed';
    if (done) return 'done';
    if (this.isPausedOn(habit, dateStr)) return 'rest'; // موقوفة مؤقتاً: يوم محايد
    // على الأكثر: قيمة فوق الحد فشل فوري (لا يُنتظر نهاية اليوم)
    if (habit.hType === 'quant' && habit.qMode === 'atMost' && typeof s === 'number') return 'missed';
    if (dateStr === DateUtils.todayStr() && s !== 'slipped') return 'pending';
    return 'missed';
  },
  isDoneOn(habit, dateStr) { return this.dayState(habit, dateStr) === 'done'; },
  // ختم مصدر التسجيل (حكم المجلس — التمييز لا المنع): يُستدعى بعد كل كتابة إكمال من الواجهة.
  // يوم مكتمل بلا ختم يُختم الآن؛ يوم لم يعد مكتملاً يفقد ختمه ووقته (إصلاح «مبكر النشاط» عند الإلغاء).
  _recordSource(habit, dateStr) {
    habit.recordAt = habit.recordAt || {};
    if (this.dayState(habit, dateStr) === 'done') {
      if (typeof habit.recordAt[dateStr] !== 'number') habit.recordAt[dateStr] = Date.now();
    } else {
      delete habit.recordAt[dateStr];
      if (habit.times) delete habit.times[dateStr];
    }
  },
  // يوم «مزروع»: خُتم بعد أكثر من 48 ساعة من نهاية يومه. يُستبعد من مقاييس الإنجازات فقط،
  // ويبقى في السلسلة والقوة والإحصائيات المعروضة (التصحيح الصادق يبقى ممكناً). بلا ختم = صادق.
  isLateRecord(habit, dateStr) {
    const r = habit.recordAt && habit.recordAt[dateStr];
    if (typeof r !== 'number') return false;
    return r > DateUtils.parse(dateStr).getTime() + 72 * 3600 * 1000;
  },
  // عائلة «صامد» (حكم المجلس): أيام مقاومة العادات السلبية — عدّاد تراكمي يبقى بعد الزلة، لا سلسلة مهددة بالصفر
  resistedDays(honest) {
    let n = 0;
    State.habits.forEach(h => {
      if (h.hType !== 'negative') return;
      Object.keys(h.completions).forEach(d => {
        if (this.dayState(h, d) === 'done' && !(honest && this.isLateRecord(h, d))) n++;
      });
    });
    return n;
  },
  // عائلة «مثابر»: أيام بلغت فيها عادة كمية هدفها
  quantDoneDays(honest) {
    let n = 0;
    State.habits.forEach(h => {
      if (h.hType !== 'quant') return;
      Object.keys(h.completions).forEach(d => {
        const v = h.completions[d];
        if (typeof v === 'number' && this.quantDone(h, v) && !(honest && this.isLateRecord(h, d))) n++;
      });
    });
    return n;
  },
  // عائلة «منتظم»: نسبة الالتزام في آخر 30 يوماً (أيام مجدولة غير محايدة، بلا المزروع). مقياس الإنجازات فهو صادق دائماً
  adherence30() {
    const today = DateUtils.startOfDay(new Date());
    let sched = 0, done = 0;
    State.habits.forEach(h => {
      for (let i = 0; i < 30; i++) {
        const d = DateUtils.addDays(today, -i);
        if (!this.existedOn(h, d) || !this.isScheduled(h, d)) continue;
        const ds = DateUtils.format(d);
        const st = this.dayState(h, ds);
        if (st === 'rest' || st === 'pending') continue;
        sched++;
        if (st === 'done' && !this.isLateRecord(h, ds)) done++;
      }
    });
    return sched ? Math.round((done / sched) * 100) : 0;
  },
  // «العودة»: إكمال خلال يومين من كسر سلسلة 7+ أيام (يومي/أيام محددة/فترات؛ جدول التكرار الأسبوعي سلسلته أسابيع فلا يدخل)
  comebacks() {
    let n = 0;
    const today = DateUtils.startOfDay(new Date());
    State.habits.forEach(h => {
      if (h.schedule.type === 'frequency') return;
      const created = DateUtils.startOfDay(new Date(h.createdAt));
      let run = 0, armedAt = null, safety = 0;
      for (let cursor = new Date(created); cursor <= today && safety < 5000; cursor = DateUtils.addDays(cursor, 1), safety++) {
        if (!this.isScheduled(h, cursor)) continue;
        const ds = DateUtils.format(cursor);
        let st = this.dayState(h, ds);
        if (st === 'done' && this.isLateRecord(h, ds)) st = 'missed'; // المزروع لا يبني سلسلة ولا عودة
        if (st === 'done') {
          if (armedAt && (cursor - armedAt) <= 2 * 86400000) n++;
          armedAt = null;
          run++;
        } else if (st === 'rest' || st === 'pending') {
          // محايد
        } else {
          if (run >= 7) armedAt = cursor;
          run = 0;
        }
      }
    });
    return n;
  },
  // يوم يدخل في الحساب: مجدول وموجود والعادة ليست في يوم راحة
  countsOn(habit, date) {
    return this.isScheduled(habit, date) && this.existedOn(habit, date) && this.dayState(habit, DateUtils.format(date)) !== 'rest';
  },
  isQuantComplete(habit, dateStr) {
    const v = this.getCompletion(habit, dateStr);
    return this.quantDone(habit, v);
  },
  isScheduled(habit, date) {
    const s = habit.schedule;
    if (s.type === 'daily') return true;
    if (s.type === 'weekly') return s.days.includes(date.getDay());
    if (s.type === 'interval') {
      // كل N أيام من يوم البداية (الأيام تُقارن بـ UTC حتى لا يخرّبها تغيير التوقيت الصيفي)
      const a = (s.anchor || this._createdStr(habit)).split('-').map(Number);
      const d0 = Date.UTC(a[0], a[1] - 1, a[2]);
      const d1 = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
      const diff = Math.round((d1 - d0) / 86400000);
      return ((diff % s.interval) + s.interval) % s.interval === 0;
    }
    if (s.type === 'monthdays') {
      const dom = date.getDate();
      const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      return s.monthDays.includes(dom) || (s.monthDays.includes(32) && dom === last);
    }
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
    let real = 0;
    for (let d = new Date(ws); d < d0; d = DateUtils.addDays(d, 1)) {
      if (this.isDoneOn(habit, DateUtils.format(d))) real++;
    }
    return real;
  },
  _computeWeeklyStreak(habit, honest) {
    const f = habit.schedule.frequency;
    const today = DateUtils.startOfDay(new Date());
    const first = this._weekStart(new Date(habit.createdAt));
    const thisWeek = this._weekStart(today);
    let best = 0, running = 0, safety = 0;
    for (let w = new Date(first); w <= thisWeek && safety < 800; w = DateUtils.addDays(w, 7), safety++) {
      let n = 0, rest = 0;
      for (let i = 0; i < 7; i++) {
        const d = DateUtils.addDays(w, i);
        if (d > today) break;
        const ds = DateUtils.format(d);
        const st = this.dayState(habit, ds);
        if (st === 'done' && !(honest && this.isLateRecord(habit, ds))) n++; else if (st === 'rest') rest++;
      }
      const createdDay = DateUtils.startOfDay(new Date(habit.createdAt));
      let avail = 0;
      for (let i = 0; i < 7; i++) { const d = DateUtils.addDays(w, i); if (d >= createdDay && d <= today) avail++; }
      avail -= rest; // أيام الراحة المجانية لا تُطلب فيها إنجازات
      if (avail <= 0) continue; // أسبوع كله راحة: محايد
      const need = Math.max(1, Math.min(f, avail));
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
      return WEEK_ORDER.filter(d => s.days.includes(d)).map(d => WEEKDAY_LABELS[d]).join('، ');
    }
    if (s.type === 'frequency') return `${s.frequency} مرات أسبوعياً`;
    if (s.type === 'interval') return s.interval === 2 ? 'كل يومين' : `كل ${s.interval} أيام`;
    if (s.type === 'monthdays') {
      const list = s.monthDays.map(d => d === 32 ? 'آخر يوم' : d).join('، ');
      return 'أيام الشهر: ' + list;
    }
    return '';
  },
  typeLabel(habit) {
    if (habit.hType === 'quant') {
      if (habit.timer) return `مؤقت (${habit.target} ${escapeHtml(habit.unit)})`;
      return habit.qMode === 'atMost' ? `كمية (حد أقصى ${habit.target} ${escapeHtml(habit.unit)})` : `كمية (${habit.target} ${escapeHtml(habit.unit)})`;
    }
    if (habit.hType === 'negative') return 'سلبية';
    if (this.isMulti(habit)) return habit.perDay > 1 ? `عادية (${habit.perDay} مرات باليوم)` : 'عادية (أكثر من مرة باليوم)';
    return 'عادية';
  },
  calculateStreak(habit, honest) {
    // honest = مقياس الإنجازات (اليوم المزروع ناقص). لا يمر بالكاش حتى لا يلوّث عرض الواجهة
    return honest ? this._computeStreak(habit, true) : this._getCached(habit, 'streak', () => this._computeStreak(habit));
  },
  _computeStreak(habit, honest) {
    if (habit.schedule.type === 'frequency') return this._computeWeeklyStreak(habit, honest);
    const today = DateUtils.startOfDay(new Date());
    const createdDate = DateUtils.startOfDay(new Date(habit.createdAt));
    const startDate = createdDate > today ? today : createdDate;
    let best = 0, running = 0, prevRun = 0, cursor = new Date(startDate), safety = 0;
    while (cursor <= today && safety < 5000) {
      safety++;
      if (this.isScheduled(habit, cursor)) {
        const dateStr = DateUtils.format(cursor);
        let st = this.dayState(habit, dateStr);
        if (honest && st === 'done' && this.isLateRecord(habit, dateStr)) st = 'missed';
        if (st === 'done') { running++; if (running > best) best = running; }
        else if (st === 'rest' || st === 'pending') { /* محايد: راحة أو اليوم لم ينتهِ */ }
        else { if (running > 0) prevRun = running; running = 0; }
      }
      cursor = DateUtils.addDays(cursor, 1);
    }
    let current = 0; cursor = new Date(today); safety = 0;
    while (safety < 5000) {
      safety++;
      if (cursor < startDate) break;
      if (this.isScheduled(habit, cursor)) {
        const dateStr = DateUtils.format(cursor);
        let st = this.dayState(habit, dateStr);
        if (honest && st === 'done' && this.isLateRecord(habit, dateStr)) st = 'missed';
        if (st === 'done') current++;
        else if (st === 'rest' || st === 'pending') { /* محايد */ }
        else break;
      }
      cursor = DateUtils.addDays(cursor, -1);
    }
    // previous: طول آخر سلسلة انقطعت (تستعملها الحديقة: الشجرة تذبل ولا ترجع بذرة من يوم فايت)
    return { current, best, previous: current > 0 ? 0 : prevRun };
  },
  calculateStrength(habit, honest) {
    return honest ? this._computeStrength(habit, true) : this._getCached(habit, 'strength', () => this._computeStrength(habit));
  },
  _computeStrength(habit, honest) {
    // نافذة حقيقية ~90 يوماً: وزن اليوم المجدول n = (1-ALPHA)^n. مع 0.075 يصير الوزن أقل من 0.001 عند اليوم ~90.
    // (القيمة القديمة 0.35 كانت تقطع النافذة عند ~17 يوماً مجدولاً رغم الثابت MAX_DAYS = 90)
    const ALPHA = 0.075, MAX_DAYS = 90;
    const today = DateUtils.startOfDay(new Date());
    let weightedSum = 0, totalWeight = 0, weight = 1;
    let cursor = new Date(today);
    for (let i = 0; i < MAX_DAYS; i++) {
      if (this.isScheduled(habit, cursor)) {
        const dateStr = DateUtils.format(cursor);
        const status = this.getCompletion(habit, dateStr);
        const st = this.dayState(habit, dateStr);
        // يوم الراحة واليوم الحالي غير المنجز: محايدان، لا وزن لهما
        if (st !== 'rest' && !(i === 0 && st === 'pending')) {
          // المصداقية (حكم المجلس): اليوم المزروع (خُتم متأخراً) لا يكسب قوة في مقياس الإنجاز
          const late = honest && this.isLateRecord(habit, dateStr);
          let score = 0;
          if (st === 'done' && !late) score = 1;
          else if (!late && habit.hType === 'quant' && habit.qMode !== 'atMost' && typeof status === 'number') score = Math.min(1, status / habit.target);
          else if (!late && habit.hType === 'normal' && habit.multi && habit.perDay > 1) score = Math.min(1, Habits.logCount(habit, dateStr) / habit.perDay);
          weightedSum += weight * score;
          totalWeight += weight;
          weight *= (1 - ALPHA);
          if (weight < 0.001) break;
        }
      }
      cursor = DateUtils.addDays(cursor, -1);
      const created = DateUtils.startOfDay(new Date(habit.createdAt));
      if (cursor < created) break;
    }
    if (totalWeight === 0) return 0;
    return Math.round(Math.pow(weightedSum / totalWeight, 0.7) * 100);
  },
  dailyStats() {
    const today = new Date();
    const todayStr = DateUtils.todayStr();
    let scheduled = 0, done = 0, rest = 0;
    State.habits.forEach(h => {
      if (!this.isScheduled(h, today)) return;
      const st = this.dayState(h, todayStr);
      if (st === 'rest') { rest++; return; } // يوم راحة: خارج الحساب
      scheduled++;
      if (st === 'done') done++;
    });
    return { scheduled, done, rest, pending: scheduled - done, percent: scheduled ? Math.round((done / scheduled) * 100) : 0 };
  },
  totalCompletions(honest) {
    let total = 0, skips = 0;
    State.habits.forEach(h => {
      Object.keys(h.completions).forEach(d => {
        const s = h.completions[d];
        // المصداقية (حكم المجلس): إنجازات الإكمال التراكمي تحسب الأيام المجدولة فقط وتستبعد المزروع
        if (honest && s !== 'skipped' && (!this.isScheduled(h, DateUtils.parse(d)) || this.isLateRecord(h, d))) return;
        if (s === 'completed' || (typeof s === 'number' && this.quantDone(h, s))) total++;
        if (s === 'skipped') skips++;
      });
    });
    return { total, skips };
  },
  totalJournals() {
    // حكم المجلس: أيام مميزة فيها ملاحظة غير فارغة، لا عدداً خاماً (يومان بدفترين كانا يُحسبان ٢)
    const days = new Set();
    State.habits.forEach(h => {
      if (h.journals) Object.keys(h.journals).forEach(d => { if (typeof h.journals[d] === 'string' && h.journals[d].trim()) days.add(d); });
    });
    return days.size;
  },
  bestStreakAcross(honest) {
    let best = 0, max = 0;
    State.habits.forEach(h => {
      const s = this.calculateStreak(h, honest);
      if (s.best > best) best = s.best;
      if (s.current > max) max = s.current;
    });
    return { best, current: max };
  },
  maxStrength() {
    // حكم المجلس (إصلاح «قوي» — الإصلاح في المقام): الإنجاز يتطلب عادة عمرها 14 يوماً منقضية على الأقل
    // (على المنقضي لا المجدول حتى لا تُستبعد العادة الأسبوعية — شرط QA)، وقوة محسوبة بلا أيام مزروعة
    let max = 0;
    const now = Date.now();
    State.habits.forEach(h => {
      if (now - new Date(h.createdAt).getTime() < 14 * 24 * 3600 * 1000) return;
      const s = this.calculateStrength(h, true);
      if (s > max) max = s;
    });
    return max;
  },
  // يرجع { count, bestRun }: عدد الأيام المثالية وأطول تتابع منها
  perfectDayStats(honest) {
    const dayMap = {};
    State.habits.forEach(h => {
      const created = DateUtils.startOfDay(new Date(h.createdAt));
      const today = new Date();
      let cursor = new Date(created), safety = 0;
      while (cursor <= today && safety < 5000) {
        safety++;
        if (this.countsOn(h, cursor)) {
          const dateStr = DateUtils.format(cursor);
          if (!dayMap[dateStr]) dayMap[dateStr] = { scheduled: 0, done: 0 };
          dayMap[dateStr].scheduled++;
          if (this.isDoneOn(h, dateStr) && !(honest && this.isLateRecord(h, dateStr))) dayMap[dateStr].done++;
        }
        cursor = DateUtils.addDays(cursor, 1);
      }
    });
    // يوم مثالي: كل عاداته المجدولة اتنجزت، وعدد عاداته 3 أو أكثر (عادة واحدة ما تعتبر يوماً مثالياً)
    const perfectDates = Object.keys(dayMap).filter(k => dayMap[k].scheduled >= 3 && dayMap[k].done === dayMap[k].scheduled).sort();
    let run = 0, best = 0, prev = null;
    perfectDates.forEach(k => {
      const d = DateUtils.parse(k);
      run = (prev && DateUtils.format(DateUtils.addDays(prev, 1)) === k) ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    return { count: perfectDates.length, bestRun: best };
  },
  // إصلاح: كانت تُعيد 0 دائمًا — الآن تُحسب فعليًا من خريطة الأوقات
  earlyLateCompletes() {
    // حكم المجلس (إصلاح «مبكر النشاط» في مسار القراءة): الاشتقاق من تقاطع الوقت والإكمال الفعلي —
    // سجل الوقت اليتيم (بعد إلغاء الإكمال) واليوم المزروع لا يُحسبان
    let early = 0, late = 0;
    State.habits.forEach(h => {
      if (!h.times) return;
      Object.keys(h.times).forEach(d => {
        if (this.dayState(h, d) !== 'done' || this.isLateRecord(h, d)) return;
        const hour = new Date(h.times[d]).getHours();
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
    let list = [...State.habits].filter(h => !this.isFrozen(h)); // المجمدة لها قسمها أسفل القائمة
    const today = new Date();
    const todayStr = DateUtils.todayStr();
    if (State.activeFilter !== 'all') {
      list = list.filter(h => {
        const strength = this.calculateStrength(h);
        const scheduled = this.isScheduled(h, today);
        const isDone = this.isDoneOn(h, todayStr);
        switch (State.activeFilter) {
          case 'today': return scheduled;
          case 'pending': return scheduled && !isDone && this.dayState(h, todayStr) !== 'rest';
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

/* ============================================================
04 - التذكيرات المحلية (تعمل والتطبيق مفتوح). التذكيرات الخلفية الحقيقية في push.js
============================================================ */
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
      // تنبيه المساء: بيتحقق وقت الإطلاق من السلاسل المعرّضة للضياع
      if (Settings.data.riskAlert) {
        const rt = new Date(date); rt.setHours(20, 30, 0, 0);
        if (rt > new Date()) this._timers.push(setTimeout(() => {
          const list = Habits.atRiskList();
          if (list.length) this.show('عاداتي برو 🔥', `سلسلتك في خطر: ${list.slice(0, 3).map(x => x.name).join('، ')}`);
        }, rt.getTime() - Date.now()));
      }
      State.habits.forEach(h => {
        if (!h.reminders || !h.reminders.length) return;
        if (Habits.isPausedOn(h, DateUtils.format(date))) return;
        // إصلاح: عادات "X/أسبوع" كانت تُستبعد من التذكيرات المستقبلية
        const scheduled = h.schedule.type === 'frequency' ? true : Habits.isScheduled(h, date);
        if (!scheduled) return;
        h.reminders.forEach(rem => {
          const parts = String(rem).split(':').map(Number);
          // حماية من توقيت غير صالح (NaN) كان يطلق إشعارًا فوريًا
          if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return;
          const fireTime = new Date(date);
          fireTime.setHours(parts[0], parts[1], 0, 0);
          if (fireTime > new Date()) {
            const delay = fireTime.getTime() - Date.now();
            const habitId = h.id;
            const timer = setTimeout(() => {
              // التحقق أن العادة ما زالت موجودة ومجدولة وقت الإطلاق
              const habit = Habits.getById(habitId);
              if (!habit) return;
              const st = Habits.dayState(habit, DateUtils.todayStr());
              if ((st === 'done' && habit.hType !== 'negative') || st === 'rest') return;
              if (habit.schedule.type === 'frequency' || Habits.isScheduled(habit, new Date())) {
                this.show('عاداتي برو 🔔', `حان وقت: ${habit.name}`);
              }
            }, delay);
            this._timers.push(timer);
          }
        });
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

/* ============================================================
05 - التحليلات، الحديقة، الإنجازات، مشاركة الصورة
============================================================ */
// retired: إنجاز متقاعد (يكافئ سلوكاً ضعيفاً أو مكرر). ما يُفتح من جديد ويظل ظاهراً لمن فتحه
// إنجازات مقياسية (حكم المجلس): metric = حقل في سياق الإنجازات و goal = الهدف، و check يُشتق منهما — مصدر واحد
const metricAch = (id, icon, title, desc, metric, goal, level) => ({ id, icon, title, desc, metric, goal, level, check: (s, ctx) => ctx[metric] >= goal });

const ACHIEVEMENTS = [
  metricAch('first_habit', '🌱', 'البداية', 'أضف عادتك الأولى', 'habitsCount', 1),
  metricAch('five_habits', '📚', 'مكتبة', '5 عادات بدأت تسجل فيها', 'habitsStarted', 5),
  metricAch('streak_7', '🔥', 'أسبوع كامل', 'سلسلة 7 أيام', 'maxStreak', 7, 'bronze'),
  metricAch('streak_14', '🔥', 'أسبوعان', 'سلسلة 14 يوم', 'maxStreak', 14, 'bronze'),
  metricAch('streak_21', '🔥', 'ثلاثة أسابيع', 'سلسلة 21 يوم', 'maxStreak', 21, 'bronze'),
  metricAch('streak_30', '🏆', 'بطل', 'سلسلة 30 يوم', 'maxStreak', 30, 'silver'),
  metricAch('streak_45', '⚡', 'عزيمة', 'سلسلة 45 يوم', 'maxStreak', 45, 'silver'),
  metricAch('streak_60', '🏆', 'شهران', 'سلسلة 60 يوم', 'maxStreak', 60, 'silver'),
  metricAch('streak_75', '☄️', 'ثبات', 'سلسلة 75 يوم', 'maxStreak', 75, 'silver'),
  metricAch('streak_100', '💎', 'أسطورة', 'سلسلة 100 يوم', 'maxStreak', 100, 'gold'),
  metricAch('streak_365', '⭐', 'سنة كاملة', 'سلسلة 365 يوم', 'maxStreak', 365, 'gold'),
  metricAch('total_100', '💯', 'مئة', '100 إكمال', 'totalCompletions', 100, 'bronze'),
  metricAch('total_250', '🎯', 'مئتان وخمسون', '250 إكمال', 'totalCompletions', 250, 'bronze'),
  metricAch('total_500', '🎖️', 'محترف', '500 إكمال', 'totalCompletions', 500, 'bronze'),
  metricAch('total_1000', '👑', 'الملك', '1000 إكمال', 'totalCompletions', 1000, 'silver'),
  metricAch('total_2000', '🏅', 'ألفان', '2000 إكمال', 'totalCompletions', 2000, 'gold'),
  metricAch('perfect_day', '✨', 'يوم مثالي', 'أكمل كل عادات اليوم (3 عادات أو أكثر)', 'perfectDays', 1),
  // حكم المجلس: الأسبوع الذهبي بالإجمالي (نموذج Duolingo) لا بالتتابع — يوم الراحة المحايد لا يكسره
  metricAch('perfect_week', '🌟', 'أسبوع ذهبي', '7 أيام مثالية مجموعها', 'perfectDays', 7),
  metricAch('strong_habit', '💪', 'قوي', 'عادة عمرها 14+ يوم بقوة 90%+', 'maxStrength', 90),
  // عائلات الأنواع (حكم المجلس — إجابة 6: قواعد مختلفة لكل نوع عادة) + إنجاز التعافي
  metricAch('resist_7', '🛡️', 'صامد', 'قاوم عادة سلبية 7 مرات', 'resistedTotal', 7),
  metricAch('resist_30', '🪨', 'صخرة', 'قاوم عادة سلبية 30 مرة', 'resistedTotal', 30),
  metricAch('quant_30', '📈', 'مثابر', 'أكمل عادة كمية 30 مرة', 'quantTotal', 30),
  metricAch('regular80', '🗓️', 'منتظم', 'التزام 80% أو أكثر في آخر 30 يوم', 'adherence30', 80),
  metricAch('comeback', '🔄', 'العودة', 'أكملت خلال يومين من كسر سلسلة 7+ أيام', 'comebacks', 1),
  { id: 'skip_master', retired: true, icon: '⏭️', title: 'متوازن', desc: 'استخدم تخطي اليوم 5 مرات', check: (s, ctx) => ctx.totalSkips >= 5 },
  metricAch('journal_keeper', '📝', 'كاتب', 'ملاحظات في 10 أيام مختلفة', 'totalJournals', 10),
  metricAch('early_bird', '🌅', 'مبكر النشاط', 'أكمل قبل 9 صباحاً', 'earlyCompletes', 1),
  { id: 'night_owl', retired: true, icon: '🦉', title: 'سهار', desc: 'أكمل بعد 10 مساءً', check: (s, ctx) => ctx.lateCompletes >= 1 },
  { id: 'variety', retired: true, icon: '🎨', title: 'منوّع', desc: '3 ألوان مختلفة', check: (s) => new Set(s.habits.map(h => h.color)).size >= 3 },
  { id: 'consistent', retired: true, icon: '📅', title: 'منتظم', desc: '10 أيام متتالية بأي عادة', check: (s, ctx) => ctx.maxStreak >= 10 }
];

const Analytics = {
  // المزاج مقابل الإنجاز: متوسط نسبة إنجاز اليوم في أيام المزاج الجيد (4-5) والمتوسط (3) والصعب (1-2)
  moodStats() {
    const groups = { good: [], mid: [], low: [] };
    Object.keys(State.moods).forEach(ds => {
      const date = DateUtils.parse(ds);
      let sched = 0, done = 0;
      State.habits.forEach(h => { if (Habits.countsOn(h, date)) { sched++; if (Habits.isDoneOn(h, ds)) done++; } });
      if (!sched) return;
      const m = State.moods[ds];
      groups[m >= 4 ? 'good' : m === 3 ? 'mid' : 'low'].push(done / sched);
    });
    const avg = (arr) => arr.length ? Math.round(arr.reduce((s, x) => s + x, 0) / arr.length * 100) : null;
    return { total: Object.keys(State.moods).length, good: { n: groups.good.length, pct: avg(groups.good) }, mid: { n: groups.mid.length, pct: avg(groups.mid) }, low: { n: groups.low.length, pct: avg(groups.low) } };
  },
  weeklyInsights() {
    const today = new Date();
    const days = [];
    let thisWeekDone = 0, thisWeekTotal = 0, lastWeekDone = 0, lastWeekTotal = 0;
    for (let i = 6; i >= 0; i--) {
      const date = DateUtils.addDays(today, -i);
      const dateStr = DateUtils.format(date);
      let scheduled = 0, done = 0;
      State.habits.forEach(h => {
        if (Habits.countsOn(h, date)) {
          scheduled++;
          if (Habits.isDoneOn(h, dateStr)) done++;
        }
      });
      thisWeekDone += done;
      thisWeekTotal += scheduled;
      days.push({ label: WEEKDAY_LABELS[date.getDay()], value: scheduled ? Math.round((done/scheduled)*100) : 0, done, scheduled, isToday: i === 0 });
    }
    for (let i = 7; i < 14; i++) {
      const date = DateUtils.addDays(today, -i);
      const dateStr = DateUtils.format(date);
      State.habits.forEach(h => {
        if (Habits.countsOn(h, date)) {
          lastWeekTotal++;
          if (Habits.isDoneOn(h, dateStr)) lastWeekDone++;
        }
      });
    }
    const thisPct = thisWeekTotal ? Math.round((thisWeekDone/thisWeekTotal)*100) : 0;
    const lastPct = lastWeekTotal ? Math.round((lastWeekDone/lastWeekTotal)*100) : 0;
    // لا أسبوع سابق للمقارنة (العادات لم تكن موجودة) ← لا اتجاه، مش +100%
    const trend = lastWeekTotal ? thisPct - lastPct : null;
    const peakDay = days.reduce((p, c) => c.value > p.value ? c : p, days[0]);
    return { days, thisPct, lastPct, trend, peakDay, thisWeekDone, thisWeekTotal };
  },
  topHabits(limit) {
    return State.habits.map(h => {
      const streak = Habits.calculateStreak(h);
      const strength = Habits.calculateStrength(h);
      return { habit: h, streak, strength };
    }).sort((a, b) => b.streak.current - a.streak.current).slice(0, limit || 5);
  },
  // متجه الـ60 يوماً لكل عادة مرة واحدة: 0 = خارج الحساب، 1 = منجز، 2 = غير منجز
  // (كان كل زوج يعيد حساب كل شي: 1225 زوجاً × 60 يوماً مع 50 عادة)
  _dayVector(h, dates) {
    return dates.map(d => !Habits.countsOn(h, d.date) ? 0 : (Habits.isDoneOn(h, d.str) ? 1 : 2));
  },
  correlations() {
    const habits = State.habits.filter(h => h.hType !== 'negative');
    if (habits.length < 2) return [];
    const today = new Date();
    const dates = [];
    for (let i = 0; i < 60; i++) { const date = DateUtils.addDays(today, -i); dates.push({ date, str: DateUtils.format(date) }); }
    const vecs = habits.map(h => this._dayVector(h, dates));
    const pairs = [];
    for (let i = 0; i < habits.length; i++) {
      for (let j = i + 1; j < habits.length; j++) {
        const corr = this.computeCorrelation(vecs[i], vecs[j]);
        if (corr !== null && Math.abs(corr) > 0.3) pairs.push({ a: habits[i], b: habits[j], value: corr });
      }
    }
    return pairs.sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, 5);
  },
  computeCorrelation(v1, v2) {
    let n = 0, both = 0, only1 = 0, only2 = 0, neither = 0;
    for (let k = 0; k < v1.length; k++) {
      if (!v1[k] || !v2[k]) continue;
      n++;
      const d1 = v1[k] === 1, d2 = v2[k] === 1;
      if (d1 && d2) both++;
      else if (d1) only1++;
      else if (d2) only2++;
      else neither++;
    }
    if (n < 10) return null;
    if (both + only1 < 3 || both + only2 < 3) return null;
    const numerator = (both * neither) - (only1 * only2);
    const denom = Math.sqrt((both + only1) * (both + only2) * (neither + only1) * (neither + only2));
    if (denom === 0) return 0;
    return numerator / denom;
  }
};

const Garden = {
  // نمو الشجرة: السلسلة الحالية، ولو انقطعت تنزل لنصف آخر سلسلة (تذبل) بدل ما ترجع بذرة من يوم فايت واحد
  growth(streak) { return streak.current > 0 ? streak.current : Math.floor((streak.previous || 0) / 2); },
  isWilted(streak) { return streak.current === 0 && Math.floor((streak.previous || 0) / 2) > 0; },
  getStage(streak) {
    if (streak >= 100) return { name: 'شجرة أسطورية', leaves: 28, color: '#FFD700', stage: 5 };
    if (streak >= 30) return { name: 'شجرة مثمرة', leaves: 20, color: '#34C759', stage: 4 };
    if (streak >= 14) return { name: 'شجرة فتية', leaves: 14, color: '#34C759', stage: 3 };
    if (streak >= 7) return { name: 'شتلة صغيرة', leaves: 8, color: '#5AC8FA', stage: 2 };
    if (streak >= 3) return { name: 'برعم أخضر', leaves: 4, color: '#AFC865', stage: 1 };
    if (streak >= 1) return { name: 'بذرة نابتة', leaves: 2, color: '#C7C7CC', stage: 0.5 };
    return { name: 'بذرة', leaves: 0, color: '#8E8E93', stage: 0 };
  },
  renderSVG(streak, habitColor) {
    const stage = this.getStage(streak);
    const leaves = stage.leaves;
    const color = habitColor || stage.color;
    let leafEls = '';
    for (let i = 0; i < leaves; i++) {
      const angle = (i / leaves) * Math.PI * 2;
      const layer = Math.floor(i / 6);
      const radius = 35 + layer * 18;
      const cx = 100 + Math.cos(angle) * radius * 0.7;
      const cy = 90 - layer * 20 + Math.sin(angle) * radius * 0.4;
      const size = 12 - layer * 1.5;
      leafEls += `<ellipse cx="${cx}" cy="${cy}" rx="${size}" ry="${size * 0.7}" fill="${color}" opacity="${0.7 + layer * 0.1}" transform="rotate(${(angle * 180 / Math.PI)} ${cx} ${cy})"/>`;
    }
    const trunkHeight = 30 + stage.stage * 8;
    return `<svg class="garden-svg" viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="170" rx="50" ry="6" fill="rgba(0,0,0,0.15)"/>
      <rect x="95" y="${160 - trunkHeight}" width="10" height="${trunkHeight}" fill="#8B4513" rx="2"/>
      ${leafEls}
      ${stage.stage >= 4 ? '<circle cx="80" cy="60" r="6" fill="#FF3B30"/><circle cx="120" cy="55" r="5" fill="#FF9500"/><circle cx="100" cy="45" r="6" fill="#FFCC00"/>' : ''}
      ${stage.stage >= 5 ? '<text x="100" y="30" text-anchor="middle" font-size="24">👑</text>' : ''}
    </svg>`;
  }
};

const Achievements = {
  _lastCheck: 0,
  _buildCtx() {
    // المصداقية (حكم المجلس): كل مقاييس الإنجازات تستبعد التسجيل المزروع (خُتم بعد 48+ ساعة من نهاية يومه)
    const total = Habits.totalCompletions(true);
    const bestStreak = Habits.bestStreakAcross(true);
    const el = Habits.earlyLateCompletes();
    const perfect = Habits.perfectDayStats(true);
    return {
      habitsCount: State.habits.length,
      // «بدأت تسجل فيها»: إكمال حقيقي في يوم مجدول (حكم المجلس: نشاط حقيقي لا زرع)
      habitsStarted: State.habits.filter(h => Object.keys(h.completions).some(d => Habits.isDoneOn(h, d) && Habits.isScheduled(h, DateUtils.parse(d)) && !Habits.isLateRecord(h, d))).length,
      // إصلاح: استخدام أطول سلسلة (best) بدل الحالية فقط
      maxStreak: bestStreak.best,
      totalCompletions: total.total,
      totalSkips: total.skips,
      totalJournals: Habits.totalJournals(),
      maxStrength: Habits.maxStrength(),
      perfectDays: perfect.count,
      resistedTotal: Habits.resistedDays(true),
      quantTotal: Habits.quantDoneDays(true),
      adherence30: Habits.adherence30(),
      comebacks: Habits.comebacks(),
      earlyCompletes: el.early,
      lateCompletes: el.late
    };
  },
  check(force) {
    // إصلاح: تحديد نداء الفحص الثقيل (مرة كل 3 ثوانٍ كحد أقصى)
    const now = Date.now();
    if (!force && now - this._lastCheck < 3000) return;
    this._lastCheck = now;
    const ctx = this._buildCtx();
    const newlyUnlocked = [];
    ACHIEVEMENTS.forEach(a => {
      if (!a.retired && !State.unlockedAchievements.has(a.id) && a.check(State, ctx)) {
        State.unlockedAchievements.add(a.id);
        newlyUnlocked.push(a);
      }
    });
    if (newlyUnlocked.length > 0) {
      Storage.saveNow();
      if (newlyUnlocked.length > 3) UI.showAchievement(`🏆 فتحت ${newlyUnlocked.length} إنجازات`, newlyUnlocked.map(a => a.title).join('، '));
      else newlyUnlocked.forEach((a, index) => {
        setTimeout(() => UI.showAchievement(`🏆 ${a.title}`, a.desc || 'أحسنت!'), index * 800);
      });
    }
  },
  getAll() {
    const ctx = this._buildCtx();
    return ACHIEVEMENTS.filter(a => !a.retired || State.unlockedAchievements.has(a.id)).map(a => ({
      ...a,
      unlocked: State.unlockedAchievements.has(a.id) || (!a.retired && a.check(State, ctx)),
      cur: a.metric ? Math.min(ctx[a.metric] || 0, a.goal) : null
    }));
  }
};

// إصلاح كامل لوحدة المشاركة:
// 1) فاصلة مفقودة بين الدوال (خطأ نحوي يوقف السكربت كله)
// 2) متغير streak غير معرّف داخل share
// 3) fetch(dataURL) محجوب بسياسة CSP — استُبدل بـ toBlob مباشرة
const ShareImage = {
  generate(habit) {
    const streak = Habits.calculateStreak(habit);
    const strength = Habits.calculateStrength(habit);
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#1a1a2e');
    grad.addColorStop(1, '#16213e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 1080, Math.random() * 1080, Math.random() * 80 + 40, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#8E8E93';
    ctx.font = '600 36px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('عاداتي برو', 540, 120);
    ctx.fillStyle = '#fff';
    ctx.font = '800 64px -apple-system, sans-serif';
    ctx.fillText(habit.name.length > 25 ? habit.name.substring(0, 25) + '…' : habit.name, 540, 240);
    ctx.fillStyle = '#FF9500';
    ctx.font = '900 320px -apple-system, sans-serif';
    ctx.fillText(String(streak.current), 540, 600);
    ctx.fillStyle = '#fff';
    ctx.font = '600 56px -apple-system, sans-serif';
    ctx.fillText('🔥 يوم متتالي', 540, 700);
    ctx.font = '500 32px -apple-system, sans-serif';
    ctx.fillStyle = '#8E8E93';
    ctx.fillText(`أطول سلسلة: ${streak.best}    •    قوة العادة: ${strength}%`, 540, 800);
    ctx.font = '400 28px -apple-system, sans-serif';
    ctx.fillText(DateUtils.formatArabic(new Date()), 540, 920);
    ctx.fillStyle = '#48484A';
    ctx.font = '500 24px -apple-system, sans-serif';
    ctx.fillText('متتبع العادات الاحترافي', 540, 980);
    return canvas;
  },
  share(habit) {
    if (!habit) return;
    const streak = Habits.calculateStreak(habit);
    let canvas;
    try { canvas = this.generate(habit); } catch(e) { UI.toast('تعذر إنشاء الصورة', 'error'); return; }
    canvas.toBlob(async (blob) => {
      if (!blob) { UI.toast('تعذر إنشاء الصورة', 'error'); return; }
      const fallback = () => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `streak-${habit.name}.png`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        UI.toast('تم حفظ الصورة ✓', 'success');
      };
      let file = null;
      try { file = new File([blob], `streak-${habit.name}.png`, { type: 'image/png' }); } catch(e) {}
      if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: `سلسلة ${habit.name}`, text: `${streak.current} يوم متتالي! 🔥` });
        } catch(e) { /* أُلغيت المشاركة من المستخدم */ }
      } else {
        fallback();
      }
    }, 'image/png');
  },
  shareWithCelebration(habit) {
    Feedback.celebrate();
    Feedback.playSound('achievement');
    this.share(habit);
  }
};

/* ============================================================
06 - الواجهة (UI): كل دوال العرض
الرأس والفلاتر والقائمة وبطاقة العادة | التركيز | الإحصائيات | الحديقة | الإنجازات
المحرر | التفاصيل (خريطة حرارية، آخر الأيام، الملاحظات) | الإعدادات | قائمة الإجراءات | الفرز
القاعدة: دوال UI تعرض فقط، وكل المنطق في Habits
============================================================ */
// ---- تصدير تذكيرات العادة إلى تقويم الهاتف (.ics): تذكير النظام يوصل حتى والتطبيق مقفول ----
const Ics = {
  esc(t) { return String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); },
  // قاعدة التكرار حسب جدول العادة
  rrule(h) {
    const s = h.schedule, DAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    if (s.type === 'weekly') return 'FREQ=WEEKLY;BYDAY=' + s.days.map(d => DAY[d]).join(',');
    if (s.type === 'interval') return 'FREQ=DAILY;INTERVAL=' + s.interval;
    if (s.type === 'monthdays') return 'FREQ=MONTHLY;BYMONTHDAY=' + s.monthDays.map(d => d === 32 ? -1 : d).join(',');
    return 'FREQ=DAILY'; // يومية، وعدد مرات بالأسبوع: تذكير يومي والمستخدم يتجاهله في الأيام الزائدة
  },
  fmt(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); },
  build(h) {
    const now = new Date();
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Habits Pro//AR', 'CALSCALE:GREGORIAN'];
    // العادة «كل N أيام» تبدأ من يوم البداية المخزّن، وغيرها من اليوم
    let startDay = h.schedule.type === 'interval' ? DateUtils.parse(h.schedule.anchor) : new Date(now);
    // أول حدث يجب أن يقع في يوم مجدول فعلاً (وإلا بعض التقاويم تضيف حدثاً زائداً في يوم البداية)
    for (let i = 0; i < 62 && !Habits.isScheduled(h, startDay); i++) startDay = DateUtils.addDays(startDay, 1);
    h.reminders.forEach((t, i) => {
      const hh = t.slice(0, 2), mm = t.slice(3, 5);
      lines.push('BEGIN:VEVENT',
        'UID:' + h.id + '-r' + i + '@habits-pro',
        'DTSTAMP:' + stamp,
        'DTSTART:' + this.fmt(startDay) + 'T' + hh + mm + '00',
        'DURATION:PT10M',
        'RRULE:' + this.rrule(h),
        'SUMMARY:' + this.esc('عاداتي برو: ' + h.name),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + this.esc(h.name), 'TRIGGER:PT0M', 'END:VALARM',
        'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  },
  download(h) {
    if (!h.reminders || !h.reminders.length) return false;
    const blob = new Blob([this.build(h)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'habit-' + h.id + '.ics';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }
};

// ---- تثبيت التطبيق (PWA) ----
const Install = {
  _evt: null,
  standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; },
  ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent); },
  steps() {
    return this.ios()
      ? 'في سفاري: اضغط زر المشاركة (المربع والسهم)، ثم «إضافة إلى الشاشة الرئيسية».'
      : 'من قائمة المتصفح اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
  },
  init() {
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); this._evt = e; UI.renderInstall(); });
    window.addEventListener('appinstalled', () => { this._evt = null; UI.renderInstall(); UI.toast('تم تثبيت التطبيق ✓', 'success'); });
  },
  async prompt() {
    if (this._evt) {
      const e = this._evt; this._evt = null;
      try { e.prompt(); await e.userChoice; } catch (err) {}
      UI.renderInstall();
    } else {
      UI.toast(this.steps(), 'info');
    }
  }
};

/* قفل بالرقم السري: محلي بالكامل. الرقم يُحفظ مشفّراً (SHA-256 مع ملح) في الجهاز فقط ولا يتزامن.
   يحمي من الفضول العابر، وليس تشفيراً للبيانات نفسها. */
const Lock = {
  KEY: 'loopHabitTracker.pin',
  mode: 'unlock', first: '', fails: 0, until: 0, hiddenAt: 0,
  supported() { return !!(window.crypto && crypto.subtle); },
  _rec() { try { return JSON.parse(localStorage.getItem(this.KEY) || 'null'); } catch (e) { return null; } },
  enabled() { return !!this._rec(); },
  async _hash(pin, salt) {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin));
    return Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, '0')).join('');
  },
  async _set(pin) {
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(8))).map(x => x.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(this.KEY, JSON.stringify({ salt, h: await this._hash(pin, salt) }));
  },
  async _check(pin) { const r = this._rec(); return !!r && (await this._hash(pin, r.salt)) === r.h; },
  open(mode) {
    this.mode = mode; this.first = '';
    const t = { unlock: 'أدخل الرقم السري', set: 'اختر رقماً سرياً (4 إلى 6 أرقام)', disable: 'أدخل الرقم الحالي لإلغاء القفل' }[mode];
    UI.el('lockTitle').textContent = t; UI.el('lockMsg').textContent = '';
    UI.el('lockInput').value = '';
    UI.el('lockCancel').style.display = mode === 'unlock' ? 'none' : '';
    UI.el('lockForgot').style.display = mode === 'unlock' ? '' : 'none';
    UI.el('lockOverlay').classList.add('active');
    setTimeout(() => { try { UI.el('lockInput').focus(); } catch (e) {} }, 50);
  },
  close() { UI.el('lockOverlay').classList.remove('active'); UI.el('lockInput').value = ''; },
  async submit() {
    const inp = UI.el('lockInput'), msg = UI.el('lockMsg'), pin = inp.value.trim();
    if (!/^\d{4,6}$/.test(pin)) { msg.textContent = 'الرقم من 4 إلى 6 أرقام'; return; }
    if (Date.now() < this.until) { msg.textContent = 'محاولات كثيرة، انتظر نص دقيقة'; return; }
    if (this.mode === 'set') {
      if (!this.first) { this.first = pin; inp.value = ''; UI.el('lockTitle').textContent = 'أعد كتابة الرقم للتأكيد'; msg.textContent = ''; return; }
      if (pin !== this.first) { this.first = ''; inp.value = ''; UI.el('lockTitle').textContent = 'اختر رقماً سرياً (4 إلى 6 أرقام)'; msg.textContent = 'الرقمين ما متطابقين، ابدأ من جديد'; return; }
      await this._set(pin); this.close(); UI.toast('تم تفعيل القفل ✓', 'success'); UI.openSettings(); return;
    }
    if (await this._check(pin)) {
      this.fails = 0;
      if (this.mode === 'disable') { localStorage.removeItem(this.KEY); UI.toast('تم إلغاء القفل', 'info'); }
      this.close(); return;
    }
    inp.value = ''; this.fails++;
    if (this.fails >= 5) { this.fails = 0; this.until = Date.now() + 30000; msg.textContent = 'محاولات كثيرة، انتظر نص دقيقة'; }
    else msg.textContent = 'الرقم غلط';
  },
  // نسيت الرقم: يمسح بيانات هذا الجهاز ويرجّع آخر نسخة سحابية. بدون نسخة سحابية المسح نهائي
  async forgot() {
    const hasKey = typeof Sync !== 'undefined' && !!Sync.get().key;
    if (hasKey) {
      let cloud;
      try { cloud = await Sync.call('GET'); } catch (e) { UI.toast('لازم يكون عندك إنترنت عشان نرجّع النسخة السحابية', 'error'); return; }
      if (!cloud || !cloud.exists || !cloud.data || !Array.isArray(cloud.data.habits)) { UI.toast('ما لقينا نسخة سحابية بمفتاحك. ما مسحنا شي', 'error'); return; }
      if (!confirm('بنمسح بيانات هذا الجهاز ونرجّع آخر نسخة من السحابة. أي تغيير ما اتنسخ للسحابة بيضيع. متابعة؟')) return;
    } else {
      if (!confirm('ما عندك نسخة سحابية. نسيان الرقم معناه مسح كل عاداتك من هذا الجهاز نهائياً. متابعة؟')) return;
      if (!confirm('تأكيد أخير: كل البيانات بتتمسح ولا ترجع.')) return;
    }
    try { localStorage.removeItem(this.KEY); localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(BACKUP_KEY); } catch (e) {}
    State.habits = []; State.unlockedAchievements = new Set(); State.moods = {}; State.reviews = {};
    this.close();
    if (hasKey) await Sync.restore(true);
    else { Storage.saveNow(); UI.render(); UI.toast('تم المسح وفك القفل', 'info'); }
    UI.render();
  },
  // يقفل عند الفتح وعند الرجوع للتطبيق بعد دقيقة أو أكثر
  guard() {
    if (this.supported() && this.enabled()) this.open('unlock');
  },
  onVisibility() {
    if (document.hidden) { this.hiddenAt = Date.now(); return; }
    if (this.hiddenAt && Date.now() - this.hiddenAt >= 60000 && this.enabled() && this.mode !== 'set') this.guard();
    this.hiddenAt = 0;
  }
};

const UI = {
  el(id) { return document.getElementById(id); },
  // إصلاح: إزالة الاحتفال التلقائي من كل توست (كان كونفيتي يظهر عند كل حفظ،
  // ويتضاعف مع احتفال الإنجازات)
  toast(msg, type = 'info') {
    const container = this.el('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || icons.info}</div>
      <span class="toast-message">${escapeHtml(msg)}</span>
      <button type="button" class="toast-close" aria-label="إغلاق">✕</button>
    `;
    container.appendChild(toast);
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      toast.style.animation = 'slide-up-fade 0.3s reverse';
      setTimeout(() => toast.remove(), 300);
    });
    if (type === 'error') Feedback.haptic([30, 50, 30]);
    const duration = type === 'error' ? 4000 : 2500;
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.animation = 'slide-up-fade 0.3s reverse';
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  },
  // إلغاء إكمال عادة كمية: يرجع للجزئي السابق ويعرض «تراجع» لإعادة الإكمال
  quantCompleteToggle(habit, dateStr) {
    const wasDone = Habits.toggleQuantComplete(habit, dateStr);
    if (wasDone) {
      const v = Habits.getCompletion(habit, dateStr);
      const msg = typeof v === 'number' ? `رجعت الكمية إلى ${v} / ${habit.target}` : 'أُلغي الإكمال';
      this.toastWithAction(msg, 'تراجع', () => { Habits.toggleQuantComplete(habit, dateStr); this.render(); if (State.detailHabitId) this.openDetail(State.detailHabitId); }, 'info');
    }
  },
  toastWithAction(msg, actionLabel, actionCallback, type = 'info') {
    const container = this.el('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${type === 'success' ? '✓' : 'ℹ'}</div>
      <span class="toast-message">${escapeHtml(msg)}</span>
      <button class="toast-action">${escapeHtml(actionLabel)}</button>
    `;
    container.appendChild(toast);
    const actionBtn = toast.querySelector('.toast-action');
    actionBtn.addEventListener('click', () => {
      actionCallback();
      toast.style.animation = 'slide-up-fade 0.3s reverse';
      setTimeout(() => toast.remove(), 300);
    });
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.animation = 'slide-up-fade 0.3s reverse';
        setTimeout(() => toast.remove(), 300);
      }
    }, 5000);
  },
  showAchievement(title, description) {
    this.toast(`🏆 ${title}`, 'success');
    Feedback.showAchievement();
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification('🏆 إنجاز جديد!', { body: title + (description ? ' - ' + description : '') }); } catch(e) {}
    }
  },
  render() {
    this.renderHeader();
    this.renderFilters();
    this.renderView();
    this.tickTimers();
    this.stackWatch();
    Achievements.check(false);
  },
  // عند إنجاز عادة مرساة اليوم: ذكّر بالتابعة المنتظرة (يُقارن بلقطة سابقة، فلا يتكرر)
  _doneSnap: null,
  stackWatch() {
    const today = DateUtils.todayStr();
    const now = new Set(State.habits.filter(h => Habits.isDoneOn(h, today)).map(h => h.id));
    const prev = this._doneSnap;
    this._doneSnap = now;
    if (!prev) return;
    const msgs = [];
    now.forEach(id => {
      if (prev.has(id)) return;
      const h = Habits.getById(id); if (!h) return;
      Habits.dependentsOf(h).forEach(d => {
        if (!now.has(d.id) && Habits.isScheduled(d, new Date()) && !Habits.isPaused(d)) msgs.push(d.name + (d.tiny ? ' (ابدأ بـ ' + d.tiny + ')' : ''));
      });
    });
    if (msgs.length) {
      const text = 'بعدها: ' + msgs.join('، ');
      this.toast('🔗 ' + text, 'info');
      if ('Notification' in window && Notification.permission === 'granted' && document.hidden) Notifications.show('عاداتي برو 🔔', text);
    }
  },
  renderHeader() {
    this.el('greetingLabel').textContent = DateUtils.greeting();
    const stats = Habits.dailyStats();
    this.el('headerDate').textContent = DateUtils.formatArabic(new Date());
    if (State.habits.length === 0) this.el('greetingTitle').textContent = 'أضف عادتك الأولى';
    else if (stats.scheduled === 0) this.el('greetingTitle').textContent = 'يوم راحة، استمتع به';
    else if (stats.done === stats.scheduled) this.el('greetingTitle').textContent = 'أحسنت! أكملت كل عاداتك';
    else if (stats.percent >= 50) this.el('greetingTitle').textContent = 'تقدم رائع اليوم';
    else this.el('greetingTitle').textContent = 'عاداتك بانتظارك';
    this.el('statDone').textContent = stats.done;
    this.el('statPending').textContent = stats.pending;
    this.el('statBestStreak').textContent = Habits.bestStreakAcross().best;
    const circumference = 2 * Math.PI * 25;
    const offset = circumference - (stats.percent / 100) * circumference;
    this.el('progressRing').style.strokeDashoffset = offset;
    this.el('progressText').textContent = stats.percent + '%';
  },
  renderFilters() {
    const today = new Date();
    const todayStr = DateUtils.todayStr();
    const counts = { all: 0, today: 0, pending: 0, strong: 0, weak: 0 };
    State.habits.forEach(h => {
      if (Habits.isFrozen(h)) return; // المجمدة خارج العدادات
      counts.all++;
      const scheduled = Habits.isScheduled(h, today);
      const isDone = Habits.isDoneOn(h, todayStr);
      if (scheduled) counts.today++;
      if (scheduled && !isDone && Habits.dayState(h, todayStr) !== 'rest') counts.pending++;
      const strength = Habits.calculateStrength(h);
      if (strength >= 70) counts.strong++;
      if (strength < 40) counts.weak++;
    });
    this.el('countAll').textContent = counts.all;
    this.el('countToday').textContent = counts.today;
    this.el('countPending').textContent = counts.pending;
    this.el('countStrong').textContent = counts.strong;
    this.el('countWeak').textContent = counts.weak;
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === State.activeFilter);
    });
  },
  renderView() {
    const view = State.currentView;
    const filters = this.el('filters');
    const fab = this.el('fabBtn');
    const homeView = this.el('homeView');
    const otherView = this.el('otherView');
    if (view === 'home') {
      homeView.style.display = 'block';
      otherView.style.display = 'none';
      otherView.innerHTML = '';
      filters.style.display = 'flex';
      fab.style.display = 'flex';
      this.renderList();
    } else {
      homeView.style.display = 'none';
      otherView.style.display = 'block';
      filters.style.display = 'none';
      fab.style.display = 'none';
      if (view === 'focus') this.renderFocusView();
      else if (view === 'insights') this.renderInsightsView();
      else if (view === 'garden') this.renderGardenView();
      else if (view === 'achievements') this.renderAchievementsView();
    }
    document.querySelectorAll('.nav-item').forEach(n => {
      const isActive = n.dataset.view === view;
      n.classList.toggle('active', isActive);
      n.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  },
  MOODS: ['😞', '🙁', '😐', '🙂', '😄'],
  MOOD_LABELS: ['صعب', 'مو كويس', 'عادي', 'كويس', 'ممتاز'],
  renderMood() {
    const box = this.el('moodCard'); if (!box) return;
    if (State.habits.length === 0) { box.innerHTML = ''; return; }
    const cur = State.moods[DateUtils.todayStr()] || 0;
    box.innerHTML = `<div class="mood-card"><div class="mood-title">كيف مزاجك اليوم؟</div><div class="mood-row" role="radiogroup" aria-label="مزاج اليوم">${this.MOODS.map((e, i) => `<button type="button" class="mood-btn${cur === i + 1 ? ' on' : ''}" data-mood="${i + 1}" role="radio" aria-checked="${cur === i + 1}" aria-label="${this.MOOD_LABELS[i]}">${e}</button>`).join('')}</div></div>`;
  },
  setMood(v) {
    const t = DateUtils.todayStr();
    if (State.moods[t] === v) delete State.moods[t]; else State.moods[t] = v;
    Storage.save(); this.renderMood();
  },
  moodCardHtml() {
    const s = Analytics.moodStats();
    let body;
    if (s.total < 5) body = `<div class="insight-note">سجّل مزاجك كل يوم من الصفحة الرئيسية. بعد 5 أيام نوريك علاقته بإنجازك (سجّلت ${s.total}).</div>`;
    else {
      const row = (label, g) => g.n ? `<div class="mood-stat"><span>${label}</span><b>${g.pct}%</b><small>${g.n} يوم</small></div>` : '';
      body = row('أيام مزاجك كويس', s.good) + row('أيام عادي', s.mid) + row('أيام مزاجك صعب', s.low) + '<div class="insight-note">نسبة العادات المنجزة في اليوم حسب مزاجك. ارتباط استكشافي وقد لا يكون سببياً.</div>';
    }
    return `<div class="insight-card"><div class="insight-card-title">المزاج والإنجاز</div>${body}</div>`;
  },
  // المراجعة الأسبوعية: تُفتح الجمعة والسبت والأحد، وتُحفظ باسم تاريخ الجمعة
  reviewKey() {
    const d = new Date();
    const back = (d.getDay() + 2) % 7; // الجمعة = 5: عدد الأيام منذ آخر جمعة
    return { key: DateUtils.format(DateUtils.addDays(d, -back)), open: back <= 2 };
  },
  reviewCardHtml() {
    const { key, open } = this.reviewKey();
    const r = State.reviews[key];
    const past = Object.keys(State.reviews).filter(k => k !== key).sort().reverse().slice(0, 3);
    if (!open && !r && !past.length) return `<div class="insight-card"><div class="insight-card-title">المراجعة الأسبوعية</div><div class="insight-note">تفتح كل جمعة: ثلاثة أسئلة قصيرة تحوّل أرقام الأسبوع إلى قرار.</div></div>`;
    const qs = [['a', 'ما العادة الأسهل عليك هذا الأسبوع؟'], ['b', 'ما الذي عطّلك؟'], ['c', 'ما الذي تغيّره الأسبوع القادم؟']];
    const form = (open || r) ? qs.map(([k, q]) => `<label class="review-q">${q}<textarea class="review-input" data-rk="${k}" rows="2" maxlength="600">${escapeHtml((r && r[k]) || '')}</textarea></label>`).join('') : '<div class="insight-note">المراجعة تفتح الجمعة.</div>';
    const hist = past.map(k => { const x = State.reviews[k]; return `<div class="review-past"><b>${DateUtils.formatArabic(DateUtils.parse(k))}</b><div>${escapeHtml([x.a, x.b, x.c].filter(Boolean).join(' • '))}</div></div>`; }).join('');
    return `<div class="insight-card"><div class="insight-card-title">المراجعة الأسبوعية</div>${form}${hist ? '<div class="modal-label" style="margin-top:12px">السابقة</div>' + hist : ''}</div>`;
  },
  saveReview(k, text) {
    const { key } = this.reviewKey();
    const r = State.reviews[key] || { a: '', b: '', c: '' };
    r[k] = text.slice(0, 600);
    if (!r.a && !r.b && !r.c) delete State.reviews[key]; else State.reviews[key] = r;
    Storage.save();
  },
  renderList() {
    this.renderMood();
    const list = this.el('habitList');
    const listHeader = this.el('listHeader');
    const habits = Habits.getDisplayList();
    if (State.habits.length === 0) {
      listHeader.style.display = 'none';
      list.innerHTML = `<div class="empty-state"><div class="empty-illustration"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></div><div class="empty-title">ابدأ رحلتك</div><div class="empty-text">اضغط على زر + لإضافة عادتك الأولى. التغييرات الصغيرة يومياً تصنع فرقاً كبيراً.</div><button type="button" class="install-card-go" id="emptyPacks" style="margin-top:14px">أو ابدأ بحزمة جاهزة</button></div>`;
      return;
    }
    if (habits.length === 0) {
      listHeader.style.display = 'none';
      list.innerHTML = `<div class="empty-state"><div class="empty-illustration" style="background:linear-gradient(135deg, var(--text-3), var(--text-2));"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div><div class="empty-title">لا توجد عادات</div><div class="empty-text">لا توجد عادات مطابقة للفلتر الحالي.</div></div>`;
      this.renderFrozenSection(list);
      return;
    }
    listHeader.style.display = 'flex';
    // قوائم طويلة: أول 12 بطاقة فوراً والباقي على دفعات في الإطارات التالية (لا مهمة طويلة واحدة)
    const FIRST = 12, CHUNK = 12;
    this._listToken = (this._listToken || 0) + 1;
    const token = this._listToken;
    list.innerHTML = habits.slice(0, FIRST).map((h, i) => this.renderHabitCard(h, i)).join('');
    let next = FIRST;
    const more = () => {
      if (token !== this._listToken || next >= habits.length) return;
      list.insertAdjacentHTML('beforeend', habits.slice(next, next + CHUNK).map((h, i) => this.renderHabitCard(h, next + i)).join(''));
      next += CHUNK;
      requestAnimationFrame(more);
    };
    if (habits.length > FIRST) requestAnimationFrame(more);
    this.renderFrozenSection(list);
  },
  // قسم «المجمّدة»: عادات بلا أي تسجيل من 30+ يوم (حكم المجلس بند 11). الاسم يفتح التفاصيل والزر يرجعها.
  renderFrozenSection(listEl) {
    const old = document.getElementById('frozenSection'); if (old) old.remove();
    const frozen = State.habits.filter(h => Habits.isFrozen(h));
    if (!frozen.length) return;
    const rows = frozen.map(h => `<div class="frozen-row"><span class="frozen-row-name" data-action="open-detail" data-habit-id="${h.id}" role="button" tabindex="0">${escapeHtml(h.name)}</span><button type="button" class="frozen-revive" data-action="revive-frozen" data-habit-id="${h.id}">❄️ رجّعها</button></div>`).join('');
    listEl.insertAdjacentHTML('beforeend', `<div class="frozen-section" id="frozenSection"><div class="frozen-title">❄️ مجمّدة (${frozen.length})</div><div class="frozen-sub">عادات ما اتسجلت من 30 يوم أو أكثر — أيامها محايدة ولا تنقصك. سجّلها وترجع تلقائياً.</div>${rows}</div>`);
  },
  renderHabitCard(habit, index) {
    const streak = Habits.calculateStreak(habit);
    const strength = Habits.calculateStrength(habit);
    const strengthColor = strength >= 70 ? 'var(--green)' : strength >= 40 ? 'var(--orange)' : 'var(--red)';
    const streakClass = streak.current === 0 ? '' : streak.current >= 7 ? 'fire' : 'active';
    const today = new Date();
    let daysHtml = '';
    for (let i = 6; i >= 0; i--) {
      const date = DateUtils.addDays(today, -i);
      daysHtml += this.renderDayCell(habit, date);
    }
    const completedToday = Habits.isCompletedToday(habit);
    let cardClass = 'habit-card';
    if (completedToday) cardClass += ' completed-today';
    if (habit.hType === 'quant') cardClass += ' is-quant';
    if (habit.hType === 'negative') cardClass += ' negative';
    if (Habits.isPaused(habit)) cardClass += ' is-paused';
    let tagsHtml = '';
    if (habit.hType === 'quant') tagsHtml += `<span class="habit-tag quant">${habit.timer ? 'مؤقت' : (habit.qMode === 'atMost' ? 'حد أقصى' : 'كمية')}</span>`;
    if (Habits.isMulti(habit)) tagsHtml += `<span class="habit-tag multi">${habit.perDay > 1 ? habit.perDay + ' مرات' : 'أكثر من مرة'}</span>`;
    if (habit.hType === 'negative') tagsHtml += `<span class="habit-tag neg">سلبية</span>`;
    if (Habits.isPaused(habit)) tagsHtml += `<span class="habit-tag paused">⏸ موقوفة</span>`;
    { const an = Habits.anchorOf(habit); if (an) tagsHtml += `<span class="habit-tag after">⛓ بعد ${escapeHtml(an.name)}</span>`; }
    if (habit.stack) tagsHtml += `<span class="habit-tag stack">🔗 ${escapeHtml(habit.stack)}</span>`;
    let quantHtml = '';
    if (habit.hType === 'quant') {
      const todayStr = DateUtils.todayStr();
      const v = Habits.getCompletion(habit, todayStr);
      const value = typeof v === 'number' ? v : 0;
      const atMost = habit.qMode === 'atMost';
      const pct = Math.min(100, (value / habit.target) * 100);
      const over = atMost && value > habit.target;
      // على الأكثر: الحد الأقصى بدل الهدف، وتجاوزه يلوّن الشريط بالأحمر. على الأقل: يمكن تجاوز الهدف ويظهر ما فوقه
      const targetText = atMost ? `حد أقصى ${habit.target}` : habit.target;
      const pctText = atMost ? (over ? 'تجاوزت' : (typeof v === 'number' ? 'ضمن الحد' : '')) : (value > habit.target ? '+' + (value - habit.target) : Math.round(pct) + '%');
      quantHtml = `<div class="quant-progress">
        <div class="quant-progress-header">
          <span class="quant-progress-value">${value}<span style="color:var(--text-2); font-size:13px; font-weight:500;"> / ${targetText} ${escapeHtml(habit.unit || '')}</span></span>
          <span class="quant-progress-target">${pctText}</span>
        </div>
        <div class="quant-progress-bar"><div class="quant-progress-fill" style="width:${pct}%${over ? ';background:var(--danger)' : ''}"></div></div>
        <div class="quant-quick">
          ${Habits.quickAdds(habit).map(n => `<button type="button" class="chip" data-action="quant-add" data-delta="${n}" data-habit-id="${habit.id}">+${n}</button>`).join('')}
          <select class="quant-select" data-habit-id="${habit.id}" aria-label="سجّل كمية">
            <option value="">سجّل كمية…</option>
            ${Habits.quantOptions(habit).map(n => `<option value="${n}">${n} ${escapeHtml(habit.unit || '')}</option>`).join('')}
          </select>
        </div>
        ${this.timerHtml(habit)}
      </div>`;
    }
    return `<div class="${cardClass}" data-habit-id="${habit.id}" style="animation-delay:${index * 0.04}s; --habit-color:${safeColor(habit.color)}">
      <div class="habit-card-header" data-action="open-detail" data-habit-id="${habit.id}" role="button" tabindex="0" aria-label="تفاصيل ${escapeHtml(habit.name)}">
        <div class="habit-icon-circle"></div>
        <div class="habit-info">
          <div class="habit-name">${escapeHtml(habit.name)}</div>
          <div class="habit-meta">
            <span>${Habits.scheduleLabel(habit)}</span>
            <span class="habit-meta-dot"></span>
            <span>قوة ${strength}%</span>
            ${tagsHtml ? '<span class="habit-meta-dot"></span>' + tagsHtml : ''}
          </div>
        </div>
        <div class="streak-badge ${streakClass}"><span>🔥</span><span>${streak.current}</span></div>
      </div>
      ${quantHtml}
      ${this.multiRowHtml(habit)}
      ${this.checklistHtml(habit)}
      <div class="habit-strength">
        <div class="strength-track"><div class="strength-fill" style="width:${strength}%; background:${strengthColor};"></div></div>
        <div class="strength-percent">${strength}%</div>
      </div>
      <div class="day-grid">${daysHtml}</div>
    </div>`;
  },
  // وقت تسجيل بصيغة قصيرة. -1 = بلا وقت
  logTimeLabel(ts) {
    if (!(ts > 0)) return 'بلا وقت';
    return new Date(ts).toLocaleTimeString('ar', { hour: 'numeric', minute: '2-digit' });
  },
  // صف التسجيلات في بطاقة العادة المتعددة: تسجيلات اليوم + زر تسجيل + زر تراجع
  checklistHtml(habit) {
    if (!Habits.isChecklist(habit)) return '';
    const on = Habits.checkedIds(habit, DateUtils.todayStr());
    return `<div class="checklist-row">${habit.items.map(i => `<button type="button" class="chip check-item ${on.includes(i.id) ? 'on' : ''}" data-action="check-item" data-habit-id="${habit.id}" data-item-id="${i.id}" aria-pressed="${on.includes(i.id)}">${on.includes(i.id) ? '✓ ' : ''}${escapeHtml(i.name)}</button>`).join('')}</div>`;
  },
  multiRowHtml(habit) {
    if (!Habits.isMulti(habit)) return '';
    const today = DateUtils.todayStr();
    const n = Habits.logCount(habit, today);
    const entries = Habits.logEntries(habit, today);
    const chips = entries.map(t => `<span class="log-chip">${this.logTimeLabel(t)}</span>`).join('');
    const progress = habit.perDay > 1 ? `<span dir="ltr">${n} / ${habit.perDay}</span>` : String(n);
    return `<div class="multi-row">
      <div class="multi-count" aria-label="تسجيلات اليوم">${progress}<small>اليوم</small></div>
      <div class="log-chips">${chips || '<span class="log-empty">ما في تسجيل اليوم</span>'}</div>
      <button type="button" class="log-btn" data-action="log-undo" data-habit-id="${habit.id}" aria-label="إلغاء آخر تسجيل" ${n ? '' : 'disabled'}>↩</button>
      <button type="button" class="log-btn add" data-action="log-add" data-habit-id="${habit.id}" aria-label="تسجيل مرة جديدة">＋</button>
    </div>`;
  },
  // مؤقت العادة الكمية: زر بدء/إيقاف مع العدّاد الحي (يُحدَّث كل ثانية من tickTimers)
  timerHtml(habit) {
    if (!habit.timer) return '';
    const running = !!habit.timerStart;
    return `<div class="timer-row">
      <span class="timer-readout" data-habit-id="${habit.id}">${running ? this.timerText(habit) : 'المؤقت متوقف'}</span>
      <button type="button" class="timer-btn ${running ? 'running' : ''}" data-action="timer-toggle" data-habit-id="${habit.id}">${running ? '⏸ إيقاف وتسجيل' : '▶ ابدأ المؤقت'}</button>
    </div>`;
  },
  timerText(habit) {
    const sec = Math.max(0, Math.floor((Date.now() - habit.timerStart) / 1000));
    const p = n => String(n).padStart(2, '0');
    return `${p(Math.floor(sec / 3600))}:${p(Math.floor(sec / 60) % 60)}:${p(sec % 60)}`;
  },
  // عدّاد حي: يعمل فقط ما دام في عادة بمؤقت جارٍ
  tickTimers() {
    const running = State.habits.some(h => h.timer && h.timerStart);
    if (!running) { clearInterval(this._timerTick); this._timerTick = null; return; }
    if (this._timerTick) return;
    this._timerTick = setInterval(() => {
      document.querySelectorAll('.timer-readout').forEach(el => {
        const h = Habits.getById(el.dataset.habitId);
        if (h && h.timerStart) el.textContent = this.timerText(h);
      });
      if (!State.habits.some(h => h.timer && h.timerStart)) this.tickTimers();
    }, 1000);
  },
  renderDayCell(habit, date) {
    const dateStr = DateUtils.format(date);
    const status = Habits.getCompletion(habit, dateStr);
    const scheduled = Habits.isScheduled(habit, date);
    const isToday = DateUtils.isToday(date);
    const isFuture = date > new Date() && !isToday;
    let classes = 'day-cell';
    let quantMark = '';
    if (Habits.dayState(habit, dateStr) === 'before') {
      // قبل إنشاء العادة: خلية خامدة، لا حالة ولا تسجيل
      return `<div class="day-cell before" data-action="toggle-day" data-habit-id="${habit.id}" data-date="${dateStr}" role="button" tabindex="-1" aria-disabled="true" aria-label="${escapeHtml(habit.name)}، ${DateUtils.formatArabic(date)}، قبل إنشاء العادة">
      <div class="day-cell-label">${WEEKDAY_LABELS[date.getDay()]}</div>
      <div class="day-cell-num">${date.getDate()}</div>
    </div>`;
    }
    if (habit.hType === 'quant') {
      if (typeof status === 'number') {
        if (Habits.quantDone(habit, status)) classes += ' completed quant';
        else classes += habit.qMode === 'atMost' ? ' slipped quant-partial' : ' quant-partial';
        quantMark = `<span class="quant-mark">${status}</span>`;
      }
    } else {
      if (habit.hType === 'negative') {
        if (status === 'skipped') classes += ' skipped';
        else if (status === 'slipped') classes += ' slipped';
        else if (Habits.isDoneOn(habit, dateStr)) classes += ' completed';
      }
      else if (status === 'completed') classes += ' completed';
      else if (status === 'skipped') classes += ' skipped';
    }
    // عادة متعددة التسجيلات: عدّاد التسجيلات على الخلية، وجزئي لو لم يبلغ perDay
    if (Habits.isMulti(habit)) {
      const n = Habits.logCount(habit, dateStr);
      if (n > 0 && (n > 1 || habit.perDay > 1)) {
        quantMark = `<span class="quant-mark">${n}</span>`;
        classes += classes.includes(' completed') ? ' quant' : ' quant-partial';
      }
    }
    // إصلاح: يوم له سجل (مكتمل/متخطٍ) لا يُعلَّم "غير مجدول" مهما قال منطق النافذة
    if (!scheduled && status === null && !classes.includes(' completed')) classes += ' not-scheduled';
    if (isToday) classes += ' today';
    if (isFuture) classes += ' future';
    const stLabels = { done: 'مكتمل', rest: 'يوم راحة', pending: 'بانتظار الإكمال', missed: status === 'slipped' ? 'زلّة' : 'غير مكتمل' };
    const aria = `${habit.name}، ${DateUtils.formatArabic(date)}، ${stLabels[Habits.dayState(habit, dateStr)]}${habit.hType === 'quant' && typeof status === 'number' ? '، ' + status + (habit.qMode === 'atMost' ? ' من حد أقصى ' : ' من ') + habit.target : ''}${Habits.isMulti(habit) && Habits.logCount(habit, dateStr) ? '، ' + Habits.logCount(habit, dateStr) + ' تسجيل' : ''}`;
    // tabindex متحرك: خلية اليوم فقط في ترتيب Tab، والأسهم تنقل بين الأيام داخل البطاقة
    return `<div class="${classes}" data-action="toggle-day" data-habit-id="${habit.id}" data-date="${dateStr}" role="button" tabindex="${isToday ? 0 : -1}" aria-pressed="${Habits.isDoneOn(habit, dateStr)}" aria-label="${escapeHtml(aria)}">
      <div class="day-cell-label">${WEEKDAY_LABELS[date.getDay()]}</div>
      <div class="day-cell-num">${date.getDate()}</div>
      ${quantMark}
      <svg class="check-icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
    </div>`;
  },
  renderFocusView() {
    const today = new Date();
    const todayStr = DateUtils.todayStr();
    const scheduled = Habits.orderStacked(State.habits.filter(h => Habits.isScheduled(h, today) && !Habits.isFrozen(h)));
    const container = this.el('otherView');
    if (scheduled.length === 0) {
      container.innerHTML = `<div class="focus-view"><div class="focus-intro"><div class="focus-intro-title">يوم راحة</div><div class="focus-intro-sub">لا توجد عادات مجدولة اليوم</div></div></div>`;
      return;
    }
    // نفس قاعدة الرأس: المنتظر = مجدول ولم يُنجز وليس في يوم راحة
    const waiting = scheduled.filter(h => Habits.dayState(h, todayStr) === 'pending' || Habits.dayState(h, todayStr) === 'missed').length;
    const items = scheduled.map(h => {
      const status = Habits.getCompletion(h, todayStr);
      const isDone = Habits.isDoneOn(h, todayStr);
      const isRest = Habits.dayState(h, todayStr) === 'rest';
      let extra = '';
      if (h.hType === 'quant') {
        const v = typeof status === 'number' ? status : 0;
        extra = `<div class="focus-quant">
          <button class="focus-quant-btn" data-action="quant-dec" data-habit-id="${h.id}">−</button>
          <div class="focus-quant-value">${v} / ${h.qMode === 'atMost' ? 'حد أقصى ' : ''}${h.target} ${escapeHtml(h.unit || '')}</div>
          <button class="focus-quant-btn" data-action="quant-inc" data-habit-id="${h.id}">+</button>
        </div>${this.timerHtml(h)}`;
      }
      if (Habits.isMulti(h)) {
        const n = Habits.logCount(h, todayStr);
        extra = `<div class="focus-quant">
          <button class="focus-quant-btn" data-action="log-undo" data-habit-id="${h.id}" aria-label="إلغاء آخر تسجيل" ${n ? '' : 'disabled'}>−</button>
          <div class="focus-quant-value">${h.perDay > 1 ? `<span dir="ltr">${n} / ${h.perDay}</span>` : n + ' مرة'}</div>
          <button class="focus-quant-btn" data-action="log-add" data-habit-id="${h.id}" aria-label="تسجيل مرة جديدة">+</button>
        </div>`;
      }
      return `<div class="focus-item ${isDone ? 'done' : ''}${isRest ? ' rest' : ''}" style="--habit-color:${safeColor(h.color)}" data-habit-id="${h.id}">
        <div class="focus-checkbox" data-action="focus-toggle" data-habit-id="${h.id}" role="checkbox" tabindex="0" aria-checked="${isDone}" aria-label="${escapeHtml(h.name)}">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="focus-info">
          <div class="focus-name">${escapeHtml(h.name)}</div>
          <div class="focus-meta">${Habits.scheduleLabel(h)} • ${Habits.typeLabel(h)}${isRest ? ' • ⏭ يوم راحة' : ''}${Habits.anchorOf(h) ? ' • ⛓ بعد ' + escapeHtml(Habits.anchorOf(h).name) : ''}</div>
          ${(!isDone && h.tiny) ? `<div class="focus-tiny">ابدأ بالأصغر: ${escapeHtml(h.tiny)}</div>` : ''}
          ${(!isDone && Habits.nudgeText(h)) ? `<div class="focus-tiny nudge">${escapeHtml(Habits.nudgeText(h))}</div>` : ''}
          ${extra}
        </div>
      </div>`;
    }).join('');
    container.innerHTML = `<div class="focus-view">
      <div class="focus-intro">
        <div class="focus-intro-title">ركز على اليوم</div>
        <div class="focus-intro-sub">${waiting === 0 ? 'ما في شي بانتظارك اليوم' : waiting + ' عادة بانتظارك'}</div>
      </div>
      ${Habits.routines().map(r => `<button type="button" class="routine-start" data-routine="${r.root.id}">▶ ابدأ روتين «${escapeHtml(r.root.name)}» (${r.pending} ${r.pending === 1 ? 'خطوة' : 'خطوات'})</button>`).join('')}
      ${items}
    </div>`;
  },
  renderInsightsView() {
    const insights = Analytics.weeklyInsights();
    const top = Analytics.topHabits(5);
    const correlations = Analytics.correlations();
    const noTrend = insights.trend === null;
    const trendClass = noTrend ? 'same' : insights.trend > 0 ? 'up' : insights.trend < 0 ? 'down' : 'same';
    const trendArrow = insights.trend > 0 ? '↑' : insights.trend < 0 ? '↓' : '→';
    const bars = insights.days.map(d => {
      const height = Math.max(4, d.value * 1.0);
      const isPeak = d === insights.peakDay;
      return `<div class="insight-bar ${isPeak ? 'peak' : ''}" style="height:${height}%">
        <div class="insight-bar-value">${d.value}</div>
        <div class="insight-bar-label">${d.label}</div>
      </div>`;
    }).join('');
    const topRows = top.map((t, i) => {
      const colors = ['var(--yellow)', 'var(--text-3)', 'var(--orange)', 'var(--purple)', 'var(--blue)'];
      return `<div class="insight-row">
        <div class="insight-row-icon" style="background:${colors[i]}22; color:${colors[i]};">${i+1}</div>
        <div class="insight-row-info">
          <div class="insight-row-name">${escapeHtml(t.habit.name)}</div>
          <div class="insight-row-meta">قوة ${t.strength}% • أطول سلسلة ${t.streak.best}</div>
        </div>
        <div class="insight-row-value" style="color:var(--orange)">🔥 ${t.streak.current}</div>
      </div>`;
    }).join('');
    const corrRows = correlations.length === 0
      ? `<div style="text-align:center; color:var(--text-2); padding:20px; font-size:13px;">لا توجد بيانات كافية لتحليل الارتباطات. استخدم التطبيق لأسبوع آخر على الأقل.</div>`
      : correlations.map(c => {
          const pct = Math.round(Math.abs(c.value) * 100);
          const cls = c.value > 0.5 ? 'strong' : c.value > 0.3 ? 'medium' : 'weak';
          const sign = c.value > 0 ? '+' : '';
          return `<div class="correlation-row">
            <div class="corr-strength ${cls}">${sign}${pct}%</div>
            <div class="corr-info">عندما تُكمل <strong>${escapeHtml(c.a.name)}</strong>، تميل لإكمال <strong>${escapeHtml(c.b.name)}</strong> في نفس اليوم.</div>
          </div>`;
        }).join('');
    this.el('otherView').innerHTML = `<div class="insights-container">
      <div class="insight-card">
        <div class="insight-card-title">إنجاز هذا الأسبوع</div>
        <div class="insight-hero">
          <div class="insight-hero-number">${insights.thisPct}%</div>
          <div class="insight-hero-label">${insights.thisWeekDone} من ${insights.thisWeekTotal} عادة مكتملة</div>
          <div class="insight-hero-trend ${trendClass}">${noTrend ? 'أسبوعك الأول، ما في أسبوع سابق للمقارنة' : trendArrow + ' ' + Math.abs(insights.trend) + '% عن الأسبوع الماضي'}</div>
        </div>
      </div>
      <div class="insight-card">
        <div class="insight-card-title">الأسبوع حسب اليوم</div>
        <div class="insight-bars" style="margin-top:24px; margin-bottom:24px;">${bars}</div>
      </div>
      <div class="insight-card">
        <div class="insight-card-title">أفضل العادات</div>
        ${topRows || '<div style="text-align:center; color:var(--text-2); padding:20px;">لا توجد بيانات</div>'}
      </div>
      ${this.moodCardHtml()}
      ${this.reviewCardHtml()}
      <div class="insight-card">
        <div class="insight-card-title">روابط بين العادات</div>
        ${corrRows}
        <div style="font-size:11px; color:var(--text-2); margin-top:12px; line-height:1.5; padding:8px 10px; background:var(--card-2); border-radius:8px;">
          ℹ️ هذه الارتباطات استكشافية وقد لا تكون سببية. تحتاج لـ 10 أيام بيانات على الأقل لكل عادة.
        </div>
      </div>
    </div>`;
  },
  renderGardenView() {
    if (State.habits.length === 0) {
      this.el('otherView').innerHTML = `<div class="empty-state"><div class="empty-illustration" style="background:linear-gradient(135deg, var(--green), var(--mint));"><svg viewBox="0 0 24 24"><path d="M12 22V8M12 8c0-3 2-5 5-5s5 2 5 5-2 5-5 5h-5z"/></svg></div><div class="empty-title">حديقتك فارغة</div><div class="empty-text">أضف عادات لتنمو فيها الأشجار وتزدهر مع كل يوم إكمال.</div></div>`;
      return;
    }
    const trees = State.habits.map(h => {
      const streak = Habits.calculateStreak(h);
      const growth = Garden.growth(streak);
      const stage = Garden.getStage(growth);
      const svg = Garden.renderSVG(growth, h.color);
      return `<div class="garden-tree-card" data-action="open-detail" data-habit-id="${h.id}">
        <div class="garden-tree-header">
          <div class="garden-tree-name">${escapeHtml(h.name)}</div>
          <div class="garden-tree-stats">🔥 ${streak.current} يوم • ${stage.name}${Garden.isWilted(streak) ? ' (ذبلت شوية، سجّل عشان ترجع تكبر)' : ''}</div>
        </div>
        <div class="garden-svg-wrap">${svg}</div>
        <div class="garden-stage">${stage.name}</div>
      </div>`;
    }).join('');
    this.el('otherView').innerHTML = `<div class="garden-container">${trees}</div>`;
  },
  renderAchievementsView() {
    const all = Achievements.getAll();
    const unlocked = all.filter(a => a.unlocked).length;
    const cards = all.map(a => `
      <div class="achievement-card ${a.unlocked ? '' : 'locked'}">
        <div class="achievement-icon">${a.icon}</div>
        <div class="achievement-title">${a.title}</div>
        ${a.level ? `<span class="ach-level ach-level-${a.level}">${({ bronze: 'برونزي', silver: 'فضي', gold: 'ذهبي' })[a.level]}</span>` : ''}
        <div class="achievement-desc">${a.desc}</div>
        ${(!a.unlocked && a.metric) ? `<div class="ach-progress"><div class="ach-progress-fill" style="width:${Math.round(a.cur / a.goal * 100)}%"></div></div><div class="achievement-desc">${a.cur} / ${a.goal}</div>` : ''}
      </div>
    `).join('');
    // الهدف الجاي (حكم المجلس): أقرب إنجاز مقفول بنسبة تقدّمه — الجهد يتضاعف قرب هدف مرئي
    const next = all.filter(a => !a.unlocked && a.metric && a.cur > 0).sort((x, y) => (y.cur / y.goal) - (x.cur / x.goal))[0];
    const nextHtml = next ? `<div class="insight-card" style="padding:16px;"><div class="insight-card-title">الهدف الجاي</div><div style="font-weight:700">${next.icon} ${next.title}</div><div class="achievement-desc">${next.desc}: ${next.cur} / ${next.goal}</div><div class="ach-progress"><div class="ach-progress-fill" style="width:${Math.round(next.cur / next.goal * 100)}%"></div></div></div>` : '';
    this.el('otherView').innerHTML = `<div class="achievements-container">
      <div class="insight-card" style="text-align:center; padding:24px;">
        <div class="insight-hero-number" style="font-size:48px;">${unlocked}/${all.length}</div>
        <div class="insight-hero-label" style="margin-top:8px;">إنجازات مفتوحة</div>
      </div>
      ${nextHtml}
      <div class="achievements-grid">${cards}</div>
    </div>`;
  },
  // القيم الافتراضية لنموذج المحرر (مصدر واحد لكل الأماكن)
  defaultDraft() {
    return {
      name: '', color: COLORS[1].value, scheduleType: 'daily', weeklyDays: [0,1,2,3,4,5,6], frequency: 3,
      intervalDays: 2, monthDays: [1], hType: 'normal', target: 8, unit: '', stack: '', after: '', tiny: '', identity: '', reminders: [],
      multi: false, perDay: 1, qMode: 'atLeast', timer: false, startDate: '', itemsText: ''
    };
  },
  openEditor(habitId) {
    State.editingHabitId = habitId;
    if (habitId) {
      const h = Habits.getById(habitId);
      if (!h) return;
      this.el('editorTitle').textContent = 'تعديل العادة';
      this.el('deleteSection').style.display = 'block';
      State.formDraft = {
        name: h.name, color: h.color, scheduleType: h.schedule.type,
        weeklyDays: [...h.schedule.days], frequency: h.schedule.frequency,
        intervalDays: h.schedule.interval, monthDays: [...h.schedule.monthDays],
        hType: h.hType, target: h.target, unit: h.unit, stack: h.stack, after: h.after || '', tiny: h.tiny || '', identity: h.identity || '', reminders: [...h.reminders],
        multi: h.multi, perDay: h.perDay, qMode: h.qMode, timer: h.timer,
        startDate: DateUtils.format(new Date(h.createdAt)),
        itemsText: (h.items || []).map(i => i.name).join('\n')
      };
    } else {
      this.el('editorTitle').textContent = 'عادة جديدة';
      this.el('deleteSection').style.display = 'none';
      State.formDraft = this.defaultDraft();
      State.formDraft.unit = 'أكواب';
    }
    this.renderEditor();
    this.el('editorOverlay').classList.add('active');
    setTimeout(() => this.el('habitNameInput').focus(), 350);
  },
  applyTemplate(id) {
    const t = HABIT_TEMPLATES.find(x => x.id === id); if (!t) return;
    this.collectEditorFields();
    State.formDraft = { ...this.defaultDraft(), ...t.fields, reminders: [...(t.fields.reminders || [])] };
    this.renderEditor();
  },
  // قائمة عادات المرساة: كل عادة غير هذي، ولا عادة مرساتها هي هذي (نمنع الدائرة)
  renderAfterSelect() {
    const sel = this.el('afterSelect'); if (!sel) return;
    const me = State.editingHabitId;
    const opts = State.habits.filter(h => h.id !== me && h.after !== me);
    sel.innerHTML = '<option value="">بدون</option>' + opts.map(h => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('');
    sel.value = opts.some(h => h.id === State.formDraft.after) ? State.formDraft.after : '';
    State.formDraft.after = sel.value;
  },
  renderEditor() {
    this.el('habitNameInput').value = State.formDraft.name || '';
    this.el('stackInput').value = State.formDraft.stack || '';
    this.el('tinyInput').value = State.formDraft.tiny || '';
    this.el('identityInput').value = State.formDraft.identity || '';
    this.renderAfterSelect();
    this.el('targetValue').textContent = State.formDraft.target;
    // إصلاح: مزامنة وحدة القياس المعروضة بجانب الرقم
    this.el('targetUnit').textContent = State.formDraft.unit || '';
    this.el('templatesSection').style.display = State.editingHabitId ? 'none' : 'block';
    this.el('templatesList').innerHTML = HABIT_TEMPLATES.map(t => `<button type="button" class="chip" data-template="${t.id}">${t.icon} ${t.title}</button>`).join('');
    this.el('unitPresets').innerHTML = UNIT_PRESETS.map(u => `<button type="button" class="chip" data-unit-preset="${u}">${u}</button>`).join('');
    this.el('checklistInput').value = State.formDraft.itemsText || '';
    this.el('checklistOptions').style.display = State.formDraft.hType === 'normal' ? 'block' : 'none';
    this.el('startDateInput').max = DateUtils.todayStr();
    this.el('startDateInput').value = State.formDraft.startDate || '';
    const dd = State.formDraft;
    this.el('advancedOptions').open = !!(dd.startDate && State.editingHabitId) || !!(dd.after || dd.stack || dd.tiny || dd.identity);
    this.el('unitInput').value = State.formDraft.unit || '';
    this.el('colorGrid').innerHTML = COLORS.map(c => `<div class="color-swatch ${c.value === State.formDraft.color ? 'selected' : ''}" style="background:${c.value}" data-color="${c.value}"></div>`).join('');
    document.querySelectorAll('#habitTypeSegmented .segmented-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.htype === State.formDraft.hType);
    });
    this.el('quantOptions').style.display = State.formDraft.hType === 'quant' ? 'block' : 'none';
    document.querySelectorAll('#scheduleSegmented .segmented-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.type === State.formDraft.scheduleType);
    });
    this.el('weeklyOptions').style.display = State.formDraft.scheduleType === 'weekly' ? 'block' : 'none';
    this.el('frequencyOptions').style.display = State.formDraft.scheduleType === 'frequency' ? 'block' : 'none';
    this.el('weekdayGrid').innerHTML = WEEK_ORDER.map(idx => `<button class="weekday-btn ${State.formDraft.weeklyDays.includes(idx) ? 'selected' : ''}" data-day="${idx}">${WEEKDAY_FULL[idx].replace(/^ال/, '')}</button>`).join('');
    this.el('freqValue').textContent = State.formDraft.frequency;
    this.el('targetMinus').disabled = State.formDraft.target <= 1;
    const dr = State.formDraft;
    // تسجيلات متعددة: للعادة العادية فقط
    this.el('multiOptions').style.display = dr.hType === 'normal' ? 'block' : 'none';
    const mt = this.el('multiToggle'); mt.classList.toggle('on', !!dr.multi); mt.setAttribute('aria-checked', dr.multi ? 'true' : 'false');
    this.el('perDayOptions').style.display = (dr.hType === 'normal' && dr.multi) ? 'block' : 'none';
    this.el('perDayValue').textContent = dr.perDay;
    this.el('perDayMinus').disabled = dr.perDay <= 1;
    this.el('perDayPlus').disabled = dr.perDay >= 20;
    this.el('perDayHint').textContent = dr.perDay === 1
      ? 'مرة واحدة تكمل اليوم، والتسجيلات الزيادة تُحفظ بس. اليوم يُحسب مرة واحدة في السلسلة والإحصائيات.'
      : `اليوم يكتمل لما تسجّل ${dr.perDay} مرات. اليوم يُحسب مرة واحدة في السلسلة والإحصائيات.`;
    // كمية: على الأقل/على الأكثر والمؤقت
    document.querySelectorAll('#qModeSegmented .segmented-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.qmode === dr.qMode));
    this.el('timerRow').style.display = dr.qMode === 'atLeast' ? 'flex' : 'none';
    const tt = this.el('timerToggle'); tt.classList.toggle('on', !!dr.timer && dr.qMode === 'atLeast'); tt.setAttribute('aria-checked', (dr.timer && dr.qMode === 'atLeast') ? 'true' : 'false');
    this.el('targetLabel').textContent = dr.qMode === 'atMost' ? 'الحد الأقصى اليومي' : 'الهدف اليومي';
    // جداول جديدة
    this.el('intervalOptions').style.display = dr.scheduleType === 'interval' ? 'block' : 'none';
    this.el('intervalValue').textContent = dr.intervalDays;
    this.el('intervalMinus').disabled = dr.intervalDays <= 2;
    this.el('intervalPlus').disabled = dr.intervalDays >= 60;
    this.el('monthOptions').style.display = dr.scheduleType === 'monthdays' ? 'block' : 'none';
    let mg = '';
    for (let i = 1; i <= 31; i++) mg += `<button type="button" class="weekday-btn ${dr.monthDays.includes(i) ? 'selected' : ''}" data-mday="${i}">${i}</button>`;
    mg += `<button type="button" class="weekday-btn wide ${dr.monthDays.includes(32) ? 'selected' : ''}" data-mday="32">آخر يوم</button>`;
    this.el('monthGrid').innerHTML = mg;
    // تذكيرات متعددة
    this.el('reminderList').innerHTML = dr.reminders.map((t, i) => `<div class="reminder-item">
      <input type="time" class="text-input reminder-time" data-idx="${i}" value="${escapeHtml(t || '')}" aria-label="وقت التذكير ${i + 1}">
      <button type="button" class="reminder-remove" data-idx="${i}" aria-label="حذف التذكير ${i + 1}">✕</button>
    </div>`).join('');
    this.el('reminderAdd').disabled = dr.reminders.length >= 6;
  },
  closeEditor() { this.el('editorOverlay').classList.remove('active'); State.editingHabitId = null; Drafts.clearEditor(); },
  // يقرأ حقول النص الحالية داخل formDraft (لأن بعضها لا يُحدَّث إلا عند حدث change)
  collectEditorFields() {
    State.formDraft.name = this.el('habitNameInput').value;
    State.formDraft.unit = this.el('unitInput').value;
    State.formDraft.stack = this.el('stackInput').value;
    State.formDraft.tiny = this.el('tinyInput').value;
    State.formDraft.identity = this.el('identityInput').value;
    State.formDraft.after = this.el('afterSelect').value;
    State.formDraft.startDate = this.el('startDateInput').value || '';
    State.formDraft.itemsText = this.el('checklistInput').value;
    // أوقات التذكير الظاهرة (يجوز أن يكون بعضها فارغاً أثناء الكتابة)
    const rt = [...document.querySelectorAll('#reminderList .reminder-time')];
    if (rt.length === State.formDraft.reminders.length) State.formDraft.reminders = rt.map(i => i.value);
  },
  // بعد إعادة التحميل: لو كان محرر مفتوح بمسودة نفتحه بها
  restoreDrafts() {
    const d = Drafts.read();
    if (!d || !d.form) return;
    if (d.editingId && !Habits.getById(d.editingId)) { Drafts.clearEditor(); return; }
    State.editingHabitId = d.editingId || null;
    this.el('editorTitle').textContent = d.editingId ? 'تعديل العادة' : 'عادة جديدة';
    this.el('deleteSection').style.display = d.editingId ? 'block' : 'none';
    const form = { ...d.form };
    // مسودة من إصدار قديم: التذكير الواحد صار قائمة
    if (!Array.isArray(form.reminders)) form.reminders = form.reminder ? [form.reminder] : [];
    delete form.reminder;
    State.formDraft = { ...this.defaultDraft(), ...form };
    State.formDraft.color = safeColor(State.formDraft.color);
    this.renderEditor();
    this.el('editorOverlay').classList.add('active');
    this.toast('استرجعنا مسودة العادة اللي كنت تكتبها', 'info');
  },
  saveEditor() {
    const name = this.el('habitNameInput').value.trim();
    if (!name) { UI.toast('اكتب اسم العادة أولاً', 'error'); return; }
    State.formDraft.unit = this.el('unitInput').value.trim();
    State.formDraft.stack = this.el('stackInput').value.trim();
    this.collectEditorFields();
    State.formDraft.tiny = State.formDraft.tiny.trim();
    State.formDraft.identity = State.formDraft.identity.trim();
    State.formDraft.unit = this.el('unitInput').value.trim();
    State.formDraft.stack = this.el('stackInput').value.trim();
    // تذكيرات: الأوقات الصالحة فقط، بلا تكرار، مرتبة
    State.formDraft.reminders = [...new Set(State.formDraft.reminders.filter(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)))].sort();
    if (State.formDraft.scheduleType === 'monthdays' && State.formDraft.monthDays.length === 0) {
      UI.toast('اختر يوماً واحداً على الأقل من الشهر', 'error'); return;
    }
    // المؤقت يسجّل دقائق: لو الوحدة فارغة نكتبها
    if (State.formDraft.hType === 'quant' && State.formDraft.timer && State.formDraft.qMode === 'atLeast' && !State.formDraft.unit) State.formDraft.unit = 'دقيقة';
    // إصلاح: منع عادة "أيام محددة" بدون أي يوم
    if (State.formDraft.scheduleType === 'weekly' && State.formDraft.weeklyDays.length === 0) {
      UI.toast('اختر يوماً واحداً على الأقل', 'error'); return;
    }
    const old = State.editingHabitId ? Habits.getById(State.editingHabitId) : null;
    const lines = [...new Set(String(State.formDraft.itemsText || '').split('\n').map(x => x.trim()).filter(Boolean))].slice(0, 12);
    const items = State.formDraft.hType === 'normal' ? lines.map(n => { const o = old && (old.items || []).find(i => i.name === n); return { id: o ? o.id : generateId(), name: n }; }) : [];
    const draft = { ...State.formDraft, name, items };
    if (State.editingHabitId) {
      const oldType = (Habits.getById(State.editingHabitId) || {}).hType;
      Habits.update(State.editingHabitId, draft);
      UI.toast(oldType && draft.hType && oldType !== draft.hType ? 'تم تحديث العادة ✓ وحوّلنا سجلها القديم للنوع الجديد' : 'تم تحديث العادة ✓', 'success');
    } else {
      Habits.create(draft);
      const act = Habits.activeCount();
      UI.toast(act > 7 ? `تم إنشاء العادة ✓ عندك ${act} عادات نشطة. العادات الكثيرة تُهجَر، ركّز على الأهم أو أوقف بعضها مؤقتاً` : 'تم إنشاء العادة ✓', act > 7 ? 'info' : 'success');
    }
    Notifications.scheduleAll();
    this.closeEditor(); this.render();
    // الإذن يُطلب هنا (بعد ضغطة المستخدم على حفظ) وبس لو في تذكير
    if (draft.reminders.length && 'Notification' in window && Notification.permission === 'default') {
      Notifications.requestPermission().then(ok => {
        if (ok) Notifications.scheduleAll();
        else UI.toast('ما وصلنا إذن الإشعارات، التذكير ما حيشتغل لين تسمح به من إعدادات المتصفح', 'info');
      });
    }
  },
  // اختصارات الأيقونة (manifest shortcuts): ?view=focus يفتح التركيز، ?add=1 يفتح إضافة عادة
  handleLaunchParams() {
    try {
      const q = new URLSearchParams(location.search);
      const view = q.get('view');
      if (['focus', 'insights', 'garden', 'achievements'].includes(view)) {
        const b = document.querySelector('.nav-item[data-view="' + view + '"]'); if (b) b.click();
      }
      if (q.get('add') === '1') this.openEditor(null);
      if (view || q.get('add')) history.replaceState(null, '', location.pathname);
    } catch (e) {}
  },
  // بطاقة تثبيت صغيرة تظهر مرة واحدة (فقط لو التطبيق مفتوح من المتصفح مو مثبت)
  // تنبيه داخل التطبيق مرة في اليوم بعد الخامسة مساءً
  riskToast() {
    try {
      if (!Settings.data.riskAlert || new Date().getHours() < 17) return;
      const KEY = 'loopHabitTracker.riskShown', t = DateUtils.todayStr();
      if (localStorage.getItem(KEY) === t) return;
      const list = Habits.atRiskList(); if (!list.length) return;
      localStorage.setItem(KEY, t);
      this.toast(`سلسلتك في خطر اليوم: ${list.slice(0, 3).map(h => h.name).join('، ')}`, 'info');
    } catch (e) {}
  },
  // مشغّل الروتين: خطوة خطوة مع عدّاد لكل خطوة
  startRoutine(rootId) {
    const root = Habits.getById(rootId); if (!root) return;
    const ts = DateUtils.todayStr();
    const steps = Habits.routineChain(root).filter(s => !Habits.isDoneOn(s, ts)).map(s => s.id);
    if (!steps.length) { this.toast('الروتين مكتمل اليوم ✓', 'info'); return; }
    this._rt = { steps, i: 0, endAt: 0, total: steps.length, timer: null, buzzed: false };
    this.el('routineOverlay').classList.add('active');
    this.routineStep();
  },
  routineStep() {
    const rt = this._rt; if (!rt) return;
    clearInterval(rt.timer);
    const h = Habits.getById(rt.steps[rt.i]);
    if (!h) { this.routineNext(); return; }
    rt.endAt = Date.now() + Habits.stepMinutes(h) * 60000; rt.buzzed = false;
    this.el('rtCount').textContent = `الخطوة ${rt.i + 1} من ${rt.total}`;
    this.el('rtName').textContent = h.name;
    this.el('rtTiny').textContent = h.tiny ? `ابدأ بالأصغر: ${h.tiny}` : '';
    const tick = () => {
      const left = Math.max(0, Math.round((rt.endAt - Date.now()) / 1000));
      this.el('rtTime').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
      if (left === 0 && !rt.buzzed) { rt.buzzed = true; Feedback.haptic([60, 40, 60]); Feedback.playSound('complete'); this.toast('انتهى وقت الخطوة', 'info'); }
    };
    tick(); rt.timer = setInterval(tick, 1000);
  },
  routineNext() {
    const rt = this._rt; if (!rt) return;
    rt.i++;
    if (rt.i >= rt.steps.length) { this.closeRoutine(); this.toast('خلصت الروتين 🎉', 'success'); return; }
    this.routineStep();
  },
  routineDone() {
    const rt = this._rt; if (!rt) return;
    const h = Habits.getById(rt.steps[rt.i]);
    if (h && !Habits.isDoneOn(h, DateUtils.todayStr())) {
      if (h.hType === 'quant') this.quantCompleteToggle(h, DateUtils.todayStr());
      else if (Habits.isMulti(h)) Habits.addLog(h, DateUtils.todayStr());
      else Habits.toggle(h, DateUtils.todayStr());
      Feedback.haptic(15); Feedback.playSound('complete');
    }
    this.routineNext();
  },
  closeRoutine() {
    if (this._rt) clearInterval(this._rt.timer);
    this._rt = null;
    this.el('routineOverlay').classList.remove('active');
    this.render();
  },
  // تذكير خفيف: ما في نسخة خارج الجهاز (لا سحابة ولا تصدير آخر أسبوعين). مرة كل 3 أيام
  backupNudge() {
    try {
      if (!State.habits.length || (typeof Sync !== 'undefined' && Sync.get().key)) return;
      if (Date.now() - (Settings.data.lastExport || 0) < 14 * 864e5) return;
      const KEY = 'loopHabitTracker.backupNudge';
      if (Date.now() - Number(localStorage.getItem(KEY) || 0) < 3 * 864e5) return;
      localStorage.setItem(KEY, String(Date.now()));
      this.toast('بياناتك على هذا الجهاز بس. فعّل النسخ السحابي من الإعدادات عشان ما تضيع', 'info');
    } catch (e) {}
  },
  openPacks() {
    this.el('packsList').innerHTML = STARTER_PACKS.map(p => `<div class="settings-row" data-pack="${p.id}" role="button" tabindex="0" style="cursor:pointer">
      <div class="settings-row-left"><div class="settings-icon">${p.icon}</div><div><span class="settings-row-label">${escapeHtml(p.title)}</span><div class="field-hint">${p.habits.map(h => escapeHtml(h.name)).join(' ← ')}</div></div></div></div>`).join('');
    this.el('packsOverlay').classList.add('active');
  },
  closePacks() { this.el('packsOverlay').classList.remove('active'); },
  installHint() {
    const KEY = 'loopHabitTracker.installHint';
    try {
      if (localStorage.getItem(KEY) || Install.standalone()) return;
      const list = document.getElementById('habitList');
      if (!list || document.getElementById('installCard')) return;
      const card = document.createElement('div');
      card.id = 'installCard'; card.className = 'install-card'; card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'تثبيت التطبيق');
      const iosNote = Install.ios() ? ' وتذكيرات آيفون ما تشتغل إلا بعد التثبيت.' : '';
      card.innerHTML = `<div class="install-card-text"><strong>ثبّت التطبيق على جهازك</strong><span>${Install.steps()} بيشتغل بعدها بدون إنترنت.${iosNote}</span></div><div class="install-card-actions"><button type="button" class="install-card-go" id="installCardGo">تثبيت</button><button type="button" class="install-card-close" id="installCardClose">تمام</button></div>`;
      list.parentNode.insertBefore(card, list);
      document.getElementById('installCardClose').addEventListener('click', () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} card.remove(); });
      document.getElementById('installCardGo').addEventListener('click', () => Install.prompt());
    } catch (e) {}
  },
  // صف «تثبيت التطبيق» في الإعدادات: يظهر فقط لو التطبيق غير مثبّت
  renderInstall() {
    const row = this.el('installRow'); if (!row) return;
    row.style.display = Install.standalone() ? 'none' : '';
    const hint = this.el('installRowHint');
    if (hint) hint.textContent = Install._evt ? 'اضغط لتثبيت التطبيق على جهازك' : Install.steps();
  },
  openDetail(habitId) {
    const h = Habits.getById(habitId); if (!h) return;
    State.detailHabitId = habitId;
    this.el('detailName').textContent = h.name;
    this.el('detailHeroIcon').style.background = h.color;
    this.el('detailSchedule').textContent = 'التكرار: ' + Habits.scheduleLabel(h) + ' • ' + Habits.typeLabel(h);
    this.renderPauseBtn(h);
    this.renderPlan(h);
    { const ib = this.el('detailIcs'); if (ib) ib.style.display = (h.reminders && h.reminders.length) ? '' : 'none'; }
    const streak = Habits.calculateStreak(h);
    const strength = Habits.calculateStrength(h);
    this.el('statCurrent').textContent = streak.current;
    this.el('statBest').textContent = streak.best;
    this.el('statStrength').textContent = strength + '%';
    this.renderHeatmap(h);
    this.renderRecentDays(h);
    this.renderJournal(h);
    this.el('detailOverlay').classList.add('active');
  },
  renderPlan(h) {
    const el = this.el('detailPlan'); if (!el) return;
    const an = Habits.anchorOf(h);
    const deps = Habits.dependentsOf(h);
    const rows = [];
    if (h.identity) rows.push(`<div class="plan-identity">«${escapeHtml(h.identity)}»</div>`);
    if (h.stack || an) rows.push(`<div class="plan-row"><b>خطتي:</b> ${an ? 'بعد ما أنهي ' + escapeHtml(an.name) + '، ' : ''}سأفعل «${escapeHtml(h.name)}»${h.stack ? ' ' + escapeHtml(h.stack) : ''}</div>`);
    if (h.tiny) rows.push(`<div class="plan-row"><b>نسخة الدقيقتين:</b> ${escapeHtml(h.tiny)}</div>`);
    if (deps.length) rows.push(`<div class="plan-row"><b>تليها:</b> ${deps.map(d => escapeHtml(d.name)).join('، ')}</div>`);
    el.innerHTML = rows.join('');
    el.style.display = rows.length ? '' : 'none';
  },
  renderPauseBtn(h) {
    const b = this.el('detailPause'); if (!b) return;
    const frozen = Habits.isFrozen(h);
    const p = Habits.isManuallyPaused(h);
    b.textContent = frozen ? '❄️ إرجاع من التجميد' : (p ? '▶ استئناف العادة' : '⏸ إيقاف مؤقت');
    b.classList.toggle('on', p || frozen);
    const n = this.el('detailPauseNote');
    if (n) n.textContent = frozen ? 'مجمدة: ما اتسجلت من 30+ يوم. أيامها محايدة وما يصلها تذكير — سجّلها وترجع تلقائياً.' : (p ? 'موقوفة: أيامها لا تكسر السلسلة ولا تنقص القوة، وما تصلك تذكيرات.' : '');
  },
  togglePause(habitId) {
    const h = Habits.getById(habitId); if (!h) return;
    if (Habits.isFrozen(h)) { this.reviveFrozen(habitId); return; }
    if (Habits.isManuallyPaused(h)) { Habits.resume(h); this.toast('رجعت العادة ✓', 'success'); }
    else { Habits.pause(h); this.toast('تم الإيقاف المؤقت. سلسلتك محفوظة', 'success'); }
    Notifications.scheduleAll();
    if (State.detailHabitId) this.openDetail(habitId);
    this.render();
  },
  // إرجاع عادة مجمدة: تسجيل تخطٍّ صادق مختوم لليوم يكسر نافذة الـ30 يوماً فتخرج من التجميد فوراً.
  // تخطٍّ لا إكمال حتى لا يدّعي إنجاز يوم لم يحدث؛ وهو «تسجيل» بمعنى قراره (ترجع لو سجلت).
  reviveFrozen(habitId) {
    const h = Habits.getById(habitId); if (!h || !Habits.isFrozen(h)) return;
    Habits.setCompletion(h, DateUtils.todayStr(), 'skipped');
    if (Habits.isManuallyPaused(h)) Habits.resume(h);
    Feedback.haptic(15);
    this.toast(`رجعت «${h.name}» من التجميد ✓`, 'success');
    Notifications.scheduleAll();
    if (State.detailHabitId) this.openDetail(habitId);
    this.render();
  },
  closeDetail() { this.el('detailOverlay').classList.remove('active'); State.detailHabitId = null; this.render(); },
  renderHeatmap(habit) {
    const WEEKS = 13;
    const today = new Date();
    const todayDay = today.getDay();
    const startDate = DateUtils.addDays(today, -((WEEKS - 1) * 7 + todayDay));
    let monthLabelsHtml = '';
    let lastMonth = -1;
    for (let week = 0; week < WEEKS; week++) {
      const date = DateUtils.addDays(startDate, week * 7);
      const m = date.getMonth();
      if (m !== lastMonth) { monthLabelsHtml += `<span>${MONTHS_SHORT[m]}</span>`; lastMonth = m; }
      else { monthLabelsHtml += `<span></span>`; }
    }
    this.el('monthLabels').innerHTML = monthLabelsHtml;
    let html = '';
    for (let day = 0; day < 7; day++) {
      html += '<div class="heatmap-row">';
      for (let week = 0; week < WEEKS; week++) {
        const date = DateUtils.addDays(startDate, week * 7 + day);
        const dateStr = DateUtils.format(date);
        const isFuture = date > today && !DateUtils.isSameDay(date, today);
        const isScheduled = Habits.isScheduled(habit, date);
        const status = Habits.getCompletion(habit, dateStr);
        let cls = 'heatmap-cell';
        if (isFuture) cls += ' future';
        else if (Habits.dayState(habit, dateStr) === 'before') cls += ' level-0';
        else if (status === 'skipped') cls += ' skipped';
        else if (habit.hType === 'quant' && typeof status === 'number') {
          if (Habits.quantDone(habit, status)) cls += ' level-4';
          else if (habit.qMode === 'atMost') cls += ' slipped';
          else if (status >= habit.target * 0.5) cls += ' level-3';
          else cls += ' level-2';
        }
        else if (status === 'slipped') cls += ' slipped';
        else if (Habits.isDoneOn(habit, dateStr)) cls += ' level-4';
        else if (!isScheduled) cls += ' level-0';
        else cls += ' level-1';
        html += `<div class="${cls}" title="${dateStr}"></div>`;
      }
      html += '</div>';
    }
    const heatmap = this.el('heatmap');
    heatmap.innerHTML = html;
    heatmap.style.setProperty('--habit-color', habit.color);
    const legend = this.el('heatmapLegend');
    if (legend) {
      legend.querySelectorAll('.legend-mid').forEach(cell => { cell.style.background = habit.color; });
    }
  },
  renderRecentDays(habit) {
    const today = new Date();
    let html = '';
    for (let i = 0; i < 7; i++) {
      const date = DateUtils.addDays(today, -i);
      const dateStr = DateUtils.format(date);
      const status = Habits.getCompletion(habit, dateStr);
      const scheduled = Habits.isScheduled(habit, date);
      const dateLabel = i === 0 ? 'اليوم' : (i === 1 ? 'أمس' : DateUtils.formatArabic(date));
      let statusLabel = 'غير مجدول', statusClass = '';
      const isBefore = Habits.dayState(habit, dateStr) === 'before';
      if (isBefore) statusLabel = 'قبل إنشاء العادة';
      else if (scheduled) {
        if (habit.hType === 'quant') {
          if (typeof status === 'number') {
            statusLabel = `${status} / ${habit.qMode === 'atMost' ? 'حد أقصى ' : ''}${habit.target} ${escapeHtml(habit.unit || '')}`;
            if (Habits.quantDone(habit, status)) { statusLabel += ' ✓'; statusClass = 'completed'; }
            else if (habit.qMode === 'atMost') { statusLabel += ' (تجاوزت الحد)'; statusClass = 'slipped'; }
            else statusLabel += ' (جزئي)';
          } else if (status === 'skipped') {
            if (Habits._skipIsFree(habit, dateStr)) { statusLabel = '⏭ يوم راحة'; statusClass = 'skipped'; }
            else { statusLabel = '⏭ تخطّي (فوق الحد، يكسر السلسلة)'; statusClass = 'slipped'; }
          } else if (Habits.isPausedOn(habit, dateStr)) { statusLabel = Habits.isFrozen(habit) ? '❄️ مجمدة (محايد)' : '⏸ موقوفة (محايد)'; statusClass = 'skipped'; }
          else if (i === 0) statusLabel = 'بانتظار الإكمال';
          else statusLabel = '✗ غير مكتمل';
        } else if (Habits.isMulti(habit) && Habits.logCount(habit, dateStr) > 0 && status !== 'completed') {
          const n = Habits.logCount(habit, dateStr);
          statusLabel = `<span dir="ltr">${n} / ${habit.perDay}</span> (جزئي)`;
        } else if (status === 'completed') {
          statusLabel = '✓ مكتمل';
          if (Habits.isMulti(habit)) {
            const n = Habits.logCount(habit, dateStr);
            const times = Habits.logEntries(habit, dateStr).map(t => this.logTimeLabel(t)).join(' • ');
            statusLabel = `✓ مكتمل • ${n} ${n === 1 ? 'تسجيل' : 'تسجيلات'}${times ? ' (' + times + ')' : ''}`;
          }
          statusClass = 'completed';
        }
        else if (status === 'skipped') {
          if (Habits._skipIsFree(habit, dateStr)) { statusLabel = '⏭ يوم راحة'; statusClass = 'skipped'; }
          else { statusLabel = '⏭ تخطّي (فوق الحد، يكسر السلسلة)'; statusClass = 'slipped'; }
        }
        else if (habit.hType === 'negative' && status === 'slipped') { statusLabel = '✗ زلّة'; statusClass = 'slipped'; }
        else if (Habits.isPausedOn(habit, dateStr)) { statusLabel = Habits.isFrozen(habit) ? '❄️ مجمدة (محايد)' : '⏸ موقوفة (محايد)'; statusClass = 'skipped'; }
        else if (i === 0) statusLabel = 'بانتظار الإكمال';
        else if (habit.hType === 'negative') statusLabel = 'لم يُسجَّل';
        else statusLabel = '✗ غير مكتمل';
      }
      // إصلاح: تفعيل زر ✓ للعادات الكمية أيضًا
      const completeActive = (status !== 'skipped' && Habits.isDoneOn(habit, dateStr)) ? 'active complete' : '';
      const skipActive = status === 'skipped' ? 'active skip' : '';
      html += `<div class="recent-day-row${isBefore ? ' before' : ''}">
        <div class="recent-day-info">
          <div class="recent-day-date">${dateLabel}</div>
          <div class="recent-day-status ${statusClass}">${statusLabel}</div>
        </div>
        <div class="recent-day-actions"${isBefore ? ' hidden' : ''}>
          ${Habits.isMulti(habit)
            ? `<button class="action-pill" data-action="log-undo" data-habit-id="${habit.id}" data-date="${dateStr}" aria-label="إلغاء آخر تسجيل" ${Habits.logCount(habit, dateStr) ? '' : 'disabled'}>↩</button>
          <button class="action-pill ${completeActive}" data-action="log-add" data-habit-id="${habit.id}" data-date="${dateStr}" aria-label="تسجيل مرة جديدة">＋</button>`
            : `<button class="action-pill ${completeActive}" data-action="set-status" data-habit-id="${habit.id}" data-date="${dateStr}" data-status="completed">✓</button>`}
          <button class="action-pill ${skipActive}" data-action="set-status" data-habit-id="${habit.id}" data-date="${dateStr}" data-status="skipped">⏭</button>
          ${habit.hType === 'negative' ? `<button class="action-pill ${status === 'slipped' ? 'active slip' : ''}" data-action="set-status" data-habit-id="${habit.id}" data-date="${dateStr}" data-status="slipped">✗</button>` : ''}
        </div>
      </div>`;
    }
    if (habit.hType === 'negative') html = '<div class="neg-note">عادة سلبية: ✓ = صمدت، ✗ = زلّة. اليوم بلا تسجيل لا يُحسب نجاحاً: السلسلة من الأيام اللي ضغطت فيها «صمدت» فقط. الضغط مرة ثانية على اليوم يلغي التسجيل.</div>' + html;
    this.el('recentDaysList').innerHTML = html;
  },
  renderJournal(habit) {
    const todayStr = DateUtils.todayStr();
    const todayEntry = habit.journals && habit.journals[todayStr] ? habit.journals[todayStr] : '';
    this.el('journalInput').value = todayEntry;
    const dates = habit.journals ? Object.keys(habit.journals).sort().reverse().filter(d => d !== todayStr).slice(0, 5) : [];
    if (dates.length === 0) { this.el('journalHistory').innerHTML = ''; return; }
    const historyHtml = dates.map(d => {
      const date = DateUtils.parse(d);
      const label = DateUtils.isToday(date) ? 'اليوم' : DateUtils.formatArabic(date);
      return `<div class="journal-entry">
        <div class="journal-entry-date">${label}</div>
        <div class="journal-entry-text">${escapeHtml(habit.journals[d])}</div>
      </div>`;
    }).join('');
    this.el('journalHistory').innerHTML = `<div class="modal-label" style="margin-top:14px;">سجل الملاحظات</div>${historyHtml}`;
  },
  saveJournal() {
    clearTimeout(this._journalTimer);
    if (!State.detailHabitId) return;
    const h = Habits.getById(State.detailHabitId);
    if (!h) return;
    const text = this.el('journalInput').value.trim();
    const todayStr = DateUtils.todayStr();
    if (!h.journals) h.journals = {};
    if (text) h.journals[todayStr] = text;
    else delete h.journals[todayStr];
    Storage.save();
  },
  openSettings() {
    this.el('statHabitsCount').textContent = State.habits.length;
    this.el('statTotalCompletions').textContent = Habits.totalCompletions().total;
    document.querySelectorAll('.theme-option').forEach(opt => {
      opt.classList.toggle('selected', opt.dataset.theme === Settings.data.theme);
    });
    this.el('soundToggle').classList.toggle('on', Settings.data.sound);
    this.el('hapticToggle').classList.toggle('on', Settings.data.haptic);
    this.el('riskToggle').classList.toggle('on', Settings.data.riskAlert);
    this.el('hideList').innerHTML = HIDE_OPTIONS.map(o => `<div class="settings-row"><span class="settings-row-label">${o.label}</span><button type="button" class="reminder-toggle ${Settings.data[o.key] ? 'on' : ''}" data-hide="${o.key}" role="switch" aria-checked="${!!Settings.data[o.key]}" aria-label="${o.label}"></button></div>`).join('');
    this.el('hapticHint').style.display = ('vibrate' in navigator) ? 'none' : '';
    this.el('lockRowHint').textContent = Lock.enabled() ? 'مفعّل. اضغط لإلغائه' : 'يحمي من الفضول العابر، مو تشفير للبيانات';
    this.el('settingsOverlay').classList.add('active');
  },
  closeSettings() { this.el('settingsOverlay').classList.remove('active'); },
  showActionSheet(habitId, dateStr) {
    State.pendingDayAction = { habitId, dateStr };
    const h = Habits.getById(habitId); if (!h) return;
    const status = Habits.getCompletion(h, dateStr);
    const doneQ = h.hType === 'quant' && Habits.quantDone(h, status);
    this.el('actionComplete').textContent = Habits.isMulti(h)
      ? (Habits.logCount(h, dateStr) ? '↩ إلغاء آخر تسجيل' : '＋ تسجيل')
      : ((status === 'completed' || doneQ) ? '✓ مكتمل (إلغاء)' : '✓ إكمال');
    const left = Habits.restLeft(h, dateStr);
    this.el('actionSkip').textContent = status === 'skipped' ? '⏭ يوم راحة (إلغاء)' : (left > 0 ? `⏭ يوم راحة (بقي لك ${left === 2 ? 'يومان' : 'يوم'} مجاني)` : '⏭ تخطي اليوم (انتهت أيام الراحة المجانية، يُحسب فائتاً)');
    const pb = this.el('actionPause'); if (pb) pb.textContent = Habits.isPaused(h) ? '▶ استئناف العادة' : '⏸ إيقاف العادة مؤقتاً';
    const sl = this.el('actionSlip'); if (sl) { sl.style.display = h.hType === 'negative' ? '' : 'none'; sl.textContent = status === 'slipped' ? '✗ زلّة (إلغاء)' : '✗ سجّل زلّة'; }
    this.el('dayActionSheet').classList.add('active');
  },
  hideActionSheet() { this.el('dayActionSheet').classList.remove('active'); State.pendingDayAction = null; },
  showSortMenu() {
    const labels = { streak: 'حسب السلسلة', strength: 'حسب القوة', name: 'حسب الاسم', created: 'الأحدث' };
    this.el('sortLabel').textContent = labels[State.sortMode];
    document.querySelectorAll('.sort-option').forEach(opt => {
      opt.classList.toggle('selected', opt.dataset.sort === State.sortMode);
    });
    this.el('sortMenu').classList.add('active');
  },
  hideSortMenu() { this.el('sortMenu').classList.remove('active'); }
};


/* ============================================================
07 - الأحداث: ربط النقرات والضغط المطوّل ولوحة المفاتيح بالواجهة والمنطق
============================================================ */
const Events = {
  init() {
    this.on('click', '#fabBtn', () => UI.openEditor(null));
    this.on('click', '#settingsBtn', () => UI.openSettings());
    this.on('click', '#settingsClose', () => UI.closeSettings());
    this.on('click', '#exportRow', () => { Storage.exportJSON(); UI.toast('تم تصدير JSON ✓', 'success'); });
    this.on('click', '#exportCsvRow', () => { Storage.exportCSV(); UI.toast('تم تصدير CSV ✓', 'success'); });
    this.on('click', '#importRow', () => this.el('importFile').click());
    this.on('click', '#restoreLocalRow', () => {
      const bak = localStorage.getItem(BACKUP_KEY);
      if (!bak) { UI.toast('ما في نسخة احتياطية محلية', 'error'); return; }
      let n = 0, when = '';
      try { const p = JSON.parse(bak); n = (p.habits || []).length; } catch (err) { UI.toast('النسخة الاحتياطية تالفة', 'error'); return; }
      if (!confirm('استرجاع النسخة الاحتياطية المحلية (' + n + ' عادة)؟ بياناتك الحالية ستُحفظ مكانها كنسخة احتياطية.')) return;
      const cur = localStorage.getItem(STORAGE_KEY);
      try {
        localStorage.setItem(STORAGE_KEY, bak);
        if (cur !== null) localStorage.setItem(BACKUP_KEY, cur);
        Storage._locked = false; Storage.load(); Notifications.scheduleAll(); UI.render(); UI.closeSettings();
        UI.toast('تم استرجاع النسخة الاحتياطية ✓', 'success');
      } catch (err) { UI.toast('تعذّر الاسترجاع', 'error'); }
    });
    this.on('click', '#importLoopRow', () => this.el('importLoopFile').click());
    this.on('change', '#importFile', (e) => {
      const file = e.target.files[0]; if (!file) return;
      if (!confirm('الاستيراد سيستبدل كل بياناتك الحالية. سنحفظ نسخة احتياطية منها تلقائياً قبل الاستبدال. متابعة؟')) { e.target.value = ''; return; }
      Storage.importJSON(file, (ok) => {
        if (ok) { Notifications.scheduleAll(); UI.toast('تم الاستيراد بنجاح ✓ (بياناتك السابقة محفوظة كنسخة احتياطية)', 'success'); UI.render(); UI.closeSettings(); }
        else { UI.toast('فشل الاستيراد — تأكد من صحة الملف', 'error'); }
        e.target.value = '';
      });
    });
    this.on('change', '#importLoopFile', (e) => {
      const file = e.target.files; if (!file || !file.length) return;
      if (!confirm('سنضيف عادات الملف إلى عاداتك الحالية (لن نحذف شيئاً). سنحفظ نسخة احتياطية قبل الإضافة. متابعة؟')) { e.target.value = ''; return; }
      Storage.importLoopDB(file, (ok, count, extra) => {
        if (ok) { Notifications.scheduleAll(); UI.toast(`تم استيراد ${count} عادة ✓` + (extra ? ` (تخطينا ${extra} موجودة بنفس الاسم)` : ''), 'success'); UI.render(); UI.closeSettings(); }
        else if (extra === 'own') { UI.toast('هذا ملف تصدير «عاداتي برو» نفسه. استخدم «استيراد JSON» لاسترجاعه', 'error'); }
        else if (extra === 'dup') { UI.toast('كل عادات الملف موجودة عندك بنفس الأسماء، ما اتضاف شي', 'info'); }
        else { UI.toast('تعذّر الاستيراد — تأكد أن الملف JSON أو CSV مُصدَّر من تطبيق Loop', 'error'); }
        e.target.value = '';
      });
    });
    this.on('click', '.theme-option', (e) => {
      Settings.data.theme = e.target.closest('.theme-option').dataset.theme;
      Settings.save(); Settings.apply();
      document.querySelectorAll('.theme-option').forEach(o => o.classList.toggle('selected', o.dataset.theme === Settings.data.theme));
    });
    this.on('click', '#soundToggle', () => {
      Settings.data.sound = !Settings.data.sound;
      Settings.save();
      UI.el('soundToggle').classList.toggle('on', Settings.data.sound);
    });
    this.on('click', '#hapticToggle', () => {
      Settings.data.haptic = !Settings.data.haptic;
      Settings.save();
      UI.el('hapticToggle').classList.toggle('on', Settings.data.haptic);
      if (Settings.data.haptic) Feedback.haptic(30);
    });
    this.on('click', '[data-hide]', function () {
      const k = this.dataset.hide;
      Settings.data[k] = !Settings.data[k];
      Settings.save(); Settings.apply();
      this.classList.toggle('on', Settings.data[k]); this.setAttribute('aria-checked', String(!!Settings.data[k]));
    });
    // أزرار النسخ الثلاثة: تمرّ على صفوف المزامنة نفسها (مصدر واحد للمنطق). بلا مفتاح: النسخ يفعّل السحابة، والاسترجاع يطلب المفتاح
    // اختيار كمية من القائمة المنسدلة: يضبط قيمة اليوم على القيمة المختارة
    this.on('change', '.quant-select', function () {
      const habit = Habits.getById(this.dataset.habitId), n = Number(this.value);
      if (!habit || !isFinite(n) || n <= 0) return;
      const r = Habits.addQuant(habit, DateUtils.todayStr(), 0, n);
      if (r.justDone) { Feedback.haptic(15); Feedback.playSound('complete'); Feedback.celebrate(); }
      else if (habit.qMode === 'atMost' && r.value > habit.target) { Feedback.haptic(30); UI.toast('تجاوزت الحد الأقصى', 'error'); }
      else Feedback.haptic(8);
      UI.renderView(); UI.renderHeader();
    });
    this.on('click', '#qBackup', () => document.getElementById(Sync.get().key ? 'syncBackupRow' : 'syncEnableRow').click());
    this.on('click', '#qRestore', () => document.getElementById(Sync.get().key ? 'syncRestoreRow' : 'syncEnterRow').click());
    this.on('click', '#qLink', () => {
      if (!Sync.get().key) { UI.toast('فعّل النسخ السحابي أولاً (زر احفظ نسخة الآن)', 'info'); return; }
      document.getElementById('syncShareRow').click();
    });
    this.on('click', '#riskToggle', () => {
      Settings.data.riskAlert = !Settings.data.riskAlert;
      Settings.save();
      UI.el('riskToggle').classList.toggle('on', Settings.data.riskAlert);
      Notifications.scheduleAll();
    });
    this.on('click', '[data-routine]', function () { UI.startRoutine(this.dataset.routine); });
    this.on('click', '#rtDone', () => UI.routineDone());
    this.on('click', '#rtSkip', () => UI.routineNext());
    this.on('click', '#rtClose', () => UI.closeRoutine());
    this.on('click', '#lockRow', () => { if (!Lock.supported()) { UI.toast('القفل يحتاج متصفح أحدث', 'error'); return; } Lock.open(Lock.enabled() ? 'disable' : 'set'); });
    this.on('click', '#lockOk', () => Lock.submit());
    this.on('click', '#lockCancel', () => Lock.close());
    this.on('click', '#lockForgot', () => Lock.forgot());
    this.on('keydown', '#lockInput', (e) => { if (e.key === 'Enter') Lock.submit(); });
    this.on('click', '#packsRow', () => { UI.closeSettings(); UI.openPacks(); });
    this.on('click', '#emptyPacks', () => UI.openPacks());
    this.on('click', '#packsClose', () => UI.closePacks());
    this.on('click', '[data-pack]', function () {
      const n = Habits.addPack(this.dataset.pack);
      UI.closePacks(); UI.render(); Notifications.scheduleAll();
      UI.toast(n ? `تمت إضافة الحزمة (${n} عادات جديدة) ✓` : 'كل عادات الحزمة موجودة عندك', n ? 'success' : 'info');
    });
    this.on('click', '#editorCancel', () => UI.closeEditor());
    this.on('click', '#editorSave', () => UI.saveEditor());
    this.on('click', '#editorDelete', () => {
      if (State.editingHabitId && confirm('هل أنت متأكد من حذف هذه العادة؟ سيتم حفظها مؤقتاً ويمكنك التراجع خلال 5 ثوانٍ.')) {
        const deletedHabit = Habits.getById(State.editingHabitId);
        Habits.delete(State.editingHabitId);
        Notifications.scheduleAll();
        UI.closeEditor(); UI.render();
        UI.toastWithAction('تم حذف العادة', 'تراجع', () => {
          if (deletedHabit) {
            State.habits.push(deletedHabit);
            Habits._invalidateCache();
            Storage.save();
            Notifications.scheduleAll();
            UI.render();
            UI.toast('تم استرجاع العادة ✓', 'success');
          }
        });
      }
    });
    // المسودة: تُحفظ بعد كل تعديل داخل المحرر
    const editorOv = UI.el('editorOverlay');
    ['input', 'change', 'click'].forEach(t => editorOv.addEventListener(t, () => setTimeout(() => {
      if (editorOv.classList.contains('active')) { UI.collectEditorFields(); Drafts.saveEditor(); }
    }, 0)));
    // ملاحظة اليوم: حفظ تلقائي أثناء الكتابة
    this.on('input', '#journalInput', () => { clearTimeout(UI._journalTimer); UI._journalTimer = setTimeout(() => UI.saveJournal(), 400); });
    this.on('input', '#habitNameInput', (e) => { State.formDraft.name = e.target.value; });
    this.on('input', '#unitInput', (e) => { State.formDraft.unit = e.target.value; });
    this.on('input', '#stackInput', (e) => { State.formDraft.stack = e.target.value; });
    this.on('input', '#tinyInput', (e) => { State.formDraft.tiny = e.target.value; });
    this.on('input', '#identityInput', (e) => { State.formDraft.identity = e.target.value; });
    this.on('change', '#afterSelect', (e) => { State.formDraft.after = e.target.value; });
    this.on('change', '#reminderList .reminder-time', (e) => { State.formDraft.reminders[Number(e.target.dataset.idx)] = e.target.value; });
    this.on('click', '#reminderList .reminder-remove', (e) => { State.formDraft.reminders.splice(Number(e.target.dataset.idx), 1); UI.renderEditor(); });
    this.on('click', '#reminderAdd', () => { UI.collectEditorFields(); if (State.formDraft.reminders.length < 6) { State.formDraft.reminders.push('08:00'); UI.renderEditor(); } });
    this.on('click', '#multiToggle', () => { State.formDraft.multi = !State.formDraft.multi; UI.renderEditor(); });
    this.on('click', '#perDayMinus', () => { if (State.formDraft.perDay > 1) { State.formDraft.perDay--; UI.renderEditor(); } });
    this.on('click', '#perDayPlus', () => { if (State.formDraft.perDay < 20) { State.formDraft.perDay++; UI.renderEditor(); } });
    this.on('click', '#qModeSegmented .segmented-btn', (e) => { State.formDraft.qMode = e.target.dataset.qmode; if (State.formDraft.qMode === 'atMost') State.formDraft.timer = false; UI.renderEditor(); });
    this.on('click', '#timerToggle', () => {
      State.formDraft.timer = !State.formDraft.timer;
      // المؤقت يسجّل دقائق: نضبط الوحدة والهدف المعتاد لو بقيا على الافتراضي
      if (State.formDraft.timer) { UI.collectEditorFields(); if (!State.formDraft.unit || State.formDraft.unit === 'أكواب') State.formDraft.unit = 'دقيقة'; if (State.formDraft.target === 8) State.formDraft.target = 20; }
      UI.renderEditor();
    });
    this.on('click', '#intervalMinus', () => { if (State.formDraft.intervalDays > 2) { State.formDraft.intervalDays--; UI.renderEditor(); } });
    this.on('click', '#intervalPlus', () => { if (State.formDraft.intervalDays < 60) { State.formDraft.intervalDays++; UI.renderEditor(); } });
    this.on('click', '#monthGrid .weekday-btn', (e) => {
      const day = parseInt(e.target.dataset.mday, 10);
      const arr = State.formDraft.monthDays;
      const idx = arr.indexOf(day);
      if (idx >= 0) arr.splice(idx, 1); else arr.push(day);
      arr.sort((a, b) => a - b); UI.renderEditor();
    });
    this.on('click', '#colorGrid .color-swatch', (e) => { State.formDraft.color = e.target.dataset.color; UI.renderEditor(); });
    this.on('click', '#habitTypeSegmented .segmented-btn', (e) => { State.formDraft.hType = e.target.dataset.htype; UI.renderEditor(); });
    this.on('click', '#scheduleSegmented .segmented-btn', (e) => { State.formDraft.scheduleType = e.target.dataset.type; UI.renderEditor(); });
    this.on('click', '#weekdayGrid .weekday-btn', (e) => {
      const day = parseInt(e.target.dataset.day, 10);
      const arr = State.formDraft.weeklyDays;
      const idx = arr.indexOf(day);
      if (idx >= 0) arr.splice(idx, 1); else arr.push(day);
      arr.sort(); UI.renderEditor();
    });
    this.on('click', '#freqMinus', () => { if (State.formDraft.frequency > 1) { State.formDraft.frequency--; UI.renderEditor(); } });
    this.on('click', '#freqPlus', () => { if (State.formDraft.frequency < 7) { State.formDraft.frequency++; UI.renderEditor(); } });
    this.on('click', '#targetMinus', () => { if (State.formDraft.target > 1) { State.formDraft.target--; UI.renderEditor(); } });
    this.on('click', '#targetPlus', () => { if (State.formDraft.target < 999) { State.formDraft.target++; UI.renderEditor(); } });
    this.on('click', '#detailClose', () => { UI.saveJournal(); UI.closeDetail(); });
    this.on('click', '#detailEdit', () => {
      if (State.detailHabitId) {
        UI.saveJournal();
        UI.el('detailOverlay').classList.remove('active');
        const id = State.detailHabitId;
        State.detailHabitId = null;
        setTimeout(() => UI.openEditor(id), 200);
      }
    });
    this.on('click', '#shareStreakBtn', () => {
      if (State.detailHabitId) {
        UI.saveJournal();
        const h = Habits.getById(State.detailHabitId);
        ShareImage.share(h);
      }
    });
    this.on('click', '#actionComplete', () => this.handleAction('completed'));
    this.on('click', '#actionSkip', () => this.handleAction('skipped'));
    this.on('click', '#actionSlip', () => this.handleAction('slipped'));
    this.on('click', '#actionClear', () => this.handleAction(null));
    this.on('click', '#actionPause', () => { const p = State.pendingDayAction; UI.hideActionSheet(); if (p) UI.togglePause(p.habitId); });
    this.on('click', '#detailIcs', () => { const h = Habits.getById(State.detailHabitId); if (h && Ics.download(h)) UI.toast('حمّلنا ملف التقويم. افتحه لتضيف التذكير للتقويم', 'success'); });
    this.on('click', '#installRow', () => Install.prompt());
    this.on('click', '[data-mood]', function () { UI.setMood(Number(this.dataset.mood)); });
    this.on('input', '.review-input', function () { UI.saveReview(this.dataset.rk, this.value); });
    this.on('click', '#detailPause', () => { if (State.detailHabitId) UI.togglePause(State.detailHabitId); });
    this.on('click', '#actionCancel', () => UI.hideActionSheet());
    this.on('click', '.filter-chip', (e) => {
      State.activeFilter = e.target.closest('.filter-chip').dataset.filter;
      window.scrollTo(0, 0);
      UI.render();
    });
    this.on('click', '#sortBtn', () => UI.showSortMenu());
    this.on('click', '.sort-option', (e) => {
      State.sortMode = e.target.closest('.sort-option').dataset.sort;
      UI.hideSortMenu(); UI.render();
    });
    this.on('click', '.nav-item', (e) => {
      State.currentView = e.target.closest('.nav-item').dataset.view;
      UI.renderView();
      UI.renderHeader();
    });
    const list = UI.el('habitList');
    this.attachLongPress(list, '[data-action="toggle-day"]', (cell) => {
      UI.showActionSheet(cell.dataset.habitId, cell.dataset.date);
    });
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (overlay.id === 'detailOverlay') UI.saveJournal();
          overlay.classList.remove('active');
          if (overlay.id === 'detailOverlay') { State.detailHabitId = null; UI.render(); }
          else if (overlay.id === 'editorOverlay') { State.editingHabitId = null; Drafts.clearEditor(); }
        }
      });
    });
    document.addEventListener('click', (e) => {
      const menu = UI.el('sortMenu');
      if (menu.classList.contains('active') && !menu.contains(e.target) && !e.target.closest('#sortBtn')) UI.hideSortMenu();
      const sheet = UI.el('dayActionSheet');
      if (sheet.classList.contains('active') && !sheet.contains(e.target) && !e.target.closest('[data-action="toggle-day"]')) UI.hideActionSheet();
    }, true);
    // تفويض النقر الرئيسي
    document.addEventListener('click', (e) => {
      const reviveBtn = e.target.closest('[data-action="revive-frozen"]');
      if (reviveBtn) { UI.reviveFrozen(reviveBtn.dataset.habitId); return; }
      const dayCell = e.target.closest('[data-action="toggle-day"]');
      if (dayCell) {
        const habitId = dayCell.dataset.habitId;
        const dateStr = dayCell.dataset.date;
        const habit = Habits.getById(habitId); if (!habit) return;
        const date = DateUtils.parse(dateStr);
        if (date > new Date() && !DateUtils.isToday(date)) { UI.toast('لا يمكن تفعيل يوم مستقبلي', 'error'); return; }
        if (Habits.dayState(habit, dateStr) === 'before') { UI.toast('هذا اليوم قبل إنشاء العادة', 'error'); return; }
        if (habit.hType === 'quant') { if (Habits.tapQuant(habit, dateStr)) { Feedback.haptic(10); } UI.render(); return; }
        if (Habits.isMulti(habit)) {
          Habits.toggle(habit, dateStr);
          const n = Habits.logCount(habit, dateStr);
          Feedback.haptic(15); Feedback.playSound('complete');
          UI.toast(n === 1 ? 'تم التسجيل ✓' : `سُجّلت المرة ${n} ✓ (اضغط مطوّلاً للتراجع)`, 'success');
          UI.render();
          return;
        }
        Habits.toggle(habit, dateStr);
        const wasCompleted = Habits.isCompletedToday(habit) && DateUtils.isToday(date);
        if (wasCompleted) { Feedback.haptic(15); Feedback.playSound('complete'); }
        else { Feedback.haptic(8); Feedback.playSound('undo'); }
        UI.render();
        return;
      }
      const focusToggle = e.target.closest('[data-action="focus-toggle"]');
      if (focusToggle) {
        const habit = Habits.getById(focusToggle.dataset.habitId);
        if (habit && Habits.isMulti(habit) && Habits.isCompletedToday(habit)) {
          UI.toast('اليوم مكتمل. استخدم + لتسجيل مرة أخرى أو − للتراجع', 'info');
        } else if (habit) {
          if (habit.hType === 'quant') UI.quantCompleteToggle(habit, DateUtils.todayStr()); else Habits.toggle(habit, DateUtils.todayStr());
          const done = Habits.isCompletedToday(habit);
          if (done) { Feedback.haptic(15); Feedback.playSound('complete'); }
          else { Feedback.haptic(8); Feedback.playSound('undo'); }
          UI.renderView(); UI.renderHeader();
        }
        return;
      }
      const chk = e.target.closest('[data-action="check-item"]');
      if (chk) {
        const habit = Habits.getById(chk.dataset.habitId);
        const r = habit && Habits.toggleItem(habit, DateUtils.todayStr(), chk.dataset.itemId);
        if (r) {
          if (r.justDone) { Feedback.haptic(15); Feedback.playSound('complete'); Feedback.celebrate(); } else Feedback.haptic(8);
          UI.renderView(); UI.renderHeader();
        }
        return;
      }
      const quantAdd = e.target.closest('[data-action="quant-add"]');
      if (quantAdd) {
        const habit = Habits.getById(quantAdd.dataset.habitId);
        if (habit) {
          const todayStr = DateUtils.todayStr();
          let r;
          r = Habits.addQuant(habit, todayStr, Number(quantAdd.dataset.delta));
          if (r.justDone) { Feedback.haptic(15); Feedback.playSound('complete'); Feedback.celebrate(); }
          else if (habit.qMode === 'atMost' && r.value > habit.target) { Feedback.haptic(30); UI.toast('تجاوزت الحد الأقصى', 'error'); }
          else Feedback.haptic(8);
          UI.renderView(); UI.renderHeader();
        }
        return;
      }
      const tplBtn = e.target.closest('[data-template]');
      if (tplBtn) { UI.applyTemplate(tplBtn.dataset.template); return; }
      const unitBtn = e.target.closest('[data-unit-preset]');
      if (unitBtn) { UI.collectEditorFields(); State.formDraft.unit = unitBtn.dataset.unitPreset; UI.renderEditor(); return; }
      const quantInc = e.target.closest('[data-action="quant-inc"]');
      if (quantInc) {
        const habit = Habits.getById(quantInc.dataset.habitId);
        if (habit) {
          const todayStr = DateUtils.todayStr();
          const cur = Habits.getCompletion(habit, todayStr);
          const v = typeof cur === 'number' ? cur : 0;
          const wasDone = Habits.quantDone(habit, cur);
          Habits.setQuantValue(habit, todayStr, v + 1);
          if (habit.qMode === 'atMost') { if (v + 1 > habit.target) { Feedback.haptic(30); UI.toast('تجاوزت الحد الأقصى', 'error'); } else Feedback.haptic(8); }
          else if (!wasDone && v + 1 >= habit.target) { Feedback.haptic(15); Feedback.playSound('complete'); Feedback.celebrate(); }
          else { Feedback.haptic(8); }
          UI.renderView(); UI.renderHeader();
        }
        return;
      }
      const quantDec = e.target.closest('[data-action="quant-dec"]');
      if (quantDec) {
        const habit = Habits.getById(quantDec.dataset.habitId);
        if (habit) {
          const todayStr = DateUtils.todayStr();
          const cur = Habits.getCompletion(habit, todayStr);
          const v = typeof cur === 'number' ? cur : 0;
          // على الأكثر: النزول من 0 يمسح التسجيل (الصفر نفسه تسجيل ناجح)
          Habits.setQuantValue(habit, todayStr, (habit.qMode === 'atMost' && typeof cur === 'number' && v === 0) ? -1 : Math.max(0, v - 1));
          Feedback.haptic(8);
          UI.renderView(); UI.renderHeader();
        }
        return;
      }
      const logAdd = e.target.closest('[data-action="log-add"]');
      if (logAdd) {
        const habit = Habits.getById(logAdd.dataset.habitId);
        if (habit) {
          const dateStr = logAdd.dataset.date || DateUtils.todayStr();
          const before = Habits.logCount(habit, dateStr);
          if (Habits.addLog(habit, dateStr)) {
            Feedback.haptic(15); Feedback.playSound('complete');
            if (before < habit.perDay && Habits.logCount(habit, dateStr) >= habit.perDay && dateStr === DateUtils.todayStr()) Feedback.celebrate();
          }
          if (State.detailHabitId) UI.openDetail(habit.id); else { UI.renderView(); UI.renderHeader(); }
        }
        return;
      }
      const logUndo = e.target.closest('[data-action="log-undo"]');
      if (logUndo) {
        const habit = Habits.getById(logUndo.dataset.habitId);
        if (habit) {
          const dateStr = logUndo.dataset.date || DateUtils.todayStr();
          if (Habits.removeLog(habit, dateStr)) { Feedback.haptic(8); Feedback.playSound('undo'); }
          if (State.detailHabitId) UI.openDetail(habit.id); else { UI.renderView(); UI.renderHeader(); }
        }
        return;
      }
      const timerBtn = e.target.closest('[data-action="timer-toggle"]');
      if (timerBtn) {
        const habit = Habits.getById(timerBtn.dataset.habitId);
        if (habit) {
          const r = Habits.timerToggle(habit);
          Feedback.haptic(12);
          if (r && r.added === 0) UI.toast(`أقل من ${r.label}، ما انسجّل شي`, 'info');
          else if (r && r.added) UI.toast(`سُجّلت ${r.added} ${r.label} ✓`, 'success');
          UI.render();
        }
        return;
      }
      const detailTrigger = e.target.closest('[data-action="open-detail"]');
      if (detailTrigger) { UI.openDetail(detailTrigger.dataset.habitId); return; }
      const statusBtn = e.target.closest('[data-action="set-status"]');
      if (statusBtn) {
        const habitId = statusBtn.dataset.habitId;
        const dateStr = statusBtn.dataset.date;
        const newStatus = statusBtn.dataset.status;
        const habit = Habits.getById(habitId); if (!habit) return;
        const current = Habits.getCompletion(habit, dateStr);
        // إصلاح: العادات الكمية تُخزَّن رقمًا وليس نص 'completed'
        // (تخزين النص كان يكسر شرط الإكمال وحساب القوة والسلسلة)
        if (habit.hType === 'quant' && newStatus === 'completed') {
          UI.quantCompleteToggle(habit, dateStr);
        } else {
          Habits.setCompletion(habit, dateStr, current === newStatus ? null : newStatus);
        }
        Feedback.haptic(15);
        UI.openDetail(habitId);
        return;
      }
    });
    // لوحة المفاتيح: Enter/Space يفعّلان الأزرار المخصصة (بطاقة، خلية يوم، تركيز). الأسهم تتنقل بين أيام البطاقة
    document.addEventListener('keydown', (e) => {
      const t = e.target;
      if (!t || !t.matches || e.altKey || e.ctrlKey || e.metaKey) return;
      const custom = t.matches('[role="button"][data-action], .focus-checkbox[role="checkbox"], .settings-row[role="button"]');
      if (!custom) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const hid = t.dataset.habitId, dt = t.dataset.date, act = t.dataset.action;
        t.click();
        // الرسم يُعاد بعد النقر: نعيد التركيز لنفس العنصر
        const sel = `[data-action="${act}"][data-habit-id="${hid}"]` + (dt ? `[data-date="${dt}"]` : '');
        const again = document.querySelector(sel);
        if (again && !document.querySelector('.modal-overlay.active')) again.focus();
        return;
      }
      if (t.classList.contains('day-cell') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
        const grid = t.parentElement;
        const cells = [...grid.querySelectorAll('.day-cell')];
        const rtl = getComputedStyle(grid).direction === 'rtl';
        let i = cells.indexOf(t);
        if (e.key === 'Home') i = 0; else if (e.key === 'End') i = cells.length - 1;
        else i += ((e.key === 'ArrowLeft') !== rtl) ? -1 : 1;
        i = Math.max(0, Math.min(cells.length - 1, i));
        e.preventDefault();
        cells.forEach(c => c.setAttribute('tabindex', '-1'));
        cells[i].setAttribute('tabindex', '0'); cells[i].focus();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea')) return;
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') { e.preventDefault(); UI.openEditor(null); }
      if (e.key === 'Escape') {
        const anyOpen = document.querySelector('.modal-overlay.active');
        // إصلاح: حفظ الملاحظة قبل الإغلاق بـ Escape وإعادة ضبط الحالة
        if (UI.el('detailOverlay').classList.contains('active')) UI.saveJournal();
        document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
        State.detailHabitId = null; State.editingHabitId = null; Drafts.clearEditor();
        UI.hideSortMenu(); UI.hideActionSheet();
        if (anyOpen) UI.render();
      }
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) UI.render(); });
  },
  on(type, selector, handler) {
    document.addEventListener(type, (e) => {
      const el = e.target.closest(selector);
      if (el) handler.call(el, e);
    });
  },
  el(id) { return document.getElementById(id); },
  handleAction(status) {
    if (!State.pendingDayAction) return;
    const { habitId, dateStr } = State.pendingDayAction;
    const habit = Habits.getById(habitId); if (!habit) return;
    const date = DateUtils.parse(dateStr);
    if (date > new Date() && !DateUtils.isToday(date)) { UI.toast('لا يمكن تعديل يوم مستقبلي', 'error'); UI.hideActionSheet(); return; }
    if (Habits.dayState(habit, dateStr) === 'before') { UI.toast('هذا اليوم قبل إنشاء العادة', 'error'); UI.hideActionSheet(); return; }
    const current = Habits.getCompletion(habit, dateStr);
    // إصلاح: نفس حماية العادات الكمية في قائمة إجراءات اليوم
    if (Habits.isMulti(habit) && status === 'completed') {
      // العادة المتعددة: زر الإكمال في القائمة يتراجع عن آخر تسجيل، أو يسجّل لو لا يوجد
      if (Habits.logCount(habit, dateStr)) Habits.removeLog(habit, dateStr); else Habits.addLog(habit, dateStr);
    } else if (habit.hType === 'quant' && status === 'completed') {
      UI.quantCompleteToggle(habit, dateStr);
    } else {
      Habits.setCompletion(habit, dateStr, current === status ? null : status);
    }
    Feedback.haptic(15);
    if (status === 'skipped' && current !== 'skipped') {
      const left = Habits.restLeft(habit, dateStr);
      if (Habits.dayState(habit, dateStr) === 'rest') UI.toast(left > 0 ? `يوم راحة مخطط، سلسلتك محفوظة (بقي ${left === 2 ? 'يومان' : 'يوم'} مجاني)` : 'يوم راحة مخطط، سلسلتك محفوظة. ما بقي لك راحة مجانية هذا الأسبوع', 'info');
      else UI.toast('انتهت أيام الراحة المجانية (يومان كل 6 أيام)، فيُحسب اليوم فائتاً', 'info');
    }
    UI.hideActionSheet(); UI.render();
  },
  attachLongPress(container, selector, callback) {
    let timer = null, triggered = false, startX = 0, startY = 0;
    const start = (e) => {
      const target = e.target.closest(selector); if (!target) return;
      triggered = false;
      const touch = e.touches ? e.touches[0] : e;
      startX = touch.clientX; startY = touch.clientY;
      timer = setTimeout(() => {
        triggered = true;
        if (navigator.vibrate) { try { navigator.vibrate(20); } catch(err) {} }
        callback(target);
      }, 450);
    };
    const move = (e) => {
      if (!timer) return;
      const touch = e.touches ? e.touches[0] : e;
      if (Math.abs(touch.clientX - startX) > 10 || Math.abs(touch.clientY - startY) > 10) { clearTimeout(timer); timer = null; }
    };
    const end = (e) => {
      if (timer) { clearTimeout(timer); timer = null; }
      if (triggered) { e.preventDefault(); e.stopPropagation(); triggered = false; }
    };
    container.addEventListener('touchstart', start, { passive: true });
    container.addEventListener('touchmove', move, { passive: true });
    container.addEventListener('touchend', end);
    container.addEventListener('touchcancel', end);
    container.addEventListener('contextmenu', (e) => {
      const target = e.target.closest(selector);
      if (target) { e.preventDefault(); callback(target); }
    });
  }
};

// حفظ فوري عند إخفاء/إغلاق الصفحة (حماية من فقدان البيانات مع الحفظ المؤجل)

/* ============================================================
08 - الإقلاع: الحفظ عند الإغلاق، تغيّر اليوم، رسائل عامل الخدمة، تسجيل PWA
============================================================ */
// حفظ فوري عند الإخفاء/الإغلاق: نكتب ملاحظة الجورنال وحقول المحرر المفتوحين ثم نحفظ البيانات
function flushPending() {
  try {
    if (UI.el('detailOverlay').classList.contains('active')) UI.saveJournal();
    if (UI.el('editorOverlay').classList.contains('active')) { UI.collectEditorFields(); Drafts.saveEditor(); }
  } catch (e) {}
  Storage.saveNow();
}
window.addEventListener('beforeunload', flushPending);
window.addEventListener('pagehide', flushPending);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushPending(); });
// يكشف الأجزاء التي تحتاجها وحدة المزامنة (sync.js) فقط
(function(){ let day = DateUtils.todayStr(); const chk = () => { const n = DateUtils.todayStr(); if (n !== day) { day = n; try { UI.render(); Notifications.scheduleAll(); } catch (e) {} } }; setInterval(chk, 30000); document.addEventListener('visibilitychange', chk); })();
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (ev) => {
  if (ev.data && ev.data.type === 'push-resubscribe' && window.HabitsPush) { try { window.HabitsPush.sync().catch(() => {}); } catch (e) {} }
  if (ev.data && ev.data.type === 'sw-updated') UI.toast('تم تحديث التطبيق. أعد فتحه لتفعيل التحديث', 'info');
});
document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('offlineState'); if (!el) return;
  const upd = async () => { let ok = false; try { const r = await navigator.serviceWorker.getRegistration(); ok = !!(r && r.active) && !!(await caches.keys()).length; } catch (e) {} el.textContent = ok ? 'مُفعّل' : 'غير مفعّل'; };
  upd(); setTimeout(upd, 3000);
});
window.HabitsApp = { State, Storage, UI, Lock, Ics, Install, Notifications, Habits, Achievements, DateUtils, STORAGE_KEY, BACKUP_KEY, SCHEMA_VERSION };

/* DOMContentLoaded: التهيئة الأولى */
window.addEventListener('DOMContentLoaded', function() {
  const loadingEl = document.getElementById('app-loading');
  if (loadingEl) {
    loadingEl.style.opacity = '0';
    loadingEl.style.transition = 'opacity 0.3s ease';
    setTimeout(() => loadingEl.remove(), 300);
  }
  Settings.load();
  Settings.apply();
  Storage.load();
  Install.init();
  Events.init();
  (function(){ const hd=document.querySelector('.header'); if(!hd) return; const set=()=>document.documentElement.style.setProperty('--header-h', Math.ceil(hd.getBoundingClientRect().height)+8+'px'); set(); if (window.ResizeObserver) new ResizeObserver(set).observe(hd); window.addEventListener('resize', set); })();
  UI.render();
  UI.restoreDrafts();
  Notifications.scheduleAll();
  UI.installHint();
  UI.renderInstall();
  UI.handleLaunchParams();
  UI.riskToast();
  UI.backupNudge();
  Lock.guard();
  window.__booted = true;
  document.addEventListener('visibilitychange', () => Lock.onVisibility());
});
// حالات الضغط والاختيار للقراءة بالتقنيات المساعدة: تُحدَّث بعد كل نقرة
function syncAria() {
  document.querySelectorAll('.filter-chip, .segmented-btn, .theme-option, .weekday-btn, .color-swatch, .sort-option').forEach(el => {
    const on = el.classList.contains('active') || el.classList.contains('selected');
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  ['soundToggle', 'hapticToggle', 'riskToggle', 'multiToggle', 'timerToggle'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('aria-checked', el.classList.contains('on') ? 'true' : 'false');
  });
  document.querySelectorAll('.nav-item').forEach(el => {
    el.setAttribute('aria-selected', el.classList.contains('active') ? 'true' : 'false');
  });
}
document.addEventListener('click', () => setTimeout(syncAria, 0));
syncAria();

// تسجيل عامل الخدمة للعمل دون إنترنت (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  });
}

})();
