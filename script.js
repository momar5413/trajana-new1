/* تراجانا نيو — التفاعلات / Trajana New — interactions */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ═══════ تبديل اللغة / Language switch ═══════ */
  var LANG_KEY = 'trajana:lang';
  var langBtn = document.getElementById('langBtn');
  var langLabel = document.getElementById('langLabel');
  var swappable = document.querySelectorAll('[data-en]');

  /* عنوان التبويب ووصف الصفحة بكل لغة */
  var META = {
    ar: {
      title: 'تراجانا نيو | منتزه ومطعم وقعدات عربية وصالة VIP — بصرى الشام',
      desc: 'تراجانا نيو في بصرى الشام: منتزه ومطعم وقعدات عربية وصالة VIP وحديقة طيور، حيث يلتقي التاريخ بالطبيعة.'
    },
    en: {
      title: 'Trajana New | Park, Restaurant, Arabic Majlis & VIP Hall — Bosra al-Sham',
      desc: 'Trajana New in Bosra al-Sham, Syria: a park, restaurant, Arabic majlis tents, VIP hall and bird garden — where history meets nature.'
    }
  };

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

    var meta = META[en ? 'en' : 'ar'];
    document.title = meta.title;
    var descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.desc);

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
      /* حمّل صور التبويب الذي فُتح للتوّ */
      loadPanelPhotos(document.querySelector('.panel.is-active'));
    });
  });

  /* ═══════════════════════════════════════════════════════
     صور الأصناف / Dish photos

     كل صنف يحمل data-img يشير إلى ملف في images/menu/.
     نحاول تحميله عند ظهور الصنف على الشاشة فقط:
       • نجح  → تحلّ الصورة محلّ الأيقونة
       • فشل  → تبقى الأيقونة، بلا صورة مكسورة وبلا رسالة خطأ
     أضف صورك إلى images/menu/ بالاسم نفسه وستظهر تلقائياً.
     ═══════════════════════════════════════════════════════ */
  function loadPhoto(host) {
    var src = host.getAttribute('data-img');
    var slot = host.matches('.m-item') ? host.querySelector('.m-thumb') : host;
    if (!src || !slot || host.dataset.imgTried) return;
    host.dataset.imgTried = '1';

    var probe = new Image();
    probe.onload = function () {
      var img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      slot.textContent = '';
      slot.appendChild(img);
      host.classList.add('has-photo');
    };
    probe.src = src;
  }

  /* نحمّل أصناف التبويب المفتوح فقط — لا الـ 142 كلها.
     لا نعتمد على IntersectionObserver حتى يعمل في كل الحالات. */
  function loadPanelPhotos(panel) {
    if (!panel) return;
    Array.prototype.forEach.call(panel.querySelectorAll('.m-item[data-img]'), loadPhoto);
  }

  loadPanelPhotos(document.querySelector('.panel.is-active'));
  Array.prototype.forEach.call(
    document.querySelectorAll('.landmark__art[data-img]'), loadPhoto);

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
