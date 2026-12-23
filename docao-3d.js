// Integração dos modelos 3D oficiais (docao-cheers.glb + 57 skins em assets/models/skins/<id>.glb + docao-anims.glb)
// atrás da flag D1 game_config.docao_default_model.
// Quando o valor ativo for 'legacy', nenhum GLB é baixado (zero impacto em banda/performance).
import * as THREE from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { clone as cloneSkeleton } from './vendor/SkeletonUtils.js';
import { isLookCode, parseLook } from './shared/closet.js';

const CHEERS_MODEL_URL = './assets/models/docao-cheers.glb';
const CHEERS_ANIMS_URL = './assets/models/docao-anims.glb';
const CHEERS_SKINS_BASE = './assets/models/skins/';
const SKINS_VERSION = 'v2'; // cache-busting dos GLBs de skin (v2 de c10–c17)
const BASE_SCALE = 1.10; // modelos 3D têm 1.90m; 1.10 ≈ 2.09m (escala consistente com o Docão no jogo)

// Manifest das 45 fantasias (c1–c45) + 12 skins 3D extras de skins.js
const COSTUME_IDS = new Set(Array.from({ length: 45 }, (_, i) => `c${i + 1}`));
const EXTRA_SKIN_IDS = new Set([
  'rei-do-pop',
  'rapper',
  'bruxinho',
  'kung-fu',
  'pescador',
  'choquinho',
  'bone',
  'fantasminha',
  'esqueletao',
  'cavaleiro-galactico',
  'nomade-do-deserto',
  'boi-caprichoso',
]);
const SKIN_ALIASES = {
  'faixa-presidencial': 'c9',
  'docao-matheus': 'c15',
  'docao-felipe': 'c16',
  'cabeludo': 'c17',
};
const skinUrl = (id) => `${CHEERS_SKINS_BASE}${id}.glb?v=${SKINS_VERSION}`;
const DEFAULT_SHIRT_COLORS = new Set(['#d8261c', '#d81e2a', '#c9231a']);

let activeMode = 'legacy'; // 'legacy' | 'cheers_3d'
let configResolved = false;
let configPromise = null;
let sharedLoader = null;
let animsPromise = null;
let cachedClips = null; // THREE.AnimationClip[] | null
const skinSceneCache = new Map(); // url -> Promise<THREE.Object3D | null>
const skinSceneReady = new Map(); // url -> THREE.Object3D
const pendingModels = new Set();

const _axisX = new THREE.Vector3(1, 0, 0);
const _axisY = new THREE.Vector3(0, 1, 0);
const _axisZ = new THREE.Vector3(0, 0, 1);
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _qParent = new THREE.Quaternion();
const _qGroup = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const DEG = Math.PI / 180;

function getLoader() {
  if (!sharedLoader) sharedLoader = new GLTFLoader();
  return sharedLoader;
}

export function getDocaoDefaultModel() {
  return activeMode;
}

export function isDefaultDocaoSkin(skin) {
  if (!skin) return true;
  const id = String(typeof skin === 'string' ? skin : (skin.id || '')).trim().toLowerCase();
  return !id || id === 'classico' || id === 'default' || id === 'docao';
}

export function resolveCheers3DSkin(skin) {
  if (!skin) return { url: CHEERS_MODEL_URL };
  const rawId = String(typeof skin === 'string' ? skin : (skin.id || '')).trim();
  const id = rawId.toLowerCase();

  if (!id || id === 'classico' || id === 'default' || id === 'docao') {
    return { url: CHEERS_MODEL_URL };
  }

  if (id === 'clube') {
    return {
      url: CHEERS_MODEL_URL,
      tint: { shirt: '#7DF9FF', pants: '#12233a' },
    };
  }

  if (SKIN_ALIASES[id]) {
    return { url: skinUrl(SKIN_ALIASES[id]) };
  }

  if (COSTUME_IDS.has(id) || EXTRA_SKIN_IDS.has(id)) {
    return { url: skinUrl(id) };
  }

  // Códigos de look do Brechó (ex.: "x1.0.c.c15.h18")
  if (isLookCode(rawId)) {
    const parsed = parseLook(rawId);
    // O look guarda a fantasia no slot 'c' (parsed.items.c); 'costume' fica só como fallback.
    const cidRaw = (parsed && parsed.items && (parsed.items.c || parsed.items.costume)) ||
      ((rawId.match(/(?:^|\.)(c\d+)(?:$|\.)/i) || [])[1] || '');
    const cid = String(cidRaw).toLowerCase();
    if (cid && COSTUME_IDS.has(cid)) {
      return { url: skinUrl(cid) };
    }
    if (parsed) {
      const shirtColor = typeof skin === 'object' && skin.shirt && skin.shirt.color
        ? String(skin.shirt.color).toLowerCase()
        : '';
      const pantsColor = typeof skin === 'object' && skin.pants
        ? String(skin.pants).toLowerCase()
        : '';
      const tint = {};
      if (shirtColor && !DEFAULT_SHIRT_COLORS.has(shirtColor)) tint.shirt = shirtColor;
      if (pantsColor) tint.pants = pantsColor;
      return {
        url: CHEERS_MODEL_URL,
        tint: (tint.shirt || tint.pants) ? tint : undefined,
      };
    }
  }

  // ID desconhecido / futuro fora do manifest: cai com segurança no procedural legacy
  return null;
}

function normalizeMode(raw) {
  return String(raw || '').trim().toLowerCase() === 'cheers_3d' ? 'cheers_3d' : 'legacy';
}

function localOverrideMode() {
  try {
    const h = typeof location !== 'undefined' ? location.hostname : '';
    if (h !== 'localhost' && h !== '127.0.0.1') return null;
    const v = new URLSearchParams(location.search).get('docao_model');
    if (!v) return null;
    return normalizeMode(v);
  } catch (e) {
    return null;
  }
}

function loadCheersAnims() {
  if (cachedClips !== null) return Promise.resolve(cachedClips);
  if (animsPromise) return animsPromise;
  const loader = getLoader();
  animsPromise = new Promise((res) => {
    loader.load(
      CHEERS_ANIMS_URL,
      (gltf) => {
        cachedClips = (gltf && gltf.animations) ? gltf.animations : [];
        res(cachedClips);
      },
      undefined,
      (e) => {
        console.warn('[docao-3d] animações indisponíveis:', e);
        cachedClips = [];
        res(cachedClips);
      }
    );
  });
  return animsPromise;
}

function loadCheersSkinScene(url) {
  if (skinSceneReady.has(url)) return Promise.resolve(skinSceneReady.get(url));
  if (skinSceneCache.has(url)) return skinSceneCache.get(url);
  const loader = getLoader();
  const p = new Promise((res) => {
    loader.load(
      url,
      (gltf) => {
        if (gltf && gltf.scene) {
          skinSceneReady.set(url, gltf.scene);
          res(gltf.scene);
        } else {
          skinSceneCache.delete(url);
          res(null);
        }
      },
      undefined,
      (e) => {
        console.warn(`[docao-3d] falha ao carregar ${url}, mantendo legacy:`, e);
        skinSceneCache.delete(url);
        res(null);
      }
    );
  });
  skinSceneCache.set(url, p);
  return p;
}

export function preloadCheers3D(skin) {
  const resolved = resolveCheers3DSkin(skin);
  if (!resolved) return Promise.resolve(null);
  return Promise.all([
    loadCheersSkinScene(resolved.url),
    loadCheersAnims(),
  ]).then(([scene, clips]) => (scene ? { scene, clips } : null));
}

function mountOrLoadCheers3D(entry) {
  const { model, resolved } = entry;
  if (!model || !model.group || model.disposed || model.cheers3d || !resolved) return;

  if (cachedClips !== null && skinSceneReady.has(resolved.url)) {
    mountCheers3D(entry, skinSceneReady.get(resolved.url), cachedClips);
    return;
  }

  Promise.all([
    loadCheersSkinScene(resolved.url),
    loadCheersAnims(),
  ]).then(([scene, clips]) => {
    if (!scene || !model || !model.group || model.disposed || model.cheers3d) return;
    try {
      mountCheers3D(entry, scene, clips || []);
    } catch (e) {
      console.warn('[docao-3d] erro ao montar modelo 3D:', e);
    }
  });
}

// Pré-carrega no menu/lobby (só quando cheers_3d está ativo): animações, modelo base e a skin escolhida pelo jogador,
// para o começo da partida não travar baixando vários GLBs.
function lobbySelectedSkin() {
  try {
    return (typeof localStorage !== 'undefined' && localStorage.getItem('docao.skin')) || '';
  } catch (e) {
    return '';
  }
}

function preloadLobbyCheers3D() {
  loadCheersAnims();
  loadCheersSkinScene(CHEERS_MODEL_URL);
  const skin = lobbySelectedSkin();
  const resolved = skin ? resolveCheers3DSkin(skin) : null;
  if (resolved && resolved.url !== CHEERS_MODEL_URL) loadCheersSkinScene(resolved.url);
}

function finishConfigInit() {
  configResolved = true;
  if (activeMode === 'cheers_3d') {
    preloadLobbyCheers3D();
    for (const entry of pendingModels) {
      mountOrLoadCheers3D(entry);
    }
  }
  pendingModels.clear();
  return activeMode;
}

export function initDocaoConfig(httpUrl) {
  if (configPromise) return configPromise;
  const override = localOverrideMode();
  if (override) {
    activeMode = override;
    finishConfigInit();
    configPromise = Promise.resolve(activeMode);
    return configPromise;
  }
  const base = String(httpUrl || '').replace(/\/+$/, '');
  if (!base) {
    finishConfigInit();
    configPromise = Promise.resolve(activeMode);
    return configPromise;
  }
  configPromise = (async () => {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ac ? setTimeout(() => ac.abort(), 3500) : null;
    try {
      const res = await fetch(`${base}/api/config`, {
        cache: 'no-store',
        signal: ac ? ac.signal : undefined
      });
      if (res.ok) {
        const data = await res.json();
        activeMode = normalizeMode(data && data.docao_default_model);
      }
    } catch (e) {
      activeMode = 'legacy';
    } finally {
      if (timer) clearTimeout(timer);
    }
    return finishConfigInit();
  })();
  return configPromise;
}

function buildBoneMap(root) {
  const bones = {};
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isBone) return;
    o.matrixWorld.decompose(_p, _q, _s);
    const restWQ = _q.clone();
    bones[o.name] = {
      bone: o,
      restQ: o.quaternion.clone(),
      restWQ,
      invWQ: restWQ.clone().invert()
    };
  });
  return bones;
}

function addWorldRot(bones, name, axis, deg) {
  const b = bones[name];
  if (!b || Math.abs(deg) < 1e-4) return;
  const ax = axis === 'x' ? _axisX : axis === 'y' ? _axisY : _axisZ;
  _q.setFromAxisAngle(ax, deg * DEG);
  _q2.copy(b.invWQ).multiply(_q).multiply(b.restWQ);
  b.bone.quaternion.multiply(_q2);
}

function emoteToClipName(emote) {
  if (!emote) return null;
  const s = String(emote).toLowerCase();
  if (s.includes('samba') || s.includes('danca') || s.includes('xiexie')) return 'samba_pocoto';
  if (s.includes('macarena')) return 'macarena';
  if (s.includes('hiphop') || s.includes('running')) return 'hiphop_runningman';
  return 'silly_twist';
}

function mountCheers3D(entry, sourceScene, clips) {
  const { model, parts, resolved } = entry;
  if (!model || !model.group || model.disposed || model.cheers3d || !sourceScene) return;

  const root = cloneSkeleton(sourceScene);
  root.name = 'docao-cheers-3d';
  root.scale.setScalar(BASE_SCALE);

  const tint = resolved && resolved.tint;
  const mats = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = false; // sem auto-sombra nas malhas toon com skin (caro e feio); igual ao legacy, que não recebe sombra
    // Culling ligado com esfera envolvente ampliada: a esfera do bind pose não acompanha as animações (corrida, agachar,
    // danças), então uma esfera folgada centrada no corpo evita sumiço de jogadores sem desligar o culling.
    if (o.isSkinnedMesh) o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.5);
    o.frustumCulled = true;
    if (o.material) {
      const cloned = Array.isArray(o.material)
        ? o.material.map((m) => m.clone())
        : o.material.clone();
      o.material = cloned;
      const arr = Array.isArray(cloned) ? cloned : [cloned];
      for (const m of arr) {
        m.side = THREE.FrontSide;
        if (m.map) m.map.anisotropy = 4;
        if (tint) {
          const matName = String(m.name || '');
          if (tint.shirt && matName === 'Skin_Camiseta_Cheers_Mat') {
            m.map = null;
            if (m.color) m.color.set(tint.shirt);
            m.needsUpdate = true;
          } else if (tint.pants && matName === 'Skin_Bermuda_Mat') {
            if (m.color) m.color.set(tint.pants);
            m.needsUpdate = true;
          }
        }
        if (m.emissive) {
          m.userData.baseEmissive = m.emissive.clone();
          mats.push(m);
        }
      }
    }
  });

  // Esconde o corpo procedural mantendo o grupo raiz, hitbox, balão, nameplate e armas.
  if (parts.body) parts.body.visible = false;
  if (parts.head) parts.head.visible = false;
  if (parts.arms) {
    for (const a of parts.arms) if (a) a.visible = false;
  }

  model.group.add(root);

  // Animações Mixamo via AnimationMixer
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const clip of (clips || [])) {
    const ok = clip.tracks.every((t) => {
      const nodeName = THREE.PropertyBinding.parseTrackName(t.name).nodeName;
      return !!root.getObjectByName(nodeName);
    });
    if (!ok) continue;
    actions[clip.name] = mixer.clipAction(clip);
  }

  const bones = buildBoneMap(root);

  // Encaixe das armas na mão direita (e esquerda para armas duplas)
  const rightHand = root.getObjectByName('RightHand') || root.getObjectByName('Socket_HandRight') || root;
  const leftHand = root.getObjectByName('LeftHand') || root.getObjectByName('Socket_HandLeft') || root;

  const weaponMountR = new THREE.Group();
  weaponMountR.name = 'cheers-weapon-mount-r';
  weaponMountR.position.set(0, 0.08, 0.05);
  rightHand.add(weaponMountR);

  const weaponMountL = new THREE.Group();
  weaponMountL.name = 'cheers-weapon-mount-l';
  weaponMountL.position.set(0, 0.12, 0.03);
  leftHand.add(weaponMountL);

  if (parts.withGun && Array.isArray(parts.guns) && parts.guns.length > 0) {
    const arm0 = parts.arms && parts.arms[0];
    const arm1 = parts.arms && parts.arms[1];
    for (let i = 0; i < parts.guns.length; i++) {
      const gun = parts.guns[i];
      if (!gun) continue;
      // Escudo (25 = Tampa do Tacho) e Bazuca no ombro (3) ficam ancorados no grupo raiz
      if (gun.name === 'tampa' || i === 3) continue;

      if (gun.parent === arm0) {
        weaponMountR.add(gun);
        gun.position.set(0, 0.02, 0.06);
        gun.rotation.set(0, 0, 0);
      } else if (gun.parent === arm1) {
        weaponMountL.add(gun);
        gun.position.set(0, 0.02, 0.06);
        gun.rotation.set(0, 0, 0);
      } else {
        // Armas que estavam em g (rifle, shotgun, sniper, pistol, smg, etc.)
        weaponMountR.add(gun);
        gun.position.set(0, 0.02, 0.16);
        gun.rotation.set(0, 0, 0);
      }

      // Armas duplas (sabres duplos / dois capatazes) têm .extra (direita) e .twin (esquerda)
      // main.js guarda a altura original da arma (userData.baseY, ~0.9 na mão procedural) e a reaplica todo quadro;
      // depois de mudar a arma para a mão 3D, a base passa a ser a nova altura local, senão a arma sobe até a cabeça.
      if (gun.userData) gun.userData.baseY = gun.position.y;
      if (gun.userData && gun.userData.extra && gun.userData.extra.parent === arm0) {
        weaponMountR.add(gun.userData.extra);
        gun.userData.extra.position.set(0, 0.02, 0.06);
        gun.userData.extra.rotation.set(0, 0, 0);
        gun.userData.extra.userData.baseY = gun.userData.extra.position.y;
      }
      if (gun.userData && gun.userData.twin && gun.userData.twin.parent === arm1) {
        weaponMountL.add(gun.userData.twin);
        gun.userData.twin.position.set(0, 0.02, 0.06);
        gun.userData.twin.rotation.set(0, 0, 0);
        gun.userData.twin.userData.baseY = gun.userData.twin.position.y;
      }
    }
  }

  // Adiciona os materiais 3D ao flashMats para hit-flash de dano funcionar automaticamente
  if (Array.isArray(model.flashMats)) {
    for (const m of mats) model.flashMats.push(m);
  }

  // Inicia em idle para nunca aparecer em T-pose
  let currentClip = null;
  if (actions.idle) {
    actions.idle.reset().play();
    currentClip = 'idle';
    mixer.update(0);
  }

  model.cheers3d = {
    root,
    url: resolved.url,
    mixer,
    actions,
    bones,
    mats,
    rightHand,
    leftHand,
    weaponMountR,
    weaponMountL,
    withGun: !!parts.withGun,
    currentClip,
    crouch: 0,
    rotten: false
  };

  // Se já estava corrompido (zumbi), aplica tint imediatamente
  applyCheers3DWeaponPose(model, '');
  if (model.face && model.face.rotten) {
    applyCheers3DRotten(model);
  }
}

export function attachCheers3DIfEnabled(model, parts) {
  if (!model) return;
  if (configResolved && activeMode !== 'cheers_3d') return;
  const resolved = resolveCheers3DSkin(model.skin);
  if (!resolved) return;

  const entry = { model, parts, resolved };
  if (!configResolved) {
    // Guarda na fila para atualizar ao vivo caso /api/config ainda esteja resolvendo
    pendingModels.add(entry);
    return;
  }
  mountOrLoadCheers3D(entry);
}

export function setCheers3DCrouch(model, amount) {
  const c3 = model && model.cheers3d;
  if (!c3) return;
  const k = Math.max(0, Math.min(1, Number(amount) || 0));
  c3.crouch = k;
  // Não achata mais a escala Y (encurtava pernas/corpo); a pose agachada é aplicada por ossos em applyCheers3DCrouchPose.
  c3.root.scale.setScalar(BASE_SCALE);
}

// Agachar sem distorcer: dobra coxa/joelho/tornozelo e abaixa o quadril, mantendo proporções e pés no chão.
const CROUCH_THIGH_DEG = 62;
const CROUCH_KNEE_DEG = 108;
const CROUCH_ANKLE_DEG = 46;
const CROUCH_HIP_BACK = 0.07;
const _cw = new THREE.Quaternion();
const _cd = new THREE.Quaternion();
const _cp = new THREE.Quaternion();
const _cv = new THREE.Vector3();

function addCurrentWorldRot(bone, axis, deg) {
  if (!bone || Math.abs(deg) < 1e-4) return;
  bone.parent.getWorldQuaternion(_cp);
  bone.getWorldQuaternion(_cw);
  _cd.setFromAxisAngle(axis, deg * DEG);
  // local = parentWorld^-1 * (delta * world) 
  bone.quaternion.copy(_cp.invert().multiply(_cd.multiply(_cw)));
}

function applyCheers3DCrouchPose(c3) {
  const k = c3.crouch || 0;
  const bones = c3.bones;
  const hips = bones.Hips && bones.Hips.bone;
  if (k <= 0) return;
  // Uma única atualização completa por quadro (antes eram ~7 por jogador agachado); depois só o osso alterado
  // atualiza a si e aos filhos com bone.updateMatrixWorld(true), que reaproveita a matrixWorld do pai já atual.
  c3.root.updateMatrixWorld(true);
  // Chamado logo após mixer.update(), que reescreve Hips.translation todo quadro: a posição atual é a da animação.
  if (hips) {
    // eixo vertical do mundo convertido para o espaço local do pai do quadril
    hips.parent.getWorldQuaternion(_cp);
    _cv.set(0, 1, 0).applyQuaternion(_cp.invert());
    const parentScale = hips.parent.getWorldScale(_s).y || 1;
    const thigh = bones.LeftUpLeg && bones.LeftLeg ? bones.LeftUpLeg.bone.position.distanceTo(bones.LeftLeg.bone.position) : 0.225;
    const shin = bones.LeftLeg && bones.LeftFoot ? bones.LeftLeg.bone.position.distanceTo(bones.LeftFoot.bone.position) : 0.194;
    const a = CROUCH_THIGH_DEG * k * DEG, b = (CROUCH_KNEE_DEG - CROUCH_THIGH_DEG) * k * DEG;
    const drop = thigh * (1 - Math.cos(a)) + shin * (1 - Math.cos(b));
    hips.position.addScaledVector(_cv, -drop / parentScale);
    _cv.set(0, 0, -1).applyQuaternion(c3.root.getWorldQuaternion(_cw)).applyQuaternion(_cp);
    hips.position.addScaledVector(_cv, (CROUCH_HIP_BACK * k) / parentScale);
    hips.updateMatrixWorld(true);
  }
  for (const side of ['Left', 'Right']) {
    const up = bones[`${side}UpLeg`] && bones[`${side}UpLeg`].bone;
    const leg = bones[`${side}Leg`] && bones[`${side}Leg`].bone;
    const foot = bones[`${side}Foot`] && bones[`${side}Foot`].bone;
    // coxa para frente (-X), joelho dobra para trás (+X), tornozelo compensa para manter o pé no chão
    addCurrentWorldRot(up, _axisX, -CROUCH_THIGH_DEG * k);
    if (up) up.updateMatrixWorld(true);
    addCurrentWorldRot(leg, _axisX, CROUCH_KNEE_DEG * k);
    if (leg) leg.updateMatrixWorld(true);
    addCurrentWorldRot(foot, _axisX, -CROUCH_ANKLE_DEG * k);
  }
  // Sem update final: o renderer recalcula as matrixWorld da cena antes de desenhar.
}

export function applyCheers3DRotten(model) {
  const c3 = model && model.cheers3d;
  if (!c3 || c3.rotten) return;
  c3.rotten = true;
  for (const m of c3.mats) {
    if (m.color) m.color.multiply(new THREE.Color('#9aa884'));
    if (m.emissive) {
      m.emissive.set('#222a1a');
      m.userData.baseEmissive = m.emissive.clone();
    }
  }
}

function playClip(c3, name, fade = 0.18) {
  if (!c3.actions[name]) return;
  if (c3.currentClip === name) return;
  const next = c3.actions[name];
  const prev = c3.currentClip ? c3.actions[c3.currentClip] : null;
  next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
  if (prev && prev !== next) {
    prev.crossFadeTo(next, fade, true);
  }
  c3.currentClip = name;
}

function applyCheers3DWeaponPose(model, emote = '') {
  const c3 = model && model.cheers3d;
  if (!c3) return;
  const hasVisibleGun = c3.withGun && !emote && Array.isArray(model.guns) && model.guns.some((g) => g && g.visible);
  if (!hasVisibleGun) return;
  // Levanta o braço direito à frente para segurar a arma apontando em +Z
  addWorldRot(c3.bones, 'RightShoulder', 'x', -4);
  addWorldRot(c3.bones, 'RightArm', 'x', -40);
  addWorldRot(c3.bones, 'RightArm', 'y', -8);
  addWorldRot(c3.bones, 'RightForeArm', 'x', -14);
  addWorldRot(c3.bones, 'RightForeArm', 'y', 12);

  // Alinha o weaponMountR/L com a direção frontal (+Z) do personagem para a arma nunca ficar torta
  model.group.updateMatrixWorld(true);
  model.group.getWorldQuaternion(_qGroup);
  c3.rightHand.getWorldQuaternion(_qParent);
  c3.weaponMountR.quaternion.copy(_qParent).invert().multiply(_qGroup);

  c3.leftHand.getWorldQuaternion(_qParent);
  c3.weaponMountL.quaternion.copy(_qParent).invert().multiply(_qGroup);
}

export function updateCheers3D(model, dt, opts = {}) {
  const c3 = model && model.cheers3d;
  if (!c3) return;
  const safeDt = Math.min(0.1, Math.max(0, dt || 0));

  const speed = opts.speed || 0;
  const onGround = opts.onGround !== false;
  const emote = opts.emote || '';

  let desired = 'idle';
  if (emote) {
    desired = emoteToClipName(emote) || 'silly_twist';
    if (!c3.actions[desired]) desired = 'idle';
  } else if (!onGround) {
    desired = c3.actions.run ? 'run' : 'idle';
  } else if (speed >= 4.2 && c3.actions.run) {
    desired = 'run';
  } else if (speed >= 0.35 && c3.actions.walk) {
    desired = 'walk';
  }

  playClip(c3, desired, emote ? 0.2 : 0.16);

  // Ajusta velocidade da animação de corrida/caminhada de acordo com a velocidade real
  const act = c3.currentClip ? c3.actions[c3.currentClip] : null;
  if (act) {
    if (!onGround && !emote) act.setEffectiveTimeScale(0.35);
    else if (c3.currentClip === 'walk') act.setEffectiveTimeScale(Math.max(0.75, Math.min(1.6, speed / 3.2)));
    else if (c3.currentClip === 'run') act.setEffectiveTimeScale(Math.max(0.85, Math.min(1.5, speed / 6.5)));
    else act.setEffectiveTimeScale(1);
  }

  c3.mixer.update(safeDt);
  if (c3.crouch > 0) applyCheers3DCrouchPose(c3);

  applyCheers3DWeaponPose(model, emote);
}
