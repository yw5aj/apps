// Cheap rigid bodies for knocked-over street furniture: box corners (or a sphere / a parasol rim) against the ground,
// scalar inertia, pooled, at most `max` awake. Pure logic; the renderer reads writeMatrix().
const G = 13.5;                                                                  // a bit heavier than real: snappier arcs

export function createBodies({ max = 120, floor = () => 0, walls = null, rng = Math.random } = {}) {
  const bodies = [], free = [], P = new Float64Array(3); let time = 0;
  const corner = (b, i) => {                                                     // contact points in body space
    if (b.sail) { if (i === 8) { P[0] = 0; P[1] = -b.hy; P[2] = 0; } else { const a = i * 0.7854; P[0] = Math.cos(a) * b.hx; P[1] = b.hy * 0.6; P[2] = Math.sin(a) * b.hx; } return; }
    P[0] = i & 1 ? b.hx : -b.hx; P[1] = i & 2 ? b.hy : -b.hy; P[2] = i & 4 ? b.hz : -b.hz;
  };
  const rot = (b) => { const { qx: x, qy: y, qz: z, qw: w } = b, X = P[0], Y = P[1], Z = P[2], ix = w * X + y * Z - z * Y, iy = w * Y + z * X - x * Z, iz = w * Z + x * Y - y * X, iw = -x * X - y * Y - z * Z; P[0] = ix * w - iw * x - iy * z + iz * y; P[1] = iy * w - iw * y - iz * x + ix * z; P[2] = iz * w - iw * z - ix * y + iy * x; };

  /** o: {kind, K, x,y,z (model origin), yaw | q, vx,vy,vz, wx,wy,wz, tint, item, s, off:[cx,cy,cz], half:[hx,hy,hz]} */
  function spawn(o) {
    let awake = 0; for (const b of bodies) if (!b.asleep) awake++;
    if (awake >= max) { let old = null; for (const b of bodies) if (!b.asleep && (!old || (b.bit && !old.bit) || (b.bit === old.bit && b.born < old.born))) old = b; if (old) old.asleep = true; }
    if (bodies.length >= max * 3) { const i = bodies.findIndex((b) => b.bit); remove(bodies[i >= 0 ? i : 0]); }
    const b = free.pop() || {}, K = o.K, s = o.s || 1; b.kind = o.kind; b.K = K; b.item = o.item || null; b.tint = o.tint || null; b.s = s; b.sz = 1; b.bit = !!K.bit; b.sail = !!K.sail && K.box[0] === K.box[2]; b.lift = K.sail ? 1 : 0; b.buoy = K.buoy || 0; b.round = K.round || 0;
    const h = o.half || [K.box[0], K.box[1] / 2, K.box[2]], c = o.off || [0, K.box[1] / 2, 0]; b.hx = h[0] * s; b.hy = h[1] * s; b.hz = h[2] * s; b.cx = c[0] * s; b.cy = c[1] * s; b.cz = c[2] * s; const yaw = o.yaw || 0;
    b.qx = o.q ? o.q[0] : 0; b.qy = o.q ? o.q[1] : Math.sin(yaw / 2); b.qz = o.q ? o.q[2] : 0; b.qw = o.q ? o.q[3] : Math.cos(yaw / 2);
    P[0] = b.cx; P[1] = b.cy; P[2] = b.cz; rot(b); b.x = o.x + P[0]; b.y = o.y + P[1]; b.z = o.z + P[2];
    b.vx = o.vx || 0; b.vy = o.vy || 0; b.vz = o.vz || 0; b.wx = o.wx || 0; b.wy = o.wy || 0; b.wz = o.wz || 0;
    b.k2 = Math.max(0.002, (b.hx * b.hx + b.hy * b.hy + b.hz * b.hz) * 0.36); b.still = 0; b.asleep = false; b.born = time; b.age = 0; b.fy = o.y; b.hits = 0; b.said = 0; bodies.push(b); return b;
  }
  function remove(b) { const i = bodies.indexOf(b); if (i < 0) return; bodies[i] = bodies[bodies.length - 1]; bodies.pop(); b.item = null; free.push(b); }
  function wake(b) { b.asleep = false; b.still = 0; b.born = time; b.age = Math.min(b.age, 8); }

  /** Impulse at P (offset from the centre) along (nx,ny,nz) with friction. */
  function contact(b, nx, ny, nz, e, mu) {
    const rx = P[0], ry = P[1], rz = P[2], ux = b.vx + b.wy * rz - b.wz * ry, uy = b.vy + b.wz * rx - b.wx * rz, uz = b.vz + b.wx * ry - b.wy * rx, vn = ux * nx + uy * ny + uz * nz; if (vn >= 0) return 0;
    const ax = ry * nz - rz * ny, ay = rz * nx - rx * nz, az = rx * ny - ry * nx, j = -(1 + (vn < -1.2 ? e : 0)) * vn / (1 + (ax * ax + ay * ay + az * az) / b.k2);
    let tx = ux - vn * nx, ty = uy - vn * ny, tz = uz - vn * nz, jt = 0; const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
    if (tl > 1e-4) { tx /= tl; ty /= tl; tz /= tl; const bx = ry * tz - rz * ty, by = rz * tx - rx * tz, bz = rx * ty - ry * tx; jt = -Math.min(mu * j, tl / (1 + (bx * bx + by * by + bz * bz) / b.k2)); }
    const ix = nx * j + tx * jt, iy = ny * j + ty * jt, iz = nz * j + tz * jt; b.vx += ix; b.vy += iy; b.vz += iz; b.wx += (ry * iz - rz * iy) / b.k2; b.wy += (rz * ix - rx * iz) / b.k2; b.wz += (rx * iy - ry * ix) / b.k2; return j;
  }
  function stepBody(b, h) {
    b.vy -= G * h * (1 - b.buoy); const drag = Math.exp(-(b.lift ? 0.35 : b.buoy ? 0.8 : 0.08) * h); b.vx *= drag; b.vz *= drag; if (b.buoy && b.vy > 2.2) b.vy = 2.2;
    if (b.lift && b.y > b.fy + 0.4) b.vy += Math.min(7.5, (b.vx * b.vx + b.vz * b.vz) * 0.09) * h;                        // parasols and awnings catch the wind
    const wl = Math.sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz), ad = Math.exp(-0.5 * h) * (wl > 22 ? 22 / wl : 1); b.wx *= ad; b.wy *= ad; b.wz *= ad;
    b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
    const { qx, qy, qz, qw } = b, f = h / 2; b.qx += f * (b.wx * qw + b.wy * qz - b.wz * qy); b.qy += f * (b.wy * qw + b.wz * qx - b.wx * qz); b.qz += f * (b.wz * qw + b.wx * qy - b.wy * qx); b.qw -= f * (b.wx * qx + b.wy * qy + b.wz * qz);
    const l = 1 / Math.sqrt(b.qx * b.qx + b.qy * b.qy + b.qz * b.qz + b.qw * b.qw); b.qx *= l; b.qy *= l; b.qz *= l; b.qw *= l;
    let deep = 0; if (b.y - Math.max(b.hx, b.hy, b.hz) * 1.75 < b.fy) {
      if (b.round) { const d = b.fy + b.round - b.y; if (d > 0) { P[0] = 0; P[1] = -b.round; P[2] = 0; contact(b, 0, 1, 0, 0.42, 0.5); deep = d; const r = Math.exp(-0.9 * h); b.vx *= r; b.vz *= r; b.wx *= r; b.wz *= r; } }
      else for (let i = 0, n = b.sail ? 9 : 8; i < n; i++) { corner(b, i); rot(b); const d = b.fy - (b.y + P[1]); if (d > 0) { const j = contact(b, 0, 1, 0, 0.28, 0.55); if (j > 2) b.hits = j; if (d > deep) deep = d; } }
    }
    if (deep > 0) { b.y += Math.min(deep, 0.25) * 0.8; const r = Math.exp(-1.6 * h); b.wx *= r; b.wy *= r; b.wz *= r; }
    return deep > 0;
  }
  /** Advance everything; returns the number of awake bodies. onLand(b, impulse) fires on hard knocks. */
  function update(dt, onLand) {
    time += dt; let awake = 0; const n = Math.max(1, Math.ceil(dt / 0.0125)), h = dt / n;
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i]; b.age += dt; if (b.asleep) continue; awake++; b.fy = floor(b.x, b.z, b.y); b.hits = 0; let grounded = false; for (let k = 0; k < n; k++) grounded = stepBody(b, h) || grounded;
      if (b.hits > 2 && onLand) onLand(b, b.hits); if (walls && !b.bit && b.vx * b.vx + b.vz * b.vz > 1) walls(b);
      const e = b.vx * b.vx + b.vy * b.vy + b.vz * b.vz + (b.wx * b.wx + b.wy * b.wy + b.wz * b.wz) * b.k2; b.still = grounded && e < 0.14 ? b.still + dt : 0; if (b.still > 0.35 || (b.age > 14 && !b.buoy)) { b.asleep = true; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; }
    }
    return awake;
  }
  /** Shove a body with a moving box (a car). Returns true when touched. */
  function shove(b, v) {
    const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = b.x - v.x, dz = b.z - v.z, f = dx * s + dz * c, r = dx * c - dz * s, R = Math.min(0.6, Math.max(b.hx, b.hz)); if (Math.abs(f) > v.halfL + R || Math.abs(r) > v.halfW + R || b.y - b.hy > v.y + v.h || b.y < v.y - 0.3) return false;
    const sp = Math.hypot(v.vx, v.vz); if (sp < 0.8) return false; if (b.asleep) wake(b); const side = r >= 0 ? 1 : -1, k = b.bit ? 0.7 : Math.max(0.55, 1.12 - b.K.mass / 500), out = sp * (0.35 - 0.2 * (1 - Math.min(1, Math.abs(r) / (v.halfW + R))));
    b.vx = v.vx * k + side * c * out; b.vz = v.vz * k - side * s * out; b.vy = Math.max(b.vy, Math.min(4.5, 0.8 + sp * 0.14) * (0.7 + rng() * 0.6)); b.wx += v.vz * 0.3 + (rng() - 0.5) * 4; b.wz -= v.vx * 0.3 + (rng() - 0.5) * 4; return true;
  }
  /** Column-major 4x4 of the model origin into arr at offset o. */
  function writeMatrix(b, arr, o) {
    const { qx: x, qy: y, qz: z, qw: w, s } = b, a = 1 - 2 * (y * y + z * z), d = 2 * (x * y + w * z), e = 2 * (x * z - w * y), f = 2 * (x * y - w * z), g = 1 - 2 * (x * x + z * z), i = 2 * (y * z + w * x), j = 2 * (x * z + w * y), k = 2 * (y * z - w * x), l = 1 - 2 * (x * x + y * y), t = s * b.sz;
    arr[o] = a * s; arr[o + 1] = d * s; arr[o + 2] = e * s; arr[o + 3] = 0; arr[o + 4] = f * s; arr[o + 5] = g * s; arr[o + 6] = i * s; arr[o + 7] = 0; arr[o + 8] = j * t; arr[o + 9] = k * t; arr[o + 10] = l * t; arr[o + 11] = 0;
    arr[o + 12] = b.x - (a * b.cx + f * b.cy + j * b.cz); arr[o + 13] = b.y - (d * b.cx + g * b.cy + k * b.cz); arr[o + 14] = b.z - (e * b.cx + i * b.cy + l * b.cz); arr[o + 15] = 1;
  }
  return { bodies, spawn, remove, wake, update, shove, writeMatrix };
}
