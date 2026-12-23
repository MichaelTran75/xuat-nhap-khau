  function monitor(v) {
    const g = new THREE.Group(), up = geo => geo.rotateX(Math.PI / 2);
    g.add(contact(.8, .6, 0, .02));
    const face = new THREE.Group(); face.position.set(0, .905, 0); face.rotation.x = -.035; g.add(face);
    face.add(mesh(up(slabGeo(1.24, .034, .96, .036, .007)), satin, 0, 0, -.017));
    face.add(mesh(up(slabGeo(1.0, .03, .72, .09, .02)), satin, 0, .02, -.04));
    const glass = new THREE.ShapeGeometry(outline(1.226, .79, .03), 12); face.add(mesh(glass, blackGlass, 0, .078, .0172));
    const seam = mesh(new THREE.PlaneGeometry(1.226, .003), phys(0x55585c, { roughness: .8 }), 0, -.3185, .0174); face.add(seam);
    face.add(mesh(new THREE.PlaneGeometry(1.168, .73), lit(screens[v]), 0, .08, .0176));
    const gl = mesh(glass, pane, 0, .078, .0184); gl.castShadow = false; face.add(gl);
    face.add(mesh(new THREE.CircleGeometry(.0085, 20), phys(0x16243f, { roughness: .08, clearcoat: 1 }), 0, .4595, .0178)); face.add(mesh(new THREE.RingGeometry(.0085, .0105, 20), phys(0x2b2e33, { roughness: .4 }), 0, .4595, .0179));
    face.add(mesh(new THREE.CircleGeometry(.0028, 10), new THREE.MeshBasicMaterial({ color: 0x6dff9a }), .026, .4595, .0179));
    const slots = []; for (let i = 0; i < 46; i++) slots.push({ p: new THREE.Vector3(-.45 + i * .02, -.4795, .002) }); face.add(instances(new THREE.BoxGeometry(.011, .003, .012), blackPlastic, slots));

    const bend = new THREE.Shape(), T = .016, pts = []; for (const [z, y] of [[.19, 0], [-.1, 0]]) pts.push([z, y]);
    for (let i = 0; i <= 10; i++) { const a = i / 10 * 1.3; pts.push([-.1 - Math.sin(a) * .06, .06 - Math.cos(a) * .06]); }
    pts.push([-.06, .62]);
    const inner = pts.map(([z, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [z + (b[1] - a[1]) / l * T, y - (b[0] - a[0]) / l * T]; });
    [...pts, ...inner.reverse()].forEach(([z, y], i) => bend[i ? 'lineTo' : 'moveTo'](z, y));
    const st = new THREE.ExtrudeGeometry(bend, { depth: .29, bevelEnabled: true, bevelSize: .003, bevelThickness: .004, bevelSegments: 3 }); st.translate(0, 0, -.145); st.rotateY(-Math.PI / 2);
    g.add(mesh(toCreasedNormals(st, .5), satin, 0, .004, -.02));
    g.add(mesh(new THREE.TorusGeometry(.036, .005, 10, 32), satin, 0, .3, -.108).rotateX(.0)); g.add(mesh(new THREE.CircleGeometry(.036, 32), phys(0x2c2e31, { roughness: .8 }), 0, .3, -.1075));
    const hinge = mesh(new THREE.CylinderGeometry(.022, .022, .24, 24), satin, 0, .62, -.07); hinge.rotation.z = Math.PI / 2; g.add(hinge);
    const lead = new THREE.CatmullRomCurve3([[0, .3, -.11], [.03, .16, -.2], [.12, .014, -.25], [.27, .0125, -.21], [.4, .0125, -.27], [.47, .0125, -.31]].map(p => new THREE.Vector3(...p)));
    const braid = canvasTex(64, 64, (c) => { c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, 64, 64); c.lineWidth = 9; for (const s of [1, -1]) for (let i = -2; i < 6; i++) { c.strokeStyle = s > 0 ? '#e2e2e2' : '#5c5c5c'; c.beginPath(); c.moveTo(i * 22, s > 0 ? 0 : 64); c.lineTo(i * 22 + 64, s > 0 ? 64 : 0); c.stroke(); } }, { srgb: false, repeat: [60, 2] });
    g.add(mesh(new THREE.TubeGeometry(lead, 60, .0105, 10), phys(0xeeece6, { roughness: .8, bumpMap: braid, bumpScale: 1.4 })));
    const plug = new THREE.Group(); plug.add(rbox(.075, .026, .04, .009, whitePlastic)); plug.add(rbox(.03, .012, .022, .004, solder, .05, 0, 0)); plug.position.copy(lead.getPoint(1)).add(new THREE.Vector3(.03, .002, -.012)); plug.rotation.y = .4; g.add(plug);
    return g;
  }

  const LAYOUT = [
    [['esc', 1.5], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 1]), ['⏻', 1.5]],
    [...[...'`1234567890-='].map(k => [k, 1]), ['⌫', 2]],
    [['tab', 1.5], ...[...'QWERTYUIOP[]'].map(k => [k, 1]), ['\\', 1.5]],
    [['caps', 1.75], ...[..."ASDFGHJKL;'"].map(k => [k, 1]), ['return', 2.25]],
    [['shift', 2.25], ...[...'ZXCVBNM,./'].map(k => [k, 1]), ['shift', 2.75]],
    [['ctrl', 1.25], ['alt', 1.25], ['cmd', 1.25], ['', 6.25], ['cmd', 1.25], ['alt', 1.25], ['◂', .83], ['▴▾', .84], ['▸', .83]],
  ];
  function keyset(width, m, ink, high) {
    const g = new THREE.Group(), U = width / 15, PZ = U * .98, by = new Map(), gap = U * .1;
    LAYOUT.forEach((row, r) => { let x = 0; for (const [, w] of row) { if (!by.has(w + '|' + !r)) by.set(w + '|' + !r, []); by.get(w + '|' + !r).push({ p: new THREE.Vector3((x + w / 2 - 7.5) * U, high / 2, (r === 0 ? .18 : r - .1) * PZ - 2.45 * PZ) }); x += w; } });
    for (const [k, list] of by) { const [w, fn] = k.split('|'); g.add(instances(slabGeo(w * U - gap, high, (fn === 'true' ? .62 : 1) * PZ - gap, U * .13, high * .22).translate(0, -high / 2, 0), m, list)); }
    const px = 128;
    const t = canvasTex(15 * px, 6 * px, (c) => {
      c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
      LAYOUT.forEach((row, r) => { let x = 0; for (const [s, w] of row) { const one = s.length === 1; c.font = `500 ${r === 0 ? 26 : one ? 50 : 27}px ${FONT}`; c.fillText(s, (x + w / 2) * px, (r === 0 ? .18 : r - .1) * px + px * .55); x += w; } });
    });
    const lg = decal(15 * U, 6 * PZ, t, high + .0006, { roughness: .5 }); lg.material.depthWrite = false; lg.position.z = PZ * 0; g.add(lg);
    g.userData.depth = 5.7 * PZ;
    return g;
  }
  function keyboard() {
    const g = new THREE.Group();
    g.add(contact(1.24, .54));
    const tilt = new THREE.Group(); tilt.rotation.x = .035; tilt.position.y = .008; g.add(tilt);
    tilt.add(slab(1.12, .024, .46, .032, .006, satin));
    tilt.add(sheet(1.075, .418, .016, phys(0xb7babd, { metalness: .6, roughness: .6 }), .0243));
    const ks = keyset(1.065, abs(0xf6f5f1, { roughness: .42 }), '#4b4f55', .013); ks.position.y = .0245; tilt.add(ks);
    tilt.add(rbox(.034, .009, .004, .002, blackPlastic, 0, .0125, -.2305));
    return g;
  }
  function deskMouse() {
    const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 72, 40, 0, TAU, 0, Math.PI / 2), p = geo.attributes.position, sq = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, sq(x, .82) * .092 * (1 - .06 * z), y ** .72 * (.062 - .012 * z * z + .01 * z), sq(z, .86) * .158); }
    geo.computeVertexNormals();
    g.add(contact(.34, .48));
    const sh = mesh(geo, phys(0xf7f6f3, { roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), 0, .016, 0); g.add(sh);
    g.add(slab(.178, .014, .306, .08, .004, satin, 0, .003, 0));
    const line = []; for (let i = 0; i <= 16; i++) { const z = -.150 + i * .0082, q = Math.min(1, Math.abs(z) / .158); line.push(new THREE.Vector3(0, .0165 + Math.sqrt(1 - q * q) ** .72 * (.062 - .012 * q * q - .01 * q) , z)); }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 40, .0011, 6), phys(0x77797c, { roughness: .8 })));
    const wh = mesh(new THREE.CylinderGeometry(.017, .017, .011, 30), phys(0x3b3d41, { roughness: .6 }), 0, .063, -.082); wh.rotation.z = Math.PI / 2; g.add(wh);
    return g;
  }
  function laptop() {
    const g = new THREE.Group(), W = 1.04, D = .72, T = .034;
    g.add(contact(1.24, .92));
    for (const x of [-.42, .42]) for (const z of [-.28, .28]) g.add(mesh(new THREE.CylinderGeometry(.024, .026, .008, 20), rubber, x, .004, z));
    const body = grainy(phys(0xcdd0d4, { metalness: .42, roughness: .36 }), { scale: 420, tone: .035, bump: .00018, rough: .08 });
    g.add(slab(W, T, D, .045, .008, body, 0, .008, 0));
    const top = .008 + T;
    g.add(sheet(.846, .335, .016, phys(0x1d1f22, { roughness: .85 }), top + .0004, 0, -.125));
    const ks = keyset(.834, abs(0x202226, { roughness: .55 }), '#e9ebee', .0085); ks.position.set(0, top + .0006, -.122); g.add(ks);
    g.add(sheet(.404, .244, .014, phys(0x8b8e92, { metalness: .4, roughness: .6 }), top + .0004, 0, .185)); g.add(sheet(.398, .238, .012, phys(0xbfc2c5, { metalness: .45, roughness: .22, clearcoat: .5 }), top + .0008, 0, .185));
    const holes = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 30; j++) holes.push({ p: new THREE.Vector3(s * (.446 + i * .0105), top + .0004, -.28 + j * .0106 + (i % 2) * .0053) });
    g.add(instances(new THREE.CircleGeometry(.0031, 8).rotateX(-Math.PI / 2), phys(0x17181a, { roughness: 1 }), holes));
    g.add(sheet(.15, .02, .008, phys(0x8f9296, { metalness: .6, roughness: .5 }), top + .0005, 0, D / 2 - .008));
    for (const [z, l, h] of [[-.2, .034, .011], [-.14, .034, .011], [-.06, .011, .011], [.06, .07, .007]]) { const s = mesh(new THREE.CapsuleGeometry(h / 2, l - h, 4, 12), phys(0x0d0e10, { roughness: .6 }), W / 2 - .0005, .008 + T * .5, z); s.rotation.x = Math.PI / 2; s.scale.x = .3; g.add(s); }
    const hinge = mesh(new THREE.CylinderGeometry(.013, .013, .84, 20), phys(0x2a2c2f, { roughness: .5 }), 0, top + .002, -D / 2 + .012); hinge.rotation.z = Math.PI / 2; g.add(hinge);
    const lid = new THREE.Group(); lid.position.set(0, top + .004, -D / 2 + .006); lid.rotation.x = Math.PI / 2 - .33; g.add(lid);
    lid.add(slab(W, .018, .69, .04, .006, body, 0, -.018, -.345));
    lid.add(sheet(1.03, .68, .036, blackGlass, .0006, 0, -.345)); lid.add(sheet(.99, .628, .018, lit(screens[2]), .001, 0, -.352)); lid.add(sheet(1.03, .68, .036, pane, .0018, 0, -.345));
    lid.add(sheet(.11, .026, .008, phys(0x050506, { roughness: .4 }), .0014, 0, -.655)); lid.add(sheet(.01, .01, .005, phys(0x1b2c4e, { roughness: .1, clearcoat: 1 }), .0016, 0, -.655));
    return g;
  }
