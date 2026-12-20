/*
  Android-only helpers, copied into the Android bundle by scripts/build-www.js.
  Hardware Back: leave a lesson the same way as the X button, leave the review
  list, or close the app from the home screen.
*/
(function () {
  'use strict';

  const Cap = window.Capacitor;
  const App = Cap && Cap.Plugins && Cap.Plugins.App;
  if (!App || typeof App.addListener !== 'function') return;

  App.addListener('backButton', function () {
    const quit = document.querySelector('.lesson .x');
    if (quit) { quit.click(); return; }
    const reviewHome = document.querySelector('.rv [data-a="home"]');
    if (reviewHome) { reviewHome.click(); return; }
    if (typeof App.exitApp === 'function') App.exitApp();
  });
})();
