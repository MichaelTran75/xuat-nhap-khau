  const GRAIN = `
    float gh(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
    float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(mix(gh(i), gh(i + vec3(1, 0, 0)), f.x), mix(gh(i + vec3(0, 1, 0)), gh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(gh(i + vec3(0, 0, 1)), gh(i + vec3(1, 0, 1)), f.x), mix(gh(i + vec3(0, 1, 1)), gh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
    float gf(vec3 p) { return gn(p) * .5 + gn(p * 2.1 + 3.1) * .3 + gn(p * 4.3 + 7.7) * .2; }`;
  function grainy(m, { scale = 60, tone = .1, bump = .0012, rough = .1, stretch = [1, 1, 1] } = {}) {
    const F = v => v.toFixed(5);
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrain;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vGrain = transformed;
        #ifdef USE_INSTANCING
          vGrain = (instanceMatrix * vec4(transformed, 1.)).xyz;
        #endif
        vGrain *= vec3(${stretch.map(s => F(s * scale)).join(',')});`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vGrain; ${GRAIN}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float gFade = 1. - smoothstep(.5, 1.8, length(fwidth(vGrain))), gV = (gf(vGrain) - .5) * gFade; diffuseColor.rgb *= 1. + gV * ${F(tone * 2)};`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + gV * ${F(rough * 2)}, .03, 1.);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float gH = gV * ${F(bump)}; vec3 gX = dFdx(-vViewPosition), gY = dFdy(-vViewPosition), r1 = cross(gY, normal), r2 = cross(normal, gX); float gD = dot(gX, r1);
            normal = normalize(abs(gD) * normal - sign(gD) * (dFdx(gH) * r1 + dFdy(gH) * r2)); }`);
    };
    m.customProgramCacheKey = () => ['grain', scale, tone, bump, rough, stretch].join();
    return m;
  }

  function outline(w, d, r) {
    const p = [], x = w / 2 - r, y = d / 2 - r, n = 14;
    for (const [cx, cy, a0] of [[x, -y, -.5], [x, y, 0], [-x, y, .5], [-x, -y, 1]]) for (let i = 0; i <= n; i++) { const a = (a0 + i / n / 2) * Math.PI; p.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r)); }
    return new THREE.Shape(p.filter((q, i) => q.distanceTo(p[(i + 1) % p.length]) > 1e-4));
  }
  function slabGeo(w, h, d, r, bevel = .004) {
    const g = new THREE.ExtrudeGeometry(outline(w - bevel * 2, d - bevel * 2, Math.max(.001, r - bevel)), { depth: h - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 14 });
    g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
    return toCreasedNormals(g, .7);
  }
  const slab = (w, h, d, r, bevel, m, x = 0, y = 0, z = 0) => mesh(slabGeo(w, h, d, r, bevel), m, x, y, z);

  function sheet(w, d, r, m, y = 0, x = 0, z = 0) {
    const g = new THREE.ShapeGeometry(outline(w, d, r), 12), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + .5, uv.getY(i) / d + .5);
    g.rotateX(-Math.PI / 2);
    const o = mesh(g, m, x, y, z); o.castShadow = false; return o;
  }
  const print = (w, d, pw, ph, draw, y, x = 0, z = 0, o = {}) => { const m = decal(w, d, canvasTex(pw, ph, draw), y, { roughness: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...o }); m.position.x = x; m.position.z = z; return m; };

  const pane = phys(0x000000, { transparent: true, blending: THREE.AdditiveBlending, roughness: .05, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false, envMapIntensity: .22 });
  const satin = grainy(phys(0xf1f2f3, { metalness: .38, roughness: .36 }), { scale: 420, tone: .035, bump: .00018, rough: .08 });
  const abs = (color, o = {}) => grainy(phys(color, { roughness: .5, ...o }), { scale: 340, tone: .03, bump: .0002, rough: .08 });
