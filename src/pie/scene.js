  import * as THREE from 'three';
  import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
  import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
  import { mergeVertices, mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
  import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';

  const stage = document.getElementById('x3d-stage');
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.8;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(10, 9.2, 10);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.9, 0, 0.6);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.25;

  controls.minZoom = 1; controls.maxZoom = 5; controls.zoomToCursor = true;
  stage.addEventListener('wheel', e => { if (!e.ctrlKey) e.stopImmediatePropagation(); }, { capture: true });

  {
    const C = THREE.ShaderChunk, k = 'lights_fragment_begin', cut = C[k].lastIndexOf('RE_Direct( directLight');
    const end = C[k].indexOf(';', cut) + 1, call = C[k].slice(cut, end);
    C[k] = C[k].slice(0, cut) + `
      #if UNROLLED_LOOP_INDEX == 1
        vec3 keepSpec = reflectedLight.directSpecular;
        #ifdef USE_CLEARCOAT
          vec3 keepCoat = clearcoatSpecularDirect;
        #endif
        ${call}
        reflectedLight.directSpecular = keepSpec;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularDirect = keepCoat;
        #endif
      #else
        ${call}
      #endif
    ` + C[k].slice(end);
  }

  {
    const studio = new THREE.Scene(), glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide });
    studio.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), glow(.42, .41, .39)));
    const panel = (w, h, x, y, z, k, tint = [1, 1, 1]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow(...tint.map(t => t * k))); p.position.set(x, y, z); p.lookAt(0, 0, 0); studio.add(p); };
    panel(9, 9, -1, 11, 1, 4.2);
    panel(5, 9, -12, 6, 3, 7, [1, .97, .92]);
    panel(10, 5, -6, 8.5, -10, 2.4, [.94, .97, 1]);
    panel(3, 8, 12, 5, -6, 2.6, [.92, .96, 1]);
    panel(26, 26, 0, -9, 0, .5, [1, .94, .84]);
    for (const [az, w, k] of [[72, 2.2, 3.4], [100, 1, 1.6], [38, 1.1, 1.8], [8, 3, 1.5], [128, 3.4, 2.6]]) panel(w, 7, Math.cos(az * Math.PI / 180) * 13, 1.5, Math.sin(az * Math.PI / 180) * 13, k);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.02).texture;
  }
  scene.environmentIntensity = 0.5;
  const hemi = new THREE.HemisphereLight(0xf4f6ff, 0xc9b799, 1.0);
  scene.add(hemi);
  const shadowed = (color, intensity, size) => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.castShadow = true; l.shadow.mapSize.set(size, size);
    Object.assign(l.shadow.camera, { left: -9.2, right: 9.2, top: 9.2, bottom: -9.2, near: 1, far: 32 });
    l.target.position.set(1, 0, 0.3); scene.add(l, l.target);
    return l;
  };
  const card = new THREE.DirectionalLight(0xfff8ee, .55); card.position.set(9, 5, 11); scene.add(card);
  const SUN = new THREE.Vector3(-6.5, 11, 4.5), SKY = 1.75;
  const sun = shadowed(0xfff0da, 2.5, 4096), sky = shadowed(0xeef3ff, 0, 2048);
  sun.position.copy(SUN); sun.shadow.radius = 3; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.008;
  sky.position.set(1, 14, 0.3); sky.shadow.radius = 2; sky.shadow.bias = -0.0008; sky.shadow.normalBias = 0.014;
