/* Registers the service worker for whichever directory the page lives in. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var link = document.querySelector('link[rel="manifest"]');
  if (!link) return;
  var swUrl = new URL('sw.js', link.href).href;
  var scope = new URL('./', link.href).href;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register(swUrl, { scope: scope }).catch(function () {});
  });
})();
