/* ==========================================================================
   THE PYQ DROP — BIT HUB THETA
   Cinematic intro engine. Vanilla JS, no dependencies.
   The final screen lives in plain HTML; this file only adds the experience.
   ========================================================================== */
(function () {
  "use strict";

  window.THETA_BOOTED = true;

  var root = document.documentElement;
  var body = document.body;

  /** Last-resort fallback: show the final message, whatever happened. */
  function failSafe() {
    body.classList.remove("is-playing");
    body.classList.add("is-final");
  }

  try {
    init();
  } catch (err) {
    if (window.console) console.error(err);
    failSafe();
  }

  function init() {
    var reduceMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var reduceMotion = !!(reduceMotionQuery && reduceMotionQuery.matches);

    /* ---------- Viewport height fix for in-app browsers ---------- */
    function setVh() {
      root.style.setProperty("--vh", window.innerHeight * 0.01 + "px");
    }
    setVh();
    window.addEventListener("resize", setVh, { passive: true });

    /* ---------- Split text into masked words ---------- */
    var splitTargets = document.querySelectorAll("[data-split]");
    Array.prototype.forEach.call(splitTargets, function (el) {
      var counter = { i: 0 };
      splitNode(el, counter);
    });

    function splitNode(node, counter) {
      var children = Array.prototype.slice.call(node.childNodes);
      children.forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(" "));
            } else {
              var w = document.createElement("span");
              w.className = "w";
              var wi = document.createElement("span");
              wi.className = "wi";
              wi.style.setProperty("--i", counter.i++);
              wi.textContent = part;
              w.appendChild(wi);
              frag.appendChild(w);
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          splitNode(child, counter);
        }
      });
    }

    /* ---------- Particles ---------- */
    var particles = createParticles(document.getElementById("particles"), reduceMotion);

    /* ---------- Pointer / tilt parallax ---------- */
    if (!reduceMotion) setupParallax();

    /* ---------- Timeline ---------- */
    var scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
    var segs = Array.prototype.slice.call(document.querySelectorAll(".progress__seg > i"));
    var heroLogo = document.getElementById("heroLogo");
    var skipBtn = document.getElementById("skip");
    var replayBtn = document.getElementById("replay");
    var headline = document.getElementById("finalHeadline");

    var starts = [];
    var total = 0;
    scenes.forEach(function (s) {
      var dur = parseInt(s.getAttribute("data-dur"), 10) || 3000;
      s.style.setProperty("--dur", dur + "ms");
      starts.push({ start: total, dur: dur });
      total += dur;
    });

    var events = buildEvents();
    var state = { playing: false, elapsed: 0, last: 0, idx: 0, raf: 0 };

    function buildEvents() {
      var ev = [];
      scenes.forEach(function (scene, i) {
        var t0 = starts[i].start;
        ev.push({ t: t0, fn: function () { enterScene(i); } });
        Array.prototype.forEach.call(scene.querySelectorAll("[data-at]"), function (el) {
          var at = parseInt(el.getAttribute("data-at"), 10) || 0;
          ev.push({ t: t0 + at, fn: function () { el.classList.add("in"); } });
          var out = el.getAttribute("data-out");
          if (out) ev.push({ t: t0 + parseInt(out, 10), fn: function () { el.classList.add("out"); } });
        });
      });

      // Grand reveal choreography (scene 4)
      var r = starts[3].start;
      ev.push({ t: r + 2250, fn: function () { particles.converge(logoCenter()); } });
      ev.push({ t: r + 2650, fn: function () {
        body.classList.add("fx-burst");
        particles.burst(logoCenter());
      } });
      ev.push({ t: r + 4600, fn: function () { body.classList.remove("fx-burst"); } });
      ev.push({ t: total, fn: function () { showFinal(false); } });

      ev.sort(function (a, b) { return a.t - b.t; });
      return ev;
    }

    function logoCenter() {
      var frame = heroLogo && heroLogo.querySelector(".hero-logo__frame");
      if (!frame) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      var rc = frame.getBoundingClientRect();
      return { x: rc.left + rc.width / 2, y: rc.top + rc.height / 2 };
    }

    function enterScene(i) {
      body.setAttribute("data-scene", String(i + 1));
      scenes.forEach(function (s, j) {
        if (j === i) {
          s.classList.remove("is-leaving");
          s.classList.add("is-active");
        } else if (s.classList.contains("is-active")) {
          s.classList.remove("is-active");
          s.classList.add("is-leaving");
          (function (el) {
            setTimeout(function () { el.classList.remove("is-leaving"); }, 900);
          })(s);
        }
      });
      if (i === 1) particles.setMode("drift", 0.6);
      if (i === 2) particles.setMode("drift", 1);
      if (i === 3) particles.setMode("drift", 0.8);
    }

    function tick(now) {
      if (!state.playing) return;
      var dt = Math.min(now - state.last, 100); // cap: background tabs don't jump ahead
      state.last = now;
      state.elapsed += dt;

      while (state.idx < events.length && events[state.idx].t <= state.elapsed) {
        events[state.idx++].fn();
        if (!state.playing) return;
      }

      for (var k = 0; k < segs.length; k++) {
        var p = (state.elapsed - starts[k].start) / starts[k].dur;
        p = p < 0 ? 0 : p > 1 ? 1 : p;
        segs[k].style.transform = "scaleX(" + p.toFixed(4) + ")";
      }

      state.raf = requestAnimationFrame(tick);
    }

    function resetScenes() {
      Array.prototype.forEach.call(document.querySelectorAll(".intro .in, .intro .out"), function (el) {
        el.classList.remove("in", "out");
      });
      scenes.forEach(function (s) { s.classList.remove("is-active", "is-leaving"); });
      segs.forEach(function (s) { s.style.transform = "scaleX(0)"; });
      body.classList.remove("fx-burst", "is-final");
    }

    function play() {
      cancelAnimationFrame(state.raf);
      resetScenes();
      window.scrollTo(0, 0);
      body.classList.add("is-playing");
      body.setAttribute("data-scene", "1");
      particles.setMode("drift", 1);
      state.playing = true;
      state.elapsed = 0;
      state.idx = 0;
      state.last = performance.now();
      state.raf = requestAnimationFrame(tick);
    }

    function showFinal(skipped) {
      state.playing = false;
      cancelAnimationFrame(state.raf);
      segs.forEach(function (s) { s.style.transform = "scaleX(1)"; });
      body.classList.remove("is-playing", "fx-burst");
      body.classList.add("is-final");
      body.setAttribute("data-scene", "final");
      particles.setMode("calm", 0.55);
      // Hand focus to the headline so keyboard & screen-reader users land on the message.
      setTimeout(function () {
        try { headline.focus({ preventScroll: true }); } catch (e) { headline.focus(); }
      }, skipped ? 50 : 400);
    }

    skipBtn.addEventListener("click", function () { showFinal(true); });
    replayBtn.addEventListener("click", play);
    document.addEventListener("keydown", function (e) {
      if (state.playing && (e.key === "Escape" || e.key === "Esc")) showFinal(true);
    });

    /* ---------- Start once fonts are ready (max ~900ms wait) ---------- */
    var started = false;
    function start() {
      if (started) return;
      started = true;
      play();
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(start, start);
      setTimeout(start, 900);
    } else {
      start();
    }
  }

  /* ========================================================================
     Particle field — lightweight 2D canvas, warm orange embers.
     Modes: drift (ambient), converge (pulled into the logo), burst, calm.
     ======================================================================== */
  function createParticles(canvas, reduceMotion) {
    var noop = { setMode: function () {}, converge: function () {}, burst: function () {} };
    if (!canvas || !canvas.getContext || reduceMotion) {
      if (canvas) canvas.style.display = "none";
      return noop;
    }
    var ctx = canvas.getContext("2d");
    if (!ctx) return noop;

    var dpr = 1;
    var W = 0;
    var H = 0;
    var list = [];
    var mode = "drift";
    var intensity = 1;     // target global alpha multiplier
    var alphaMul = 0;      // eased alpha multiplier
    var target = { x: 0, y: 0 };
    var running = true;
    var last = performance.now();
    var COLORS = ["237,123,40", "198,93,30", "243,140,62"];

    function resize() {
      var isSmall = Math.min(window.innerWidth, window.innerHeight) < 600;
      dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.max(38, Math.min(110, (W * H) / 13000)));
      while (list.length < count) list.push(spawn(true));
      if (list.length > count) list.length = count;
    }

    function spawn(anywhere) {
      var r = Math.random();
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 10,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -(0.06 + Math.random() * 0.22),
        r: r < 0.75 ? 0.6 + Math.random() * 1.1 : 1.6 + Math.random() * 1.4,
        a: 0.25 + Math.random() * 0.6,
        tw: Math.random() * Math.PI * 2,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        life: 1
      };
    }

    function setMode(m, k) {
      mode = m;
      intensity = typeof k === "number" ? k : 1;
    }

    function converge(pt) {
      target = pt;
      mode = "converge";
      intensity = 1;
    }

    function burst(pt) {
      target = pt;
      mode = "drift";
      intensity = 1;
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var ang = Math.random() * Math.PI * 2;
        var sp = 2.5 + Math.random() * 7;
        p.x = pt.x + Math.cos(ang) * 6;
        p.y = pt.y + Math.sin(ang) * 6;
        p.vx = Math.cos(ang) * sp;
        p.vy = Math.sin(ang) * sp;
        p.a = 0.4 + Math.random() * 0.6;
        p.life = 1;
      }
    }

    function step(now) {
      if (!running) return;
      var dt = Math.min((now - last) / 16.67, 3);
      last = now;
      alphaMul += (intensity - alphaMul) * 0.04 * dt;

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        p.tw += 0.03 * dt;

        if (mode === "converge") {
          var dx = target.x - p.x;
          var dy = target.y - p.y;
          var d = Math.sqrt(dx * dx + dy * dy) || 1;
          var pull = 0.55 + 220 / (d + 40);
          // pull + gentle swirl
          p.vx += ((dx / d) * pull - (dy / d) * 0.35) * 0.09 * dt;
          p.vy += ((dy / d) * pull + (dx / d) * 0.35) * 0.09 * dt;
          p.vx *= 0.93;
          p.vy *= 0.93;
          if (d < 26) p.life -= 0.08 * dt;
        } else {
          // ease back to calm drift
          var damp = Math.pow(0.965, dt);
          p.vx = p.vx * damp + (1 - damp) * (Math.sin(p.tw * 0.5) * 0.06);
          p.vy = p.vy * damp + (1 - damp) * (mode === "calm" ? -0.12 : -0.2);
          if (p.life < 1) p.life = Math.min(1, p.life + 0.01 * dt);
        }

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.y < -20 || p.x < -40 || p.x > W + 40 || p.y > H + 40 || p.life <= 0) {
          if (mode !== "converge") {
            var np = spawn(false);
            np.x = Math.random() * W;
            list[i] = np;
            p = np;
          } else {
            p.life = 0;
          }
        }

        var alpha = p.a * alphaMul * Math.max(p.life, 0) * (0.65 + 0.35 * Math.sin(p.tw));
        if (alpha <= 0.01) continue;

        if (p.r > 1.8) {
          ctx.fillStyle = "rgba(" + p.c + "," + (alpha * 0.18).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.2832);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(" + p.c + "," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      requestAnimationFrame(step);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        running = false;
      } else if (!running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(step);
      }
    });

    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(resize, 120);
    }, { passive: true });

    resize();
    requestAnimationFrame(step);

    return { setMode: setMode, converge: converge, burst: burst };
  }

  /* ========================================================================
     Parallax — pointer on desktop, gentle tilt on Android (no permission prompt)
     ======================================================================== */
  function setupParallax() {
    var root = document.documentElement;
    var tx = 0, ty = 0, cx = 0, cy = 0, pending = false;

    function apply() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      root.style.setProperty("--px", cx.toFixed(3));
      root.style.setProperty("--py", cy.toFixed(3));
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        requestAnimationFrame(apply);
      } else {
        pending = false;
      }
    }
    function queue() {
      if (!pending) {
        pending = true;
        requestAnimationFrame(apply);
      }
    }

    if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      window.addEventListener("pointermove", function (e) {
        tx = (e.clientX / window.innerWidth) * 2 - 1;
        ty = (e.clientY / window.innerHeight) * 2 - 1;
        queue();
      }, { passive: true });
    } else if ("DeviceOrientationEvent" in window && typeof window.DeviceOrientationEvent.requestPermission !== "function") {
      window.addEventListener("deviceorientation", function (e) {
        if (e.gamma == null || e.beta == null) return;
        tx = Math.max(-1, Math.min(1, e.gamma / 30));
        ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
        queue();
      }, { passive: true });
    }
  }
})();
