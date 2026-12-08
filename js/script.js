(function () {
  var root = document.documentElement;
  var languageButton = document.getElementById('language-toggle');
  var themeButton = document.getElementById('theme-toggle');
  var menuButton = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  function getLang() {
    return root.dataset.lang === 'en' ? 'en' : 'zh';
  }

  function updateThemeButton() {
    if (!themeButton) return;
    var isDark = root.dataset.theme === 'dark';
    var isChinese = getLang() !== 'en';
    var label = isChinese
      ? (isDark ? '切换到浅色模式' : '切换到深色模式')
      : (isDark ? 'Switch to light mode' : 'Switch to dark mode');

    themeButton.setAttribute('aria-label', label);
    themeButton.setAttribute('title', label);
    themeButton.setAttribute('aria-pressed', String(isDark));
  }

  function setTheme(theme, savePreference) {
    root.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    updateThemeButton();

    if (savePreference) {
      try {
        localStorage.setItem('siteTheme', root.dataset.theme);
      } catch (e) {
        // Ignore storage restrictions.
      }
    }
  }

  function applyLanguageToSubtree(scope) {
    var lang = getLang();
    scope.querySelectorAll('[data-zh][data-en]').forEach(function (el) {
      var val = lang === 'zh' ? el.dataset.zh : el.dataset.en;
      var attr = el.dataset.i18nAttr;
      if (attr) {
        el.setAttribute(attr, val);
      } else {
        el.textContent = val;
      }
    });
  }

  function setLanguage(language) {
    var lang = language === 'en' ? 'en' : 'zh';
    root.dataset.lang = lang;
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';

    applyLanguageToSubtree(document);

    if (document.body.dataset.titleZh && document.body.dataset.titleEn) {
      document.title = lang === 'zh' ? document.body.dataset.titleZh : document.body.dataset.titleEn;
    }

    if (languageButton) {
      languageButton.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }

    if (menuButton) {
      menuButton.setAttribute('aria-label', lang === 'zh' ? '打开导航菜单' : 'Open navigation menu');
    }

    updateThemeButton();
    document.dispatchEvent(new CustomEvent('site:langchange', { detail: { lang: lang } }));

    try {
      localStorage.setItem('siteLanguage', lang);
    } catch (e) {
      // Ignore storage restrictions.
    }
  }

  /* ------------------------------------------------------------------------
     Init Language & Theme (follows OS prefers-color-scheme by default)
     ------------------------------------------------------------------------ */
  var initialLanguage = 'zh';
  try {
    if (localStorage.getItem('siteLanguage') === 'en') {
      initialLanguage = 'en';
    }
  } catch (e) {
    initialLanguage = 'zh';
  }
  setLanguage(initialLanguage);

  if (languageButton) {
    languageButton.addEventListener('click', function () {
      setLanguage(getLang() === 'zh' ? 'en' : 'zh');
    });
  }

  setTheme(root.dataset.theme, false);

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  // Follow system theme automatically if user hasn't explicitly chosen one
  if (window.matchMedia) {
    var darkMedia = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemTheme = function (event) {
      try {
        var saved = localStorage.getItem('siteTheme');
        if (saved === 'dark' || saved === 'light') return;
      } catch (e) {
        // Ignore
      }
      setTheme(event.matches ? 'dark' : 'light', false);
    };
    if (darkMedia.addEventListener) {
      darkMedia.addEventListener('change', onSystemTheme);
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Nav
     ------------------------------------------------------------------------ */
  function closeMenu() {
    if (!menuButton || !mobileNav) return;
    menuButton.classList.remove('active');
    mobileNav.classList.remove('active');
    menuButton.setAttribute('aria-expanded', 'false');
  }

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('active');
      menuButton.classList.toggle('active', isOpen);
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  /* ------------------------------------------------------------------------
     Copy Email Micro-interaction
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    var email = btn.dataset.copyEmail || 'qinzuorui@outlook.com';
    var timer = null;

    btn.addEventListener('click', function () {
      var done = function () {
        btn.classList.add('copied');
        var labelEl = btn.querySelector('[data-copy-label]');
        if (labelEl) {
          labelEl.textContent = getLang() === 'zh' ? '已复制邮箱 ✓' : 'Email copied ✓';
        }
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('copied');
          if (labelEl) {
            labelEl.textContent = getLang() === 'zh' ? labelEl.dataset.zh : labelEl.dataset.en;
          }
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(function () {
          window.location.href = 'mailto:' + email;
        });
      } else {
        window.location.href = 'mailto:' + email;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Interactive Pipeline SVG Inspector (Projects Page)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-lab-pipeline]').forEach(function (lab) {
    var nodes = lab.querySelectorAll('[data-step]');
    var tabs = lab.querySelectorAll('[data-step-tab]');
    var stepEl = lab.querySelector('[data-inspector-step]');
    var titleEl = lab.querySelector('[data-inspector-title]');
    var descEl = lab.querySelector('[data-inspector-desc]');
    var dataEl = lab.querySelector('script[type="application/json"]');
    if (!dataEl) return;

    var stepsData = {};
    try {
      stepsData = JSON.parse(dataEl.textContent);
    } catch (e) {
      return;
    }

    var currentKey = Object.keys(stepsData)[0];

    function renderStep(key) {
      var item = stepsData[key];
      if (!item) return;
      currentKey = key;
      var lang = getLang();

      nodes.forEach(function (n) {
        n.classList.toggle('is-active', n.dataset.step === key);
      });
      tabs.forEach(function (t) {
        t.classList.toggle('is-active', t.dataset.stepTab === key);
        t.setAttribute('aria-pressed', String(t.dataset.stepTab === key));
      });

      if (stepEl) stepEl.textContent = item.code || '';
      if (titleEl) titleEl.textContent = lang === 'zh' ? item.titleZh : item.titleEn;
      if (descEl) descEl.textContent = lang === 'zh' ? item.descZh : item.descEn;
    }

    nodes.forEach(function (node) {
      node.addEventListener('click', function () {
        renderStep(node.dataset.step);
      });
      node.addEventListener('mouseenter', function () {
        renderStep(node.dataset.step);
      });
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        renderStep(tab.dataset.stepTab);
      });
    });

    document.addEventListener('site:langchange', function () {
      renderStep(currentKey);
    });

    renderStep(currentKey);
  });

  /* ------------------------------------------------------------------------
     Interactive Optical Bokeh Lab (Projects Page — vivo Imaging)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-bokeh-lab]').forEach(function (lab) {
    var stage = lab.querySelector('.bokeh-stage');
    var range = lab.querySelector('[data-bokeh-range]');
    var splitOut = lab.querySelector('[data-bokeh-split-out]');
    var apertureBtns = lab.querySelectorAll('[data-aperture]');
    var blurBefore = lab.querySelector('#blur-trad');
    var blurAfter = lab.querySelector('#blur-aigc');
    var bokehDiscs = lab.querySelectorAll('.aigc-bokeh-disc');
    var haloEdge = lab.querySelector('.trad-halo');

    if (!stage || !range) return;

    function setSplit(pct) {
      var clamped = Math.max(8, Math.min(92, Number(pct)));
      stage.style.setProperty('--split', clamped + '%');
      range.value = String(Math.round(clamped));
      if (splitOut) splitOut.textContent = Math.round(clamped) + '%';
    }

    function setAperture(fStop) {
      apertureBtns.forEach(function (btn) {
        var active = btn.dataset.aperture === fStop;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      var config = {
        '1.4': { trad: 7.5, aigc: 9.5, discScale: 1.15, discOp: 0.72, haloOp: 0.78 },
        '2.0': { trad: 5.0, aigc: 6.2, discScale: 0.92, discOp: 0.52, haloOp: 0.54 },
        '4.0': { trad: 2.2, aigc: 2.6, discScale: 0.65, discOp: 0.25, haloOp: 0.25 }
      }[fStop] || { trad: 7.5, aigc: 9.5, discScale: 1.15, discOp: 0.72, haloOp: 0.78 };

      if (blurBefore) blurBefore.setAttribute('stdDeviation', String(config.trad));
      if (blurAfter) blurAfter.setAttribute('stdDeviation', String(config.aigc));
      if (haloEdge) haloEdge.setAttribute('opacity', String(config.haloOp));
      bokehDiscs.forEach(function (disc) {
        var baseR = Number(disc.dataset.r || 18);
        disc.setAttribute('r', (baseR * config.discScale).toFixed(1));
        disc.setAttribute('opacity', String(config.discOp));
      });
    }

    range.addEventListener('input', function () {
      setSplit(range.value);
    });

    var dragging = false;
    function pointerToSplit(clientX) {
      var rect = stage.getBoundingClientRect();
      var pct = ((clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    }

    stage.addEventListener('pointerdown', function (e) {
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      pointerToSplit(e.clientX);
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      pointerToSplit(e.clientX);
    });
    stage.addEventListener('pointerup', function () {
      dragging = false;
    });

    apertureBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setAperture(btn.dataset.aperture);
      });
    });

    setSplit(52);
    setAperture('1.4');
  });

  /* ------------------------------------------------------------------------
     Category Filters (Notes & Life Gallery)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var targetSelector = group.dataset.filterGroup;
    var items = document.querySelectorAll(targetSelector);
    var buttons = group.querySelectorAll('[data-filter]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.dataset.filter;
        buttons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });
        items.forEach(function (item) {
          var cat = item.dataset.category || '';
          var show = filter === 'all' || cat.split(' ').indexOf(filter) !== -1;
          item.classList.toggle('is-hidden', !show);
        });
      });
    });
  });

  /* ------------------------------------------------------------------------
     Notes Reader Modal (blogs.html)
     ------------------------------------------------------------------------ */
  var readerModal = document.getElementById('reader-modal');
  var readerBody = document.getElementById('reader-body');
  var readerClose = document.getElementById('reader-close');
  var activeNoteId = null;

  function openNote(noteId) {
    if (!readerModal || !readerBody) return;
    var tpl = document.getElementById('tpl-' + noteId);
    if (!tpl) return;
    activeNoteId = noteId;
    readerBody.innerHTML = tpl.innerHTML;
    applyLanguageToSubtree(readerBody);
    readerModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeNote() {
    if (!readerModal) return;
    readerModal.classList.remove('is-open');
    document.body.style.overflow = '';
    activeNoteId = null;
  }

  if (readerModal) {
    document.querySelectorAll('[data-open-note]').forEach(function (card) {
      card.addEventListener('click', function () {
        openNote(card.dataset.openNote);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openNote(card.dataset.openNote);
        }
      });
    });

    if (readerClose) readerClose.addEventListener('click', closeNote);
    readerModal.addEventListener('click', function (e) {
      if (e.target === readerModal) closeNote();
    });

    document.addEventListener('site:langchange', function () {
      if (activeNoteId) openNote(activeNoteId);
    });

    // Deep-link from homepage e.g. /blogs.html#note-rag
    if (window.location.hash && window.location.hash.indexOf('#note-') === 0) {
      openNote(window.location.hash.slice(1));
    }
  }

  /* ------------------------------------------------------------------------
     Photo Lightbox (about.html)
     ------------------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (lightbox && lightboxImg) {
    document.querySelectorAll('[data-lightbox-img]').forEach(function (img) {
      img.addEventListener('click', function () {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        if (lightboxCaption) {
          lightboxCaption.textContent = img.alt || '';
        }
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });
    });

    lightbox.addEventListener('click', closeLightbox);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeMenu();
      closeNote();
      closeLightbox();
    }
  });
})();
