  function barrel() {
    const g = new THREE.Group();
    g.add(contact(1.5, 1.5));
    const P = [[.44, 0], [.468, .008], [.478, .03], [.468, .052], [.456, .06], [.456, .2], [.456, .39], [.47, .405], [.482, .43], [.47, .455], [.456, .47], [.456, .65], [.456, .83], [.47, .845], [.482, .87], [.47, .895],
      [.456, .91], [.456, 1.08], [.456, 1.24], [.468, 1.25], [.478, 1.275], [.468, 1.298], [.452, 1.3], [.44, 1.292], [.436, 1.27], [.42, 1.262], [.3, 1.262], [.29, 1.27], [.275, 1.262], [.001, 1.266]].map(p => new THREE.Vector2(...p));
    const geo = new THREE.LatheGeometry(P, 72), uv = geo.attributes.uv, pp = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, pp.getY(i) / 1.3);
    const paint = canvasTex(1024, 512, (c, w, h) => {
      const rnd = lcg(9), Y = v => (1 - v) * h;
      const img = c.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, n = fbm(x / 40, y / 40, 5) - .5; img.data[i] = 122 + n * 26; img.data[i + 1] = 123 + n * 26; img.data[i + 2] = 117 + n * 24; img.data[i + 3] = 255; }
      c.putImageData(img, 0, 0);
      for (let i = 0; i < 520; i++) { c.fillStyle = `rgba(${175 + rnd() * 60},${175 + rnd() * 55},${165 + rnd() * 50},${.05 + rnd() * .16})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 26, 1); }
      for (let i = 0; i < 40; i++) { const x = rnd() * w, y = Y(.9) + rnd() * 20; c.fillStyle = `rgba(20,20,18,${.1 + rnd() * .22})`; c.fillRect(x, y, 2 + rnd() * 4, 30 + rnd() * 150); }
      for (const [v, s] of [[.02, 60], [.33, 26], [.67, 22]]) {
        for (let i = 0; i < 300; i++) { const x = rnd() * w, y = Y(v) - rnd() * rnd() * s; c.fillStyle = `rgba(${116 + rnd() * 40},${70 + rnd() * 26},${40 + rnd() * 20},${.08 + rnd() * .2})`; c.beginPath(); c.arc(x, y, 1 + rnd() * 3.5, 0, 7); c.fill(); }
      }
      const cx = w * .125;
      c.fillStyle = 'rgba(236,232,220,.92)'; c.textAlign = 'center';
      c.font = 'bold 40px Impact, sans-serif'; c.fillText('DẦU THÔ', cx, Y(.815));
      c.font = 'bold 22px Impact, sans-serif'; c.fillText('CRUDE OIL · 200 L', cx, Y(.745));
      c.fillStyle = '#e8c547'; c.beginPath(); c.ellipse(cx, Y(.5), 42, 54, 0, 0, 7); c.fill();
      c.fillStyle = '#26261f'; c.beginPath(); c.moveTo(cx, Y(.5) - 42); c.quadraticCurveTo(cx + 40, Y(.5) + 14, cx, Y(.5) + 40); c.quadraticCurveTo(cx - 40, Y(.5) + 14, cx, Y(.5) - 42); c.fill();
      c.fillStyle = '#e8c547'; c.beginPath(); c.ellipse(cx - 10, Y(.5) + 14, 6, 13, -.3, 0, 7); c.fill();
      c.save(); c.translate(cx - 62, Y(.2)); c.rotate(Math.PI / 4); c.fillStyle = '#d6382c'; c.fillRect(-26, -26, 52, 52); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(-22, -22, 44, 44); c.restore();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - 62, Y(.2) - 16); c.quadraticCurveTo(cx - 46, Y(.2) + 4, cx - 62, Y(.2) + 12); c.quadraticCurveTo(cx - 78, Y(.2) + 4, cx - 62, Y(.2) - 16); c.fill();
      c.fillStyle = 'rgba(236,232,220,.92)'; c.font = 'bold 24px Impact, sans-serif'; c.textAlign = 'left'; c.fillText('UN 1267', cx - 22, Y(.2) - 2); c.font = '15px sans-serif'; c.fillText('NET 159 KG', cx - 22, Y(.2) + 20);
    });
    g.add(mesh(geo, phys(0xffffff, { map: paint, bumpMap: paint, bumpScale: .25, metalness: .35, roughness: .5, clearcoat: .3, clearcoatRoughness: .4 })));
    const zinc = phys(0xb9bcc0, { metalness: .9, roughness: .35 });
    for (const [x, z, r] of [[-0.22, -0.04, 0.052], [0.22, 0.08, 0.03]]) {
      g.add(mesh(new THREE.CylinderGeometry(r * 1.25, r * 1.25, 0.012, 24), zinc, x, 1.268, z));
      g.add(mesh(new THREE.CylinderGeometry(r, r, 0.03, 6), zinc, x, 1.288, z));
    }

    const pool = new THREE.Shape(), n = 40;
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = .3 * (1 + (fbm(Math.cos(a) * 1.5 + 5, Math.sin(a) * 1.5, 2) - .5) * 1.1); pool[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr * 1.4, Math.sin(a) * rr); }
    const oil = mesh(new THREE.ShapeGeometry(pool), phys(0x0a0907, { roughness: .12, transparent: true, opacity: .93, envMapIntensity: .35 }), 0.42, 0.006, 0.5);
    oil.rotation.x = -Math.PI / 2; oil.rotation.z = -.6; oil.castShadow = false; g.add(oil);
    return g;
  }
  function coal() {
    const g = new THREE.Group(), rnd = lcg(31);
    g.add(contact(1.5, 1.4, 0.15, 0.25));
    const m = grainy(phys(0x222224, { roughness: .38, metalness: .25, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .7, flatShading: true }), { scale: 34, tone: .35, bump: .006, rough: .3, stretch: [1, 2.2, 1] });
    const lump = (r, n = 30) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const y = 1 - (i + .5) / n * 2, rad = Math.sqrt(1 - y * y), th = i * 2.4 + rnd() * .8, k = r * (.78 + rnd() * .32);
        pts.push(new THREE.Vector3(Math.cos(th) * rad * k * 1.2, y * k * .85, Math.sin(th) * rad * k));
      }
      return new ConvexGeometry(pts);
    };
    for (const [x, y, z, r] of [[0, 0.27, 0, 0.36], [0.36, 0.2, 0.38, 0.27], [-0.32, 0.13, 0.4, 0.17]]) {
      const c = mesh(lump(r), m, x, y, z); c.rotation.set(rnd() * 3, rnd() * 3, rnd()); g.add(c);
    }
    for (let i = 0; i < 9; i++) {
      const r = 0.035 + rnd() * 0.06, a = rnd() * TAU, d = 0.45 + rnd() * 0.5;
      const c = mesh(lump(r, 12), m, 0.12 + Math.cos(a) * d, r * .55, 0.25 + Math.sin(a) * d * .8); c.rotation.set(rnd() * 3, rnd() * 3, rnd()); g.add(c);
    }
    const dust = [];
    for (let i = 0; i < 90; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.95, s = .4 + rnd(); dust.push({ p: new THREE.Vector3(0.12 + Math.cos(a) * d, 0.006, 0.25 + Math.sin(a) * d * .8), s: new THREE.Vector3(s, s, s),
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)) }); }
    g.add(instances(new THREE.TetrahedronGeometry(0.014), m, dust));
    return g;
  }
  function fuelPump() {
    const g = new THREE.Group();
    g.add(contact(1.5, 1.2));
    const red = phys(0xe06c48, { roughness: .3, clearcoat: .7, clearcoatRoughness: .12 }), cream = phys(0xf3efe6, { roughness: .35, clearcoat: .6 });
    const chrome = phys(0xd7d9db, { metalness: 1, roughness: .15 });
    g.add(rbox(1.0, 0.1, 0.72, 0.015, phys(0xb9b6ad, { roughness: .95, bumpMap: grainTex, bumpScale: 1.2 }), 0, 0.05, 0));
    const stripes = canvasTex(256, 16, (c, w, h) => { for (let i = -1; i < 17; i++) { c.fillStyle = i % 2 ? '#1d1d1b' : '#f2c230'; c.beginPath(); c.moveTo(i * 16, h); c.lineTo(i * 16 + 16, h); c.lineTo(i * 16 + 32, 0); c.lineTo(i * 16 + 16, 0); c.fill(); } });
    g.add(mesh(new THREE.PlaneGeometry(1.0, 0.06), phys(0xffffff, { map: stripes, roughness: .7 }), 0, 0.05, 0.3605));
    const bolts = [];
    for (const x of [-0.38, 0.38]) for (const z of [-0.26, 0.26]) bolts.push({ p: new THREE.Vector3(x, 0.105, z) });
    g.add(instances(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 6), chrome, bolts));
    g.add(rbox(0.62, 0.96, 0.44, 0.045, red, 0, 0.58, 0));
    g.add(rbox(0.645, 0.045, 0.465, 0.015, chrome, 0, 1.08, 0));
    g.add(rbox(0.62, 0.5, 0.44, 0.045, cream, 0, 1.35, 0));
    g.add(rbox(0.7, 0.06, 0.52, 0.025, red, 0, 1.63, 0));
    const sign = canvasTex(512, 160, (c, w, h) => {
      c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6623f'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14);
      c.fillStyle = '#1f3d6b'; c.textAlign = 'center'; c.font = 'bold 84px Impact, sans-serif'; c.fillText('XĂNG DẦU', w / 2, 112);
    });
    g.add(rbox(0.56, 0.18, 0.07, 0.02, cream, 0, 1.75, 0));
    g.add(mesh(new THREE.PlaneGeometry(0.52, 0.15), lit(sign, 0xe0e0e0), 0, 1.75, 0.0362));
    const lcd = canvasTex(512, 384, (c, w, h) => {
      c.fillStyle = '#0b1517'; c.fillRect(0, 0, w, h);
      [['SỐ TIỀN (đ)', '500.000'], ['SỐ LÍT', '19,623'], ['ĐƠN GIÁ (đ/L)', '25.480']].forEach(([label, val], i) => {
        const y = 12 + i * 124; c.fillStyle = '#13282b'; c.fillRect(14, y, w - 28, 108);
        c.fillStyle = '#6fbdb6'; c.font = 'bold 22px sans-serif'; c.textAlign = 'left'; c.fillText(label, 26, y + 28);
        c.fillStyle = '#8ff3e8'; c.font = 'bold 70px monospace'; c.textAlign = 'right'; c.fillText(val, w - 30, y + 96);
      });
    });
    g.add(rbox(0.5, 0.38, 0.012, 0.01, blackGlass, 0, 1.36, 0.221));
    g.add(mesh(new THREE.PlaneGeometry(0.46, 0.345), lit(lcd, 0xffffff), 0, 1.36, 0.2278));
    const grades = canvasTex(512, 110, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      [['RON 95', '#2e9e5b'], ['E5 RON 92', '#2f6fb5'], ['DO 0,05S', '#e2a91f']].forEach(([n, k], i) => {
        c.fillStyle = k; c.beginPath(); c.roundRect(10 + i * 168, 8, 156, 94, 16); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText(n, 88 + i * 168, 66);
      });
    });
    g.add(mesh(new THREE.PlaneGeometry(0.5, 0.108), phys(0xffffff, { map: grades, transparent: true, roughness: .35, clearcoat: .5 }), 0, 0.96, 0.2212));
    const keys = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) keys.push({ p: new THREE.Vector3(-0.17 + c * 0.062, 0.82 - r * 0.052, 0.226) });
    g.add(rbox(0.21, 0.24, 0.01, 0.006, phys(0x3a3d41, { roughness: .5 }), -0.108, 0.742, 0.221));
    g.add(instances(new RoundedBoxGeometry(0.048, 0.04, 0.014, 2, 0.006), phys(0xe9e9e6, { roughness: .4 }), keys));
    g.add(rbox(0.16, 0.012, 0.006, 0.002, blackPlastic, 0.13, 0.82, 0.222));
    g.add(rbox(0.16, 0.05, 0.008, 0.003, phys(0x3a3d41, { roughness: .5 }), 0.13, 0.72, 0.221));
    const badge = canvasTex(256, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.fillStyle = '#fbfaf5'; c.beginPath(); c.arc(128, 110, 84, 0, 7); c.fill();
      c.fillStyle = '#1f3d6b'; c.beginPath(); c.moveTo(128, 46); c.quadraticCurveTo(192, 132, 128, 168); c.quadraticCurveTo(64, 132, 128, 46); c.fill();
    });
    g.add(mesh(new THREE.PlaneGeometry(0.34, 0.34), phys(0xffffff, { map: badge, transparent: true, roughness: .4, clearcoat: .5 }), 0, 0.38, 0.2212));
    const vents = [];
    for (let i = 0; i < 7; i++) vents.push({ p: new THREE.Vector3(-0.3115, 0.3 + i * 0.035, 0) });
    g.add(instances(new THREE.BoxGeometry(0.004, 0.012, 0.26), blackPlastic, vents));

    g.add(rbox(0.07, 0.34, 0.2, 0.012, blackPlastic, 0.325, 0.9, 0.04));
    const nozzle = new THREE.Group(), grip = phys(0x2e7d4f, { roughness: .45, clearcoat: .3 });
    nozzle.add(rbox(0.05, 0.2, 0.075, 0.018, grip, 0, 0, 0));
    nozzle.add(mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 20, Math.PI), chrome, 0, -0.03, 0.035).rotateY(Math.PI / 2).rotateZ(-Math.PI / 2));
    const spout = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.09, 0), new THREE.Vector3(0, 0.17, 0.02), new THREE.Vector3(0, 0.22, 0.08), new THREE.Vector3(0, 0.23, 0.16)]);
    nozzle.add(mesh(new THREE.TubeGeometry(spout, 16, 0.013, 10), chrome));
    nozzle.position.set(0.385, 0.84, 0.03); nozzle.rotation.x = -0.15;
    g.add(nozzle);
    g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 14), chrome, 0.335, 1.5, -0.08).rotateZ(Math.PI / 2));
    const hose = new THREE.CatmullRomCurve3([new THREE.Vector3(0.36, 1.5, -0.08), new THREE.Vector3(0.47, 1.3, -0.07), new THREE.Vector3(0.5, 0.7, -0.03), new THREE.Vector3(0.47, 0.32, 0.03),
      new THREE.Vector3(0.42, 0.42, 0.05), new THREE.Vector3(0.39, 0.66, 0.035), new THREE.Vector3(0.385, 0.75, 0.03)]);
    g.add(mesh(new THREE.TubeGeometry(hose, 60, 0.024, 12), rubber));
    return g;
  }
