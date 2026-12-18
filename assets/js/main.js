/* Tyler Forgione — site interactions. Vanilla JS, no build step. */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------------------------------------------------------------- frame loop */
  var tickers = [];
  function onTick(fn) { tickers.push(fn); }
  var scrollY = window.scrollY, lastScrollY = scrollY, scrollVel = 0;

  /* ---------------------------------------------------------------- smooth scroll */
  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true });
  }

  function raf(time) {
    if (lenis) lenis.raf(time);
    scrollY = window.scrollY;
    scrollVel = lerp(scrollVel, scrollY - lastScrollY, 0.2);
    lastScrollY = scrollY;
    for (var i = 0; i < tickers.length; i++) tickers[i](time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  /* ---------------------------------------------------------------- intro */
  var introDelay = 0;
  if (doc.classList.contains("intro")) {
    introDelay = 1500;
    try { sessionStorage.setItem("tf-intro", "1"); } catch (e) {}
    if (lenis) lenis.stop();
    var countEl = $("[data-intro-count]");
    var start = performance.now();
    (function count(now) {
      var p = Math.min(1, (now - start) / 1050);
      var eased = 1 - Math.pow(1 - p, 3);
      if (countEl) countEl.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      if (p < 1) requestAnimationFrame(count);
    })(start);
    setTimeout(function () { if (lenis) lenis.start(); }, 1700);
  }

  /* ---------------------------------------------------------------- clock */
  var clocks = $$("[data-clock]");
  if (clocks.length) {
    var fmt;
    try {
      fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    } catch (e) { fmt = null; }
    var setClock = function () {
      var t = fmt ? fmt.format(new Date()) : new Date().toLocaleTimeString();
      clocks.forEach(function (c) { c.textContent = t; });
    };
    setClock();
    setInterval(setClock, 1000);
  }

  /* ---------------------------------------------------------------- text splitting */
  // Wraps every word of every text node inside `el` (keeps child elements such as <em>).
  function eachWord(el, make) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var i = 0;
    nodes.forEach(function (node) {
      var parts = node.textContent.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        frag.appendChild(make(part, i++));
      });
      node.parentNode.replaceChild(frag, node);
    });
    return i;
  }

  if (!reduceMotion) {
    $$("[data-split]").forEach(function (el) {
      el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      eachWord(el, function (word, i) {
        var outer = document.createElement("span");
        outer.className = "split-w";
        outer.setAttribute("aria-hidden", "true");
        var inner = document.createElement("span");
        inner.textContent = word;
        inner.style.setProperty("--i", i);
        outer.appendChild(inner);
        return outer;
      });
    });

    $$("[data-split-chars]").forEach(function (el) {
      var text = el.textContent.trim();
      el.textContent = "";
      el.setAttribute("aria-hidden", "true");
      Array.prototype.forEach.call(text, function (ch, i) {
        var s = document.createElement("span");
        s.className = "split-c";
        s.textContent = ch;
        s.style.setProperty("--i", i);
        el.appendChild(s);
      });
    });
  }

  /* ---------------------------------------------------------------- reveal on scroll */
  var revealTargets = $$("[data-reveal], [data-split], [data-split-chars]");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealTargets.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    setTimeout(function () {
      revealTargets.forEach(function (el) { io.observe(el); });
    }, introDelay ? introDelay - 200 : 30);
  }

  /* ---------------------------------------------------------------- statement: words light up while scrolling */
  $$("[data-words]").forEach(function (el) {
    if (reduceMotion) return;
    var words = [];
    eachWord(el, function (word) {
      var s = document.createElement("span");
      s.className = "word";
      s.textContent = word;
      words.push(s);
      return s;
    });
    var lit = -1;
    onTick(function () {
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.9 - r.top) / (r.height * 0.9 + vh * 0.1);
      p = Math.max(0, Math.min(1, p));
      var n = Math.round(p * words.length);
      if (n === lit) return;
      for (var i = 0; i < words.length; i++) words[i].classList.toggle("is-lit", i < n);
      lit = n;
    });
  });

  /* ---------------------------------------------------------------- marquees */
  $$("[data-marquee]").forEach(function (track) {
    var speed = parseFloat(track.getAttribute("data-speed") || "1");
    var first = track.children[0];
    if (!first) return;
    var x = 0, w = first.offsetWidth, visible = true;
    window.addEventListener("resize", function () { w = first.offsetWidth; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(track);
    }
    if (reduceMotion) return;
    onTick(function () {
      if (!visible || !w) return;
      var boost = Math.min(Math.abs(scrollVel) * 0.35, 18);
      var dir = speed < 0 ? -1 : 1;
      x -= (Math.abs(speed) * 0.9 + boost) * dir * (scrollVel < -0.5 ? -1 : 1);
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
    });
  });

  /* ---------------------------------------------------------------- header hide/show */
  var header = $(".site-header");
  if (header) {
    var lastY = 0;
    onTick(function () {
      if (doc.classList.contains("menu-open")) { header.classList.remove("is-hidden"); return; }
      var y = scrollY;
      if (Math.abs(y - lastY) < 6) return;
      header.classList.toggle("is-hidden", y > lastY && y > 200);
      lastY = y;
    });
  }

  /* ---------------------------------------------------------------- mobile menu */
  var menuBtn = $(".menu-btn");
  if (menuBtn) {
    var setMenu = function (open) {
      doc.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      if (lenis) open ? lenis.stop() : lenis.start();
    };
    menuBtn.addEventListener("click", function () { setMenu(!doc.classList.contains("menu-open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* ---------------------------------------------------------------- grid overlay */
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === "g" || e.key === "G") doc.classList.toggle("show-grid");
  });

  /* ---------------------------------------------------------------- back to top */
  $$("[data-to-top]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (lenis) lenis.scrollTo(0, { duration: 1.6 });
      else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------------------------------------------------------------- pointer tracking */
  var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, moved: false };
  window.addEventListener("pointermove", function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true;
  }, { passive: true });

  /* ---------------------------------------------------------------- custom cursor */
  var cursor = $(".cursor");
  if (cursor && finePointer && !reduceMotion) {
    doc.classList.add("has-cursor");
    var label = $(".cursor-label", cursor);
    var cx = mouse.x, cy = mouse.y;
    cursor.classList.add("is-hidden");
    onTick(function () {
      if (mouse.moved) cursor.classList.remove("is-hidden");
      cx = lerp(cx, mouse.x, 0.22);
      cy = lerp(cy, mouse.y, 0.22);
      cursor.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
    });
    document.addEventListener("pointerover", function (e) {
      var t = e.target.closest ? e.target.closest("a, button, summary, [data-cursor]") : null;
      if (!t) { cursor.classList.remove("is-link", "has-label"); return; }
      var txt = t.getAttribute("data-cursor");
      cursor.classList.toggle("has-label", !!txt);
      cursor.classList.toggle("is-link", !txt);
      if (txt) label.textContent = txt;
    });
    document.documentElement.addEventListener("pointerleave", function () { cursor.classList.add("is-hidden"); });
    document.documentElement.addEventListener("pointerenter", function () { cursor.classList.remove("is-hidden"); });
  }

  /* ---------------------------------------------------------------- work list floating previews */
  var list = $("[data-preview-list]");
  if (list && finePointer) {
    var rows = $$(".work-row", list);
    var active = null, px = mouse.x, py = mouse.y, rot = 0;
    rows.forEach(function (row) {
      row.addEventListener("pointerenter", function () {
        if (active) active.classList.remove("is-hover");
        active = row;
        px = mouse.x; py = mouse.y;
        row.classList.add("is-hover");
      });
      row.addEventListener("pointerleave", function () {
        row.classList.remove("is-hover");
        if (active === row) active = null;
      });
    });
    onTick(function () {
      if (!active) return;
      var nx = lerp(px, mouse.x, 0.14), ny = lerp(py, mouse.y, 0.14);
      rot = lerp(rot, Math.max(-12, Math.min(12, (nx - px) * 0.6)), 0.12);
      px = nx; py = ny;
      var art = active.querySelector(".work-art-inline");
      art.style.setProperty("--px", px.toFixed(1) + "px");
      art.style.setProperty("--py", py.toFixed(1) + "px");
      art.style.setProperty("--pr", rot.toFixed(2) + "deg");
    });
  }

  /* ---------------------------------------------------------------- project filters */
  var filters = $("[data-filters]");
  if (filters) {
    var grid = $(".project-grid");
    var cards = $$(".project", grid);
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      var f = btn.getAttribute("data-filter");
      $$("[data-filter]", filters).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      var apply = function () {
        grid.classList.toggle("is-filtering", f !== "all");
        cards.forEach(function (c) {
          c.classList.toggle("is-filtered", f !== "all" && c.getAttribute("data-area") !== f);
          c.classList.add("is-in");
        });
      };
      if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
      else apply();
      if (lenis) lenis.resize();
    });
  }

  /* ---------------------------------------------------------------- CV button spotlight origin */
  $$(".cv-download").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  });

  /* ---------------------------------------------------------------- hero gradient field */
  var canvas = $("[data-field]");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var hero = canvas.parentElement;
    var W = 0, H = 0, dpr = 1, gap = 34, pts = [];
    var accent = getComputedStyle(doc).getPropertyValue("--accent").trim() || "#ff4d1c";
    var field = { x: 0, y: 0, tx: 0, ty: 0, inside: false, strength: 0 };
    var ripples = [];
    var heroVisible = true;

    var resize = function () {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gap = Math.max(26, Math.min(46, W / 40));
      pts = [];
      var cols = Math.ceil(W / gap) + 1, rowsN = Math.ceil(H / gap) + 1;
      var ox = (W - (cols - 1) * gap) / 2, oy = (H - (rowsN - 1) * gap) / 2;
      for (var j = 0; j < rowsN; j++) for (var i = 0; i < cols; i++) pts.push(ox + i * gap, oy + j * gap);
      if (!field.x) { field.x = field.tx = W * 0.62; field.y = field.ty = H * 0.45; }
    };
    resize();
    window.addEventListener("resize", resize);

    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      field.tx = e.clientX - r.left; field.ty = e.clientY - r.top; field.inside = true;
    });
    hero.addEventListener("pointerleave", function () { field.inside = false; });
    hero.addEventListener("pointerdown", function (e) {
      var r = hero.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
      if (ripples.length > 4) ripples.shift();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; }).observe(hero);
    }

    var draw = function (now) {
      var t = now * 0.001;
      if (!field.inside) {
        // drift on its own when nobody is pointing at it
        field.tx = W * (0.6 + 0.22 * Math.sin(t * 0.37));
        field.ty = H * (0.45 + 0.2 * Math.sin(t * 0.53 + 1.3));
      }
      field.x = lerp(field.x, field.tx, 0.08);
      field.y = lerp(field.y, field.ty, 0.08);
      field.strength = lerp(field.strength, field.inside ? 1 : 0.65, 0.05);

      ctx.clearRect(0, 0, W, H);
      var R = Math.min(W, H) * 0.26, R2 = 2 * R * R;
      var base = gap * 0.22;
      var hot = [];
      ripples = ripples.filter(function (rp) { return now - rp.t < 1800; });

      ctx.beginPath();
      for (var k = 0; k < pts.length; k += 2) {
        var x = pts[k], y = pts[k + 1];
        var a = Math.sin(x * 0.0055 + t * 0.35) * 1.4 + Math.cos(y * 0.0075 - t * 0.28) * 1.4 + Math.sin((x + y) * 0.0021 + t * 0.15) * 1.2;
        var dx = field.x - x, dy = field.y - y;
        var d2 = dx * dx + dy * dy;
        var m = Math.exp(-d2 / R2) * field.strength;
        var vx = Math.cos(a) * (1 - m) + (dx / (Math.sqrt(d2) + 0.001)) * m * 1.6;
        var vy = Math.sin(a) * (1 - m) + (dy / (Math.sqrt(d2) + 0.001)) * m * 1.6;
        for (var q = 0; q < ripples.length; q++) {
          var rp = ripples[q], age = (now - rp.t) / 1000;
          var rx = x - rp.x, ry = y - rp.y, rd = Math.sqrt(rx * rx + ry * ry) + 0.001;
          var ring = Math.exp(-Math.pow(rd - age * 650, 2) / 1800) * (1 - age / 1.8);
          vx += (rx / rd) * ring * 2.5; vy += (ry / rd) * ring * 2.5;
          m = Math.max(m, ring);
        }
        var vl = Math.sqrt(vx * vx + vy * vy) + 0.0001;
        var len = base + gap * 0.42 * m;
        var ux = (vx / vl) * len, uy = (vy / vl) * len;
        if (m > 0.12) { hot.push(x, y, ux, uy, m); continue; }
        ctx.moveTo(x - ux * 0.5, y - uy * 0.5);
        ctx.lineTo(x + ux * 0.5, y + uy * 0.5);
      }
      ctx.strokeStyle = "rgba(14,14,14,0.2)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1.6;
      for (var h = 0; h < hot.length; h += 5) {
        var hx = hot[h], hy = hot[h + 1], hux = hot[h + 2], huy = hot[h + 3], hm = hot[h + 4];
        ctx.globalAlpha = Math.min(1, 0.25 + hm);
        ctx.beginPath();
        ctx.moveTo(hx - hux * 0.5, hy - huy * 0.5);
        ctx.lineTo(hx + hux * 0.5, hy + huy * 0.5);
        ctx.stroke();
        if (hm > 0.45) {
          ctx.beginPath();
          ctx.arc(hx + hux * 0.5, hy + huy * 0.5, 1.8, 0, 6.2832);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    if (reduceMotion) {
      draw(0);
    } else {
      onTick(function (now) { if (heroVisible && !document.hidden) draw(now); });
    }
  }
})();
