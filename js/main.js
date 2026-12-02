/* A&D Papir — interakcije */
(function () {
  "use strict";
  document.documentElement.classList.add("js");


  /* ---------- Paleta papira ---------- */
  var PAL = {
    kraft: { front: "#cfa77a", front2: "#bd9365", side: "#a97f52", back: "#c49b6d", inside: "#7d5a37", ink: "#1f5e3a" },
    white: { front: "#fdfcf8", front2: "#eceae2", side: "#dcd8ce", back: "#f1efe8", inside: "#bdb8ad", ink: "#1f5e3a" }
  };

  var uid = 0;
  function r(n) { return Math.round(n * 10) / 10; }
  function pts(a) { return a.map(function (p) { return r(p[0]) + "," + r(p[1]); }).join(" "); }

  // nazubljena gornja ivica (kao kod pravih kesa)
  function teethPath(x1, x2, y, up) {
    var n = Math.max(6, Math.round((x2 - x1) / 6)), tw = (x2 - x1) / n, d = "";
    for (var i = 0; i < n; i++) d += " L" + r(x1 + tw * (i + 0.5)) + "," + r(y - up) + " L" + r(x1 + tw * (i + 1)) + "," + r(y);
    return d;
  }

  function defs(id, P) {
    return "<defs>" +
      '<linearGradient id="' + id + 'f" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + P.front + '"/><stop offset="1" stop-color="' + P.front2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'p" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#8fd19a"/><stop offset=".5" stop-color="#3fa34d"/><stop offset="1" stop-color="#1f5e3a"/></linearGradient>' +
      '<linearGradient id="' + id + 's" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.1)"/></linearGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.55)"/><stop offset=".45" stop-color="rgba(255,255,255,.08)"/><stop offset="1" stop-color="rgba(255,255,255,.3)"/></linearGradient>' +
      "</defs>";
  }

  function logo(id, P, cx, cy, R, print) {
    if (!print || print === "none") return "";
    var fs = Math.max(4, R * 0.29), s = [];
    var fill = print === "full" ? "#fff" : P.ink;
    if (print === "full") s.push('<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(R) + '" fill="url(#' + id + 'p)"/>');
    else s.push('<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="' + r(R) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r(Math.max(1.1, R * 0.06)) + '"/>');
    var ls = R * 0.32, lx = cx, ly = cy - R * 0.28;
    s.push('<path d="M' + r(lx - ls) + "," + r(ly + ls * 0.6) + " C" + r(lx - ls) + "," + r(ly - ls * 0.6) + " " + r(lx) + "," + r(ly - ls) + " " + r(lx + ls) + "," + r(ly - ls) +
      " C" + r(lx + ls) + "," + r(ly) + " " + r(lx + ls * 0.2) + "," + r(ly + ls * 0.8) + " " + r(lx - ls) + "," + r(ly + ls * 0.6) + ' Z" fill="' + fill + '"/>');
    s.push('<text x="' + r(cx) + '" y="' + r(cy + R * 0.42) + '" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="' + r(fs) + '" fill="' + fill + '">VAŠ LOGO</text>');
    return s.join("");
  }

  /**
   * Crta kesu kao SVG.
   * o.type: "sos" (obična) | "window" (sa prozorom) | "L"
   * o.paper: "kraft" | "white", o.print: "none" | "one" | "full"
   * o.w, o.h, o.g (dubina; za L se ignoriše), o.box {W,H} opciono
   */
  function bagSVG(o) {
    var P = PAL[o.paper] || PAL.kraft, id = "b" + (++uid);
    return o.type === "L" ? flatSVG(o, P, id) : standSVG(o, P, id);
  }

  function standSVG(o, P, id) {
    var w = o.w, h = o.h, g = o.g, dx = g * 0.55, dy = g * 0.3, pad = 10;
    var W = o.box ? o.box.W : w + dx + pad * 2, H = o.box ? o.box.H : h + dy + pad * 2 + 10;
    var x = (W - (w + dx)) / 2, y = H - pad - h, s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + r(W) + " " + r(H) + '" role="img" aria-label="Ilustracija papirne kese">' + defs(id, P));
    s.push('<ellipse cx="' + r(x + (w + dx) / 2) + '" cy="' + r(y + h - dy / 2 + 2) + '" rx="' + r((w + dx) * 0.56) + '" ry="' + r(Math.max(4, dy * 0.5)) + '" fill="rgba(10,30,18,.14)"/>');

    // zadnji zid viri iznad prednjeg (viši je, kao na fotografiji)
    var by = y - dy, lift = h * 0.05;
    s.push('<path d="M' + r(x + dx) + "," + r(by) + " L" + r(x + dx) + "," + r(by - lift) + teethPath(x + dx, x + w + dx, by - lift, 2.5) + " L" + r(x + w + dx) + "," + r(by) + ' Z" fill="' + P.back + '"/>');
    // unutrašnjost
    s.push('<polygon points="' + pts([[x, y], [x + dx, by], [x + w + dx, by], [x + w, y]]) + '" fill="' + P.inside + '"/>');

    // prednja strana sa nazubljenom ivicom
    s.push('<path d="M' + r(x) + "," + r(y + h) + " L" + r(x) + "," + r(y) + teethPath(x, x + w, y, 2.5) + " L" + r(x + w) + "," + r(y + h) + ' Z" fill="url(#' + id + 'f)"/>');
    // usek za palac (kod kese sa prozorom nema ga — prozor ide do vrha)
    var nr = w * 0.075;
    if (o.type !== "window") s.push('<path d="M' + r(x + w / 2 - nr) + "," + r(y - 1) + " A" + r(nr) + " " + r(nr * 0.85) + " 0 0 0 " + r(x + w / 2 + nr) + "," + r(y - 1) + ' Z" fill="' + P.inside + '"/>');
    // pregib dna
    s.push('<line x1="' + r(x) + '" y1="' + r(y + h * 0.87) + '" x2="' + r(x + w) + '" y2="' + r(y + h * 0.87) + '" stroke="rgba(0,0,0,.07)" stroke-width="1"/>');

    var cy = y + h * 0.45, R = Math.min(w, h) * 0.24;
    if (o.type === "window") {
      // prozor ide od same gornje ivice (nema papira iznad) skoro do dna; bez logoa
      var wx = x + w * 0.24, ww = w * 0.52, wy = y - 3, wh = h * 0.96 + 3;
      // iznad prozora nema papira: "izbriši" zupce u tom delu bojom unutrašnjosti
      s.push('<rect x="' + r(wx) + '" y="' + r(wy) + '" width="' + r(ww) + '" height="4" fill="' + P.inside + '"/>');
      s.push('<rect x="' + r(wx) + '" y="' + r(wy) + '" width="' + r(ww) + '" height="' + r(wh) + '" fill="' + P.inside + '" fill-opacity=".55"/>');
      s.push('<rect x="' + r(wx) + '" y="' + r(wy) + '" width="' + r(ww) + '" height="' + r(wh) + '" fill="url(#' + id + 'g)" stroke="rgba(255,255,255,.7)" stroke-width="1"/>');
      s.push('<polygon points="' + pts([[wx + ww * 0.15, wy], [wx + ww * 0.42, wy], [wx + ww * 0.1, wy + wh * 0.55], [wx, wy + wh * 0.55], [wx, wy + wh * 0.3]]) + '" fill="rgba(255,255,255,.22)"/>');
    }
    s.push('<rect x="' + r(x) + '" y="' + r(y) + '" width="' + r(w) + '" height="' + r(h) + '" fill="url(#' + id + 's)"/>');

    // bočna falta
    var mx = x + w + dx / 2, my = y - dy / 2, fy = y + h - dy / 2 - dx * 0.7;
    s.push('<polygon points="' + pts([[x + w, y], [x + w + dx, by], [x + w + dx, y + h - dy], [x + w, y + h]]) + '" fill="' + P.side + '"/>');
    s.push('<path d="M' + r(mx) + "," + r(my) + " L" + r(mx) + "," + r(fy) + " L" + r(x + w) + "," + r(y + h) + " M" + r(mx) + "," + r(fy) + " L" + r(x + w + dx) + "," + r(y + h - dy) + '" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="1"/>');

    if (o.type !== "window") s.push(logo(id, P, x + w / 2, cy, R, o.print));
    s.push("</svg>");
    return s.join("");
  }

  // L kesa: ravna, zatvorena dole i levo, otvorena gore i desno
  function flatSVG(o, P, id) {
    var w = o.w, h = o.h, pad = 12, off = Math.max(5, w * 0.055);
    var W = o.box ? o.box.W : w + off + pad * 2, H = o.box ? o.box.H : h + off + pad * 2;
    var x = (W - w - off) / 2, y = H - pad - h, s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + r(W) + " " + r(H) + '" role="img" aria-label="Ilustracija L kese">' + defs(id, P));
    s.push('<ellipse cx="' + r(x + w / 2 + off / 2) + '" cy="' + r(y + h + 3) + '" rx="' + r(w * 0.55) + '" ry="' + r(Math.max(4, h * 0.04)) + '" fill="rgba(10,30,18,.14)"/>');
    // zadnji list viri na otvorenim stranama (gore i desno)
    s.push('<path d="M' + r(x + off) + "," + r(y - off) + teethPath(x + off, x + w + off, y - off, 2.2) + " L" + r(x + w + off) + "," + r(y + h - off) + " L" + r(x + w) + "," + r(y + h) + " L" + r(x) + "," + r(y) + ' Z" fill="' + P.side + '"/>');
    // prednji list
    s.push('<path d="M' + r(x) + "," + r(y + h) + " L" + r(x) + "," + r(y) + teethPath(x, x + w, y, 2.2) + " L" + r(x + w) + "," + r(y + h) + ' Z" fill="url(#' + id + 'f)"/>');
    s.push('<rect x="' + r(x) + '" y="' + r(y) + '" width="' + r(w) + '" height="' + r(h) + '" fill="url(#' + id + 's)"/>');
    // zatvorene ivice: pregib levo, lepljeni šav dole
    s.push('<line x1="' + r(x + 1) + '" y1="' + r(y) + '" x2="' + r(x + 1) + '" y2="' + r(y + h) + '" stroke="rgba(0,0,0,.14)" stroke-width="1.6"/>');
    s.push('<rect x="' + r(x) + '" y="' + r(y + h * 0.93) + '" width="' + r(w) + '" height="' + r(h * 0.07) + '" fill="rgba(0,0,0,.05)"/>');
    s.push('<line x1="' + r(x) + '" y1="' + r(y + h * 0.93) + '" x2="' + r(x + w) + '" y2="' + r(y + h * 0.93) + '" stroke="rgba(0,0,0,.1)" stroke-width="1"/>');
    s.push(logo(id, P, x + w / 2, y + h * 0.47, Math.min(w, h) * 0.22, o.print));
    s.push("</svg>");
    return s.join("");
  }

  // Statične ilustracije: data-bag može biti jedan objekat ili niz (npr. braon + bela)
  document.querySelectorAll("[data-bag]").forEach(function (el) {
    try {
      var d = JSON.parse(el.getAttribute("data-bag"));
      if (!Array.isArray(d)) d = [d];
      el.innerHTML = d.map(function (o) { return '<div class="bag-slot">' + bagSVG(o) + "</div>"; }).join("");
    } catch (e) { /* ignore */ }
  });

  /* ---------- Header / navigacija ---------- */
  var header = document.querySelector(".header");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Zatvori meni" : "Otvori meni");
  }
  burger.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  // zatvori meni: Esc, dodir van menija, ili kad se ekran proširi
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
  });
  window.addEventListener("resize", function () { if (window.innerWidth > 1020) setMenu(false); });

  if ("IntersectionObserver" in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); revObs.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      revObs.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  // brojač u hero sekciji
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var end = +el.getAttribute("data-count"), t0 = null;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  });


  var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();
