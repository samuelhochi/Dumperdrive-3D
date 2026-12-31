// Figuren der neuen Szenen: Wanderer, Badegäste, Orca, Seestern, dazu Kristalle und Salzsäcke. Vorne ist +z.
{
  const Geo = DD.Geo;
  // Aufrechter Hund im Zeichentrickstil
  const hund = (g, o) => {
    const { f, b, h, k } = o;
    for (const x of [-0.3, 0.3]) { g.rbox(0.34, 0.8, 0.36, o.beine || f, x, 0.42, 0, { r: 0.12 }); g.rbox(0.42, 0.24, 0.62, o.schuh || b, x, 0.14, 0.1, { r: 0.1 }); if (o.socke) g.rbox(0.38, 0.2, 0.4, o.socke, x, 0.36, 0, { r: 0.08 }); }
    g.rbox(1.12, 0.62, 0.82, k, 0, 0.95, 0, { r: 0.24 }); g.rbox(1.1, 0.85, 0.8, h, 0, 1.5, 0, { r: 0.28 }); if (o.bauch) g.rbox(0.72, 0.8, 0.2, b, 0, 1.42, 0.34, { r: 0.1 });
    for (const s of [-1, 1]) { g.rbox(0.28, 0.85, 0.3, o.arm || h, s * 0.68, 1.42, 0.08, { rz: s * 0.3, rx: -0.25, r: 0.12 }); g.sph(0.17, f, s * 0.82, 1.02, 0.2, { n: 8, n2: 6 }); }
    g.rbox(1.15, 0.98, 0.95, f, 0, 2.35, 0.05, { r: 0.3 }); g.rbox(0.72, 0.46, 0.55, b, 0, 2.15, 0.62, { r: 0.18 }); g.rbox(0.28, 0.2, 0.16, '#33283a', 0, 2.33, 0.9, { r: 0.07 }); g.rbox(0.36, 0.06, 0.08, '#8a4a52', 0, 2.04, 0.88, { r: 0.03 });
    for (const s of [-1, 1]) { g.sph(0.19, '#ffffff', s * 0.26, 2.56, 0.47, { sy: 1.25, sz: 0.5, n: 10, n2: 8 }); g.sph(0.09, '#33283a', s * 0.24, 2.56, 0.57, { n: 8, n2: 6 }); g.rbox(0.26, 0.1, 0.08, b, s * 0.27, 2.86, 0.5, { rz: -s * 0.2, r: 0.04 }); g.rbox(0.3, 0.52, 0.2, o.ohr || f, s * 0.42, 2.98, -0.05, { rz: -s * 0.14, r: 0.1 }); }
    g.rbox(0.2, 0.2, 0.7, f, 0, 1.05, -0.6, { rx: 0.7, r: 0.08 });
  };
  const fell = [['#6fb1de', '#cfe8f7', '#4a7fb5'], ['#e8945a', '#ffe6c4', '#c86f3e'], ['#a68ac9', '#e9ddf5', '#7f63a8'], ['#f1d08a', '#fff5dc', '#d9a955'], ['#8b7f86', '#e4dcd8', '#655b66']], cache = {};
  const fertig = (key, bau) => { if (!cache[key]) { const g = new Geo(); bau(g); cache[key] = g.build(); } return DD.mesh(cache[key], { ol: 'small' }); };
  DD.makeWanderer = (i) => fertig('w' + (i % 5), (g) => {
    const [f, b, ohr] = fell[i % 5], c = ['#e2503f', '#3f9a78', '#f3b04f', '#4a78c9', '#d7649a'][i % 5]; hund(g, { f, b, ohr, h: c, k: '#8a6a4c', schuh: '#6b4a3a', socke: '#e2503f' });
    g.rbox(0.95, 1.15, 0.55, ['#3f7fb5', '#f08a4a', '#6a9a4a'][i % 3], 0, 1.6, -0.62, { r: 0.2 }); g.rbox(0.7, 0.4, 0.22, '#ffd46b', 0, 1.4, -0.92, { r: 0.08 }); g.cyl(0.2, 0.2, 1.05, '#ffd9a0', 0, 2.3, -0.65, { rz: Math.PI / 2, n: 10 });
    for (const s of [-1, 1]) g.bar([s * 0.95, 0.02, 0.75], [s * 0.84, 1.15, 0.24], 0.045, '#5b5e6d');
    g.cyl(0.85, 0.85, 0.08, '#c98f5c', 0, 2.83, 0, { n: 18 }); g.cyl(0.42, 0.54, 0.42, '#c98f5c', 0, 3.04, 0, { n: 14 }); g.cyl(0.55, 0.55, 0.1, '#7a3f34', 0, 2.92, 0, { n: 14 });
  });
  DD.makeBadegast = (i) => fertig('b' + (i % 5), (g) => {
    const [f, b, ohr] = fell[(i * 2 + 1) % 5], c = ['#ff6a5a', '#2fb4c4', '#ffc928', '#a66fdc', '#ff97c5'][i % 5]; hund(g, { f, b, ohr, h: f, arm: f, k: c, bauch: 1, schuh: f });
    if (i % 5 < 3) for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; g.sph(0.27, k % 2 ? '#ffffff' : c, Math.cos(a) * 0.78, 1.14, Math.sin(a) * 0.68, { n: 8, n2: 6 }); }
    if (i % 5 === 1 || i % 5 === 4) { g.cyl(0.95, 0.95, 0.07, '#ffe9b0', 0, 2.84, 0, { n: 18 }); g.sph(0.5, '#ffe9b0', 0, 2.88, 0, { sy: 0.8 }); g.cyl(0.53, 0.53, 0.1, c, 0, 2.94, 0, { n: 14 }); }
    if (i % 5 === 3) { g.rbox(0.5, 2.6, 0.14, '#ffd46b', 1.05, 1.7, 0.1, { r: 0.07 }); g.rbox(0.12, 2.5, 0.16, '#ff6a5a', 1.05, 1.7, 0.1, { r: 0.05 }); }
    if (i % 5 === 0) for (const s of [-1, 1]) g.rbox(0.42, 0.24, 0.1, '#33283a', s * 0.26, 2.56, 0.6, { r: 0.05 });
  });
  DD.makeOrca = () => {
    const g = new Geo(), S = '#2f3350', W = '#fdfbf5', b = (r, c, x, y, z, sx, sy, sz, o = {}) => g.sph(r, c, x, y, z, { sx, sy, sz, n: 20, n2: 14, ...o });
    b(1, S, 0, 0, 0.4, 1.55, 1.5, 3.9); b(1, W, 0, -0.36, 0.7, 1.42, 1.25, 3.35); b(1, S, 0, 0.1, -3.2, 0.72, 0.72, 1.9); b(1, '#8d93b5', 0, 0.95, -0.7, 0.9, 0.62, 1.1);
    g.side([[-1.5, 1.2], [-1.3, 3.5], [-0.8, 3.4], [0.6, 1.2]], 0.3, S, 0);
    for (const s of [-1, 1]) { b(0.5, W, s * 1.18, 0.62, 2.35, 0.55, 0.72, 1.25, { ry: -s * 0.25 }); b(0.17, '#ffffff', s * 1.05, 0.28, 3.05, 1, 1.2, 1); b(0.1, '#14162a', s * 1.17, 0.28, 3.12, 1, 1, 1); b(1, S, s * 1.9, -0.55, 1.2, 1.15, 0.2, 0.62, { rz: -s * 0.4 }); b(1, S, s * 0.95, 0.15, -5.0, 1.2, 0.18, 0.62, { ry: s * 0.5 }); }
    g.rbox(1.3, 0.07, 0.1, '#c96a78', 0, -0.42, 4.05, { r: 0.03 }); return g.mesh({ ol: 'big' });
  };
  DD.makeSeestern = (i) => fertig('s' + (i % 4), (g) => {
    const c = ['#ff7d5c', '#ff97c5', '#ffb52e', '#b07fe0'][i % 4], h = ['#ffb096', '#ffd0e4', '#ffdc8a', '#d9bdf5'][i % 4];
    for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283, x = Math.sin(a), z = Math.cos(a); g.sph(1, c, x * 1.05, 0.42, z * 1.05, { sx: 0.62, sy: 0.42, sz: 1.15, ry: a }); g.sph(0.4, c, x * 1.95, 0.36, z * 1.95, { sy: 0.8, n: 10, n2: 8 }); for (const q of [0.8, 1.3, 1.75]) g.sph(0.13, h, x * q, 0.78 - q * 0.08, z * q, { n: 7, n2: 5 }); }
    g.sph(0.95, c, 0, 0.45, 0, { sy: 0.6 }); for (const s of [-1, 1]) { g.sph(0.24, '#ffffff', s * 0.3, 0.98, 0.2, { sy: 1.2, n: 10, n2: 8 }); g.sph(0.12, '#33283a', s * 0.29, 1.04, 0.36, { n: 8, n2: 6 }); } g.rbox(0.42, 0.08, 0.1, '#8a3f4a', 0, 0.86, 0.62, { r: 0.03 });
  });
  // Spitzer Kristall, Gruppe aus mehreren Säulen
  const KF = ['#b592f2', '#7fd6ee', '#f79ad0', '#9be8c4'];
  DD.kristall = (g, x, y, z, s = 1, i = 0) => { const R = DD.rng(i * 7 + 3); for (let k = 0; k < 5; k++) { const a = k * 1.35 + i, d = k ? 0.55 * s : 0, h = (k ? 0.9 + R() * 0.9 : 2.4) * s, r = (k ? 0.24 : 0.42) * s, o = { rx: Math.cos(a) * (k ? 0.35 : 0), rz: -Math.sin(a) * (k ? 0.35 : 0), n: 6 }, c = KF[(i + (k > 2 ? 1 : 0)) % 4]; const cx = x + Math.sin(a) * d, cz = z + Math.cos(a) * d; g.cyl(r, r * 0.85, h, c, cx, y + h / 2, cz, o); g.cyl(0, r, r * 1.6, '#f4ecff', cx + Math.sin(a) * (k ? h * 0.17 : 0), y + h + r * 0.75, cz + Math.cos(a) * (k ? h * 0.17 : 0), o); } };
  // Ware auf dem Tieflader, passend zur Szene
  const ware = {
    alpen() { const g = new Geo(); g.rbox(2.7, 0.3, 4.6, '#c98f5c', 0, 0, 0, { r: 0.05 }); for (let i = 0; i < 6; i++) DD.kristall(g, (i % 2 ? 0.7 : -0.7), 0.1, -1.6 + Math.floor(i / 2) * 1.6, 0.42, i); return g.build(); },
    strand() { const g = new Geo(); g.rbox(2.7, 0.1, 4.6, '#d2a06a', 0, -0.13, 0, { r: 0.03 }); for (let i = 0; i < 6; i++) { const x = i % 2 ? 0.68 : -0.68, z = -1.52 + Math.floor(i / 2) * 1.52; g.rbox(1.3, 0.36, 1.45, '#ffffff', x, 0.06, z, { r: 0.17 }); g.rbox(0.45, 0.38, 1.3, '#35b4c4', x, 0.06, z, { r: 0.15 }); } return g.build(); },
  };
  const wc = {}; DD.ware = (id) => (ware[id] ? (wc[id] ||= ware[id]()) : null);
}
