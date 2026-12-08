/* عاداتي برو — مزامنة ونسخ احتياطي سحابي (Cloudflare Worker + D1) */
const { State, Storage, UI, Notifications, STORAGE_KEY, BACKUP_KEY, SCHEMA_VERSION } = window.HabitsApp;
const _incomingKey = (() => {
  const m = location.hash.match(/^#sync=([A-Za-z0-9_\-]{24,200})$/);
  if (m) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} return m[1]; }
  return null;
})();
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
    return JSON.stringify({ habits: State.habits, unlockedAchievements: Array.from(State.unlockedAchievements), ...Storage.extras(), version: SCHEMA_VERSION, savedAt: Date.now() });
  },
  async backup(silent) {
    const s = this.get();
    if (!s.key) return;
    if (Storage._locked) return;
    if (State.habits.length === 0 && !s.synced) { if (!silent) UI.toast('ما في عادات للنسخ', 'error'); return; }
    try {
      // حماية: لو جهاز آخر كتب نسخة أحدث على السحابة، ما نكتب فوقها بدون سؤال
      const cur = await this.call('GET');
      if (cur && cur.exists && s.last && cur.updatedAt > s.last) {
        if (silent) { if (!this._warned) { this._warned = true; UI.toast('في نسخة أحدث على السحابة من جهاز آخر. اضغط «استعادة من السحابة» أولاً', 'error'); } return; }
        if (!confirm('في نسخة أحدث على السحابة من جهاز آخر. الكتابة فوقها ستضيّعها. كتابة فوقها؟')) return;
      }
      // حماية: ما نرفع حالة محلية فارغة فوق نسخة سحابية فيها عادات
      if (State.habits.length === 0 && cur && cur.exists && cur.data && Array.isArray(cur.data.habits) && cur.data.habits.length > 0) {
        if (silent) { if (!this._warnedEmpty) { this._warnedEmpty = true; UI.toast('بياناتك المحلية فاضية والسحابة فيها عادات. اضغط «استعادة من السحابة»', 'error'); } return; }
        if (!confirm('بياناتك المحلية فاضية والسحابة فيها عادات. الكتابة فوقها ستمسحها. كتابة فوقها؟')) return;
      }
      const j = await this.call('PUT', this.payload());
      this.set(Object.assign(s, { synced: true, last: j.updatedAt }));
      this.render();
      if (!silent) UI.toast('تم النسخ للسحابة ✓', 'success');
    } catch (e) { if (!silent) UI.toast('تعذّر النسخ — تأكد من الإنترنت', 'error'); }
  },
  async restore(skipConfirm) {
    try {
      const j = await this.call('GET');
      if (!j.exists) { UI.toast('ما في نسخة بهذا المفتاح', 'error'); return; }
      if (!skipConfirm && !confirm('الاستعادة ستستبدل بياناتك الحالية. سنحفظ نسخة احتياطية منها أولاً. متابعة؟')) return;
      try { const prev = localStorage.getItem(STORAGE_KEY); if (prev !== null) localStorage.setItem(BACKUP_KEY, prev); } catch (e) {}
      const d = j.data;
      State.habits = d.habits.map(h => Storage.normalizeHabit(h));
      if (Array.isArray(d.unlockedAchievements)) State.unlockedAchievements = new Set(d.unlockedAchievements);
      Storage.applyExtras(d);
      Storage.saveNow();
      this.set(Object.assign(this.get(), { synced: true, last: j.updatedAt }));
      Notifications.scheduleAll(); UI.render(); this.render();
      UI.toast('تمت الاستعادة ✓', 'success');
    } catch (e) { UI.toast('تعذّرت الاستعادة — تأكد من المفتاح والإنترنت', 'error'); }
  },
  link() {
    const s = this.get();
    return s.key ? location.origin + location.pathname + '#sync=' + s.key : '';
  },
  keyFrom(text) {
    const m = String(text || '').match(/#sync=([A-Za-z0-9_\-]{24,200})/) || String(text || '').trim().match(/^([A-Za-z0-9_\-]{24,200})$/);
    return m ? m[1] : null;
  },
  async adopt(key, auto) {
    const cur = this.get();
    if (cur.key && cur.key !== key && !confirm('يوجد مفتاح مختلف على هذا الجهاز. استبداله بالمفتاح الجديد؟')) return;
    this.set({ key });
    this.render();
    if (State.habits.length === 0) { await this.restore(true); }
    else UI.toast('تم حفظ المفتاح. اضغط «استعادة من السحابة» لجلب بياناتك', 'success');
  },
  render() {
    const s = this.get();
    const k = document.getElementById('syncKeyShown');
    if (!k) return;
    // المفتاح مخفي افتراضياً (إخفاء عرض فقط، التخزين المحلي نفسه ما اتغير)
    k.textContent = !s.key ? 'لا يوجد مفتاح' : (this._shown ? s.key : '••••••••••••' + s.key.slice(-4));
    const sh = document.getElementById('syncShowLabel'); if (sh) sh.textContent = this._shown ? 'إخفاء المفتاح' : 'إظهار المفتاح';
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
    $('syncShowRow').addEventListener('click', () => {
      if (!this.get().key) return;
      this._shown = !this._shown; clearTimeout(this._hideT);
      if (this._shown) this._hideT = setTimeout(() => { this._shown = false; this.render(); }, 15000);
      this.render();
    });
    $('syncSaveRow').addEventListener('click', () => {
      const s = this.get(); if (!s.key) { UI.toast('أنشئ مفتاحاً أولاً', 'error'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['مفتاح مزامنة عاداتي برو (لا تشاركه مع أحد)\n' + s.key + '\n'], { type: 'text/plain' }));
      a.download = 'habits-pro-sync-key.txt'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      UI.toast('تم حفظ المفتاح كملف. خزّنه في مكان آمن', 'success');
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
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this._timer) { clearTimeout(this._timer); this._timer = null; this.backup(true); }
    });
    window.addEventListener('online', () => { const s = this.get(); if (s.key && s.synced) this.backup(true); });
    $('syncShareRow').addEventListener('click', async () => {
      const u = this.link(); if (!u) { UI.toast('أنشئ مفتاحاً أولاً', 'error'); return; }
      try {
        if (navigator.share) { await navigator.share({ title: 'عاداتي برو', text: 'افتح الرابط على جهازك الآخر', url: u }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(u); UI.toast('تم نسخ رابط الإعداد ✓ — افتحه على الجهاز الآخر', 'success'); }
      catch (e) { prompt('انسخ الرابط:', u); }
    });
    $('syncQrRow').addEventListener('click', () => {
      const box = $('syncQrBox');
      if (box.style.display === 'block') { box.style.display = 'none'; box.innerHTML = ''; return; }
      const u = this.link(); if (!u) { UI.toast('أنشئ مفتاحاً أولاً', 'error'); return; }
      const q = qrcode(0, 'M'); q.addData(u); q.make();
      box.innerHTML = '<div style="background:#fff;padding:12px;border-radius:12px;display:inline-block;line-height:0">' + q.createSvgTag({ cellSize: 5, margin: 0, scalable: true }) + '</div><div style="margin-top:8px;font-size:12px;color:var(--text-2)">امسحه بكاميرا الجهاز الآخر</div>';
      box.querySelector('svg').style.cssText = 'width:200px;height:200px';
      box.style.display = 'block';
    });
    $('syncPasteRow').addEventListener('click', async () => {
      let txt = '';
      try { txt = await navigator.clipboard.readText(); } catch (e) { txt = prompt('الصق الرابط أو المفتاح هنا') || ''; }
      const k = this.keyFrom(txt);
      if (!k) { UI.toast('ما لقيت مفتاح في النص الملصوق', 'error'); return; }
      this.adopt(k);
    });
    this.render();
    if (_incomingKey) setTimeout(() => {
      // جهاز جديد فاضي بدون مفتاح: نربطه مباشرة. غير ذلك نسأل أولاً
      const fresh = !this.get().key && State.habits.length === 0;
      if (fresh || confirm('ربط هذا الجهاز بمفتاح المزامنة من الرابط؟')) this.adopt(_incomingKey);
    }, 600);
  }
};
window.HabitsSync = Sync;
document.addEventListener('DOMContentLoaded', () => setTimeout(() => Sync.init(), 0));
