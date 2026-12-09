/* Artwork for lukemalcom.com: bands of marbled colour rising from the bottom of a
   persimmon field, like the edge of a sheet of marbled paper.
   renderArt(w, h) returns RGBA pixels; the page scales the result to fill the screen. */
function renderArt(w, h) {
  function hash(x, y) {
    var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct) {
    var s = 0, amp = 0.5, f = 1;
    for (var i = 0; i < oct; i++) { s += amp * noise(x * f, y * f); f *= 2.03; amp *= 0.5; }
    return s;
  }
  function step(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  var BASE = [227, 82, 44];                 /* persimmon */
  var PLUM = [43, 16, 41], ROSE = [244, 164, 170], GOLD = [242, 180, 64], BONE = [250, 236, 218], BRICK = [181, 54, 30];
  /* [width, colour] from the top band down; the last one runs to the bottom edge. */
  var BANDS = [[0.012, PLUM], [0.105, ROSE], [0.03, BONE], [0.085, GOLD], [0.022, PLUM], [0.12, BRICK],
               [0.035, ROSE], [0.07, BONE], [0.03, GOLD], [1, PLUM]];

  var out = new Uint8ClampedArray(w * h * 4);
  var tall = w / h < 0.85;
  var start = tall ? 0.6 : 0.56;
  var i = 0;

  for (var y = 0; y < h; y++) {
    var v = y / h;
    for (var x = 0; x < w; x++, i += 4) {
      var u = x / h;
      var c = BASE;

      if (v > start - 0.3) {
        var wx = fbm(u * 1.15 + 3.7, v * 1.15 + 1.3, 3), wy = fbm(u * 1.15 + 8.2, v * 1.15 + 5.9, 3);
        var qx = u + (wx - 0.5) * 0.85, qy = v + (wy - 0.5) * 0.85;
        var f = qy + (fbm(qx * 1.7 + 2, qy * 1.7 + 7, 4) - 0.5) * 0.5;
        var s = (f - start) / (1 - start) + step(0.84, 0.97, v) * 0.7 + (hash(x + 13, y + 57) - 0.5) * 0.006;
        if (s > 0) {
          var edge = 0;
          for (var b = 0; b < BANDS.length; b++) {
            edge += BANDS[b][0];
            if (s < edge || b === BANDS.length - 1) { c = BANDS[b][1]; break; }
          }
        }
      }

      var grain = (hash(x + 311, y + 733) - 0.5) * 16;
      out[i] = c[0] + grain; out[i + 1] = c[1] + grain; out[i + 2] = c[2] + grain; out[i + 3] = 255;
    }
  }
  return out;
}
