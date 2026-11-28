/* Cinema layer — see cinema.css */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = () => innerWidth > 750;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  if (reduce) { root.classList.remove("cine-loading"); $(".intro")?.remove(); return; }
  root.classList.add("cine");

  /* ---------- Intro curtain ---------- */
  const intro = $(".intro");
  if (intro && root.classList.contains("cine-loading")) {
    const count = $(".intro-count", intro);
    const start = performance.now();
    const tick = now => {
      const t = clamp((now - start) / 1300);
      count.textContent = String(Math.round(ease(t) * 100)).padStart(3, "0");
      if (t < 1) requestAnimationFrame(tick);
      else {
        intro.classList.add("is-done");
        root.classList.remove("cine-loading");
        try { sessionStorage.setItem("ctIntro", "1"); } catch (e) {}
        setTimeout(() => intro.classList.add("is-gone"), 1100);
      }
    };
    requestAnimationFrame(tick);
  } else intro?.remove();

  /* ---------- Progress bar, cue, extra orbit ---------- */
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.append(bar);

  const hero = $(".hero");
  const stage = $(".hero-stage");
  const dish = $(".hero-dish");
  const orbit2 = document.createElement("span");
  orbit2.className = "hero-orbit-2"; orbit2.setAttribute("aria-hidden", "true");
  $(".hero-orbit").after(orbit2);
  const cue = document.createElement("div");
  cue.className = "hero-scroll-cue"; cue.setAttribute("aria-hidden", "true");
  cue.innerHTML = "<span>Scroll</span><i></i>";
  stage.append(cue);

  /* ---------- Text splitting ---------- */
  function splitChars(el) {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.innerHTML = "";
    [...text].forEach((c, i) => {
      const s = document.createElement("i");
      s.className = "ch"; s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--i", i);
      s.textContent = c === " " ? " " : c;
      el.append(s);
    });
  }
  splitChars($(".hero h1 > span"));
  splitChars($(".hero h1 > em"));

  const splitSel = "#story-title, #reel-title, #featured-title, #menu-title, #gallery-title, #visit-title, #parking-title";
  function splitWords(el) {
    const text = el.textContent.trim();
    el.innerHTML = "";
    text.split(/\s+/).forEach((word, i, arr) => {
      const w = document.createElement("span");
      w.className = "w";
      const inner = document.createElement("i");
      inner.textContent = word;
      w.style.setProperty("--i", i);
      inner.style.setProperty("--i", i);
      w.append(inner);
      el.append(w);
      if (i < arr.length - 1) el.append(" ");
    });
    el.classList.add("split");
  }
  const splitAll = () => $$(splitSel).forEach(splitWords);
  splitAll();

  /* ---------- Scramble ---------- */
  const glyphsLatin = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+/<>";
  const glyphsHeb = "אבגדהוזחטיכלמנסעפצקרשת";
  function scramble(el) {
    const final = el.dataset.final || el.textContent;
    el.dataset.final = final;
    const set = /[֐-׿]/.test(final) ? glyphsHeb : glyphsLatin;
    const total = 26;
    let frame = 0;
    clearInterval(el._sc);
    el._sc = setInterval(() => {
      frame++;
      const reveal = Math.floor((frame / total) * final.length);
      let out = "";
      for (let i = 0; i < final.length; i++) {
        const c = final[i];
        if (i < reveal || c === " " || c === "·") out += c;
        else out += set[Math.floor(Math.random() * set.length)];
      }
      el.textContent = out;
      if (frame >= total) { el.textContent = final; clearInterval(el._sc); }
    }, 38);
  }
  const scrambleEls = () => $$(".eyebrow");

  /* ---------- In-view observer ---------- */
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      if (el.classList.contains("split")) el.classList.add("is-in");
      if (el.classList.contains("eyebrow")) scramble(el);
      if (el.matches("[data-count]")) countUp(el);
      io.unobserve(el);
    }
  }, { threshold: .25 });
  const observeAll = () => {
    $$(splitSel).forEach(el => io.observe(el));
    scrambleEls().forEach(el => { if (!el.closest(".hero")) io.observe(el); });
  };
  observeAll();
  setTimeout(() => { const loc = $(".hero-location"); if (loc) scramble(loc); }, root.classList.contains("cine-loading") ? 1500 : 300);

  /* re-split after language switch (renderLanguage rewrites textContent) */
  new MutationObserver(() => {
    $$(".eyebrow").forEach(el => { clearInterval(el._sc); delete el.dataset.final; });
    splitAll();
    $$(splitSel).forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
      else io.observe(el);
    });
    $$(".eyebrow").forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) scramble(el); else io.observe(el);
    });
  }).observe(root, { attributes: true, attributeFilter: ["lang"] });

  /* ---------- Counters ---------- */
  const itemsTotal = $$("#menu .category li").length;
  const dishEl = $("[data-count='menu']");
  if (dishEl) dishEl.dataset.count = itemsTotal || 0;
  function countUp(el) {
    const target = Number(el.dataset.count) || 0;
    const t0 = performance.now();
    const step = now => {
      const t = clamp((now - t0) / 1600);
      el.textContent = Math.round(ease(t) * target) + (el.dataset.suffix || "");
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  $$("[data-count]").forEach(el => { el.textContent = "0"; io.observe(el); });

  /* ---------- Pinned horizontal reel (desktop) ---------- */
  const reel = $(".photo-reel");
  const track = $("#reel-track");
  let reelPinned = false;
  const reelSticky = document.createElement("div");
  reelSticky.className = "reel-sticky";
  const reelBar = document.createElement("div");
  reelBar.className = "reel-bar"; reelBar.innerHTML = "<i></i>";
  const counter = document.createElement("span");
  counter.className = "reel-count"; counter.setAttribute("aria-hidden", "true");
  $(".reel-head", reel).append(counter);
  function setupReel() {
    const want = innerWidth > 900;
    if (want && !reelPinned) {
      reelSticky.append(...reel.children);
      reelSticky.append(reelBar);
      reel.append(reelSticky);
      reel.classList.add("is-pinned");
      reelPinned = true;
    } else if (!want && reelPinned) {
      reelBar.remove();
      reel.append(...reelSticky.children);
      reelSticky.remove();
      reel.classList.remove("is-pinned");
      reel.style.height = ""; track.style.transform = "";
      reelPinned = false;
    }
    if (reelPinned) {
      const dist = Math.max(0, track.scrollWidth - innerWidth);
      reel.style.height = `${innerHeight + dist}px`;
      reel._dist = dist;
    }
  }

  /* ---------- Hero pin ---------- */
  function setupHero() { hero.classList.toggle("is-pinned", desktop()); }

  /* ---------- Marquees ---------- */
  const marquees = $$(".marquee-track").map((el, i) => {
    el.append(...[...el.children].map(n => n.cloneNode(true)));
    $$("*", el).forEach((n, k) => { if (k >= el.children.length / 2) n.setAttribute("aria-hidden", "true"); });
    return { el, x: 0, dir: i % 2 ? 1 : -1 };
  });

  /* ---------- Zoom reveal ---------- */
  const zoom = $(".zoom-reveal");

  /* ---------- Parallax ---------- */
  const para = $$("[data-speed]");

  /* ---------- Scroll loop ---------- */
  let lastY = scrollY, velocity = 0, mouseX = 0, mouseY = 0, smx = 0, smy = 0;
  function frame() {
    const y = scrollY;
    velocity += ((y - lastY) - velocity) * .12;
    lastY = y;
    const vh = innerHeight;
    bar.style.setProperty("--sp", clamp(y / (document.documentElement.scrollHeight - vh)));

    // hero
    const hr = hero.getBoundingClientRect();
    const hp = clamp(-hr.top / Math.max(1, desktop() ? hero.offsetHeight - vh : hero.offsetHeight));
    hero.style.setProperty("--p", hp.toFixed(4));
    smx += (mouseX - smx) * .08; smy += (mouseY - smy) * .08;
    if (dish) {
      const e = ease(hp);
      dish.style.setProperty("--rot", `${(-e * 48 + smx * 6).toFixed(2)}deg`);
      dish.style.setProperty("--sc", (1 + e * (desktop() ? .55 : .2)).toFixed(4));
      dish.style.setProperty("--ty", `${(e * (desktop() ? 60 : 30)).toFixed(1)}px`);
      dish.style.setProperty("--mx", `${(smx * 18).toFixed(1)}px`);
      dish.style.setProperty("--my", `${(smy * 14).toFixed(1)}px`);
      dish.style.setProperty("--gx", (smx * .5 + .5).toFixed(3));
      dish.style.setProperty("--gy", (smy * .5 + .5).toFixed(3));
    }

    // marquees: base speed + scroll velocity boost
    const boost = clamp(Math.abs(velocity) * .35, 0, 18);
    const vdir = velocity < 0 ? -1 : 1;
    for (const m of marquees) {
      const half = m.el.scrollWidth / 2;
      m.x += m.dir * (0.6 + boost) * vdir;
      if (m.x <= -half) m.x += half;
      if (m.x > 0) m.x -= half;
      m.el.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0) skewX(${clamp(-velocity * .25, -10, 10).toFixed(2)}deg)`;
    }

    // zoom reveal
    if (zoom) {
      const zr = zoom.getBoundingClientRect();
      const zp = clamp(-zr.top / Math.max(1, zoom.offsetHeight - vh));
      const g = ease(clamp(zp / .6));
      const iy = desktop() ? 28 : 26, ix = desktop() ? 34 : 14;
      zoom.style.setProperty("--zi-y", `${(iy * (1 - g)).toFixed(2)}%`);
      zoom.style.setProperty("--zi-x", `${(ix * (1 - g)).toFixed(2)}%`);
      zoom.style.setProperty("--zr", `${(24 * (1 - g)).toFixed(1)}px`);
      zoom.style.setProperty("--zs", (1.35 - g * .35 + clamp((zp - .6) / .4) * .08).toFixed(4));
      zoom.style.setProperty("--zt", ease(clamp((zp - .45) / .4)).toFixed(4));
      zoom.style.setProperty("--zd", clamp((zp - .5) / .3).toFixed(3));
      zoom.style.setProperty("--zc", clamp((zp - .7) / .2).toFixed(3));
    }

    // reel
    if (reelPinned) {
      const rr = reel.getBoundingClientRect();
      const rp = clamp(-rr.top / Math.max(1, reel.offsetHeight - vh));
      track.style.transform = `translate3d(${(-rp * reel._dist).toFixed(1)}px,0,0)`;
      reel.style.setProperty("--rp", rp.toFixed(4));
      reel.style.setProperty("--skew", `${clamp(-velocity * .18, -7, 7).toFixed(2)}deg`);
      const n = track.children.length;
      const idx = Math.min(n, 1 + Math.floor(rp * n));
      const label = `${String(idx).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
      if (counter.textContent !== label) counter.textContent = label;
    } else if (counter.textContent) counter.textContent = "";

    // parallax
    for (const el of para) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty("--py", `${(-c * Number(el.dataset.speed) * 100).toFixed(1)}px`);
    }
    requestAnimationFrame(frame);
  }

  addEventListener("pointermove", e => {
    mouseX = (e.clientX / innerWidth) * 2 - 1;
    mouseY = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  const layout = () => { setupHero(); setupReel(); };
  addEventListener("resize", layout);
  addEventListener("load", layout);
  layout();
  requestAnimationFrame(frame);

  /* ---------- 3D tilt on feature cards ---------- */
  if (finePointer) {
    $$(".feature, .story-photo, .parking-map").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
      card.style.transition = "transform .5s cubic-bezier(.2,.8,.2,1)";
    });

    /* ---------- Magnetic buttons ---------- */
    $$(".solid, .outline, .contact-float, .reel-controls button, .menu-tabs button").forEach(btn => {
      btn.classList.add("magnetic");
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * .28}px, ${y * .38}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });

    /* ---------- Custom cursor ---------- */
    const dot = document.createElement("div"); dot.className = "cursor-dot";
    const ring = document.createElement("div"); ring.className = "cursor-ring"; ring.innerHTML = "<b></b>";
    document.body.append(dot, ring);
    root.classList.add("cursor-hidden");
    let cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
    addEventListener("pointermove", e => {
      if (root.classList.contains("cursor-hidden")) { rx = e.clientX; ry = e.clientY; root.classList.remove("cursor-hidden"); }
      cx = e.clientX; cy = e.clientY;
      dot.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      const t = e.target;
      const view = t.closest?.(".reel-track li, .gallery-photos img, .feature, .story-photo, .zoom-frame");
      const link = t.closest?.("a, button");
      ring.classList.toggle("is-view", !!view && !link);
      ring.classList.toggle("is-link", !!link);
      ring.querySelector("b").textContent = root.lang === "he" ? "צפו" : "View";
    }, { passive: true });
    document.addEventListener("pointerleave", () => root.classList.add("cursor-hidden"));
    document.addEventListener("pointerenter", () => root.classList.remove("cursor-hidden"));
    (function follow() {
      rx += (cx - rx) * .16; ry += (cy - ry) * .16;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(follow);
    })();
  }
})();
