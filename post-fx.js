// ============================================================
//  Pós-processamento leve do mundo 3D (só cliente): bloom suave nos pontos muito claros,
//  cor um pouco mais viva e vinheta. A arma em 1ª pessoa é desenhada por cima, sem efeito.
//  Custo: 1 render target do tamanho da tela + 3 passadas em 1/4 da resolução + 1 composição.
//  Liga na qualidade Alta/Média; ?fx=0 (ou localStorage docao.fx = '0') desliga.
// ============================================================
import * as THREE from 'three';

let fxForcedOff = false;
try { fxForcedOff = new URLSearchParams(location.search).get('fx') === '0' || localStorage.getItem('docao.fx') === '0'; } catch (e) { /* sem storage */ }
export const postFxAllowed = () => !fxForcedOff;

const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export function createPostFx(renderer) {
  const size = new THREE.Vector2(-1, -1), cur = new THREE.Vector2();
  const mk = (opts) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, ...opts });
  let scene = mk({ samples: 4 });
  const bA = mk({ depthBuffer: false }), bB = mk({ depthBuffer: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
  const qs = new THREE.Scene(); qs.add(quad);
  const bright = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uTexel: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uTexel; varying vec2 vUv;
      vec3 pick(vec2 o) { vec3 c = texture2D(tDiffuse, vUv + o * uTexel).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return c * smoothstep(0.82, 1.35, l); }
      void main() { gl_FragColor = vec4((pick(vec2(-1.0)) + pick(vec2(1.0, -1.0)) + pick(vec2(-1.0, 1.0)) + pick(vec2(1.0))) * 0.25, 1.0); }`,
  });
  const blur = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uDir: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uDir; varying vec2 vUv;
      void main() { vec3 c = texture2D(tDiffuse, vUv).rgb * 0.227;
        c += (texture2D(tDiffuse, vUv + uDir * 1.385).rgb + texture2D(tDiffuse, vUv - uDir * 1.385).rgb) * 0.316;
        c += (texture2D(tDiffuse, vUv + uDir * 3.231).rgb + texture2D(tDiffuse, vUv - uDir * 3.231).rgb) * 0.070;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const comp = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, tBloom: { value: null }, uBloom: { value: 0.55 }, uSat: { value: 1.1 }, uVig: { value: 0.22 } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tDiffuse, tBloom; uniform float uBloom, uSat, uVig; varying vec2 vUv;
      void main() {
        vec3 c = texture2D(tDiffuse, vUv).rgb + texture2D(tBloom, vUv).rgb * uBloom;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = max(mix(vec3(l), c, uSat), 0.0);
        c = c / (1.0 + max(c - 0.9, 0.0) * 0.6); // ombro suave: branco estourado não vira chapado
        vec2 d = vUv - 0.5; c *= 1.0 - uVig * smoothstep(0.12, 0.62, dot(d, d) * 2.0);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const pass = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qs, cam); };
  return {
    render(sc, camera) {
      renderer.getDrawingBufferSize(cur);
      if (!cur.equals(size)) {
        size.copy(cur);
        // pixel ratio alto (Alta em tela retina): sem MSAA no alvo, a resolução já alisa
        const samples = renderer.getPixelRatio() >= 1.75 ? 0 : 4;
        if (scene.samples !== samples) { scene.dispose(); scene = mk({ samples }); }
        scene.setSize(size.x, size.y);
        const bw = Math.max(1, size.x >> 2), bh = Math.max(1, size.y >> 2); bA.setSize(bw, bh); bB.setSize(bw, bh);
        bright.uniforms.uTexel.value.set(1 / size.x, 1 / size.y);
      }
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(scene); renderer.clear(); renderer.render(sc, camera);
      bright.uniforms.tDiffuse.value = scene.texture; pass(bright, bA);
      blur.uniforms.tDiffuse.value = bA.texture; blur.uniforms.uDir.value.set(1 / bA.width, 0); pass(blur, bB);
      blur.uniforms.tDiffuse.value = bB.texture; blur.uniforms.uDir.value.set(0, 1 / bA.height); pass(blur, bA);
      blur.uniforms.tDiffuse.value = bA.texture; blur.uniforms.uDir.value.set(2 / bA.width, 0); pass(blur, bB);
      blur.uniforms.tDiffuse.value = bB.texture; blur.uniforms.uDir.value.set(0, 2 / bA.height); pass(blur, bA);
      comp.uniforms.tDiffuse.value = scene.texture; comp.uniforms.tBloom.value = bA.texture; pass(comp, prev);
    },
    dispose() { for (const t of [scene, bA, bB]) t.dispose(); for (const m of [bright, blur, comp]) m.dispose(); quad.geometry.dispose(); },
  };
}

// ============================================================
//  FXAA leve para a qualidade Baixa (sem MSAA): 1 render target do tamanho da tela + 1 passada de tela cheia.
//  OPT-IN (custa ~+25% de frame time na Baixa em GL por software): ?fxaa=1 (ou localStorage docao.fxaa = '1') liga.
// ============================================================
let fxaaOptIn = false;
try { fxaaOptIn = new URLSearchParams(location.search).get('fxaa') === '1' || localStorage.getItem('docao.fxaa') === '1'; } catch (e) { /* sem storage */ }
export const fxaaAllowed = () => fxaaOptIn;
export function createFxaa(renderer) {
  const size = new THREE.Vector2(-1, -1), cur = new THREE.Vector2();
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uTexel: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uTexel; varying vec2 vUv;
      vec3 T(vec2 p) { return texture2D(tDiffuse, p).rgb; }
      float L(vec3 c) { return dot(sqrt(max(c, 0.0)), vec3(0.299, 0.587, 0.114)); }
      void main() {
        vec3 cM = T(vUv), cNW = T(vUv + vec2(-1.0, -1.0) * uTexel), cNE = T(vUv + vec2(1.0, -1.0) * uTexel), cSW = T(vUv + vec2(-1.0, 1.0) * uTexel), cSE = T(vUv + vec2(1.0, 1.0) * uTexel);
        float lM = L(cM), lNW = L(cNW), lNE = L(cNE), lSW = L(cSW), lSE = L(cSE);
        float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
        vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
        float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
        float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
        dir = clamp(dir * rcp, vec2(-8.0), vec2(8.0)) * uTexel;
        vec3 a = 0.5 * (T(vUv + dir * (1.0 / 3.0 - 0.5)) + T(vUv + dir * (2.0 / 3.0 - 0.5)));
        vec3 b = a * 0.5 + 0.25 * (T(vUv + dir * -0.5) + T(vUv + dir * 0.5));
        float lB = L(b);
        gl_FragColor = vec4((lB < lMin || lB > lMax) ? a : b, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const qs = new THREE.Scene(); qs.add(quad);
  return {
    render(sc, camera) {
      renderer.getDrawingBufferSize(cur);
      if (!cur.equals(size)) { size.copy(cur); rt.setSize(size.x, size.y); mat.uniforms.uTexel.value.set(1 / size.x, 1 / size.y); }
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, camera);
      mat.uniforms.tDiffuse.value = rt.texture; renderer.setRenderTarget(prev); renderer.render(qs, cam);
    },
    dispose() { rt.dispose(); mat.dispose(); quad.geometry.dispose(); },
  };
}
