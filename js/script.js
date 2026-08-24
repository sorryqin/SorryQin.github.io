(function () {
  var root = document.documentElement;
  var languageButton = document.getElementById('language-toggle');
  var themeButton = document.getElementById('theme-toggle');
  var menuButton = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  function updateThemeButton() {
    if (!themeButton) return;

    var isDark = root.dataset.theme === 'dark';
    var isChinese = root.dataset.lang !== 'en';
    var label = isChinese
      ? (isDark ? '切换到浅色模式' : '切换到深色模式')
      : (isDark ? 'Switch to light mode' : 'Switch to dark mode');

    themeButton.querySelector('span').textContent = isDark ? '☀' : '☾';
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
      } catch (error) {
        // Theme switching still works when storage is unavailable.
      }
    }
  }

  function setLanguage(language) {
    var lang = language === 'en' ? 'en' : 'zh';
    root.dataset.lang = lang;
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';

    document.querySelectorAll('[data-zh][data-en]').forEach(function (element) {
      var value = lang === 'zh' ? element.dataset.zh : element.dataset.en;
      var attribute = element.dataset.i18nAttr;

      if (attribute) {
        element.setAttribute(attribute, value);
      } else {
        element.textContent = value;
      }
    });

    if (document.body.dataset.titleZh && document.body.dataset.titleEn) {
      document.title = lang === 'zh' ? document.body.dataset.titleZh : document.body.dataset.titleEn;
    }

    if (languageButton) {
      languageButton.setAttribute(
        'aria-label',
        lang === 'zh' ? 'Switch to English' : '切换到中文'
      );
    }

    if (menuButton) {
      menuButton.setAttribute(
        'aria-label',
        lang === 'zh' ? '打开导航菜单' : 'Open navigation menu'
      );
    }

    updateThemeButton();

    try {
      localStorage.setItem('siteLanguage', lang);
    } catch (error) {
      // Language switching still works when storage is unavailable.
    }
  }

  var initialLanguage = 'zh';
  try {
    if (localStorage.getItem('siteLanguage') === 'en') {
      initialLanguage = 'en';
    }
  } catch (error) {
    initialLanguage = 'zh';
  }

  setLanguage(initialLanguage);

  if (languageButton) {
    languageButton.addEventListener('click', function () {
      setLanguage(root.dataset.lang === 'zh' ? 'en' : 'zh');
    });
  }

  setTheme(root.dataset.theme, false);

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  function closeMenu() {
    if (!menuButton || !mobileNav) return;
    menuButton.classList.remove('active');
    mobileNav.classList.remove('active');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute(
      'aria-label',
      root.dataset.lang === 'zh' ? '打开导航菜单' : 'Open navigation menu'
    );
  }

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('active');
      menuButton.classList.toggle('active', isOpen);
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute(
        'aria-label',
        root.dataset.lang === 'zh'
          ? (isOpen ? '关闭导航菜单' : '打开导航菜单')
          : (isOpen ? 'Close navigation menu' : 'Open navigation menu')
      );
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
  }
})();
