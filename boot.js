/* حارس الفتح: لو الملفات ما تطابقت (نسخة قديمة مخزنة) أو التطبيق ما اشتغل، نمسح الكاش مرة ونعيد التحميل.
   لو استمر الخطأ نعرض رسالة واضحة. EXPECTED_BUILD يُرفع مع version.js عند كل نشر */
window.EXPECTED_BUILD = 'v39';
window.addEventListener('load', function () {
  setTimeout(function () {
    if (window.__booted && window.APP_BUILD === window.EXPECTED_BUILD) return;
    var K = 'habitsBootRecover';
    if (!sessionStorage.getItem(K)) {
      sessionStorage.setItem(K, '1');
      Promise.resolve().then(function () { return navigator.serviceWorker ? navigator.serviceWorker.getRegistrations() : []; })
        .then(function (r) { return Promise.all(r.map(function (x) { return x.unregister(); })); })
        .then(function () { return window.caches ? caches.keys() : []; })
        .then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); })
        .catch(function () {}).then(function () { location.reload(); });
      return;
    }
    var d = document.createElement('div');
    d.className = 'boot-fail';
    d.innerHTML = '<strong>التطبيق ما اشتغل صح</strong><span>بياناتك في الجهاز ما اتأثرت. جرّب إعادة التحميل.</span><button type="button">إعادة التحميل</button>';
    d.querySelector('button').addEventListener('click', function () { location.reload(); });
    document.body.appendChild(d);
  }, 2500);
});
