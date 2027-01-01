// Verkehr: Autos, Ampeln, Querverkehr, Tiere und Fussgänger, Zug, Windhosen, Orcas, Hindernisse
{
  const W = DD.world, S = W.S, T = (DD.traffic = { cars: [], cross: [], herden: [], blocks: [], devils: [], orcas: [], zonen: [] });
  let scene, L, clock = 0, A = 0, B = 0;
  const LANE = 4.5;
  // Vier Stellen für Windhosen, Wanderwege oder Orcas
  T.wege = () => [S.devil2, S.devil1, S.devil3, S.devil4];
  const types = ['sedan', 'pickup', 'sedan', 'van', 'sedan'];
  T.init = (sc) => {
    scene = sc; T.group = new THREE.Group(); scene.add(T.group);
  };
  const place = (c) => { const p = W.at(c.s, c.off); c.m.position.set(p.x, p.y + 0.05 + (c.hop > 0 ? Math.abs(Math.sin(c.hop * 9)) * 1.2 : 0), p.z); c.m.rotation.y = Math.atan2(p.tx * c.dir, p.tz * c.dir) + (c.yaw || 0) + (c.hop > 0 ? Math.sin(c.hop * 14) * 0.4 : 0); };
  T.setup = (level, seed = 1) => {
    L = level; A = S.rim + 30; B = S.dump - 75; const R = DD.rng(seed * 31 + 5); T.group.clear(); T.cars = []; T.cross = []; T.herden = []; T.blocks = []; T.devils = []; T.orcas = []; T.zonen = []; clock = 0; T.bau = null; if (T.trainArt !== DD.sc.id) { if (T.train) { scene.remove(T.train); T.train.traverse((o) => o.geometry?.dispose()); } T.train = DD.makeTrain(DD.sc.id); T.trainArt = DD.sc.id; const l = W.lichter([[-1.05, 2, 6.3, '#fff3c0'], [1.05, 2, 6.3, '#fff3c0'], [0, 4.2, 6, '#fff3c0']], 5); l.name = 'licht'; T.train.add(l); scene.add(T.train); } T.train.getObjectByName('licht').visible = !!L.night; T.train.visible = false; T.trainT = 24; T.trainZ = null; T.radar = 0;
    for (let i = 0; i < L.cars; i++) { const ty = L.bus && i % 7 === 3 ? 'bus' : types[Math.floor(R() * 5)], dir = i % 5 < 3 ? -1 : 1; const c = { ty, ...DD.carTypes[ty], dir, s: A + ((i + R() * 0.6) / L.cars) * (B - A), off: dir * LANE, lane: LANE, v: 9, vm: ty === 'bus' ? 9.5 : 11 + R() * 3.5, wait: 0, m: DD.makeCar(ty, Math.floor(R() * 8)) }; T.cars.push(c); T.group.add(c.m); }
    // Parkierte Autos, einige fahren überraschend aus
    const park = [[S.cross[0] - 26, 1], [S.cross[0] + 30, -1], [S.cross[1] - 24, 1], [S.cross[1] + 20, -1], [S.cross[2] - 30, -1]];
    park.filter(([s]) => !L.works || Math.abs(s - S.works) > 34).forEach(([s, dir], i) => { const ty = types[(i + seed) % 5], c = { ty, ...DD.carTypes[ty], dir, s, off: dir * 8.1, lane: 8.1, v: 0, vm: 11, wait: 0, parked: true, pull: L.pull && (i + seed) % 3 === 0, m: DD.makeCar(ty, i + seed) }; T.cars.push(c); T.group.add(c.m); });
    for (const l of W.lights) for (const d of [1, -1]) for (let k = 0; k < L.crossCars; k++) { const ty = types[Math.floor(R() * 5)], c = { l, d, u: -40 - k * 26 - R() * 30, v: 0, ...DD.carTypes[ty], m: DD.makeCar(ty, Math.floor(R() * 8)) }; T.cross.push(c); T.group.add(c.m); }
    W.lights.forEach((l, i) => { l.t = i * 7.3; l.state = ''; });
    const art = DD.sc.tier.art, bau = { kuh: (i) => DD.makeCow(i % 4), alpkuh: (i) => DD.makeCow(i % 4, 1), badegast: DD.makeBadegast, wanderer: DD.makeWanderer, alien: DD.makeAlien, einhorn: DD.makeEinhorn };
    const herde = (typ, s, n, gap, reihe, v, vr) => { const h = { typ, s, gap, reihe, v, vr, wait: 4 + R() * 4, dir: 1, run: 0, hit: 0, list: [] }; for (let i = 0; i < n; i++) { const m = bau[typ](i + Math.floor(R() * 3)); T.group.add(m); h.list.push({ m, i, ds: reihe ? (i % 2) * 0.7 - 0.35 : (i - (n - 1) / 2) * 3.4, u: 0, hl: 1.3, hw: 1.3 }); } start(h); T.herden.push(h); };
    if (L.cows) herde(art, S.cows, L.cows, L.cowGap, false, art === 'badegast' ? 2.3 : 1.7, 5.5);
    T.wege().slice(0, L.wander || 0).forEach((s, i) => herde('wanderer', s, 3 + (i % 2), L.wanderGap, true, 2.4, 5));
    if (L.night) for (const c of [...T.cars, ...T.cross]) c.m.add(W.lichter([[-c.hw * 0.7, 0.85, c.hl + 0.1, '#ffe9a8'], [c.hw * 0.7, 0.85, c.hl + 0.1, '#ffe9a8'], [-c.hw * 0.7, 0.9, -c.hl - 0.1, '#a02018'], [c.hw * 0.7, 0.9, -c.hl - 0.1, '#a02018']], 2.6));
    if (L.works) baustelle();
    T.rocks(R); T.wege().slice(0, L.orcas || 0).forEach((s, i) => { const m = DD.makeOrca(); m.visible = false; T.group.add(m); T.orcas.push({ m, s, t: -2 - i * 1.7, x: 0, y: -20, z: 0, off: 25, da: false }); });
    // Glatteis und Flutstellen
    [S.zone1, S.zone2].slice(0, L.eis || L.flut || 0).forEach((s, i) => { const eis = !!L.eis, g = new DD.Geo(); if (eis) { W.hilf.ribbon(g, s - 24, s + 24, -8.6, 8.6, '#d3f0fb', 0.1); for (let k = 0; k < 26; k++) { const q = s - 22 + R() * 42, o = -8 + R() * 13; W.hilf.ribbon(g, q, q + 1 + R() * 3, o, o + 0.4 + R() * 2.4, k % 3 ? '#ffffff' : '#a9dff5', 0.13); } } else { W.hilf.ribbon(g, s - 26, s + 26, -15, 60, '#62d6dc', 0); W.hilf.ribbon(g, s - 25, s + 25, -14, 58, '#9aeae6', 0.04); for (let k = 0; k < 34; k++) { const q = s - 24 + R() * 44, o = -13 + R() * 50; W.hilf.ribbon(g, q, q + 2 + R() * 5, o, o + 0.35 + R() * 0.5, '#ffffff', 0.09); } } const m = new THREE.Mesh(g.build(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: eis ? 0.9 : 0.85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.receiveShadow = true; T.group.add(m); const z = { s, art: eis ? 'eis' : 'flut', hl: 25, h: eis ? 1 : 0, t: i * 9, m }; if (eis) for (const d of [-1, 1]) { const p = W.at(s - d * 34, d * 11.5), t = DD.sign('GLATTEIS', 3.2, 1.2, '#4a78a9', '#ffffff'); t.position.set(p.x, W.ground(p.x, p.z) + 2.6, p.z); t.rotation.y = p.h + (d > 0 ? Math.PI : 0); T.group.add(t); } T.zonen.push(z); });
    DD.mondHindernisse(T, L); DD.einhornHindernisse(T, L); DD.mondEdelsteine(T, L);
    if (L.devils) for (const s of T.wege().slice(0, L.devils)) { const m = new THREE.Group(), cone = new THREE.MeshLambertMaterial({ color: '#f3d3a4', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }); for (let i = 0; i < 9; i++) { const r = 0.8 + i * 0.5, q = new THREE.Mesh(new THREE.TorusGeometry(r, 0.42 + i * 0.05, 6, 16), cone); q.rotation.x = Math.PI / 2; q.position.y = 0.6 + i * 1.35; m.add(q); } T.group.add(m); T.devils.push({ m, s, t: R() * 9, off: 0 }); }
  };
  // Baustelle auf der rechten Spur: rundum abgesperrt, ein Verkehrshelfer hält die Autos auf
  function baustelle() {
    const g = new DD.Geo(), HL = 9, s0 = S.works, deutsch = DD.sc.id === 'alpen', rot = '#e0352b', ws = '#fffaf0'; // lokal: +x rechts, +z Fahrtrichtung
    const latte = (x, z, w, quer) => { const n = Math.round(w / 0.62); for (const y of [0.75, 1.35]) for (let i = 0; i < n; i++) { const q = -w / 2 + (i + 0.5) * (w / n); quer ? g.box(w / n, 0.42, 0.16, (i + (y > 1)) % 2 ? rot : ws, x + q, y, z) : g.box(0.16, 0.42, w / n, (i + (y > 1)) % 2 ? rot : ws, x, y, z + q); } for (const e of [-1, 1]) { const X = quer ? x + e * w * 0.46 : x, Z = quer ? z : z + e * w * 0.46; g.box(0.14, 1.75, 0.14, '#5b5e6d', X, 0.88, Z); g.rbox(quer ? 0.3 : 0.9, 0.2, quer ? 0.9 : 0.3, '#3b3a48', X, 0.12, Z, { r: 0.05 }); } };
    g.rbox(4.6, 0.12, HL * 2 - 1.2, '#8a6a55', 0.3, 0.08, 0, { r: 0.04 }); g.rbox(3, 0.14, HL * 2 - 5, '#5d4a45', 0.4, 0.12, 0, { r: 0.04 }); g.sph(1, '#a87a5c', 1.2, 0.1, -4.6, { sx: 1.7, sy: 1.3, sz: 1.9, n: 9, n2: 7 }); g.sph(1, '#94694f', 0.2, 0.1, -3.2, { sx: 1.2, sy: 0.8, sz: 1.2, n: 9, n2: 7 });
    g.rbox(1.7, 1.2, 2.8, '#ffc928', 0.6, 1.35, 3.9, { r: 0.25 }); g.rbox(1.5, 0.14, 1.7, '#ffc928', 0.6, 3.2, 3.9, { r: 0.05 }); for (const x of [-0.05, 1.25]) for (const z of [3.2, 4.6]) g.box(0.1, 1.3, 0.1, '#5b5e6d', x, 2.5, z); g.cyl(0.8, 0.8, 1.9, '#5b5e6d', 0.6, 0.85, 1.9, { rz: 1.57 }); g.cyl(0.7, 0.7, 1.7, '#5b5e6d', 0.6, 0.75, 5.7, { rz: 1.57 });
    for (let k = 0; k < 6; k++) latte(-2.3, -HL + 1.5 + k * ((HL * 2 - 3) / 5), 2.7, false); latte(0.2, -HL, 5, true); latte(0.2, HL, 5, true); latte(2.9, 0, HL * 2 - 1, false);
    for (let k = 0; k < 5; k++) { const z = -HL - 1.6 - k * 1.7, x = -1.7 + k * 1.1; g.rbox(0.75, 0.1, 0.75, '#e2602c', x, 0.08, z, { r: 0.03 }); g.cyl(0.07, 0.32, 1.2, '#ff7a3c', x, 0.65, z, { n: 10 }); g.cyl(0.17, 0.24, 0.26, ws, x, 0.75, z, { n: 10 }); g.rbox(0.75, 0.1, 0.75, '#e2602c', x, 0.08, -z, { r: 0.03 }); g.cyl(0.07, 0.32, 1.2, '#ff7a3c', x, 0.65, -z, { n: 10 }); g.cyl(0.17, 0.24, 0.26, ws, x, 0.75, -z, { n: 10 }); }
    const p = W.at(s0, 6.4), m = g.mesh({ ol: 'small' }); m.position.set(p.x, p.y, p.z); m.rotation.y = p.h; m.scale.x = -1; m.material = DD.toon2; m.children[0].visible = false; T.group.add(m); T.blocks.push({ s: s0, off: 6.6, hl: HL, hw: 2.6, m, name: 'Baustelle' });
    const B = (T.bau = { s: s0, hl: HL, halt: HL + 10, zuL: false, zuR: false, lamp: [], kelle: [] });
    for (const [z, x] of [[-HL, -2.2], [-HL, 2.6], [HL, -2.2], [HL, 2.6], [0, -2.3]]) { const q = W.at(s0 + z, 6.4 + x), l = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffb52e' })); l.position.set(q.x, q.y + 1.95, q.z); T.group.add(l); B.lamp.push(l); }
    const tafel = (txt, s, off, w, h, y, bg, fg, d) => { const q = W.at(s, off), k = DD.sign(txt, w, h, bg, fg), st = new DD.Geo(); k.position.set(q.x, q.y + y, q.z); k.rotation.y = q.h + (d > 0 ? Math.PI : 0); st.cyl(0.08, 0.08, y, '#5b5e6d', q.x + q.tx * d * 0.12, q.y + y / 2, q.z + q.tz * d * 0.12, { n: 7 }); T.group.add(k, st.mesh()); return k; };
    const an = deutsch ? 'BAUSTELLE' : 'ROAD WORK'; tafel(an, s0 - 32, 10.6, 3.2, 1.1, 3.4, '#ffb52e', '#33283a', 1); tafel(an, s0 + 32, -10.6, 3.2, 1.1, 3.4, '#ffb52e', '#33283a', -1); tafel('←', s0 - HL - 0.2, 6.2, 1.5, 1.5, 2.6, '#2f7fd0', '#ffffff', 1); tafel(deutsch ? 'HIER\nWARTEN' : 'WAIT\nHERE', s0 + B.halt + 1, -10.4, 1.8, 1.4, 2.8, '#fffaf0', '#c9302a', -1);
    const lg = new DD.Geo(); W.hilf.ribbon(lg, s0 + B.halt - 0.4, s0 + B.halt + 0.4, -8.4, -0.6, '#fffaf0', 0.12); W.hilf.ribbon(lg, s0 - B.halt - 0.4, s0 - B.halt + 0.4, 0.6, 8.4, '#fffaf0', 0.12); const lm = new THREE.Mesh(lg.build(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); T.group.add(lm);
    // Helfer mit Kelle auf beiden Seiten, dazu zwei Arbeiter in der Absperrung
    for (const d of [-1, 1]) { const q = W.at(s0 - d * (B.halt - 1.5), d * 9.9), a = DD.makeArbeiter(0), k = new THREE.Group(), r = q.h + (d > 0 ? Math.PI : 0); a.position.set(q.x, W.ground(q.x, q.z), q.z); a.rotation.y = r; const f = [DD.sign('STOP', 1.25, 1.25, '#d8232f', '#ffffff'), DD.sign(deutsch ? 'FREI' : 'GO', 1.25, 1.25, '#2f9a5f', '#ffffff')]; f.forEach((x) => k.add(x)); k.position.set(0.92, 3.4, 0.12); const st = new DD.Geo(); st.cyl(0.05, 0.05, 1.3, '#fffaf0', 0.92, 2.7, 0.05, { n: 6 });  st.rbox(1.25, 1.25, 0.06, '#e8e6ea', 0.92, 3.4, 0.06, { r: 0.02 }); a.add(k, st.mesh()); T.group.add(a); B.kelle.push({ d, f }); }
    for (const [z, x, i, r] of [[-6.6, 0.4, 1, 0.6], [-1, 1.6, 2, -1.2]]) { const q = W.at(s0 + z, 6.4 + x), a = DD.makeArbeiter(i); a.position.set(q.x, q.y + 0.1, q.z); a.rotation.y = q.h + r; T.group.add(a); }
  }
  const start = (h) => h.list.forEach((k) => (k.u = -h.dir * (17 + k.i * (h.reihe ? 2.8 : 2.4))));
  T.rocks = (R = Math.random) => { // Steinschlag auf der Rampe, bei jeder Fahrt neu
    T.blocks = T.blocks.filter((b) => { if (b.rock) T.group.remove(b.m); return !b.rock; }); DD.mondEdelsteine(T, L); if (!L.rocks) return;
    for (let i = 0; i < L.rocks; i++) { const s = 170 + ((i + 0.3 + R() * 0.3) / L.rocks) * (S.rim - 230), off = (i % 2 ? 1 : -1) * (3 + R() * 3.5), p = W.at(s, off); let m; if (DD.sc.meer) { m = DD.makeSeestern(i); m.scale.setScalar(1.05); m.rotation.y = p.h + Math.PI; } else if (DD.sc.id === 'einhorn') { m = DD.makeBonbon(i); m.rotation.y = i * 1.3; } else { const g = new DD.Geo(), a = DD.sc.id === 'alpen', mo = DD.sc.id === 'mond'; if (mo) for (let q = 0; q < 5; q++) g.sph(0.42, '#ff9a4a', Math.cos(q * 1.26) * 1.25, 0.9 + (q % 2) * 0.5, Math.sin(q * 1.26) * 1.25, { n: 7, n2: 5 }); g.add(DD.rock(i), mo ? '#5d4f86' : a ? '#9a9ba8' : '#c98f6d', 0, 0.9, 0, { s: 1.6 }); g.add(DD.rock(i + 4), mo ? '#7d6cab' : a ? '#bcbdc8' : '#dca884', 1.5, 0.4, 0.8, { s: 0.8 }); m = g.mesh({ ol: 'small' }); } m.position.set(p.x, p.y, p.z); T.group.add(m); T.blocks.push({ s, off, hl: 1.3, hw: 1.3, rock: true, m, name: DD.sc.brock }); }
  };

  // Ein gerammter Felsbrocken zerbricht und liegt danach nicht mehr im Weg
  const spritz = (o, off, fx) => { if (!fx) return; const p = W.at(o.s, off), y = W.at(o.s).y; for (let i = 0; i < 12; i++) fx.puff(p.x + (Math.random() - 0.5) * 8, y + 0.8, p.z + (Math.random() - 0.5) * 8, 1.6, i % 2 ? '#ffffff' : '#a9e8f0', 5); for (let i = 0; i < 16; i++) fx.rock(p.x, y + 2, p.z, 13, 0.4, '#9fe6ef', y, 1.3); };
  const colr = { g: ['#5a3030', '#5a4a26', '#3ee08a'], y: ['#5a3030', '#ffd23e', '#24503c'], r: ['#ff4b3e', '#5a4a26', '#24503c'] };
  // truck: {s, off, v, hl, hw, dir, on}; ev(name, daten) meldet Ereignisse an das Spiel
  T.update = (dt, truck, ev, fx) => {
    if (!L) return; clock += dt; const per = L.green + 2.4 + L.red;
    for (const l of W.lights) { l.t = (l.t + dt) % per; const st = l.t < L.green ? 'g' : l.t < L.green + 2.4 ? 'y' : 'r'; if (st !== l.state) { l.state = st; for (const q of l.lamps) q.m.material.color.set(colr[st][q.i]); } l.left = st === 'r' ? per - l.t : 0; }
    const tOn = truck.on;
    const B0 = T.bau; if (B0) { // Autos warten vor der Baustelle, bis der Dumper durch ist
      const q = truck.s - B0.s, rollt = Math.abs(truck.v) > 1; B0.zuL = tOn && truck.dir > 0 && q > -85 && q < B0.hl + 17 && (rollt || q > -34); B0.zuR = tOn && truck.dir < 0 && q < 85 && q > -B0.hl - 17 && (rollt || q < 34);
      for (const k of B0.kelle) { const zu = k.d < 0 ? B0.zuL : B0.zuR; k.f[0].visible = zu; k.f[1].visible = !zu; } B0.lamp.forEach((l, i) => l.material.color.set((clock * 1.6 + i * 0.5) % 1 < 0.5 ? '#ffd23e' : '#8a5a1e'));
    }
    for (const c of T.cars) {
      if (c.gone > 0) { c.gone -= dt; c.hop = Math.max(0, c.hop - dt); c.off = DD.damp(c.off, c.dir * 11.5, 1.5, dt); if (c.gone <= 0) { c.m.visible = false; respawn(c, truck, true); } place(c); continue; }
      if (c.parked) { const ahead = (c.s - truck.s) * c.dir; if (c.pull && tOn && truck.dir === c.dir && ahead > 12 && ahead < 40 && truck.v > 2) { c.pull = false; c.parked = false; c.lane = LANE; ev('ausparker'); } place(c); continue; }
      let gap = 1e9, block = null; // freier Weg nach vorn
      const look = (s, off, hl, hw, v, who) => { const d = (s - c.s) * c.dir - hl - c.hl; if (d > -2 && d < gap && Math.abs(off - c.off) < hw + c.hw + 0.35) { gap = d; block = who; } };
      if (c.v < 0.3) c.stau = (c.stau || 0) + dt; else if (c.v > 2) c.stau = 0; if (!(c.stau > 50)) for (const o of T.cars) if (o !== c && !(o.gone > 0) && (o.dir === c.dir || o.parked)) look(o.s, o.off, o.hl, o.hw, o.v, 'car');
      if (tOn) look(truck.s, truck.off, truck.hl, truck.hw, truck.v, 'truck');
      if (tOn && truck.off > 5 && truck.off < 17 && Math.abs(truck.s - S.gas) < 60 && Math.abs(truck.v) > 0.8) look(truck.s, c.off, truck.hl + 5, 1, truck.v, 'tanke'); // an der Tankstelle lassen die Autos den Dumper ein- und ausfahren
      for (const h of T.herden) if (h.wait <= 0 && Math.abs(h.s - c.s) < 60) for (const k of h.list) if (Math.abs(k.u) < 11) look(h.s + k.ds, k.u, k.hl, k.hw + 1.5, 0, 'cow');
      for (const l of W.lights) if (l.state !== 'g') { const d = (l.s - c.dir * 13 - c.s) * c.dir - c.hl; if (d > -1.5 && d < gap && !(l.state === 'y' && d < 6)) { gap = d + 2; block = 'light'; } }
      if (T.railClosed) { const d = (S.rail - c.dir * 9 - c.s) * c.dir - c.hl; if (d > -2 && d < gap) { gap = d + 2; block = 'light'; } }
      if (B0 && (c.dir < 0 ? B0.zuL : B0.zuR)) { c.stau = 0; const d = (B0.s - c.dir * B0.halt - c.s) * c.dir - c.hl; if (d > -2 && d < gap) { gap = d + 2.6; block = 'bau'; } }
      let lane = c.lane; if (B0 && Math.abs(B0.s - c.s) < B0.hl + 24) lane = c.dir > 0 ? 1.6 : 6.9;
      const town = c.s > S.townA && c.s < S.townB; let vm = town ? Math.min(c.vm, 10) : c.vm, want = Math.min(vm, gap < 3.2 ? 0 : Math.sqrt(2 * 4 * (gap - 3.2)));
      if (block === 'truck' && c.v < 1.2 && gap < 16) { c.wait += dt; if (c.wait > 0.7 && !c.honk) { c.honk = true; ev('autohupe', c); } } else if (c.wait > 0 && block !== 'truck') c.wait -= dt * 0.5; else if (c.wait <= 0) c.honk = false;
      if (c.wait > 1.1 && (c.dir !== truck.dir || Math.abs(truck.v) < 0.5)) { if (c.dir !== truck.dir) lane = T.cars.some((o) => o.parked && o.dir === c.dir && (o.s - c.s) * c.dir > -4 && (o.s - c.s) * c.dir < 16) ? 6 : 8; if (c.dir !== truck.dir && Math.abs(truck.off - c.dir * 8) > truck.hw + c.hw + 0.1) want = Math.max(want, 4); }
      if (c.dir !== truck.dir && tOn && Math.abs(c.s - truck.s) < 26 && Math.abs(truck.off) < 3.5) lane = Math.max(lane, 6.6); // Gegenverkehr macht Platz
      c.v += DD.clamp(want - c.v, -11 * dt, 3.4 * dt); const o0 = c.off, creep = c.wait > 1.1 ? 1.2 : block === 'car' && c.v < 0.5 ? 0.5 : 0; c.off = DD.damp(c.off, c.dir * lane, (Math.min(1, c.v / 5) + creep) * 1.6, dt); c.s += c.v * dt * c.dir; c.yaw = DD.damp(c.yaw || 0, DD.clamp(-((c.off - o0) * c.dir) / dt / Math.max(4, c.v), -0.4, 0.4), 6, dt);
      if (c.s < A || c.s > B) respawn(c, truck);
      place(c);
      if (tOn && Math.abs(c.s - truck.s) < c.hl + truck.hl && Math.abs(c.off - truck.off) < c.hw + truck.hw) { c.gone = 2.2; c.hop = 0.9; ev('unfall', c); }
    }
    for (const c of T.cross) { // Querverkehr fährt nur bei Rot auf der Hauptstrasse
      const red = c.l.state === 'r' && c.l.t > L.green + 3.6 && c.l.left > 3.2, stop = -14 - c.hl; let vm = 9, tr = tOn && Math.abs(truck.s - c.l.s) < 13;
      if (c.u < stop + 0.5 && c.u > stop - 24 && (!red || tr)) vm = Math.sqrt(Math.max(0, 2 * 5 * (stop - c.u))); for (const o of T.cross) if (o !== c && o.l === c.l && o.d === c.d) { const d = o.u - c.u - o.hl - c.hl; if (d > 0 && d < 20) vm = Math.min(vm, Math.sqrt(Math.max(0, 8 * (d - 2)))); }
      c.v += DD.clamp(vm - c.v, -12 * dt, 4 * dt); c.u += c.v * dt; if (c.u > 118) c.u = -118 - Math.random() * 20; const x = c.l.x - c.d * 3.4, z = -116 + c.d * c.u; c.m.position.set(x, 0.05, z); c.m.rotation.y = c.d > 0 ? 0 : Math.PI; c.m.visible = Math.abs(c.u) < 119;
      if (tOn && !(c.hit > 0) && Math.abs(truck.s - c.l.s + c.d * 3.4) < truck.hl + c.hw && Math.abs(c.d * c.u - truck.off) < truck.hw + c.hl) { c.hit = 3; ev('unfall', c); c.u = 60; } c.hit = Math.max(0, (c.hit || 0) - dt);
    }
    for (const h of T.herden) {
      if (h.wait > 0) h.wait -= dt; h.run = Math.max(0, h.run - dt); let done = true; const geht = h.wait <= 0;
      for (const k of h.list) { const s = h.s + k.ds; if (geht) { const tr = tOn && Math.abs(truck.s - s) < truck.hl + 1.3 && (truck.off - k.u) * h.dir > 0 && Math.abs(truck.off - k.u) < truck.hw + 2.4; if (!tr) k.u += (h.run > 0 ? h.vr : h.v) * dt * h.dir; } if (k.u * h.dir < 16) done = false; const p = W.at(s, k.u), hop = Math.abs(Math.sin(clock * (h.reihe ? 7 : 6) + k.ds + k.i)) * (h.typ === 'badegast' ? 0.25 : 0.14); k.m.position.set(p.x, W.ground(p.x, p.z) + (geht ? hop : 0) + (h.hit > 2.2 ? Math.sin((3 - h.hit) * 3.9) * 1.6 : 0), p.z); k.m.rotation.set(0, Math.atan2(-p.tz * h.dir, p.tx * h.dir), geht ? Math.sin(clock * 6 + k.i) * 0.06 : 0);
        if (tOn && !(h.hit > 0) && Math.abs(truck.s - s) < truck.hl + 1 && Math.abs(truck.off - k.u) < truck.hw + 0.9) { h.hit = 3; h.run = 5; ev('tier', h); } }
      h.hit = Math.max(0, h.hit - dt); if (done && geht) { h.dir *= -1; h.wait = h.gap; start(h); }
    }
    // Orca: Pause, Blasen im rechten Becken, Sprung ins linke Becken
    for (const o of T.orcas) {
      const D = 2.1, WARN = 1.6, z = T.orcaGap = L.orcaGap; o.t += dt; if (o.t > z + WARN + D) o.t = 0; const u = (o.t - z - WARN) / D, p0 = W.at(o.s), b = o.t > z && u < 0; o.warn = b || u >= 0; o.rest = Math.max(0, z + WARN - o.t);
      if (b && fx && Math.random() < dt * 16) { const q = W.at(o.s, 25); fx.puff(q.x, p0.y + 1, q.z, 1.1, '#ffffff', 2); }
      if (u >= 0) { const off = 25 - 50 * u, h = 4 * u * (1 - u), p = W.at(o.s, off); o.off = off; o.x = p.x; o.z = p.z; o.y = p0.y - 2.5 + h * 10.5; o.m.visible = true; o.m.position.set(p.x, o.y, p.z); const vy = (4 * (1 - 2 * u) * 10.5) / D, vh = 50 / D; o.m.rotation.set(-Math.atan2(vy, vh), Math.atan2(p0.tz, -p0.tx), 0, 'YXZ'); if (!o.da) { o.da = true; spritz(o, 25, fx); ev('platsch', o); } } else { if (o.da) { o.da = false; spritz(o, -25, fx); ev('platsch', o); } o.m.visible = false; o.y = -20; o.off = 25; }
    }
    for (const z of T.zonen) if (z.art === 'flut') { z.t += dt; const u = (z.t % 26) / 26; z.h = DD.smooth(0.36, 0.52, u) * (1 - DD.smooth(0.8, 0.96, u)); z.steigt = u > 0.3 && u < 0.88; z.m.visible = z.h > 0.02; z.m.position.y = -1.5 + z.h * 2.05 + Math.sin(clock * 2) * 0.05; }
    if (L.train) {
      T.trainT -= dt; T.railClosed = T.trainT < 5; if (T.trainT <= 0) { if (T.trainZ === null) T.trainZ = -330; T.trainZ += (DD.sc.zugV || (DD.sc.id === 'wueste' ? 44 : 27)) * dt; T.train.visible = true; T.train.position.set(1200, DD.sc.railY + 0.35, T.trainZ); if (T.trainZ > 330 + 90) { T.train.visible = false; T.trainZ = null; T.trainT = L.train; }
        else if (tOn && !(T.trainHit > 0) && Math.abs(truck.s - S.rail) < truck.hl + 1.8 && T.trainZ + 5 > -72 && T.trainZ - 90 < -52) { T.trainHit = 5; ev('zug'); } if (T.trainZ !== null && T.trainZ - 90 > -50) T.railClosed = false; }
      T.trainHit = Math.max(0, (T.trainHit || 0) - dt);
    } else T.railClosed = false;
    for (const g of W.gates) { g.arm.rotation.x = DD.damp(g.arm.rotation.x, T.railClosed ? 0 : g.d * 1.45, 2.5, dt); g.bl.forEach((b, i) => b.material.color.set(T.railClosed && (clock * 2 + i) % 2 < 1 ? '#ff4b3e' : '#7a3a3a')); }
    for (const b of T.blocks) if (tOn && !b.hit && !b.weg && Math.abs(truck.s - b.s) < truck.hl + b.hl && Math.abs(truck.off - b.off) < truck.hw + b.hw) { b.hit = 2.5; ev('hindernis', b); if (b.rock) { b.weg = true; T.group.remove(b.m); if (fx) for (let i = 0; i < 14; i++) fx.rock(b.m.position.x, b.m.position.y + 1.5, b.m.position.z, 9, 0.6, DD.sc.meer ? '#ffb096' : DD.sc.steine[0], b.m.position.y + 0.2, 1.6); } } else if (b.hit > 0) b.hit = Math.max(0, b.hit - dt);
    DD.mondUpdate(T, dt, truck, ev, fx, clock); DD.einhornUpdate(T, dt, truck, ev, fx, clock);
    for (const d of T.devils) { if (d.ufo) continue; d.t += dt * L.wind; d.off = Math.sin(d.t) * 17; const p = W.at(d.s + Math.sin(d.t * 0.7) * 22, d.off); d.m.position.set(p.x, W.ground(p.x, p.z), p.z); d.m.children.forEach((q, i) => { q.position.x = Math.sin(clock * 5 + i * 0.7) * 0.35 * (1 + i * 0.12); q.position.z = Math.cos(clock * 5 + i * 0.7) * 0.35 * (1 + i * 0.12); }); if (fx && Math.random() < dt * 14) fx.puff(p.x, d.m.position.y + 0.5, p.z, 1.4); d.x = p.x; d.z = p.z; }
  };
  function respawn(c, truck, crash) { const from = c.dir > 0 ? A : B; let s = from + c.dir * 2; for (const o of T.cars) if (o !== c && o.dir === c.dir && !o.parked && Math.abs(o.s - s) < 16) s -= c.dir * 0; if (Math.abs(truck.s - s) < 130 || T.cars.some((o) => o !== c && !o.parked && o.dir === c.dir && Math.abs(o.s - s) < 14)) { c.s = from - c.dir * 0; c.m.visible = false; c.gone = 1.5; c.hop = 0; c.off = c.dir * LANE; return; } c.s = s; c.off = c.dir * LANE; c.lane = LANE; c.v = 8; c.wait = 0; c.gone = 0; c.hop = 0; c.m.visible = true; }
  T.hupe = (truck) => { for (const h of T.herden) if (Math.abs(truck.s - h.s) < 75) { if (h.reihe && h.list.every((k) => Math.abs(k.u) > 12)) h.wait = Math.max(h.wait, 8); else h.run = 4; } for (const c of T.cars) if (!c.parked && c.dir !== truck.dir && Math.abs(c.s - truck.s) < 45 && c.v < 1) c.wait = 2; };
}
