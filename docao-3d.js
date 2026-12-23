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
    return { url: `${CHEERS_SKINS_BASE}${SKIN_ALIASES[id]}.glb` };
  }

  if (COSTUME_IDS.has(id) || EXTRA_SKIN_IDS.has(id)) {
    return { url: `${CHEERS_SKINS_BASE}${id}.glb` };
  }

  // Códigos de look do Brechó (ex.: "x1.0.c.c15.h18")
  if (isLookCode(rawId)) {
    const parsed = parseLook(rawId);
    const cidRaw = (parsed && parsed.items && parsed.items.costume) ||
      ((rawId.match(/(?:^|\.)c\.(c\d+)(?:\.|$)/i) || [])[1] || '');
    const cid = String(cidRaw).toLowerCase();
    if (cid && COSTUME_IDS.has(cid)) {
      return { url: `${CHEERS_SKINS_BASE}${cid}.glb` };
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

function finishConfigInit() {
  configResolved = true;
  if (activeMode === 'cheers_3d') {
    loadCheersAnims();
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
    o.receiveShadow = true;
    o.frustumCulled = false;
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
      if (gun.userData && gun.userData.extra && gun.userData.extra.parent === arm0) {
        weaponMountR.add(gun.userData.extra);
        gun.userData.extra.position.set(0, 0.02, 0.06);
        gun.userData.extra.rotation.set(0, 0, 0);
      }
      if (gun.userData && gun.userData.twin && gun.userData.twin.parent === arm1) {
        weaponMountL.add(gun.userData.twin);
        gun.userData.twin.position.set(0, 0.02, 0.06);
        gun.userData.twin.rotation.set(0, 0, 0);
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
  c3.root.scale.set(BASE_SCALE, BASE_SCALE * (1 - 0.24 * k), BASE_SCALE);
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

  applyCheers3DWeaponPose(model, emote);
}
