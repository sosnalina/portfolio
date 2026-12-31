// Arithmetic and curves of the Architecture scene. cl: clamp. seg: how far x has come from a to b. lg: from a to b by equal ratios
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  seg = (x, a, b) => cl((x - a) / (b - a)),
  mix = (a, b, t) => a + (b - a) * t;
// curves from the animation standard: out = entering and leaving, io = moving on screen
export const bez = (a, b, c, d) => (x) => {
  if (x <= 0 || x >= 1) return cl(x);
  let l = 0,
    h = 1,
    t = x;
  for (let i = 0; i < 24; i++) {
    t = (l + h) / 2;
    const y = 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * c + t * t * t;
    y < x ? (l = t) : (h = t);
  }
  return 3 * (1 - t) * (1 - t) * t * b + 3 * (1 - t) * t * t * d + t * t * t;
};
export const out = bez(0.23, 1, 0.32, 1),
  io = bez(0.77, 0, 0.175, 1),
  soft = bez(0.45, 0, 0.25, 1);
export const ez = (v) => v * v * (3 - 2 * v),
  lg = (a, b, t) => a * Math.pow(b / a, t);
// how far a ray (u, v) from the middle of a rounded rectangle goes until it meets the edge. a and b are half its width and height
export const box = (u, v, a, b, r) => {
  u = Math.abs(u);
  v = Math.abs(v);
  if (a * v <= (b - r) * u) return a / u;
  if (b * u <= (a - r) * v) return b / v;
  const m = u * (a - r) + v * (b - r);
  return m + Math.sqrt(Math.max(0, m * m - (a - r) ** 2 - (b - r) ** 2 + r * r));
};
