  const knitTex = canvasTex(128, 128, (c) => { c.fillStyle = '#303030'; c.fillRect(0, 0, 128, 128); c.lineCap = 'round'; for (let i = 0; i < 4; i++) for (let j = -1; j < 5; j++) for (const s of [-1, 1]) { const x = 16 + i * 32, y = j * 32; const q = c.createLinearGradient(x, y, x + s * 14, y); q.addColorStop(0, '#8a8a8a'); q.addColorStop(.5, '#f0f0f0'); q.addColorStop(1, '#7a7a7a'); c.strokeStyle = q; c.lineWidth = 11; c.beginPath(); c.moveTo(x + s * 11, y); c.quadraticCurveTo(x + s * 10, y + 16, x + s * 2.5, y + 28); c.stroke(); } }, { srgb: false });
  const twillTex = canvasTex(128, 128, (c) => { c.fillStyle = '#4a4a4a'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if ((i + j) % 4 < 2) { c.fillStyle = (i + j) % 4 ? '#c0c0c0' : '#eaeaea'; c.beginPath(); c.roundRect(i * 8, j * 8, 7.4, 8, 3); c.fill(); } }, { srgb: false });
  const plainTex = canvasTex(128, 128, (c) => { c.fillStyle = '#383838'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = 150 + hash(i, j, 3) * 90; c.fillStyle = `rgb(${v},${v},${v})`; c.beginPath(); if ((i + j) % 2) c.roundRect(i * 8, j * 8 + 1, 8, 6, 3); else c.roundRect(i * 8 + 1, j * 8, 6, 8, 3); c.fill(); } }, { srgb: false });
  function cloth(color, weave, rx, ry, thread) {
    const t = weave.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true;
    const hem = canvasTex(1024, 64, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (const x of [.026, .974]) { const q = c.createLinearGradient((x - .012) * w, 0, (x + .012) * w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(0,0,0,.34)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect((x - .012) * w, 0, .024 * w, h); c.strokeStyle = thread; c.lineWidth = 4.5; c.lineCap = 'round'; for (const y of [5, 37]) { c.beginPath(); c.moveTo(x * w, y); c.lineTo(x * w, y + 20); c.stroke(); } } }, { repeat: [1, 34] });
    const base = new THREE.Color(color);
    return grainy(phys(base, { map: hem, bumpMap: t, bumpScale: 2.6, roughness: .95, sheen: .8, sheenRoughness: .5, sheenColor: base.clone().lerp(new THREE.Color(0xffffff), .5), envMapIntensity: .6 }), { scale: 45, tone: .1, bump: .0015, rough: .05 });
  }

  function folded(w, d, layers, t, m, seed, loose = 1) {
    const path = [], r = t / 2, half = t * .455; let len = 0;
    for (let k = 0; k < layers; k++) {
      const dir = k % 2 ? -1 : 1, y = k * t + r, a = d / 2 - r * 1.2;
      for (let i = 0; i <= 14; i++) path.push([dir * (-a + 2 * a * i / 14), y]);
      if (k < layers - 1) for (let i = 1; i < 8; i++) { const q = i / 8 * Math.PI; path.push([dir * (a + Math.sin(q) * r * 1.25), y + r - Math.cos(q) * r]); }
    }
    const M = 30, ring = []; for (let i = 0; i <= M; i++) ring.push([-1 + 2 * i / M, 1]); ring.push([1.006, .55], [1.009, 0], [1.006, -.55]); for (let i = M; i >= 0; i--) ring.push([-1 + 2 * i / M, -1]); ring.push([-1.006, -.55], [-1.009, 0], [-1.006, .55]);
    const pos = [], uv = [], idx = [], n = ring.length;
    path.forEach(([z, y], i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (i) len += Math.hypot(z - path[i - 1][0], y - path[i - 1][1]);
      const lay = Math.floor(y / t), top = y / (layers * t), slip = (hash(lay, seed, 1) - .5) * .022 * loose;
      ring.forEach(([u, v]) => {
        const x = u * w / 2, edge = Math.abs(u) ** 6, sag = -(Math.abs(u) ** 4) * .012 * loose * top - Math.max(0, Math.abs(z) / (d / 2) - .7) * .03 * loose * top;
        const wave = ((fbm(x * 3.2 + seed, z * 3.2, 2) - .5) * .03 * top + (fbm(x * 9 + seed, z * 9, lay * 3) - .5) * .007) * loose;
        pos.push(x + slip + (fbm(z * 7, seed, lay * 2) - .5) * .03 * edge * loose, y + ny * v * half + wave + sag, z + nz * v * half + (fbm(x * 6, seed, lay) - .5) * .024 * loose * (Math.abs(z) / (d / 2)) ** 4); uv.push((u + 1) / 2, len);
      });
    });
    for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
    for (const [o, s] of [[0, 1], [(path.length - 1) * n, -1]]) for (let j = 1; j < n - 1; j++) s > 0 ? idx.push(o, o + j, o + j + 1) : idx.push(o, o + j + 1, o + j);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return mesh(g, m);
  }
  function clothStack() {
    const g = new THREE.Group();
    g.add(contact(1.2, 1.2));
    const denim = cloth(0x4d6f9c, twillTex, 26, 30, '#e0a043'), items = [[denim, 4, .038], [cloth(0x86b57c, plainTex, 24, 28, '#d9ead2'), 4, .024], [cloth(0xe7c958, knitTex, 17, 20, '#c7a531'), 4, .032], [cloth(0xe2955a, plainTex, 24, 28, '#f6d8b8'), 4, .024], [cloth(0xcf6f6d, knitTex, 17, 20, '#a34c4b'), 4, .03]];
    let y = 0;
    items.forEach(([m, L, t], i) => { const o = folded(.88 - i * .012, .9 - (i % 2) * .02, L, t, m, i * 3.1 + 1); o.position.set((i % 2 ? .014 : -.012), y, (i % 3 - 1) * .01); o.rotation.y = (i % 2 ? .03 : -.025); g.add(o); y += L * t - .002; });
    const shirt = new THREE.Group(), lav = 0xb7b2e2, sm = cloth(lav, plainTex, 40, 46, '#8f89c6'); shirt.position.y = y; shirt.rotation.y = -.02; g.add(shirt);
    shirt.add(folded(.8, .88, 2, .034, sm, 9, .55));
    const top = .069, plain = grainy(phys(0xc0bcea, { roughness: .92, side: THREE.DoubleSide, sheen: .7, sheenColor: new THREE.Color(0xe9e7ff), bumpMap: (() => { const t = plainTex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.needsUpdate = true; return t; })(), bumpScale: 1.6 }), { scale: 45, tone: .06, bump: .001, rough: .04 });
    const strip = canvasTex(64, 1024, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(96,88,150,.75)'; c.lineWidth = 2.6; c.setLineDash([11, 6]); for (const x of [9, 55]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
    const pl = rbox(.062, .007, .66, .003, phys(0xc4c0ec, { roughness: .92, map: strip }), 0, top + .001, .1); shirt.add(pl);
    const btn = new THREE.LatheGeometry([[0, .0025], [.0085, .0025], [.0105, .0055], [.0135, .0052], [.0145, .002], [.0135, 0]].reverse().map(p => new THREE.Vector2(...p)), 28), pearl = phys(0xf6f2e8, { roughness: .2, clearcoat: 1, iridescence: .5 });
    for (let i = 0; i < 5; i++) { const z = -.145 + i * .125; shirt.add(mesh(btn, pearl, 0, top + .005, z)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) shirt.add(mesh(new THREE.CylinderGeometry(.0014, .0014, .001, 8), phys(0x6e678f, { roughness: .9 }), a * .0034, top + .0077, z + b * .0034)); shirt.add(mesh(new THREE.BoxGeometry(.008, .0012, .0014), phys(0x9c95cf), 0, top + .0083, z)); }

    const N = 72, Q = 12, cz = -.275, pos = [], uv = [], idx = [], gap = .16, inner = new THREE.Vector3(), outer = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      const th = gap + (TAU - gap * 2) * i / N, near = Math.max(0, Math.cos(th)) ** 1.6, sx = Math.sin(th), s = Math.sign(sx) || 1;
      inner.set(sx * .125, 0, cz + Math.cos(th) * .098 + near * .03);
      const L = .078 + near * .112, dir = new THREE.Vector3(sx, 0, Math.cos(th)).lerp(new THREE.Vector3(s * .62, 0, .8), near).normalize(); outer.copy(inner).addScaledVector(dir, L);
      for (let q = 0; q <= Q; q++) { const k = q / Q; let p; const h = .058 - near * .012;
        if (k < .3) p = inner.clone().setY(top + h * k / .3); else if (k < .5) { const a = (k - .3) / .2 * Math.PI; p = inner.clone().addScaledVector(dir, .009 * (1 - Math.cos(a))).setY(top + h + Math.sin(a) * .009); } else { const a = (k - .5) / .5; p = inner.clone().addScaledVector(dir, .018).lerp(outer, a).setY(top + h * (1 - a) ** 1.25 + .009); }
        pos.push(p.x, p.y, p.z); uv.push(i / N * 3, k); if (i < N && q < Q) { const a = i * (Q + 1) + q; idx.push(a, a + Q + 1, a + 1, a + 1, a + Q + 1, a + Q + 2); } }
    }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); cg.setIndex(idx); cg.computeVertexNormals(); shirt.add(mesh(cg, plain));
    const edgePts = []; for (let i = 0; i <= N; i++) { const o = (i * (Q + 1) + Q - 1) * 3; edgePts.push(new THREE.Vector3(pos[o], pos[o + 1] + .0022, pos[o + 2])); } const curve = new THREE.CatmullRomCurve3(edgePts), st = [];
    for (let i = 0; i < 110; i++) { const p = curve.getPointAt((i + .5) / 110), t = curve.getTangentAt((i + .5) / 110); st.push({ p, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), t) }); } shirt.add(instances(new THREE.CapsuleGeometry(.0011, .005, 2, 6).rotateZ(Math.PI / 2), phys(0x857ebb, { roughness: .9 }), st));
    shirt.add(print(.085, .046, 340, 184, (c, w, h) => { c.fillStyle = '#fbf9f3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8f89c6'; c.setLineDash([9, 6]); c.lineWidth = 3; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#2b2f55'; c.textAlign = 'center'; c.font = `700 72px ${FONT}`; c.fillText('L', w / 2, 90); c.font = `500 32px ${FONT}`; c.fillText('100% cotton', w / 2, 138); }, top + .004, 0, cz - .02, { roughness: .8 }));

    const wound = canvasTex(32, 256, (c, w, h) => { for (let y = 0; y < h; y += 8) { const q = c.createLinearGradient(0, y, 0, y + 8); q.addColorStop(0, '#404040'); q.addColorStop(.5, '#f2f2f2'); q.addColorStop(1, '#404040'); c.fillStyle = q; c.fillRect(0, y, w, 8); } }, { srgb: false, repeat: [1, 1] });
    const wood = grainy(phys(0xd2a978, { roughness: .6 }), { scale: 90, tone: .28, bump: .0008, stretch: [1, .12, 1] });
    for (const [x, z, k] of [[-.62, .34, 0xc8433c], [-.6, .12, 0x2f6fa8], [-.68, .22, 0xe8b93c]]) {
      const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s); s.add(contact(.22, .22));
      s.add(mesh(new THREE.LatheGeometry([[.012, 0], [.052, 0], [.055, .004], [.055, .014], [.05, .02], [.03, .026], [.03, .13], [.05, .136], [.055, .142], [.055, .152], [.052, .156], [.0135, .156], [.013, .1555], [.012, .15], [.012, 0]].map(p => new THREE.Vector2(...p)), 40), wood));
      s.add(mesh(new THREE.LatheGeometry([[.03, .024], [.044, .029], [.047, .05], [.047, .106], [.044, .127], [.03, .132]].map(p => new THREE.Vector2(...p)), 48), phys(k, { roughness: .55, sheen: 1, sheenColor: new THREE.Color(k).lerp(new THREE.Color(0xffffff), .6), bumpMap: wound, bumpScale: 2 })));
    }
    return g;
  }
