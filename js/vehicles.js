// Fahrzeuge: Dumper, Bagger, Autos, Tieflader, Zug, Tiere. Vorne ist immer +z. Alles ohne Firmenanschrift.
{
  const Geo = DD.Geo, Y = '#ffc928', YD = '#eda91b', SI = '#c3cad4', SID = '#9da6b4', BLK = '#3d3a48', GL = '#a9def2', W = '#fbf7ee', WD = '#ddd8cf', DG = '#5b5e6d';

  function wheel(r, w, hub) {
    const g = new Geo();
    g.cyl(r, r, w, BLK, 0, 0, 0, { rz: Math.PI / 2, n: 22 });
    g.cyl(r * 0.56, r * 0.56, w + 0.08, '#2c2a35', 0, 0, 0, { rz: Math.PI / 2, n: 18 });
    g.cyl(r * 0.44, r * 0.44, w + 0.16, hub, 0, 0, 0, { rz: Math.PI / 2, n: 16 });
    g.cyl(r * 0.16, r * 0.16, w + 0.3, '#fff3c4', 0, 0, 0, { rz: Math.PI / 2, n: 8 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; g.rbox(w * 0.98, 0.2, 0.34, '#32303c', 0, Math.sin(a) * r, Math.cos(a) * r, { rx: -a + Math.PI / 2, r: 0.06 }); }
    return g.build();
  }
  // Freundliche Eigenfigur in der Baggerkabine: Präriehund Dusty
  function driver(g, x, y, z, k = 1) {
    g.sph(0.42 * k, '#d99a5b', x, y, z, { sy: 1.12 }); g.sph(0.27 * k, '#f8dfb8', x, y - 0.1 * k, z + 0.24 * k, { sy: 0.8 });
    g.sph(0.09 * k, '#4a3440', x, y - 0.02 * k, z + 0.5 * k); g.sph(0.07 * k, '#33283a', x - 0.17 * k, y + 0.13 * k, z + 0.38 * k); g.sph(0.07 * k, '#33283a', x + 0.17 * k, y + 0.13 * k, z + 0.38 * k);
    g.cyl(0.44 * k, 0.46 * k, 0.24 * k, '#ff7a4d', x, y + 0.36 * k, z); g.sph(0.44 * k, '#ff7a4d', x, y + 0.42 * k, z, { sy: 0.6 }); g.rbox(0.8 * k, 0.08 * k, 0.5 * k, '#e9612f', x, y + 0.3 * k, z + 0.36 * k, { r: 0.04 });
  }

  DD.makeTruck = (farbe, szene) => {
    const { Y, YD, SI, SID } = (DD.farben[farbe] || DD.farben.heute).dumper, sc = szene || DD.scenes[0];
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const g = new Geo();
    g.rbox(2.6, 0.9, 10, YD, 0, 1.75, -0.1); // Rahmen
    g.rbox(5.9, 0.75, 1.0, Y, 0, 1.35, 5.15, { r: 0.3 }); // Stossstange
    g.rbox(5.6, 0.22, 0.3, BLK, 0, 1.0, 5.55, { r: 0.1 });
    g.rbox(5.7, 0.95, 3.7, Y, 0, 2.65, 3.45, { r: 0.35 }); // Kotflügel und Deck
    g.rbox(2.5, 1.15, 2.9, Y, -0.35, 3.35, 3.65, { r: 0.4 }); // Motorhaube
    g.rbox(1.9, 1.0, 0.25, BLK, -0.35, 2.75, 5.2, { r: 0.1 });
    for (let i = 0; i < 6; i++) g.rbox(0.11, 0.8, 0.12, '#8a8797', -1.1 + i * 0.3, 2.75, 5.34, { r: 0.04 });
    // Führerhaus links, wie beim Spielzeug-Dumper
    g.rbox(2.05, 0.75, 2.3, Y, 1.85, 3.35, 3.55, { r: 0.2 });
    g.rbox(1.75, 1.25, 1.95, GL, 1.85, 4.15, 3.55, { r: 0.15 });
    for (const [x, z] of [[0.95, 4.5], [2.75, 4.5], [0.95, 2.6], [2.75, 2.6], [2.78, 3.5]]) g.rbox(0.2, 1.35, 0.2, Y, x, 4.15, z, { r: 0.07 });
    g.rbox(2.2, 0.28, 2.45, Y, 1.85, 4.88, 3.55, { r: 0.12 });
    // Geländer, Leiter, Lampen
    for (const y of [3.65, 4.05]) { g.bar([-2.7, y, 5.0], [-1.8, y, 5.1], 0.06, BLK); g.bar([-2.75, y, 5.0], [-2.75, y, 2.2], 0.06, BLK); }
    for (const z of [5, 3.6, 2.2]) g.bar([-2.75, 3.1, z], [-2.75, 4.05, z], 0.06, BLK);
    for (let i = 0; i < 4; i++) g.rbox(0.7, 0.09, 0.14, BLK, -2.2, 1.7 + i * 0.36, 5.42, { r: 0.03 });
    for (const x of [-2.35, 2.35]) { g.cyl(0.34, 0.34, 0.18, '#fff6cf', x, 2.0 + (x > 0 ? 0 : -0.6), 5.68, { rx: Math.PI / 2 }); g.cyl(0.42, 0.42, 0.14, W, x, 2.0 + (x > 0 ? 0 : -0.6), 5.62, { rx: Math.PI / 2 }); }
    g.cyl(0.75, 0.75, 1.7, SID, -1.75, 1.9, 0.2, { rx: Math.PI / 2 }); g.cyl(0.75, 0.75, 1.7, SID, 1.75, 1.9, 0.2, { rx: Math.PI / 2 });
    g.rbox(4.4, 0.5, 0.35, YD, 0, 1.7, -5, { r: 0.12 });
    for (const x of [-1.8, 1.8]) g.rbox(0.55, 0.32, 0.12, '#ff6a5a', x, 1.7, -5.2, { r: 0.06 });
    body.add(g.mesh({ ol: 'big' }));

    // Mulde, dreht hinten hoch
    const bed = new THREE.Group(); bed.position.set(0, 2.75, -4.3); body.add(bed);
    const b = new Geo(), oz = 4.3, oy = -2.75, prof = [[-6.5, 5.25], [-6.6, 4.75], [-6.0, 4.0], [-1.2, 2.65], [1.35, 2.75], [2.2, 5.35], [2.2, 5.65], [-2.2, 5.6], [-2.4, 5.3]].map(([z, y]) => [z + oz, y + oy]);
    b.side(prof, 0.24, SI, 3.12); b.side(prof, 0.24, SI, -3.12);
    b.side([[-6.2, 4.0], [-1.2, 2.55], [1.4, 2.65], [1.4, 2.95], [-1.2, 2.9], [-6.2, 4.35]].map(([z, y]) => [z + oz, y + oy]), 6.1, SID, 0);
    b.side([[1.2, 2.65], [1.5, 2.65], [2.4, 5.45], [2.0, 5.45]].map(([z, y]) => [z + oz, y + oy]), 6.2, SID, 0);
    b.rbox(6.5, 0.34, 3.1, SI, 0, 5.55 + oy, 3.55 + oz, { r: 0.14 }); b.rbox(6.5, 0.5, 0.25, SID, 0, 5.5 + oy, 5.1 + oz, { r: 0.1 });
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 7; i++) b.rbox(0.18, 1.55 - i * 0.1, 0.22, SID, sx * 3.3, 4.2 + oy + i * 0.1, 0.9 - i * 0.98 + oz, { rx: -0.32, r: 0.06 });
      b.rbox(0.3, 0.26, 8.4, '#d8dee6', sx * 3.14, 5.45 + oy, -2.1 + oz, { r: 0.1 });
    }
    for (let i = -3; i <= 3; i++) b.rbox(0.1, 0.06, 4.9, '#8c95a5', i * 0.8, 3.67 + oy, -3.55 + oz, { rx: 0.283, r: 0.02 });
    bed.add(DD.mesh(b.build(), { mat: DD.toon, ol: 'big' }));
    // Ladung
    const load = new THREE.Group(); load.position.set(0, 3.6 + oy, -2.0 + oz); bed.add(load);
    const lg = new Geo(), R = DD.rng(5);
    lg.sph(1, sc.haufen, 0, 0, 0, { sx: 2.8, sy: 2.4, sz: 3.9, n: 18 });
    for (let i = 0; i < 34; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * 0.88, s = 0.35 + R() * 0.45; lg.add(DD.rock(i), sc.steine[i % 5], Math.cos(a) * q * 2.6, 2.35 * Math.sqrt(1 - q * q), Math.sin(a) * q * 3.6, { s }); }
    const heap = lg.mesh(); heap.scale.set(0.01, 0.01, 0.01); load.add(heap);

    const wg = wheel(1.55, 1.15, Y), wheels = [];
    for (const [x, z, f] of [[2.55, 3.05, 1], [-2.55, 3.05, 1], [2.6, -2.9, 0], [-2.6, -2.9, 0]]) {
      const piv = new THREE.Group(), w = DD.mesh(wg, { ol: 'big' }); piv.position.set(x, 1.55, z); piv.add(w); root.add(piv); wheels.push({ piv, w, f });
    }
    // Kanister auf dem Deck
    const cans = []; const cg = new Geo(); cg.rbox(0.62, 0.8, 0.32, '#ff6a5a', 0, 0.4, 0, { r: 0.1 }); cg.rbox(0.34, 0.12, 0.12, '#d94c40', 0, 0.88, 0, { r: 0.04 }); cg.rbox(0.36, 0.36, 0.34, '#ffd9d0', 0, 0.38, 0, { r: 0.05 }); const cgg = cg.build();
    for (let i = 0; i < 6; i++) { const c = DD.mesh(cgg); c.position.set(-2.3, 3.1, 4.6 - i * 0.44); c.visible = false; body.add(c); cans.push(c); }
    const lampL = new THREE.SpotLight('#ffe9b0', 0, 70, 0.55, 0.6, 0.6); lampL.position.set(0, 3, 5.6); lampL.target.position.set(0, 0, 26); body.add(lampL, lampL.target);
    if (sc.id === 'einhorn') DD.einhornDumper({ body, bed, wheels, lamp: lampL });
    if (sc.id === 'mond') DD.mondDumper({ body, bed, wheels, lamp: lampL });
    return {
      root, body, bed, heap, wheels, cans, lamp: lampL,
      setLoad(k) { const q = Math.max(0.01, k); heap.scale.set(Math.min(1, 0.45 + 0.55 * q), Math.max(0.01, q * 0.95), Math.min(1, 0.4 + 0.6 * q)); heap.visible = k > 0.01; },
      setCans(n) { cans.forEach((c, i) => (c.visible = i < n)); },
    };
  };

  DD.makeExcavator = (farbe, szene) => {
    const { W, WD, DG, RI, LO } = (DD.farben[farbe] || DD.farben.heute).bagger, sc = szene || DD.scenes[0];
    const root = new THREE.Group(), tur = new THREE.Group(); root.add(tur); tur.position.y = 2.7;
    const u = new Geo(); // Raupen
    for (const s of [-1, 1]) {
      u.side([[-5, 0.7], [-4.4, 0.05], [4.4, 0.05], [5, 0.7], [5, 1.5], [4.3, 2.15], [-4.3, 2.15], [-5, 1.5]], 1.9, BLK, s * 3.1);
      for (let i = 0; i < 15; i++) { u.rbox(2.05, 0.2, 0.42, '#55525f', s * 3.1, 2.18, -4.2 + i * 0.6, { r: 0.05 }); }
      u.rbox(0.2, 0.9, 7, DG, s * 4.08, 1.1, 0, { r: 0.1 });
      for (let i = 0; i < 6; i++) u.cyl(0.36, 0.36, 0.2, '#8b8d9b', s * 4.18, 0.75, -3 + i * 1.2, { rz: Math.PI / 2 });
      for (const z of [-4.1, 4.1]) u.cyl(0.85, 0.85, 2.0, '#8b8d9b', s * 3.1, 1.1, z, { rz: Math.PI / 2 });
    }
    u.rbox(4.6, 1.1, 5, DG, 0, 1.5, 0); u.cyl(2.3, 2.5, 0.7, '#77798a', 0, 2.35, 0, { n: 24 });
    root.add(u.mesh({ ol: 'big' }));
    const t = new Geo();
    t.rbox(7.4, 0.6, 9.4, DG, 0, 0.45, -1.4);
    t.rbox(2.6, 3.4, 8.2, W, -2.3, 2.4, -1.8, { r: 0.3 }); t.rbox(2.6, 2.7, 7.4, W, 2.3, 2.1, -2.0, { r: 0.3 });
    t.rbox(7.4, 3.1, 2.6, W, 0, 2.25, -5.1, { r: 0.5 }); t.rbox(2.2, 2.6, 5, WD, 0, 1.9, -2.2);
    for (let i = 0; i < 5; i++) t.rbox(0.12, 1.6, 0.7, RI, -3.63, 2.4, -4.6 + i * 1.2, { r: 0.04 });
    // Hohe Kabine links mit Glas
    t.rbox(2.5, 1.7, 2.7, W, 2.4, 4.2, 1.0, { r: 0.2 }); t.rbox(2.35, 1.9, 2.5, GL, 2.4, 5.9, 1.05, { r: 0.15 });
    for (const [x, z] of [[1.2, 2.3], [3.6, 2.3], [1.2, -0.2], [3.6, -0.2]]) t.rbox(0.2, 2, 0.2, W, x, 5.9, z, { r: 0.07 });
    t.rbox(2.8, 0.32, 3.1, W, 2.4, 6.95, 1.05, { r: 0.12 }); t.cyl(0.2, 0.26, 0.4, '#ff9a3c', 2.4, 7.25, 0.4);
    driver(t, 2.4, 5.7, 1.75, 1.0);
    // Geländer und Treppe
    for (const y of [0.45, 0.9]) { t.bar([3.55, 3.45 + y, -0.4], [3.55, 3.45 + y, -6.2], 0.06, BLK); t.bar([-3.55, 4.1 + y, 2.2], [-3.55, 4.1 + y, -6.2], 0.06, BLK); t.bar([-3.55, 4 + y, -6.25], [3.55, 4 + y, -6.25], 0.06, BLK); }
    for (let i = 0; i < 6; i++) { t.bar([3.55, 3.4, -0.4 - i * 1.15], [3.55, 4.4, -0.4 - i * 1.15], 0.06, BLK); t.bar([-3.55, 4, 2.2 - i * 1.65], [-3.55, 5, 2.2 - i * 1.65], 0.06, BLK); }
    for (let i = 0; i < 8; i++) t.rbox(0.9, 0.1, 0.34, BLK, 4.05, 0.7 + i * 0.42, 2.2 - i * 0.42, { r: 0.03 });
    t.bar([4.5, 1.6, 2.4], [4.5, 4.8, -0.8], 0.06, BLK);
    t.cyl(0.28, 0.28, 1.5, BLK, -1.6, 4.7, -4.6); t.cyl(0.28, 0.28, 1.5, BLK, 0.9, 4.2, -4.9);
    tur.add(t.mesh({ ol: 'big' }));
    // Ausleger (Knick nach oben), Stiel, Löffel
    const L1 = 11, L2 = 8, boom = new THREE.Group(), stick = new THREE.Group(), buck = new THREE.Group();
    boom.position.set(0, 2.2, 2.0); tur.add(boom, stick, buck);
    const b = new Geo();
    b.side([[-0.7, -0.7], [0.4, -0.95], [4.5, 0.55], [7.2, 0.75], [11.4, -0.65], [11.6, 0.3], [10.8, 0.75], [7.2, 2.35], [4.2, 2.35], [-0.6, 0.8]], 1.7, W, 0);
    b.side([[4.0, 0.9], [7.3, 1.1], [7.2, 2.0], [4.2, 2.0]], 1.9, WD, 0);
    for (const [z, y] of [[0, 0], [11, 0], [5.6, 1.4]]) b.cyl(0.5, 0.5, 2.2, DG, 0, y, z, { rz: Math.PI / 2 });
    b.bar([0.6, 2.4, 4.4], [0.6, 0.9, 11], 0.1, BLK); b.bar([-0.6, 2.4, 4.4], [-0.6, 0.9, 11], 0.1, BLK);
    boom.add(b.mesh({ ol: 'big' }));
    const s = new Geo();
    s.side([[-1.9, 0.35], [-0.6, -0.75], [1.2, -0.7], [8.2, -0.4], [8.3, 0.4], [1.5, 1.0], [-1.6, 1.0]], 1.35, W, 0);
    s.cyl(0.42, 0.42, 1.8, DG, 0, 0, 0, { rz: Math.PI / 2 }); s.cyl(0.4, 0.4, 1.8, DG, 0, 0, 8, { rz: Math.PI / 2 });
    stick.add(s.mesh({ ol: 'big' }));
    const k = new Geo(); // Löffel öffnet nach +z, Boden unten
    const sh = [[-1.2, 0.35], [0.7, 0.3], [2.5, -1.1], [2.35, -1.5], [1.1, -2.55], [-0.6, -2.75], [-1.9, -1.9], [-2.0, -0.6]];
    k.side(sh, 0.22, DG, 1.7); k.side(sh, 0.22, DG, -1.7);
    k.side([[-1.2, 0.35], [-2.0, -0.6], [-1.9, -1.9], [-0.6, -2.75], [1.1, -2.55], [2.35, -1.5], [2.2, -1.3], [0.95, -2.25], [-0.5, -2.45], [-1.6, -1.75], [-1.7, -0.65], [-0.95, 0.3]], 3.4, LO, 0);
    for (let i = -2; i <= 2; i++) k.rbox(0.36, 0.26, 0.9, '#8b8d9b', i * 0.78, -1.2, 2.6, { rx: -0.65, r: 0.08 });
    const bm = DD.mesh(k.build(), { mat: DD.toon2 }); bm.add(new THREE.Mesh(bm.geometry, DD.ol.big)); buck.add(bm);
    const dg = new Geo(); dg.sph(1, sc.haufen, 0, -1.15, 0.2, { sx: 1.55, sy: 1.0, sz: 1.7 }); for (let i = 0; i < 9; i++) dg.add(DD.rock(i + 60), sc.steine[i % 3], ((i % 3) - 1) * 0.9, -0.45 + (i % 2) * 0.15, -0.7 + Math.floor(i / 3) * 0.95, { s: 0.45 });
    const dirt = dg.mesh(); dirt.visible = false; buck.add(dirt);
    if (sc.id === 'einhorn') DD.einhornBagger({ tur, boomTeil: boom });
    if (sc.id === 'mond') DD.mondBagger({ tur, boomTeil: boom });
    // Hydraulikzylinder werden zwischen zwei Punkten gespannt
    const cyl = (r) => { const a = new Geo(); a.cyl(r, r, 1, '#4d4f5e', 0, 0, 0, { rx: Math.PI / 2 }); const o = a.mesh(); const c = new Geo(); c.cyl(r * 0.55, r * 0.55, 1, '#dfe5ec', 0, 0, 0, { rx: Math.PI / 2 }); const i = c.mesh(); tur.add(o, i); return { o, i }; };
    const cy = [cyl(0.34), cyl(0.34), cyl(0.32), cyl(0.28)], A = new THREE.Vector3(), B = new THREE.Vector3(), Qx = new THREE.Vector3();
    const span = (c, a, b2) => { const d = a.distanceTo(b2); Qx.copy(b2).sub(a).normalize(); const ang = -Math.atan2(Qx.y, Qx.z); for (const m of [c.o, c.i]) m.rotation.x = ang; c.o.scale.z = d * 0.58; c.o.position.copy(a).addScaledVector(Qx, d * 0.29); c.i.scale.z = d * 0.45; c.i.position.copy(a).addScaledVector(Qx, d * 0.775); };
    return {
      root, tur, buck, dirt,
      // reach = Abstand von der Drehachse, h = Höhe des Löffelgelenks über Boden, curl = Drehung des Löffels
      pose(ang, reach, h, curl) {
        tur.rotation.y = ang;
        const pz = 2.0, py = 2.2, wy = h - 2.7; let dz = reach - pz, dy = wy - py, d = Math.hypot(dz, dy); const mx = L1 + L2 - 0.15; if (d > mx) { dz *= mx / d; dy *= mx / d; d = mx; }
        const a1 = Math.atan2(dy, dz) + Math.acos(DD.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
        const ez = pz + Math.cos(a1) * L1, ey = py + Math.sin(a1) * L1, wz = pz + dz, wyy = py + dy, a2 = Math.atan2(wyy - ey, wz - ez);
        boom.rotation.x = -a1; stick.position.set(0, ey, ez); stick.rotation.x = -a2; buck.position.set(0, wyy, wz); buck.rotation.x = curl;
        const on = (z0, y0, a, z, y, v, x) => v.set(x, y0 + Math.sin(a) * z + Math.cos(a) * y, z0 + Math.cos(a) * z - Math.sin(a) * y);
        for (const [i, x] of [[0, 1.15], [1, -1.15]]) { A.set(x, 0.9, 3.4); span(cy[i], A, on(pz, py, a1, 5.6, 1.2, B, x)); }
        span(cy[2], on(pz, py, a1, 5.4, 2.7, A, 0), on(ez, ey, a2, -1.5, 0.9, B, 0));
        span(cy[3], on(ez, ey, a2, 1.4, 1.25, A, 0), B.set(0, wyy + Math.cos(curl) * 0.5 + Math.sin(curl) * 1.1, wz - Math.cos(curl) * 1.1 + Math.sin(curl) * 0.5));
      },
    };
  };

  // Autos: eine Geometrie je Typ und Farbe
  const cars = {}, paint = ['#ff8a70', '#7cc7e8', '#8fd19e', '#ffd46b', '#c5a3e0', '#fff4e0', '#f79ab5', '#6f9bd8'];
  DD.carTypes = { sedan: { hl: 2.3, hw: 1.05 }, pickup: { hl: 2.6, hw: 1.1 }, van: { hl: 2.7, hw: 1.15 }, bus: { hl: 5.2, hw: 1.35 } };
  DD.makeCar = (type, ci) => {
    if (DD.sc.id === 'mond') return DD.makeSchweber(type, ci); if (DD.sc.id === 'einhorn') return DD.makeKutsche(type, ci);
    const key = type + ci;
    if (!cars[key]) {
      const g = new Geo(), c = type === 'bus' ? '#ffc23a' : paint[ci % paint.length], T = DD.carTypes[type], L = T.hl * 2, w = T.hw * 2;
      if (type === 'sedan') { g.rbox(w, 0.75, L, c, 0, 0.8, 0, { r: 0.28 }); g.rbox(w - 0.25, 0.75, 2.3, GL, 0, 1.45, -0.25, { r: 0.3 }); g.rbox(w - 0.2, 0.22, 1.7, c, 0, 1.86, -0.3, { r: 0.1 }); }
      if (type === 'pickup') { g.rbox(w, 0.85, L, c, 0, 0.95, 0, { r: 0.22 }); g.rbox(w - 0.2, 0.85, 1.6, GL, 0, 1.65, 0.55, { r: 0.22 }); g.rbox(w - 0.15, 0.24, 1.5, c, 0, 2.08, 0.5, { r: 0.1 }); g.rbox(w - 0.5, 0.1, 1.9, '#7b6a68', 0, 1.36, -1.45, { r: 0.03 }); g.rbox(1.2, 0.5, 0.8, '#d9a765', 0, 1.6, -1.6, { r: 0.1 }); }
      if (type === 'van') { g.rbox(w, 1.75, L, c, 0, 1.4, 0, { r: 0.35 }); g.rbox(w - 0.3, 0.7, 0.3, GL, 0, 1.8, L / 2 - 0.12, { r: 0.12 }); g.rbox(w + 0.04, 0.6, 1.1, GL, 0, 1.8, 1.4, { r: 0.12 }); }
      if (type === 'bus') { g.rbox(w, 2.2, L - 1.5, c, 0, 1.75, -0.7, { r: 0.3 }); g.rbox(w - 0.3, 1.1, 1.8, c, 0, 1.15, L / 2 - 0.9, { r: 0.3 }); g.rbox(w + 0.06, 0.14, L - 1.7, BLK, 0, 1.35, -0.7, { r: 0.04 }); for (let i = 0; i < 6; i++) g.rbox(w + 0.06, 0.65, 0.95, GL, 0, 2.15, 2.3 - i * 1.22, { r: 0.1 }); g.rbox(w - 0.4, 0.8, 0.12, GL, 0, 2.2, 3.72, { r: 0.05 }); }
      const wr = type === 'sedan' ? 0.42 : 0.5;
      for (const x of [-1, 1]) for (const z of [-T.hl * 0.6, T.hl * 0.6]) { g.cyl(wr, wr, 0.32, BLK, x * (T.hw - 0.08), wr, z, { rz: Math.PI / 2 }); g.cyl(wr * 0.5, wr * 0.5, 0.36, '#e8e6ea', x * (T.hw - 0.08), wr, z, { rz: Math.PI / 2, n: 8 }); }
      for (const x of [-1, 1]) { g.rbox(0.36, 0.24, 0.1, '#fff6cf', x * (T.hw - 0.32), 0.92, T.hl, { r: 0.05 }); g.rbox(0.36, 0.24, 0.1, '#ff6a5a', x * (T.hw - 0.32), 0.92, -T.hl, { r: 0.05 }); }
      g.rbox(w - 0.1, 0.2, 0.2, '#e8e6ea', 0, 0.52, T.hl - 0.02, { r: 0.08 });
      cars[key] = g.build();
    }
    return DD.mesh(cars[key], { ol: 'small' });
  };

  DD.makeFlatbed = () => {
    const root = new THREE.Group(), g = new Geo(), c = '#4fb3c4';
    g.rbox(3, 2.6, 2.4, c, 0, 2.3, 8.0, { r: 0.35 }); g.rbox(2.7, 1.2, 1.6, c, 0, 1.6, 9.9, { r: 0.35 }); g.rbox(2.6, 0.95, 0.2, GL, 0, 2.85, 9.2, { r: 0.08 }); g.rbox(3.08, 0.85, 1.1, GL, 0, 2.85, 8.3, { r: 0.1 }); g.rbox(1.7, 0.9, 0.2, '#e8e6ea', 0, 1.55, 10.72, { r: 0.06 });
    g.rbox(3, 0.35, 0.4, '#e8e6ea', 0, 0.8, 10.7, { r: 0.12 }); for (const x of [-1.25, 1.25]) { g.cyl(0.13, 0.13, 3.4, '#e8e6ea', x, 2.9, 6.6); g.cyl(0.22, 0.22, 0.12, '#fff6cf', x * 0.95, 1.2, 10.75, { rx: 1.57 }); }
    g.rbox(1.4, 0.4, 16, DG, 0, 1.05, 0); g.rbox(3.3, 0.3, 12.2, '#d2925c', 0, 1.42, -1.6, { r: 0.08 }); for (const x of [-1.68, 1.68]) g.rbox(0.12, 0.34, 12.3, DG, x, 1.42, -1.6, { r: 0.04 });
    g.rbox(3.2, 1.5, 0.2, DG, 0, 2.2, 4.4, { r: 0.05 });
    for (const z of [9.6, 6.6, 5.4, -4.4, -5.6, -6.8]) for (const x of [-1.25, 1.25]) { g.cyl(0.6, 0.6, 0.6, BLK, x, 0.6, z, { rz: Math.PI / 2, n: 18 }); g.cyl(0.3, 0.3, 0.66, '#e8e6ea', x, 0.6, z, { rz: Math.PI / 2, n: 10 }); }
    const lkw = g.mesh({ ol: 'small' }), schiff = DD.mondLader(), wagen = DD.einhornLader(); root.add(lkw, schiff, wagen);
    const sg = new Geo(); sg.rbox(2.7, 0.3, 4.6, '#e8d8c3', 0, 0, 0, { r: 0.06 }); sg.box(2.72, 0.05, 4.62, '#c9ab8e', 0, 0, 0); const G2 = sg.build(), slabs = [];
    for (let i = 0; i < 10; i++) { const m = DD.mesh(G2, { ol: 'small' }); m.userData.home = new THREE.Vector3(0, 1.76 + Math.floor(i / 2) * 0.4, i % 2 ? 1.2 : -4.2); m.position.copy(m.userData.home); m.visible = false; root.add(m); slabs.push(m); }
    // Steinplatten, Kristallkisten oder Salzsäcke
    return { root, slabs, ware(id) { schiff.visible = id === 'mond'; wagen.visible = id === 'einhorn'; lkw.visible = !schiff.visible && !wagen.visible; const g = DD.ware(id) || G2; for (const m of slabs) { m.geometry = g; m.children[0].geometry = g; } } };
  };

  // Schnellzug für die Wüste, roter Panoramazug für die Berge, bunte Bahn für den Strand
  DD.makeTrain = (art) => {
    if (art === 'strand') return strandbahn(); if (art === 'mond') return DD.makeMagnetbahn(); if (art === 'einhorn') return DD.makeRegenbogenzug(); const root = new THREE.Group(), g = new Geo(), ice = art === 'wueste', rot = '#d8232f', W1 = '#f6f7f9', F = '#2f3a55', GR = '#8d929f';
    const dreh = (z) => { for (const q of [z - 1.1, z + 1.1]) for (const x of [-1.3, 1.3]) g.cyl(0.5, 0.5, 0.3, BLK, x, 0.7, q, { rz: Math.PI / 2 }); g.rbox(2.7, 0.5, 3.6, '#5b5e6d', 0, 0.95, z, { r: 0.1 }); };
    if (ice) {
      const kopf = (z0, d) => { const Z = (z) => z0 + d * z, prof = [[-9, 1], [5.4, 1], [6.1, 1.35], [6, 1.9], [4.4, 2.9], [2.2, 3.95], [0, 4.6], [-2.4, 4.85], [-9, 4.85]].map(([a, b]) => [Z(a), b]); g.side(d > 0 ? prof : prof.reverse(), 3.3, W1, 0); g.sph(1, W1, 0, 1.75, Z(4.9), { sx: 1.5, sy: 0.85, sz: 1.55 }); g.rbox(2.7, 0.16, 3.1, '#26314a', 0, 3.95, Z(2.35), { rx: d * 0.45, r: 0.06 }); g.box(3.36, 0.34, 13.6, rot, 0, 1.75, Z(-2.2)); g.box(3.38, 0.85, 7.6, F, 0, 3.35, Z(-5.1)); for (const x of [-1.05, 1.05]) g.sph(0.24, '#fffbe0', x, 1.75, Z(6.05), { sz: 0.6, n: 8, n2: 6 }); dreh(Z(-6.6)); dreh(Z(1.2)); };
      kopf(0, 1); kopf(-84.5, -1); for (let i = 0; i < 4; i++) { const z = -18.4 - i * 15.9; g.rbox(3.3, 3.85, 15.4, W1, 0, 2.92, z, { r: 0.35 }); g.box(3.36, 0.34, 15.2, rot, 0, 1.75, z); g.box(3.38, 0.85, 13.4, F, 0, 3.35, z); for (const q of [-7.1, 7.1]) g.box(3.4, 2.5, 0.9, '#dfe3ea', 0, 2.75, z + q * 0.98); g.rbox(2.2, 0.3, 11, GR, 0, 4.95, z, { r: 0.1 }); g.rbox(2.6, 2.8, 0.7, '#5b5e6d', 0, 2.7, z - 7.95, { r: 0.1 }); dreh(z - 5); dreh(z + 5); }
      g.bar([0, 5, -34], [0, 6.1, -35.2], 0.08, '#5b5e6d'); g.bar([0, 6.1, -35.2], [0, 7, -34.2], 0.08, '#5b5e6d'); g.box(2.4, 0.1, 0.3, '#5b5e6d', 0, 7, -34.2);
    } else {
      g.rbox(3.35, 3.5, 12.6, rot, 0, 2.85, -0.9, { r: 0.5 }); g.rbox(3.4, 0.24, 12.4, W1, 0, 1.75, -0.9, { r: 0.05 }); g.rbox(2.9, 1.15, 0.3, '#26314a', 0, 3.65, 5.3, { r: 0.14 }); for (const x of [-1, 1]) { g.cyl(0.24, 0.24, 0.2, '#fffbe0', x, 2.2, 5.45, { rx: 1.57 }); g.box(0.06, 0.8, 1.5, '#26314a', x * 1.68, 3.6, 4); } g.cyl(0.18, 0.18, 0.2, '#fffbe0', 0, 4.35, 5.25, { rx: 1.57 }); g.rbox(2.4, 0.4, 9, GR, 0, 4.7, -1.4, { r: 0.12 }); g.bar([0, 4.9, -3], [0, 6, -4.2], 0.08, '#5b5e6d'); g.bar([0, 6, -4.2], [0, 6.9, -3.2], 0.08, '#5b5e6d'); g.box(2.4, 0.1, 0.3, '#5b5e6d', 0, 6.9, -3.2); dreh(-5); dreh(3);
      for (let i = 0; i < 6; i++) { const z = -14.2 - i * 13.6; g.rbox(3.3, 1.75, 12.9, rot, 0, 1.95, z, { r: 0.2 }); g.box(3.36, 0.16, 12.7, W1, 0, 2.72, z); g.rbox(3.26, 1.9, 12.5, '#9fd4ea', 0, 3.65, z, { r: 0.62 }); g.rbox(1.5, 0.24, 12.6, rot, 0, 4.62, z, { r: 0.08 }); for (let k = -3; k <= 3; k++) g.rbox(3.34, 1.86, 0.2, rot, 0, 3.68, z + k * 2.06, { r: 0.6 }); g.rbox(2.4, 2.6, 0.8, '#5b5e6d', 0, 2.5, z + 6.8, { r: 0.1 }); dreh(z - 4.2); dreh(z + 4.2); }
    }
    root.add(g.mesh({ ol: 'small' })); return root;
  };
  const strandbahn = () => {
    const root = new THREE.Group(), g = new Geo();
    const wh = (z0, n) => { for (let i = 0; i < n; i++) for (const x of [-1.3, 1.3]) g.cyl(0.55, 0.55, 0.3, BLK, x, 0.75, z0 + i * 1.6, { rz: Math.PI / 2 }); };
    g.rbox(3.4, 3, 11, '#e8674f', 0, 2.9, 0, { r: 0.3 }); g.rbox(3.5, 0.5, 11.1, '#fff0d8', 0, 2.3, 0, { r: 0.1 }); g.rbox(3.4, 1.2, 3, '#e8674f', 0, 4.8, 3.4, { r: 0.3 }); g.rbox(3.0, 0.8, 0.2, GL, 0, 4.9, 4.95, { r: 0.05 }); g.rbox(3.5, 0.7, 1.4, GL, 0, 4.9, 3.6, { r: 0.1 }); g.cyl(0.35, 0.35, 0.2, '#fff6cf', 0, 3.6, 5.55, { rx: 1.57 }); wh(-4.4, 3); wh(1.2, 3);
    const cs = ['#7cc7e8', '#ffd46b', '#8fd19e', '#c5a3e0', '#d2925c', '#7cc7e8'];
    cs.forEach((c, i) => { const z = -13.5 - i * 13; g.rbox(3.3, 3.4, 11.4, c, 0, 3.0, z, { r: 0.25 }); for (let k = -4; k <= 4; k++) g.rbox(3.42, 2.8, 0.2, DG, 0, 3.0, z + k * 1.25, { r: 0.05 }); wh(z - 4.6, 2); wh(z + 3, 2); });
    root.add(g.mesh({ ol: 'small' })); root.userData.len = 95; return root;
  };

  DD.makeCow = (i, alp) => {
    const g = new Geo(), c = (alp ? ['#c98a5e', '#fff6e8', '#b87449'] : ['#fff6e8', '#c98a5e', '#8a6257'])[i % 3], sp = alp ? (i % 3 === 1 ? '#c98a5e' : '#fff0dc') : i % 3 ? '#fff0dc' : '#5d4a52';
    if (alp) { g.rbox(0.8, 0.16, 0.16, '#c9412f', 0, 1.5, 1.42, { r: 0.05 }); g.cyl(0.14, 0.26, 0.42, '#ffd21f', 0, 1.25, 1.5, { n: 10 }); if (i % 2) for (let k = 0; k < 6; k++) g.sph(0.13, ['#ff5a6a', '#ffffff', '#ffd21f'][k % 3], Math.cos(k * 0.63) * 0.36, 2.36 + Math.sin(k * 0.63) * 0.16, 1.45, { n: 6, n2: 5 }); }
    g.rbox(1.15, 1.15, 2.3, c, 0, 1.45, 0, { r: 0.45 }); g.sph(0.5, sp, 0.35, 1.7, -0.4, { sx: 0.6 }); g.sph(0.4, sp, -0.4, 1.4, 0.5, { sx: 0.5 }); g.rbox(0.72, 0.75, 0.9, c, 0, 1.95, 1.5, { r: 0.28 }); g.rbox(0.74, 0.42, 0.42, '#f7b7a8', 0, 1.75, 1.9, { r: 0.18 });
    for (const x of [-1, 1]) { g.sph(0.2, c, x * 0.48, 2.1, 1.25, { sy: 0.6 }); g.cyl(0.03, 0.08, 0.35, '#fff0d0', x * 0.25, 2.42, 1.35, { rz: -x * 0.5 }); g.sph(0.07, '#33283a', x * 0.27, 2.05, 1.92); for (const z of [-0.8, 0.8]) g.rbox(0.28, 1.0, 0.28, sp, x * 0.36, 0.5, z, { r: 0.08 }); }
    return g.mesh({ ol: 'small' });
  };
}
