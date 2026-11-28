(function initColorScheme() {
  try {
    var stored = localStorage.getItem('subcaravan:color-scheme');
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) return;
    if (stored === 'light' || stored === 'dark') {
      meta.setAttribute('content', stored);
    } else {
      meta.setAttribute('content', 'light dark');
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
})();
