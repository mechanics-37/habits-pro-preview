/* عاداتي برو — مزامنة ونسخ احتياطي سحابي (Cloudflare Worker + D1) */
const { State, Storage, UI, Notifications, STORAGE_KEY, BACKUP_KEY, SCHEMA_VERSION } = window.HabitsApp;
const Sync = {
  URL: 'https://habits-pro-sync.mohamedawadnv.workers.dev/sync',
  KEY_STORE: 'loopHabitTracker.sync',
  _timer: null,
  get() { try { return JSON.parse(localStorage.getItem(this.KEY_STORE)) || {}; } catch (e) { return {}; } },
  set(o) { try { localStorage.setItem(this.KEY_STORE, JSON.stringify(o)); } catch (e) {} },
  newKey() {
    const b = new Uint8Array(24); crypto.getRandomValues(b);
    return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  },
  async call(method, body) {
    const s = this.get();
    if (!s.key) throw new Error('nokey');
    const r = await fetch(this.URL, {
      method,
      headers: Object.assign({ 'Authorization': 'Bearer ' + s.key }, body ? { 'Content-Type': 'application/json' } : {}),
      body: body || undefined
    });
    if (!r.ok) throw new Error('http' + r.status);
    return r.json();
  },
  payload() {
    return JSON.stringify({ habits: State.habits, unlockedAchievements: Array.from(State.unlockedAchievements), version: SCHEMA_VERSION, savedAt: Date.now() });
  },
  async backup(silent) {
    const s = this.get();
    if (!s.key) return;
    if (State.habits.length === 0 && !s.synced) { if (!silent) UI.toast('ما في عادات للنسخ', 'error'); return; }
    try {
      const j = await this.call('PUT', this.payload());
      this.set(Object.assign(s, { synced: true, last: j.updatedAt }));
      this.render();
      if (!silent) UI.toast('تم النسخ للسحابة ✓', 'success');
    } catch (e) { if (!silent) UI.toast('تعذّر النسخ — تأكد من الإنترنت', 'error'); }
  },
  async restore() {
    try {
      const j = await this.call('GET');
      if (!j.exists) { UI.toast('ما في نسخة بهذا المفتاح', 'error'); return; }
      if (!confirm('الاستعادة ستستبدل بياناتك الحالية. سنحفظ نسخة احتياطية منها أولاً. متابعة؟')) return;
      try { const prev = localStorage.getItem(STORAGE_KEY); if (prev !== null) localStorage.setItem(BACKUP_KEY, prev); } catch (e) {}
      const d = j.data;
      State.habits = d.habits.map(h => Storage.normalizeHabit(h));
      if (Array.isArray(d.unlockedAchievements)) State.unlockedAchievements = new Set(d.unlockedAchievements);
      Storage.saveNow();
      this.set(Object.assign(this.get(), { synced: true, last: j.updatedAt }));
      Notifications.scheduleAll(); UI.render(); this.render();
      UI.toast('تمت الاستعادة ✓', 'success');
    } catch (e) { UI.toast('تعذّرت الاستعادة — تأكد من المفتاح والإنترنت', 'error'); }
  },
  render() {
    const s = this.get();
    const k = document.getElementById('syncKeyShown');
    if (!k) return;
    k.textContent = s.key ? s.key : 'لا يوجد مفتاح';
    const l = document.getElementById('syncLast');
    l.textContent = s.last ? new Date(s.last).toLocaleString('ar') : '—';
  },
  init() {
    const $ = (id) => document.getElementById(id);
    if (!$('syncGenRow')) return;
    $('syncGenRow').addEventListener('click', () => {
      const s = this.get();
      if (s.key && !confirm('يوجد مفتاح حالياً. إنشاء مفتاح جديد يفصلك عن النسخة القديمة. متابعة؟')) return;
      this.set({ key: this.newKey() });
      this.render();
      UI.toast('تم إنشاء المفتاح. احفظه، تحتاجه في أجهزتك الأخرى', 'success');
    });
    $('syncEnterRow').addEventListener('click', () => {
      const v = (prompt('الصق مفتاح المزامنة (من جهازك الآخر)') || '').trim();
      if (!v) return;
      if (v.length < 24 || v.length > 200) { UI.toast('المفتاح غير صحيح', 'error'); return; }
      this.set({ key: v });
      this.render();
      UI.toast('تم حفظ المفتاح. اضغط «استعادة من السحابة»', 'success');
    });
    $('syncCopyRow').addEventListener('click', async () => {
      const s = this.get(); if (!s.key) return;
      try { await navigator.clipboard.writeText(s.key); UI.toast('تم نسخ المفتاح ✓', 'success'); }
      catch (e) { prompt('انسخ المفتاح:', s.key); }
    });
    $('syncBackupRow').addEventListener('click', () => { if (!this.get().key) { UI.toast('أنشئ مفتاحاً أولاً', 'error'); return; } this.backup(false); });
    $('syncRestoreRow').addEventListener('click', () => { if (!this.get().key) { UI.toast('أدخل المفتاح أولاً', 'error'); return; } this.restore(); });
    // نسخ تلقائي بعد أي حفظ، فقط بعد أول نسخ أو استعادة يدوية على هذا الجهاز
    const orig = Storage.saveNow.bind(Storage);
    Storage.saveNow = () => {
      orig();
      const s = this.get();
      if (s.key && s.synced) { clearTimeout(this._timer); this._timer = setTimeout(() => this.backup(true), 5000); }
    };
    this.render();
  }
};
document.addEventListener('DOMContentLoaded', () => setTimeout(() => Sync.init(), 0));
