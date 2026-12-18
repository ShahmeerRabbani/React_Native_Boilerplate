/* eslint-env browser */
// Docusaurus removes its saved preference when the user selects system mode.
(() => {
  let mode = 'dark';
  try {
    const saved = localStorage.getItem('theme-bae');
    if (saved === 'light' || saved === 'dark') {
      mode = saved;
    } else if (localStorage.getItem('rn-theme-initialized')) {
      mode = matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } else {
      localStorage.setItem('theme-bae', mode);
    }
    localStorage.setItem('rn-theme-initialized', '1');
  } catch {
    // Storage can be unavailable in private browsing.
  }
  document.documentElement.dataset.theme = mode;
})();
