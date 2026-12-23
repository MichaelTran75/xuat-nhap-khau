  const fishPts = new THREE.CatmullRomCurve3([[0, .006, .006], [.03, .05, .034], [.1, .1, .072], [.22, .145, .112], [.38, .168, .138], [.55, .15, .125], [.72, .105, .088], [.87, .056, .05], [.96, .04, .038], [1, .042, .04]]
    .map(p => new THREE.Vector3(...p))).getPoints(200);
  const fishAt = t => { let i = 1; while (i < fishPts.length - 1 && fishPts[i].x < t) i++; const a = fishPts[i - 1], b = fishPts[i]; return a.clone().lerp(b, THREE.MathUtils.clamp((t - a.x) / (b.x - a.x), 0, 1)); };

  const gillEdge = (c, h) => { c.moveTo(168, 0); c.bezierCurveTo(204, h * .2, 226, h * .45, 215, h * .62); c.bezierCurveTo(206, h * .8, 192, h * .95, 180, h); };
  const headPath = (c, h) => { c.beginPath(); gillEdge(c, h); c.lineTo(0, h); c.lineTo(0, 0); c.closePath(); };
  const fishScales = [];
  for (let col = 74; col > 10; col--) {
    const x = col * 14, p = fishAt(Math.min(1, x / 1024)), px = 512 / (p.y + p.z), step = .0105;
    for (let d = -p.y + (col % 2) * step / 2; d < p.z + step; d += step) fishScales.push([x, (d + p.y) * px, step * px]);
  }
  const fishSkin = canvasTex(2048, 1024, (c) => {
    const w = 1024, h = 512;
    const stops = [[0, 26, 48, 66], [.3, 44, 82, 104], [.45, 96, 134, 150], [.56, 200, 210, 214], [.7, 222, 227, 228], [.84, 244, 245, 242], [1, 250, 250, 247]];
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const a = y / h; let k = 1; while (stops[k][0] < a) k++;
      const s0 = stops[k - 1], s1 = stops[k], f = (a - s0[0]) / (s1[0] - s0[0]);
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, n = (fbm(x / 14, y / 14, 2) - .5) * 22;
        for (let q = 0; q < 3; q++) img.data[i + q] = s0[q + 1] + (s1[q + 1] - s0[q + 1]) * f + n;
        img.data[i + 3] = 255;
      }
    }
    const plain = document.createElement('canvas'); plain.width = w; plain.height = h; plain.getContext('2d').putImageData(img, 0, 0);
    c.scale(2, 2); c.drawImage(plain, 0, 0);
    const rnd = lcg(4);
    c.strokeStyle = 'rgba(10,24,36,.42)'; c.lineWidth = 8; c.lineCap = 'round';
    for (let x = 240; x < w; x += 24 + rnd() * 10) { c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 14, h * .13, x - 14, h * .27, x + 6 + rnd() * 10, h * (.39 + rnd() * .09)); c.stroke(); }
    const band = c.createLinearGradient(0, h * .4, 0, h * .64);
    band.addColorStop(0, 'rgba(120,190,170,0)'); band.addColorStop(.4, 'rgba(120,190,170,.2)'); band.addColorStop(.75, 'rgba(226,204,150,.16)'); band.addColorStop(1, 'rgba(226,204,150,0)');
    c.fillStyle = band; c.fillRect(0, h * .4, w, h * .24);
    for (const [x, y, ry] of fishScales) {
      const t = rnd();
      c.fillStyle = t > .5 ? `rgba(255,255,255,${(t - .5) * .28})` : `rgba(20,40,56,${(.5 - t) * .16})`;
      c.beginPath(); c.ellipse(x, y, 10, ry, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(28,46,60,.32)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 10, ry, 0, -.45 * Math.PI, .45 * Math.PI); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.36)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x - 1.8, y, 10, ry, 0, -.36 * Math.PI, .36 * Math.PI); c.stroke();
    }
    c.setLineDash([3, 8]); c.strokeStyle = 'rgba(30,46,58,.6)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(214, h * .4); c.bezierCurveTo(420, h * .4, 700, h * .47, w, h * .5); c.stroke(); c.setLineDash([]);
    const tail = c.createLinearGradient(w * .9, 0, w, 0); tail.addColorStop(0, 'rgba(70,86,98,0)'); tail.addColorStop(1, 'rgba(70,86,98,.55)');
    c.fillStyle = tail; c.fillRect(w * .9, 0, w * .1, h);
    c.save(); headPath(c, h); c.clip(); c.drawImage(plain, 0, 0);
    const cheek = c.createRadialGradient(150, h * .62, 5, 150, h * .62, 95); cheek.addColorStop(0, 'rgba(255,255,255,.34)'); cheek.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = cheek; c.fillRect(0, 0, 260, h);
    c.strokeStyle = 'rgba(40,58,70,.42)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(120, h * .56, 44, h * .3, 0, -.4 * Math.PI, .5 * Math.PI); c.stroke();
    c.save(); c.translate(90, h * .4); c.scale(1, 3);
    const socket = c.createRadialGradient(0, 0, 22, 0, 0, 42); socket.addColorStop(0, 'rgba(18,30,40,.55)'); socket.addColorStop(1, 'rgba(18,30,40,0)');
    c.fillStyle = socket; c.beginPath(); c.arc(0, 0, 42, 0, 7); c.fill(); c.restore();
    c.fillStyle = 'rgba(20,30,38,.7)'; c.beginPath(); c.ellipse(40, h * .3, 4, 13, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(28,38,46,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, h * .54); c.quadraticCurveTo(34, h * .55, 62, h * .63); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(2, h * .565); c.quadraticCurveTo(34, h * .575, 58, h * .65); c.stroke();
    c.restore();
    for (const [dx, style, lw] of [[4, 'rgba(132,54,46,.3)', 5], [0, 'rgba(30,44,54,.75)', 3], [-4, 'rgba(255,255,255,.5)', 2]]) {
      c.save(); c.translate(dx, 0); c.strokeStyle = style; c.lineWidth = lw; c.beginPath(); gillEdge(c, h); c.stroke(); c.restore();
    }
  });
  const fishBump = canvasTex(2048, 1024, (c) => {
    const w = 1024, h = 512; c.scale(2, 2);
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    for (const [x, y, ry] of fishScales) {
      const gr = c.createLinearGradient(x - 10, 0, x + 10, 0); gr.addColorStop(0, '#6a6a6a'); gr.addColorStop(1, '#bcbcbc');
      c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, 10, ry, 0, 0, 7); c.fill();
    }
    c.setLineDash([3, 8]); c.strokeStyle = '#484848'; c.lineWidth = 3; c.beginPath(); c.moveTo(214, h * .4); c.bezierCurveTo(420, h * .4, 700, h * .47, w, h * .5); c.stroke(); c.setLineDash([]);
    c.save(); headPath(c, h); c.clip(); c.fillStyle = '#909090'; c.fillRect(0, 0, 260, h);
    c.strokeStyle = '#b4b4b4'; c.lineWidth = 4; c.beginPath(); c.ellipse(120, h * .56, 44, h * .3, 0, -.4 * Math.PI, .5 * Math.PI); c.stroke();
    c.save(); c.translate(90, h * .4); c.scale(1, 3);
    const socket = c.createRadialGradient(0, 0, 20, 0, 0, 40); socket.addColorStop(0, '#4c4c4c'); socket.addColorStop(1, 'rgba(144,144,144,0)');
    c.fillStyle = socket; c.beginPath(); c.arc(0, 0, 40, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#404040'; c.beginPath(); c.ellipse(40, h * .3, 4, 13, 0, 0, 7); c.fill();
    c.strokeStyle = '#383838'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, h * .54); c.quadraticCurveTo(34, h * .55, 62, h * .63); c.stroke();
    c.restore();
    for (const [dx, style, lw] of [[4, '#505050', 5], [-3, '#cacaca', 6]]) { c.save(); c.translate(dx, 0); c.strokeStyle = style; c.lineWidth = lw; c.beginPath(); gillEdge(c, h); c.stroke(); c.restore(); }
  }, { srgb: false });

  const finTex = canvasTex(256, 256, (c, w, h) => {
    const m = c.createLinearGradient(0, h, 0, 0); m.addColorStop(0, 'rgba(70,86,100,.97)'); m.addColorStop(.5, 'rgba(104,120,134,.88)'); m.addColorStop(1, 'rgba(138,152,164,.7)');
    c.fillStyle = m; c.fillRect(0, 0, w, h);
    c.lineCap = 'round';
    for (let k = 0; k <= 8; k++) {
      const x = k * 32;
      c.strokeStyle = 'rgba(56,70,82,.88)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, h); c.lineTo(x, h * .45); c.stroke();
      c.lineWidth = 2.5;
      for (const d of [-7, 7]) { c.beginPath(); c.moveTo(x, h * .45); c.quadraticCurveTo(x + d * .3, h * .25, x + d, 0); c.stroke(); }
      c.strokeStyle = 'rgba(236,242,246,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + 3.5, h); c.lineTo(x + 3, h * .45); c.stroke();
      c.fillStyle = 'rgba(30,42,52,.35)';
      for (let y = h - 8; y > 8; y -= 9) c.fillRect(x - 3, y, 6, 1.2);
    }
    c.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 8; k++) { c.beginPath(); c.ellipse(k * 32 + 16, 0, 12, 9, 0, 0, 7); c.fill(); }
  });
  const finMats = {};
  const finMat = tiles => finMats[tiles] ||= (() => {
    const t = finTex.clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(tiles, 1); t.needsUpdate = true;
    return phys(0xffffff, { map: t, transparent: true, alphaTest: .08, side: THREE.DoubleSide, roughness: .5, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .5 });
  })();
  const eyeTex = canvasTex(128, 128, (c, w) => {
    const g = c.createRadialGradient(64, 64, 26, 64, 64, 64); g.addColorStop(0, '#c9b468'); g.addColorStop(.3, '#d6d2b4'); g.addColorStop(.85, '#aab2b4'); g.addColorStop(1, '#4a565e');
    c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.strokeStyle = 'rgba(90,80,40,.3)'; c.lineWidth = 1;
    for (let i = 0; i < 70; i++) { const a = i / 70 * TAU; c.beginPath(); c.moveTo(64 + Math.cos(a) * 26, 64 + Math.sin(a) * 26); c.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); c.stroke(); }
    c.fillStyle = '#05070a'; c.beginPath(); c.arc(64, 64, 31, 0, 7); c.fill();
  });
  function fish(len) {
    const g = new THREE.Group(), V = THREE.Vector3, PI = Math.PI;
    g.add(contact(len * 1.5, len * .72, -0.1 * len));
    const sec = t => { const p = fishAt(t), hh = (p.y + p.z) / 2; return { back: p.y, belly: p.z, hh, zc: (p.z - p.y) / 2, ww: hh * (.52 - .2 * t) }; };

    const S = (t, a, lift = 0) => { const s = sec(t); return new V((.5 - t) * len, (s.ww * (1 + Math.sin(a * PI)) + lift) * len, (s.zc - s.hh * Math.cos(a * PI)) * len); };
    const NS = 64, NR = 28, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NS + 1; i++) {
      const t = Math.min(1, i / NS) ** 1.3, s = sec(t), k = i > NS ? .04 : 1;
      for (let j = 0; j <= NR; j++) {
        const f = j / NR * TAU;
        pos.push((.5 - t) * len, s.ww * (1 + k * Math.sin(f)) * len, (s.zc - k * s.hh * Math.cos(f)) * len);
        uv.push(t, (1 + Math.cos(f)) / 2);
        if (i <= NS && j < NR) { const p = i * (NR + 1) + j, q = p + NR + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    g.add(mesh(geo, phys(0xffffff, { map: fishSkin, bumpMap: fishBump, bumpScale: 1.8, metalness: .42, roughness: .27, clearcoat: .8, clearcoatRoughness: .12, iridescence: .35, iridescenceIOR: 1.3 })));

    const fin = (root, edge, rays) => {
      const B = new THREE.CatmullRomCurve3(root), E = new THREE.CatmullRomCurve3(edge), M = 5, pos = [], uv = [], idx = [];
      for (let i = 0; i <= rays; i++) {
        const b = B.getPoint(i / rays), e = E.getPoint(i / rays);
        for (let k = 0; k <= M; k++) {
          const q = k / M, p = b.clone().lerp(e, q);
          p.y += (i % 2 ? 1 : -1) * .0018 * len * Math.sin(q * 2.6 + .2);
          pos.push(p.x, p.y, p.z); uv.push(i / rays, q);
          if (i < rays && k < M) { const a = i * (M + 1) + k, d = a + M + 1; idx.push(a, a + 1, d, a + 1, d + 1, d); }
        }
      }
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      fg.setIndex(idx); fg.computeVertexNormals();
      g.add(mesh(fg, finMat(rays / 8)));
    };
    const tipY = .012;
    const out = (t, o, side) => { const s = sec(t); return new V((.5 - t) * len, tipY * len, side * ((side < 0 ? s.back : s.belly) + o) * len); };
    fin([.29, .35, .42, .5].map(t => S(t, .03)), [[.31, .085], [.39, .11], [.48, .085], [.555, .02]].map(([t, o]) => out(t, o, -1)), 16);
    fin([.585, .65, .73].map(t => S(t, .03)), [[.6, .075], [.69, .06], [.8, .012]].map(([t, o]) => out(t, o, -1)), 16);
    fin([.62, .68, .755].map(t => S(t, .97)), [[.64, .07], [.72, .055], [.815, .012]].map(([t, o]) => out(t, o, 1)), 16);
    fin([.34, .375].map(t => S(t, .93)), [[.39, .08], [.47, .03]].map(([t, o]) => out(t, o, 1)), 8);
    fin([S(.24, .56, .004), S(.238, .66, .004)], [S(.37, .47, .01), S(.41, .6, .012), S(.385, .73, .01)], 16);
    fin([S(1, .1), S(1, .5), S(1, .9)], [[.27, -.2], [.18, -.11], [.125, -.04], [.11, 0], [.125, .04], [.18, .11], [.27, .2]].map(([dx, dz]) => new V((-.5 - dx) * len, tipY * len, dz * len)), 24);
    const et = .088, ea = Math.acos(.2) / PI, eye = new THREE.Group(), er = .024 * len;
    const n = S(et + .01, ea).sub(S(et - .01, ea)).cross(S(et, ea + .01).sub(S(et, ea - .01))).normalize();
    eye.add(mesh(new THREE.CircleGeometry(er, 28).rotateX(-PI / 2), phys(0xffffff, { map: eyeTex, roughness: .3, metalness: .2 }), 0, .002 * len, 0));
    eye.add(mesh(new THREE.TorusGeometry(er, .0024 * len, 8, 28).rotateX(PI / 2), phys(0x66727a, { metalness: .6, roughness: .3 })));
    const cornea = mesh(new THREE.SphereGeometry(er * .98, 24, 10, 0, TAU, 0, PI / 2), phys(0xffffff, { transparent: true, opacity: .22, roughness: .02, clearcoat: 1, depthWrite: false }));
    cornea.scale.y = .42; cornea.castShadow = false; eye.add(cornea);
    eye.position.copy(S(et, ea)); eye.quaternion.setFromUnitVectors(new V(0, 1, 0), n);
    g.add(eye);
    return g;
  }
