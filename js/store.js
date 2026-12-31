// Speichern: im Browser und, falls vorhanden, zusätzlich in der gemeinsamen Rangliste des Artefakts
{
  const K = 'dumperdrive3d.v1', def = { name: '', scores: [], stars: {}, run: null, set: { ton: 1, musik: 1, hilfe: 1, alle: 0, grafik: 1, szene: 'wueste', bagger: 'heute', dumper: 'heute' } };
  let d; try { d = { ...def, ...JSON.parse(localStorage.getItem(K) || '{}') }; d.set = { ...def.set, ...d.set }; } catch { d = structuredClone(def); }
  let db = null, remote = [];
  const S = (DD.store = {
    d,
    save() { try { localStorage.setItem(K, JSON.stringify(d)); } catch { /* privater Modus: Spiel läuft trotzdem */ } },
    add(e) { e.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); d.scores.push(e); d.scores.sort((a, b) => b.pts - a.pts); d.scores = d.scores.slice(0, 200); S.save(); if (db) db.doc('scores/' + e.id).set(e).catch(() => {}); return e.id; },
    list(level) {
      const m = new Map(); for (const e of [...remote, ...d.scores]) if (e && typeof e.name === 'string' && Number.isFinite(e.pts)) m.set(e.id, e); let a = [...m.values()];
      if (level === 'total') { const t = {}, gilt = new Set(DD.scenes.flatMap((s) => s.levels.slice(0, 5).map((L) => L.rang))); for (const e of a) { if (!gilt.has(e.level)) continue; const p = (t[e.name] ??= {}); if (!p[e.level] || p[e.level].pts < e.pts) p[e.level] = e; } return Object.entries(t).map(([name, p]) => { const v = Object.values(p); return { id: name, name, pts: v.reduce((s, e) => s + e.pts, 0), time: v.reduce((s, e) => s + e.time, 0), n: v.length }; }).sort((x, y) => y.pts - x.pts); }
      return a.filter((e) => e.level === level).sort((x, y) => y.pts - x.pts);
    },
open(i) { return i === 0 || !!d.set.alle || !!d.stars[DD.levels[i - 1].id]; },
    onChange: null,
  });
  (async () => { try { db = window.claude?.use ? await window.claude.use('db') : null; if (!db) return; db.collection('scores').onSnapshot((s) => { remote = s.docs.map((x) => ({ ...x.data(), id: x.id })); S.onChange?.(); }, () => {}); } catch { db = null; } })();
}
