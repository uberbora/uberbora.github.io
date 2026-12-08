/* uberbora site: language switch (English / Türkçe) and the UbiClipper
   download button, which always points at the newest GitHub release. */
(function () {
  var root = document.documentElement;

  function saved() {
    try { return localStorage.getItem("ubi-lang"); } catch (e) { return null; }
  }
  function setLang(lang, remember) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);
    document.querySelectorAll(".langswitch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set") === lang));
    });
    var t = document.querySelector("meta[name='title-" + lang + "']");
    if (t) document.title = t.content;
    if (remember) { try { localStorage.setItem("ubi-lang", lang); } catch (e) {} }
  }

  var first = saved() || (/^tr\b/i.test(navigator.language || "") ? "tr" : "en");
  setLang(first, false);

  document.addEventListener("DOMContentLoaded", function () {
    setLang(root.getAttribute("data-lang"), false);
    document.querySelectorAll(".langswitch button").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-set"), true); });
    });
    releaseLinks();
    fixitLinks();
    discordWidget();
  });

  /* ------------------------------------------------------------ discord */
  function discordWidget() {
    var box = document.querySelector("[data-discord]");
    if (!box || !window.fetch) return;
    fetch("https://discord.com/api/guilds/" + box.getAttribute("data-discord") + "/widget.json")
      .then(function (r) { if (!r.ok) throw r; return r.json(); })
      .then(function (d) {
        if (!d) return;
        if (d.instant_invite) box.querySelectorAll("[data-dc-invite]").forEach(function (a) { a.href = d.instant_invite; });
        box.querySelectorAll("[data-dc-name]").forEach(function (n) { if (d.name) n.textContent = d.name; });
        var c = box.querySelector("[data-dc-count]");
        if (c) c.textContent = String(d.presence_count || 0);
        var f = box.querySelector("[data-dc-faces]");
        var m = (d.members || []).filter(function (x) { return x.avatar_url; });
        if (f) {
          m.slice(0, 6).forEach(function (x) {
            var i = document.createElement("img");
            i.src = x.avatar_url; i.alt = x.username || ""; i.title = x.username || "";
            i.width = 28; i.height = 28; i.loading = "lazy"; i.referrerPolicy = "no-referrer";
            f.appendChild(i);
          });
          var rest = (d.presence_count || 0) - Math.min(6, m.length);
          if (rest > 0 && m.length) { var s = document.createElement("span"); s.className = "more"; s.textContent = "+" + rest; f.appendChild(s); }
        }
        var live = box.querySelector("[data-dc-live]");
        if (live) live.hidden = false;
      })
      .catch(function () {});
  }

  /* ------------------------------------------------------------ downloads */
  function releaseLinks() {
    var setupLinks = document.querySelectorAll("[data-dl='setup']");
    var zipLinks = document.querySelectorAll("[data-dl='zip']");
    var info = document.querySelectorAll("[data-dl-info]");
    if (!setupLinks.length && !zipLinks.length) return;
    fetch("https://api.github.com/repos/uberbora/UbiClipper/releases/latest", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rel) {
        var setup = null, zip = null;
        (rel.assets || []).forEach(function (a) {
          if (/Setup.*\.exe$/i.test(a.name)) setup = a;
          if (/portable\.zip$/i.test(a.name)) zip = a;
        });
        if (setup) setupLinks.forEach(function (l) { l.href = setup.browser_download_url; });
        if (zip) zipLinks.forEach(function (l) { l.href = zip.browser_download_url; });
        var ver = (rel.tag_name || "").replace(/^v/, "");
        var mb = setup ? Math.round(setup.size / 1e6) : null;
        info.forEach(function (el) {
          var tr = el.getAttribute("lang") === "tr";
          el.textContent = tr
            ? "Sürüm " + ver + (mb ? ", " + mb + " MB" : "") + ". Windows 10 ve 11, 64 bit."
            : "Version " + ver + (mb ? ", " + mb + " MB" : "") + ". Windows 10 and 11, 64-bit.";
        });
      })
      .catch(function () { /* the links already go to the releases page */ });
  }
  /* UbiFixIt: the same, from its own releases (UbiFixIt-<version>-setup.exe and UbiFixIt-<version>.zip) */
  function fixitLinks() {
    var setupLinks = document.querySelectorAll("[data-dl='fixit-setup']");
    var zipLinks = document.querySelectorAll("[data-dl='fixit-zip']");
    var info = document.querySelectorAll("[data-dl-info-fixit]");
    if (!setupLinks.length && !zipLinks.length) return;
    fetch("https://api.github.com/repos/uberbora/UbiFixIt/releases/latest", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rel) {
        var setup = null, zip = null;
        (rel.assets || []).forEach(function (a) {
          if (/setup.*\.exe$/i.test(a.name)) setup = a;
          else if (/\.zip$/i.test(a.name)) zip = a;
        });
        if (setup) setupLinks.forEach(function (l) { l.href = setup.browser_download_url; });
        if (zip) zipLinks.forEach(function (l) { l.href = zip.browser_download_url; });
        var ver = (rel.tag_name || "").replace(/^v/, "");
        var mb = setup ? Math.round(setup.size / 1e6) : null;
        info.forEach(function (el) {
          var tr = el.getAttribute("lang") === "tr";
          el.textContent = tr
            ? "Sürüm " + ver + (mb ? ", " + mb + " MB" : "") + ". Windows 11, 64 bit."
            : "Version " + ver + (mb ? ", " + mb + " MB" : "") + ". Windows 11, 64-bit.";
        });
      })
      .catch(function () { /* the links already go to the releases page */ });
  }
})();
