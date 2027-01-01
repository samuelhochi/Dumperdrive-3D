// Spielablauf: Laden, Fahren, Tanken, Abladen, Verkaufen
{
  const W = DD.world, S = W.S, T = DD.traffic, E = W.ex, U = () => DD.ui;
  const LEER = 0.5; // leer verbraucht der Dumper halb so viel wie beladen
  const TANK = 800, PRICE = 0.9, CAN = 90, ERLOES = 3100;
  const sag = (t) => U().say(DD.sc.chef, t), funk = (t) => U().say(DD.sc.funk, t); // Bagger- und Funkstimme der Szene
  const G = (DD.game = { mode: 'menu', phase: '', TANK, PRICE, CAN, cam: 0 });
  const inp = (DD.input = { gas: 0, brake: 0, left: 0, right: 0, act: 0 });
  const t = (G.t = { x: 0, z: 0, h: 0, v: 0, s: 10, off: 0, st: 0, p: 0, r: 0, y: 0, dir: 1, hl: 5.2, hw: 2.95, on: false, tilt: 0 });
  const ex = (G.ex = { a: 0.4, r: 14, b: 0, st: 'leer', t: 0, h: 9, c: 0 });
  let ren, scene, cam, truck, exc, flat, fx, ring, arrow, load = 0, time = 0, look = new THREE.Vector3(), camPos = new THREE.Vector3(), snap = true, shake = 0;
  const sun = () => W.setSky(G.L ? G.L.sky : DD.levels[0].sky);

  G.init = (canvas) => {
    ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; G.ren = ren;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(52, 1, 0.5, 5000); G.camera = cam; G.scene = scene;
    W.build(scene); T.init(scene); fx = G.fx = DD.makeFx(scene);
    flat = DD.makeFlatbed(); scene.add(flat.root); G.fahrzeuge(); flatHome();
    ring = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#fff7b0', transparent: true, opacity: 0.95, depthTest: false }), a = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.2, 8, 30), m), b = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 4), m); a.rotation.x = Math.PI / 2; b.rotation.x = Math.PI; b.position.y = 3; ring.add(a, b); ring.renderOrder = 5; a.renderOrder = b.renderOrder = 5; scene.add(ring);
    const g = new DD.Geo(); g.cyl(0, 1.8, 2.4, '#ff6a5a', 0, 0, 0, { rx: Math.PI, n: 18 }); g.cyl(0.65, 0.65, 2, '#ff6a5a', 0, 2, 0, { n: 14 }); arrow = g.mesh({ ol: 'small', cast: false }); scene.add(arrow);
    G.menu(); sun();
  };
  // Bagger und Dumper in den gewählten Farben und mit der Ladung der Szene neu bauen
  G.fahrzeuge = () => {
    const set = DD.store.d.set, alt = [truck, exc]; truck = G.truck = DD.makeTruck(set.dumper, DD.sc); exc = DD.makeExcavator(set.bagger, DD.sc); scene.add(truck.root, exc.root); flat.ware(DD.sc.id);
    exc.root.position.set(E.x, W.floor, E.z); if (alt[0]) { exc.root.position.copy(alt[1].root.position); exc.root.rotation.copy(alt[1].root.rotation); exc.dirt.visible = alt[1].dirt.visible; for (const a of alt) { scene.remove(a.root); a.root.traverse((o) => { o.geometry?.dispose(); if (o.isLight) o.dispose?.(); }); } }
    truck.setLoad(load); truck.setCans(G.mode === 'menu' ? 3 : G.r?.cans || 0); truck.bed.rotation.x = -t.tilt; truck.lamp.intensity = G.L?.night ? 95 : 0; if (G.phase !== 'laden') G.mode === 'menu' && exc.pose(2.5, 14.5, 10.5, 0.2);
  };
  // Szene wechseln: Landschaft neu aufbauen, danach zurück ins Menübild
  G.szene = (id) => { if (W.szene === id) return; DD.setScene(id); DD.store.d.set.szene = id; DD.store.save(); T.herden = []; W.load(); G.fahrzeuge(); if (G.mode === 'menu') G.menu(); };
  const flatHome = () => { flat.root.position.set(W.bay.x, 0, W.bay.z); flat.root.rotation.y = Math.PI / 2; flat.root.visible = true; flat.gone = 0; flat.fill = 0; flat.slabs.forEach((s) => (s.visible = false)); };
  const putTruck = (s, off, dir) => { const p = W.at(s, off); Object.assign(t, { schw: 0, x: p.x, z: p.z, h: Math.atan2(p.tx * dir, p.tz * dir), v: 0, s, off, st: 0, dir, tilt: 0 }); snap = true; };
  G.menu = () => { G.mode = 'menu'; G.phase = ''; G.L = null; G.r = null; W.setSky(DD.levels[0].sky); G.rep = null; T.setup({ cars: 0, crossCars: 0, green: 12, red: 9 }); const s = S.rim + 205; putTruck(s, 1, 1); t.on = false; load = 0.95; truck.setLoad(load); truck.setCans(3); const p = W.at(s + 13, 19); exc.root.position.set(p.x, W.ground(p.x, p.z), p.z); exc.root.rotation.y = p.h; exc.pose(2.5, 14.5, 10.5, 0.2); snap = true; };

  const fresh = (i) => ({ i, cash: 1000, loads: 0, flats: 0, sz: DD.sc.id, fuel: DD.levels[i].fuel, exFuel: DD.levels[i].ex, cans: 0, time: 0, fines: 0, hits: 0, perfect: 0, scoops: 0, ware: 1, tief: 0, phase: 'laden' });
  G.start = (i, run) => {
    G.rep = null; G.schutz = 0;
    const L = (G.L = DD.levels[i]); G.r = run ? { ...fresh(i), ...run, ware: 1, tief: 1 } : fresh(i); G.i = i; G.mode = 'spiel'; sun(); T.setup(L, 3); exc.root.position.set(E.x, W.floor, E.z); exc.root.rotation.y = 0; flatHome();
    if (G.r.loads % 2) { flat.fill = platten(G.r.tief || 1); for (let k = 0; k < flat.fill; k++) flat.slabs[k].visible = true; }
    truck.lamp.intensity = L.night ? 95 : 0; ex.b = 0; ex.st = 'leer'; dirt(false); G.flag = {}; if (G.r.flats >= L.flat) { U().hud(true); fertig(); } else enter(G.r.phase);
  };
  const save = () => { DD.store.d.run = { ...G.r, v: 3, i: G.i, sz: DD.sc.id, phase: G.phase === 'verarbeiten' ? 'rueckfahrt' : G.phase }; DD.store.save(); };
  // Schaden am Dumper: 10 Sekunden Reparatur für CHF 500, danach kurz geschützt. Die Ladung bleibt in der Mulde.
  const platten = () => 5, REP = 10;
  const SCHADEN = { fels: ['Platter Reifen', 'Das Rad wird gewechselt'], stern: ['Platter Reifen', 'Das Rad wird gewechselt'], bau: ['Verbeulte Stossstange', 'Die Stossstange wird gerichtet'], wind: ['Sand im Motor', 'Der Luftfilter wird gereinigt'], orca: ['Wasser im Motor', 'Der Motor wird getrocknet'], meteor: ['Meteoritentreffer', 'Die Beulen werden ausgeklopft'], ufo: ['Bordcomputer gestört', 'Der Bordcomputer startet neu'], drache: ['Glitzer im Motor', 'Der Glitzer wird ausgepustet'], pegasus: ['Hufabdruck auf dem Dach', 'Die Delle wird weggezaubert'] };
  G.schaden = (art, b) => {
    if (G.rep || G.schutz > time) return false; const [was, tut] = SCHADEN[art]; G.rep = { t: REP, art, was, tut, b, rad: art === 'fels' || art === 'stern' ? (b.off > t.off) === (t.dir > 0) ? 1 : 0 : -1 }; t.v = 0; shake = 0.5; G.r.hits++; DD.audio.fx('krach'); G.pay(-500, was + ', Reparatur'); for (let i = 0; i < 8; i++) fx.puff(t.x + Math.sin(t.h) * 5, t.y + 2, t.z + Math.cos(t.h) * 5, 1.5, '#ffffff');
    if (!G.flag.rep) { G.flag.rep = 1; funk('Wir reparieren das gleich! Es dauert zehn Sekunden und kostet CHF 500. Die Ladung bleibt drin.'); } return true;
  };
  function reparatur(dt) {
    const q = G.rep; q.t -= dt; t.v = 0; G.prompt = `${q.tut}: noch ${Math.max(1, Math.ceil(q.t))} Sekunden`; q.k = (q.k || 0) - dt; if (q.k < 0) { q.k = 1.1; DD.audio.fx('klick'); fx.puff(t.x + Math.sin(t.h) * 5, t.y + 1.2, t.z + Math.cos(t.h) * 5, 0.8, '#ffffff'); }
    if (q.t <= 0) { G.rep = null; G.schutz = time + 6; if (q.art === 'bau') putTruck(q.b.s - t.dir * (q.b.hl + 10), -1.2, t.dir); DD.audio.fx('gut'); U().toast('Repariert', 'Gute Fahrt!', 'gut'); }
  }
  function enter(ph) {
    const r = G.r; G.phase = r.phase = ph; G.hold = 0; G.cut = 0; snap = true; t.on = ph === 'fahrt' || ph === 'rueckfahrt'; t.sperre = 0;
    if (ph === 'laden') { putTruck(S.load, 0, 1); load = r.scoops / 10; truck.setLoad(load); ex.a = 0.1; ex.r = 14; ex.st = 'leer'; dirt(false); newSpot(); if (!r.loads && !r.scoops) sag(`Willkommen ${DD.sc.inStart}! Schwenke den Löffel zum leuchtenden Ring und grabe.`); else if (r.cans && r.exFuel < 55) sag('Du hast Diesel dabei, sehr gut! Tanke den Bagger mit einem Kanister.'); }
    if (ph === 'fahrt') { r.scoops = 10; putTruck(S.load, 0, 1); load = r.ware; truck.setLoad(load); G.schutz = 0; T.rocks(); sag(r.loads ? 'Voll beladen! Gute Fahrt.' : `Voll beladen! Fahr ${DD.sc.flach ? '' : 'die Rampe hoch, '}${DD.sc.weg} bis zum ${DD.sc.werk}.`); }
    if (ph === 'rueckfahrt') { r.scoops = 0; putTruck(S.dump + 14, -4.5, -1); load = 0; truck.setLoad(0); T.rocks(); sag(r.cans < 2 ? `Denk an Kanister für den Bagger! Die gibt es an der Tankstelle in ${DD.sc.ort}.` : `Komm zurück ${DD.sc.zumStart}, ich warte auf dich.`); }
    truck.setCans(r.cans); save(); U().hud(true);
  }
  G.pay = (n, why, kind) => { G.r.cash += n; if (n < 0 && kind === 'busse') G.r.fines++; U().toast((n > 0 ? '+' : '') + DD.chf(n), why, n > 0 ? 'gut' : 'schlecht'); DD.audio.fx(n > 0 ? 'muenze' : 'warn'); };

  /* ---------- Bagger ---------- */
  const spots = [[0.35, 14.2], [0.62, 16], [0.2, 16.2], [0.8, 13.6], [0.5, 15], [0.1, 14.6], [0.72, 15.6], [0.3, 15.4], [0.55, 13.4], [0.15, 15.8]];
  const newSpot = () => { G.spot = spots[(G.r.scoops * 3 + G.r.loads) % 10]; const u = [[0, -1.2], [0.9, 1.4], [-0.9, -2.2], [0.5, 0.4], [-0.6, 2]][G.r.scoops % 5]; G.drop = { x: W.spot.x + u[0], z: W.spot.z + 1.6 + u[1] }; };
  const dirt = (v) => { ex.b = v ? 1 : 0; exc.dirt.visible = v; };
  const tip = () => ({ x: E.x + Math.sin(ex.a) * ex.r, z: E.z + Math.cos(ex.a) * ex.r });
  const overBed = (q) => Math.abs(q.x - W.spot.x) < 3.7 && q.z > W.spot.z - 4 && q.z < W.spot.z + 7;
  G.canExc = () => { const r = G.r; if (r.exFuel > 78) { U().toast('Der Bagger ist noch gut betankt', '', 'info'); return; } if (r.cans > 0) { r.cans--; r.exFuel = Math.min(100, r.exFuel + 25); truck.setCans(r.cans); DD.audio.fx('tanken'); U().toast('Bagger betankt', '1 Kanister eingefüllt', 'gut'); } else if (r.exFuel < 5) { r.exFuel += 50; G.pay(-400, 'Notlieferung Diesel für den Bagger'); } else U().toast('Keine Kanister dabei', `Kaufe sie an der Tankstelle in ${DD.sc.ort}`, 'info'); };
  function laden(dt) {
    const r = G.r; if (r.scoops >= 10 && ex.st === 'leer') { G.wait = (G.wait || 0) + dt; if (G.wait > 1.1) { G.wait = 0; G.phase = 'warten'; G.cut = 0; U().fade(() => { r.ware = 1; enter('fahrt'); }); } return; }
    if (ex.st === 'leer' || ex.st === 'voll') {
      ex.va = DD.damp(ex.va || 0, (inp.left - inp.right) * 1.25, 7, dt); ex.vr = DD.damp(ex.vr || 0, (inp.gas - inp.brake) * 6.5, 7, dt); ex.a += ex.va * dt; ex.r = DD.clamp(ex.r + ex.vr * dt, 9.5, 18.6); if (ex.a > 1.25) { ex.a = 1.25; ex.va = 0; } if (ex.a < -2.35) { ex.a = -2.35; ex.va = 0; }
      const q = tip(), dig = Math.abs(DD.angle(ex.a - G.spot[0])) * ex.r < 2.0 && Math.abs(ex.r - G.spot[1]) < 1.8, bed = overBed(q); G.near = ex.st === 'leer' ? dig : bed;
      if (inp.act && !G.actOld) {
        if (ex.st === 'leer') { if (r.exFuel < 5) { U().toast('Der Bagger hat keinen Diesel mehr', r.cans ? 'Fülle einen Kanister ein' : 'Bestelle eine Notlieferung', 'schlecht'); DD.audio.fx('warn'); } else if (dig) { ex.st = 'graben'; ex.t = 0; r.exFuel -= 5; DD.audio.fx('graben'); } else { U().toast('Triff den leuchtenden Ring', DD.sc.ring || (DD.sc.meer ? 'Dort liegt das beste Salz' : 'Dort liegt das beste Gestein'), 'info'); } }
        else { ex.st = 'leeren'; ex.t = 0; ex.ok = bed; ex.perf = Math.hypot(q.x - G.drop.x, q.z - G.drop.z) < 1.25; }
      }
      ex.h = DD.damp(ex.h, ex.a < -0.55 ? 11.6 : ex.st === 'voll' ? 11 : 9.2, 4, dt); ex.c = DD.damp(ex.c, ex.st === 'voll' ? -0.15 : 0.55, 5, dt);
    } else if (ex.st === 'graben') {
      ex.t += dt; const u = ex.t / 1.5, q = tip(); if (u < 0.45) { ex.h = DD.damp(ex.h, 4.6, 9, dt); ex.c = DD.damp(ex.c, 1.25, 8, dt); } else { ex.h = DD.damp(ex.h, 10.5, 5, dt); ex.c = DD.damp(ex.c, -0.15, 7, dt); if (!ex.b) dirt(true); }
      if (u > 0.25 && u < 0.85 && Math.random() < 0.5) { fx.puff(q.x, W.floor + 3.5, q.z, 1.5, DD.sc.staub); fx.rock(q.x, W.floor + 4, q.z, 5, 0.4, DD.sc.steine[0], W.floor + 1); } if (u >= 1) { ex.st = 'voll'; DD.audio.fx('klick'); }
    } else if (ex.st === 'leeren') {
      ex.t += dt; const u = ex.t / 1.1, q = tip(); ex.h = DD.damp(ex.h, ex.ok ? 9.8 : 9, 5, dt); ex.c = DD.damp(ex.c, 1.7, 6, dt);
      if (u > 0.2 && u < 0.75) for (let i = 0; i < 2; i++) fx.rock(q.x + (Math.random() - 0.5) * 2, W.floor + ex.h - 2, q.z + (Math.random() - 0.5) * 2, 2, 0.45, DD.sc.brocken[i], ex.ok ? W.floor + 4.6 : W.floor, 0.8);
      if (u > 0.5 && ex.b) { dirt(false); DD.audio.fx('kippen'); if (ex.ok) { r.scoops++; t.dip = 0.35; if (ex.perf) { r.perfect++; r.cash += 20; U().toast('Perfekt platziert', '+CHF 20', 'gut'); } if (Math.random() < 0.07) G.pay(150, DD.sc.fund ? DD.sc.fund + ' gefunden!' : DD.sc.meer ? 'Perle im Salz gefunden!' : DD.sc.id === 'alpen' ? 'Bergkristall gefunden!' : 'Kupfernugget gefunden!'); fx.puff(q.x, W.floor + 6, q.z, 2, DD.sc.staub); if (r.scoops < 10) newSpot(); else { DD.audio.fx('gut'); U().toast('10 Schaufeln geladen', 'Ab in den Dumper!', 'gut'); } save(); } else { U().toast('Daneben!', 'Diese Schaufel zählt nicht', 'schlecht'); DD.audio.fx('warn'); } }
      if (u >= 1) ex.st = 'leer';
    }
  }

  /* ---------- Dumper fahren ---------- */
  function fahren(dt) {
    if (G.rep) return reparatur(dt); const r = G.r, L = G.L, off0 = Math.abs(t.off) > W.HW + 1.2 && !(Math.abs(t.s - S.gas) < 30 && t.off > 0) && t.s > 60 && t.s < S.dump - 60, dry = r.fuel <= 0;
    const p0 = W.at(t.s - 4), p1 = W.at(t.s + 4), fw = Math.sin(t.h) * p0.tx + Math.cos(t.h) * p0.tz; t.dir = fw >= 0 ? 1 : -1; const slope = ((p1.y - p0.y) / 8) * fw;
    const zone = T.zonen.find((z) => Math.abs(z.s - t.s) < z.hl && z.h > 0.45), eis = zone?.art === 'eis' || zone?.art === 'schwebe' || zone?.art === 'regenbogen', watte = zone?.art === 'watte', schw = zone?.art === 'schwebe', flut = zone?.art === 'flut' || watte; t.schw = DD.damp(t.schw || 0, schw ? 1 : 0, 2.6, dt); if (schw && !G.flag.schw) { G.flag.schw = 1; funk('Hui, wir schweben! In der Schwerelosigkeit bremst und lenkt der Dumper kaum.'); } let vm = (flut ? 0.42 : 1) * (load > 0.05 ? 17 : 21) * (1 - DD.clamp(slope, 0, 0.12) * 2.4) * (off0 ? 0.38 : 1), acc = load > 0.05 ? 3.6 : 5, a = 0; const gas = dry ? 0 : inp.gas, halt = eis ? 0.3 : 1;
    if (gas) a += t.v < -0.2 ? 9 : acc * Math.max(0, 1 - t.v / vm); if (inp.brake) a -= t.v > 0.3 ? 11 * halt : dry ? 0 : t.v > -5 ? 3.5 : 0; if (!gas && !inp.brake) a -= Math.sign(t.v) * Math.min(Math.abs(t.v) / dt, 1.4 + Math.abs(t.v) * 0.06); if (t.v > vm) a -= 5; t.v += a * dt; if (Math.abs(t.v) < 0.05 && !gas && !inp.brake) t.v = 0;
    t.st = DD.damp(t.st, inp.left - inp.right, inp.left || inp.right ? 4 : 8, dt); const ang = ((t.st * 0.55) / (1 + Math.abs(t.v) * 0.075)) * (eis ? 0.5 : 1); if (eis && !schw) { const gl = Math.max(0, Math.abs(t.v) - 6); t.h += Math.sin(time * 1.9) * gl * 0.012 * dt * 3; if (gl > 3 && Math.random() < dt * 14) fx.puff(t.x, t.y + 0.5, t.z, 1, '#ffffff'); if (!G.flag.eis) { G.flag.eis = 1; funk(zone.art === 'regenbogen' ? 'Juhu, die Regenbogenrutsche! Fuss vom Gas, sonst rutschst du von der Spur.' : 'Achtung, Glatteis! Fuss vom Gas, sonst rutschst du von der Spur.'); } } if (flut) { if (Math.abs(t.v) > 1 && Math.random() < dt * 24) fx.puff(t.x + (Math.random() - 0.5) * 7, t.y + 0.8, t.z + (Math.random() - 0.5) * 7, 1.3, watte ? '#ffc2e2' : '#bff0f2', 3); if (!G.flag.flut) { G.flag.flut = 1; funk(watte ? 'Klebrige Zuckerwatte! Hier kommst du nur langsam voran.' : 'Die Flut ist da! Im Wasser kommst du nur langsam voran.'); } } t.h += ((t.v * Math.tan(ang)) / 6.2) * dt;
    if (DD.store.d.set.hilfe && !inp.left && !inp.right && Math.abs(t.v) > 2 && Math.abs(t.s - S.gas) > 40) { const q = W.at(t.s + t.dir * Math.abs(t.v) * 0.45), want = Math.atan2(q.tx * t.dir, q.tz * t.dir), d = DD.angle(want - t.h); if (Math.abs(d) < 0.7) t.h += d * 2.2 * dt; }
    t.x += Math.sin(t.h) * t.v * dt; t.z += Math.cos(t.h) * t.v * dt;
    for (const d of T.devils) { if (d.ufo) { const sn = Math.sin(t.h), cs = Math.cos(t.h), a = d.x - t.x, b = d.z - t.z; if (Math.abs(d.s - t.s) < 70 && !G.flag.ufo) { G.flag.ufo = 1; funk(d.drache ? 'Ein Babydrache! Fahr nicht in seine Glitzerpuste, sonst verstopft der Motor.' : 'Ein Ufo! Fahr nicht in den Traktorstrahl, sonst stürzt der Bordcomputer ab.'); } if (Math.abs(a * sn + b * cs) < t.hl + 1.8 && Math.abs(a * cs - b * sn) < t.hw + 1.8 && G.schaden(d.drache ? 'drache' : 'ufo')) { DD.audio.fx(d.drache ? 'glitzer' : 'ufo'); return; } continue; } const q = Math.hypot(d.x - t.x, d.z - t.z); if (q < 9) { const k = (1 - q / 9) * 7 * dt; const w = W.at(t.s); t.x += -w.tz * Math.sign(t.off - d.off || 1) * k; t.z += w.tx * Math.sign(t.off - d.off || 1) * k; t.h += Math.sin(time * 5) * 0.3 * dt; t.v *= 1 - 0.35 * dt; if (!G.flag.devil) { G.flag.devil = 1; funk('Hui, eine Windhose! Halte an und lass sie vorbeiziehen, sonst gibt es einen Schaden.'); } } const dx = d.x - t.x, dz = d.z - t.z, sn = Math.sin(t.h), cs = Math.cos(t.h); if (Math.abs(dx * sn + dz * cs) < t.hl + 1.2 && Math.abs(dx * cs - dz * sn) < t.hw + 1.2 && G.schaden('wind')) return; }
    for (const o of T.orcas) if (o.m.visible && Math.abs(o.s - t.s) < t.hl + 1.8 && Math.abs(o.off - t.off) < t.hw + 3 && o.y - t.y < 9 && G.schaden('orca')) return;
    let q = W.project(t.x, t.z, t.s); t.s = q.s; t.off = q.off; const lim = W.limits(t.s), c = DD.clamp(t.off, -lim.l + 0.4, lim.r - 0.4);
    if (c !== t.off) { const e = Math.min(Math.abs(c - t.off), 14 * dt + 0.02) * Math.sign(c - t.off), w = W.at(t.s); t.x += -w.tz * e; t.z += w.tx * e; t.off += e; t.v *= 1 - 1.4 * dt; const want = Math.atan2(w.tx * t.dir, w.tz * t.dir); t.h += DD.angle(want - t.h) * Math.min(1, 2 * dt); }
    if ((t.s < 4 && t.dir * t.v < 0) || (t.s > W.len - 9 && t.dir * t.v > 0)) t.v *= 0.8;
    // Verbrauch
    if (r.fuel > 0) { r.fuel = Math.max(0, r.fuel - (0.25 + (gas ? 2.75 * (1 + Math.max(0, slope) * 5) : 0)) * (load > 0.05 ? 1 : LEER) * L.use * 0.9 * dt); if (r.fuel < 160 && !G.flag.low) { G.flag.low = 1; funk('Der Tank ist fast leer. Die Tankstelle ist mitten in ' + DD.sc.ort + '.'); DD.audio.fx('warn'); } if (r.fuel > 300) G.flag.low = 0; }
    else if (Math.abs(t.v) < 0.3 && !G.flag.dry) { G.flag.dry = 1; U().leer(); }
    // Rotlicht, Blitzer, Kollisionen melden sich über T.update
    for (const l of W.lights) { const line = l.s - t.dir * 12.6, f = (t.s + t.dir * t.hl - line) * t.dir, o = t.fl?.[l.s]; if (o !== undefined && o < 0 && f >= 0 && f < 6 && t.v > 0.5 && l.state === 'r' && l.t > G.L.green + 2.9) { G.pay(-200, 'Bei Rot über die Ampel', 'busse'); shake = 0.2; } (t.fl ??= {})[l.s] = f; }
    for (const [s, d] of [[S.radar, 1], [S.radar - 285, -1]]) { if (t.dir === d && Math.abs(t.s - s) < 3 && t.v > 14.2 && !(G.flag.blitz > time)) { G.flag.blitz = time + 8; U().flash(); DD.audio.fx('blitz'); G.pay(-100, `Geblitzt mit ${Math.round(t.v * 3.6)} km/h, erlaubt sind 40`, 'busse'); } }
    // Räder und Staub
    const sp = Math.abs(t.v); if (sp > 3 && !(t.s > S.townA - 50 && t.s < S.townB + 50) && Math.random() < dt * (off0 ? 22 : 11)) { const bx = t.x - Math.sin(t.h) * 5, bz = t.z - Math.cos(t.h) * 5; fx.puff(bx + (Math.random() - 0.5) * 5, t.y + 0.6, bz, 1.1 + sp * 0.04, DD.sc.staub); }
  }
  const crash = (v0) => { t.v = -Math.sign(t.v || 1) * Math.min(4, 1.5 + Math.abs(t.v) * 0.25); shake = 0.5; DD.audio.fx('krach'); G.r.hits++; for (let i = 0; i < 8; i++) fx.puff(t.x + Math.sin(t.h) * 6, t.y + 2, t.z + Math.cos(t.h) * 6, 1.4, '#ffffff'); };
  const ZUG = () => ({ wueste: 'Schnellzug', alpen: 'Alpenexpress', strand: 'Strandbahn', mond: 'Magnetbahn', einhorn: 'Regenbogenexpress' })[DD.sc.id];
  const event = (n, d) => {
    if (G.mode !== 'spiel' || (G.rep && n !== 'platsch' && n !== 'bumm' && n !== 'wieher' && n !== 'autohupe')) return;
    if (n === 'unfall') { crash(); G.pay(-200, 'Blechschaden an einem Auto'); } if (n === 'tier') { crash(); const w = d.typ === 'wanderer', b = d.typ === 'badegast', al = d.typ === 'alien', eh = d.typ === 'einhorn'; DD.audio.fx(eh ? 'wieher' : w || b || al ? 'hui' : 'muh'); G.pay(-150, eh ? 'Einhorn erschreckt! Hupe (H) macht ihm Beine' : al ? 'Alien erschreckt! Hupe (H) macht ihm Beine' : w ? 'Wanderer erschreckt! Hupe (H), dann warten sie' : b ? 'Badegast erschreckt! Hupe (H) macht ihm Beine' : 'Kuh erschreckt! Hupe (H) macht ihr Beine'); }
    if (n === 'bumm') { if (Math.abs(d.s - t.s) < 170) DD.audio.fx('bumm'); return; } if (n === 'wieher') { if (Math.abs(d.s - t.s) < 150) DD.audio.fx('wieher'); return; } if (n === 'pegasus') { G.schaden('pegasus'); return; } if (n === 'meteor') { G.schaden('meteor'); return; } if (n === 'gem') { G.r.cash += 25; DD.audio.fx('gem'); U().toast('+CHF 25', DD.sc.id === 'einhorn' ? 'Zauberstern eingesammelt' : 'Edelstein eingesammelt', 'gut'); return; }
    if (n === 'platsch') { if (Math.abs(d.s - t.s) < 160) DD.audio.fx('platsch'); return; } if (n === 'hindernis') { if (!G.schaden(d.rock ? (DD.sc.meer ? 'stern' : 'fels') : 'bau', d) && !d.rock) t.v = -2 * Math.sign(t.v || 1); } if (n === 'zug') { crash(); t.v = -9 * Math.sign(1); G.pay(-500, ZUG() + ' übersehen'); }
    if (n === 'autohupe') DD.audio.fx('auto'); if (n === 'ausparker') { DD.audio.fx('auto'); U().toast('Achtung', 'Ein Auto parkt aus', 'info'); }
  };
  G.hupe = () => { DD.audio.fx('hupe'); T.hupe(t); };
  G.reset = () => { if (!t.on || G.rep) return; const d = t.dir; putTruck(t.s, 4.5 * d, d); U().toast('Dumper zurück auf die Strasse gestellt', '', 'info'); };
  G.tow = () => { G.r.fuel = TANK / 2; G.pay(-500, 'Abgeschleppt, halber Tank Diesel inbegriffen'); G.flag.dry = 0; };
  G.fuelMax = () => TANK; G.fill = (l) => { const r = G.r, n = Math.min(l, TANK - r.fuel, Math.max(0, r.cash / PRICE)); if (n < 1) return 0; r.fuel += n; r.cash -= n * PRICE; return n; }; G.buyCan = (n) => { const r = G.r; if (n > 0 ? r.cans >= 6 || r.cash < CAN : r.cans <= 0) return false; r.cans += n; r.cash -= n * CAN; truck.setCans(r.cans); return true; };

  function ziele(dt) {
    if (G.rep) return;
    const r = G.r, still = Math.abs(t.v) < 0.7, g = Math.abs(t.s - S.gas) < 11 && t.off > 12.5; G.prompt = null;
    if (t.on && g) { if (still && !G.gasDone) { G.gasDone = true; t.v = 0; U().station(); } else if (!still && !G.gasDone) G.prompt = 'Anhalten zum Tanken'; else if (G.gasDone) G.prompt = 'Leertaste: Tankstelle nochmals öffnen'; if (G.gasDone && inp.act && !G.actOld) U().station(); } else G.gasDone = false;
    if (G.phase === 'fahrt' && Math.abs(t.s - S.dump) < 4.5 && Math.abs(t.off) < 6 && t.dir > 0) {
      if (still || G.hold > 0) { G.prompt = 'Leertaste halten: Mulde kippen'; if (inp.act) { t.v = 0; G.hold += dt; } else G.hold = Math.max(0, G.hold - dt * 0.7); t.tilt = DD.smooth(0, 2.2, G.hold) * 0.85; const k = DD.clamp((G.hold - 0.9) / 2.2, 0, 1); if (k > 0 && inp.act) { load = r.ware * (1 - k); truck.setLoad(load); const bx = t.x - Math.sin(t.h) * 7, bz = t.z - Math.cos(t.h) * 7; for (let i = 0; i < 2; i++) fx.rock(bx + (Math.random() - 0.5) * 2, 3, bz + (Math.random() - 0.5) * 4, 3, 0.55, DD.sc.brocken[i], -1, 0.9); if (Math.random() < 0.3) { fx.puff(bx, 1, bz, 2, DD.sc.staub); DD.audio.noise?.(0.2, 600, 0.12); } } if (G.hold > 3.3) verarbeiten(); }
      else G.prompt = 'Auf dem gelben Rost anhalten';
    } else if (G.phase === 'fahrt') { t.tilt = DD.damp(t.tilt, 0, 3, dt); if (t.s > S.dump + 5 && t.off < 12) G.prompt = 'Zu weit: etwas zurücksetzen'; }
    if (G.phase === 'rueckfahrt') { t.tilt = DD.damp(t.tilt, 0, 3, dt); if (t.s < 46) { G.prompt = 'Anhalten zum Beladen'; if ((still && t.s < 40) || t.s < 16) { t.on = false; G.phase = 'warten'; U().fade(() => enter('laden')); } } }
    if (t.on && !G.prompt) { { const b = T.blocks.find((b) => !b.weg && (b.s - t.s) * t.dir > 0 && (b.s - t.s) * t.dir < (b.rock ? 55 : 95) && Math.abs(b.off - t.off) < b.hw + t.hw + 0.4); if (b) G.prompt = b.rock ? DD.sc.brock + ': ausweichen!' : 'Baustelle: links vorbei, die Autos warten'; else { const h = T.herden.find((h) => h.wait <= 0 && (h.s - t.s) * t.dir > 0 && Math.abs(h.s - t.s) < 80 && h.list.some((k) => Math.abs(k.u) < 12)); if (h) G.prompt = `${h.typ === 'wanderer' ? 'Wanderer' : DD.sc.tier.viele} auf der Strasse: warten oder hupen${document.body.classList.contains('touch') ? '' : ' (H)'}`; } }
      const vorn = (z, m) => (z.s - t.s) * t.dir > -8 && (z.s - t.s) * t.dir < m, zn = T.zonen.find((z) => vorn(z, 75)); if (zn && !G.prompt) { if (zn.art === 'regenbogen') G.prompt = 'Regenbogenrutsche: langsam fahren'; else if (zn.art === 'watte') G.prompt = 'Klebrige Zuckerwatte: hier geht es nur langsam'; else if (zn.art === 'schwebe') G.prompt = 'Schwerelosigkeit: langsam und gerade hindurch'; else if (zn.art === 'eis') G.prompt = 'Glatteis: langsam fahren'; else if (zn.steigt) G.prompt = 'Flut: warten oder langsam durchs Wasser'; }
      { const o = T.orcas.find((o) => vorn(o, 85)); if (o) G.prompt = o.warn ? 'Orca springt: jetzt nicht unten durch!' : `Orca-Becken: nächster Sprung in ${Math.ceil(o.rest)}`; }
      if (T.devils.some((d) => (d.s - t.s) * t.dir > -20 && (d.s - t.s) * t.dir < 90)) G.prompt = DD.sc.id === 'einhorn' ? 'Babydrache: warten, bis er neben der Strasse ist' : DD.sc.id === 'mond' ? 'Ufo: warten, bis der Strahl neben der Strasse ist' : 'Windhose: warten, bis sie neben der Strasse ist'; { const o = T.pegasi?.find((o) => vorn(o, 75)); if (o) G.prompt = o.warn ? 'Pegasus im Tiefflug: jetzt nicht ins rosa Feld!' : `Pegasus-Flugbahn: nächster Flug in ${Math.ceil(o.rest)}`; } if (T.meteore?.some((m) => vorn(m, 60))) G.prompt = 'Meteoriten: meide die leuchtenden Kreise'; if (T.railClosed && Math.abs(t.s - S.rail) < 90 && (S.rail - t.s) * t.dir > 0) G.prompt = ZUG() + ': vor der Schranke anhalten'; const l = W.lights.find((l) => l.state !== 'g' && (l.s - t.dir * 13 - t.s) * t.dir > 0 && Math.abs(l.s - t.s) < 75); if (l) G.prompt = l.state === 'r' ? `Rote Ampel: vor der Linie anhalten (${Math.ceil(l.left)})` : 'Gelb: bremsen'; }
  }

  /* ---------- Steinwerk ---------- */
  function verarbeiten() { const r = G.r; r.loads++; G.neu = platten(); G.phase = 'verarbeiten'; G.prompt = null; t.on = false; G.cut = 0; load = 0; truck.setLoad(0); G.shot = flat.fill; G.sold = false; sag(r.loads % 2 ? 'Erste Hälfte ist drin. Noch eine Fuhre, dann ist der Tieflader voll!' : 'Der Tieflader wird voll. Das gibt Geld!'); r.phase = 'rueckfahrt'; r.scoops = 0; if (r.loads % 2 === 0) { r.flats++; G.erloes = ERLOES; r.cash += G.erloes; } save(); }
  function cut(dt) {
    G.cut += dt; const c = G.cut, dx = W.at(S.dump).x; t.tilt = DD.damp(t.tilt, 0, 1.5, dt);
    if (c < 2.6 && Math.random() < dt * 26) { const k = Math.random(); fx.rock(W.belt.x, 1 + k * 12, -101 + k * 31, 1, 0.55, DD.sc.brocken[k > 0.5 ? 0 : 1], -9, 0.35); } if (c > 1 && c < 6 && Math.random() < dt * 9) fx.puff(dx + 17, 3, -61, 1.2, '#fff');
    for (let i = 0; i < G.neu; i++) { const m = flat.slabs[flat.fill + i], u = (c - 2.2 - i * 0.75) / 1.1; if (!m || u < 0) continue; m.visible = true; if (u >= 1) { if (!m.userData.set) { m.userData.set = 1; DD.audio.fx('klick'); } m.position.copy(m.userData.home); continue; } const h = m.userData.home, L0 = flat.root.worldToLocal(new THREE.Vector3(dx + 17 + Math.min(1, u * 1.6) * 11, 2.7, -64)), k = DD.smooth(0.62, 1, u); m.position.set(DD.lerp(L0.x, h.x, k), DD.lerp(L0.y, h.y, k) + Math.sin(k * Math.PI) * 1.6, DD.lerp(L0.z, h.z, k)); }
    if (c > 7) { const full = G.r.loads % 2 === 0; if (full && !G.sold) { G.sold = true; U().toast('+' + DD.chf(G.erloes), `Ein Tieflader voll mit ${DD.sc.ware} verkauft`, 'gut'); U().bump(); DD.audio.fx('sieg'); fx.confetti(W.bay.x, 6, W.bay.z); } if (full) { flat.gone += dt * (2 + flat.gone * 0.35); flat.root.position.x = W.bay.x + flat.gone * 2.4; if (DD.sc.fliegt) { flat.root.position.y = flat.gone * flat.gone * 0.16; flat.root.rotation.z = 0; if (Math.random() < dt * 20) fx.puff(flat.root.position.x - 8, flat.root.position.y, W.bay.z, 2, DD.sc.id === 'mond' ? '#bff4ff' : ['#ff9ad6', '#ffe07a', '#a8ecff', '#c9adff'][Math.floor(Math.random() * 4)]); } } if (c > (full ? 10.4 : 7.6)) { flat.slabs.forEach((s) => (s.userData.set = 0)); if (full) flatHome(); else flat.fill = G.neu; G.phase = 'warten'; if (G.r.flats >= G.L.flat) fertig(); else U().zurueck(); } }
  }
  G.zurueck = (selbst) => { const r = G.r; if (selbst) U().fade(() => enter('rueckfahrt')); else { r.cash -= 150; r.time += 90; const c0 = r.cash; r.fuel = Math.max(60, r.fuel - 60); G.fill(9999); while (r.cans < 2 && G.buyCan(1)); r.fuel = Math.max(200, r.fuel - 110); U().toast('−' + DD.chf(150 + c0 - r.cash), 'Aushilfsfahrer, Diesel und Kanister', 'schlecht'); U().fade(() => enter('laden')); } };
  function fertig() {
    const r = G.r, L = G.L, tb = Math.max(0, Math.round((L.par - r.time) * 4)), sb = Math.max(0, 800 - r.hits * 150 - r.fines * 150), st = 1 + (r.time <= L.par ? 1 : 0) + (r.hits + r.fines === 0 ? 1 : 0), pts = Math.max(0, Math.round(r.cash + tb + sb));
    G.mode = 'ende'; t.on = false; const d = DD.store.d; d.stars[L.id] = Math.max(d.stars[L.id] || 0, st); d.run = null; DD.store.save(); DD.audio.fx('sieg'); U().ende({ r, L, tb, sb, st, pts, i: G.i });
  }

  /* ---------- Bild ---------- */
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  function kamera(dt) {
    let fov = 52; const asp = cam.aspect;
    if (G.mode === 'menu') { const p = W.at(t.s, t.off), a = p.h + 0.62 + Math.sin(time * 0.13) * 0.16, d = asp < 1 ? 31 : 23, sh = asp < 1 ? 0 : asp > 1.3 ? 6.5 : 3; v1.set(p.x + Math.sin(a) * d, p.y + 5.2, p.z + Math.cos(a) * d); v2.set(p.x + Math.cos(a) * -sh, p.y + (asp < 1 ? 8 : 5.4), p.z + Math.sin(a) * sh); camPos.copy(v1); look.copy(v2); }
    else if (G.phase === 'verarbeiten' || (G.phase === 'warten' && G.cut > 5) || G.mode === 'ende') { const dx = W.at(S.dump).x, c = G.cut || 0; if (c < 1.8) { v1.set(dx - 26, 15, -126); v2.set(dx - 7, 5, -90); } else { v1.set(W.bay.x + 13, 11, W.bay.z - 27); v2.set(W.bay.x - 7, 3.2, W.bay.z + 5); } if (snap) { camPos.copy(v1); look.copy(v2); } }
    else if (G.phase === 'laden') { const m = -0.62 + (ex.a + 0.6) * 0.22, d = asp < 1 ? 44 : 27; if (G.cam === 1) { v1.set(E.x + Math.sin(ex.a) * 1 + Math.cos(ex.a) * 2.4, W.floor + 9.6, E.z + Math.cos(ex.a) * 1 - Math.sin(ex.a) * 2.4); v2.set(E.x + Math.sin(ex.a) * 15, W.floor + 4.5, E.z + Math.cos(ex.a) * 15); fov = 64; } else if (G.cam === 2) { v1.set(E.x - 2, W.floor + 46, E.z - 12); v2.set(E.x - 3, W.floor, E.z + 5); } else { v1.set(E.x - Math.sin(m) * d, W.floor + (asp < 1 ? 31 : 21), E.z - Math.cos(m) * d); v2.set(E.x + Math.sin(m) * 7, W.floor + 4, E.z + Math.cos(m) * 7); } }
    else { const f = t.v < -1 ? 0.6 : 1; v2.set(Math.sin(t.h), 0, Math.cos(t.h)); if (G.cam === 1) { v1.set(t.x, 0, t.z).addScaledVector(v2, 6.1); v1.x += v2.z * 1.9; v1.z -= v2.x * 1.9; v1.y = t.y + 5.0 - t.p * 6; v2.multiplyScalar(30).add(v1); v2.y -= 4 + t.p * 26; fov = 66; camPos.copy(v1); look.copy(v2); } else { const hi = G.cam === 2, d = (hi ? 34 : asp < 1 ? 25 : 20) + Math.abs(t.v) * 0.16; v1.set(t.x, 0, t.z).addScaledVector(v2, -d); v1.y = Math.max(t.y + (hi ? 30 : 11.5), W.ground(v1.x, v1.z) + 5); v2.multiplyScalar(hi ? 12 : 13 * f).add(v1.clone().set(t.x, t.y + 3, t.z)); } if (asp < 1) fov = 62; }
    if (snap) { camPos.copy(v1); look.copy(v2); snap = false; } const k = G.phase === 'laden' ? 5 : G.phase === 'verarbeiten' ? 3 : 6.5; camPos.x = DD.damp(camPos.x, v1.x, k, dt); camPos.y = DD.damp(camPos.y, v1.y, k * 0.7, dt); camPos.z = DD.damp(camPos.z, v1.z, k, dt); look.x = DD.damp(look.x, v2.x, 9, dt); look.y = DD.damp(look.y, v2.y, 6, dt); look.z = DD.damp(look.z, v2.z, 9, dt);
    cam.position.copy(camPos); if (shake > 0 && !DD.ruhig) { shake -= dt; cam.position.x += Math.sin(time * 70) * shake * 0.6; cam.position.y += Math.cos(time * 83) * shake * 0.6; } if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.lookAt(look); for (const l of W.lights) for (const q of l.posts) q.grp.visible = Math.hypot(q.x - camPos.x, q.z - camPos.z) > 23;
  }
  function pose(dt) {
    const f = [Math.sin(t.h), Math.cos(t.h)], a = W.ground(t.x + f[0] * 3.1, t.z + f[1] * 3.1), b = W.ground(t.x - f[0] * 2.9, t.z - f[1] * 2.9), l = W.ground(t.x + f[1] * 2.5, t.z - f[0] * 2.5), r = W.ground(t.x - f[1] * 2.5, t.z + f[0] * 2.5);
    const y = (a + b) / 2, k = snap ? 99 : 9; t.y = DD.damp(t.y, y, k, dt); t.p = DD.damp(t.p, Math.atan2(b - a, 6), k, dt); t.r = DD.damp(t.r, Math.atan2(l - r, 5) * 0.8, k, dt); t.dip = DD.damp(t.dip || 0, 0, 5, dt);
    const heb = (t.schw || 0) * (1.7 + Math.sin(time * 2.1) * 0.55) + (G.rep?.art === 'ufo' ? 2.6 * DD.smooth(REP, REP - 1.5, G.rep.t) * DD.smooth(0, 1.2, G.rep.t) : 0); truck.root.position.set(t.x, t.y + heb, t.z); truck.root.rotation.set(t.p + (t.schw || 0) * Math.sin(time * 1.3) * 0.05, t.h, t.r + (t.schw || 0) * Math.sin(time * 1.7) * 0.07, 'YXZ'); truck.body.position.y = Math.sin(time * 23) * (t.on ? 0.018 : 0.006) - t.dip; truck.body.rotation.z = DD.damp(truck.body.rotation.z, t.st * Math.min(1, Math.abs(t.v) / 12) * 0.05, 5, dt); truck.body.rotation.x = DD.damp(truck.body.rotation.x, inp.brake && t.v > 3 ? 0.025 : inp.gas && t.v < 8 && t.on ? -0.015 : 0, 5, dt); truck.bed.rotation.x = -t.tilt;
    const q0 = G.rep, hub = q0 ? DD.smooth(REP, REP - 0.5, q0.t) * DD.smooth(0, 1, q0.t) : 0; if (q0) { truck.root.rotation.z += (q0.rad === 0 ? -1 : q0.rad === 1 ? 1 : 0) * 0.075 * hub; if (q0.rad < 0) truck.body.position.y += Math.abs(Math.sin(time * 9)) * 0.06; }
    truck.wheels.forEach((w, i) => { const platt = q0 && q0.rad === i; w.piv.scale.y = DD.damp(w.piv.scale.y, platt ? 0.62 : 1, 9, dt); w.piv.position.y = 1.55 * w.piv.scale.y; });
    for (const w of truck.wheels) { w.w.rotation.x += (t.v * dt) / 1.55; if (w.f) w.piv.rotation.y = t.st * 0.45; }
    if (G.phase === 'laden') exc.pose(ex.a, ex.r, ex.h, ex.c);
    const bob = Math.sin(time * 4) * 0.5; ring.visible = G.mode === 'spiel' && G.phase === 'laden' && G.r.scoops < 10 && (ex.st === 'leer' || ex.st === 'voll');
    if (ring.visible) { if (ex.st === 'leer') ring.position.set(E.x + Math.sin(G.spot[0]) * G.spot[1], W.floor + 4.6, E.z + Math.cos(G.spot[0]) * G.spot[1]); else ring.position.set(G.drop.x, W.floor + 6.4, G.drop.z); ring.children[1].position.y = 3 + bob * 0.6; ring.children[0].material.color.set(G.near ? '#7dff9a' : '#fff7b0'); ring.scale.setScalar(1 + bob * 0.08); }
    arrow.visible = G.mode === 'spiel' && t.on; if (arrow.visible) { const z = G.ziel(); const p = W.at(z.s, z.off); arrow.visible = Math.hypot(p.x - t.x, p.z - t.z) > 13; arrow.position.set(p.x, W.ground(p.x, p.z) + (z.gas ? 13 : 10.5) + bob, p.z); arrow.rotation.y = time * 1.5; }
  }
  // Nächstes Ziel: bei wenig Diesel oder fehlenden Kanistern die Tankstelle
  G.ziel = () => { const r = G.r, d = G.phase === 'fahrt' ? 1 : -1, weit = (S.gas - t.s) * d, ahead = weit > (G.zuTanke === d ? -12 : 45), low = r.fuel < (d > 0 ? 330 : 430) * G.L.use, need = low || (d < 0 && r.cans * 25 + r.exFuel < 50); G.zuTanke = need && ahead && r.cash > 60 ? d : 0; if (G.zuTanke) return { s: S.gas, off: 19, gas: true, text: low ? 'Tanken in ' + DD.sc.ort : 'Kanister für den Bagger kaufen' }; return d > 0 ? { s: S.dump, off: 0, text: `Zum ${DD.sc.werk} fahren` } : { s: 28, off: 0, text: 'Zurück ' + DD.sc.zumStart }; };

  let puffT = 0;
  G.step = (dt) => {
    time += dt; const play = G.mode === 'spiel';
    if (play && !G.frei) { if (G.phase !== 'warten') G.r.time += G.phase === 'verarbeiten' ? 0 : dt; if (G.phase === 'laden') laden(dt); else if (t.on) { fahren(dt); ziele(dt); } else if (G.phase === 'verarbeiten') cut(dt); }
    if (G.mode !== 'pause' && !G.frei) { if (G.mode !== 'menu') T.update(dt, t, event, fx); G.actOld = inp.act; }
    puffT -= dt; if (puffT < 0) { puffT = 0.45; const c = W.chimney; if (Math.abs(cam.position.x - c.x) < 500) fx.puff(c.x, c.y, c.z, 3.4, '#ffffff', 3); }
    fx.update(dt); if (G.mode !== 'pause') W.tick?.(dt); pose(dt); DD.audio.engine(G.phase === 'laden' ? 3 + Math.abs(ex.va || 0) * 5 : Math.abs(t.v), G.phase === 'laden' ? (ex.st === 'graben' ? 1 : 0.3) : inp.gas ? 0.7 + load * 0.3 : 0.1, play && !G.frei);
  };
  G.schnitt = () => (snap = true);
  let slow = 0, dpr = 1;
  G.size = () => { const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, DD.store.d.set.grafik ? 1.75 : 1); ren.setPixelRatio(dpr); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); snap = true; };
  G.render = (dt) => { kamera(dt); W.follow(G.phase === 'laden' ? v1.set(E.x - 4, W.floor, E.z + 4) : G.phase === 'verarbeiten' ? v1.set(W.bay.x - 20, 0, -88) : v1.set(t.x, t.y, t.z), cam); ren.render(scene, cam); if (dt > 0.034 && document.visibilityState === 'visible') { if (++slow > 70 && dpr > 0.8) { slow = 0; dpr = Math.max(0.75, dpr * 0.8); ren.setPixelRatio(dpr); ren.setSize(innerWidth, innerHeight, false); } } else slow = Math.max(0, slow - 0.5); };
  let last = 0; G.loop = (now) => { requestAnimationFrame(G.loop); if (G.manual) return; const real = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; if (G.mode !== 'pause') { let d = real; while (d > 0) { const s = Math.min(d, 1 / 60); G.step(s); d -= s + 1e-6; } } else DD.audio.engine(0, 0, false); G.render(real); U().tick(); DD.audio.music(); };
}
