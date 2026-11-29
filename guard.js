// Anti-framing guard. GitHub Pages can't send the X-Frame-Options / frame-ancestors
// headers, so if another site loads this page inside a frame, hide it and break out.
(function () {
  if (window.top === window.self) return;
  document.documentElement.style.display = "none";
  try { window.top.location.replace(window.self.location.href); }
  catch (e) { /* cross-origin top we can't navigate: page stays hidden */ }
})();
