// Speichern: im Browser und, falls vorhanden, zusätzlich in der gemeinsamen Rangliste des Artefakts
{
  const K = 'dumperdrive3d.v1', def = { name: '', scores: [], stars: {}, run: null, set: { ton: 1, musik: 1, hilfe: 1, grafik: 1, szene: 'wueste', bagger: 'heute', dumper: 'heute' } };
  let d; try { d = { ...def, ...JSON.parse(localStorage.getItem(K) || '{}') }; d.set = { ...def.set, ...d.set }; if (d.run?.v !== 3) d.run = null; } catch { d = structuredClone(def); }
  let db = null, remote = [];
  const S = (DD.store = {
    d,
    save() { try { localStorage.setItem(K, JSON.stringify(d)); } catch { /* privater Modus: Spiel läuft trotzdem */ } },
    add(e) { e.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); d.scores.push(e); d.scores.sort((a, b) => b.pts - a.pts); d.scores = d.scores.slice(0, 200); S.save(); if (db) db.doc('scores/' + e.id).set(e).catch(() => {}); return e.id; },
    // Bestes Ergebnis pro Name über alle Szenen und Levels, höchste Punktzahl zuoberst
    list() {
      const ort = {}, best = {}; for (const z of DD.scenes) for (const L of z.levels) ort[L.rang] = `${z.name}, ${L.name}`;
      for (const e of [...remote, ...d.scores]) { if (!e || typeof e.name !== 'string' || !Number.isFinite(e.pts) || !ort[e.level]) continue; const k = e.name.trim().toLowerCase(); if (!best[k] || best[k].pts < e.pts) best[k] = { ...e, ort: ort[e.level] }; }
      return Object.values(best).sort((a, b) => b.pts - a.pts);
    },
    onChange: null,
  });
  (async () => { try { db = window.claude?.use ? await window.claude.use('db') : null; if (!db) return; db.collection('scores').onSnapshot((s) => { remote = s.docs.map((x) => ({ ...x.data(), id: x.id })); S.onChange?.(); }, () => {}); } catch { db = null; } })();
}
