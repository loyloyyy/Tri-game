// App-only behaviour, loaded before the game. Does nothing in a normal browser.
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  document.documentElement.classList.add('native', 'native-' + C.getPlatform());

  // Status bar: dark text on the light header.
  try { P.StatusBar && P.StatusBar.setStyle({ style: 'LIGHT' }); } catch (e) { /* older devices */ }
  try { P.StatusBar && C.getPlatform() === 'android' && P.StatusBar.setBackgroundColor({ color: '#e6f1fc' }); } catch (e) { }

  // A gentle tap when you pick an answer or press a button. Respects "Calmer effects".
  const calm = () => { try { return !!(JSON.parse(localStorage.getItem('tri.settings') || '{}') || {}).calm; } catch (e) { return false; } };
  document.addEventListener('click', e => {
    if (!P.Haptics || calm()) return;
    const t = e.target.closest && e.target.closest('.opt, .btn, .ab, button');
    if (!t) return;
    try { P.Haptics.impact({ style: t.classList.contains('opt') ? 'MEDIUM' : 'LIGHT' }); } catch (err) { }
  }, true);

  // Android back button: close a pop-up first, then go back a page, then leave the app.
  if (P.App) P.App.addListener('backButton', () => {
    const open = document.querySelector('.modal.on [data-act], .awardfx .aw-ok, .modal.on button');
    if (open) { open.click(); return; }
    const h = location.hash.replace('#', '');
    if (h && h !== 'home') { location.hash = 'home'; return; }
    P.App.exitApp();
  });

  // Phones: the game plays sideways (widescreen); the dashboard and menus stay upright. Tablets rotate freely.
  const phone = Math.min(screen.width, screen.height) < 600;
  const orient = () => {
    if (!P.ScreenOrientation || !phone) return;
    const play = location.hash.startsWith('#play');
    try { P.ScreenOrientation.lock({ orientation: play ? 'landscape' : 'portrait' }); } catch (e) { }
  };
  window.addEventListener('hashchange', orient); window.addEventListener('load', orient); orient();

  // Hide the launch screen once the page has drawn.
  window.addEventListener('load', () => { try { P.SplashScreen && P.SplashScreen.hide(); } catch (e) { } });
})();
