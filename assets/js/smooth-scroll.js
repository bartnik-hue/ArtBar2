/* Płynne, wygładzone przewijanie kółkiem myszy (z bezwładnością). Bez zależności.
   Działa na stronie i w przewijanych oknach (np. okno działu). Pomija ekran dotykowy,
   prefers-reduced-motion i Ctrl+kółko (zoom). Model 3D z własnym zoomem przejmuje kółko sam (preventDefault). */
(function () {
  'use strict';
  if (window.__artbarSmoothScroll) return;
  window.__artbarSmoothScroll = true;
  var mq = window.matchMedia;
  if (mq && (mq('(prefers-reduced-motion: reduce)').matches || mq('(pointer: coarse)').matches)) return;

  var EASE = 0.12;       // 0..1 — mniejsza wartość = bardziej wygładzone
  var STEP = 1;          // mnożnik długości kroku kółka
  var states = new WeakMap();
  var active = new Set();
  var raf = 0;
  var root = document.scrollingElement || document.documentElement;

  function maxScroll(el) { return el === root ? root.scrollHeight - window.innerHeight : el.scrollHeight - el.clientHeight; }
  function getTop(el) { return el === root ? (window.pageYOffset || root.scrollTop) : el.scrollTop; }
  function setTop(el, y) {
    if (el === root) window.scrollTo({ top: y, behavior: 'instant' });
    else el.scrollTo({ top: y, behavior: 'instant' });
  }

  function findScroller(node, dy) {
    while (node && node !== document.body && node !== document.documentElement) {
      if (node.nodeType === 1) {
        var cs = getComputedStyle(node);
        var oy = cs.overflowY;
        if ((oy === 'auto' || oy === 'scroll') && node.scrollHeight > node.clientHeight + 1) {
          var atTop = node.scrollTop <= 0, atEnd = node.scrollTop >= node.scrollHeight - node.clientHeight - 1;
          if ((dy < 0 && !atTop) || (dy > 0 && !atEnd)) return node;
          if (cs.overscrollBehaviorY === 'contain' || cs.overscrollBehaviorY === 'none') return node;
        }
      }
      node = node.parentNode;
    }
    return root;
  }

  function tick() {
    raf = 0;
    active.forEach(function (el) {
      var st = states.get(el);
      var cur = getTop(el);
      var diff = st.target - cur;
      if (Math.abs(diff) < 0.4) { setTop(el, st.target); st.anim = false; active.delete(el); return; }
      st.pos = cur + diff * EASE;
      setTop(el, st.pos);
    });
    if (active.size) raf = requestAnimationFrame(tick);
  }

  window.addEventListener('wheel', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.deltaX && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var t = e.target;
    if (t && t.closest && t.closest('[data-no-smooth], textarea, select, iframe')) return;
    var dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 32; else if (e.deltaMode === 2) dy *= window.innerHeight;
    if (!dy) return;
    var el = findScroller(t, dy);
    var max = maxScroll(el);
    if (max <= 0) return;
    var st = states.get(el);
    if (!st) { st = { target: getTop(el), anim: false }; states.set(el, st); }
    if (!st.anim) st.target = getTop(el);
    st.target = Math.max(0, Math.min(max, st.target + dy * STEP));
    e.preventDefault();
    st.anim = true;
    active.add(el);
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: false });

  // Klawiatura, pasek przewijania lub przewinięcie programowe przerywa animację
  ['keydown', 'mousedown', 'touchstart'].forEach(function (n) {
    window.addEventListener(n, function () { active.forEach(function (el) { states.get(el).anim = false; }); active.clear(); }, true);
  });
})();
