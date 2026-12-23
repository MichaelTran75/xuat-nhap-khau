  const page = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: 0x2a1c0c, opacity: .3 }));
  page.rotation.x = -Math.PI / 2; page.position.y = -0.302; page.receiveShadow = true;
  scene.add(page);
  {
    const geo = new RoundedBoxGeometry(10, 0.3, 10, 3, 0.03);
    const n = geo.attributes.normal, col = [], top = new THREE.Color(0xcdd1cc), side = new THREE.Color(0xb1a89d);
    for (let i = 0; i < n.count; i++) { const c = n.getY(i) > .5 ? top : side; col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    scene.add(mesh(geo, phys(0xffffff, { vertexColors: true, roughness: .92, bumpMap: noiseTex(256, [128, 128, 128], 150, 2.5, [9, 9]), bumpScale: .35 }), 0, -0.15, 0));
  }

  const R = 3.75, H = 0.42, TAU = Math.PI * 2, CENTER = new THREE.Vector3(-0.25, 0, -0.3);
  const DATA = ['ind', 'agr', 'fuel'].map(key => ({ key, share: TRADE.exportGroups[key].share / 100 }));
  const deg = THREE.MathUtils.degToRad;
  const START = deg(9.8);
  const range = {};
  { let a = START; for (const d of DATA) { range[d.key] = [a, a + d.share * TAU]; a += d.share * TAU; } }

  const grainTex = noiseTex(256, [128, 128, 128], 130, 3, [.7, .7]);

  const soilTex = canvasTex(512, 256, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const up = y / h, n = fbm(x / 20, y / 8, 1.3), i = (y * w + x) * 4;
      const strata = Math.sin(up * 15 + n * 5) * .5 + .5, dark = Math.max(0, (up - .68) / .32) ** 1.3, k = .84 + n * .32;
      img.data[i] = (214 - dark * 105 + strata * 12) * k; img.data[i + 1] = (176 - dark * 95 + strata * 9) * k; img.data[i + 2] = (124 - dark * 72 + strata * 5) * k; img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    const rnd = lcg(21);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = rnd() * h * .72, r = 1.5 + rnd() * 4.5;
      c.fillStyle = 'rgba(70,50,30,.45)'; c.beginPath(); c.ellipse(x + 1, y - 1.5, r, r * .7, 0, 0, 7); c.fill();
      c.fillStyle = `rgb(${190 + rnd() * 40},${175 + rnd() * 35},${150 + rnd() * 30})`; c.beginPath(); c.ellipse(x, y, r, r * .7, rnd(), 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(96,66,38,.7)'; c.lineWidth = 1.4;
    for (let i = 0; i < 26; i++) {
      let x = rnd() * w, y = h; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 14; y -= 6 + rnd() * 9; c.lineTo(x, y); }
      c.stroke();
    }
  }, { repeat: [.45, 1] });

  const wallTex = (tex, h) => { const t = tex.clone(); t.repeat.set(tex.repeat.x, 1 / h); t.offset.y = -(1 - h) / h; t.needsUpdate = true; return t; };

  function wedge(aStart, aEnd, h, topM, sideM, bevel = 0.02) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.absarc(0, 0, R, -aStart, -aEnd, true);
    s.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3,
      curveSegments: Math.max(6, Math.ceil((aEnd - aStart) * 48)) });
    geo.rotateX(-Math.PI / 2); geo.translate(0, bevel, 0);
    const m = mesh(geo, [topM, sideM]);
    m.position.copy(CENTER);
    return m;
  }
  const slices = {};
  for (const d of DATA) {
    const [a, b] = range[d.key], mid = (a + b) / 2, g = new THREE.Group();
    if (d.key === 'ind') {
      g.add(wedge(a, b, H, phys(0x6c95b5, { roughness: .62, clearcoat: .1, clearcoatRoughness: .6, bumpMap: grainTex, bumpScale: .2 }),
        phys(0x7095b6, { roughness: .66, bumpMap: grainTex, bumpScale: .2 }), 0.025));
    }
    if (d.key === 'agr') {
      g.add(wedge(a, b, H - 0.1, phys(0x8a6a44), phys(0xffffff, { map: wallTex(soilTex, H - 0.1), roughness: .96, bumpMap: grainTex, bumpScale: .5 }), 0.006));
      const turf = wedge(a, b, 0.1, phys(0x7aa774, { roughness: .95, bumpMap: grainTex, bumpScale: .6 }), phys(0x6f9a62, { roughness: .95 }), 0.02);
      turf.position.y = H - 0.1;
      g.add(turf);
    }
    if (d.key === 'fuel') g.add(wedge(a, b, H, phys(0x8a6a44, { roughness: .9, bumpMap: grainTex, bumpScale: .5 }), phys(0xe9dcc8, { map: wallTex(soilTex, H), roughness: .96 }), 0.006));
    const out = { ind: 0, agr: 0.28, fuel: 0.16 }[d.key];
    g.userData = { key: d.key, dir: new THREE.Vector3(Math.cos(mid), 0, Math.sin(mid)), out, lift: 0, target: 0 };
    scene.add(g);
    slices[d.key] = g;
  }

  const at = (angleDeg, r, y = H + 0.01) => new THREE.Vector3(Math.cos(deg(angleDeg)) * r, y, Math.sin(deg(angleDeg)) * r).add(CENTER);
  const inSlice = (key, t, r, y) => { const [a, b] = range[key]; return at(THREE.MathUtils.radToDeg(a + (b - a) * t), r, y); };

  const aluminium = phys(0xd9dbdc, { metalness: .85, roughness: .32 });
  const whitePlastic = phys(0xf1f0ec, { roughness: .35, clearcoat: .3 });
  const blackPlastic = phys(0x1b1c1e, { roughness: .55 });
  const blackGlass = phys(0x0c0d10, { roughness: .06, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, reflectivity: .6 });
  const gold = phys(0xd8b45c, { metalness: 1, roughness: .28 });
  const solder = phys(0xc9ccd0, { metalness: 1, roughness: .3 });
  const rubber = phys(0x1c1c1c, { roughness: .6, clearcoat: .25 });
  const lit = (tex, k = 0xb4b4b4) => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(k).multiplyScalar(2.1) });
