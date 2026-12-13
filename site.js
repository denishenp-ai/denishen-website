// Small page script, loaded on every page. Journal posts live in posts.js and are built into pages by build.js.
(function () {
  "use strict";

  // Old journal links used the home page with #post-<slug>; send them to the post's own page.
  const m = /^#post-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(location.hash);
  if (m) {
    location.replace("/journal/" + m[1] + "/");
    return;
  }

  // Keep the footer year current.
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
