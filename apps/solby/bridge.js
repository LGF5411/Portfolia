// Portfolio demo of Solby.
// In the real browser this object comes from Electron's preload (src/preload/shell.js).
// Here the portfolio page plays Solby's main process (os/solby-host.js), so the frame, the
// overlay and Solby's own pages below are the same files as in the Windows app.
(function () {
  var host = null;
  try { host = window.parent && window.parent.SolbyHost; } catch (e) { host = null; }
  window.solby = host ? host.bridge(window) : { send: function () {}, on: function () { return function () {}; } };
  if (!host || !document.body || !document.body.classList.contains('shell')) return;

  // The empty part of the tab strip moves the window, like -webkit-app-region: drag in Electron.
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    var t = e.target;
    var free = t.id === 'strip' || (t.classList && (t.classList.contains('drag') || t.classList.contains('logo'))) || t.id === 'tabs' || t.id === 'pins';
    if (!free) return;
    e.preventDefault();
    host.dragStart(e.screenX, e.screenY);
    var move = function (m) { host.dragMove(m.screenX, m.screenY); };
    var up = function () { host.dragEnd(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
  document.addEventListener('dblclick', function (e) {
    var t = e.target;
    if (t.id === 'strip' || (t.classList && t.classList.contains('drag'))) host.toggleMax();
  });
})();
