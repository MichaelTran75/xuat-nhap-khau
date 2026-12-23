  const capEnds = mergeGeometries([new THREE.BoxGeometry(.006, .0128, .0148).translate(-.0105, 0, 0), new THREE.BoxGeometry(.006, .0128, .0148).translate(.0105, 0, 0)]), capBody = new THREE.BoxGeometry(.016, .0118, .0138);
  const solderShiny = phys(0xd4d7da, { metalness: 1, roughness: .24 });
  function cpu() {
    const g = new THREE.Group();
    g.add(contact(.68, .68));
    g.add(slab(.56, .026, .56, .008, .002, grainy(phys(0x2b5e3a, { roughness: .55 }), { scale: 300, tone: .12, bump: .0003 })));
    g.add(print(.552, .552, 1400, 1400, (c, w, h) => {
      const rnd = lcg(3); c.fillStyle = '#2c6b40'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(86,160,104,.55)'; c.lineWidth = 2.4;
      for (let i = 0; i < 150; i++) { const a = rnd() * TAU, r = 480 + rnd() * 60; c.beginPath(); c.moveTo(700 + Math.cos(a) * 500, 700 + Math.sin(a) * 500); c.lineTo(700 + Math.cos(a) * r * 1.2, 700 + Math.sin(a) * r * 1.2); c.stroke(); }
      for (let i = 0; i < 46; i++) for (const [x, y, ww, hh] of [[36 + i * 29, 16, 16, 34], [36 + i * 29, h - 50, 16, 34], [16, 36 + i * 29, 34, 16], [w - 50, 36 + i * 29, 34, 16]]) { const q = c.createLinearGradient(x, y, x + ww, y + hh); q.addColorStop(0, '#f1d58a'); q.addColorStop(.5, '#cfa54a'); q.addColorStop(1, '#a37c2c'); c.fillStyle = q; c.fillRect(x, y, ww, hh); }
      c.fillStyle = '#e4bf62'; c.beginPath(); c.moveTo(70, h - 70); c.lineTo(150, h - 70); c.lineTo(70, h - 150); c.fill(); c.strokeStyle = 'rgba(235,245,235,.75)'; c.lineWidth = 3; c.strokeRect(74, 74, w - 148, h - 148);
      c.fillStyle = 'rgba(235,245,235,.9)'; c.font = '600 26px Menlo, monospace'; c.fillText('L412C887', 180, h - 84);
    }, .0263, 0, 0, { roughness: .4, clearcoat: .6, metalness: .1 }));
    const nickel = grainy(phys(0xc9ccd0, { metalness: 1, roughness: .27 }), { scale: 150, tone: .05, bump: .0003, rough: .12, stretch: [.05, 1, 1.4] });
    g.add(slab(.43, .014, .43, .02, .003, nickel, 0, .027, 0)); g.add(slab(.355, .034, .355, .022, .009, nickel, 0, .04, 0));
    g.add(print(.33, .33, 1024, 1024, (c, w) => {
      c.fillStyle = 'rgba(58,62,68,.92)'; c.textAlign = 'center'; c.font = `700 108px ${FONT}`; c.fillText('X9', w / 2, 330); c.font = '500 56px Menlo, monospace'; ['X9-14900K', '3.20GHZ  36M', 'SRN3X  L412C887', 'MADE IN VIETNAM'].forEach((t, i) => c.fillText(t, w / 2, 430 + i * 74));
      const rnd = lcg(5); for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) if (i === 0 || j === 13 || rnd() < .5) c.fillRect(w / 2 - 70 + i * 10, 730 + j * 10, 10, 10);
    }, .0744, 0, 0, { metalness: .5, roughness: .5 }));
    const caps = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { caps.push({ p: new THREE.Vector3(-.16 + i * .04, .033, s * .234) }); caps.push({ p: new THREE.Vector3(s * .234, .033, -.16 + i * .04), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2) }); }
    g.add(instances(capBody, phys(0xb59a72, { roughness: .5 }), caps)); g.add(instances(capEnds, solderShiny, caps));
    return g;
  }
  function circuitBoard() {
    const g = new THREE.Group(), W = 1.04, D = .7, top = .0275;
    g.add(contact(1.2, .86));
    g.add(slab(W, .026, D, .014, .002, phys(0x5f7a48, { roughness: .7 })));
    const parts = [[-.16, -.1, .27, .27, 'U1'], [.19, -.22, .2, .1, 'U2'], [.19, -.09, .2, .1, 'U3'], [-.33, .2, .15, .1, 'U4'], [-.15, .235, .11, .05, 'Y1'], [.2, .075, .4, .06, 'J2'], [-.43, -.04, .15, .16, 'J1'], [-.43, -.24, .15, .15, 'J3'], [.41, -.23, .15, .15, 'BT1'],
      [.02, .2, .09, .09, 'C7'], [.12, .2, .09, .09, 'C8'], [.44, .22, .09, .09, 'C9'], [.25, .2, .09, .09, 'L1'], [.35, .2, .08, .09, 'L2'], [.42, -.06, .1, .1, 'U5']];
    g.add(print(W - .003, D - .003, 2080, 1400, (c) => {
      c.scale(2, 2); const w = 1040, h = 700, X = x => (x / W + .5) * w, Z = z => (z / D + .5) * h, rnd = lcg(5);
      c.fillStyle = '#15492b'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(40,120,70,${.1 + rnd() * .16})`; c.fillRect(rnd() * w, rnd() * h, 60 + rnd() * 180, 40 + rnd() * 140); }
      c.lineJoin = 'round';
      for (let i = 0; i < 70; i++) {
        const n = 2 + Math.floor(rnd() * 7), x0 = rnd() * w, y0 = rnd() * h, l1 = 30 + rnd() * 180, j = (rnd() < .5 ? -1 : 1) * (14 + rnd() * 50), l2 = 30 + rnd() * 160, vert = rnd() < .45, thick = rnd() < .15 ? 3.4 : 1.35;
        for (let k = 0; k < n; k++) { const o = k * (thick + 2.3); const p = [[x0, y0 + o], [x0 + l1, y0 + o], [x0 + l1 + Math.abs(j), y0 + o + j], [x0 + l1 + Math.abs(j) + l2, y0 + o + j]];
          for (const [k2, off] of [['#0f3820', .8], ['#33935a', 0]]) { c.strokeStyle = k2; c.lineWidth = thick; c.beginPath(); p.forEach(([a, b], q) => (vert ? c[q ? 'lineTo' : 'moveTo'](b * w / h + off, a * h / w + off) : c[q ? 'lineTo' : 'moveTo'](a + off, b + off))); c.stroke(); } }
      }
      for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h, r = 1.4 + rnd() * 1.2; c.fillStyle = '#c9a552'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#0c2114'; c.beginPath(); c.arc(x, y, r * .45, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(244,247,242,.9)'; c.fillStyle = 'rgba(244,247,242,.95)'; c.lineWidth = 1.2; c.font = '600 9.5px Menlo, monospace';
      for (const [x, z, pw, pd, name] of parts) { c.strokeRect(X(x - pw / 2) - 4, Z(z - pd / 2) - 4, pw / W * w + 8, pd / D * h + 8); c.fillText(name, X(x - pw / 2) - 3, Z(z - pd / 2) - 7); }
      c.font = '700 13px Menlo, monospace'; c.fillText('MB  REV 2.1', 690, h - 88); c.font = '600 9px Menlo, monospace'; c.fillText('MADE IN VIETNAM   94V-0   ♻ RoHS', 690, h - 74);
      for (const [x, z] of [[-.49, -.325], [.49, -.325], [-.49, .27], [.49, .09]]) { c.fillStyle = '#cda851'; c.beginPath(); c.arc(X(x), Z(z), 14, 0, 7); c.fill(); c.fillStyle = '#eee9d8'; c.beginPath(); c.arc(X(x), Z(z), 8, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { c.fillStyle = '#7e6326'; c.beginPath(); c.arc(X(x) + Math.cos(i * .785) * 11, Z(z) + Math.sin(i * .785) * 11, 1, 0, 7); c.fill(); } }
      for (let i = 0; i < 40; i++) { const x = 96 + i * 14.6; if (i === 26) continue; const q = c.createLinearGradient(0, h - 42, 0, h); q.addColorStop(0, '#f4db94'); q.addColorStop(1, '#c1963f'); c.fillStyle = q; c.fillRect(x, h - 42, 10, 42); }
    }, .0262, 0, 0, { roughness: .4, clearcoat: .7, clearcoatRoughness: .2 }));
    const ic = grainy(phys(0x202124, { roughness: .6 }), { scale: 260, tone: .12, bump: .0005 }), mark = (w, d, x, z, y, lines, size = 40) => g.add(print(w, d, 512, Math.round(512 * d / w), (c, cw, ch) => { c.fillStyle = 'rgba(205,208,212,.85)'; c.font = `600 ${size}px Menlo, monospace`; lines.forEach((t, i) => c.fillText(t, 46, ch / 2 + (i - (lines.length - 1) / 2) * size * 1.25 + size * .35)); c.beginPath(); c.arc(28, ch - 30, 11, 0, 7); c.fill(); }, y, x, z));
    const pins = (x, z, w, d, step = .0135, alongX = true) => { const list = []; for (let i = 0; i < Math.floor(w / step); i++) for (const s of [-1, 1]) { const a = -w / 2 + step * .6 + i * step, b = s * (d / 2 + .008); list.push({ p: alongX ? new THREE.Vector3(x + a, top + .004, z + b) : new THREE.Vector3(x + b, top + .004, z + a), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), alongX ? 0 : Math.PI / 2) }); } g.add(instances(mergeGeometries([new THREE.BoxGeometry(.0065, .0035, .014).translate(0, -.002, 0), new THREE.BoxGeometry(.0065, .012, .0035).translate(0, .003, 0)]), solderShiny, list)); };
    g.add(slab(.26, .016, .26, .004, .002, phys(0x2f6b43, { roughness: .5 }), -.16, top, -.1));
    const sink = grainy(phys(0x7f8a97, { metalness: .5, roughness: .4 }), { scale: 340, tone: .06, bump: .0002 }), fins = []; g.add(slab(.236, .012, .236, .004, .002, sink, -.16, top + .02, -.1));
    for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) fins.push({ p: new THREE.Vector3(-.16 - .076 + j * .076, top + .06, -.1 - .111 + i * .01708) }); g.add(instances(new THREE.BoxGeometry(.068, .058, .0055), sink, fins));
    for (const s of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(.009, .009, .05, 14), solderShiny, -.16 + s * .122, top + .03, -.1 + s * .122)); }
    for (const z of [-.22, -.09]) { g.add(slab(.2, .02, .1, .003, .002, ic, .19, top + .002, z)); pins(.19, z, .2, .1); mark(.19, .09, .19, z, top + .0222, ['4C77', 'DDR5-6400'], 62); }
    g.add(slab(.15, .022, .1, .003, .002, ic, -.33, top + .002, .2)); pins(-.33, .2, .15, .1, .019); mark(.14, .09, -.33, .2, top + .0243, ['U214', '2611A'], 74);
    g.add(slab(.1, .018, .1, .003, .002, ic, .42, top + .002, -.06)); pins(.42, -.06, .1, .1); pins(.42, -.06, .1, .1, .0135, false); mark(.09, .09, .42, -.06, top + .0203, ['PMIC', 'X9'], 100);
    g.add(slab(.11, .026, .048, .0235, .004, solderShiny, -.15, top, .235)); mark(.09, .036, -.15, .235, top + .0263, ['25.000'], 70);
    for (const [x, z] of [[.02, .2], [.12, .2], [.44, .22]]) {
      const cap = new THREE.LatheGeometry([[0, .1], [.03, .1], [.0345, .098], [.0355, .094], [.0355, .088], [.037, .086], [.037, .014], [.0345, .01], [.037, .006], [.037, 0]].reverse().map(p => new THREE.Vector2(...p)), 40);
      g.add(slab(.078, .008, .078, .012, .002, blackPlastic, x, top, z)); g.add(mesh(cap, phys(0xffffff, { map: capSleeve, roughness: .32, clearcoat: .5 }), x, top + .008, z)); g.add(print(.056, .056, 128, 128, (c) => { const q = c.createRadialGradient(50, 50, 4, 64, 64, 64); q.addColorStop(0, '#f3f5f6'); q.addColorStop(1, '#a9adb2'); c.fillStyle = q; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,74,80,.8)'; c.lineWidth = 3; for (const a of [0, 2.09, 4.19]) { c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); c.stroke(); } }, top + .1086, x, z, { metalness: .8, roughness: .35 }));
    }
    for (const [x, t] of [[.25, '4R7'], [.35, '2R2']]) { g.add(slab(.078, .04, .078, .01, .004, grainy(phys(0x55585c, { roughness: .7, metalness: .2 }), { scale: 220, tone: .25, bump: .001 }), x, top, .2)); mark(.07, .06, x, .2, top + .0405, [t], 190); }
    g.add(slab(.4, .026, .056, .004, .002, blackPlastic, .2, top, .075)); const hp = []; for (let i = 0; i < 16; i++) for (const s of [-1, 1]) hp.push({ p: new THREE.Vector3(.2 - .1875 + i * .025, top + .045, .075 + s * .0125) }); g.add(instances(new THREE.BoxGeometry(.0068, .07, .0068), phys(0xe7c063, { metalness: .55, roughness: .3 }), hp));
    const can = phys(0xdfe2e5, { metalness: .6, roughness: .27 }), slotM = phys(0x2a2c2f, { roughness: .8 }), tabs = [];
    for (const [z, y] of [[-.04, .1102], [-.24, .1202]]) for (const s of [-1, 1]) { tabs.push({ p: new THREE.Vector3(-.45 + s * .036, top + y, z + .01) }); tabs.push({ p: new THREE.Vector3(-.45 + s * .036, top + y - .05, z + (z < -.1 ? .0752 : .0802)), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2) }); }
    g.add(instances(mergeGeometries([new THREE.BoxGeometry(.034, .001, .003).translate(0, 0, .024), new THREE.BoxGeometry(.003, .001, .05).translate(-.0155, 0, 0), new THREE.BoxGeometry(.003, .001, .05).translate(.0155, 0, 0)]), slotM, tabs));
    g.add(slab(.16, .11, .16, .006, .003, can, -.45, top, -.04)); g.add(rbox(.004, .076, .11, .002, blackPlastic, -.5305, top + .055, -.04));
    g.add(slab(.16, .12, .15, .006, .003, can, -.45, top, -.24)); for (const y of [.034, .086]) { g.add(rbox(.004, .032, .12, .002, blackPlastic, -.5305, top + y, -.24)); g.add(rbox(.005, .009, .1, .001, phys(0x2f6fc0, { roughness: .4 }), -.531, top + y, -.24)); }
    g.add(slab(.17, .012, .15, .02, .003, blackPlastic, .41, top, -.23)); g.add(mesh(new THREE.CylinderGeometry(.064, .064, .017, 48), phys(0xd9dbde, { metalness: 1, roughness: .2 }), .41, top + .02, -.23)); g.add(rbox(.15, .004, .026, .0015, gold, .41, top + .0305, -.23)); g.add(print(.1, .05, 256, 128, (c) => { c.fillStyle = 'rgba(70,74,80,.9)'; c.font = '700 44px sans-serif'; c.textAlign = 'center'; c.fillText('+ CR2032', 128, 60); c.font = '600 28px sans-serif'; c.fillText('3V', 128, 100); }, top + .0288, .41, -.19));
    const rnd = lcg(11), smd = [[], [], []];
    for (let i = 0; i < 3000 && smd[0].length + smd[1].length + smd[2].length < 210; i++) {
      const x = (rnd() - .5) * (W - .07), z = (rnd() - .5) * (D - .14) - .035;
      if (parts.some(([px, pz, pw, pd]) => Math.abs(x - px) < pw / 2 + .026 && Math.abs(z - pz) < pd / 2 + .026) || smd.flat().some(o => Math.hypot(o.p.x - x, o.p.z - z) < .03)) continue;
      smd[i % 3].push({ p: new THREE.Vector3(x, top + .0062, z), q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() < .5 ? 0 : Math.PI / 2) });
    }
    [0x17181a, 0xb59a72, 0x8e7a62].forEach((k, i) => g.add(instances(capBody, phys(k, { roughness: .5 }), smd[i]))); g.add(instances(capEnds, solderShiny, smd.flat()));
    return g;
  }
  const capSleeve = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1d2f66'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6dae2'; c.fillRect(150, 0, 70, h); c.fillStyle = '#1d2f66'; for (let i = 0; i < 4; i++) c.fillRect(176, 14 + i * 30, 18, 6); c.fillStyle = '#e8ebf1'; c.font = '700 30px sans-serif'; c.save(); c.translate(56, 104); c.rotate(-Math.PI / 2); c.scale(1, 1.72); c.font = '700 22px sans-serif'; c.fillText('470µF', 0, 0); c.font = '700 17px sans-serif'; c.fillText('16V 105°', 0, 20); c.restore(); c.fillStyle = '#c4c9d0'; c.fillRect(0, 0, w, 15); });
