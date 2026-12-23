  const mesh = (geo, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
  };
  const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .5, ...o });
  const rbox = (w, h, d, r, m, x = 0, y = 0, z = 0) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
  const lcg = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  function vnoise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const [u, v, w] = [x - xi, y - yi, z - zi].map(t => t * t * (3 - 2 * t));
    const L = (a, b, t) => a + (b - a) * t;
    const c = (i, j, k) => hash(xi + i, yi + j, zi + k);
    return L(L(L(c(0,0,0), c(1,0,0), u), L(c(0,1,0), c(1,1,0), u), v), L(L(c(0,0,1), c(1,0,1), u), L(c(0,1,1), c(1,1,1), u), v), w);
  }
  const fbm = (x, y, z) => vnoise(x, y, z) * .55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * .3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * .15;
  function displace(geo, amp, freq, seed = 0) {
    geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
    geo = mergeVertices(geo);
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = v.clone().normalize(), k = 1 + (fbm(v.x * freq + seed, v.y * freq, v.z * freq) - .5) * amp;
      v.copy(n.multiplyScalar(v.length() * k));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const quadScene = new THREE.Scene(); quadScene.add(quad);
  function pass(material, target) { quad.material = material; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); renderer.setRenderTarget(null); }
  const NOISE = `
    float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
    vec3 cell(vec2 p) { vec2 n = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + h22(n + g) - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h21(n + g + 5.); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }
`;

  function bake(w, h, body, wrap = THREE.MirroredRepeatWrapping) {
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: wrap, wrapT: wrap, depthBuffer: false, anisotropy: renderer.capabilities.getMaxAnisotropy() });
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `varying vec2 vUv; ${NOISE} vec3 S(float r, float g, float b) { return pow(vec3(r, g, b) / 255., vec3(2.2)); } void main() { vec2 uv = vUv; vec4 o = vec4(0, 0, 0, 1); ${body} gl_FragColor = o; }` });
    pass(m, rt); m.dispose();
    return rt.texture;
  }
  const view = (t, rx, ry, ox = 0, oy = 0) => { t.repeat.set(rx, ry); t.offset.set(ox, oy); return t; };

  function smoothNormals(geo) {
    geo.computeVertexNormals();
    const p = geo.attributes.position, n = geo.attributes.normal, acc = new Map();
    const key = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    for (let i = 0; i < p.count; i++) {
      const k = key(i); if (!acc.has(k)) acc.set(k, new THREE.Vector3());
      acc.get(k).add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)));
    }
    for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)).clone().normalize(); n.setXYZ(i, a.x, a.y, a.z); }
    return geo;
  }
  const noiseTex = (size, base, spread, scale, repeat) => canvasTex(size, size, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = fbm(x / scale, y / scale, 3.7), i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) img.data[i + c] = Math.max(0, Math.min(255, base[c] + (n - .5) * spread));
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { repeat, srgb: false });

  function ribbon(curve, width, c0, c1, segs = 14) {
    const pos = [], col = [], idx = [], up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, p = curve.getPoint(t), tan = curve.getTangent(t);
      const side = new THREE.Vector3().crossVectors(tan, up);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();
      const nrm = new THREE.Vector3().crossVectors(side, tan).normalize();
      const w = width * (1 - t ** 1.6 * .96) * (t < .08 ? .5 + t * 6 : 1);
      for (const s of [-1, 0, 1]) pos.push(p.x + side.x * w * s + nrm.x * w * .4 * Math.abs(s), p.y + side.y * w * s + nrm.y * w * .4 * Math.abs(s), p.z + side.z * w * s + nrm.z * w * .4 * Math.abs(s));
      c.copy(c0).lerp(c1, t * t);
      for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
      if (i < segs) { const a = i * 3; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  function instances(geo, m, list) {
    const im = new THREE.InstancedMesh(geo, m, list.length), o = new THREE.Object3D();
    list.forEach((it, i) => {
      o.position.copy(it.p); o.quaternion.copy(it.q || new THREE.Quaternion());
      o.scale.copy(it.s || new THREE.Vector3(1, 1, 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      if (it.c) im.setColorAt(i, it.c);
    });
    im.castShadow = im.receiveShadow = true;
    return im;
  }

  function decal(w, d, tex, y, o = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), phys(0xffffff, { map: tex, transparent: true, ...o }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
    return m;
  }

  const blobTex = canvasTex(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(20,16,10,.36)'); g.addColorStop(.55, 'rgba(20,16,10,.15)'); g.addColorStop(1, 'rgba(20,16,10,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });
  function contact(w, d, x = 0, z = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), blobMat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z);
    return m;
  }
