  function phone() {
    const g = new THREE.Group(), W = .37, D = .77, T = .042, R0 = .062;
    g.add(contact(.52, .94));
    const frame = grainy(phys(0x9c9a95, { metalness: .85, roughness: .34 }), { scale: 300, tone: .05, bump: .0004, rough: .12, stretch: [1, 6, 1] });
    g.add(slab(W, T, D, R0, .007, frame));
    for (const [x, z] of [[W / 2, -.27], [W / 2, .27], [-W / 2, -.27], [-W / 2, .27]]) g.add(mesh(new THREE.BoxGeometry(.0016, T * .82, .007), phys(0x6f6d69, { roughness: .6 }), x, T / 2, z));
    for (const [x, z, l] of [[W / 2, -.1, .1], [-W / 2, -.2, .034], [-W / 2, -.12, .062], [-W / 2, -.04, .062]]) g.add(rbox(.009, .013, l, .004, frame, x, T / 2, z));
    const bottom = [[0, .046, .012]]; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) bottom.push([s * (.05 + i * .0135), .0072, .0072]);
    for (const [x, l, h] of bottom) { const p = mesh(new THREE.CapsuleGeometry(h / 2, Math.max(.0001, l - h), 4, 12), phys(0x0b0c0e, { roughness: .7 }), x, T / 2, D / 2 - .0004); p.rotation.z = Math.PI / 2; p.scale.z = .25; g.add(p); }
    g.add(slab(W - .012, .005, D - .012, R0 - .006, .0022, blackGlass, 0, T - .001, 0));
    const scr = canvasTex(1024, 2210, (c) => {
      c.scale(3.2, 3.2); const w = 320, h = 690.6;
      const gr = c.createLinearGradient(0, 0, w * .6, h); gr.addColorStop(0, '#0f2550'); gr.addColorStop(.45, '#4a4a94'); gr.addColorStop(.75, '#c56a7c'); gr.addColorStop(1, '#f0b27a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(30,20,60,${.12 + k * .1})`; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 3) c.lineTo(x, h * (.62 + k * .08) - fbm(x / 60, k * 5, 4) * 70); c.lineTo(w, h); c.fill(); }
      c.fillStyle = '#fff'; c.font = `600 14px ${FONT}`; c.fillText('21:07', 30, 32); c.lineWidth = 1.3; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(w - 52, 21, 23, 11, 3.5); c.stroke(); c.beginPath(); c.roundRect(w - 50, 23, 16, 7, 2); c.fill(); for (let i = 0; i < 4; i++) c.fillRect(w - 82 + i * 5, 29 - i * 2.4, 3.4, 3 + i * 2.4);
      c.textAlign = 'center'; c.font = `500 17px ${FONT}`; c.fillText('Thứ Bảy, 12 tháng 12', w / 2, 82); c.font = `600 78px ${FONT}`; c.fillText('21:07', w / 2, 152);
      c.textAlign = 'left'; c.fillStyle = 'rgba(255,255,255,.24)'; c.beginPath(); c.roundRect(18, 178, w - 36, 84, 18); c.fill(); c.fillStyle = '#2f7d57'; c.beginPath(); c.roundRect(30, 192, 34, 34, 9); c.fill(); c.fillStyle = '#fff'; c.font = '700 20px sans-serif'; c.fillText('↗', 38, 216);
      c.font = `700 14.5px ${FONT}`; c.fillText(`Xuất khẩu 2025: ${vn(TRADE.exportTotal)} tỷ USD`, 74, 206); c.font = `500 13px ${FONT}`; c.fillText(`Điện thoại ~${vn(TRADE.exportGroups.ind.items[1].value)} tỷ USD`, 74, 226); c.fillText(`Máy tính, điện tử ~${vn(TRADE.exportGroups.ind.items[0].value)} tỷ`, 74, 245);
      const glyph = '✆✉☀♫⚑⌖✎☁♥★⌂⚙☕♞◷✈';
      for (let i = 0; i < 16; i++) { const x = 25 + (i % 4) * 72, y = 288 + Math.floor(i / 4) * 78, hue = (i * 47 + 200) % 360; const q = c.createLinearGradient(0, y, 0, y + 52); q.addColorStop(0, `hsl(${hue},72%,64%)`); q.addColorStop(1, `hsl(${hue},68%,44%)`); c.fillStyle = q; c.beginPath(); c.roundRect(x, y, 54, 54, 13); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '30px sans-serif'; c.fillText(glyph[i], x + 27, y + 38); c.font = `500 9.5px ${FONT}`; c.fillText(['Gọi', 'Thư', 'Thời tiết', 'Nhạc', 'Ghim', 'Bản đồ', 'Ghi chú', 'Đám mây', 'Sức khỏe', 'Ảnh', 'Nhà', 'Cài đặt', 'Cà phê', 'Cờ', 'Đồng hồ', 'Vé bay'][i], x + 27, y + 67); }
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(14, h - 82, w - 28, 68, 24); c.fill(); ['#46c56b', '#3f8df0', '#f0983a', '#e5564f'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.roundRect(25 + i * 72, h - 75, 54, 54, 13); c.fill(); c.fillStyle = '#fff'; c.font = '30px sans-serif'; c.fillText('✆◎♫✉'[i], 52 + i * 72, h - 38); });
    });
    g.add(sheet(W - .03, D - .03, R0 - .015, lit(scr), T + .0044)); g.add(sheet(W - .014, D - .014, R0 - .007, pane, T + .0052));
    g.add(slab(.088, .001, .026, .0129, .0003, phys(0x020203, { roughness: .3 }), 0, T + .0046, -D / 2 + .047));
    g.add(mesh(new THREE.CircleGeometry(.0068, 18).rotateX(-Math.PI / 2), phys(0x1a2747, { roughness: .08, clearcoat: 1 }), .026, T + .0058, -D / 2 + .047));
    return g;
  }
  function phoneBack() {
    const g = new THREE.Group(), W = .37, D = .77, T = .042, R0 = .062, frame = grainy(phys(0x4d5a66, { metalness: .85, roughness: .34 }), { scale: 300, tone: .05, bump: .0004, rough: .12 });
    g.add(contact(.52, .94)); g.add(slab(W, T, D, R0, .007, frame));
    const back = grainy(phys(0x5b7285, { roughness: .46, metalness: .25, clearcoat: .15, clearcoatRoughness: .5 }), { scale: 420, tone: .05, bump: .0003, rough: .08 });
    g.add(slab(W - .012, .006, D - .012, R0 - .006, .003, back, 0, T - .001, 0));
    for (const [z, l] of [[-.12, .062], [-.04, .062]]) g.add(rbox(.009, .013, l, .004, frame, W / 2, T / 2, z));
    const y = T + .005; g.add(slab(.2, .011, .2, .05, .005, back, -.068, y, -.265));
    const steel = phys(0xb9bfc4, { metalness: 1, roughness: .18 });
    for (const [x, z] of [[-.115, -.312], [-.115, -.218], [-.022, -.265]]) {
      g.add(mesh(new THREE.CylinderGeometry(.039, .041, .015, 40), steel, x, y + .018, z)); g.add(mesh(new THREE.CylinderGeometry(.034, .034, .002, 40), phys(0x060709, { roughness: .1, clearcoat: 1 }), x, y + .0262, z));
      g.add(mesh(new THREE.RingGeometry(.013, .0215, 36).rotateX(-Math.PI / 2), phys(0x16181d, { roughness: .3 }), x, y + .0274, z));
      const eye = mesh(new THREE.SphereGeometry(.013, 24, 10, 0, TAU, 0, Math.PI / 2), phys(0x101a3a, { roughness: .04, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, metalness: .3 }), x, y + .0268, z); eye.scale.y = .35; g.add(eye);
    }
    g.add(mesh(new THREE.CylinderGeometry(.014, .014, .003, 24), phys(0xfff6d8, { roughness: .4 }), -.022, y + .0115, -.325)); g.add(mesh(new THREE.CylinderGeometry(.006, .006, .003, 16), phys(0x101113, { roughness: .5 }), -.022, y + .0115, -.205));
    g.add(print(.2, .025, 512, 64, (c, w) => { c.fillStyle = 'rgba(220,230,238,.55)'; c.font = `500 26px ${FONT}`; c.textAlign = 'center'; c.fillText('Made in Vietnam', w / 2, 40); }, T + .0053, 0, .32));
    return g;
  }
  function handheld() {
    const g = new THREE.Group(), W = 1.02, D = .46;
    g.add(contact(1.2, .62));
    const shell = abs(0xe4e0d2, { roughness: .48 }), dark = abs(0x34373b, { roughness: .55 }), rub = grainy(phys(0x232528, { roughness: .75 }), { scale: 180, tone: .06, bump: .001 });
    g.add(slab(W - .006, .034, D - .006, .11, .012, dark, 0, .004, 0)); g.add(slab(W, .036, D, .112, .014, shell, 0, .036, 0));
    const y = .072;
    for (const s of [-1, 1]) g.add(slab(.2, .026, .05, .02, .006, dark, s * .36, .038, -D / 2 + .01));
    g.add(sheet(.56, .372, .02, phys(0x15171a, { roughness: .6 }), y + .0006));
    const game = canvasTex(1024, 640, (c) => {
      c.scale(4, 4); c.imageSmoothingEnabled = false; const sky = c.createLinearGradient(0, 0, 0, 160); sky.addColorStop(0, '#3d7fd0'); sky.addColorStop(1, '#bfe6fb'); c.fillStyle = sky; c.fillRect(0, 0, 256, 160);
      const R = (k, ...r) => { c.fillStyle = k; c.fillRect(...r); };
      for (const [x, yy] of [[30, 26], [120, 16], [196, 34]]) for (const [dx, dy, w] of [[4, 0, 18], [0, 4, 30], [2, 8, 26]]) R('#fff', x + dx, yy + dy, w, 4);
      for (let x = 0; x < 256; x += 2) { const a = 96 - Math.round(fbm(x / 40, 1, 1) * 44); R('#6aa3c9', x, a, 2, 80); const b = 116 - Math.round(fbm(x / 26, 4, 1) * 36); R('#4f9a52', x, b, 2, 60); }
      for (let x = 0; x < 256; x += 16) for (let yy = 136; yy < 160; yy += 8) { R(yy === 136 ? '#6cc04a' : '#a8693a', x, yy, 16, 8); R('rgba(0,0,0,.18)', x, yy + 7, 16, 1); R('rgba(0,0,0,.18)', x + (yy % 16 ? 0 : 8), yy, 1, 8); }
      for (const x of [150, 166, 182]) { R('#c9772e', x, 88, 15, 14); R('#f0b45c', x + 1, 89, 13, 3); R('#7c4316', x + 6, 93, 3, 6); }
      for (const x of [60, 74, 88]) { R('#e9a90c', x, 100, 7, 10); R('#ffe37a', x + 2, 102, 2, 6); }
      R('#2b4fa8', 108, 118, 12, 12); R('#e9b98d', 109, 109, 10, 9); R('#b8362c', 107, 106, 13, 4); R('#1b1b22', 115, 112, 2, 3); R('#5a3517', 107, 130, 5, 6); R('#5a3517', 116, 130, 5, 6);
      c.fillStyle = '#fff'; c.font = '700 9px Menlo, monospace'; c.fillText('08900', 8, 14); c.fillText('1-2', 124, 14); c.fillText('♥♥♥', 214, 14);
    });
    g.add(sheet(.5, .3125, .004, lit(game), y + .001)); g.add(sheet(.56, .372, .02, pane, y + .002));
    const ring = r => mesh(new THREE.TorusGeometry(r, .0035, 8, 40).rotateX(Math.PI / 2), phys(0xb3afa2, { roughness: .5 }));
    for (const [x, z] of [[-.385, -.09], [.385, .085]]) {
      const s = new THREE.Group(); s.position.set(x, y, z); g.add(s); s.add(ring(.052)); s.add(mesh(new THREE.CircleGeometry(.05, 32).rotateX(-Math.PI / 2), phys(0x141517, { roughness: .9 }), 0, .0006, 0));
      s.add(mesh(new THREE.CylinderGeometry(.018, .024, .026, 24), dark, 0, .013, 0));
      const cap = new THREE.LatheGeometry([[0, .031], [.016, .0315], [.027, .035], [.034, .035], [.037, .031], [.035, .025], [.02, .024]].reverse().map(p => new THREE.Vector2(...p)), 40); s.add(mesh(cap, rub));
      const kn = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; kn.push({ p: new THREE.Vector3(Math.cos(a) * .0365, .0305, Math.sin(a) * .0365), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a) }); } s.add(instances(new THREE.BoxGeometry(.003, .007, .003), rub, kn));
    }
    const cross = new THREE.Shape(); [[-1, 3], [1, 3], [1, 1], [3, 1], [3, -1], [1, -1], [1, -3], [-1, -3], [-1, -1], [-3, -1], [-3, 1], [-1, 1]].forEach(([a, b], i) => cross[i ? 'lineTo' : 'moveTo'](a * .0165, b * .0165));
    const cg = new THREE.ExtrudeGeometry(cross, { depth: .01, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 3 }).rotateX(-Math.PI / 2); g.add(mesh(toCreasedNormals(cg, .5), dark, -.385, y + .003, .085));
    [[0, -1, 0xd0463c, 'X'], [1, 0, 0x3d7cc4, 'A'], [0, 1, 0xe0a52c, 'B'], [-1, 0, 0x4aa157, 'Y']].forEach(([a, b, k, t]) => {
      const x = .385 + a * .041, z = -.095 + b * .041; g.add(mesh(new THREE.LatheGeometry([[0, .013], [.012, .0128], [.017, .0105], [.0185, .006], [.0185, 0]].reverse().map(p => new THREE.Vector2(...p)), 30), phys(k, { roughness: .22, clearcoat: .9 }), x, y, z));
      g.add(print(.022, .022, 64, 64, (c) => { c.fillStyle = 'rgba(255,255,255,.95)'; c.font = '700 48px sans-serif'; c.textAlign = 'center'; c.fillText(t, 32, 49); }, y + .0136, x, z)); });
    for (const x of [-.31, .31]) g.add(slab(.03, .006, .012, .0055, .002, dark, x, y - .001, -.165));
    const holes = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) holes.push({ p: new THREE.Vector3(s * (.36 + i * .0125 - .03), y + .0006, .183) }); g.add(instances(new THREE.CapsuleGeometry(.0022, .012, 3, 8).rotateX(Math.PI / 2).scale(1, .15, 1), phys(0x0f1011, { roughness: 1 }), holes));
    const vents = []; for (let i = 0; i < 16; i++) vents.push({ p: new THREE.Vector3(-.11 + i * .0147, .054, D / 2 - .001) }); g.add(instances(new THREE.BoxGeometry(.008, .012, .004), blackPlastic, vents));
    return g;
  }
