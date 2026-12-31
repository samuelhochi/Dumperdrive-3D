// Spielwelt: Strecke, Gelände, Mine, Wüste, Stadt, Werk (die anderen Szenen stehen in orte.js)
{
  const Geo = DD.Geo, W = (DD.world = {}), HW = (W.HW = 9), TZ = -116; let FLOOR = -44;
  W.floor = FLOOR; W.ex = { x: -17, z: 16 }; W.spot = { x: -34, z: 14 };

  /* ---------- Strecke ---------- */
  const P = (W.P = []), S = (W.S = {}), ys = [];
  function route() {
    const sc = DD.sc, F = sc.floor, pts = [[-34, 24, F], [-34, 14, F], [-34, 0, F], [-34, -16, F]]; FLOOR = W.floor = F; P.length = 0;
    for (let k = 1; k <= 5; k++) { const a = Math.PI + (k / 6) * Math.PI / 2; pts.push([34 * Math.cos(a), -16 + 34 * Math.sin(a), F]); }
    for (let k = 0; k <= 48; k++) { const u = k / 48, a = -Math.PI / 2 + u * Math.PI * 2, r = 50 + 80 * u; pts.push([r * Math.cos(a), r * Math.sin(a), F + (sc.top - F) * u]); }
    pts.push(...sc.pts);
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[2], p[1])), false, 'centripetal'), raw = curve.getPoints(pts.length * 40); let acc = 0, next = 0;
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], d = Math.hypot(b.x - a.x, b.z - a.z);
      while (next <= acc + d) { const t = (next - acc) / d; P.push({ x: DD.lerp(a.x, b.x, t), y: DD.lerp(a.y, b.y, t), z: DD.lerp(a.z, b.z, t) }); next += 2; }
      acc += d;
    }
    ys.length = 0; P.forEach((p) => ys.push(p.y));
    P.forEach((p, i) => { let s = 0, n = 0; for (let k = -12; k <= 12; k++) if (ys[i + k] !== undefined) { s += ys[i + k]; n++; } p.y = s / n; });
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; p.s = i * 2; });
    W.len = (P.length - 1) * 2;
    const rim = P.findIndex((p, i) => i > 200 && p.x > 4 && Math.abs(p.z + 131) < 3) * 2, sx = W.sx;
    Object.assign(S, { load: 10, rim, townA: sx(565), townB: sx(905), gas: sx(783), cows: sx(330), rail: sx(1200), dump: sx(1452), devil1: sx(200), devil2: sx(1110), devil3: sx(1010), devil4: sx(455), works: sx(672), radar: sx(880), zone1: sx(265), zone2: sx(1300), cross: [620, 730, 840].map((x) => sx(x)) });
    cell.clear(); P.forEach((p, i) => { const k = key(Math.floor(p.x / 16) + 500, Math.floor(p.z / 16) + 500); (cell.get(k) || cell.set(k, []).get(k)).push(i); });
  }
  // Punkt auf der Strecke bei Weg s, seitlicher Abstand off (positiv = rechts in Fahrtrichtung Steinwerk)
  W.at = (s, off = 0) => {
    const f = DD.clamp(s / 2, 0, P.length - 1.001), i = Math.floor(f), t = f - i, a = P[i], b = P[i + 1];
    let tx = DD.lerp(a.tx, b.tx, t), tz = DD.lerp(a.tz, b.tz, t); const l = Math.hypot(tx, tz); tx /= l; tz /= l;
    return { x: DD.lerp(a.x, b.x, t) - tz * off, z: DD.lerp(a.z, b.z, t) + tx * off, y: DD.lerp(a.y, b.y, t), tx, tz, h: Math.atan2(tx, tz) };
  };
  W.sx = (x, from = 700) => { let best = 0, bd = 1e9; for (const p of P) if (p.s > from && Math.abs(p.x - x) < bd) { bd = Math.abs(p.x - x); best = p.s; } return best; };
  W.project = (x, z, hint) => {
    let best = -1, bd = 1e18; const a = hint < 0 ? 0 : Math.max(0, Math.floor(hint / 2) - 16), b = hint < 0 ? P.length - 1 : Math.min(P.length - 1, Math.floor(hint / 2) + 16);
    for (let i = a; i <= b; i++) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < bd) { bd = d; best = i; } }
    const p = P[best], dx = x - p.x, dz = z - p.z;
    return { s: DD.clamp(best * 2 + dx * p.tx + dz * p.tz, 0, W.len), off: -dx * p.tz + dz * p.tx, p };
  };
  // Wie weit der Dumper seitlich ausweichen darf
  W.limits = (s) => {
    let r = HW + 1, l = HW + 1;
    if (s < 90) r = l = DD.lerp(15, HW + 1, DD.smooth(40, 90, s));
    else if (s > S.rim + 40 && s < S.townA - 30) r = l = 20; else if (s > S.townB + 30 && s < S.rail - 26) r = l = 20; else if (s > S.rail + 26 && s < S.dump - 50) r = l = 18; else if (s >= S.dump - 50) r = l = 13;
    const g = Math.abs(s - S.gas); if (g < 34) r = DD.lerp(27, HW + 1, DD.smooth(20, 34, g));
    for (const b of W.becken) if (Math.abs(s - b.s) < 34) { const m = DD.lerp(HW + 1, 20, DD.smooth(16, 34, Math.abs(s - b.s))); r = Math.min(r, m); l = Math.min(l, m); }
    return { r, l };
  };

  /* ---------- Gelände ---------- */
  const cell = new Map(), key = (a, b) => a * 5000 + b;
  W.becken = [];
  const near = (x, z) => {
    const cx = Math.floor(x / 16) + 500, cz = Math.floor(z / 16) + 500; let bd = 48 * 48, bi = -1;
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const c = cell.get(key(cx + a, cz + b)); if (c) for (const i of c) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } }
    return bi < 0 ? null : { d: Math.sqrt(bd), p: P[bi], i: bi };
  };
  W.near = near;
  const step = (y, h) => { const f = y / h, k = Math.floor(f); return (k + DD.smooth(0.62, 0.98, f - k)) * h; };
  W.zone = (x, z) => { const r = Math.hypot(x, z), pit = DD.sc.flach ? 0 : 1 - DD.smooth(235, 300, r), town = DD.smooth(470, 570, x) * (1 - DD.smooth(900, 1000, x)); return { r, pit, town }; };
  function base(x, z) {
    const { r, town } = W.zone(x, z), n = DD.fbm(x * 0.012 + 40, z * 0.012 + 11);
    const ort = DD.orte[DD.sc.id]; let h = ort ? ort.hoehe(x, z, n, town) : (n - 0.42) * 15;
    if (r < 330 && !DD.sc.flach) {
      let q; if (r < 132) q = r < 47 ? FLOOR : step(FLOOR + ((r - 50) / 80) * 44 + (DD.noise(x * 0.05, z * 0.05) - 0.5) * 2.5, 7.4) + 1.2;
      else { const d = (-0.75 * x + 0.66 * z) / r, w = DD.smooth(0.02, 0.55, d); q = step(DD.smooth(134, 250, r) * 82 * w, 8.2) + w * 2; }
      if (r < 47) q = FLOOR; q = Math.max(q, FLOOR);
      h = DD.lerp(q, h, DD.smooth(255, 330, r));
    }
    if (town > 0 && !ort) { const d = Math.abs(z - TZ), c = DD.smooth(85, 210, d + n * 40 - 14) * 105 + (d > 85 ? (n - 0.4) * 20 : 0); h = DD.lerp(h, step(c, 13) * 0.6 + c * 0.4, town); }
    const f = DD.smooth(1370, 1400, x) * (1 - DD.smooth(1590, 1660, x)) * (1 - DD.smooth(75, 120, Math.abs(z + 100))); h = DD.lerp(h, 0, f);
    const ry = DD.sc.railY, rd = Math.abs(x - 1200); if (rd < 34 && Math.abs(z) < 460) h = DD.lerp(ry - 0.1, h, DD.smooth(7, 34, rd));
    return h;
  }
  W.height = (x, z) => { const n = near(x, z), h = base(x, z); if (!n) return h; const pit = !DD.sc.flach && Math.hypot(x, z) < 165 && n.i * 2 < S.rim + 30; return DD.lerp(n.p.y - 0.28, h, DD.smooth(HW + 5, HW + (pit ? 13 : 30), n.d)); };
  W.ground = (x, z) => { const n = near(x, z); if (n && n.d < HW + 4.5) { const p = n.p, y = p.y; const q = P[Math.min(P.length - 1, n.i + 1)], u = (x - p.x) * p.tx + (z - p.z) * p.tz; return y + ((q.y - y) * u) / 2; } return W.height(x, z); };

  // Boden mit Schichtlinien und weichen Farbflecken wie gemalt
  function terrain() {
    const xs = [-2600, -1700, -1000, -650, -480, -380, -330, -290], zs = [-2400, -1500, -950, -650, -480, -420];
    for (let x = -260; x < 190; x += 3.5) xs.push(x); for (let x = 190; x < 1640; x += 7) xs.push(x); xs.push(1660, 1720, 1850, 2100, 2600, 3400, 4300);
    for (let z = -380; z < -260; z += 10) zs.push(z); for (let z = -260; z < 190; z += 3.5) zs.push(z); for (let z = 190; z < 400; z += 12) zs.push(z); zs.push(440, 520, 700, 1100, 1700, 2600);
    const ort = DD.orte[DD.sc.id], nx = xs.length, nz = zs.length, pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), str = new Float32Array(nx * nz), idx = [];
    const C = (h) => new THREE.Color(h), sand = C('#f6cf95'), sand2 = C('#efbb82'), pitA = C('#d3c0b2'), pitB = C('#e2b893'), red = C('#d98a66'), grass = C('#a9cf7f'), grass2 = C('#8dbb72'), gravel = C('#ecd6b4'), c = new THREE.Color();
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
      const x = xs[i], z = zs[j], far = x < -400 || x > 1700 || z < -500 || z > 450, y = far ? (ort?.fern ? ort.fern(x, z) : 2) : W.height(x, z), { pit, town, r } = W.zone(x, z), n = DD.fbm(x * 0.02, z * 0.02);
      pos.set([x, y, z], k * 3); if (ort) str[k] = ort.farbe(c, x, y, z, n, pit, town, r); else {
      c.copy(sand).lerp(sand2, DD.smooth(0.45, 0.65, n));
      if (pit > 0) { const q = pitA.clone().lerp(pitB, DD.smooth(-10, 45, y + n * 20)); if (r < 50) q.lerp(gravel, 0.7); c.lerp(q, pit); }
      if (town > 0) { const d = Math.abs(z - TZ), q = grass.clone().lerp(grass2, DD.smooth(0.4, 0.6, n)).lerp(red, DD.smooth(16, 34, y + n * 14)); if (d < 16) q.lerp(gravel, 0.4); c.lerp(q, town); }
      if (x > 1380 && x < 1620 && Math.abs(z + 105) < 70) c.lerp(gravel, 0.8);
      str[k] = Math.max(pit * (r > 48 ? 1 : 0), town * DD.smooth(14, 30, y)); }
      col.set([c.r, c.g, c.b], k * 3);
      if (i < nx - 1 && j < nz - 1) idx.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('strata', new THREE.BufferAttribute(str, 1)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (s) => {
      s.uniforms.fels = { value: new THREE.Color(ort?.fels || '#000') }; s.uniforms.felsK = { value: ort?.fels ? 1 : 0 };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float strata; varying float vStr; varying vec3 vW; varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vStr = strata; vW = position; vUp = normal.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform vec3 fels; uniform float felsK; varying float vStr; varying vec3 vW; varying float vUp;
        float h2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float wob = vn(vW.xz * .06) * 3.;
        float steep = smoothstep(.93, .8, vUp);
        diffuseColor.rgb = mix(diffuseColor.rgb, fels, felsK * step(.5, vStr) * step(.5, steep));
        float b1 = step(.52, fract((vW.y + wob) / 7.4)), b2 = step(.7, fract((vW.y + wob) / 3.1));
        vec3 st = mix(vec3(1.), vec3(.86,.74,.70), b1) * mix(vec3(1.), vec3(1.07,1.0,.92), b2);
        diffuseColor.rgb *= mix(vec3(1.), st * .93, vStr * steep);
        float pa = vn(vW.xz * .045) * .65 + vn(vW.xz * .13) * .35;
        diffuseColor.rgb *= mix(vec3(1.), vec3(.95,.915,.89), smoothstep(.535,.55,pa));
        diffuseColor.rgb *= mix(vec3(1.), vec3(1.035,1.03,1.02), smoothstep(.335,.32,pa));
        diffuseColor.rgb *= 1. - .07 * step(.9, vn(vW.xz * .8)) * (1. - steep);`);
    };
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; return mesh;
  }
  // Bänder entlang der Strecke: Fahrbahn, Linien, Gehsteig
  function ribbon(G, s0, s1, a, b, color, lift, dash) {
    const c = new THREE.Color(color);
    const quad = (p, q) => { const o = G.p.length / 3; for (const [m, off] of [[p, a], [p, b], [q, a], [q, b]]) { const w = W.at(m, off); G.p.push(w.x, w.y + lift, w.z); G.n.push(0, 1, 0); G.c.push(c.r, c.g, c.b); } G.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); };
    for (let s = s0; s < s1 - 0.01; s += dash ? dash : 2) quad(s, Math.min(s1, s + (dash ? dash * 0.5 : 2)));
  }
  const flatQuad = (G, x0, z0, x1, z1, y, color) => { const c = new THREE.Color(color), o = G.p.length / 3; for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { G.p.push(x, y, z); G.n.push(0, 1, 0); G.c.push(c.r, c.g, c.b); } G.i.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); };

  function roads() {
    const g = new Geo(), [dirt, dirt2, hof] = DD.sc.strasse, asph = '#8f8da3', A = S.townA - 50, B = S.townB + 50;
    ribbon(g, 0, A, -HW, HW, dirt, 0.02); ribbon(g, B, W.len, -HW, HW, dirt, 0.02);
    for (const o of [-6.4, -2.6, 2.6, 6.4]) { ribbon(g, 26, A, o - 0.8, o + 0.8, dirt2, 0.06); ribbon(g, B, W.len - 40, o - 0.8, o + 0.8, dirt2, 0.06); }
    ribbon(g, A, B, -HW, HW, asph, 0.04);
    const cr = S.cross, segs = [[A, cr[0] - 12], [cr[0] + 12, cr[1] - 12], [cr[1] + 12, cr[2] - 12], [cr[2] + 12, B]];
    for (const [a, b] of segs) { ribbon(g, a, b, -0.42, -0.14, '#ffd24d', 0.09); ribbon(g, a, b, 0.14, 0.42, '#ffd24d', 0.09); for (const s of [-1, 1]) ribbon(g, a, b, s * 8.55 - 0.14, s * 8.55 + 0.14, '#fdfaf2', 0.09); }
    for (const s of cr) {
      const x = W.at(s).x; flatQuad(g, x - 7, TZ - 128, x + 7, TZ - HW, 0.03, asph); flatQuad(g, x - 7, TZ + HW, x + 7, TZ + 128, 0.03, asph);
      for (const d of [-1, 1]) { flatQuad(g, x - 0.15, d > 0 ? TZ + 14 : TZ - 100, x + 0.15, d > 0 ? TZ + 100 : TZ - 14, 0.08, '#ffd24d'); for (let i = -4; i < 4; i++) flatQuad(g, x + d * 10 - 1.4, TZ + i * 2.2 + 0.5, x + d * 10 + 1.4, TZ + i * 2.2 + 1.7, 0.09, '#fdfaf2'); const z0 = d < 0 ? TZ + 0.6 : TZ - 8.4; flatQuad(g, x + d * 12.6 - 0.35, z0, x + d * 12.6 + 0.35, z0 + 7.8, 0.09, '#fdfaf2'); }
    }
    for (const [a, b] of [[S.townA - 6, cr[0] - 9], [cr[0] + 9, cr[1] - 9], [cr[1] + 9, cr[2] - 9], [cr[2] + 9, S.townB + 6]]) for (const s of [-1, 1]) {
      const parts = s > 0 && a < S.gas && b > S.gas ? [[a, S.gas - 27], [S.gas + 27, b]] : [[a, b]];
      for (const [p, q] of parts) { ribbon(g, p, q, s > 0 ? 9 : -14, s > 0 ? 14 : -9, '#e7dfd6', 0.16); ribbon(g, p, q, s > 0 ? 9 : -9.4, s > 0 ? 9.4 : -9, '#cfc5bd', 0.2); }
    }
    const gx = W.at(S.gas).x; flatQuad(g, gx - 27, TZ + 9, gx + 27, TZ + 48, 0.05, '#a9a6b8'); flatQuad(g, gx - 11, TZ + 13, gx + 11, TZ + 26, 0.1, '#ffd978'); flatQuad(g, gx - 10.3, TZ + 13.7, gx + 10.3, TZ + 25.3, 0.14, '#a9a6b8');
    const dx = W.at(S.dump).x; flatQuad(g, 1395, -160, 1540, -46, 0.0, hof); ribbon(g, W.len - 110, W.len, -HW, HW, dirt, 0.05);
    flatQuad(g, dx - 12.5, -119, dx - 3, -105, 0.1, '#ffc928'); flatQuad(g, dx - 12, -118.4, dx - 3.6, -105.6, 0.14, '#4d4f5e'); for (let i = 0; i < 8; i++) flatQuad(g, dx - 11.6 + i, -118.2, dx - 11.2 + i, -105.8, 0.18, '#9da6b4');
    flatQuad(g, dx - 2, -118, dx + 7, -117.4, 0.1, '#fdfaf2'); flatQuad(g, dx - 2, -106.6, dx + 7, -106, 0.1, '#fdfaf2');
    // Ladeplatz in der Mine
    for (const [a, b, c, d] of [[-39, 6, -38.4, 23], [-29.6, 6, -29, 23], [-39, 22.4, -29, 23]]) flatQuad(g, a, b, c, d, FLOOR + 0.12, '#fdfaf2');
    const m = new THREE.Mesh(g.build(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; return m;
  }

  /* ---------- Natur ---------- */
  const inst = (scene, geo, list, cast = true) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, DD.toon, list.length), o = new THREE.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(0, p[4] || 0, 0); const s = p[3] || 1; o.scale.set(s, s * (p[5] || 1), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); return m; };
  function saguaro(v) {
    const g = new Geo(), c = '#6fae6b', c2 = '#5b9a60', tube = (x, z, y0, y1, r) => { g.cyl(r, r, y1 - y0, c, x, (y0 + y1) / 2, z, { n: 12 }); g.sph(r, c, x, y1, z, { n: 12 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; g.cyl(r * 0.12, r * 0.12, y1 - y0, c2, x + Math.cos(a) * r * 0.97, (y0 + y1) / 2, z + Math.sin(a) * r * 0.97, { n: 5 }); } };
    tube(0, 0, 0, 7, 0.62);
    const arm = (d, y, h, l) => { g.cyl(0.4, 0.4, l, c, (d * l) / 2, y, 0, { rz: Math.PI / 2, n: 10 }); g.sph(0.4, c, d * l, y, 0, { n: 10 }); tube(d * l, 0, y, y + h, 0.4); };
    if (v !== 2) arm(1, 3.2, 2.4, 1.6); if (v !== 1) arm(-1, 2.5, 3.0, 1.5); if (v === 0) g.sph(0.24, '#ff9ab0', 0, 7.65, 0); if (v === 1) { arm(-1, 4.1, 1.3, 1.4); g.sph(0.2, '#ffd46b', 1.6, 6.1, 0); }
    return g.build();
  }
  const bush = (c, c2) => { const g = new Geo(); g.sph(0.8, c, 0, 0.5, 0, { sy: 0.8, n: 7, n2: 5 }); g.sph(0.6, c2, 0.7, 0.4, 0.2, { sy: 0.8, n: 7, n2: 5 }); g.sph(0.55, c, -0.6, 0.35, 0.35, { sy: 0.8, n: 7, n2: 5 }); return g.build(); };
  const pine = (c1, c2) => { const g = new Geo(); g.cyl(0.3, 0.4, 1.6, '#a0704f', 0, 0.8, 0, { n: 7 }); g.cyl(0.1, 2.1, 3.2, c1, 0, 2.8, 0, { n: 9 }); g.cyl(0.1, 1.7, 2.8, c2, 0, 4.4, 0, { n: 9 }); g.cyl(0, 1.2, 2.4, c1, 0, 6, 0, { n: 9 }); return g.build(); };
  const aspen = (c1, c2) => { const g = new Geo(); g.cyl(0.18, 0.24, 2.6, '#f4eadc', 0, 1.3, 0, { n: 7 }); g.sph(1.5, c1, 0, 3.8, 0, { n: 10, n2: 8 }); g.sph(1.1, c2, 0.8, 3.2, 0.5, { n: 7, n2: 5 }); g.sph(1.0, c1, -0.7, 3.1, -0.3, { n: 7, n2: 5 }); return g.build(); };
  // Zerklüfteter Berg aus einem Höhenprofil
  const berg = (f) => (x, z, h, prof, cols, seg, jag) => {
        const V = prof.map(([rr, hh], l) => Array.from({ length: seg }, (_, k) => { const a = (k / seg) * 6.2832, q = rr * (1 + (DD.noise(k * 1.7 + x, l * 0.6 + z) - 0.5) * jag); return [x + Math.cos(a) * q, h * hh - 6 + (l && l < prof.length - 1 ? (DD.noise(k * 2.3 + z, l + x) - 0.5) * h * 0.09 * jag : 0), z + Math.sin(a) * q]; }));
        const g = new THREE.BufferGeometry(), byC = {}; for (let l = 0; l < prof.length - 1; l++) for (let k = 0; k < seg; k++) { const n = (k + 1) % seg, A = V[l][k], B = V[l][n], C2 = V[l + 1][k], D = V[l + 1][n]; (byC[cols[l]] ||= []).push(...A, ...C2, ...B, ...B, ...C2, ...D); }
        for (const c in byC) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(byC[c], 3)); q.computeVertexNormals(); f.add(q, c); } };
  function nature(scene) {
    const R = DD.rng(77), L = { s0: [], s1: [], s2: [], b1: [], b2: [], r: [], r2: [], pi: [], p2: [], as: [], tu: [] };
    const free = (x, z, d) => { const n = near(x, z); return !(n && n.d < d) && Math.abs(x - 1200) > 9; };
    for (let i = 0; i < 1500; i++) {
      const s = S.rim + 10 + R() * (W.len - S.rim - 10), side = R() < 0.5 ? -1 : 1, w = W.at(s), d = 24 + Math.pow(R(), 1.7) * 210, x = w.x - w.tz * d * side, z = w.z + w.tx * d * side, zn = W.zone(x, z);
      if (zn.town > 0.12 || zn.r < 175 || !free(x, z, 22.5) || (x > 1385 && Math.abs(z + 105) < 75)) continue;
      const y = W.height(x, z) - 0.1, q = R();
      if (q < 0.2) L[['s0', 's1', 's2'][i % 3]].push([x, y, z, 0.8 + R() * 0.75, R() * 6.3]); else if (q < 0.55) L.b1.push([x, y, z, 0.7 + R() * 1.1, R() * 6]); else if (q < 0.75) L.b2.push([x, y, z, 0.6 + R(), R() * 6]); else if (q < 0.9) L.r.push([x, y, z, 0.5 + R() * 1.6, R() * 6]); else L.tu.push([x, y, z, 0.8 + R() * 0.6, R() * 6]);
    }
    for (let i = 0; i < 1700; i++) { // Bergwald um die Stadt
      const x = 490 + R() * 500, side = R() < 0.5 ? -1 : 1, d = 72 + Math.pow(R(), 1.3) * 150, z = TZ + d * side, zn = W.zone(x, z); if (zn.town < 0.3) continue; const y = W.height(x, z); if (y > 62 || (y > 30 && R() < 0.6)) continue;
      if ([620, 730, 840].some((c) => Math.abs(c - x) < 10) && d < 130) continue; (R() < 0.72 ? (R() < 0.5 ? L.pi : L.p2) : L.as).push([x, y - 0.3, z, 0.8 + R() * 0.8, R() * 6]);
    }
    for (let i = 0; i < 330; i++) { const a = R() * 6.283, r = 40 + R() * 200, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!free(x, z, 11.5) || (r < 47 && z > -8)) continue; L.r2.push([x, W.height(x, z) - 0.1, z, 0.4 + R() * 1.3, R() * 6]); }
    for (let s = 96; s < S.rim + 20; s += 3.2) for (const o of [-1, 1]) { const p = W.at(s, o * (HW + 2.3)); L.r2.push([p.x, p.y - 0.35, p.z, 1.15 + R() * 0.35, R() * 6]); } // Schutzwall an der Rampe
    inst(scene, saguaro(0), L.s0); inst(scene, saguaro(1), L.s1); inst(scene, saguaro(2), L.s2);
    inst(scene, bush('#c3c878', '#d8d58c'), L.b1); inst(scene, bush('#f0a95f', '#f6c274'), L.b2); inst(scene, bush('#e58b8b', '#f2a89a'), L.tu);
    const rg = new Geo(); rg.add(DD.rock(3), '#d79a75', 0, 0.3, 0); rg.add(DD.rock(8), '#e8b48d', 1, 0.15, 0.4, { s: 0.55 }); inst(scene, rg.build(), L.r);
    const r2 = new Geo(); r2.add(DD.rock(4), '#c4ab9d', 0, 0.35, 0); r2.add(DD.rock(9), '#d9c0ae', 0.9, 0.2, 0.3, { s: 0.6 }); inst(scene, r2.build(), L.r2);
    inst(scene, pine('#5d9c74', '#6dae80'), L.pi, false); inst(scene, pine('#4f8c72', '#5e9f7c'), L.p2, false); inst(scene, aspen('#f6c95c', '#ffdc7d'), L.as, false);
    // Tafelberge und Schneeberge am Horizont
    const f = new Geo(), crag = berg(f),
      mesa = (x, z, r, h) => { const c = ['#e39a78', '#eaa886', '#dc8f72'][Math.floor(R() * 3)]; crag(x, z, h, [[r * 1.9, 0], [r * 1.3, 0.3], [r, 0.48], [r * 0.95, 0.68], [r * 0.93, 0.7], [r * 0.85, 0.94], [r * 0.8, 1], [0.1, 1.01]], ['#efb58d', '#f0bd97', c, '#f4c39c', c, '#f4c39c', '#f7d0a8'], 18, 0.5); };
    for (const [x, z, r, h] of [[330, 420, 95, 110], [90, 520, 70, 85], [470, 600, 120, 150], [240, -480, 85, 120], [60, -620, 130, 140], [390, -660, 90, 180], [1130, 330, 90, 120], [1330, 460, 120, 160], [1010, 480, 60, 150], [1120, -430, 75, 120], [1300, -520, 130, 150], [1600, -420, 90, 100], [1720, 250, 110, 130], [1850, -60, 120, 150], [1780, -300, 70, 120], [1500, 520, 80, 100]]) mesa(x, z, r, h);
    const peak = (x, z, r, h) => crag(x, z, h, [[r * 1.15, 0], [r * 0.8, 0.28], [r * 0.55, 0.52], [r * 0.34, 0.74], [r * 0.14, 0.92], [0.1, 1]], ['#a3b6c4', '#97a9c6', '#a9b9d6', '#ffffff', '#ffffff'], 13, 0.75);
    for (let i = 0; i < 17; i++) { const a = 1.35 + (i / 16) * 2.7; peak(Math.cos(a) * (500 + (i % 3) * 90), Math.sin(a) * (500 + (i % 3) * 90), 150 + R() * 70, 170 + R() * 130); }
    for (const [x, z, r, h] of [[700, -560, 170, 250], [800, -560, 220, 330], [900, -470, 170, 240], [700, 330, 160, 250], [800, 350, 220, 320], [930, 260, 160, 220]]) peak(x, z, r, h);
    const far = f.mesh({ cast: false, receive: false }); scene.add(far);
  }

  /* ---------- Stadt ---------- */
  function town(scene) {
    const g = new Geo(), R = DD.rng(21), col = ['#e2705a', '#f6d9a8', '#6fbfb8', '#f3b04f', '#f2a3a0', '#9cc5e6', '#c98062', '#fff0d9', '#a7c98b'], gx = W.at(S.gas).x;
    const names = ['DINER', 'SALOON', 'MOTEL', 'BAKERY', 'BOOKS', 'BARBER', 'HARDWARE', 'CINEMA', 'TOYS', 'COFFEE', 'BANK', 'PIZZA', 'MUSIC', 'BOOTS', 'FLOWERS', 'POST', 'DONUTS', 'MARKET', 'HATS', 'TAILOR'];
    let ni = 0;
    const shop = (x, side, w) => { // Ladenfront mit Blendgiebel
      const c = col[ni % col.length], h = 6.5 + R() * 4, d = 13, zf = TZ + side * 14.4, zc = zf + (side * d) / 2, f = -side, q = (y, hh, ww, cc, xx, dd = 0.25) => g.box(ww, hh, dd, cc, xx, y, zf + f * 0.08);
      g.box(w, h, d, c, x, h / 2, zc); g.box(w + 0.6, 0.6, 0.9, '#fff5e2', x, h + 0.1, zf + f * 0.05); g.box(w * 0.55, 1.5, 0.6, c, x, h + 0.9, zf - f * 0.2); g.box(w * 0.55 + 0.5, 0.35, 0.8, '#fff5e2', x, h + 1.7, zf - f * 0.2);
      q(1.7, 2.3, w * 0.34, '#bfe6ee', x - w * 0.28); q(1.7, 2.3, w * 0.34, '#bfe6ee', x + w * 0.28); q(1.45, 2.9, 1.5, '#8a5d52', x, 0.35);
      for (const sx of [-1, 1]) { for (const o of [-3.6, 0, 3.6]) { g.box(0.2, 1.7, 1.5, '#fff5e2', x + sx * w / 2, h * 0.62, zc + o); g.box(0.26, 1.3, 1.1, '#a9d6e8', x + sx * w / 2, h * 0.62, zc + o); } g.box(0.2, 1, d, '#fff5e2', x + sx * w / 2, 0.5, zc); }
      if (h > 7.4) for (let i = -1; i <= 1; i++) { q(h - 1.9, 1.6, 1.35, '#fff5e2', x + i * w * 0.3); g.box(1.0, 1.25, 0.3, '#a9d6e8', x + i * w * 0.3, h - 1.9, zf + f * 0.14); }
      const aw = ['#ff8a70', '#5fb7c9', '#ffd46b', '#8fcf8e'][ni % 4]; const n = Math.round(w / 1.2); for (let i = 0; i < n; i++) g.box(w / n, 0.16, 2.2, i % 2 ? aw : '#fffaf0', x - w / 2 + (i + 0.5) * (w / n), 3.45, zf + f * 1.1, { rx: f * 0.35 });
      const sg = DD.sign(names[ni % names.length], Math.min(w * 0.7, 8), 1.35, ['#5a3e50', '#2f6f7a', '#c9503f', '#4a6b45'][ni % 4], '#fff5e2'); sg.position.set(x, 4.75, zf + f * 0.22); if (f < 0) sg.rotation.y = Math.PI; scene.add(sg); ni++;
    };
    const house = (x, z, ry) => { const c = col[Math.floor(R() * col.length)], w = 7 + R() * 3, d = 7, h = 3.6 + R() * 1.6, roof = ['#b8605a', '#7a8aa8', '#8d6a5c', '#5f8f8a'][Math.floor(R() * 4)], m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), o = { m }; g.box(w, h, d, c, 0, h / 2, 0, o); g.side([[-d / 2 - 0.7, h], [0, h + 3.1], [d / 2 + 0.7, h]], w + 1, roof, 0, o); g.box(1.2, 2.2, 0.2, '#8a5d52', 0, 1.1, d / 2 + 0.05, o); for (const s of [-1, 1]) { g.box(1.5, 1.4, 0.2, '#fff5e2', s * w * 0.3, h * 0.55, d / 2 + 0.05, o); g.box(1.15, 1.05, 0.26, '#a9d6e8', s * w * 0.3, h * 0.55, d / 2 + 0.07, o); } g.box(0.9, 2.2, 0.9, '#c98062', w * 0.3, h + 2.2, -1, o); };
    for (const side of [-1, 1]) for (let x = 572; x < 900; ) { const w = 11 + R() * 4, xc = x + w / 2; if ([620, 730, 840].some((c) => Math.abs(xc - c) < 9.5 + w / 2) || (side > 0 && Math.abs(xc - gx) < 28 + w / 2)) { x += 1.5; continue; } shop(xc, side, w); x += w + 0.5 + (R() < 0.25 ? 3 : 0); }
    const trees = [], tr2 = [];
    for (const side of [-1, 1]) for (const dz of [43, 62]) for (let x = 566; x < 905; x += 13 + R() * 4) { if ([620, 730, 840].some((c) => Math.abs(x - c) < 13) || (side > 0 && Math.abs(x - gx) < 34 && dz < 60)) continue; house(x, TZ + side * (dz + R() * 4), side > 0 ? Math.PI : 0); (R() < 0.6 ? trees : tr2).push([x + 6.6, 0, TZ + side * (dz - 5 + R() * 9), 0.8 + R() * 0.5, R() * 6]); }
    for (const side of [-1, 1]) for (let x = 575; x < 900; x += 22) if (![620, 730, 840].some((c) => Math.abs(x - c) < 15) && !(side > 0 && Math.abs(x - gx) < 30)) { g.cyl(0.1, 0.14, 6, '#4f6b72', x, 3, TZ + side * 10.4, { n: 7 }); g.sph(0.42, '#fff3c0', x, 6.2, TZ + side * 10.4); W.lampen.push([x, 6.2, TZ + side * 10.4]); tr2.push([x + 9, 0.1, TZ + side * 12.6, 0.72, x]); }
    inst(scene, pine('#5d9c74', '#6dae80'), trees); inst(scene, aspen('#f6c95c', '#ffdc7d'), tr2);
    // Kirche und Wasserturm
    { const x = 700, z = TZ - 82; g.box(10, 7, 16, '#fffaf0', x, 3.5, z); g.side([[-6, 7], [0, 12], [6, 7]], 16.8, '#7a8aa8', 0, { m: new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(x, 0, z) }); g.box(4.4, 13, 4.4, '#fffaf0', x, 6.5, z + 9); g.cyl(0, 3.3, 8, '#7a8aa8', x, 17, z + 9, { n: 4, ry: Math.PI / 4 }); }
    { const x = 866, z = TZ + 76; for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.bar([x + a * 1.2, 0, z + b * 1.2], [x + a, 15, z + b], 0.28, '#8d6a5c'); g.cyl(5, 5, 7, '#e2705a', x, 18.5, z, { n: 20 }); g.cyl(0.3, 5.6, 3, '#b8605a', x, 23.5, z, { n: 20 }); const s = DD.sign('COPPER\nCREEK', 7, 4, '#e2705a', '#fff5e2'); s.position.set(x, 18.5, z - 5.05); s.rotation.y = Math.PI; scene.add(s); }
    scene.add(g.mesh());
  }
  // In jeder Szene gleich: Tankstelle, Ortstafeln, Blitzer, Ampeln
  function verkehr(scene) {
    const g = new Geo(), gx = W.at(S.gas).x;
    { const x = gx, z = TZ + 32; g.box(26, 0.9, 9, '#fffaf0', x, 8.6, z); g.box(26.3, 0.45, 9.3, '#ff6a5a', x, 8.6, z); for (const a of [-10, 10]) g.cyl(0.35, 0.35, 8.4, '#fffaf0', x + a, 4.2, z); for (const a of [-5, 5]) { g.rbox(1.5, 3, 1.1, '#ff6a5a', x + a, 1.6, z - 2, { r: 0.2 }); g.rbox(1.0, 0.8, 0.1, '#d5f2ee', x + a, 2.3, z - 2.58, { r: 0.05 }); g.bar([x + a + 0.8, 2, z - 2.2], [x + a + 0.8, 0.8, z - 2.8], 0.07, '#3d3a48'); } g.box(20, 5, 7, '#ffe2ae', x, 2.5, z + 12); g.box(21, 0.6, 8, '#ff6a5a', x, 5.2, z + 12); g.box(12, 2.2, 0.2, '#bfe6ee', x - 2, 2.2, z + 8.45);
      const s = DD.sign(DD.sc.tank, 12, 1.9, '#ff6a5a', '#fffaf0'); s.position.set(x, 10.1, z - 4.7); s.rotation.y = Math.PI; scene.add(s); g.cyl(0.3, 0.3, 14, '#8d8aa0', x + 24, 7, TZ + 15); for (const f of [0, 1]) { const t = DD.sign(DD.sc.tank2, 5, 3.4, '#ffc928', '#b8402f'); t.position.set(x + 24 + (f ? 0.2 : -0.2), 14.5, TZ + 15); t.rotation.y = f ? Math.PI / 2 : -Math.PI / 2; scene.add(t); } for (let i = 0; i < 8; i++) g.rbox(0.62, 0.8, 0.4, '#ff6a5a', x + 7 + (i % 4) * 0.8, 0.5 + Math.floor(i / 4) * 0.85, z + 7.6, { r: 0.1 }); }
    // Ortstafeln
    for (const [s, off, back] of [[S.townA - 28, 13, 0], [S.townB + 28, -13, 1]]) { const p = W.at(s, off); for (const d of [-3, 3]) g.cyl(0.18, 0.18, 5, '#8d6a5c', p.x, 2.5, p.z + d); const t = DD.sign(DD.sc.tafel, 8, 3.2, DD.sc.tafelF, '#fff5e2'); t.position.set(p.x + (back ? 0.2 : -0.2), 4.6, p.z); t.rotation.y = back ? Math.PI / 2 : -Math.PI / 2; scene.add(t); const q = W.at(s + (back ? -16 : 16), off * 0.85), l = DD.sign(DD.sc.tempo, 1.9, 2.4, '#ffffff', '#33283a'); g.cyl(0.09, 0.09, 3, '#8d8aa0', q.x, 1.5, q.z); l.position.set(q.x + (back ? 0.12 : -0.12), 3.7, q.z); l.rotation.y = t.rotation.y; scene.add(l); }
    // Blitzer
    { for (const [s, o] of [[S.radar, 10.4], [S.radar - 285, -10.4]]) { const p = W.at(s, o); g.cyl(0.12, 0.12, 2.6, '#8d8aa0', p.x, 1.3, p.z); g.rbox(0.9, 1.1, 0.8, '#6d7f95', p.x, 3, p.z, { r: 0.12 }); g.cyl(0.24, 0.24, 0.2, '#fff6cf', p.x + (o > 0 ? -0.45 : 0.45), 3.1, p.z, { rz: 1.57 }); } }
    scene.add(g.mesh());
    // Ampeln (US-Bauart mit Ausleger)
    W.lights = S.cross.map((s) => {
      const x = W.at(s).x, sets = [], posts = [];
      for (const d of [1, -1]) {
        const lg = new Geo(), px = x + d * 11, pz = TZ + d * 10; lg.cyl(0.2, 0.28, 9.4, '#4f6b72', px, 4.7, pz); lg.bar([px, 9, pz], [px, 9.4, pz - d * 9], 0.14, '#4f6b72');
        const lamps = []; for (const o of [3.2, 7.2]) { const z = TZ + d * o; lg.rbox(0.7, 3.0, 1.15, '#ffc02e', px, 8.3, z, { r: 0.18 }); lg.rbox(0.12, 3.5, 1.7, '#3d3a48', px + d * 0.36, 8.3, z, { r: 0.05 }); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), new THREE.MeshBasicMaterial()); m.position.set(px - d * 0.38, 9.25 - i * 0.95, z); m.rotation.y = -d * Math.PI / 2; lamps.push({ m, i }); } }
        const grp = new THREE.Group(); grp.add(lg.mesh(), ...lamps.map((l) => l.m)); scene.add(grp); posts.push({ grp, x: px, z: pz - d * 5 }); sets.push(lamps);
      }
      return { s, x, lamps: sets.flat(), posts, state: 'g', t: 0 };
    });
  }

  function plant(scene) {
    const g = new Geo(), dx = W.at(S.dump).x, F = DD.sc.werkF, c = F.c, c2 = F.silo, wueste = DD.sc.id === 'wueste';
    g.box(34, 13, 24, c, dx, 6.5, -58); g.side([[-12.8, 13], [0, 18], [12.8, 13]], 35.4, F.dach, 0, { m: new THREE.Matrix4().setPosition(dx, 0, -58) }); for (let i = 0; i < 16; i++) g.box(0.35, 13, 0.3, F.rippe, dx - 16 + i * 2.13, 6.5, -70.15);
    for (let i = -2; i <= 2; i++) g.box(3.2, 2, 0.4, '#dff3f5', dx + i * 6, 9.8, -70.2); g.box(0.6, 6, 8, '#5b5e6d', dx + 17, 3, -64); 
    for (const [x, h] of [[-27, 21], [-36, 17]]) { g.cyl(4.2, 4.2, h, c2, dx + x, h / 2 + 2, -56, { n: 20 }); g.cyl(0.4, 4.6, 3, F.dach, dx + x, h + 3.5, -56, { n: 20 }); for (const y of [0.35, 0.65]) g.cyl(4.3, 4.3, 0.4, F.ring, dx + x, h * y + 2, -56, { n: 20 }); }
    g.cyl(1.2, 1.7, 26, '#f2a884', dx + 10, 13, -44, { n: 14 }); g.cyl(1.3, 1.36, 2, '#fffaf0', dx + 10, 22, -44, { n: 14 });
    // Förderband vom Rost zur Halle
    g.bar([dx - 9, 0.4, -101], [dx - 9, 12.4, -70], 0.35, '#ffc928'); g.bar([dx - 6, 0.4, -101], [dx - 6, 12.4, -70], 0.35, '#ffc928'); { const len = Math.hypot(31, 12), a = Math.atan2(12, 31); g.box(2.9, 0.2, len, '#4d4f5e', dx - 7.5, 6.5, -85.5, { rx: -a }); } for (const z of [-94, -84, -75]) for (const o of [-9, -6]) { const y = ((z + 101) / 31) * 12 + 0.4; g.cyl(0.18, 0.18, y, '#eda91b', dx + o, y / 2, z, { n: 7 }); } g.box(4.6, 3.4, 3, '#ffc928', dx - 7.5, 12.6, -69.5);
    // Rollenbahn für die Platten
    g.box(12, 0.4, 5.4, '#5b5e6d', dx + 23, 2.0, -64); for (let i = 0; i < 12; i++) g.cyl(0.25, 0.25, 5.2, '#dfe5ec', dx + 17.6 + i, 2.25, -64, { rx: Math.PI / 2, n: 8 }); for (const x of [18, 28]) for (const z of [-66, -62]) g.box(0.4, 1.9, 0.4, '#5b5e6d', dx + x, 0.95, z);
    if (wueste) for (let k = 0; k < 4; k++) for (let i = 0; i < 4 - (k % 2); i++) g.rbox(3, 0.35, 4, i % 2 ? '#e8d8c3' : '#dcc7ae', dx - 30 + k * 4.4, 0.25 + i * 0.4, -84, { r: 0.05 });
    const R = DD.rng(4); for (let i = 0; i < 26; i++) g.add(DD.rock(i), DD.sc.steine[i % 3], dx - 42 + R() * 9, 0.5 + R() * 1.2, -98 + R() * 9, { s: 1 + R() * 1.5 });
    scene.add(g.mesh()); const s = DD.sign(DD.sc.schild, 17, 2.8, ...F.schild); s.position.set(dx + 3, 14.6, -70.75); s.rotation.y = Math.PI; scene.add(s);
    W.chimney = new THREE.Vector3(dx + 10, 27, -44); W.belt = { x: dx - 7.5 }; W.bay = { x: dx + 38, z: -80 };
  }

  function mine(scene) {
    const g = new Geo(), E = W.ex, R = DD.rng(9), px = E.x + 6.5, pz = E.z + 14;
    const cs = DD.sc.id === 'wueste' ? ['#b98462', '#a5714f', '#c99a78', '#9b8d8a', '#d9b08c', '#dd9560'] : [...DD.sc.steine, DD.sc.haufen];
    g.sph(1, DD.sc.haufen, px, FLOOR - 0.5, pz, { sx: 12, sy: 4.6, sz: 7.5, n: 20, ry: -0.4 }); g.sph(1, DD.sc.id === 'wueste' ? '#a9775a' : DD.sc.id === 'mond' ? '#a5a1ca' : DD.sc.steine[1], px + 5, FLOOR - 0.5, pz + 4, { sx: 11, sy: 7.4, sz: 7, n: 18 });
    for (let i = 0; i < 110; i++) { const a = R() * 6.28, q = Math.sqrt(R()), x = px + 2 + Math.cos(a) * q * 13, z = pz + 1 + Math.sin(a) * q * 8.5; g.add(DD.rock(i % 12), cs[i % 6], x, FLOOR + Math.max(0.1, 4.6 * Math.sqrt(Math.max(0, 1 - q * q))) * (0.75 + R() * 0.3) - 0.2, z, { s: 0.5 + R() * 1.0, ry: R() * 6 }); }
    // Container, Fässer, Flutlicht
    g.rbox(7, 3, 3, '#fff0d8', 24, FLOOR + 1.6, 6, { r: 0.1 }); g.rbox(7.4, 0.3, 3.4, '#e2705a', 24, FLOOR + 3.2, 6, { r: 0.1 }); g.box(1.2, 2.1, 0.1, '#8a5d52', 23, FLOOR + 1.2, 4.45); g.box(1.8, 1, 0.1, '#a9d6e8', 25.6, FLOOR + 1.9, 4.45);
    for (let i = 0; i < 6; i++) g.cyl(0.5, 0.5, 1.3, i % 2 ? '#ff6a5a' : '#5fb7c9', 31 + (i % 3) * 1.15, FLOOR + 0.65, 3 + Math.floor(i / 3) * 1.2);
    for (const [x, z] of [[14, 30], [-41, -4]]) { g.cyl(0.2, 0.3, 11, '#8d8aa0', x, FLOOR + 5.5, z); g.rbox(3, 1.1, 0.5, '#fff6cf', x, FLOOR + 11, z, { r: 0.15 }); }
    scene.add(g.mesh());
  }

  function rail(scene) {
    const g = new Geo(), x = 1200, y = DD.sc.railY; for (let z = -400; z < 400; z += 1.6) { if (Math.abs(z + 62) < 10) continue; g.box(4.4, 0.25, 0.7, '#a0704f', x, y + 0.02, z); } for (const o of [-1.25, 1.25]) g.box(0.22, 0.32, 800, '#8b8d9b', x + o, y + 0.2, 0); g.box(5.4, 0.18, 19, '#8f8da3', x, y + 0.06, -62);
    if (DD.sc.id === 'mond') { const b = new Geo(), l = new Geo(); b.box(2.2, 0.5, 800, '#f4f4fb', x, y - 0.02, 0); for (let z = -400; z < 400; z += 12) if (Math.abs(z + 62) > 14) b.box(4.6, 0.3, 1.6, '#8f8cb4', x, y - 0.05, z); for (const o of [-1, 1]) l.box(0.24, 0.12, 800, '#35f0ff', x + o, y + 0.28, 0); scene.add(b.mesh({ cast: false }), DD.mesh(l.build(), { mat: DD.glimm, cast: false })); } else scene.add(g.mesh({ cast: false })); W.gates = [];
    for (const d of [-1, 1]) { const b = new Geo(), px = x - d * 9, pz = -62 + d * 10.6; const yy = W.ground(px, pz); b.cyl(0.18, 0.18, 4.6, '#fffaf0', 0, 2.3, 0); b.box(0.1, 0.4, 2.6, '#fffaf0', -d * 0.24, 4.2, 0, { rx: 0.7 }); b.box(0.1, 0.4, 2.6, '#fffaf0', -d * 0.28, 4.2, 0, { rx: -0.7 }); b.rbox(0.5, 1.1, 0.8, '#5b5e6d', 0, 1.2, 0, { r: 0.1 }); const m = b.mesh(); m.position.set(px, yy, pz); scene.add(m);
      const a = new Geo(); for (let i = 0; i < 9; i++) a.rbox(0.2, 0.3, 1.1, i % 2 ? '#fffaf0' : '#ff5a4a', 0, 0, -d * (0.6 + i * 1.1), { r: 0.05 }); const arm = a.mesh(); arm.position.set(px, yy + 1.4, pz); arm.rotation.x = d * 1.45; scene.add(arm); const bl = []; for (const o of [-0.7, 0.7]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshBasicMaterial({ color: '#7a3a3a' })); l.position.set(px - d * 0.3, yy + 3.0, pz + o); scene.add(l); bl.push(l); } W.gates.push({ arm, d, bl }); }
  }

  /* ---------- Himmel ---------- */
  function sky(scene) {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 a,b,c; varying vec3 v; void main(){ float h = normalize(v).y; vec3 k = mix(c, b, smoothstep(-.02,.2,h)); k = mix(k, a, smoothstep(.15,.75,h)); gl_FragColor = vec4(k,1.); \n#include <colorspace_fragment>\n }' });
    const s = new THREE.Mesh(new THREE.SphereGeometry(3200, 32, 18), m); s.renderOrder = -1; s.frustumCulled = false; scene.add(s); W.sky = s;
    const R = DD.rng(12), g = new Geo(); for (const [x, y, z, r] of [[0, 0, 0, 1], [1.1, -0.15, 0.1, 0.8], [-1.1, -0.2, 0, 0.75], [0.45, 0.45, 0, 0.75], [1.9, -0.35, 0, 0.5], [-1.8, -0.38, 0, 0.45], [-0.5, 0.25, 0.2, 0.7]]) g.sph(r, '#ffffff', x, y, z, { sy: 0.72, n: 12, n2: 8 });
    const cl = new THREE.InstancedMesh(g.build(), new THREE.MeshLambertMaterial({ color: '#fff', emissive: '#aeb9d6', emissiveIntensity: 0.55, fog: false }), 34), o = new THREE.Object3D(); for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283, d = 900 + R() * 900; o.position.set(Math.cos(a) * d, 290 + R() * 330, Math.sin(a) * d); o.lookAt(0, 250, 0); o.scale.setScalar(55 + R() * 70); o.updateMatrix(); cl.setMatrixAt(i, o.matrix); } cl.frustumCulled = false; scene.add(cl); W.clouds = cl;
  }
  // Nachthimmel mit Sternen und Mond, dazu Lichtscheine an Laternen
  const scheinTex = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
  const schein = (size) => new THREE.PointsMaterial({ map: (W.scheinT ||= scheinTex()), size, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  W.lichter = (liste, size = 6) => { const g = new THREE.BufferGeometry(), p = [], f = [], c = new THREE.Color(); for (const [x, y, z, col] of liste) { p.push(x, y, z); c.set(col || '#ffd98a'); f.push(c.r, c.g, c.b); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(f, 3)); return new THREE.Points(g, (W.scheinM ||= {})[size] ||= schein(size)); };
  function nachthimmel() {
    const R = DD.rng(77), p = []; for (let i = 0; i < 700; i++) { const a = R() * 6.283, h = 0.06 + R() * 0.94, r = Math.sqrt(1 - h * h) * 3000; p.push(Math.cos(a) * r, h * 3000, Math.sin(a) * r); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); W.sterne = new THREE.Group(); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff6d8', size: 2.6, sizeAttenuation: false, fog: false, depthWrite: false })); st.frustumCulled = false; const m = (W.mond = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff3cf', fog: false }))); W.sterne.add(st, m); W.sky.add(W.sterne);
  }
  // Laternenlicht: Schein an der Lampe und heller Kreis am Boden
  function laternen(root) {
    W.glut = new THREE.Group(); W.glut.visible = !!W.dunkel; if (W.lampen.length) { W.glut.add(W.lichter(W.lampen, 7)); const g = new Geo(); for (const [x, , z] of W.lampen) { const q = new THREE.CircleGeometry(5.4, 20); q.rotateX(-Math.PI / 2); g.add(q, '#ffffff', x, W.ground(x, z) + 0.16, z); } const m = new THREE.Mesh(g.build(), new THREE.MeshBasicMaterial({ color: DD.sc.id === 'mond' ? '#6f8cff' : '#ffd98a', transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); W.glut.add(m); } root.add(W.glut);
  }
  W.setSky = (o) => {
    const u = W.sky.material.uniforms; u.a.value.set(o.top); u.b.value.set(o.mid); u.c.value.set(o.low); W.scene.fog.color.set(o.low); W.scene.fog.near = o.near || 260; W.scene.fog.far = o.far || 1900;
    W.sun.color.set(o.sun); W.sun.intensity = o.si; W.hemi.color.set(o.hs || '#dcefff'); W.hemi.groundColor.set(o.hg || '#f0c9a0'); W.hemi.intensity = o.hi; W.sunDir.set(...o.dir).normalize();
    W.clouds.material.color.set(o.cloud || '#ffffff'); W.clouds.material.emissive.set(o.cloudE || '#aeb9d6');
    W.dunkel = !!o.nacht; W.sterne.visible = W.dunkel || !!o.sterne; W.mond.visible = !o.planet; W.clouds.visible = !o.planet; W.mond.position.copy(W.sunDir).multiplyScalar(2600); if (W.glut) W.glut.visible = W.dunkel;
  };
  W.build = (scene) => {
    W.scene = scene; scene.fog = new THREE.Fog('#cfeaf7', 260, 1900); W.sunDir = new THREE.Vector3(-0.5, 1, 0.45);
    W.hemi = new THREE.HemisphereLight('#dcefff', '#f0c9a0', 1.6); W.sun = new THREE.DirectionalLight('#fff3dc', 2.6); const c = W.sun.shadow; W.sun.castShadow = true; c.mapSize.set(2048, 2048); Object.assign(c.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 420 }); c.bias = -0.0006; c.normalBias = 0.12; scene.add(W.hemi, W.sun, W.sun.target);
    sky(scene); nachthimmel(); W.load();
  };
  // Baut die Landschaft der gewählten Szene auf und räumt die alte weg
  W.load = () => {
    if (W.himmel) { W.sky.remove(W.himmel); W.himmel.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); W.himmel = null; }
    if (W.root) { W.scene.remove(W.root); W.root.traverse((o) => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); }
    const g = (W.root = new THREE.Group()), ort = DD.orte[DD.sc.id]; W.becken = []; W.lampen = []; W.tick = null; route(); if (ort) ort.plane?.(); W.szene = DD.sc.id;
    g.add(terrain(), roads()); if (ort) ort.bauen(g); else { nature(g); town(g); } verkehr(g); plant(g); mine(g); rail(g); laternen(g); W.scene.add(g);
  };
  W.hilf = { inst, bush, pine, aspen, ribbon, flatQuad, berg };
  W.follow = (p, cam) => { const k = 150 / 1024, x = Math.round(p.x / k) * k, z = Math.round(p.z / k) * k; W.sun.target.position.set(x, p.y, z); W.sun.position.set(x, p.y, z).addScaledVector(W.sunDir, 190); W.sky.position.copy(cam.position); W.clouds.position.set(cam.position.x, 0, cam.position.z); };

  /* ---------- Staub, Steine, Konfetti ---------- */
  DD.makeFx = (scene) => {
    const N = 170, o = new THREE.Object3D(), c = new THREE.Color(), z0 = new THREE.Matrix4().makeScale(0, 0, 0);
    const mk = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, N); m.frustumCulled = false; for (let i = 0; i < N; i++) { m.setMatrixAt(i, z0); m.setColorAt(i, c.set('#fff')); } scene.add(m); return { m, p: Array.from({ length: N }, () => ({ l: 0 })), k: 0 }; };
    const puffs = mk(new THREE.SphereGeometry(1, 9, 7), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.8, emissive: '#fff', emissiveIntensity: 0.12, depthWrite: false })), rocks = mk(DD.rock(2), new THREE.MeshLambertMaterial());
    const put = (S2, x, y, z, vx, vy, vz, s, l, col, fl) => { const q = S2.p[S2.k], i = S2.k; S2.k = (S2.k + 1) % N; Object.assign(q, { x, y, z, vx, vy, vz, s, l, L: l, fl, r: Math.random() * 6 }); S2.m.setColorAt(i, c.set(col)); S2.m.instanceColor.needsUpdate = true; };
    const r = (a) => (Math.random() - 0.5) * a;
    return {
      puff: (x, y, z, s = 1, col = '#f1d9b5', up = 1) => put(puffs, x + r(1), y, z + r(1), r(2), up + Math.random(), r(2), s, 0.8 + Math.random() * 0.6, col),
      rock: (x, y, z, v = 3, s = 0.35, col = '#b98462', fl = -999, l = 1.4) => put(rocks, x, y, z, r(v), Math.random() * v * 0.6, r(v), s * (0.6 + Math.random() * 0.8), l, col, fl),
      confetti: (x, y, z) => { for (let i = 0; i < 70; i++) put(rocks, x + r(6), y, z + r(6), r(16), 9 + Math.random() * 9, r(16), 0.22 + Math.random() * 0.2, 2.6, ['#ff8a70', '#ffd46b', '#7cc7e8', '#8fd19e', '#f79ab5'][i % 5], -999); },
      update(dt) {
        for (const S2 of [puffs, rocks]) { for (let i = 0; i < N; i++) { const q = S2.p[i]; if (q.l <= 0) continue; q.l -= dt; const u = 1 - q.l / q.L; if (S2 === rocks) q.vy -= (DD.sc.g || 16) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < q.fl) { q.y = q.fl; q.vx *= 0.6; q.vz *= 0.6; q.vy = 0; } if (q.l <= 0) { S2.m.setMatrixAt(i, z0); continue; } const s = S2 === puffs ? q.s * (0.4 + u * 1.1) * (u > 0.6 ? (1 - u) / 0.4 : 1) : q.s * Math.min(1, q.l * 4); o.position.set(q.x, q.y, q.z); o.rotation.set(q.r + q.l * 5, q.r, q.l * 4); o.scale.setScalar(Math.max(0.001, s)); o.updateMatrix(); S2.m.setMatrixAt(i, o.matrix); } S2.m.instanceMatrix.needsUpdate = true; }
      },
    };
  };
}
