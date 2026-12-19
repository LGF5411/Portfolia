// Portfolio demo of Solby: the API that src/preload/page.js gives Solby's own pages (new tab, warnings).
(function () {
  var host = null;
  try { host = window.parent && window.parent.SolbyHost; } catch (e) { host = null; }
  if (host) window.solbyPage = host.pageApi(window);
})();
