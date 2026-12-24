// A ilustração é projetada no cenário em duas profundidades. No enquadramento
// inicial ela permanece igual; no mergulho o assoalho e a paisagem têm paralaxe.
//
// Dia e noite: a mesma ilustração em duas versões. Ao abrir a home vale o horário
// local do PC: das 18:00 às 04:00 (>= 18h ou < 4h) aparece a noite; das 04:00 às
// 18:00, o dia. O botão de claro/escuro ao lado dos Ajustes (#menuTheme) alterna
// o fundo com um esmaecimento suave. A escolha manual vale só para a sessão
// (sessionStorage): recarregar na mesma aba mantém; abrir de novo volta ao horário.
const THEME_KEY = 'docao-home-tema';
const FADE_MS = 650;

export function isNightHour(date = new Date()) {
  const h = date.getHours();
  return h >= 18 || h < 4;
}

function readSessionTheme() {
  try {
    const v = sessionStorage.getItem(THEME_KEY);
    return v === 'noite' || v === 'dia' ? v : null;
  } catch { return null; }
}
function writeSessionTheme(v) {
  try { sessionStorage.setItem(THEME_KEY, v); } catch { /* sessão sem armazenamento */ }
}

const SUN_SVG = '<svg class="theme-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6"/><path d="M12 1.6v3M12 19.4v3M1.6 12h3M19.4 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" fill="none" stroke-width="2.2" stroke-linecap="round"/></svg>';
const MOON_SVG = '<svg class="theme-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 14.6A8.8 8.8 0 0 1 9.4 3.4a8.8 8.8 0 1 0 11.2 11.2Z"/></svg>';

export function makeMenuBackdrop(THREE, scene, camera) {
  const texture = new THREE.TextureLoader().load('./assets/menu/fazendinha-entardecer.webp?v=fazenda-dia');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const backdropMaterial = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
  const groundMaterial = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, side: THREE.DoubleSide });
  // O quadro faz parte da arte. Os controles HTML usam a mesma projeção da imagem.
  // Em telas compactas, a paisagem original evita um segundo quadro atrás do menu empilhado.
  let boardReady = false, usingBoard = false;
  const boardTexture = new THREE.TextureLoader().load('./assets/menu/fazendinha-quadro.webp?v=fazenda-dia', () => {
    boardReady = true;
    syncArtwork();
  });
  boardTexture.colorSpace = THREE.SRGBColorSpace;
  boardTexture.anisotropy = 4;

  // ---- Noite ----
  const saved = readSessionTheme();
  let night = saved ? saved === 'noite' : isNightHour();
  let mix = night ? 1 : 0;          // 0 = dia, 1 = noite (valor mostrado)
  let target = mix;
  let fadeFrom = mix, fadeStart = 0, fading = false;
  let nightRequested = false, nightSmall = null, nightBoard = null, nightSmallReady = false, nightBoardReady = false;
  const nightUniform = { value: texture }; // nunca nulo: começa com o próprio dia
  const mixUniform = { value: mix };

  function loadNight() {
    if (nightRequested) return;
    nightRequested = true;
    const loader = new THREE.TextureLoader();
    const prep = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    nightSmall = prep(loader.load('./assets/menu/fazendinha-noite.webp?v=fazenda-noite', () => {
      nightSmallReady = true; syncNight();
    }));
    nightBoard = prep(loader.load('./assets/menu/fazendinha-noite-quadro.webp?v=fazenda-noite', () => {
      nightBoardReady = true; syncNight();
    }));
    nightUniform.value = nightSmall;
  }
  // Mesma escolha de variante do dia: o quadro nas telas grandes, a paisagem nas compactas.
  function syncNight() {
    if (!nightRequested) return;
    const wantBoard = usingBoard;
    const next = wantBoard && nightBoardReady ? nightBoard : nightSmallReady ? nightSmall : null;
    if (next && nightUniform.value !== next) nightUniform.value = next;
    applyMix();
  }
  const nightReady = () => nightRequested && (usingBoard ? nightBoardReady : nightSmallReady);

  // Mistura dia e noite no próprio material do cenário: nada de camada extra,
  // então Docão, painéis e o resto da home continuam iguais.
  function addNightMix(material) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.nightMap = nightUniform;
      shader.uniforms.nightMix = mixUniform;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D nightMap;\nuniform float nightMix;')
        .replace('#include <map_fragment>', `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	if ( nightMix > 0.0 ) sampledDiffuseColor = mix( sampledDiffuseColor, texture2D( nightMap, vMapUv ), nightMix );
	diffuseColor *= sampledDiffuseColor;
#endif`);
    };
    material.customProgramCacheKey = () => 'menu-backdrop-dia-noite';
  }
  addNightMix(backdropMaterial);
  addNightMix(groundMaterial);
  loadNight(); // pré-carrega: a troca fica instantânea e a noite inicial não pisca

  function applyMix() {
    // Enquanto a noite não carregou, segura o dia para não piscar.
    mixUniform.value = nightReady() ? mix : 0;
  }

  const button = document.getElementById('menuTheme');
  function syncButton() {
    const menu = document.getElementById('menu');
    if (menu) menu.dataset.homeTheme = night ? 'noite' : 'dia';
    document.documentElement.dataset.homeTheme = night ? 'noite' : 'dia';
    if (!button) return;
    button.dataset.theme = night ? 'noite' : 'dia';
    button.setAttribute('aria-pressed', night ? 'true' : 'false');
    const label = night ? 'Mudar para o fundo de dia' : 'Mudar para o fundo de noite';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = night ? MOON_SVG : SUN_SVG;
  }
  syncButton();

  function setNight(next, manual) {
    night = next;
    target = next ? 1 : 0;
    if (next) loadNight();
    if (manual) writeSessionTheme(next ? 'noite' : 'dia');
    fadeFrom = mix;
    fadeStart = performance.now();
    fading = fadeFrom !== target;
    if (!fading) { mix = target; applyMix(); }
    syncButton();
  }
  if (button) button.addEventListener('click', () => setNight(!night, true));

  function stepFade(now) {
    if (!fading) return;
    const t = Math.min(1, (now - fadeStart) / FADE_MS);
    const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    mix = fadeFrom + (target - fadeFrom) * e;
    if (t >= 1) { mix = target; fading = false; }
    applyMix();
  }

  function syncArtwork() {
    const next = boardReady && innerWidth >= 1201 && innerHeight >= 650;
    if (next === usingBoard) return;
    usingBoard = next;
    for (const material of [backdropMaterial, groundMaterial]) material.map = next ? boardTexture : texture;
    const menu = document.getElementById('menu');
    if (menu) menu.dataset.boardArt = next ? 'scene' : 'panel';
    syncNight();
  }
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), backdropMaterial);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 8, 24), groundMaterial);
  backdrop.renderOrder = -20; ground.renderOrder = -10;
  backdrop.frustumCulled = ground.frustumCulled = false;
  scene.add(backdrop, ground);
  const previousWorld = new THREE.Matrix4(), previousProjection = new THREE.Matrix4();
  const ray = new THREE.Vector3(), forward = new THREE.Vector3();
  let previousFloor = NaN;
  function projectSurface(mesh, floorY, isGround) {
    const positions = mesh.geometry.attributes.position;
    const uvs = mesh.geometry.attributes.uv;
    for (let i = 0; i < positions.count; i++) {
      const u = uvs.getX(i), v = uvs.getY(i);
      // A margem fora da tela evita mostrar uma borda durante o movimento.
      const screenX = (u * 2 - 1) * 1.5;
      const screenY = isGround ? -.59 - (1 - v) * .95 : (v * 2 - 1) * 1.5;
      ray.set(screenX, screenY, .5).unproject(camera).sub(camera.position);
      const distance = isGround ? (floorY - camera.position.y) / ray.y : 9 / ray.dot(forward);
      ray.multiplyScalar(distance).add(camera.position);
      positions.setXYZ(i, ray.x, ray.y, ray.z);
    }
    positions.needsUpdate = true;
    mesh.geometry.computeBoundingSphere();
  }
  // As UVs guardam a projeção inicial. O cenário fica ancorado no mundo
  // durante a viagem, sem acompanhar o olhar da câmera.
  for (const mesh of [backdrop, ground]) {
    const uv = mesh.geometry.attributes.uv;
    const screenUV = uv.array.slice();
    mesh.userData.screenUV = screenUV;
  }
  return {
    nightTextures() { return [nightBoard, nightSmall].filter(Boolean); },
    fit(floorY) {
      syncArtwork();
      stepFade(performance.now());
      if (previousFloor === floorY && previousWorld.equals(camera.matrixWorld) && previousProjection.equals(camera.projectionMatrix)) return;
      previousWorld.copy(camera.matrixWorld); previousProjection.copy(camera.projectionMatrix); previousFloor = floorY;
      camera.getWorldDirection(forward);
      for (const mesh of [backdrop, ground]) {
        // Reutilizar a grade original em cada ajuste de enquadramento.
        mesh.geometry.attributes.uv.array.set(mesh.userData.screenUV);
        projectSurface(mesh, floorY, mesh === ground);
        const uv = mesh.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          const u = uv.getX(i), v = uv.getY(i);
          uv.setXY(i, ((u * 2 - 1) * 1.5 + 1) / 2,
            mesh === ground ? (1 - .59 - (1 - v) * .95) / 2 : ((v * 2 - 1) * 1.5 + 1) / 2);
        }
        uv.needsUpdate = true;
      }
    },
    setNight,
    isNight: () => night,
  };
}
