  function shrimp(len, seed = 1) {
    const g = new THREE.Group(), V = THREE.Vector3, W = [[0, .04], [.02, .26], [.1, .62], [.24, .92], [.36, 1], [.5, .93], [.65, .76], [.8, .55], [.92, .36], [1, .24]], wAt = t => { let i = 1; while (i < W.length - 1 && W[i][0] < t) i++; const [a, b] = [W[i - 1], W[i]]; return THREE.MathUtils.lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); };
    const N = 110, M = 26, half = len * .105, pts = [new V()], dirs = [], pos = [], col = [], idx = [], phi = t => -.15 + 3.35 * THREE.MathUtils.smoothstep(t, .22, 1.02);
    for (let i = 0; i < N; i++) { const a = phi((i + .5) / N), d = new V(-Math.cos(a), 0, Math.sin(a)); dirs.push(d); pts.push(pts[i].clone().addScaledVector(d, len / N)); }
    dirs.push(dirs[N - 1]);
    const mid = pts[0].clone().add(pts[N]).add(pts[N >> 1]).multiplyScalar(1 / 3); pts.forEach(p => p.sub(mid)); g.add(contact(len * .95, len * .85));
    const segs = [.4, .5, .6, .69, .78, .87, 1], hot = new THREE.Color(0xe2602c), rich = new THREE.Color(0xc33f1c), cream = new THREE.Color(0xf7cfae), c = new THREE.Color();
    const frame = i => ({ d: dirs[i], b: new V(dirs[i].z, 0, -dirs[i].x) });
    const S = (t, a, lift = 0) => { const i = Math.round(t * N), { b } = frame(i), h = half * wAt(t) + lift, y = half * wAt(t) * .72; return pts[i].clone().addScaledVector(b, -Math.cos(a) * h).add(new V(0, half * .72 + Math.sin(a) * (y + lift), 0)); };
    for (let i = 0; i <= N; i++) {
      const t = i / N; let step = 0, near = 0; if (t > .4) { let k = 0; while (segs[k + 1] < t) k++; const q = (t - segs[k]) / (segs[k + 1] - segs[k]); step = q * .07; near = q ** 7; } else near = Math.max(0, (t - .36) / .04) ** 3;
      for (let j = 0; j <= M; j++) {
        const a = j / M * TAU, p = S(t, a, half * (step + (fbm(t * 30, Math.cos(a) * 3, seed) - .5) * .05)); pos.push(p.x, p.y, p.z);
        const belly = (1 - Math.cos(a)) / 2, n = fbm(t * 26 + seed, a * 3, 2); c.copy(hot).lerp(rich, near * .8 + (n - .5) * .9).lerp(cream, THREE.MathUtils.clamp(belly * 1.35 - .5 + (t > .4 ? .12 : -.1) + (n - .5) * .5, 0, .9)); col.push(c.r, c.g, c.b);
        if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const shell = grainy(phys(0xffffff, { vertexColors: true, roughness: .3, clearcoat: .8, clearcoatRoughness: .18, side: THREE.DoubleSide }), { scale: 150, tone: .22, bump: .0007, rough: .12 }); g.add(mesh(geo, shell));
    const limb = phys(0xe8743c, { roughness: .4, clearcoat: .5 }), tube = (p, r, n = 14) => g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), n, r, 6), limb));
    const { d: d0, b: b0 } = frame(0), low = (p, y) => { p.y = y; return p; };
    for (let k = 0; k < 6; k++) { const p = S(.16 + k * .045, Math.PI * .9), i = Math.round((.16 + k * .045) * N), { b, d } = frame(i), L = len * (.2 + .015 * k); tube([p, low(p.clone().addScaledVector(b, L * .5).addScaledVector(d, L * .12), half * 1.0), low(p.clone().addScaledVector(b, L * .82).addScaledVector(d, -L * .16), .012), low(p.clone().addScaledVector(b, L).addScaledVector(d, -L * .38), .006)], len * .0052); }
    for (let k = 0; k < 5; k++) { const t = segs[k] + .05, p = S(t, Math.PI * .95), { b, d } = frame(Math.round(t * N)), o = mesh(new THREE.SphereGeometry(1, 10, 8).scale(len * .012, len * .005, len * .042), limb); o.position.copy(p).addScaledVector(b, len * .03).add(new V(0, -half * .3, 0)); o.quaternion.setFromUnitVectors(new V(0, 0, 1), b.clone().addScaledVector(d, .5).normalize()); g.add(o); }
    const { d: dt } = frame(N), tail = pts[N].clone(); for (const [a, L] of [[-.85, .13], [-.42, .155], [0, .12], [.42, .155], [.85, .13]]) { const f = mesh(new THREE.SphereGeometry(1, 16, 10).scale(len * L / 2, len * .006, len * .03), shell === 0 ? limb : phys(a ? 0xd9501f : 0xe9703a, { roughness: .35, clearcoat: .7 })), v = dt.clone().applyAxisAngle(new V(0, 1, 0), a); f.position.copy(tail).addScaledVector(v, len * L / 2).setY(half * .45 - Math.abs(a) * .012); f.quaternion.setFromUnitVectors(new V(1, 0, 0), v); g.add(f); }
    const nose = S(0, 0).lerp(S(0, Math.PI), .3), ros = mesh(new THREE.ConeGeometry(len * .014, len * .17, 8), limb); ros.position.copy(nose).addScaledVector(d0, -len * .06).addScaledVector(b0, -len * .012); ros.quaternion.setFromUnitVectors(new V(0, 1, 0), d0.clone().negate()); g.add(ros);
    const eye = mesh(new THREE.SphereGeometry(len * .017, 18, 14), phys(0x0a0a0c, { roughness: .08, clearcoat: 1 })); eye.position.copy(S(.035, Math.PI * .5)).addScaledVector(d0, -len * .012); g.add(eye);
    for (const [s, L] of [[1, .8], [-1, 1]]) { const p = S(.01, Math.PI * .7), f = d0.clone().negate(); tube([p, p.clone().addScaledVector(f, L * len * .2).addScaledVector(b0, s * len * .03).setY(half * 1.1), p.clone().addScaledVector(f, L * len * .5).addScaledVector(b0, s * len * .17).setY(.02), p.clone().addScaledVector(f, L * len * .62).addScaledVector(b0, s * len * .46).setY(.007)], len * .0032, 30); }
    return g;
  }
  function beanGeo() {
    const g = new THREE.SphereGeometry(1, 16, 9), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let yy = y > 0 ? y * .62 : y * .2; if (y < 0) yy += .24 * Math.exp(-(((z - .12 * Math.sin(x * 2.6)) / .12) ** 2)) * (1 - x * x * .6); p.setXYZ(i, x * .034, yy * .024, z * .0245); }
    g.computeVertexNormals(); return g;
  }
  function coffeeSack() {
    const g = new THREE.Group(), rnd = lcg(23); g.add(contact(.72, .72, .04, .04));
    const jute = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5a4022'; c.fillRect(0, 0, w, h); const r = lcg(6); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = r(), k = `rgb(${190 + v * 50},${152 + v * 44},${98 + v * 36})`; c.fillStyle = k; c.beginPath(); if ((i + j) % 2) c.roundRect(i * 16 - 1, j * 16 + 3, 18, 10, 4); else c.roundRect(i * 16 + 3, j * 16 - 1, 10, 18, 4); c.fill(); c.strokeStyle = 'rgba(80,54,24,.4)'; c.lineWidth = 1; for (let q = 0; q < 2; q++) { c.beginPath(); if ((i + j) % 2) { c.moveTo(i * 16, j * 16 + 6 + q * 4); c.lineTo(i * 16 + 16, j * 16 + 6 + q * 4); } else { c.moveTo(i * 16 + 6 + q * 4, j * 16); c.lineTo(i * 16 + 6 + q * 4, j * 16 + 16); } c.stroke(); } } }, { repeat: [5, 2] });
    const prof = [[.001, .004], [.15, .004], [.185, .022], [.205, .07], [.207, .13], [.196, .19], [.185, .225], [.19, .245], [.205, .254], [.213, .246], [.211, .232]].map(q => new THREE.Vector2(...q)), geo = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(46), 90), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + (fbm(Math.cos(a) * 2 + 3, Math.sin(a) * 2, y * 7) - .5) * .22 + Math.sin(a * 9 + y * 14) * .012; p.setXYZ(i, x * k, y * (1 + (fbm(Math.cos(a) * 2, Math.sin(a) * 2, 5) - .5) * .16), z * k); }
    g.add(mesh(smoothNormals(geo), phys(0xf0dcb8, { map: jute, bumpMap: jute, bumpScale: 2.2, roughness: .96, side: THREE.DoubleSide })));
    const beans = [], tint = () => new THREE.Color(0x4a2814).lerp(new THREE.Color(0x7a4a26), rnd()), turn = flat => new THREE.Quaternion().setFromEuler(new THREE.Euler(flat ? (rnd() < .5 ? Math.PI : 0) + (rnd() - .5) * .3 : rnd() * 6, rnd() * 6, flat ? (rnd() - .5) * .3 : rnd() * 6));
    for (let i = 0; i < 260; i++) { const r = Math.sqrt(rnd()) * .15, a = rnd() * TAU; beans.push({ p: new THREE.Vector3(Math.cos(a) * r, .212 + .062 * (1 - (r / .18) ** 2) + (rnd() - .5) * .016, Math.sin(a) * r), q: turn(), c: tint() }); }
    for (let i = 0; i < 34; i++) { const a = 1.3 + rnd() * 1.7, r = .24 + rnd() ** 1.6 * .16; beans.push({ p: new THREE.Vector3(Math.cos(a) * r, .012, Math.sin(a) * r), q: turn(true), c: tint() }); }
    g.add(instances(beanGeo(), grainy(phys(0xffffff, { roughness: .4, clearcoat: .3, clearcoatRoughness: .35 }), { scale: 130, tone: .25, bump: .0008, rough: .15 }), beans));
    g.add(mesh(new THREE.CircleGeometry(.186, 40).rotateX(-Math.PI / 2), phys(0x2c170b, { roughness: .9 }), 0, .205, 0));
    return g;
  }
