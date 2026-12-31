// Landschaften der neuen Szenen: Schweizer Schneeberge und Strand. Die Wüste steht in world.js.
DD.orte = {};
{
  const Geo = DD.Geo, W = DD.world, S = W.S, TZ = -116, sm = DD.smooth, C = (h) => new THREE.Color(h), quer = [620, 730, 840];
  const frei = (x, z, d) => { const n = W.near(x, z); return !(n && n.d < d) && Math.abs(x - 1200) > 9 && !W.becken.some((b) => Math.hypot(b.x - x, b.z - z) < b.r + 5); };
  const drehM = (x, y, z, ry, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
  const rund = (c, c2) => { const g = new Geo(); g.cyl(0.3, 0.42, 2.6, '#9a6f52', 0, 1.3, 0, { n: 7 }); g.sph(2.1, c, 0, 4.1, 0, { n: 10, n2: 8 }); g.sph(1.4, c2, 1.2, 3.4, 0.6, { n: 8, n2: 6 }); g.sph(1.3, c, -1.1, 3.3, -0.5, { n: 8, n2: 6 }); return g.build(); };
  const tafel = (root, text, w, h, bg, fg, x, y, z, ry) => { const s = DD.sign(text, w, h, bg, fg); s.position.set(x, y, z); s.rotation.y = ry; root.add(s); return s; };

  /* ==================== Schneeberge ==================== */
  {
    const gr = C('#93cf5e'), gr2 = C('#79b94e'), blu = C('#c4dc62'), fe = C('#a5a3a8'), sn = C('#fbfdff'), p1 = C('#b9bac4'), p2 = C('#d8d9de'), kies = C('#d9d2c4');
    // Holzchalet auf Steinsockel, Giebel zeigt nach +x
    const chalet = (g, m, w, d, o) => {
      const { holz, dach, laden } = o, e = { m }, h1 = o.h1 ?? 2.9, h2 = o.h2 ?? 3.2, H = h1 + h2, dh = w * 0.3, x = d / 2;
      g.box(d, h1, w, '#fbf6ea', 0, h1 / 2, 0, e); g.side([[-w / 2, h1], [w / 2, h1], [w / 2, H], [0, H + dh], [-w / 2, H]], d + 0.3, holz, 0, e);
      for (const s of [-1, 1]) g.side([[s * (w / 2 + 1.3), H - 0.62], [0, H + dh + 0.25], [0, H + dh + 0.75], [s * (w / 2 + 1.3), H - 0.12]], d + 3.2, dach, 0, e);
      const n = Math.max(2, Math.round(w / 3.2)); for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * (w / n); g.box(0.24, 1.5, 1.2, '#fff8ea', x + 0.14, h1 + 1.7, z, e); g.box(0.3, 1.2, 0.9, '#a9d6e8', x + 0.16, h1 + 1.7, z, e); for (const s of [-1, 1]) g.box(0.22, 1.5, 0.42, laden, x + 0.2, h1 + 1.7, z + s * 0.86, e); g.box(0.5, 0.34, 1.7, '#7a4b33', x + 0.4, h1 + 0.72, z, e); for (let k = 0; k < 4; k++) g.sph(0.24, k % 2 ? '#ff5a6a' : '#ff8fae', x + 0.45, h1 + 1.0, z - 0.6 + k * 0.4, { ...e, n: 6, n2: 5 }); }
      g.box(0.3, 1.1, 1.0, '#fff8ea', x + 0.16, H + dh * 0.42, 0, e); g.box(0.34, 0.8, 0.7, '#a9d6e8', x + 0.18, H + dh * 0.42, 0, e);
      g.box(0.3, 2.3, 1.3, '#7a4b33', x + 0.05, 1.15, o.tuer ?? 0, e); if (o.laden2) for (const s of [-1, 1]) g.box(0.3, 1.7, w * 0.27, '#bfe6ee', x + 0.06, 1.5, s * w * 0.3, e);
      for (const s of [-1, 1]) for (const q of [-0.25, 0.25]) { g.box(1.1, 1.1, 0.2, '#fff8ea', q * d, h1 + 1.6, s * (w / 2 + 0.02), e); g.box(0.8, 0.8, 0.26, '#a9d6e8', q * d, h1 + 1.6, s * (w / 2 + 0.02), e); }
      g.box(0.9, 2, 0.9, '#c9c5bf', -d * 0.2, H + dh, w * 0.2, e); if (o.schnee) for (const s of [-1, 1]) g.side([[s * (w / 2 + 1.35), H - 0.1], [0, H + dh + 0.78], [0, H + dh + 1.05], [s * (w / 2 + 1.35), H + 0.16]], d + 3.3, '#ffffff', 0, e);
    };
    const holz = ['#8d5a3c', '#a56d45', '#77492f', '#b57d50'], dach = ['#6d5a5a', '#8b5348', '#5f6b7c', '#7a6455'], laden = ['#4d8f5f', '#c94a3f', '#4a78a9', '#4d8f5f'];
    const fahne = (g, x, y, z) => { g.cyl(0.08, 0.1, 8, '#fff8ea', x, y + 4, z, { n: 6 }); g.box(2.2, 2.2, 0.08, '#e2382f', x + 1.15, y + 6.7, z); g.box(1.4, 0.44, 0.12, '#ffffff', x + 1.15, y + 6.7, z); g.box(0.44, 1.4, 0.12, '#ffffff', x + 1.15, y + 6.7, z); };
    let kabinen = [];
    DD.orte.alpen = {
      fels: '#a9a7ae',
      hoehe(x, z, n, town) {
        const d = Math.abs(z - TZ), v = sm(62, 330, d + n * 70 - 35) * 135 * sm(120, 300, x); let h = (n - 0.42) * 20 + v + (d > 90 ? (DD.noise(x * 0.03, z * 0.03) - 0.5) * 16 * sm(90, 160, d) : 0);
        if (town > 0) h = DD.lerp(h, sm(84, 260, d + n * 30 - 10) * 100 + (d > 90 ? (n - 0.4) * 16 : 0), town); return h;
      },
      farbe(c, x, y, z, n, pit, town, r) {
        c.copy(gr).lerp(gr2, sm(0.42, 0.6, n)).lerp(blu, sm(0.62, 0.72, DD.fbm(x * 0.05 + 9, z * 0.05)) * 0.7); c.lerp(fe, sm(72, 88, y + n * 26)); c.lerp(sn, sm(98, 108, y + n * 22));
        if (pit > 0) { const q = p1.clone().lerp(p2, sm(-10, 45, y + n * 20)); if (r < 50) q.lerp(kies, 0.7); q.lerp(sn, sm(58, 70, y + n * 12)); c.lerp(q, pit); }
        if (town > 0.3 && Math.abs(z - TZ) < 16) c.lerp(kies, 0.6); if (x > 1380 && x < 1620 && Math.abs(z + 105) < 70) c.lerp(kies, 0.85);
        return Math.max(pit * (r > 48 ? 1 : 0), y > 38 ? 1 : 0);
      },
      bauen(root) {
        const H = W.hilf, R = DD.rng(41), L = { p1: [], p2: [], ru: [], he: [], bl: [], bl2: [], fe: [] }, g = new Geo();
        for (let i = 0; i < 1700; i++) {
          const s = S.rim + 10 + R() * (W.len - S.rim - 10), side = R() < 0.5 ? -1 : 1, w = W.at(s), d = 25 + Math.pow(R(), 1.4) * 250, x = w.x - w.tz * d * side, z = w.z + w.tx * d * side, zn = W.zone(x, z);
          if (zn.town > 0.12 || zn.r < 175 || !frei(x, z, 23.5) || (x > 1385 && Math.abs(z + 105) < 75)) continue; const y = W.height(x, z) - 0.2, q = R(), wald = sm(14, 40, y); if (y > 92) continue;
          if (q < 0.2 + wald * 0.45) L[i % 2 ? 'p1' : 'p2'].push([x, y, z, 0.95 + R() * 1.1, R() * 6]); else if (q < 0.33 + wald * 0.45) L.ru.push([x, y, z, 0.75 + R() * 0.6, R() * 6]); else if (q < 0.4 + wald * 0.5) L.he.push([x, y, z, 1 + R() * 0.7, R() * 6]); else if (q < 0.9) L[i % 3 ? 'bl' : 'bl2'].push([x, y, z, 0.6 + R() * 0.7, R() * 6]); else L.fe.push([x, y, z, 0.5 + R() * 1.3, R() * 6]);
        }
        for (let i = 0; i < 1500; i++) { const x = 480 + R() * 520, side = R() < 0.5 ? -1 : 1, d = 92 + Math.pow(R(), 1.3) * 170, z = TZ + d * side; if (W.zone(x, z).town < 0.3 || (quer.some((c) => Math.abs(c - x) < 11) && d < 135)) continue; const y = W.height(x, z); if (y > 84) continue; (R() < 0.75 ? (i % 2 ? L.p1 : L.p2) : i % 3 ? L.ru : L.he).push([x, y - 0.3, z, 0.9 + R() * 0.9, R() * 6]); }
        for (let i = 0; i < 300; i++) { const a = R() * 6.283, r = 40 + R() * 200, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!frei(x, z, 11.5) || (r < 47 && z > -8)) continue; L.fe.push([x, W.height(x, z) - 0.1, z, 0.4 + R() * 1.3, R() * 6]); }
        for (let s = 96; s < S.rim + 20; s += 3.2) for (const o of [-1, 1]) { const p = W.at(s, o * 11.3); L.fe.push([p.x, p.y - 0.35, p.z, 1.15 + R() * 0.35, R() * 6]); }
        H.inst(root, H.pine('#3f8a5c', '#4d9a68'), L.p1, false); H.inst(root, H.pine('#357a57', '#458c62'), L.p2, false); H.inst(root, rund('#6fb84f', '#88cc62'), L.ru, false); H.inst(root, rund('#f39a3e', '#ffc04f'), L.he, false);
        const bl = (a, b) => { const q = new Geo(); for (let i = 0; i < 9; i++) { const u = i * 2.4, d = 0.3 + (i % 3) * 0.5; q.cyl(0.04, 0.05, 0.7, '#6fae4c', Math.cos(u) * d, 0.35, Math.sin(u) * d, { n: 4 }); q.sph(0.17, i % 2 ? a : b, Math.cos(u) * d, 0.75, Math.sin(u) * d, { n: 6, n2: 4 }); } return q.build(); };
        H.inst(root, bl('#ffdf3d', '#ffffff'), L.bl, false); H.inst(root, bl('#7a9cf0', '#ff8fc0'), L.bl2, false);
        const rk = new Geo(); rk.add(DD.rock(4), '#a4a5b0', 0, 0.35, 0); rk.add(DD.rock(9), '#c3c4cc', 0.9, 0.2, 0.3, { s: 0.6 }); H.inst(root, rk.build(), L.fe);
        // Kristalladern im Steinbruch
        for (let i = 0; i < 46; i++) { const a = R() * 6.283, r = i < 14 ? 40 + R() * 6 : 60 + R() * 130, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!frei(x, z, 13) || (r < 47 && (z > -8 && x > -45 && x < 12))) continue; DD.kristall(g, x, W.height(x, z) - 0.3, z, 0.9 + R() * 1.5, i); }
        // Weidezaun entlang der Bergstrasse
        for (const [a, b] of [[S.rim + 60, S.townA - 60], [S.townB + 60, S.rail - 45], [S.rail + 45, S.dump - 80]]) for (const o of [-22, 22]) { let v = null; for (let s = a; s < b; s += 6) { const p = W.at(s, o), n = W.near(p.x, p.z), y = W.height(p.x, p.z); if ((n && n.d < 20.5) || !frei(p.x, p.z, 20) || Math.abs(s - S.cows) < 16 || DD.traffic.wege().some((q) => Math.abs(q - s) < 9)) { v = null; continue; } g.box(0.26, 1.7, 0.26, '#a87a52', p.x, y + 0.75, p.z); if (v) for (const h of [0.7, 1.3]) g.bar([v[0], v[1] + h, v[2]], [p.x, y + h, p.z], 0.07, '#c2966a'); v = [p.x, y, p.z]; } }
        // Einzelne Chalets und Heuballen auf den Matten
        for (let i = 0; i < 30; i++) { const s = S.rim + 60 + (i / 30) * (W.len - S.rim - 170), side = i % 2 ? 1 : -1, d = 44 + R() * 75, w = W.at(s), x = w.x - w.tz * d * side, z = w.z + w.tx * d * side; if (W.zone(x, z).town > 0.05 || Math.hypot(x, z) < 320 && x < 180 || !frei(x, z, 34) || Math.abs(x - 1200) < 26 || (x > 1370 && z > -170)) continue; let y = 1e9; for (const [a, b] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) y = Math.min(y, W.height(x + a, z + b)); const k = i % 4; chalet(g, drehM(x, y - 0.6, z, side > 0 ? Math.PI / 2 : -Math.PI / 2), 9 + R() * 3, 9, { holz: holz[k], dach: dach[(i * 3) % 4], laden: laden[k], h1: 3.4, h2: 2.4 }); for (let q = 0; q < 3; q++) { const hx = x + 11 + q * 3.2, hz = z + R() * 4; if (frei(hx, hz, 24)) g.cyl(1.2, 1.2, 1.7, '#f0d27a', hx, W.height(hx, hz) + 1, hz, { rz: 1.57, ry: R() }); } }
        // Gelbe Wegweiser am Wanderweg
        for (const s of DD.traffic.wege()) { const p0 = W.at(s); for (const o of [-1, 1]) { const p = W.at(s + 3.4, o * 11.5), y = W.ground(p.x, p.z); g.cyl(0.13, 0.13, 4.2, '#8d8aa0', p.x, y + 2.1, p.z, { n: 7 }); for (const [h, r] of [[3.9, 0], [3.2, 0.5]]) g.rbox(2.3, 0.55, 0.14, '#ffd21f', p.x, y + h, p.z, { ry: p0.h + Math.PI / 2 + r, r: 0.05 }); } H.ribbon(g, s - 1.6, s + 1.6, -26, -9.2, '#d8c39a', 0.05); H.ribbon(g, s - 1.6, s + 1.6, 9.2, 26, '#d8c39a', 0.05); for (let i = -4; i < 4; i++) H.ribbon(g, s - 1.6, s + 1.6, i * 2.2 + 0.4, i * 2.2 + 1.6, '#ffd84a', 0.12); }
        // Dorf Edelbach
        const namen = ['BÄCKEREI', 'KÄSEREI', 'HOTEL ALPENBLICK', 'POST', 'DORFLADEN', 'SCHOGGI', 'FONDUE', 'METZGEREI', 'SCHULE', 'BERGFÜHRER', 'UHREN', 'BLUMEN', 'SENNEREI', 'SPORT', 'GASTHOF', 'APOTHEKE', 'BIBLIOTHEK', 'HOLZWAREN', 'MUSIKHAUS', 'KRISTALLE'], gx = W.at(S.gas).x; let ni = 0;
        for (const side of [-1, 1]) for (let x = 574; x < 900; ) { const w = 11.5 + R() * 3, xc = x + w / 2; if (quer.some((c) => Math.abs(xc - c) < 11 + w / 2) || (side > 0 && Math.abs(xc - gx) < 30 + w / 2)) { x += 1.5; continue; } const k = ni % 4, h1 = 3.9, zf = TZ + side * 15.6; chalet(g, drehM(xc, 0, zf + side * 6.5, side > 0 ? Math.PI / 2 : -Math.PI / 2), w, 13, { holz: holz[k], dach: dach[(ni * 3) % 4], laden: laden[(ni * 3 + 1) % 4], h1, h2: 3 + (ni % 3) * 0.7, laden2: 1 }); tafel(root, namen[ni % 20], Math.min(w * 0.72, 8.5), 1.1, ['#5a3826', '#2f5f4a', '#8b2f2a', '#3c5478'][k], '#fff5d8', xc, h1 - 0.35, zf - side * 0.35, side > 0 ? Math.PI : 0); ni++; x += w + 3.2; }
        const bm = []; for (const side of [-1, 1]) for (const dz of [48, 70]) for (let x = 570; x < 905; x += 17 + R() * 5) { if (quer.some((c) => Math.abs(x - c) < 15) || (side > 0 && Math.abs(x - gx) < 38 && dz < 60) || (side < 0 && Math.abs(x - 700) < 17 && dz > 60)) continue; const k = Math.floor(R() * 4); chalet(g, drehM(x, 0, TZ + side * dz, side > 0 ? Math.PI / 2 : -Math.PI / 2), 8.5 + R() * 2.5, 9, { holz: holz[k], dach: dach[(k + 2) % 4], laden: laden[(k + 1) % 4], h1: 2.6, h2: 2.6 }); bm.push([x + 9, 0, TZ + side * (dz - 4 + R() * 8), 0.7 + R() * 0.4, R() * 6]); }
        H.inst(root, rund('#7cc257', '#96d46e'), bm);
        for (const side of [-1, 1]) for (let x = 575; x < 900; x += 22) if (!quer.some((c) => Math.abs(x - c) < 15) && !(side > 0 && Math.abs(x - gx) < 30)) { const z = TZ + side * 10.5; g.cyl(0.1, 0.14, 5.4, '#4d5560', x, 2.7, z, { n: 7 }); g.rbox(0.6, 0.8, 0.6, '#fff3c0', x, 5.7, z, { r: 0.12 }); g.cyl(0.05, 0.55, 0.4, '#4d5560', x, 6.3, z, { n: 6 }); g.rbox(2.2, 0.7, 0.8, '#8a5d42', x + 7, 0.5, TZ + side * 12.4, { r: 0.1 }); for (let i = 0; i < 6; i++) g.sph(0.32, ['#ff5a6a', '#ffd21f', '#ffffff'][i % 3], x + 6.1 + i * 0.36, 1.0, TZ + side * 12.4, { n: 6, n2: 5 }); }
        for (const x of [592, 676, 706, 806, 884]) fahne(g, x, 0, TZ - 12.6); fahne(g, 662, 0, TZ + 12.6);
        { const x = 700, z = TZ - 78; g.box(11, 8, 18, '#fffaf0', x, 4, z); g.side([[-6.5, 8], [0, 14], [6.5, 8]], 19, '#7a5348', 0, { m: drehM(x, 0, z, Math.PI / 2) }); g.box(5, 17, 5, '#fffaf0', x, 8.5, z + 11); g.cyl(0, 3.9, 14, '#b5483f', x, 24, z + 11, { n: 4, ry: Math.PI / 4 }); g.sph(0.45, '#ffd21f', x, 31.3, z + 11); for (const [a, b, r] of [[0, 2.6, 0], [2.6, 0, 1.57], [-2.6, 0, 1.57]]) { g.cyl(1.5, 1.5, 0.2, '#3c5478', x + a, 13.6, z + 11 + b, { rx: a ? 0 : 1.57, rz: a ? 1.57 : 0, n: 20 }); g.box(a ? 0.3 : 0.2, 1.2, a ? 0.2 : 0.3, '#ffd21f', x + a * 1.03, 14, z + 11 + b * 1.03); } } // Dorfkirche
        { const x = 676, z = TZ + 27; g.cyl(3.4, 3.6, 1.2, '#c9c5bf', x, 0.6, z, { n: 8 }); g.cyl(3, 3, 0.2, '#6cc6f6', x, 1.2, z, { n: 8 }); g.cyl(0.4, 0.5, 4, '#c9c5bf', x, 2, z, { n: 8 }); g.sph(0.7, '#ffd21f', x, 4.3, z); }
        // Kristallwerk: Schaukristalle und Kristallsäulen auf dem Dach
        const dx = W.at(S.dump).x; for (const [x, y, z, s] of [[-13, 13.5, -66, 3.4], [15, 13.5, -66, 2.8], [1, 18, -58, 4.2], [-24, 0, -80, 3], [48, 0, -98, 3], [30, 0, -48, 4]]) DD.kristall(g, dx + x, y, z, s, Math.abs(x)); for (let i = 0; i < 5; i++) { g.rbox(3, 1.4, 3, '#c98f5c', dx - 32 + i * 3.8, 0.8, -88, { r: 0.1 }); DD.kristall(g, dx - 32 + i * 3.8, 1.3, -88, 0.8, i); }
        // Luftseilbahn quer übers Tal
        { const a = [430, W.height(430, -270) + 24, -270], b = [470, W.height(470, 60) + 24, 60]; for (const q of [a, b]) { g.box(1.6, 26, 1.6, '#8d8aa0', q[0], q[1] - 13, q[2]); g.box(5, 0.7, 1.4, '#6d6f80', q[0], q[1], q[2]); } for (const o of [-1.8, 1.8]) g.bar([a[0] + o, a[1], a[2]], [b[0] + o, b[1], b[2]], 0.09, '#4d5560');
          const kg = new Geo(); kg.rbox(2.6, 2.4, 3.2, '#e2382f', 0, -3.4, 0, { r: 0.35 }); kg.rbox(2.7, 1.0, 2.7, '#cfeaf5', 0, -3.1, 0, { r: 0.2 }); kg.bar([0, -2.2, 0], [0, 0, 0], 0.1, '#4d5560'); kabinen = [-1, 1].map((o) => { const m = kg.mesh({ ol: 'small' }); root.add(m); return { m, o }; }); let t = 0; W.tick = (dt) => { t += dt * 0.035; const u = (1 - Math.cos(t * 3.14)) / 2; for (const k of kabinen) { const v = k.o > 0 ? u : 1 - u; k.m.position.set(DD.lerp(a[0], b[0], v) + k.o * 1.8, DD.lerp(a[1], b[1], v), DD.lerp(a[2], b[2], v)); } }; }
        root.add(g.mesh());
        // Gipfelkranz: grüner Fuss, grauer Fels, Schnee
        const f = new Geo(), berg = H.berg(f), gipfel = (x, z, r, h) => berg(x, z, h, [[r * 1.25, 0], [r * 0.95, 0.2], [r * 0.7, 0.4], [r * 0.5, 0.58], [r * 0.27, 0.8], [r * 0.1, 0.94], [0.1, 1]], ['#6da35c', '#7f9a86', '#98a2b5', '#dfe9f5', '#ffffff', '#ffffff'], 15, 0.8);
        for (let i = 0; i < 30; i++) { const x = -350 + i * 80; gipfel(x, -560 - (i % 3) * 110, 170 + R() * 70, 230 + R() * 170); gipfel(x + 40, 500 + (i % 3) * 110, 170 + R() * 70, 220 + R() * 160); }
        for (let i = 0; i < 9; i++) { const a = 2.2 + i * 0.24; gipfel(Math.cos(a) * 600, Math.sin(a) * 600, 170 + R() * 60, 230 + R() * 120); gipfel(1950 + (i % 3) * 110, -560 + i * 120, 170, 230 + R() * 150); }
        gipfel(700, -640, 300, 520); gipfel(1240, -660, 280, 480); gipfel(330, -680, 270, 470);
        // Felswände mit Wasserfall
        const wand = (x, z, r, h, seite) => { berg(x, z, h, [[r * 1.25, 0], [r * 1.05, 0.12], [r, 0.9], [r * 0.9, 1], [0.1, 1.02]], ['#7f9a6a', '#b8b1a8', '#cfc8bd', '#7fbf58'], 16, 0.12); for (const [w, c, o] of [[9, '#bfe6f7', 0], [5, '#ffffff', 0.7]]) f.box(w, h * 0.96, 1.2, c, x, h * 0.46, z + seite * (r * 1.06 + o)); f.sph(9, '#ffffff', x, h * 0.05 + 2, z + seite * r * 1.12, { sy: 0.5 }); };
        wand(365, -400, 85, 170, 1); wand(1090, 285, 80, 165, -1); wand(1010, -400, 85, 175, 1);
        root.add(f.mesh({ cast: false, receive: false }));
      },
    };
  }

  /* ==================== Strand ==================== */
  {
    const sa = C('#fdf0d0'), sa2 = C('#f5e0b2'), nass = C('#e6cf9f'), gr = C('#8fd07a'), gr2 = C('#6fbb68'), salz = C('#f7f3ee'), kies = C('#f1e6cd'), SEE = -0.5;
    const ufer = (x, z) => DD.lerp(178, 16, sm(110, 300, x)) + (DD.noise(x * 0.012, 4) - 0.5) * 34 * (1 - sm(1340, 1400, x) * 0.7);
    const palme = (v) => { const g = new Geo(), p = []; for (let i = 0; i <= 5; i++) p.push([Math.pow(i / 5, 1.7) * (v ? 3.6 : 1.8), i * 1.75, 0]); for (let i = 0; i < 5; i++) { g.bar(p[i], p[i + 1], 0.42 - i * 0.045, i % 2 ? '#a87f5a' : '#b98f68'); } const [tx, ty] = p[5]; for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + v, c = k % 2 ? '#5fb554' : '#4aa04c'; let x = tx, y = ty, z = 0, el = 0.55; for (let j = 0; j < 4; j++) { const l = 1.25, w = [0.8, 1.15, 0.95, 0.5][j], nx = Math.cos(a) * Math.cos(el) * l, ny = Math.sin(el) * l, nz = Math.sin(a) * Math.cos(el) * l; g.box(l * 1.12, 0.12, w, c, x + nx / 2, y + ny / 2, z + nz / 2, { ry: -a, rz: el }); x += nx; y += ny; z += nz; el -= 0.52; } } for (let i = 0; i < 3; i++) g.sph(0.36, '#8a5d42', tx + Math.cos(i * 2.1) * 0.5, ty - 0.35, Math.sin(i * 2.1) * 0.5, { n: 7, n2: 5 }); return g.build(); };
    const schirm = (a, b) => { const g = new Geo(); g.cyl(0.07, 0.07, 3.4, '#fff8ea', 0, 1.7, 0, { n: 6 }); for (let i = 0; i < 8; i++) { const t = new THREE.ConeGeometry(2.1, 0.95, 2, 1, true, (i / 8) * 6.283, 6.283 / 8); g.add(t, i % 2 ? a : b, 0, 3.4, 0); g.add(t, i % 2 ? a : b, 0, 3.38, 0, { sy: 0.9 }); } g.rbox(1.3, 0.1, 2.7, a, 1.6, 0.12, 0.4, { r: 0.04 }); g.rbox(0.3, 0.12, 2.7, b, 1.6, 0.13, 0.4, { r: 0.04 }); g.rbox(1.1, 0.35, 2.2, '#fff8ea', -1.7, 0.45, 0.2, { r: 0.1 }); g.rbox(1.1, 1.1, 0.3, '#fff8ea', -1.7, 0.95, -0.95, { rx: -0.5, r: 0.1 }); return g.build(); };
    const HOLZ = '#b98a5c';
    DD.orte.strand = {
      plane() { for (const s of [S.devil2, S.devil1, S.devil3, S.devil4]) for (const o of [-1, 1]) { const p = W.at(s, o * 25); W.becken.push({ s, x: p.x, z: p.z, y: p.y + 0.35, r: 10, o }); } },
      hoehe(x, z, n, town) {
        const r = Math.hypot(x, z), t = z - ufer(x, z), d = TZ - z; let h = 1.1 + (n - 0.42) * 6 * (1 - town); if (r < 200) h = DD.lerp(0.95, h, sm(142, 195, r));
        h += sm(town > 0.5 ? 150 : 95, 330, d) * 62 * (0.6 + n * 0.8) * sm(60, 260, x); if (t > -30) h = DD.lerp(h, -8, sm(-22, 75, t)); if (town > 0 && Math.abs(z - TZ) < 95 && t < -10) h = DD.lerp(h, 0, town); return h;
      },
      fern: (x, z) => (z > 200 || x < -420 && z > 60 ? -9 : 2),
      farbe(c, x, y, z, n, pit, town, r) {
        c.copy(sa).lerp(sa2, sm(0.45, 0.65, n)); c.lerp(gr.clone().lerp(gr2, sm(0.4, 0.6, n)), Math.max(sm(5, 13, y + n * 5), sm(62, 100, TZ - z + n * 40) * sm(150, 260, x), town * sm(18, 26, Math.abs(z - TZ)) * (z < TZ + 95 ? 0.85 : 0))); if (r < 150) c.lerp(salz, 0.55); c.lerp(nass, sm(0.35, -0.1, y)); if (y < -1.5) c.set('#d9e6c0');
        if (x > 1380 && x < 1620 && Math.abs(z + 105) < 70) c.lerp(kies, 0.8); return 0;
      },
      bauen(root) {
        const H = W.hilf, R = DD.rng(63), g = new Geo(), L = { a: [], b: [], bu: [], bu2: [], fe: [], sc: [[], [], [], []], ko: [] };
        // Meer mit Tiefenfarben und wandernder Schaumlinie
        { const xs = [-2800, -1600, -900], zs = [-700, -300]; for (let x = -600; x < 1720; x += 9) xs.push(x); xs.push(1900, 2300, 3200, 4500); for (let z = -40; z < 330; z += 5) zs.push(z); zs.push(400, 600, 1000, 1800, 3000); const nx = xs.length, p = [], tf = [], ix = []; zs.forEach((z, j) => xs.forEach((x, i) => { p.push(x, SEE, z); const far = x < -400 || x > 1700 || z < -500 || z > 450; tf.push(far ? (z > 200 || x < -400 ? 9 : -3) : SEE - W.height(x, z)); if (i < nx - 1 && j < zs.length - 1) { const k = j * nx + i; ix.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1); } }));
          const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('tiefe', new THREE.Float32BufferAttribute(tf, 1)); q.setIndex(ix); q.computeVertexNormals(); const u = { zeit: { value: 0 } }, m = new THREE.MeshLambertMaterial({ color: '#ffffff' });
          m.onBeforeCompile = (s) => { s.uniforms.zeit = u.zeit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tiefe; varying float vT; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = tiefe; vP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float zeit; varying float vT; varying vec3 vP;').replace('#include <color_fragment>', `#include <color_fragment>
            float w = sin(vP.x*.09+zeit*.7)*.18 + sin(vP.x*.031-zeit*.5)*.22, d = vT + w + sin(zeit*.8)*.12;
            vec3 k = mix(vec3(.62,.95,.88), vec3(.24,.83,.83), step(1.3,d)); k = mix(k, vec3(.10,.66,.82), step(3.2,d)); k = mix(k, vec3(.05,.47,.74), step(6.8,d));
            float f = step(d,.42) + step(abs(d-1.0-.25*sin(zeit*.8)),.1)*.8; float g2 = step(.965, sin(vP.z*.33+sin(vP.x*.045)*2.2+zeit*.6)*sin(vP.x*.06+vP.z*.02)); f = max(f, g2*.45*step(1.3,d));
            diffuseColor.rgb = mix(k, vec3(1.), clamp(f,0.,1.));`); };
          m.customProgramCacheKey = () => 'meer'; const mesh = new THREE.Mesh(q, m); mesh.receiveShadow = false; root.add(mesh); W.tick = (dt) => { u.zeit.value += dt; }; }
        // Salzgärten rund um die Saline
        const pf = ['#bfe9e4', '#f9d3d6', '#fdfdfd', '#a9e0ea'];
        for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = i * 21 + 6, z = j * 21, r = Math.hypot(x, z); if (r < 55 || r > 172 || !frei(x, z, 24.5) || z > ufer(x, z) - 26) continue; const k = (i * 3 + j * 5 + 64) % 4, y = 1.15; g.box(19.4, 0.7, 19.4, '#c9a77a', x, y - 0.2, z); g.box(18, 0.72, 18, pf[k], x, y - 0.14, z); if (k !== 1) for (let q = 0; q < 6; q++) L.ko.push([x - 5.6 + (q % 3) * 5.6, y + 0.2, z - 4 + Math.floor(q / 3) * 8, 0.85 + R() * 0.35, R() * 6]); }
        const kg = new Geo(); kg.cyl(0.25, 2.1, 2.5, '#ffffff', 0, 1.2, 0, { n: 14 }); kg.cyl(1.6, 2.4, 0.6, '#eaf1f5', 0, 0.25, 0, { n: 14 }); H.inst(root, kg.build(), L.ko);
        // Hohe Salzberge hinter dem Ladeplatz
        for (const [x, z, r, h] of [[14, 34, 11, 11], [2, 38, 13, 14], [-12, 41, 12, 13], [26, 26, 9, 8.5], [33, 14, 8, 7]]) { g.cyl(0.8, r, h, '#fbfcfd', x, h / 2 + 0.6, z, { n: 18 }); g.cyl(r * 0.75, r * 1.08, h * 0.22, '#e8eef2', x, h * 0.11 + 0.5, z, { n: 18 }); }
        for (let s = 96; s < S.rim + 20; s += 7) for (const o of [-1, 1]) { const p = W.at(s, o * 11.2), q = W.at(s + 7, o * 11.2); g.cyl(0.22, 0.26, 1.7, HOLZ, p.x, p.y + 0.6, p.z, { n: 7 }); g.sph(0.27, '#fff8ea', p.x, p.y + 1.45, p.z, { n: 7, n2: 5 }); g.bar([p.x, p.y + 1.15, p.z], [q.x, q.y + 1.15, q.z], 0.08, '#fff0c8'); }
        // Palmen, Büsche, Granitfelsen wie auf den Seychellen
        for (let i = 0; i < 1500; i++) {
          const s = S.rim + 10 + R() * (W.len - S.rim - 10), side = R() < 0.62 ? -1 : 1, w = W.at(s), d = 24 + Math.pow(R(), 1.6) * 200, x = w.x - w.tz * d * side, z = w.z + w.tx * d * side; if (W.zone(x, z).town > 0.12 || Math.hypot(x, z) < 205 || !frei(x, z, 23) || (x > 1385 && Math.abs(z + 105) < 75)) continue; const y = W.height(x, z); if (y < 0.5) continue; const q = R();
          if (q < 0.3) L[i % 2 ? 'a' : 'b'].push([x, y - 0.2, z, 0.85 + R() * 0.6, R() * 6]); else if (q < 0.62) L[i % 3 ? 'bu' : 'bu2'].push([x, y - 0.1, z, 0.8 + R() * 1.3, R() * 6]); else if (q < 0.72) L.fe.push([x, y - 0.4, z, 0.8 + R() * 2.6, R() * 6]);
        }
        for (let x = 60; x < 1700; x += 15) { const z = ufer(x, 0) + 14 + R() * 26; if (R() < 0.42 && Math.abs(x - 1200) > 20) for (let k = 0; k < 3; k++) L.fe.push([x + R() * 12, -1.2 - R(), z + R() * 8, 1.6 + R() * 3.4, R() * 6]); }
        for (let x = 235; x < 1360; x += 8.5) { const z = ufer(x, 0) - 14 - R() * 16, y = W.height(x, z); if (Math.abs(x - 1200) < 14 || y < 0.35 || !frei(x, z, 24) || R() < 0.2) continue; L.sc[Math.floor(R() * 4)].push([x, y - 0.05, z, 1.1, R() * 0.8 - 0.4]); if (R() < 0.45) { const m = DD.makeBadegast(Math.floor(R() * 5)); m.position.set(x + 3, y, z + 3); m.rotation.y = R() * 6; m.castShadow = false; root.add(m); } }
        H.inst(root, palme(0), L.a); H.inst(root, palme(1), L.b); H.inst(root, H.bush('#7cc46a', '#96d67c'), L.bu, false); H.inst(root, H.bush('#ff97b5', '#7cc46a'), L.bu2, false); const rk = new Geo(); rk.sph(1, '#cbb294', 0, 0.6, 0, { sx: 1.1, sy: 1.2, sz: 0.9, n: 9, n2: 7 }); rk.sph(0.8, '#b89c80', 0.95, 0.4, 0.3, { sy: 1.1, n: 8, n2: 6 }); rk.sph(0.6, '#dcc7a8', -0.8, 0.3, 0.5, { n: 8, n2: 6 }); H.inst(root, rk.build(), L.fe);
        [['#ff6a5a', '#fffaf0'], ['#2fb4c4', '#fffaf0'], ['#ffc928', '#fffaf0'], ['#ff97c5', '#fffaf0']].forEach((c, i) => H.inst(root, schirm(...c), L.sc[i]));
        // Orca-Becken links und rechts der Strasse
        for (const b of W.becken) { g.cyl(b.r + 0.9, b.r + 1.6, 1.6, '#e8d9bd', b.x, b.y - 0.55, b.z, { n: 28 }); g.cyl(b.r, b.r, 0.2, '#1d8fc6', b.x, b.y + 0.22, b.z, { n: 28 }); g.cyl(b.r * 0.78, b.r * 0.78, 0.2, '#36bcd8', b.x, b.y + 0.25, b.z, { n: 24 }); g.cyl(b.r * 0.42, b.r * 0.42, 0.2, '#7fe3e6', b.x, b.y + 0.28, b.z, { n: 20 }); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283; g.sph(1.25, k % 2 ? '#fffaf0' : '#2f9bd0', b.x + Math.cos(a) * (b.r + 1), b.y + 0.35, b.z + Math.sin(a) * (b.r + 1), { sy: 0.6, n: 9, n2: 7 }); } }
        for (const s of new Set(W.becken.map((b) => b.s))) for (const d of [-1, 1]) { const p = W.at(s - d * 30, d * 11.5), t = tafel(root, 'ORCA\nCROSSING', 3.4, 2.2, '#ffc928', '#2f3350', p.x, p.y + 3.9, p.z, p.h + (d > 0 ? Math.PI : 0)); g.cyl(0.13, 0.13, 3, '#8d8aa0', p.x, p.y + 1.4, p.z, { n: 7 }); t.position.y = p.y + 3.8; }
        // Strandübergang der Badegäste
        for (let i = -4; i < 4; i++) H.ribbon(g, S.cows - 7, S.cows + 7, i * 2.2 + 0.5, i * 2.2 + 1.7, '#fffaf0', 0.1); 
        // Coral Bay: Läden in Pastell, Hotels dahinter
        const namen = ['SURF SHOP', 'ICE CREAM', 'HOTEL CORAL', 'SMOOTHIES', 'BEACH BAR', 'DIVING', 'SHELLS', 'SWIMWEAR', 'FISH & CHIPS', 'AQUARIUM', 'BOATS', 'SUNHATS', 'BAKERY', 'TACOS', 'POST', 'MUSIC', 'KITES', 'JUICE', 'BOOKS', 'MARKET'], col = ['#ffb3a0', '#a8e6e0', '#ffe39a', '#cdb8f2', '#ffc6dd', '#bfe3ff', '#c9efb4', '#fffaf0'], gx = W.at(S.gas).x; let ni = 0;
        for (const side of [-1, 1]) for (let x = 572; x < 900; ) { const w = 11 + R() * 4, xc = x + w / 2; if (quer.some((c) => Math.abs(xc - c) < 9.5 + w / 2) || (side > 0 && Math.abs(xc - gx) < 28 + w / 2)) { x += 1.5; continue; }
          const h = 5.6 + (ni % 3) * 2.2, d = 12, zf = TZ + side * 14.6, zc = zf + side * 6, f = -side, c = col[ni % 8], hell = '#fffaf0'; g.rbox(w, h, d, c, xc, h / 2, zc, { r: 0.4 }); g.rbox(w + 0.8, 0.6, d + 0.8, hell, xc, h + 0.1, zc, { r: 0.25 }); for (const s of [-1, 1]) g.box(w * 0.34, 2.3, 0.3, '#bfe6ee', xc + s * w * 0.28, 1.7, zf + f * 0.05); g.box(1.5, 2.9, 0.3, '#35a4b4', xc, 1.45, zf + f * 0.1);
          if (h > 7) for (let i = -1; i <= 1; i++) { g.box(1.7, 1.9, 0.3, hell, xc + i * w * 0.3, h - 1.8, zf + f * 0.04); g.box(1.3, 1.5, 0.3, '#8fd3ee', xc + i * w * 0.3, h - 1.8, zf + f * 0.12); g.box(2.2, 0.5, 0.9, hell, xc + i * w * 0.3, h - 2.8, zf + f * 0.4); } const aw = ['#ff7d6a', '#2fb4c4', '#ffc928', '#ff97c5'][ni % 4], n = Math.round(w / 1.2); for (let i = 0; i < n; i++) g.box(w / n, 0.16, 2.2, i % 2 ? aw : hell, xc - w / 2 + (i + 0.5) * (w / n), 3.45, zf + f * 1.1, { rx: f * 0.35 });
          tafel(root, namen[ni % 20], Math.min(w * 0.7, 8), 1.25, ['#1f9bb0', '#ff6a5a', '#5a54a8', '#e08a1f'][ni % 4], '#fffaf0', xc, 4.65, zf + f * 0.25, f < 0 ? Math.PI : 0); if (ni % 5 === 0) { g.rbox(0.9, 4.6, 0.25, '#ffd46b', xc + w * 0.42, 2.5, zf + f * 0.7, { rx: f * 0.15, r: 0.1 }); g.rbox(0.9, 4.3, 0.25, '#ff97c5', xc + w * 0.42 - 1.2, 2.3, zf + f * 0.7, { rx: f * 0.15, r: 0.1 }); } ni++; x += w + 1.2; }
        const pal = []; for (const side of [-1, 1]) for (let x = 575; x < 900; x += 15) if (!quer.some((c) => Math.abs(x - c) < 13) && !(side > 0 && Math.abs(x - gx) < 30)) { pal.push([x + 7, 0.1, TZ + side * 12.4, 0.72, x]); if (x % 30 < 15) { g.cyl(0.1, 0.14, 6, '#fffaf0', x, 3, TZ + side * 10.4, { n: 7 }); g.sph(0.42, '#fff3c0', x, 6.2, TZ + side * 10.4); } } for (let i = 0; i < 90; i++) { const x = 560 + R() * 350, z = TZ + (i % 2 ? 1 : -1) * (32 + R() * 55); if (!quer.some((c) => Math.abs(x - c) < 10) && !(z > TZ && Math.abs(x - gx) < 36 && z < TZ + 58)) pal.push([x, W.height(x, z) - 0.1, z, 0.8 + R() * 0.5, R() * 6]); } H.inst(root, palme(0), pal);
        // Hochhäuser am Strand, vorne der blau-weisse Turm
        const turm = (x, z, w, h, c, gl) => { const y = W.height(x, z) - 2; g.box(w, h, w * 0.8, c, x, y + h / 2, z); for (let k = 1; k < h / 3.6; k++) { g.box(w + 0.3, 1.5, w * 0.8 + 0.3, gl, x, y + k * 3.6, z); } g.box(w * 0.6, 4, w * 0.5, c, x, y + h + 2, z); g.box(w + 1, 0.8, w * 0.8 + 1, '#fffaf0', x, y + h, z); };
        for (let i = 0; i < 22; i++) { const x = 520 + i * 21 + R() * 8; if (quer.some((c) => Math.abs(x - c) < 14)) continue; turm(x, TZ - 100 - (i % 3) * 34 - R() * 10, 13 + R() * 7, 22 + R() * 44, ['#fffaf0', '#f7e3cf', '#e9f3f7', '#ffe9d6'][i % 4], ['#8fc9e6', '#a9d6e8', '#79b4d8'][i % 3]); } turm(690, TZ - 104, 20, 104, '#ffffff', '#2f7fd0'); turm(1010, -250, 16, 58, '#fffaf0', '#8fc9e6'); turm(1045, -262, 14, 44, '#f7e3cf', '#79b4d8');
        // Meer: Pfahlhütten, Segelboote, Leuchtturm, Frachtschiff
        for (const x of [330, 372, 990, 1040, 1082]) { const z = ufer(x, 0) + 48; for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) g.cyl(0.3, 0.3, 7, HOLZ, x + a, 0, z + b, { n: 7 }); g.box(12, 0.5, 12, '#d2a06a', x, 3, z); g.box(8, 3.4, 8, '#f0d9b0', x, 5, z); g.box(5, 2, 0.3, '#bfe6ee', x, 5, z - 4.05); g.cyl(0.6, 7.6, 5.4, '#a8845c', x, 9.2, z, { n: 4, ry: Math.PI / 4 }); for (let k = 1; k < 9; k++) g.box(2, 0.3, 3.6, '#d2a06a', x, 2.8 - 0.14 * k, z - 6 - k * 4 + 2); }
        for (let i = 0; i < 13; i++) { const x = 80 + i * 118 + R() * 60, z = 190 + R() * 330, s = 1 + R() * 0.7, c = ['#ff6a5a', '#ffc928', '#2f7fd0', '#ff97c5'][i % 4], m = drehM(x, SEE, z, R() * 6, s); g.rbox(3.4, 1.8, 10, '#ffffff', 0, 0.5, 0, { m, r: 0.8 }); g.box(3.5, 0.4, 9, c, 0, 0.9, 0, { m }); g.cyl(0.14, 0.14, 13, HOLZ, 0, 7, 0.6, { m, n: 6 }); g.side([[0.3, 2], [-4.4, 2.2], [0.3, 12.6]], 0.16, c, 0, { m }); g.side([[1, 2], [4.4, 2], [1, 10.6]], 0.16, '#fffaf0', 0, { m }); }
        { const x = 1330, z = ufer(1330, 0) + 34; for (let i = 0; i < 9; i++) g.sph(6, '#b89c80', x + Math.cos(i) * 8, -1, z + Math.sin(i) * 8, { sy: 0.7, n: 9, n2: 7 }); for (let k = 0; k < 6; k++) g.cyl(4 - k * 0.32, 4.3 - k * 0.32, 5, k % 2 ? '#e2503f' : '#ffffff', x, 5 + k * 5, z, { n: 18 }); g.cyl(3, 3, 0.6, '#3c5478', x, 33, z, { n: 18 }); g.cyl(1.7, 1.7, 3, '#fff3c0', x, 34.8, z, { n: 14 }); g.cyl(0.2, 2.4, 2.4, '#e2503f', x, 37.4, z, { n: 14 }); }
        { const x = 1480, z = 210; g.rbox(120, 13, 24, '#2f5f9a', x, 5, z, { r: 4 }); g.rbox(121, 3, 24.4, '#e2503f', x, 0.5, z, { r: 1.2 }); g.box(20, 16, 18, '#fffaf0', x + 42, 18, z); g.box(20.4, 2.4, 18.4, '#8fd3ee', x + 42, 21, z); g.cyl(3, 3, 9, '#ffc928', x + 42, 30, z, { n: 14 }); for (let i = 0; i < 4; i++) g.cyl(1, 9, 7, '#ffffff', x - 42 + i * 20, 14, z, { n: 16 }); }
        // Salzwerk: Salzhaufen, Paletten mit Säcken
        const dx = W.at(S.dump).x; for (const [x, z, r] of [[-52, -84, 9], [-48, -62, 11], [46, -48, 9], [58, -58, 8]]) g.cyl(0.6, r, r * 0.95, '#ffffff', dx + x, r * 0.45, z, { n: 16 }); for (let k = 0; k < 4; k++) for (let i = 0; i < 4 - (k % 2); i++) for (const q of [-1.2, 1.2]) g.rbox(1.6, 0.6, 2.2, i % 2 ? '#ffffff' : '#e3f3f7', dx - 30 + k * 4.4, 0.4 + i * 0.6, -86 + q, { r: 0.2 });
        root.add(g.mesh());
        const f = new Geo(), berg = H.berg(f), zug = (x, z, r, h) => berg(x, z, h, [[r * 1.4, 0], [r, 0.35], [r * 0.62, 0.66], [r * 0.3, 0.9], [0.1, 1]], ['#7fb98a', '#a08fa8', '#b39ab0', '#c4adbd'], 14, 0.7); for (let i = 0; i < 20; i++) zug(-420 + i * 125, -600 - (i % 3) * 90, 170 + R() * 60, 120 + R() * 110); for (let i = 0; i < 6; i++) zug(1950 + (i % 2) * 120, -520 + i * 95, 150, 100 + R() * 80);
        for (const [x, z, r] of [[260, 900, 90], [820, 1100, 130], [1900, 760, 120], [-600, 500, 120]]) { berg(x, z, r * 0.5, [[r * 1.5, 0], [r * 1.3, 0.2], [r, 0.55], [r * 0.5, 0.9], [0.1, 1]], ['#fbeecb', '#7cc46a', '#8fd07a', '#6fbb68'], 14, 0.5); }
        root.add(f.mesh({ cast: false, receive: false }));
      },
    };
  }
}
