/* Level icons for the training programme DCE.
   window.LEVEL_ICONS.svg(feature, level, size) returns an inline SVG string.
   feature: attribute number (1 to 23), or "time" for hours needed each month (2, 4, 8). level: 0-based index of the option.
   Colours: strokes use currentColor; highlights use var(--acc). No external files. */
(function () {
  "use strict";
  var A = "var(--acc,#0d6b74)";
  function wrap(body, size, label) {
    size = size || 44;
    return '<svg class="li" viewBox="0 0 48 48" width="' + size + '" height="' + size + '" role="img" aria-label="' + (label || "") +
      '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
  }
  /* ---- primitives ---- */
  function person(x, y, s, fill) { s = s || 1; var f = fill ? ' fill="' + fill + '" stroke="' + fill + '"' : "";
    return '<circle cx="' + x + '" cy="' + (y - 6 * s) + '" r="' + 3.4 * s + '"' + f + '/><path d="M' + (x - 6.5 * s) + " " + (y + 7 * s) + "a" + 6.5 * s + " " + 6.5 * s + " 0 0 1 " + 13 * s + ' 0z"' + f + "/>"; }
  function phone(x, y) { return '<rect x="' + x + '" y="' + y + '" width="14" height="24" rx="3"/><path d="M' + (x + 5) + " " + (y + 20) + 'h4"/>'; }
  function laptop(x, y) { return '<rect x="' + x + '" y="' + y + '" width="26" height="17" rx="2"/><path d="M' + (x - 4) + " " + (y + 21) + 'h34"/>'; }
  function pie(cx, cy, r, frac) {
    if (frac >= 1) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + A + '" stroke="none"/>';
    var a = frac * 2 * Math.PI, x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
    return '<path d="M' + cx + " " + cy + "V" + (cy - r) + "A" + r + " " + r + " 0 " + (frac > .5 ? 1 : 0) + " 1 " + x.toFixed(2) + " " + y.toFixed(2) + 'Z" fill="' + A + '" stroke="none"/>';
  }
  function clock(frac, extra) { return pie(24, 24, 15, frac) + (extra || "") + '<circle cx="24" cy="24" r="17"/>'; }
  function cal(cells) { /* 4x2 grid of week cells; cells = indexes filled */
    var o = '<rect x="7" y="10" width="34" height="30" rx="3"/><path d="M7 18h34M15 6v7M33 6v7"/>';
    for (var i = 0; i < 8; i++) { var cx = 11 + (i % 4) * 7.5, cy = 22 + Math.floor(i / 4) * 8.5;
      o += '<rect x="' + cx + '" y="' + cy + '" width="5" height="5" rx="1"' + (cells.indexOf(i) > -1 ? ' fill="' + A + '" stroke="' + A + '"' : ' stroke-width="1.2"') + "/>"; }
    return o;
  }
  function blocks(n) { /* months out of 6 */
    var o = ""; for (var i = 0; i < 6; i++) o += '<rect x="' + (4 + i * 7) + '" y="16" width="5.5" height="16" rx="1.2"' + (i < n ? ' fill="' + A + '" stroke="' + A + '"' : ' stroke-width="1.2"') + "/>";
    return o + '<path d="M4 38h40" stroke-width="1.2"/>';
  }
  function coin(x, y, fill) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="3.6"' + (fill ? ' fill="' + fill + '"' : "") + '/><path d="M' + (x - 9) + " " + y + "v5c0 2 4 3.6 9 3.6s9-1.6 9-3.6v-5" + '"/>'; }
  function bubble(x, y, w, h, fill) { var f = fill ? ' fill="' + fill + '" stroke="' + fill + '"' : "";
    return '<path d="M' + (x + 3) + " " + y + "h" + (w - 6) + "q3 0 3 3v" + (h - 6) + "q0 3-3 3H" + (x + 10) + "l-5 5v-5H" + (x + 3) + "q-3 0-3-3V" + (y + 3) + "q0-3 3-3z" + '"' + f + "/>"; }
  function check(x, y) { return '<path d="M' + x + " " + y + "l3 3 6-7" + '" stroke="' + A + '" stroke-width="2.6"/>'; }
  function cross(x, y) { return '<path d="M' + x + " " + y + "l7 7M" + (x + 7) + " " + y + "l-7 7" + '" stroke-width="2"/>'; }
  function none() { return '<circle cx="24" cy="24" r="15" stroke-width="2"/><path d="M13.5 34.5l21-21"/>'; }
  function building(x, y) { return '<path d="M' + x + " " + (y + 22) + "V" + (y + 6) + "l10-6 10 6v16M" + (x - 3) + " " + (y + 22) + "h26" + '"/><path d="M' + (x + 7) + " " + (y + 22) + "v-6h6v6" + '"/>'; }
  function flag(x, y, fill) { return '<path d="M' + x + " " + (y + 24) + "V" + y + '"/><path d="M' + x + " " + (y + 1) + "h14l-3 5 3 5H" + x + '"' + (fill ? ' fill="' + fill + '" stroke="' + fill + '"' : "") + "/>"; }
  function globe(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/><path d="M' + (x - r) + " " + y + "h" + 2 * r + "M" + x + " " + (y - r) + "c" + (r * .6) + " " + (r * .5) + " " + (r * .6) + " " + (r * 1.5) + " 0 " + 2 * r + "M" + x + " " + (y - r) + "c" + (-r * .6) + " " + (r * .5) + " " + (-r * .6) + " " + (r * 1.5) + " 0 " + 2 * r + '" stroke-width="1.5"/>'; }
  function doc(x, y) { return '<path d="M' + x + " " + y + "h14l6 6v22H" + x + 'z"/><path d="M' + (x + 4) + " " + (y + 11) + "h12M" + (x + 4) + " " + (y + 16) + "h12M" + (x + 4) + " " + (y + 21) + 'h7" stroke-width="1.5"/>'; }
  function seal(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + A + '" stroke="' + A + '"/><path d="M' + (x - 4) + " " + (y + 4) + "l-2 8 6-3 6 3-2-8" + '" stroke="' + A + '"/>'; }
  function signal(n, x, y) { var o = ""; for (var i = 0; i < 4; i++) o += '<rect x="' + (x + i * 5) + '" y="' + (y - 4 - i * 4) + '" width="3" height="' + (4 + i * 4) + '"' + (i < n ? ' fill="' + A + '" stroke="' + A + '"' : ' stroke-width="1.2"') + "/>"; return o; }
  function node(x, y, f) { return '<circle cx="' + x + '" cy="' + y + '" r="4"' + (f ? ' fill="' + A + '" stroke="' + A + '"' : "") + "/>"; }

  var I = {
    1: [ /* delivery mode */
      function () { return person(16, 26) + person(32, 26) + '<rect x="6" y="36" width="36" height="4" rx="1"/>'; },
      function () { return person(12, 22, .8) + laptop(22, 14) + '<path d="M17 36h14" stroke="' + A + '" stroke-dasharray="2 3"/>'; },
      function () { return laptop(11, 12) + '<circle cx="24" cy="18" r="3" fill="' + A + '" stroke="none"/><path d="M19 26c1-3 9-3 10 0" stroke="' + A + '"/>'; },
      function () { return node(24, 22, 1) + '<circle cx="24" cy="22" r="7" stroke="' + A + '"/>' + node(8, 8) + node(40, 8) + node(8, 38) + node(40, 38) + '<path d="M11 11l8 7M37 11l-8 7M11 35l8-8M37 35l-8-8" stroke-width="1.5"/>'; }],
    2: [
      function () { return bubble(8, 8, 32, 22) + '<path d="M17 19h8M21 15l4 4-4 4" stroke="' + A + '"/>'; },
      function () { return laptop(11, 10) + '<rect x="19" y="15" width="10" height="7" rx="1.5"/><path d="M21 15v-2a3 3 0 0 1 6 0v2"/>'; },
      function () { return '<path d="M14 10c-3 0-5 3-4 6 2 8 8 15 16 18 3 1 6-1 6-4l-6-4-3 3c-4-2-6-5-8-8l3-3z"/><path d="M32 10c3 2 5 5 5 9M30 15c1.5 1 2.5 2.5 2.5 4.5" stroke="' + A + '"/>'; }],
    3: [
      function () { return '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="5" fill="' + A + '" stroke="' + A + '"/>'; },
      function () { return '<circle cx="18" cy="20" r="11"/><circle cx="18" cy="20" r="3.5" fill="' + A + '" stroke="' + A + '"/><path d="M34 24v13M29 32l5 5 5-5M28 41h12" stroke="' + A + '"/>'; },
      function () { return '<rect x="8" y="10" width="32" height="24" rx="3"/><path d="M21 17v10l8-5z" fill="' + A + '" stroke="' + A + '"/><path d="M12 39h24" stroke-width="1.5"/><circle cx="18" cy="39" r="2" fill="currentColor"/>'; }],
    4: [ function () { return clock(.75); }, function () { return clock(1); }, function () { return pie(17, 24, 11, 1) + '<circle cx="17" cy="24" r="12.5"/>' + pie(37, 24, 7, .5) + '<circle cx="37" cy="24" r="8.5"/>'; }],
    5: [
      function () { return '<circle cx="24" cy="22" r="7" fill="' + A + '" stroke="' + A + '"/><path d="M24 8v4M24 32v4M10 22h4M34 22h4M14 12l3 3M34 12l-3 3M8 40h32"/>'; },
      function () { return '<path d="M30 10a13 13 0 1 0 8 20 11 11 0 0 1-8-20z" fill="' + A + '" stroke="' + A + '"/><path d="M8 40h32"/>'; },
      function () { return '<rect x="7" y="10" width="34" height="30" rx="3"/><path d="M7 18h34M15 6v7M33 6v7"/><rect x="29" y="22" width="9" height="14" rx="1" fill="' + A + '" stroke="' + A + '"/><path d="M11 24h12M11 30h12" stroke-width="1.2"/>'; }],
    6: [ function () { return cal([0, 1, 2, 3, 4, 5, 6, 7]); }, function () { return cal([0, 2, 4, 6]); }, function () { return cal([0]); }],
    7: [ function () { return blocks(1); }, function () { return blocks(3); }, function () { return blocks(6); }],
    8: [
      function () { return '<rect x="8" y="8" width="26" height="18" rx="2"/><path d="M13 14h16M13 19h10" stroke-width="1.5"/>' + person(38, 36, .8) + person(12, 40, .7); },
      function () { return '<rect x="6" y="8" width="18" height="13" rx="2"/>' + bubble(26, 16, 18, 12, A) + person(14, 38, .8) + person(30, 40, .7); },
      function () { return bubble(5, 8, 18, 12) + bubble(25, 14, 18, 12, A) + person(12, 40, .7) + person(24, 40, .7) + person(36, 40, .7); }],
    9: [
      function () { return none(); },
      function () { return '<rect x="6" y="10" width="36" height="28" rx="3"/><path d="M6 18h36"/><path d="M14 26h8M14 31h12" stroke-width="1.5"/>' + bubble(28, 23, 12, 10, A); },
      function () { return phone(8, 12) + bubble(24, 8, 18, 14, A) + '<path d="M34 26v7l4 2" /><circle cx="34" cy="32" r="8" stroke-width="1.6"/>'; }],
    10: [
      function () { return person(24, 28) + '<path d="M10 40h28" stroke-width="1.2"/>'; },
      function () { return node(12, 14) + node(36, 14) + node(24, 34) + node(12, 34) + '<path d="M15 16l7 15M33 16l-7 15M16 34h4" stroke-width="1.5"/>'; },
      function () { return node(24, 24, 1) + node(10, 12) + node(38, 12) + node(10, 36) + node(38, 36) + '<path d="M13 15l8 7M35 15l-8 7M13 33l8-7M35 33l-8-7" stroke-width="1.5"/>'; }],
    11: [
      function () { return flag(14, 8, A) + person(32, 34, .9); },
      function () { return flag(8, 8, A) + globe(32, 20, 9) + person(24, 40, .6); },
      function () { return globe(24, 22, 14); }],
    12: [
      function () { return doc(12, 8) + cross(30, 30); },
      function () { return doc(12, 8); },
      function () { return doc(10, 6) + seal(33, 30); }],
    13: [
      function () { return none(); },
      function () { return person(18, 26) + check(28, 22); },
      function () { return doc(12, 8) + check(17, 15) + check(17, 24); }],
    14: [
      function () { return clock(0) + '<path d="M24 14v10l6 4"/>' + cross(36, 34); },
      function () { return '<path d="M24 6l14 5v10c0 9-6 15-14 19-8-4-14-10-14-19V11z"/>' + check(19, 23); },
      function () { return '<path d="M20 6l13 5v10c0 9-6 15-13 19-8-4-13-10-13-19V11z" fill="' + A + '" stroke="' + A + '"/>' + person(38, 34, .7); }],
    15: [
      function () { return coin(16, 30) + '<path d="M28 30h14M36 24l6 6-6 6"/><path d="M8 12h10" stroke-width="3"/>'; },
      function () { return '<circle cx="24" cy="24" r="14"/><path d="M19 18c0-2 2-3 5-3s5 1 5 3c0 5-10 3-10 9 0 2 2 3 5 3s5-1 5-3M24 12v4M24 31v4" stroke-width="1.6"/><path d="M9 39L39 9" stroke-width="2"/>'; },
      function () { return coin(32, 30, A) + '<path d="M4 30h14M12 24l6 6-6 6" stroke="' + A + '"/><path d="M8 12h10M13 7v10" stroke="' + A + '" stroke-width="3"/>'; },
      function () { return coin(32, 34, A) + coin(32, 24, A) + '<path d="M4 30h14M12 24l6 6-6 6" stroke="' + A + '"/><path d="M8 12h10M13 7v10" stroke="' + A + '" stroke-width="3"/>'; }],
    16: [
      function () { return phone(17, 10) + '<path d="M10 8c-3 3-3 7 0 10M38 8c3 3 3 7 0 10" stroke="' + A + '"/>'; },
      function () { return building(12, 8) + person(24, 44, .5); },
      function () { return building(6, 12) + building(24, 8) + '<path d="M2 34h44"/>'; }],
    17: [
      function () { return signal(0, 13, 38); },
      function () { return signal(4, 13, 38) + '<path d="M36 10v6M33 13h6" stroke="' + A + '"/>'; },
      function () { return signal(4, 6, 38) + phone(29, 14); }],
    18: [
      function () { return '<path d="M24 10a8 8 0 0 0-8 8c0 6 8 14 8 14s8-8 8-14a8 8 0 0 0-8-8z" fill="' + A + '" stroke="' + A + '"/><circle cx="24" cy="18" r="3" fill="#fff" stroke="none"/><path d="M10 40h28"/>'; },
      function () { return '<circle cx="10" cy="34" r="3" fill="currentColor"/><path d="M13 34h10" stroke-dasharray="2 3"/><path d="M30 20a6 6 0 0 0-6 6c0 4 6 10 6 10s6-6 6-10a6 6 0 0 0-6-6z" fill="' + A + '" stroke="' + A + '"/>'; },
      function () { return '<circle cx="6" cy="38" r="3" fill="currentColor"/><path d="M9 38c10 0 8-14 18-14s8 0 8 0" stroke-dasharray="2 3"/><path d="M38 6a6 6 0 0 0-6 6c0 4 6 10 6 10s6-6 6-10a6 6 0 0 0-6-6z" fill="' + A + '" stroke="' + A + '"/>'; }],
    19: [
      function () { return bubble(8, 10, 32, 22) + '<text x="24" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor" stroke="none" font-family="sans-serif">EN</text>'; },
      function () { return bubble(8, 10, 32, 22, A) + '<text x="24" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" stroke="none" font-family="Noto Sans Ethiopic,sans-serif">\u12A0</text>'; },
      function () { return bubble(4, 6, 22, 16) + bubble(22, 20, 22, 16, A) + '<text x="15" y="17" text-anchor="middle" font-size="8" font-weight="700" fill="currentColor" stroke="none" font-family="sans-serif">EN</text>'; }],
    20: [
      function () { return '<rect x="10" y="6" width="28" height="36" rx="3"/><path d="M16 15h16M16 22h16M16 29h10" stroke-width="1.5"/>'; },
      function () { return '<rect x="6" y="6" width="24" height="32" rx="3"/>' + check(11, 14) + check(11, 24) + person(38, 36, .8); },
      function () { return person(14, 34, .9) + bubble(22, 6, 20, 14, A) + '<path d="M28 13h8" stroke="#fff"/>'; }],
    21: [
      function () { return none(); },
      function () { return '<rect x="6" y="10" width="36" height="24" rx="3"/><path d="M21 17v10l8-5z" fill="' + A + '" stroke="' + A + '"/>'; },
      function () { return '<path d="M14 40V24c0-2 3-2 3 0v-4c0-2 3-2 3 0v-2c0-2 3-2 3 0v2c0-2 3-2 3 0v10c0 6-3 10-8 10z"/><rect x="28" y="8" width="14" height="12" rx="2" fill="' + A + '" stroke="' + A + '"/><path d="M31 14h8" stroke="#fff"/>'; }],
    22: [
      function () { return person(14, 28, .9, A) + person(26, 28, .9, A) + person(38, 28, .9, A); },
      function () { return person(14, 28, .9, A) + person(26, 28, .9) + person(38, 28, .9, A) + '<path d="M22 36h8" stroke-width="1"/>'; }],
    23: [
      function () { return '<path d="M8 38h32" />' + doc(17, 8); },
      function () { return '<path d="M6 40h8v-8h8v-8h8v-8h8v-8" /><path d="M32 4l6 4-6 4" stroke="' + A + '"/>' + person(14, 28, .7, A); },
      function () { return '<path d="M6 30l18-10 18 10-18 10z" fill="' + A + '" stroke="' + A + '"/><path d="M14 34v6c6 4 14 4 20 0v-6M42 30v8"/>'; }]
  };
  function hours(n) { /* 8 hour blocks, n filled */
    var o = ""; for (var i = 0; i < 8; i++) o += '<rect x="' + (5 + (i % 4) * 10) + '" y="' + (10 + Math.floor(i / 4) * 14) + '" width="8" height="11" rx="1.5"' + (i < n ? ' fill="' + A + '" stroke="' + A + '"' : ' stroke-width="1.2"') + "/>";
    return o + '<path d="M5 41h38" stroke-width="1.2"/>';
  }
  I.time = [function () { return hours(2); }, function () { return hours(4); }, function () { return hours(8); }];

  window.LEVEL_ICONS = {
    has: function (f, l) { return !!(I[f] && I[f][l]); },
    svg: function (f, l, size, label) { return I[f] && I[f][l] ? wrap(I[f][l](), size, label) : ""; }
  };
})();
