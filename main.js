(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Light image protection (deters casual saving only) ---------- */
  function inFigure(el) { return el && el.closest && (el.closest('figure') || el.closest('.thumb')); }
  document.addEventListener('contextmenu', function (e) { if (inFigure(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (inFigure(e.target)) e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) e.preventDefault();
  });

  /* ---------- Hero: pipeline free spans under current-induced VIV (illustrative) ---------- */
  var svg = document.getElementById('viv');
  if (svg) {
    var NS = 'http://www.w3.org/2000/svg';
    var W = 800, base = 222;
    var valleys = [{ c: 330, w: 95, d: 58 }, { c: 600, w: 70, d: 46 }];
    function seabed(x) {
      var y = base;
      valleys.forEach(function (v) { y += v.d * Math.exp(-Math.pow((x - v.c) / v.w, 4)); });
      return y + 0.9 * (1 + Math.sin(x / 6.5));          // small sand ripples, never above base
    }
    function spanShape(x, v) {
      var half = v.w * 1.25;
      if (Math.abs(x - v.c) >= half) return 0;
      var s = Math.cos((x - v.c) / half * Math.PI / 2);
      return s * s;
    }
    function pipeStatic(x) {
      var y = base;
      valleys.forEach(function (v) { y += v.d * 0.42 * spanShape(x, v); });
      return Math.min(y, seabed(x)) - 5;
    }
    var N = 200, xs = [];
    for (var i = 0; i <= N; i++) xs.push(i * W / N);
    function line(fy) { return 'M' + xs.map(function (x) { return x.toFixed(1) + ' ' + fy(x).toFixed(1); }).join(' L'); }
    document.getElementById('viv-seabed').setAttribute('d', 'M0 300 L' + xs.map(function (x) { return x.toFixed(1) + ' ' + seabed(x).toFixed(1); }).join(' L') + ' L' + W + ' 300 Z');
    document.getElementById('viv-seabed-line').setAttribute('d', line(seabed));
    document.getElementById('viv-shadow').setAttribute('d', line(function (x) { return seabed(x) + 1; }));
    var edge = document.getElementById('viv-edge');
    var pipe = document.getElementById('viv-pipe');
    var shine = document.getElementById('viv-shine');

    // current: flowing streamlines
    var streamsG = document.getElementById('viv-streams');
    var streams = [];
    for (var k = 0; k < 5; k++) {
      var y0 = 50 + k * 32, ph = k * 1.7, amp = 4 + (k % 3) * 2;
      var d = 'M-20 ' + y0;
      for (var x = -20; x <= W + 20; x += 20) d += ' L' + x + ' ' + (y0 + amp * Math.sin(x / 70 + ph)).toFixed(1);
      var base_ = document.createElementNS(NS, 'path');
      base_.setAttribute('d', d); base_.setAttribute('class', 'stream-base');
      streamsG.appendChild(base_);
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d); p.setAttribute('class', 'stream');
      p.style.strokeDasharray = (60 + k * 12) + ' ' + (420 + k * 40);
      streamsG.appendChild(p);
      streams.push({ el: p, speed: 70 + (k % 3) * 25, off: k * 137 });
    }
    // current: drifting suspended particles
    var partsG = document.getElementById('viv-particles');
    var parts = [];
    for (var q = 0; q < 34; q++) {
      var c = document.createElementNS(NS, 'circle');
      var r = 0.8 + Math.random() * 1.6;
      c.setAttribute('r', r.toFixed(2)); c.setAttribute('class', 'particle');
      partsG.appendChild(c);
      parts.push({ el: c, x: Math.random() * W, y: 30 + Math.random() * 190, v: 25 + Math.random() * 35, ph: Math.random() * 6.28 });
    }

    function draw(t) {
      var a1 = 8 * Math.sin(t * 2.4), a2 = 5.5 * Math.sin(t * 3.1 + 1.2);
      var fy = function (x) { return pipeStatic(x) + a1 * spanShape(x, valleys[0]) + a2 * spanShape(x, valleys[1]); };
      var d = line(fy);
      edge.setAttribute('d', d); pipe.setAttribute('d', d);
      shine.setAttribute('d', line(function (x) { return fy(x) - 2.2; }));
      streams.forEach(function (s) { s.el.style.strokeDashoffset = (-(t * s.speed + s.off)).toFixed(1); });
      parts.forEach(function (o) {
        var x = (o.x + t * o.v) % (W + 20) - 10;
        var y = o.y + 3 * Math.sin(t * 0.8 + o.ph);
        o.el.setAttribute('cx', x.toFixed(1)); o.el.setAttribute('cy', y.toFixed(1));
      });
    }
    if (reduceMotion) {
      draw(0);
    } else {
      var t0 = null, running = true;
      var loop = function (ts) {
        if (!t0) t0 = ts;
        if (running) draw((ts - t0) / 1000);
        requestAnimationFrame(loop);
      };
      draw(0);
      requestAnimationFrame(loop);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { running = es[0].isIntersecting; }).observe(svg);
      }
    }
  }

  /* ---------- Count-up numbers ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var target = +el.getAttribute('data-count');
    if (reduceMotion) { el.textContent = target; return; }
    var start = null, dur = 1200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Project filter ---------- */
  var chips = document.querySelectorAll('.chip');
  var tagged = document.querySelectorAll('[data-tags]');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (o) {
        var on = o === c;
        o.classList.toggle('active', on);
        o.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      tagged.forEach(function (el) {
        var show = f === 'all' || el.getAttribute('data-tags').split(' ').indexOf(f) >= 0;
        el.hidden = !show;
        if (show) el.classList.add('in');
      });
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lastFocus = null;
  function openLb(fig) {
    var img = fig.querySelector('img');
    var cap = fig.querySelector('figcaption');
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : '';
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.classList.add('lb-open');
    lb.querySelector('.lb-close').focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.classList.remove('lb-open');
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('.project figure').forEach(function (fig) {
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', 'Enlarge figure');
    fig.addEventListener('click', function () { openLb(fig); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(fig); }
    });
  });
  if (lb) {
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-close')) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
  }

  /* ---------- Active nav link and back-to-top ---------- */
  var navLinks = document.querySelectorAll('.nav ul a');
  var groups = { projects: ['projects', 'thesis', 'floating', 'ngl', 'coastal', 'terminal', 'hdpe', 'metocean', 'fe'], experience: ['experience'], skills: ['skills'], contact: ['contact'] };
  var current = null;
  function setActive(id) {
    var key = null;
    Object.keys(groups).forEach(function (k) { if (groups[k].indexOf(id) >= 0) key = k; });
    if (key === current) return;
    current = key;
    navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + key); });
  }
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { so.observe(s); });
  }
  var top = document.getElementById('totop');
  window.addEventListener('scroll', function () {
    top.classList.toggle('show', window.scrollY > 900);
    if (window.scrollY < 300) setActive('top');
  }, { passive: true });
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* ---------- Hero parallax (desktop pointer only) ---------- */
  var heroEl = document.querySelector('.hero');
  var bgEl = document.querySelector('.hero-bg');
  if (heroEl && bgEl && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0;
    heroEl.addEventListener('mousemove', function (e) {
      var r = heroEl.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * -30;
      ty = 0;
    });
    heroEl.addEventListener('mouseleave', function () { tx = 0; ty = 0; });
    (function ease() {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      bgEl.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
      requestAnimationFrame(ease);
    })();
  }

  /* ---------- Show full details ---------- */
  document.querySelectorAll('.more-btn').forEach(function (btn) {
    var box = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      box.hidden = open;
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      btn.textContent = open ? 'Show full details' : 'Show less';
    });
  });
})();
