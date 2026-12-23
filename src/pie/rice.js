  function strandPoints(p0, az, len, phi, n, sway = 0, seed = 0) {
    const pts = [p0.clone()], p = p0.clone(), h = len / n;
    for (let i = 0; i < n; i++) {
      const s = (i + .5) / n, f = phi(s), a = az + (fbm(s * 2.4, seed, 1) - .5) * sway;
      p.add(new THREE.Vector3(Math.cos(a) * Math.sin(f), Math.cos(f), Math.sin(a) * Math.sin(f)).multiplyScalar(h)); pts.push(p.clone());
    }
    return pts;
  }
  const tangentAt = (pts, i) => pts[Math.min(pts.length - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
  const strandGeo = (pos, uv, col, idx) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  function culmGeo(pts, az, radius, color, sides = 9) {
    const pos = [], uv = [], col = [], idx = [], side = new THREE.Vector3(-Math.sin(az), 0, Math.cos(az)), n = pts.length - 1;
    pts.forEach((p, i) => {
      const t = i / n, tan = tangentAt(pts, i), up = new THREE.Vector3().crossVectors(side, tan).normalize(), r = radius(t), c = color(t);
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r;
        pos.push(p.x + side.x * x + up.x * y, p.y + side.y * x + up.y * y, p.z + side.z * x + up.z * y); uv.push(j / sides, t); col.push(c.r, c.g, c.b);
        if (i < n && j < sides) { const q = i * (sides + 1) + j; idx.push(q, q + sides + 1, q + 1, q + 1, q + sides + 1, q + sides + 2); }
      }
    });
    return strandGeo(pos, uv, col, idx);
  }
  function bladeGeo(pts, az, half, color, { twist = 0, seed = 0, fold = .5 } = {}) {
    const pos = [], uv = [], col = [], idx = [], n = pts.length - 1, M = 6, side0 = new THREE.Vector3(-Math.sin(az), 0, Math.cos(az));
    pts.forEach((p, i) => {
      const t = i / n, tan = tangentAt(pts, i), side = side0.clone().applyAxisAngle(tan, twist * t * t), up = new THREE.Vector3().crossVectors(side, tan).normalize();
      const w = half * Math.min(1, .55 + t * 2.2) * (1 - Math.max(0, (t - .3) / .7) ** 1.7) + .0006, f = fold * (1 - t * .7);
      for (let j = 0; j <= M; j++) {
        const u = j / M * 2 - 1, wav = (fbm(t * 9 + seed, u > 0 ? 3 : 8, seed) - .5) * w * .7 * u * u, lift = Math.abs(u) ** 1.4 * w * f + wav, c = color(t, u);
        pos.push(p.x + side.x * w * u + up.x * lift, p.y + side.y * w * u + up.y * lift, p.z + side.z * w * u + up.z * lift); uv.push(j / M, t); col.push(c.r, c.g, c.b);
        if (i < n && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); }
      }
    });
    return strandGeo(pos, uv, col, idx);
  }
  const veinDraw = relief => (c, w, h) => {
    const rnd = lcg(41); c.fillStyle = relief ? '#808080' : '#e4e4e0'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = (i + .5) / 26 * w, k = i % 4 === 0; c.fillStyle = relief ? (k ? '#d8d8d8' : '#a2a2a2') : (k ? 'rgba(255,255,244,.75)' : 'rgba(90,100,70,.28)'); c.fillRect(x - (k ? 1.4 : .9), 0, k ? 2.8 : 1.8, h); }
    c.fillStyle = relief ? '#303030' : 'rgba(255,255,236,1)'; c.fillRect(w * .475, 0, w * .05, h);
    if (relief) return;
    for (let i = 0; i < 700; i++) { c.fillStyle = rnd() > .5 ? `rgba(255,255,230,${.04 + rnd() * .1})` : `rgba(70,80,40,${.04 + rnd() * .12})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 12 + rnd() * 70); }
    for (let i = 0; i < 34; i++) { const x = rnd() * w, y = rnd() * h, r = 1.2 + rnd() * 2.6; c.fillStyle = `rgba(116,66,26,${.25 + rnd() * .4})`; c.beginPath(); c.ellipse(x, y, r, r * (2 + rnd() * 3), 0, 0, 7); c.fill(); }
  };
  const leafSkin = () => phys(0xffffff, { vertexColors: true, map: canvasTex(128, 1024, veinDraw(false)), bumpMap: canvasTex(128, 1024, veinDraw(true), { srgb: false }), bumpScale: .9,
    roughness: .5, side: THREE.DoubleSide, sheen: .35, sheenRoughness: .5, sheenColor: new THREE.Color(0xeaf5bd), envMapIntensity: .8 });

  function spikeletGeo() {
    const L = .0195, g = new THREE.SphereGeometry(1, 10, 7), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), t = (y + 1) / 2, r = Math.sin(Math.PI * Math.min(1, t ** .86)) ** .72 * (1 - .12 * t), rib = 1 + .05 * Math.cos(a * 5);
      p.setXYZ(i, Math.cos(a) * r * .0074 * rib + t * t * .0016, y * L, Math.sin(a) * r * .0054 * rib);
    }
    g.computeVertexNormals();
    const beak = new THREE.ConeGeometry(.0011, .009, 3, 1, true).translate(.0017, L + .0035, 0), foot = new THREE.CylinderGeometry(.0009, .0007, .012, 3, 1, true).translate(0, -L - .005, 0);
    const scale = s => new THREE.SphereGeometry(1, 4, 3).scale(.0022, .0062, .0016).translate(s * .0036, -L + .004, 0);
    return mergeGeometries([g, beak, foot, scale(1), scale(-1)]);
  }
  const husk = relief => (c, w, h) => { c.fillStyle = relief ? '#707070' : '#e9e6de'; c.fillRect(0, 0, w, h); const rnd = lcg(17);
    for (let i = 0; i < 12; i++) { const x = i / 12 * w; c.fillStyle = relief ? '#f0f0f0' : 'rgba(255,250,226,.9)'; c.fillRect(x, 0, w / 34, h); c.fillStyle = relief ? '#303030' : 'rgba(120,78,24,.45)'; c.fillRect(x + w / 34, 0, w / 60, h); }
    for (let i = 0; i < 500; i++) { c.fillStyle = rnd() > .4 ? 'rgba(255,248,214,.25)' : 'rgba(110,70,24,.22)'; c.fillRect(rnd() * w, rnd() * h, 1, 3 + rnd() * 5); }
    if (!relief) { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(120,70,20,.5)'); q.addColorStop(.16, 'rgba(120,70,20,0)'); q.addColorStop(.84, 'rgba(130,140,60,0)'); q.addColorStop(1, 'rgba(130,140,60,.55)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } };
  function ricePlant() {
    const g = new THREE.Group(), rnd = lcg(77), V = THREE.Vector3, C = k => new THREE.Color(k), mix = (a, b, t) => a.clone().lerp(b, THREE.MathUtils.clamp(t, 0, 1)), UP = new V(0, 1, 0);
    g.add(contact(1.1, 1.1));
    const green = C(0x5c9138), lime = C(0x9dbb4e), straw = C(0xd3bb62), brown = C(0x93683a), pale = C(0xdfe6b4), stems = [], blades = [], grains = [], twigs = [], rings = [], plant = new THREE.Group();
    const leafColor = dry => (t, u) => { const edge = Math.abs(u) ** 3 * .25; let c = mix(green, lime, t * .7 + dry * .5); c = mix(c, straw, (t + edge - .82 + dry * .75) * 3.2); c = mix(c, brown, (t + edge - .97 + dry * .22) * 9); return t < .05 ? mix(pale, c, t / .05) : c; };
    const leaf = (p, az, len, phi0, droop, half, dry, seed) => blades.push(bladeGeo(strandPoints(p, az, len, s => phi0 + droop * s ** 1.5 * (1 + (hash(seed, 1, 1) - .5) * .4), 34, .5, seed), az, half, leafColor(dry), { twist: (hash(seed, 2, 2) - .5) * 2.6, seed }));
    const N = 10;
    for (let i = 0; i < N; i++) {
      const az = i / N * TAU + (rnd() - .5) * .45, foot = new V(Math.cos(az) * (.03 + rnd() * .05), .02, Math.sin(az) * (.03 + rnd() * .05)), len = 1.72 + rnd() * .3, lean = .07 + rnd() * .11, n = 72, ear = .7;
      const pts = strandPoints(foot, az, len, s => lean + .16 * s + 2.35 * THREE.MathUtils.smoothstep(s, .6, 1.04) ** 1.25, n, .25, i * 5), nodes = [.12, .27, .44];
      stems.push(culmGeo(pts, az, t => { const k = Math.min(...nodes.map(q => Math.abs(t - q))); return (.0098 - t * .0072) * (1 + .3 * Math.exp(-((k / .007) ** 2))) + (t < .54 ? .0016 * (1 - ((t * 6.2) % 1)) : 0); },
        t => { const k = Math.min(...nodes.map(q => Math.abs(t - q))); return mix(mix(mix(green, lime, .25 + t * 1.3), C(0x5f7030), Math.exp(-((k / .006) ** 2)) * .6), straw, (t - .56) * 2.6); }));
      nodes.forEach((q, k) => {
        const at0 = Math.round((q + .1) * n), p = pts[at0], a = az + (k % 2 ? 1 : -1) * (1.15 + rnd() * .7);
        leaf(p, a, [.72, .86, .8][k] * (.85 + rnd() * .3), .2 + rnd() * .25, [2.1, 1.75, 1.35][k] * (.8 + rnd() * .4), .0165 + rnd() * .004, [.42, .14, 0][k] + rnd() * .12, i * 7 + k);
        const col = mesh(new THREE.TorusGeometry(.0098 - (q + .1) * .0072 + .0006, .0013, 5, 14), phys(0xb9c777, { roughness: .6 })); col.position.copy(p); col.quaternion.setFromUnitVectors(new V(0, 0, 1), tangentAt(pts, at0)); col.updateMatrix(); rings.push(col.geometry.applyMatrix4(col.matrix));
      });
      leaf(pts[Math.round(.6 * n)], az + 2.6 + rnd(), .46 + rnd() * .12, .12 + rnd() * .2, .7 + rnd() * .5, .0185, .05, i * 7 + 5);

      const B = 13;
      for (let b = 0; b < B; b++) {
        const t = ear + (1 - ear) * (b / B) ** .92, q = t * n, i0 = Math.min(n - 1, Math.floor(q)), p = pts[i0].clone().lerp(pts[i0 + 1], q - i0), tan = tangentAt(pts, i0), ba = b * 2.4 + i, L = (.27 - .17 * b / B) * (.85 + rnd() * .3);
        const out = new V(Math.cos(ba), .1, Math.sin(ba)).addScaledVector(tan, 1.5).normalize(), bp = [p], m = 12, d = out.clone(); for (let k = 0; k < m; k++) { d.y -= .16; d.normalize(); bp.push(bp[k].clone().addScaledVector(d, L / m)); }
        const twig = new THREE.CatmullRomCurve3(bp); twigs.push(new THREE.TubeGeometry(twig, 9, .0016, 4));
        const count = Math.round(L / .0125), ripe = .55 + rnd() * .45 - b / B * .1;
        for (let k = 1; k <= count; k++) {
          const u = k / count, bt = twig.getTangentAt(u), sideA = k * 2.2 + b, s0 = new V(Math.cos(sideA), 0, Math.sin(sideA)), s1 = s0.addScaledVector(bt, -s0.dot(bt)).normalize(), dir = bt.clone().addScaledVector(s1, k === count ? .05 : .42 + rnd() * .2).normalize();
          const gp = twig.getPointAt(u).addScaledVector(s1, .0045).addScaledVector(dir, .021), sc = .9 + rnd() * .2, r = rnd();
          grains.push({ p: gp, q: new THREE.Quaternion().setFromUnitVectors(UP, dir).multiply(new THREE.Quaternion().setFromAxisAngle(UP, rnd() * TAU)), s: new V(sc, sc * (.95 + rnd() * .12), sc),
            c: r < .05 ? C(0xa9743a) : mix(C(0xb4b552), mix(C(0xdca745), C(0xf0cf80), rnd()), ripe * 1.5 - rnd() * .35) });
        }
      }
    }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rnd() * .5; leaf(new V(Math.cos(a) * .07, .02, Math.sin(a) * .07), a, .7 + rnd() * .5, .12 + rnd() * .28, .7 + rnd() * 1.1, .0135 + rnd() * .005, .05 + rnd() * .3, 120 + i); }
    for (let i = 0; i < 7; i++) { const a = rnd() * TAU; leaf(new V(Math.cos(a) * .06, .03, Math.sin(a) * .06), a, .34 + rnd() * .22, .7 + rnd() * .4, 1.25, .013, .95, 90 + i); }
    const skin = leafSkin(); plant.add(mesh(mergeGeometries(blades), skin));
    plant.add(mesh(mergeGeometries(rings), phys(0xb9c777, { roughness: .6 })));
    plant.add(mesh(mergeGeometries(stems), phys(0xffffff, { vertexColors: true, map: skin.map, roughness: .5, clearcoat: .15 })));
    plant.add(mesh(mergeGeometries(twigs), phys(0xb9a856, { roughness: .7 })));
    plant.add(instances(spikeletGeo(), phys(0xffffff, { map: canvasTex(192, 128, husk(false)), bumpMap: canvasTex(192, 128, husk(true), { srgb: false }), bumpScale: .8, roughness: .58, sheen: .5, sheenRoughness: .4, sheenColor: C(0xfff0b8) }), grains));

    const mud = new THREE.SphereGeometry(1, 64, 24, 0, TAU, 0, Math.PI / 2), mp = mud.attributes.position;
    for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i), k = 1 + (fbm(x * 2 + 4, z * 2, y * 2) - .5) * .5; mp.setXYZ(i, x * .19 * k, y * .05 * (1 + (fbm(x * 6, z * 6, 1) - .5) * 1.4), z * .19 * k); }
    mud.computeVertexNormals(); g.add(mesh(mud, grainy(phys(0x5b4630, { roughness: .7, clearcoat: .35, clearcoatRoughness: .4 }), { scale: 70, tone: .3, bump: .004, rough: .25 })));
    g.add(plant); g.userData.plant = plant;
    return g;
  }
