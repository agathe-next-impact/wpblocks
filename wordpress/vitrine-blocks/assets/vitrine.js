/* @ds-bundle: {"format":4,"namespace":"Vitrine","components":[]} */
/* Vitrine runtime 1.0 · micro-animations sans dépendance. API : window.Vitrine */
(function () {
  "use strict";
  var W = window, D = document;
  var STYLES = [
    ["minimal", "Minimal"], ["swiss", "Swiss"], ["material", "Material"],
    ["bento", "Bento"], ["editorial", "Éditorial"], ["story", "Storytelling"],
    ["dark", "Dark"], ["aurora", "Aurora"], ["mesh", "Mesh"]
  ];
  var reduce = !!(W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = "IntersectionObserver" in W;
  D.documentElement.classList.add("vx-js");

  function all(sel, root) { return Array.prototype.slice.call((root || D).querySelectorAll(sel)); }
  function once(el, key) { var k = "_vx_" + key; if (el[k]) return false; el[k] = 1; return true; }
  function scrollerOf(el) { return el.closest("[data-vx-scroller]"); }

  /* ---------- Apparition dans la fenêtre ---------- */
  var observers = new Map();
  function inview(el, key, cb) {
    if (!once(el, key)) return;
    if (reduce || !hasIO) { cb(el); return; }
    var root = scrollerOf(el);
    var mapKey = root || D;
    var io = observers.get(mapKey);
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var fns = en.target._vxcb || [];
          en.target._vxcb = [];
          io.unobserve(en.target);
          fns.forEach(function (f) { f(en.target); });
        });
      }, { root: root, rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
      observers.set(mapKey, io);
    }
    (el._vxcb = el._vxcb || []).push(cb);
    io.observe(el);
  }
  function markIn(el) { el.classList.add("is-in"); }

  /* ---------- Découpe en mots ---------- */
  function split(el) {
    if (!once(el, "split")) return;
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = D.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(D.createTextNode(part)); return; }
            var w = D.createElement("span"); w.className = "vx-word";
            var inner = D.createElement("span"); inner.textContent = part;
            inner.style.setProperty("--i", i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") { walk(n); }
      });
    })(el);
  }

  /* ---------- Compteurs ---------- */
  function count(el) {
    var raw = el.getAttribute("data-vx-count") || "0";
    var to = parseFloat(raw);
    var dec = (raw.split(".")[1] || "").length;
    var dur = +el.getAttribute("data-vx-duration") || 1800;
    var fmt = new Intl.NumberFormat(D.documentElement.lang || "fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduce) { el.textContent = fmt.format(to); return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = fmt.format(to * (1 - Math.pow(1 - k, 4)));
      if (k < 1) W.requestAnimationFrame(step);
    }
    W.requestAnimationFrame(step);
  }

  /* ---------- Bandeau défilant ---------- */
  function marquee(el) {
    if (!once(el, "mq")) return;
    var track = el.querySelector(".vx-marquee__track");
    if (!track) return;
    Array.prototype.slice.call(track.children).forEach(function (it) {
      var c = it.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c);
    });
  }

  /* ---------- Pointeur : inclinaison, projecteur, aimant, ondulation ---------- */
  function tilt(el) {
    if (!once(el, "tilt") || reduce) return;
    var max = +el.getAttribute("data-vx-tilt") || 8;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", (x * max).toFixed(2) + "deg");
      el.style.setProperty("--rx", (-y * max).toFixed(2) + "deg");
      el.style.setProperty("--gx", ((x + 0.5) * 100).toFixed(1) + "%");
      el.style.setProperty("--gy", ((y + 0.5) * 100).toFixed(1) + "%");
    });
    el.addEventListener("pointerleave", function () { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  }
  function spotlight(el) {
    if (!once(el, "sp")) return;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
      el.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
    });
  }
  function magnetic(el) {
    if (!once(el, "mg") || reduce) return;
    var s = +el.getAttribute("data-vx-magnetic") || 0.3;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * s).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * s).toFixed(1) + "px)";
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  }
  function ripple(el) {
    if (!once(el, "rp")) return;
    el.addEventListener("pointerdown", function (e) {
      var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
      var s = D.createElement("span"); s.className = "vx-ripple";
      s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
      el.appendChild(s);
      W.setTimeout(function () { s.remove(); }, 700);
    });
  }

  /* ---------- Rejouer les animations d'un bloc ---------- */
  function replay(root) {
    if (typeof root === "string") root = D.querySelector(root);
    if (!root) return;
    var els = all(".is-in", root);
    if (root.classList.contains("is-in")) els.push(root);
    els.forEach(function (e) { e.classList.remove("is-in"); });
    void root.offsetWidth;
    W.setTimeout(function () { els.forEach(function (e) { e.classList.add("is-in"); }); }, 60);
    all("[data-vx-count]", root).forEach(count);
  }

  /* ---------- Sélecteur de style (démo et prévisualisation) ---------- */
  function setStyle(target, name) {
    if (typeof target === "string") target = D.querySelector(target);
    if (!target) return;
    target.setAttribute("data-vx", name);
    replay(target);
  }
  function switcher(el) {
    if (!once(el, "sw")) return;
    var sel = el.getAttribute("data-vx-switcher");
    var target = (sel && D.querySelector(sel)) || el.nextElementSibling;
    if (!target) return;
    var cur = target.getAttribute("data-vx") || "minimal";
    el.setAttribute("role", "tablist");
    el.setAttribute("aria-label", "Choisir un style");
    STYLES.forEach(function (s) {
      var b = D.createElement("button");
      b.type = "button"; b.className = "vx-sw__btn"; b.textContent = s[1];
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(s[0] === cur));
      b.addEventListener("click", function () {
        all(".vx-sw__btn", el).forEach(function (x) { x.setAttribute("aria-selected", "false"); });
        b.setAttribute("aria-selected", "true");
        setStyle(target, s[0]);
      });
      el.appendChild(b);
    });
  }

  /* ---------- Carrousel ---------- */
  function carousel(el) {
    if (!once(el, "cr")) return;
    var track = el.querySelector(".vx-carousel__track");
    if (!track) return;
    var slides = Array.prototype.slice.call(track.children);
    var dots = el.querySelector(".vx-carousel__dots");
    var ms = +el.getAttribute("data-vx-carousel") || 6000;
    var i = 0, timer = null;
    el.style.setProperty("--vx-ms", ms + "ms");
    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = "translateX(" + (-100 * i) + "%)";
      slides.forEach(function (s, k) { s.setAttribute("aria-hidden", String(k !== i)); });
      if (dots) Array.prototype.slice.call(dots.children).forEach(function (d, k) {
        d.removeAttribute("aria-current"); void d.offsetWidth;
        if (k === i) d.setAttribute("aria-current", "true");
      });
    }
    function restart() { W.clearInterval(timer); if (!reduce) timer = W.setInterval(function () { go(i + 1); }, ms); }
    if (dots) slides.forEach(function (_, k) {
      var b = D.createElement("button"); b.type = "button"; b.className = "vx-dot";
      b.setAttribute("aria-label", "Élément " + (k + 1));
      b.addEventListener("click", function () { go(k); restart(); });
      dots.appendChild(b);
    });
    var prev = el.querySelector("[data-vx-prev]"), next = el.querySelector("[data-vx-next]");
    if (prev) prev.addEventListener("click", function () { go(i - 1); restart(); });
    if (next) next.addEventListener("click", function () { go(i + 1); restart(); });
    el.addEventListener("pointerenter", function () { W.clearInterval(timer); });
    el.addEventListener("pointerleave", restart);
    el.addEventListener("focusin", function () { W.clearInterval(timer); });
    go(0); restart();
  }

  /* ---------- Filtres de galerie ---------- */
  function filter(el) {
    if (!once(el, "ft")) return;
    var sel = el.getAttribute("data-vx-filter");
    var grid = (sel && D.querySelector(sel)) || el.nextElementSibling;
    var btns = all("[data-filter]", el);
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        btns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        all("[data-cat]", grid).forEach(function (it) {
          var show = f === "*" || it.getAttribute("data-cat").split(" ").indexOf(f) > -1;
          it.classList.toggle("is-out", !show);
        });
      });
    });
  }

  /* ---------- Tarifs mensuel / annuel ---------- */
  function billing(el) {
    if (!once(el, "bl")) return;
    var root = el.closest(".vx, .vx-npricing") || D;
    var sw = el.querySelector("[role=switch]");
    if (!sw) return;
    sw.addEventListener("click", function () {
      var on = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(on));
      if (root !== D) root.classList.toggle("is-yearly", on);
      all("[data-vx-month]", root).forEach(function (p) {
        p.classList.add("is-swap");
        W.setTimeout(function () {
          p.textContent = on ? p.getAttribute("data-vx-year") : p.getAttribute("data-vx-month");
          p.classList.remove("is-swap");
        }, reduce ? 0 : 180);
      });
    });
  }

  /* ---------- Récit au défilement ---------- */
  function story(el) {
    if (!once(el, "st")) return;
    var steps = all("[data-vx-step]", el);
    if (!steps.length) return;
    function set(n) {
      el.setAttribute("data-active", n);
      all("[data-vx-scene]", el).forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-vx-scene") === n); });
      steps.forEach(function (s) { s.classList.toggle("is-active", s.getAttribute("data-vx-step") === n); });
    }
    set(steps[0].getAttribute("data-vx-step"));
    if (!hasIO) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set(e.target.getAttribute("data-vx-step")); });
    }, { root: scrollerOf(el), rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    steps.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Progression de défilement (--p de 0 à 1) ---------- */
  function progress(el) {
    if (!once(el, "pg")) return;
    var sc = scrollerOf(el);
    var src = sc || W;
    var ticking = false;
    function upd() {
      ticking = false;
      var p;
      if (sc) { p = sc.scrollTop / Math.max(1, sc.scrollHeight - sc.clientHeight); }
      else {
        var r = el.getBoundingClientRect(), vh = W.innerHeight;
        p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      }
      el.style.setProperty("--p", p.toFixed(4));
    }
    src.addEventListener("scroll", function () { if (!ticking) { ticking = true; W.requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- Navigation ---------- */
  function nav(el) {
    if (!once(el, "nv")) return;
    var sc = scrollerOf(el) || W;
    function upd() { var y = sc === W ? W.scrollY : sc.scrollTop; el.classList.toggle("is-scrolled", y > 8); }
    sc.addEventListener("scroll", upd, { passive: true });
    upd();
    var b = el.querySelector(".vx-burger");
    if (b) b.addEventListener("click", function () {
      var o = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(o));
      el.classList.toggle("is-open", o);
    });
  }

  /* ---------- Formulaire (mode démo : data-vx-demo) ---------- */
  function form(el) {
    if (!once(el, "fm")) return;
    el.addEventListener("submit", function (e) {
      if (!el.hasAttribute("data-vx-demo")) return;
      e.preventDefault();
      el.classList.add("is-sent");
      var again = el.querySelector("[data-vx-again]");
      if (again) again.addEventListener("click", function () { el.reset(); el.classList.remove("is-sent"); }, { once: true });
    });
  }

  /* ---------- Compte à rebours ---------- */
  function countdown(el) {
    if (!once(el, "cd")) return;
    var end = new Date(el.getAttribute("data-vx-countdown")).getTime();
    var f = { d: el.querySelector("[data-d]"), h: el.querySelector("[data-h]"), m: el.querySelector("[data-m]"), s: el.querySelector("[data-s]") };
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function tick() {
      var t = Math.max(0, end - Date.now()) / 1000;
      if (f.d) f.d.textContent = Math.floor(t / 86400);
      if (f.h) f.h.textContent = pad(Math.floor(t % 86400 / 3600));
      if (f.m) f.m.textContent = pad(Math.floor(t % 3600 / 60));
      if (f.s) f.s.textContent = pad(Math.floor(t % 60));
    }
    tick(); W.setInterval(tick, 1000);
  }

  /* ---------- Alias de classes (blocs WordPress natifs) ----------
     Dans l'éditeur, on ne pose que des classes CSS supplémentaires ; elles sont converties ici. */
  var REVEALS = ["blur", "scale", "left", "right", "mask", "wipe"];
  function revealOf(el) {
    for (var k = 0; k < REVEALS.length; k++) if (el.classList.contains("vx-reveal--" + REVEALS[k])) return REVEALS[k];
    return el.classList.contains("vx-reveal") ? "" : null;
  }
  function countAlias(el) {
    var walker = D.createTreeWalker(el, 4), n;
    while ((n = walker.nextNode())) {
      var m = /\d+(?:[.,]\d+)?/.exec(n.nodeValue.replace(/\u00a0|\u202f/g, " "));
      if (!m) continue;
      var raw = m[0], val = raw.replace(",", ".");
      var after = n.splitText(m.index); after.splitText(raw.length);
      var sp = D.createElement("span");
      sp.setAttribute("data-vx-count", val);
      sp.textContent = after.nodeValue;
      after.parentNode.replaceChild(sp, after);
      return;
    }
  }
  function billingAlias(el) {
    var parts = el.textContent.split("|").map(function (t) { return t.trim(); });
    var mk = function (tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    el.textContent = "";
    el.appendChild(mk("span", "", parts[0] || "Mensuel"));
    var sw = mk("button", "vx-switch");
    sw.type = "button"; sw.setAttribute("role", "switch"); sw.setAttribute("aria-checked", "false");
    sw.setAttribute("aria-label", parts[1] || "Annuel");
    el.appendChild(sw);
    el.appendChild(mk("span", "", parts[1] || "Annuel"));
    if (parts[2]) el.appendChild(mk("span", "vx-save", parts[2]));
    el.setAttribute("data-vx-billing", "");
  }
  function aliases(root) {
    all(".vx-stagger,[data-vx-stagger]", root).forEach(function (g) {
      if (!once(g, "stg")) return;
      var kind = g.getAttribute("data-vx-stagger") || "";
      Array.prototype.slice.call(g.children).forEach(function (c, i) {
        if (!c.hasAttribute("data-vx-reveal")) c.setAttribute("data-vx-reveal", revealOf(c) || kind);
        c.style.setProperty("--i", i);
      });
    });
    all('.vx-reveal,[class*="vx-reveal--"]', root).forEach(function (el) {
      var v = revealOf(el);
      if (v !== null && !el.hasAttribute("data-vx-reveal")) el.setAttribute("data-vx-reveal", v);
    });
    all(".vx-split", root).forEach(function (el) { el.setAttribute("data-vx-split", ""); });
    all(".vx-count", root).forEach(function (el) { if (once(el, "cta")) countAlias(el); });
    all(".vx-spotlight", root).forEach(function (el) { el.setAttribute("data-vx-spotlight", ""); });
    all(".vx-tilt", root).forEach(function (el) { el.setAttribute("data-vx-tilt", ""); });
    all(".vx-magnetic", root).forEach(function (el) { el.setAttribute("data-vx-magnetic", ""); });
    all("p.vx-billing:not([data-vx-billing])", root).forEach(billingAlias);
  }

  /* ---------- Initialisation ---------- */
  function init(root) {
    root = root || D;
    D.documentElement.classList.add("vx-js");
    aliases(root);
    all("[data-vx-split]", root).forEach(split);
    all("[data-vx-reveal],[data-vx-split],[data-vx-inview],.vx-lines,.vx-rule-draw", root).forEach(function (el) { inview(el, "in", markIn); });
    all("[data-vx-count]", root).forEach(function (el) { inview(el, "ct", count); });
    all("[data-vx-marquee]", root).forEach(marquee);
    all("[data-vx-tilt]", root).forEach(tilt);
    all("[data-vx-spotlight]", root).forEach(spotlight);
    all("[data-vx-magnetic]", root).forEach(magnetic);
    all(".vx-btn--ripple,[data-vx-ripple]", root).forEach(ripple);
    all("[data-vx-switcher]", root).forEach(switcher);
    all("[data-vx-carousel]", root).forEach(carousel);
    all("[data-vx-filter]", root).forEach(filter);
    all("[data-vx-billing]", root).forEach(billing);
    all("[data-vx-story]", root).forEach(story);
    all("[data-vx-progress]", root).forEach(progress);
    all("[data-vx-nav]", root).forEach(nav);
    all("[data-vx-form]", root).forEach(form);
    all("[data-vx-countdown]", root).forEach(countdown);
    all("[data-vx-replay]", root).forEach(function (b) {
      if (!once(b, "rpl")) return;
      b.addEventListener("click", function () { replay(b.getAttribute("data-vx-replay")); });
    });
  }

  W.Vitrine = {
    version: "1.0.0",
    styles: STYLES.map(function (s) { return s[0]; }),
    init: init,
    setStyle: setStyle,
    replay: replay,
    count: count
  };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { init(); });
  else init();
})();
