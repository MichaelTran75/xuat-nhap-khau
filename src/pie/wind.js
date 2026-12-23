  const breeze = { time: { value: 0 }, amount: { value: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1 } };
  const SWAY = `
    vec3 sway(vec3 p) {
      float h = clamp(p.y / 1.5, 0., 1.3), r = length(p.xz), far = h * h + .3 * r * h;
      float gust = .62 + .38 * sin(uTime * .43 + sin(uTime * .19) * 2.), ph = p.x * 1.7 + p.z * 1.1;
      float lean = .35 + sin(uTime * 1.25 - ph) * .75 + sin(uTime * 2.1 - ph * 1.6 + 1.3) * .28;
      float nod = sin(uTime * 3.1 - p.x * 6. + p.z * 4.) * .16 + sin(uTime * 4.7 + p.z * 9.) * .07;
      vec3 d = (vec3(.88, 0., .48) * (lean + nod) + vec3(-.48, 0., .88) * (sin(uTime * .9 + ph * 1.3) * .3 + nod * .6)) * far * gust * .062 * uAmount;
      d.y = -dot(d.xz, d.xz) * .5 / max(p.y, .3) + nod * far * .010 * uAmount;
      return p + d;
    }`;
  const plant = rice.userData.plant, plantMats = [...new Set(plant.children.map(m => m.material))];
  for (const m of plantMats) {
    m.colorWrite = m.depthWrite = false;

    m.onBeforeCompile = s => {
      s.uniforms.uTime = breeze.time; s.uniforms.uAmount = breeze.amount;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime, uAmount;' + SWAY)
        .replace('#include <project_vertex>', THREE.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;', 'mvPosition.xyz = sway(mvPosition.xyz);\nmvPosition = modelViewMatrix * mvPosition;'));
    };
    m.customProgramCacheKey = () => 'wind';
  }
  scene.updateMatrixWorld(true);
  const parts = [];
  for (const g of [slices.ind, slices.agr, slices.fuel]) for (const o of g.children) for (const p of o === props ? props.children : [o]) for (const q of p === rice ? rice.children : [p])
    if (q !== plant) parts.push({ o: q, g, box: new THREE.Box3().setFromObject(q).applyMatrix4(g.matrixWorld.clone().invert()) });
  const others = scene.children.filter(o => !o.isLight && !Object.values(slices).includes(o) && o.type !== 'Object3D');
  const plantBox = new THREE.Box3().setFromObject(plant).expandByScalar(.1).applyMatrix4(slices.agr.matrixWorld.clone().invert());
  const mask = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const leafPic = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), leafBox = new THREE.Vector4(2, 2, 1, 1);
  const closeUp = (from, bias) => {
    const s = from.shadow.clone(); s.map = null; s.mapSize.set(1024, 1024); s.normalBias = bias; s.autoUpdate = false;
    Object.assign(s.camera, { left: -1.35, right: 1.35, top: 1.35, bottom: -1.35 }); s.camera.updateProjectionMatrix(); return s;
  };
  const windLights = [{ l: sun, s: closeUp(sun, .004), dir: SUN.clone().sub(sun.target.position), k: 2.5 }, { l: sky, s: closeUp(sky, .006), dir: new THREE.Vector3(-3, 13, 5), k: .95 }];
  const screenBox = (box, m, W, H2) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(m).project(camera), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H2;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return [x0, y0, x1, y1];
  };
  let veil = new Set(), frame = null;
  function aimWind(W, H2) {
    camera.clearViewOffset(); camera.updateMatrixWorld(); scene.updateMatrixWorld();
    const b = screenBox(plantBox, slices.agr.matrixWorld, W, H2), near = plantBox.clone().expandByScalar(.6);
    const x = Math.max(0, Math.floor(b[0])), y = Math.max(0, Math.floor(b[1])), w = Math.min(W, Math.ceil(b[2])) - x, h = Math.min(H2, Math.ceil(b[3])) - y;
    if (w < 2 || h < 2) { frame = null; leafBox.set(2, 2, 1, 1); return; }
    const q = v => Math.ceil(v / 64) * 64;
    frame = { W, H2, x, y, w: q(w), h: q(h) }; if (leafPic.width !== frame.w || leafPic.height !== frame.h) leafPic.setSize(frame.w, frame.h);
    leafBox.set(x / W, 1 - (y + frame.h) / H2, frame.w / W, frame.h / H2);
    veil = new Set(parts.filter(p => { const c = screenBox(p.box, p.g.matrixWorld, W, H2); return p.box.intersectsBox(near) || (c[0] < b[2] && c[2] > b[0] && c[1] < b[3] && c[3] > b[1]); }).map(p => p.o));
    for (const { s } of windLights) s.needsUpdate = true;
  }
  function windPass() {
    if (!frame) return;
    const seen = [...parts.map(p => p.o), ...others, plant].map(o => [o, o.visible]), keep = windLights.map(({ l }) => [l, l.shadow, l.position.clone(), l.target.position.clone(), l.intensity]), hemi0 = hemi.intensity;
    const centre = plantBox.getCenter(new THREE.Vector3()).applyMatrix4(slices.agr.matrixWorld);
    for (const { l, s, dir, k } of windLights) { l.shadow = s; l.target.position.copy(centre); l.position.copy(centre).add(dir); l.intensity = k; }
    hemi.intensity = .62;
    const only = f => { for (const [o] of seen) o.visible = f(o); };
    camera.setViewOffset(frame.W, frame.H2, frame.x, frame.y, frame.w, frame.h);
    renderer.setRenderTarget(leafPic); renderer.autoClear = false;
    if (windLights[0].s.needsUpdate) { only(o => o === plant || veil.has(o)); renderer.render(scene, camera); }
    renderer.clear(); scene.overrideMaterial = mask; only(o => veil.has(o)); renderer.render(scene, camera);
    scene.overrideMaterial = null; only(o => o === plant); for (const m of plantMats) m.colorWrite = m.depthWrite = true;
    renderer.render(scene, camera);
    for (const m of plantMats) m.colorWrite = m.depthWrite = false;
    for (const [o, v] of seen) o.visible = v;
    for (const [l, s, p, t, k] of keep) { l.shadow = s; l.position.copy(p); l.target.position.copy(t); l.intensity = k; }
    hemi.intensity = hemi0; renderer.autoClear = true; renderer.setRenderTarget(null); camera.clearViewOffset();
  }
