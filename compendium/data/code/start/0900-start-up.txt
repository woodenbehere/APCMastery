/* Start-up: header buttons, first draw, and the service worker */
/* ---------- boot ---------- */
$('#gear').onclick = () => (location.hash = '#/settings');
$('#prog').onclick = () => (location.hash = '#/progress');
route();
checkAch();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  try {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  } catch (e) {}
}
