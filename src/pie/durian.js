  function durianShell(r, sy, half, seed = 1) {
    const V = THREE.Vector3, rnd = lcg(seed * 131 + 7), N = half ? 380 : 460, golden = Math.PI * (3 - Math.sqrt(5));
    const lobe = d => 1 + .05 * (1 - d.y * d.y) * Math.cos(5 * Math.atan2(d.z, d.x));
    const base = d => { const k = r * lobe(d) * (1 + (fbm(d.x * 2.2 + seed * 9, d.y * 2.2, d.z * 2.2) - .5) * .12); return new V(d.x * k, d.y * k * sy, d.z * k); };
    const key = v => `${v.x},${v.y},${v.z}`, dirs = [], tips = [], hgt = [], hi = [], mid = [], id = new Map();
    const cTip = new THREE.Color(0xb89a5e), cValley = new THREE.Color(0x66703a);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + .5) / N * 2, rad = Math.sqrt(1 - y * y), th = golden * i, j = () => (rnd() - .5) * .075;
      const d = new V(Math.cos(th) * rad + j(), y + j(), Math.sin(th) * rad + j()).normalize();
      d.set(Math.fround(d.x), Math.fround(d.y), Math.fround(d.z));
      dirs.push(d); id.set(key(d), i);
      tips.push(new V(j(), j(), j()).add(d).normalize());
      hgt.push(r * (.15 + rnd() * .08) * (.45 + .55 * Math.min(1, (1 - Math.abs(d.y)) / .12)));
      const ripe = fbm(d.x * 1.7 + 5, d.y * 1.7, d.z * 1.7);
      hi.push(new THREE.Color(0xaab062).lerp(new THREE.Color(0xcfc982), rnd()).lerp(new THREE.Color(0xc2a866), Math.max(0, ripe - .5) * .9));
      mid.push(hi[i].clone().lerp(cValley, .32));
    }
    const pos = [], col = [], caps = [], Q = [0, .3, .65, 1];
    const vert = (i, to, k) => {
      const d = tips[i].clone().lerp(to, Q[k]).normalize();
      return [base(d).addScaledVector(d, hgt[i] * (1 - Q[k]) ** 1.3), [cTip, hi[i], mid[i], cValley][k]];
    };
    const tri = (...v) => {
      if (half) {
        const keep = [], cut = [];
        for (let k = 0; k < 3; k++) {
          const a = v[k], b = v[(k + 1) % 3], ina = a[0].x <= 0;
          if (ina) keep.push(a);
          if (ina !== (b[0].x <= 0)) { const f = a[0].x / (a[0].x - b[0].x), p = a[0].clone().lerp(b[0], f); keep.push([p, a[1].clone().lerp(b[1], f)]); cut.push(p); }
        }
        if (cut.length === 2) { const [a, b] = cut, a2 = a.clone().multiplyScalar(.84), b2 = b.clone().multiplyScalar(.84); for (const p of [a, b, b2, a, b2, a2]) caps.push(p.x, p.y, p.z); }
        v = keep;
      }
      for (let k = 1; k < v.length - 1; k++) for (const [p, c] of [v[0], v[k], v[k + 1]]) { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); }
    };
    const sector = (i, p1, p2) => {
      for (let k = 0; k < 3; k++) {
        const a0 = vert(i, p1, k), b0 = vert(i, p2, k), a1 = vert(i, p1, k + 1), b1 = vert(i, p2, k + 1);
        tri(a0, a1, b1); if (k) tri(a0, b1, b0);
      }
    };
    const hp = new ConvexGeometry(dirs).attributes.position;
    for (let f = 0; f < hp.count; f += 3) {
      const c = [0, 1, 2].map(k => new V().fromBufferAttribute(hp, f + k));
      if (half && c.every(p => p.x > .3)) continue;
      const ix = c.map(p => id.get(key(p))), o = c[0].clone().add(c[1]).add(c[2]).normalize();
      for (let k = 0; k < 3; k++) {
        const m1 = c[k].clone().add(c[(k + 1) % 3]).normalize(), m2 = c[k].clone().add(c[(k + 2) % 3]).normalize();
        sector(ix[k], m1, o); sector(ix[k], o, m2);
      }
    }
    const soup = (p, c) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (c) b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.computeVertexNormals(); return b; };
    const g = new THREE.Group();
    g.add(mesh(soup(pos, col), grainy(phys(0xffffff, { vertexColors: true, roughness: .66 }), { scale: 85, tone: .2, bump: .0022, rough: .2, stretch: [1, 1, 1] })));
    if (half) g.add(mesh(soup(caps), phys(0xe9e8ba, { roughness: .88, side: THREE.DoubleSide })));
    g.userData.base = base;
    return g;
  }
  const barkTex = canvasTex(128, 256, (c, w, h) => {
    c.fillStyle = '#74683c'; c.fillRect(0, 0, w, h);
    const rnd = lcg(12);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * w, y = rnd() * h;
      c.strokeStyle = rnd() > .5 ? `rgba(40,34,16,${.2 + rnd() * .3})` : `rgba(168,158,104,${.15 + rnd() * .25})`; c.lineWidth = .8 + rnd() * 1.6;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 5, y + 14 + rnd() * 50); c.stroke();
    }
  });
  function durian() {
    const g = new THREE.Group(), r = 0.45, sy = 1.15;
    g.add(contact(1.3, 1.3));
    const shell = durianShell(r, sy, false, 1); shell.position.y = r * sy + 0.04; g.add(shell);

    const stem = new THREE.Group();
    const prof = [[0, -.03], [.1, -.03], [.07, 0], [.05, .04], [.044, .1], [.05, .125], [.056, .14], [.05, .155], [.04, .17], [.037, .25], [.039, .275], [.036, .285]].map(p => new THREE.Vector2(...p));
    stem.add(mesh(new THREE.LatheGeometry(prof, 20), phys(0xffffff, { map: barkTex, bumpMap: barkTex, bumpScale: .7, roughness: .9 })));
    stem.add(mesh(new THREE.CircleGeometry(0.036, 20).rotateX(-Math.PI / 2), phys(0xcbb884, { roughness: .85 }), 0, 0.2855, 0));
    stem.add(mesh(new THREE.CircleGeometry(0.011, 12).rotateX(-Math.PI / 2), phys(0x8f7a4a, { roughness: .9 }), 0, 0.2862, 0));
    stem.position.set(0, r * sy * 2 + 0.05, 0); stem.rotation.z = 0.16;
    g.add(stem);
    return g;
  }

  const arilDraw = (pale, deep, crease) => (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = fbm(x / 60, y / 60, 6.1), i = (y * w + x) * 4;
      for (let q = 0; q < 3; q++) img.data[i + q] = deep[q] + (pale[q] - deep[q]) * Math.min(1, Math.max(0, (n - .3) * 2.2));
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    const rnd = lcg(31); c.strokeStyle = crease; c.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      let x = rnd() * w, y = rnd() * h; c.lineWidth = 2 + rnd() * 3; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += 10 + rnd() * 16; y += (rnd() - .5) * 16; c.lineTo(x, y); }
      c.stroke();
    }
  };
  const arilM = phys(0xffffff, { map: canvasTex(256, 256, arilDraw([250, 234, 156], [236, 204, 104], 'rgba(196,150,52,.2)'), { repeat: [2, 1.5] }),
    bumpMap: canvasTex(256, 256, arilDraw([190, 190, 190], [96, 96, 96], 'rgba(30,30,30,.3)'), { repeat: [2, 1.5], srgb: false }), bumpScale: .3, emissive: 0xd9a030, emissiveIntensity: .24,
    roughness: .4, sheen: .8, sheenRoughness: .45, sheenColor: new THREE.Color(0xfff0b0), clearcoat: .22, clearcoatRoughness: .5 });
  for (const t of [arilM.map, arilM.bumpMap]) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  function aril(seed, sx, sy, sz, bend = 0) {
    const geo = new THREE.SphereGeometry(1, 60, 40), p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.multiplyScalar(1 + (fbm(v.x * 1.5 + seed, v.y * 1.5, v.z * 1.5) - .5) * .5 + (fbm(v.x * 3.4 + seed, v.y * 3.4, v.z * 3.4) - .5) * .1);
      p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz + bend * v.x * v.x * sz);
    }
    return mesh(smoothNormals(geo), arilM);
  }
  function durianHalf() {
    const inner = new THREE.Group(), r = 0.4, sy = 1.1, shell = durianShell(r, sy, true, 2), R1 = r * 1.08, R2 = r * sy * 1.08;
    inner.add(shell);
    const rim = [];
    for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, p = shell.userData.base(new THREE.Vector3(0, Math.sin(a), -Math.cos(a))); rim.push(new THREE.Vector2(-p.z, p.y)); }
    const face = new THREE.Shape(rim);
    const back = new THREE.ShapeGeometry(face); back.scale(.9, .9, 1); back.rotateY(Math.PI / 2); back.translate(-0.06, 0, 0);
    inner.add(mesh(back, phys(0xd6c68c, { roughness: .9 })));
    const cham = [-1, 1].map(s => ({ x: s * .4 * r, y: -.01, rx: .29 * r, ry: .6 * r * sy }));
    for (const ch of cham) face.holes.push(new THREE.Path().absellipse(ch.x, ch.y, ch.rx, ch.ry, 0, TAU, true));
    const cut = canvasTex(512, 512, (c, w, h) => {
      const rnd = lcg(8), px = w / 2 / R1, py = h / 2 / R2;
      const g = c.createRadialGradient(256, 256, 190, 256, 256, 250);
      g.addColorStop(0, '#f4edd6'); g.addColorStop(.5, '#ebe9c4'); g.addColorStop(.8, '#bcc682'); g.addColorStop(1, '#8a9646');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.lineWidth = 1;
      for (let i = 0; i < 900; i++) {
        const a = rnd() * TAU, r0 = 40 + rnd() * 150, l = 14 + rnd() * 40;
        c.strokeStyle = `rgba(176,160,112,${.07 + rnd() * .16})`; c.beginPath(); c.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); c.lineTo(256 + Math.cos(a + .06) * (r0 + l), 256 + Math.sin(a + .06) * (r0 + l)); c.stroke();
      }
      const core = c.createLinearGradient(256 - 26, 0, 256 + 26, 0); core.addColorStop(0, 'rgba(233,220,170,0)'); core.addColorStop(.5, 'rgba(233,220,170,.8)'); core.addColorStop(1, 'rgba(233,220,170,0)');
      c.fillStyle = core; c.fillRect(230, 40, 52, 430);
      for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(170,150,96,.35)'; const x = 240 + rnd() * 32, y = 50 + rnd() * 380; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 4, y + 12 + rnd() * 30); c.stroke(); }
      for (const ch of cham) {
        const x = 256 + ch.x * px, y = 256 - ch.y * py;
        c.strokeStyle = 'rgba(226,198,110,.55)'; c.lineWidth = 16; c.beginPath(); c.ellipse(x, y, ch.rx * px + 6, ch.ry * py + 6, 0, 0, 7); c.stroke();
        c.strokeStyle = 'rgba(150,128,74,.6)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, ch.rx * px + 1, ch.ry * py + 1, 0, 0, 7); c.stroke();
      }
    });
    cut.repeat.set(.5 / R1, .5 / R2); cut.offset.set(.5, .5);
    const slab = new THREE.ExtrudeGeometry(face, { depth: 0.07, bevelEnabled: false, curveSegments: 28 });
    slab.rotateY(Math.PI / 2); slab.translate(-0.066, 0, 0);
    inner.add(mesh(slab, [phys(0xffffff, { map: cut, roughness: .88, color: new THREE.Color(1.5, 1.34, 1.0) }), phys(0xa3ab5c, { roughness: .9 })]));
    for (const [i, ch] of cham.entries()) for (const [k, y, s, rot] of [[0, .125, 1, .25], [1, -.13, 1.06, -.3]]) {
      const pd = aril(i * 7 + k * 3 + 1, .085 * s, .14 * s, .105 * s);
      pd.position.set(-0.004, ch.y + y, -ch.x); pd.rotation.x = rot * (i ? -1 : 1); inner.add(pd);
    }
    inner.rotation.z = -0.22;
    inner.position.y = r * sy * 0.92 + 0.05;
    const w = new THREE.Group(); w.add(contact(1.05, 1.0, -0.16), inner); return w;
  }
  function pod(seed) {
    const m = aril(seed, .17, .075, .1, .22); m.position.y = 0.072;
    const w = new THREE.Group(); w.add(contact(.6, .36), m); return w;
  }
