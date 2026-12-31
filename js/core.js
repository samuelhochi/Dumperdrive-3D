// Grundlagen: Mathematik, Zufall, Formen-Baukasten und Cartoon-Materialien
const DD = (window.DD = {});
{
  DD.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  DD.lerp = (a, b, t) => a + (b - a) * t;
  DD.smooth = (a, b, v) => { const t = DD.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  DD.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  DD.angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  DD.rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  DD.noise = (x, y) => {
    const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b;
    const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
    return DD.lerp(DD.lerp(hash(a, b), hash(a + 1, b), s), DD.lerp(hash(a, b + 1), hash(a + 1, b + 1), s), t);
  };
  DD.fbm = (x, y) => DD.noise(x, y) * 0.6 + DD.noise(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + DD.noise(x * 4.3, y * 4.3) * 0.12;
  DD.chf = (n) => (n < 0 ? '−' : '') + 'CHF ' + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '’');
  DD.zeit = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  // Sammelt viele farbige Formen in einer einzigen Geometrie (wenige Zeichenaufrufe = flüssiges Spiel)
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), N3 = new THREE.Matrix3(), C = new THREE.Color();
  class Geo {
    constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
    add(g, color, x = 0, y = 0, z = 0, o = {}) {
      Q.setFromEuler(EU.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'));
      const s = o.s || 1;
      M.compose(V.set(x, y, z), Q, S.set(o.sx || s, o.sy || s, o.sz || s));
      if (o.m) M.premultiply(o.m);
      N3.getNormalMatrix(M);
      C.set(color);
      const P = g.attributes.position, N = g.attributes.normal, off = this.p.length / 3;
      for (let k = 0; k < P.count; k++) {
        V.fromBufferAttribute(P, k).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
        V.fromBufferAttribute(N, k).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
        this.c.push(C.r, C.g, C.b);
      }
      if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(off + g.index.getX(k));
      else for (let k = 0; k < P.count; k++) this.i.push(off + k);
      return this;
    }
    box(w, h, d, c, x, y, z, o) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y, z, o); }
    rbox(w, h, d, c, x, y, z, o = {}) { return this.add(DD.round(w, h, d, o.r ?? 0.2), c, x, y, z, o); }
    cyl(r1, r2, h, c, x, y, z, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, o.n || 14), c, x, y, z, o); }
    sph(r, c, x, y, z, o = {}) { return this.add(new THREE.SphereGeometry(r, o.n || 14, o.n2 || 10), c, x, y, z, o); }
    // Seitenprofil (z, y), in x-Richtung auf Breite w ausgezogen
    side(pts, w, c, x, o) {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))), { depth: w, bevelEnabled: false });
      g.rotateY(-Math.PI / 2); g.translate(w / 2, 0, 0);
      return this.add(g, c, x, 0, 0, o);
    }
    bar(a, b, r, c) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), L = D.length();
      const g = new THREE.CylinderGeometry(r, r, L, 7);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()));
      A.add(B).multiplyScalar(0.5);
      return this.add(g, c, A.x, A.y, A.z);
    }
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.setIndex(this.i);
      g.computeBoundingSphere();
      return g;
    }
    mesh(o = {}) { return DD.mesh(this.build(), o); }
  }
  DD.Geo = Geo;
  // Quader mit weichen Kanten
  DD.round = (w, h, d, r) => {
    r = Math.min(r, w / 2, h / 2, d / 2);
    const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, n = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), sx = Math.sign(x), sy = Math.sign(y), sz = Math.sign(z);
      n.set(x - sx / 6, y - sy / 6, z - sz / 6).normalize();
      P.setXYZ(i, (w / 2 - r) * sx + n.x * r, (h / 2 - r) * sy + n.y * r, (d / 2 - r) * sz + n.z * r);
      N.setXYZ(i, n.x, n.y, n.z);
    }
    return g;
  };
  DD.rock = (seed) => {
    const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position, h = (a) => { const s = Math.sin(a * 91.7 + seed * 13.3) * 4375.5; return s - Math.floor(s); };
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0.78 + 0.4 * h(Math.round(x * 50) + Math.round(y * 50) * 3 + Math.round(z * 50) * 7);
      P.setXYZ(i, x * k, y * k * 0.85, z * k);
    }
    g.computeVertexNormals();
    return g;
  };

  // Drei klare Helligkeitsstufen wie in einem Zeichentrickfilm
  const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  DD.toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  DD.toon2 = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, side: THREE.DoubleSide });
  DD.flat = new THREE.MeshBasicMaterial({ vertexColors: true });
  // Salz: gleiche Schattierung, dazu feine und grobe Körner
  DD.salzMat = () => (DD._salz ||= (() => { const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, color: '#efe9de' }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vK = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; float kz(vec3 p){ return fract(sin(dot(floor(p), vec3(127.1,311.7,74.7)))*43758.5453); }').replace('#include <color_fragment>', '#include <color_fragment>\n float fern = smoothstep(150., 40., length(vViewPosition)); float k1 = kz(vK*8.), k2 = kz(vK*3.7+9.); diffuseColor.rgb *= 1. + ((k1-.5)*.26 + (k2-.5)*.16)*mix(.25,1.,fern); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.57,.48), step(.94,k1)*.55*fern); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.98,.93), step(.965,k2)*.5*fern);'); }; m.customProgramCacheKey = () => 'salz'; return m; })());
  const outline = (t) => {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * ' + t.toFixed(3) + ';');
      s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vec3(.30,.22,.27);');
    };
    m.customProgramCacheKey = () => 'ol' + t;
    return m;
  };
  DD.ol = { big: outline(0.07), small: outline(0.045) };
  DD.mesh = (geo, o = {}) => {
    const m = new THREE.Mesh(geo, o.mat || DD.toon);
    m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
    if (o.ol) { const l = new THREE.Mesh(geo, DD.ol[o.ol]); m.add(l); }
    return m;
  };
  DD.sign = (text, w, h, bg, fg, font = 'Lilita One') => {
    const c = document.createElement('canvas'), k = 512 / w; c.width = 512; c.height = Math.round(h * k);
    const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const draw = () => {
      x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
      x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(12, 12, c.width - 24, c.height - 24);
      const L = text.split('\n'); let s = (c.height * 0.62) / L.length;
      x.font = `${s}px "${font}", sans-serif`;
      const mw = Math.max(...L.map((l) => x.measureText(l).width)); if (mw > c.width - 60) s *= (c.width - 60) / mw;
      x.font = `${s}px "${font}", sans-serif`; x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
      L.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * s * 1.15 + s * 0.05));
      t.needsUpdate = true;
    };
    draw(); document.fonts?.load(`40px "${font}"`).then(draw, () => {});
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }));
  };
}
