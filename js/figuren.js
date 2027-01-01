// Figuren der neuen Szenen: Wanderer, Badegäste, Orca, Seestern, dazu Kristalle und Salzsäcke. Vorne ist +z.
{
  const Geo = DD.Geo;
  // Mensch im Zeichentrickstil, vorne ist +z
  const mensch = (g, o) => {
    const { h, haar } = o, A = '#33283a';
    for (const x of [-0.25, 0.25]) { g.rbox(0.32, 1.02, 0.34, o.lang ? o.hose : h, x, 0.56, 0, { r: 0.13 }); if (!o.lang) g.rbox(0.42, 0.42, 0.44, o.hose, x, 0.95, 0, { r: 0.12 }); if (o.socke) g.rbox(0.37, 0.26, 0.39, o.socke, x, 0.4, 0, { r: 0.09 }); g.rbox(0.36, 0.22, 0.6, o.schuh || h, x, 0.13, 0.1, { r: 0.1 }); }
    g.rbox(0.94, 0.42, 0.58, o.hose, 0, 1.14, 0, { r: 0.17 }); g.rbox(0.98, 0.92, 0.6, o.shirt || h, 0, 1.62, 0, { r: 0.24 });
    for (const s of [-1, 1]) { const w = o.wink === s; if (w) { g.rbox(0.23, 0.8, 0.25, o.arm || h, s * 0.7, 2.2, 0.05, { rz: -s * 0.45, r: 0.1 }); g.sph(0.16, h, s * 0.9, 2.66, 0.05, { n: 8, n2: 6 }); } else { g.rbox(0.23, 0.82, 0.25, o.arm || h, s * 0.6, 1.55, 0.08, { rz: s * 0.28, rx: -0.25, r: 0.1 }); g.sph(0.16, h, s * 0.73, 1.16, 0.2, { n: 8, n2: 6 }); } }
    g.cyl(0.17, 0.2, 0.24, h, 0, 2.14, 0, { n: 10 }); g.sph(0.56, h, 0, 2.66, 0.02, { sx: 0.96, sy: 1.06, sz: 0.94, n: 16, n2: 12 }); for (const s of [-1, 1]) g.sph(0.12, h, s * 0.54, 2.62, 0, { n: 8, n2: 6 }); g.sph(0.09, o.nase || h, 0, 2.58, 0.55, { n: 8, n2: 6 });
    if (o.brille) { for (const s of [-1, 1]) g.rbox(0.36, 0.24, 0.1, A, s * 0.2, 2.72, 0.5, { r: 0.05 }); g.rbox(0.2, 0.06, 0.08, A, 0, 2.75, 0.53, { r: 0.02 }); } else for (const s of [-1, 1]) { g.sph(0.13, '#ffffff', s * 0.2, 2.73, 0.45, { sy: 1.25, sz: 0.5, n: 9, n2: 7 }); g.sph(0.065, A, s * 0.19, 2.72, 0.53, { n: 7, n2: 5 }); g.rbox(0.2, 0.06, 0.06, haar, s * 0.21, 2.94, 0.47, { rz: -s * 0.15, r: 0.02 }); }
    const dkl = '#' + new THREE.Color(h).multiplyScalar(0.34).getHexString(), wange = '#' + new THREE.Color(h).lerp(new THREE.Color('#f08a78'), 0.3).getHexString(); for (const [x, y, r] of [[-0.1, 2.395, -0.4], [0, 2.375, 0], [0.1, 2.395, 0.4]]) g.box(0.12, 0.035, 0.05, dkl, x, y, 0.488, { rz: r }); for (const s of [-1, 1]) g.sph(0.09, wange, s * 0.34, 2.5, 0.4, { sz: 0.3, n: 7, n2: 5 });
    if (haar) { g.sph(0.6, haar, 0, 2.8, -0.1, { sy: 0.92, sz: 0.92, n: 14, n2: 10 }); g.rbox(0.86, 0.2, 0.24, haar, 0, 3.08, 0.36, { r: 0.09 }); if (o.frisur === 1) g.rbox(0.98, 1.05, 0.36, haar, 0, 2.35, -0.38, { r: 0.18 }); if (o.frisur === 2) { g.sph(0.27, haar, 0, 3.4, -0.2, { n: 9, n2: 7 }); } if (o.frisur === 3) for (const s of [-1, 1]) { g.sph(0.2, haar, s * 0.62, 2.5, -0.15, { sy: 1.6, n: 8, n2: 6 }); } }
  };
  const typ = [{ h: '#f6c9a4', haar: '#7a4a2e', frisur: 0 }, { h: '#c98a5e', haar: '#33272c', frisur: 1 }, { h: '#ffd9bd', haar: '#e9b44c', frisur: 3 }, { h: '#8f5d40', haar: '#2b2226', frisur: 0 }, { h: '#efb993', haar: '#c4552d', frisur: 2 }], cache = {};
  const fertig = (key, bau) => { if (!cache[key]) { const g = new Geo(); bau(g); cache[key] = g.build(); } return DD.mesh(cache[key], { ol: 'small' }); };
  // Wanderer mit Rucksack, Stöcken, Bergschuhen, roten Socken und Hut oder Mütze
  DD.makeWanderer = (i) => fertig('w' + (i % 5), (g) => {
    const k = i % 5, c = ['#e2503f', '#3f9a78', '#f3b04f', '#4a78c9', '#d7649a'][k], r = ['#3f7fb5', '#f08a4a', '#6a9a4a', '#d9463c', '#5a54a8'][k]; mensch(g, { ...typ[k], shirt: c, arm: k % 2 ? c : typ[k].h, hose: ['#8a6a4c', '#5b5e6d', '#6f7a52', '#8a6a4c', '#4d5a74'][k], lang: k % 2, schuh: '#6b4a3a', socke: '#d8323f' });
    g.rbox(0.92, 1.12, 0.5, r, 0, 1.66, -0.56, { r: 0.2 }); g.rbox(0.66, 0.42, 0.22, '#ffd46b', 0, 1.42, -0.86, { r: 0.08 }); g.cyl(0.19, 0.19, 1.08, ['#ffd9a0', '#9fd4ea', '#ffb096'][k % 3], 0, 2.32, -0.6, { rz: Math.PI / 2, n: 10 }); for (const s of [-1, 1]) { g.rbox(0.13, 0.8, 0.07, r, s * 0.3, 1.72, 0.31, { r: 0.03 }); g.bar([s * 0.86, 0.02, 0.8], [s * 0.74, 1.35, 0.26], 0.045, '#5b5e6d'); g.cyl(0.09, 0.09, 0.03, '#33283a', s * 0.86, 0.14, 0.77, { n: 8 }); } g.cyl(0.13, 0.13, 0.4, '#7fd0e0', 0.56, 1.5, -0.6, { n: 8 });
    if (k === 1) { g.sph(0.62, '#4a78c9', 0, 2.92, -0.04, { sy: 0.78, n: 14, n2: 10 }); g.rbox(1.12, 0.2, 1.1, '#fff8ea', 0, 2.98, 0, { r: 0.1 }); g.sph(0.18, '#fff8ea', 0, 3.48, -0.04, { n: 8, n2: 6 }); }
    else if (k === 3) { g.sph(0.62, '#fff8ea', 0, 2.9, -0.04, { sy: 0.8, n: 14, n2: 10 }); g.rbox(0.8, 0.08, 0.55, '#fff8ea', 0, 2.98, 0.62, { r: 0.04 }); }
    else { g.cyl(0.86, 0.86, 0.08, '#b98455', 0, 3.02, -0.03, { n: 18 }); g.cyl(0.42, 0.56, 0.42, '#b98455', 0, 3.23, -0.03, { n: 14 }); g.cyl(0.57, 0.57, 0.1, '#7a3f34', 0, 3.1, -0.03, { n: 14 }); }
  });
  const sonnenschirm = (g, x, y, z, a, b, o = {}) => { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, 0, o.rz || 0)).setPosition(x, y, z); g.cyl(0.05, 0.05, 2.9, '#fff8ea', 0, 0.6, 0, { n: 6, m: M }); for (let i = 0; i < 8; i++) { const t = new THREE.ConeGeometry(1.35, 0.62, 2, 1, false, (i / 8) * 6.283, 6.283 / 8); g.add(t, i % 2 ? a : b, 0, 2.05, 0, { m: M }); } };
  // Badegäste mit Sonnenschirm, Schwimmring, Strandkorb voller Badesachen, Surfbrett oder Badetuch und Ball
  DD.makeBadegast = (i) => fertig('b' + (i % 5), (g) => {
    const k = i % 5, T = typ[(k * 2 + 1) % 5], c = ['#ff6a5a', '#2fb4c4', '#ffc928', '#a66fdc', '#ff97c5'][k], frau = T.frisur > 0; mensch(g, { ...T, shirt: frau ? c : T.h, hose: c, schuh: ['#ffc928', '#ff97c5', '#2f7fd0', '#ff7d5c', '#35c9c3'][k], brille: k === 0 || k === 3, wink: k === 0 ? 1 : 0 });
    if (frau) for (const s of [-1, 1]) g.sph(0.09, '#fff8ea', s * 0.25, 1.7, 0.29, { n: 7, n2: 5 }); else g.rbox(0.5, 0.09, 0.08, '#fff8ea', 0, 1.22, 0.28, { r: 0.03 });
    if (k === 0) sonnenschirm(g, 0.92, 1.9, 0.05, '#ff6a5a', '#fffaf0', { rz: -0.12 });
    if (k === 1) { for (let q = 0; q < 12; q++) { const a = (q / 12) * 6.283; g.sph(0.25, q % 2 ? '#ffffff' : '#ff6a5a', Math.cos(a) * 0.8, 1.2, Math.sin(a) * 0.7, { n: 8, n2: 6 }); } }
    if (k === 2) { g.rbox(0.62, 0.55, 0.85, '#d2a06a', 0.88, 0.92, 0.2, { r: 0.12 }); g.rbox(0.66, 0.1, 0.89, '#a87443', 0.88, 1.17, 0.2, { r: 0.04 }); g.rbox(0.4, 0.3, 0.6, '#35c9c3', 0.88, 1.28, 0.2, { r: 0.12 }); g.cyl(0.1, 0.1, 0.6, '#ffd46b', 0.8, 1.45, 0, { rx: 0.3, n: 8 }); g.cyl(0.92, 0.92, 0.07, '#ffe9b0', 0, 3.02, -0.03, { n: 18 }); g.sph(0.52, '#ffe9b0', 0, 3.06, -0.03, { sy: 0.8 }); g.cyl(0.55, 0.55, 0.1, c, 0, 3.12, -0.03, { n: 14 }); }
    if (k === 3) { g.rbox(0.56, 3.1, 0.13, '#ffd46b', 0.98, 1.95, 0.05, { r: 0.06 }); g.rbox(0.13, 3, 0.15, '#ff6a5a', 0.98, 1.95, 0.05, { r: 0.05 }); }
    if (k === 4) { g.rbox(1.05, 0.2, 0.75, '#ffffff', 0, 2.08, -0.05, { r: 0.09 }); for (const s of [-1, 1]) for (const y of [1.85, 1.5]) g.rbox(0.28, 0.2, 0.12, y > 1.7 ? '#35c9c3' : '#ffffff', s * 0.33, y, 0.33, { r: 0.04 }); g.sph(0.42, '#ffffff', -0.98, 1.15, 0.3, { n: 12, n2: 9 }); for (let q = 0; q < 3; q++) g.sph(0.425, ['#ff6a5a', '#ffc928', '#2f7fd0'][q], -0.98 + Math.cos(q * 2.09) * 0.05, 1.15, 0.3 + Math.sin(q * 2.09) * 0.05, { sx: 0.96, sy: 0.7, n: 12, n2: 9 }); }
  });
  // Strandkorb mit gestreiftem Polster und Haube
  DD.strandkorb = (i) => fertig('k' + (i % 4), (g) => { const c = ['#2f7fd0', '#ff6a5a', '#2fb4c4', '#ffc928'][i % 4], H = '#e6cfa4'; g.rbox(3, 1, 1.9, '#d2a872', 0, 0.55, 0, { r: 0.15 }); for (let k = 0; k < 6; k++) { const f = k % 2 ? '#fffaf0' : c; g.rbox(0.46, 0.22, 1.5, f, -1.15 + k * 0.46, 1.12, 0.12, { r: 0.08 }); g.rbox(0.46, 1.9, 0.22, f, -1.15 + k * 0.46, 2, -0.72, { rx: -0.1, r: 0.08 }); } for (const s of [-1, 1]) { g.rbox(0.2, 2.6, 1.9, H, s * 1.5, 2.1, -0.15, { r: 0.09 }); g.rbox(0.36, 0.16, 1.4, '#a87443', s * 1.5, 1.6, 0.6, { r: 0.05 }); } g.rbox(3.2, 0.24, 2, H, 0, 3.4, -0.2, { rx: 0.12, r: 0.1 }); g.rbox(3.2, 2.9, 0.2, H, 0, 2, -1.02, { r: 0.09 }); for (let k = 0; k < 6; k++) g.rbox(0.5, 0.42, 0.08, k % 2 ? '#fffaf0' : c, -1.33 + k * 0.53, 3.12, 0.82, { r: 0.03 }); });
  // Arbeiter mit Leuchtweste und Helm
  DD.makeArbeiter = (i) => DD.sc.id === 'mond' ? DD.makeAstronaut(i, true) : DD.sc.id === 'einhorn' ? DD.makeWichtel(i, true) : fertig('a' + (i % 3), (g) => { mensch(g, { ...typ[[0, 3, 1][i % 3]], shirt: '#ff8a2a', arm: '#ff8a2a', hose: '#3f5a86', lang: 1, schuh: '#6b4a3a', wink: i % 3 === 0 ? 1 : 0 }); for (const x of [-0.27, 0.27]) g.rbox(0.13, 0.94, 0.64, '#fff7a8', x, 1.62, 0, { r: 0.04 }); g.rbox(1.02, 0.13, 0.64, '#fff7a8', 0, 1.45, 0, { r: 0.04 }); g.sph(0.66, '#ffd21f', 0, 2.9, -0.03, { sy: 0.8, n: 16, n2: 10 }); g.cyl(0.78, 0.78, 0.08, '#ffd21f', 0, 2.96, 0.06, { n: 18 }); if (i % 3 === 1) { g.bar([0.72, 0.05, 0.5], [0.5, 2, 0.35], 0.06, '#b98455'); g.rbox(0.46, 0.5, 0.1, '#9da6b4', 0.76, 0.2, 0.55, { r: 0.05 }); } });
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
  ware.mond = () => DD.mondWare(); ware.einhorn = () => DD.einhornWare(); const wc = {}; DD.ware = (id) => (ware[id] ? (wc[id] ||= ware[id]()) : null);
}
