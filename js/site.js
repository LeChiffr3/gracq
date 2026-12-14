/* gracq — hero map. No dependencies. */
(function () {
  'use strict';

  /* ---- Map: one path per test region, data in js/map-data.js ---- */
  var data = window.GRACQ_MAP;
  var box = document.querySelector('[data-map]');
  if (data && box) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + data.w + ' ' + data.h);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Map of ' + data.regions.length + ' test regions across ' +
      Object.keys(data.countries).length + ' European countries');

    var byCountry = {};
    var frag = document.createDocumentFragment();
    data.regions.forEach(function (r) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', r[2]);
      p.dataset.label = r[1] + ' · ' + data.countries[r[0]];
      (byCountry[r[0]] = byCountry[r[0]] || []).push(p);
      frag.appendChild(p);
    });
    svg.appendChild(frag);
    box.insertBefore(svg, box.firstChild);

    var count = document.querySelector('[data-map-count]');
    if (count) count.textContent = data.regions.length.toLocaleString('en');

    /* Tooltip */
    var tip = box.querySelector('.map-tip');
    var hovering = false;
    svg.addEventListener('pointermove', function (e) {
      var label = e.target.dataset && e.target.dataset.label;
      hovering = !!label;
      if (!label) { tip.classList.remove('is-on'); return; }
      var b = box.getBoundingClientRect();
      tip.textContent = label;
      tip.style.left = (e.clientX - b.left) + 'px';
      tip.style.top = (e.clientY - b.top) + 'px';
      tip.classList.add('is-on');
    });
    svg.addEventListener('pointerleave', function () { hovering = false; tip.classList.remove('is-on'); });

    /* Illustration: one country at a time, a few regions as test, the rest as control. */
    var now = document.querySelector('[data-map-now]');
    var tour = ['FR', 'DE', 'IT', 'GB', 'ES', 'NL', 'BE', 'AT', 'CH', 'PT'].filter(function (c) { return byCountry[c]; });
    var lit = [];
    var step = 0;

    function show(code) {
      lit.forEach(function (p) { p.classList.remove('is-test', 'is-control'); });
      lit = byCountry[code].slice();
      var pool = lit.slice();
      var nTest = Math.max(2, Math.round(pool.length * 0.14));
      for (var i = 0; i < nTest; i++) {
        var k = Math.floor(Math.random() * pool.length);
        pool.splice(k, 1)[0].classList.add('is-test');
      }
      pool.forEach(function (p) { p.classList.add('is-control'); });
      if (now) now.textContent = 'A geo experiment in ' + (code === 'GB' || code === 'NL' ? 'the ' : '') + data.countries[code];
    }

    show(tour[0]);
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still) {
      setInterval(function () {
        if (hovering || document.hidden) return;
        step = (step + 1) % tour.length;
        show(tour[step]);
      }, 3800);
    }
  }
})();
