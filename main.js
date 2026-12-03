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

  /* ---------- Hero: pipeline free span under VIV (illustrative) ---------- */
  var svg = document.getElementById('viv');
  if (svg) {
    var W = 800, base = 200;
    var valleys = [{ c: 330, w: 95, d: 80 }, { c: 600, w: 70, d: 62 }];
    function seabed(x) {
      var y = base;
      valleys.forEach(function (v) {
        var t = (x - v.c) / v.w;
        y += v.d * Math.exp(-Math.pow(t, 4));
      });
      return y;
    }
    // span shape: pipe bridges each valley with a shallow sag
    function pipeStatic(x) {
      var y = base;
      valleys.forEach(function (v) {
        var half = v.w * 1.25;
        if (Math.abs(x - v.c) < half) {
          var s = Math.cos((x - v.c) / half * Math.PI / 2);
          y += v.d * 0.42 * s * s;
        }
      });
      return Math.min(y, seabed(x)) - 5;
    }
    function modeShape(x, v) {
      var half = v.w * 1.25;
      if (Math.abs(x - v.c) >= half) return 0;
      var s = Math.cos((x - v.c) / half * Math.PI / 2);
      return s * s;
    }
    var N = 160, xs = [];
    for (var i = 0; i <= N; i++) xs.push(i * W / N);
    var bedD = 'M0 300 ' + xs.map(function (x) { return 'L' + x.toFixed(1) + ' ' + seabed(x).toFixed(1); }).join(' ') + ' L' + W + ' 300 Z';
    var bedLine = 'M' + xs.map(function (x) { return x.toFixed(1) + ' ' + seabed(x).toFixed(1); }).join(' L');
    document.getElementById('viv-seabed').setAttribute('d', bedD);
    document.getElementById('viv-seabed-line').setAttribute('d', bedLine);
    var pipe = document.getElementById('viv-pipe');

    // current arrows
    var flow = document.getElementById('viv-flow');
    var ns = 'http://www.w3.org/2000/svg';
    var arrows = [];
    for (var a = 0; a < 6; a++) {
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M0 0 h26 m-6 -4 l6 4 l-6 4');
      flow.appendChild(p);
      arrows.push({ el: p, x: a * 140, y: 120 + (a % 3) * 22 });
    }

    function draw(t) {
      var amp1 = 9 * Math.sin(t * 2.4), amp2 = 6 * Math.sin(t * 3.1 + 1.2);
      var d = 'M' + xs.map(function (x) {
        var y = pipeStatic(x) + amp1 * modeShape(x, valleys[0]) + amp2 * modeShape(x, valleys[1]);
        return x.toFixed(1) + ' ' + y.toFixed(1);
      }).join(' L');
      pipe.setAttribute('d', d);
      arrows.forEach(function (o) {
        var x = (o.x + t * 40) % (W + 60) - 40;
        o.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + o.y + ')');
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
      tx = ((e.clientX - r.left) / r.width - 0.5) * -24;
      ty = ((e.clientY - r.top) / r.height - 0.5) * -16;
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
