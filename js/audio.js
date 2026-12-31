// Alle Klänge entstehen im Browser, es werden keine Tondateien geladen
{
  let ac, out, mus, eng, e1, e2, eg, lp, on = 1, mOn = 1, nextT = 0, stepN = 0;
  const A = (DD.audio = {
    start() {
      if (ac) { ac.resume(); return; } const X = window.AudioContext || window.webkitAudioContext; if (!X) return; ac = new X(); out = ac.createGain(); out.gain.value = on ? 0.6 : 0; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = mOn ? 0.16 : 0; mus.connect(out);
      e1 = ac.createOscillator(); e2 = ac.createOscillator(); e1.type = 'sawtooth'; e2.type = 'triangle'; lp = ac.createBiquadFilter(); lp.frequency.value = 220; eg = ac.createGain(); eg.gain.value = 0; e1.connect(lp); e2.connect(lp); lp.connect(eg); eg.connect(out); e1.start(); e2.start(); nextT = ac.currentTime + 0.1;
    },
    set(ton, musik) { on = ton; mOn = musik; if (!ac) return; out.gain.setTargetAtTime(on ? 0.6 : 0, ac.currentTime, 0.05); mus.gain.setTargetAtTime(mOn ? 0.16 : 0, ac.currentTime, 0.05); },
    engine(v, load, act) { if (!ac) return; const t = ac.currentTime, f = 34 + v * 3.1 + load * 5; e1.frequency.setTargetAtTime(f, t, 0.08); e2.frequency.setTargetAtTime(f * 1.51, t, 0.08); lp.frequency.setTargetAtTime(160 + v * 22 + load * 140, t, 0.1); eg.gain.setTargetAtTime(act ? 0.1 + load * 0.09 : 0, t, 0.12); },
    tone(f, d = 0.15, type = 'triangle', g = 0.25, at = 0, to = 0, dest = out) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), q = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(g, t + 0.012); q.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(q); q.connect(dest); o.start(t); o.stop(t + d + 0.03); },
    noise(d = 0.4, f = 700, g = 0.35) { if (!ac) return; const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.6; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = b; l.frequency.value = f; q.gain.value = g; s.connect(l); l.connect(q); q.connect(out); s.start(); },
    fx(n) {
      const T = A.tone; ({
        klick: () => T(620, 0.07, 'triangle', 0.18), muenze: () => { T(988, 0.1, 'square', 0.08); T(1319, 0.3, 'square', 0.08, 0.09); }, gut: () => { T(660, 0.12); T(880, 0.2, 'triangle', 0.25, 0.1); }, warn: () => { T(330, 0.16, 'square', 0.09); T(262, 0.26, 'square', 0.09, 0.15); },
        graben: () => A.noise(0.8, 420, 0.5), kippen: () => A.noise(0.9, 750, 0.5), krach: () => { A.noise(0.5, 1400, 0.6); T(140, 0.35, 'square', 0.2, 0, 60); }, hupe: () => { T(175, 0.6, 'sawtooth', 0.16); T(220, 0.6, 'sawtooth', 0.16); T(262, 0.6, 'sawtooth', 0.12); }, auto: () => { T(440, 0.13, 'square', 0.06); T(440, 0.2, 'square', 0.06, 0.2); T(554, 0.13, 'square', 0.05); T(554, 0.2, 'square', 0.05, 0.2); },
        blitz: () => T(1800, 0.18, 'sine', 0.2, 0, 300), hui: () => { T(520, 0.18, 'triangle', 0.2, 0, 900); T(900, 0.25, 'triangle', 0.16, 0.16, 480); }, platsch: () => { A.noise(0.7, 1500, 0.45); A.noise(0.4, 500, 0.4); }, muh: () => T(190, 0.8, 'sawtooth', 0.12, 0, 120), zug: () => [311, 370, 466].forEach((f) => T(f, 1.1, 'sawtooth', 0.07)), glocke: () => T(1050, 0.22, 'triangle', 0.1), tanken: () => T(240 + Math.random() * 40, 0.12, 'sine', 0.2), sieg: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => T(f, 0.28, 'triangle', 0.26, i * 0.13)),
      })[n]?.();
    },
    // Kleine Ukulele-Melodie, läuft in Schleife
    music() { if (!ac || !mOn || !on) { if (ac) nextT = ac.currentTime + 0.1; return; } const ch = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]], mel = [784, 0, 659, 0, 784, 880, 0, 659, 659, 0, 523, 0, 659, 587, 0, 0, 523, 0, 440, 523, 0, 698, 0, 523, 587, 0, 494, 0, 587, 784, 0, 0]; if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05; while (nextT < ac.currentTime + 0.25) { const s = stepN % 32, c = ch[Math.floor(s / 8)], at = nextT - ac.currentTime; if (s % 8 === 0 || s % 8 === 5) A.tone(c[0] / 2, 0.4, 'triangle', 0.6, at, 0, mus); if (s % 2) c.forEach((f, i) => A.tone(f, 0.18, 'triangle', 0.22, at + i * 0.012, 0, mus)); if (mel[s] && Math.floor(stepN / 32) % 3 !== 2) A.tone(mel[s], 0.32, 'triangle', 0.34, at, 0, mus); nextT += 0.19; stepN++; } },
  });
}
