(function () {
  var theme = 'light';

  try {
    var savedTheme = localStorage.getItem('siteTheme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      theme = savedTheme;
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
  } catch (error) {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
  }

  document.documentElement.dataset.theme = theme;
})();
