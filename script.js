/* تراجانا نيو — التفاعلات / Trajana New — interactions */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ═══════ تبديل اللغة / Language switch ═══════ */
  var LANG_KEY = 'trajana:lang';
  var langBtn = document.getElementById('langBtn');
  var langLabel = document.getElementById('langLabel');
  var swappable = document.querySelectorAll('[data-en]');

  /* خزّن النص العربي الأصلي مرة واحدة قبل أي تبديل */
  Array.prototype.forEach.call(swappable, function (el) {
    el.setAttribute('data-ar', el.textContent.trim());
  });

  function setLang(lang) {
    var en = lang === 'en';

    root.lang = en ? 'en' : 'ar';
    root.dir = en ? 'ltr' : 'rtl';

    Array.prototype.forEach.call(swappable, function (el) {
      /* textContent فقط — لا حقن HTML */
      el.textContent = en ? el.getAttribute('data-en') : el.getAttribute('data-ar');
    });

    if (langLabel) langLabel.textContent = en ? 'ع' : 'EN';
    if (langBtn) langBtn.setAttribute('aria-label', en ? 'التبديل إلى العربية' : 'Switch to English');

    setYear(en);

    try { localStorage.setItem(LANG_KEY, root.lang); } catch (e) { /* لا مشكلة */ }
  }

  function setYear(en) {
    var y = document.getElementById('year');
    if (!y) return;
    var n = new Date().getFullYear();
    y.textContent = en ? String(n) : n.toLocaleString('ar-EG', { useGrouping: false });
  }

  /* الافتراضي عربي دائماً — ما لم يختر الزائر غير ذلك سابقاً */
  var saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* لا مشكلة */ }
  setLang(saved === 'en' ? 'en' : 'ar');

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(root.lang === 'en' ? 'ar' : 'en');
    });
  }

  /* ═══════ الشريط العلوي: خلفية صلبة عند التمرير ═══════ */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    nav.classList.toggle('is-solid', window.scrollY > 60);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ═══════ قائمة الجوال ═══════ */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');

  burger.addEventListener('click', function () {
    var open = links.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });

  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      links.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* ═══════ تبويبات القائمة ═══════ */
  var tabs = document.querySelectorAll('.tab');
  var panels = document.querySelectorAll('.panel');

  Array.prototype.forEach.call(tabs, function (tab) {
    tab.addEventListener('click', function () {
      var cat = tab.dataset.cat;
      Array.prototype.forEach.call(tabs, function (t) {
        t.classList.toggle('is-active', t === tab);
      });
      Array.prototype.forEach.call(panels, function (p) {
        p.classList.toggle('is-active', p.dataset.cat === cat);
      });
    });
  });

  /* ═══════ ظهور تدريجي عند التمرير ═══════ */
  var items = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        setTimeout(function () { el.classList.add('is-in'); }, i * 90);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); });
  }
})();
