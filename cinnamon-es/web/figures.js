/* CinnaGrade ES: inline SVG illustrations for the answer options and number questions.
 * Offline only: every figure is an inline SVG string built here (no images, fonts or CDNs).
 *   window.CINNA_FIGURES.options[attr][value] -> '<svg ...>'   (viewBox 0 0 160 110)
 *   window.CINNA_FIGURES.guides[attr]         -> '<svg ...>'   (viewBox 0 0 240 150)
 * Every gradient/filter id is prefixed with the figure id, because many SVGs share one page.
 * Elements with data-val inside a guide are clickable reference swatches (see app.js).
 */
(function () {
  'use strict';

  // ------------------------------------------------------------------ helpers
  function n(v) { return Math.round(v * 10) / 10; }
  function rng(seed) {
    var s = seed;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function stops(a) {
    return a.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('');
  }
  function lin(id, x1, y1, x2, y2, st) {
    return '<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stops(st) + '</linearGradient>';
  }
  function rad(id, cx, cy, r, st) {
    return '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' + stops(st) + '</radialGradient>';
  }
  var FONT = 'Segoe UI,system-ui,Arial,sans-serif';
  function T(x, y, s, size, fill, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-family="' + FONT + '" font-size="' + size + '" fill="' + (fill || '#4a2410') + '"' +
      (o.w ? ' font-weight="' + o.w + '"' : '') + ' text-anchor="' + (o.a || 'middle') + '"' + (o.i ? ' font-style="italic"' : '') + '>' + s + '</text>';
  }

  // bark palettes: [edge shadow, highlight, mid, lower]
  var PAL = {
    golden: ['#8a5a2b', '#f5d39f', '#d9a061', '#b47a3c'],
    light: ['#6a421e', '#ddb07e', '#b9844c', '#8f5e2e'],
    dark: ['#341a0a', '#9a603a', '#6e3d1e', '#4c2811'],
    cassia: ['#261005', '#8c4c2a', '#5c2b13', '#3c1b0a'],
    green: ['#3b5520', '#b9d27e', '#88a74d', '#5e7e33'],
    grey: ['#3d352e', '#a69a8c', '#7c6e60', '#584c42'],
    wood: ['#553519', '#cfa270', '#a3713f', '#7a5230'],
    brass: ['#7a5410', '#fff0b0', '#d9ab3c', '#a87a1c'],
    iron: ['#1f2226', '#8e959c', '#555b62', '#363a40']
  };
  var INNER = { golden: '#f4e1bd', light: '#ecd2a6', dark: '#c99a68', cassia: '#7a3c1e', green: '#e9e6c0', grey: '#d8ccb2', wood: '#efe0bb' };

  function Fig(id, w, h) { this.id = id; this.w = w || 160; this.h = h || 110; this.d = []; this.k = {}; }
  Fig.prototype.def = function (key, make) {
    var id = this.id + '-' + key;
    if (!this.k[key]) { this.k[key] = 1; this.d.push(make(id)); }
    return 'url(#' + id + ')';
  };
  Fig.prototype.svg = function (body) {
    var bg = this.def('bg', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#fffaf2'], [1, '#f2e3cd']]); });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + this.w + ' ' + this.h + '" class="cfig" aria-hidden="true" focusable="false">' +
      '<defs>' + this.d.join('') + '</defs><rect width="' + this.w + '" height="' + this.h + '" fill="' + bg + '"/>' + body + '</svg>';
  };
  // soft drop shadow
  Fig.prototype.sh = function () {
    return this.def('sh', function (id) {
      return '<filter id="' + id + '" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.3" flood-color="#3a1a08" flood-opacity=".32"/></filter>';
    });
  };
  // fine bark grain (streaks along the local x axis) plus drop shadow
  Fig.prototype.tx = function () {
    return this.def('tx', function (id) {
      return '<filter id="' + id + '" x="-8%" y="-60%" width="116%" height="240%">' +
        '<feTurbulence type="fractalNoise" baseFrequency=".03 .85" numOctaves="2" seed="7"/>' +
        '<feColorMatrix values="0 0 0 0 .2 0 0 0 0 .09 0 0 0 0 .02 1.4 0 0 0 -.56"/>' +
        '<feComposite in2="SourceGraphic" operator="in"/>' +
        '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode/></feMerge>' +
        '<feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#3a1a08" flood-opacity=".34"/></filter>';
    });
  };
  Fig.prototype.blur = function (sd) {
    var k = 'bl' + String(sd).replace('.', '');
    return this.def(k, function (id) { return '<filter id="' + id + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>'; });
  };
  // ground contact shadow
  Fig.prototype.gs = function (cx, cy, rx, ry) {
    var g = this.def('gs', function (id) { return rad(id, .5, .5, .5, [[0, '#3a1a08', .3], [1, '#3a1a08', 0]]); });
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + g + '"/>';
  };
  Fig.prototype.cyl = function (pal) {
    var P = PAL[pal] || PAL.golden;
    return this.def('q' + pal, function (id) { return lin(id, 0, 0, 0, 1, [[0, P[0]], [.16, P[1]], [.42, P[2]], [.8, P[3]], [1, P[0]]]); });
  };

  // A quill (or stem) seen from the side, drawn along local +x from (x,y), rotated by ang degrees.
  // o: end (false = no end face), joints [fractions], fox (markup in local coords), wood (stem end), cassia, extra
  Fig.prototype.quill = function (x, y, len, d, ang, pal, o) {
    o = o || {};
    var P = PAL[pal] || PAL.golden, h = d / 2;
    var s = '<rect x="0" y="' + n(-h) + '" width="' + len + '" height="' + d + '" rx="' + n(Math.min(d * .22, 3)) + '" fill="' + this.cyl(pal) + '"/>';
    if (d >= 5 && !o.plain) {
      if (!o.wood) {
        var sy = -h * .3;
        s += '<path d="M' + n(len * .03) + ' ' + n(sy) + 'H' + n(len - d * .15) + '" stroke="' + P[0] + '" stroke-width="' + n(Math.max(.45, d * .07)) + '" opacity=".6"/>' +
          '<path d="M' + n(len * .03) + ' ' + n(sy + Math.max(.6, d * .08)) + 'H' + n(len - d * .15) + '" stroke="' + P[1] + '" stroke-width=".5" opacity=".55"/>';
      }
      (o.joints || (o.wood ? [] : [.34, .68])).forEach(function (j) {
        s += '<path d="M' + n(len * j) + ' ' + n(-h) + 'q' + n(d * .28) + ' ' + n(h) + ' 0 ' + d + '" stroke="' + P[0] + '" stroke-width=".7" fill="none" opacity=".45"/>';
      });
      s += '<path d="M2 ' + n(h * .3) + 'H' + n(len * .8) + 'M' + n(len * .1) + ' ' + n(h * .64) + 'H' + n(len * .7) + 'M' + n(len * .2) + ' ' + n(-h * .68) + 'H' + n(len * .9) + '" stroke="' + P[0] + '" stroke-width=".3" opacity=".35"/>';
    }
    if (o.fox) {
      var cp = this.def('qc' + String(len).replace('.', '_') + 'x' + String(d).replace('.', '_'), function (id) {
        return '<clipPath id="' + id + '"><rect x="0" y="' + n(-h) + '" width="' + len + '" height="' + d + '" rx="' + n(Math.min(d * .22, 3)) + '"/></clipPath>';
      });
      s += '<g clip-path="' + cp + '">' + o.fox + '</g>';
    }
    if (o.extra) s += o.extra;
    if (o.end !== false) s += this.endFace(len, d, pal, o);
    return '<g transform="translate(' + n(x) + ' ' + n(y) + ')' + (ang ? ' rotate(' + ang + ')' : '') + '" filter="' + this.tx() + '">' + s + '</g>';
  };
  Fig.prototype.endFace = function (cx, d, pal, o) {
    var P = PAL[pal] || PAL.golden, h = d / 2, rx = n(Math.max(1.2, d * .2)), inner = INNER[pal] || INNER.golden;
    var e = function (dx, rxx, ryy, fill, extra) {
      return '<ellipse cx="' + n(cx + dx) + '" cy="0" rx="' + n(rxx) + '" ry="' + n(ryy) + '" fill="' + fill + '"' + (extra || '') + '/>';
    };
    var s = e(0, rx, h, P[3]);
    if (o.cassia) return s + e(0, rx * .58, h * .6, '#1e0d04');
    if (o.wood) return s + e(0, rx * .8, h * .84, inner) + e(0, rx * .4, h * .42, 'none', ' stroke="#c9b383" stroke-width=".5"');
    s += e(0, rx * .82, h * .86, inner);
    if (d >= 6) s += e(0, rx * .58, h * .6, 'none', ' stroke="' + P[2] + '" stroke-width=".5"') + e(0, rx * .34, h * .36, 'none', ' stroke="' + P[2] + '" stroke-width=".45"');
    return s + e(rx * .05, rx * .13, h * .15, '#5a3015');
  };
  // soft reddish-brown foxing patch (local coordinates)
  Fig.prototype.fox = function (cx, cy, rx, ry) {
    var g = this.def('fx', function (id) { return rad(id, .5, .5, .5, [[0, '#6e2a10', .85], [.65, '#7a3216', .55], [1, '#7a3216', 0]]); });
    return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + g + '"/>';
  };
  // a curved (bent or warped) quill drawn as layered strokes
  Fig.prototype.bentQuill = function (d, w, pal) {
    var P = PAL[pal] || PAL.golden;
    return '<g filter="' + this.sh() + '" fill="none" stroke-linecap="round"><path d="' + d + '" stroke="' + P[0] + '" stroke-width="' + w + '"/>' +
      '<path d="' + d + '" stroke="' + P[3] + '" stroke-width="' + n(w * .8) + '"/>' +
      '<path d="' + d + '" stroke="' + P[2] + '" stroke-width="' + n(w * .45) + '" transform="translate(0 ' + n(-w * .12) + ')"/>' +
      '<path d="' + d + '" stroke="' + P[1] + '" stroke-width="' + n(w * .16) + '" opacity=".8" transform="translate(0 ' + n(-w * .25) + ')"/></g>';
  };

  Fig.prototype.badge = function (x, y, r, kind) {
    var c = { ok: '#2f7d4a', no: '#b3261e', q: '#c27c0e' }[kind];
    var inner = kind === 'ok'
      ? '<path d="M' + n(x - r * .45) + ' ' + n(y + r * .02) + 'l' + n(r * .32) + ' ' + n(r * .34) + 'l' + n(r * .62) + ' ' + n(-r * .7) + '" stroke="#fff" stroke-width="' + n(r * .26) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      : kind === 'no'
        ? '<path d="M' + n(x - r * .36) + ' ' + n(y - r * .36) + 'l' + n(r * .72) + ' ' + n(r * .72) + 'm0 ' + n(-r * .72) + 'l' + n(-r * .72) + ' ' + n(r * .72) + '" stroke="#fff" stroke-width="' + n(r * .24) + '" stroke-linecap="round"/>'
        : T(x, n(y + r * .45), '?', n(r * 1.3), '#fff', { w: 700 });
    return '<g filter="' + this.sh() + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" stroke="#fff" stroke-width="1.5"/>' + inner + '</g>';
  };
  Fig.prototype.cal = function (x, y, w, big, small) {
    var h = n(w * 1.08);
    return '<g filter="' + this.sh() + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="#fff" stroke="#dccbb3" stroke-width=".6"/>' +
      '<path d="M' + x + ' ' + n(y + 3) + 'a3 3 0 0 1 3 -3h' + n(w - 6) + 'a3 3 0 0 1 3 3v' + n(h * .22) + 'h-' + w + 'z" fill="#c0392b"/>' +
      '<rect x="' + n(x + w * .25) + '" y="' + n(y - 2.5) + '" width="2" height="6" rx="1" fill="#555"/><rect x="' + n(x + w * .72) + '" y="' + n(y - 2.5) + '" width="2" height="6" rx="1" fill="#555"/>' +
      T(n(x + w / 2), n(y + h * .66), big, n(w * .36), '#3a2a1e', { w: 700 }) +
      (small ? T(n(x + w / 2), n(y + h * .9), small, n(w * .17), '#7a6656', { w: 600 }) : '') + '</g>';
  };
  Fig.prototype.sun = function (cx, cy, r, harsh) {
    var g = this.def('sun', function (id) { return rad(id, .45, .4, .6, [[0, '#fff7cf'], [.5, '#ffd34d'], [1, '#f2a024']]); });
    var gl = this.def('sung', function (id) { return rad(id, .5, .5, .5, [[0, '#ffcf40', harsh ? .6 : .45], [1, '#ffcf40', 0]]); });
    var rays = '';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6 + .15, r0 = r * 1.3, r1 = r * (harsh ? (i % 2 ? 1.9 : 2.3) : 1.75);
      rays += 'M' + n(cx + Math.cos(a) * r0) + ' ' + n(cy + Math.sin(a) * r0) + 'L' + n(cx + Math.cos(a) * r1) + ' ' + n(cy + Math.sin(a) * r1);
    }
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + n(r * (harsh ? 2.8 : 2.2)) + '" fill="' + gl + '"/>' +
      '<path d="' + rays + '" stroke="' + (harsh ? '#f39c12' : '#f5bd3a') + '" stroke-width="' + (harsh ? 2.2 : 1.5) + '" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + g + '"/>';
  };
  Fig.prototype.cloud = function (x, y, s, dark) {
    var g = this.def(dark ? 'cld' : 'clw', function (id) {
      return lin(id, 0, 0, 0, 1, dark ? [[0, '#9aa3b0'], [1, '#56606d']] : [[0, '#ffffff'], [1, '#d9e2ec']]);
    });
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" filter="' + this.sh() + '" d="M-26 8a10 10 0 0 1 2-19a13 13 0 0 1 24-6a11 11 0 0 1 20 4a9 9 0 0 1 4 21z" fill="' + g + '"/>';
  };
  Fig.prototype.rain = function (x0, x1, y0, y1, step, len, col) {
    var p = '', r = rng(x0 * 7 + y0 + 3);
    for (var x = x0; x < x1; x += step) {
      var yy = y0 + r() * (y1 - y0 - len);
      p += 'M' + n(x + r() * 2) + ' ' + n(yy) + 'l-' + n(len * .3) + ' ' + len;
    }
    return '<path d="' + p + '" stroke="' + (col || '#5b8fc4') + '" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>';
  };
  Fig.prototype.sky = function (dark) {
    var g = this.def(dark ? 'skd' : 'sky', function (id) {
      return lin(id, 0, 0, 0, 1, dark ? [[0, '#c3ccd6'], [1, '#eef0ee', 0]] : [[0, '#dcecf8'], [1, '#fffaf2', 0]]);
    });
    return '<rect width="160" height="80" fill="' + g + '"/>';
  };
  // drying rack: top bar at y, from x0 to x1
  Fig.prototype.rack = function (x0, x1, y) {
    var g = this.def('wd', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#b98a58'], [.5, '#8f6236'], [1, '#5f3d1d']]); });
    var gv = this.def('wdv', function (id) { return lin(id, 0, 0, 1, 0, [[0, '#5f3d1d'], [.45, '#a77847'], [1, '#5f3d1d']]); });
    return '<g filter="' + this.sh() + '"><rect x="' + n(x0 + 5) + '" y="' + y + '" width="4" height="' + n(104 - y) + '" fill="' + gv + '"/><rect x="' + n(x1 - 9) + '" y="' + y + '" width="4" height="' + n(104 - y) + '" fill="' + gv + '"/>' +
      '<rect x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="4" rx="1.5" fill="' + g + '"/>' +
      '<rect x="' + n(x0 + 5) + '" y="' + n(y + 14) + '" width="' + n(x1 - x0 - 10) + '" height="2.5" fill="' + g + '"/></g>';
  };
  Fig.prototype.soil = function (y) {
    var g = this.def('soil', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#9a6c43'], [1, '#6b4426']]); });
    var r = rng(y * 13 + 5), p = '';
    for (var i = 0; i < 26; i++) p += 'M' + n(r() * 160) + ' ' + n(y + 3 + r() * (107 - y)) + 'h1.2';
    return '<path d="M0 ' + y + 'Q40 ' + (y - 3) + ' 80 ' + y + 'T160 ' + y + 'V110H0z" fill="' + g + '"/>' +
      '<path d="' + p + '" stroke="#4a2c14" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>';
  };
  // jute sack standing, x/y = bottom centre
  Fig.prototype.sack = function (x, y, w, h, damp) {
    var g = this.def(damp ? 'jud' : 'jut', function (id) {
      return lin(id, 0, 0, 1, 0, damp ? [[0, '#5e4a2a'], [.4, '#a88a58'], [.75, '#8f7446'], [1, '#54401f']] : [[0, '#8f6e3c'], [.38, '#e0c189'], [.72, '#c9a56b'], [1, '#86643a']]);
    });
    var wv = this.def('wv', function (id) {
      return '<pattern id="' + id + '" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1.5H3M1.5 0V3" stroke="#4d3517" stroke-width=".45" opacity=".22"/></pattern>';
    });
    var a = w / 2, t = y - h;
    var d = 'M' + n(x - a + 4) + ' ' + y + 'Q' + n(x - a - 1) + ' ' + y + ' ' + n(x - a) + ' ' + n(y - 6) +
      'C' + n(x - a - 2.5) + ' ' + n(y - h * .45) + ' ' + n(x - a + 1) + ' ' + n(y - h * .8) + ' ' + n(x - a - 1.5) + ' ' + n(t) +
      'L' + n(x - a + 5) + ' ' + n(t + 3) + 'Q' + x + ' ' + n(t + 6) + ' ' + n(x + a - 5) + ' ' + n(t + 3) +
      'L' + n(x + a + 1.5) + ' ' + n(t) + 'C' + n(x + a - 1) + ' ' + n(y - h * .8) + ' ' + n(x + a + 2.5) + ' ' + n(y - h * .45) + ' ' + n(x + a) + ' ' + n(y - 6) +
      'Q' + n(x + a + 1) + ' ' + y + ' ' + n(x + a - 4) + ' ' + y + 'Z';
    return '<g filter="' + this.sh() + '"><path d="' + d + '" fill="' + g + '"/><path d="' + d + '" fill="' + wv + '"/>' +
      '<path d="M' + n(x - a + 4) + ' ' + n(t + 5.5) + 'Q' + x + ' ' + n(t + 8.5) + ' ' + n(x + a - 4) + ' ' + n(t + 5.5) + '" stroke="#5a3b17" stroke-width="1" stroke-dasharray="2 1.5" fill="none"/>' +
      '<path d="M' + n(x - a * .55) + ' ' + n(y - h * .55) + 'q' + n(a * .3) + ' 4 ' + n(a * .25) + ' 12M' + n(x + a * .5) + ' ' + n(y - h * .4) + 'q-' + n(a * .2) + ' 4 -' + n(a * .15) + ' 11M' + n(x - a * .1) + ' ' + n(y - 2) + 'q' + n(a * .2) + ' -5 ' + n(a * .5) + ' -6" stroke="#5a3b17" stroke-width=".7" fill="none" opacity=".55"/></g>';
  };
  // sheet of paper with a folded corner
  Fig.prototype.paper = function (x, y, w, h, faded) {
    var c = 6;
    return '<path filter="' + this.sh() + '" d="M' + x + ' ' + y + 'h' + (w - c) + 'l' + c + ' ' + c + 'v' + (h - c) + 'h-' + w + 'z" fill="' + (faded ? '#f4f1ec' : '#fff') + '" stroke="' + (faded ? '#c9bfb2' : '#d8c8b2') + '" stroke-width=".7"' + (faded ? ' stroke-dasharray="3 2"' : '') + '/>' +
      '<path d="M' + (x + w - c) + ' ' + y + 'v' + c + 'h' + c + '" fill="#efe4d3" stroke="#d8c8b2" stroke-width=".6"/>';
  };
  // generic rosette seal (no official emblem)
  Fig.prototype.seal = function (cx, cy, r) {
    var g = this.def('gold', function (id) { return rad(id, .4, .35, .7, [[0, '#fff3c0'], [.55, '#e2b54a'], [1, '#9c7318']]); });
    var pts = [];
    for (var i = 0; i < 32; i++) {
      var a = i * Math.PI / 16, rr = i % 2 ? r * .86 : r;
      pts.push(n(cx + Math.cos(a) * rr) + ',' + n(cy + Math.sin(a) * rr));
    }
    var st = [];
    for (var j = 0; j < 10; j++) {
      var b = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .2 : r * .46;
      st.push(n(cx + Math.cos(b) * q) + ',' + n(cy + Math.sin(b) * q));
    }
    return '<g filter="' + this.sh() + '"><path d="M' + n(cx - r * .5) + ' ' + n(cy + r * .5) + 'l-' + n(r * .25) + ' ' + n(r * 1.1) + 'l' + n(r * .35) + ' -' + n(r * .25) + 'l' + n(r * .2) + ' ' + n(r * .35) + 'l' + n(r * .15) + ' -' + n(r * 1.1) + 'zM' + n(cx + r * .5) + ' ' + n(cy + r * .5) + 'l' + n(r * .25) + ' ' + n(r * 1.1) + 'l-' + n(r * .35) + ' -' + n(r * .25) + 'l-' + n(r * .2) + ' ' + n(r * .35) + 'l-' + n(r * .15) + ' -' + n(r * 1.1) + 'z" fill="#a8322a"/>' +
      '<polygon points="' + pts.join(' ') + '" fill="' + g + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + n(r * .68) + '" fill="none" stroke="#fff6d6" stroke-width=".8" stroke-dasharray="1.5 1"/>' +
      '<polygon points="' + st.join(' ') + '" fill="#a77b1c"/></g>';
  };
  // cigarette beetle seen from above (about 3 mm in real life)
  Fig.prototype.beetle = function (x, y, s, rot, dead) {
    var g = this.def(dead ? 'btd' : 'bt', function (id) {
      return rad(id, .4, .3, .75, dead ? [[0, '#b99a7c'], [.6, '#7a5a40'], [1, '#4a3424']] : [[0, '#d8935a'], [.5, '#94501f'], [1, '#4a220c']]);
    });
    var legs = dead
      ? '<path d="M-2 -1q-3 -2 -2 -4M2 -1q3 -2 2 -4M-2.5 1q-3.5 0 -3 -3M2.5 1q3.5 0 3 -3M-2 3q-2 2 -3 0M2 3q2 2 3 0" stroke="#3a2414" stroke-width=".5" fill="none"/>'
      : '<path d="M-2.6 -1.6l-2.6 -1.8l-.6 -1.4M2.6 -1.6l2.6 -1.8l.6 -1.4M-3 .8l-3.2 .2l-.8 1M3 .8l3.2 .2l.8 1M-2.6 3l-2.4 2.4l0 1.2M2.6 3l2.4 2.4l0 1.2M-.9 -4.2q-1.4 -1.8 -2.8 -2.2M.9 -4.2q1.4 -1.8 2.8 -2.2" stroke="#2d1407" stroke-width=".5" fill="none"/>';
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')"' + (dead ? ' opacity=".9"' : '') + '>' + legs +
      '<ellipse cx="0" cy=".8" rx="3.3" ry="3.9" fill="' + g + '"/><ellipse cx="0" cy="-2.7" rx="2.6" ry="1.8" fill="' + g + '"/>' +
      '<path d="M0 -1V4.6" stroke="#2d1407" stroke-width=".35"/><ellipse cx="-1.1" cy="-.2" rx=".8" ry="1.4" fill="#fff" opacity=".3"/></g>';
  };
  // cinnamon leaf with its three main veins
  Fig.prototype.leaf = function (x, y, s, rot, kind) {
    var cols = { green: ['#6f9a45', '#2f5a1e', '#cfe0a8'], young: ['#d0745a', '#93351f', '#f3c3ad'], dry: ['#c09a5a', '#7d5a2a', '#e6d1a3'] }[kind || 'green'];
    var g = this.def('lf' + (kind || 'green'), function (id) { return lin(id, 0, 0, 1, 1, [[0, cols[0]], [1, cols[1]]]); });
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')" filter="' + this.sh() + '">' +
      '<path d="M0 0C7 -6 8 -22 0 -33C-8 -22 -7 -6 0 0Z" fill="' + g + '"/>' +
      '<path d="M0 3V-31M0 -2C4 -9 4.5 -20 1 -29M0 -2C-4 -9 -4.5 -20 -1 -29" stroke="' + cols[2] + '" stroke-width=".7" fill="none" opacity=".85"/></g>';
  };
  Fig.prototype.knife = function (x, y, rot, metal, s) {
    var P = PAL[metal];
    var g = this.def('kn' + metal, function (id) { return lin(id, 0, 0, 0, 1, [[0, P[1]], [.5, P[2]], [1, P[0]]]); });
    var hg = this.def('kh', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#a2683a'], [.5, '#6b3d1c'], [1, '#3d200c']]); });
    var rust = metal === 'iron' ? '<path d="M8 1h.1M15 -1h.1M22 2h.1M28 0h.1M31 2.5h.1M12 2.6h.1" stroke="#9a4416" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>' : '';
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + (s || 1) + ')" filter="' + this.sh() + '">' +
      '<rect x="-22" y="-2.8" width="23" height="6.4" rx="2.6" fill="' + hg + '"/><path d="M-17 -2.6v6M-9 -2.6v6" stroke="#2a1406" stroke-width=".6" opacity=".6"/>' +
      '<path d="M0 -2.4L30 -3.4Q38 -3.6 39.5 1Q40 4 36.5 3.6Q36 1 33 1.4L0 3.4Z" fill="' + g + '"/>' + rust +
      '<path d="M1 -1.4L31 -2.4" stroke="#fff" stroke-width=".5" opacity=".5"/></g>';
  };
  // Erlenmeyer flask
  Fig.prototype.flask = function (x, y, s, liquid) {
    var g = this.def('gl', function (id) { return lin(id, 0, 0, 1, 0, [[0, '#cfe3ef', .7], [.35, '#ffffff', .9], [1, '#a9c4d6', .6]]); });
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" filter="' + this.sh() + '">' +
      '<path d="M-5 -20V-6L-16 12Q-17.5 16 -13.5 16H13.5Q17.5 16 16 12L5 -6V-20Z" fill="' + g + '" stroke="#6f8594" stroke-width="1"/>' +
      '<path d="M-10.5 3L-15.4 12.6Q-16.4 15 -13.5 15H13.5Q16.4 15 15.4 12.6L10.5 3Z" fill="' + (liquid || '#f2c94c') + '" opacity=".85"/>' +
      '<rect x="-7" y="-23" width="14" height="4" rx="1.5" fill="#8a9aa6"/><path d="M-2.5 -16V-6L-11 9" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/></g>';
  };
  // sulphur smoke puffs
  Fig.prototype.smoke = function (x, y, s) {
    var g = this.def('smk', function (id) { return rad(id, .5, .5, .5, [[0, '#f3e27a', .85], [.6, '#e9d35a', .55], [1, '#e9d35a', 0]]); });
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cx="0" cy="0" r="14" fill="' + g + '"/><circle cx="12" cy="-10" r="13" fill="' + g + '"/><circle cx="-4" cy="-20" r="12" fill="' + g + '"/><circle cx="10" cy="-30" r="10" fill="' + g + '"/></g>';
  };
  Fig.prototype.globe = function (cx, cy, r) {
    var g = this.def('oc', function (id) { return rad(id, .38, .32, .75, [[0, '#a8d4f0'], [.6, '#4a8cc2'], [1, '#22507e']]); });
    var cp = this.def('gc', function (id) { return '<clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath>'; });
    var k = r / 34;
    var land = 'M-30 -20C-24 -30 -8 -33 -2 -27C1 -21 -6 -14 -10 -10C-14 -6 -12 -2 -16 0C-20 -2 -25 -8 -29 -10Z' +
      'M-16 0C-13 2 -11 4 -9 6C-2 4 6 8 6 14C4 22 -2 28 -6 36C-8 26 -12 16 -12 10C-14 6 -16 3 -16 0Z' +
      'M9 -26C15 -31 24 -29 27 -23C23 -18 16 -16 12 -18Z' +
      'M10 -12C18 -14 28 -12 31 -4C31 6 25 14 20 22C16 16 14 6 10 0C6 -4 6 -10 10 -12Z';
    return '<g filter="' + this.sh() + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + g + '"/>' +
      '<g clip-path="' + cp + '"><path transform="translate(' + cx + ' ' + cy + ') scale(' + n(k) + ')" d="' + land + '" fill="#7fae5a" stroke="#5b8a3c" stroke-width=".6"/>' +
      '<g fill="none" stroke="#fff" stroke-width=".5" opacity=".35"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + n(r * .5) + '" ry="' + r + '"/><path d="M' + (cx - r) + ' ' + cy + 'H' + (cx + r) + 'M' + cx + ' ' + (cy - r) + 'V' + (cy + r) + '"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + n(r * .45) + '"/></g></g>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#1d4570" stroke-width=".8"/></g>';
  };
  Fig.prototype.pin = function (x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')" filter="' + this.sh() + '"><path d="M0 0C-3 -6 -8 -9 -8 -15A8 8 0 0 1 8 -15C8 -9 3 -6 0 0Z" fill="#c0392b" stroke="#fff" stroke-width="1"/><circle cx="0" cy="-15" r="3" fill="#fff"/></g>';
  };
  // simple person: x,y = feet; shirt colour
  Fig.prototype.person = function (x, y, shirt, extra) {
    var sk = '#9c6440';
    return '<g transform="translate(' + x + ' ' + y + ')" filter="' + this.sh() + '">' +
      '<path d="M-7 -30L-9 0H-1L0 -18L1 0H9L7 -30Z" fill="#e8e2d4"/><path d="M-7 -30L-9 -2H9L7 -30Z" fill="#d9cfbb" opacity=".8"/>' +
      '<path d="M-8 -48Q0 -52 8 -48L9 -29H-9Z" fill="' + shirt + '"/>' +
      '<rect x="-2" y="-53" width="4" height="5" fill="' + sk + '"/><circle cx="0" cy="-58" r="6.5" fill="' + sk + '"/><path d="M-6.5 -59Q-6 -65.5 0 -65.5Q6 -65.5 6.5 -59Q3 -62 -6.5 -59Z" fill="#2a1a12"/>' +
      (extra || '') + '</g>';
  };

  // ------------------------------------------------------------------ build
  function mk(id, fn, w, h) { var f = new Fig(id, w, h); var body = fn(f); return f.svg(body); }

  // a lying bundle of quills, tied (used by several figures)
  function bundle(f, cx, cy, len, d, count, pal, tie) {
    var s = '', x0 = cx - len / 2;
    for (var i = 0; i < count; i++) {
      var yy = cy - (count - 1) * d * .36 + i * d * .72, xo = (i % 2 ? 3 : 0) + (i % 3) * 1.5;
      s += f.quill(x0 + xo, yy, len - (i % 3) * 3, d, 0, pal);
    }
    if (tie !== false) {
      var t = cy - (count - 1) * d * .36 - d * .6, b = cy + (count - 1) * d * .36 + d * .6;
      [x0 + len * .22, x0 + len * .7].forEach(function (tx) {
        s += '<path d="M' + n(tx) + ' ' + n(t) + 'q3 ' + n((b - t) / 2) + ' 0 ' + n(b - t) + '" stroke="#5a3b17" stroke-width="1.8" fill="none"/><path d="M' + n(tx + .6) + ' ' + n(t) + 'q3 ' + n((b - t) / 2) + ' 0 ' + n(b - t) + '" stroke="#b89060" stroke-width=".6" fill="none"/>';
      });
    }
    return s;
  }
  // foxing coverage patches for a quill of the given length/diameter
  function foxPatches(f, len, d, level, seed) {
    var r = rng(seed), s = '';
    var cnt = { 0: 0, 10: 3, 25: 6, 60: 15 }[level] || 0, sz = { 10: .7, 25: .95, 60: 1.35 }[level] || 1;
    for (var i = 0; i < cnt; i++) {
      s += f.fox(len * (.06 + r() * .84), (r() - .5) * d * .6, (d * .45 + r() * d * .45) * sz, (d * .22 + r() * d * .16) * sz);
    }
    return s;
  }

  var O = {}, G = {};

  // ---------------- form
  O.form = {
    quills: mk('f-qu', function (f) {
      return f.gs(80, 92, 70, 9) + '<g transform="rotate(-6 80 60)">' + bundle(f, 80, 60, 130, 11, 5, 'golden') + '</g>';
    }),
    quillings: mk('f-ql', function (f) {
      var s = f.gs(80, 86, 66, 14);
      [[20, 40, 38, -18], [74, 30, 30, 14], [108, 46, 36, -10], [24, 74, 32, 12], [70, 66, 26, -32], [110, 82, 34, 20], [52, 52, 22, 40], [92, 90, 24, -6]].forEach(function (p, i) {
        s += f.quill(p[0], p[1], p[2], 10, p[3], i % 3 ? 'golden' : 'light', { joints: [] });
      });
      return s;
    }),
    featherings: mk('f-fe', function (f) {
      var curls = ['M20 76C26 46 58 40 60 60C62 74 44 74 46 62', 'M66 84C70 56 98 50 104 66C108 80 90 82 92 70', 'M98 40C110 22 138 26 136 44C134 56 118 52 122 44',
        'M30 40C40 24 62 28 58 40', 'M108 92C118 74 142 78 140 92', 'M60 34C74 22 92 30 86 42C82 48 74 44 78 38'];
      var s = f.gs(80, 92, 66, 10) + '<g filter="' + f.sh() + '" fill="none" stroke-linecap="round">';
      curls.forEach(function (c, i) {
        s += '<path d="' + c + '" stroke="' + (i % 2 ? '#a8723d' : '#b9824a') + '" stroke-width="5"/><path d="' + c + '" stroke="' + (i % 2 ? '#e3bd86' : '#f1d3a4') + '" stroke-width="2.8"/><path d="' + c + '" stroke="#fff3dc" stroke-width=".8" opacity=".7" transform="translate(-.6 -.6)"/>';
      });
      return s + '</g>';
    }),
    chips: mk('f-ch', function (f) {
      var r = rng(11), s = f.gs(80, 86, 68, 14), cols = ['#7a5230', '#5e4128', '#a7774a', '#8c5d35', '#6d5a4a', '#b98a58', '#4f3a2a'];
      var items = [];
      for (var i = 0; i < 22; i++) items.push([24 + r() * 112, 52 + r() * 36 - Math.abs(i % 7 - 3) * 2]);
      items.sort(function (a, b) { return a[1] - b[1]; });
      s += '<g filter="' + f.tx() + '">';
      items.forEach(function (c, i) {
        var pts = [], k = 5 + (i % 2), rr = 5 + r() * 7;
        for (var j = 0; j < k; j++) { var a = j * 2 * Math.PI / k + r() * .6, q = rr * (.55 + r() * .5); pts.push(n(c[0] + Math.cos(a) * q * 1.4) + ',' + n(c[1] + Math.sin(a) * q * .7)); }
        s += '<polygon points="' + pts.join(' ') + '" fill="' + cols[i % cols.length] + '" stroke="#3a2414" stroke-width=".4"/>';
      });
      return s + '</g>';
    }),
    ground: mk('f-gr', function (f) {
      var g = f.def('pw', function (id) { return rad(id, .45, .2, .85, [[0, '#d39a62'], [.55, '#a8693a'], [1, '#77461f']]); });
      var gr = f.def('grain', function (id) {
        return '<filter id="' + id + '"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .15 0 0 0 0 .05 1.6 0 0 0 -.7"/><feComposite in2="SourceGraphic" operator="in"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode/></feMerge></filter>';
      });
      var r = rng(5), dust = '';
      for (var i = 0; i < 18; i++) dust += 'M' + n(20 + r() * 120) + ' ' + n(86 + r() * 8) + 'h.6';
      return f.gs(80, 90, 68, 8) + '<path d="M18 89C34 88 46 52 66 45C74 42 86 42 94 45C114 52 126 88 142 89Z" fill="' + g + '" filter="' + gr + '"/>' +
        '<path d="M58 52C66 46 78 44 88 47" stroke="#e6b47e" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>' +
        '<path d="' + dust + '" stroke="#8a5530" stroke-width="1.3" stroke-linecap="round"/>';
    })
  };

  // ---------------- layers (cut end, end-on)
  function layerBody(f, pal, slit) {
    var P = PAL[pal];
    var s = '<g filter="' + f.tx() + '"><path d="M100 24H22A20 34 0 0 0 22 92H100Z" fill="' + f.cyl(pal) + '"/>' +
      '<path d="M8 40H100M6 70H100M12 82H100M10 52H100" stroke="' + P[0] + '" stroke-width=".35" opacity=".4"/>' +
      '<path d="M44 24q8 34 0 68M72 24q8 34 0 68" stroke="' + P[0] + '" stroke-width=".8" fill="none" opacity=".35"/>';
    s += slit ? '<path d="M6 28.5Q50 27 100 28" stroke="#1e0c04" stroke-width="2.6" fill="none"/><path d="M6 31Q50 29.5 100 30.5" stroke="#a65d33" stroke-width=".9" fill="none" opacity=".8"/>' : '<path d="M8 33H100" stroke="' + P[0] + '" stroke-width=".9" opacity=".7"/>';
    return f.gs(64, 98, 62, 7) + s + '</g>';
  }
  O.layers = {
    many_thin: mk('lay-thin', function (f) {
      var s = layerBody(f, 'golden');
      var hl = f.def('hl', function (id) { return rad(id, .3, .25, .7, [[0, '#fff', .45], [1, '#fff', 0]]); });
      // one continuous spiral (half-circle arcs with alternating centres): rolled, paper-thin layers
      var dl = 2.55, sp = 'M' + dl + ' 0';
      for (var i = 1; i <= 12; i++) sp += 'A' + n(i * dl) + ' ' + n(i * dl) + ' 0 0 0 ' + n(i % 2 ? -i * dl : (i + 1) * dl) + ' 0';
      s += '<g transform="translate(100 58) scale(.7 1)"><circle r="34" fill="#c08048" stroke="#7a4a22" stroke-width="1"/><circle r="32.2" fill="#f1dcb2"/>' +
        '<path d="' + sp + '" fill="none" stroke="#8d5428" stroke-width="1.15"/><path d="' + sp + '" fill="none" stroke="#fff6e2" stroke-width=".5" opacity=".7" transform="translate(0 -.9)"/>' +
        '<ellipse cx="' + n(dl / 2) + '" cy="0" rx="2.4" ry="2.2" fill="#5a3015"/></g>' +
        '<ellipse cx="100" cy="58" rx="24" ry="34" fill="' + hl + '"/>';
      return s + T(140, 22, 'cut end', 8, '#7a4a22', { i: 1 }) + '<path d="M132 25Q126 30 121 34" stroke="#7a4a22" stroke-width=".7" fill="none"/>';
    }),
    single_thick: mk('lay-thick', function (f) {
      var s = layerBody(f, 'cassia', true);
      var hol = f.def('hol', function (id) { return rad(id, .5, .55, .6, [[0, '#3a1a0b'], [1, '#120602']]); });
      var d = 'M-14 -10C-13 -6 -7 -6 -6 -12C-4 -22 -16 -27 -22 -17A28 28 0 1 0 22 -17C16 -27 4 -22 6 -12C7 -6 13 -6 14 -10';
      s += '<g transform="translate(100 60) scale(.84 1.16)"><path d="' + d + '" fill="' + hol + '"/>' +
        '<path d="' + d + '" fill="none" stroke="#1f0c04" stroke-width="8.5" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#7c4022" stroke-width="5.8" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#a65d33" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>';
      return s + T(140, 22, 'cut end', 8, '#5c2b13', { i: 1 }) + '<path d="M132 25Q126 30 121 36" stroke="#5c2b13" stroke-width=".7" fill="none"/>';
    })
  };

  // ---------------- colour
  O.colour = {};
  ['golden', 'light_brown', 'dark_brown'].forEach(function (c) {
    var pal = { golden: 'golden', light_brown: 'light', dark_brown: 'dark' }[c];
    O.colour[c] = mk('col-' + pal, function (f) {
      var ex = c === 'dark_brown' ? foxPatches(f, 118, 14, 25, 9) : '';
      return f.gs(80, 92, 66, 9) + f.quill(18, 46, 122, 14, -5, pal) + f.quill(22, 70, 118, 14, 3, pal, { fox: ex });
    });
  });

  // ---------------- mould
  function aroma(col, wavy) {
    var p = '';
    [56, 78, 100].forEach(function (x, i) {
      p += wavy ? 'M' + x + ' 46q-5 -4 0 -8q5 -4 -1 -8q-6 -4 1 -9q5 -3 0 -6' : 'M' + x + ' 46c-4 -5 4 -9 0 -14s4 -9 0 -14';
    });
    return '<path d="' + p + '" stroke="' + col + '" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".75"/>';
  }
  O.mould = {
    none: mk('mo-no', function (f) {
      return f.gs(80, 82, 64, 7) + f.quill(18, 66, 122, 15, -3, 'golden') + aroma('#c68b4e') +
        '<path d="M122 22l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6zM38 30l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z" fill="#e8b45e"/>';
    }),
    musty: mk('mo-mu', function (f) {
      return f.gs(80, 82, 64, 7) + f.quill(18, 66, 122, 15, -3, 'light') +
        '<ellipse cx="78" cy="58" rx="56" ry="18" fill="#8f9a82" opacity=".38" filter="' + f.blur(5) + '"/>' + aroma('#7d8b6a', true);
    }),
    visible: mk('mo-vi', function (f) {
      var fz = f.def('fz', function (id) {
        return '<filter id="' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="3"/><feGaussianBlur stdDeviation=".35"/></filter>';
      });
      var r = rng(21), sp = '';
      for (var i = 0; i < 11; i++) {
        var x = 26 + r() * 108, y = 56 + r() * 16 - (x - 18) * .05, rr = 3.5 + r() * 4.5;
        sp += '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(rr) + '" fill="#f2f5ea" opacity=".92"/><circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(rr * .55) + '" fill="#9dba86"/><circle cx="' + n(x + .5) + '" cy="' + n(y) + '" r="' + n(rr * .22) + '" fill="#5f7d4a"/>';
      }
      return f.gs(80, 84, 64, 7) + f.quill(16, 68, 126, 20, -3, 'light') + '<g filter="' + fz + '">' + sp + '</g>';
    })
  };

  // ---------------- insects
  function lens(f, x, y) {
    var lg = f.def('lens', function (id) { return rad(id, .35, .3, .7, [[0, '#ffffff', .55], [1, '#cfe6f5', .18]]); });
    return '<g filter="' + f.sh() + '"><path d="M' + (x + 14) + ' ' + (y + 14) + 'l16 16" stroke="#3d2a1c" stroke-width="6" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="20" fill="' + lg + '" stroke="#6c737a" stroke-width="3.5"/></g>';
  }
  O.insects = {
    none: mk('in-no', function (f) {
      return f.gs(76, 86, 62, 7) + f.quill(14, 72, 118, 15, -4, 'golden') + lens(f, 104, 46);
    }),
    dead: mk('in-de', function (f) {
      var frag = '<path d="M40 88l3 1M58 92l2 -1.5M96 90h3M112 86l2 2M76 94l-2 1M48 94l1.5 .5" stroke="#3a2414" stroke-width="1.1" stroke-linecap="round"/>' +
        '<path d="M66 89h.1M70 91h.1M86 93h.1M104 92h.1M30 90h.1" stroke="#5a3a22" stroke-width="1.6" stroke-linecap="round"/>';
      return f.gs(80, 82, 64, 7) + f.quill(16, 62, 124, 15, -3, 'light') + frag + f.beetle(56, 86, 1.5, 160, true) + f.beetle(124, 90, 1.4, 30, true) + f.beetle(94, 52, 1.2, -60, true);
    }),
    live: mk('in-li', function (f) {
      var holes = '<path d="M46 62h.1M60 60h.1M94 58.5h.1M110 57h.1M74 66h.1" stroke="#2a1205" stroke-width="2.2" stroke-linecap="round"/>';
      var mv = '<path d="M34 50l-6 -2M34 54l-7 0M126 74l6 2M126 70l6 0M84 40l-2 -6M88 40l1 -6" stroke="#7a6656" stroke-width=".9" stroke-linecap="round" opacity=".7"/>';
      return f.gs(80, 82, 64, 7) + f.quill(16, 66, 124, 16, -3, 'light', { extra: '' }) + holes +
        f.beetle(42, 54, 2.1, 70) + f.beetle(118, 70, 2.1, -100) + f.beetle(86, 48, 1.9, 10) + mv;
    })
  };

  // ---------------- extraneous matter
  function pile3(f) {
    return f.gs(80, 88, 66, 9) + f.quill(18, 70, 120, 13, -4, 'golden') + f.quill(28, 58, 112, 13, -6, 'golden') + f.quill(22, 80, 114, 13, 1, 'golden');
  }
  O.extraneous = {
    none: mk('ex-no', function (f) { return pile3(f); }),
    trace: mk('ex-tr', function (f) {
      return pile3(f) + '<path d="M40 96h.1M98 98h.1M126 94h.1M64 52h.1" stroke="#8a7a62" stroke-width="2.2" stroke-linecap="round"/>' + f.leaf(110, 52, .45, 70, 'dry');
    }),
    obvious: mk('ex-ob', function (f) {
      var r = rng(31), grains = '';
      for (var i = 0; i < 40; i++) grains += 'M' + n(14 + r() * 132) + ' ' + n(86 + r() * 18) + 'h.4';
      var sand = f.def('sand', function (id) { return rad(id, .5, .3, .7, [[0, '#ecd8ae'], [1, '#c9ad7a']]); });
      return pile3(f) + '<path d="M90 106C100 90 118 84 132 86C142 88 150 98 154 106Z" fill="' + sand + '" filter="' + f.sh() + '"/>' +
        '<path d="' + grains + '" stroke="#9c8358" stroke-width="1.5" stroke-linecap="round"/>' +
        f.leaf(40, 98, .7, -70, 'dry') + f.leaf(70, 48, .55, 50, 'green') + f.leaf(122, 44, .6, 110, 'dry') +
        '<g filter="' + f.sh() + '"><polygon points="12,96 30,92 34,98 16,102" fill="#5a4a3c"/><polygon points="58,96 72,94 70,101 56,100" fill="#6d5a48"/><ellipse cx="104" cy="98" rx="4" ry="3" fill="#8d8a84"/><ellipse cx="140" cy="94" rx="3" ry="2.2" fill="#a5a09a"/></g>';
    })
  };

  // ---------------- storage
  function wall(f, damp) {
    var wg = f.def('wall', function (id) { return lin(id, 0, 0, 0, 1, damp ? [[0, '#e2ddd2'], [1, '#c9c2b2']] : [[0, '#f3ede2'], [1, '#e4dacb']]); });
    var fl = f.def('floor', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#bdb3a4'], [1, '#9c9182']]); });
    return '<rect width="160" height="86" fill="' + wg + '"/><rect y="86" width="160" height="24" fill="' + fl + '"/><path d="M0 86H160" stroke="#8a7f70" stroke-width="1"/>';
  }
  O.storage = {
    good: mk('st-go', function (f) {
      var pl = f.def('pal', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#d3a774'], [1, '#9b6c3e']]); });
      var vent = '<g filter="' + f.sh() + '"><rect x="118" y="10" width="32" height="24" rx="2" fill="#6f655a"/><path d="M121 15h26M121 20h26M121 25h26M121 30h26" stroke="#d9d1c4" stroke-width="2.4"/></g>' +
        '<path d="M114 18q-12 2 -20 10M114 26q-10 4 -14 12" stroke="#4f8fc0" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M96 24l-2.6 4.6 4.8 -.6M101 34l-1.4 5 4.4 -1.8" stroke="#4f8fc0" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      var pallet = '<g filter="' + f.sh() + '"><rect x="12" y="84" width="112" height="4" fill="' + pl + '"/><rect x="14" y="88" width="10" height="8" fill="#8a5e34"/><rect x="63" y="88" width="10" height="8" fill="#8a5e34"/><rect x="112" y="88" width="10" height="8" fill="#8a5e34"/><rect x="12" y="95" width="112" height="3" fill="' + pl + '"/></g>';
      return wall(f) + vent + f.gs(68, 99, 60, 4) + pallet + f.sack(32, 84, 34, 44) + f.sack(68, 84, 34, 46) + f.sack(104, 84, 34, 44) + f.sack(50, 46, 32, 30) + f.sack(86, 46, 32, 30);
    }),
    humid: mk('st-hu', function (f) {
      var drops = '';
      [[22, 18], [44, 30], [128, 16], [146, 40], [100, 12], [70, 52], [36, 56], [116, 58]].forEach(function (d) {
        drops += 'M' + d[0] + ' ' + d[1] + 'q-2.4 4 0 5.4q2.4 -1.4 0 -5.4z';
      });
      return wall(f, true) + '<ellipse cx="34" cy="26" rx="26" ry="14" fill="#8c8670" opacity=".35" filter="' + f.blur(4) + '"/><ellipse cx="130" cy="40" rx="22" ry="20" fill="#7d8a6c" opacity=".3" filter="' + f.blur(4) + '"/>' +
        '<ellipse cx="80" cy="100" rx="62" ry="7" fill="#7f97a6" opacity=".55"/><path d="M40 100q20 -3 46 0" stroke="#e8f2f8" stroke-width="1.2" fill="none" opacity=".7"/>' +
        f.sack(42, 98, 36, 46, true) + f.sack(84, 99, 36, 44, true) + f.sack(124, 98, 34, 42, true) +
        '<path d="' + drops + '" fill="#6aa5d6" stroke="#fff" stroke-width=".4"/>' +
        '<path d="M32 90h.1M38 86h.1M76 92h.1M118 90h.1" stroke="#e8efe0" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>';
    }),
    long: mk('st-lo', function (f) {
      var web = '<g stroke="#9c958c" stroke-width=".5" fill="none" opacity=".9"><path d="M0 0L34 22M0 0L22 34M0 0L36 6M0 0L6 36"/><path d="M8 2.4Q6 6 2.4 8M16 4.6Q13 13 4.6 16M24 7Q20 20 7 24M32 9Q28 28 9 32"/></g>';
      return wall(f) + web + f.gs(64, 100, 58, 5) + f.sack(36, 98, 36, 46) + f.sack(76, 99, 36, 48) + f.sack(56, 56, 32, 30) +
        '<path d="M50 52q6 -8 12 0" stroke="#9c958c" stroke-width=".5" fill="none"/>' + f.cal(108, 18, 40, '6+', 'months');
    })
  };

  // ---------------- SO2 fumigation
  function fumBase(f) { return f.gs(64, 94, 56, 7) + bundle(f, 62, 82, 96, 9, 3, 'golden'); }
  O.fumigated = {
    no: mk('fu-no', function (f) {
      return fumBase(f) + '<g filter="' + f.sh() + '"><circle cx="122" cy="34" r="22" fill="#fff"/></g>' + f.smoke(116, 46, .55) +
        '<circle cx="122" cy="34" r="20" fill="none" stroke="#b3261e" stroke-width="4"/><path d="M108 20L136 48" stroke="#b3261e" stroke-width="4"/>';
    }),
    tested: mk('fu-te', function (f) {
      return f.smoke(52, 60, .9) + fumBase(f) + f.flask(126, 54, 1.15, '#f2d24c') + f.badge(140, 26, 11, 'ok');
    }),
    untested: mk('fu-un', function (f) {
      return f.smoke(52, 60, .9) + f.smoke(100, 54, .7) + fumBase(f) + f.badge(132, 30, 15, 'q');
    })
  };

  // ---------------- lab report
  function reportSheet(f, x, y, w, h) {
    var s = f.paper(x, y, w, h) + '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (w * .55) + '" height="3.5" rx="1" fill="#7b3f1d"/><rect x="' + (x + 6) + '" y="' + (y + 12) + '" width="' + (w * .4) + '" height="2" rx="1" fill="#c9b49a"/>';
    var tx = x + 6, tw = w - 12, ty = y + 19;
    s += '<rect x="' + tx + '" y="' + ty + '" width="' + tw + '" height="6" fill="#f0e0c8"/>';
    for (var i = 0; i < 5; i++) {
      var ry = ty + 6 + i * 6;
      s += '<rect x="' + (tx + 2) + '" y="' + (ry + 2) + '" width="' + n(tw * .45) + '" height="2" rx="1" fill="#b8a48a"/><rect x="' + n(tx + tw * .62) + '" y="' + (ry + 2) + '" width="' + n(tw * .22) + '" height="2" rx="1" fill="#5a4535"/>';
    }
    return s + '<path d="M' + tx + ' ' + ty + 'h' + tw + 'v36h-' + tw + 'zM' + tx + ' ' + (ty + 6) + 'h' + tw + 'M' + n(tx + tw * .56) + ' ' + ty + 'v36" stroke="#cdb99d" stroke-width=".6" fill="none"/>';
  }
  O.lab_report = {
    yes: mk('lr-ye', function (f) {
      return reportSheet(f, 44, 8, 66, 92) + f.seal(98, 84, 10) + f.badge(132, 30, 13, 'ok') + f.flask(26, 78, .8, '#e3a857');
    }),
    no: mk('lr-no', function (f) {
      return f.paper(44, 8, 66, 92, true) + '<path d="M52 22h40M52 32h30" stroke="#ddd4c6" stroke-width="2" stroke-dasharray="3 3"/>' + f.badge(110, 64, 16, 'no');
    })
  };

  // ---------------- snap test
  O.snap = {
    crisp: mk('sn-cr', function (f) {
      var jag = '<path d="M64 -7.5l-3 3 3 2.5 -3 3 3 2 -2 2.5h4v-15z" fill="#fffaf2"/>';
      return f.gs(80, 86, 66, 8) + f.quill(10, 68, 66, 15, -16, 'golden', { joints: [.5], end: false, extra: jag }) + f.quill(90, 50, 64, 15, 16, 'golden', { joints: [.5] }) +
        '<path d="M78 40l-4 -12M86 40l4 -14M72 50l-12 -6M92 48l12 -8M80 66l-2 10M88 64l6 9" stroke="#d47a1c" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M80 58l1.2 1.2M84 54l1.6 -.4M76 60l-1 1.6" stroke="#9a6434" stroke-width="1.6" stroke-linecap="round"/>' + T(82, 22, 'snap!', 11, '#b5541a', { w: 700, i: 1 });
    }),
    bends: mk('sn-be', function (f) {
      return f.gs(80, 90, 62, 7) + f.bentQuill('M18 80Q80 18 142 80', 14, 'light') +
        '<path d="M70 52q3 2 1 5M80 48q3 2 1 5M90 52q3 2 1 5" stroke="#6a421e" stroke-width=".8" fill="none" opacity=".7"/>' +
        '<path d="M16 62q-4 8 2 14M144 62q4 8 -2 14" stroke="#7a6656" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M14 72l4 4 2 -5M146 72l-4 4 -2 -5" stroke="#7a6656" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    })
  };

  // ---------------- species
  O.species = {
    yes: mk('sp-ye', function (f) {
      var isl = f.def('isl', function (id) { return lin(id, 0, 0, 1, 1, [[0, '#9cc56f'], [1, '#4f8a35']]); });
      return '<ellipse cx="46" cy="54" rx="38" ry="46" fill="#e3eff6"/><path d="M14 40q6 -3 12 0M66 76q6 -3 12 0M12 78q6 -3 12 0" stroke="#a9c9dc" stroke-width="1" fill="none"/>' +
        '<path transform="translate(14 3) scale(.9)" filter="' + f.sh() + '" stroke-linejoin="round" d="M34 4L40 6L37 10L42 16L48 24L53 31L50 36L56 44L60 56L62 66L60 76L56 84L48 92L40 96L30 96L22 92L16 84L12 72L10 60L10 50L8 44L12 38L16 30L22 23L13 19L20 16L26 14L28 8Z" fill="' + isl + '" stroke="#3f6e2a" stroke-width=".9"/>' +
        T(46, 104, 'Sri Lanka', 8.5, '#2f5a1e', { w: 700 }) +
        f.leaf(112, 70, 1.3, 30, 'green') + f.quill(66, 92, 74, 11, -10, 'golden') + f.badge(136, 28, 13, 'ok');
    }),
    unsure: mk('sp-un', function (f) {
      return f.gs(76, 92, 64, 9) + f.quill(14, 50, 112, 11, -4, 'golden') + f.quill(18, 60, 110, 11, -2, 'golden') +
        f.quill(12, 72, 116, 13, -1, 'cassia', { cassia: 1, joints: [] }) + f.quill(16, 84, 112, 11, 1, 'golden') + f.badge(136, 30, 15, 'q');
    })
  };

  // ---------------- peel delay
  function stems(f, pal, leafKind, wilt) {
    var s = '';
    [[14, 70, 120, 9, -3], [20, 82, 112, 8, 2], [16, 92, 118, 9, -1]].forEach(function (p, i) {
      s += f.quill(p[0], p[1], p[2], p[3], p[4], pal, { wood: 1 });
      s += f.leaf(p[0] + 18 + i * 20, p[1] - 4, .55, wilt ? 160 - i * 10 : -60 + i * 12, leafKind);
    });
    return s;
  }
  O.peel_delay = {
    same_day: mk('pd-sd', function (f) {
      var strip = '<path filter="' + f.sh() + '" d="M86 62C96 60 104 52 106 42C107 34 100 30 96 36C94 40 98 44 102 40" fill="none" stroke="#b9824a" stroke-width="5" stroke-linecap="round"/><path d="M86 62C96 60 104 52 106 42C107 34 100 30 96 36" fill="none" stroke="#f3dfba" stroke-width="2.4" stroke-linecap="round"/>';
      return f.sun(134, 22, 9) + f.gs(76, 90, 64, 6) + f.quill(14, 66, 74, 12, 0, 'green', { wood: 1, end: false }) +
        f.quill(86, 66, 52, 12, 0, 'wood', { wood: 1, plain: 1, extra: '<rect x="0" y="-6" width="52" height="12" fill="#efe2bf" opacity=".85"/>' }) + strip +
        f.leaf(30, 60, .6, -50, 'green') + f.leaf(44, 60, .55, -20, 'young') + f.knife(70, 80, -20, 'brass');
    }),
    one_two: mk('pd-12', function (f) {
      return f.soil(96) + stems(f, 'green', 'green') + f.cal(112, 10, 38, '1&#8211;2', 'days');
    }),
    more: mk('pd-mo', function (f) {
      return f.soil(96) + stems(f, 'grey', 'dry', true) + f.cal(112, 10, 38, '3+', 'days') +
        '<path d="M40 70l4 -3M70 82l3 2M94 70l4 -2" stroke="#3d352e" stroke-width=".8"/>';
    })
  };

  // ---------------- curing (fermentation)
  function curing(f, pal, days, inner) {
    var P = PAL[pal], s = f.gs(66, 100, 64, 6), rows = [[6, 92], [5, 80], [4, 68]];
    var sheet = f.def('sht', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#c7b08a'], [1, '#8f7652']]); });
    s += '<path filter="' + f.sh() + '" d="M14 98C10 70 30 40 64 36C96 34 118 60 124 98Z" fill="' + sheet + '"/>';
    rows.forEach(function (r, ri) {
      for (var i = 0; i < r[0]; i++) {
        var cx = 22 + ri * 6 + i * 12, cy = r[1];
        s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="5.6" ry="6" fill="' + P[0] + '"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="4.6" ry="5" fill="' + inner + '"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="2.6" ry="3" fill="none" stroke="' + P[2] + '" stroke-width=".6"/><circle cx="' + n(cx + .3) + '" cy="' + cy + '" r=".9" fill="' + P[0] + '"/>';
      }
    });
    s += '<path filter="' + f.sh() + '" d="M10 60C24 38 50 28 70 30C98 32 120 56 126 98L104 98C100 74 88 58 70 54C50 50 28 58 10 60Z" fill="' + sheet + '"/>' +
      '<path d="M30 48q20 -8 40 -6M78 50q20 12 30 40M90 44q20 14 28 40" stroke="#6f5a3a" stroke-width=".8" fill="none" opacity=".6"/>';
    return s + f.cal(116, 12, 38, days, days === '1' ? 'day' : 'days');
  }
  O.ferment = {
    one: mk('fe-1', function (f) { return curing(f, 'golden', '1', '#f4e1bd'); }),
    two: mk('fe-2', function (f) { return curing(f, 'light', '2', '#d6a874'); }),
    more: mk('fe-3', function (f) { return curing(f, 'dark', '3+', '#8e5530'); })
  };

  // ---------------- rain while drying
  function rackScene(f, pal) {
    return f.rack(14, 146, 74) + f.quill(18, 70, 124, 8, 0, pal) + f.quill(22, 63, 118, 8, 0, pal) + f.quill(16, 56, 122, 8, 0, pal);
  }
  O.rain = {
    no: mk('ra-no', function (f) { return f.sky() + f.sun(124, 24, 11) + rackScene(f, 'golden'); }),
    briefly: mk('ra-br', function (f) {
      return f.sky() + f.sun(118, 18, 8) + f.cloud(80, 26, 1.1) + f.rain(58, 104, 36, 52, 7, 6) + rackScene(f, 'golden') +
        '<path d="M40 50q-1.5 2.5 0 3.5q1.5 -1 0 -3.5zM120 52q-1.5 2.5 0 3.5q1.5 -1 0 -3.5z" fill="#6aa5d6"/>';
    }),
    yes: mk('ra-ye', function (f) {
      return f.sky(true) + '<ellipse cx="80" cy="104" rx="70" ry="6" fill="#7f97a6" opacity=".6"/>' + rackScene(f, 'light') +
        f.cloud(52, 22, 1.2, true) + f.cloud(112, 18, 1.1, true) + f.rain(14, 150, 30, 108, 5, 10, '#4a7fb5');
    })
  };

  // ---------------- drying method
  O.drying = {
    shade: mk('dr-sh', function (f) {
      var roof = f.def('roof', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#a88552'], [1, '#6f5430']]); });
      return f.sky() + f.sun(146, 12, 7) + '<path d="M0 108L18 30H142L160 108Z" fill="#3a2a1a" opacity=".1"/>' + rackScene(f, 'golden') +
        '<g filter="' + f.sh() + '"><rect x="10" y="26" width="4" height="82" fill="#6b4a2a"/><rect x="146" y="26" width="4" height="82" fill="#6b4a2a"/><path d="M2 32L80 8L158 32L150 36L80 16L10 36Z" fill="' + roof + '"/>' +
        '<path d="M20 31L80 12M40 26L80 14M120 26L80 14M140 31L80 12" stroke="#4d3a20" stroke-width=".6" opacity=".7"/></g>';
    }),
    strong_sun: mk('dr-ss', function (f) {
      return f.sky() + f.sun(126, 26, 13, true) + f.rack(14, 146, 76) +
        f.bentQuill('M18 72Q60 62 100 70T140 66', 8, 'light') + f.bentQuill('M20 62Q54 70 90 60T142 58', 8, 'light') +
        '<path d="M44 64l3 3M98 66l2 -2.5M70 58l3 2" stroke="#3a1d0c" stroke-width=".8"/>' +
        '<path d="M26 46q4 -4 0 -8t0 -8M50 44q4 -4 0 -8t0 -8M74 46q4 -4 0 -8t0 -8" stroke="#f0a03a" stroke-width="1.3" fill="none" opacity=".7"/>';
    }),
    dryer: mk('dr-dy', function (f) {
      var mg = f.def('met', function (id) { return lin(id, 0, 0, 1, 0, [[0, '#8b939b'], [.3, '#dfe4e8'], [.7, '#b9c0c6'], [1, '#7c848c']]); });
      var trays = '';
      [34, 50, 66, 82].forEach(function (y) {
        trays += '<rect x="34" y="' + y + '" width="58" height="2" fill="#7d858c"/>';
        for (var i = 0; i < 3; i++) trays += '<rect x="' + (38 + i * 2) + '" y="' + (y - 4 - i * 0) + '" width="' + (50 - i * 4) + '" height="3.6" rx="1.6" fill="' + ['#c68b4e', '#d9a061', '#b47a3c'][i] + '" transform="translate(0 ' + (-i * .2) + ')"/>';
      });
      var therm = '<g filter="' + f.sh() + '"><rect x="117" y="18" width="10" height="70" rx="5" fill="#fff" stroke="#9aa3ab"/><circle cx="122" cy="88" r="8" fill="#d63a2a" stroke="#9aa3ab"/><rect x="120" y="44" width="4" height="44" fill="#d63a2a"/>' +
        '<path d="M127 26h3M127 34h3M127 42h4M127 50h3M127 58h3" stroke="#6b7680" stroke-width=".8"/></g>' +
        '<rect x="128" y="38" width="30" height="10" rx="2" fill="#fff" stroke="#d63a2a" stroke-width=".8"/>' + T(143, 45.6, '40&#8211;45&#176;C', 6.4, '#b3261e', { w: 700 });
      return f.gs(66, 100, 50, 5) + '<g filter="' + f.sh() + '"><rect x="24" y="14" width="78" height="86" rx="4" fill="' + mg + '"/></g><rect x="30" y="22" width="66" height="70" rx="2" fill="#3b3f44"/>' + trays +
        '<rect x="30" y="22" width="66" height="70" rx="2" fill="#bfe0f2" opacity=".15"/><rect x="32" y="16" width="20" height="3" rx="1" fill="#555"/><circle cx="90" cy="18" r="1.8" fill="#3ccf5a"/>' + therm;
    }),
    ground: mk('dr-gr', function (f) {
      return f.sky() + f.sun(132, 20, 8) + f.soil(70) + f.quill(14, 80, 120, 9, -4, 'light') + f.quill(30, 90, 112, 9, 3, 'light') + f.quill(20, 98, 116, 9, -1, 'light') +
        '<path d="M40 84h.1M66 94h.1M98 86h.1M112 96h.1M58 80h.1M124 82h.1" stroke="#5a3a20" stroke-width="2" stroke-linecap="round"/>';
    })
  };

  // ---------------- stem maturity
  function dim(x, y1, y2, label) {
    return '<path d="M' + x + ' ' + y1 + 'H' + (x + 1) + 'M' + x + ' ' + y2 + 'H' + (x + 1) + '" stroke="#4a2410"/><path d="M' + (x - 4) + ' ' + y1 + 'h8M' + (x - 4) + ' ' + y2 + 'h8M' + x + ' ' + y1 + 'V' + y2 + '" stroke="#4a2410" stroke-width=".9"/>' +
      T(x + 6, (y1 + y2) / 2 + 3, label, 8.5, '#4a2410', { w: 700, a: 'start' });
  }
  O.stem_age = {
    young: mk('sa-yo', function (f) {
      return f.soil(96) + f.quill(70, 100, 92, 6, -90, 'green', { wood: 1 }) + f.leaf(73, 38, .9, 40, 'young') + f.leaf(67, 52, .9, -45, 'young') + f.leaf(73, 70, .95, 55, 'green') + f.leaf(67, 82, .9, -55, 'green') +
        dim(98, 36, 42, 'thin, green');
    }),
    mature: mk('sa-ma', function (f) {
      return f.soil(96) + f.quill(64, 102, 94, 16, -90, 'wood', { wood: 1 }) + f.leaf(74, 34, .85, 40, 'green') + f.leaf(54, 48, .85, -45, 'green') + dim(96, 30, 46, '3&#8211;5 cm');
    }),
    old: mk('sa-ol', function (f) {
      var cracks = '<path d="M10 -8q20 3 40 -1M30 6q20 -4 44 2M60 -14q8 6 18 4M6 12q10 -3 18 0" stroke="#2c2620" stroke-width="1" fill="none" opacity=".7"/><ellipse cx="44" cy="-6" rx="5" ry="3" fill="#9aa58a" opacity=".6"/><ellipse cx="70" cy="10" rx="4" ry="2.4" fill="#b0b79e" opacity=".6"/>';
      return f.soil(98) + f.quill(58, 106, 98, 38, -90, 'grey', { wood: 1, joints: [], extra: cracks }) + dim(112, 12, 50, '&gt; 5 cm');
    })
  };

  // ---------------- peeling tools
  O.tools = {
    brass: mk('to-br', function (f) {
      return f.gs(80, 94, 64, 6) + f.quill(26, 88, 110, 11, 0, 'golden', { joints: [] }) + f.quill(20, 32, 120, 7, -6, 'brass', { joints: [], plain: 1 }) + f.knife(50, 62, -6, 'brass', 1.6);
    }),
    iron: mk('to-ir', function (f) {
      var stain = f.fox(30, 0, 12, 4) + '<ellipse cx="60" cy="-1" rx="16" ry="3.6" fill="#2a2420" opacity=".55" filter="' + f.blur(1.2) + '"/><ellipse cx="88" cy="1" rx="10" ry="3" fill="#2a2420" opacity=".5" filter="' + f.blur(1.2) + '"/>';
      return f.gs(80, 94, 64, 6) + f.quill(26, 88, 110, 11, 0, 'light', { joints: [], fox: stain }) + f.knife(46, 52, -10, 'iron', 1.7) +
        '<path d="M60 72l-2 6M74 70l-1 7" stroke="#3a2a20" stroke-width="1" stroke-linecap="round" opacity=".6"/>';
    })
  };

  // ---------------- role
  O.role = {
    producer: mk('ro-pr', function (f) {
      var arm = '<path d="M-7 -45Q-13 -36 -8 -28M7 -45Q14 -36 12 -28" stroke="#9c6440" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
      return f.gs(76, 100, 66, 5) + f.person(52, 100, '#3f7a8c', arm) + f.quill(26, 72, 66, 7, -4, 'green', { wood: 1 }) + f.knife(62, 74, -28, 'brass', .6) +
        '<path filter="' + f.sh() + '" d="M86 66c7 -2 11 -9 8 -15c-2 -4 -7 -2 -5 2" stroke="#b9824a" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M86 66c7 -2 11 -9 8 -15" stroke="#f3dfba" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
        f.quill(104, 98, 44, 6, 0, 'golden') + f.quill(108, 92, 40, 6, 0, 'golden') + f.quill(106, 86, 42, 6, 0, 'golden');
    }),
    collector: mk('ro-co', function (f) {
      var arm = '<path d="M-7 -45Q-12 -36 -9 -27M7 -46Q14 -54 8 -60" stroke="#9c6440" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
      return f.gs(84, 100, 70, 5) + bale(f, 30, 30, 40, 15) + f.person(54, 100, '#8c4a3a', arm) +
        f.sack(100, 100, 30, 36) + f.sack(134, 100, 30, 36) + f.sack(117, 66, 28, 30);
    }),
    exporter: mk('ro-ex', function (f) {
      var hull = f.def('hull', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#3a4e6e'], [1, '#1d2a40']]); });
      var sea = f.def('sea', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#7fb2d9'], [1, '#3d77a8']]); });
      var cols = ['#c0392b', '#2e7d9a', '#d68910', '#5d8a3a', '#8e44ad', '#c0392b', '#2e7d9a'], cont = '';
      for (var r = 0; r < 3; r++) for (var i = 0; i < 6 - r; i++) {
        var x = 22 + i * 15 + r * 4, y = 60 - r * 10;
        cont += '<rect x="' + x + '" y="' + y + '" width="14" height="9.5" fill="' + cols[(i + r * 2) % cols.length] + '"/><path d="M' + (x + 3) + ' ' + y + 'v9.5M' + (x + 6) + ' ' + y + 'v9.5M' + (x + 9) + ' ' + y + 'v9.5M' + (x + 12) + ' ' + y + 'v9.5" stroke="#000" stroke-width=".4" opacity=".25"/>';
      }
      return f.sky() + '<rect y="80" width="160" height="30" fill="' + sea + '"/>' +
        '<g filter="' + f.sh() + '">' + cont + '<rect x="114" y="42" width="20" height="28" fill="#f4f1ea"/><path d="M117 48h14M117 54h14" stroke="#3b4a5a" stroke-width="2"/><rect x="122" y="34" width="5" height="8" fill="#c0392b"/>' +
        '<path d="M8 70H152L142 90H18Z" fill="' + hull + '"/><path d="M14 84H146L142 90H18Z" fill="#9b2a20"/></g>' +
        '<path d="M0 96q10 -3 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" stroke="#e6f2fa" stroke-width="1.2" fill="none" opacity=".8"/>';
    })
  };

  // ---------------- market
  O.market = {
    eu: mk('mk-eu', function (f) {
      var dg = f.def('eub', function (id) { return rad(id, .4, .35, .75, [[0, '#3f6fc4'], [1, '#173a82']]); });
      var stars = '';
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6, cx = 80 + Math.cos(a) * 26, cy = 55 + Math.sin(a) * 26, p = [];
        for (var j = 0; j < 10; j++) { var b = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? 1.6 : 4; p.push(n(cx + Math.cos(b) * q) + ',' + n(cy + Math.sin(b) * q)); }
        stars += '<polygon points="' + p.join(' ') + '" fill="#f7cf3c"/>';
      }
      return '<g filter="' + f.sh() + '"><circle cx="80" cy="55" r="40" fill="' + dg + '"/></g>' + stars + f.quill(64, 58, 32, 8, -10, 'golden') +
        '<circle cx="80" cy="55" r="40" fill="none" stroke="#fff" stroke-width="1" opacity=".4"/>';
    }),
    usa: mk('mk-us', function (f) { return f.globe(80, 56, 42) + f.pin(66, 44, 1.2); }),
    latam: mk('mk-la', function (f) { return f.globe(80, 56, 42) + f.pin(74, 72, 1.2); }),
    other: mk('mk-ot', function (f) {
      return f.globe(80, 56, 42) + '<path d="M50 36Q80 6 116 38M58 82Q90 104 122 70M40 60Q20 30 50 22" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="3 2.5" stroke-linecap="round"/>' +
        '<circle cx="50" cy="36" r="2.6" fill="#c0392b"/><circle cx="116" cy="38" r="2.6" fill="#c0392b"/><circle cx="122" cy="70" r="2.6" fill="#c0392b"/>';
    })
  };

  // ---------------- export paperwork (generic certificates, no official emblem)
  function certificate(f, yes, kind) {
    var s = '';
    if (kind === 'card') {
      s += '<g filter="' + f.sh() + '"><rect x="26" y="24" width="96" height="62" rx="6" fill="' + (yes ? '#fff' : '#f4f1ec') + '" stroke="' + (yes ? '#d8c8b2' : '#c9bfb2') + '"' + (yes ? '' : ' stroke-dasharray="3 2"') + '/></g>' +
        '<rect x="26" y="24" width="96" height="14" rx="6" fill="' + (yes ? '#7b3f1d' : '#cfc6ba') + '"/><rect x="26" y="32" width="96" height="6" fill="' + (yes ? '#7b3f1d' : '#cfc6ba') + '"/>' +
        '<rect x="34" y="46" width="22" height="26" rx="2" fill="' + (yes ? '#e8d8c0' : '#e6e0d6') + '"/><circle cx="45" cy="55" r="5" fill="' + (yes ? '#b99b78' : '#d3cbc0') + '"/><path d="M37 70q8 -10 16 0" fill="' + (yes ? '#b99b78' : '#d3cbc0') + '"/>' +
        '<path d="M62 50h40M62 58h32M62 66h36" stroke="' + (yes ? '#b8a48a' : '#ddd4c6') + '" stroke-width="2.4" stroke-linecap="round"/>';
      if (yes) s += f.seal(110, 76, 9);
    } else {
      s += f.paper(28, 12, 96, 76, !yes);
      if (yes) s += '<rect x="33" y="17" width="84" height="66" fill="none" stroke="#c9a15c" stroke-width="1.2"/><rect x="35.5" y="19.5" width="79" height="61" fill="none" stroke="#e0c89a" stroke-width=".6"/>';
      s += '<rect x="52" y="26" width="48" height="4" rx="1.5" fill="' + (yes ? '#7b3f1d' : '#d6cdc0') + '"/><path d="M44 40h64M44 48h56M44 56h60" stroke="' + (yes ? '#b8a48a' : '#ddd4c6') + '" stroke-width="2" stroke-linecap="round"' + (yes ? '' : ' stroke-dasharray="3 3"') + '/>';
      if (kind === 'quill' && yes) s += f.quill(44, 70, 36, 6, 0, 'golden');
      else if (yes) s += '<path d="M44 70q6 -6 12 0t12 0" stroke="#3a3a6a" stroke-width="1.2" fill="none"/>';
      if (yes) s += f.seal(104, 72, 11);
    }
    return s;
  }
  function yesNoDocs(prefix, kind, extraYes) {
    return {
      yes: mk(prefix + '-y', function (f) { return (extraYes ? extraYes(f) : '') + certificate(f, true, kind) + f.badge(136, 24, 13, 'ok'); }),
      no: mk(prefix + '-n', function (f) { return certificate(f, false, kind) + f.badge(136, 24, 13, 'no'); })
    };
  }
  O.edb_reg = yesNoDocs('edb', 'cert');
  O.slsi_cert = yesNoDocs('slsi', 'quill');
  O.pgi_member = yesNoDocs('pgi', 'card');
  O.logo_docs = {
    yes: mk('lg-y', function (f) { return reportSheet(f, 18, 14, 58, 84) + '<g transform="translate(40 14) scale(.82)">' + certificate(f, true, 'cert') + '</g>' + f.badge(140, 22, 12, 'ok'); }),
    no: mk('lg-n', function (f) {
      return f.paper(18, 14, 58, 84, true) + '<g transform="translate(40 14) scale(.82)">' + certificate(f, false, 'cert') + '</g>' + f.badge(140, 22, 12, 'no');
    })
  };

  // ---------------- pack type
  function bale(f, x, y, w, h) {
    var g = f.def('bale', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#8f6e3c'], [.25, '#e3c58f'], [.6, '#c9a56b'], [1, '#7c5c30']]); });
    var wv = f.def('bw', function (id) {
      return '<pattern id="' + id + '" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1.5H3M1.5 0V3" stroke="#4d3517" stroke-width=".45" opacity=".3"/></pattern>';
    });
    var e = n(h * .22);
    return '<g filter="' + f.sh() + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + e + '" fill="' + g + '"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + e + '" fill="' + wv + '"/>' +
      '<path d="M' + (x + w * .3) + ' ' + y + 'v' + h + 'M' + (x + w * .7) + ' ' + y + 'v' + h + '" stroke="#5a3b17" stroke-width="1.4"/>' +
      '<ellipse cx="' + (x + w) + '" cy="' + (y + h / 2) + '" rx="' + e + '" ry="' + (h / 2) + '" fill="#b08a54"/><ellipse cx="' + (x + w) + '" cy="' + (y + h / 2) + '" rx="' + n(e * .7) + '" ry="' + n(h * .38) + '" fill="#d3a46a"/>' +
      '<path d="M' + (x + w) + ' ' + n(y + h * .2) + 'v' + n(h * .6) + 'M' + n(x + w - e * .5) + ' ' + (y + h / 2) + 'h' + e + '" stroke="#8a5a2b" stroke-width=".6"/></g>';
  }
  O.pack = {
    bulk: mk('pk-bu', function (f) {
      return f.gs(80, 100, 70, 5) + bale(f, 14, 70, 60, 28) + bale(f, 80, 70, 60, 28) + bale(f, 46, 42, 60, 28);
    }),
    retail: mk('pk-re', function (f) {
      var gl = f.def('jar', function (id) { return lin(id, 0, 0, 1, 0, [[0, '#d8e6ee', .4], [.3, '#ffffff', .55], [1, '#b8ccd8', .35]]); });
      var kr = f.def('kraft', function (id) { return lin(id, 0, 0, 1, 0, [[0, '#a27b4c'], [.4, '#d3b081'], [1, '#93703f']]); });
      var jarQ = '';
      for (var i = 0; i < 4; i++) jarQ += f.quill(25 + i * 8, 97, 46, 7, -90 + (i - 1.5) * 3, i % 2 ? 'golden' : 'light', { joints: [], plain: 1 });
      return f.gs(80, 100, 66, 5) + jarQ + '<g filter="' + f.sh() + '"><path d="M18 46H56V94Q56 99 51 99H23Q18 99 18 94Z" fill="' + gl + '" stroke="#8aa3b3" stroke-width=".8"/><rect x="16" y="38" width="42" height="9" rx="2" fill="#7b3f1d"/></g>' +
        '<rect x="24" y="66" width="26" height="16" rx="2" fill="#fdf4e6" stroke="#c9a15c" stroke-width=".6"/><path d="M28 72h18M28 77h12" stroke="#7b3f1d" stroke-width="1.4"/>' +
        '<g filter="' + f.sh() + '"><path d="M68 34H106L110 99H64Z" fill="' + kr + '"/><path d="M68 34L72 28H102L106 34Z" fill="#8a663a"/></g><rect x="74" y="52" width="26" height="30" rx="3" fill="#f4e4c8"/>' + f.quill(78, 64, 18, 5, 0, 'golden') + f.quill(80, 72, 16, 5, 0, 'golden') +
        '<g filter="' + f.sh() + '"><rect x="118" y="58" width="30" height="41" rx="2" fill="#7b3f1d"/><rect x="118" y="58" width="30" height="8" fill="#5d2f15"/><rect x="123" y="72" width="20" height="18" rx="2" fill="#f4e4c8"/></g>' +
        '<path d="M126 78h14M126 83h10" stroke="#a65e2e" stroke-width="1.6"/>';
    })
  };

  // ================================================================== guides (240 x 150)
  G.diameter = mk('g-dia', function (f) {
    var st = f.def('stl', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#f2f4f6'], [.5, '#b9c1c8'], [1, '#7f8890']]); });
    var ticks = '';
    for (var i = 0; i <= 40; i++) ticks += 'M' + (30 + i * 4.5) + ' 30v' + (i % 10 === 0 ? 7 : i % 5 === 0 ? 5 : 3);
    var lbl = '';
    for (var k = 0; k <= 4; k++) lbl += T(30 + k * 45, 45, String(k), 7, '#33393f', { w: 600 });
    var face = '<circle cx="120" cy="88" r="17" fill="#b47a3c"/><circle cx="120" cy="88" r="15" fill="#f4e1bd"/><circle cx="120.4" cy="88.4" r="11" fill="none" stroke="#c99360" stroke-width=".6"/><circle cx="120.8" cy="88.8" r="7" fill="none" stroke="#c99360" stroke-width=".6"/><circle cx="121" cy="89" r="2" fill="#5a3015"/>';
    return f.gs(110, 110, 50, 4) + f.quill(20, 88, 100, 34, 0, 'golden', { end: false, joints: [.5] }) + '<g filter="' + f.sh() + '">' + face + '</g>' +
      '<g filter="' + f.sh() + '"><rect x="20" y="22" width="200" height="26" rx="2" fill="' + st + '" stroke="#6b737b" stroke-width=".6"/>' +
      '<path d="M94 22h9v76l-2 6h-5l-2 -6z" fill="' + st + '" stroke="#6b737b" stroke-width=".6"/><path d="M137 16h33v34h-24v48l-2 6h-5l-2 -6z" fill="' + st + '" stroke="#6b737b" stroke-width=".6"/></g>' +
      '<path d="' + ticks + '" stroke="#33393f" stroke-width=".6"/>' + lbl +
      '<path d="M104 63H136" stroke="#c0392b" stroke-width="1.2"/><path d="M104 63l4 -2.5v5zM136 63l-4 -2.5v5z" fill="#c0392b"/>' +
      T(200, 84, 'Ø in mm', 13, '#b3261e', { w: 700 }) + T(200, 100, 'widest quill', 9, '#7a6656') + T(120, 140, 'Measure across the cut end with a caliper or ruler', 9, '#5a4535');
  }, 240, 150);

  G.quills_per_kg = mk('g-qkg', function (f) {
    var mg = f.def('sc', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#e7eaed'], [1, '#9aa3ab']]); });
    var b = '';
    for (var i = 0; i < 5; i++) b += f.quill(34 + (i % 2) * 3, 58 + i * 6, 150 - (i % 3) * 3, 9, -1, 'golden');
    return '<g filter="' + f.sh() + '"><path d="M26 92H214L204 116H36Z" fill="' + mg + '" stroke="#7d868e" stroke-width=".6"/><rect x="20" y="86" width="200" height="7" rx="2" fill="#c9cfd4" stroke="#7d868e" stroke-width=".6"/>' +
      '<rect x="98" y="99" width="46" height="13" rx="2" fill="#24302a"/></g>' + T(121, 109.4, '1.000 kg', 9.5, '#7cf09a', { w: 700 }) + b +
      T(196, 63, '1', 8, '#7b3f1d', { w: 700 }) + T(196, 75, '2', 8, '#7b3f1d', { w: 700 }) + T(196, 87, '3 &#8230;', 8, '#7b3f1d', { w: 700, a: 'start' }) + T(110, 38, 'count the quills in 1 kg', 12, '#7b3f1d', { w: 700 }) +
      T(120, 138, 'Quills per kg = how many whole quills weigh 1 kg', 9, '#5a4535');
  }, 240, 150);

  G.foxing = mk('g-fox', function (f) {
    var s = '';
    [0, 10, 25, 60].forEach(function (v, i) {
      var x = 10 + i * 56;
      s += '<g class="fig-pick" data-val="' + v + '" role="button" tabindex="0" aria-label="Foxing about ' + v + ' percent"><rect class="fig-pick-bg" x="' + (x - 2) + '" y="6" width="52" height="138" rx="7" fill="#fff" stroke="#e0cfb6"/>' +
        f.quill(x + 24, 118, 96, 26, -90, 'golden', { fox: foxPatches(f, 96, 26, v, 7 + i * 13), joints: [.5] }) +
        T(x + 24, 136, (v ? '~' : '') + v + '%', 13, v >= 25 ? '#9c2f12' : '#4a2410', { w: 700 }) + '</g>';
    });
    return s;
  }, 240, 150);

  G.broken = mk('g-brk', function (f) {
    var rg = f.def('rul', function (id) { return lin(id, 0, 0, 0, 1, [[0, '#f6e7a8'], [1, '#d7bf62']]); });
    var t = '';
    for (var i = 0; i <= 20; i++) t += 'M' + (20 + i * 4) + ' 112v' + (i % 10 === 0 ? 7 : i % 5 === 0 ? 5 : 3);
    return f.quill(14, 30, 206, 12, 0, 'golden') + T(120, 20, 'whole quill', 9, '#5a4535', { w: 600 }) +
      f.quill(22, 66, 46, 12, -8, 'golden', { joints: [] }) + f.quill(80, 72, 34, 12, 10, 'golden', { joints: [] }) + f.quill(130, 64, 52, 12, -4, 'golden', { joints: [] }) + f.quill(190, 74, 28, 12, 14, 'golden', { joints: [] }) +
      '<g filter="' + f.sh() + '"><rect x="16" y="110" width="88" height="14" rx="1.5" fill="' + rg + '" stroke="#a88f3a" stroke-width=".6"/></g><path d="' + t + '" stroke="#4a3a10" stroke-width=".6"/>' +
      T(20, 134, '0', 7, '#4a3a10') + T(60, 134, '100', 7, '#4a3a10') + T(100, 134, '200 mm', 7, '#4a3a10') +
      T(168, 108, 'pieces shorter than', 9.5, '#b3261e', { w: 700 }) + T(168, 121, '200 mm = broken', 9.5, '#b3261e', { w: 700 }) + T(168, 138, '% of bale weight', 9, '#5a4535');
  }, 240, 150);

  G.moisture = mk('g-moi', function (f) {
    var bd = f.def('mb', function (id) { return lin(id, 0, 0, 1, 1, [[0, '#f2c14e'], [1, '#c88a12']]); });
    return f.gs(120, 124, 96, 6) + f.quill(14, 112, 210, 18, 0, 'golden') +
      '<path d="M108 88v18M124 88v18" stroke="#9aa3ab" stroke-width="2.2"/><g filter="' + f.sh() + '"><rect x="88" y="14" width="56" height="78" rx="9" fill="' + bd + '" stroke="#8a5e0a" stroke-width=".8"/>' +
      '<rect x="95" y="22" width="42" height="24" rx="3" fill="#cfe3c4" stroke="#55654c" stroke-width=".8"/><circle cx="104" cy="62" r="5" fill="#3a3a3a"/><circle cx="128" cy="62" r="5" fill="#3a3a3a"/><rect x="100" y="74" width="32" height="8" rx="3" fill="#7a5a10" opacity=".5"/></g>' +
      T(116, 40, '12.5%', 13, '#1f2a1a', { w: 700 }) + T(190, 40, 'moisture', 11, '#7b3f1d', { w: 700 }) + T(190, 54, 'meter', 11, '#7b3f1d', { w: 700 }) +
      T(46, 40, 'limit', 9, '#5a4535') + T(46, 54, '14% whole', 10, '#b3261e', { w: 700 }) + T(46, 67, '12% ground', 10, '#b3261e', { w: 700 });
  }, 240, 150);

  function labGuide(id, unit, sub, liquid, extra) {
    return mk(id, function (f) {
      return reportSheet(f, 20, 14, 86, 122) + f.flask(160, 92, 2.1, liquid) + (extra ? extra(f) : '') + '<g filter="' + f.sh() + '"><rect x="128" y="10" width="102" height="24" rx="12" fill="#7b3f1d"/></g>' +
        T(179, 27, unit, 12, '#fff', { w: 700 }) + T(176, 144, sub, 9, '#5a4535');
    }, 240, 150);
  }
  G.volatile_oil = labGuide('g-vo', 'ml / 100 g', 'from the SLS 81 lab report', '#f2c94c');
  G.ash = labGuide('g-ash', '% ash', 'total ash, lab report', '#c9c4bc');
  G.so2 = labGuide('g-so2', 'SO&#8322; mg/kg', 'residue from the lab report', '#f3e27a');

  window.CINNA_FIGURES = { options: O, guides: G };
})();
