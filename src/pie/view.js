  const svg = document.getElementById('leaders');
  const labels = { ind: document.getElementById('l-ind'), agr: document.getElementById('l-agr'), fuel: document.getElementById('l-fuel') };
  const pieLabel = document.getElementById('pie-label');
  const anchors = {
    ind:  () => at(192, 2.95, H + 1.3).add(new THREE.Vector3(-.47, 0, .47)).add(slices.ind.position),
    agr:  () => inSlice('agr', .2, R, H).add(slices.agr.position),
    fuel: () => inSlice('fuel', .5, R, H * 0.55).add(slices.fuel.position),
  };
  const lines = {};
  for (const k in anchors) {
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    l.setAttribute('fill', 'none'); l.setAttribute('stroke', '#161616'); l.setAttribute('stroke-width', '1.3');
    l.setAttribute('marker-end', 'url(#arrow)');
    svg.appendChild(l); lines[k] = l;
  }
  const toScreen = v => {
    const p = v.clone().project(camera), r = renderer.domElement.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: (p.x + 1) / 2 * r.width + r.left - s.left, y: (1 - p.y) / 2 * r.height + r.top - s.top };
  };
  function updateLabels() {
    const s = stage.getBoundingClientRect();
    for (const k in anchors) {
      const from = toScreen(anchors[k]()), c = labels[k].getBoundingClientRect();
      const right = k === 'ind';
      const to = { x: (right ? c.right + 8 : c.left - 8) - s.left, y: c.top - s.top + 10 };
      const elbow = { x: to.x - 46, y: to.y };
      lines[k].setAttribute('points', right ? `${from.x},${from.y} ${to.x},${to.y}` : `${from.x},${from.y} ${elbow.x},${elbow.y} ${to.x},${to.y}`);
    }
    const c = toScreen(spot(-1.6, small.matches ? 2.45 : 2.8, H).add(slices.ind.position));
    pieLabel.style.left = c.x + 'px'; pieLabel.style.top = c.y + 'px';
  }

  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let hovered = null;
  function setActive(key) {
    if (hovered === key) return;
    hovered = key;
    for (const k in slices) slices[k].userData.target = k === key ? 0.25 : 0;
    for (const k in labels) labels[k].classList.toggle('active', k === key);
    requestRender();
  }
  const pick = e => {
    const r = renderer.domElement.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects([...Object.values(slices), fuelGroup], true).find(h => h.object.isMesh);
    let key = null;
    for (let o = hit?.object; o; o = o.parent) {
      if (o.userData.key) { key = o.userData.key; break; }
      if (o === fuelGroup) { key = 'fuel'; break; }
    }
    setActive(key);
  };
  renderer.domElement.addEventListener('pointermove', pick);
  renderer.domElement.addEventListener('pointerdown', pick);
  renderer.domElement.addEventListener('pointerleave', () => setActive(null));
  for (const k in labels) {
    labels[k].addEventListener('mouseenter', () => setActive(k));
    labels[k].addEventListener('mouseleave', () => setActive(null));
  }

  let frames = 0, intro = 0;
  function requestRender() { frames = Math.max(frames, 2); }
  controls.addEventListener('change', requestRender);
  const small = matchMedia('(max-width: 760px)'), hdr = { type: renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
  const live = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const shot = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
  let sum = new THREE.WebGLRenderTarget(4, 4, hdr), sumNext = new THREE.WebGLRenderTarget(4, 4, hdr);
  const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', flat = { depthTest: false, depthWrite: false, vertexShader: VERT };
  const average = new THREE.ShaderMaterial({ ...flat, toneMapped: false, uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } },
    fragmentShader: 'varying vec2 vUv; uniform sampler2D a, b; uniform float k; void main() { gl_FragColor = mix(texture2D(a, vUv), min(texture2D(b, vUv), vec4(12.)), k); }' });
  const develop = new THREE.ShaderMaterial({ ...flat, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, edge: { value: .05 }, leaf: { value: leafPic.texture }, box: { value: leafBox }, paper: { value: new THREE.Vector3(0xe2, 0xd6, 0xc0).divideScalar(255) } },
    fragmentShader: `varying vec2 vUv; uniform sampler2D a, b, leaf; uniform vec4 box; uniform float k, edge; uniform vec3 paper;
      void main() {
        vec4 c = mix(texture2D(a, vUv), texture2D(b, vUv), k); vec2 q = (vUv - box.xy) / box.zw;
        if (q == clamp(q, 0., 1.)) { vec4 l = texture2D(leaf, q); c = l + c * (1. - l.a); }
        vec2 rim = smoothstep(vec2(0.), vec2(edge), min(vUv, 1. - vUv)); float cover = clamp(c.a, 0., 1.) * rim.x * rim.y;
        gl_FragColor = vec4(c.rgb / max(cover, 1e-4), 1.);
        #include <tonemapping_fragment>
        gl_FragColor = linearToOutputTexel(gl_FragColor);
        gl_FragColor.rgb = mix(paper, gl_FragColor.rgb, cover);
      }` });
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  let taken = 0;
  const TARGET = () => small.matches ? 48 : 96;
  function lightsLive() {
    sun.position.copy(SUN); sun.shadow.autoUpdate = true; sky.intensity = 0; sky.shadow.autoUpdate = false; hemi.intensity = 1.0; blobMat.opacity = 1;
    camera.clearViewOffset();
  }
  function lightsSample(i) {
    const j = (i + 1) >> 1, r = Math.sqrt(halton(j, 2)) * 1.05, t = halton(j, 3) * TAU;
    sun.shadow.autoUpdate = i % 2 === 1;
    sun.position.copy(SUN).add(new THREE.Vector3(Math.cos(t) * r, 0, Math.sin(t) * r));
    const y = .16 + .84 * halton(i, 5), q = halton(i, 7) * TAU, s = Math.sqrt(1 - y * y);
    sky.position.set(Math.cos(q) * s, y, Math.sin(q) * s).multiplyScalar(15).add(sky.target.position);
    sky.intensity = SKY; sky.shadow.autoUpdate = true; hemi.intensity = .34; blobMat.opacity = .3;
    camera.setViewOffset(shot.width, shot.height, halton(i, 11) - .5, halton(i, 13) - .5, shot.width, shot.height);
  }
  const shoot = target => { renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); };
  function resize() {
    const mobile = small.matches;
    const w = stage.clientWidth, h = mobile ? w * 0.9 : stage.clientHeight;
    controls.enabled = !mobile;
    renderer.domElement.style.touchAction = mobile ? 'pan-y' : 'none';
    renderer.setSize(w, h);
    const px = renderer.getDrawingBufferSize(new THREE.Vector2());
    for (const t of [live, shot, sum, sumNext]) t.setSize(px.x, px.y);
    const aspect = w / h, view = Math.max(5.3, 7.4 / aspect);
    camera.left = -view * aspect; camera.right = view * aspect; camera.top = view; camera.bottom = -view;
    camera.updateProjectionMatrix();
    requestRender();
  }
  addEventListener('resize', resize);
  resize();
  let onScreen = true, skip = false;
  new IntersectionObserver(e => { onScreen = e[e.length - 1].isIntersecting; }).observe(stage);

  const clock = new THREE.Clock(), HOME = controls.target.clone();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!onScreen) return;
    breeze.time.value += dt;
    if (camera.zoom < 1.01 && controls.target.distanceToSquared(HOME) > 1e-6) {
      const d = HOME.clone().sub(controls.target).multiplyScalar(Math.min(1, dt * 8)); controls.target.add(d); camera.position.add(d); requestRender();
    }
    let moving = controls.update();
    if (intro < 1) { intro = Math.min(1, intro + dt / 1.4); moving = true; }
    const ease = 1 - (1 - intro) ** 3;
    for (const k in slices) {
      const g = slices[k], u = g.userData;
      u.lift += (u.target - u.lift) * Math.min(1, dt * 10);
      if (Math.abs(u.target - u.lift) > 0.002) moving = true; else u.lift = u.target;
      g.position.copy(u.dir).multiplyScalar(u.out * ease + u.lift * 0.6);
      g.position.y = u.lift * 0.5 + (1 - ease) * (k === 'ind' ? 0 : 1.5);
      g.scale.y = 0.02 + 0.98 * ease;
    }
    fuelGroup.scale.setScalar(0.02 + 0.98 * ease);
    if (moving || frames > 0) {
      frames = moving ? Math.max(frames, 1) : frames - 1;
      stage.classList.toggle('close', camera.zoom > 1.12); develop.uniforms.edge.value = camera.zoom > 1.12 ? .006 : .05;
      lightsLive(); shoot(live); taken = 0;
      develop.uniforms.a.value = live.texture; develop.uniforms.b.value = sum.texture; develop.uniforms.k.value = 0;
      aimWind(shot.width, shot.height); windPass(); pass(develop, null); updateLabels();
      return;
    }
    if (taken >= TARGET() && (!breeze.amount.value || (small.matches && (skip = !skip)))) return;
    for (let n = dt > .035 ? 1 : 2; n > 0 && taken < TARGET(); n--) {
      lightsSample(++taken); shoot(shot);
      average.uniforms.a.value = sum.texture; average.uniforms.b.value = shot.texture; average.uniforms.k.value = 1 / taken;
      pass(average, sumNext); [sum, sumNext] = [sumNext, sum];
    }
    camera.clearViewOffset(); windPass();
    develop.uniforms.b.value = sum.texture; develop.uniforms.k.value = THREE.MathUtils.smoothstep(taken, 8, 40);
    pass(develop, null);
  });
