// Docão Shooter — jogo original de tiro em primeira pessoa com o Docão (mascote Cheers).
import * as THREE from 'three';
import { kickRecoil, stepRecoil, resetRecoil, cancelRecoilReturn } from './shared/recoil.js';
import { makeWardrobeCase } from './menu-wardrobe.js';
import { makeMenuBackdrop } from './menu-backdrop.js?v=fazenda-noite';
import { startMenuSnow } from './menu-neve.js?v=natal';
import { setPolishQuality } from './polish.js';
import { setVinylQuality } from './vinyl.js';
import { createFxLights } from './fx-lights.js';
import { createDynRes } from './dynres.js';
import { bindShadowProxies, setShadowProxyQuality, initDocaoConfig, updateCheers3D } from './docao.js';
import { HTTP_URL as DOCAO_CONFIG_HTTP_URL } from './config.js';
initDocaoConfig(DOCAO_CONFIG_HTTP_URL);
import { makeDocao, rottenCast, makeFPArms, makeFPForearm, poseFPForearm, setPose, setCrouchPose, setDownPose, poseDig, clearDigPose, poseHistoria, clearHistoriaPose, fpHistoriaPose, toon, outline, makeCup, makeRocket, drawLogo, makeKnife, applyKnifeSkin, poseButterfly, setExpression, updateExpression, blinkTick, makeNukeRider, gloveMat, gloveSparkles, KARAMBIT_RING_Z, SKELETON_HOLE } from './docao.js';
import { DANCES, PAID_DANCE_LIST, isPaidDance, normDance, poseVictory, makeShadowDancer, hideVictoryGuns, resetVictoryPose } from './victory-dance.js';
import { DANCE_TIME, danceId } from './shared/emote.js';
import { emptyFun, notePodiumKill, notePodiumHurt, notePodiumDeath, awardPodium } from './shared/podium.js';
import { createPodiumStage } from './podium-stage.js';
import { makeFPSniper, poseSniperBolt, applySniperSkin } from './sniper-view.js';
import { makeFPSaber, makeWorldSaber, setSaberColor, poseSaber } from './saber-view.js';
import { makeFPCrossbow, makeFPBow, poseDraw, poseRelease, makeFlightShaft } from './bow-view.js';
import { makeFPSlingshot } from './slingshot-view.js';
import { makeFPCapataz, capatazSkin, capatazFx, noteCapataz, stepCapataz, capatazRead } from './revolver-view.js';
import { renderWeaponThumb, renderFittedWeaponThumb } from './weapon-thumbs.js';
import { camoLevel, camoInfo, nextCamo, applyWeaponCamo, resetWeaponCamo } from './weapon-camo.js';
import { INSPECT_DUR, INSPECT_HOLD, INSPECT_FADE, INSPECT_PROFILES, inspectKind, inspectPose, knifeInspectLocal, fadeFullTurn } from './inspect.js';
import { drawFlair, recoilFlair, recoilRecover, bobMul, idleFlair, rareFlair, locoFlair, killFlair, inspectFlair, reloadFlourish, drawCues, inspectCues, rareCue, ejectsBrass, brassPort, heatsBarrel, knifeExtra, candyCaneDraw, candyCaneHit, saberCutDir, cupHandShake, tpReloadExtra, tpKickScale, RARE_IDLE_AFTER, KILL_TIME, EGG_P } from './weapon-anims.js';
import { createSaberSfx } from './saber-sfx.js';
import { createSniperSfx } from './sniper-sfx.js';
import { createInvasionSfx } from './invasion-sfx.js';
import { HIT_DIR_LIFE, addHit } from './damage-dir.js';
import { resetFeedback, feedbackPoints, feedbackHit, feedbackKill, feedbackAward, feedbackMedal, tickFeedback } from './feedback.js';
import { SMOKE, makeTacticalMesh, makeFlashMesh, makeSmokeCloud, inRadius, makeShockStake, makeShockArc } from './tactical-nades.js';
import { SHOCK, stepShock, shockTop, shockReach, shockDmg, shockStun } from './shared/shock.js';
import { mountUav, showUav, drawUav, tickUav, hideUav } from './uav.js';
import { mountStreakUi, setStreakCount, setStreakCycle, setStreakReady, setStreakRewards, openStrikeMap, closeStrikeMap, showNukeCount, hideNuke, showNukeReady, hideNukeReady } from './killstreak-ui.js';
import { makeTablet, poseTablet, makeLaptop, poseLaptop, makeRadio, poseRadio } from './fp-gear.js';
import { setLaptopScreenRectProvider, isTacticalTargetOpen } from './killstreaks/tactical-map.js?v=notebook-mapa';
import { syncLaptopHud } from './laptop-hud.js';
import { SKINS, getSkin, DEFAULT_SKIN, skinOk } from './skins.js';
import './costumes.js';
import { MAPS, PLAY_MAPS, INV_MAPS, BOMB_MAPS, X1_MAPS, SURVIVAL_PLAY_MAPS, getMap, BOMB_MAP } from './maps.js';
import { INV, INV_AMMO, DROP_KEYS, invRefillAmmo, isInvasion, isHistoria, HISTORIA, ZOMBIES, POWERS, POWER_KEYS, KEYS, SPIT_GRAV, InvasionCore, parseState, coreView, scaleHit, isBoss, zombieTaken, ZPOSE, BOSS_TYPES, WAVE_THEMES, normInvDiff, INV_DIFF_LABEL, INV_CROSS, mutantProfile } from './shared/invasion.js';
import { HUPS, historiaSpot } from './shared/historia-ups.js';
import { HPASS, RANKS, passLv, passoMul, molaMul, portaTime, cascaTime, pimentaDmg, coveiroScale, passHp, caldoTune, estaloRoll, ESTALO_R, withEspeto, platePoints, stretchDur, tokenMul, tokenNote, blessCost } from './shared/historia-pass.js';
import { createEgg, eggPrompt, eggCap, EGG_SPOTS, LINK_ROOM, linkDoorSolid } from './shared/historia-egg.js';
import { packAdventure, applyAdventure, adventureExpired } from './shared/historia-save.js';
import { breadBlocks } from './shared/historia-finale.js';
import { storyLine } from './shared/historia-narrador.js';
import { ULTS, frenzyTaken } from './shared/historia-ult.js';
import { SURV, PAPADA_NAME, BOX_NAME, isSurvival, normSurv, withPap, tryPap, tryBoxPay, rollBox, rollStoryBox, takeBox, tryWall, applySurvivalLoadout, grantHit, grantKill, bindStations, exclusiveSurvivalMap, papTierOf, survRefill, cornPopDmg, giftBoomDmg, statLine, fmtPts, papRefuse, needsAmmo, getSurvivalWaveTuning, SURVIVAL, isSurvivalMode, createMatchSurvival, openStoryCampus, closedDoorSolids, evaluateDoorBuy, commitDoorBuy, nearestClosedDoor, unlockedZombieSpawns, DOOR_FAIL, acceptPurse } from './shared/survival.js';
import { DOWN as DOWNED, goesDown, snapshotLoadout, restoreLoadout, beginDown, finishRevive, applyKeep, stepDowned, losPoints } from './shared/downed.js';
import { makePapada, makeMysteryBox, makeWallGun, makeOfferGun, makeRayOffer, tickStation } from './survival-gfx.js';
import { createNightAmbience } from './night-ambience.js';
import { createInvMusic } from './invasion-music.js';
import { makeZombie, makeMutant, animateZombie, dieZombie, applyHalloweenPalette, buildHalloween, makeFogWall, makeDropMesh, tickDrop, makeSpitMesh, makePowerPumpkin, makeRing, tickRing, makeLanternCone, setGhostLook, makeCrossMesh, setCrossProgress, tickCross } from './invasion-gfx.js';
import { TRAIN, isTraining, dummyX } from './shared/training.js';
import { PIT } from './shared/pocilga.js';
import { beginCourse, clearCourse, tickCourse, pitRay, pitHit, pitMelee, pitSpeedMul, pitHolding, pitResultOn, pitFinished, pitEscQuiet, dismissResult, restartCourse, courseSnap, courseSamples, paintPitMenu, pitMarkShot, pitMarkReload, sealCourseGhost, setGhostVisible, pitBallShot } from './pocilga.js?v=rank-cartaz';
import { GRANJA_TITLE } from './shared/granja.js';
import { fillPitTab } from './pocilga-tab.js';
import { buildWorld, disposeWorld, applyPalette, renderThumb, buildPropMesh, updateWeather } from './world.js';
import { buildGlbWorld, glbMapReady, prepareGlbMap, glbThumbs, glbSizeLabel } from './glb-maps.js';
import { buildNav } from './nav.js';
import { initBacon, spawnBacon, updateBacon, clearBacon, popModel, baconStats, activeBacons, edibleBacons, eatBacon, BACON } from './bacon.js';
import { Net, createRoom, roomInfo } from './net.js';
import { createGamepad, LOOK_YAW_RATE as LOOK_YAW, LOOK_PITCH_RATE as LOOK_PITCH } from './gamepad.js';
import { initChat, chatTyping, chatShown, chatRoomOn, chatConsumeUnlock, chatNoteLocked, openChat, closeChat, chatSeed, chatPush, chatSetRoom, chatSetTeam, chatClear, chatUseAll, chatRefresh } from './chat.js';
import { initVoice, voicePtt, voiceCycle, voiceReset, voiceRoster, voiceSignal, voiceTalking, voiceMuted, voiceToggleMute, voiceRefresh } from './voice.js';
import { armAudioGestures, audioMix, audioRunning, getVolume, isMuted, noteAudio, safeExpRamp, safeSet, setVolume, unlockAudio, watchMaster, withAudioTag } from './audio.js';
import { createSfxBank } from './sfx-bank.js';
import { createMusic, musicForMap } from './music.js';
import { SEND_HZ, INTERP_DELAY } from './config.js';
import { cleanName, NAME_MAX } from './shared/names.js';
import { createPhysics, mapSolids, rayHitboxes } from './shared/physics.js';
import { CROUCH, crouchAmount, stanceScale, eyeHeight, stepCrouch } from './shared/stance.js';
import { footstepVolume, takeFootstep, makesFootsteps } from './shared/footsteps.js';
import { explosionHits, rayCapsule, ROCKET_PAD, sniperSpread, shotKnock } from './shared/combat.js';
import { meleeHit, MELEE_KINDS } from './shared/melee.js';
import { SABER_KIT, profileOf as saberProfile, moveScale, ensureSaber, stepStamina, guardOpen, inFront, payGuard, payProjectile, bladeTouch, peekSwing, commitSwing, applySwing, tryDash, trySpecial, spinDue, catchBlade, botSkill, botPlan, targetsInArc, aimForward } from './shared/saber.js';
import { DOM, TEAM_NAMES, TEAM_COLORS, TEAM_HEX, TEAM_DARK, pickZone, newZoneState, zoneCounts, stepZone, inZone, smallerTeam } from './shared/domination.js';
import { BACON_ITEM, noteHurt, resetRegen, regenStep, W_FALL } from './shared/rules.js';
import { fellOff, resolveFall } from './shared/physics.js';
import { rideShift, nevascaSolids } from './shared/nevasca.js';
import { mountNevasca, updateNevasca } from './nevasca-show.js';
import { BOMB, W_BOMB, SIDE_NAMES, SITE_NAMES, attackTeam, sideOf, bombLayout, newBombState, startRound, stepBomb, blastVictims, unpackBomb, spawnList, botObjective, bombFrozen, bombCanUse, plantNow, siteAt, releaseBomb, defuseNeed } from './shared/bomb.js';
import { GF, createGunfight, startRound as gfStartRound, stepGunfight, onKill as gfOnKill, unpackGunfight, equipGunfight, sideForRound, spawnSide, gunfightFrozen, gunfightHud } from './shared/gunfight.js';
import { GF_MAP_POOL, gfSpawns } from './shared/gunfight-maps.js';
import { COMP, isComp, normSide, armComp, mitigate, payKill, payObj, payRound, compEnterRound, buyWeapon, buyArmor, buyUtil, buyDefuseKit, applyBuy, isPistolRound, shopRows, armorLabel, cashLabel, fillGun, flashSeconds, deathGun, primaryGun, packGun, tossSpot, dropFromHand, takeGun, compWheel, utilCount } from './shared/comp.js';
import { makeBotijao, makeSiteMark } from './bomb-gfx.js';
import { KS_KILL_NAME, heliPos, GUNNER, heliOrbit, AC130, ksInfo, streakRewardsFor, streakRewards } from './shared/killstreaks.js';
import { mountKsMenu, mountPauseKsMenu, getKsLoadout, onKsLoadoutChange } from './killstreak-menu.js';
import { createKillstreaksGrupo1, KS_GRUPO1_IDS, KS_GRUPO1_PROMPTS } from './killstreaks/grupo1.js?v=notebook-mapa';
import { createCarePackageSystem } from './ks-carepackage.js';
import { createJuggernautSystem } from './ks-juggernaut.js';
import { createDogsSystem } from './ks-dogs.js';
import { createDragonfire } from './ks-dragonfire.js';
import { createSwarm } from './ks-swarm.js';
import { createEmp } from './ks-emp.js';
import { DISC, stepDisc } from './shared/disc.js';
import { RAY as RAY_MOVE, stepRay, raySplash, rayImpactHead } from './shared/ray.js';
import { traceShot } from './shared/penetration.js';
import { GAS, W_GAS, createGasSim, clipTrace, pelletOnGas, gasCenter } from './shared/gas.js';
import { createGasView } from './gas-view.js';
import { createBRView } from './br-view.js';
import { createMotoView } from './br-moto-view.js';
import { MOTO, motoFuel, motoHasFuel } from './shared/br-moto.js';
import { BR, isBR, W_ZONE, airVertical, autoChute, normSquad, rarityOf } from './shared/battle-royale.js';
import { makeBRChest } from './br-chest.js';
import { createBRPowers, POWER_KILLS } from './br-powers-view.js';
import { POWERS as BR_POWERS, W_THANOS, chuteIndex, chuteByItem, isChuteId } from './shared/br-powers.js';
import { CORN, cornDirs, cornAim, stepCorn, popChain, popOpts } from './shared/corn.js';
import { GIFT, giftAim, stepGift, giftOpts } from './shared/gift.js';
import { makeFPGiftSack, makeGiftBox, makeGiftSack } from './gift-view.js';
import { EGG, eggSpeed, eggDmg, stepEgg } from './shared/egg.js';
import { killIcon, weaponSvg } from './killfeed-icons.js';
import { KILL_LIMIT, TIME_LIMIT, normTime, RESPAWN_TIME, INVULN, GRAV, JUMP, SPEED, BOT_SPEED, STEP, RADIUS, HEIGHT, EYE, WEAPONS, PRIMARIES, BOT_PRIMARIES, SECONDARIES, MELEES, CATEGORIES, PISTOL, KNIFE, SABER, UZI, P90, NAIL, SEMI, CROSS, BOW, FAMAS, DISC_W, SABER2, CORN_W, EGG_W, isSaber, POKE, isPokeCode, MINIGUN, isMiniCode, LMG, COMMANDO, REV, REV2, TAMPA, MELEE, SABER_COLORS, W_NADE, NADE, WEAPON_SHORT, BOT_DEFS, BOT_RANGE, TAG_COLORS, RED_DOT, applyFlinch, decayFlinch, GOLD_KNIFE, isKnife, RAY, GIFT_W } from './shared/rules.js';
import { W_TANK, TANK, JET, SUBIDO, applyCheatText, clearCheats, stepCheats, unpackCheats, jetVertical, cheatEye, subidoTaken } from './shared/gta-cheats.js';
import { poseRemote, poseLocal, hideGta } from './gta-view.js';
import { subidoBind, subidoPresent, subidoMotionOk } from './subido-view.js';
import { createPostFx, postFxAllowed, createFxaa, fxaaAllowed } from './post-fx.js';
import { countdownWanted, startCountdown, cancelCountdown, tickCountdown, countdownActive } from './match-countdown.js?v=contagem-3s';
import { setMapDetail, mapStyleOn } from './map-style.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { ARMS_RACE, ARMS_STAGES, ARMS_LAST, isArmsRace, armsStage, armsScore, resetArmsRace, equipArmsRace, armsRaceKill } from './shared/arms-race.js';
import { HIDE, isHide, HIDE_PROPS, PROP_NAMES, ROLE_NAMES, hiderTeam, newHideState, startHideRound, stepHide, hideFrozen, hidersAlive, nextProp, propsForMap } from './shared/hide.js';
import { X1, isX1, rollX1Weapon, x1SpawnSide } from './shared/x1.js';
import { GF_MODE, GF_LIVE, GF_STUB_NOTICE, GF_TO_WIN, normFormat, mountGunfightHud, renderGunfightHud, syncGunfightHud, resetGunfightHud, tickGunfightBanner, spectatePool, cycleSpectate, spectateCaption, normalizeGunfight, adaptGunfightHud } from './gunfight-hud.js';
import { normBotDiff, botDiffMeta, applyBotDiff, profileOf, nextThink, considerTarget, hitscanAim, nadeChoice, nadeWaitFor, nadeCooldown, rollStrafe, wantPanicReload, wantSafeReload, refreshCover, refreshFlank, hearGunshot, scopeDelay, noteFootstep, canSpot } from './shared/bot-difficulty.js';
import { SHIELD, isShieldW, shieldRaised, shieldOnBack, resetShield, shieldStage, bulletOnShield, splashOnShield, meleeOnShield, hurtShield, noteBlocked, shieldBashHit, classifyRay, raisedAt, shieldAim, aimOffset, botWantsShield } from './shared/shield.js';
import { makeFPShield } from './shield-view.js';
import { rounds, spendRound, drumsFull, drumsEmpty, refillDrums, resetDrums, setDrum, rollFumble, pickBotSecondary, akimboReady, ammoLow } from './shared/revolver.js';
import { getAccount, getItems, getToken, onAccount, loadMe, equipKnife, equipSniper, equipGun, saveSkin as saveAcctSkin } from './account.js';
import { knifeKind, knifeFinish, sniperKind, itemById, gunPaint, GUN_EQUIP_KEYS, GUN_GROUPS } from './shared/closet.js';
import { natalFx } from './shared/natal-fx.js';
import { lootItems } from './shared/lootbox.js';
import { deathSkinShow } from './shared/death-skin.js';
import { createDeathSkinFx } from './death-skin-fx.js';
import { applyGunPaint } from './gun-paint.js';
import { initAccountUI } from './account-ui.js?v=email-popup';
import { initFriendsUI, syncPartyRoom, notifyPresenceNow } from './friends-ui.js?v=1';
import { initCloset, refreshWardrobeLook, setLootThumbSource } from './closet-ui.js';
import { createCrateSfx } from './crate-sfx.js';
import { initPass, setPassThumbSource } from './battlepass-ui.js';
import { XIEXIE_DANCE, XIEXIE_TIME, createXiexieSfx, makeXiexieBubble, poseXiexieBubble } from './xiexie-emote.js';
import { bindGrenadeVoice, playGrenadeVoice, grenadeVoiceEnabled, setGrenadeVoiceEnabled } from './grenade-voice.js';
import { POWER_UPS, normHand, clampLoadout, botPool, powerOn, savedToLimits, limitsToSaved } from './shared/loadout.js';
// fonte Fredoka (canvas de HUD/nomes usa a fonte só depois de carregada; o CSS já tem font-display: swap)
try { document.fonts?.load('700 32px Fredoka'); } catch {}
import { CLASS_COUNT, clampClassIndex, clampKit, classLoad, compare, defaultKit, familyOf, kitIsDefault, normalizeClasses, pieceBlurb, pieceInfo, piecesOf, resolveWeapon, slotsOf, statBars } from './shared/attachments.js';
import { fillBench, fillChips, fillSheet } from './classes-ui.js';
import { createArsenal } from './arsenal-ui.js?v=knife-models';
import { initQuartel, quartelOn, quartelStart, quartelStop, quartelTick, quartelKey, quartelNet, quartelRetry } from './quartel.js?v=quartel-esquerda';
import { QUARTEL, isQuartel } from './shared/quartel.js';
import { QUARTEL_SPAWNS } from './maps-quartel.js';
import { skinChannel, ownedWeaponSkins, equippedWeaponSkin, unlockedKnifeModels } from './shared/arsenal-skins.js?v=knife-models';

const V3 = THREE.Vector3;
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------- Constantes ----------------
// ---------------- Constantes (regras em shared/rules.js) ----------------
const BASE_FOV = 75, ADS_TIME = 0.15, ADS_SPEED = 0.6; // mira (botão direito)
const COLORS = { skin: 0xF7A531, snout: 0xF58A6E, cheek: 0xFF7FA0, hoof: 0x7a4535, outline: 0x2a1410, red: 0xe63946, cyan: 0x7DF9FF };

// ---------------- Qualidade gráfica (Ajustes e pausa) ----------------
// Alta = o visual de sempre. Média limita o pixel ratio e a sombra. Baixa corta luzes decorativas
// (abóbora, postes do mapa) e o antialias (este só vale no carregamento da página).
// Celular/tablet: a detecção roda no <head> (index.html) e marca <html class="is-touch">; ?touch=1 força, ?touch=0 desliga.
const TOUCH_MODE = !!window.__touchMode;
// Assistência de mira leve (só no celular): freia o dedo perto de inimigo e puxa de leve pro centro dele. Valores em stepTouchAssist.
const touchAssist = { on: true, slow: 1, lastLook: 0, target: null };
try { touchAssist.on = localStorage.getItem('docao.touchAim') !== '0'; } catch (e) { /* sem storage */ }
const GFX = {
  high: { label: 'Alta', pr: 2, aa: true, shadow: 2048, sun: true, decor: true, fx: true },
  medium: { label: 'Média', pr: 1.5, aa: true, shadow: 1024, sun: true, decor: true, fx: true },
  low: { label: 'Baixa', pr: 1, aa: false, shadow: 1024, sun: true, decor: false, fx: false }, // fx: bloom/cor/vinheta (post-fx.js)
};
function loadGfxQuality() {
  try { const v = localStorage.getItem('docao.gfx'); if (GFX[v]) return v; } catch (e) { /* sem storage */ }
  return TOUCH_MODE ? 'low' : 'high'; // celular: começa na Baixa (pixel ratio 1, sem antialias); dá pra subir nos Ajustes
}
let gfxQuality = loadGfxQuality();
setPolishQuality(gfxQuality); setVinylQuality(gfxQuality); setShadowProxyQuality(gfxQuality);
let gfxDynPr = null, gfxSlow = 0, gfxFast = 0, gfxAAHint = false;
const gfxCfg = () => GFX[gfxQuality] || GFX.high;
function gfxPrCap() { return gfxCfg().pr; }
// Prévias pequenas do Docão (vitrine do caixote, dança): sempre ≥ 2× fora da gráfica Baixa, o navegador reduz e o contorno fica liso
function previewPixelRatio() { return Math.min(3, Math.max(window.devicePixelRatio || 1, gfxQuality === 'low' ? 1 : 2)); }
function gfxPixelRatio() { return Math.min(window.devicePixelRatio || 1, gfxDynPr != null ? gfxDynPr : gfxPrCap()); }
function applyDecorLights(on) {
  if (typeof scene === 'undefined' || !scene) return;
  scene.traverse((o) => {
    if (!o.isLight || !o.userData || !o.userData.decorLight) return;
    o.visible = !!on;
    if (on && o.userData.baseIntensity != null) o.intensity = o.userData.baseIntensity;
  });
}
function applyGfxQuality(q) {
  if (!GFX[q]) q = 'high';
  const prev = gfxQuality; gfxQuality = q; setPolishQuality(q); setVinylQuality(q); setShadowProxyQuality(q); gfxDynPr = null; gfxSlow = 0; gfxFast = 0; if (typeof dynRes !== 'undefined') dynRes.reset(); setMapDetail(q);
  try { localStorage.setItem('docao.gfx', q); } catch (e) { /* sem storage */ }
  document.querySelectorAll('[data-gfx-quality]').forEach((el) => { if (el.value !== q) el.value = q; });
  const c = gfxCfg();
  if (typeof renderer !== 'undefined' && renderer) {
    renderer.setPixelRatio(gfxPixelRatio());
    renderer.shadowMap.enabled = !!c.sun;
    if (typeof sun !== 'undefined' && sun) {
      sun.castShadow = !!c.sun;
      if (c.sun && sun.shadow) {
        if (sun.shadow.map && sun.shadow.mapSize.x !== c.shadow) { sun.shadow.map.dispose(); sun.shadow.map = null; }
        sun.shadow.mapSize.set(c.shadow, c.shadow);
      }
    }
    applyDecorLights(c.decor);
    const hint = $('gfxAaHint'), liveAA = gfxRendererAA !== false;
    gfxAAHint = c.aa !== liveAA;
    if (hint) { hint.classList.toggle('hidden', !gfxAAHint); hint.textContent = gfxAAHint ? 'O anti-aliasing muda no próximo carregamento da página.' : ''; }
  }
  return prev !== q;
}
const dynRes = createDynRes();
function stepGfxResolution(realDt) {
  if (state !== 'playing') return;
  const dpr = window.devicePixelRatio || 1, cap = Math.max(1, Math.min(gfxPrCap(), dpr)), cur = Math.min(cap, gfxDynPr != null ? gfxDynPr : cap); // teto = o que a tela usa de verdade
  const next = dynRes.step(realDt * 1000, performance.now(), cur, cap);
  if (next !== cur) { const before = gfxPixelRatio(); gfxDynPr = next >= cap ? null : next; const after = gfxPixelRatio(); if (renderer && after !== before) renderer.setPixelRatio(after); }
}

// ---------------- Renderer / cenas ----------------
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: gfxCfg().aa, stencil: true });
const gfxRendererAA = gfxCfg().aa;
renderer.setPixelRatio(gfxPixelRatio());
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
bindShadowProxies(renderer); // sombra leve dos Docões (docao.js)
renderer.autoClear = false;
setMapDetail(gfxQuality); // chanfro das caixas do mapa (Baixa = mais simples)
let postFx = null;
const postFxOn = () => !!gfxCfg().fx && postFxAllowed();
let fxaa = null; // qualidade Baixa (sem MSAA e sem pós-processamento): FXAA leve alisa o contorno
const fxaaOn = () => !gfxCfg().aa && !postFxOn() && fxaaAllowed();
function renderAA(sc, cam) { if (fxaaOn()) { if (!fxaa) fxaa = createFxaa(renderer); fxaa.render(sc, cam); } else renderer.render(sc, cam); }

const scene = new THREE.Scene();
const fxLights = createFxLights(scene, 2); // luzes de efeito fixas: luz nova no meio da partida recompilava todos os shaders (fx-lights.js)
scene.background = new THREE.Color(0x8fd3ff);
scene.fog = new THREE.Fog(0x8fd3ff, 50, 120);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 300); // near 0,1 (era 0,05): 2× mais precisão de profundidade, menos piscar de piso ao longe; o corpo (raio 0,42) nunca deixa a câmera tão perto de uma parede
camera.rotation.order = 'YXZ';
scene.add(camera);

const fpScene = new THREE.Scene();
const fpCam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.01, 10);

const hemi = new THREE.HemisphereLight(0xffffff, 0x6a8f4a, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(30, 50, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(gfxCfg().shadow, gfxCfg().shadow);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 120 });
sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);
const fpHemi = new THREE.HemisphereLight(0xffffff, 0x6a8f4a, 1.8); fpScene.add(fpHemi);
const fpSun = new THREE.DirectionalLight(0xffffff, 2); fpSun.position.set(1, 2, 1); fpScene.add(fpSun);

addEventListener('resize', () => {
  renderer.setPixelRatio(gfxPixelRatio());
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = fpCam.aspect = innerWidth / innerHeight;
  if (state === 'menu') camera.clearViewOffset();
  camera.updateProjectionMatrix(); fpCam.updateProjectionMatrix();
});

// ---------------- Materiais toon ----------------
const basic = (color) => new THREE.MeshBasicMaterial({ color });
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function nameSprite(text, color = '#ffffff', nemesis = false) {
  const label = String(text || '');
  const font = 'bold 34px Fredoka, "Trebuchet MS", Arial, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  let w = 256, h = 64;
  if (nemesis) {
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    w = Math.max(256, Math.ceil(probe.measureText('💀 ' + label).width) + 36);
  }
  const tex = canvasTex(w, h, (x) => {
    x.font = font; x.textBaseline = 'middle';
    if (!nemesis) {
      x.textAlign = 'center';
      x.lineWidth = 7; x.strokeStyle = '#2a1410'; x.strokeText(label, w / 2, h / 2); x.fillStyle = color; x.fillText(label, w / 2, h / 2);
      return;
    }
    x.textAlign = 'left';
    const skull = '💀 ';
    const left = (w - x.measureText(skull + label).width) / 2;
    x.fillText(skull, left, h / 2);
    const nx = left + x.measureText(skull).width;
    x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = '#e10600'; x.strokeText(label, nx, h / 2);
    x.shadowColor = '#ff2424'; x.shadowBlur = 10; x.fillStyle = color; x.fillText(label, nx, h / 2);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  s.scale.set((w / h) * 0.45, 0.45, 1); s.position.y = 2.55; s.userData.tagH = 0.45; s.userData.tagW = w / h; return s;
}
function paintNameTag(e) {
  if (!e || !e.model || e.isPlayer) return;
  const on = (teamMode() || gfLive()) && (e.team === 0 || e.team === 1);
  if (e.tagSprite) {
    e.model.group.remove(e.tagSprite);
    const mat = e.tagSprite.material;
    if (mat) { if (mat.map) mat.map.dispose(); mat.dispose(); }
  }
  const mate = brDuoOn() && player && brView.sameSquad(e.netId, player.netId); // duo: parceiro com plaquinha verde
  e.tagSprite = nameSprite(mate ? `🤝 ${e.name}` : e.name, mate ? '#7dff7a' : on ? TEAM_COLORS[e.team] : (e.tag || '#ffffff'), isNemesis(e));
  e.model.group.add(e.tagSprite);
}
// Nametag perto demais vira um cartaz em cima do timer. Esconde abaixo de uma distância
// mínima e também quando a projeção cairia na faixa do HUD de cima.
const _tagPt = new THREE.Vector3();
const TAG_MIN_DIST = 2.35;
function placeNameTags() {
  if (state === 'menu') return;
  camera.updateMatrixWorld();
  const hudBottom = 96, band = Math.min(240, innerWidth * 0.36), mid = innerWidth * 0.5;
  const focal = innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360));
  for (const e of entities) {
    const s = e.tagSprite; if (!s) continue;
    const bodyOn = (e.soulMesh && e.soulMesh.group.visible) || (e.model && e.model.group.visible);
    if (!e.alive || !e.model || !bodyOn) { s.visible = false; continue; }
    s.getWorldPosition(_tagPt);
    const dist = camera.position.distanceTo(_tagPt);
    if (dist < TAG_MIN_DIST) { s.visible = false; continue; }
    const worldH = Math.min(0.45, (26 / Math.max(focal, 1)) * dist);
    s.scale.set(worldH * (s.userData.tagW || 4), worldH, 1);
    _tagPt.project(camera);
    if (_tagPt.z < -1 || _tagPt.z > 1) { s.visible = false; continue; }
    const sx = (_tagPt.x + 1) * 0.5 * innerWidth, sy = (1 - _tagPt.y) * 0.5 * innerHeight;
    const underTimer = sy - 16 < hudBottom && sy + 16 > 4 && Math.abs(sx - mid) < band;
    s.visible = !underTimer;
  }
}

// ---------------- Mapa (dados em maps.js, construção em world.js) ----------------
let solids = [], worldMeshes = [], SPAWNS = [], nav = null, currentMap = null, worldGroup = null, mapBounds = [36, 36], nevascaShow = null;
// Física/colisão: a MESMA implementação do servidor (shared/physics.js) — a predição online bate com o servidor.
let PHYS = createPhysics([], mapBounds);
function indexSolids(map = currentMap) { PHYS = createPhysics(solids, mapBounds, map && resolveFall(map)); } // broadphase em grade 4 m + movimento compartilhado
const solidsAt = (x, z) => PHYS.solidsAt(x, z);
const topAt = (s, x, z) => PHYS.topAt(s, x, z);
// AABB completo: só bloqueia se o corpo (pés..cabeça) cruza a caixa; dá pra andar debaixo de lajes e 2º andar
const collides = (x, y, z) => PHYS.collides(x, y, z);
const groundAt = (x, z, y) => PHYS.groundAt(x, z, y);
const ceilingAt = (x, z, headY) => PHYS.ceilingAt(x, z, headY);
let storyDoorOn = false, linkDoorMesh = null;
function syncNevasca(t) {
  if (!PHYS.setMovers) return;
  const list = currentMap && currentMap.id === 'posto-nevasca' ? nevascaSolids(t) : [];
  if (storyDoorOn) list.push(linkDoorSolid());
  PHYS.setMovers(list);
}
const moveEntity = (e, dt) => {
  const blocked = PHYS.moveEntity(e, dt);
  if (currentMap && currentMap.id === 'posto-nevasca' && dt > 0 && e.pos) {
    const ride = rideShift(e.pos, gameTime, dt);
    if (ride) {
      e.pos.set(ride.x, ride.floor ? ride.y : Math.max(ride.y, e.pos.y), ride.z);
      if (ride.floor) { e.vel.y = 0; e.onGround = true; }
    }
  }
  return blocked;
};
function checkFall(e) {
  if (noclipOn && e === player) return; // exploração: voando, penhasco e queda não matam
  if (!e.alive || !currentMap || !fellOff(currentMap.fall, e.pos.y, currentMap)) return;
  if (online && e.isPlayer) return; // online quem mata é o servidor, pra não contar duas vezes
  kill(e, null, W_FALL, false);
}
// Noclip só na Exploração offline. V continua sendo a faca rápida.
let noclipOn = false, noclipSpeed = 22, spaceHold = false;
const NOCLIP_MIN = 6, NOCLIP_MAX = 80, NOCLIP_SHIFT = 6;
function noclipLive() { return noclipOn && exploreMode() && !online && state === 'playing' && player && player.alive; }
function paintNoclip() {
  const el = $('noclipHud'); if (!el) return;
  el.classList.toggle('hidden', !noclipLive());
}
function noclipInsideMap(x, z) {
  if (!currentMap) return false;
  const [hx, hz] = currentMap.size;
  return Math.abs(x) <= hx - RADIUS - 0.35 && Math.abs(z) <= hz - RADIUS - 0.35;
}
function noclipFloor(x, z, y) {
  if (!noclipInsideMap(x, z)) return null;
  const g = groundAt(x, z, Math.max(y, 0) + 6);
  const fallY = currentMap.fall && currentMap.fall.y;
  if (fallY != null && g < fallY + 0.8) return null;
  if (collides(x, g, z)) return null;
  return g;
}
function nearestNoclipFloor(from) {
  let best = null, bd = 1e9;
  const consider = (x, z) => {
    const g = noclipFloor(x, z, from.y);
    if (g == null) return;
    const d = Math.hypot(x - from.x, z - from.z) + Math.abs(g - from.y) * 0.04;
    if (d < bd) { bd = d; best = { x, y: g, z }; }
  };
  consider(from.x, from.z);
  for (let r = 1; r <= 42; r += 1.4) {
    const n = Math.max(8, Math.round(r * 3));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      consider(from.x + Math.cos(a) * r, from.z + Math.sin(a) * r);
    }
    if (best && bd <= r + 1.5) break;
  }
  if (!best && currentMap && currentMap.spawns && currentMap.spawns.length) {
    const s = currentMap.spawns[0];
    const x = s[0], z = s[1];
    const g = groundAt(x, z, (s[2] || 0) + 4);
    best = { x, y: g, z };
  }
  return best;
}
function releaseNoclip() {
  noclipOn = false;
  const p = player;
  if (!p) { paintNoclip(); return; }
  p.vel.set(0, 0, 0);
  const floor = noclipFloor(p.pos.x, p.pos.z, p.pos.y);
  const free = !collides(p.pos.x, p.pos.y, p.pos.z);
  if (free && floor != null && Math.abs(p.pos.y - floor) < 0.45) { p.pos.y = floor; p.onGround = true; }
  else if (free && floor != null && p.pos.y > floor) p.onGround = false; // ar livre: a gravidade desce até esse chão
  else {
    const spot = nearestNoclipFloor(p.pos);
    if (spot) { p.pos.set(spot.x, spot.y, spot.z); p.onGround = true; }
  }
  paintNoclip();
}
function toggleNoclip() {
  if (!exploreMode() || online || state !== 'playing' || !player || !player.alive) return;
  if (noclipOn) { releaseNoclip(); flashMsg('Noclip desligado'); return; }
  noclipOn = true; player.vel.set(0, 0, 0); player.onGround = false; player.crouch = 0;
  paintNoclip();
  flashMsg('Noclip · WASD na mira · Espaço sobe · Ctrl ou C desce · Shift acelera · rodinha a velocidade');
}
function flyNoclip(p, dt) {
  const look = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  const side = new V3(1, 0, 0).applyQuaternion(camera.quaternion);
  const wish = new V3();
  if (keys.KeyW || keys.ArrowUp) wish.add(look);
  if (keys.KeyS || keys.ArrowDown) wish.sub(look);
  if (keys.KeyD || keys.ArrowRight) wish.add(side);
  if (keys.KeyA || keys.ArrowLeft) wish.sub(side);
  if (spaceHold || padHold.jump) wish.y += 1;
  if (padMove.x || padMove.y) { wish.addScaledVector(look, -padMove.y); wish.addScaledVector(side, padMove.x); }
  if (keys.ControlLeft || keys.ControlRight || keys.KeyC) wish.y -= 1;
  if (wish.lengthSq() > 1e-8) wish.normalize();
  const fast = !!(keys.ShiftLeft || keys.ShiftRight || padHold.crouch);
  p.pos.addScaledVector(wish, noclipSpeed * (fast ? NOCLIP_SHIFT : 1) * dt);
  p.vel.set(0, 0, 0); p.onGround = false; p.crouch = 0;
}

const raycaster = new THREE.Raycaster();
function wallDistance(o, d, far) {
  raycaster.set(o, d); raycaster.far = far;
  const h = raycaster.intersectObjects(worldMeshes, false);
  return h.length ? h[0] : null;
}
const importedShotWorld = {
  rayWorldS(origin, dir, far) {
    const hit = wallDistance(origin, dir, far);
    if (!hit) return null;
    const normal = hit.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld));
    if (normal.dot(dir) > 0) normal.negate();
    return { t: hit.distance, s: null, normal };
  },
};
function losClear(a, b) {
  const d = b.clone().sub(a); const len = d.length(); d.divideScalar(len);
  return !wallDistance(a, d, len - 0.3);
}
function raySphere(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r, h = b * b - cc;
  if (h < 0) return -1; const sq = Math.sqrt(h); let t = -b - sq; if (t < 0) t = -b + sq; return t;
}
const center = (e, y = 1.0) => new V3(e.pos.x, e.pos.y + y * stanceScale(e.crouch), e.pos.z);

// ---------------- Áudio sintetizado ----------------
let actx = null, master = null, subidoLp = null, noiseBuf = null;
const sfxBank = createSfxBank(); // samples CC0 (assets/audio/sfx.ogg); sem eles, o sintetizado de sempre
const music = createMusic();
let curTrim = 1, curPitch = 1; // nivelamento e variação do sintetizado (ver SYNTH_LEVEL)
let emitAt = null, emitNode = null; // emissor 3D do som atual (at3)
let sleighQueued = false, sleighTries = 0;
let jetNode = null;
// Por quadro: ouvido 3D na câmera, trilha por cena e o som de queda do jogador.
let landVy = 0, wasAir = false;
function tickAudio() {
  if (!actx || !master) return;
  sfxBank.listen(camera);
  let id = '', kind = 'match';
  if (state === 'menu') { id = 'menu'; kind = 'menu'; }
  else if (currentMap && !invMode()) id = musicForMap(currentMap.id);
  music.set(id, kind);
  // Queda: só lê a física (velocidade vertical mínima no ar), não mexe em nada do jogo.
  const p = player;
  if (state === 'playing' && p && p.alive && !noclipOn) {
    if (!p.onGround) { landVy = Math.min(landVy, p.vel.y); wasAir = true; }
    else if (wasAir) {
      const v = -landVy; wasAir = false; landVy = 0;
      if (v > 4) sfx.land(clamp((v - 4) / 9, 0.3, 1));
    }
  } else { wasAir = false; landVy = 0; }
}
function jetHum(on) {
  if (!actx || !master) return; // o contexto é o único do jogo (audio.js); sem gesto, fica mudo
  if (on) {
    if (jetNode) return;
    try {
      const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 78;
      const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240;
      const g = actx.createGain(); g.gain.value = 0.03;
      o.connect(f); f.connect(g); g.connect(master); o.start();
      jetNode = { o, g }; noteAudio('jet', 'osc');
    } catch (e) { jetNode = null; }
    return;
  }
  if (!jetNode) return;
  try { jetNode.o.stop(); jetNode.g.disconnect(); } catch (e) { /* já parou */ }
  jetNode = null;
}
const motoEngine = { nodes: new Map(), stop() { for (const n of this.nodes.values()) { try { n.o.stop(); n.o2.stop(); n.g.disconnect(); } catch (e) { /* já parou */ } } this.nodes.clear(); }, tick() {
  if (!actx || !master || !motoView || !motoView.active) { this.stop(); return; }
  const live = new Set();
  for (const m of motoView.list) {
    if (!m.alive) continue;
    live.add(m.id);
    let n = this.nodes.get(m.id);
    if (!n) {
      try {
        const o = actx.createOscillator(); o.type = 'sawtooth';
        const o2 = actx.createOscillator(); o2.type = 'triangle';
        const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
        const g = actx.createGain(); g.gain.value = 0;
        o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(); o2.start();
        n = { o, o2, f, g }; this.nodes.set(m.id, n); noteAudio('moto', 'osc');
      } catch (e) { continue; }
    }
    const mine = m.rider && motoView.myId && m.rider === motoView.myId;
    const dist = player ? Math.hypot(m.x - player.pos.x, m.z - player.pos.z) : 99;
    const near = mine ? 1 : clamp(1 - dist / 42, 0, 1);
    const ride = m.rider ? 1 : 0;
    const spd = Math.min(1, Math.abs(m.spd || 0) / MOTO.speed);
    const vol = near * ride * (0.018 + 0.05 * spd);
    const hz = 62 + 95 * spd + (m.rider ? 8 : 0);
    const t = actx.currentTime;
    n.o.frequency.setTargetAtTime(hz, t, 0.06);
    n.o2.frequency.setTargetAtTime(hz * 2.03, t, 0.06);
    n.f.frequency.setTargetAtTime(280 + 520 * spd, t, 0.08);
    n.g.gain.setTargetAtTime(vol, t, 0.08);
  }
  for (const [id, n] of this.nodes) if (!live.has(id)) { try { n.o.stop(); n.o2.stop(); n.g.disconnect(); } catch (e) { /* já parou */ } this.nodes.delete(id); }
} };
function initAudio() {
  const c = unlockAudio();
  if (!c) return;
  if (actx && master) {
    try { if (c.state === 'suspended' || c.state === 'interrupted') c.resume(); } catch (e) { /* o próximo gesto retoma */ }
    master.gain.value = 0.4;
    return;
  }
  try {
    actx = c;
    const mix = audioMix(c);
    master = c.createGain();
    master.gain.value = 0.4; // volume e mudo ficam no mixer (audio.js): Geral/Efeitos/Música/Vozes
    master.connect(mix ? mix.efeitos : c.destination);
    watchMaster(master);
    const busIn = (bus, v) => { const g = c.createGain(); g.gain.value = v; g.connect(mix ? mix[bus] : c.destination); return g; };
    voiceIn = busIn('vozes', 0.4);
    musicIn = busIn('musica', 0.4 / 0.49); // a trilha da Invasão fica no volume de antes com o slider Música no padrão
    sfxBank.bind(c, master);
    sfxBank.setOcclusionTest(occluded);
    music.bind(c, mix ? mix.musica : c.destination);
    const rate = c.sampleRate > 0 ? c.sampleRate : 44100;
    noiseBuf = c.createBuffer(1, rate, rate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    saberSfx.bind(actx, master, sfxBank); xiexieSfx.bind(actx, master); bindGrenadeVoice(actx, voiceIn); sniperSfx.bind(actx, master); invasionSfx.bind(actx, master);
    if (!c.__sleighHook) {
      c.__sleighHook = true;
      c.addEventListener('statechange', () => { try { flushSleigh(); } catch (e) { /* espera o próximo quadro */ } });
    }
  } catch (e) {
    try { if (master) master.disconnect(); } catch (e2) { /* solto */ }
    actx = null; master = null;
  }
}
let voiceIn = null, musicIn = null;
// Parede entre o ouvido (câmera) e a fonte? Barato: um raio, no máximo a cada 150 ms por emissor (sfx-bank.js).
const _occA = new V3(), _occB = new V3();
function occluded(pos, y) {
  if (!currentMap || !camera) return false;
  _occA.copy(camera.position); _occB.set(pos.x, y, pos.z);
  if (_occA.distanceToSquared(_occB) < 4) return false;
  return !losClear(_occA, _occB);
}
// Som 3D: tudo que tocar dentro de fn sai do emissor na posição pos (PannerNode + ar + oclusão).
// O volume por distância continua o do jogo (distVol, passos de 18 m...): o panner só dá direção.
function at3(pos, fn) {
  if (!pos || !actx || !master || !player || pos === player.pos) return fn();
  const pa = emitAt, pn = emitNode;
  emitAt = pos; emitNode = null;
  try { return fn(); } finally { emitAt = pa; emitNode = pn; }
}
function emitterOut() {
  if (!emitAt) return null;
  if (!emitNode) emitNode = sfxBank.spatial(emitAt, master);
  return emitNode;
}
function panNode(pan) {
  try { const p = actx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(master); return p; } catch (e) { return master; }
}
// Toca um sample do banco; false = ainda não carregou (quem chama cai no sintetizado)
function smp(id, vol = 1, o = {}) {
  if (!master) return false;
  const out = o.out || emitterOut() || (o.pan ? panNode(o.pan) : null);
  return sfxBank.play(id, out ? { ...o, vol, out } : { ...o, vol });
}
function connectOut(node, pan = 0) {
  if (!master) return;
  if (emitAt) { const em = emitterOut(); if (em) { node.connect(em); return; } }
  if (!pan) { node.connect(master); return; }
  try {
    const p = actx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    node.connect(p); p.connect(master);
  } catch (e) { node.connect(master); }
}
function noise(dur, freq, vol, type = 'lowpass', delay = 0, pan = 0) {
  if (!actx || !master || !noiseBuf) return;
  const volN = Number(vol) * curTrim, durN = Number(dur), freqN = Number(freq) * curPitch, delayN = Number(delay);
  if (!(volN > 0) || !(durN > 0) || !(freqN > 0)) return;
  try {
    const t = actx.currentTime + (Number.isFinite(delayN) ? Math.max(0, delayN) : 0);
    const end = t + durN;
    if (!(end > t)) return;
    const s = actx.createBufferSource(); s.buffer = noiseBuf;
    const f = actx.createBiquadFilter();
    const kinds = ['lowpass', 'highpass', 'bandpass', 'lowshelf', 'highshelf', 'peaking', 'notch', 'allpass'];
    f.type = kinds.includes(type) ? type : 'lowpass';
    const nyquist = (actx.sampleRate || 44100) * 0.45;
    safeSet(f.frequency, Math.min(freqN, nyquist), t);
    const g = actx.createGain();
    safeSet(g.gain, volN, t);
    safeExpRamp(g.gain, 0.001, end);
    s.connect(f); f.connect(g); connectOut(g, pan); s.start(t); s.stop(end + 0.02);
    noteAudio(undefined, 'noise');
  } catch (e) { /* um ruído falho não cala o resto */ }
}
// Uma linha só (um oscilador), com tempos estritamente crescentes.
// O trenó antigo abria dezenas de osciladores no mesmo quadro. No Safari isso cala o contexto.
function spacedNotes(notes) {
  const out = [];
  let end = -1;
  for (const [f, dur, when] of notes) {
    if (!(f > 0) || !(dur > 0) || !Number.isFinite(when)) continue;
    const start = Math.max(when, end + 0.03);
    const d = Math.max(0.08, dur);
    out.push([f, d, start]);
    end = start + d;
  }
  return out;
}
function playLine(type, notes, vol, kind, fall = 1) {
  vol *= curTrim;
  if (!audioRunning() || !master || !(vol > 0)) return false;
  const seq = spacedNotes(notes);
  if (!seq.length) return false;
  try {
    const base = actx.currentTime + 0.08;
    const o = actx.createOscillator();
    const kinds = ['sine', 'square', 'sawtooth', 'triangle'];
    o.type = kinds.includes(type) ? type : 'sine';
    const g = actx.createGain();
    // Sem este piso, o ganho fica em 1 até a primeira nota e o Safari estoura o volume.
    let last = -1;
    if (seq[0][2] > 0.02) {
      g.gain.setValueAtTime(0.0001, base);
      o.frequency.setValueAtTime(seq[0][0], base);
      last = base;
    }
    for (const [f, dur, when] of seq) {
      const a = base + when;
      if (!(a > last)) continue;
      const atk = Math.min(0.04, dur * 0.3);
      const c = a + dur;
      g.gain.setValueAtTime(0.0001, a);
      g.gain.linearRampToValueAtTime(vol, a + atk);
      g.gain.linearRampToValueAtTime(0.0001, c);
      o.frequency.setValueAtTime(f, a);
      if (fall > 0 && fall < 0.98) o.frequency.linearRampToValueAtTime(Math.max(1, f * fall), c);
      last = c;
    }
    if (!(last > base)) return false;
    o.connect(g); g.connect(master);
    o.start(base); o.stop(last + 0.05);
    noteAudio(kind, 'osc');
    return true;
  } catch (e) { return false; }
}
function playTicks(notes, vol, kind) {
  vol *= curTrim;
  if (!audioRunning() || !master || !noiseBuf || !(vol > 0)) return false;
  const seq = spacedNotes(notes);
  if (!seq.length) return false;
  try {
    const base = actx.currentTime + 0.08;
    const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = actx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2800;
    const g = actx.createGain();
    let last = -1;
    if (seq[0][2] > 0.02) {
      g.gain.setValueAtTime(0.0001, base);
      last = base;
    }
    for (const [, dur, when] of seq) {
      const a = base + when;
      if (!(a > last)) continue;
      const tick = Math.min(0.045, dur * 0.4);
      const c = a + tick;
      g.gain.setValueAtTime(0.0001, a);
      g.gain.linearRampToValueAtTime(vol, a + 0.008);
      g.gain.linearRampToValueAtTime(0.0001, c);
      last = c;
    }
    if (!(last > base)) return false;
    s.connect(f); f.connect(g); g.connect(master);
    s.start(base); s.stop(last + 0.02);
    noteAudio(kind, 'noise');
    return true;
  } catch (e) { return false; }
}
// Primeira frase de Jingle Bells (melodia de 1857, domínio público) em sininhos. Sem amostra.
const JINGLE = [
  [659, 0.16, 0], [659, 0.16, 0.2], [659, 0.3, 0.4],
  [659, 0.16, 0.68], [659, 0.16, 0.88], [659, 0.3, 1.08],
  [659, 0.16, 1.4], [784, 0.16, 1.6], [523, 0.16, 1.8], [587, 0.16, 2],
  [659, 0.42, 2.24],
  [784, 0.18, 3.35], [659, 0.26, 3.9],
];
function sleighTune() {
  if (!audioRunning()) return false;
  const bell = playLine('sine', JINGLE, 0.14, 'jingle');
  playLine('triangle', JINGLE.map(([f, d, w]) => [Math.min(f * 2.2, 1600), Math.min(d, 0.1), w]), 0.04, 'jingle');
  playTicks(JINGLE, 0.03, 'jingle');
  return bell;
}
function hohoho() {
  if (!audioRunning()) return false;
  const notes = [[156, 0.24, 0.45], [142, 0.26, 0.95], [118, 0.34, 1.5]];
  const low = playLine('sine', notes, 0.18, 'hohoho', 0.62);
  playLine('triangle', notes.map(([f, d, w]) => [f * 1.5, d * 0.65, w]), 0.05, 'hohoho', 0.7);
  return low;
}
function queueSleigh() {
  sleighQueued = true; sleighTries = 0;
  try { music.duck(7, 0.2); } catch (e) { /* sem trilha */ } // o Jingle Bells do trenó passa por cima da música
  try { flushSleigh(); } catch (e) { /* toca no quadro seguinte */ }
}
function flushSleigh() {
  if (!sleighQueued) return;
  if (!audioRunning() || !master) return;
  let ok = false;
  try { ok = sleighTune() || ok; } catch (e) { /* sininho falho */ }
  try { ok = hohoho() || ok; } catch (e) { /* HO HO HO falho */ }
  if (ok || ++sleighTries > 8) { sleighQueued = false; sleighTries = 0; }
}
function tone(type, f0, f1, dur, vol, delay = 0, pan = 0) {
  if (!actx || !master) return;
  const volN = Number(vol) * curTrim, durN = Number(dur), f0n = Number(f0) * curPitch, f1n = Number(f1) * curPitch, delayN = Number(delay);
  if (!(volN > 0) || !(durN > 0) || !Number.isFinite(f0n)) return;
  try {
    const t = actx.currentTime + (Number.isFinite(delayN) ? Math.max(0, delayN) : 0);
    const end = t + durN;
    if (!(end > t)) return;
    const o = actx.createOscillator();
    const kinds = ['sine', 'square', 'sawtooth', 'triangle'];
    o.type = kinds.includes(type) ? type : 'sine';
    safeSet(o.frequency, Math.max(Math.abs(f0n), 1), t);
    safeExpRamp(o.frequency, Math.max(Math.abs(Number.isFinite(f1n) ? f1n : f0n), 1), end);
    const g = actx.createGain();
    safeSet(g.gain, volN, t);
    safeExpRamp(g.gain, 0.001, end);
    o.connect(g); connectOut(g, pan); o.start(t); o.stop(end + 0.02);
    noteAudio(undefined, 'osc');
  } catch (e) { /* um tom falho não cala o resto */ }
}
const crateSfx = createCrateSfx({
  audible: () => audioRunning() && !!master && !isMuted() && document.visibilityState !== 'hidden',
  noise, tone, playLine,
  sample: (id, o = {}) => smp(id, o.vol ?? 1, o),
});
function prepareCrateAudio() {
  initAudio();
  return crateSfx;
}
armAudioGestures();
window.__audio._onstate = () => { try { flushSleigh(); } catch (e) { /* quadro seguinte */ } };
window.__audio.master = () => (master ? master.gain.value : null);
window.__audio.bank = sfxBank; window.__audio.music = music; window.__audio.saber = () => saberSfx; // depuração/testes
window.__audio.sfx = (k, ...a) => { try { withAudioTag(k, () => sfx[k](...a)); return true; } catch (e) { return false; } };
window.__audio.jingle = () => { try { return sleighTune(); } catch (e) { return false; } };
window.__audio.hoho = () => { try { return hohoho(); } catch (e) { return false; } };
window.__audio.bad = () => {
  const c = actx || unlockAudio();
  if (!c) return { state: 'none', threw: true };
  const g = c.createGain();
  let threw = false;
  try {
    g.gain.value = 0;
    safeExpRamp(g.gain, 0, c.currentTime + 0.05);
    safeSet(g.gain, NaN, c.currentTime);
    safeExpRamp(g.gain, Infinity, NaN);
  } catch (e) { threw = true; }
  try { g.disconnect(); } catch (e) { /* solto */ }
  return { state: c.state, threw, master: master ? master.gain.value : null };
};
let stepSide = 0;
// Camada de blaster por cima do tiro da arma que passou na Papada. Oscilador descendo + ring mod + ressonador. Sem sample.
function blasterLayer(vol = 1, tier = 1) {
  if (!actx || !master || !(vol > 0.02)) return;
  try {
    if (smp('blaster', 0.8 * vol, { rate: 0.8 + tier * 0.12 })) return; // gravado (Kenney); o oscilador abaixo é a reserva
    const t0 = actx.currentTime, k = 0.65 + tier * 0.28;
    const o = actx.createOscillator(); o.type = 'sawtooth';
    safeSet(o.frequency, 980 * k + 420, t0);
    safeExpRamp(o.frequency, 120, t0 + 0.1 + tier * 0.02);
    const mod = actx.createOscillator(); mod.type = 'square'; mod.frequency.value = 60 + tier * 45;
    const ring = actx.createGain(); ring.gain.value = 0; mod.connect(ring.gain); o.connect(ring);
    const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 640 + tier * 240; bp.Q.value = 5 + tier * 2;
    const g = actx.createGain();
    safeSet(g.gain, Math.max(0.15 * vol * k, 0.001), t0);
    safeExpRamp(g.gain, 0.001, t0 + 0.15 + tier * 0.02);
    ring.connect(bp); bp.connect(g); g.connect(master);
    o.start(t0); mod.start(t0); o.stop(t0 + 0.22); mod.stop(t0 + 0.22);
  } catch (e) { /* blaster falho não cala o tiro */ }
}
function gunShot(w, vol, dist, pan, tier = 0) {
  withAudioTag('shot', () => {
    try {
      if (w && sfx[w.key]) sfx[w.key](vol, dist, pan);
      if (tier > 0) blasterLayer(vol == null ? 1 : vol, tier);
    } catch (e) { /* um tiro falho não cala o resto */ }
  });
}
const shotTier = (e, w) => (survOn() && e && e.pap ? (e.pap[w] | 0) : 0);
const sfx = {
  rifle: (v = 1) => { noise(0.11, 3000, 0.5 * v); tone('square', 220, 60, 0.07, 0.15 * v); },
  commando: (v = 1) => { noise(0.06, 2600, 0.32 * v); tone('square', 170, 45, 0.05, 0.09 * v); }, // fuzil, mais seco e baixo
  lmg: (v = 1) => { noise(0.1, 2400, 0.48 * v); tone('square', 160, 45, 0.09, 0.14 * v); }, // mais grave que o fuzil, cadência contínua
  shotgun: (v = 1) => { noise(0.5, 1200, 1.0 * v); tone('sine', 85, 38, 0.28, 0.55 * v); tone('sawtooth', 100, 30, 0.3, 0.35 * v); noise(0.7, 500, 0.5 * v, 'lowpass', 0.03); noise(0.12, 5000, 0.25 * v, 'highpass'); }, // Calibre 12: estouro + tump grave + cauda
  zap: (v = 1) => { if (v < 0.02) return; noise(0.18, 3200, 0.3 * v, 'bandpass'); tone('sawtooth', 120, 95, 0.4, 0.12 * v); tone('square', 60, 58, 0.45, 0.06 * v); tone('square', 1800, 900, 0.05, 0.05 * v, 0.03); }, // bzzzt do pau de choque
  stake: (v = 1) => { if (v < 0.02) return; tone('square', 900, 300, 0.05, 0.1 * v); noise(0.06, 1500, 0.3 * v, 'bandpass'); }, // tchac da estaca fincando
  pump: (v = 1, d = 0) => { noise(0.05, 1800, 0.35 * v, 'bandpass', d); tone('square', 240, 180, 0.04, 0.08 * v, d); noise(0.05, 2600, 0.4 * v, 'bandpass', d + 0.17); tone('square', 320, 260, 0.04, 0.1 * v, d + 0.17); },
  shell: () => { tone('square', 620, 520, 0.03, 0.08); noise(0.04, 3000, 0.15, 'bandpass', 0.02); },
  // Snipers: amostras sintetizadas (sniper-sfx.js). O bloco antigo fica de reserva se o arquivo ainda não decodificou.
  sniper: (v = 1, dist = 0, pan = 0) => { if (sniperSfx.shot('sniper', v, dist, pan, emitterOut())) sniperCrack('sniper', v, dist); else { noise(0.9, 1800, 1.3 * v); tone('sine', 140, 28, 0.7, 0.6 * v); noise(0.18, 7000, 0.5 * v, 'highpass'); noise(1.4, 500, 0.35 * v, 'lowpass', 0.15); } },
  canhao: (v = 1, dist = 0, pan = 0) => { if (sniperSfx.shot('canhao', v, dist, pan, emitterOut())) sniperCrack('canhao', v, dist); else { noise(1.15, 700, 1.5 * v); tone('sine', 70, 22, 0.85, 0.75 * v); noise(0.22, 5000, 0.35 * v, 'highpass'); noise(1.6, 280, 0.45 * v, 'lowpass', 0.12); } },
  carabina: (v = 1, dist = 0, pan = 0) => { if (sniperSfx.shot('carabina', v, dist, pan, emitterOut())) sniperCrack('carabina', v, dist); else { noise(0.35, 2400, 0.85 * v); tone('sine', 200, 55, 0.28, 0.4 * v); noise(0.08, 6000, 0.3 * v, 'highpass'); } },
  bolt: (v = 1, d = 0) => { tone('square', 420, 380, 0.04, 0.1 * v, d); noise(0.06, 2400, 0.3 * v, 'bandpass', d + 0.12); noise(0.05, 3200, 0.3 * v, 'bandpass', d + 0.42); tone('square', 520, 480, 0.03, 0.1 * v, d + 0.55); },
  bazooka: (v = 1) => { noise(0.6, 900, 0.9 * v, 'bandpass'); tone('sawtooth', 180, 60, 0.4, 0.3 * v); noise(1.0, 2500, 0.2 * v, 'highpass', 0.05); },
  pistol: (v = 1) => { noise(0.08, 3600, 0.45 * v); tone('square', 330, 90, 0.06, 0.14 * v); },
  capataz: (v = 1) => { noise(0.16, 1600, 0.72 * v); tone('sine', 150, 38, 0.2, 0.38 * v); noise(0.05, 4800, 0.22 * v, 'highpass'); }, // estalo grave de revólver
  capataz2: (v = 1) => { noise(0.14, 1900, 0.6 * v); tone('sine', 175, 46, 0.16, 0.3 * v); noise(0.04, 5400, 0.18 * v, 'highpass'); },
  uzi: (v = 1) => { noise(0.045, 4200, 0.32 * v); tone('square', 280, 90, 0.04, 0.08 * v); },
  p90: (v = 1) => { noise(0.05, 3400, 0.28 * v); tone('square', 240, 80, 0.045, 0.07 * v); },
  radioCall: () => { tone('square', 1400, 1400, 0.03, 0.08); noise(0.5, 1800, 0.12, 'bandpass', 0.08); for (let i = 0; i < 5; i++) tone('sawtooth', 380 + (i % 2) * 120, 340 + (i % 3) * 60, 0.07, 0.05, 0.14 + i * 0.12); noise(0.06, 3200, 0.1, 'highpass', 0.75); }, // clique do PTT, chiado e "fala" picotada
  radioOk: () => { tone('sine', 880, 880, 0.07, 0.12); tone('sine', 1320, 1320, 0.1, 0.12, 0.08); },
  disco: (v = 1) => { tone('sine', 300, 1200, 0.16, 0.18 * v); tone('triangle', 900, 1600, 0.12, 0.08 * v, 0.05); noise(0.08, 3800, 0.12 * v, 'highpass'); }, // fiuuu de disco voador
  ray: (v = 1) => { if (v < 0.02) return; tone('sine', 78, 36, 0.16, 0.42 * v); tone('sawtooth', 140, 48, 0.13, 0.22 * v); tone('square', 520, 160, 0.08, 0.1 * v); noise(0.07, 280, 0.34 * v, 'lowpass'); noise(0.045, 1600, 0.1 * v, 'bandpass'); }, // pulso grave, sem cauda
  rayHit: (v = 1) => { if (v < 0.02) return; tone('sine', 160, 42, 0.12, 0.32 * v); noise(0.09, 420, 0.38 * v, 'lowpass'); tone('triangle', 640, 180, 0.06, 0.08 * v); },
  rayBounce: (v = 1) => { if (v < 0.02) return; tone('sine', 110, 55, 0.06, 0.2 * v); tone('square', 380, 160, 0.045, 0.1 * v); noise(0.035, 900, 0.12 * v, 'bandpass'); },
  famas: (v = 1) => { noise(0.08, 2900, 0.42 * v); tone('square', 310, 85, 0.06, 0.12 * v); noise(0.03, 6500, 0.14 * v, 'highpass'); },
  milho: (v = 1) => { noise(0.14, 700, 0.6 * v); tone('sine', 190, 80, 0.12, 0.3 * v); noise(0.05, 3200, 0.18 * v, 'bandpass', 0.02); tone('triangle', 1200, 900, 0.03, 0.06 * v, 0.06); }, // puf de ar comprimido + tlec da manivela
  saco: (v = 1) => { if (v < 0.02) return; noise(0.1, 500, 0.28 * v, 'lowpass'); tone('triangle', 420, 180, 0.1, 0.12 * v); tone('sine', 880, 660, 0.06, 0.08 * v, 0.04); tone('sine', 1174, 900, 0.05, 0.06 * v, 0.08); }, // pano do saco + sininho curto
  giftJingle: (v = 1) => { if (v < 0.02) return; tone('sine', 784, 784, 0.07, 0.1 * v); tone('triangle', 1174, 1046, 0.1, 0.07 * v, 0.05); tone('sine', 1568, 1244, 0.12, 0.05 * v, 0.1); },
  giftHo: (v = 1) => { if (v < 0.02) return; tone('sine', 156, 118, 0.16, 0.14 * v); tone('sine', 142, 110, 0.18, 0.12 * v, 0.18); tone('sine', 118, 90, 0.22, 0.14 * v, 0.38); tone('triangle', 220, 160, 0.1, 0.04 * v, 0.08); },
  pipoca: (v = 1) => { if (v < 0.03) return; noise(0.035, 2200 + Math.random() * 1600, 0.55 * v, 'bandpass'); tone('triangle', 900 + Math.random() * 500, 300, 0.05, 0.16 * v); noise(0.12, 600, 0.25 * v, 'lowpass', 0.01); }, // poc! de pipoca estourando
  prego: (v = 1) => { noise(0.04, 2200, 0.35 * v, 'bandpass'); tone('square', 180, 70, 0.05, 0.1 * v); noise(0.03, 5000, 0.12 * v, 'highpass'); },
  semi: (v = 1) => { noise(0.28, 1600, 0.75 * v); tone('sawtooth', 140, 50, 0.16, 0.22 * v); noise(0.08, 5200, 0.18 * v, 'highpass'); },
  besta: (v = 1) => { tone('triangle', 220, 70, 0.09, 0.2 * v); noise(0.06, 1800, 0.35 * v, 'bandpass'); tone('sine', 640, 180, 0.05, 0.1 * v, 0.02); },
  arco: (v = 1) => { tone('triangle', 280, 90, 0.08, 0.16 * v); noise(0.05, 2400, 0.28 * v, 'highpass'); tone('sine', 520, 160, 0.05, 0.08 * v); },
  estilingue: (v = 0.5) => { if (v < 0.01) return; tone('triangle', 520, 160, 0.06, 0.08 * v); noise(0.04, 1800, 0.08 * v, 'bandpass'); }, // fuíp baixinho do elástico
  estica: (v = 1) => tone('sawtooth', 90, 140, 0.25, 0.03 * v), // elástico rangendo
  splat: (v = 1) => { if (v < 0.01) return; noise(0.12, 900, 0.35 * v, 'lowpass'); tone('sine', 240, 90, 0.08, 0.12 * v); noise(0.06, 3000, 0.1 * v, 'bandpass', 0.03); }, // ovo quebrando
  empty: () => tone('square', 1100, 1000, 0.03, 0.08),
  tampa: (v = 1) => { if (v < 0.02) return; tone('triangle', 1800, 420, 0.07, 0.16 * v); noise(0.05, 2400, 0.28 * v, 'bandpass'); tone('sine', 240, 90, 0.09, 0.08 * v); }, // pancada de metal
  tampaBash: (v = 1) => { noise(0.12, 900, 0.45 * v, 'bandpass'); tone('square', 140, 60, 0.1, 0.16 * v); noise(0.06, 3200, 0.12 * v, 'highpass'); }, // porrada na tampa
  tampaBreak: (v = 1) => { noise(0.28, 1400, 0.7 * v); tone('square', 520, 80, 0.22, 0.28 * v); noise(0.16, 4200, 0.25 * v, 'highpass', 0.04); tone('triangle', 900, 200, 0.18, 0.12 * v, 0.05); }, // tampa estilhaçando
  inspect: (v = 0.6) => { noise(0.07, 1800, 0.18 * v, 'bandpass'); tone('square', 380, 330, 0.04, 0.06 * v, 0.02); }, // pano e metal ao inspecionar
  reload: () => { tone('square', 500, 420, 0.04, 0.1); tone('square', 700, 600, 0.04, 0.1, 0.35); noise(0.06, 2500, 0.3, 'highpass', 0.8); },
  hit: () => tone('sine', 1300, 1700, 0.06, 0.25),
  wallPen: (v = 1) => { if (v < 0.02) return; noise(0.07, 900, 0.4 * v, 'bandpass'); tone('square', 150, 60, 0.06, 0.1 * v); noise(0.04, 4200, 0.15 * v, 'highpass', 0.03); }, // tuc! da bala varando a parede
  kill: () => { tone('triangle', 700, 1400, 0.18, 0.3); tone('triangle', 1050, 2100, 0.2, 0.2, 0.06); },
  oink: (v = 1, p = 1) => { tone('sawtooth', 430 * p, 250 * p, 0.12, 0.18 * v); tone('sawtooth', 400 * p, 230 * p, 0.12, 0.15 * v, 0.14); },
  die: (v = 1) => tone('sawtooth', 520, 110, 0.55, 0.22 * v),
  chomp: (v = 1) => { noise(0.06, 2400, 0.32 * v, 'bandpass'); noise(0.06, 1900, 0.26 * v, 'bandpass', 0.1); tone('sine', 520, 880, 0.1, 0.16 * v, 0.04); tone('triangle', 880, 1320, 0.12, 0.14 * v, 0.16); }, // nhac nhac + plim
  pickup: () => { tone('sine', 660, 660, 0.08, 0.2); tone('sine', 880, 880, 0.08, 0.2, 0.08); tone('sine', 1320, 1320, 0.12, 0.2, 0.16); },
  jump: () => tone('sine', 300, 600, 0.1, 0.06),
  step: (v = 1, pan = 0) => { // sola no chão: um pé um pouco mais grave que o outro
    if (v < 0.02) return; const n = (stepSide ^= 1) ? 0.92 : 1.08;
    noise(0.05, 460 * n, 0.24 * v, 'lowpass', 0, pan); tone('triangle', 170 * n, 68, 0.07, 0.1 * v, 0, pan); noise(0.028, 1500, 0.045 * v, 'bandpass', 0.01, pan);
  },
  boom: (v = 1) => { noise(1.1, 700, 1.4 * v); tone('sine', 110, 28, 0.8, 0.7 * v); noise(0.5, 3500, 0.25 * v, 'highpass', 0.12); noise(0.9, 6000, 0.12 * v, 'highpass', 0.3); tone('triangle', 900, 1600, 0.08, 0.12 * v, 0.05); },
  incoming: (v = 1) => { tone('sine', 980, 160, 1.05, 0.16 * v); noise(0.9, 1400, 0.1 * v, 'bandpass'); },
  toss: (v = 1) => { noise(0.18, 1800, 0.25 * v, 'bandpass'); tone('sine', 500, 260, 0.15, 0.08 * v); },
  bounce: (v = 1) => tone('square', 260 + Math.random() * 80, 180, 0.05, 0.08 * v),
  charge: () => tone('sine', 300, 300, 0.03, 0.03),
  knife: (v = 1, kind = 'slash') => { // golpe: assobio do ar cortando
    if (kind === 'stab') { noise(0.16, 1400, 0.5 * v, 'bandpass'); tone('sine', 520, 160, 0.14, 0.08 * v); }
    else { noise(0.14, 2600, 0.45 * v, 'bandpass'); noise(0.1, 4800, 0.18 * v, 'highpass', 0.03); tone('sine', 900, 320, 0.12, 0.06 * v); }
  },
  knifeHit: (v = 1) => { noise(0.09, 700, 0.9 * v); tone('square', 170, 70, 0.09, 0.22 * v); tone('triangle', 2600, 1900, 0.06, 0.07 * v, 0.01); },
  knifeDraw: (v = 1) => { tone('triangle', 1700, 2900, 0.14, 0.06 * v); noise(0.12, 6500, 0.12 * v, 'highpass'); },
  pop: (v = 1) => { tone('sine', 820, 180, 0.12, 0.25 * v); noise(0.18, 1400, 0.35 * v, 'bandpass'); },
  streak: (n = 2) => { const k = Math.min(Math.max(n, 2), 6); for (let i = 0; i < k - 1; i++) tone('square', 340 + i * 80, 520 + i * 90, 0.07, 0.11, i * 0.055); if (k >= 5) noise(0.18, 1600, 0.22, 'bandpass', 0.18); },
  minigun: (v = 1) => { noise(0.05, 2600, 0.38 * v); tone('square', 160, 70, 0.045, 0.12 * v); tone('sine', 90, 50, 0.05, 0.12 * v); }, // brrrt: um tiro (sai ~22 por segundo)
  mgStart: (v = 1) => { tone('sawtooth', 70, 320, 0.55, 0.06 * v); noise(0.4, 1200, 0.08 * v, 'bandpass'); }, // canos começando a girar
  mgStop: (v = 1) => { tone('sawtooth', 320, 60, 0.85, 0.06 * v); noise(0.5, 900, 0.06 * v, 'bandpass'); }, // canos parando
  steam: (v = 1) => { noise(1.6, 5200, 0.22 * v, 'highpass'); for (let i = 0; i < 10; i++) noise(0.03, 3000 + Math.random() * 3000, 0.12 * v, 'bandpass', Math.random() * 1.4); }, // superaqueceu: vapor chiando
  sizzle: (v = 1, dur = 1.5) => { // bacon fritando: chiado agudo + estalinhos de gordura
    if (v < 0.03) return; noise(dur, 5200, 0.16 * v, 'highpass'); noise(dur * 0.7, 2600, 0.08 * v, 'bandpass', 0.05);
    const n = Math.round(6 + dur * 10); for (let i = 0; i < n; i++) noise(0.025, 2500 + Math.random() * 3500, (0.12 + Math.random() * 0.2) * v, 'bandpass', Math.random() * dur);
  },
};
// ---------------- Nivelamento + samples ----------------
// SYNTH_LEVEL: [loudness medida do sintetizado antigo, alvo] em LUFS (momentânea máx., EBU R128, saída do jogo).
// Medido em 2026-12 renderizando cada som offline (ffmpeg ebur128, pelo mixer). O ganho (alvo - medido) entra em todo tone/noise do som.
// Hierarquia: canhão/bazuca/explosão no topo (-15), escopeta -17, fuzis -18,5, pistolas e SMG -20, minigun -24,
// recarga -28, passos -30 — antes ia de -1 (Canhão) a -47 (passo), 46 dB de diferença.
const SYNTH_LEVEL = {
  rifle: [-34.2, -18.5], commando: [-41.7, -18.5], lmg: [-35.5, -18.5], shotgun: [-24.2, -17], semi: [-31.4, -17],
  pistol: [-35.6, -20], capataz: [-28.7, -18.5], capataz2: [-30.9, -18.5], uzi: [-40.0, -20.5], p90: [-42.1, -20.5], famas: [-36.6, -20],
  prego: [-41.2, -22], minigun: [-40.0, -24], bazooka: [-23.7, -16], boom: [-18.7, -15],
  sniper: [-18.4, -17], canhao: [-18.9, -15], carabina: [-24.6, -18.5],
  disco: [-34.7, -22], ray: [-31.1, -22], rayHit: [-33.7, -26], rayBounce: [-39.9, -30], milho: [-34.0, -22], saco: [-41.1, -24],
  giftJingle: [-40.7, -30], giftHo: [-35.4, -30], pipoca: [-39.0, -28], besta: [-38.1, -22], arco: [-34.8, -22], estilingue: [-48.3, -26],
  estica: [-52.0, -38], splat: [-41.6, -28], tampa: [-38.7, -26], tampaBash: [-36.0, -24], tampaBreak: [-26.2, -22], inspect: [-45.9, -34],
  zap: [-34.3, -24], stake: [-41.6, -28], wallPen: [-38.7, -28], incoming: [-28.8, -26], toss: [-39.6, -30], bounce: [-46.1, -32], pop: [-33.9, -26],
  sizzle: [-25.8, -30], steam: [-23.1, -28], mgStart: [-42.8, -30], mgStop: [-40.3, -30], radioCall: [-40.5, -28], radioOk: [-38.3, -28],
  pump: [-38.5, -27], shell: [-45.6, -30], bolt: [-40.7, -28], reload: [-34.8, -28], empty: [-47.1, -28], charge: [-57.7, -42],
  hit: [-36.8, -24], kill: [-31.4, -23], oink: [-37.8, -28], die: [-31.8, -26], chomp: [-35.6, -28], pickup: [-32.4, -26], streak: [-42.0, -24],
  jump: [-47.2, -32], step: [-47.2, -30], knife: [-33.0, -24], knifeHit: [-35.8, -22], knifeDraw: [-37.9, -30],
};
const NO_VARY = new Set(['radioOk', 'pickup', 'kill', 'streak', 'giftJingle', 'giftHo', 'oink', 'charge', 'radioCall']);
// Superfície dos passos por mapa (Kenney "Impact Sounds", CC0)
const STEP_SURFACE = {
  'bar-cheers': 'wood', rodizio: 'wood', 'torres-do-barril': 'wood', 'x1-pinguela': 'wood',
  'posto-nevasca': 'snow',
  'duas-pocilgas': 'grass', 'fazenda-assombrada': 'grass', 'vizinhanca-cheers': 'grass', 'x1-chiqueiro': 'grass', 'x1-curral': 'grass',
};
const stepSurface = () => STEP_SURFACE[currentMap && currentMap.id] || 'concrete';
// Tiro gravado (Free Firearm Sound Library, CC0): [corpo, cauda, grave sintetizado [Hz, s, ganho], mecânica]
// Camadas: corpo (estalo seco de perto) + cauda (eco de campo aberto, cresce com a distância) + "thump" grave de perto.
const SHOT_SMP = {
  pistol: ['shot-pistol', 'tail-pistol', [90, 0.08, 0.18], 1], capataz: ['shot-revolver', 'tail-pistol', [70, 0.12, 0.3], 1],
  capataz2: ['shot-revolver2', 'tail-pistol', [80, 0.1, 0.25], 1], uzi: ['shot-smg', 'tail-smg', [100, 0.05, 0.12], 0],
  p90: ['shot-p90', 'tail-smg', [110, 0.05, 0.1], 0], rifle: ['shot-rifle', 'tail-rifle', [75, 0.09, 0.22], 1],
  commando: ['shot-commando', 'tail-rifle', [70, 0.08, 0.2], 0], famas: ['shot-famas', 'tail-rifle', [85, 0.07, 0.16], 0],
  lmg: ['shot-lmg', 'tail-rifle', [65, 0.1, 0.25], 0], minigun: ['shot-minigun', 'tail-smg', [60, 0.05, 0.14], 0],
  shotgun: ['shot-shotgun', 'tail-shotgun', [55, 0.2, 0.4], 0], semi: ['shot-semi', 'tail-shotgun', [60, 0.16, 0.32], 0],
  prego: ['shot-prego', null, null, 1],
};
// Snipers: os arquivos (sniper-sfx.js) são síntese só de grave (thump); o estalo de verdade vem de um tiro gravado por cima.
function sniperCrack(key, v = 1, dist = 0) {
  if (dist > 45) return;
  const far = clamp((dist - 6) / 50, 0, 1);
  smp('crack-' + key, v * (1 - far), { lp: dist > 3 ? Math.max(2400, 17000 - dist * 260) : 0 });
}
let mgTail = 0;
function shotSample(key, v = 1, dist = 0) {
  const s = SHOT_SMP[key]; if (!s || !sfxBank.ready()) return false;
  const far = clamp((dist - 6) / 50, 0, 1); // 0 = perto, 1 = longe
  const lp = dist > 3 ? Math.max(2400, 17000 - dist * 260) : 0;
  if (!smp(s[0], v * (1 - far * 0.45), { lp })) return false;
  if (s[1] && (key !== 'minigun' || (mgTail++ & 3) === 0)) smp(s[1], v * (0.6 + far * 0.55), { delay: 0.01, lp: lp ? lp * 0.7 : 0 });
  if (s[2] && dist < 25) { const [hz, d, a] = s[2]; const tv = a * v * (1 - dist / 25); if (!smp('thump', tv * 3.1, { rate: hz / 80 })) tone('sine', hz * 1.6, hz * 0.55, d, tv); } // grave gravado (seno só de reserva)
  if (s[3] && dist < 1.5) smp('dry-fire', v * 0.18, { delay: 0.035, pitch: 0.06 }); // mecânica da própria arma
  return true;
}
const SAMPLE_SFX = {
  bazooka: (v = 1) => smp('launch', v) && ((smp('launch-hiss', v, { delay: 0.05 }) || noise(1.0, 2500, 0.2 * v * 2.6, 'highpass', 0.05)), true),
  boom: (v = 1) => smp('boom', v) && (smp('boom-low', v * 0.85), true),
  pump: (v = 1, d = 0) => smp('rl-pump', v, { delay: d }),
  shell: () => smp('rl-shell', 1),
  bolt: (v = 1, d = 0) => smp('rl-bolt', v, { delay: d }),
  empty: () => smp('dry-fire', 1),
  hit: () => smp('hit', 1, { pitch: 0.03 }),
  jump: () => smp('jump', 1),
  step: (v = 1, pan = 0) => { if (v < 0.02) return true; stepSide ^= 1; return smp('step-' + stepSurface(), v, { pan, rate: stepSide ? 0.96 : 1.03, pitch: 0.03 }); },
  knife: (v = 1, kind = 'slash') => smp('knife-slash', v, kind === 'stab' ? { rate: 0.82 } : {}),
  knifeHit: (v = 1) => smp('knife-hit', v),
  knifeDraw: (v = 1) => smp('knife-draw', v),
  // Armas de brinquedo, escudo, choque, granadas: gravações CC0 (ver CREDITS.md); o sintetizado fica só de reserva
  besta: (v = 1) => smp('shot-besta', v),
  arco: (v = 1) => smp('shot-arco', v),
  estilingue: (v = 0.5) => smp('shot-estilingue', v),
  estica: (v = 1) => smp('estica', v),
  splat: (v = 1) => smp('splat', v),
  disco: (v = 1) => smp('shot-disco', v),
  ray: (v = 1) => smp('shot-ray', v),
  rayHit: (v = 1) => smp('ray-hit', v),
  rayBounce: (v = 1) => smp('ray-bounce', v),
  milho: (v = 1) => smp('shot-milho', v),
  pipoca: (v = 1) => smp('pipoca', v),
  saco: (v = 1) => smp('shot-saco', v),
  giftJingle: (v = 1) => smp('gift-jingle', v),
  tampa: (v = 1) => smp('tampa', v),
  tampaBash: (v = 1) => smp('tampa-bash', v),
  tampaBreak: (v = 1) => smp('tampa-break', v),
  zap: (v = 1) => smp('zap', v),
  stake: (v = 1) => smp('stake', v),
  wallPen: (v = 1) => smp('wallpen', v),
  toss: (v = 1) => smp('toss', v),
  bounce: (v = 1) => smp('bounce', v),
  pop: (v = 1) => smp('pop', v),
  mgStart: (v = 1) => smp('mg-start', v),
  mgStop: (v = 1) => smp('mg-stop', v),
  steam: (v = 1) => smp('steam', v) && (smp('steam', v * 0.8, { delay: 0.4 }), smp('steam', v * 0.6, { delay: 0.85 }), true),
};
for (const k of Object.keys(SHOT_SMP)) SAMPLE_SFX[k] = (v = 1, dist = 0) => shotSample(k, v, dist);
for (const k of Object.keys(sfx)) {
  const fn = sfx[k], lv = SYNTH_LEVEL[k], alt = SAMPLE_SFX[k];
  if (!lv && !alt) continue;
  const g = lv ? Math.pow(10, (lv[1] - lv[0]) / 20) : 1, vary = !NO_VARY.has(k);
  const synth = (...a) => {
    const pt = curTrim, pp = curPitch;
    curTrim = pt * g; if (vary) curPitch = pp * (1 + (Math.random() * 2 - 1) * 0.04);
    try { return fn(...a); } finally { curTrim = pt; curPitch = pp; }
  };
  sfx[k] = alt ? (...a) => { let ok = false; try { ok = alt(...a); } catch (e) { ok = false; } if (!ok) return synth(...a); } : synth;
}
// Sons novos (sample, com reserva sintetizada)
sfx.headshot = () => { if (smp('headshot', 1, { pitch: 0.03 })) { smp('hit', 0.7); return; } tone('sine', 1900, 2400, 0.08, 0.25 * 4); tone('triangle', 3800, 3600, 0.12, 0.08 * 4); };
sfx.land = (v = 1) => { if (smp('land', v)) { smp('step-' + stepSurface(), v * 0.8, { delay: 0.015 }); return; } noise(0.08, 300, 0.4 * v * 8, 'lowpass'); };
sfx.ui = (kind = 'ui-click') => { smp(kind, 1); };
// Sons curtos da personalidade das armas (saque, inspeção, idle raro). Tudo sintetizado, com atraso pra cair no meio da animação.
function flairCue(id, delay = 0, v = 1) {
  if (!actx || reducedAnims()) return;
  if (id === 'whoosh') noise(0.1, 1600, 0.1 * v, 'bandpass', delay);
  else if (id === 'click') tone('square', 880, 660, 0.03, 0.06 * v, delay);
  else if (id === 'clunk') { tone('square', 180, 90, 0.06, 0.1 * v, delay); noise(0.05, 600, 0.15 * v, 'lowpass', delay); }
  else if (id === 'blow') noise(0.16, 2200, 0.07 * v, 'bandpass', delay);
  else if (id === 'cloth') noise(0.08, 1800, 0.1 * v, 'bandpass', delay);
  else if (id === 'grunt' || id === 'oink') { tone('sawtooth', 380, 210, 0.14, 0.1 * v, delay); tone('sawtooth', 340, 190, 0.12, 0.08 * v, delay + 0.12); }
  else if (id === 'bite') { noise(0.05, 2000, 0.16 * v, 'bandpass', delay); tone('sine', 500, 800, 0.08, 0.08 * v, delay + 0.02); }
  else if (id === 'twang') tone('triangle', 620, 180, 0.12, 0.1 * v, delay);
  else if (id === 'rattle') { tone('square', 900, 700, 0.03, 0.045 * v, delay); tone('square', 1100, 800, 0.03, 0.035 * v, delay + 0.05); }
  else if (id === 'buzz') tone('sawtooth', 90, 160, 0.18, 0.035 * v, delay);
  else if (id === 'crank') tone('square', 240, 180, 0.05, 0.06 * v, delay);
  else if (id === 'boop') tone('sine', 520, 780, 0.08, 0.07 * v, delay);
  else if (id === 'spin') tone('sawtooth', 80, 240, 0.22, 0.035 * v, delay);
  else if (id === 'pump') noise(0.05, 1800, 0.1 * v, 'bandpass', delay);
  else if (id === 'tap') tone('square', 420, 300, 0.03, 0.05 * v, delay);
  else if (id === 'whistle') tone('sine', 880, 1320, 0.16, 0.04 * v, delay);
  else if (id === 'pop') tone('triangle', 900, 400, 0.05, 0.06 * v, delay);
  else if (id === 'hum') tone('sine', 220, 260, 0.18, 0.035 * v, delay);
  else if (id === 'slap') { noise(0.04, 900, 0.18 * v, 'bandpass', delay); tone('square', 200, 120, 0.04, 0.07 * v, delay); }
}
const FLAIR_LV = Math.pow(10, 10 / 20); // os detalhes de saque/inspeção saíam ~-46 LUFS, quase inaudíveis
function playCueList(list, dur, v = 1) { if (reducedAnims()) return; const pt = curTrim; curTrim = pt * FLAIR_LV; try { for (const [id, at] of list) flairCue(id, at * dur, v); } finally { curTrim = pt; } }
// giro da minigun: oscilador contínuo; spin 0..1 sobe/desce o tom e o volume (atualizado todo quadro no loop)
const mgWhirr = { o: null, o2: null, f: null, g: null, last: '', set(spin, firing) {
  if (!actx || (!this.g && !spin)) return; const key = spin.toFixed(2) + (firing ? 1 : 0); if (key === this.last) return; this.last = key;
  if (!this.g) { this.o = actx.createOscillator(); this.o.type = 'sawtooth'; this.o2 = actx.createOscillator(); this.o2.type = 'triangle'; this.f = actx.createBiquadFilter(); this.f.type = 'bandpass'; this.f.Q.value = 1.2; this.g = actx.createGain(); this.g.gain.value = 0; this.o.connect(this.f); this.o2.connect(this.f); this.f.connect(this.g); this.g.connect(master); this.o.start(); this.o2.start(); }
  const t = actx.currentTime, hz = 70 + 270 * spin + (firing ? 30 : 0);
  this.o.frequency.setTargetAtTime(hz, t, 0.05); this.o2.frequency.setTargetAtTime(hz * 2.01, t, 0.05); this.f.frequency.setTargetAtTime(400 + 1400 * spin, t, 0.05); this.g.gain.setTargetAtTime(0.07 * spin, t, 0.06);
} };
const distVol = (p) => clamp(1 - p.distanceTo(player.pos) / 60, 0.05, 1);
function updateFootsteps(dt) {
  if (!player) return;
  const ear = player.alive ? player.pos : camera.position; // vivo: distância entre os corpos; morto: de onde a câmera está
  for (const e of entities) {
    if (motoView && motoView.list.some((m) => m.alive && m.rider === e.id)) { e.stepAcc = 0; continue; }
    if (!takeFootstep(e, dt)) continue;
    if (!online) noteFootstep(entities, e, gameTime, (b, w) => !friends(b, w));
    const self = e === player;
    const vol = footstepVolume(self ? 0 : e.pos.distanceTo(ear));
    if (vol < 0.02) continue;
    let pan = 0;
    if (!self) {
      const dx = e.pos.x - camera.position.x, dz = e.pos.z - camera.position.z;
      pan = clamp(Math.sin(Math.atan2(dx, dz) - camera.rotation.y), -1, 1) * 0.8;
    }
    if (self) sfx.step(vol, pan); else at3(e.pos, () => sfx.step(vol, pan));
  }
}
const sniperSfx = createSniperSfx();
const invasionSfx = createInvasionSfx();
// Pan simples pro tiro de outra pessoa: o jogo não usa Panner 3D, só volume. As snipers ganham lado também.
function stereoPan(pos) {
  if (!player || !pos) return 0;
  const dx = pos.x - player.pos.x, dz = pos.z - player.pos.z;
  const ang = Math.atan2(dx, dz) - player.yaw;
  return clamp(Math.sin(ang), -1, 1) * 0.8;
}
// Ferrolho no tempo da animação (o arquivo já começa com a mão indo no ferrolho). Outras armas continuam no clique antigo.
function playSniperBolt(w, v, dist, pan) {
  if (w && sniperSfx.handles(w.key) && sniperSfx.bolt(w.key, v, dist, pan, emitterOut())) return;
  sfx.bolt(v, 0.3);
}
const nadeEarVol = (p, range = 50) => (player ? clamp(1 - p.distanceTo(player.pos) / range, 0, 1) : 1); // vozes do copo: caem com a distância e somem além de `range` m (banana 50, granada 60)
const saberSfx = createSaberSfx();
// Reverência 谢谢 (gesto do nível 30 do Passe): musiquinha + balão em cima da cabeça, pra quem faz e pra quem está vendo.
const xiexieSfx = createXiexieSfx();
const xiexieBubbles = new Set();
function xiexieShow(e, t, base) { // e = entidade (ou o próprio jogador), t = segundos do gesto
  if (!e.xiexieBubble) { e.xiexieBubble = makeXiexieBubble(); scene.add(e.xiexieBubble); }
  poseXiexieBubble(e.xiexieBubble, t, base, XIEXIE_TIME); e.xiexieBubble.userData.seenAt = gameTime; xiexieBubbles.add(e.xiexieBubble);
}
function xiexieSweep() { // balão de quem parou, saiu da sala ou morreu some sozinho
  for (const b of xiexieBubbles) if (gameTime - (b.userData.seenAt || 0) > 0.15 || state === 'menu') { b.visible = false; xiexieBubbles.delete(b); }
}

// ---------------- Entidades ----------------
let gameTime = 0, state = 'menu', hadLock = false, softPauseOn = false, entities = [], player = null, sens = 1.4, sensAds = 1, revengeName = null;
try {
  const savedSens = localStorage.getItem('docao.sens'); if (savedSens) $('sens').value = savedSens;
  const savedAds = localStorage.getItem('docao.sensAds'); if (savedAds) $('sensAds').value = savedAds;
  sens = parseFloat($('sens').value) || 1.4; sensAds = parseFloat($('sensAds').value) || 1;
} catch (e) { /* sem storage */ }
document.querySelectorAll('[data-nade-voice]').forEach((el) => { // vozes da granada: liga/desliga (localStorage, padrão ligado)
  el.checked = grenadeVoiceEnabled();
  el.addEventListener('change', () => setNadeVoice(el.checked));
});
function setNadeVoice(on) { setGrenadeVoiceEnabled(on); document.querySelectorAll('[data-nade-voice]').forEach((o) => { o.checked = grenadeVoiceEnabled(); }); }
// Animações reduzidas: escolha salva no navegador. Sem escolha, segue o prefers-reduced-motion do sistema.
let reducedAnimUser = null;
try { const v = localStorage.getItem('docao.reducedAnim'); if (v === '0' || v === '1') reducedAnimUser = v === '1'; } catch (e) { /* sem storage */ }
function reducedAnims() {
  if (reducedAnimUser != null) return reducedAnimUser;
  return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function setReducedAnims(on) {
  reducedAnimUser = !!on;
  try { localStorage.setItem('docao.reducedAnim', on ? '1' : '0'); } catch (e) { /* sem storage */ }
  document.body.classList.toggle('reduced-motion', reducedAnims());
  document.querySelectorAll('[data-reduced-anim]').forEach((o) => { o.checked = reducedAnims(); });
}
document.body.classList.toggle('reduced-motion', reducedAnims());
document.querySelectorAll('[data-reduced-anim]').forEach((el) => {
  el.checked = reducedAnims();
  el.addEventListener('change', () => setReducedAnims(el.checked));
});
document.querySelectorAll('[data-gfx-quality]').forEach((el) => {
  el.value = gfxQuality;
  el.addEventListener('change', () => applyGfxQuality(el.value));
});
applyGfxQuality(gfxQuality);
let mode = 'dm', teamScore = [0, 0], zone = null, zoneT = 0; // modo de jogo: 'dm' (mata-mata) | 'dom' (Dominação) | 'explore' (mapa vazio) | 'treino' | 'bomb' (Bomba, protótipo)
let botDiff = 'ceva'; // dificuldade dos bots (shared/bot-difficulty.js); a preferência entra mais abaixo, quando o menu existe
let hideS = null, hideBlindEl = null; // Docão Escondido (shared/hide.js): estado da rodada · tela preta dos Caçadores na preparação
let bombS = null, bombL = null; // Modo Bomba: estado da rodada (shared/bomb.js) e layout do mapa (sites A/B, lados)
const MODE_OK = (m) => (isHide(m) || m === 'dom' || isArmsRace(m) || m === 'bomb' || isComp(m) || m === 'explore' || m === TRAIN.mode || m === PIT.mode || m === INV.mode || isHistoria(m) || m === 'survival' || isX1(m) || m === GF_MODE || isBR(m) || isQuartel(m) ? m : 'dm');
const brOn = () => isBR(mode) && !!online; // Battle Royale (DOC-17): só online (o solo cria uma sala com bots)
let brView = null;
let brPowers = null; // BR: poderes raros dos baús (slot próprio: 1 arma + 1 poder)
let motoView = null; // BR: duas motos no mapa
// skin do paraquedas (BR): escolha guardada no aparelho, igual à dança; paga só vale se estiver na mochila
let selectedChute = 'classico'; try { const c = localStorage.getItem('docao.chute'); if (isChuteId(c)) selectedChute = c; } catch (e) { /* sem storage */ }
const myChute = () => { const it = chuteByItemId(selectedChute); if (!it || it.price === 0) return selectedChute; return getAccount() && getItems().includes(it.item) ? selectedChute : 'classico'; };
const armsMode = () => isArmsRace(mode);
const respawnDelay = () => armsMode() ? ARMS_RACE.respawnTime : RESPAWN_TIME;
let armsWinner = null;
const x1Mode = () => isX1(mode);
const gfMode = () => mode === GF_MODE;
const gfLive = () => gfMode() && GF_LIVE; // flag apagada: o menu existe, a partida não entra no modo
let gfState = null, gfS = null, gfZoneMesh = null;
let gfWatching = false;
const gfSpec = { id: null, step: 0 };
let compWatching = false;
const compSpec = { id: null, step: 0 };
const brSpec = { id: null, step: 0 }; // BR: espectador depois de eliminado (mesma câmera do Competitivo/Gunfight)
let brWatching = false;
let brTagKey = '';
const COMP_SPEC_AFTER = 2.2;
let x1Gun = 0;
let spawnHold = 'primary'; // arma na mão ao nascer: primary | secondary | melee (salva no navegador)
try { spawnHold = normHand(localStorage.getItem('docao.hand')); } catch (e) { /* sem storage */ }
let selectedDance = 'moonwalk';
try { selectedDance = normDance(localStorage.getItem('docao.dance')); } catch (e) { /* sem storage */ }
// dança da loja só vale se estiver na mochila da conta; senão cai no Moonwalk (o servidor só repassa o id: é enfeite)
const myDance = () => { if (!isPaidDance(selectedDance)) return selectedDance; const d = PAID_DANCE_LIST.find((x) => x.id === selectedDance); return d && getAccount() && getItems().includes(d.item) ? selectedDance : 'moonwalk'; };
let matchLimits = { weapons: null, powers: null }; // cópia dos limites no instante em que a partida solo começa
let rulesLive = false;
const hideMode = () => isHide(mode);
const teamMode = () => mode === 'dom' || armsMode() || mode === 'bomb' || compOn() || hideMode(); // modos com times
const compOn = () => isComp(mode);
const eloMatch = () => compOn() || !!(online && online.cfg && online.cfg.elo); // killstreak some só quando a partida vale Elo
const plantOn = () => mode === 'bomb' || compOn();
const training = () => isTraining(mode); // Estande do Docão: bots viram alvos
const pitMode = () => mode === PIT.mode;
const exploreMode = () => mode === 'explore';
let matchVariant = ''; // 'survival' quando a sala é Survival mesmo com mode 'inv'
let survLive = false;
const survivalMode = () => isSurvivalMode(mode, { variant: matchVariant }) || survLive;
const survOn = () => survivalMode();
const invMode = () => isInvasion(mode) || survivalMode(); // Invasão 🎃, e o Survival que usa as mesmas waves
let surv = null, doorGroups = new Map(), nightLights = [];
const nightAmb = createNightAmbience();
let inv = null, invNet = null; // offline: InvasionCore local · online: estado lido do snapshot (parseState)
const invGfx = { hal: null, fog: null, crosses: new Map(), drops: new Map(), projs: new Map(), rings: [], cones: new Map(), inv: [], sel: 0 };
let invZid = 1000, invMusic = null; // trilha de terror procedural (invasion-music.js)
function invMusicOn(on) {
  try {
    if (on) { if (!actx) initAudio(); if (!actx || !master) return; if (!invMusic) invMusic = createInvMusic(actx, musicIn || master); /* barramento Música */ invMusic.start(); noteAudio('music', 'osc'); }
    else if (invMusic) invMusic.stop();
  } catch (e) { /* trilha falha não cala o jogo */ }
}
const friends = (a, b) => (invMode() ? !!(a && b && a !== b && !a.zt === !b.zt) : brDuoOn() ? !!(a && b && a !== b && brView.sameSquad(a.netId, b.netId)) : (teamMode() || gfLive()) && a && b && a !== b && a.team === b.team && a.team >= 0);
function chuteByItemId(id) { return chuteByItem(['p0','p1','p2','p3','p4','p5','p6','p7','p8'][chuteIndex(id)]) || null; }
function setChute(id) { if (!isChuteId(id)) return; selectedChute = id; try { localStorage.setItem('docao.chute', id); } catch (e) { /* sem storage */ } if (brView) brView.myChute = chuteIndex(myChute()); if (online && online.net) online.net.send({ t: 'prof', chute: myChute() }); }
document.addEventListener('docao-chute-pick', (e) => setChute(e.detail));
const brDuoOn = () => brOn() && !!brView && !!brView.duo; // Battle Royale em duplas: parceiro não leva tiro, aparece no HUD/minimapa e pode levantar quem caiu
let online = null; // modo online: { net, code, myId, hostId, ents: Map(id → entidade), evq, ... } (ver seção Online)
let ads = 0; // 0 = normal, 1 = mirando (zoom)
// ---- controle (gamepad.js): estados somados aos do teclado/mouse, nunca no lugar deles ----
const padMove = { x: 0, y: 0 }; // analógico esquerdo já com zona morta e curva (x direita+, y baixo+)
const padHold = { jump: false, crouch: false, nade: false, use: false, revive: false, lb: false };
let padScore = false;
const padPhys = { 0: false, 2: false }; // botões físicos do mouse segurados (pra soltar o gatilho sem soltar o clique do mouse)
const keys = {}; let mouseDown = false, firedThisPress = false, lookInputSeq = 0, utilArm = null;

function makeEntity(name, isPlayer, skinId, tag = '#ffffff') {
  const skin = getSkin(skinId);
  const e = { name, isPlayer, skinId: skin.id, float: !!skin.float, floatPh: Math.random() * 6, nextWisp: 0, shirt: (skin.shirt && skin.shirt.color) || '#d8261c', tag, pos: new V3(), vel: new V3(), yaw: 0, pitch: 0, crouch: 0, onGround: false, hp: 100, alive: true,
    kills: 0, deaths: 0, invulnUntil: 0, weapon: 0, primary: 0, nextPrimary: 0, mag: WEAPONS.map(() => 0), reserve: WEAPONS.map(() => 0), reloadEnd: 0, nextFire: 0, switchEnd: 0, actionEnd: 0,
    respawnAt: 0, deathAt: 0, fxDeath: 0, lastAttacker: null, flashUntil: 0, nades: 0, smokeNades: 0, stunNades: 0, stunUntil: 0, charging: false, chargeStart: 0, nextNade: 0, gunKills: WEAPONS.map(() => 0), fun: emptyFun(),
    shieldHp: 0, shieldBroken: false, shieldBlocked: 0, shieldMedal: false, shieldDashAt: -99, shieldDashUntil: 0 };
    e.nextPrimary = isPlayer ? selectedPrimary : pickBotPrimary();
  e.nextSecondary = isPlayer ? selectedSecondary : PISTOL;
  e.nextMelee = isPlayer ? selectedMelee : KNIFE;
  if (!isPlayer) {
    e.model = makeDocao(skin); scene.add(e.model.group);
    colorSabers(e.model.guns, saberColor);
    e.tagSprite = nameSprite(name, tag); e.model.group.add(e.tagSprite);
    e.bubble = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 14), new THREE.MeshBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.25, depthWrite: false }));
    e.bubble.position.y = 1.0; e.model.group.add(e.bubble);
    Object.assign(e, { bot: true, think: 0, target: null, aim: 0, strafeDir: 1, strafeT: 0, wp: null, stuck: 0, lastSeen: null, lastSeenAt: -99, walk: 0 });
    applyBotDiff(e, botDiff);
  }
  resetArmsRace(e);
  return e;
}

function equipArmsLocal(e) {
  equipArmsRace(e); resetDrums(e); e.handAt = [-9, -9];
  setWeapon(e, e.primary);
  if (e.isPlayer) { resetAds(); stopInspect(true); }
}

// X1: os dois ficam só com essa arma, pente cheio. Quem está morto recebe no próximo respawn.
function equipX1Local(e, w) {
  x1Gun = w;
  e.primary = e.nextPrimary = w; e.slots = [w]; e.kit = {}; e.knifeMode = false;
  const W = e.isPlayer ? gunOf(e, w) : WEAPONS[w];
  e.mag[w] = W.mag; e.reserve[w] = WEAPONS[w].reserve;
  if (WEAPONS[w].akimbo) resetDrums(e);
  e.reloadEnd = 0; e.nades = 0; e.smokeNades = 0; e.stunNades = 0;
  e.mgSpin = 0; e.mgHeat = 0; e.mgHot = false; e.mgWant = false; e.mgFiring = false;
  setWeapon(e, w);
}
function x1WeaponOk(i) { const list = (typeof activeWeapons === 'function' && activeWeapons()) || (!online ? limitsFor(X1.mode).weapons : null); return !list || list.includes(i); }
function rollX1AndTell() {
  x1Gun = rollX1Weapon(x1Gun, x1WeaponOk);
  for (const e of entities) if (e.alive) equipX1Local(e, x1Gun);
  flashMsg(`Nova arma: ${WEAPONS[x1Gun].short}`);
}
// spawn equilibrado: longe dos vivos e, se possível, fora da linha de visão deles
function gfSpawnPoint(e) {
  if (!gfLive() || !gfS || !currentMap || !currentMap.gf || (e.team !== 0 && e.team !== 1)) return null;
  const swapped = sideForRound(gfS.round || 1) === 1;
  const phys = spawnSide(gfS.round || 1, e.team);
  const pts = gfSpawns(currentMap, e.team, swapped);
  if (!pts.length || (phys !== 0 && phys !== 1)) return null;
  const mates = entities.filter((o) => o.team === e.team).sort((a, b) => (a.id | 0) - (b.id | 0));
  const p = pts[Math.max(0, mates.indexOf(e)) % pts.length];
  e.gfYaw = p.yaw;
  return new V3(p.x, groundAt(p.x, p.z, (p.y || 0) + 0.3), p.z);
}
function pickSpawn(e) {
  const gfs = gfSpawnPoint(e); if (gfs) return gfs;
  if (x1Mode()) {
    const side = e.x1Side === 1 ? 1 : 0;
    const list = SPAWNS.filter((s) => x1SpawnSide(s) === side);
    const pool = list.length ? list : SPAWNS;
    return pool[(Math.random() * pool.length) | 0];
  }
  if (invMode() && e.isPlayer && e.reviveExact && e.reviveAt) { const at = e.reviveAt; e.reviveExact = false; e.reviveAt = null; return new V3(at.x, groundAt(at.x, at.z, (at.y || 0) + 0.3), at.z); } // cruz: levanta onde caiu
  if (invMode() && inv && e.isPlayer) { const near = e.reviveAt || null; e.reviveAt = null; const q = e.spawnedOnce ? inv.spawnPoint(e, near) : null; e.spawnedOnce = true; if (q) return new V3(q.x, q.y, q.z); } // Invasão: renasce perto de um aliado, dentro da área segura
  const list = spawnList(bombS, bombL, e.team, SPAWNS); // Bomba: spawn do lado do time
  let best = list[0], bd = -Infinity;
  for (const s of list) {
    let md = 1e9, seen = false; const eye = new V3(s.x, s.y + 1.5, s.z);
    for (const o of entities) {
      if (o === e || !o.alive) continue;
      if (friends(o, e)) { if (bombS && o.pos.distanceTo(s) < 2.5) md = Math.min(md, -40); continue; } // Bomba: não nasce em cima do colega
      const d = o.pos.distanceTo(s); md = Math.min(md, d);
      if (!seen && d < 60 && losClear(eye, center(o, 1.5))) seen = true;
    }
    const score = Math.min(md, 40) + Math.random() * 6 - (seen ? 30 : 0); if (score > bd) { bd = score; best = s; }
  }
  return best;
}
function gunOf(e, idx) {
  const base = WEAPONS[idx] || WEAPONS[0];
  let kit = base;
  if (e && e.isPlayer) {
    const raw = e.kit && Object.prototype.hasOwnProperty.call(e.kit, base.key) ? e.kit[base.key] : undefined;
    kit = resolveWeapon(idx, raw === undefined ? defaultKit(idx) : raw) || base;
  }
  if (survOn() && e && e.pap) return withPap(kit, e.pap[idx] | 0);
  return kit;
}
function respawn(e) {
  clearCheats(e);
  const storyHp = isHistoria(mode) ? passHp(passLv(e, 'porcao')) : 100;
  if (storyHp > 100) e.hpCap = storyHp;
  e.pos.copy(pickSpawn(e)); e.vel.set(0, 0, 0); e.crouch = 0; e.hp = storyHp > 100 ? storyHp : 100; e.alive = true; e.invulnUntil = e.spawnLock = gameTime + INVULN; resetRegen(e);
  if (isHistoria(mode)) { const porta = portaTime(e); if (porta > 0) { e.hImmuneUntil = gameTime + porta; if (!online) historiaRing(e.pos, '#ffe7c2', 1.6); } }
  if (e.isPlayer) keys.Space = false;
  if (!compOn()) {
  if (!e.isPlayer && !e.dummy && botWantsShield(e.id) && weaponAllowed(TAMPA)) e.nextPrimary = TAMPA; // o mesmo bot nasce com a Tampa do Tacho
  else if (!e.isPlayer && (Math.random() < 0.3 || !weaponAllowed(e.nextPrimary))) e.nextPrimary = pickBotPrimary(); // bots às vezes trocam de primária, e nunca ficam com arma banida na sala
  e.primary = e.nextPrimary; e.secondary = e.nextSecondary ?? PISTOL; e.melee = e.nextMelee ?? KNIFE;
  e.slots = [e.primary, e.secondary, e.melee];
  } else if (!e.slots || e.slots.length < 3) e.slots = [PISTOL, PISTOL, KNIFE];
  if (compOn()) { e.primary = e.nextPrimary = e.slots[0]; e.secondary = e.nextSecondary = e.slots[1]; e.melee = e.nextMelee = e.slots[2]; }
  e.knifeMode = false; e.prevWeapon = e.primary; resetShield(e); // vida da tampa volta; o dano segurado na partida fica
  if (!compOn() && e.isPlayer && survOn()) {
    e.down = false; e.downFinal = false; e.revP = 0; e.revBy = 0; e.downMag = 0;
    if (!e.loadSnap) { e.mag = WEAPONS.map((w) => w.mag); e.reserve = WEAPONS.map((w) => w.reserve); applySurvivalLoadout(e); }
  } else if (!compOn() && e.isPlayer) {
    const pack = kitsNow();
    e.primary = pack.load.primary; e.secondary = pack.load.secondary; e.melee = pack.load.melee;
    e.slots = [e.primary, e.secondary, e.melee]; e.kit = pack.kits; spawnedClass = classIndex;
  }
  if (!(e.isPlayer && survOn())) { e.mag = WEAPONS.map((w) => w.mag); e.reserve = WEAPONS.map((w) => w.reserve); }
  if (!(e.isPlayer && survOn() && e.loadSnap)) resetDrums(e); e.handAt = [-9, -9];
  if (e.isPlayer && !survOn()) for (const i of e.slots) e.mag[i] = gunOf(e, i).mag;
  e.reloadEnd = 0; e.switchEnd = 0; e.actionEnd = 0; e.burstLeft = 0; e.nades = compOn() ? (e.nades | 0) : NADE.spawnWith; e.smokeNades = compOn() ? (e.smokeNades | 0) : (clientPower('smoke') ? 1 : 0); e.flashNades = compOn() ? (e.flashNades | 0) : 0; e.stunNades = compOn() ? 0 : (clientPower('stun') ? SHOCK.spawnWith : 0); e.lastShockT = -99; e.stunUntil = 0; e.flashUntil = 0; e.charging = false;
  e.mgSpin = 0; e.mgHeat = 0; e.mgHot = false; e.mgWant = false; e.mgFiring = false; // minigun: renasce fria e parada
  if (armsMode()) equipArmsLocal(e);
  else if (x1Mode()) equipX1Local(e, x1Gun);
  else if (gfLive() && gfS) {
    equipGunfight(e, gfS.classId); e.hp = GF.HP; e.respawnAt = Infinity; setWeapon(e, e.slots[0]);
  }
  else if (hideS && e.hider) { e.slots = [KNIFE]; e.primary = e.secondary = e.melee = KNIFE; e.nades = e.smokeNades = e.stunNades = 0; setWeapon(e, KNIFE); }
  else if (e.isPlayer && survOn() && e.loadSnap) { restoreLoadout(e, e.loadSnap); setWeapon(e, e.weapon); }
  else if (compOn()) setWeapon(e, e.slots.includes(e.weapon) ? e.weapon : e.slots[0]);
  else {
    const hand = !e.isPlayer ? e.primary : spawnHold === 'melee' ? e.melee : spawnHold === 'secondary' ? e.secondary : e.primary;
    setWeapon(e, e.slots.includes(hand) ? hand : e.primary);
  }
  e.yaw = gfLive() && e.gfYaw != null ? e.gfYaw + (e.isPlayer ? Math.PI : 0) : Math.atan2(-e.pos.x, -e.pos.z) + Math.PI; e.bonk = false; // câmera = modelo + π. Gunfight olha a zona; os outros, o centro
  if (e.model) { e.model.group.visible = true; e.model.group.scale.set(1, 1, 1); e.target = null; e.wp = null; e.path = null; e.yaw = gfLive() && e.gfYaw != null ? e.gfYaw : Math.atan2(-e.pos.x, -e.pos.z); }
  else { e.pitch = 0; e.flinch = null; eggSplatUntil = 0; $('stamp').classList.remove('show'); onPlayerRespawn(); }
  if (hideS && e.hider && !e.isPlayer) hidePlaceBot(e);
  if (e.dummy) { e.invulnUntil = gameTime; e.slots = [0, PISTOL, KNIFE]; placeDummy(e); setWeapon(e, PISTOL); }
}
// Treino: posição do alvo (parado ou no trilho), sempre de frente pra linha de tiro
function placeDummy(b) {
  const d = b.dummy, x = dummyX(d, gameTime), px = b.pos.x;
  b.pos.set(x, groundAt(x, d.z, (d.y || 0) + 0.3), d.z); b.yaw = d.yaw || 0; b.onGround = true;
  b.vel.set(0, 0, 0); b.travelV = (x - px);
}

// ---------------- Pickups ----------------
// caixa de munição: enche a reserva da primária e da pistola; a bazuca é escassa (+1 foguete por caixa)
function refillAmmo(e) {
  if (survOn()) return survRefill(e, WEAPONS); // Survival: não encolhe a reserva que a Papada aumentou
  if (invMode()) return invRefillAmmo(e, WEAPONS); // Invasão: mais munição por caixa (mesma regra do servidor)
  let got = false;
  for (const i of e.slots) {
    const w = WEAPONS[i]; if (e.reserve[i] >= w.reserve) continue;
    e.reserve[i] = w.rocket ? Math.min(w.reserve, e.reserve[i] + 1) : w.reserve; got = true;
  }
  return got;
}
// Exploração: a reserva, os copos e a fumaça não acabam, pra dar pra testar sem caçar caixa; o pau de choque volta em 10 s.
// O pente continua finito: a recarga acontece do mesmo jeito.
function refillExplore(e) {
  for (const i of e.slots) {
    const w = WEAPONS[i]; if (!w || w.melee || e.reserve[i] >= w.reserve) continue;
    e.reserve[i] = w.reserve;
  }
  if (e.nades < NADE.max) e.nades = NADE.max;
  if (clientPower('smoke') && (e.smokeNades || 0) < 1) e.smokeNades = 1; else if (!clientPower('smoke')) e.smokeNades = 0;
  shockRefill(e); // pau de choque: volta 1 depois de SHOCK.trainRefill s (não é infinito)
}
function shockRefill(e) { if (!clientPower('stun')) { e.stunNades = 0; return; } if (!(e.stunNades > 0) && gameTime - (e.lastShockT ?? -99) > SHOCK.trainRefill) e.stunNades = 1; }
const pickups = [];
// visual caprichado: caixa de munição com balas e trincos, kit de vida com alça e cruz em relevo (mesmo tamanho e cores)
function makePickupStyled(g, type) {
  const rb = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 2, r);
  if (type === 'health') {
    const b = new THREE.Mesh(rb(0.7, 0.62, 0.5, 0.09), toon(0xff7fa0)); outline(b, 0.025); g.add(b);
    const lid = new THREE.Mesh(rb(0.72, 0.08, 0.52, 0.03), toon(0xe85d84)); lid.position.y = 0.2; g.add(lid);
    const white = toon(0xffffff);
    for (const s of [-1, 1]) for (const [w, h] of [[0.34, 0.11], [0.11, 0.34]]) { const c = new THREE.Mesh(rb(w, h, 0.04, 0.015), white); c.position.set(0, -0.04, s * 0.26); g.add(c); }
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 16, Math.PI), toon(0x5a2a3a)); handle.position.y = 0.31; g.add(handle);
    return;
  }
  const olive = toon(0x6b7a3a), steel = toon(0xb8bec4), brass = toon(0xe0a832), copper = toon(0xc0703a);
  const b = new THREE.Mesh(rb(0.8, 0.46, 0.55, 0.07), olive); b.position.y = -0.02; outline(b, 0.025); g.add(b);
  const st = new THREE.Mesh(rb(0.82, 0.11, 0.57, 0.03), toon(0xf2c94c)); st.position.y = -0.02; g.add(st);
  const lid = new THREE.Mesh(rb(0.84, 0.07, 0.59, 0.025), toon(0x56632d)); lid.position.y = 0.2; g.add(lid);
  for (const sx of [-0.25, 0.25]) { const l = new THREE.Mesh(rb(0.08, 0.12, 0.03, 0.01), steel); l.position.set(sx, 0.13, 0.29); g.add(l); }
  for (let i = 0; i < 3; i++) {
    const cas = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10), brass); cas.position.set(-0.12 + i * 0.12, 0.31, 0); g.add(cas);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 10), copper); tip.position.set(-0.12 + i * 0.12, 0.435, 0); g.add(tip);
  }
}
function makePickup(type, x, z, yHint = 0) {
  const g = new THREE.Group();
  if (mapStyleOn() && type !== 'grenade') makePickupStyled(g, type);
  else if (type === 'health') {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), toon(0xff7fa0)); outline(b, 0.025); g.add(b);
    for (const [w, h] of [[0.5, 0.15], [0.15, 0.5]]) for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), basic(0xffffff)); c.position.z = s * 0.36; g.add(c); const c2 = c.clone(); c2.rotation.y = Math.PI / 2; c2.position.set(s * 0.36, 0, 0); g.add(c2); }
  } else if (type === 'grenade') {
    const cup = makeCup(2.0); cup.position.y = -0.3; cup.rotation.z = 0.25; g.add(cup);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.45, 32), new THREE.MeshBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = -0.62; g.add(glow);
  } else {
    if (!mapStyleOn()) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.55), toon(0x6b7a3a)); outline(b, 0.025); g.add(b);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.12, 0.57), toon(0xf2c94c)); g.add(st);
    }
    // Invasão: facho e anel amarelos pra achar a caixa de longe (só aparecem nesse modo)
    const fxMat = () => new THREE.MeshBasicMaterial({ color: 0xf2c94c, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 8, 6, 1, true), fxMat()); beam.position.y = 4; g.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.68, 28), fxMat()); ring.material.side = THREE.DoubleSide; ring.rotation.x = -Math.PI / 2; ring.position.y = -0.62; g.add(ring);
    beam.visible = ring.visible = false; g.userData.fx = [beam, ring];
  }
  const y = groundAt(x, z, yHint + 0.3); g.position.set(x, y + 0.7, z); scene.add(g);
  pickups.push({ type, mesh: g, pos: new V3(x, y, z), active: true, respawnAt: 0, baseY: y + 0.7 });
}

function updatePickups(dt) {
  for (const p of pickups) {
    if (!p.active) { if (gameTime >= p.respawnAt) { p.active = true; p.mesh.visible = true; } continue; }
    p.mesh.rotation.y += dt * 1.6; p.mesh.position.y = p.baseY + Math.sin(gameTime * 3 + p.pos.x) * 0.12;
    if (p.mesh.userData.fx) { const on = invMode(); for (const f of p.mesh.userData.fx) if (f.visible !== on) f.visible = on; }
    if (online) continue; // online: o servidor decide quem pegou
    for (const e of entities) {
      if (!e.alive || e.zt || !clientPower(p.type)) continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z;
      if (dx * dx + dz * dz > 1.5 || Math.abs(e.pos.y - p.pos.y) > 1.5) continue;
      const hpCap = e.hpCap > 0 ? e.hpCap : 100;
      if (p.type === 'health') { const cursed = !!(inv && e.soul); if (e.hp >= hpCap && !cursed) continue; e.hp = Math.min(hpCap, e.hp + 50); if (cursed) inv.cure(e); }
      else if (p.type === 'grenade') { const sk = clientPower('stun') && (e.stunNades || 0) < SHOCK.max; if (e.nades >= NADE.max && !sk) continue; if (e.nades < NADE.max) e.nades++; if (sk) e.stunNades = (e.stunNades || 0) + 1; } // Copo Bomba também dá +1 pau de choque
      else if (!refillAmmo(e)) continue;
      p.active = false; p.mesh.visible = false; p.respawnAt = gameTime + (p.type === 'grenade' ? NADE.pickupRespawn : invMode() && p.type === 'ammo' ? INV_AMMO.respawn : 15);
      if (e.isPlayer) { sfx.pickup(); const back = p.type === 'health' && e._soulFlash && gameTime - e._soulFlash < 0.4; flashMsg(p.type === 'health' ? (back ? 'A alma voltou · +50 de vida' : '+50 de vida') : p.type === 'grenade' ? `+1 Copo Bomba (${e.nades}/${NADE.max})${clientPower('stun') ? ` · Pau de choque ${e.stunNades || 0}/${SHOCK.max}` : ''}` : e.primary === 3 ? `Munição! +${invMode() ? INV_AMMO.rockets : 1} foguete${invMode() ? 's' : ''} (${e.reserve[3]}/${invMode() ? Math.ceil(WEAPONS[3].reserve * INV_AMMO.reserveMul) : WEAPONS[3].reserve})` : 'Munição cheia!'); }
      break;
    }
  }
}

// Bacon que cura (offline; online quem decide é o servidor, evento 'bc'): +10 de vida pra quem pisar, menos o próprio morto
function baconNear(e, b) { const dx = e.pos.x - b.pos.x, dz = e.pos.z - b.pos.z; return dx * dx + dz * dz <= BACON_ITEM.radius * BACON_ITEM.radius && Math.abs(e.pos.y - b.pos.y) < BACON_ITEM.dy; }
function updateBaconPickups() {
  if (online || x1Mode() || compOn() || gfLive()) return; // X1, Competitivo e Gunfight: o bacon da morte não cura
  for (const b of edibleBacons()) for (const e of entities) {
    const hpCap = e.hpCap > 0 ? e.hpCap : 100;
    const cursed = !!(inv && e.soul);
    if (!e.alive || e.zt || e === b.ent || !baconNear(e, b) || (e.hp >= hpCap && !cursed)) continue;
    e.hp = Math.min(hpCap, e.hp + BACON_ITEM.heal); if (cursed) inv.cure(e); baconEaten(b, e); break;
  }
}
function baconEaten(b, e) { // efeito + som (todo mundo vê); aviso só pra quem comeu
  if (b) { sfx.chomp(e && e.isPlayer ? 1 : distVol(b.pos)); eatBacon(b); }
  if (e && e.isPlayer) flashMsg(e._soulFlash && gameTime - e._soulFlash < 0.4 ? `A alma voltou · +${BACON_ITEM.heal} de vida (bacon!)` : `+${BACON_ITEM.heal} de vida (bacon!)`);
}
function nearBacon(b, maxD) { // bot com pouca vida: bacon dos outros por perto
  let best = null, bd = maxD;
  for (const x of edibleBacons()) { if (x.ent === b || Math.abs(x.pos.y - b.pos.y) >= BACON_ITEM.dy + 0.3) continue; const d = x.pos.distanceTo(b.pos); if (d < bd) { bd = d; best = x; } }
  return best;
}

// ---------------- Efeitos ----------------
const effects = [];
const FLASH = new THREE.Color(0xcc2222);
const tracerMat = new THREE.LineBasicMaterial({ color: 0xfff27a, transparent: true });
function tracer(a, b, beam = false, fx = null) {
  if (beam) { // rastro grosso do sniper
    const len = a.distanceTo(b); const geo = new THREE.CylinderGeometry(0.018, 0.03, len, 6, 1, true);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: fx ? fx.tracer : 0xfff6c0, transparent: true, depthWrite: false }));
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize());
    scene.add(m); effects.push({ obj: m, t: 0, life: 0.4, kind: 'beam' }); return;
  }
  const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
  const l = new THREE.Line(geo, tracerMat.clone()); if (fx) l.material.color.setHex(fx.tracer); scene.add(l); effects.push({ obj: l, t: 0, life: 0.07, kind: 'line' });
}

// ---------- Skins de Natal: efeitos no tiro e na recarga ----------
const natalGeos = {};
function natalGeo(shape) {
  if (natalGeos[shape]) return natalGeos[shape];
  let g;
  if (shape === 'star') {
    const sh = new THREE.Shape();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.012 : 0.034; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }
    sh.closePath(); g = new THREE.ShapeGeometry(sh);
  } else if (shape === 'ember' || shape === 'dot') g = new THREE.SphereGeometry(shape === 'dot' ? 0.014 : 0.017, 6, 5);
  else g = new THREE.OctahedronGeometry(0.02, 0);
  natalGeos[shape] = g; return g;
}
function natalFxFor(e, wIdx) {
  const w = WEAPONS[wIdx]; if (!e || !w) return null;
  let id = '';
  if (w.key === 'sniper') id = e.sniper || (e === player && getAccount() ? getAccount().sniper || '' : '');
  else if (GUN_EQUIP_KEYS.includes(w.key)) id = (e.guns && e.guns[w.key]) || (e === player && getAccount() && getAccount().guns ? getAccount().guns[w.key] || '' : '');
  return natalFx(id);
}
let natalLive = 0;
function natalParticle(fx, pos, vel, life, scale, shape) {
  if (natalLive > 160) return;
  const color = fx.colors[Math.floor(Math.random() * fx.colors.length)];
  const m = new THREE.Mesh(natalGeo(shape || fx.shape), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.userData.keepGeo = true; m.position.copy(pos); m.scale.setScalar(scale);
  scene.add(m); natalLive++;
  particles.push({ mesh: m, vel, life, t: 0, kind: 'natal', s0: scale, spin: new V3(rand(-8, 8), rand(-8, 8), rand(-8, 8)), drift: Math.random() * 6.28 });
}
function natalShotFx(fx, muzzle, dir, mine) {
  const n = mine ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const v = dir.clone().multiplyScalar(rand(1.2, 2.6)).add(new V3(rand(-0.9, 0.9), rand(-0.2, 1.0), rand(-0.9, 0.9)));
    natalParticle(fx, muzzle, v, rand(0.35, 0.6), mine ? 1 : 0.85);
  }
}
function natalReloadPos(e) {
  if (e === player && fp && fp.root && fp.root.visible) return camera.localToWorld(new V3(0.16, -0.2, -0.7));
  return e.pos.clone().add(new V3(Math.sin(e.yaw || 0) * 0.6, 1.05, Math.cos(e.yaw || 0) * 0.6));
}
let natalBellAt = -99;
function natalBell(v) {
  if (!audioRunning() || gameTime - natalBellAt < 0.35) return;
  natalBellAt = gameTime;
  tone('sine', 2093, 1975, 0.55, 0.045 * v);
  tone('sine', 3136, 3000, 0.35, 0.018 * v, 0.02);
}
function natalReloadFx(e, done) {
  if (!e || !e.pos) return;
  const fx = natalFxFor(e, e.weapon); if (!fx) return;
  const at = natalReloadPos(e), mine = e === player;
  const n = done ? (mine ? 14 : 9) : (mine ? 8 : 5);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = rand(0.5, done ? 1.8 : 1.2);
    const v = new V3(Math.cos(a) * sp, rand(done ? 0.8 : 0.4, done ? 2.2 : 1.5), Math.sin(a) * sp);
    natalParticle(fx, at.clone().add(new V3(rand(-0.08, 0.08), rand(-0.05, 0.08), rand(-0.08, 0.08))), v, rand(0.8, done ? 1.4 : 1.1), rand(0.9, 1.5), done && i % 3 === 0 ? 'star' : undefined);
  }
  if (mine && fp && fp.flash) { fp.flash.material.color.setHex(fx.flash); fp.flashT = Math.max(fp.flashT || 0, done ? 0.16 : 0.1); } // pulso de brilho natalino na ponta da arma
  if (mine || (player && e.pos.distanceTo(player.pos) < 18)) natalBell(mine ? 1 : 0.5);
}

// ---------- Escopeta Semi · Biscoito de Gengibre: recarga "comer e desembalar" (só visual/sonoro em 1ª pessoa) ----------
const COOKIE_SKIN = 'a51';
const cookieRl = { active: false, key: 0, bites: 0, torn: false, slid: false, pack: null, crumbs: [], base: 1, gunScale: 1 };
function cookieReloadSkin(p) {
  const w = p && WEAPONS[p.weapon]; if (!w || w.key !== 'semi') return false;
  const id = (p.guns && p.guns.semi) || (getAccount() && getAccount().guns ? getAccount().guns.semi || '' : '');
  return id === COOKIE_SKIN;
}
function makeCookiePack() { // pacotinho natalino de biscoito: vermelho, faixa dourada, etiqueta creme com zigue-zague de glacê
  const g = new THREE.Group(), M = (c) => new THREE.MeshBasicMaterial({ color: c });
  const add = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  add(new THREE.BoxGeometry(0.32, 0.25, 0.075), M(0xc8202c), 0, 0, 0);
  add(new THREE.BoxGeometry(0.326, 0.028, 0.079), M(0xf2c14e), 0, -0.075, 0); // faixa dourada
  add(new THREE.BoxGeometry(0.326, 0.012, 0.079), M(0x2f9a4a), 0, -0.098, 0); // listrinha verde
  add(new THREE.BoxGeometry(0.19, 0.1, 0.004), M(0xfff4dc), 0, 0.005, 0.039); // etiqueta creme
  for (let k = 0; k < 5; k++) { const z = add(new THREE.BoxGeometry(0.03, 0.007, 0.003), M(0xc8202c), -0.06 + k * 0.03, 0.012 + (k % 2 ? 0.008 : -0.008), 0.042); z.rotation.z = k % 2 ? -0.6 : 0.6; } // zigue-zague
  for (const [x, y, c] of [[-0.12, 0.07, 0x2f9a4a], [0.12, 0.07, 0xf2c14e], [-0.12, -0.04, 0xf2c14e], [0.12, -0.04, 0x2f9a4a]]) add(new THREE.SphereGeometry(0.009, 6, 5), M(c), x, y, 0.04); // confeitos
  add(new THREE.BoxGeometry(0.05, 0.05, 0.004), M(0x2f9a4a), 0, -0.026, 0.042).rotation.z = Math.PI / 4; // selinho de árvore
  const flapP = new THREE.Group(); flapP.position.set(0, 0.125, -0.0375); g.add(flapP); // aba de cima, abre pra trás ao rasgar
  add(new THREE.BoxGeometry(0.324, 0.045, 0.078), M(0xa8181f), 0, 0.022, 0.0375, flapP);
  add(new THREE.BoxGeometry(0.328, 0.012, 0.08), M(0xf2c14e), 0, 0.004, 0.0375, flapP);
  g.userData.flap = flapP; g.visible = false; fpScene.add(g); return g;
}
const cookieCrumbGeo = new THREE.BoxGeometry(0.011, 0.008, 0.009);
function cookieCrumbs(at, n, spread = 1) { // farelos de biscoito (marrom/caramelo) e glacê branco, na cena da câmera
  const cols = [0xb5713a, 0xc98a4b, 0x8a4f24, 0xfff8ee, 0xfff8ee, 0xe63946];
  for (let i = 0; i < n; i++) {
    let c = cookieRl.crumbs.find((q) => !q.m.visible);
    if (!c) { if (cookieRl.crumbs.length >= 72) return; const m = new THREE.Mesh(cookieCrumbGeo, new THREE.MeshBasicMaterial({ color: 0xb5713a })); fpScene.add(m); c = { m, vel: new V3(), t: 0, life: 1 }; cookieRl.crumbs.push(c); }
    c.m.material.color.setHex(cols[Math.floor(Math.random() * cols.length)]);
    c.m.position.copy(at).add(new V3(rand(-0.04, 0.04), rand(-0.03, 0.03), rand(-0.02, 0.02)));
    c.m.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3)); c.m.scale.setScalar(rand(0.55, 1.05)); c.m.visible = true;
    c.vel.set(rand(-0.75, 0.75) * spread, rand(0.25, 0.95) * spread, rand(-0.45, -0.05) * spread); c.t = 0; c.life = rand(0.35, 0.6);
  }
}
function stepCookieCrumbs(dt) {
  for (const c of cookieRl.crumbs) { if (!c.m.visible) continue; c.t += dt; if (c.t >= c.life) { c.m.visible = false; continue; } c.vel.y -= 4.5 * dt; c.m.position.addScaledVector(c.vel, dt); c.m.rotation.x += 7 * dt; c.m.rotation.z += 5 * dt; }
}
function cookieBiteSfx() { // mordida crocante: estalos curtos de ruído agudo + "crac" grave
  if (!audioRunning()) return;
  noise(0.035, 2600, 0.34, 'highpass'); tone('triangle', 420, 160, 0.05, 0.12);
  noise(0.03, 3400, 0.26, 'bandpass', 0.035); noise(0.025, 2100, 0.22, 'highpass', 0.065); tone('square', 900, 500, 0.025, 0.05, 0.04);
}
function cookieTearSfx() { // rasgar/desembalar: ruído filtrado em chiados rápidos
  if (!audioRunning()) return;
  for (let i = 0; i < 6; i++) noise(0.035, 3800 - i * 300, 0.2 - i * 0.015, i % 2 ? 'bandpass' : 'highpass', i * 0.035);
  noise(0.12, 1500, 0.12, 'bandpass', 0.2);
}
function cookieSlideSfx() { if (!audioRunning()) return; noise(0.16, 1100, 0.14, 'bandpass'); tone('sine', 300, 520, 0.12, 0.05, 0.06); }
function cookieReloadReset() { // devolve a arma ao normal e esconde o pacote (troca de arma, morte, pausa, menu, fim da recarga)
  if (cookieRl.pack) cookieRl.pack.visible = false;
  if (!cookieRl.active) return;
  cookieRl.active = false;
  fp.root.scale.setScalar(cookieRl.base || 1);
  const g = fp.guns[SEMI]; if (g) g.scale.setScalar(cookieRl.gunScale || 1);
  cookieReloadHands(true);
}
function cookieReloadHands(show) { // durante a recarga de biscoito as mãos saem de cena pra arma/pacote ficarem à vista; a pose normal devolve depois
  const a = fp.fpRef && fp.fpRef.arms; if (a && !show) a.visible = false;
  if (fp.pumpHand && !show) fp.pumpHand.visible = false;
}
function cookieReloadStep(dt) {
  const p = player, root = fp.root;
  stepCookieCrumbs(dt);
  const live = !!(p && p.alive && state === 'playing' && !emote.on && p.reloadEnd > gameTime && cookieReloadSkin(p) && !reducedAnims());
  if (!live) { cookieReloadReset(); return; }
  const w = WEAPONS[p.weapon], key = p.reloadStartT || 0;
  if (!cookieRl.active || cookieRl.key !== key) {
    if (cookieRl.active) cookieReloadReset();
    cookieRl.active = true; cookieRl.key = key; cookieRl.bites = 0; cookieRl.torn = false; cookieRl.slid = false;
    cookieRl.base = root.scale.x || 1; cookieRl.gunScale = (fp.guns[SEMI] && fp.guns[SEMI].scale.x) || 1;
    if (!cookieRl.pack) cookieRl.pack = makeCookiePack();
  }
  cookieReloadHands(false);
  const k = clamp(1 - (p.reloadEnd - gameTime) / (w.reload || 1.4), 0, 1);
  const np = root.position.clone(), nr = root.rotation.clone(), pack = cookieRl.pack;
  const mouth = new V3(0.0, -0.14, -0.38); // perto da "boca", no centro-baixo da tela (bem visível)
  const biteAt = [0.13, 0.25, 0.37];
  if (k < 0.48) { // Fase 1: leva a arma até a boca, deitada de lado como uma bolacha grande, e dá 3 mordidas
    pack.visible = false;
    const a = sstep(0, 0.11, k);
    root.position.lerp(mouth, a);
    root.rotation.x += (0.2 - root.rotation.x) * a; root.rotation.y += (1.3 - root.rotation.y) * a; root.rotation.z += (1.35 - root.rotation.z) * a; // de lado, mostrando a lateral pintada de biscoito
    let eaten = 0, pulse = 0;
    biteAt.forEach((b, i) => {
      if (k >= b) eaten++;
      const d = k - b; if (d >= 0 && d < 0.05) pulse = Math.max(pulse, Math.sin((d / 0.05) * Math.PI));
      if (k >= b && cookieRl.bites === i) { cookieRl.bites = i + 1; cookieBiteSfx(); cookieCrumbs(root.position.clone().add(new V3(0.0, 0.02, -0.04)), 12, 1.0); }
    });
    const steps = [1, 0.72, 0.45, 0.22], sc = steps[eaten] * (1 - pulse * 0.1);
    root.scale.setScalar(cookieRl.base * sc);
    root.position.z += pulse * 0.09; root.position.y += pulse * 0.045; root.rotation.z -= pulse * 0.3; root.rotation.x -= pulse * 0.12; // tranco da mordida: vai e volta na direção da câmera/boca
    if (k > 0.43) root.scale.setScalar(cookieRl.base * 0.22 * (1 - sstep(0.43, 0.48, k)) + 0.0001); // o restinho some
    if (k >= 0.455) root.scale.setScalar(0.0001);
  } else { // Fase 2: o pacote sobe, é rasgado e a arma nova sai de dentro dele
    const rise = sstep(0.48, 0.60, k), fall = sstep(0.84, 0.98, k);
    pack.visible = k < 0.985;
    pack.scale.setScalar(1.2);
    pack.position.set(0.03, -0.72 + rise * 0.55 - fall * 0.7, -0.52); // no alto (-0.17) a etiqueta, os confeitos e a árvore ficam inteiros na tela
    pack.rotation.set(-0.06 + Math.sin(k * 30) * 0.02 * (1 - fall), 0.1, -0.05 + fall * 0.5);
    pack.userData.flap.rotation.x = -sstep(0.58, 0.66, k) * 2.2;
    if (k >= 0.585 && !cookieRl.torn) { cookieRl.torn = true; cookieTearSfx(); cookieCrumbs(pack.position.clone().add(new V3(0, 0.15, -0.02)), 12, 0.95); }
    const out = sstep(0.64, 0.9, k), settle = sstep(0.88, 0.985, k);
    if (k >= 0.64 && !cookieRl.slid) { cookieRl.slid = true; cookieSlideSfx(); }
    const fromPack = pack.position.clone().add(new V3(0.1, 0.0 + out * 0.14, 0.06));
    const mid = new V3(fromPack.x + (np.x - fromPack.x) * settle, fromPack.y + (np.y - fromPack.y) * settle, fromPack.z + (np.z - fromPack.z) * settle);
    root.position.copy(mid);
    const tiltIn = (1 - settle);
    root.rotation.set(nr.x + 0.2 * tiltIn, nr.y - 0.15 * tiltIn, nr.z + 1.1 * tiltIn); // sai deitada, mostrando a pintura
    root.scale.setScalar(cookieRl.base * (k < 0.63 ? 0.0001 : 0.8 + 0.2 * settle));
    if (k >= 0.985) { root.position.copy(np); root.rotation.copy(nr); root.scale.setScalar(cookieRl.base); pack.visible = false; }
  }
}
const puffGeo = new THREE.SphereGeometry(0.12, 8, 6);
// furo de bala na parede (entrada e saída quando atravessa) + faísca na saída
const holeGeo = new THREE.CircleGeometry(0.07, 10), holes = [];
function bulletHole(h, spark = true) {
  const n = new V3(h.n.x, h.n.y, h.n.z), m = new THREE.Mesh(holeGeo, new THREE.MeshBasicMaterial({ color: 0x24160c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(h.p.x, h.p.y, h.p.z).addScaledVector(n, 0.012); m.quaternion.setFromUnitVectors(new V3(0, 0, 1), n); scene.add(m);
  effects.push({ obj: m, t: 0, life: 8, kind: 'hole' }); holes.push(m); while (holes.length > 48) { const o = holes.shift(); const f = effects.find((x) => x.obj === o); if (f) f.t = f.life; }
  if (!h.out || !spark) return;
  puff(m.position, 0xffd27a);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true })); s.scale.setScalar(0.25); s.position.copy(m.position); scene.add(s); particles.push({ mesh: s, vel: n.clone().multiplyScalar(rand(2, 4)).add(new V3(rand(-1.5, 1.5), rand(0, 2), rand(-1.5, 1.5))), life: 0.35, t: 0, kind: 'drop' }); }
}
function puff(p, color = 0xffffff) {
  const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color, transparent: true })); m.position.copy(p); scene.add(m);
  effects.push({ obj: m, t: 0, life: 0.3, kind: 'puff' });
}
function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const f = effects[i]; f.t += dt; const k = f.t / f.life;
    f.obj.material.opacity = f.kind === 'hole' ? Math.min(1, (1 - k) * 8) : 1 - k; if (f.kind === 'beam') f.obj.scale.set(1 + k * 2, 1, 1 + k * 2); if (f.kind === 'puff') f.obj.scale.setScalar(1 + k * 2);
    if (k >= 1) { scene.remove(f.obj); f.obj.material.dispose(); if (f.kind === 'line' || f.kind === 'beam') f.obj.geometry.dispose(); if (f.kind === 'hole') { const j = holes.indexOf(f.obj); if (j >= 0) holes.splice(j, 1); } effects.splice(i, 1); }
  }
}
// flecha e virote: o dano continua no tiro normal; isto só mostra o projétil indo até a parede
const shafts = [];
function launchShaft(from, dir, speed) {
  const d = dir.clone().normalize();
  const wh = wallDistance(from, d, 42);
  const mesh = makeFlightShaft();
  mesh.position.copy(from);
  mesh.lookAt(from.clone().add(d));
  scene.add(mesh);
  shafts.push({ mesh, pos: from.clone(), dir: d, speed, dist: 0, max: wh ? Math.max(0.4, wh.distance - 0.15) : 42 });
}
function updateShafts(dt) {
  for (let i = shafts.length - 1; i >= 0; i--) {
    const s = shafts[i];
    const step = s.speed * dt;
    s.dist += step; s.pos.addScaledVector(s.dir, step); s.mesh.position.copy(s.pos);
    if (s.dist >= s.max) { scene.remove(s.mesh); shafts.splice(i, 1); }
  }
}

// ---------------- Morte = BACON (ver bacon.js) ----------------
initBacon(scene, { groundAt, collides: (x, y, z) => collides(x, y, z), pop: (v) => sfx.pop(v), sizzle: (v, d) => sfx.sizzle(v, d) });
const ksCarePackage = createCarePackageSystem({
  scene, groundAt, getMap: () => currentMap, getEntities: () => entities, getPlayer: () => player,
  friends, bankStreak: (id) => bankStreak(id), flashMsg, sfx, getTime: () => gameTime,
  camera, fpScene, getSkin: () => getSkin(), rayWorld: (o, d, far) => PHYS.rayWorld(o, d, far), isActive: () => state === 'playing',
  isThrowing: () => (fp.cupThrowT > 0 ? 1 - fp.cupThrowT / 0.25 : 0),
  playThrowAnim: () => { fp.cupThrowFrom = 0.25; fp.cupThrowT = 0.25; },
  grantSupplyBonus: (p) => { p.hp = Math.max(p.hp, p.hpCap > 0 ? p.hpCap : 100); for (const wi of p.slots) { const w = WEAPONS[wi]; if (w && w.mag) { p.mag[wi] = w.mag; p.reserve[wi] = w.reserve; } } },
});
const ksJuggernaut = createJuggernautSystem({
  getPlayer: () => player, getTime: () => gameTime, flashMsg, sfx,
  equipHeavyWeapon: (p) => { p.slots[0] = MINIGUN; p.mag[MINIGUN] = WEAPONS[MINIGUN].mag; p.reserve[MINIGUN] = WEAPONS[MINIGUN].reserve; p.mgSpin = 0; p.mgHeat = 0; p.mgHot = false; p.mgWant = false; if (p.weapon !== MINIGUN) switchWeapon(p, MINIGUN); else setWeapon(p, MINIGUN); },
  restoreWeapon: (p, slot0, prevW) => { p.slots[0] = slot0; const targetW = p.slots.includes(prevW) ? prevW : slot0; switchWeapon(p, targetW); },
});
const ksDogs = createDogsSystem({
  scene, groundAt, collides: (x, y, z) => collides(x, y, z), los: (a, b) => losClear(new V3(a.x, a.y, a.z), new V3(b.x, b.y, b.z)), getMap: () => currentMap, getEntities: () => entities, getPlayer: () => player,
  friends, flashMsg, sfx, getTime: () => gameTime,
  damageEnemy: (target, dmg, owner) => {
    if (!target || !target.alive || gameTime < target.invulnUntil) return false;
    if (target.hp <= dmg) { target.hp = 0; kill(target, owner, W_NADE, false, false, true, KS_KILL_NAME.dg); return true; }
    damage(target, dmg, owner, W_NADE, false, false, 0, target.pos);
    return !target.alive;
  },
});
const DEATHCAM_HOLD = 1.1; // s de câmera em 3ª pessoa no seu bacon antes dos cartões de arma
let ghost = null; // Docão do jogador local (ele não tem modelo em 1ª pessoa) só pra animação de morte
const deathCamState = { on: false, dist: 0, target: null };
let killcamGuns = false; // B na kill cam: a ficha de armas abre por cima; B ou Esc devolve a visão limpa
const deathSkinFx = createDeathSkinFx(scene, groundAt);
function deathFx(e) { // dispara uma vez por morte (offline: kill(); online: evento 'k' ou snapshot)
  if (e.swallowedAt != null && e.swallowedAt === e.deathAt) { if (e.model) e.model.group.visible = false; e.fxDeath = e.deathAt; return; } // engolido pela Pokébola
  if (e.fxDeath === e.deathAt) return; e.fxDeath = e.deathAt;
  if (gameTime - e.deathAt > 1.0) return; // morte antiga (entrou no meio): sem animação
  e.baconOk = true;
  spawnBacon(e, e.isPlayer ? 'player' : e.remote && !e.bot ? 'remote' : 'bot', e.isPlayer ? 1 : distVol(e.pos));
  if (e.isPlayer) {
    const g = ensureGhost(e.skinId);
    g.model.group.position.copy(e.pos); g.model.group.rotation.set(0, e.yaw + Math.PI, 0); g.model.group.scale.set(1, 1, 1); g.model.group.visible = true;
    deathCamState.on = true; deathCamState.dist = 0; deathCamState.ang = e.yaw;
    const atk = e.lastAttacker;
    if (atk && atk !== e) {
      const dx = atk.pos.x - e.pos.x, dz = atk.pos.z - e.pos.z;
      if (dx * dx + dz * dz > 0.04) deathCamState.ang = Math.atan2(-dx, -dz);
    }
  }
  if (!reducedAnims()) {
    // Local: conta (comportamento atual). Remoto/bot: sniper/guns da própria entidade.
    const show = deathSkinShow(e.isPlayer ? (getAccount() || e) : e);
    if (show.dragon || show.coins || show.sleigh || show.sweets) {
      const yaw = e.isPlayer ? deathCamState.ang : (Number.isFinite(e.yaw) ? e.yaw : 0);
      deathSkinFx.play(e.pos, show, scene, yaw);
    }
  }
}
const camTmp = new V3(), camTgt = new V3();
const KILLERCAM_AFTER = 0.9; // s vendo o próprio bacon antes de passar a seguir quem matou
function killerCamTarget(p) { // quem matou, se ainda está vivo e na partida (jogador, bot ou zumbi); senão null → fica onde morreu
  if (p.killW === W_BOMB) return null; // explosão do botijão: sem câmera de assassino
  const k = p.lastAttacker; if (!k || k === p || !k.alive || k.fog || !k.pos || !entities.includes(k)) return null; return k;
}
function deathCam(p, dt) { // 3ª pessoa: primeiro olhando para quem matou; depois segue o assassino (killer cam); se ele sumir, fica na posição da morte
  const t = gameTime - p.deathAt;
  if (ghost && ghost.model.group.visible) popModel(ghost.model.group, t, p.yaw + Math.PI);
  const kc = t > KILLERCAM_AFTER ? killerCamTarget(p) : null;
  if (kc) {
    const kp = kc.pos, sz = kc.size || 1; camTgt.set(kp.x, kp.y + 1.25 * sz, kp.z);
    let hx = p.pos.x - kp.x, hz = p.pos.z - kp.z; const hl = Math.hypot(hx, hz);
    if (hl < 0.2) { hx = -Math.sin(kc.yaw || 0); hz = -Math.cos(kc.yaw || 0); } else { hx /= hl; hz /= hl; } // câmera do lado de onde você caiu, olhando a cara do assassino
    let d = 4 * sz; for (; d > 1.2; d -= 0.4) { camTmp.set(camTgt.x + hx * d, camTgt.y + 0.5 + d * 0.2, camTgt.z + hz * d); if (losClear(camTgt, camTmp)) break; }
    camTmp.set(camTgt.x + hx * d, camTgt.y + 0.5 + d * 0.2, camTgt.z + hz * d);
    if (!deathCamState.dist) camera.position.copy(camTmp); else camera.position.lerp(camTmp, Math.min(1, dt * 4));
    deathCamState.dist = d; deathCamState.target = camTgt.toArray(); deathCamState.killer = kc;
    camera.lookAt(camTgt); return;
  }
  deathCamState.killer = null;
  const b = p.bacon && p.bacon.on ? p.bacon : null;
  camTgt.set(b ? b.pos.x : p.pos.x, (b ? b.pos.y : p.pos.y) + 0.25, b ? b.pos.z : p.pos.z);
  const a = deathCamState.ang;
  const want = Math.min(3.4, 1.2 + t * 6); let d = want;
  for (; d > 0.8; d -= 0.4) { camTmp.set(camTgt.x + Math.sin(a) * d, camTgt.y + 0.55 + d * 0.42, camTgt.z + Math.cos(a) * d); if (losClear(camTgt, camTmp)) break; }
  camTmp.set(camTgt.x + Math.sin(a) * d, camTgt.y + 0.55 + d * 0.42, camTgt.z + Math.cos(a) * d);
  if (!deathCamState.dist) camera.position.copy(camTmp); else camera.position.lerp(camTmp, Math.min(1, dt * 6));
  deathCamState.dist = d; deathCamState.target = camTgt.toArray();
  camera.lookAt(camTgt);
}
function ensureGhost(skinId) {
  if (!ghost || ghost.skin !== skinId) {
    if (ghost) { resetVictoryPose(ghost.model); scene.remove(ghost.model.group); }
    ghost = { skin: skinId, model: makeDocao(getSkin(skinId)) };
    if (ghost.model.snout) ghost.model.snoutBase = ghost.model.snout.scale.clone();
    scene.add(ghost.model.group);
  }
  paintSniper(ghost.model, (getAccount() && getAccount().sniper) || '');
  return ghost;
}
const victory = { on: false, model: null, clock: 0 };
function playerWonMatch(src) {
  if (src.mode === 'explore' || src.mode === 'treino') return false;
  if (src.mode === 'inv') return !!src.invWon;
  if (src.mode === 'dom' || src.mode === 'bomb' || isComp(src.mode) || isArmsRace(src.mode) || src.mode === GF_MODE) return src.teamW >= 0 && player && player.team === src.teamW;
  return !!(src.rows && src.rows[0] && src.rows[0].isPlayer);
}
function beginVictory() {
  if (!player) return;
  const model = ensureGhost(player.skinId).model;
  hideVictoryGuns(model);
  if (model.snout && !model.snoutBase) model.snoutBase = model.snout.scale.clone();
  model.danceBase = { x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw + Math.PI };
  model.group.visible = true; model.group.scale.set(1, 1, 1);
  if (player.bacon && player.bacon.grp) player.bacon.grp.visible = false;
  resetAds(); // terminou mirando (sniper/luneta): sem isso o zoom da mira ficava na dança e a câmera parecia colada no Docão
  victory.on = true; victory.model = model; victory.clock = 0;
  pickups.forEach((p) => { p.mesh.visible = false; });
  $('gameover').classList.add('dancing');
  $('hud').classList.add('hidden'); $('socialHud').classList.add('hidden');
}
function endVictory() {
  if (victory.model) resetVictoryPose(victory.model);
  if (ghost && ghost.model) ghost.model.group.visible = false;
  victory.on = false; victory.model = null;
  pickups.forEach((p) => { p.mesh.visible = !!p.active; });
  const over = $('gameover'); if (over) over.classList.remove('dancing');
  if (camera.view && camera.view.enabled) camera.clearViewOffset();
}
// Fim de partida suave: o resultado fecha na hora (sem IA, dano, captura nem renascimento); a cena desacelera por 1,5 s
// na visão do jogador, a mensagem de vitória/derrota/empate aparece logo e o placar entra aos 0,8 s. Se ganhou, a dança
// da vitória começa quando o placar entra. Movimento reduzido: placar na hora.
let matchEnding = null;
const END_SLOWMO = 1.5, END_MENU_DELAY = 0.8;
function clearMatchEnding() {
  if (matchEnding) resetAds(); // o zoom do fim só sai quando a próxima partida/menu começa
  hidePodium();
  matchEnding = null;
  document.body.classList.remove('match-ended');
  $('matchResult').classList.add('hidden');
}
function beginMatchEnding() {
  state = 'over'; mouseDown = false; rightDown = false; clickLatch = 0;
  paintHistoriaBar();
  matchEnding = { elapsed: 0, visualTime: gameTime, offset: camera.position.clone().sub(player.pos), firstPerson: !!(player.alive && !deathCamState.on),
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : END_SLOWMO, revealed: false, dance: false };
  for (const k of Object.keys(keys)) keys[k] = false;
  player.charging = false; player.bowDraw = 0; player.eggDraw = 0; arcLine.visible = arcMark.visible = false;
  if (online) online.evq = [];
  ['pause', 'gameover', 'tabboard', 'teamPick'].forEach((id) => $(id).classList.add('hidden'));
  document.body.classList.add('match-ended'); // o HUD some (style.css), o mundo fica na câmera atual
  if (!online) ksJuggernaut.reset(); // fim de partida: tira o capacete e a barra CALOR da minigun (o loop para de atualizar o juggernaut)
  if (document.pointerLockElement) document.exitPointerLock();
}
function presentMatchResult(outcome) {
  const titles = { win: 'VITÓRIA!', loss: 'DERROTA', draw: 'EMPATE!', end: 'FIM DE PARTIDA' };
  $('resultTitle').textContent = titles[outcome] || titles.end; $('matchResult').dataset.outcome = outcome;
  $('resultDetail').textContent = $('winner').textContent;
  $('matchResult').classList.remove('hidden');
  if (!matchEnding.duration) revealEndMenu();
}
function revealEndMenu() {
  if (!matchEnding || matchEnding.revealed) return;
  matchEnding.revealed = true;
  $('matchResult').classList.add('hidden');
  $('gameover').classList.remove('dancing'); $('gameover').classList.remove('hidden');
  showPodium();
  if (!matchEnding.duration) startEndDance(); // movimento reduzido: sem câmera lenta, a dança já pode começar
}
function startEndDance() { // os três do pódio dançam na tela de fim; a câmera do mapa não cola num Docão só
  if (!matchEnding || matchEnding.danced) return;
  matchEnding.danced = true;
}
function updateMatchEnding(realDt) {
  if (window.__endDt != null) realDt = window.__endDt; // testes: passo fixo da transição (independe do FPS da máquina)
  const end = matchEnding, remaining = Math.max(0, end.duration - end.elapsed);
  const k = end.duration ? Math.min(1, end.elapsed / end.duration) : 1;
  const dt = Math.min(realDt, remaining, 0.05) * (0.22 * (1 - k) ** 2 + 0.025); // câmera lenta que vai parando
  end.elapsed += realDt; // tempo real: o placar entra aos 0,8 s mesmo com o jogo lento
  if (dt > 0 && !victory.on) {
    // relógio visual separado: o placar e o tempo oficial ficam fechados
    const finalTime = gameTime; end.visualTime += dt; gameTime = end.visualTime;
    if (player.alive && end.firstPerson) { moveEntity(player, dt); camera.position.copy(player.pos).add(end.offset); updateFP(dt); }
    for (const e of entities) if (!e.isPlayer && !e.zt && e.model) {
      if (e.alive) { moveEntity(e, dt); animateBot(e, dt); }
      else { deathFx(e); if (e.fxDeath === e.deathAt && e.baconOk && e.swallowedAt !== e.deathAt) popModel(e.model.group, gameTime - e.deathAt, e.yaw); }
    }
    updateGrenades(dt); updateRockets(dt); updateDiscs(dt); updateRays(dt); updateCorn(dt); updateGifts(dt); updateEggs(dt); updateShocks(dt); updatePokeFx(dt); updateParticles(dt); updateDeathSkinFx(dt); updateBacon(dt); updateEffects(dt); updateShafts(dt);
    gameTime = finalTime;
  }
  if (end.elapsed >= Math.min(END_MENU_DELAY, end.duration)) revealEndMenu();
  if (end.elapsed >= end.duration) startEndDance();
}
function frameVictoryCam() {
  const m = victory.model; if (!m) return;
  const b = m.danceBase;
  camTgt.set(m.group.position.x, b.y + 1.2, m.group.position.z); // meio do Docão com chapéu alto (e o Dourado flutuando)
  // distância que cabe o Docão inteiro (≈2,6 m de altura com chapéu, ≈1,8 m de braço a braço dançando) com folga, inclusive em tela estreita
  const tanV = Math.tan(THREE.MathUtils.degToRad(BASE_FOV) / 2), aspect = Math.max(0.3, innerWidth / Math.max(1, innerHeight));
  const want = clamp(Math.max(1.6 / (tanV * 0.78), 1.5 / (tanV * aspect * 0.8)), 5, 9);
  let bestD = 0, bx = camTgt.x, by = camTgt.y + 0.6, bz = camTgt.z + want;
  for (let i = 0; i < 8; i++) {
    const face = b.yaw + 0.4 + i * (Math.PI / 4) + Math.sin(victory.clock * 0.35) * 0.08;
    let d = want;
    for (; d > 2.2; d -= 0.35) {
      camTmp.set(camTgt.x + Math.sin(face) * d, camTgt.y + 0.35 + d * 0.1, camTgt.z + Math.cos(face) * d);
      if (losClear(camTgt, camTmp)) break;
    }
    if (d > bestD) { bestD = d; bx = camTmp.x; by = camTmp.y; bz = camTmp.z; }
    if (d >= want - 0.4) break;
  }
  if (bestD < 3.4) { // cantinho apertado: em vez de colar no Docão, sobe a câmera (olhando de cima ele cabe inteiro)
    const lift = (3.4 - bestD) * 1.1; camTmp.set(bx, by + lift, bz);
    if (losClear(camTgt, camTmp)) by += lift;
  }
  camera.position.set(bx, by, bz);
  camera.lookAt(camTgt);
  const panel = $('gameover').querySelector('.panel');
  if (panel && innerWidth > 720) {
    const r = panel.getBoundingClientRect(), cx = r.right + (innerWidth - r.right) * 0.42, offX = innerWidth / 2 - cx;
    if (!camera.view || !camera.view.enabled || Math.abs(camera.view.offsetX - offX) > 0.5) camera.setViewOffset(innerWidth, innerHeight, offX, 0, innerWidth, innerHeight);
  }
}

// Dança no meio da partida (B, quando a tecla está livre). O Docão aparece em 3ª pessoa e a arma não dispara até o tempo acabar.
const emote = { on: false, until: 0, clock: 0, model: null };
function startEmote() {
  if (chatTyping() || state !== 'playing' || !player || !player.alive || emote.on || (invMode() && !isHistoria(mode)) || invPick) return; // nada de dança na Invasão clássica. No Modo história a tecla é N.
  if (gunner || predator || nukeAt || radioCall) return;
  const model = ensureGhost(player.skinId).model;
  hideVictoryGuns(model);
  if (model.snout && !model.snoutBase) model.snoutBase = model.snout.scale.clone();
  model.group.visible = true; model.group.scale.set(1, 1, 1);
  player.charging = false; player.bowDraw = 0; player.eggDraw = 0; player.burstLeft = 0;
  arcLine.visible = arcMark.visible = false; clickLatch = 0; rightLatch = 0;
  ads = 0; if (camera.fov !== BASE_FOV) { camera.fov = BASE_FOV; camera.updateProjectionMatrix(); }
  const emoteFor = myDance() === XIEXIE_DANCE ? XIEXIE_TIME : DANCE_TIME;
  emote.on = true; emote.until = gameTime + emoteFor; emote.clock = 0; emote.model = model;
  if (myDance() === XIEXIE_DANCE) { initAudio(); xiexieSfx.play(1); }
  player.eggDanceUntil = gameTime + emoteFor;
  if (online && isHistoria(mode)) netEv(['qe', 'd']);
}
function stopEmote() {
  if (emote.model) resetVictoryPose(emote.model);
  if (ghost && ghost.model) ghost.model.group.visible = false;
  emote.on = false; emote.model = null; emote.clock = 0;
}
function stepEmote(dt) {
  if (!emote.on) return;
  if (!player || !player.alive || state !== 'playing' || gameTime >= emote.until) { stopEmote(); return; }
  emote.clock += dt;
  const m = emote.model;
  m.danceBase = { x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw + Math.PI };
  poseVictory(m, myDance(), emote.clock);
  if (myDance() === XIEXIE_DANCE) xiexieShow(player, emote.clock, m.danceBase);
  camTgt.set(m.group.position.x, player.pos.y + 1.05, m.group.position.z);
  let bestD = 0, bx = camTgt.x, by = camTgt.y, bz = camTgt.z + 3;
  for (let i = 0; i < 6; i++) {
    const face = m.danceBase.yaw + i * (Math.PI / 5);
    let d = 3.5;
    for (; d > 1.45; d -= 0.4) {
      camTmp.set(camTgt.x + Math.sin(face) * d, camTgt.y + 0.28, camTgt.z + Math.cos(face) * d);
      if (losClear(camTgt, camTmp)) break;
    }
    if (d > bestD) { bestD = d; bx = camTmp.x; by = camTmp.y; bz = camTmp.z; }
    if (d >= 3.2) break;
  }
  if (quartelOn()) return; // Quartel: a dança aparece no próprio Docão, mas a câmera continua atrás (3ª pessoa)
  camera.position.set(bx, by, bz); camera.lookAt(camTgt);
}

// ---------------- Copo Bomba (granada) ----------------
const grenades = [], particles = []; let shake = 0, explosions = 0, lastKnock = -99;
const nadeBlocked = (x, y, z) => PHYS.nadeBlocked(x, y, z);
const cupWorldScale = () => 0.55 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.tan(THREE.MathUtils.degToRad(fpCam.fov / 2));
function poseGrenadeMesh(n, dt = 0) {
  n.mesh.rotation.x += n.spin.x * dt; n.mesh.rotation.y += n.spin.y * dt; n.mesh.rotation.z += n.spin.z * dt;
  const left = n.explodeAt - gameTime, base = n.poke ? 1.3 : 1.15;
  const scale = THREE.MathUtils.lerp(n.launchScale ?? base, base, Math.min(1, (n.physicsTime || 0) / 0.18));
  n.mesh.scale.setScalar(scale * (left < 0.6 ? 1 + Math.sin(gameTime * 40) * 0.08 : 1));
  n.mesh.position.copy(n.pos);
  if (!n.poke) n.mesh.position.add(new V3(0, -0.1 * n.mesh.scale.x, 0).applyQuaternion(n.mesh.quaternion));
}
function throwGrenade(e, origin, vel) {
  if (e.nades <= 0) return null;
  e.nades--; e.lastNadeT = gameTime;
  if (online && e.isPlayer) { netEv(['n', v3a(origin), v3a(vel)]); sfx.toss(1); playGrenadeVoice('granada', 1); return null; } // o copo aparece quando o servidor confirmar
  const mesh = makeCup(1.15); mesh.position.copy(origin).y -= 0.1; scene.add(mesh);
  const gnd = { owner: e, pos: origin.clone(), vel: vel.clone(), explodeAt: gameTime + NADE.fuse, mesh, spin: new V3(rand(-8, 8), rand(-4, 4), rand(-8, 8)), lastBounce: 0 };
  if (e.isPlayer) { gnd.launchScale = cupWorldScale(); mesh.quaternion.copy(camera.quaternion).multiply(fp.cup.quaternion); }
  poseGrenadeMesh(gnd);
  grenades.push(gnd); at3(e.isPlayer ? null : e.pos, () => sfx.toss(e.isPlayer ? 1 : distVol(e.pos))); playGrenadeVoice('granada', e.isPlayer ? 1 : nadeEarVol(e.pos, 60), e.isPlayer ? 0 : 0.3); return gnd; // "granada": no instante que sai da mão
}
const stepNade = (pos, vel, dt, onBounce) => PHYS.stepNade(pos, vel, dt, onBounce);
function throwVelocity(power) { // direção da câmera + leve arco pra cima
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion); dir.y += 0.28; dir.normalize();
  return dir.multiplyScalar(7 + 15 * power).add(new V3(player.vel.x * 0.5, 0, player.vel.z * 0.5));
}
// A pose e a origem usam o mesmo copo, inclusive com FOV/zoom diferentes.
function poseChargeCup(k) {
  fp.cup.position.set(-0.36 - k * 0.05, -0.27 + k * 0.06, -0.72 + k * 0.08);
  fp.cup.rotation.set(0.25 - k * 0.5, 0.4, 0.15 + k * 0.3);
  fp.cup.updateMatrixWorld(true);
}
function heldUtilMesh() {
  if (player && player.utilSel === 'smoke' && fp.smokeCan) return fp.smokeCan;
  if (player && player.utilSel === 'flash' && fp.flashCan) return fp.flashCan;
  return fp.cup;
}
function poseThrowArm(k = 0, flick = 0) {
  const hand = fp.cupHand;
  if (!hand || !hand.userData.arm) return null;
  const from = flick > 0 ? (fp.cupThrowFrom || 0) * (1 - flick) : k;
  const whip = flick > 0 ? Math.sin(Math.min(1, flick) * Math.PI) : 0;
  const idle = from === 0 && flick === 0 && !reducedAnims() ? Math.sin(gameTime * 2.4) : 0;
  const fist = new V3(
    0.16 + from * 0.03 - whip * 0.07,
    -0.04 + from * 0.07 + idle * 0.01 + whip * 0.02,
    -0.52 + from * 0.08 - whip * 0.2
  );
  if (from > 0 && !reducedAnims()) {
    const sh = cupHandShake(from, gameTime);
    fist.x += sh.z * 0.03; fist.y += sh.x * 0.03;
  }
  const s = 0.62;
  hand.scale.setScalar(s);
  hand.position.copy(fist);
  hand.rotation.set(0, 0, 0);
  const shoulder = new V3(0.34, -0.1, -0.28);
  poseFPForearm(hand, fist.clone().lerp(shoulder, 1 / s));
  return fist;
}
function poseHeldUtil(k = 0) {
  const fist = poseThrowArm(k, 0) || new V3(0.2, -0.18, -0.5);
  const item = heldUtilMesh();
  if (!item.userData.holdScale) item.userData.holdScale = item.scale.x;
  item.scale.setScalar(item.userData.holdScale * 0.7);
  item.position.copy(fist).add(new V3(-0.02, 0.04, -0.03));
  item.rotation.set((player && player.utilSel === 'nade' ? 0.5 : 0.25) - k * 0.4, -0.3, -0.45);
  item.updateMatrixWorld(true);
  return item;
}
function utilToss(speed, lift) {
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  dir.y += lift; dir.normalize();
  return dir.multiplyScalar(speed).add(new V3(player.vel.x * 0.4, 0, player.vel.z * 0.4));
}
function utilChargeVel(power) { // mesma curva do Copo Bomba: toque ~9, carga cheia 22
  const k = clamp((power - 0.15) / 0.85, 0, 1);
  return utilToss(7 + 15 * power, 0.42 - 0.28 * k);
}
function throwOrigin() {
  if (player && player.utilSel) poseHeldUtil(player.charging ? chargePower() : 0);
  else poseChargeCup(player.charging ? chargePower() : 0);
  const local = heldUtilMesh().localToWorld(new V3(0, 0.1, 0));
  const fovRatio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.tan(THREE.MathUtils.degToRad(fpCam.fov / 2));
  local.x *= fovRatio; local.y *= fovRatio;
  const desired = local.applyQuaternion(camera.quaternion).add(camera.position);
  const origin = camera.position.clone();
  // Recolhe a origem se a mão visual atravessar uma parede/teto.
  const offset = desired.clone().sub(camera.position), distance = offset.length();
  for (let d = 0; d <= distance; d += 0.025) {
    const test = camera.position.clone().addScaledVector(offset, Math.min(d + 0.025, distance) / distance);
    if (nadeBlocked(test.x, test.y, test.z) || test.y < groundAt(test.x, test.z, camera.position.y) + NADE.r) break;
    origin.copy(test);
  }
  return origin;
}
function updateGrenades(dt) {
  for (let i = grenades.length - 1; i >= 0; i--) {
    const n = grenades[i];
    PHYS.advanceNade(n, dt, () => { if (gameTime - n.lastBounce > 0.12) { at3(n.pos, () => sfx.bounce(distVol(n.pos))); n.lastBounce = gameTime; } n.spin.multiplyScalar(0.6); });
    poseGrenadeMesh(n, dt);
    const left = n.explodeAt - gameTime;
    if (n.net) { if (left < -1.5) { scene.remove(n.mesh); grenades.splice(i, 1); } continue; } // online: explode quando o servidor mandar
    if (left <= 0) { if (n.poke) pokeOpen(n); else explode(n); scene.remove(n.mesh); grenades.splice(i, 1); }
  }
}

// ---------------- Pokébola (código "pokebola" no chat) ----------------
function makePokeball() {
  const g = new THREE.Group(), r = 0.16;
  const top = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xe63946)); outline(top, 0.008); g.add(top);
  const bot = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon(0xf5f1e8)); outline(bot, 0.008); g.add(bot);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.03, 18), toon(0x1a1c22)); g.add(band);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 14), toon(0xf5f1e8)); btn.rotation.x = Math.PI / 2; btn.position.z = r * 0.98; outline(btn, 0.005); g.add(btn);
  g.userData.top = top; g.userData.btn = btn;
  return g;
}
function grantPokeball() { if (armsMode() || !player) return; player.pokeballs = Math.min(POKE.max, (player.pokeballs || 0) + 1); flashMsg(`Pokébola na mão (${player.pokeballs}) · Q joga`); sfx.pickup(); }
// ---------------- Minigun (código "minigun" no chat) ----------------
// troca a primária pela minigun até morrer (o renascimento remonta os slots com a primária escolhida)
function grantMinigun(p = player) {
  if (armsMode()) return;
  if (!p || !p.alive) return;
  if (p.slots.includes(MINIGUN)) { if (p.weapon !== MINIGUN) switchWeapon(p, MINIGUN); return; } // já tem: só saca (sem reabastecer nem esfriar)
  p.slots[0] = MINIGUN; p.mag[MINIGUN] = WEAPONS[MINIGUN].mag; p.reserve[MINIGUN] = WEAPONS[MINIGUN].reserve; p.mgSpin = 0; p.mgHeat = 0; p.mgHot = false; p.mgWant = false;
  if (p.weapon !== MINIGUN) switchWeapon(p, MINIGUN); else setWeapon(p, MINIGUN);
  if (p === player) { flashMsg('Minigun na mão · segura o botão direito pra embalar'); sfx.pickup(); }
}
function throwPokeball(e, origin, vel) {
  e.pokeballs--;
  if (online && e.isPlayer) { netEv(['n', v3a(origin), v3a(vel), 'p']); sfx.toss(1); return; } // a bola aparece quando o servidor confirmar
  const mesh = makePokeball(); scene.add(mesh);
  grenades.push({ poke: true, owner: e, pos: origin.clone(), vel: vel.clone(), explodeAt: gameTime + POKE.fuse, mesh, spin: new V3(rand(-8, 8), rand(-4, 4), rand(-8, 8)), lastBounce: 0 });
  sfx.toss(1);
}
const pokeFx = [];
// abriu: feixe vermelho até cada engolido, a "alma" vermelha voa pra dentro, a bola balança 3 vezes e faz clique
function pokeOpenFx(pos, eaten) {
  const mesh = makePokeball(); mesh.position.copy(pos); scene.add(mesh);
  const souls = eaten.map((t) => { const from = center(t, 1); tracer(pos.clone().add(new V3(0, 0.2, 0)), from, true); const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.7, depthWrite: false })); m.position.copy(from); scene.add(m); t.swallowedAt = t.deathAt; if (t.model) t.model.group.visible = false; return { m, from }; });
  pokeFx.push({ mesh, souls, t: 0, n: eaten.length });
  const v = distVol(pos); tone('sawtooth', 220, 900, 0.35, 0.14 * v); noise(0.3, 1400, 0.2 * v, 'bandpass');
}
function updatePokeFx(dt) {
  for (let i = pokeFx.length - 1; i >= 0; i--) {
    const f = pokeFx[i]; f.t += dt; const ud = f.mesh.userData;
    ud.top.rotation.x = f.t < 0.5 ? -0.9 * Math.sin(Math.min(1, f.t / 0.5) * Math.PI) : 0; // tampa abre e fecha
    for (const s of f.souls) { const k = Math.min(1, f.t / 0.45); s.m.position.lerpVectors(s.from, f.mesh.position, k * k); s.m.scale.setScalar(Math.max(0.01, 1 - k)); s.m.visible = k < 1; }
    if (f.t > 0.6 && f.t < 2.1) { const w = (f.t - 0.6) % 0.5; f.mesh.rotation.z = w < 0.25 ? Math.sin(w / 0.25 * Math.PI) * 0.35 : 0; if (f.n) ud.btn.material.color.set(Math.floor(f.t * 8) % 2 ? 0xff4a4a : 0xf5f1e8); } // balança 3 vezes
    if (f.t >= 2.1 && !f.clicked) { f.clicked = true; f.mesh.rotation.z = 0; ud.btn.material.color.set(0xf5f1e8); const v = distVol(f.mesh.position); tone('square', 1300, 1300, 0.04, 0.12 * v); tone('square', 1700, 1700, 0.05, 0.1 * v, 0.06); if (f.n) burst(f.mesh.position.clone(), 1.2); }
    if (f.t > 2.8) { scene.remove(f.mesh); for (const s of f.souls) scene.remove(s.m); pokeFx.splice(i, 1); }
  }
}
function pokeOpen(n) { // offline: engole quem estiver no raio com linha livre
  const c = n.pos.clone().add(new V3(0, 0.3, 0)), eaten = [];
  for (const t of entities) { if (t === n.owner || !t.alive || friends(t, n.owner) || gameTime < t.invulnUntil) continue; if (center(t, 1).distanceTo(c) > POKE.radius || !losClear(c, center(t, 1))) continue; eaten.push(t); }
  for (const t of eaten) { t.hp = 0; t.lastAttacker = n.owner; kill(t, n.owner, W_NADE, false, false, false, 'Pokébola'); }
  pokeOpenFx(n.pos.clone(), eaten);
  window.__pokeEaten = (window.__pokeEaten || 0) + eaten.length;
}
function explode(n) { playGrenadeVoice('banana', nadeEarVol(n.pos), 0.25); blast(n.pos.clone(), n.owner, { radius: NADE.radius, maxDmg: NADE.maxDmg, selfMul: NADE.selfMul, knock: NADE.knock, lift: NADE.lift, wIdx: W_NADE }); }

const tacticals = [], smokes = [];
function smoked(a, b) { for (const s of smokes) if (s.blocks(a, b)) return true; return false; }
function throwTactical(power = 0.15) {
  if (!player || !player.alive) return;
  if (!compOn() && !clientPower('smoke')) { flashMsg('Fumaça desligada nesta sala'); return; }
  if (online && !compOn()) { flashMsg('Fumaça só na partida com bots'); return; }
  if (player.smokeNades <= 0) { flashMsg('Sem fumaça'); return; }
  const origin = throwOrigin();
  const vel = utilChargeVel(power);
  if (compOn() && online) { netEv(['tn', 'smoke', v3a(origin), v3a(vel)]); return; }
  player.smokeNades--;
  const mesh = makeTacticalMesh();
  scene.add(mesh);
  tacticals.push({ kind: 'smoke', pos: origin.clone(), vel, mesh, explodeAt: gameTime + COMP.SMOKE_FUSE, spin: new V3(rand(-6, 6), rand(-3, 3), rand(-6, 6)), lastBounce: 0 });
  sfx.toss(1);
}
function throwFlash(power = 0.15) {
  if (!player || !player.alive || !compOn()) return;
  if (!(player.flashNades > 0)) { flashMsg('Sem flashbang'); return; }
  const origin = throwOrigin();
  const vel = utilChargeVel(power);
  if (online) { netEv(['tn', 'flash', v3a(origin), v3a(vel)]); return; }
  player.flashNades--;
  const mesh = makeFlashMesh();
  scene.add(mesh);
  tacticals.push({ kind: 'flash', pos: origin.clone(), vel, mesh, explodeAt: gameTime + COMP.FLASH_FUSE, spin: new V3(rand(-6, 6), rand(-3, 3), rand(-6, 6)), lastBounce: 0 });
  sfx.toss(1);
}
const groundGuns = [];
let groundSeq = 1;
function clearGroundGuns() {
  for (const g of groundGuns) if (g.mesh) scene.remove(g.mesh);
  groundGuns.length = 0;
}
function makeGunDropMesh(w, skinId) {
  const src = player && player.model && player.model.guns && player.model.guns[w];
  const holder = new THREE.Group();
  if (src) {
    const mesh = src.clone(true);
    mesh.traverse((o) => {
      o.userData = { ...(o.userData || {}) };
      delete o.userData.gunPaint; delete o.userData.goldDress;
      if (!o.isMesh) return;
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      o.castShadow = true; o.visible = true;
    });
    mesh.visible = true; mesh.position.set(0, 0, 0); mesh.rotation.set(Math.PI / 2, 0, 0.35);
    if (skinId) applyGunPaint(mesh, gunPaint(skinId));
    holder.add(mesh);
  } else holder.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.16), new THREE.MeshToonMaterial({ color: 0xd7b15a })));
  return holder;
}
function showGroundGun(id, w, skin, mag, reserve, x, y, z) {
  let row = groundGuns.find((g) => g.id === id);
  const chest = brOn() && !brChestOff; // BR: a arma fica em cima de um baú com a cor da raridade (feixe de luz e brilho) pra ver de longe
  if (row && (!!row.chest !== chest || row.w !== w)) { scene.remove(row.mesh); row.mesh = null; }
  if (!row || !row.mesh) {
    const gun = makeGunDropMesh(w, skin);
    let mesh = gun, spin = gun;
    if (chest) { const floor = PHYS.groundAt(x, z, y + 0.2); const r = rarityOf(w); mesh = makeBRChest(gun, r ? r.color : '#ffd27a', Number.isFinite(floor) ? Math.max(0, y - floor) : 1.1, r ? r.id : 'comum'); spin = mesh.userData.spin || gun; }
    scene.add(mesh);
    if (!row) { row = { id }; groundGuns.push(row); }
    row.mesh = mesh; row.spin = spin; row.chest = chest;
  }
  Object.assign(row, { w, skin: skin || '', mag: mag | 0, reserve: reserve | 0, x, y, z });
  row.mesh.position.set(x, y, z);
  return row;
}
let brChestOff = false; try { brChestOff = new URLSearchParams(location.search).get('bau') === '0'; } catch (e) { /* sem URL */ } // ?bau=0 mostra a arma solta (o visual antigo), pra comparar
function removeGroundGun(id) {
  const i = groundGuns.findIndex((g) => g.id === id);
  if (i < 0) return;
  scene.remove(groundGuns[i].mesh); groundGuns.splice(i, 1);
}
function syncGround(list) {
  clearGroundGuns();
  for (const row of list || []) showGroundGun(row[0], row[1], row[2], row[3], row[4], row[5], row[6], row[7]);
}
function putGround(packed, pos, ignoreId) {
  const row = showGroundGun(groundSeq++, packed.w, packed.skin, packed.mag, packed.reserve, pos.x, pos.y, pos.z);
  row.ignore = ignoreId || 0; row.until = ignoreId ? gameTime + 0.7 : 0;
  return row;
}
function paintGunLook(e) {
  if (!e) return;
  if (e === player) applyHeldGuns(e.guns);
  applyWorldGuns(e, e.guns);
}
function applyWield(e, s0, s1, s2, w, mag, reserve) {
  if (!e) return;
  e.slots = [s0, s1, s2]; e.primary = e.nextPrimary = s0; e.secondary = e.nextSecondary = s1; e.melee = e.nextMelee = s2;
  if (e.mag && w >= 0) { e.mag[w] = mag | 0; e.reserve[w] = reserve | 0; }
  setWeapon(e, e.slots.includes(w) ? w : s0);
  if (e === player) e.utilSel = '';
}
function applyGunSkins(e, pistol, p90, carabina, rifle, allGuns) {
  if (!e) return;
  const guns = allGuns && typeof allGuns === 'object' ? allGuns
    : pistol && typeof pistol === 'object' ? pistol : { pistol, p90, carabina, rifle };
  e.guns = Object.fromEntries(GUN_EQUIP_KEYS.filter((key) => typeof guns[key] === 'string' && guns[key]).map((key) => [key, guns[key]]));
  paintGunLook(e);
}
function grabGround(e, g) {
  const r = takeGun(e, g);
  removeGroundGun(g.id);
  if (!r.ok) return;
  if (r.dumped) putGround(r.dumped, { x: g.x, y: g.y, z: g.z }, e.id);
  setWeapon(e, e.weapon);
  paintGunLook(e);
  if (e === player) { e.utilSel = ''; sfx.pickup(); }
}
function nearestGround(e) {
  if (!e || !e.pos) return null;
  let best = null, bestD = 1.35 * 1.35;
  for (const g of groundGuns) {
    if (g.ignore === e.id && gameTime < (g.until || 0)) continue;
    const dx = e.pos.x - g.x, dz = e.pos.z - g.z, d = dx * dx + dz * dz;
    if (d > bestD || Math.abs(e.pos.y - g.y) > 1.7) continue;
    best = g; bestD = d;
  }
  return best;
}
function motoRiding() { return !!(brOn() && motoView && motoView.riding()); }
function nearestMotoOffer(p) { return brOn() && motoView && p && p.alive ? motoView.near(p.pos) : null; }
function requestMoto() {
  if (!brOn() || !motoView || !player || !player.alive || emote.on) return false;
  if (motoView.riding()) { const cur = motoView.mine(); netEv(['mtv', 0]); if (cur) cur.rider = 0; return true; }
  const bike = nearestMotoOffer(player); if (!bike) return false;
  if (!motoHasFuel(bike)) { flashMsg('Moto sem gasolina'); return true; }
  bike.rider = online.myId; bike.mountAt = performance.now(); netEv(['mtv', bike.id]); return true;
}
function driveLocalMoto(p, dt) {
  const th = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - padMove.y;
  const st = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + padMove.x;
  const hadFuel = motoHasFuel(motoView.mine());
  const bike = motoView.drive({ throttle: Math.max(-1, Math.min(1, th)), steer: Math.max(-1, Math.min(1, st)) }, dt, PHYS);
  if (!bike) return;
  if (hadFuel && !motoHasFuel(bike)) flashMsg('Moto sem gasolina');
  p.pos.set(bike.x, bike.y, bike.z); p.vel.set(-Math.sin(bike.yaw) * bike.spd, 0, -Math.cos(bike.yaw) * bike.spd); p.onGround = true;
}
function groundOfferLine(p) {
  if (!(compOn() || brOn()) || !p || !p.alive || emote.on) return '';
  const prompt = $('bPrompt');
  if (prompt && !prompt.classList.contains('hidden') && prompt.classList.contains('hot')) return '';
  if (motoRiding()) { const bike = motoView.mine(); const left = Math.ceil(motoFuel(bike)); return left > 0 ? `F desce da moto · gasolina ${left}s` : 'F desce da moto · sem gasolina'; }
  if (nearestMotoOffer(p)) return 'F sobe na moto';
  const g = nearestGround(p);
  if (!g) return brOn() && brPowers ? brPowers.offer(p) : '';
  const name = (WEAPONS[g.w] && WEAPONS[g.w].short) || 'arma';
  return `F troca pela ${name}`;
}
function requestGrabGun() {
  if (!(compOn() || brOn()) || !player || !player.alive || emote.on) return;
  const g = nearestGround(player);
  if (!g) return;
  if (online) { netEv(['wg', g.id]); return; }
  grabGround(player, g);
}
function stepGroundGuns(dt) {
  for (const g of groundGuns) { const m = g.spin || g.mesh; if (m) m.rotation.y += dt * 1.4; if (g.chest && g.mesh && g.mesh.userData.tick) g.mesh.userData.tick(gameTime); }
  if (online || !compOn()) return;
  for (let i = groundGuns.length - 1; i >= 0; i--) {
    const g = groundGuns[i];
    for (const e of entities) {
      if (!e.alive || !e.bot) continue;
      if (g.ignore === e.id && gameTime < g.until) continue;
      const dx = e.pos.x - g.x, dz = e.pos.z - g.z;
      if (dx * dx + dz * dz > 1.35 * 1.35 || Math.abs(e.pos.y - g.y) > 1.7) continue;
      grabGround(e, g); break;
    }
  }
}
function requestDropGun() {
  if (!compOn() || !player || !player.alive || emote.on) return;
  if (primaryGun(player) < 0) { flashMsg('Sem arma principal.'); return; }
  if (online) { netEv(['dg']); return; }
  const packed = dropFromHand(player, primaryGun(player));
  putGround(packed, tossSpot(player.pos, player.yaw + Math.PI, player.pitch, groundAt), player.id);
  setWeapon(player, player.weapon); sfx.toss(1);
}
function requestDropBomb() {
  if (!compOn() || !player || !player.alive || !bombS || bombS.carrier !== player.id) { if (compOn() && player && player.alive) flashMsg('Você não está com o botijão.'); return; }
  if (online) { netEv(['db']); return; }
  const ev = releaseBomb(bombS, player.id, tossSpot(player.pos, player.yaw + Math.PI, player.pitch, groundAt), gameTime + 0.7);
  if (ev) { applyBombEvOffline(ev); sfx.toss(0.8); }
}
const UTIL_NAME = { nade: 'Copo Bomba', smoke: 'Fumaça', flash: 'Flashbang' };
function cancelUtilPress() {
  if (player && utilArm) player.charging = false;
  if (!utilArm) return;
  utilArm = null; firedThisPress = true; clickLatch = 0; rightLatch = 0;
}
function selectGun(idx) {
  if (!player) return;
  cancelUtilPress();
  player.utilSel = '';
  if (player.weapon === idx) return;
  switchWeapon(player, idx);
}
function selectUtil(k) {
  if (!player || !player.alive || emote.on) return;
  if (k === 'flash' && !compOn()) return;
  if (k === 'smoke' && !compOn() && !clientPower('smoke')) { flashMsg('Fumaça desligada nesta sala'); return; }
  if (k === 'smoke' && online && !compOn()) { flashMsg('Fumaça só na partida com bots'); return; }
  if (utilCount(player, k) <= 0) { flashMsg(k === 'nade' ? 'Sem Copo Bomba! Pegue um copo vermelho' : `Sem ${UTIL_NAME[k] || 'granada'}`); return; }
  cancelUtilPress();
  player.utilSel = k;
  player.charging = false;
  arcLine.visible = arcMark.visible = false;
}
function armUtil(button) {
  if (!player || !player.alive || !player.utilSel || emote.on) return;
  if (player.stunUntil > gameTime) { flashMsg('Levou choque · espere passar'); return; }
  if (spawnShielded(player)) return;
  utilArm = button;
  if (button === 'left') { player.charging = true; player.chargeStart = gameTime; }
  else player.charging = false;
}
function releaseUtil(button) {
  if (utilArm !== button) return;
  utilArm = null;
  const p = player;
  if (!p || !p.alive || !p.utilSel || emote.on || p.switchEnd > gameTime) { if (p) p.charging = false; return; }
  if (p.stunUntil > gameTime) { p.charging = false; flashMsg('Levou choque · espere passar'); return; }
  if (spawnShielded(p)) { p.charging = false; return; }
  const k = p.utilSel;
  if (utilCount(p, k) <= 0) { p.charging = false; p.utilSel = ''; return; }
  const power = button === 'right' ? 0.15 : throwPower();
  fp.cupThrowFrom = button === 'left' && p.charging ? chargePower() : 0;
  if (button === 'right') p.charging = false;
  const item = poseHeldUtil(p.charging ? chargePower() : 0);
  fp.cupReleasePos = item.position.clone();
  fp.cupReleaseRot = item.quaternion.clone();
  fp.cupThrowT = 0.25;
  firedThisPress = true; clickLatch = 0; rightLatch = 0; rightFired = true;
  if (k === 'nade') throwGrenade(p, throwOrigin(), utilChargeVel(power));
  else if (k === 'smoke') throwTactical(power);
  else if (k === 'flash') throwFlash(power);
  p.charging = false; arcLine.visible = arcMark.visible = false;
  if (utilCount(p, k) <= 0) p.utilSel = '';
}
function cycleComp(dir) {
  const list = compWheel(player);
  const cur = player.utilSel
    ? list.findIndex((x) => x.t === 'util' && x.k === player.utilSel)
    : list.findIndex((x) => x.t === 'gun' && player.slots[x.i] === player.weapon);
  const next = list[(Math.max(0, cur) + (dir < 0 ? list.length - 1 : 1)) % list.length];
  if (next.t === 'gun') selectGun(player.slots[next.i]);
  else selectUtil(next.k);
}
function lookDot(e, pos) {
  const eye = center(e, 1.5);
  const dx = pos.x - eye.x, dy = pos.y - eye.y, dz = pos.z - eye.z;
  const dist = Math.hypot(dx, dy, dz) || 1;
  const fwd = { x: Math.sin(e.yaw), y: Math.sin(e.pitch || 0), z: Math.cos(e.yaw) };
  const fl = Math.hypot(fwd.x, fwd.y, fwd.z) || 1;
  return { dist, dot: (fwd.x * dx + fwd.y * dy + fwd.z * dz) / (fl * dist), eye };
}
function blindFromFlash(pos, listed) {
  burst(pos, 4);
  const apply = (t, sec) => {
    if (!t || sec <= 0) return;
    if (t.isPlayer) { t.flashUntil = Math.max(t.flashUntil || 0, gameTime + sec); t.stunUntil = Math.max(t.stunUntil || 0, gameTime + sec); }
    else { t.stunUntil = Math.max(t.stunUntil || 0, gameTime + sec); t.target = null; t.aim = 0; }
  };
  if (listed) { for (const [id, sec] of listed) apply(entOf(id) || entities.find((e) => e.id === id), sec); return; }
  for (const t of entities) {
    if (!t.alive) continue;
    const see = lookDot(t, pos);
    if (!losClear(see.eye, pos)) continue;
    apply(t, flashSeconds(see.dist, see.dot));
  }
}
function popTactical(n) {
  scene.remove(n.mesh);
  const cloud = makeSmokeCloud(n.pos);
  scene.add(cloud.group); smokes.push(cloud); at3(n.pos, () => sfx.pop(distVol(n.pos)));
}
function updateSmokeSight() {
  const veil = $('smokeVeil'), flash = $('stunFlash');
  const eye = player ? { x: camera.position.x, y: camera.position.y, z: camera.position.z } : null;
  let thick = false;
  if (eye) for (const s of smokes) if (inRadius(s.pos, eye, s.radius * 0.7)) thick = true;
  if (veil) veil.style.opacity = thick ? '0.8' : '0';
  if (flash && player) {
    const flashed = player.flashUntil > gameTime;
    if (flashed) { const left = player.flashUntil - gameTime; flash.style.background = '#fff'; flash.style.opacity = Math.min(1, 0.35 + left).toFixed(2); }
    else { flash.style.background = ''; flash.style.opacity = player.alive && player.stunUntil > gameTime ? (0.25 + Math.random() * 0.35).toFixed(2) : '0'; }
  } // flashbang: tela branca. Choque: tela azul piscando.
  if (!eye) return;
  for (const e of entities) {
    if (!e.model || e.isPlayer || !e.alive) continue;
    e.model.group.visible = !smoked(eye, { x: e.pos.x, y: e.pos.y + 1.1, z: e.pos.z });
  }
}
function updateTacticals(dt) {
  for (let i = tacticals.length - 1; i >= 0; i--) {
    const n = tacticals[i];
    stepNade(n.pos, n.vel, dt, () => { if (gameTime - n.lastBounce > 0.12) { at3(n.pos, () => sfx.bounce(distVol(n.pos))); n.lastBounce = gameTime; } });
    n.mesh.position.copy(n.pos); n.mesh.rotation.x += n.spin.x * dt; n.mesh.rotation.z += n.spin.z * dt;
    if (n.net) { if (gameTime > n.explodeAt + 2.5) { scene.remove(n.mesh); tacticals.splice(i, 1); } continue; }
    if (gameTime >= n.explodeAt) { if (n.kind === 'flash') blindFromFlash(n.pos); else popTactical(n); tacticals.splice(i, 1); }
  }
  for (let i = smokes.length - 1; i >= 0; i--) {
    if (!smokes[i].update(dt)) { scene.remove(smokes[i].group); smokes.splice(i, 1); }
  }
  updateSmokeSight();
}
function clearTacticals() {
  for (const n of tacticals) scene.remove(n.mesh); tacticals.length = 0;
  for (const s of smokes) scene.remove(s.group); smokes.length = 0;
  clearShocks();
  updateSmokeSight();
}
// ---------------- Pau de choque (tecla 5; regras em shared/shock.js; online o servidor manda sk/sx/sz/se) ----------------
const shocks = [];
// Disparos encerram a proteção ao sair. Golpes e arremessos aguardam seu fim.
function spawnShielded(e) { return !!(e && e.alive && gameTime < Math.min(e.invulnUntil || 0, e.spawnLock || 0)); } // só o escudo do nascimento (spawnLock); modo deus dos testes não trava
function throwShock() {
  if (!player || !player.alive) return;
  if (spawnShielded(player)) return;
  if (!clientPower('stun')) { flashMsg('Pau de choque desligado nesta sala'); return; }
  if (!(player.stunNades > 0)) { flashMsg('Sem pau de choque · pegue a caixa de Copo Bomba'); return; }
  if (player.stunUntil > gameTime) { flashMsg('Levou choque · espere passar'); return; } // atordoado não arremessa (o servidor também recusa)
  player.stunNades--; player.lastShockT = gameTime;
  const o = throwOrigin(), dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion); dir.y += 0.12; dir.normalize();
  const vel = dir.multiplyScalar(SHOCK.speed).add(new V3(player.vel.x * 0.4, 0, player.vel.z * 0.4));
  sfx.toss(1);
  if (online) { netEv(['sk', v3a(o), v3a(vel)]); return; } // aparece quando o servidor confirmar
  spawnShock({ owner: player, pos: o.clone(), vel });
}
function spawnShock(s) { s.t = 0; s.mesh = makeShockStake(); s.arcs = []; scene.add(s.mesh); shocks.push(s); placeShock(s); return s; }
const UP = new V3(0, 1, 0), DOWN = new V3(0, -1, 0);
function placeShock(s) { const m = s.mesh; if (s.stuck) { m.position.copy(s.pos).addScaledVector(s.n, -SHOCK.sink); m.quaternion.setFromUnitVectors(UP, s.n); } else { m.position.copy(s.pos); if (s.vel.lengthSq() > 1e-4) m.quaternion.setFromUnitVectors(DOWN, s.vel.clone().normalize()); } } // no ar: ponta pra frente
function stickShock(s, pos, n) { s.pos.set(pos.x, pos.y, pos.z); s.n = new V3(n.x, n.y, n.z).normalize(); s.stuck = true; s.until = gameTime + SHOCK.life; s.nextPulse = gameTime; placeShock(s); at3(s.pos, () => sfx.stake(distVol(s.pos))); puff(s.pos.clone(), 0x9fe3ff); }
function shockPulseFx(s, victims) { // arcos estaca→vítima, faíscas e zumbido; quem leva fica atordoado (visual; offline é a regra)
  for (const t of victims) { for (let k = 0; k < 2; k++) { const a = makeShockArc(); a.set(shockTop(s), center(t, 1)); scene.add(a.line); s.arcs.push({ a, t, life: 0.35 }); } puff(center(t, 1), 0x9fe3ff); t.stunUntil = Math.max(t.stunUntil || 0, gameTime + shockStun(t)); if (!t.isPlayer) { t.target = null; t.aim = 0; } } // 2 arcos por vítima: a linha do WebGL é fina
  s.lastPulse = gameTime; window.__shockPulses = (window.__shockPulses || 0) + 1;
  at3(s.pos, () => sfx.zap(distVol(s.pos) * (victims.length ? 1 : 0.5)));
}
function removeShock(i) { const s = shocks[i]; scene.remove(s.mesh); for (const r of s.arcs) scene.remove(r.a.line); shocks.splice(i, 1); }
function updateShocks(dt) {
  for (let i = shocks.length - 1; i >= 0; i--) {
    const s = shocks[i];
    if (!s.stuck) {
      if (s.net && s.wait) { s.t += dt; if (s.t > SHOCK.flight + 1.5) removeShock(i); continue; } // bateu aqui; espera o 'sx' do servidor
      const hit = stepShock(PHYS, s, dt);
      if (hit && !s.net) stickShock(s, hit.pos, hit.n); else if (hit) { s.stuck = false; s.wait = true; } else if (s.dead && !s.net) { removeShock(i); continue; }
      placeShock(s); continue;
    }
    s.mesh.userData.light.visible = Math.floor(gameTime * 8) % 2 === 0; // luz piscando
    if (!s.net && gameTime >= s.nextPulse && gameTime < s.until) {
      s.nextPulse += SHOCK.tick; const v = shockReach(s, entities, gameTime, friends, losClear, center);
      for (const t of v) { const d = shockDmg(t.hp); if (d > 0) damage(t, d, s.owner, W_NADE, false, false, 0, shockTop(s)); } // origem = a estaca: o arco vermelho aponta pra ela, não pro dono
      shockPulseFx(s, v.filter((t) => t.alive));
    }
    for (let k = s.arcs.length - 1; k >= 0; k--) { const r = s.arcs[k]; r.life -= dt; if (r.life <= 0 || !r.t.alive) { scene.remove(r.a.line); s.arcs.splice(k, 1); } else r.a.set(shockTop(s), center(r.t, 1)); }
    if (!s.net && gameTime >= s.until) removeShock(i);
  }
}
function clearShocks() { for (let i = shocks.length - 1; i >= 0; i--) removeShock(i); }
// explosão genérica (Copo Bomba e foguete da bazuca)
function blastFx(c, radius) {
  explosions++;
  at3(c, () => sfx.boom(player ? clamp(1 - c.distanceTo(player.pos) / 70, 0.15, 1) : 1));
  if (player) shake = Math.max(shake, clamp(1 - c.distanceTo(player.pos) / 16, 0, 1) * 0.6);
  burst(c, radius);
}
function blast(c, owner, o, direct = null) {
  if (state === 'over') { blastFx(c, o.radius); return; } // depois do resultado: só o efeito
  (o.fx === 'pop' ? popFx : o.fx === 'gift' ? giftFx : blastFx)(c, o.radius); // pipoca: estouro pequeno; presente: confete + fita + ho-ho; o resto: som, tremida, confete
  if (owner !== player) for (const sh of [...skyHelis(), ...gunshipList()]) {
    const d = c.distanceTo(sh.pos);
    const reach = o.radius + heliR(sh) * 0.4;
    if (d < reach) hurtHeli(o.maxDmg * (0.35 + 0.65 * (1 - d / reach)), sh);
  }
  const los = (a, b) => losClear(new V3(a.x, a.y, a.z), new V3(b.x, b.y, b.z));
  for (const h of explosionHits(c, o, invMode() ? entities.filter((x) => x.zt || x === owner) : entities, los, owner, teamMode(), direct)) { // Invasão: explosão só fere zumbi (o dono ainda leva o empurrão do rocket jump) // mesma regra do servidor (shared/combat.js)
    const e = h.e;
    const met = splashOnShield(e, modelYaw(e), c, h.dmg, e === owner, e === direct); // sopro na cara da tampa vaza; pé/borda (direct) e o dono não
    if (met.knockMul !== 1) { h.knock.x *= met.knockMul; h.knock.y *= met.knockMul; h.knock.z *= met.knockMul; }
    e.vel.x += h.knock.x; e.vel.z += h.knock.z; e.vel.y = Math.max(e.vel.y, h.knock.y); e.onGround = false; // empurrão (rocket jump)
    if (e.isPlayer) lastKnock = gameTime;
    applyShieldHurt(e, met.shield, met.blocked);
    if (met.dmg > 0) damage(e, met.dmg, owner, o.wIdx, false, false, 0, c, o.label || null, !!o.noReward);
  }
  splashGasClient(c, owner, o);
  if (!online) ksDogs.blast(c, owner, o); // Porquinhos da Granja: explosão fere porquinhos inimigos
}
// partículas: confete vermelho/ciano + espuma + gotas âmbar + clarão + onda
const confGeo = new THREE.PlaneGeometry(0.12, 0.07), foamGeo = new THREE.SphereGeometry(0.16, 8, 6), dropGeo = new THREE.SphereGeometry(0.05, 6, 5);
function burst(c, radius = NADE.radius) {
  const add = (mesh, vel, life, kind, extra = {}) => { mesh.position.copy(c); scene.add(mesh); particles.push({ mesh, vel, life, t: 0, kind, radius, ...extra }); };
  const confCols = [0xe63946, COLORS.cyan, 0xffffff, 0xffd27a, 0xe63946, COLORS.cyan];
  for (let i = 0; i < 90; i++) {
    const m = new THREE.Mesh(confGeo, new THREE.MeshBasicMaterial({ color: confCols[i % confCols.length], side: THREE.DoubleSide, transparent: true }));
    const v = new V3(rand(-1, 1), rand(0.3, 1.6), rand(-1, 1)).normalize().multiplyScalar(rand(4, 13));
    add(m, v, rand(1.4, 2.4), 'conf', { spin: new V3(rand(-12, 12), rand(-12, 12), rand(-12, 12)) });
  }
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(foamGeo, new THREE.MeshBasicMaterial({ color: i % 3 ? 0xfff8e8 : 0xffe9b0, transparent: true }));
    add(m, new V3(rand(-1, 1), rand(0.6, 2.2), rand(-1, 1)).multiplyScalar(rand(1.5, 4.5)), rand(0.7, 1.2), 'foam', { s0: rand(0.8, 1.6) });
  }
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(dropGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xf2b233 : 0xffcf5a, transparent: true }));
    add(m, new V3(rand(-1, 1), rand(0.5, 1.8), rand(-1, 1)).normalize().multiplyScalar(rand(5, 11)), rand(0.6, 1.1), 'drop');
  }
  const flash = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.9 }));
  add(flash, new V3(), 0.22, 'flash');
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 8, 40), new THREE.MeshBasicMaterial({ color: COLORS.cyan, transparent: true }));
  ring.rotation.x = Math.PI / 2; add(ring, new V3(), 0.45, 'ring');
  fxLights.flash(new V3(c.x, c.y + 0.6, c.z), 0xffd27a, 30, 14, 0.25);
}
function updateParticles(dt) {
  fxLights.update(dt);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.t += dt; const k = p.t / p.life; const m = p.mesh;
    if (p.kind === 'conf') { p.vel.y -= 9 * dt; p.vel.multiplyScalar(1 - 1.6 * dt); m.position.addScaledVector(p.vel, dt); if (m.position.y < 0.03) { m.position.y = 0.03; p.vel.set(0, 0, 0); } m.rotation.x += p.spin.x * dt; m.rotation.y += p.spin.y * dt; m.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; }
    else if (p.kind === 'foam') { p.vel.multiplyScalar(1 - 2.5 * dt); p.vel.y -= 1.5 * dt; m.position.addScaledVector(p.vel, dt); m.scale.setScalar(p.s0 * (0.6 + k * 1.4)); m.material.opacity = 1 - k; }
    else if (p.kind === 'drop') { p.vel.y -= 18 * dt; m.position.addScaledVector(p.vel, dt); m.material.opacity = 1 - k; }
    else if (p.kind === 'flash') { m.scale.setScalar(0.5 + k * (p.radius * 0.8 - 0.5)); m.material.opacity = 0.9 * (1 - k); }
    else if (p.kind === 'ring') { m.scale.setScalar(0.2 + k * (p.radius - 0.2)); m.material.opacity = 1 - k; } // anel termina exatamente no raio de dano
    else if (p.kind === 'light') { m.intensity = 30 * (1 - k); }
    else if (p.kind === 'mag') { const g = groundAt(m.position.x, m.position.z, m.position.y) + 0.06; p.vel.y -= 14 * dt; m.position.addScaledVector(p.vel, dt); if (m.position.y <= g) { m.position.y = g; p.vel.set(0, 0, 0); p.spin.set(0, 0, 0); } m.rotation.x += p.spin.x * dt; m.rotation.z += p.spin.z * dt; m.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; }
    else if (p.kind === 'wisp') { m.position.addScaledVector(p.vel, dt); m.scale.setScalar(p.s0 * (1 + k)); m.material.opacity = 0.3 * (1 - k); }
    else if (p.kind === 'corn') { const g = groundAt(m.position.x, m.position.z, m.position.y) + 0.04; p.vel.y -= 12 * dt; m.position.addScaledVector(p.vel, dt); if (m.position.y <= g) { m.position.y = g; p.vel.y = Math.abs(p.vel.y) > 1.5 ? -p.vel.y * 0.35 : 0; p.vel.x *= 0.6; p.vel.z *= 0.6; p.spin.multiplyScalar(0.6); } m.rotation.x += p.spin.x * dt; m.rotation.z += p.spin.z * dt; m.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; } // pipoca quicando
    else if (p.kind === 'smoke') { p.vel.multiplyScalar(1 - 1.5 * dt); p.vel.y += 0.6 * dt; m.position.addScaledVector(p.vel, dt); m.scale.setScalar(p.s0 * (1 + k * 2.2)); m.material.opacity = 0.7 * (1 - k); }
    else if (p.kind === 'spark') { p.vel.y -= 6 * dt; m.position.addScaledVector(p.vel, dt); m.material.opacity = 0.55 * (1 - k); m.scale.setScalar(1 - k * 0.35); }
    else if (p.kind === 'natal') {
      p.vel.y -= 2.2 * dt; p.vel.multiplyScalar(1 - 1.8 * dt);
      m.position.addScaledVector(p.vel, dt);
      m.position.x += Math.sin(p.t * 6 + p.drift) * 0.25 * dt;
      m.rotation.x += p.spin.x * dt; m.rotation.y += p.spin.y * dt; m.rotation.z += p.spin.z * dt;
      m.material.opacity = k > 0.6 ? (1 - k) / 0.4 : 1;
      m.scale.setScalar(p.s0 * (1 - k * 0.35));
    }
    else if (p.kind === 'goldflake') {
      const g = groundAt(m.position.x, m.position.z, m.position.y) + 0.02;
      p.vel.y -= 10 * dt; p.vel.x *= 1 - 1.4 * dt; p.vel.z *= 1 - 1.4 * dt;
      m.position.addScaledVector(p.vel, dt);
      if (m.position.y <= g) { m.position.y = g; p.vel.y = 0; p.vel.x *= 0.35; p.vel.z *= 0.35; }
      if (p.spin) { m.rotation.x += p.spin.x * dt; m.rotation.y += p.spin.y * dt; m.rotation.z += p.spin.z * dt; }
      m.material.opacity = k > 0.55 ? 0.95 * (1 - (k - 0.55) / 0.45) : 0.95;
      m.scale.setScalar((p.s0 || 1) * (1 - k * 0.3));
    }
    else if (p.kind === 'ray') { m.position.addScaledVector(p.vel, dt); const s = (p.flash ? 0.4 + k * 2.4 : p.ring ? 0.4 + k * (RAY_MOVE.radius / 0.2) : (p.s0 || 1) * (1 - k * 0.3)); m.scale.setScalar(s); if (m.material) m.material.opacity = (p.flash ? 0.95 : 0.8) * (1 - k); }
    else if (p.kind === 'raylight') { m.intensity = 12 * (1 - k); }
    if (k >= 1) { if (p.kind === 'natal') natalLive--; scene.remove(m); if (m.material && m.material.dispose && !m.userData.keepMat) m.material.dispose(); if (m.geometry && !m.userData.keepGeo && (p.kind === 'flash' || p.kind === 'ring' || p.kind === 'ray')) m.geometry.dispose(); particles.splice(i, 1); }
  }
}
// pré-visualização da trajetória
const arcGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: Math.ceil(Math.max(NADE.fuse, POKE.fuse) / NADE.step) + 1 }, () => new V3()));
const arcLine = new THREE.Line(arcGeo, new THREE.LineDashedMaterial({ color: COLORS.cyan, dashSize: 0.25, gapSize: 0.15, transparent: true, opacity: 0.9, depthTest: false }));
arcLine.renderOrder = 10; arcLine.visible = false; arcLine.frustumCulled = false; scene.add(arcLine);
const arcMark = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 28), new THREE.MeshBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthTest: false }));
arcMark.rotation.x = -Math.PI / 2; arcMark.visible = false; arcMark.renderOrder = 10; scene.add(arcMark);
function updateArc() {
  const pos = throwOrigin(), vel = throwVelocity(throwPower());
  const pts = arcGeo.attributes.position, steps = Math.round((player.pokeballs > 0 ? POKE.fuse : NADE.fuse) / NADE.step);
  for (let i = 0; i <= steps; i++) {
    pts.setXYZ(i, pos.x, pos.y, pos.z);
    if (i < steps) PHYS.stepNade(pos, vel, NADE.step);
  }
  arcGeo.setDrawRange(0, steps + 1);
  pts.needsUpdate = true; arcLine.computeLineDistances(); arcGeo.computeBoundingSphere();
  arcMark.position.set(pos.x, pos.y - NADE.r + 0.04, pos.z); arcMark.visible = true; arcLine.visible = true;
}
function startCharge() { const p = player; if (p && p.alive && !emote.on && p.stunUntil > gameTime) { flashMsg('Levou choque · espere passar'); return; }
  if (spawnShielded(p)) return;
  if (emote.on || !p || !p.alive || (p.nades <= 0 && !(p.pokeballs > 0)) || p.charging) { if (!emote.on && p && p.alive && p.nades <= 0 && !p.charging) flashMsg('Sem Copo Bomba! Pegue um copo vermelho'); return; } p.charging = true; p.chargeStart = gameTime; }
function chargePower() { return clamp((gameTime - player.chargeStart) / NADE.charge, 0, 1); }
const throwPower = () => 0.15 + 0.85 * chargePower();
function releaseCharge() {
  const p = player; if (!p || !p.charging) return;
  const origin = throwOrigin(), vel = throwVelocity(throwPower());
  p.charging = false; arcLine.visible = arcMark.visible = false;
  fp.cup.visible = false;
  if (!p.alive || emote.on) return;
  if (p.stunUntil > gameTime) { flashMsg('Levou choque · espere passar'); return; } // levou choque segurando o copo: não joga nem gasta
  if (spawnShielded(p)) return;
  fp.cupReleasePos = fp.cup.position.clone(); fp.cupReleaseRot = fp.cup.quaternion.clone();
  if (p.pokeballs > 0) throwPokeball(p, origin, vel); else throwGrenade(p, origin, vel);
  fp.cupThrowT = 0.25;
}
function botThrow(b, t) {
  if (spawnShielded(b)) return;
  const p = profileOf(b), from = center(b, 1.6), tp = t.pos, tv = t.vel || { x: 0, y: 0, z: 0 };
  const to = new V3(tp.x + (tv.x || 0) * p.nadeLead + rand(-p.nadeErr, p.nadeErr), tp.y + 0.2, tp.z + (tv.z || 0) * p.nadeLead + rand(-p.nadeErr, p.nadeErr));
  const dx = to.x - from.x, dz = to.z - from.z, dist = Math.hypot(dx, dz); const T = 0.55 + dist / 16; const g = -NADE.grav;
  const vel = new V3(dx / T, (to.y - from.y + 0.5 * g * T * T) / T, dz / T);
  throwGrenade(b, from, vel); b.nextNade = gameTime + nadeCooldown(p);
}

function wisp(p) { // rastro do fantasminha
  const m = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color: 0xcffbff, transparent: true, opacity: 0.3, depthWrite: false }));
  m.position.set(p.x + rand(-0.25, 0.25), p.y + rand(0.2, 0.5), p.z + rand(-0.25, 0.25)); scene.add(m);
  particles.push({ mesh: m, vel: new V3(0, 0.25, 0), life: 0.9, t: 0, kind: 'wisp', s0: rand(1.2, 1.8) });
}
// ---------------- Bazuca do Chiqueiro (foguetes) ----------------

// ---------------- Disco Voador (shared/disc.js: quica 3 vezes, o 4º contato destrói) ----------------
function makeUfo(s = 1) { // discão prateado, cúpula de vidro com um ETzinho dentro e luzinhas em volta
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const put = (geo, mat, x, y, z, ol = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); body.add(m); if (ol) outline(m, ol); return m; };
  put(new THREE.SphereGeometry(0.24, 20, 10), toon(0xc9d1d9), 0, 0, 0, 0.012).scale.set(1, 0.26, 1);
  put(new THREE.TorusGeometry(0.235, 0.022, 8, 28), toon(0x7a8794), 0, 0, 0).rotation.x = Math.PI / 2;
  put(new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x7df9ff, transparent: true, opacity: 0.75 }), 0, 0.035, 0, 0.006);
  put(new THREE.SphereGeometry(0.045, 10, 8), toon(0x7be08a), 0, 0.07, 0); // ETzinho
  put(new THREE.CylinderGeometry(0.09, 0.06, 0.03, 14), basic(0xfff27a), 0, -0.065, 0); // luz de baixo
  const lights = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; lights.push(put(new THREE.SphereGeometry(0.022, 8, 6), basic(i % 2 ? 0xff4a6a : 0x7df9ff), Math.cos(a) * 0.235, 0.012, Math.sin(a) * 0.235)); }
  g.userData.body = body; g.userData.lights = lights; g.scale.setScalar(s);
  return g;
}
const discs = [];
function spawnDiscFx(d) { const mesh = makeUfo(1.3); mesh.position.copy(d.pos); scene.add(mesh); d.mesh = mesh; discs.push(d); }
function launchDisc(e, origin, dir) {
  if (online && e.isPlayer) { netEv(['dk', v3a(origin), v3a(dir), +(performance.now() / 1000).toFixed(3)]); return; } // o servidor cria o disco ('dl')
  spawnDiscFx({ owner: e, pos: origin.clone().addScaledVector(dir, 0.5), dir: dir.clone(), bounces: 0, t: 0 });
}
function discBounceFx(p, last) { puff(p, last ? 0xff9fb0 : 0x7df9ff); const v = distVol(p); tone('triangle', 1500, 900, 0.07, 0.12 * v); if (last) noise(0.12, 2600, 0.25 * v, 'bandpass'); }
function removeDisc(i, at, hit) { const d = discs[i]; (window.__discLog ||= []).push(hit ? 'hit' : 'x'); scene.remove(d.mesh); discs.splice(i, 1); discBounceFx(at || d.pos, true); burst(at || d.pos, 0.8); }
function updateDiscs(dt) {
  const W = WEAPONS[DISC_W];
  for (let i = discs.length - 1; i >= 0; i--) {
    const d = discs[i];
    if (!d.net && deflectLocal(d, dt, DISC.speed)) { d.pos.addScaledVector(d.dir, DISC.speed * dt); d.mesh.position.copy(d.pos); continue; }
    const from = d.pos.clone(), hits = stepDisc(PHYS, d, dt);
    d.mesh.position.copy(d.pos); const ud = d.mesh.userData; ud.body.rotation.y += dt * 14; d.mesh.rotation.z = Math.sin(gameTime * 9 + i) * 0.12; // gira e balança
    ud.lights.forEach((l, k) => { l.visible = Math.floor(gameTime * 10 + k) % 2 === 0; });
    for (const h of hits) if (!h.dead) { discBounceFx(new V3(h.pos.x, h.pos.y, h.pos.z), false); (window.__discLog ||= []).push('b'); } // testes: quiques
    if (d.net) { if (d.dead) { scene.remove(d.mesh); discs.splice(i, 1); } continue; } // online: o fim vem do servidor ('dx')
    // offline: acerta quem estiver no caminho deste passo (pode ter dobrado num quique)
    const pts = [from, ...hits.map((h) => new V3(h.pos.x, h.pos.y, h.pos.z)), d.pos.clone()]; let hit = null;
    for (let k = 0; k < pts.length - 1 && !hit; k++) {
      const a = pts[k], seg = pts[k + 1].clone().sub(a), L = seg.length(); if (L < 1e-5) continue; seg.divideScalar(L);
      for (const t of entities) { if (t === d.owner || !t.alive || friends(t, d.owner)) continue; for (const [y, r, head] of [[1.5, 0.5, true], [0.8, 0.58, false]]) { const tt = raySphere(a, seg, center(t, y), r + DISC.r * 0.5); if (tt > 0 && tt <= L && (!hit || tt < hit.tt)) hit = { t, tt, head, at: a.clone().addScaledVector(seg, tt), from: a, dir: seg }; } }
    }
    if (hit) {
      const rawW = d.owner && d.owner.isPlayer ? gunOf(d.owner, DISC_W) : W;
      const raw = rawW.dmg * (hit.head ? rawW.headMul : 1);
      const met = bulletOnShield(hit.t, modelYaw(hit.t), hit.from, hit.dir, hit.tt, 'disco', raw);
      removeDisc(i, hit.at, true); applyShieldHurt(hit.t, met.shield, met.blocked);
      if (met.dmg > 0) damage(hit.t, met.dmg, d.owner, DISC_W, hit.head); continue;
    }
    if (d.dead) removeDisc(i, d.pos, false);
  }
}
// ---------------- Ray Gun (shared/ray.js: quica 3 vezes, estouro curto) ----------------
const rays = [];
const rayBoltGeo = new THREE.SphereGeometry(0.16, 10, 8);
const rayCoreGeo = new THREE.SphereGeometry(0.09, 8, 6);
const raySparkGeo = new THREE.SphereGeometry(0.05, 6, 4);
const rayTrailGeo = new THREE.SphereGeometry(0.07, 6, 4);
const rayFlashGeo = new THREE.SphereGeometry(0.36, 10, 8);
const rayRingGeo = new THREE.TorusGeometry(0.22, 0.04, 6, 18);
function makeRayBolt() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(rayBoltGeo, new THREE.MeshBasicMaterial({ color: 0xb6ff7a, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  body.scale.set(0.85, 0.85, 2.5); g.add(body);
  const core = new THREE.Mesh(rayCoreGeo, new THREE.MeshBasicMaterial({ color: 0xf4fff0, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(core);
  g.userData.lamp = fxLights.attach(g, 0x39ff6a, 2.2, 6); g.userData.body = body;
  return g;
}
function dropRayMesh(mesh) {
  scene.remove(mesh);
  mesh.traverse((o) => { if (o.material && o.material.dispose) o.material.dispose(); });
}
function spawnRay(d) {
  d.mesh = makeRayBolt(); d.mesh.position.copy(d.pos); scene.add(d.mesh);
  d.trail = 0; rays.push(d); return d;
}
function launchRay(e, origin, dir) {
  if (online && e.isPlayer) { netEv(['ry', v3a(origin), v3a(dir), +(performance.now() / 1000).toFixed(3)]); return; }
  spawnRay({ owner: e, pos: origin.clone().addScaledVector(dir, 0.45), dir: dir.clone().normalize(), bounces: 0, t: 0, traveled: 0 });
}
function clearRays() {
  for (const r of rays) dropRayMesh(r.mesh);
  rays.length = 0;
}
function rayMat(color, opacity = 0.9) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
}
function raySpark(p, color, n = 8) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(raySparkGeo, rayMat(color));
    m.userData.keepGeo = true;
    m.position.copy(p); scene.add(m);
    particles.push({ mesh: m, vel: new V3(rand(-1, 1), rand(0.2, 1.4), rand(-1, 1)).multiplyScalar(rand(2, 5)), life: rand(0.16, 0.28), t: 0, kind: 'ray', s0: rand(0.7, 1.2) });
  }
}
function rayBurst(c) {
  const add = (mesh, vel, life, extra = {}) => { mesh.userData.keepGeo = true; mesh.position.copy(c); scene.add(mesh); particles.push({ mesh, vel, life, t: 0, kind: 'ray', radius: RAY_MOVE.radius, ...extra }); };
  add(new THREE.Mesh(rayFlashGeo, rayMat(0xd8ffb0, 0.95)), new V3(), 0.16, { s0: 1, flash: true });
  const ring = new THREE.Mesh(rayRingGeo, rayMat(0x39ff6a, 1));
  ring.lookAt(camera.position); add(ring, new V3(), 0.22, { s0: 1, ring: true });
  raySpark(c, 0x7dff6a, 8);
  fxLights.flash(c, 0x39ff6a, 12, 4.5, 0.14);
}
function rayNick(at, owner) {
  if (!owner || !owner.alive || state === 'over') return;
  const w = owner.isPlayer ? gunOf(owner, RAY) : WEAPONS[RAY];
  const o = { ...raySplash(w), wIdx: RAY };
  const los = () => true;
  for (const h of explosionHits(at, o, [owner], los, owner, false, null)) {
    if (h.dmg > 0) damage(owner, h.dmg, owner, RAY, false, false, 0, at);
  }
}
function rayBlast(c, owner, direct = null) {
  rayBurst(c);
  if (player) at3(c, () => sfx.rayHit(clamp(1 - c.distanceTo(player.pos) / 28, 0.2, 1)));
  if (state === 'over') return;
  const w = owner && owner.isPlayer ? gunOf(owner, RAY) : WEAPONS[RAY];
  const o = { ...raySplash(w), wIdx: RAY };
  const los = (a, b) => losClear(new V3(a.x, a.y, a.z), new V3(b.x, b.y, b.z));
  const ents = invMode() ? entities.filter((x) => x.zt || x === owner) : entities;
  for (const h of explosionHits(c, o, ents, los, owner, teamMode(), direct)) {
    const e = h.e;
    const met = splashOnShield(e, modelYaw(e), c, h.dmg, e === owner, e === direct);
    if (met.knockMul !== 1) { h.knock.x *= met.knockMul; h.knock.y *= met.knockMul; h.knock.z *= met.knockMul; }
    e.vel.x += h.knock.x; e.vel.z += h.knock.z; e.vel.y = Math.max(e.vel.y, h.knock.y); e.onGround = false;
    if (e.isPlayer) lastKnock = gameTime;
    applyShieldHurt(e, met.shield, met.blocked);
    if (met.dmg > 0) damage(e, met.dmg, owner, RAY, !!(direct && e === direct && rayImpactHead(direct, c)), false, 0, c);
  }
}
function updateRays(dt) {
  for (let i = rays.length - 1; i >= 0; i--) {
    const r = rays[i];
    const from = r.pos.clone(), hits = stepRay(PHYS, r, dt);
    r.mesh.position.copy(r.pos);
    if (r.dir && r.dir.x != null) r.mesh.quaternion.setFromUnitVectors(new V3(0, 0, 1), new V3(r.dir.x, r.dir.y, r.dir.z).normalize());
    const ud = r.mesh.userData;
    if (ud.body) ud.body.scale.z = 2.35 + Math.sin(gameTime * 28 + i) * 0.28;
    if (ud.lamp) ud.lamp.intensity = 1.2 + Math.sin(gameTime * 22) * 0.4;
    r.trail = (r.trail || 0) + dt;
    if (r.trail > 0.028) {
      r.trail = 0;
      const m = new THREE.Mesh(rayTrailGeo, rayMat(0x39ff6a, 0.55));
      m.userData.keepGeo = true;
      m.position.copy(from); scene.add(m);
      particles.push({ mesh: m, vel: new V3(), life: 0.14, t: 0, kind: 'ray', s0: 1 });
    }
    for (const h of hits) if (!h.dead) { const at = new V3(h.pos.x, h.pos.y, h.pos.z); raySpark(at, 0xc6ff8a, 6); at3(at, () => sfx.rayBounce(distVol(at))); if (!r.net) rayNick(at, r.owner); }
    if (r.net) { if (r.dead) { dropRayMesh(r.mesh); rays.splice(i, 1); } continue; }
    const pts = [from, ...hits.map((h) => new V3(h.pos.x, h.pos.y, h.pos.z)), r.pos.clone()];
    let hit = null;
    for (let k = 0; k < pts.length - 1 && !hit; k++) {
      const a = pts[k], seg = pts[k + 1].clone().sub(a), L = seg.length(); if (L < 1e-5) continue; seg.divideScalar(L);
      for (const t of entities) {
        if (!t.alive || t === r.owner) continue;
        if (friends(t, r.owner)) continue;
        const pad = 0.16 * (t.size || 1);
        const tt = rayCapsule(a, seg, L, t.pos, pad, t.crouch || 0);
        if (tt !== null && tt <= L && (!hit || tt < hit.tt)) hit = { t, at: a.clone().addScaledVector(seg, tt) };
      }
    }
    if (hit) { dropRayMesh(r.mesh); rays.splice(i, 1); rayBlast(hit.at, r.owner, hit.t); continue; }
    if (r.dead) { const at = r.pos.clone(); dropRayMesh(r.mesh); rays.splice(i, 1); rayBlast(at, r.owner, null); }
  }
}
// ---------------- Estilingue de Ovo (shared/egg.js: voa em arco e quebra no 1º contato) ----------------
const eggGeo = new THREE.SphereGeometry(0.07, 12, 10);
function makeEgg() { const m = new THREE.Mesh(eggGeo, toon(0xfff3dc)); m.scale.set(1, 1.3, 1); outline(m, 0.006); return m; }
const eggs = [], eggStains = []; let eggSplatUntil = 0, eggSplatBlobs = [], eggTex = null;
function spawnEggFx(g) { g.mesh = makeEgg(); g.mesh.position.copy(g.pos); scene.add(g.mesh); g.spin = rand(8, 14); eggs.push(g); }
function launchEgg(e, origin, dir, k) {
  if (online && e.isPlayer) { netEv(['eg', v3a(origin), v3a(dir), +k.toFixed(3), +(performance.now() / 1000).toFixed(3)]); return; } // o servidor cria o ovo ('el')
  spawnEggFx({ owner: e, pos: origin.clone(), vel: dir.clone().multiplyScalar(eggSpeed(k)), k, t: 0 });
}
function eggBreakFx(p, onBody) { puff(p, 0xffd23f); puff(p, 0xfff8e8); if (player) at3(p, () => sfx.splat(distVol(p))); (window.__eggLog ||= []).push(onBody ? 'hit' : 'wall'); }
function eggStain(p, n) { // mancha de ovo na parede/chão: some em EGG.stain s
  eggTex ||= canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = 'rgba(255,250,235,.85)'; for (const [cx, cy, r] of [[64, 64, 40], [40, 52, 20], [88, 76, 22], [58, 92, 18], [84, 42, 16], [36, 84, 14]]) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
    const gr = x.createRadialGradient(60, 60, 2, 64, 64, 22); gr.addColorStop(0, '#ffd23f'); gr.addColorStop(1, '#f0a019'); x.fillStyle = gr; x.beginPath(); x.arc(64, 64, 22, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(56, 56, 6, 0, Math.PI * 2); x.fill();
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ map: eggTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.copy(p).addScaledVector(n, 0.02); m.lookAt(p.clone().add(n)); m.rotateZ(rand(0, 6.28)); scene.add(m); eggStains.push({ m, t: 0 });
  if (eggStains.length > 24) { const o = eggStains.shift(); scene.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); }
}
function eggHit(t, g, head, from = null, dir = null, tt = 0) {
  const raw = eggDmg(g.owner && g.owner.isPlayer ? gunOf(g.owner, EGG_W) : WEAPONS[EGG_W], g.k, head);
  const met = from && dir ? bulletOnShield(t, modelYaw(t), from, dir, tt, 'estilingue', raw) : { dmg: raw, shield: 0, blocked: 0 };
  applyShieldHurt(t, met.shield, met.blocked);
  const ok = t.alive && gameTime >= t.invulnUntil && !friends(t, g.owner) && met.dmg > 0;
  if (met.dmg > 0) damage(t, met.dmg, g.owner, EGG_W, head);
  if (ok && t.alive) { t.eggUntil = gameTime + EGG.splat; if (t.isPlayer) eggSplat(EGG.splat); }
}
function updateEggs(dt) {
  for (let i = eggs.length - 1; i >= 0; i--) {
    const g = eggs[i];
    if (g.gone) { g.t += dt; if (g.t > EGG.life + 1) { scene.remove(g.mesh); eggs.splice(i, 1); } continue; } // online: esperando o 'ex'
    if (!g.net && deflectLocal(g, dt, g.vel ? g.vel.length() : 12)) continue;
    const st = stepEgg(PHYS, g, dt);
    g.mesh.position.copy(g.pos); g.mesh.rotation.x += g.spin * dt; g.mesh.rotation.z += g.spin * 0.4 * dt; // ovo girando no ar
    if (g.net) { if (g.dead) { g.gone = true; g.mesh.visible = false; } continue; } // online: a quebra vem do servidor ('ex')
    const a = new V3(st.from.x, st.from.y, st.from.z), seg = g.pos.clone().sub(a), L = seg.length(); let hit = null;
    if (L > 1e-5) { seg.divideScalar(L);
      for (const t of entities) { if (t === g.owner || !t.alive || friends(t, g.owner)) continue; for (const [y, r, head] of [[1.5, 0.5, true], [0.8, 0.58, false]]) { const tt = raySphere(a, seg, center(t, y), r + EGG.pad); if (tt > 0 && tt <= L && (!hit || tt < hit.tt)) hit = { t, tt, head, at: a.clone().addScaledVector(seg, tt), from: a, dir: seg }; } } }
    if (hit) { scene.remove(g.mesh); eggs.splice(i, 1); eggBreakFx(hit.at, true); eggHit(hit.t, g, hit.head, hit.from, hit.dir, hit.tt); continue; }
    if (g.dead) { scene.remove(g.mesh); eggs.splice(i, 1); eggBreakFx(g.pos.clone(), false); if (st.wall) eggStain(new V3(st.wall.pos.x, st.wall.pos.y, st.wall.pos.z), new V3(st.wall.n.x, st.wall.n.y, st.wall.n.z)); }
  }
  for (let i = eggStains.length - 1; i >= 0; i--) { const s = eggStains[i]; s.t += dt; s.m.material.opacity = 1 - sstep(EGG.stain - 1.5, EGG.stain, s.t); if (s.t >= EGG.stain) { scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); eggStains.splice(i, 1); } }
}
// tela suja: 3 a 5 manchas (uma perto da mira) com escorridos que crescem; some no último meio segundo
function eggSplat(dur) {
  eggSplatUntil = gameTime + dur; eggSplatBlobs = [];
  const n = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const c = i === 0, x = c ? 240 + rand(-60, 60) : rand(40, 440), y = c ? 135 + rand(-35, 25) : rand(30, 220);
    eggSplatBlobs.push({ x, y, r: rand(28, 48), drips: Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => ({ dx: rand(-0.7, 0.7), w: rand(6, 12), v: rand(0.6, 1.2) })), yolk: Math.random() < 0.8 });
  }
  sfx.splat(1);
}
function drawEggSplat() {
  const cv = $('eggcanvas'); if (!cv) return; const x = cv.getContext('2d'), dur = EGG.splat, t = clamp(dur - (eggSplatUntil - gameTime), 0, dur);
  x.clearRect(0, 0, cv.width, cv.height);
  for (const b of eggSplatBlobs) {
    x.fillStyle = 'rgba(255,250,235,.6)';
    for (const [ox, oy, k] of [[0, 0, 1], [-0.5, -0.2, 0.6], [0.55, 0.15, 0.55], [0.1, 0.5, 0.5], [-0.3, 0.45, 0.45]]) { x.beginPath(); x.arc(b.x + ox * b.r, b.y + oy * b.r, b.r * k, 0, Math.PI * 2); x.fill(); }
    b.drips.forEach((d, j) => { const len = (40 + 160 * t / dur) * d.v, dx = b.x + d.dx * b.r, w = d.w;
      x.fillStyle = 'rgba(255,250,235,.55)'; x.beginPath(); x.roundRect(dx - w / 2, b.y, w, len, w / 2); x.fill();
      if (j === 0 && b.yolk) { x.fillStyle = 'rgba(255,200,40,.7)'; x.beginPath(); x.arc(dx, b.y + len - w / 2, w * 0.6, 0, Math.PI * 2); x.fill(); } });
    if (b.yolk) { const gr = x.createRadialGradient(b.x - 4, b.y - 4, 2, b.x, b.y, b.r * 0.45); gr.addColorStop(0, '#ffd23f'); gr.addColorStop(1, '#f0a019'); x.fillStyle = gr; x.beginPath(); x.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(b.x - b.r * 0.15, b.y - b.r * 0.15, b.r * 0.1, 0, Math.PI * 2); x.fill(); }
  }
}
// ---------------- Lança-Milho (shared/corn.js: grão cai de leve e estoura em 3 pipocas em sequência) ----------------
const kernelGeo = new THREE.SphereGeometry(0.05, 8, 6), popGeo = new THREE.IcosahedronGeometry(0.05, 0);
const corns = [], cornPops = []; let cornId = 1;
function spawnCornFx(g) { const m = new THREE.Mesh(kernelGeo, toon(0xffd23f)); m.scale.set(1, 1.25, 0.85); outline(m, 0.006); m.position.copy(g.pos); scene.add(m); g.mesh = m; corns.push(g); }
function launchCorn(e, origin, dir) {
  if (online && e.isPlayer) { netEv(['cn', v3a(origin), v3a(dir), +(performance.now() / 1000).toFixed(3)]); return; } // o servidor cria os grãos ('cl')
  const id0 = cornId; cornId += CORN.grains;
  cornDirs(dir, id0).forEach((v, k) => spawnCornFx({ id: id0 + k, owner: e, pos: new V3(origin.x + v.x * 0.5, origin.y + v.y * 0.5 - 0.1, origin.z + v.z * 0.5), vel: new V3(v.x, v.y, v.z).multiplyScalar(CORN.speed), t: 0 }));
}
function popFx(c) { // estouro de pipoca: poc, pipocas voando, clarãozinho amarelo
  window.__cornPops = (window.__cornPops || 0) + 1; if (player) at3(c, () => sfx.pipoca(distVol(c)));
  if (player) shake = Math.max(shake, clamp(1 - c.distanceTo(player.pos) / 6, 0, 1) * 0.15);
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(popGeo, new THREE.MeshBasicMaterial({ color: i % 3 ? 0xfff6dc : 0xffe7a0, transparent: true })); m.scale.set(rand(0.8, 1.3), rand(0.7, 1.1), rand(0.8, 1.3)); m.position.copy(c); scene.add(m); particles.push({ mesh: m, vel: new V3(rand(-1, 1), rand(0.6, 1.4), rand(-1, 1)).normalize().multiplyScalar(rand(2, 5)), life: rand(1.2, 1.8), t: 0, kind: 'corn', spin: new V3(rand(-10, 10), 0, rand(-10, 10)) }); }
  const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.9 })); fl.position.copy(c); scene.add(fl); particles.push({ mesh: fl, vel: new V3(), life: 0.12, t: 0, kind: 'flash', radius: 0.6 });
}
function updateCorn(dt) {
  for (let i = corns.length - 1; i >= 0; i--) {
    const g = corns[i];
    if (!g.net && g.pos && g.pos.clone && deflectLocal(g, dt, CORN.speed)) { g.mesh.position.copy(g.pos); g.mesh.rotation.x += dt * 14; g.mesh.rotation.z += dt * 9; continue; }
    const h = stepCorn(PHYS, g, dt, g.net ? [] : entities, (t) => (t === g.owner && g.t < 0.15) || friends(t, g.owner));
    g.mesh.position.copy(g.pos); g.mesh.rotation.x += dt * 14; g.mesh.rotation.z += dt * 9;
    const sw = g.t > CORN.fuse - 0.1 ? 1 + (g.t - CORN.fuse + 0.1) * 5 : 1; g.mesh.scale.set(sw, 1.25 * sw, 0.85 * sw); // incha antes de estourar
    if (g.net) { if (h || g.t > 1.5) { scene.remove(g.mesh); corns.splice(i, 1); } continue; } // online: o estouro vem do servidor ('bm' tipo 'c')
    if (!h) continue; scene.remove(g.mesh); corns.splice(i, 1);
    popChain(PHYS, h.pos, h.n, g.id).forEach((p, k) => cornPops.push({ at: gameTime + k * CORN.gap, pos: new V3(p.x, p.y, p.z), owner: g.owner, direct: k ? null : h.e }));
  }
  for (let i = cornPops.length - 1; i >= 0; i--) { const q = cornPops[i]; if (gameTime < q.at) continue; cornPops.splice(i, 1); const pop = popOpts(CORN_W); if (q.owner && q.owner.pap) pop.maxDmg = cornPopDmg(papTierOf(q.owner, CORN_W)); blast(q.pos, q.owner, pop, q.direct); }
}
const gifts = []; let giftId = 1;
function spawnGiftFx(g) { const m = makeGiftBox(g.id || giftId, 1.8); m.position.copy(g.pos); scene.add(m); g.mesh = m; gifts.push(g); }
function launchGift(e, origin, dir) {
  if (online && e.isPlayer) { netEv(['gp', v3a(origin), v3a(dir), +(performance.now() / 1000).toFixed(3)]); return; }
  const id = giftId++;
  const n = (dir.clone ? dir.clone() : new V3(dir.x, dir.y, dir.z)).normalize();
  spawnGiftFx({ id, owner: e, pos: new V3(origin.x + n.x * 0.45, origin.y + n.y * 0.45 - 0.08, origin.z + n.z * 0.45), vel: n.multiplyScalar(GIFT.speed), t: 0 });
}
function giftFx(c, radius = GIFT.radius) {
  blastFx(c, radius);
  if (player) { sfx.giftJingle(clamp(1 - c.distanceTo(player.pos) / 40, 0.15, 1)); sfx.giftHo(clamp(1 - c.distanceTo(player.pos) / 28, 0.12, 0.85)); }
  const ribCols = [0xc62828, 0x1b7a3a, 0xf2c94c, 0x2b8fd8, 0xffffff];
  const ribGeo = new THREE.PlaneGeometry(0.28, 0.06);
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(ribGeo, new THREE.MeshBasicMaterial({ color: ribCols[i % ribCols.length], side: THREE.DoubleSide, transparent: true }));
    const v = new V3(rand(-1, 1), rand(0.4, 1.7), rand(-1, 1)).normalize().multiplyScalar(rand(5, 14));
    m.position.copy(c); scene.add(m); particles.push({ mesh: m, vel: v, life: rand(1.5, 2.4), t: 0, kind: 'conf', spin: new V3(rand(-14, 14), rand(-10, 10), rand(-14, 14)), radius });
  }
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff2c4 : 0xff8a2a, transparent: true, opacity: 0.85 }));
    m.position.copy(c); scene.add(m); particles.push({ mesh: m, vel: new V3(rand(-0.6, 0.6), rand(0.4, 1.2), rand(-0.6, 0.6)), life: rand(0.45, 0.8), t: 0, kind: 'foam', radius });
  }
}
function updateGifts(dt) {
  for (let i = gifts.length - 1; i >= 0; i--) {
    const g = gifts[i];
    if (!g.net && g.pos && g.pos.clone && deflectLocal(g, dt, GIFT.speed)) { g.mesh.position.copy(g.pos); g.mesh.rotation.x += dt * 8; g.mesh.rotation.y += dt * 11; continue; }
    const h = stepGift(PHYS, g, dt, g.net ? [] : entities, (t) => (t === g.owner && g.t < 0.18) || friends(t, g.owner));
    g.mesh.position.copy(g.pos); g.mesh.rotation.x += dt * 8; g.mesh.rotation.y += dt * 11;
    const swell = g.t > GIFT.fuse - 0.15 ? 1 + (g.t - GIFT.fuse + 0.15) * 3 : 1; g.mesh.scale.setScalar(1.8 * swell);
    if (g.net) { if (h || g.t > 2) { scene.remove(g.mesh); gifts.splice(i, 1); } continue; }
    if (!h) continue; scene.remove(g.mesh); gifts.splice(i, 1);
    const pop = giftOpts(GIFT_W); if (g.owner && g.owner.pap) pop.maxDmg = giftBoomDmg(papTierOf(g.owner, GIFT_W));
    blast(new V3(h.pos.x, h.pos.y, h.pos.z), g.owner, pop, h.e); // stepGift devolve {x,y,z} simples; blastFx usa distanceTo
  }
}
const rockets = []; const smokeGeo = new THREE.SphereGeometry(0.14, 8, 6);
function fireTank(p) {
  if (!p.alive || p.stunUntil > gameTime || gameTime < (p.tankNext || 0)) return;
  const latched = !mouseDown && clickLatch && performance.now() - clickLatch < 250;
  if (!(mouseDown || latched) || firedThisPress) return;
  firedThisPress = true; clickLatch = 0;
  p.tankNext = gameTime + TANK.cannon.rate;
  p.invulnUntil = Math.min(p.invulnUntil, gameTime);
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  const origin = camera.position.clone();
  sfx.bazooka(0.85); fp.kick = Math.min(0.2, fp.kick + 0.12); shake = Math.max(shake, 0.18);
  if (online) { netEv(['tc', v3a(origin), v3a(dir)]); return; }
  launchTankShell(p, origin, dir);
}
function launchTankShell(e, origin, dir) {
  const R = TANK.cannon;
  const near = wallDistance(origin, dir, 0.7);
  if (near) { blast(near.point.clone().addScaledVector(dir, -0.12), e, { ...R, wIdx: W_TANK }); return; }
  const start = origin.clone().addScaledVector(dir, 0.6);
  const mesh = makeRocket(1.7); scene.add(mesh); mesh.position.copy(start); mesh.lookAt(start.clone().add(dir));
  rockets.push({ owner: e, pos: start, dir: dir.clone(), mesh, born: gameTime, nextSmoke: 0, spd: R.speed, spec: R, tank: true });
}
function launchRocket(e, origin, dir) {
  const R = e && e.isPlayer ? (gunOf(e, 3).rocket || WEAPONS[3].rocket) : WEAPONS[3].rocket;
  if (!online && e) hearGunshot(entities, origin, e, gameTime);
  if (online && e.isPlayer) { netEv(['r', v3a(origin), v3a(dir), +(performance.now() / 1000).toFixed(3)]); return null; } // o servidor cria o foguete
  const near = wallDistance(origin, dir, 0.7); // colado na parede/chão: explode na hora
  const gHit = gasSim ? gasSim.ray(origin, dir, near ? near.distance : 0.7) : null;
  if (gHit && (!near || gHit.t <= near.distance)) { blast(origin.clone().addScaledVector(dir, Math.max(0, gHit.t - 0.05)), e, { ...R, wIdx: 3 }); return null; }
  if (near) { blast(near.point.clone().addScaledVector(dir, -0.12), e, { ...R, wIdx: 3 }); return null; }
  const start = origin.clone().addScaledVector(dir, 0.6);
  const mesh = makeRocket(1.5); scene.add(mesh); mesh.position.copy(start); mesh.lookAt(start.clone().add(dir));
  const r = { owner: e, pos: start, dir: dir.clone(), mesh, born: gameTime, nextSmoke: 0 };
  rockets.push(r); return r;
}
function updateRockets(dt) {
  const R = WEAPONS[3].rocket;
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i]; const step = (r.spd || R.speed) * dt; let hitT = null, hitE = null, hitLid = null;
    if (r.net) { // online: só visual, quem explode é o servidor
      if (gameTime - r.born > 6.5) { scene.remove(r.mesh); rockets.splice(i, 1); continue; }
      r.pos.addScaledVector(r.dir, step); r.mesh.position.copy(r.pos); r.mesh.children[0].rotation.z += dt * 10; rocketSmoke(r, R); continue;
    }
    if (deflectLocal(r, dt, R.speed)) { r.pos.addScaledVector(r.dir, step); r.mesh.position.copy(r.pos); r.mesh.children[0].rotation.z += dt * 10; continue; }
    const wh = wallDistance(r.pos, r.dir, step + 0.1); if (wh) hitT = wh.distance;
    for (const e of entities) {
      if (!e.alive || (e === r.owner && gameTime - r.born < 0.3)) continue;
      if (friends(e, r.owner)) continue;
      const t = rayCapsule(r.pos, r.dir, step + 0.1, e.pos, ROCKET_PAD, e.crouch, e.cheatBody || null);
      if (t !== null && (hitT === null || t < hitT)) { const blocked = classifyRay(e, modelYaw(e), r.pos, r.dir, t).block; hitT = t; hitE = blocked ? null : e; hitLid = blocked ? e : null; } // face da tampa para o foguete; pé, borda e fresta levam o direto
    }
    if (wh && (hitE || hitLid) && wh.distance < hitT) { hitE = null; hitLid = null; }
    const gHit = gasSim ? gasSim.ray(r.pos, r.dir, (hitT ?? step + 0.1) + 0.02) : null;
    if (gHit && (hitT === null || gHit.t < hitT)) { hitT = gHit.t; hitE = null; hitLid = null; }
    if (hitT !== null || gameTime - r.born > 6) {
      window.__lastBlast = { c: r.pos.clone().addScaledVector(r.dir, Math.max(0, (hitT ?? 0) - 0.05)).toArray(), hit: hitE ? hitE.name : (hitLid ? hitLid.name : null) };
      blast(r.pos.clone().addScaledVector(r.dir, Math.max(0, (hitT ?? 0) - 0.05)), r.owner, { ...(r.spec || R), wIdx: r.tank ? W_TANK : 3 }, hitE);
      if (hitLid) applyShieldHurt(hitLid, SHIELD.rocketFace, 0);
      scene.remove(r.mesh); rockets.splice(i, 1); continue;
    }
    r.pos.addScaledVector(r.dir, step); r.mesh.position.copy(r.pos); r.mesh.children[0].rotation.z += dt * 10;
    rocketSmoke(r, R);
  }
}
function rocketSmoke(r, R) {
  {
    if (gameTime - r.born < 0.06) r.nextSmoke = gameTime; // sem fumaça colada na cara de quem atirou
    if (gameTime - r.nextSmoke > 0.5) r.nextSmoke = gameTime; // relógio sincronizado com o servidor pode pular
    while (r.nextSmoke <= gameTime) { // rastro de fumaça
      const m = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xf2efe8 : 0xd9d4cc, transparent: true, depthWrite: false }));
      m.position.copy(r.pos).addScaledVector(r.dir, -0.35 - (gameTime - r.nextSmoke) * R.speed); scene.add(m); // espalha ao longo do caminho
      particles.push({ mesh: m, vel: new V3(rand(-0.4, 0.4), rand(0, 0.5), rand(-0.4, 0.4)), life: rand(0.7, 1.1), t: 0, kind: 'smoke', s0: rand(0.4, 0.7) });
      r.nextSmoke = (r.nextSmoke || gameTime) + 0.02;
    }
  }
}

// ---------------- Combate ----------------
// Mapas de caixas usam a penetração do servidor. O Breeze usa a malha visual para parar a bala.
function fire(shooter, origin, dir, wIdx, spread, muzzle, mul = 1, hand = 0) {
  if (isHistoria(mode) && shooter && !shooter.zt && shooter.ultForm === 'frenesi' && shooter.ultUntil > gameTime) {
    if (shooter.isPlayer && online) netEv(['qe', 'arm']);
    else if (!online && inv) inv.frenzyArm(shooter);
    return { hit: false, kill: false, kills: 0, wall: false };
  }
  if (isHistoria(mode) && shooter && shooter.eggShock && !shooter.zt) { storyShockPulse(shooter); return { hit: false, kill: false, kills: 0, wall: false }; }
  if (isHistoria(mode) && shooter && !shooter.zt && shooter.eggHideUntil > gameTime) return { hit: false, kill: false, kills: 0, wall: false };
  if (!online && shooter) hearGunshot(entities, origin, shooter, gameTime); // bots surdos (Leitão/Ceva) ignoram; os outros vão investigar, sem atirar no som
  const w = shooter && shooter.isPlayer ? gunOf(shooter, wIdx) : WEAPONS[wIdx]; const res = { hit: false, kill: false, kills: 0, wall: false };
  if (shooter && shooter.model) setExpression(shooter.model, 'angry', 0.5); // cara de brava ao atirar
  const scale = wIdx === BOW ? clamp(Number(mul) || 1, 0.35, 1.3) : 1;
  const hitsBy = new Map(), lids = new Map(), bags = new Map(), dirs = [], heliDmg = new Map(), gasAcc = new Map(), skies = shooter === player ? [] : [...skyHelis(), ...gunshipList().filter((h) => h.owner !== shooter)];
  const targets = entities.filter((e) => e !== shooter && e.alive && !friends(e, shooter)).map((e) => ({ e, p: e.pos, crouch: e.crouch || 0, size: e.zt ? e.size : 1, prone: !!e.down, yaw: e.yaw || 0, spheres: e.hitSpheres || null })); // zumbi grande: hitbox escalada; caído fica deitado; BIG e tanque mandam esferas próprias
  const helis = skies.map((sh) => ({ h: sh, c: sh.pos, r: heliR(sh) }));
  const shotW = isHistoria(mode) ? withEspeto(invMode() ? { ...w, pierce: 8, pierceMul: 0.82 } : w, shooter) : (invMode() ? { ...w, pierce: 8, pierceMul: 0.82 } : w); // Invasão: a bala segue na fila de zumbis (8 corpos, ×0,82 de dano). Espeto Furante soma só no Modo história.
  const shotWorld = currentMap && currentMap.glb ? importedShotWorld : PHYS;
  const natalShot = natalFxFor(shooter, wIdx);
  for (let p = 0; p < w.pellets; p++) {
    const d = dir.clone(); d.x += (Math.random() - 0.5) * 2 * spread; d.y += (Math.random() - 0.5) * 2 * spread; d.z += (Math.random() - 0.5) * 2 * spread; d.normalize(); dirs.push(d);
    const tr = traceShot(shotWorld, origin, d, shotW, targets, helis, scale);
    const gHit = gasSim ? gasSim.ray(origin, d, tr.end) : null;
    if (gHit) { clipTrace(tr, origin, d, gHit); gasAcc.set(gHit.c, (gasAcc.get(gHit.c) || 0) + pelletOnGas(w, gHit.t, scale)); }
    if (!online && pitMode() && shooter && shooter.isPlayer && p === 0) pitMarkShot();
    if (!online && pitMode() && shooter && shooter.isPlayer) {
      const ph = pitRay(origin.x, origin.y, origin.z, d.x, d.y, d.z, tr.end);
      if (ph) { tr.end = ph.t; tr.stop = 'pit'; pitHit(ph.id, wIdx, { ox: origin.x, oy: origin.y, oz: origin.z, dx: d.x, dy: d.y, dz: d.z }); }
    }
    const end = origin.clone().addScaledVector(d, tr.end), vis = p < 4 || shooter.isPlayer;
    if (vis) tracer(muzzle, end, !!w.beam, natalShot);
    if (vis && tr.stop === 'wall' && tr.wallNormal) bulletHole({ p: end, n: tr.wallNormal });
    for (const h of tr.holes) bulletHole(h, vis);
    if (tr.holes.length && vis) at3(shooter.isPlayer ? null : end, () => sfx.wallPen(shooter.isPlayer ? 0.8 : distVol(end) * 0.6));
    if (!online && shooter) { const dgHit = ksDogs.checkBulletHit(origin, d, tr.end, shooter); if (dgHit) { ksDogs.hurt(dgHit.dog, (w.dmg || 20) * scale, shooter); puff(dgHit.point, 0xff9fb0); res.hit = true; if (shooter.isPlayer) sfx.hit(); } } // Porquinhos da Granja: a bala fere o porquinho inimigo no caminho (até onde ela parou)
    let stopped = false;
    for (const h of tr.hits) {
      if (stopped) { h.dmg = 0; continue; }
      const met = bulletOnShield(h.e, modelYaw(h.e), origin, d, h.t, w.key, h.dmg);
      if (met.shield > 0 || met.blocked > 0) { const a = lids.get(h.e) || { shield: 0, blocked: 0 }; a.shield += met.shield; a.blocked += met.blocked; lids.set(h.e, a); }
      h.dmg = met.dmg; if (met.stop) stopped = true;
      if (h.dmg > 0 || met.blocked > 0) puff(origin.clone().addScaledVector(d, h.t), met.blocked > 0 && !(h.dmg > 0) ? 0xc9a36a : 0xff9fb0);
      if (!(h.dmg > 0)) continue;
      const a = hitsBy.get(h.e) || { dmg: 0, head: false, fx: 0 }; a.dmg += h.dmg; a.head = a.head || h.head; a.fx |= (h.walls ? 1 : 0) | (h.bodies ? 2 : 0); hitsBy.set(h.e, a);
      const bag = bags.get(h.e) || []; bag.push(h.dmg); bags.set(h.e, bag);
    }
    if (tr.heli) { heliDmg.set(tr.heli.h, (heliDmg.get(tr.heli.h) || 0) + tr.heli.dmg); puff(end, 0xffe08a); } else if (tr.stop === 'gas') puff(end, 0xffb020); else if (tr.stop === 'wall') puff(end);
    if (shooter.isPlayer) window.__lastTrace = { dir: d.toArray(), end: +tr.end.toFixed(3), stop: tr.stop, holes: tr.holes.length, hits: tr.hits.map((h) => ({ name: h.e.name, dmg: +h.dmg.toFixed(2), head: h.head, walls: h.walls, bodies: h.bodies })) };
  }
  for (const [sh, dmg] of heliDmg) { hurtHeli(dmg, sh); res.hit = true; if (shooter && shooter.isPlayer) sfx.hit(); }
  if (!online && dirs.length) {
    const d0 = dirs[0], dDmg = (w.dmg || 20) * (w.pellets || 1);
    const dfHit = ksDragonfire.checkBulletHit(origin, d0, 140, shooter);
    if (dfHit) { ksDragonfire.hurt(dDmg); puff(dfHit.point, 0x62f2ff); res.hit = true; if (shooter && shooter.isPlayer) sfx.hit(); }
    const swHit = ksSwarm.checkBulletHit(origin, d0, 140, shooter);
    if (swHit) { ksSwarm.hurtDrone(swHit.index, dDmg); puff(swHit.point, 0xffe066); res.hit = true; if (shooter && shooter.isPlayer) sfx.hit(); }
  }
  const mine = !!(online && shooter.isPlayer);
  if (!mine) for (const [ent, n] of lids) applyShieldHurt(ent, n.shield, n.blocked);
  if (mine) { const ev = ['f', v3a(origin), dirs.map(v3a), wIdx, +(performance.now() / 1000).toFixed(3), +renderServerT().toFixed(3)]; if (wIdx === BOW) ev.push(+scale.toFixed(3)); else if (WEAPONS[wIdx] && WEAPONS[wIdx].akimbo) ev.push(hand === 1 ? 1 : 0); netEv(ev); return res; } // dano: servidor. O arco manda a força da puxada. Akimbo manda a mão (0 direita, 1 esquerda).
  if (!online) {
    for (const [e, list] of bags) {
      const open = isSaber(e.weapon) ? guardOpen(ensureSaber(e), gameTime) : null;
      const front = open && inFront(e.yaw, saberSpace(e), e.pos, origin, SABER_KIT.block.half, 120);
      if (!front) continue;
      const pay = payGuard(ensureSaber(e), gameTime, { perfect: open.perfect, dmgEach: list });
      const kept = list.reduce((s, dmg, i) => s + (pay.blocked[i] ? 0 : dmg), 0);
      const agg = hitsBy.get(e);
      if (agg) { agg.dmg = kept; if (kept <= 0) hitsBy.delete(e); }
      if (pay.blocked.some(Boolean)) { saberSfx.parry(open.perfect); saberSparks(center(e, 1.1), open.perfect ? 16 : 8); }
      if (pay.reflect > 0 && shooter && shooter !== e) damage(shooter, pay.reflect, e, e.weapon, false);
    }
  }
  const hurt = new Set(); for (const [e, h] of hitsBy) { if (h.dmg <= 0) continue; res.hit = true; res.wall = res.wall || !!(h.fx & 1); const hp0 = e.hp; if (damage(e, h.dmg, shooter, wIdx, h.head, false, h.fx)) { res.kill = true; res.kills++; } if (e.hp < hp0) hurt.add(e); }
  if (!online && isHistoria(mode)) storyEstalo(shooter, hurt);
  if (w.knock) for (const [e, h] of hitsBy) { if (!e.alive || e.dummy || !hurt.has(e)) continue; const v = shotKnock(w, origin, e.pos, h.dmg, e.zt); if (!v) continue; e.vel.x += v.x; e.vel.z += v.z; e.vel.y = Math.max(e.vel.y, v.y); e.onGround = false; if (e.isPlayer) lastKnock = gameTime; } // Calibre 12: empurrão (mesma conta do servidor)
  if (shooter.isPlayer && res.kills >= 2) feedbackMedal('Collateral', `${res.kills} de uma bala só`);
  if (!online) for (const [c, dmg] of gasAcc) if (noteGasHit(c, dmg, shooter)) res.hit = true;
  if (natalShot && muzzle) natalShotFx(natalShot, muzzle, dirs[0] || dir, shooter === player);
  return res;
}

function damage(t, amount, attacker, wIdx, head, back = false, fx = 0, origin = attacker && attacker !== t && !attacker.fog ? attacker.pos : null, killLabel = null, noReward = false) { // origin: de onde veio o golpe (explosão: o centro dela)
  if (state === 'over') return false; // resultado fechado
  if (!t.alive || gameTime < t.invulnUntil || friends(t, attacker) || bombFrozen(bombS) || (gfLive() && gunfightFrozen(gfS))) return false; // sem fogo amigo; Bomba e Gunfight: sem dano na preparação
  if (!online && t.eggHideUntil > gameTime) return false;
  if (!online && t.zt && t.egg === 'lanche' && !isKnife(wIdx) && wIdx !== W_FALL) return false; // Lancheiro da tarde: só a faca
  if (!online && breadBlocks(t, wIdx, gameTime)) return false; // pãozinho do Oclinhos: segura tiro por 3 s
  if (!online && t.friendly && attacker && !attacker.zt) return false; // Docão amigo: o tiro do player não pega nele
  if (t.zt && t.phaseUntil > gameTime) return false; // Docão Fantasma faseado: imune
  if (t.zt) amount = zombieTaken(t, amount, wIdx === W_FALL); // Chorona chorando apanha menos; aos 25% entra no frenesi extremo
  if (!online && !t.zt && t.hImmuneUntil > gameTime) return false;
  if (!online && attacker && attacker.hDmgUntil > gameTime && t.zt) amount *= 1.25;
  if (!online && isHistoria(mode) && t.zt && !t.friendly && attacker && !attacker.zt && attacker.isPlayer) amount *= tokenMul(attacker);
  if (!online && !t.zt && t.hShieldUntil > gameTime && t.hShield > 0) {
    const use = Math.min(t.hShield, amount); t.hShield -= use; amount -= use;
    if (amount <= 0) { if (t.isPlayer) hurtFlash(); return false; }
  }
  if (!online && compOn()) amount = mitigate(t, amount, head);
  if (!online) amount = subidoTaken(t, amount);
  if (!online) amount *= ksJuggernaut.damageMul(t);
  if (invMode() && !t.zt && attacker && !attacker.zt && !attacker.fog && !(wIdx === RAY && t === attacker) && !(isHistoria(mode) && (t.soul || attacker.soul))) return false; // Invasão: jogador não machuca jogador. A Ray Gun é a exceção leve: o splash pega em quem atirou. Na história, quem está com a alma sugada toma o tiro dos outros.
  if (!online) amount = frenzyTaken(amount, t, gameTime);
  t.hp -= amount; t.lastAttacker = attacker; t.flashUntil = gameTime + 0.12; noteHurt(t, attacker, gameTime); if (!online && attacker && attacker !== t && attacker.fun) notePodiumHurt(attacker.fun, amount); // regen só com dano de outro
  if (!online && survOn() && t.zt && attacker && attacker.isPlayer) { const add = t.hp <= 0 ? grantKill(attacker, t.zt, head) : grantHit(attacker, t.id); if (add) { survPop(add); paintSurvPurse(); } }
  if (t.isPlayer) { hurtFlash(); noteHit(origin); if (attacker && attacker !== t) noteFlinch(amount); sfx.oink(0.8, 1.15); }
  else { if (attacker && attacker !== t && !t.target) { t.target = attacker; t.aim = t.reaction * 0.5; } if (Math.random() < 0.3) sfx.oink(distVol(t.pos) * 0.6, 1.3); }
  if (!online && isHistoria(mode) && !t.zt && attacker && attacker.zt && attacker.zt !== 'fog' && !attacker.fog && amount > 0 && t.isPlayer) tokenNote(t, 'hit');
  if (!online && isHistoria(mode) && t.zt && !t.friendly && t.hp <= 0 && attacker && attacker.isPlayer) tokenNote(attacker, 'kill');
  if (!online && isHistoria(mode) && !t.zt && attacker && attacker.alive && attacker.zt && attacker.zt !== 'fog' && !attacker.fog && amount > 0) {
    const back = pimentaDmg(t);
    if (back > 0) { puff(center(attacker, attacker.size || 1), 0xff4a1a); damage(attacker, back, t, W_NADE, false); }
    if (t.alive && t.hp > 0) { const skin = cascaTime(t); if (skin > 0) { t.hImmuneUntil = Math.max(t.hImmuneUntil || 0, gameTime + skin); historiaRing(t.pos, '#f4f7ff', 1.15); } }
  }
  if (attacker && attacker.isPlayer && attacker !== t) { if (t.hp > 0 && !(survOn() && t.zt)) feedbackHit({ head, wall: !!(fx & 1) }); if (head) sfx.headshot(); else sfx.hit(); if (training()) dmgPopup(t, amount, head); }
  if (t.hp <= 0) { kill(t, attacker, wIdx, head, back, noReward, killLabel, fx); return true; }
  return false;
}

// Nemesis: só na sua tela. Três mortes seguidas para a mesma pessoa, sem você matar ela.
let nemesisRun = new Map(), nemesisOn = new Set(), nemesisLast = null;
function resetNemesis() { nemesisRun.clear(); nemesisOn.clear(); nemesisLast = null; }
function isNemesis(e) { return !!(e && nemesisOn.has(e)); }
function forgetNemesis(e) {
  if (!e) return;
  nemesisRun.delete(e);
  if (nemesisLast === e) nemesisLast = null;
  if (nemesisOn.delete(e)) chatRefresh();
}
function breakNemesisRun() {
  if (nemesisLast && !nemesisOn.has(nemesisLast)) nemesisRun.set(nemesisLast, 0);
  nemesisLast = null;
}
function markNemesis(e, on) {
  if (!e || e.isPlayer || e.zt || e.dummy || e.fog) return;
  if (!on) {
    nemesisRun.set(e, 0);
    if (nemesisLast === e) nemesisLast = null;
    if (!nemesisOn.delete(e)) return;
  } else if (nemesisOn.has(e)) return;
  else nemesisOn.add(e);
  paintNameTag(e);
  chatRefresh();
}
function noteNemesisKill(attacker, victim) {
  if (!player || !victim || victim.zt) return;
  if (victim === player) {
    if (player._nemDeaths === player.deaths) return;
    player._nemDeaths = player.deaths;
    if (!attacker || attacker === player || attacker.fog || attacker.zt || attacker.dummy || friends(attacker, player)) { breakNemesisRun(); return; }
    if (nemesisLast !== attacker) {
      if (nemesisLast && !nemesisOn.has(nemesisLast)) nemesisRun.set(nemesisLast, 0);
      nemesisLast = attacker;
      if (!nemesisOn.has(attacker)) nemesisRun.set(attacker, 0);
    }
    const n = (nemesisRun.get(attacker) || 0) + 1;
    nemesisRun.set(attacker, n);
    if (n >= 3) markNemesis(attacker, true);
    return;
  }
  if (attacker === player) markNemesis(victim, false);
}
function shownName(e) {
  const name = escapeHtml((e && e.name) || '');
  if (!e || !isNemesis(e)) return name;
  return `<span class="nemesis"><span class="nemesis-skull">💀</span>${name}</span>`;
}
function teamDotColor(e) {
  return (teamMode() || gfLive()) && e && (e.team === 0 || e.team === 1) ? TEAM_COLORS[e.team] : (e && e.shirt) || '#fff';
}
function duelName(e) {
  const name = shownName(e);
  if (!gfLive() || !e || (e.team !== 0 && e.team !== 1)) return name;
  return `<span style="color:${TEAM_COLORS[e.team]}">${name}</span>`;
}
function nameBits(e) {
  if (!e) return '';
  const nem = isNemesis(e);
  return `<b class="${e.isPlayer ? 'me' : ''}${nem ? ' nemesis' : ''}">${nem ? '<span class="nemesis-skull">💀</span>' : ''}${escapeHtml(e.name)}</b>`;
}
function whoHtml(p) {
  const named = p.killerName || (p.lastAttacker && p.lastAttacker !== p && p.lastAttacker.name) || '';
  if (!named) return '';
  const ent = p.lastAttacker && p.lastAttacker !== p && p.lastAttacker.name === named && isNemesis(p.lastAttacker) ? p.lastAttacker
    : entities.find((e) => e !== p && e.name === named && isNemesis(e));
  return ent ? shownName(ent) : escapeHtml(named);
}
function kill(t, a, wIdx, head, back = false, noReward = false, label = null, fx = 0) { // fx: 1 pela parede, 2 collateral
  if (state === 'over' || !t.alive) return; // resultado fechado ou morte já processada
  if (t.zt) { killZombieLocal(t, a, wIdx, head, back); return; } // Invasão: zumbi
  if (!online && survOn() && goesDown(t) && wIdx !== W_FALL) { clearCheats(t); enterDownLocal(t); return; } // Survival offline: corações esgotados viram down, sem killcam. Queda do mapa mata na hora. O tanque/jetpack/BIG saem junto.
  if (t.tank || t.jet || t.big || t.jetGlide || t.subido) clearCheats(t);
  if (!online && survOn() && !t.downFinal) t.loadSnap = snapshotLoadout(t);
  t.alive = false; t.hp = 0; t.deaths++; t.deathAt = gameTime; t.respawnAt = (compOn() || gfLive()) ? Infinity : gameTime + (t.dummy ? TRAIN.respawn : exploreMode() && t.isPlayer ? 1 : respawnDelay()); t.killW = wIdx; t.killBack = !!back;
  if (compOn() && !online) {
    t.armor = 0; t.helmet = false; if (a && a !== t && !friends(a, t)) payKill(a);
    const dw = deathGun(t);
    if (dw >= 0) { const packed = dropFromHand(t, dw) || packGun(t, dw); putGround(packed, { x: t.pos.x, y: groundAt(t.pos.x, t.pos.z, t.pos.y + 0.4) + 0.14, z: t.pos.z }, 0); setWeapon(t, t.weapon); }
  }
  if (a) t.lastAttacker = a;
  if (t.isPlayer) t.killerName = a && a !== t && a.name ? a.name : (label || '');
  if (a && a !== t && !friends(a, t)) { a.kills++; if (!online && a.fun) notePodiumKill(a.fun, { head, knife: isKnife(wIdx), dist: a.pos && t.pos ? Math.hypot(a.pos.x - t.pos.x, a.pos.z - t.pos.z) : 0 }); }
  if (!online) notePodiumDeath(t.fun);
  if (t === player) noteNemesisKill(a, t); // a 3ª seguida já sai com a caveira no feed
  addKillFeed(a, t, wIdx, head, back, label, fx);
  if (t !== player) noteNemesisKill(a, t); // o abate que acaba com o nemesis ainda mostra a marca
  sfx.die(t.isPlayer ? 1 : distVol(t.pos));
  if (hideS && t.hider) { t.respawnAt = Infinity; if (t.model) t.model.group.visible = true; } // Docão Escondido: achado = fora da rodada (e o Docão aparece no lugar do objeto)
  if (t.isPlayer && invMode() && inv && !inv.onPlayerDeath(t)) t.respawnAt = Infinity; // Invasão: sem vidas = assiste até alguém usar a Ressurreição
  if (a && a.isPlayer && a !== t) { sfx.kill(); if (!noReward) { notePlayerKill(t, head, fx); noteWeaponKill(a, wIdx); } }
  if (t.isPlayer) { if (a && a !== t) revengeName = a.name; showStamp(wIdx); onPlayerDeath(); }
  if (armsMode()) {
    const result = armsRaceKill(a, t, wIdx);
    for (const e of result.changed) equipArmsLocal(e);
    if (result.winner) { armsWinner = result.winner; endGame(); }
    return;
  }
  if (x1Mode() && !(a && a !== t && a.kills >= X1.KILLS)) rollX1AndTell();
  if (a && a.kills >= (x1Mode() ? X1.KILLS : KILL_LIMIT) && (mode === 'dm' || x1Mode())) endGame();
  if (!online && gfLive() && gfS) for (const gev of gfOnKill(gfS, t, entities)) applyGfOffline(gev);
}

function endlessReserve() { return gfLive(); } // Gunfight: a reserva não acaba. O pente recarrega no tempo normal.
function startReload(e) {
  if (emote.on && e.isPlayer) return;
  const w = e.isPlayer ? gunOf(e, e.weapon) : WEAPONS[e.weapon];
  const full = w.revolver ? drumsFull(e, e.weapon) : e.mag[e.weapon] >= w.mag;
  if (e.reloadEnd > gameTime || full || w.melee || w.shield || (!endlessReserve() && e.reserve[e.weapon] <= 0)) return;
  if (e.isPlayer && pitMode()) pitMarkReload();
  e.reloadStartT = gameTime;
  natalReloadFx(e, false);
  if (e.isPlayer) fp.reloadVar = Math.random(); // só escolhe a variação visual; o tempo continua o de rules.js
  if (online && e.isPlayer) netEv(['rl', e.weapon]);
  if (w.shellReload) e.reloadEnd = gameTime + w.reloadStart + w.reload; // Calibre 12: cartucho por cartucho
  else { e.reloadEnd = gameTime + w.reload; at3(e.isPlayer ? null : e.pos, () => reloadSfx(w, e.isPlayer ? 1 : distVol(e.pos) * 0.5, e.isPlayer || !player ? 0 : e.pos.distanceTo(player.pos), e.isPlayer ? 0 : stereoPan(e.pos))); }
}
function finishReload(e) {
  if (!e.reloadEnd || gameTime < e.reloadEnd) return;
  const w = e.isPlayer ? gunOf(e, e.weapon) : WEAPONS[e.weapon];
  const inf = endlessReserve();
  if (w.shellReload) {
    if ((inf || e.reserve[e.weapon] > 0) && e.mag[e.weapon] < w.mag) { e.mag[e.weapon]++; if (!inf) e.reserve[e.weapon]--; if (e.isPlayer) { sfx.shell(); fp.shellT = 0.18; } }
    if (e.mag[e.weapon] < w.mag && (inf || e.reserve[e.weapon] > 0)) e.reloadEnd += w.reload;
    else { e.reloadEnd = 0; if (e.isPlayer) { sfx.pump(0.8); fp.actionT = 0.45; fp.actionLen = 0.45; } natalReloadFx(e, true); }
    return;
  }
  if (w.revolver) { refillDrums(e, e.weapon, inf); e.reloadEnd = 0; return; }
  const need = w.mag - e.mag[e.weapon]; const take = Math.min(need, inf ? need : e.reserve[e.weapon]);
  e.mag[e.weapon] += take; if (!inf) e.reserve[e.weapon] -= take; e.reloadEnd = 0;
  natalReloadFx(e, true);
}
function setWeapon(e, idx) { if (e.weapon !== idx) resetRecoil(e); e.weapon = idx; if (e.model) e.model.guns.forEach((g, i) => { g.visible = i === idx; if (g.userData.twin) g.userData.twin.visible = g.visible; if (g.userData.extra) g.userData.extra.visible = g.visible; }); syncShieldWorn(e); } // twin: 2º sabre ou revólver da esquerda. extra: o da direita do par.
// pinta as lâminas dos dois sabres (e do par do Sabre Duplo)
function colorSabers(guns, hex) { for (const i of [SABER, SABER2]) { const g = guns[i]; if (!g) continue; setSaberColor(g, hex); if (g.userData.twin) setSaberColor(g.userData.twin, hex); } }
const goldFlakeGeo = new THREE.OctahedronGeometry(0.016, 0);
function wearingGoldGloves(skinId) {
  const skin = getSkin(skinId || (player && player.skinId) || selectedSkin);
  const g = (skin.parts || []).find((p) => p.type === 'glove');
  return !!(g && g.gold);
}
// Luvas Docão Gold: ao trocar de arma, brilhos caem da luva até o chão.
function spawnGoldGloveSparkles() {
  if (reducedAnims() || !player || !fp || !wearingGoldGloves()) return;
  fp.root.updateMatrixWorld(true);
  const origins = [];
  const collect = (root) => {
    if (!root || !root.visible) return;
    root.traverse((o) => {
      if (!(o.userData && o.userData.fpFist && o.userData.goldGlove)) return;
      let ok = true; for (let n = o; n; n = n.parent) if (!n.visible) { ok = false; break; }
      if (!ok) return;
      const p = new V3(); o.getWorldPosition(p); origins.push(p);
    });
  };
  const ref = fp.fpRef || {};
  collect(ref.arms); collect(ref.armsP); collect(fp.kr); collect(fp.krGold);
  collect(fp.pumpHand); collect(ref.saberR); collect(ref.saberL); collect(ref.bowGrip); collect(ref.bowDraw);
  if (!origins.length) origins.push(camera.localToWorld(new V3(0.16, -0.18, -0.42)));
  const per = Math.max(4, Math.ceil(12 / origins.length));
  for (const origin of origins) {
    for (let i = 0; i < per; i++) {
      const m = new THREE.Mesh(goldFlakeGeo, new THREE.MeshBasicMaterial({
        color: i % 3 ? 0xfff1a8 : 0xf3d78a, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      m.userData.keepGeo = true;
      m.position.copy(origin).add(new V3(rand(-0.035, 0.035), rand(-0.02, 0.05), rand(-0.03, 0.03)));
      const s0 = rand(0.7, 1.35); m.scale.setScalar(s0);
      scene.add(m);
      particles.push({
        mesh: m, vel: new V3(rand(-0.35, 0.55), rand(0.08, 0.55), rand(-0.55, 0.25)),
        life: rand(0.55, 0.95), t: 0, kind: 'goldflake', s0,
        spin: new V3(rand(-10, 10), rand(-10, 10), rand(-10, 10)),
      });
    }
  }
  window.__goldGloveSparks = (window.__goldGloveSparks || 0) + 1;
}
function switchWeapon(e, idx) {
  if (e === player) { cancelUtilPress(); e.utilSel = ''; }
  if (e.down) return; // caído: a pistolinha temporária não troca o loadout
  if (armsMode() && !e.slots.includes(idx)) return;
  if (idx == null || !WEAPONS[idx] || idx === e.weapon || !e.alive || (isShieldW(idx) && e.shieldBroken)) return; // tampa quebrada só volta ao nascer
  if (!isKnife(e.weapon) && !isSaber(e.weapon)) e.prevWeapon = e.weapon;
  const W = WEAPONS[idx];
  const side = idx === PISTOL || idx === NAIL || idx === CROSS || idx === BOW || idx === EGG_W;
  if (e.mgWant) { e.mgWant = false; if (online && e.isPlayer) netEv(['mgs', 0, +(performance.now() / 1000).toFixed(3)]); } e.mgSpin = 0; e.mgFiring = false; // trocou de arma: os canos param na hora (servidor faz igual)
  setWeapon(e, idx); e.reloadEnd = 0; e.burstLeft = 0;
  let dur = isKnife(idx) ? MELEE.draw : isSaber(idx) ? 0.22 : W.heavy ? 0.7 : W.equip || (side ? 0.28 : 0.4);
  if (!e.isPlayer && W.revolver) dur = Math.min(dur, 0.4); // bot não fica parado no giro do dedo
  e.switchDur = dur; e.switchEnd = gameTime + e.switchDur;
  if (e.isPlayer) {
    sniperSfx.cutFoley(); fp.ins = null; showInspectHud(null); fp.actionT = 0; fp.stringT = 0; e.bowDraw = 0; e.eggDraw = 0; fp.idleFor = 0; fp.rare = null; fp.killT = 0;
    fp.drawVar = reducedAnims() ? 0 : (Math.random() < EGG_P ? 2 : (Math.random() < 0.5 ? 0 : 1));
    if (W.revolver) noteCapataz('equip', { dual: !!W.akimbo, fumble: !!(e.forceFumble || rollFumble()), dur });
    e.forceFumble = false;
    if (!isKnife(idx)) playCueList(drawCues(W.key), e.switchDur);
    if (isKnife(idx)) { fp.knifeDrawT = MELEE.draw + 0.1; sfx.knifeDraw(0.8); rightStale = rightDown; if (idx === KNIFE) startButterfly(); } // mirando e trocou pra faca: só estoca num clique novo. A dourada não é butterfly.
    spawnGoldGloveSparkles();
  }
}
// troca rápida (V): corpo a corpo (faca ou sabre) ↔ última arma
function quickKnife(e) {
  if (x1Mode()) return; // X1: só a arma da rodada
  if (armsMode() && e.primary === GOLD_KNIFE) return;
  const mel = e.slots[2] ?? KNIFE;
  switchWeapon(e, e.weapon === mel ? (e.slots.includes(e.prevWeapon) && e.prevWeapon !== mel && !isSaber(e.prevWeapon) ? e.prevWeapon : e.slots[0]) : mel);
}
// ---------------- Faca de churrasqueiro (corpo a corpo) — regra em shared/melee.js (igual no servidor) ----------------
const modelYaw = (e) => (e.isPlayer ? e.yaw + Math.PI : e.yaw); // frente do boneco = (sin, cos)
function applyShieldSnap(e, sh) {
  if (!(sh >= 0)) return;
  const was = !!e.shieldBroken;
  e.shieldHp = sh; e.shieldBroken = sh === 0;
  if (e.slots && !isShieldW(e.slots[0])) e.slots[0] = TAMPA;
  if (e.shieldBroken && !was && e.isPlayer) { sfx.tampaBreak(1); fp.breakT = 1.1; flashMsg('A tampa quebrou! Ficou na pistola.'); }
  if (e.shieldBroken && isShieldW(e.weapon)) setWeapon(e, (e.slots && e.slots[1]) ?? PISTOL);
  else syncShieldWorn(e);
}
function syncShieldWorn(e) {
  if (!e) return;
  const stage = e.shieldBroken ? 3 : shieldStage(e.shieldHp);
  if (e.model && !e.model._gunsHidden) {
    const lid = e.model.backLid;
    if (lid) { lid.visible = shieldOnBack(e); if (lid.userData.setStage) lid.userData.setStage(Math.min(2, stage)); }
    const g = e.model.guns && e.model.guns[TAMPA];
    if (g && g.userData.setStage) g.userData.setStage(stage);
  }
  if (e.isPlayer && fp.guns[TAMPA] && fp.guns[TAMPA].userData.setStage && !(fp.breakT > 0)) fp.guns[TAMPA].userData.setStage(stage);
}
function applyShieldHurt(e, shield, blocked) {
  if (!e || (!(shield > 0) && !(blocked > 0))) return;
  if (blocked > 0 && noteBlocked(e, blocked) && e.isPlayer) feedbackMedal('Muralha', 'segurou o churrasco');
  if (shield > 0) {
    const r = hurtShield(e, shield);
    const vol = e.isPlayer ? 0.85 : (player ? distVol(e.pos) * 0.7 : 0.4);
    if (r.dealt > 0) sfx.tampa(vol);
    if (r.broke) {
      sfx.tampaBreak(e.isPlayer ? 1 : vol);
      if (e.isPlayer) fp.breakT = 1.1;
      if (isShieldW(e.weapon)) switchWeapon(e, e.slots[1] ?? PISTOL);
      if (e.isPlayer) flashMsg('A tampa quebrou! Ficou na pistola.');
    }
  }
  syncShieldWorn(e);
}
function shieldStrike(attacker, kind, eye, dir) {
  const spec = kind === 1 ? SHIELD.charge : SHIELD.bash;
  if (!shieldRaised(attacker)) return null;
  if (kind === 1) {
    if (gameTime < (attacker.shieldDashAt || 0)) return null;
    attacker.shieldDashAt = gameTime + spec.cd; attacker.shieldDashUntil = gameTime + spec.time; if (attacker.isPlayer) lastKnock = gameTime;
  } else attacker.nextFire = gameTime + spec.rate;
  if (attacker.model) { attacker.swingT = 0; attacker.swingKind = kind === 1 ? 'charge' : 'bash'; }
  if (attacker.isPlayer) { fp.actionT = fp.actionLen = kind === 1 ? spec.time : spec.rate * 0.55; }
  at3(attacker.isPlayer ? null : attacker.pos, () => sfx.tampaBash(attacker.isPlayer ? 1 : distVol(attacker.pos)));
  if (online && attacker.isPlayer) {
    const ev = ['tb', kind, v3a(eye), v3a(dir)];
    if (kind === 0) ev.push(+(performance.now() / 1000).toFixed(3));
    netEv(ev); return null;
  }
  const targets = entities.filter((t) => t !== attacker && t.alive && !friends(t, attacker)).map((t) => ({ e: t, p: t.pos, crouch: t.crouch || 0 }));
  const h = shieldBashHit(eye, dir, spec, targets, losPlain);
  if (h) {
    damage(h.e, spec.dmg, attacker, TAMPA, false);
    h.e.vel.x += h.dir.x * spec.push; h.e.vel.z += h.dir.z * spec.push; h.e.vel.y = Math.max(h.e.vel.y, spec.lift); h.e.onGround = false;
    if (h.e.isPlayer) lastKnock = gameTime;
    puff(new V3(h.point.x, h.point.y, h.point.z), 0xc9a36a);
  }
  return h;
}
function meleeTargets(attacker) {
  return entities.filter((t) => t !== attacker && t.alive && !friends(t, attacker)).map((t) => ({ e: t, p: t.pos, yaw: modelYaw(t) }));
}
const losPlain = (a, b) => losClear(new V3(a.x, a.y, a.z), new V3(b.x, b.y, b.z));
function knifeAttack(e, kind, eye, dir) { // offline (jogador e bots); online o jogador só manda o evento
  const K = MELEE[kind]; e.nextFire = gameTime + K.rate; e.invulnUntil = Math.min(e.invulnUntil, gameTime);
  const st = (window.__knifeStats ||= { player: 0, bot: 0, hits: 0 }); st[e.isPlayer ? 'player' : 'bot']++;
  at3(e.isPlayer ? null : e.pos, () => sfx.knife(e.isPlayer ? 1 : distVol(e.pos) * 0.8, kind));
  if (e.model) { e.swingT = 0; e.swingKind = kind; e.swingVar = (!reducedAnims() && kind === 'slash') ? Math.floor(Math.random() * 3) : 0; }
  if (e.isPlayer) fp.knifeVar = e.swingVar;
  if (online && e.isPlayer) { netEv(['m', MELEE_KINDS.indexOf(kind), v3a(eye), v3a(dir), +(performance.now() / 1000).toFixed(3), +renderServerT().toFixed(3)]); window.__lastMelee = { kind, net: true }; return null; }
  if (!online && pitMode() && e.isPlayer) pitMelee(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  let h = meleeHit(eye, dir, kind, meleeTargets(e), losPlain);
  if (!online) { const dg = ksDogs.checkMelee(e, eye, dir, kind); if (dg && (!h || dg.dist < h.dist)) { ksDogs.hurt(dg.dog, dg.dmg, e); puff(dg.point, 0xff9fb0); h = null; } } // Porquinhos da Granja: a facada pega o porquinho inimigo mais perto
  window.__lastMelee = e.isPlayer ? { kind, hit: h ? h.e.name : null, back: !!(h && h.back), dmg: h ? h.dmg : 0, dist: h ? +h.dist.toFixed(2) : null } : window.__lastMelee;
  if (h) {
    st.hits++; puff(new V3(h.point.x, h.point.y, h.point.z), 0xff9fb0); at3(e.isPlayer || h.e.isPlayer ? null : e.pos, () => sfx.knifeHit(e.isPlayer || h.e.isPlayer ? 1 : distVol(e.pos) * 0.7));
    const met = meleeOnShield(h.e, modelYaw(h.e), eye, h.dmg, kind);
    applyShieldHurt(h.e, met.shield, met.blocked);
    if (met.dmg > 0) damage(h.e, met.dmg, e, e.weapon, false, h.back);
  }
  return h;
}

// ---------------- HUD ----------------
let hurtLevel = 0, msgTimer = 0;
function notePlayerKill(victim, head, fx = 0) {
  if (!player || !victim || victim === player) return;
  const dist = player.pos.distanceTo(victim.pos);
  const revenge = !!(revengeName && victim.name === revengeName);
  if (revenge) revengeName = null;
  const streak = feedbackKill({ head: !!head, dist, revenge, wall: !!(fx & 1) });
  if (streak >= 2) sfx.streak(streak);
  if (!eloMatch() && !invMode()) onRewardKill(); // sequência só fora de partida valendo Elo (e da Invasão)
  if (!reducedAnims() && player.alive && player.weapon >= 0) { fp.killT = KILL_TIME; fp.killKey = WEAPONS[player.weapon] && WEAPONS[player.weapon].key; }
}
function hurtFlash() { hurtLevel = 1; }
// Indicador de direção do dano (estilo Fortnite): arco vermelho na borda da tela apontando de onde veio o golpe, relativo à câmera.
// Sem origem conhecida (névoa, queda, dano próprio) vale só o flash vermelho nas bordas (hurtFlash). Não aparece morto.
// origem = posição de onde veio o dano (explosão/helicóptero quando o servidor manda; senão a do atacante); golpes de direção parecida (≤30°) renovam o mesmo arco (ideia do @felipe-cheers, PR #15)
const hitMarks = []; let hitDirsEl = null;
function noteHit(origin) {
  if (!player || !player.alive || player.hp <= 0 || !origin) return;
  const r = addHit(hitMarks, origin, player.pos, gameTime); if (r && r.dropped && r.dropped.el) r.dropped.el.remove();
}
// 1 = luneta de sniper aberta; fração = sniper subindo a mira; 0 = qualquer outra coisa (tranco hip, bem menor).
function scopeBlend() {
  if (!player || !WEAPONS[player.weapon] || !WEAPONS[player.weapon].scope) return 0;
  if (scoped()) return 1;
  return Math.max(0, Math.min(1, ads));
}
function noteFlinch(amount) {
  if (!player || !player.alive || !(amount > 0)) return;
  const d = applyFlinch(player, amount, scopeBlend());
  player.pitch = clamp(player.pitch + d.pitch, -1.5, 1.5);
  player.yaw += d.yaw;
}
function stepFlinch(dt) {
  if (!player || !player.flinch) return;
  if (!player.alive) { player.flinch = null; return; }
  const back = decayFlinch(player.flinch, dt);
  player.pitch = clamp(player.pitch - back.pitch, -1.5, 1.5);
  player.yaw -= back.yaw;
}
function clearHitMarks() { for (const m of hitMarks) if (m.el) m.el.remove(); hitMarks.length = 0; }
const hitDirDir = new V3();
function updateHitDirs() {
  if (!hitMarks.length) return;
  if (!player || !player.alive || state !== 'playing') { clearHitMarks(); return; }
  if (!hitDirsEl) { hitDirsEl = document.createElement('div'); hitDirsEl.id = 'hitDirs'; $('hud').appendChild(hitDirsEl); }
  camera.getWorldDirection(hitDirDir); const fx = hitDirDir.x, fz = hitDirDir.z, fl = Math.hypot(fx, fz) || 1, rx = -fz / fl, rz = fx / fl; // direção da câmera e "direita" no chão
  for (let i = hitMarks.length - 1; i >= 0; i--) {
    const m = hitMarks[i], age = gameTime - m.t;
    if (age >= HIT_DIR_LIFE) { if (m.el) m.el.remove(); hitMarks.splice(i, 1); continue; }
    if (!m.el) { m.el = document.createElement('div'); m.el.className = 'hitmark'; m.el.innerHTML = '<i></i>'; hitDirsEl.appendChild(m.el); }
    const dx = m.x - player.pos.x, dz = m.z - player.pos.z;
    const ang = Math.atan2(dx * rx + dz * rz, (dx * fx + dz * fz) / fl); // 0 = na frente (topo da tela), + = pra direita
    m.el.style.transform = `rotate(${ang}rad)`; m.el.style.opacity = age < 0.35 ? 1 : Math.max(0, 1 - (age - 0.35) / (HIT_DIR_LIFE - 0.35));
  }
}
function flashMsg(t) { $('centermsg').textContent = t; msgTimer = 1.5; }

// Abates sem morrer. O ciclo mostra 3, 5, 7, 10 (Chopper) e 13 (Grelha) e volta depois do 15. O 15 é o nuke secreto, fora da barra.
const STREAK_LAP = 15;
const streakCycle = (kills) => (kills <= 0 ? 0 : ((kills - 1) % STREAK_LAP) + 1);
let rewardKills = 0, nukeAt = 0, uavLive = false, pickingStrike = false, nukeReady = false;
let nukeRideFrom = -1, nukeRider = null, nukeRiderDone = false, nukeWin = false; // nukeRideFrom: instante em que a contagem local começou
let streakReady = [];
// UAV e Gavião: puxa o rádio e chama por 1 s antes de o streak entrar. Morrer no meio devolve o streak pro banco.
const RADIO_CALL = 1;
let radioCall = null;
let tabletWant = 0, radioWant = 0, laptopWant = 0, tabletK = 0, radioK = 0, laptopK = 0;
let heli = null;
const HELI = { hp: 280, life: 30, height: 17, hit: 3.1, dmg: 16, rate: 0.22, points: 25, miss: 0.3 }; // mesmos números de shared/killstreaks.js (servidor)
function syncRewardHud() {
  setStreakCount(rewardKills);
  setStreakCycle(streakCycle(rewardKills));
  syncStreakBarLoadout();
}
// barra de killstreaks: offline mostra os 3 equipados no menu; online continua com o ciclo antigo do servidor
let streakBarKey = '';
function syncStreakBarLoadout() {
  const list = online ? null : getKsLoadout().map((id) => ({ id, need: ksInfo(id).cost, name: ksInfo(id).name }));
  const key = list ? list.map((r) => r.id).join(',') : 'classic';
  if (key === streakBarKey) return;
  streakBarKey = key; setStreakRewards(list);
}
function resetRewards(keepBoom = false) {
  const pending = keepBoom && nukeAt > gameTime ? nukeAt : 0;
  rewardKills = 0; uavLive = false; nukeReady = false;
  endGunner(true); if (!keepBoom && gunHeli) { scene.remove(gunHeli.mesh); gunHeli = null; }
  endAc130(true); if (!keepBoom && ac130Ship) { scene.remove(ac130Ship.mesh); ac130Ship = null; }
  if (radioCall && keepBoom) streakReady.unshift(radioCall.id);
  radioCall = null;
  ksJuggernaut.deactivate(false);
  if (!keepBoom) { streakReady = []; ksCarePackage.reset(); ksJuggernaut.reset(); ksDogs.reset(); } // morreu: a sequência zera, mas o que já foi ganho continua guardado pra usar depois de renascer
  tabletWant = 0; laptopWant = 0;
  clearPredator();
  ksDragonfire.end(false);
  if (!keepBoom) { ksSwarm.clear(); ksEmp.clear(); }
  if (!pending) { nukeAt = 0; radioWant = 0; hideNuke(); nukeRideFrom = -1; nukeRiderDone = false; }
  if (!nukeAt && !netNukeAt) dropNukeRider();
  hideUav(); syncRewardHud(); refreshStreakPrompt();
  if (pickingStrike) { pickingStrike = false; closeStrikeMap(); }
  if (typeof ksGrupo1 !== 'undefined') ksGrupo1.clear(keepBoom);
}
function grantUav() {
  if (!currentMap) return;
  showUav({ size: currentMap.size, boxes: currentMap.boxes, seconds: 10 });
  uavLive = true; flashMsg('Olho da granja');
}
// Chuva de torresmo: 3 foguetes descem do céu. O anel no chão é a área do estrago.
const STRIKE = { radius: 9, maxDmg: 320, selfMul: 0.22, knock: 18, lift: 12, speed: 42 };
const strikes = [];
function clearStrikes() {
  for (const s of strikes) { scene.remove(s.mesh); scene.remove(s.ring); }
  strikes.length = 0;
}
function spawnSkyMissile(spot, owner) {
  const y = groundAt(spot.x, spot.z, 8);
  const target = new V3(spot.x, y + 0.25, spot.z);
  const start = target.clone().add(new V3(14 + rand(-1.5, 1.5), 48, 5 + rand(-1.5, 1.5)));
  const dir = target.clone().sub(start).normalize();
  const mesh = makeRocket(3.6);
  mesh.children[0].rotation.y = Math.PI; // focinho no -Z, que é a direção do lookAt
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  flame.position.z = 0.46; // rastro de fogo na cauda
  mesh.add(flame);
  scene.add(mesh);
  fxLights.attach(mesh, 0xffb15a, 14, 26, new V3(0, 0, 0.4));
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff4d3a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.RingGeometry(STRIKE.radius * 0.88, STRIKE.radius, 64), ringMat);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(STRIKE.radius * 0.88, 48), new THREE.MeshBasicMaterial({ color: 0xff4d3a, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
  rim.rotation.x = -Math.PI / 2; fill.rotation.x = -Math.PI / 2;
  ring.add(rim); ring.add(fill);
  ring.position.set(target.x, y + 0.08, target.z);
  scene.add(ring);
  const s = { owner, pos: start, dir, target, mesh, ring, flame, born: gameTime, nextSmoke: gameTime, speed: STRIKE.speed };
  aimStrike(s);
  if (player) sfx.incoming(clamp(1 - target.distanceTo(player.pos) / 70, 0.25, 1));
  strikes.push(s);
  return s;
}
function aimStrike(s) {
  s.mesh.position.copy(s.pos);
  s.mesh.lookAt(s.pos.clone().add(s.dir));
}
function strikeSmoke(s) {
  if (gameTime < s.nextSmoke) return;
  s.nextSmoke = gameTime + 0.018;
  const m = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color: Math.random() < 0.35 ? 0x6a727a : 0xe7e2da, transparent: true, depthWrite: false }));
  m.position.copy(s.pos);
  scene.add(m);
  particles.push({ mesh: m, vel: new V3(rand(-0.6, 0.6), rand(0.6, 1.6), rand(-0.6, 0.6)), life: rand(1.1, 1.7), t: 0, kind: 'smoke', s0: rand(7, 11) });
}
function updateStrikes(dt) {
  for (let i = strikes.length - 1; i >= 0; i--) {
    const s = strikes[i];
    const step = s.speed * dt;
    const left = s.target.distanceTo(s.pos);
    const pulse = 0.97 + Math.sin(gameTime * 10) * 0.03;
    s.ring.scale.set(pulse, pulse, pulse);
    s.flame.scale.setScalar(0.8 + Math.random() * 0.5);
    if (left <= step + 0.4 || gameTime - s.born > 3.5) {
      blast(s.target.clone(), s.owner, { radius: STRIKE.radius, maxDmg: STRIKE.maxDmg, selfMul: STRIKE.selfMul, knock: STRIKE.knock, lift: STRIKE.lift, wIdx: W_NADE });
      scene.remove(s.mesh); scene.remove(s.ring);
      strikes.splice(i, 1);
      continue;
    }
    s.pos.addScaledVector(s.dir, step);
    aimStrike(s);
    if (s.mesh.children[0]) s.mesh.children[0].rotation.z += dt * 16;
    strikeSmoke(s);
  }
}
function grantMissiles() {
  if (pickingStrike || !currentMap) return;
  pickingStrike = true;
  tabletWant = 1;
  if (document.pointerLockElement) document.exitPointerLock();
  const pending = openStrikeMap({ size: currentMap.size, boxes: currentMap.boxes });
  flashMsg('Escolhe 3 lugares no tablet');
  if (!pending || !pending.then) { pickingStrike = false; tabletWant = 0; return; }
  pending.then((spots) => {
    pickingStrike = false; tabletWant = 0;
    spots.forEach((spot, i) => {
      setTimeout(() => {
        if (!player || (state !== 'playing' && state !== 'paused')) return;
        spawnSkyMissile(spot, player);
      }, 280 + i * 420);
    });
    if (state === 'playing' && player && player.alive) lockPointer();
  }).catch(() => { pickingStrike = false; tabletWant = 0; });
}
function makeHeliMesh(gunnerLook = false) {
  const g = new THREE.Group();
  const add = (geo, color, x, y, z, parent = g) => {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(x, y, z);
    parent.add(m);
    outline(m, 0.015);
    return m;
  };
  add(new THREE.BoxGeometry(1.15, 0.72, 2.5), gunnerLook ? 0x3a3f4a : 0xe63946, 0, 0, 0);
  if (gunnerLook) { // Chopper: faixa vermelha, asinhas e a minigun embaixo do nariz
    add(new THREE.BoxGeometry(1.18, 0.12, 2.52), 0xe63946, 0, 0.1, 0);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.9, 0.06, 0.4), 0x2a2d35, s * 0.95, -0.12, -0.1);
    add(new THREE.BoxGeometry(0.3, 0.26, 0.4), 0x22252c, 0, -0.48, -1.1);
    for (const [x, y] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), 0x111318, x, -0.48 + y, -1.55).rotation.x = Math.PI / 2;
  }
  add(new THREE.BoxGeometry(0.72, 0.42, 0.95), 0x9ad7ef, 0, 0.18, 0.28);
  add(new THREE.BoxGeometry(0.28, 0.26, 1.9), 0xc1121f, 0, 0.16, 2.05);
  add(new THREE.BoxGeometry(0.08, 0.72, 0.38), 0xf5e6d0, 0, 0.5, 2.85);
  for (const [x, z] of [[-0.42, 0.35], [0.42, 0.35], [-0.42, -0.55], [0.42, -0.55]]) add(new THREE.BoxGeometry(0.08, 0.38, 0.08), 0x2a241c, x, -0.52, z);
  add(new THREE.BoxGeometry(1.15, 0.06, 0.08), 0x2a241c, 0, -0.7, 0.35);
  add(new THREE.BoxGeometry(1.15, 0.06, 0.08), 0x2a241c, 0, -0.7, -0.55);
  add(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 8), 0x22252c, 0, 0.5, 0);
  const rotor = new THREE.Group();
  rotor.position.y = 0.68;
  const bladeGeo = new THREE.BoxGeometry(5.2, 0.05, 0.2);
  const bladeMat = toon(0x1c1c1c);
  const b1 = new THREE.Mesh(bladeGeo, bladeMat);
  const b2 = new THREE.Mesh(bladeGeo, bladeMat);
  b2.rotation.y = Math.PI / 2;
  rotor.add(b1, b2);
  g.add(rotor);
  const tailR = new THREE.Group();
  tailR.position.set(0.16, 0.5, 2.9);
  tailR.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.1), bladeMat));
  g.add(tailR);
  add(new THREE.BoxGeometry(0.16, 0.16, 0.7), 0x22252c, 0, -0.32, -1.25);
  g.userData.rotor = rotor;
  g.userData.tailR = tailR;
  g.scale.setScalar(1.45);
  return g;
}
function ensureHeliHud() {
  let node = document.getElementById('heliHud');
  if (!node) {
    const style = document.createElement('style');
    style.textContent = '#heliHud{position:fixed;top:74px;left:50%;transform:translateX(-50%);z-index:20;display:flex;align-items:center;gap:8px;padding:6px 10px;background:rgba(14,10,8,.92);border:2px solid #e63946;border-radius:8px;pointer-events:none;user-select:none}#heliHud[hidden]{display:none!important}#heliHud b{font-family:var(--font);font-size:13px;color:#ffd27a}#heliHud i{display:block;width:120px;height:8px;border-radius:2px;background:#3a1818;box-shadow:inset 0 0 0 1px #000}#heliHud i span{display:block;height:100%;width:100%;background:linear-gradient(#ffd27a,#e63946)}#heliHud small{font-family:var(--font);font-size:16px;color:#fff}';
    document.head.appendChild(style);
    node = document.createElement('div');
    node.id = 'heliHud';
    node.hidden = true;
    node.innerHTML = '<b>Gavião da granja</b><i><span></span></i><small>30s</small>';
    document.body.appendChild(node);
  }
  return node;
}
function removeHeli() {
  if (!heli) return;
  scene.remove(heli.mesh);
  heli = null;
  const hud = document.getElementById('heliHud');
  if (hud) hud.hidden = true;
}
function clearHeli() { removeHeli(); clearNetHelis(); netNukeAt = 0; if (!nukeAt) dropNukeRider(); ksDragonfire.clear(); ksSwarm.clear(); ksEmp.clear(); }
// ---------- killstreaks online: o servidor decide (eventos 'hl'/'hh'/'hx'/'hs', 'nk'/'nb', 'bm' tipo 'p'); aqui é só o visual ----------
const netHelis = new Map(); let netNukeAt = 0;
function clearNetHelis() { for (const h of netHelis.values()) scene.remove(h.mesh); netHelis.clear(); }
function netHeliSpawn([, id, oid, ang, orbit, born, until, hp, gun]) {
  if (netHelis.has(id)) return; const mesh = makeHeliMesh(!!gun); scene.add(mesh);
  const owner = entOf(oid), h = { id, owner, mesh, ang, orbit, born, until, hp, max: gun ? GUNNER.hp : HELI.hp, alive: true, crash: false, dieT: 0, pos: new V3(), vel: new V3() };
  if (gun) Object.assign(h, { gunner: true, height: GUNNER.height, spin: GUNNER.spin });
  const p = heliPos(h, gameTime); h.pos.set(p.x, p.y, p.z); mesh.position.copy(h.pos); netHelis.set(id, h);
  if (gun) { if (owner === player) startGunner(h, true); else if (owner) flashMsg(`${owner.name} chamou o Chopper`); return; }
  if (owner === player) { ensureHeliHud().hidden = false; flashMsg('Gavião da granja'); } else if (owner) flashMsg(`${owner.name} chamou o Gavião`);
}
function netHeliDown(id, crash) {
  const h = netHelis.get(id); if (!h || !h.alive) return;
  h.alive = false; h.crash = !!crash; h.dieT = crash ? 0.9 : 1.25; if (crash && !h.gunner) flashMsg('Derrubaram o gavião');
}
function updateNetHelis(dt) {
  for (const h of [...netHelis.values()]) {
    const ud = h.mesh.userData; if (ud.rotor) ud.rotor.rotation.y += dt * 26; if (ud.tailR) ud.tailR.rotation.x += dt * 32;
    const mine = h.owner === player, hud = mine && !h.gunner ? ensureHeliHud() : null;
    if (!h.alive) {
      h.pos.y += dt * (h.crash ? -20 : 16); h.mesh.rotation.z += dt * (h.crash ? 2.4 : 0); h.mesh.position.copy(h.pos); h.dieT -= dt;
      if (hud) hud.hidden = true;
      if (h.dieT <= 0 || h.pos.y < 0.5) { if (h.crash) blastFx(h.pos.clone(), 5); scene.remove(h.mesh); netHelis.delete(h.id); }
      continue;
    }
    const prev = h.pos.clone(), p = heliPos(h, gameTime); h.pos.set(p.x, p.y + Math.sin(gameTime * 1.6) * 0.35, p.z);
    h.vel.copy(h.pos).sub(prev).multiplyScalar(1 / Math.max(dt, 0.001)); h.mesh.position.copy(h.pos);
    if (h.vel.lengthSq() > 0.04) h.mesh.lookAt(h.pos.clone().add(h.vel));
    if (hud) { hud.hidden = false; const bar = hud.querySelector('span'); if (bar) bar.style.width = Math.max(0, h.hp / h.max * 100) + '%'; const tm = hud.querySelector('small'); if (tm) tm.textContent = Math.max(0, Math.ceil(h.until - gameTime)) + 's'; }
  }
}
function hurtHeli(amount, h = heli) {
  if (!h || !h.alive || !(amount > 0)) return;
  h.hp = Math.max(0, h.hp - amount);
  if (h.hp <= 0) { h.alive = false; h.crash = true; h.dieT = h.gunship ? 1.6 : 0.9; if (!h.gunner && !h.gunship) flashMsg('Derrubaram o gavião'); }
}
function grantHeli() {
  if (!currentMap) return;
  if (heli) removeHeli();
  const mesh = makeHeliMesh();
  scene.add(mesh);
  const half = Math.min(mapBounds[0] || 24, mapBounds[1] || 24);
  heli = {
    mesh, alive: true, crash: false, dieT: 0, hp: HELI.hp, max: HELI.hp,
    until: gameTime + HELI.life, ang: Math.random() * Math.PI * 2,
    orbit: clamp(half * 0.42, 10, 18), cool: 0.4,
    pos: new V3(), vel: new V3(),
  };
  ensureHeliHud().hidden = false;
  flashMsg('Gavião da granja');
}

// ---------- Chopper da granja (Chopper Gunner): a câmera vai pro helicóptero e você atira lá de cima ----------
// Offline o helicóptero é gunHeli; online vem do servidor (netHelis, com gunner = true). gunner = o modo de controle.
let gunHeli = null, gunner = null;
let ac130Ship = null, ac130 = null, ac130Touch = false;
const netGunships = new Map();
const skyHelis = () => [heli, gunHeli].filter((h) => h && h.alive);
const gunshipList = () => [ac130Ship, ...netGunships.values()].filter((h) => h && h.alive);
const heliR = (h) => (h.gunship ? AC130.hit : h.gunner ? GUNNER.hit : HELI.hit);
function grantGunner() {
  if (!currentMap || !player) return;
  if (gunHeli) { scene.remove(gunHeli.mesh); gunHeli = null; }
  const mesh = makeHeliMesh(true); scene.add(mesh);
  gunHeli = { mesh, gunner: true, alive: true, crash: false, dieT: 0, hp: GUNNER.hp, max: GUNNER.hp, until: gameTime + GUNNER.life, ang: Math.random() * Math.PI * 2, orbit: heliOrbit(mapBounds) * GUNNER.orbit, height: GUNNER.height, spin: GUNNER.spin, born: gameTime, pos: new V3(), vel: new V3() };
  const p = heliPos(gunHeli, gameTime); gunHeli.pos.set(p.x, p.y, p.z); mesh.position.copy(gunHeli.pos);
  startGunner(gunHeli, false);
}
function startGunner(h, net) {
  gunner = { h, net, mode: 'mini', yaw: Math.atan2(h.pos.x, h.pos.z), pitch: -0.85, heat: 0, hot: false, next: 0, fov: GUNNER.mini.fov, kick: 0, rWas: rightDown };
  mouseDown = false; player.bowDraw = player.eggDraw = 0; resetAds(); showGunnerHud(true); gunnerRig.setArms(player.skinId);
  flashMsg('Chopper da granja'); if (state === 'playing' && !document.pointerLockElement) lockPointer();
}
function endGunner(leave = false) {
  if (!gunner) return;
  const g = gunner; gunner = null; showGunnerHud(false); gunnerRig.root.visible = gunnerRig.door.visible = false;
  camera.fov = BASE_FOV; camera.updateProjectionMatrix();
  if (!leave) return;
  if (g.net) netEv(['ks', 'gx']); else if (g.h.alive) { g.h.alive = false; g.h.crash = false; g.h.dieT = 1.25; }
}
function setGunnerMode(mode) {
  if (!gunner || gunner.mode === mode) return;
  gunner.mode = mode; gunner.next = Math.max(gunner.next, gameTime + 0.18); sfx.bolt(0.6); // troca de arma lá em cima
}
function updateGunHeli(dt) { // offline: roda em círculo, sobe e some no fim ou cai derrubado
  const h = gunHeli; if (!h) return;
  const ud = h.mesh.userData; if (ud.rotor) ud.rotor.rotation.y += dt * 26; if (ud.tailR) ud.tailR.rotation.x += dt * 32;
  if (!h.alive) {
    h.pos.y += dt * (h.crash ? -20 : 16); h.mesh.rotation.z += dt * (h.crash ? 2.4 : 0); h.mesh.position.copy(h.pos); h.dieT -= dt;
    if (h.dieT <= 0 || h.pos.y < 0.5) { if (h.crash) blastFx(h.pos.clone(), 5); scene.remove(h.mesh); gunHeli = null; }
    return;
  }
  if (gameTime >= h.until) { h.alive = false; h.crash = false; h.dieT = 1.25; return; }
  const prev = h.pos.clone(), p = heliPos(h, gameTime); h.pos.set(p.x, p.y + Math.sin(gameTime * 1.3) * 0.3, p.z);
  h.vel.copy(h.pos).sub(prev).multiplyScalar(1 / Math.max(dt, 0.001)); h.mesh.position.copy(h.pos);
  if (h.vel.lengthSq() > 0.04) h.mesh.lookAt(h.pos.clone().add(h.vel));
}
function updateGunnerMode(dt) {
  const g = gunner, h = g.h;
  if (!h.alive) { endGunner(); flashMsg(h.crash ? 'Derrubaram o Chopper' : 'O Chopper foi embora'); return; }
  const M = GUNNER[g.mode];
  if (rightDown && !g.rWas) setGunnerMode(g.mode === 'mini' ? 'sniper' : 'mini'); g.rWas = rightDown; // botão direito troca
  g.fov += (M.fov - g.fov) * Math.min(1, dt * 10); g.kick = Math.max(0, g.kick - dt * (g.mode === 'sniper' ? 0.25 : 0.6));
  const ih = Math.hypot(h.pos.x, h.pos.z) || 1; // porta do lado de dentro da volta (olhando pro meio do mapa)
  camera.position.set(h.pos.x - h.pos.x / ih * 1.25, h.pos.y - 0.55, h.pos.z - h.pos.z / ih * 1.25); camera.rotation.set(g.pitch + g.kick, g.yaw, 0);
  if (Math.abs(camera.fov - g.fov) > 0.01) { camera.fov = g.fov; camera.updateProjectionMatrix(); }
  // minigun: cada tiro esquenta; parada esfria; no talo trava até esfriar tudo
  const spinning = g.mode === 'mini' && mouseDown && !g.hot;
  if (!spinning) g.heat = Math.max(0, g.heat - GUNNER.mini.cool * dt); if (g.hot && g.heat <= 0) g.hot = false;
  const latched = !mouseDown && clickLatch && performance.now() - clickLatch < 250;
  if (gameTime >= g.next) {
    if (spinning) { gunnerShot(g); g.heat += GUNNER.mini.heat; if (g.heat >= 1) { g.heat = 1; g.hot = true; sfx.empty(); flashMsg('Minigun superaqueceu'); } }
    else if (g.mode === 'sniper' && ((mouseDown && !firedThisPress) || latched)) { firedThisPress = true; clickLatch = 0; gunnerShot(g); }
  }
  paintGunnerHud();
}
function gunnerShot(g) {
  const M = GUNNER[g.mode]; g.next = gameTime + M.rate;
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  if (M.spread) { dir.x += rand(-1, 1) * M.spread; dir.y += rand(-1, 1) * M.spread; dir.z += rand(-1, 1) * M.spread; dir.normalize(); }
  const o = camera.position.clone(), muzzle = camera.localToWorld(g.mode === 'mini' ? new V3(0.16, -0.24, -1.2) : new V3(0, -0.3, -0.6));
  const wh = wallDistance(o, dir, GUNNER.range), wallD = wh ? wh.distance : GUNNER.range;
  let best = null;
  for (const e of entities) {
    if (e === player || !e.alive || friends(e, player)) continue;
    for (const [y, r, head] of [[1.5, 0.5, true], [0.8, 0.58, false]]) { const t = raySphere(o, dir, center(e, y), r); if (t > 0 && t < wallD && (!best || t < best.t)) best = { e, t, head }; }
  }
  const end = o.clone().addScaledVector(dir, best ? best.t : wallD);
  tracer(muzzle, end, g.mode === 'sniper'); puff(end, best ? 0xff9fb0 : 0xffffff);
  if (g.mode === 'mini') { sfx.uzi(0.85); g.kick = Math.min(0.03, g.kick + 0.0035); gunnerRig.flashT = 0.04; gunnerRig.shake = Math.min(1, gunnerRig.shake + 0.5); } else { sfx.sniper(0.75); g.kick += 0.035; }
  window.__gunnerShots = (window.__gunnerShots || 0) + 1;
  if (online) { netEv(['gf', g.mode, v3a(dir)]); return; } // dano: servidor
  if (best) gunnerHit(best.e, M.dmg * (best.head ? M.headMul : 1), best.head);
}
function gunnerHit(t, dmg, head) {
  if (!t.alive || gameTime < t.invulnUntil) return;
  t.hp -= dmg; t.lastAttacker = player; t.flashUntil = gameTime + 0.12; noteHurt(t, player, gameTime);
  sfx.hit();
  if (t.hp > 0) { feedbackHit({ head }); return; }
  kill(t, player, 0, head, false, true, 'Chopper da granja'); feedbackAward(HELI.points); // abate do Chopper não conta pra sequência
}
// ---------- Grelha da granja: o avião gira sozinho; quem chamou só aponta as três armas ----------
// O tiro sai da boca do canhão (fora do eixo da câmera). Um traço que começa no olho e segue a mira
// vira um ponto na tela: por isso o Espeto parecia invisível (linha de 1px, 0,07 s, sem flash).
const AC130_ORDER = ['espeto', 'panela', 'caldeirao'];
const AC130_TOAST = { espeto: '1 · ESPETO · rajada', panela: '2 · PANELA · explosão', caldeirao: '3 · CALDEIRÃO · explosão grande' };
const AC130_RANGE = 180;
const AC130_FX = {
  espeto: { fov: 68, kick: 0.016, roll: 0.004, color: 0xfff3c0, radius: 0.07, life: 0.22, vol: 0.78, shell: 0.1 },
  panela: { fov: 54, kick: 0.048, roll: 0.012, color: 0xffb15a, radius: 0.16, life: 0.36, vol: 0.84, shell: 0.24 },
  caldeirao: { fov: 40, kick: 0.09, roll: 0.022, color: 0xff6a2a, radius: 0.3, life: 0.5, vol: 0.95, shell: 0.4 },
};
const acGeo = {
  beam: new THREE.CylinderGeometry(1, 1, 1, 6, 1, true),
  flash: new THREE.SphereGeometry(1, 10, 8),
  shell: new THREE.SphereGeometry(1, 8, 6),
  ring: new THREE.RingGeometry(0.82, 1, 28),
  scorch: new THREE.CircleGeometry(1, 18),
};
const ac130Cap = { beam: 32, flash: 20, shell: 12, ring: 8, scorch: 8 };
const ac130Pool = { beam: [], flash: [], shell: [], ring: [], scorch: [] };
const ac130Jobs = [];
const skyVol = (p) => (player ? clamp(1 - p.distanceTo(player.pos) / 120, 0.28, 1) : 0.45);
function acTake(kind, geo, color) {
  const pool = ac130Pool[kind];
  let m = pool.find((x) => x.userData.free);
  if (!m) {
    if (pool.length >= ac130Cap[kind]) return null;
    m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.userData.free = true; m.frustumCulled = false; scene.add(m); pool.push(m);
  }
  m.userData.free = false; m.visible = true; m.material.opacity = 1; m.material.color.setHex(color);
  m.scale.set(1, 1, 1); m.rotation.set(0, 0, 0); m.position.set(0, 0, 0);
  return m;
}
function acFree(m) { if (!m) return; m.visible = false; m.userData.free = true; }
function ac130Beam(a, b, color, radius, life) {
  const dir = b.clone().sub(a); const len = dir.length(); if (len < 0.2) return;
  const m = acTake('beam', acGeo.beam, color); if (!m) return;
  m.scale.set(radius, len, radius);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir.multiplyScalar(1 / len));
  ac130Jobs.push({ kind: 'beam', mesh: m, t: 0, life });
}
function ac130Muzzle(from, mode) {
  const m = acTake('flash', acGeo.flash, mode === 'caldeirao' ? 0xffe2a0 : 0xfff8e0); if (!m) return;
  const s = mode === 'espeto' ? 0.42 : mode === 'panela' ? 0.85 : 1.35;
  m.position.copy(from); m.scale.setScalar(s);
  ac130Jobs.push({ kind: 'flash', mesh: m, t: 0, life: 0.09, s0: s });
}
function ac130Spark(end) {
  const m = acTake('flash', acGeo.flash, 0xfff6d0);
  if (m) { m.position.copy(end); m.scale.setScalar(0.55); ac130Jobs.push({ kind: 'flash', mesh: m, t: 0, life: 0.24, s0: 0.7 }); }
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(dropGeo, new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true }));
    s.position.copy(end); scene.add(s);
    particles.push({ mesh: s, vel: new V3(rand(-1, 1), rand(0.3, 1.5), rand(-1, 1)).multiplyScalar(rand(2, 5)), life: 0.3, t: 0, kind: 'drop' });
  }
}
function ac130Danger(end, mode) {
  if (!player || ac130) return;
  const reach = mode === 'caldeirao' ? 16 : 11;
  if (end.distanceTo(player.pos) > reach) return;
  const n = document.getElementById('ac130Alert');
  if (n) { n.hidden = false; n.classList.add('hot', 'foe'); n.textContent = 'IMPACTO PERTO · sai da marca'; setTimeout(() => n.classList.remove('hot'), 700); }
  shake = Math.max(shake, mode === 'caldeirao' ? 0.55 : 0.28);
}
function ac130Boom(c, mode, local) {
  window.__ac130Booms = (window.__ac130Booms || 0) + 1;
  const big = mode === 'caldeirao', R = big ? 9 : 5.2;
  const flash = acTake('flash', acGeo.flash, 0xfff3c4);
  if (flash) { flash.position.copy(c); const s0 = big ? 2.6 : 1.4; flash.scale.setScalar(s0); ac130Jobs.push({ kind: 'flash', mesh: flash, t: 0, life: 0.28, s0 }); }
  const ring = acTake('ring', acGeo.ring, big ? 0xff6a2a : 0xffd27a);
  if (ring) { ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, c.y + 0.2, c.z); ac130Jobs.push({ kind: 'ring', mesh: ring, t: 0, life: 0.5, to: R }); }
  const scorch = acTake('scorch', acGeo.scorch, 0x2a160c);
  if (scorch) { scorch.rotation.x = -Math.PI / 2; scorch.position.set(c.x, c.y + 0.08, c.z); scorch.scale.setScalar(big ? 3.4 : 1.8); ac130Jobs.push({ kind: 'scorch', mesh: scorch, t: 0, life: 6 }); }
  const n = big ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const s = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xc8c2b8 : 0x8a8680, transparent: true, depthWrite: false }));
    s.position.copy(c); scene.add(s);
    particles.push({ mesh: s, vel: new V3(rand(-1, 1), rand(1.2, 3.4), rand(-1, 1)), life: rand(1.1, 1.8), t: 0, kind: 'smoke', s0: rand(big ? 1.4 : 0.8, big ? 2.4 : 1.4) });
  }
  for (let i = 0; i < (big ? 14 : 7); i++) {
    const m = new THREE.Mesh(dropGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffb15a : 0xfff0c0, transparent: true }));
    m.position.copy(c); scene.add(m);
    particles.push({ mesh: m, vel: new V3(rand(-1, 1), rand(0.4, 1.6), rand(-1, 1)).normalize().multiplyScalar(rand(4, big ? 12 : 7)), life: rand(0.4, 0.8), t: 0, kind: 'drop' });
  }
  fxLights.flash(new V3(c.x, c.y + 0.8, c.z), 0xffb15a, big ? 36 : 18, big ? 26 : 14, 0.22);
  at3(local ? null : c, () => sfx.boom(local ? (big ? 1 : 0.72) : skyVol(c) * (big ? 1 : 0.8)));
  if (player && !local) shake = Math.max(shake, clamp(1 - c.distanceTo(player.pos) / (big ? 32 : 18), 0, 1) * (big ? 0.62 : 0.32));
  ac130Danger(c, mode);
}
function ac130Shell(from, to, mode, life, boom, local) {
  const m = acTake('shell', acGeo.shell, mode === 'espeto' ? 0xfff6c0 : mode === 'panela' ? 0xffc46a : 0xff6a2a);
  if (!m) { if (boom) ac130Boom(to, mode, local); return; }
  // no chão o projétil está a dezenas de metros: o mesmo tamanho da cabine vira um pontinho
  const far = local ? 1 : (mode === 'espeto' ? 3.4 : mode === 'panela' ? 2.1 : 1.7);
  m.scale.setScalar((mode === 'caldeirao' ? 0.62 : mode === 'panela' ? 0.36 : 0.14) * far);
  m.position.copy(from);
  ac130Jobs.push({ kind: 'shell', mesh: m, from: from.clone(), to: to.clone(), t: 0, life, mode, boom, local, next: 0.03 });
}
function ac130Fx(from, end, mode, local) {
  const fx = AC130_FX[mode];
  // quem está no avião vê o traço grosso porque ele começa a 2 m do olho.
  // quem está no chão olha de longe: o mesmo cilindro fica com 1 px. O traço remoto é mais grosso e dura um pouco mais.
  const far = local ? 1 : (mode === 'espeto' ? 6 : mode === 'panela' ? 3.2 : 2.2);
  ac130Beam(from, end, fx.color, fx.radius * far, fx.life * (local ? 1 : 1.25));
  if (mode === 'espeto') ac130Beam(from, end, 0xffffff, fx.radius * (local ? 0.38 : 2.2), fx.life * 0.65);
  ac130Muzzle(from, mode);
  ac130Shell(from, end, mode, fx.shell, mode !== 'espeto', local);
  window.__ac130Last = { fx: from.x, fy: from.y, fz: from.z, x: end.x, y: end.y, z: end.z, mode };
  const vol = local ? fx.vol : skyVol(from) * 0.9;
  if (mode === 'espeto') sfx.lmg(vol);
  else { (mode === 'caldeirao' ? sfx.canhao : sfx.bazooka)(vol); sfx.incoming(local ? 0.22 : Math.min(0.4, skyVol(end))); }
}
function updateAc130Vis(dt) {
  for (let i = ac130Jobs.length - 1; i >= 0; i--) {
    const j = ac130Jobs[i]; j.t += dt; const k = j.life > 0 ? j.t / j.life : 1;
    if (j.kind === 'shell') {
      const u = Math.min(1, k);
      j.mesh.position.lerpVectors(j.from, j.to, u);
      if (j.mode !== 'espeto' && u < 1 && j.t >= j.next) {
        j.next = j.t + 0.05;
        const s = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color: 0xd9d0c4, transparent: true, depthWrite: false }));
        s.position.copy(j.mesh.position); scene.add(s);
        particles.push({ mesh: s, vel: new V3(rand(-0.3, 0.3), rand(0.4, 1.2), rand(-0.3, 0.3)), life: 0.7, t: 0, kind: 'smoke', s0: j.mode === 'caldeirao' ? 1.2 : 0.65 });
      }
      if (u >= 1) { if (j.boom) ac130Boom(j.to, j.mode, j.local); else if (j.mode === 'espeto') ac130Spark(j.to); acFree(j.mesh); ac130Jobs.splice(i, 1); }
      continue;
    }
    if (j.kind === 'light') { j.light.intensity = j.power * Math.max(0, 1 - k); if (k >= 1) { scene.remove(j.light); ac130Jobs.splice(i, 1); } continue; }
    if (j.kind === 'beam') j.mesh.material.opacity = 0.95 * Math.max(0, 1 - k);
    else if (j.kind === 'ring') { j.mesh.scale.setScalar(0.35 + k * j.to); j.mesh.material.opacity = Math.max(0, 1 - k); }
    else if (j.kind === 'flash') { j.mesh.scale.setScalar(j.s0 * (1 + k * 1.6)); j.mesh.material.opacity = Math.max(0, 1 - k); }
    else if (j.kind === 'scorch') j.mesh.material.opacity = k < 0.75 ? 0.62 : 0.62 * Math.max(0, 1 - (k - 0.75) / 0.25);
    if (k >= 1) { acFree(j.mesh); ac130Jobs.splice(i, 1); }
  }
}
function ac130Port(h) {
  const p = h.pos.clone(), inward = new V3(-h.pos.x, 0, -h.pos.z);
  if (inward.lengthSq() < 1) inward.set(1, 0, 0);
  inward.normalize(); p.addScaledVector(inward, 1.6); p.y -= 1.5;
  return p;
}
function makeAc130Mesh() {
  const g = new THREE.Group();
  const add = (geo, color, x, y, z) => {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(x, y, z); g.add(m); outline(m, 0.02); return m;
  };
  add(new THREE.BoxGeometry(1.05, 0.62, 4.4), 0x3a342c, 0, 0, 0);
  add(new THREE.BoxGeometry(2.7, 0.1, 1.05), 0xc4a15a, -1.85, 0.06, 0.15);
  add(new THREE.BoxGeometry(2.7, 0.1, 1.05), 0xc4a15a, 1.85, 0.06, 0.15);
  add(new THREE.BoxGeometry(0.12, 0.95, 0.72), 0x2a241c, 0, 0.62, 1.85);
  const gun = add(new THREE.CylinderGeometry(0.08, 0.1, 1.15, 8), 0x1c1814, 0.42, -0.42, 0.2);
  gun.rotation.x = 1.15;
  g.scale.setScalar(2.6);
  return g;
}
function ensureAc130Hud() {
  if (document.getElementById('ac130Hud')) return document.getElementById('ac130Hud');
  const style = document.createElement('style');
  style.textContent = `#ac130Vig{position:fixed;inset:0;z-index:5;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(255,170,60,.07) 0 1px,transparent 1px 3px),radial-gradient(circle at 50% 46%,rgba(255,150,40,.08),rgba(40,14,0,.5) 78%);box-shadow:inset 0 0 150px 40px rgba(150,60,8,.62)}#ac130Vig[hidden]{display:none!important}
#ac130Hud{position:fixed;inset:0;z-index:26;pointer-events:none;user-select:none;font-family:var(--font);color:#ffe7c2}
#ac130Hud[hidden]{display:none!important}
#ac130Hud .ac-top{position:absolute;top:64px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
#ac130Hud .ac-top b{font-family:Impact,"Arial Black",sans-serif;font-size:18px;letter-spacing:1px;text-shadow:0 2px 0 #000}
#ac130Hud .ac-hp{width:240px;height:8px;background:rgba(0,0,0,.6);border:1px solid #ffd27a;border-radius:4px;overflow:hidden}
#ac130Hud .ac-hp span{display:block;height:100%;width:100%;background:#e7b15a}
#ac130Hud .ac-top small{font-weight:700;text-shadow:0 1px 0 #000}
#ac130Hud .ac-modes{position:absolute;left:18px;bottom:22px;display:flex;flex-direction:column;gap:6px;pointer-events:auto}
#ac130Hud .ac-modes button{display:grid;grid-template-columns:22px 1fr auto;grid-template-rows:auto auto;column-gap:8px;align-items:center;min-width:196px;text-align:left;color:#ffe7c2;background:rgba(20,10,4,.72);border:2px solid rgba(255,210,122,.35);border-radius:8px;padding:6px 8px 8px;font:700 13px var(--font);cursor:pointer}
#ac130Hud .ac-modes button i{grid-row:1/span 2;font-style:normal;font-family:Impact,sans-serif;font-size:18px}
#ac130Hud .ac-modes button b{font-size:14px}
#ac130Hud .ac-modes button small{opacity:.8}
#ac130Hud .ac-modes button em{grid-column:2/span 2;display:block;height:4px;margin-top:3px;background:#ffb15a;transform-origin:left center;transform:scaleX(0);border-radius:2px}
#ac130Hud .ac-modes button.on{border-color:#ffd27a;color:#fff6df;box-shadow:0 0 0 1px #ffd27a}
#ac130Hud .ac-modes button.wait{opacity:.72}
#ac130Hud .ac-x{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
#ac130Hud .ac-x.espeto{width:26px;height:26px;border:2px solid #ffe7a4;border-radius:50%;box-shadow:0 0 0 1px #000}
#ac130Hud .ac-x.espeto::before{content:"";position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;background:#ffe7a4;border-radius:50%}
#ac130Hud .ac-x.panela{width:64px;height:64px;border:2px solid #ffb15a;box-shadow:0 0 0 1px #000}
#ac130Hud .ac-x.panela::before,#ac130Hud .ac-x.panela::after{content:"";position:absolute;background:#ffb15a}
#ac130Hud .ac-x.panela::before{left:50%;top:-8px;bottom:-8px;width:2px;margin-left:-1px}
#ac130Hud .ac-x.panela::after{top:50%;left:-8px;right:-8px;height:2px;margin-top:-1px}
#ac130Hud .ac-x.caldeirao{width:108px;height:108px;border:2px dashed #ff8a3a;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.65)}
#ac130Hud .ac-x.caldeirao::before{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;background:#ff8a3a;border-radius:50%}
#ac130Hud .ac-toast{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-family:Impact,"Arial Black",sans-serif;font-size:28px;letter-spacing:1px;color:#fff6df;text-shadow:0 2px 0 #000,0 0 12px #c45a10}
#ac130Hud .ac-toast[hidden]{display:none!important}
#ac130Hud .ac-hint{position:absolute;right:18px;bottom:22px;text-align:right;font-size:12px;font-weight:700;line-height:1.45;text-shadow:0 1px 0 #000;opacity:.9}
#ac130Hud .ac-tags{position:absolute;inset:0}
#ac130Hud .ac-tag{position:absolute;transform:translate(-50%,-130%);padding:1px 6px;border-radius:4px;font-size:11px;font-weight:700;white-space:nowrap;text-shadow:0 1px 0 #000}
#ac130Hud .ac-tag.foe{color:#ffe0dc;background:rgba(90,16,10,.75);border:1px solid #ff5a42}
#ac130Hud .ac-tag.ally{color:#e7fbff;background:rgba(8,40,60,.75);border:1px solid #7ee0ff}
#ac130Hud .ac-tag.off{opacity:.8}
#ac130Hud .ac-fire{display:none}
@media (pointer:coarse){
  #ac130Hud .ac-fire{display:flex;position:absolute;right:16px;bottom:108px;width:92px;height:92px;border-radius:50%;align-items:center;justify-content:center;pointer-events:auto;background:rgba(180,60,12,.85);border:3px solid #ffd27a;color:#fff6df;font:700 14px Impact,sans-serif;letter-spacing:.5px;touch-action:none}
  #ac130Hud .ac-hint{display:none}
}
body.in-ac130 #crosshair,body.in-ac130 #bottomright,body.in-ac130 #streakBar,body.in-ac130 #score,body.in-ac130 #nukeReady{visibility:hidden}
#ac130Alert{position:fixed;top:74px;left:50%;transform:translateX(-50%);z-index:27;pointer-events:none;padding:6px 12px;border-radius:8px;background:rgba(12,36,52,.82);border:2px solid #7ee0ff;color:#e7fbff;font:700 14px var(--font);text-shadow:0 1px 0 #000;white-space:nowrap}
#ac130Alert.foe{background:rgba(70,16,8,.86);border-color:#ff5a42;color:#ffe0dc}
#ac130Alert.hot{animation:acHot .25s steps(2) infinite}
#ac130Alert[hidden]{display:none!important}
@keyframes acHot{50%{opacity:.45}}`;
  document.head.appendChild(style);
  const vig = document.createElement('div'); vig.id = 'ac130Vig'; vig.hidden = true; document.body.appendChild(vig);
  const alert = document.createElement('div'); alert.id = 'ac130Alert'; alert.hidden = true; document.body.appendChild(alert);
  const node = document.createElement('div'); node.id = 'ac130Hud'; node.hidden = true;
  node.innerHTML = '<div class="ac-tags"></div><div class="ac-x espeto"></div><div class="ac-toast" hidden></div>'
    + '<div class="ac-top"><b>GRELHA DA GRANJA</b><div class="ac-hp"><span></span></div><small>40s</small></div>'
    + '<div class="ac-modes"></div>'
    + '<div class="ac-hint">clique: atira<br>1 / 2 / 3, rodinha ou botão direito: troca<br>sem pente · a recarga é o tempo<br>vermelho inimigo · azul aliado<br>F: sai da Grelha</div>'
    + '<button type="button" class="ac-fire">ATIRA</button>';
  const modes = node.querySelector('.ac-modes');
  for (const [id, key, name, blur] of [['espeto', '1', 'Espeto', 'rajada'], ['panela', '2', 'Panela', 'explosão'], ['caldeirao', '3', 'Caldeirão', 'grande']]) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.m = id;
    b.innerHTML = `<i>${key}</i><b>${name}</b><small>${blur}</small><em></em>`;
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); setAc130Mode(id); });
    modes.appendChild(b);
  }
  const fire = node.querySelector('.ac-fire');
  const hold = (ev) => { ev.preventDefault(); ac130Touch = true; };
  const drop = () => { ac130Touch = false; };
  fire.addEventListener('pointerdown', hold);
  fire.addEventListener('pointerup', drop);
  fire.addEventListener('pointercancel', drop);
  fire.addEventListener('pointerleave', drop);
  document.body.appendChild(node);
  return node;
}
function showAc130Hud(on) {
  ensureAc130Hud();
  document.getElementById('ac130Hud').hidden = !on;
  document.getElementById('ac130Vig').hidden = !on;
  document.body.classList.toggle('in-ac130', !!on);
}
function paintAc130Tags(node) {
  const box = node.querySelector('.ac-tags'); if (!box) return;
  const list = [];
  for (const e of entities) {
    if (!e.alive || e === player) continue;
    _gm.copy(center(e, 1.15)).project(camera);
    if (_gm.z > 1) continue;
    list.push({ e, ally: friends(e, player), x: _gm.x, y: _gm.y, off: Math.abs(_gm.x) > 1 || Math.abs(_gm.y) > 1, d: camera.position.distanceTo(e.pos) });
  }
  list.sort((a, b) => a.d - b.d);
  const nMax = Math.min(14, list.length);
  for (let i = 0; i < nMax; i++) {
    const it = list[i], tag = box.children[i] || box.appendChild(document.createElement('i'));
    const x = clamp(it.x, -0.94, 0.94), y = clamp(it.y, -0.88, 0.88);
    tag.className = 'ac-tag' + (it.ally ? ' ally' : ' foe') + (it.off ? ' off' : '');
    tag.style.left = ((x + 1) / 2 * innerWidth).toFixed(0) + 'px';
    tag.style.top = ((1 - y) / 2 * innerHeight).toFixed(0) + 'px';
    const label = `${shownName(it.e)} ${Math.round(it.d)}m`;
    if (tag.dataset.h !== label) { tag.dataset.h = label; tag.innerHTML = label; }
    tag.hidden = false;
  }
  for (let i = nMax; i < box.children.length; i++) box.children[i].hidden = true;
}
function paintAc130Hud() {
  const node = ensureAc130Hud(), g = ac130, h = g.h;
  node.querySelector('.ac-hp span').style.width = Math.max(0, h.hp / (h.max || AC130.hp) * 100) + '%';
  node.querySelector('.ac-top small').textContent = Math.max(0, Math.ceil(h.until - gameTime)) + 's';
  node.querySelector('.ac-x').className = 'ac-x ' + g.mode;
  const toast = node.querySelector('.ac-toast');
  toast.hidden = !(g.toastUntil > gameTime);
  if (!toast.hidden) toast.textContent = g.toast || '';
  node.querySelectorAll('.ac-modes button').forEach((b) => {
    const mode = b.dataset.m, M = AC130[mode], wait = Math.max(0, g.last[mode] + M.rate - gameTime);
    b.classList.toggle('on', mode === g.mode);
    b.classList.toggle('wait', wait > 0.05);
    b.querySelector('small').textContent = wait > 0.05 ? `${wait.toFixed(1)}s` : 'pronta';
    b.querySelector('em').style.transform = `scaleX(${M.rate ? Math.min(1, wait / M.rate) : 0})`;
  });
  paintAc130Tags(node);
}
function paintAc130Alert() {
  if (!document.getElementById('ac130Alert') && !ac130Ship && !netGunships.size) return;
  ensureAc130Hud();
  const node = document.getElementById('ac130Alert');
  const ships = gunshipList();
  const h = ships[0];
  const show = !!(h && !ac130 && player && state === 'playing');
  if (!show) { if (!node.classList.contains('hot')) node.hidden = true; return; }
  if (node.classList.contains('hot')) { node.hidden = false; return; }
  const foe = h.owner && h.owner !== player && !friends(h.owner, player);
  node.hidden = false; node.classList.toggle('foe', !!foe);
  const left = Math.max(0, Math.ceil(h.until - gameTime));
  const who = h.owner && h.owner.name ? h.owner.name : 'alguém';
  node.textContent = foe ? `GRELHA NO CÉU · ${who} · ${left}s · procura abrigo` : `Grelha aliada · ${who} · ${left}s`;
}
function grantAc130() {
  if (!currentMap || !player) return;
  if (ac130Ship) { scene.remove(ac130Ship.mesh); ac130Ship = null; }
  const mesh = makeAc130Mesh(); scene.add(mesh);
  ac130Ship = { mesh, gunship: true, owner: player, alive: true, dieT: 0, crash: false, hp: AC130.hp, max: AC130.hp, until: gameTime + AC130.life, ang: Math.random() * Math.PI * 2, orbit: heliOrbit(mapBounds) * AC130.orbit, height: AC130.height, spin: AC130.spin, born: gameTime, pos: new V3(), vel: new V3() };
  const p = heliPos(ac130Ship, gameTime); ac130Ship.pos.set(p.x, p.y, p.z); mesh.position.copy(ac130Ship.pos);
  const ahead = heliPos(ac130Ship, gameTime + 0.05); mesh.lookAt(ahead.x, ahead.y, ahead.z);
  startAc130(ac130Ship, false);
}
function startAc130(h, net) {
  ac130 = { h, net, mode: 'espeto', yaw: Math.atan2(h.pos.x, h.pos.z), pitch: -1.05, last: { espeto: -9, panela: -9, caldeirao: -9 }, fov: AC130_FX.espeto.fov, kick: 0, roll: 0, rWas: rightDown, toast: AC130_TOAST.espeto, toastUntil: gameTime + 1.5 };
  mouseDown = false; ac130Touch = false; player.bowDraw = player.eggDraw = 0; resetAds();
  camera.fov = AC130_FX.espeto.fov; camera.updateProjectionMatrix();
  showAc130Hud(true);
  flashMsg('Grelha da granja'); if (state === 'playing' && !document.pointerLockElement) lockPointer();
}
function endAc130(leave = false) {
  if (!ac130) return;
  const g = ac130; ac130 = null; ac130Touch = false; showAc130Hud(false);
  camera.fov = BASE_FOV; camera.updateProjectionMatrix();
  if (!leave) return;
  if (g.net) netEv(['ks', 'ax']); else if (g.h.alive) { g.h.alive = false; g.h.dieT = 1.25; g.h.crash = false; }
}
function setAc130Mode(mode) {
  if (!ac130 || ac130.mode === mode || !AC130[mode]) return;
  ac130.mode = mode; ac130.toast = AC130_TOAST[mode]; ac130.toastUntil = gameTime + 0.85; sfx.bolt(0.55);
}
function stepGunship(h, dt, onGone) {
  if (!h.alive) {
    if (h.crash) { h.pos.y -= dt * 22; h.mesh.rotation.z += dt * 1.8; }
    else h.pos.y += dt * 16;
    h.mesh.position.copy(h.pos); h.dieT -= dt;
    if (h.dieT <= 0 || (h.crash && h.pos.y < 1.2)) { if (h.crash) blastFx(h.pos.clone(), 6); onGone(); }
    return;
  }
  if (gameTime >= h.until) { h.alive = false; h.crash = false; h.dieT = 1.25; return; }
  const prev = h.pos.clone(), p = heliPos(h, gameTime); h.pos.set(p.x, p.y, p.z);
  h.vel.copy(h.pos).sub(prev).multiplyScalar(1 / Math.max(dt, 0.001)); h.mesh.position.copy(h.pos);
  if (h.vel.lengthSq() > 0.04) h.mesh.lookAt(h.pos.clone().add(h.vel));
}
function updateAc130Ship(dt) {
  const h = ac130Ship; if (!h) return;
  stepGunship(h, dt, () => { scene.remove(h.mesh); if (ac130Ship === h) ac130Ship = null; });
}
function updateAc130Mode(dt) {
  const g = ac130, h = g.h;
  if (!h.alive || gameTime >= h.until) {
    const crashed = !!h.crash;
    if (h.alive) { h.alive = false; h.crash = false; h.dieT = 1.25; }
    endAc130(); flashMsg(crashed ? 'Derrubaram a Grelha' : 'A Grelha foi embora'); return;
  }
  const fx = AC130_FX[g.mode];
  g.fov += (fx.fov - g.fov) * Math.min(1, dt * 8);
  g.kick = Math.max(0, g.kick - dt * (g.mode === 'espeto' ? 9 : 3.2));
  g.roll *= Math.max(0, 1 - dt * 7);
  if (rightDown && !g.rWas) setAc130Mode(AC130_ORDER[(AC130_ORDER.indexOf(g.mode) + 1) % AC130_ORDER.length]);
  g.rWas = rightDown;
  camera.position.set(h.pos.x, h.pos.y - 1.6, h.pos.z);
  camera.rotation.set(g.pitch + g.kick, g.yaw, g.roll);
  if (Math.abs(camera.fov - g.fov) > 0.04) { camera.fov = g.fov; camera.updateProjectionMatrix(); }
  const M = AC130[g.mode];
  const firing = mouseDown || ac130Touch;
  const latched = !firing && clickLatch && performance.now() - clickLatch < 250;
  if (gameTime >= g.last[g.mode] + M.rate && (firing || latched)) { if (!firing) clickLatch = 0; ac130Shot(g); }
  paintAc130Hud();
}
function ac130Shot(g) {
  const mode = g.mode, M = AC130[mode], fx = AC130_FX[mode]; g.last[mode] = gameTime;
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  if (M.spread) { dir.x += rand(-1, 1) * M.spread; dir.y += rand(-1, 1) * M.spread; dir.z += rand(-1, 1) * M.spread; dir.normalize(); }
  const o = camera.position.clone();
  const muzzle = camera.localToWorld(new V3(0.9, -0.5, -2.3));
  let end, hit = null;
  if (M.radius > 0) {
    const wh = wallDistance(o, dir, AC130_RANGE), wallD = wh ? wh.distance : AC130_RANGE;
    end = o.clone().addScaledVector(dir, wallD);
  } else {
    const wh = wallDistance(o, dir, AC130_RANGE), wallD = wh ? wh.distance : AC130_RANGE;
    let best = null;
    for (const e of entities) {
      if (e === player || !e.alive || friends(e, player)) continue;
      for (const [y, r] of [[1.5, 0.5], [0.8, 0.58]]) { const t = raySphere(o, dir, center(e, y), r); if (t > 0 && t < wallD && (!best || t < best.t)) best = { e, t }; }
    }
    end = o.clone().addScaledVector(dir, best ? best.t : wallD);
    hit = best;
  }
  g.kick = Math.min(0.14, g.kick + fx.kick);
  g.roll += (Math.random() < 0.5 ? -1 : 1) * fx.roll;
  ac130Fx(muzzle, end, mode, true);
  window.__ac130Shots = (window.__ac130Shots || 0) + 1;
  if (online) { netEv(['af', mode, v3a(dir)]); return; }
  if (M.radius > 0) {
    for (const e of entities) {
      if (e === player || !e.alive || friends(e, player)) continue;
      const d = end.distanceTo(center(e, 1)), dmg = M.dmg * (1 - d / M.radius);
      if (d < M.radius && dmg > 0) ac130Hurt(e, dmg);
    }
    return;
  }
  if (hit) ac130Hurt(hit.e, M.dmg);
}
function ac130Hurt(t, dmg) {
  if (!t.alive || gameTime < t.invulnUntil || !(dmg > 0)) return;
  t.hp -= dmg; t.lastAttacker = player; t.flashUntil = gameTime + 0.12; noteHurt(t, player, gameTime);
  sfx.hit();
  if (t.hp > 0) { feedbackHit({ head: false }); return; }
  kill(t, player, 0, false, false, true, 'Grelha da granja');
}
function clearGunships() {
  if (ac130) { ac130 = null; camera.fov = BASE_FOV; camera.updateProjectionMatrix(); }
  ac130Touch = false;
  document.body.classList.remove('in-ac130');
  const vig = document.getElementById('ac130Vig'), hud = document.getElementById('ac130Hud'), alert = document.getElementById('ac130Alert');
  if (vig) vig.hidden = true; if (hud) hud.hidden = true; if (alert) { alert.hidden = true; alert.classList.remove('hot'); }
  if (ac130Ship) { scene.remove(ac130Ship.mesh); ac130Ship = null; }
  for (const h of netGunships.values()) scene.remove(h.mesh); netGunships.clear();
  for (const j of ac130Jobs) { acFree(j.mesh); if (j.light) scene.remove(j.light); }
  ac130Jobs.length = 0;
}
function netAc130Spawn([, id, oid, ang, orbit, born, until, hp]) {
  if (netGunships.has(id)) return;
  const mesh = makeAc130Mesh(); scene.add(mesh);
  const owner = entOf(oid), h = { id, owner, mesh, gunship: true, ang, orbit, born, until, hp, max: AC130.hp, alive: true, dieT: 0, crash: false, height: AC130.height, spin: AC130.spin, pos: new V3(), vel: new V3() };
  const p = heliPos(h, gameTime); h.pos.set(p.x, p.y, p.z); mesh.position.copy(h.pos);
  const ahead = heliPos(h, gameTime + 0.05); mesh.lookAt(ahead.x, ahead.y, ahead.z);
  netGunships.set(id, h);
  if (owner === player) startAc130(h, true); else if (owner) flashMsg(`${owner.name} chamou a Grelha`);
}
function netAc130Down(id, crash) {
  const h = netGunships.get(id); if (!h || !h.alive) return;
  h.alive = false; h.crash = !!crash; h.dieT = crash ? 1.6 : 1.25;
  if (ac130 && ac130.h === h) { endAc130(); flashMsg(crash ? 'Derrubaram a Grelha' : 'A Grelha foi embora'); }
}
function updateNetGunships(dt) {
  for (const h of [...netGunships.values()]) stepGunship(h, dt, () => { scene.remove(h.mesh); netGunships.delete(h.id); });
}
const _gm = new V3();
// barra de calor da minigun (embaixo da mira)
function ensureMiniHud() { let n = document.getElementById('mgHud'); if (n) return n; const st = document.createElement('style'); st.textContent = `#mgHud{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);width:200px;z-index:12;pointer-events:none;text-align:center;font:700 11px var(--font);color:#e8fbff;text-shadow:0 1px 0 #000}#mgHud[hidden]{display:none!important}#mgHud i{display:block;margin-top:3px;height:8px;background:rgba(0,0,0,.6);border:1px solid #e8fbff;border-radius:4px;overflow:hidden}#mgHud i span{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd27a,#ff4a2a)}#mgHud.hot{color:#ff6a4a;animation:mgHot .4s steps(2) infinite}@keyframes mgHot{50%{opacity:.35}}`; document.head.appendChild(st); n = document.createElement('div'); n.id = 'mgHud'; n.hidden = true; n.innerHTML = '<b>CALOR</b><i><span></span></i>'; document.body.appendChild(n); return n; }
function paintMiniHud(p) { const n = ensureMiniHud(), on = !!(p.alive && p.weapon === MINIGUN && !gunner); n.hidden = !on; if (!on) return; n.classList.toggle('hot', !!p.mgHot); n.firstChild.textContent = p.mgHot ? 'SUPERAQUECEU' : (p.mgSpin || 0) < 1 && p.mgWant ? 'EMBALANDO' : 'CALOR'; n.querySelector('span').style.width = ((p.mgHeat || 0) * 100).toFixed(0) + '%'; }
function ensureGunnerHud() {
  let node = document.getElementById('gunnerHud');
  if (node) return node;
  const style = document.createElement('style');
  style.textContent = `#gunnerHud{position:fixed;inset:0;z-index:24;pointer-events:none;user-select:none;font-family:var(--font);color:#e8fbff}
#gunnerHud[hidden]{display:none!important}
#gunnerHud .gh-top{position:absolute;top:74px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px}
#gunnerHud .gh-top b{font-family:var(--font);font-size:16px;letter-spacing:1px;text-shadow:0 2px 0 #000}
#gunnerHud .gh-hp{width:220px;height:8px;background:rgba(0,0,0,.6);border:1px solid #e8fbff;border-radius:4px;overflow:hidden}
#gunnerHud .gh-hp span{display:block;height:100%;background:#7ee08a;transition:width .15s}
#gunnerHud .gh-top small{font-weight:700;text-shadow:0 1px 0 #000}
#gunnerHud .gh-modes{position:absolute;left:24px;bottom:28px;display:flex;flex-direction:column;gap:6px}
#gunnerHud .gh-modes span{padding:5px 10px;border:2px solid rgba(232,251,255,.35);border-radius:6px;background:rgba(0,0,0,.45);font-weight:700;opacity:.6}
#gunnerHud .gh-modes span.on{opacity:1;border-color:#ffd27a;color:#ffd27a}
#gunnerHud .gh-heat{position:absolute;left:50%;bottom:70px;transform:translateX(-50%);width:240px;text-align:center;font-size:12px;font-weight:700;text-shadow:0 1px 0 #000}
#gunnerHud .gh-heat i{display:block;margin-top:4px;height:10px;background:rgba(0,0,0,.6);border:1px solid #e8fbff;border-radius:5px;overflow:hidden}
#gunnerHud .gh-heat i span{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd27a,#ff4a2a)}
#gunnerHud .gh-heat.hot{color:#ff6a4a;animation:ghHot .4s steps(2) infinite}
@keyframes ghHot{50%{opacity:.35}}
#gunnerHud .gh-x{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
#gunnerHud .gh-x.mini{width:30px;height:30px;border:2px solid rgba(232,251,255,.8);border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.6)}
#gunnerHud .gh-x.mini::before,#gunnerHud .gh-x.mini::after{content:"";position:absolute;background:#e8fbff;box-shadow:0 0 0 1px #000}
#gunnerHud .gh-x.mini::before{left:50%;top:50%;width:4px;height:4px;border-radius:50%;transform:translate(-50%,-50%)}
#gunnerHud .gh-x.mini::after{display:none}
#gunnerHud .gh-scope{position:absolute;inset:0;background:transparent;pointer-events:none}
#gunnerHud .gh-scope::before{content:"";position:absolute;inset:0;background:rgba(6,8,10,.62);-webkit-backdrop-filter:blur(14px) saturate(.72);backdrop-filter:blur(14px) saturate(.72);--hole:min(34vh,34vw);-webkit-mask-image:radial-gradient(circle at center,transparent 0 var(--hole),#000 calc(var(--hole) + 8px));mask-image:radial-gradient(circle at center,transparent 0 var(--hole),#000 calc(var(--hole) + 8px))}
#gunnerHud .gh-x.sniper{width:min(68vh,68vw);height:min(68vh,68vw)}
#gunnerHud .gh-x.sniper::before,#gunnerHud .gh-x.sniper::after{content:"";position:absolute;background:#111}
#gunnerHud .gh-x.sniper::before{left:50%;top:0;bottom:0;width:2px;transform:translateX(-50%)}
#gunnerHud .gh-x.sniper::after{top:50%;left:0;right:0;height:2px;transform:translateY(-50%)}
body.in-gunner #crosshair,body.in-gunner #bottomright,body.in-gunner #streakBar,body.in-gunner #score,body.in-gunner #nukeReady{visibility:hidden}
#gunnerHud .gh-modes{bottom:96px!important}
#gunnerHud .gh-tag{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border:2px solid #ff3b3b;transform:rotate(45deg);opacity:.85}
#gunnerHud .gh-hint{position:absolute;right:24px;bottom:28px;text-align:right;font-size:12px;font-weight:700;line-height:1.5;text-shadow:0 1px 0 #000;opacity:.85}`;
  document.head.appendChild(style);
  node = document.createElement('div'); node.id = 'gunnerHud'; node.hidden = true;
  node.innerHTML = '<div class="gh-tags"></div><div class="gh-scope" hidden><div class="gh-x sniper"></div></div><div class="gh-x mini"></div>'
    + '<div class="gh-top"><b>CHOPPER DA GRANJA</b><div class="gh-hp"><span></span></div><small>60s</small></div>'
    + '<div class="gh-modes"><span data-m="mini">1 · MINIGUN</span><span data-m="sniper">2 · SNIPER</span></div>'
    + '<div class="gh-heat">MINIGUN<i><span></span></i></div>'
    + '<div class="gh-hint">clique: atira<br>1 / 2 ou botão direito: troca<br>F: sai do Chopper</div>';
  document.body.appendChild(node);
  return node;
}

// Minigun do Chopper em 1ª pessoa: o Docão sentado na porta segurando a arma montada no helicóptero
const gunnerRig = (() => {
  const root = new THREE.Group(); root.visible = false; root.scale.setScalar(0.62); fpScene.add(root);
  const add = (geo, color, x, y, z, parent = root, ol = 0.006) => { const m = new THREE.Mesh(geo, toon(color)); m.position.set(x, y, z); parent.add(m); if (ol) outline(m, ol); return m; };
  add(new THREE.BoxGeometry(0.17, 0.17, 0.44), 0x3a3f4a, 0, 0, -0.04); // corpo
  add(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 14), 0x2a2d35, 0, 0, -0.3).rotation.x = Math.PI / 2; // motor
  add(new THREE.BoxGeometry(0.18, 0.04, 0.1), 0xe63946, 0, 0.1, -0.04, root, 0.004); // faixa da granja
  const barrels = new THREE.Group(); barrels.position.set(0, 0, -0.62); root.add(barrels);
  const barrelMat = new THREE.MeshToonMaterial({ color: 0x22252c, emissive: 0x000000 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.56, 8), barrelMat); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0); outline(b, 0.003); barrels.add(b); }
  for (const z of [-0.24, 0.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), toon(0x1a1c22)); r.position.z = z; outline(r, 0.003); barrels.add(r); }
  add(new THREE.BoxGeometry(0.065, 0.16, 0.08), 0x2a2d35, 0, -0.13, 0.13).rotation.x = 0.2; // cabo de trás (mão direita)
  add(new THREE.BoxGeometry(0.05, 0.13, 0.06), 0x2a2d35, -0.03, -0.12, -0.3); // empunhadura da frente (mão esquerda)
  add(new THREE.BoxGeometry(0.13, 0.17, 0.2), 0x5c6b3a, -0.17, -0.05, 0.0); // caixa de munição
  add(new THREE.BoxGeometry(0.03, 0.02, 0.2), 0xd9a441, -0.09, 0.04, -0.02, root, 0.003); // fita de balas
  add(new THREE.CylinderGeometry(0.03, 0.04, 0.7, 10), 0x1a1c22, 0, -0.45, -0.06); // pino da montagem
  const flash = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: 0xfff27a })); flash.position.z = -0.96; flash.scale.set(1, 1, 2.2); flash.visible = false; root.add(flash);
  let arms = null;
  const setArms = (skinId) => { if (arms) root.remove(arms); arms = makeFPArms(getSkin(skinId)); root.add(arms); };
  const door = new THREE.Group(); door.visible = false; fpScene.add(door);
  const pillar = add(new THREE.BoxGeometry(0.09, 1.6, 0.09), 0x3a3f4a, -0.62, 0.05, -0.78, door); pillar.rotation.z = -0.1;
  add(new THREE.BoxGeometry(0.095, 0.12, 0.095), 0xe63946, -0.6, -0.25, -0.78, door, 0.004);
  add(new THREE.BoxGeometry(0.95, 0.07, 0.7), 0x2a2d35, -0.5, -0.5, -0.72, door); // piso da cabine
  add(new THREE.BoxGeometry(0.95, 0.02, 0.03), 0xd9a441, -0.5, -0.462, -0.38, door, 0.003); // friso da porta
  add(new THREE.BoxGeometry(1.6, 0.05, 0.05), 0x1a1c22, -0.1, -0.68, -0.95, door); // esqui lá fora
  return { root, door, barrels, barrelMat, flash, setArms, spin: 0, flashT: 0, shake: 0 };
})();
function poseGunnerRig(dt) {
  const R = gunnerRig, g = gunner, on = !!(g && g.mode === 'mini' && player && player.alive);
  R.root.visible = on; R.door.visible = on; if (!on) return;
  const firing = mouseDown && !g.hot;
  R.spin += (firing ? 1 : -0.6) * dt * 3; R.spin = clamp(R.spin, 0, 1); R.barrels.rotation.z += R.spin * dt * 40; // os canos giram e vão parando
  R.barrelMat.emissive.setRGB(g.heat * 0.85, g.heat * 0.22, 0); // esquenta: os canos ficam vermelhos
  R.flashT -= dt; R.flash.visible = R.flashT > 0; R.flash.rotation.z = Math.random() * 3;
  R.shake = Math.max(0, R.shake - dt * 8);
  const sx = (Math.random() - 0.5) * R.shake * 0.02, sy = (Math.random() - 0.5) * R.shake * 0.02;
  R.root.position.set(0.2 + sx, -0.3 + sy + Math.sin(gameTime * 1.3) * 0.004, -0.62 + R.shake * 0.015);
  R.root.rotation.set(R.shake * 0.02, 0.06, 0);
}
function showGunnerHud(on) { ensureGunnerHud().hidden = !on; document.body.classList.toggle('in-gunner', !!on); } // some o HUD da arma de chão
function paintGunnerHud() {
  const node = ensureGunnerHud(), g = gunner, h = g.h, sn = g.mode === 'sniper';
  node.querySelector('.gh-hp span').style.width = Math.max(0, h.hp / (h.max || GUNNER.hp) * 100) + '%';
  node.querySelector('.gh-top small').textContent = Math.max(0, Math.ceil(h.until - gameTime)) + 's';
  node.querySelectorAll('.gh-modes span').forEach((s) => s.classList.toggle('on', s.dataset.m === g.mode));
  node.querySelector('.gh-scope').hidden = !sn; node.querySelector('.gh-x.mini').hidden = sn;
  const heat = node.querySelector('.gh-heat'); heat.hidden = sn; heat.classList.toggle('hot', g.hot);
  heat.firstChild.textContent = g.hot ? 'SUPERAQUECEU' : 'MINIGUN'; heat.querySelector('span').style.width = (g.heat * 100).toFixed(0) + '%';
  // marcadores vermelhos nos inimigos (visão térmica)
  const box = node.querySelector('.gh-tags'); let n = 0;
  for (const e of entities) {
    if (e === player || !e.alive || friends(e, player)) continue;
    _gm.copy(center(e, 1)).project(camera); if (_gm.z > 1 || Math.abs(_gm.x) > 1 || Math.abs(_gm.y) > 1) continue;
    const tag = box.children[n] || box.appendChild(Object.assign(document.createElement('i'), { className: 'gh-tag' }));
    tag.style.left = ((_gm.x + 1) / 2 * innerWidth).toFixed(0) + 'px'; tag.style.top = ((1 - _gm.y) / 2 * innerHeight).toFixed(0) + 'px'; tag.hidden = false; n++;
  }
  for (let i = n; i < box.children.length; i++) box.children[i].hidden = true;
}
// bots miram no Gavião ou no Chopper do jogador (o mais perto que der pra ver)
function heliAimBot(b, dist) {
  if (dist && dist < 12) return null;
  const eye = center(b, 1.5); let best = null;
  for (const h of [...skyHelis(), ...gunshipList()]) { if (h.owner === b || (h.owner && friends(b, h.owner))) continue; const hd = eye.distanceTo(h.pos); if (hd <= 90 && hd >= 4 && (!best || hd < best.d) && losClear(eye, h.pos)) best = { h, d: hd }; }
  return best;
}
function heliShoot() {
  let best = null, bd = 1e9;
  for (const e of entities) {
    if (!e.alive || e.isPlayer || friends(e, player)) continue;
    const d = heli.pos.distanceTo(e.pos);
    if (d < bd && losClear(heli.pos, center(e, 1.1))) { best = e; bd = d; }
  }
  if (!best) return;
  heli.cool = HELI.rate;
  const miss = Math.random() < HELI.miss; // erra de vez em quando: o tiro passa do lado
  const to = center(best, 1.0); if (miss) to.add(new V3(rand(-1, 1), rand(-0.6, 0.3), rand(-1, 1)).normalize().multiplyScalar(rand(0.9, 1.6)));
  const from = heli.pos.clone();
  from.y -= 0.4;
  tracer(from, to, false);
  sfx.rifle(distVol(heli.pos) * 0.45);
  if (miss || !best.alive || gameTime < best.invulnUntil) return;
  best.hp -= HELI.dmg;
  best.lastAttacker = player;
  best.flashUntil = gameTime + 0.08;
  if (best.hp <= 0) { kill(best, player, 0, false, false, true); feedbackAward(HELI.points); }
}
function updateHeli(dt) {
  if (!heli) return;
  const rotor = heli.mesh.userData.rotor;
  const tailR = heli.mesh.userData.tailR;
  if (rotor) rotor.rotation.y += dt * 26;
  if (tailR) tailR.rotation.x += dt * 32;
  if (!heli.alive) {
    heli.pos.y += dt * (heli.crash ? -20 : 16);
    heli.mesh.rotation.z += dt * (heli.crash ? 2.4 : 0);
    heli.mesh.position.copy(heli.pos);
    heli.dieT -= dt;
    const hud = document.getElementById('heliHud');
    if (hud) hud.hidden = true;
    if (heli.dieT <= 0 || heli.pos.y < 0.5) {
      if (heli.crash) blastFx(heli.pos.clone(), 5);
      removeHeli();
    }
    return;
  }
  if (gameTime >= heli.until) { heli.alive = false; heli.crash = false; heli.dieT = 1.25; return; }
  const prev = heli.pos.clone();
  heli.ang += dt * 0.42;
  heli.pos.set(Math.cos(heli.ang) * heli.orbit, HELI.height + Math.sin(gameTime * 1.6) * 0.35, Math.sin(heli.ang) * heli.orbit);
  heli.vel.copy(heli.pos).sub(prev).multiplyScalar(1 / Math.max(dt, 0.001));
  heli.mesh.position.copy(heli.pos);
  if (heli.vel.lengthSq() > 0.04) heli.mesh.lookAt(heli.pos.clone().add(heli.vel));
  heli.cool -= dt;
  if (heli.cool <= 0) heliShoot();
  const hud = ensureHeliHud();
  hud.hidden = false;
  const bar = hud.querySelector('span');
  if (bar) bar.style.width = Math.max(0, heli.hp / heli.max * 100) + '%';
  const time = hud.querySelector('small');
  if (time) time.textContent = Math.max(0, Math.ceil(heli.until - gameTime)) + 's';
}
// Míssil da granja: o de 5. Abre o laptop e você pilota um míssil que desce do céu.
const PREDATOR = { radius: 26, maxDmg: 460, selfMul: 0.4, knock: 20, lift: 14, speed: 28, boost: 1.85, life: 16, height: 98 };
const streakPrompt = (id) => STREAK_PROMPT[id] || (ksInfo(id) ? 'F · ' + ksInfo(id).name.split(' · ')[0] : 'F · reforço');
const STREAK_PROMPT = { uav: 'F · Olho da granja', missile: 'F · Míssil da granja', heli: 'F · Gavião da granja', gunner: 'F · Chopper da granja', ac130: 'F · Grelha da granja', carepackage: 'F · Caixa da granja', juggernaut: 'F · Docão Blindado', dogs: 'F · Porquinhos da Granja', dragonfire: 'F · Marimbondo', swarm: 'F · Enxame da granja', emp: 'F · Curto-circuito', nuke: 'F · Fim da chapa', ...KS_GRUPO1_PROMPTS };
const ksGrupo1 = createKillstreaksGrupo1({
  THREE, V3, scene, camera, toon, outline,
  getPlayer: () => player,
  getMap: () => currentMap,
  getEntities: () => entities,
  getTime: () => gameTime,
  getKeys: () => keys,
  groundAt: (x, z, y) => groundAt(x, z, y),
  collides: (x, y, z) => collides(x, y, z),
  isFriendly: (a, b) => friends(a, b),
  blast: (pos, owner, opts) => blast(pos, owner, { ...opts, wIdx: W_NADE }),
  damage: (t, amt, owner, origin, label, noReward) => damage(t, amt, owner, W_NADE, false, false, 0, origin, label, noReward),
  flashMsg: (msg) => flashMsg(msg),
  playTone: (type, f0, f1, dur, vol) => tone(type, f0, f1, dur, vol),
  playIncoming: (target) => { if (player) sfx.incoming(clamp(1 - target.distanceTo(player.pos) / 70, 0.25, 1)); },
  spawnSmoke: (pos, color = 0xe0d8cc, s0 = 0.7) => {
    const m = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.position.copy(pos); scene.add(m);
    particles.push({ mesh: m, vel: new V3(rand(-0.5, 0.5), rand(0.6, 1.5), rand(-0.5, 0.5)), life: rand(0.8, 1.3), t: 0, kind: 'smoke', s0: s0 * 6 });
  },
  flashLight: (pos, color, power, dist, dur) => fxLights.flash(pos, color, power, dist, dur),
  restoreCameraFov: () => { if (camera.fov !== BASE_FOV) { camera.fov = BASE_FOV; camera.updateProjectionMatrix(); } },
  releasePointerForMap: () => { if (document.pointerLockElement) document.exitPointerLock(); },
  relockPointerAfterMap: () => { if (state === 'playing' && player && player.alive) lockPointer(); },
  refundStreak: (id) => { streakReady.unshift(id); refreshStreakPrompt(); },
  getVisibleEnemyDots: () => (uavLive || training()) && player ? entities.filter((e) => e.alive && e !== player && !friends(e, player)).map((e) => ({ x: e.pos.x, z: e.pos.z })) : [],
});
let predator = null;
function refreshStreakPrompt() {
  setStreakReady(streakReady);
  const id = streakReady[0];
  if (!id) { hideNukeReady(); return; }
  showNukeReady();
  const node = document.getElementById('nukeReady');
  if (node) node.textContent = streakPrompt(id);
}
function bankStreak(id) {
  if (invMode() || eloMatch()) return;
  streakReady.push(id);
  flashMsg(`${streakPrompt(id).replace('F · ', '')} pronto · aperte F`);
  refreshStreakPrompt();
}
function ensurePredatorHud() {
  let node = document.getElementById('predatorHud');
  if (!node) {
    node = document.createElement('div');
    node.id = 'predatorHud';
    node.hidden = true;
    node.innerHTML = '<b>MÍSSIL DA GRANJA</b><i></i><small>mexe o mouse · segura o tiro pra acelerar</small>';
    document.body.appendChild(node);
    const style = document.createElement('style');
    style.textContent = '#predatorHud{position:fixed;inset:0;z-index:24;pointer-events:none;box-shadow:inset 0 0 0 34px #140e0c,inset 0 0 0 38px #3a2a22,inset 0 0 80px rgba(0,0,0,.45)}#predatorHud[hidden]{display:none!important}#predatorHud b{position:absolute;top:46px;left:50%;transform:translateX(-50%);font-family:var(--font);letter-spacing:1px;color:#d7f3ff;text-shadow:0 2px 0 #000}#predatorHud small{position:absolute;bottom:46px;left:50%;transform:translateX(-50%);color:#ffe8c2;font-weight:bold;text-shadow:0 2px 0 #000}#predatorHud i{position:absolute;left:50%;top:50%;width:18px;height:18px;transform:translate(-50%,-50%)}#predatorHud i:before,#predatorHud i:after{content:"";position:absolute;background:#fff;box-shadow:0 0 0 1px #000}#predatorHud i:before{left:8px;top:-10px;width:2px;height:38px}#predatorHud i:after{top:8px;left:-10px;height:2px;width:38px}';
    document.head.appendChild(style);
  }
  return node;
}
function showPredatorHud(on) {
  const node = ensurePredatorHud();
  node.hidden = !on;
}
function clearPredator() {
  if (!predator) return;
  scene.remove(predator.mesh);
  predator = null;
  laptopWant = 0;
  showPredatorHud(false);
  if (camera.fov !== BASE_FOV) { camera.fov = BASE_FOV; camera.updateProjectionMatrix(); }
}
function grantPredator() {
  if (predator || !currentMap || !player) return;
  const yaw = player.yaw;
  const x = player.pos.x - Math.sin(yaw) * 8;
  const z = player.pos.z - Math.cos(yaw) * 8;
  const ground = groundAt(x, z, player.pos.y + 4);
  const mesh = makeRocket(3.2);
  mesh.children[0].rotation.y = Math.PI;
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  flame.position.z = 0.55;
  mesh.add(flame);
  scene.add(mesh);
  fxLights.attach(mesh, 0xffb15a, 18, 30, new V3(0, 0, 0.4));
  predator = {
    mesh, flame, phase: 'laptop', until: gameTime + 0.7, born: gameTime,
    pos: new V3(x, ground + PREDATOR.height, z), yaw, pitch: -1.05, nextSmoke: 0,
  };
  laptopWant = 1; laptopKsPick = false;
  if (online) netEv(['ks', 'p', v3a(predator.pos)]); // online: o servidor confere o míssil e aplica a explosão
  mesh.position.copy(predator.pos);
  flashMsg('Laptop aberto · tiro acelera o míssil');
  if (state === 'playing' && !document.pointerLockElement) lockPointer();
}
function predatorDir(p) {
  const cp = Math.cos(p.pitch), sp = Math.sin(p.pitch);
  return new V3(-Math.sin(p.yaw) * cp, sp, -Math.cos(p.yaw) * cp);
}
function predatorAim(p, dir) {
  p.mesh.position.copy(p.pos);
  p.mesh.lookAt(p.pos.clone().add(dir));
}
function predatorSmoke(p) {
  if (gameTime < p.nextSmoke) return;
  p.nextSmoke = gameTime + 0.02;
  const m = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({ color: Math.random() < 0.35 ? 0x6a727a : 0xe7e2da, transparent: true, depthWrite: false }));
  m.position.copy(p.pos);
  scene.add(m);
  particles.push({ mesh: m, vel: new V3(rand(-0.4, 0.4), rand(0.2, 0.8), rand(-0.4, 0.4)), life: rand(0.8, 1.3), t: 0, kind: 'smoke', s0: rand(4, 7) });
}
function missileHit(from, to) {
  for (let i = 1; i <= 4; i++) {
    const p = from.clone().lerp(to, i / 4);
    const g = groundAt(p.x, p.z, p.y + 1.2);
    if (p.y <= g + 0.45) return new V3(p.x, g + 0.25, p.z);
    if (collides(p.x, p.y, p.z)) return p;
  }
  return null;
}
function endPredator(at) {
  const where = at.clone();
  clearPredator();
  if (online) { netEv(['ms', v3a(where)]); refreshStreakPrompt(); return; } // a explosão (e o dano) vem do servidor
  blast(where, player, { radius: PREDATOR.radius, maxDmg: PREDATOR.maxDmg, selfMul: PREDATOR.selfMul, knock: PREDATOR.knock, lift: PREDATOR.lift, wIdx: W_NADE });
  refreshStreakPrompt();
}
const missileCam = new THREE.PerspectiveCamera(58, 0.5 / 0.28, 0.1, 400);
const missileRT = new THREE.WebGLRenderTarget(768, 430);
// HUD da tela do laptop: cantos, mira e textos por cima da imagem do míssil
const missileHud = (() => {
  const c = document.createElement('canvas'); c.width = 768; c.height = 430; const x = c.getContext('2d');
  x.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < c.height; y += 4) x.fillRect(0, y, c.width, 1); // linhas de monitor
  x.strokeStyle = '#d7f3ff'; x.lineWidth = 4;
  for (const [cx, cy, sx, sy] of [[24, 24, 1, 1], [744, 24, -1, 1], [24, 406, 1, -1], [744, 406, -1, -1]]) { x.beginPath(); x.moveTo(cx, cy + sy * 44); x.lineTo(cx, cy); x.lineTo(cx + sx * 44, cy); x.stroke(); }
  x.lineWidth = 3; x.beginPath(); x.arc(384, 215, 22, 0, Math.PI * 2); x.moveTo(384, 175); x.lineTo(384, 200); x.moveTo(384, 230); x.lineTo(384, 255); x.moveTo(344, 215); x.lineTo(369, 215); x.moveTo(399, 215); x.lineTo(424, 215); x.stroke();
  x.textAlign = 'center'; x.font = 'bold 30px Fredoka, "Trebuchet MS", Arial, sans-serif'; x.fillStyle = '#d7f3ff'; x.shadowColor = '#000'; x.shadowOffsetY = 2; x.fillText('MÍSSIL DA GRANJA', 384, 62);
  x.font = 'bold 20px Arial, sans-serif'; x.fillStyle = '#ffe8c2'; x.fillText('mexe o mouse · segura o tiro pra acelerar', 384, 392);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const hudScene = new THREE.Scene(), hudCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  hudScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })));
  return { scene: hudScene, cam: hudCam };
})();
let laptopBig = 0;
// Morteiros, Voo do Galinheiro e Churrasco Aéreo: levantam o mesmo notebook do míssil e a escolha de alvos fica na tela dele.
let laptopKsPick = false;
const laptopScreenCorner = new V3();
function laptopScreenRect() {
  const sc = fp.laptop && fp.laptop.userData.screen;
  if (!sc || !fp.laptop.visible || laptopK < 0.05) return null;
  fpScene.updateMatrixWorld(true);
  let l = Infinity, t = Infinity, rr = -Infinity, b = -Infinity;
  for (const [x, y] of [[-0.25, 0.14], [0.25, 0.14], [0.25, -0.14], [-0.25, -0.14]]) {
    laptopScreenCorner.set(x, y, 0);
    sc.localToWorld(laptopScreenCorner).project(fpCam);
    const px = (laptopScreenCorner.x + 1) / 2 * innerWidth, py = (1 - laptopScreenCorner.y) / 2 * innerHeight;
    l = Math.min(l, px); rr = Math.max(rr, px); t = Math.min(t, py); b = Math.max(b, py);
  }
  // a UI só aparece quando o notebook já chegou perto do rosto e a tampa abriu
  return { left: l, top: t, width: rr - l, height: b - t, ready: laptopBig > 0.82 && laptopK > 0.9 };
}
setLaptopScreenRectProvider(laptopScreenRect);
function laptopScreenLive(on) { // liga/desliga a imagem do míssil na tela do laptop
  const sc = fp.laptop.userData.screen; if (!sc || !!sc.material.map === on) return;
  sc.material.map = on ? missileRT.texture : null; sc.material.color.set(on ? 0xffffff : 0x8fd0ff); sc.material.needsUpdate = true;
}
function renderMissileScreen() {
  const fog = scene.fog, fn = fog && fog.near, ff = fog && fog.far;
  if (fog) { fog.near = fn + 90; fog.far = ff + 140; } // o míssil sai a ~100 m: sem isso a névoa apaga o chão na tela do laptop
  renderer.setRenderTarget(missileRT); renderer.clear(); renderer.render(scene, missileCam);
  if (fog) { fog.near = fn; fog.far = ff; }
  renderer.clearDepth(); renderer.render(missileHud.scene, missileHud.cam); renderer.setRenderTarget(null);
}
function posePredatorCam() {
  const dir = predatorDir(predator);
  const side = new V3(dir.z, 0, -dir.x);
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  side.normalize();
  // Atrás, acima e um pouco de lado: dá pra ver o corpo do míssil e o chão pra onde ele aponta.
  // câmera do míssil (vai pra tela do laptop); a câmera do jogo continua nos olhos do Docão
  missileCam.position.copy(predator.pos).addScaledVector(dir, -5.2).addScaledVector(side, 1.7);
  missileCam.position.y += 2.2;
  missileCam.lookAt(predator.pos.clone().addScaledVector(dir, 16));
}
function updatePredator(dt) {
  if (!predator) return;
  const p = predator;
  if (p.phase === 'laptop') {
    predatorAim(p, predatorDir(p));
    if (gameTime >= p.until) { p.phase = 'fly'; p.born = gameTime; }
    return;
  }
  const dir = predatorDir(p);
  const boosting = mouseDown || (clickLatch && performance.now() - clickLatch < 400);
  const next = p.pos.clone().addScaledVector(dir, PREDATOR.speed * (boosting ? PREDATOR.boost : 1) * dt);
  const hit = missileHit(p.pos, next);
  if (hit || gameTime - p.born > PREDATOR.life) { endPredator(hit || next); return; }
  p.pos.copy(next);
  if (p.flame) p.flame.scale.setScalar(boosting ? 1.45 + Math.random() * 0.7 : 0.75 + Math.random() * 0.55);
  if (p.mesh.children[0]) p.mesh.children[0].rotation.z += dt * 14;
  predatorAim(p, dir);
  predatorSmoke(p);
  posePredatorCam();
}
function startNukeCountdown() {
  nukeReady = false; radioWant = 1; nukeRiderDone = false;
  nukeRideFrom = gameTime; // a queda usa este instante, não o frame em que o modelo entrou na cena
  nukeAt = gameTime + 5; showNukeCount(5); flashMsg('Fim da chapa');
  if (online) netEv(['ks', 'x']);
  refreshStreakPrompt();
}
// ---------- Killstreaks Grupo 3: Dragonfire, Swarm e EMP (módulos isolados) ----------
function ksRaycastShot(origin, dir, maxDist, owner) {
  let bestT = maxDist, bestE = null, bestHead = false;
  for (const e of entities) {
    if (!e.alive || e === owner || friends(e, owner)) continue;
    const base = e.pos;
    const cx = base.x - origin.x, cy = (base.y + 1.0) - origin.y, cz = base.z - origin.z;
    const t = cx * dir.x + cy * dir.y + cz * dir.z;
    if (t < 0 || t >= bestT) continue;
    const px = origin.x + dir.x * t, py = origin.y + dir.y * t, pz = origin.z + dir.z * t;
    const r = Math.hypot(px - base.x, pz - base.z);
    if (r <= 0.8 && py >= base.y - 0.1 && py <= base.y + 2.05) {
      const hitPt = new V3(px, py, pz);
      if (losClear(origin, hitPt)) {
        bestT = t;
        bestE = e;
        bestHead = py >= base.y + 1.38;
      }
    }
  }
  const endPt = origin.clone().addScaledVector(dir, bestT);
  return bestE ? { entity: bestE, head: bestHead, point: endPt, dist: bestT } : null;
}
function ksDamageEntity(t, dmg, owner, head, label, points) {
  if (!t || !t.alive || gameTime < t.invulnUntil) return false;
  t.hp -= dmg; t.lastAttacker = owner; t.flashUntil = gameTime + 0.12; noteHurt(t, owner, gameTime);
  if (owner && owner.isPlayer) {
    sfx.hit();
    if (training()) dmgPopup(t, dmg, !!head);
  }
  if (t.hp > 0) { if (owner && owner.isPlayer) feedbackHit({ head }); return false; }
  kill(t, owner, 0, head, false, true, label);
  if (owner && owner.isPlayer && points) feedbackAward(points);
  return true;
}
function ksBlastArea(pos, owner, radius, maxDmg, label, points) {
  let kills = 0;
  for (const e of entities) {
    if (!e.alive || e === owner || friends(e, owner) || gameTime < e.invulnUntil) continue;
    const d = center(e, 1.0).distanceTo(pos);
    if (d > radius) continue;
    const dmg = maxDmg * (0.35 + 0.65 * (1 - d / radius));
    if (ksDamageEntity(e, dmg, owner, false, label, points)) kills++;
  }
  return kills;
}
function ksSpawnExplosionFx(pos, scale = 1.5, color = 0xff8a2b) {
  puff(pos, color);
  sfx.boom(clamp(0.45 * scale, 0.35, 1));
  if (player && pos.distanceTo(player.pos) < 35) shake = Math.max(shake, 0.25 * scale);
}
function ksDestroyEnemyStreaks(caster) {
  let count = 0;
  const ally = (o) => caster && o && (o === caster || friends(o, caster));
  if (heli && !ally(heli.owner || player)) { removeHeli(); count++; }
  if (gunHeli && !ally(gunHeli.owner || player)) { endGunner(true); scene.remove(gunHeli.mesh); gunHeli = null; count++; }
  if (ac130Ship && !ally(ac130Ship.owner || player)) { endAc130(true); scene.remove(ac130Ship.mesh); ac130Ship = null; count++; }
  if (ksDragonfire.isActive() && !ally(ksDragonfire.getOwner())) { ksDragonfire.hurt(9999, true); count++; }
  count += ksSwarm.destroyByEmp(caster);
  if (uavLive && caster && !ally(player)) { hideUav(); uavLive = false; count++; }
  return count;
}
const ksGrupo3Ctx = {
  THREE, scene, camera, BASE_FOV,
  getPlayer: () => player,
  getEntities: () => entities,
  getMap: () => currentMap,
  getTime: () => gameTime,
  isFriends: (a, b) => friends(a, b),
  groundAt, collides, losClear, center, toon, sfx, fxLights, flashMsg, feedbackAward,
  getKeys: () => keys,
  isMouseDown: () => mouseDown,
  isRightDown: () => rightDown,
  getSens: () => sens,
  setFov: (fov) => { if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } },
  raycastShot: ksRaycastShot,
  damageEntity: ksDamageEntity,
  blastArea: ksBlastArea,
  spawnExplosionFx: ksSpawnExplosionFx,
  destroyEnemyStreaks: ksDestroyEnemyStreaks,
  onLocalEmpChanged: (on) => { if (on && uavLive) { hideUav(); uavLive = false; } },
};
const ksDragonfire = createDragonfire(ksGrupo3Ctx);
const ksSwarm = createSwarm(ksGrupo3Ctx);
const ksEmp = createEmp(ksGrupo3Ctx);

function useStreak() {
  if (invMode() || eloMatch()) return; // Invasão tem os poderes dela. Killstreak só sai quando a partida vale Elo.
  if (!player || !player.alive || predator || nukeAt || radioCall || gunner || ac130 || ksGrupo1.isGuiding() || ksGrupo1.isPicking() || ksDragonfire.isActive()) return;
  if (ksEmp.isLocalJammed()) { if (streakReady.length) flashMsg('Curto-circuito inimigo · reforços fora do ar'); return; }
  if (isBomb() && bombFrozen(bombS)) { if (streakReady.length) flashMsg('Killstreak só depois da preparação'); return; } // Bomba: nada de streak na preparação
  const id = streakReady.shift();
  if (!id || !clientPower(id)) { refreshStreakPrompt(); return; }
  refreshStreakPrompt();
  if (ksInfo(id) && !ksInfo(id).ready) { flashMsg(ksInfo(id).name.split(' · ')[0] + ' ainda não está disponível'); return; } // killstreak novo ainda sem efeito
  if (id === 'uav' || id === 'heli' || id === 'gunner' || id === 'ac130' || id === 'carepackage' || id === 'juggernaut' || id === 'dogs' || id === 'swarm' || id === 'emp') {
    radioCall = { id, at: gameTime + RADIO_CALL }; radioWant = 1; sfx.radioCall();
    flashMsg(id === 'uav' ? 'Chamando o Olho da granja...' : id === 'heli' ? 'Chamando o Gavião...' : id === 'ac130' ? 'Chamando a Grelha...' : id === 'carepackage' ? 'Chamando a Caixa da granja...' : id === 'juggernaut' ? 'Vestindo o Docão Blindado...' : id === 'dogs' ? 'Soltando os Porquinhos da Granja...' : id === 'swarm' ? 'Chamando o Enxame da granja...' : id === 'emp' ? 'Disparando Curto-circuito...' : 'Chamando o Chopper...');
  }
  else if (id === 'missile') grantPredator();
  else if (id === 'dragonfire') ksDragonfire.grant(player);
  else if (id === 'nuke') startNukeCountdown();
  else if (ksGrupo1.canHandle(id)) ksGrupo1.activate(id);
}
function finishRadioCall() {
  const id = radioCall.id; radioCall = null; radioWant = 0; sfx.radioOk();
  if (id === 'uav') grantUav();
  else if (id === 'carepackage') { if (online) flashMsg('Caixa da granja ainda é só offline'); else ksCarePackage.spawn(player); }
  else if (id === 'juggernaut') { if (online) flashMsg('Docão Blindado ainda é só offline'); else ksJuggernaut.activate(player); }
  else if (id === 'dogs') { if (online) flashMsg('Porquinhos da Granja ainda é só offline'); else ksDogs.spawnPack(player); }
  else if (id === 'gunner') { if (online) { netEv(['ks', 'g']); flashMsg('Chopper a caminho'); } else grantGunner(); }
  else if (id === 'ac130') { if (online) { netEv(['ks', 'a']); flashMsg('Grelha a caminho'); } else grantAc130(); }
  else if (id === 'swarm') ksSwarm.grant(player);
  else if (id === 'emp') ksEmp.grant(player);
  else if (online) { netEv(['ks', 'h']); flashMsg('Gavião a caminho'); } else grantHeli();
}
function grantNuke() { bankStreak('nuke'); }
function callNuke() {
  if (invMode() || eloMatch()) return;
  if (!player || !player.alive || nukeAt) return;
  if (isBomb() && bombFrozen(bombS)) return;
  const i = streakReady.indexOf('nuke');
  if (i < 0 && !nukeReady) return;
  if (i >= 0) streakReady.splice(i, 1);
  startNukeCountdown();
}
function onRewardKill() {
  if (invMode() || eloMatch()) return; // Invasão e partida valendo Elo: abates não rendem killstreak
  if (!player || !player.alive) return;
  rewardKills++;
  const cycle = streakCycle(rewardKills);
  syncRewardHud();
  // online: o servidor decide pelo ciclo antigo (shared/killstreaks.js streakRewards). Offline: os 3 equipados no menu.
  const rewards = online ? streakRewards(rewardKills) : streakRewardsFor(rewardKills, getKsLoadout());
  for (const id of rewards) if (id !== 'nuke' && clientPower(id)) bankStreak(id);
  if (rewardKills % STREAK_LAP === 0 && clientPower('nuke')) bankStreak('nuke');
}
function nukeFlash() {
  let el = document.getElementById('nukeFlash');
  if (!el) {
    el = document.createElement('div');
    el.id = 'nukeFlash';
    el.style.cssText = 'position:fixed;inset:0;z-index:55;pointer-events:none;background:#fff6d0;opacity:0';
    document.body.appendChild(el);
  }
  el.style.transition = 'none';
  el.style.opacity = '0.9';
  requestAnimationFrame(() => { el.style.transition = 'opacity .55s linear'; el.style.opacity = '0'; });
}
const NUKE_FALL = 5, NUKE_TOP = 44, NUKE_HIT = 8;
function dropNukeRider() {
  if (!nukeRider) return;
  if (nukeRider.parent) nukeRider.parent.remove(nukeRider);
  nukeRider = null;
}
function stepNukeRider(dt) {
  const impact = nukeAt || netNukeAt; // netNukeAt já é o instante do impacto
  if (nukeRiderDone || !(impact > 0)) {
    if (!(impact > 0)) nukeRiderDone = false;
    dropNukeRider();
    return;
  }
  if (!nukeRider || nukeRider.parent !== scene) { nukeRider = makeNukeRider(); scene.add(nukeRider); }
  const from = nukeAt && nukeRideFrom >= 0 ? nukeRideFrom : impact - NUKE_FALL;
  const t = clamp((gameTime - from) / Math.max(0.05, impact - from), 0, 1);
  nukeRider.position.set(0, NUKE_TOP + (NUKE_HIT - NUKE_TOP) * t, 0);
  updateExpression(nukeRider.userData.model, dt);
}
function updateRewards(dt) {
  if (uavLive && player) {
    const enemies = [];
    for (const e of entities) if (e.alive && e !== player && !friends(e, player)) enemies.push({ x: e.pos.x, z: e.pos.z });
    drawUav({ player: { x: player.pos.x, z: player.pos.z, yaw: player.yaw }, enemies });
    if (!tickUav(dt)) uavLive = false;
  }
  updateHeli(dt); updateGunHeli(dt); updateAc130Ship(dt); updateAc130Vis(dt); paintAc130Alert(); ksGrupo1.update(dt); ksSwarm.update(dt); ksEmp.update(dt); if (!ksDragonfire.isActive()) ksDragonfire.update(dt);
  if (!online) { ksCarePackage.update(dt); ksJuggernaut.update(dt); ksDogs.update(dt); }
  if (online) {
    updateNetHelis(dt); updateNetGunships(dt);
    if (netNukeAt && !nukeAt) { const l = Math.ceil(netNukeAt - gameTime); if (l > 0) showNukeCount(l); }
  }
  stepNukeRider(dt);
  if (!nukeAt) return;
  const left = Math.ceil(nukeAt - gameTime);
  if (left > 0) showNukeCount(left);
  if (gameTime < nukeAt) return;
  if (online) { nukeAt = 0; nukeRideFrom = -1; radioWant = 0; if (!netNukeAt) { hideNuke(); nukeRiderDone = true; dropNukeRider(); } return; } // online: o servidor detona (evento 'nb') e manda o fim
  nukeAt = 0; nukeRideFrom = -1; radioWant = 0; hideNuke(); nukeRiderDone = true; dropNukeRider();
  sfx.boom(1); shake = Math.max(shake, 1.2); nukeFlash();
  const victims = entities.filter((e) => e.alive && !e.isPlayer && !friends(e, player));
  if (!invMode() && state === 'playing') nukeWin = true; // antes dos abates: o limite de kills pode chamar endGame no meio
  for (const e of victims) kill(e, player, W_NADE, false, false, true);
  if (nukeWin) endGame();
}
const KILL_PHRASES = [
  (a, t) => `${a} pururucou ${t}`, (a, t) => `${a} pururucou ${t}`, (a, t) => `${a} pururucou ${t}`,
  (a, t) => `${a} fritou ${t}`, (a, t) => `${a} transformou ${t} em torresmo`, (a, t) => `${a} mandou ${t} pra chapa`,
  (a, t) => `${a} defumou ${t}`, (a, t) => `${a} fez ${t} virar bacon`, (a, t) => `${a} serviu ${t} no café da manhã`,
  (a, t) => `${a} botou ${t} no espeto`, (a, t) => `${a} temperou ${t} com chumbo`,
];
const SELF_PHRASES = [(t) => `${t} se pururucou`, (t) => `${t} virou bacon sozinho`, (t) => `${t} se jogou na frigideira`, (t) => `${t} fritou no próprio óleo`];
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
function showStamp(wIdx) { const s = $('stamp'); s.textContent = wIdx === W_THANOS ? 'VIROU PÓ!' : isKnife(wIdx) ? 'MOGGADO!' : wIdx === TAMPA ? 'AMASSADO!' : (wIdx === W_BOMB || wIdx === W_GAS) ? 'EXPLODIDO!' : wIdx === EGG_W ? 'OMELETADO!' : wIdx === W_FALL ? 'DESPENCOU!' : 'PURURUCADO!'; s.classList.remove('show'); void s.offsetWidth; s.classList.add('show'); }
function addKillFeed(a, t, wIdx, head, back = false, label = null, fx = 0) {
  if (POWER_KILLS[wIdx]) { const K = POWER_KILLS[wIdx], W = BR_POWERS[K.id], an = a ? a.name : '?'; addFeedLine(escapeHtml(an) + ' ' + K.verb + ' ' + escapeHtml(t.name) + (K.tail ? ' ' + K.tail : '') + ' <i>[' + W.icon + ' ' + W.name + ']</i>', an + ' ' + K.verb + ' ' + t.name + (K.tail ? ' ' + K.tail : '') + ' [' + W.name + ']'); (window.__feedLog ||= []).push(an + ' ' + K.verb + ' ' + t.name + ' [' + W.name + ']'); return; }
  if (wIdx === W_ZONE) { addFeedLine(`${escapeHtml(t.name)} ficou no gás`, `${t.name} ficou no gás`); return; }
  if (wIdx === W_FALL) { addFeedLine(`${escapeHtml(t.name)} despencou do penhasco`, `${t.name} despencou`); return; }
  if (wIdx === W_BOMB) { const n = nameBits(t); addFeedLine(pick(BOOM_PHRASES)(n), `${t.name} explodiu com o botijão`); return; }
  if (wIdx === W_GAS && !label) label = 'Botijão';
  const div = document.createElement('div'); div.className = 'kf' + (isKnife(wIdx) ? ' knife' : '');
  const nm = (e) => nameBits(e);
  const knife = isKnife(wIdx) && a && a !== t; // faca: frase fixa "moggou"
  const lidKill = wIdx === TAMPA && a && a !== t;
  const zk = a && a.zt, fogK = (a && a.fog) || label === 'Névoa Assombrada'; // Invasão: zumbi / névoa
  div.innerHTML = zk ? `${nm(a)} pegou ${nm(t)} <i>[🧟 ${isBoss(zk) ? 'Chefão' : 'Zumbi'}]</i>` : fogK ? `${nm(t)} sumiu na <i>[🌫 Névoa Assombrada]</i>` : knife ? `${nm(a)} moggou ${nm(t)} ${killIcon('knife')} <i>Faca${back ? ' · pelas costas!' : ''}</i>`
    : lidKill ? `${nm(a)} amassou ${nm(t)} na tampa ${killIcon('tampa')} <i>Tampa do Tacho</i>`
    : a && a !== t ? `${pick(KILL_PHRASES)(nm(a), nm(t))} ${killIcon(wIdx === W_GAS ? 'gas' : wIdx === W_NADE ? 'nade' : wIdx === W_TANK ? 'bazooka' : WEAPONS[wIdx] && WEAPONS[wIdx].key, label, head, fx)} <i>${label || WEAPON_SHORT(wIdx)}${fx & 1 ? ' · pela parede' : ''}${fx & 2 ? ' · collateral' : ''}${head ? ' · no focinho!' : ''}</i>` : pick(SELF_PHRASES)(nm(t));
  // log canônico p/ testes (o texto exibido varia; faca é fixo)
  { const L = (window.__feedLog ||= []); L.push(knife ? `${a.name} moggou ${t.name} [Faca${back ? ' · pelas costas!' : ''}]` : lidKill ? `${a.name} amassou ${t.name} na tampa [Tampa do Tacho]` : a && a !== t ? `${a.name} pururucou ${t.name} [${label || WEAPON_SHORT(wIdx)}]${fx & 1 ? ' +parede' : ''}${fx & 2 ? ' +colat' : ''}` : `${t.name} se pururucou`); if (L.length > 20) L.shift(); }
  const kf = $('killfeed'); kf.prepend(div); while (kf.children.length > 6) kf.lastChild.remove();
  setTimeout(() => div.remove(), 6000);
}
function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function boardHtml() {
  const rows = entities.filter((e) => !e.zt).sort((a, b) => scoreOf(b) - scoreOf(a) || a.deaths - b.deaths);
  const pg = (e) => (online ? `<td>${e.bot ? 'bot' : (e.isPlayer ? online.net.ping : e.ping || 0) + ' ms'}</td>` : '');
  return `<table><tr><th>#</th><th style="text-align:left">Docão</th><th>Abates</th><th>Mortes</th><th>K/D</th>${online ? '<th>Ping</th>' : ''}</tr>${rows.map((e, i) =>
    `<tr class="${e.isPlayer ? 'me' : ''}"><td>${i + 1}</td><td style="text-align:left"><span class="dot" style="background:${teamDotColor(e)}"></span>${duelName(e)}${armsMode() ? ` <small>Etapa ${(e.armsStage | 0) + 1}/${ARMS_STAGES.length} · ${e.armsKills | 0}/2</small>` : teamMode() ? ` <small style="color:${TEAM_COLORS[e.team] || '#fff'}">${e.caps || 0} ${plantOn() ? 'obj.' : (e.caps || 0) === 1 ? 'zona' : 'zonas'}</small>` : ''}</td><td>${e.kills}</td><td>${e.deaths}</td><td>${(e.kills / Math.max(1, e.deaths)).toFixed(2)}</td>${pg(e)}</tr>`).join('')}</table>`;
}
function paintSaberHud(p, w) {
  const el = $('saberhud'); if (!el) return;
  const on = !!(p.alive && w && w.saber);
  el.classList.toggle('hidden', !on);
  if (!on) return;
  const st = ensureSaber(p), prof = saberProfile(w);
  const fill = $('saberstamfill'), bar = $('saberstam');
  if (fill) fill.style.width = Math.max(0, Math.min(100, st.stam)) + '%';
  if (bar) bar.classList.toggle('broke', gameTime < st.lockUntil);
  const pips = el.querySelectorAll('#saberpips i');
  pips.forEach((pip, i) => pip.classList.toggle('on', i <= st.combo && gameTime - st.swungAt < (prof ? prof.chain : 0.7) || (i === 0 && st.combo === 0 && gameTime >= st.nextSwing)));
  const c = $('saberc'), z = $('saberz');
  if (c) { const left = Math.max(0, st.dashReady - gameTime); c.textContent = left > 0.05 ? `C ${left.toFixed(1)}` : 'C'; c.classList.toggle('ready', left <= 0.05); }
  if (z) { const left = Math.max(0, st.specialReady - gameTime); z.textContent = left > 0.05 ? `Z ${left.toFixed(1)}` : (w.dual ? 'Z giro' : 'Z'); z.classList.toggle('ready', left <= 0.05 && !st.bladeOut); }
}
let subidoAudioOn = null, subidoFilterTried = false;
function ensureSubidoFilter() {
  if (subidoLp) return true;
  if (subidoFilterTried || !actx || !master) return false;
  subidoFilterTried = true;
  try {
    const mix = audioMix(actx); // o abafador fica no mixer, antes do compressor (pega efeitos, música e vozes)
    if (!mix || !mix.muffle) return false;
    subidoLp = mix.muffle;
    return true;
  } catch (e) {
    return false;
  }
}
function setSubidoMuffle(on) {
  if (!ensureSubidoFilter()) return false;
  const hz = on ? SUBIDO.lowHz : 20000;
  try {
    subidoLp.frequency.cancelScheduledValues(actx.currentTime);
    subidoLp.frequency.value = hz;
  } catch (e) { return false; }
  return true;
}
function syncSubido(p) {
  const on = !!(p && p.alive && p.subido);
  document.body.classList.toggle('subido', on);
  document.body.dataset.subidoWave = on && subidoMotionOk() ? '1' : '';
  if (subidoLp && subidoAudioOn !== on && setSubidoMuffle(on)) subidoAudioOn = on;
}
function paintGtaHud(p) {
  const el = $('gtaHud'); if (!el || !p) return;
  const parts = [];
  if (p.alive && p.tank) parts.push('TANQUE');
  if (p.alive && p.jet) parts.push('JETPACK ' + Math.max(0, Math.ceil(p.jetLeft || 0)) + 's');
  else if (p.alive && p.jetGlide) parts.push('JETPACK · descendo');
  if (p.alive && p.big) parts.push('GRANDE ' + Math.max(0, Math.ceil(p.bigLeft || 0)) + 's');
  if (p.alive && p.subido) parts.push('SUBIDO');
  el.textContent = parts.join(' · ');
  el.classList.toggle('hidden', parts.length === 0);
}
function updateHud(dt) {
  const p = player, w = gunOf(p, p.weapon);
  syncSubido(p);
  const downed = !!(p.down && (survOn() || brDuoOn()));
  hpBar.classList.toggle('downed', downed);
  if (downed) {
    $('hpfill').style.width = '100%';
    $('hptext').textContent = 'CAÍDO';
    $('hpfill').style.background = '';
  } else {
    $('hpfill').style.width = (Math.max(0, p.hp) * 100 / (p.hpCap > 0 ? p.hpCap : 100)) + '%';
    $('hptext').textContent = Math.max(0, Math.ceil(p.hp));
    $('hpfill').style.background = p.hp > (p.tank ? 350 : 35) ? '' : 'linear-gradient(#ff7b7b,#e63946)';
  }
  paintGtaHud(p);
  { const box = $('shieldbox'), has = !!(p.slots && isShieldW(p.slots[0]) && !p.shieldBroken && p.shieldHp > 0);
    if (box) { box.classList.toggle('hidden', !has); if (has) { const k = p.shieldHp / SHIELD.hp; $('shieldfill').style.width = (k * 100).toFixed(1) + '%'; $('shieldtext').textContent = Math.ceil(p.shieldHp); box.classList.toggle('dent', k <= 0.66); box.classList.toggle('crack', k <= 0.33); const cd = Math.max(0, (p.shieldDashAt || 0) - gameTime); $('shieldcd').textContent = shieldRaised(p) ? (cd > 0.05 ? `investida ${cd.toFixed(1)}s` : 'botão direito: investida') : 'tampa nas costas'; } }
    if (crossEl) crossEl.classList.toggle('shield', !!(w.shield || fp.breakT > 0)); }
  hpBar.classList.toggle('regen', !!(p.alive && p.regenOn)); // brilho verde + "+" pulsando enquanto regenera
  const ammoEl = $('ammo'); if (ammoEl) ammoEl.classList.toggle('dual', !!w.akimbo);
  $('mag').textContent = p.down ? (p.downMag | 0) : w.shield ? Math.ceil(p.shieldHp || 0) : w.melee ? '∞' : w.akimbo ? `${rounds(p, p.weapon, 0)}·${rounds(p, p.weapon, 1)}` : p.mag[p.weapon]; $('reserve').textContent = p.down ? ' / chão' : w.shield ? ' TAMPA' : w.melee ? '' : endlessReserve() ? ' / ∞' : ' / ' + p.reserve[p.weapon];
  { const title = weaponTitleParts(p), name = $('wtitle'), meta = $('wmeta'), mode = $('wmode'); if (p.utilSel) { if (name) name.textContent = UTIL_NAME[p.utilSel] || 'Granada'; if (meta) meta.textContent = ''; if (mode) mode.textContent = 'esquerdo carrega · direito mínimo'; } else { if (name) name.textContent = title.name; if (meta) meta.textContent = title.meta ? '| ' + title.meta : ''; if (mode) mode.textContent = fireModeLabel(w); } }
  for (let i = 0; i < NADE.max; i++) $('nade' + i).classList.toggle('on', i < p.nades);
  const pm = $('powermeter');
  const pulling = !!(p.alive && ((p.weapon === BOW && p.bowDraw) || (p.weapon === EGG_W && p.eggDraw)) && !p.charging && !gunner && !predator && !radioCall);
  pm.classList.toggle('hidden', !p.charging && !pulling);
  if (p.charging) { const k = chargePower(), solta = p.utilSel ? 'solte o clique' : 'solte Q'; $('powerfill').style.width = (k * 100).toFixed(0) + '%'; $('powertext').textContent = k >= 1 ? `FORÇA MÁXIMA! ${solta}` : `Força do arremesso · ${solta}`; }
  else if (pulling) { const egg = p.weapon === EGG_W, k = clamp((gameTime - (egg ? p.eggDraw : p.bowDraw)) / (WEAPONS[p.weapon].draw || 0.7), 0, 1); $('powerfill').style.width = (k * 100).toFixed(0) + '%'; $('powertext').textContent = egg ? (k >= 1 ? 'ELÁSTICO NO TALO! solte o clique' : 'Segura o clique · o ovo vai mais longe') : k >= 1 ? 'CORDA NO TALO! solte o clique' : 'Segura o clique · a flecha fica mais forte'; }
  paintSlot($('slot1'), 1, survOn() ? gunOf(p, p.slots[0]) : WEAPONS[p.slots[0]]); paintSlot($('slot2'), 2, p.slotOn && p.slotOn[1] === 0 ? null : (survOn() ? gunOf(p, p.slots[1]) : WEAPONS[p.slots[1]])); paintSlot($('slot3'), 3, WEAPONS[p.slots[2]]);
  $('slot2').classList.toggle('hidden', armsMode() || gfLive() || !!(survOn() && p.slotOn && p.slotOn[1] === 0));
  $('slot3').classList.toggle('hidden', gfLive() || (armsMode() && p.primary === GOLD_KNIFE));
  paintMiniHud(p);
  $('slot1').classList.toggle('active', !p.utilSel && p.weapon === p.slots[0]); $('slot2').classList.toggle('active', !p.utilSel && p.weapon === p.slots[1]); $('slot3').classList.toggle('active', !p.utilSel && p.weapon === p.slots[2]);
  const smokeN = $('smokeN'), stunN = $('stunN');
  const nlab = document.querySelector('#nades .nlabel');
  if (nlab) { nlab.textContent = compOn() ? '4' : 'Q'; nlab.parentElement.classList.toggle('on-sel', p.utilSel === 'nade'); }
  if (smokeN) { smokeN.textContent = p.smokeNades || 0; smokeN.parentElement.classList.toggle('out', !(p.smokeNades > 0)); if (smokeN.parentElement.firstChild) smokeN.parentElement.firstChild.textContent = compOn() ? '5' : '4'; smokeN.parentElement.classList.toggle('on-sel', p.utilSel === 'smoke'); }
  if (stunN) {
    const n = compOn() ? (p.flashNades || 0) : (p.stunNades || 0);
    stunN.textContent = n; stunN.parentElement.classList.toggle('out', !n);
    if (stunN.parentElement.firstChild) stunN.parentElement.firstChild.textContent = compOn() ? '6' : '5';
    stunN.parentElement.classList.toggle('on-sel', p.utilSel === 'flash');
    stunN.parentElement.title = compOn() ? 'Flashbang · 6' : 'Pau de choque';
  }
  {
    // A ficha de armas é tela cheia. Na kill cam ela fica fechada até o B (a mesma tecla do arsenal).
    // B ou Esc devolve a visão limpa. Sem assassino na tela, a ficha abre sozinha, como antes.
    const watchingKiller = !!(deathCamState.on && deathCamState.killer);
    if (p.alive || !watchingKiller || x1Mode() || armsMode() || gfLive()) killcamGuns = false;
    const pastHold = !p.alive && gameTime - p.deathAt >= DEATHCAM_HOLD;
    const closingGuns = $('deathpick') && $('deathpick').classList.contains('is-closing');
    const gunsOpen = (watchingKiller && killcamGuns) || !!closingGuns;
    const cover = !armsMode() && !brOn() && ((pastHold && !watchingKiller) || gunsOpen);
    document.body.classList.toggle('deadgray', !p.alive && !gfWatching && !compWatching && !brWatching);
    document.body.classList.toggle('killcam', watchingKiller && !gunsOpen);
    const wasDead = document.body.classList.contains('dead');
    const dp = $('deathpick');
    dp.classList.toggle('hidden', !(pastHold || gunsOpen) || brOn());
    dp.classList.toggle('x1', (x1Mode() || armsMode()) && !gfLive());
    dp.classList.toggle('gf', !!(gfLive() && !p.alive));
    if (gfLive()) { dp.classList.add('hidden'); if (!p.alive) killcamGuns = false; }
    const fullBoard = !dp.classList.contains('hidden') && !document.body.classList.contains('killcam') && !dp.classList.contains('x1');
    dp.classList.toggle('guns-on', fullBoard);
    if (!killcamGuns) dp.classList.remove('is-closing');
    document.body.classList.toggle('dead', cover);
    if (wasDead === !cover) placeSocialHud();
    const armsBtn = $('deathArmsBtn');
    if (armsBtn) {
      const can = watchingKiller && !x1Mode() && !armsMode() && (pastHold || gunsOpen);
      armsBtn.classList.toggle('hidden', !can);
      armsBtn.classList.toggle('is-open', !!gunsOpen);
      armsBtn.setAttribute('aria-expanded', gunsOpen ? 'true' : 'false');
      const label = gunsOpen ? '← Voltar' : 'Armas';
      const name = armsBtn.querySelector('b');
      if (name && name.textContent !== label) name.textContent = label;
    }
    if (!p.alive) updateRespawnBtn(p);
    if (compOn() && !p.alive) {
      killcamGuns = false;
      dp.classList.add('comp');
      dp.classList.remove('hidden', 'guns-on', 'is-closing');
      document.body.classList.add('killcam');
      document.body.classList.remove('dead');
      const sub = $('deathSub');
      if (sub && sub.textContent !== 'Você volta na próxima rodada') sub.textContent = 'Você volta na próxima rodada';
      if (armsBtn) armsBtn.classList.add('hidden');
    } else if (dp.classList.contains('comp')) {
      dp.classList.remove('comp');
      const sub = $('deathSub');
      if (sub && sub.textContent === 'Você volta na próxima rodada') sub.textContent = '';
    }
  } crossEl.style.visibility = p.alive && !(predator && predator.phase === 'fly') ? '' : 'hidden';
  const dry = w.akimbo ? drumsEmpty(p, p.weapon) : p.mag[p.weapon] === 0;
  $('reloadmsg').textContent = w.shield || w.melee ? '' : p.reloadEnd > gameTime ? (w.shellReload ? 'Recarregando... (atire para interromper)' : 'Recarregando...') : (dry ? (endlessReserve() || p.reserve[p.weapon] ? 'Aperte R' : 'Sem munição! Pegue uma caixa') : '');
  paintSaberHud(p, w);
  const left = Math.max(0, matchLimit() - gameTime); $('timer').textContent = armsMode() ? WEAPONS[p.primary].short : exploreMode() ? '∞' : x1Mode() && !Number.isFinite(matchLimit()) ? 'até 10' : Number.isFinite(left) ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}` : 'Treino ∞';
  if ($('pauseTime') && !$('pause').classList.contains('hidden')) $('pauseTime').textContent = $('timer').textContent;
  { const clockLabel = $('timer').textContent; const clocks = worldGroup && worldGroup.userData.clocks;
    if (clocks) for (const m of clocks) { if (m.userData.last === clockLabel) continue; const { ctx, canvas, tex } = m.userData.clock; ctx.fillStyle = '#1c242c'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.strokeStyle = '#8E2F2A'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12); ctx.fillStyle = '#F2D9A0'; ctx.font = '900 36px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(clockLabel, canvas.width / 2, canvas.height / 2); tex.needsUpdate = true; m.userData.last = clockLabel; } }
  $('score').textContent = exploreMode() ? `Exploração · ${currentMap ? currentMap.name : ''}` : survOn() ? `Abates: ${p.kills} · Mortes: ${p.deaths}` : `Abates: ${p.kills} · Mortes: ${p.deaths} · Pontos: ${feedbackPoints()}`;
  paintNoclip();
  const lead = entities.filter((e) => !e.zt).reduce((a, b) => (b.kills > a.kills ? b : a));
  const killGoal = x1Mode() ? X1.KILLS : KILL_LIMIT;
  const x1Name = x1Mode() && WEAPONS[x1Gun] ? ` · ${WEAPONS[x1Gun].short}` : '';
  const leadHtml = armsMode() ? `Corrida Armada · Etapa ${p.armsStage + 1}/${ARMS_STAGES.length} · ${p.primary === GOLD_KNIFE ? '1 abate para vencer' : `${p.armsKills}/2 abates`}` : invMode() ? '' : exploreMode() ? 'Mapa vazio · N noclip · , . ou [ ] trocam a primária' : compOn() ? `Competitivo · primeiro a ${COMP.WIN} · 12 a 12 vai a 2` : mode === 'bomb' ? `Bomba (protótipo) · primeiro time a ${BOMB.WIN} rodadas vence` : training() ? 'Estande do Docão · B/N/M trocam a arma · munição infinita' : hideMode() ? `Docão Escondido (protótipo) · primeiro time a ${HIDE.WIN} rodadas vence` : x1Mode() ? (lead.kills ? `X1 · ${shownName(lead)} ${lead.kills}/${killGoal}${x1Name}` : `X1 · primeiro a ${killGoal}${x1Name}`) : teamMode() ? `Dominação · primeiro time a ${DOM.WIN_CAPS} zonas vence` : lead.kills ? `Líder: ${shownName(lead)} (${lead.kills}/${KILL_LIMIT})` : `Primeiro a ${KILL_LIMIT} abates vence`;
  const leaderEl = $('leader');
  if (leaderEl.dataset.h !== leadHtml) { leaderEl.dataset.h = leadHtml; leaderEl.innerHTML = leadHtml; }
  updateLeaderboard(dt); tickFeedback(dt);
  hurtLevel = Math.max(0, hurtLevel - dt * 2.5);
  { const left = p.alive ? eggSplatUntil - gameTime : 0, el = $('eggsplat'); if (el) { el.style.opacity = left > 0 ? Math.min(1, left / 0.5).toFixed(2) : '0'; if (left > 0) drawEggSplat(); } } // sujeira de ovo na tela: 2 s escorrendo, some no último meio segundo
  updateHitDirs();
  const soulRed = isHistoria(mode) && p.alive && p.soul;
  $('vignette').style.background = soulRed ? 'radial-gradient(ellipse at center, rgba(120,0,0,.34) 18%, rgba(150,12,12,.78) 100%)' : '';
  $('vignette').style.opacity = soulRed ? Math.max(0.62, hurtLevel) : Math.max(hurtLevel, p.alive && p.hp < 35 ? 0.35 + Math.sin(gameTime * 6) * 0.1 : 0);
  const cm = $('centermsg');
  const veil = document.body.classList.contains('dead') || bombPick || invPick || pauseClassOpen();
  document.body.classList.toggle('cls-on', veil);
  if (gfLive() && p.alive) gfClearRoundChrome();
  if (gfLive() && gfWatching) { if (cm.textContent) { cm.textContent = ''; delete cm.dataset.line; } }
  else if (!p.alive) {
    const line = deathLine(p);
    const who = $('deathWho');
    if (who && who.dataset.line !== line) { who.dataset.line = line; who.innerHTML = line; }
    if (document.body.classList.contains('dead') || document.body.classList.contains('killcam')) { if (cm.textContent) { cm.textContent = ''; delete cm.dataset.line; } }
    else if (cm.dataset.line !== line) { cm.dataset.line = line; cm.innerHTML = line; }
  }
  else if (msgTimer > 0) { msgTimer -= dt; if (cm.textContent.startsWith('Você foi ') || cm.textContent.startsWith('Você se ') || cm.textContent.startsWith('Você explodiu') || cm.textContent.startsWith('Você se amassou')) { cm.textContent = ''; delete cm.dataset.line; } } // mensagem (ex.: "Mapa: …") tem prioridade; tira o aviso de morte que sobrou de antes de nascer
  else {
    const offer = groundOfferLine(p);
    if (offer) { if (cm.dataset.line !== offer) { cm.dataset.line = offer; cm.textContent = offer; } }
    else if (cm.textContent || cm.dataset.line) { cm.textContent = ''; delete cm.dataset.line; }
  }
  if (!$('tabboard').classList.contains('hidden') && !pitMode()) $('tabboard').innerHTML = boardHtml();
  if (gfLive() && gfS) { const raw = gunfightHud(gfS, entities); gfState = normalizeGunfight(adaptGunfightHud(raw, { format: gfS.format, ents: entities })); teamScore = [gfState.score[0] | 0, gfState.score[1] | 0]; renderGunfightHud(gfState); tickGunfightBanner(); paintGfZone(); }
}

// Red dot no trilho: base curta e anel fino, com um ponto pequeno. Sem vidro, reflexo, halo ou retículo extra.
// No ADS fechado a mira de verdade é o HUD (#reddot); este modelo sai da frente pra não duplicar o ponto.
// O círculo do Three nasce no plano XY (normal +Z), que é a face que a câmera de 1ª pessoa enxerga.
function makeRedDot() {
  const g = new THREE.Group();
  g.name = 'red-dot';
  const housing = toon(0x1c2028);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.005, 0.028), housing);
  base.position.set(0, -0.011, 0); g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.001, 8, 28), housing);
  ring.position.z = 0.004; g.add(ring);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0015, 16), new THREE.MeshBasicMaterial({ color: 0xff2020, depthWrite: false, side: THREE.DoubleSide }));
  dot.position.z = 0.007; dot.userData.noCamo = true; dot.renderOrder = 6; g.add(dot);
  g.userData.aim = dot;
  g.scale.setScalar(1.15);
  return g;
}
// ---------------- Arma em 1ª pessoa (cascos segurando) ----------------
const fp = (() => {
  const root = new THREE.Group(); fpScene.add(root);
  const add = (geo, mat, x, y, z, parent, ol = 0.006) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); if (ol) outline(m, ol); return m; };
  const guns = [];
  // fuzil
  const r = new THREE.Group(); root.add(r); r.userData.rifleForward = -1;
  add(new THREE.BoxGeometry(0.11, 0.13, 0.62), toon(0x3b3f4a), 0, 0, -0.1, r).userData.gunPart = 'body';
  const rBarrel = add(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 10), toon(0x22252c), 0, 0.01, -0.56, r); rBarrel.rotation.x = Math.PI / 2; rBarrel.userData.gunPart = 'barrel';
  const rMag = add(new THREE.BoxGeometry(0.075, 0.22, 0.11), toon(COLORS.red), 0, -0.15, -0.12, r); rMag.rotation.x = 0.2; // pente (sai/entra na recarga)
  rMag.userData.gunPart = 'mag';
  add(new THREE.BoxGeometry(0.1, 0.15, 0.24), toon(COLORS.red), 0, -0.03, 0.3, r).userData.gunPart = 'stock';
  const rIron = add(new THREE.BoxGeometry(0.04, 0.04, 0.1), toon(COLORS.cyan), 0, 0.09, -0.02, r);
  const rDot = makeRedDot(); rDot.position.set(0, 0.118, -0.04); r.add(rDot); r.userData.redDot = rDot; r.userData.iron = rIron;
  const rCh = add(new THREE.BoxGeometry(0.03, 0.025, 0.04), toon(0x22252c), 0.07, 0.035, 0.08, r, 0.004); // alavanca de manejo
  // Calibre 12 (pump) no estilo SPAS-12: corpo preto, cano com protetor de calor furado, tubo de cartuchos, telha de polímero com sulcos, coronha de metal dobrada por cima
  const s = new THREE.Group(); root.add(s);
  const spasM = toon(0x2a2d33), spasD = toon(0x1b1d22), spasP = toon(0x202227), holeM = toon(0x08090b);
  add(new THREE.BoxGeometry(0.11, 0.13, 0.32), spasM, 0, 0, 0, s); // caixa da culatra
  add(new THREE.BoxGeometry(0.03, 0.014, 0.28), spasD, 0, 0.072, 0, s, 0.003); // trilho de cima
  add(new THREE.BoxGeometry(0.004, 0.04, 0.1), holeM, 0.056, 0.02, -0.03, s, 0); // janela de ejeção (direita)
  add(new THREE.BoxGeometry(0.004, 0.022, 0.07), toon(COLORS.red), 0.056, -0.035, 0.07, s, 0); // faixinha vermelha "12"
  add(new THREE.BoxGeometry(0.1, 0.11, 0.05), spasD, 0, -0.005, 0.185, s); // tampa de trás
  add(new THREE.BoxGeometry(0.065, 0.17, 0.075), spasP, 0, -0.14, 0.15, s).rotation.x = -0.35; // empunhadura de pistola
  add(new THREE.BoxGeometry(0.014, 0.01, 0.09), spasD, 0, -0.095, 0.07, s, 0.003); add(new THREE.BoxGeometry(0.014, 0.03, 0.01), spasD, 0, -0.08, 0.025, s, 0.003); // guarda-mato
  add(new THREE.CylinderGeometry(0.026, 0.026, 0.7, 14), toon(0x3a3d44), 0, 0.04, -0.5, s).rotation.x = Math.PI / 2; // cano
  add(new THREE.CylinderGeometry(0.037, 0.037, 0.42, 16), spasD, 0, 0.045, -0.48, s).rotation.x = Math.PI / 2; // protetor de calor
  for (const z of [-0.64, -0.56, -0.48, -0.4, -0.32]) for (const k of [-1, 0, 1]) add(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 8), holeM, k * 0.021, k ? 0.0754 : 0.082, z, s, 0).rotation.z = -k * 0.62; // furos do protetor
  add(new THREE.CylinderGeometry(0.024, 0.024, 0.62, 12), spasM, 0, -0.035, -0.46, s).rotation.x = Math.PI / 2; // tubo de cartuchos
  add(new THREE.CylinderGeometry(0.029, 0.029, 0.045, 12), spasD, 0, -0.035, -0.78, s, 0.004).rotation.x = Math.PI / 2; // tampa do tubo
  add(new THREE.BoxGeometry(0.06, 0.1, 0.028), spasD, 0, 0.003, -0.74, s, 0.004); // braçadeira cano/tubo
  add(new THREE.TorusGeometry(0.028, 0.006, 6, 16), toon(0x14161a), 0, 0.04, -0.85, s, 0.003); // boca
  add(new THREE.BoxGeometry(0.012, 0.03, 0.014), spasD, 0, 0.09, -0.81, s, 0.003); add(new THREE.SphereGeometry(0.01, 8, 6), toon(COLORS.cyan), 0, 0.108, -0.81, s, 0.002); // massa de mira
  for (const x of [-0.042, 0.042]) { add(new THREE.BoxGeometry(0.01, 0.014, 0.44), spasD, x, 0.098, -0.05, s, 0.003); add(new THREE.BoxGeometry(0.012, 0.055, 0.02), spasD, x, 0.075, -0.27, s, 0.003); } // coronha dobrada: trilhos (o meio fica livre pra mira)
  add(new THREE.BoxGeometry(0.096, 0.014, 0.022), spasD, 0, 0.104, -0.27, s, 0.003); add(new THREE.BoxGeometry(0.1, 0.035, 0.035), spasD, 0, 0.085, 0.17, s, 0.003); // gancho da coronha + pivô
  const pumpPart = new THREE.Group(); pumpPart.position.set(0, -0.035, -0.36); s.add(pumpPart);
  const sShell = new THREE.Group(); s.add(sShell); sShell.visible = false; // cartucho entrando pela janela de baixo
  add(new THREE.CylinderGeometry(0.022, 0.022, 0.07, 10), toon(COLORS.red), 0, 0, 0, sShell, 0.004).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.024, 0.024, 0.018, 10), toon(0xd9a441), 0, 0, 0.04, sShell, 0.003).rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(0.1, 0.085, 0.24), spasP, 0, 0, 0, pumpPart); // telha de polímero
  for (const z of [-0.09, -0.054, -0.018, 0.018, 0.054, 0.09]) add(new THREE.BoxGeometry(0.106, 0.091, 0.012), holeM, 0, 0, z, pumpPart, 0); // sulcos
  add(new THREE.BoxGeometry(0.108, 0.095, 0.02), spasD, 0, 0, -0.125, pumpPart, 0.004); // lábio da frente
  const pumpShoulder = new THREE.Vector3(-0.42, -0.5, 0.28);
  let pumpHand = makeFPForearm(getSkin()); s.add(pumpHand);
  // Três snipers: a mão do ferrolho fica dentro de cada modelo (sniper-view.js)
  const sn = makeFPSniper('torresmo'); root.add(sn);
  // bala da recarga (vai pra sniper que estiver na mão: Torresmo, Canhão ou Carabina)
  const sRound = new THREE.Group(); sn.add(sRound); sRound.visible = false;
  sRound.userData.noPaint = true;
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), toon(0xd9a441), 0, 0, 0, sRound, 0.003).rotation.x = Math.PI / 2;
  add(new THREE.ConeGeometry(0.012, 0.025, 8), toon(0xb87333), 0, 0, -0.042, sRound, 0.003).rotation.x = -Math.PI / 2;
  // Bazuca do Chiqueiro: RPG no ombro — tubo longo, boca na frente (-Z), traseira alargada, ogiva saindo da boca
  const bz = new THREE.Group(); bz.position.set(0.2, -0.16, -0.06); bz.rotation.set(0.06, 0.26, -0.07); bz.scale.setScalar(1.58); root.add(bz);
  const TY = 0.06, MZ = -1.34; // eixo do tubo e boca (z negativo = frente da câmera)
  const tube = add(new THREE.CylinderGeometry(0.09, 0.09, 1.52, 20), toon(0x6b7a3a), 0, TY, -0.54, bz); tube.rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.092, 0.122, 0.08, 18), toon(0x3d4a28), 0, TY, MZ + 0.02, bz).rotation.x = Math.PI / 2; // quebra-chama, largo na frente
  add(new THREE.TorusGeometry(0.116, 0.016, 8, 22), toon(0xf5e6d0), 0, TY, MZ, bz, 0.004); // anel da boca
  for (const z of [-1.02, -0.22]) add(new THREE.CylinderGeometry(0.102, 0.102, 0.05, 18), toon(COLORS.red), 0, TY, z, bz).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.102, 0.102, 0.38, 18), toon(0x5a6834), 0, TY, -0.35, bz).rotation.x = Math.PI / 2; // capa do meio
  const rear = add(new THREE.CylinderGeometry(0.17, 0.092, 0.3, 18), toon(0x4a5528), 0, TY, 0.36, bz); rear.rotation.x = Math.PI / 2; // venturi largo para trás (+Z)
  add(new THREE.TorusGeometry(0.164, 0.014, 8, 20), toon(0x2a2d24), 0, TY, 0.5, bz, 0.003);
  add(new THREE.BoxGeometry(0.05, 0.2, 0.062), toon(0x2c3038), 0, TY - 0.15, 0.08, bz).rotation.x = -0.48; // empunhadura
  add(new THREE.BoxGeometry(0.042, 0.014, 0.11), toon(0x22252c), 0, TY - 0.055, 0.0, bz, 0.003); // guarda-mato
  add(new THREE.BoxGeometry(0.046, 0.15, 0.05), toon(0x2c3038), 0, TY - 0.13, -0.52, bz); // grip dianteiro
  add(new THREE.BoxGeometry(0.016, 0.14, 0.016), toon(0x1a1c22), 0, TY + 0.12, -1.08, bz, 0.003); // poste da alça da frente
  add(new THREE.SphereGeometry(0.018, 8, 6), toon(0x1a1c22), 0, TY + 0.19, -1.08, bz, 0.003);
  add(new THREE.BoxGeometry(0.014, 0.13, 0.014), toon(0x1a1c22), -0.03, TY + 0.1, -0.02, bz, 0.003);
  add(new THREE.BoxGeometry(0.014, 0.13, 0.014), toon(0x1a1c22), 0.03, TY + 0.1, -0.02, bz, 0.003);
  add(new THREE.BoxGeometry(0.078, 0.016, 0.016), toon(0x1a1c22), 0, TY + 0.16, -0.02, bz, 0.003); // alça de trás
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.075), new THREE.MeshBasicMaterial({ transparent: true, map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#f5e6d0'; x.beginPath(); x.roundRect(4, 4, 120, 88, 18); x.fill(); drawLogo(x, 64, 48, 60, '#e63946'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
  sticker.position.set(-0.108, TY + 0.01, -0.48); sticker.rotation.y = -Math.PI / 2; bz.add(sticker);
  const rocketTip = makeRocket(1.15); rocketTip.rotation.y = Math.PI; rocketTip.position.set(0, TY, -1.62); bz.add(rocketTip); // ogiva (focinho) para -Z, cauda na boca
  const loadRocket = makeRocket(1.15); loadRocket.rotation.y = Math.PI; loadRocket.visible = false; bz.add(loadRocket); // foguete novo entrando no tubo
  // Pistolinha Leitão: ferrolho rosinha, cabo escuro
  const ps = new THREE.Group(); ps.position.set(0, 0.05, -0.04); root.add(ps);
  const slide = new THREE.Group(); ps.add(slide);
  add(new THREE.BoxGeometry(0.075, 0.08, 0.3), toon(0xff9fb6), 0, 0.03, -0.1, slide);
  add(new THREE.BoxGeometry(0.03, 0.03, 0.03), toon(COLORS.cyan), 0, 0.085, -0.23, slide, 0.003);
  add(new THREE.BoxGeometry(0.05, 0.025, 0.025), toon(0x22252c), 0, 0.083, 0.03, slide, 0.003);
  add(new THREE.CircleGeometry(0.014, 10), basic(0x111111), 0, 0.03, -0.252, slide, 0).rotation.y = Math.PI;
  add(new THREE.BoxGeometry(0.07, 0.05, 0.26), toon(0x3b3f4a), 0, -0.02, -0.08, ps);
  add(new THREE.BoxGeometry(0.065, 0.17, 0.09), toon(0x3b3f4a), 0, -0.12, 0.03, ps).rotation.x = 0.22;
  const pMag = add(new THREE.BoxGeometry(0.055, 0.16, 0.075), toon(0xff9fb6), 0, -0.14, 0.035, ps, 0.004); pMag.rotation.x = 0.22; pMag.scale.set(0.9, 1, 0.9); // pente da pistola (base aparece no cabo)
  // Faca de churrasqueiro: rig próprio (faca + braço direito) que faz as animações de sacar/golpe/estocada
  const kr = new THREE.Group(); root.add(kr); const kpiv = new THREE.Group(); kpiv.position.set(0.02, -0.12, 0.06); kr.add(kpiv);
  const knife = makeKnife(1.55, 0.006); knife.rotation.set(0.42, 0.32, -0.55); kpiv.add(knife);
  const krGold = new THREE.Group(), kpivGold = new THREE.Group(); root.add(krGold); kpivGold.position.copy(kpiv.position); krGold.add(kpivGold);
  const goldenKnife = makeKnife(1.55, 0.006, true); goldenKnife.rotation.copy(knife.rotation); kpivGold.add(goldenKnife); krGold.visible = false;
  const snH = makeFPSniper('canhao'); root.add(snH);
  const snL = makeFPSniper('carabina'); root.add(snL);
  guns.push(r, s, sn, bz, ps, snH, snL, kr); for (const o of [s, sn, bz, ps, snH, snL, kr]) o.visible = false; // índice = arma (7 = faca)
  // sabre em 1ª pessoa: poseKnight() posiciona e aponta o cabo todo quadro (guarda de cavaleiro, lâmina erguida)
  const makeSaberHold = () => { const h = new THREE.Group(); h.scale.setScalar(2.45); const sb = makeFPSaber(); sb.rotation.set(0, 0, 0); h.add(sb); h.userData.saber = sb; h.userData.blade = sb.userData.blade; h.userData.glow = sb.userData.glow; return h; };
  const saberHold = makeSaberHold(); const saber = saberHold.userData.saber;
  saberHold.userData.blade = saber.userData.blade; saberHold.userData.glow = saber.userData.glow;
  saberHold.visible = false; root.add(saberHold); guns.push(saberHold); // 8 = sabre
  let saberR = makeFPForearm(getSkin()), saberL = makeFPForearm(getSkin());
  root.add(saberR, saberL); saberR.visible = saberL.visible = false;
  let bowGrip = makeFPForearm(getSkin()), bowDraw = makeFPForearm(getSkin());
  root.add(bowGrip, bowDraw); bowGrip.visible = bowDraw.visible = false;
  // 9 · MP5K: coronha dobrada na lateral, corpo retangular, cano curto, pente vertical, alça
  const uzi = new THREE.Group(); uzi.position.set(0.01, 0.03, 0.02); root.add(uzi);
  add(new THREE.BoxGeometry(0.1, 0.08, 0.36), toon(0x2a2d35), 0, 0, 0.02, uzi); // corpo retangular
  add(new THREE.BoxGeometry(0.1, 0.08, 0.024), toon(0x1a1c22), 0, 0, 0.21, uzi); // tampa de trás
  add(new THREE.BoxGeometry(0.078, 0.06, 0.18), toon(0x32363f), 0, -0.01, -0.26, uzi); // guarda-mão
  add(new THREE.BoxGeometry(0.034, 0.034, 0.12), toon(0x1a1c22), 0, 0.004, -0.41, uzi); // cano curto
  add(new THREE.BoxGeometry(0.044, 0.044, 0.016), toon(0x111318), 0, 0.004, -0.478, uzi); // boca
  add(new THREE.BoxGeometry(0.024, 0.016, 0.5), toon(0x22252c), 0, 0.05, -0.15, uzi); // tubo de manejo
  add(new THREE.BoxGeometry(0.012, 0.04, 0.012), toon(0x1a1c22), 0, 0.068, -0.4, uzi); // poste da alça da frente
  add(new THREE.BoxGeometry(0.04, 0.01, 0.032), toon(0x1a1c22), 0, 0.088, -0.4, uzi); // capuz da alça
  add(new THREE.BoxGeometry(0.034, 0.026, 0.034), toon(0x1a1c22), 0, 0.058, 0.1, uzi); // alça de trás
  add(new THREE.BoxGeometry(0.062, 0.14, 0.072), toon(0x3b3f4a), 0, -0.1, 0.14, uzi).rotation.x = 0.18; // empunhadura
  add(new THREE.BoxGeometry(0.014, 0.01, 0.08), toon(0x1a1c22), 0, -0.052, 0.06, uzi); // guarda-mato
  add(new THREE.BoxGeometry(0.056, 0.045, 0.058), toon(0x22252c), 0, -0.06, -0.02, uzi); // poço do pente
  add(new THREE.BoxGeometry(0.102, 0.016, 0.05), toon(COLORS.red), 0, 0.012, 0.08, uzi); // faixa da granja
  add(new THREE.BoxGeometry(0.012, 0.012, 0.32), toon(0x1a1c22), -0.058, 0, 0.04, uzi); // coronha dobrada na lateral
  add(new THREE.BoxGeometry(0.014, 0.068, 0.042), toon(0x1a1c22), -0.058, -0.012, 0.18, uzi); // soleira encostada
  const uMag = add(new THREE.BoxGeometry(0.05, 0.17, 0.055), toon(0x3b3f4a), 0, -0.16, -0.02, uzi, 0.004); uMag.rotation.x = 0.12; // pente mais curto que o da uzi (0,22)
  const uCh = add(new THREE.BoxGeometry(0.08, 0.016, 0.036), toon(0x111318), 0.055, 0.045, 0.02, uzi, 0.003); // alavanca de manejo
  const p90g = new THREE.Group(); p90g.position.set(0.0, 0.04, 0.0); root.add(p90g);
  add(new THREE.BoxGeometry(0.11, 0.075, 0.56), toon(0x4a5568), 0, 0.02, -0.02, p90g);
  add(new THREE.BoxGeometry(0.045, 0.04, 0.22), toon(0x22252c), 0, 0.02, -0.4, p90g);
  add(new THREE.BoxGeometry(0.06, 0.13, 0.08), toon(0x2a2d35), 0, -0.08, 0.16, p90g).rotation.x = 0.22;
  add(new THREE.BoxGeometry(0.09, 0.08, 0.16), toon(0x3a4250), 0, 0.0, 0.3, p90g);
  const p90Mag = add(new THREE.BoxGeometry(0.09, 0.07, 0.3), toon(0xc9a36a), 0, 0.09, -0.02, p90g, 0.004);
  const p90Ch = add(new THREE.BoxGeometry(0.025, 0.02, 0.05), toon(0x1a1c22), 0.06, 0.02, 0.18, p90g, 0.003);
  const nail = new THREE.Group(); nail.position.set(0, 0.08, -0.02); root.add(nail);
  add(new THREE.BoxGeometry(0.15, 0.12, 0.3), toon(0xf0c14a), 0, 0.02, 0.02, nail);
  add(new THREE.CylinderGeometry(0.022, 0.008, 0.32, 10), toon(0xd0d4dc), 0, 0.02, -0.28, nail).rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(0.07, 0.16, 0.08), toon(0x2a2d35), 0, -0.12, 0.08, nail).rotation.x = 0.18;
  const nStrip = add(new THREE.BoxGeometry(0.06, 0.055, 0.14), toon(0xe8eef2), 0.04, 0.09, 0.04, nail, 0.004);
  for (const o of [uzi, p90g, nail]) o.visible = false;
  guns.push(uzi, p90g, nail); // 9 MP5K, 10 P90, 11 furadeira
  // Escopeta semi: cano curto, pente embaixo, sem telha de pump
  const semi = new THREE.Group(); semi.position.set(0.02, 0.02, 0.02); root.add(semi);
  add(new THREE.BoxGeometry(0.12, 0.12, 0.44), toon(0x2c3138), 0, 0.02, 0.02, semi);
  add(new THREE.BoxGeometry(0.1, 0.14, 0.28), toon(0x5c4030), 0, -0.02, 0.34, semi).rotation.x = -0.1;
  add(new THREE.CylinderGeometry(0.028, 0.028, 0.5, 12), toon(0x3a3e46), 0, 0.045, -0.4, semi).rotation.x = Math.PI / 2;
  add(new THREE.TorusGeometry(0.03, 0.007, 6, 14), toon(0xf5e6d0), 0, 0.045, -0.64, semi, 0.003);
  add(new THREE.BoxGeometry(0.13, 0.035, 0.1), toon(COLORS.cyan), 0, 0.045, 0.1, semi, 0.004);
  const semiMag = add(new THREE.BoxGeometry(0.07, 0.16, 0.09), toon(0xc45a3a), 0, -0.12, 0.04, semi, 0.004); semiMag.rotation.x = 0.1;
  const semiCh = add(new THREE.BoxGeometry(0.02, 0.03, 0.06), toon(0x111318), 0.07, 0.07, 0.12, semi, 0.003);
  semi.visible = false; guns.push(semi); // 12 = semi
  const cross = makeFPCrossbow(); cross.position.set(0, 0.04, 0.02); cross.scale.setScalar(1.15); cross.visible = false; root.add(cross); // reta pra frente como o fuzil: trilho no eixo da mira, coronha no ombro (sai pelo canto de baixo)
  const bow = makeFPBow(); bow.position.set(0.08, -0.06, 0.16); bow.rotation.set(0.08, 0.28, 0); bow.scale.setScalar(1.7); bow.visible = false; root.add(bow);
  guns.push(cross, bow); // 13 besta, 14 arco
  // FAMAS da Pocilga (bullpup): alça de transporte com a alavanca embaixo, pente atrás do cabo, bipé dobrado sob a telha
  const famas = new THREE.Group(); famas.position.set(0, 0.01, 0.0); root.add(famas);
  add(new THREE.BoxGeometry(0.11, 0.13, 0.7), toon(0x4b5240), 0, 0, 0.0, famas);
  add(new THREE.BoxGeometry(0.1, 0.09, 0.26), toon(0x3a3f33), 0, -0.02, -0.46, famas);
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 10), toon(0x22252c), 0, 0.0, -0.68, famas).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.03, 0.026, 0.06, 10), toon(0x1a1c22), 0, 0.0, -0.79, famas, 0.004).rotation.x = Math.PI / 2; // quebra-chama
  add(new THREE.BoxGeometry(0.035, 0.03, 0.54), toon(0x22252c), 0, 0.155, -0.06, famas, 0.004); // alça de transporte
  for (const z of [-0.31, 0.19]) add(new THREE.BoxGeometry(0.035, 0.09, 0.035), toon(0x22252c), 0, 0.1, z, famas, 0.004);
  const famasIron = add(new THREE.BoxGeometry(0.02, 0.03, 0.02), toon(COLORS.cyan), 0, 0.185, -0.31, famas, 0.003); // massa de mira
  const famasDot = makeRedDot(); famasDot.position.set(0, 0.248, -0.02); famas.add(famasDot); famas.userData.redDot = famasDot; famas.userData.iron = famasIron;
  add(new THREE.BoxGeometry(0.065, 0.15, 0.08), toon(0x2a2d35), 0, -0.12, 0.08, famas).rotation.x = 0.22;
  add(new THREE.BoxGeometry(0.03, 0.02, 0.22), toon(0x2a2d35), 0, -0.18, 0.02, famas, 0.003); // guarda-mato inteiro
  add(new THREE.BoxGeometry(0.1, 0.13, 0.03), toon(0x22252c), 0, -0.005, 0.36, famas, 0.004); // soleira
  add(new THREE.BoxGeometry(0.115, 0.03, 0.08), toon(COLORS.red), 0, 0.035, -0.22, famas, 0.004);
  for (const x of [-0.028, 0.028]) add(new THREE.BoxGeometry(0.014, 0.014, 0.22), toon(0x1a1c22), x, -0.075, -0.46, famas, 0.003); // bipé dobrado
  add(new THREE.BoxGeometry(0.006, 0.04, 0.09), basic(0x111111), 0.057, 0.03, 0.24, famas, 0); // janela de ejeção
  const famasMag = add(new THREE.BoxGeometry(0.07, 0.2, 0.1), toon(COLORS.red), 0, -0.15, 0.27, famas, 0.004); famasMag.rotation.x = 0.1;
  const famasCh = add(new THREE.BoxGeometry(0.026, 0.026, 0.05), toon(0x111318), 0, 0.105, -0.12, famas, 0.003); // alavanca de manejo
  const famasCase = add(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 8), toon(0xd9a441), 0.06, 0.03, 0.24, famas, 0.002); famasCase.rotation.z = Math.PI / 2; famasCase.visible = false; // cápsula (molde)
  famas.visible = false; guns.push(famas); // 15 = FAMAS
  // Disco Voador: lançador roxo com um berço na boca; o disco-OVNI carregado fica girando em cima do berço
  const dgun = new THREE.Group(); dgun.position.set(0, 0.02, 0); root.add(dgun);
  add(new THREE.BoxGeometry(0.13, 0.12, 0.5), toon(0x5b3fa0), 0, 0, -0.06, dgun);
  add(new THREE.BoxGeometry(0.1, 0.1, 0.18), toon(0x3a2a6a), 0, -0.01, 0.28, dgun);
  add(new THREE.BoxGeometry(0.065, 0.15, 0.08), toon(0x2a2d35), 0, -0.12, 0.1, dgun).rotation.x = 0.22;
  add(new THREE.CylinderGeometry(0.17, 0.12, 0.05, 22), toon(0x2a2d35), 0, 0.03, -0.42, dgun); // berço do disco
  for (const x of [-0.05, 0.05]) add(new THREE.SphereGeometry(0.018, 8, 6), basic(0x7be08a), x, 0.07, -0.02, dgun, 0.003); // luzinhas
  add(new THREE.BoxGeometry(0.135, 0.03, 0.12), toon(COLORS.cyan), 0, 0.03, 0.1, dgun, 0.004);
  const discLoaded = makeUfo(0.95); discLoaded.position.set(0, 0.09, -0.42); dgun.add(discLoaded);
  dgun.visible = false; guns.push(dgun); // 16 = Disco Voador
  const dualR = makeSaberHold(), dualL = makeSaberHold(); dualR.userData.twin = dualL; dualR.visible = dualL.visible = false; root.add(dualR, dualL);
  guns.push(dualR); // 17 = Sabre Duplo (o da mão esquerda é o twin)
  // Lança-Milho: pipoqueira de quermesse (tambor listrado com janelinha), funil com a espiga (pente) em cima, manivela do lado
  const corn = new THREE.Group(); corn.position.set(0, 0.02, 0); root.add(corn);
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 18), toon(COLORS.red), 0, 0, -0.08, corn, 0.005).rotation.x = Math.PI / 2;
  for (const z of [-0.2, -0.08, 0.04]) add(new THREE.CylinderGeometry(0.102, 0.102, 0.035, 18), toon(0xf5f1e8), 0, 0, z, corn, 0).rotation.x = Math.PI / 2; // listras
  add(new THREE.BoxGeometry(0.006, 0.07, 0.15), new THREE.MeshToonMaterial({ color: 0xbfefff, transparent: true, opacity: 0.5 }), 0.1, 0.01, -0.08, corn, 0.003); // janelinha
  const cornBits = []; for (let k = 0; k < 6; k++) { const b = add(new THREE.IcosahedronGeometry(0.016, 0), basic(0xfff6dc), 0.088, -0.02 + (k % 2) * 0.028, -0.14 + k * 0.022, corn, 0); b.userData.y0 = b.position.y; cornBits.push(b); } // pipoquinhas dentro
  add(new THREE.CylinderGeometry(0.05, 0.06, 0.26, 14), toon(0x2a2d35), 0, 0.01, -0.36, corn, 0.004).rotation.x = Math.PI / 2; // cano
  add(new THREE.TorusGeometry(0.052, 0.012, 8, 18), toon(0xffd23f), 0, 0.01, -0.49, corn, 0.003); // boca amarela
  add(new THREE.ConeGeometry(0.07, 0.09, 14, 1, true), toon(0xffd23f), 0, 0.13, -0.02, corn, 0.004).rotation.x = Math.PI; // funil
  const cornCob = new THREE.Group(); cornCob.position.set(0, 0.2, -0.02); corn.add(cornCob);
  const cornCore = add(new THREE.CylinderGeometry(0.035, 0.03, 0.16, 10), toon(0xf2c230), 0, 0, 0, cornCob, 0.004); // espiga (pente)
  const cornKernels = []; for (let k = 0; k < 10; k++) { const a = k * 2.4; cornKernels.push(add(new THREE.SphereGeometry(0.012, 6, 4), toon(0xffd84a), Math.cos(a) * 0.034, -0.06 + (k % 5) * 0.03, Math.sin(a) * 0.034, cornCob, 0)); }
  add(new THREE.ConeGeometry(0.045, 0.06, 6), toon(0x7bbf4a), 0, 0.1, 0, cornCob, 0.003).rotation.z = 0.25; // palha
  const cornCrank = new THREE.Group(); cornCrank.position.set(-0.11, 0, -0.06); corn.add(cornCrank);
  add(new THREE.BoxGeometry(0.012, 0.09, 0.016), toon(0x8b5a2b), -0.01, 0.04, 0, cornCrank, 0.003); add(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 8), toon(COLORS.red), -0.03, 0.085, 0, cornCrank, 0.003).rotation.z = Math.PI / 2; // manivela
  add(new THREE.BoxGeometry(0.065, 0.15, 0.08), toon(0x2a2d35), 0, -0.14, 0.12, corn).rotation.x = 0.22; // cabo
  add(new THREE.BoxGeometry(0.06, 0.06, 0.14), toon(0x8b5a2b), 0, -0.1, -0.24, corn, 0.004); // guarda-mão
  corn.visible = false; guns.push(corn); // 18 = Lança-Milho
  const sling = makeFPSlingshot(); sling.position.set(0.02, -0.06, -0.06); sling.rotation.set(0.12, 0.18, 0.04); sling.scale.setScalar(1.6); sling.visible = false; root.add(sling); guns.push(sling); // 19 = Estilingue de Ovo
  // Minigun do Galpão: 6 canos que giram, motor atrás, alça em cima, caixa de munição à esquerda com a fita de balas.
  // Cabos nas mãos dos braços de fuzil: direita (0,-0.13,0.13) e esquerda (-0.04,-0.1,-0.3).
  const mini = new THREE.Group(); root.add(mini);
  add(new THREE.BoxGeometry(0.16, 0.17, 0.46), toon(0x3a3f4a), 0, 0.0, -0.02, mini); // carcaça
  add(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 14), toon(0x2a2d35), 0, 0.0, 0.27, mini).rotation.x = Math.PI / 2; // motor
  add(new THREE.BoxGeometry(0.165, 0.035, 0.12), toon(COLORS.red), 0, 0.09, -0.06, mini, 0.004); // faixa da granja
  add(new THREE.BoxGeometry(0.03, 0.03, 0.26), toon(0x22252c), 0, 0.17, -0.04, mini, 0.004); for (const z of [-0.15, 0.07]) add(new THREE.BoxGeometry(0.03, 0.08, 0.03), toon(0x22252c), 0, 0.12, z, mini, 0.004); // alça de cima
  add(new THREE.BoxGeometry(0.065, 0.16, 0.08), toon(0x2a2d35), 0, -0.12, 0.13, mini).rotation.x = 0.2; // cabo de trás (mão direita)
  add(new THREE.BoxGeometry(0.05, 0.13, 0.06), toon(0x2a2d35), -0.04, -0.12, -0.3, mini); // empunhadura da frente (mão esquerda)
  const mgBarrels = new THREE.Group(); mgBarrels.position.set(0, 0, -0.52); mini.add(mgBarrels);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 8), toon(0x22252c), Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0, mgBarrels, 0.003).rotation.x = Math.PI / 2; }
  for (const z of [-0.29, -0.05, 0.22]) add(new THREE.TorusGeometry(0.09, 0.016, 6, 18), toon(0x1a1c22), 0, 0, z, mgBarrels, 0.003); // anéis
  add(new THREE.CylinderGeometry(0.028, 0.028, 0.64, 8), toon(0x15171c), 0, 0, 0, mgBarrels, 0).rotation.x = Math.PI / 2; // eixo
  const mgGlowMat = new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const mgGlow = new THREE.Group(); mgGlow.userData.noCamo = true; mgGlow.visible = false; mgBarrels.add(mgGlow); // calor: capa que acende por cima dos canos (a camuflagem não mexe)
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, m = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.44, 8), mgGlowMat); m.rotation.x = Math.PI / 2; m.position.set(Math.cos(a) * 0.062, Math.sin(a) * 0.062, -0.08); mgGlow.add(m); }
  const mgBox = add(new THREE.BoxGeometry(0.2, 0.26, 0.32), toon(0x5c6b3a), -0.16, -0.08, 0.05, mini); // caixa de munição (cai na recarga)
  add(new THREE.BoxGeometry(0.21, 0.04, 0.1), toon(COLORS.red), 0, 0.1, 0, mgBox, 0.003);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.036, 0.028, 0.06), toon(0xd9a441), -0.12 + i * 0.024, -0.01 + i * 0.016, 0.0, mini, 0.002); // fita de balas subindo pra carcaça
  add(new THREE.BoxGeometry(0.006, 0.04, 0.09), basic(0x111111), 0.082, 0.0, 0.02, mini, 0); // janela de ejeção
  const mgCase = add(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), toon(0xd9a441), 0.085, 0.0, 0.02, mini, 0.002); mgCase.rotation.z = Math.PI / 2; mgCase.visible = false; // cápsula (molde)
  mini.scale.setScalar(1.3); mini.userData.barrels = mgBarrels; mini.visible = false; guns.push(mini); // 20 = Minigun
  // Metralhadora do Chiqueiro: corpo longo, cano comprido, caixa de fita do lado, bipé dobrado. Índice 21.
  const lmg = new THREE.Group(); lmg.name = 'fp-lmg'; root.add(lmg);
  add(new THREE.BoxGeometry(0.13, 0.15, 0.78), toon(0x3a4034), 0, 0, -0.06, lmg);
  const lmgBarrel = add(new THREE.CylinderGeometry(0.028, 0.028, 0.46, 10), toon(0x22252c), 0, 0.02, -0.64, lmg); lmgBarrel.rotation.x = Math.PI / 2; // material só dele: esquenta no tiro
  add(new THREE.CylinderGeometry(0.04, 0.034, 0.08, 10), toon(0x1a1c22), 0, 0.02, -0.88, lmg, 0.004).rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(0.12, 0.16, 0.26), toon(0x8b5a2b), 0, -0.02, 0.34, lmg).rotation.x = -0.08;
  add(new THREE.BoxGeometry(0.06, 0.16, 0.08), toon(0x2a2d35), 0, -0.12, 0.08, lmg).rotation.x = 0.18;
  add(new THREE.BoxGeometry(0.14, 0.03, 0.1), toon(COLORS.red), 0, 0.08, -0.1, lmg, 0.004);
  for (const x of [-0.04, 0.04]) add(new THREE.BoxGeometry(0.016, 0.016, 0.28), toon(0x1a1c22), x, -0.09, -0.42, lmg, 0.003);
  const lmgMag = add(new THREE.BoxGeometry(0.09, 0.2, 0.16), toon(0x5c6b3a), -0.12, -0.08, -0.02, lmg, 0.004);
  const lmgCh = add(new THREE.BoxGeometry(0.03, 0.025, 0.05), toon(0x22252c), 0.08, 0.04, 0.1, lmg, 0.004);
  lmg.visible = false; guns.push(lmg); // 21 = Metralhadora do Chiqueiro
  // Commando da Granja: fuzil reto, cano comprido, coronha, pente e alavanca. Índice 22.
  const cmd = new THREE.Group(); cmd.name = 'fp-commando'; root.add(cmd);
  add(new THREE.BoxGeometry(0.07, 0.085, 0.78), toon(0x3a4038), 0, 0.01, -0.02, cmd); // corpo fino
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 10), toon(0x22252c), 0, 0.02, -0.64, cmd).rotation.x = Math.PI / 2; // cano comprido
  add(new THREE.CylinderGeometry(0.02, 0.016, 0.05, 10), toon(0x1a1c22), 0, 0.02, -0.9, cmd, 0.003).rotation.x = Math.PI / 2; // boca
  add(new THREE.BoxGeometry(0.065, 0.09, 0.28), toon(0x5c4632), 0, 0.0, 0.48, cmd); // coronha
  add(new THREE.BoxGeometry(0.045, 0.12, 0.055), toon(0x2a2d35), 0, -0.09, 0.18, cmd).rotation.x = 0.16; // cabo
  add(new THREE.BoxGeometry(0.03, 0.02, 0.22), toon(0x22252c), 0, 0.065, -0.06, cmd, 0.003); // trilho reto
  const cDot = makeRedDot(); cDot.position.set(0, 0.168, -0.08); cmd.add(cDot); cmd.userData.redDot = cDot;
  const cMag = add(new THREE.BoxGeometry(0.055, 0.2, 0.08), toon(0x2a2d35), 0, -0.15, -0.12, cmd, 0.004); cMag.rotation.x = 0.2; // pente (sai/entra na recarga, igual ao fuzil)
  const cCh = add(new THREE.BoxGeometry(0.028, 0.02, 0.04), toon(0x22252c), 0.05, 0.04, 0.08, cmd, 0.003); // alavanca de manejo
  cmd.visible = false; guns.push(cmd); // 22 = Commando da Granja
  const cap = makeFPCapataz(false); cap.visible = false; root.add(cap); guns.push(cap); // 23 = Revólver do Capataz
  const cap2 = makeFPCapataz(true); cap2.visible = false; root.add(cap2); guns.push(cap2); // 24 = Dois Capatazes
  fpScene.add(capatazFx());
  const tampa = makeFPShield(); tampa.position.set(0, 0, 0); tampa.visible = false; root.add(tampa); guns.push(tampa); guns.push(krGold); // 25 = Tampa do Tacho. A pose (esquerda e baixa) fica no updateFP.
  // Ray Gun: pistola sci-fi curta. Câmara verde, prato na boca, faixa da granja. Índice 27.
  const rayg = new THREE.Group(); rayg.name = 'fp-ray'; root.add(rayg);
  const rayBody = toon(0x24302a), rayDark = toon(0x141a16), rayCopper = toon(0xc45a2a);
  const rayGlowMat = new THREE.MeshBasicMaterial({ color: 0x39ff6a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false });
  add(new THREE.BoxGeometry(0.09, 0.1, 0.28), rayBody, 0, 0.01, -0.02, rayg);
  add(new THREE.BoxGeometry(0.1, 0.045, 0.12), rayCopper, 0, 0.04, 0.02, rayg, 0.003);
  add(new THREE.SphereGeometry(0.075, 16, 12), rayDark, 0, 0.02, -0.08, rayg, 0.004);
  const rayChamber = add(new THREE.SphereGeometry(0.048, 14, 10), rayGlowMat, 0, 0.02, -0.08, rayg, 0);
  rayChamber.userData.noCamo = false;
  add(new THREE.CylinderGeometry(0.028, 0.034, 0.16, 12), rayDark, 0, 0.02, -0.28, rayg, 0.003).rotation.x = Math.PI / 2;
  const rayDish = add(new THREE.TorusGeometry(0.055, 0.012, 8, 18), rayGlowMat, 0, 0.02, -0.38, rayg, 0);
  add(new THREE.TorusGeometry(0.07, 0.008, 8, 16), toon(0x8fd0ff), 0, 0.02, -0.16, rayg, 0.002);
  add(new THREE.BoxGeometry(0.05, 0.13, 0.055), rayDark, 0, -0.1, 0.08, rayg).rotation.x = 0.28;
  add(new THREE.BoxGeometry(0.07, 0.04, 0.08), rayBody, 0, -0.02, 0.16, rayg, 0.003);
  const rayLamp = new THREE.PointLight(0x39ff6a, 0.55, 1.8); rayLamp.position.set(0, 0.02, -0.36); rayg.add(rayLamp);
  rayg.userData.lamp = rayLamp; rayg.userData.chamber = rayChamber;
  rayg.visible = false; guns.push(rayg); // 27 = Ray Gun
  const sackGun = makeFPGiftSack(); sackGun.visible = false; root.add(sackGun); guns.push(sackGun); // 28 = Saco de Presentes
  // braços (pose de fuzil, de pistola e de faca)
  let arms = makeFPArms(getSkin()), armsP = makeFPArms(getSkin(), 'pistol'), armsK = makeFPArms(getSkin(), 'knife'); root.add(arms, armsP); kr.add(armsK); armsP.visible = false; armsP.position.set(0, 0.07, -0.04);
  let armsGold = makeFPArms(getSkin(), 'knife'); armsGold.userData.noCamo = true; krGold.add(armsGold);
  const setSkin = (id) => { krGold.remove(armsGold); armsGold = makeFPArms(getSkin(id), 'knife'); armsGold.userData.noCamo = true; krGold.add(armsGold); root.remove(arms, armsP); kr.remove(armsK); arms = makeFPArms(getSkin(id)); armsP = makeFPArms(getSkin(id), 'pistol'); armsK = makeFPArms(getSkin(id), 'knife'); armsP.position.set(0, 0.07, -0.04); root.add(arms, armsP); kr.add(armsK); fpRef.arms = arms; fpRef.armsP = armsP; s.remove(pumpHand); pumpHand = makeFPForearm(getSkin(id)); s.add(pumpHand); root.remove(saberR, saberL); saberR = makeFPForearm(getSkin(id)); saberL = makeFPForearm(getSkin(id)); root.add(saberR, saberL); fpRef.saberR = saberR; fpRef.saberL = saberL; root.remove(bowGrip, bowDraw); bowGrip = makeFPForearm(getSkin(id)); bowDraw = makeFPForearm(getSkin(id)); root.add(bowGrip, bowDraw); fpRef.bowGrip = bowGrip; fpRef.bowDraw = bowDraw; pumpHand.userData.noCamo = true; armsK.userData.noCamo = true; capatazSkin(id); };
  const fpRef = { arms, armsP };
  // clarão do disparo
  const flash = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), basic(0xfff27a)); flash.position.set(0, 0.01, -0.78); flash.scale.set(1, 1, 2); flash.visible = false; root.add(flash);
  root.scale.setScalar(0.62);
  const cup = makeCup(0.55); cup.rotation.set(0.25, 0.4, 0.15); cup.visible = false; fpScene.add(cup);
  const hoofHint = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), toon(0xee9c22)); hoofHint.position.set(0.0, 0.07, 0.07); outline(hoofHint, 0.006); const cupHand = new THREE.Group(); cupHand.scale.setScalar(0.55); cupHand.add(hoofHint); cupHand.visible = false; fpScene.add(cupHand);
  fpRef.saberR = saberR; fpRef.saberL = saberL; fpRef.bowGrip = bowGrip; fpRef.bowDraw = bowDraw;
  const brass = add(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 6), toon(0xd9a441), 0, 0, 0, root, 0); brass.visible = false; brass.rotation.z = Math.PI / 2; // molde da cápsula (uma malha só, reaproveitada)
  return { root, guns, flash, setSkin, knifeRigs: [[kr, kpiv], [krGold, kpivGold]], cup, cupHand, cupThrowT: 0, kick: 0, bob: 0, flashT: 0, pumpPart, get pumpHand() { return pumpHand; }, pumpShoulder, rocketTip, slide, fpRef, actionT: 0, actionLen: 1, shellT: 0, stringT: 0, kr, kpiv, rMag, rCh, cMag, cCh, pMag, uMag, uCh, p90Mag, p90Ch, nStrip, semiMag, semiCh, lmgMag, lmgCh, lmgBarrel, brass, discLoaded, famasMag, famasCh, famasCase, cornCob, cornCore, cornCrank, cornBits, cornKernels, cornCrankT: 0, sling, mini: { group: mini, barrels: mgBarrels, glow: mgGlow, glowMat: mgGlowMat }, mgBox, mgCase, cycT: 0, climb: 0, sShell, sRound, loadRocket, drops: [], reloadSeen: 0, knifeT: 9, knifeKind: 'slash', knifeDrawT: 0, giftSack: sackGun, giftLoaded: sackGun.userData.loaded, giftTossT: 0 };
})();
fp.smokeCan = makeTacticalMesh(); fp.smokeCan.scale.setScalar(1.15); fp.smokeCan.visible = false; fpScene.add(fp.smokeCan);
fp.flashCan = makeFlashMesh(); fp.flashCan.scale.setScalar(1.15); fp.flashCan.visible = false; fpScene.add(fp.flashCan);
fpScene.remove(fp.cupHand);
fp.cupHand = makeFPForearm(getSkin()); fp.cupHand.visible = false; fpScene.add(fp.cupHand);
{ const wearSkin = fp.setSkin; fp.setSkin = (id) => { wearSkin(id); fpScene.remove(fp.cupHand); fp.cupHand = makeFPForearm(getSkin(id)); fp.cupHand.visible = false; fpScene.add(fp.cupHand); }; }
function knifeLook(id) {
  const kind = knifeKind(id);
  return { kind: kind || 'chef', finish: kind ? (knifeFinish(id) || 'factory') : 'factory' };
}
function applyHeldKnife(id) {
  if (player) player.knife = id || '';
  const piv = (fp.knifeRigs && fp.knifeRigs[0] && fp.knifeRigs[0][1]) || fp.kpiv;
  const mesh = piv && piv.children.find((c) => c.userData.knifeSkin && !c.userData.knifeGold);
  if (!mesh) return;
  const look = knifeLook(id);
  const before = `${mesh.userData.knifeKind}|${mesh.userData.knifeFinish}`;
  applyKnifeSkin(mesh, look.kind, look.finish);
  if (`${mesh.userData.knifeKind}|${mesh.userData.knifeFinish}` === before) return;
  const gun = fp.guns[KNIFE];
  if (weaponThumbs.length && gun) {
    try { weaponThumbs[KNIFE] = renderWeaponThumb(gun); } catch (e) { /* miniatura segue a de fábrica */ }
    paintWeaponThumbs();
  }
}
function applyWorldKnife(e, id) {
  if (!e) return;
  e.knife = id || '';
  if (!(e.model && e.model.guns && e.model.guns[KNIFE])) return;
  const look = knifeLook(id);
  applyKnifeSkin(e.model.guns[KNIFE], look.kind, look.finish);
}
const SNIPER_W = WEAPONS.findIndex((w) => w.key === 'sniper');
const GUN_MESH = Object.fromEntries(GUN_GROUPS.map(([k]) => [k, WEAPONS.findIndex((w) => w.key === k)]));
const lootThumbs = new Map();
const lootGloveModels = new Map();
function detachThumbMaterials(root) {
  const drop = [];
  root.traverse((o) => {
    if (o.name === 'gold-dress' || o.name === 'lore-dress') drop.push(o);
    if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
    const mat = (o.material.userData.paintSrc || o.material).clone();
    mat.userData = { thumbOwn: true };
    o.material = mat;
  });
  for (const o of drop) if (o.parent) o.parent.remove(o);
  if (!root.userData) root.userData = {};
  root.userData.gunPaint = '';
  root.userData.goldDress = null;
  root.userData.sniperSkin = '';
  root.userData.loreDress = null;
}
function paintThumbGun(clone, it) {
  detachThumbMaterials(clone);
  if (it.gun === 'sniper') {
    applySniperSkin(clone, '');
    applyGunPaint(clone, '');
    if (it.sniper === 'lore' || it.paint === 'lore') applySniperSkin(clone, 'lore');
    else applyGunPaint(clone, it.paint || '');
    return;
  }
  applyGunPaint(clone, it.paint || '');
}
function lootGloveModel(it) {
  if (lootGloveModels.has(it.id)) return lootGloveModels.get(it.id);
  const part = it.part || {};
  const mat = gloveMat(part.color, part);
  const g = new THREE.Group();
  const fist = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat);
  fist.scale.set(1.15, 0.82, 1.05);
  outline(fist, 0.007);
  g.add(fist);
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.05, 4, 8), mat);
  thumb.position.set(0.07, 0.02, 0.04);
  thumb.rotation.set(0.5, 0.2, 0.9);
  outline(thumb, 0.004);
  g.add(thumb);
  gloveSparkles(fist, part, 0.12);
  if (part.santa) {
    const fur = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.038, 10, 18), gloveMat(part.fur || '#f6f1e6', { color: part.fur || '#f6f1e6' }));
    fur.rotation.x = Math.PI / 2; fur.position.y = -0.08; outline(fur, 0.005); g.add(fur);
    const stitch = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.01, 8, 16), gloveMat('#f2c14e', { gold: true }));
    stitch.rotation.x = Math.PI / 2; stitch.position.y = -0.03; g.add(stitch);
  }
  lootGloveModels.set(it.id, g);
  return g;
}
function lootPreviewModel(it) {
  if (it.part?.type === 'glove') return { model: lootGloveModel(it) };
  if (it.knife) return { model: arsenalModel(KNIFE, it.id) };
  const model = fp.guns[GUN_MESH[it.gun]];
  return { model, prepare: clone => paintThumbGun(clone, it) };
}
function lootItemThumb(it, box) {
  const glove = !!(it && it.part && it.part.type === 'glove');
  if (!it || !(it.gun || it.knife || glove)) return '';
  const fitted = !!(box && box.w >= 8 && box.h >= 8);
  const key = fitted ? `${it.id}@${Math.round(box.w)}x${Math.round(box.h)}` : it.id;
  if (lootThumbs.has(key)) return lootThumbs.get(key);
  const draw = (group, prepare) => (fitted
    ? renderFittedWeaponThumb(group, box.w, box.h, prepare)
    : renderWeaponThumb(group, 192, 112, prepare));
  let url = '';
  try {
    if (glove) url = renderWeaponThumb(lootGloveModel(it), 192, 112);
    else if (it.knife) {
      const knife = makeKnife(1, 0.004, it.knife, it.finish || 'factory');
      if (it.knife === 'butterfly') poseButterfly(knife, 0, 1);
      url = draw(knife);
    } else {
      const idx = GUN_MESH[it.gun];
      const gun = idx != null && idx >= 0 ? fp.guns[idx] : null;
      if (gun) url = draw(gun, (clone) => paintThumbGun(clone, it));
    }
  } catch (e) {
    console.warn('prévia da roleta', it.id, e);
    url = '';
  }
  if (url) lootThumbs.set(key, url);
  return url || '';
}
function warmLootThumbs() {
  const list = lootItems().filter((it) => it.gun || it.knife || (it.part && it.part.type === 'glove'));
  let i = 0;
  const next = () => {
    if (i >= list.length) { window.__lootThumbs = lootThumbs.size; return; }
    // só no menu: cada miniatura lê os pixels da GPU (getImageData) e trava o pipeline; na partida isso derrubava o FPS
    if (state !== 'menu') { setTimeout(next, 700); return; }
    try { lootItemThumb(list[i]); } catch (e) { /* a carta cai no emoji */ }
    i++;
    requestAnimationFrame(next);
  };
  requestAnimationFrame(next);
}
function paintGunMesh(group, id) {
  if (!group) return;
  applyGunPaint(group, gunPaint(id));
}
function paintSniper(model, id) {
  const g = model && model.guns && model.guns[SNIPER_W];
  if (!g) return;
  const kind = sniperKind(id);
  applySniperSkin(g, '');
  applyGunPaint(g, '');
  resetWeaponCamo(g);
  if (kind === 'lore') applySniperSkin(g, 'lore');
  else if (kind) applyGunPaint(g, kind);
}
function rememberGunSkin(e, key, id) {
  if (!e || !key) return;
  e.guns = { ...(e.guns || {}) };
  if (id) e.guns[key] = id; else delete e.guns[key];
  if (e.ownGuns) {
    e.ownGuns = { ...e.ownGuns };
    if (id) e.ownGuns[key] = id; else delete e.ownGuns[key];
  }
}
function applyHeldGun(key, id) {
  const idx = GUN_MESH[key];
  if (idx == null || idx < 0) return;
  rememberGunSkin(player, key, id);
  const gun = fp.guns[idx];
  paintGunMesh(gun, id);
  if (player && player.model) paintGunMesh(player.model.guns[idx], id);
  if (gun && !gunPaint(id) && player && player.gunKills) applyWeaponCamo(gun, camoLevel(player.gunKills[idx]));
  if (weaponThumbs.length && gun) {
    try { weaponThumbs[idx] = renderWeaponThumb(gun); } catch (e) { /* miniatura segue a de fábrica */ }
    paintWeaponThumbs();
  }
}
function applyHeldGuns(guns) {
  const g = guns || {};
  for (const key of GUN_EQUIP_KEYS) applyHeldGun(key, g[key] || '');
}
function applyWorldGun(e, key, id) {
  if (!e) return;
  rememberGunSkin(e, key, id);
  const idx = GUN_MESH[key];
  if (!e.model || idx == null || idx < 0) return;
  paintGunMesh(e.model.guns[idx], id);
}
function applyWorldGuns(e, guns) {
  const g = guns || {};
  for (const key of GUN_EQUIP_KEYS) applyWorldGun(e, key, g[key] || '');
}
function applyHeldSniper(id) {
  if (player) player.sniper = id || '';
  const gun = fp.guns[SNIPER_W];
  const kind = sniperKind(id);
  paintSniper({ guns: fp.guns }, id);
  if (gun && !kind && player && player.gunKills) applyWeaponCamo(gun, camoLevel(player.gunKills[SNIPER_W]));
  if (player) paintSniper(player.model, id);
  if (weaponThumbs.length && gun) {
    try { weaponThumbs[SNIPER_W] = renderWeaponThumb(gun); } catch (e) { /* miniatura segue a de fábrica */ }
    paintWeaponThumbs();
  }
}
function applyWorldSniper(e, id) {
  if (!e) return;
  e.sniper = id || '';
  if (e.model) paintSniper(e.model, id);
}
fp.tablet = makeTablet(); fp.laptop = makeLaptop(); fp.radio = makeRadio(); fpScene.add(fp.tablet, fp.laptop, fp.radio);
// Mãos dentro da arma (pump, ferrolho, braço da faca) não entram na camuflagem nem na miniatura.
function markWeaponHands() {
  if (fp.pumpHand) fp.pumpHand.userData.noCamo = true;
  for (const g of fp.guns) {
    if (g.userData.boltHand) g.userData.boltHand.userData.noCamo = true;
    g.traverse((o) => {
      if (o === g || !o.userData) return;
      if (o.userData.handR || (o.userData.grip && 'support' in o.userData)) o.userData.noCamo = true;
    });
  }
}
markWeaponHands();
function paintSlot(el, n, w) {
  if (!el) return;
  if (!w) { if (el.dataset.key) { el.dataset.key = ''; el.innerHTML = ''; el.title = ''; } return; }
  if (el.dataset.key !== w.key) { el.dataset.key = w.key; el.innerHTML = `<b>${n}</b>${weaponSvg(w.key)}`; }
  el.title = w.name;
}
function fireModeLabel(w) {
  if (w && w.saber) return w.dual ? 'ÁREA' : 'DUELO';
  if (!w || w.melee) return '';
  if (w.shield) return 'TAMPA';
  if (w.burst) return 'RAJADA';
  if (w.auto) return 'AUTO';
  if (w.draw || w.egg) return 'CORDA';
  if (w.akimbo) return 'DUAS MÃOS';
  if (w.revolver) return 'DUPLO AÇÃO';
  return 'SEMI';
}
function weaponTitleParts(p) {
  const held = survOn() ? gunOf(p, p.weapon) : WEAPONS[p.weapon];
  const w = WEAPONS[p.weapon], n = (p.gunKills && p.gunKills[p.weapon]) || 0;
  const info = camoInfo(n), nxt = nextCamo(n);
  const meta = info && !nxt ? info.name : info && nxt ? `${info.name} · ${n}/${nxt.at}` : nxt ? `${n}/${nxt.at}` : '';
  const ownedSkin = (a, key) => { if (!a) return ''; if (key === 'sniper') return a.sniper || ''; if (key === 'knife') return a.knife || ''; return (a.guns && a.guns[key]) || ''; };
  const skinId = ownedSkin(getAccount(), w.key);
  const skinItem = skinId ? itemById(skinId) : null;
  const name = (survOn() && papTierOf(p, p.weapon)) ? held.name : (skinItem ? skinItem.name : w.name);
  const tier = survOn() ? papTierOf(p, p.weapon) : 0;
  return { name, meta: tier ? `Papada ${tier}/3${meta ? ' · ' + meta : ''}` : meta };
}
function weaponTitle(p) {
  const t = weaponTitleParts(p);
  return t.meta ? `${t.name} · ${t.meta}` : t.name;
}
function noteWeaponKill(a, wIdx) {
  if (!a || !a.isPlayer || wIdx < 0 || wIdx >= WEAPONS.length) return;
  if (!a.gunKills) a.gunKills = WEAPONS.map(() => 0);
  const before = camoLevel(a.gunKills[wIdx]);
  a.gunKills[wIdx]++;
  const after = camoLevel(a.gunKills[wIdx]);
  if (after === before) return;
  applyWeaponCamo(fp.guns[wIdx], after);
  const info = camoInfo(a.gunKills[wIdx]);
  if (info) flashMsg(`${WEAPONS[wIdx].short}: ${info.name}`);
}
function resetMatchCamos() { for (const g of fp.guns) resetWeaponCamo(g); }

const _saberPt = new V3(), _saberInv = new THREE.Matrix4();
const SABER_SHOULDERS = [new V3(0.46, -0.62, 0.58), new V3(-0.28, -0.58, 0.52)];
const BOW_SHOULDERS = { grip: new V3(0.05, -0.62, 0.12), draw: new V3(0.46, -0.58, 0.22) };
const CROSS_SHOULDERS = { grip: new V3(0.16, -0.52, 0.48), draw: new V3(-0.46, -0.6, 0.24) }; // ombros como os do fuzil
const _crossFore = new V3(), CROSS_PINCH = new V3(-0.05, 0.05, 0); // besta: mão esquerda na telha; na recarga pinça a corda (em cima/à esquerda do nó)
const EGG_SHOULDERS = { grip: new V3(0.08, -0.62, 0.14), draw: new V3(0.42, -0.58, 0.24) };
const SABER_GRIPS = [new V3(0, 0, 0.05), new V3(0, 0, -0.035)]; // as duas mãos no cabo, uma acima da outra
const DUAL_GRIP = new V3(0, 0, 0.01);
function poseSaberHands() {
  const group = fp.guns[player.weapon], saber = group && group.userData.saber, twin = group && group.userData.twin;
  const hands = [fp.fpRef.saberR, fp.fpRef.saberL];
  if (!saber || !hands[0]) return;
  const sabers = twin ? [saber, twin.userData.saber] : [saber, saber], grips = twin ? [DUAL_GRIP, DUAL_GRIP] : SABER_GRIPS;
  for (const s of sabers) s.updateWorldMatrix(true, false);
  fp.root.updateWorldMatrix(true, false);
  _saberInv.copy(fp.root.matrixWorld).invert();
  hands.forEach((hand, i) => {
    _saberPt.copy(grips[i]);
    sabers[i].localToWorld(_saberPt);
    hand.position.copy(_saberPt).applyMatrix4(_saberInv);
    poseFPForearm(hand, SABER_SHOULDERS[i]);
  });
}
function poseBowHands(rk = 0) { // rk = fração da recarga (só a besta usa)
  const g = fp.guns[player.weapon];
  const hands = [fp.fpRef.bowGrip, fp.fpRef.bowDraw];
  if (!g || !g.userData.grip || !hands[0]) return;
  const shoulders = player.weapon === BOW ? BOW_SHOULDERS : player.weapon === EGG_W ? EGG_SHOULDERS : CROSS_SHOULDERS;
  const cross = player.weapon === CROSS, armK = cross ? sstep(0.04, 0.16, rk) * (1 - sstep(0.74, 0.9, rk)) : 1; // besta: a mão só vai na corda pra armar
  g.updateWorldMatrix(true, false);
  fp.root.updateWorldMatrix(true, false);
  _saberInv.copy(fp.root.matrixWorld).invert();
  if (cross) _crossFore.copy(g.userData.fore).applyMatrix4(g.matrixWorld).applyMatrix4(_saberInv);
  [[g.userData.grip, hands[0], shoulders.grip], [g.userData.draw, hands[1], shoulders.draw]].forEach(([pt, hand, shoulder]) => {
    _saberPt.copy(pt);
    g.localToWorld(_saberPt);
    hand.position.copy(_saberPt).applyMatrix4(_saberInv);
    if (hand === hands[1]) { if (cross) hand.position.add(CROSS_PINCH).lerp(_crossFore, 1 - armK); else hand.position.x += player.weapon === BOW ? 0.14 : 0.04; }
    poseFPForearm(hand, shoulder);
  });
}

// Sabre em 1ª pessoa: guarda de cavaleiro (lâmina erguida, quase em pé) e o corte desce na diagonal pela frente.
// side -1 = mão esquerda (espelha no X). dual: cabos mais abertos, um de cada lado.
const _kd = new V3(), _kZ = new V3(0, 0, -1), _kq = new THREE.Quaternion();
const KNIGHT = { hilt: [0.08, -0.46, -0.32], dir: [-0.16, 0.8, -0.58], cutHilt: [-0.08, -0.26, -0.5], cutDir: [-0.72, -0.28, -0.64] };
function poseKnight(hold, k, side = 1, dual = false, mode = '', variant = 0) {
  const t = k <= 0 ? 0 : k <= 0.4 ? sstep(0, 0.4, k) : 1 - sstep(0.4, 1, k); // sobe rápido, volta devagar
  const bx = dual ? (side > 0 ? 0.3 : -0.52) : 0, br = Math.sin(gameTime * 1.7 + (side > 0 ? 0 : 1.3)) * 0.012; // respiração
  if (mode === 'block') { // lâmina quase em pé, na frente do peito
    hold.position.set(bx * 0.35 + side * 0.02, -0.18 + br, -0.46);
    _kd.set(side * 0.04, 0.22, -0.97).normalize();
  } else if (mode === 'spin') { // os dois cabos orbitam
    const a = gameTime * 16 + (side > 0 ? 0 : Math.PI);
    hold.position.set(Math.cos(a) * (dual ? 0.42 : 0.22), -0.3 + Math.sin(a * 2) * 0.04, -0.5);
    _kd.set(Math.cos(a), 0.08, -Math.abs(Math.sin(a)) - 0.15).normalize();
  } else if (mode === 'dash') { // lâmina apontada pra frente, no impulso
    hold.position.set(bx * 0.4, -0.26 + br, -0.68);
    _kd.set(side * 0.06, -0.02, -1).normalize();
  } else {
    const fin = mode === 'fin' ? 1.35 : 1; // o terceiro golpe abre mais o corte
    const H = KNIGHT.hilt, C = KNIGHT.cutHilt, D = KNIGHT.dir, alt = saberCutDir(variant), X = alt || KNIGHT.cutDir;
    hold.position.set(bx + side * (H[0] + (C[0] - H[0]) * t), H[1] + (C[1] - H[1]) * t * fin + br, H[2] + (C[2] - H[2]) * t);
    _kd.set(side * (D[0] + (X[0] - D[0]) * t * fin), D[1] + (X[1] - D[1]) * t, D[2] + (X[2] - D[2]) * t).normalize();
  }
  hold.quaternion.copy(_kq.setFromUnitVectors(_kZ, _kd));
  if (!mode && variant === 3 && t > 0) hold.rotateZ(Math.sin(Math.min(k, 1) * Math.PI) * side * 0.85); // ovo: a lâmina gira no corte normal
}
// ---------------- Inspecionar arma (I): gira, mostra os dois lados e volta. Só visual, nada vai pro servidor ----------------
const INS_ZERO = { ry: 0, rz: 0, rx: 0, x: 0, y: 0, z: 0, flip: 0, twist: 0, spin: false, k: 0, fade: 1 }, _ins = {};
function canInspect(p) {
  return state === 'playing' && !!p && p.alive && !gunner && !predator && !radioCall && !p.charging && !p.bowDraw && !p.eggDraw && !p.burstLeft && !(p.mgSpin > 0.05) && p.reloadEnd <= gameTime && p.switchEnd <= gameTime && ads < 0.05 && fp.actionT <= 0
    && !(isKnife(p.weapon) && fp.knifeT < KNIFE_ANIM[fp.knifeKind]) && tabletK < 0.04 && radioK < 0.04 && laptopK < 0.04 && !!fp.guns[p.weapon];
}
function startInspect(p) {
  if (!canInspect(p) || (fp.ins && !fp.ins.out && fp.ins.t < INSPECT_DUR * 0.8)) return false; // no meio: só reinicia na volta
  fp.ins = { t: 0, wpn: p.weapon, kind: inspectKind(WEAPONS[p.weapon]), fade: 1, out: false, hold: false, flipped: false, egg: !reducedAnims() && Math.random() < EGG_P, pig: false };
  if (WEAPONS[p.weapon].revolver) noteCapataz('inspect', { dual: !!WEAPONS[p.weapon].akimbo });
  sfx.inspect(); if (fp.ins.egg) flairCue('boop', 0.05, 0.5); playCueList(inspectCues(WEAPONS[p.weapon].key), INSPECT_DUR, fp.ins.egg ? 1 : 0.75); showInspectHud(p); return true;
}
function stopInspect(hard) { if (!fp.ins) return; if (hard) fp.ins = null; else fp.ins.out = true; showInspectHud(null); }
function showInspectHud(p) {
  const el = $('inspect'); if (!el) return; if (!p) { el.classList.add('hidden'); return; }
  const w = WEAPONS[p.weapon], n = (p.gunKills && p.gunKills[p.weapon]) || 0, info = camoInfo(n), nxt = nextCamo(n), from = info ? info.at : 0;
  $('inspName').textContent = w.name; $('inspCamo').textContent = info ? info.name : 'Sem camuflagem';
  $('inspKills').textContent = `${n} abate${n === 1 ? '' : 's'}` + (nxt ? ` · ${nxt.name} em ${nxt.left}` : ' · camuflagem máxima');
  $('inspFill').style.width = (nxt ? clamp((n - from) / (nxt.at - from), 0, 1) * 100 : 100) + '%';
  el.title = weaponTitle(p); el.classList.remove('hidden');
}
function inspectStep(p, dt) {
  const s = fp.ins; if (!s) return INS_ZERO;
  if (!p.alive || p.weapon !== s.wpn || state !== 'playing') { stopInspect(true); return INS_ZERO; } // trocou/morreu: corta seco (o saque já anima)
  const click = mouseDown || rightDown || (clickLatch && performance.now() - clickLatch < 250);
  if (!s.out && (click || p.reloadEnd > gameTime || p.switchEnd > gameTime || p.charging || p.bowDraw || p.eggDraw || fp.actionT > 0 || gunner || predator || radioCall)) stopInspect(false);
  if (s.out) { s.fade -= dt / INSPECT_FADE; if (s.fade <= 0) { fp.ins = null; return INS_ZERO; } }
  else {
    s.hold = !!keys.KeyI && s.t >= INSPECT_DUR * INSPECT_HOLD; // segurando I: fica olhando o lado B
    if (!s.hold) s.t += dt;
    if (s.t >= INSPECT_DUR) { fp.ins = null; showInspectHud(null); return INS_ZERO; }
    if (!s.flipped && s.t >= INSPECT_DUR * 0.44) { s.flipped = true; sfx.inspect(0.5); }
    if (s.egg && !s.pig && s.t >= INSPECT_DUR * 0.5) { s.pig = true; const key = WEAPONS[p.weapon] && WEAPONS[p.weapon].key; if (key === 'rifle' || key === 'bazooka' || key === 'minigun' || key === 'lmg' || key === 'shotgun') spawnPigSmoke(); else flairCue(key === 'sniper' || key === 'canhao' ? 'bite' : rareCue(key), 0, 0.9); }
  }
  const o = inspectPose(Math.min(1, s.t / INSPECT_DUR), INSPECT_PROFILES[s.kind], _ins), f = s.out ? Math.max(0, s.fade) : 1;
  for (const c of ['ry', 'rz', 'rx', 'x', 'y', 'z', 'twist', 'flip']) o[c] *= f;
  o.fade = f;
  return o;
}
function addPose(p, s = 1) {
  if (!p) return;
  fp.root.position.x += p.x * s; fp.root.position.y += p.y * s; fp.root.position.z += p.z * s;
  fp.root.rotation.x += p.rx * s; fp.root.rotation.y += p.ry * s; fp.root.rotation.z += p.rz * s;
}
// Camada de personalidade. Soma em cima da pose que já existe e zera sozinha: não mexe em tempo de jogo.
function applyPersonality(p, w, dt, moving, inspectK) {
  const key = w.key;
  if (p.switchEnd > gameTime && !isKnife(p.weapon) && !w.revolver) {
    const k = 1 - clamp((p.switchEnd - gameTime) / (p.switchDur || 0.4), 0, 1);
    addPose(drawFlair(key, k, fp.drawVar || 0));
  }
  addPose(idleFlair(key, gameTime));
  const air = p.onGround ? 0 : Math.sign(p.vel.y);
  addPose(locoFlair(key, fp.bob, Math.min(1, Math.hypot(p.vel.x, p.vel.z) / SPEED), air, ads));
  const calm = p.onGround && !moving && ads < 0.05 && !fp.ins && p.reloadEnd <= gameTime && p.switchEnd <= gameTime && fp.actionT <= 0 && !mouseDown && !rightDown && !p.charging && !p.bowDraw && !p.eggDraw;
  if (!calm) { fp.idleFor = 0; fp.rare = null; }
  else fp.idleFor = (fp.idleFor || 0) + dt;
  if (calm && !fp.rare && fp.idleFor > RARE_IDLE_AFTER) {
    fp.idleFor = 0; fp.rare = { t: 0, egg: Math.random() < EGG_P, key };
    flairCue(rareCue(key), 0, fp.rare.egg ? 1 : 0.6);
  }
  if (fp.rare) {
    fp.rare.t += dt; const dur = fp.rare.egg ? 1.45 : 1.05;
    if (fp.rare.t < dur) addPose(rareFlair(fp.rare.key, fp.rare.t / dur, fp.rare.egg)); else fp.rare = null;
  }
  if (p.hAnimUntil > gameTime && p.hAnim && HUPS[p.hAnim]) addPose(fpHistoriaPose(p.hAnim, 1 - (p.hAnimUntil - gameTime) / HUPS[p.hAnim].anim));
  if (fp.killT > 0) {
    if (mouseDown || rightDown || p.reloadEnd > gameTime || p.switchEnd > gameTime || ads > 0.35 || p.charging) fp.killT = 0;
    else { fp.killT -= dt; if (fp.killT > 0) addPose(killFlair(fp.killKey || key, 1 - fp.killT / KILL_TIME)); }
  }
  if (inspectK >= 0) addPose(inspectFlair(key, inspectK, !!(fp.ins && fp.ins.egg)));
}
function updateFP(dt) {
  [fp.kr, fp.kpiv] = fp.knifeRigs[player && player.weapon === GOLD_KNIFE ? 1 : 0];
  const p = player, moving = Math.hypot(p.vel.x, p.vel.z) > 1 && p.onGround;
  if (moving) {
    const prevBob = fp.bob;
    fp.bob += dt * 10;
    if (!motoRiding() && makesFootsteps(p) && Math.floor(prevBob / Math.PI) !== Math.floor(fp.bob / Math.PI)) {
      try { withAudioTag('step', () => sfx.step(0.85)); } catch (e) { /* passo falho não trava o quadro */ }
    }
  }
  const wKick = WEAPONS[p.weapon];
  const plain = reducedAnims();
  fp.kick = Math.max(0, fp.kick - dt * (plain ? 6 : recoilRecover(wKick.key))); // cada arma volta do coice no seu tempo; a mira (pitch) não usa isso. Reduzidas: a curva antiga (6).
  if (fp.kick > (fp.kickPrev || 0) + 0.0001) fp.kickAge = 0; else fp.kickAge = (fp.kickAge || 0) + dt;
  fp.kickPrev = fp.kick;
  if (fp.lmgHeat) fp.lmgHeat = Math.max(0, fp.lmgHeat - dt * 0.35);
  if (fp.lmgBarrel) { const h = fp.lmgHeat || 0; fp.lmgBarrel.material.emissive.setRGB(h, h * 0.22, 0.02); }
  if (fp.pigAt && gameTime >= fp.pigAt) { fp.pigAt = 0; spawnPigSmoke(); }
  fp.breakT = Math.max(0, (fp.breakT || 0) - dt);
  fp.guns.forEach((g, i) => { g.visible = i === p.weapon && !p.utilSel; if (g.userData.twin) g.userData.twin.visible = g.visible; if (g.userData.extra) g.userData.extra.visible = g.visible; });
  const shatter = fp.breakT > 0.4 && fp.guns[TAMPA]; // cacos primeiro; depois a pistola fica na mão
  if (shatter) { fp.guns.forEach((g, i) => { if (i !== TAMPA) g.visible = false; }); fp.guns[TAMPA].visible = true; if (fp.guns[TAMPA].userData.setStage) fp.guns[TAMPA].userData.setStage(3); if (fp.guns[TAMPA].userData.tickBreak) fp.guns[TAMPA].userData.tickBreak(fp.breakT / 1.1); }
  const w = gunOf(p, p.weapon);
  const ins = inspectStep(p, dt); // inspecionar (I): delta de pose aplicado no root lá embaixo
  const bolting = !!(w.bolt && fp.actionT > 0);
  const drawn = p.weapon === CROSS || p.weapon === BOW || p.weapon === EGG_W;
  fp.fpRef.arms.visible = p.weapon !== PISTOL && p.weapon !== NAIL && !isKnife(p.weapon) && !isSaber(p.weapon) && !w.shield && !w.revolver && !drawn && !bolting && !shatter; fp.fpRef.armsP.visible = (p.weapon === PISTOL || p.weapon === NAIL) && !shatter && !w.revolver;
  if (isKnife(p.weapon)) { knifeAnim(dt); poseKnifeInspect(ins); } // cada modelo de faca inspeciona do seu jeito
  let dip = 0, tilt = 0;
  // animações de ação: pump da Calibre 12, ferrolho do Sniper, ferrolho da pistola, foguete na boca da bazuca
  fp.actionT = Math.max(0, fp.actionT - dt); fp.shellT = Math.max(0, fp.shellT - dt);
  const ak = fp.actionT > 0 ? 1 - fp.actionT / fp.actionLen : 0; // 0..1 ao longo da ação
  const cyc = ak > 0.25 && ak < 0.85 ? Math.sin((ak - 0.25) / 0.6 * Math.PI) : 0;
  const pumpZ = -0.36 + cyc * 0.14;
  fp.pumpPart.position.z = pumpZ;
  const onShotgun = p.weapon === 1;
  const support = fp.fpRef.arms.userData.support;
  if (support) support.visible = !onShotgun;
  fp.pumpHand.visible = onShotgun;
  if (onShotgun) { fp.pumpHand.position.set(-0.11, -0.07, pumpZ); poseFPForearm(fp.pumpHand, fp.pumpShoulder); }
  fp.guns.forEach((g, i) => {
    if (!g.userData.boltHand) return;
    const active = i === p.weapon && w.bolt && fp.actionT > 0;
    g.userData.boltHand.visible = active;
    poseSniperBolt(g, active ? ak : 0);
  });
  if (isSaber(p.weapon) && fp.guns[p.weapon]) {
    const g = fp.guns[p.weapon], k = fp.actionT > 0 ? 1 - fp.actionT / fp.actionLen : 0;
    const st = p.saber;
    const mode = (st && st.spinUntil > gameTime) || (fp.saberMode === 'spin' && fp.actionT > 0) ? 'spin' : fp.saberMode === 'dash' && fp.actionT > 0 ? 'dash' : st && st.blocking && fp.actionT <= 0 ? 'block' : fp.saberMode === 'fin' && fp.actionT > 0 ? 'fin' : '';
    const sv = reducedAnims() || mode ? 0 : (fp.saberVar || 0); // guarda, giro e investida ficam com a pose própria; o corte normal varia
    if (g.userData.twin) { poseKnight(g, mode === 'spin' || fp.saberSide === 0 ? k : 0, 1, true, mode, sv); poseKnight(g.userData.twin, mode === 'spin' || fp.saberSide === 1 ? k : 0, -1, true, mode, sv); }
    else poseKnight(g, k, 1, false, mode, sv);
    const hot = Math.min(1, Math.hypot(p.vel.x, p.vel.z) / SPEED * 0.2 + (fp.actionT > 0 ? 0.4 : 0) + (st && st.blocking ? 0.18 : 0));
    for (const hold of g.userData.twin ? [g, g.userData.twin] : [g]) {
      const glow = hold.userData.glow;
      if (glow && glow.material) glow.material.opacity = 0.2 + hot * 0.18; // no máximo ~0,38: o brilho não vira uma mancha na mira
    }
    if (ins.twist) { g.rotateZ(ins.twist); if (g.userData.twin) g.userData.twin.rotateZ(-ins.twist); } // inspecionar: torce o cabo (o poseKnight reescreve o quaternion todo quadro)
  }
  if (fp.fpRef.saberR) { const on = isSaber(p.weapon); fp.fpRef.saberR.visible = on; fp.fpRef.saberL.visible = on; if (on) poseSaberHands(); }
  if (fp.fpRef.bowGrip) {
    fp.fpRef.bowGrip.visible = drawn; fp.fpRef.bowDraw.visible = drawn;
    if (drawn) {
      const g = fp.guns[p.weapon];
      fp.stringT = Math.max(0, fp.stringT - dt);
      const reloading = p.reloadEnd > gameTime;
      const k = reloading ? clamp(1 - (p.reloadEnd - gameTime) / w.reload, 0, 1) : 0;
      if (fp.stringT > 0) poseRelease(g, 1 - fp.stringT / 0.14);
      else if (reloading) poseDraw(g, p.weapon === EGG_W ? 0 : k); // estilingue: o ovo novo entra pelo fpReload (reloadEgg)
      else if (p.weapon === EGG_W && p.eggDraw) poseDraw(g, 0.25 + 0.75 * clamp((gameTime - p.eggDraw) / (w.draw || 0.55), 0, 1));
      else if (p.weapon === EGG_W) poseDraw(g, p.mag[p.weapon] > 0 ? 0.25 : 0);
      else if (p.weapon === BOW && p.bowDraw) poseDraw(g, 0.28 + 0.72 * clamp((gameTime - p.bowDraw) / (w.draw || 0.7), 0, 1));
      else if (p.weapon === BOW) poseDraw(g, p.mag[p.weapon] > 0 ? 0.28 : 0);
      else poseDraw(g, p.mag[p.weapon] > 0 ? 1 : 0);
      poseBowHands(reloading ? k : 0);
    }
  }
  fp.slide.position.z = p.weapon === PISTOL ? fp.kick * 0.9 : 0;
  fp.rocketTip.visible = p.mag[3] > 0;
  const rl = fpReload(p, w, dt); dip = rl.dip; tilt = rl.tilt;
  fp.cycT = Math.max(0, fp.cycT - dt); fp.climb *= Math.exp(-dt * 6); // FAMAS: a arma volta pro lugar na pausa entre rajadas
  if (p.weapon === FAMAS && fp.cycT > 0) fp.famasCh.position.z = -0.12 + Math.sin((1 - fp.cycT / 0.06) * Math.PI) * 0.07;
  // sacar: a arma sobe de baixo girando, passa um tiquinho do ponto e assenta (easeOutBack). A faca tem o saque dela.
  let drawRoll = 0, drawYaw = 0;
  if (p.switchEnd > gameTime && !isKnife(p.weapon)) {
    const k = 1 - clamp((p.switchEnd - gameTime) / (p.switchDur || 0.4), 0, 1), c1 = 1.70158, e = 1 + (c1 + 1) * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
    const d = 1 - e; dip = d > 0 ? Math.max(dip, d * 1.2) : dip + d * 0.6; drawRoll = (1 - k) * (1 - k); drawYaw = drawRoll * 0.35;
    if (w.revolver) { drawRoll *= 0.12; drawYaw *= 0.12; dip *= 0.08; } // o giro no dedo é o saque; o root quase não mergulha nem rola
  }
  // balanço com inércia: a arma atrasa um pouco quando a mira vira e inclina quando anda de lado (mirando quase não mexe)
  let dyaw = p.yaw - (fp.lastYaw ?? p.yaw); dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
  const dpit = p.pitch - (fp.lastPitch ?? p.pitch); fp.lastYaw = p.yaw; fp.lastPitch = p.pitch;
  const sk = Math.min(1, dt * 10), sideVel = p.vel.x * Math.cos(p.yaw) - p.vel.z * Math.sin(p.yaw);
  // Uma correção manual já moveu a mira. Cancele o balanço pendente para a arma
  // não voltar sozinha à direção anterior depois que o mouse parar.
  if (fp.lastLookInputSeq !== lookInputSeq) {
    fp.swayX = 0; fp.swayY = 0; fp.lastLookInputSeq = lookInputSeq;
  } else {
    fp.swayX = (fp.swayX || 0) + (clamp(dyaw * 1.6, -0.09, 0.09) - (fp.swayX || 0)) * sk;
    fp.swayY = (fp.swayY || 0) + (clamp(-dpit * 1.6, -0.07, 0.07) - (fp.swayY || 0)) * sk;
  }
  fp.strafe = (fp.strafe || 0) + (clamp(-sideVel * 0.012, -0.09, 0.09) - (fp.strafe || 0)) * Math.min(1, dt * 8);
  const dotGun = fp.guns[p.weapon];
  const dotRig = w.redDot && dotGun && dotGun.userData.redDot;
  const dotSteady = !!(dotRig && ads >= (w.redDotAds ?? RED_DOT.ads));
  const dotHud = !!(dotRig && ads >= 0.45);
  for (const g of fp.guns) {
    if (!g.userData.redDot) continue;
    const on = !!(w.redDot && g === dotGun);
    g.userData.redDot.visible = on && !dotHud;
    if (g.userData.iron) g.userData.iron.visible = !on;
  }
  const swA = (1 - ads * 0.85) * (dotSteady ? 0 : 1);
  if (w.pump || w.bolt) tilt += cyc * 0.12;
  let vib = 0; // minigun: canos giram com o embalo, a capa acende com o calor, a arma treme
  if (fp.mini) { const M = fp.mini, on = p.weapon === MINIGUN, h = p.mgHeat || 0; if (on) M.barrels.rotation.z += (p.mgSpin || 0) * dt * 42; M.glow.visible = on && h > 0.25; M.glowMat.opacity = sstep(0.25, 1, h) * 0.85; M.glowMat.color.setRGB(1, 0.18 + 0.3 * (1 - h), 0.06); if (on) vib = (p.mgSpin || 0) * 0.0025 + (p.mgFiring ? 0.006 : 0); }
  const bobA = (1 - ads * 0.8) * (dotSteady ? 0 : 1); // mirando: arma no centro, levantada, quase sem balanço. Red dot: parado, senão o ponto sai do meio.
  const bMul = plain ? 1 : bobMul(w.key);
  let rec = plain
    ? { z: fp.kick * (0.5 - ads * 0.25), rx: fp.kick * 1.2, ry: 0, rz: 0 }
    : recoilFlair(w.key, dotSteady ? 0 : fp.kick, fp.kickAge || 0, ads);
  if (dotSteady) rec = { z: (fp.kick || 0) * RED_DOT.visual, rx: 0, ry: 0, rz: 0 }; // só um tranco pra trás; girar tiraria o ponto do centro
  let adsX = w.revolver && !w.akimbo ? -0.008 : w.rocket ? 0.12 : w.corn ? 0.1 : w.gift ? 0.08 : 0, adsY = w.revolver && !w.akimbo ? 0.155 : w.rocket ? 0.0 : w.corn ? -0.05 : w.gift ? -0.04 : 0.065; // Lança-Milho/Saco: a boca não pode tapar a mira. Revólver: a alça sobe pro centro.
  if (dotRig && dotRig.userData.aim) {
    const aim = dotRig.userData.aim.position, s = fp.root.scale.x || 1;
    adsX = -s * (dotGun.position.x + dotRig.position.x + aim.x);
    adsY = -s * (dotGun.position.y + dotRig.position.y + aim.y);
  }
  const hipX = p.weapon === CROSS ? 0.03 : w.akimbo ? -0.06 : 0, hipY = p.weapon === CROSS ? -0.04 : 0; // besta no quadril: um tico mais baixa/à direita. Akimbo: um pouco à esquerda pra não cobrir a mira.
  const zAds = dotRig ? 0.3 : 0.06; // red dot chega mais perto do olho pra lente ocupar a mira sem a arma tapar o centro
  fp.root.position.set(0.2 + hipX + (adsX - 0.2 - hipX) * ads + Math.cos(fp.bob) * 0.012 * bobA * bMul + fp.swayX * 0.45 * swA, -0.2 + hipY * (1 - ads) + ads * adsY + Math.abs(Math.sin(fp.bob)) * 0.015 * bobA * bMul - dip * 0.25 - fp.shellT * 0.1 + fp.swayY * 0.45 * swA, -0.62 + ads * zAds + rec.z);
  fp.root.rotation.set(rec.rx - dip * 0.6 + rl.pitch + fp.climb * (1 - ads * 0.6) * (dotSteady ? 0 : 1) + fp.swayY * 0.6 * swA, rl.yaw - fp.swayX * 0.8 * swA + drawYaw + rec.ry, dip * 0.3 + tilt + fp.strafe * swA + drawRoll * 0.7 + rec.rz);
  if (!plain && !w.shield) applyPersonality(p, w, dt, moving, !!ins && ins !== INS_ZERO && fp.ins && !fp.ins.out ? ins.k : -1);
  if (w.spin) { fp.root.position.y -= 0.03; fp.root.rotation.y += 0.04; } // minigun pesada: mais baixa
  if (p.down) { fp.root.position.y -= 0.22; fp.root.position.z += 0.08; fp.root.rotation.x += 0.62; } // pistolinha no chão, perto da câmera baixa
  if (w.shield || shatter) { // estilo riot shield: esquerda e baixa. A mira (centro) fica no mundo. Andar sobe um pouco, sem cruzar o meio.
    const bash = fp.actionT > 0 ? Math.sin((1 - fp.actionT / (fp.actionLen || 0.4)) * Math.PI) : 0;
    fp.shieldLift = (fp.shieldLift || 0) + (((moving && !shatter) ? 1 : 0) - (fp.shieldLift || 0)) * Math.min(1, dt * 5);
    const lift = shatter ? 0 : fp.shieldLift;
    fp.root.position.set(-0.30 + lift * 0.02, -0.30 + lift * 0.045, -0.66 - bash * 0.16);
    fp.root.rotation.set(0.14 - bash * 0.4, 0.22, 0.05);
    const g = fp.guns[TAMPA]; if (g && g.userData.setStage && !(fp.breakT > 0)) g.userData.setStage(shieldStage(p.shieldHp));
  }
  if (vib) { fp.root.position.x += rand(-1, 1) * vib; fp.root.position.y += rand(-1, 1) * vib; fp.root.rotation.z += rand(-1, 1) * vib * 2; }
  if (ins !== INS_ZERO) { // inspecionar: soma a pose em cima de tudo (mãos são filhas do root e seguem juntas)
    fp.root.position.x += ins.x; fp.root.position.y += ins.y; fp.root.position.z += ins.z;
    fp.root.rotation.x += ins.rx; fp.root.rotation.y += ins.ry; fp.root.rotation.z += ins.rz;
    const bar = ins.spin && fp.guns[p.weapon] && fp.guns[p.weapon].userData.barrels; if (bar) bar.rotation.z += dt * 10 * (1 - ins.k); // minigun: canos rodam
  }
  // Red dot: o ponto emissivo fica no centro da tela. A correção corre depois do idle pra ele não escapar.
  if (dotRig && dotRig.userData.aim && ins === INS_ZERO) {
    const k = ads * ads * (3 - 2 * ads);
    if (k > 0.02) {
      fp.root.rotation.x *= (1 - k); fp.root.rotation.y *= (1 - k); fp.root.rotation.z *= (1 - k);
      fp.root.updateMatrixWorld(true);
      const wp = dotRig.userData.aim.getWorldPosition(fp._dotWp || (fp._dotWp = new V3()));
      fp.root.position.x -= wp.x * k; fp.root.position.y -= wp.y * k;
    }
  }
  fp.root.visible = !window.__hideFp;
  const revOn = !!w.revolver;
  const revK = p.reloadEnd > gameTime ? clamp(1 - (p.reloadEnd - gameTime) / (w.reload || 1), 0, 1) : -1;
  stepCapataz(dt, { time: gameTime, dual: revOn && !!w.akimbo, on: revOn, reload: revK, reloadKey: p.reloadStartT || 0, ads, inspect: revOn && fp.ins && !fp.ins.out ? Math.min(1, fp.ins.t / INSPECT_DUR) : -1 });
  fp.flashT -= dt; fp.flash.visible = fp.flashT > 0 && !w.revolver && !w.gift;
  { const nfx = p ? natalFxFor(p, p.weapon) : null; fp.flash.material.color.setHex(nfx ? nfx.flash : 0xfff27a); } fp.flash.position.set(w.rocket ? 0.04 : 0, w.rocket ? 0.056 : 0.01, w.flashZ); fp.flash.scale.setScalar(w.rocket ? 2.2 : w.scope ? 1.6 : w.spin ? 1.4 : 1).z *= 2; fp.flash.rotation.z = Math.random() * 3;
  fp.root.visible = p.alive && !scoped() && !p.soul && !quartelOn(); // Quartel: mão livre, sem arma // com a luneta a arma some; alma sugada: sem arma na mão
  sampleSaberTrail();
  tabletK += (tabletWant - tabletK) * Math.min(1, dt * 7);
  radioK += (radioWant - radioK) * Math.min(1, dt * 7);
  if (!predator) { // escolha de alvos dos killstreaks de área: mesmo notebook, mesma subida
    const pick = isTacticalTargetOpen();
    if (pick && !laptopKsPick) { laptopKsPick = true; laptopWant = 1; }
    else if (!pick && laptopKsPick) { laptopKsPick = false; laptopWant = 0; }
  }
  laptopK += (laptopWant - laptopK) * Math.min(1, dt * 8);
  fp.tablet.visible = tabletK > 0.04; fp.radio.visible = radioK > 0.04; fp.laptop.visible = laptopK > 0.04;
  const laptopNear = (predator && predator.phase === 'fly') || (laptopKsPick && !predator && isTacticalTargetOpen());
  laptopBig += ((laptopNear ? 1 : 0) - laptopBig) * Math.min(1, dt * 6); // pilotando: o laptop chega perto e a tela ocupa o meio da visão
  laptopScreenLive(!!predator); // a tela já mostra o míssil enquanto o laptop abre
  poseTablet(fp.tablet, tabletK); poseRadio(fp.radio, radioK); poseLaptop(fp.laptop, laptopK, laptopBig);
  syncLaptopHud(laptopWant > 0 || laptopK > 0.04); // notebook na mão: HUD em volta fica minimalista
  if (radioCall) { const talk = clamp((gameTime - radioCall.at + RADIO_CALL - 0.25) / 0.6, 0, 1) * (1 - clamp((gameTime - radioCall.at + 0.15) / 0.15, 0, 1)); fp.radio.rotation.z += Math.sin(gameTime * 26) * 0.04 * talk; fp.radio.position.y += Math.sin(gameTime * 13) * 0.006 * talk; } // falando: o rádio treme de leve perto da boca
  if (tabletK > 0.2 || radioK > 0.2 || laptopK > 0.2 || p.utilSel || ksGrupo1.isGuiding() || ksCarePackage.isBusy()) fp.root.visible = false; // guarda a arma para o tablet, o rádio ou a granada na mão
  fp.cupThrowT = Math.max(0, fp.cupThrowT - dt);
  const held = !!(p.alive && p.utilSel);
  const flick = fp.cupThrowT > 0;
  fp.cup.visible = p.alive && !flick && (p.utilSel === 'nade' || (p.charging && !p.utilSel));
  if (fp.smokeCan) fp.smokeCan.visible = p.alive && !flick && p.utilSel === 'smoke';
  if (fp.flashCan) fp.flashCan.visible = p.alive && !flick && p.utilSel === 'flash';
  fp.cupHand.visible = p.alive && (held || p.charging || flick);
  if (held && !flick) poseHeldUtil(p.charging ? chargePower() : 0);
  else if (flick && fp.cupHand.userData.arm) poseThrowArm(0, 1 - fp.cupThrowT / 0.25);
  else if (p.charging && p.alive) {
    if (fp.cup.userData.holdScale) fp.cup.scale.setScalar(fp.cup.userData.holdScale);
    poseChargeCup(chargePower());
    if (fp.cupHand.userData.arm) { fp.cupHand.scale.setScalar(1); fp.cupHand.position.copy(fp.cup.position); fp.cupHand.rotation.set(0, 0, 0); poseFPForearm(fp.cupHand, new V3(-0.32, 0.05, 0.1)); }
    else { fp.cupHand.position.copy(fp.cup.position); fp.cupHand.quaternion.copy(fp.cup.quaternion); }
    if (!reducedAnims() && !fp.cupHand.userData.arm) { // o copo que mira a trajetória não mexe; quem chacoalha é a mão
      const sh = cupHandShake(chargePower(), gameTime);
      fp.cupHand.rotation.z += sh.z; fp.cupHand.rotation.x += sh.x;
      if (sh.rattle && gameTime > (fp.cupRattle || 0)) { fp.cupRattle = gameTime + 0.22; flairCue('rattle', 0, 0.35 + chargePower() * 0.5); }
      if (chargePower() > 0.98 && !fp.cupToast) { fp.cupToast = true; flairCue('boop', 0, 0.6); }
    }
  } else { fp.cupToast = false; }
  if (!p.charging && fp.cupThrowT > 0 && fp.cupReleasePos && !fp.cupHand.userData.arm) {
    const k = 1 - fp.cupThrowT / 0.25, reach = Math.sin(k * Math.PI);
    fp.cupHand.position.copy(fp.cupReleasePos).add(new V3(0.12 * reach, 0.08 * reach - 0.3 * k * k, -0.24 * reach));
    fp.cupHand.quaternion.copy(fp.cupReleaseRot); fp.cupHand.rotation.x -= reach * 0.5;
  }
  cookieReloadStep(dt);
}

// ---------------- Recarga em 1ª pessoa (tempo = WEAPONS[i].reload, sincronizado com a recarga de verdade) ----------------
// Fuzil/pistola: inclina, pente velho cai, pente novo entra, puxa a alavanca/ferrolho. Sniper: abre o ferrolho, põe 3 balas, fecha.
// Calibre 12: cartucho por cartucho (entra pela janela) e pump no fim (interrompível). Bazuca: baixa do ombro, foguete novo entra pela boca.
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const RELOAD_SFX = { // momentos (fração do tempo de recarga) dos cliques
  rifle: [['out', 0.2], ['in', 0.7], ['charge', 0.88], ['slap', 0.5]], commando: [['out', 0.2], ['in', 0.7], ['charge', 0.88]], pistol: [['out', 0.2], ['in', 0.7], ['slide', 0.88]],
  uzi: [['out', 0.2], ['in', 0.7], ['charge', 0.88]], p90: [['out', 0.18], ['in', 0.62], ['charge', 0.88]],
  prego: [['out', 0.2], ['in', 0.68], ['slide', 0.9]],
  semi: [['out', 0.2], ['in', 0.68], ['charge', 0.88]],
  famas: [['out', 0.2], ['in', 0.7], ['charge', 0.88]],
  lmg: [['out', 0.2], ['in', 0.7], ['charge', 0.88], ['slap', 0.74]],
  disco: [['round', 0.32], ['in', 0.74], ['charge', 0.9]],
  milho: [['out', 0.22], ['in', 0.62], ['charge', 0.74], ['charge', 0.86], ['rattle', 0.4]], // sabugo sai, espiga entra, duas voltas de manivela
  besta: [['charge', 0.42], ['in', 0.9], ['bite', 0.4]],
  arco: [['charge', 0.38], ['in', 0.86], ['twang', 0.5]],
  estilingue: [['round', 0.35], ['in', 0.8], ['rattle', 0.15]], // ovo na bolsinha e o elástico encaixa
  capataz: [['clank', 0.18], ['round', 0.42], ['thunk', 0.72], ['in', 0.9], ['click', 0.55]],
  capataz2: [['clank', 0.14], ['round', 0.32], ['clank', 0.52], ['round', 0.66], ['thunk', 0.88], ['click', 0.48]],
  minigun: [['clank', 0.15], ['out', 0.25], ['in', 0.68], ['charge', 0.88], ['slap', 0.72]], // caixa sai, caixa nova engata, puxa a fita
  sniper: [['bolt', 0.12], ['round', 0.4], ['round', 0.53], ['round', 0.66], ['bolt', 0.86], ['blow', 0.08]],
  canhao: [['bolt', 0.1], ['round', 0.38], ['round', 0.52], ['slap', 0.48], ['bolt', 0.86], ['grunt', 0.2]],
  carabina: [['bolt', 0.12], ['round', 0.4], ['round', 0.55], ['bolt', 0.86], ['whistle', 0.7]],
  bazooka: [['clank', 0.2], ['slide', 0.55], ['thunk', 0.8], ['in', 0.92], ['oink', 0.5]],
  saco: [['cloth', 0.12], ['cloth', 0.45], ['jingle', 0.62], ['thunk', 0.88]], // saco abre, presentes entram, sininho, amarra
  ray: [['out', 0.18], ['ray', 0.45], ['in', 0.8]], // célula sai, carga de energia, célula nova
};
// Recarga gravada (CC0, ver CREDITS.md): cada momento vira um trecho curto; sem o arquivo, o sintetizado de antes.
const RELOAD_SMP = { out: 'rl-out', in: 'rl-in', charge: 'rl-charge', slide: 'rl-charge', bolt: 'rl-bolt', round: 'rl-round', clank: 'rl-clank', thunk: 'rl-thunk', cloth: 'rl-cloth', ray: 'rl-ray' };
const RELOAD_LV = Math.pow(10, (-28 + 36.5) / 20); // recarga sintetizada saía ~-36 LUFS: sobe pro alvo de -28
function reloadSfx(w, v = 1, dist = 0, pan = 0) {
  if (sniperSfx.handles(w.key) && sniperSfx.reload(w.key, v, dist, pan, emitterOut())) return;
  const pt = curTrim; curTrim = pt * RELOAD_LV;
  try { reloadCues(w, v, pan); } finally { curTrim = pt; }
}
function reloadCues(w, v, pan) {
  for (const [k, f] of RELOAD_SFX[w.key] || []) { const d = f * w.reload;
    if (RELOAD_SMP[k] && smp(RELOAD_SMP[k], v, { delay: d, pan, rate: k === 'slide' ? 1.15 : 1 })) continue;
    if (k === 'jingle') { const pt = curTrim; curTrim = 1; try { sfx.giftJingle(v); } finally { curTrim = pt; } continue; }
    if (k === 'cloth') { noise(0.12, 900, 0.2 * v, 'bandpass', d); continue; }
    if (k === 'ray') { tone('sine', 180, 720, 0.35, 0.08 * v, d); continue; }
    if (k === 'out') { tone('square', 520, 400, 0.04, 0.1 * v, d); noise(0.05, 2400, 0.25 * v, 'bandpass', d); }
    else if (k === 'in') { noise(0.06, 1600, 0.4 * v, 'bandpass', d); tone('square', 300, 240, 0.05, 0.14 * v, d); }
    else if (k === 'charge' || k === 'slide') { noise(0.05, 3000, 0.3 * v, 'bandpass', d); tone('square', 700, 600, 0.04, 0.1 * v, d); noise(0.05, 3600, 0.3 * v, 'bandpass', d + 0.09); tone('square', 820, 700, 0.03, 0.1 * v, d + 0.09); }
    else if (k === 'bolt') { tone('square', 420, 380, 0.04, 0.1 * v, d); noise(0.07, 2400, 0.3 * v, 'bandpass', d + 0.06); }
    else if (k === 'round') { tone('triangle', 1500, 1300, 0.03, 0.08 * v, d); noise(0.03, 4000, 0.15 * v, 'highpass', d); }
    else if (k === 'clank') { tone('square', 180, 120, 0.08, 0.14 * v, d); noise(0.1, 900, 0.3 * v, 'lowpass', d); }
    else if (k === 'thunk') { noise(0.12, 500, 0.6 * v, 'lowpass', d); tone('sine', 140, 70, 0.12, 0.25 * v, d); }
    else flairCue(k, d, v); // oink, tapa, mordida, chocalho: detalhes, somem com animações reduzidas
  }
}
const _wp = new V3();
function playMag(mag, base, dir, k, outDist, inDist) {
  if (k > 0.16 && k < 0.3) mag.position.copy(base).addScaledVector(dir, sstep(0.16, 0.26, k) * outDist);
  if (k >= 0.24 && !fp.dropped) { fp.dropped = true; mag.position.copy(base).addScaledVector(dir, outDist); dropMag(mag); }
  if (k >= 0.26 && k < 0.45) mag.visible = false;
  if (k >= 0.45 && k < 0.72) mag.position.copy(base).addScaledVector(dir, (1 - sstep(0.45, 0.7, k)) * inDist);
}
function dropMag(src) { // pente velho caindo (cópia do mesh), some em 0,8 s
  fp.root.updateMatrixWorld(true); src.getWorldPosition(_wp);
  const m = new THREE.Mesh(src.geometry, src.material); m.position.copy(_wp); m.quaternion.copy(src.getWorldQuaternion(new THREE.Quaternion())); m.scale.setScalar(0.62);
  fpScene.add(m); fp.drops.push({ m, vel: new V3(0.15, -0.3, 0.05), spin: new V3(rand(-4, 4), 0, rand(-6, 6)), t: 0 });
  window.__magDrops = (window.__magDrops || 0) + 1;
}
function ejectBrass(key) {
  if (reducedAnims() || !fp.brass) return;
  const port = brassPort(key); if (!port) return;
  fp.brass.position.set(port[0], port[1], port[2]);
  fp.brass.visible = true; ejectCase(fp.brass); fp.brass.visible = false;
}
const pigGeo = new THREE.SphereGeometry(0.035, 6, 5);
function spawnPigSmoke() { // fumaça em forma de porquinho: corpo, focinho, orelhas. Poucas esferas, somem em ~1 s.
  if (reducedAnims()) return;
  const origin = camera.localToWorld(new V3(0.02, -0.02, -0.7));
  const spots = [[0, 0, 0, 1.3], [0.07, 0.01, 0.02, 0.7], [-0.05, 0.03, 0, 0.55], [0.11, -0.01, 0.03, 0.45], [0.02, 0.07, 0, 0.4], [-0.03, 0.065, 0.01, 0.4]];
  for (const s of spots) {
    const m = new THREE.Mesh(pigGeo, new THREE.MeshBasicMaterial({ color: 0xf7f7f7, transparent: true, opacity: 0.75, depthWrite: false }));
    m.position.copy(origin).add(new V3(s[0], s[1], s[2]));
    scene.add(m);
    particles.push({ mesh: m, vel: new V3(s[0] * 0.15, 0.22, -0.05), life: 0.95, t: 0, kind: 'smoke', s0: s[3] });
  }
  sfx.oink(0.45, 1.25);
}
function ejectCase(src) { // cápsula pulando pra direita a cada tiro da FAMAS
  fp.root.updateMatrixWorld(true); src.getWorldPosition(_wp);
  const m = new THREE.Mesh(src.geometry, src.material); m.position.copy(_wp); m.quaternion.copy(src.getWorldQuaternion(new THREE.Quaternion())); m.scale.setScalar(0.62);
  fpScene.add(m); fp.drops.push({ m, vel: new V3(rand(0.7, 1.0), rand(0.5, 0.8), rand(0.05, 0.25)), spin: new V3(rand(8, 14), 0, rand(-10, 10)), t: 0.35 });
}
function fpReload(p, w, dt) {
  const out = { dip: 0, tilt: 0, pitch: 0, yaw: 0 }, i = p.weapon, on = p.reloadEnd > gameTime;
  for (let j = fp.drops.length - 1; j >= 0; j--) { const d = fp.drops[j]; d.t += dt; d.vel.y -= 5 * dt; d.m.position.addScaledVector(d.vel, dt); d.m.rotation.x += d.spin.x * dt; d.m.rotation.z += d.spin.z * dt; if (d.t > 0.8) { fpScene.remove(d.m); fp.drops.splice(j, 1); } }
  // posições de descanso
  fp.rMag.position.set(0, -0.15, -0.12); fp.rMag.rotation.z = 0; fp.rMag.visible = true; fp.rCh.position.z = 0.08; fp.cMag.position.set(0, -0.15, -0.12); fp.cMag.rotation.z = 0; fp.cMag.visible = true; fp.cCh.position.z = 0.08; fp.pMag.position.set(0, -0.14, 0.035); fp.pMag.rotation.z = 0; fp.pMag.visible = true;
  fp.uMag.position.set(0, -0.16, -0.02); fp.uMag.rotation.z = 0; fp.uMag.visible = true; fp.uCh.position.set(0.055, 0.045, 0.02);
  fp.p90Mag.position.set(0, 0.09, -0.02); fp.p90Mag.rotation.z = 0; fp.p90Mag.visible = true; fp.p90Ch.position.set(0.06, 0.02, 0.18);
  fp.nStrip.position.set(0.04, 0.09, 0.04); fp.nStrip.visible = true;
  fp.semiMag.position.set(0, -0.12, 0.04); fp.semiMag.rotation.x = 0.1; fp.semiMag.rotation.z = 0; fp.semiMag.visible = true; fp.semiCh.position.set(0.07, 0.07, 0.12);
  fp.famasMag.position.set(0, -0.15, 0.27); fp.famasMag.rotation.z = 0; fp.famasMag.visible = true; fp.famasCh.position.set(0, 0.105, -0.12);
  if (fp.lmgMag) fp.lmgMag.rotation.z = 0;
  if (fp.mgBox) { fp.mgBox.position.set(-0.16, -0.08, 0.05); fp.mgBox.rotation.z = 0; fp.mgBox.visible = true; }
  fp.discLoaded.position.set(0, 0.09, -0.42); fp.discLoaded.visible = p.mag[DISC_W] > 0; fp.discLoaded.userData.body.rotation.y += dt * 5;
  if (fp.guns[RAY] && fp.guns[RAY].userData.lamp) {
    const lamp = fp.guns[RAY].userData.lamp, tier = survOn() ? papTierOf(p, RAY) : 0;
    lamp.color.setHex([0x39ff6a, 0xc6e07a, 0xff8eb0, 0xffe28a][tier] || 0x39ff6a);
    lamp.intensity = p.weapon === RAY ? 0.35 + Math.sin(gameTime * 16) * 0.18 : 0;
  }
  fp.discLoaded.userData.lights.forEach((l, k) => { l.visible = Math.floor(gameTime * 6 + k) % 2 === 0; });
  fp.cornCob.position.set(0, 0.2, -0.02); fp.cornCob.rotation.set(0, 0, 0); fp.cornCob.visible = true;
  fp.cornKernels.forEach((g, j) => { g.visible = j < Math.ceil(p.mag[CORN_W] / WEAPONS[CORN_W].mag * 10); }); // a espiga vai ficando pelada
  fp.cornCrankT = Math.max(0, fp.cornCrankT - dt); fp.cornCrank.rotation.x = -(1 - fp.cornCrankT / 0.2) * Math.PI * 2; // volta inteira por tiro (termina em 2π = posição de descanso)
  fp.cornBits.forEach((b, j) => { b.position.y = b.userData.y0 + Math.abs(Math.sin(gameTime * 9 + j * 1.7)) * (0.006 + fp.cornCrankT * 0.12); });
  fp.giftTossT = Math.max(0, (fp.giftTossT || 0) - dt);
  if (fp.giftSack) {
    const toss = fp.giftTossT > 0 ? Math.sin((1 - fp.giftTossT / 0.28) * Math.PI) : 0;
    fp.giftSack.userData.sack.rotation.set(0.85 + toss * 0.55, 0.15, 0.35 - toss * 0.12);
    if (fp.giftLoaded) fp.giftLoaded.visible = p.weapon !== GIFT_W || (p.mag[GIFT_W] > 0 && !(p.reloadEnd > gameTime && p.weapon === GIFT_W));
  }
  fp.sShell.visible = false; fp.sRound.visible = false; fp.loadRocket.visible = false;
  if (!on || w.melee || w.revolver) { fp.reloadKey = 0; return out; } // revólver: o tambor abre no viewmodel, sem o mergulho do pente
  if (on && cookieReloadSkin(p) && !reducedAnims()) { fp.reloadKey = p.reloadStartT || 0; return out; } // Biscoito de Gengibre: recarga 'comer e desembalar', sem tirar o pente
  if (w.shellReload) { // Calibre 12: inclinada; cada cartucho sobe até a janela e entra quando o servidor/cliente conta +1
    out.dip = 0.35; out.tilt = 0.5;
    const cycle = w.reload, ph = clamp(1 - (p.reloadEnd - gameTime) / cycle, 0, 1);
    if (p.reserve[i] > 0 && p.mag[i] < w.mag) { fp.sShell.visible = ph > 0.1; const a = sstep(0.1, 0.9, ph); fp.sShell.position.set(0.06 * (1 - a), -0.2 + 0.13 * a, 0.06 - 0.08 * a); fp.sShell.rotation.x = -0.6 * (1 - a); }
    return paintReload(out, w, ph);
  }
  const k = clamp(1 - (p.reloadEnd - gameTime) / w.reload, 0, 1);
  const key = p.reloadStartT || 0; if (fp.reloadKey !== key) { fp.reloadKey = key; fp.dropped = false; }
  const env = sstep(0, 0.14, k) * (1 - sstep(0.86, 1, k));
  if (i === CORN_W) { // Lança-Milho: inclina, o sabugo pula do funil, espiga nova desce girando e a manivela dá duas voltas
    out.tilt = -env * 0.4; out.dip = env * 0.15; out.pitch = env * 0.2; out.yaw = env * 0.15;
    const cob = fp.cornCob, base = new V3(0, 0.2, -0.02);
    if (k > 0.14 && k < 0.26) cob.position.copy(base).y += sstep(0.14, 0.24, k) * 0.12;
    if (k >= 0.24 && !fp.dropped) { fp.dropped = true; dropMag(fp.cornCore); }
    if (k >= 0.26 && k < 0.42) cob.visible = false;
    if (k >= 0.42 && k < 0.66) { cob.position.copy(base).y += (1 - sstep(0.42, 0.64, k)) * 0.22; cob.rotation.y = (1 - sstep(0.42, 0.64, k)) * 3; fp.cornKernels.forEach((g) => { g.visible = true; }); }
    if (k >= 0.66) fp.cornKernels.forEach((g) => { g.visible = true; }); // espiga nova cheia
    fp.cornCrank.rotation.x = -sstep(0.7, 0.95, k) * Math.PI * 4;
    out.pitch += 0.06 * sstep(0.62, 0.65, k) * (1 - sstep(0.65, 0.74, k)); // tranco da espiga encaixando
  } else if (i === DISC_W) { // Disco: vira a boca pra cima, um disco novo sobe flutuando e encaixa no berço
    out.tilt = env * 0.3; out.dip = env * 0.18; out.pitch = env * 0.25;
    if (k > 0.3) { const a = sstep(0.3, 0.75, k); fp.discLoaded.visible = true; fp.discLoaded.position.set(0.12 * (1 - a), 0.09 - 0.3 * (1 - a), -0.42 + 0.1 * (1 - a)); fp.discLoaded.userData.body.rotation.y += dt * 20 * (1 - a); }
    else fp.discLoaded.visible = false;
  } else if (i === FAMAS) { // bullpup: levanta a traseira pra mostrar o pente atrás do cabo, troca, bate o pente e puxa a alavanca da alça
    const base = fp.famasMag.position.clone();
    out.tilt = env * 0.45; out.dip = -env * 0.22; out.yaw = -env * 0.3; out.pitch = -env * 0.24;
    playMag(fp.famasMag, base, new V3(0, -1, 0.3).normalize(), k, 0.14, 0.3);
    out.pitch += 0.07 * sstep(0.68, 0.71, k) * (1 - sstep(0.71, 0.8, k)); // tranco do pente encaixando
    const pull = sstep(0.82, 0.88, k) * (1 - sstep(0.9, 0.97, k));
    fp.famasCh.position.z = -0.12 + pull * 0.13; out.yaw += pull * 0.06;
  } else if (i === 0 || i === PISTOL || i === UZI || i === P90 || i === NAIL || i === SEMI || i === LMG || i === COMMANDO) { // pente (uzi embaixo, P90 por cima, furadeira no pente de pregos, semi embaixo, LMG na caixa de fita, Commando igual ao fuzil)
    const mag = i === 0 ? fp.rMag : i === COMMANDO ? fp.cMag : i === PISTOL ? fp.pMag : i === UZI ? fp.uMag : i === P90 ? fp.p90Mag : i === NAIL ? fp.nStrip : i === LMG ? fp.lmgMag : fp.semiMag;
    const base = mag.position.clone();
    const dir = (i === P90 ? new V3(0, 1, 0.08) : i === NAIL ? new V3(1, -0.25, 0.05) : new V3(0, -1, i === 0 ? -0.2 : -0.2)).normalize();
    out.tilt = env * (i === P90 ? -0.4 : 0.5); out.dip = env * 0.24; out.yaw = env * (i === NAIL ? -0.16 : 0.12);
    if (i === P90) out.pitch = env * 0.18;
    playMag(mag, base, dir, k, i === P90 ? 0.16 : 0.12, i === P90 ? 0.26 : 0.28);
    const pull = sstep(0.84, 0.9, k) * (1 - sstep(0.92, 0.98, k));
    if (i === 0) fp.rCh.position.z = 0.08 + pull * 0.1;
    else if (i === COMMANDO) fp.cCh.position.z = 0.08 + pull * 0.1;
    else if (i === PISTOL) fp.slide.position.z = pull * 0.08;
    else if (i === UZI) fp.uCh.position.z = 0.02 + pull * 0.08;
    else if (i === P90) fp.p90Ch.position.z = 0.18 + pull * 0.06;
    else if (i === SEMI) fp.semiCh.position.z = 0.12 + pull * 0.07;
    else if (i === LMG) fp.lmgCh.position.z = 0.1 + pull * 0.08;
  } else if (i === MINIGUN) { // Minigun: tomba pra direita, a caixa de munição cai, a nova sobe e engata; no fim gira os canos na mão
    out.tilt = -env * 0.35; out.dip = env * 0.3; out.yaw = env * 0.1;
    playMag(fp.mgBox, fp.mgBox.position.clone(), new V3(-0.3, -1, 0).normalize(), k, 0.14, 0.3);
    if (k > 0.82 && fp.mini) fp.mini.barrels.rotation.z += dt * 18 * (1 - sstep(0.82, 1, k)); // engatilha girando os canos
  } else if (w.bolt) { // Sniper: ferrolho
    out.tilt = env * 0.35; out.dip = env * 0.15; out.yaw = -env * 0.1;
    const open = sstep(0.08, 0.16, k) * (1 - sstep(0.84, 0.92, k)), back = sstep(0.15, 0.24, k) * (1 - sstep(0.78, 0.86, k));
    // ferrolho do modelo da sniper na mão (sniper-view.js): abre e puxa (0→0,58), segura aberto enquanto entram as balas, empurra e fecha (0,58→1)
    const g = fp.guns[i], ak = k < 0.78 ? 0.58 * sstep(0.06, 0.26, k) : 0.58 + 0.42 * sstep(0.78, 0.94, k);
    if (g && g.userData.boltHand) { poseSniperBolt(g, ak); g.userData.boltHand.visible = true; fp.fpRef.arms.visible = false; out.boltHand = true; }
    const rest = (g && g.userData.boltRest) || { x: 0.055, y: 0.03, z: 0.12 };
    if (g && fp.sRound.parent !== g) g.add(fp.sRound);
    for (const c of [0.4, 0.53, 0.66]) if (k > c - 0.12 && k < c) { const a = sstep(c - 0.12, c, k); fp.sRound.visible = true; fp.sRound.position.set(rest.x + 0.085 - 0.14 * a, rest.y - 0.07 + 0.09 * a, rest.z + 0.04 - 0.06 * a); }
  } else if (w.gift) { // Saco: agita, some o presente da boca e um novo entra pela abertura
    out.tilt = env * 0.35; out.dip = env * 0.18; out.yaw = env * 0.2;
    if (fp.giftLoaded) {
      if (k >= 0.2 && k < 0.55) fp.giftLoaded.visible = false;
      if (k >= 0.55) { fp.giftLoaded.visible = true; fp.giftLoaded.position.set(0.03, 0.12 + (1 - sstep(0.55, 0.85, k)) * 0.18, -0.14); }
      else fp.giftLoaded.position.set(0.03, 0.12, -0.14);
    }
    if (fp.giftSack) fp.giftSack.userData.sack.rotation.set(0.85 + Math.sin(k * 16) * env * 0.15, 0.15, 0.35);
  } else if (w.rocket) { // Bazuca: baixa do ombro e carrega pela boca
    out.dip = env * 0.55; out.pitch = env * 0.35; out.tilt = -env * 0.15;
    fp.rocketTip.visible = k > 0.8;
    if (k > 0.35 && k <= 0.8) { const a = sstep(0.4, 0.8, k); fp.loadRocket.visible = true; fp.loadRocket.position.set(0, 0.06 - 0.28 * (1 - a), -1.62 - 0.95 * (1 - a)); fp.loadRocket.rotation.set(0.3 * (1 - a), Math.PI, 0); }
  } else if (i === EGG_W) { // estilingue: abaixa um pouco, a mão traz um ovo novo de baixo e assenta na bolsinha
    out.dip = env * 0.22; out.pitch = env * -0.12; out.tilt = env * 0.2;
    const g = fp.guns[i]; if (g && g.userData.reloadEgg) g.userData.reloadEgg(sstep(0.3, 0.78, k));
  } else if (i === CROSS || i === BOW) {
    out.dip = env * (i === BOW ? 0.2 : 0.12); out.pitch = env * (i === BOW ? -0.18 : -0.04); if (i === CROSS) out.tilt = env * 0.2; // besta: ponta desce de leve e inclina; a mão puxa a corda à vista
  }
  return paintReload(out, w, k);
}
function paintReload(out, w, k) {
  if (reducedAnims()) return out;
  const fl = reloadFlourish(w.key, k, fp.reloadVar || 0);
  out.dip += fl.dip; out.tilt += fl.tilt; out.pitch += fl.pitch; out.yaw += fl.yaw;
  if (fl.wobble && fp.sShell.visible) fp.sShell.position.x += fl.wobble;
  if (fl.magSpin) {
    const mag = w.key === 'rifle' ? fp.rMag : w.key === 'commando' ? fp.cMag : w.key === 'pistol' ? fp.pMag : w.key === 'uzi' ? fp.uMag : w.key === 'p90' ? fp.p90Mag : w.key === 'semi' ? fp.semiMag : w.key === 'famas' ? fp.famasMag : w.key === 'lmg' ? fp.lmgMag : w.key === 'minigun' ? fp.mgBox : null;
    if (mag && mag.visible) mag.rotation.z = fl.magSpin;
  }
  if (fl.slap > 0.6 && (fp.reloadVar || 0) > 0.92 && fp.pigKey !== fp.reloadKey && (w.key === 'bazooka' || w.key === 'minigun' || w.key === 'lmg')) { fp.pigKey = fp.reloadKey; fp.pigAt = gameTime; } // ovo: um porquinho de fumaça, uma vez por recarga
  return out;
}

// animações da faca em 1ª pessoa: parada (balanço), sacar (sobe girando), golpe (arco da direita pra esquerda), estocada (recua e fura)
const KNIFE_ANIM = { slash: 0.32, stab: 0.5 };
function knifeAnim(dt) {
  const kr = fp.kr, kp = fp.kpiv; fp.knifeT += dt; fp.knifeDrawT = Math.max(0, fp.knifeDrawT - dt);
  let px = 0, py = Math.sin(gameTime * 1.7) * 0.006, pz = 0, rx = Math.sin(gameTime * 1.3) * 0.015, ry = 0, rz = 0;
  const L = KNIFE_ANIM[fp.knifeKind], k = fp.knifeT / L;
  const mesh = kp.children.find((c) => c.userData.knifeSkin);
  if (mesh?.userData.knifeKind === 'candy-cane') {
    const scale = reducedAnims() ? 0.35 : 1;
    const motion = k < 1
      ? candyCaneHit(fp.knifeKind, k)
      : candyCaneDraw(1 - fp.knifeDrawT / (MELEE.draw + 0.1));
    kr.position.set(motion.x * scale, py + motion.y * scale, motion.z * scale);
    kr.rotation.set(rx + 0.86 + motion.rx * scale, motion.ry * scale, 0);
    kp.rotation.z = motion.rz * scale;
    return;
  }
  if (k < 1) {
    const ease = (x) => x * x * (3 - 2 * x);
    if (fp.knifeKind === 'slash') {
      if (k < 0.22) { const a = ease(k / 0.22); px += 0.12 * a; py += 0.08 * a; ry += 0.7 * a; rz -= 0.35 * a; }
      else if (k < 0.55) { const a = ease((k - 0.22) / 0.33); px += 0.12 - 0.5 * a; py += 0.08 - 0.14 * a; pz -= 0.12 * Math.sin(a * Math.PI); ry += 0.7 - 1.8 * a; rz += -0.35 + 0.95 * a; rx -= 0.3 * Math.sin(a * Math.PI); }
      else { const a = ease((k - 0.55) / 0.45); px += -0.38 * (1 - a); py += -0.06 * (1 - a); ry += -1.1 * (1 - a); rz += 0.6 * (1 - a); }
    } else {
      if (k < 0.3) { const a = ease(k / 0.3); pz += 0.14 * a; py -= 0.03 * a; rx += 0.25 * a; }
      else if (k < 0.5) { const a = ease((k - 0.3) / 0.2); pz += 0.14 - 0.5 * a; py += -0.03 + 0.06 * a; px -= 0.06 * a; rx += 0.25 - 0.45 * a; }
      else { const a = ease((k - 0.5) / 0.5); pz += -0.36 * (1 - a); py += 0.03 * (1 - a); px -= 0.06 * (1 - a); rx -= 0.2 * (1 - a); }
    }
  }
  if (fp.knifeDrawT > 0) { const d = fp.knifeDrawT / (MELEE.draw + 0.1); py -= 0.35 * d; rx += 0.9 * d; rz += 1.6 * d; }
  if (!reducedAnims() && k < 1 && fp.knifeKind === 'slash') { const ex = knifeExtra(fp.knifeVar || 0, Math.min(1, k)); px += ex.x; py += ex.y; pz += ex.z; rx += ex.rx; ry += ex.ry; rz += ex.rz; }
  kr.position.set(px, py, pz); kr.rotation.set(rx, ry, 0); kp.rotation.z = rz;
  if (mesh && mesh.userData.bflyBlade && !fp.ins) { // na inspeção o flick segue o relógio do I, não o do saque
    const attacking = k < 1;
    if (attacking || reducedAnims()) fp.bflyT = BFLY_DUR;
    else if (fp.bflyT < BFLY_DUR) fp.bflyT += dt;
    poseButterfly(mesh, !(fp.bflyT < BFLY_DUR) ? 1 : fp.bflyT / BFLY_DUR);
  }
}
const _kSpinQ = new THREE.Quaternion(), _kAxisQ = new THREE.Quaternion(), _kAxisX = new V3(1, 0, 0), _kPivot = new V3(), _kMoved = new V3();
function knifeSpinPivot(mesh) {
  const p = mesh && mesh.userData && mesh.userData.spinPivot;
  if (p) return p;
  if (mesh && mesh.userData && mesh.userData.knifeKind === 'skeleton') return SKELETON_HOLE;
  return { x: 0, y: 0, z: KARAMBIT_RING_Z };
}
// Gira a faca em torno do furo (skeleton) ou da argola (karambit), sem deslocar o ponto de apoio do dedo.
function applyKnifePivot(mesh, spin) {
  if (!mesh.userData.restQ) { mesh.userData.restQ = mesh.quaternion.clone(); mesh.userData.restP = mesh.position.clone(); }
  const moving = Math.abs(spin) > 1e-4;
  if (!moving && !mesh.userData.insHeld) return;
  mesh.userData.insHeld = moving;
  mesh.quaternion.copy(mesh.userData.restQ);
  mesh.position.copy(mesh.userData.restP);
  if (!moving) return;
  _kSpinQ.identity().multiply(_kAxisQ.setFromAxisAngle(_kAxisX, spin));
  mesh.quaternion.multiply(_kSpinQ);
  const s = mesh.scale.x || 1, piv = knifeSpinPivot(mesh);
  _kPivot.set(piv.x, piv.y, piv.z);
  _kMoved.copy(_kPivot).applyQuaternion(_kSpinQ);
  _kPivot.sub(_kMoved).multiplyScalar(s).applyQuaternion(mesh.userData.restQ);
  mesh.position.add(_kPivot);
}
// Inspeção da faca: skeleton gira no furo grande; karambit na argola; butterfly no pino; baioneta no pulso.
function poseKnifeInspect(ins) {
  const kp = fp.kpiv, kr = fp.kr;
  if (!kp || !kr) return;
  const mesh = kp.children.find((c) => c.userData.knifeSkin);
  const kind = (mesh && mesh.userData.knifeKind) || 'chef';
  const fancy = !reducedAnims();
  const w = ins && ins.fade != null ? ins.fade : 1;
  const local = knifeInspectLocal(fancy ? kind : (mesh && mesh.userData.bflyBlade ? 'butterfly' : 'chef'), fancy ? ((ins && ins.k) || 0) : 0);
  // Visual first-person hold only: the old hand and normal I/attacks stay intact.
  if (kind === "bayonet") {
    const attackDur = KNIFE_ANIM[fp.knifeKind] || 0;
    const attack = attackDur ? THREE.MathUtils.smoothstep(fp.knifeT, attackDur * 0.75, attackDur) : 1;
    const draw = 1 - THREE.MathUtils.smoothstep(fp.knifeDrawT, 0, MELEE.draw + 0.1);
    const idle = attack * draw * (fp.ins ? 1 - w : 1);
    kp.rotation.z += 1.25 * idle;
  }
  kp.rotation.x = local.finger ? (ins.flip || 0) : 0;
  kr.position.x += local.x * w; kr.position.y += local.y * w; kr.position.z += local.z * w;
  kr.rotation.x += local.rx * w; kr.rotation.y += local.ry * w; kr.rotation.z += local.rz * w;
  if (!mesh) return;
  if (mesh.userData.bflyBlade) {
    if (mesh.userData.insHeld && mesh.userData.restQ) { mesh.quaternion.copy(mesh.userData.restQ); mesh.position.copy(mesh.userData.restP); mesh.userData.insHeld = false; }
    if (!fp.ins || !fancy) return;
    poseButterfly(mesh, local.flick, local.show * w);
    fp.bflyT = BFLY_DUR; // ao soltar o I, o saque não repete o flick
    return;
  }
  let spin = fancy ? fadeFullTurn(local.spin, w) : 0;
  if (Math.abs(spin) < 1e-3 || Math.abs(spin - Math.PI * 2) < 1e-3) spin = 0; // volta fechada: 2π é o descanso, sem erro de seno
  applyKnifePivot(mesh, spin);
}
const BFLY_DUR = 0.95;
function startButterfly() {
  const mesh = fp.kpiv && fp.kpiv.children.find((c) => c.userData.knifeSkin);
  if (!mesh || !mesh.userData.bflyBlade || reducedAnims()) return;
  fp.bflyT = 0;
}

// ---------------- Mira (botão direito) ----------------
const hpBar = document.getElementById('hpbar');
const adsVig = document.getElementById('adsvig'), crossEl = document.getElementById('crosshair');
function adsSeconds(entering) {
  const w = player ? gunOf(player, player.weapon) : null;
  if (entering && w && w.adsIn > 0) return w.adsIn;
  return ADS_TIME;
}
function updateAds(dt, want) {
  ads = clamp(ads + (want ? 1 : -1) * dt / adsSeconds(want), 0, 1);
  const e = ads * ads * (3 - 2 * ads); // suavizado — FOV, vinheta e a arma usam o mesmo relógio
  const held = gunOf(player, player ? player.weapon : 0);
  const target = held.adsFov;
  const fov = BASE_FOV + (target - BASE_FOV) * e;
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const sc = scoped(); const scopeEl = $('scope');
  const throughDot = !!(held.redDot && ads >= 0.45 && player && player.alive && !emote.on);
  scopeEl.classList.toggle('hidden', !sc || emote.on); crossEl.classList.toggle('hidden', !!sc || emote.on || throughDot);
  const rd = $('reddot'); if (rd) rd.classList.toggle('hidden', !throughDot);
  scopeEl.classList.remove('torresmo', 'canhao', 'carabina');
  const scopeStyle = player && WEAPONS[player.weapon].scopeStyle;
  if (scopeStyle) scopeEl.classList.add(scopeStyle);
  adsVig.style.opacity = emote.on || sc || held.redDot ? 0 : e.toFixed(3);
  crossEl.style.transform = `translate(-50%,-50%) scale(${(1 - 0.45 * e).toFixed(3)})`;
  crossEl.classList.toggle('ads', e > 0.5);
}
function scopeGate() {
  const w = player && WEAPONS[player.weapon];
  return w && w.scopeAt > 0 ? w.scopeAt : 0.85;
}
// sempre booleano: classList.toggle('hidden', undefined) vira toggle simples e a mira piscava a cada quadro (armas sem luneta)
const scoped = () => !!(player && player.alive && WEAPONS[player.weapon].scope && ads >= scopeGate() && !(fp.actionT > 0 && WEAPONS[player.weapon].bolt));
function resetAds() { $('scope').classList.add('hidden'); const rd = $('reddot'); if (rd) rd.classList.add('hidden'); crossEl.classList.remove('hidden'); ads = 0; camera.fov = BASE_FOV; camera.updateProjectionMatrix(); adsVig.style.opacity = 0; crossEl.style.transform = ''; crossEl.classList.remove('ads'); }

// ---------------- Jogador ----------------
const fwd = new V3(), right = new V3();
const sparkGeo = new THREE.SphereGeometry(0.015, 5, 4);
function saberSparks(pos, n = 4) {
  if (!pos) return;
  let p0 = pos.clone ? pos.clone() : new V3(pos.x || 0, pos.y || 0, pos.z || 0);
  const camDist = p0.distanceTo(camera.position);
  if (camDist < 1.25) {
    const away = p0.clone().sub(camera.position);
    if (away.lengthSq() < 1e-6) away.set(-Math.sin(player && player.yaw || 0), 0.15, -Math.cos(player && player.yaw || 0));
    p0 = camera.position.clone().addScaledVector(away.normalize(), 1.35);
  }
  const count = Math.min(n, 5);
  const nearCam = camDist < 1.6;
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff1c2 : 0xffc4d0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.copy(p0); scene.add(m);
    const vel = new V3(rand(-1, 1), rand(0.35, 1.1), rand(-1, 1)).normalize().multiplyScalar(rand(1.1, 2.6));
    if (nearCam) { const away = p0.clone().sub(camera.position); if (away.lengthSq() > 1e-4 && vel.dot(away) < 0) vel.addScaledVector(away.normalize(), 2); }
    particles.push({ mesh: m, vel, life: rand(0.08, 0.14), t: 0, kind: 'spark' });
  }
}
// Rastro fino na cena da arma (mesmo espaço da lâmina). Some em ~0,15 s. Não vai pro mundo: uma linha na frente da câmera cobria o alvo.
const SABER_TRAIL_LIFE = 0.15;
const saberTrailLines = [null, null];
const saberTrailPts = [[], []];
const _tip = new V3();
function saberTrailLine(i) {
  if (saberTrailLines[i]) return saberTrailLines[i];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 3), 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffd5e0, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true }));
  line.frustumCulled = false; line.visible = false; line.renderOrder = 6; fpScene.add(line);
  saberTrailLines[i] = line; return line;
}
function sampleSaberTrail() {
  const p = player, g = p && fp.guns[p.weapon], st = p && p.saber;
  const now = gameTime;
  const hot = !!(p && p.alive && isSaber(p.weapon) && g && g.visible && fp.root.visible && (fp.actionT > 0 || (st && (st.dashUntil > now || st.spinUntil > now))));
  if (hot) {
    fp.root.updateWorldMatrix(true, true);
    const holds = g.userData.twin ? [g, g.userData.twin] : [g];
    const spin = st && st.spinUntil > now;
    holds.forEach((h, i) => {
      if (holds.length > 1 && !spin && fp.saberMode !== 'dash' && fp.saberSide !== i) return;
      _tip.set(0, 0, -0.83); h.localToWorld(_tip);
      if (_tip.z > -0.45) return; // ponta encostada na lente: não risca a tela
      const bag = saberTrailPts[i];
      const last = bag[bag.length - 1];
      const dist = last ? last.p.distanceTo(_tip) : 1;
      if (last && dist > 1.4) bag.length = 0; // a pose pulou: não liga dois pontos distantes
      if (!last || dist > 0.015) bag.push({ p: _tip.clone(), t: now });
    });
  }
  for (let i = 0; i < 2; i++) {
    const bag = saberTrailPts[i];
    while (bag.length && now - bag[0].t > SABER_TRAIL_LIFE) bag.shift();
    const line = saberTrailLine(i), attr = line.geometry.attributes.position, arr = attr.array;
    const n = Math.min(bag.length, 16), start = bag.length - n;
    line.visible = n > 1;
    for (let k = 0; k < 16; k++) {
      const q = bag[Math.min(bag.length - 1, start + Math.max(0, k))] ;
      const v = q ? q.p : _tip;
      arr[k * 3] = v.x; arr[k * 3 + 1] = v.y; arr[k * 3 + 2] = v.z;
    }
    line.geometry.setDrawRange(0, n);
    attr.needsUpdate = true;
    if (n > 1) line.geometry.computeBoundingSphere();
  }
}
function saberSpace(e) { return e && e.isPlayer ? 'aim' : 'model'; }
function saberForward(e) {
  const f = aimForward(e.yaw, saberSpace(e));
  return { x: f.x, z: f.z };
}
function swingSaber(p) {
  const prof = saberProfile(WEAPONS[p.weapon]); if (!prof) return null;
  const st = ensureSaber(p);
  const sw = commitSwing(st, gameTime, prof); if (!sw) return null;
  p.nextFire = st.nextSwing;
  p.saberCombo = sw.idx;
  if (p.isPlayer) {
    fp.actionT = fp.actionLen = Math.min(0.42, sw.rate);
    fp.saberSide = WEAPONS[p.weapon].dual ? sw.idx % 2 : 0;
    fp.saberMode = sw.idx === 2 ? 'fin' : 'swing';
    fp.saberVar = reducedAnims() ? 0 : (sw.idx === 2 ? 1 : (Math.random() < EGG_P ? 3 : (sw.idx === 1 ? 2 : 0)));
  }
  if (!p.isPlayer) p.swingT = 0;
  saberSfx.swing(sw.idx === 2 ? 1.25 : 1);
  const origin = p.isPlayer ? camera.position.clone() : center(p, EYE);
  const forward = saberForward(p);
  if (online && p.isPlayer) { netEv(['sw', v3a(origin), [forward.x, 0, forward.z], +(performance.now() / 1000).toFixed(3)]); return sw; }
  const hit = saberArcLocal(p, origin, forward, sw.dmg, sw.reach, sw.arc);
  if (hit) saberSfx.clash();
  return sw;
}
function saberArcLocal(p, origin, forward, dmg, reach, arc) {
  const eye = origin.isVector3 ? origin : new V3(origin.x, origin.y, origin.z);
  const targets = [];
  for (const e of entities) {
    if (e === p || !e.alive || friends(e, p)) continue;
    if (!losClear(center(p, EYE), center(e, 1))) continue;
    targets.push({ e, x: e.pos.x, z: e.pos.z });
  }
  const hits = targetsInArc({ x: eye.x, z: eye.z }, forward, reach, arc, targets);
  for (const h of hits) {
    const met = meleeOnShield(h.e, modelYaw(h.e), p.pos, dmg, 'saber');
    applyShieldHurt(h.e, met.shield, met.blocked);
    if (met.dmg > 0) damage(h.e, met.dmg, p, p.weapon, false);
    if (p.isPlayer && (met.dmg > 0 || met.blocked > 0)) saberSparks(center(h.e, 1.05), 4);
  }
  return hits.length > 0;
}
function saberRadiusLocal(p, dmg, radius) {
  const o = center(p, 1); let n = 0;
  for (const e of entities) {
    if (e === p || !e.alive || friends(e, p)) continue;
    if (Math.abs(e.pos.y - p.pos.y) > 1.7) continue;
    if (Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) > radius) continue;
    if (!losClear(o, center(e, 1))) continue;
    const met = meleeOnShield(e, modelYaw(e), p.pos, dmg, 'saber');
    applyShieldHurt(e, met.shield, met.blocked);
    if (!(met.dmg > 0)) continue;
    damage(e, met.dmg, p, p.weapon, false); n++;
    saberSparks(center(e, 1), 10);
  }
  if (n && p.isPlayer) saberSfx.spinHit();
  return n;
}
function saberDash(p) {
  const prof = saberProfile(WEAPONS[p.weapon]); if (!prof || !p.alive || p.stunUntil > gameTime || spawnShielded(p)) return false;
  const st = ensureSaber(p);
  const res = tryDash(st, gameTime, prof, saberForward(p)); if (!res) return false;
  p.nextFire = Math.max(p.nextFire, st.nextSwing);
  if (p.isPlayer) { fp.actionT = fp.actionLen = res.dur; fp.saberMode = 'dash'; shake = Math.max(shake, 0.12); }
  if (!p.isPlayer) p.swingT = 0;
  saberSfx.dash();
  if (online && p.isPlayer) netEv(['sd', +res.dx.toFixed(3), +res.dz.toFixed(3), +(performance.now() / 1000).toFixed(3)]);
  return true;
}
function saberSpecial(p) {
  const prof = saberProfile(WEAPONS[p.weapon]); if (!prof || !p.alive || p.stunUntil > gameTime || spawnShielded(p)) return false;
  const st = ensureSaber(p);
  const res = trySpecial(st, gameTime, prof); if (!res) return false;
  const forward = saberForward(p);
  if (p.isPlayer) { fp.actionT = fp.actionLen = res.kind === 'spin' ? res.dur : 0.28; fp.saberMode = res.kind; shake = Math.max(shake, res.kind === 'spin' ? 0.16 : 0.08); }
  if (res.kind === 'spin') { saberSfx.spin(); if (!p.isPlayer) p.saberSpinUntil = gameTime + res.dur; if (online && p.isPlayer) netEv(['ss', [forward.x, 0, forward.z], +(performance.now() / 1000).toFixed(3)]); return true; }
  saberSfx.throw();
  const origin = p.isPlayer ? camera.position.clone() : center(p, EYE);
  if (online && p.isPlayer) { netEv(['ss', [forward.x, 0, forward.z], +(performance.now() / 1000).toFixed(3)]); return true; }
  spawnBladeLocal(p, origin, forward, res);
  return true;
}
function spawnBladeLocal(owner, origin, dir, spec) {
  const mesh = makeWorldSaber(); mesh.scale.setScalar(1.15); scene.add(mesh);
  const pos = origin.isVector3 ? origin.clone() : new V3(origin.x, origin.y, origin.z);
  pos.add(new V3(dir.x, 0, dir.z).multiplyScalar(0.55));
  blades.push({ owner, pos, dir: new V3(dir.x, 0, dir.z), phase: 'out', traveled: 0, t: 0, spec, mesh, hit: new Set(), backHit: new Set() });
  mesh.position.copy(pos);
}
const blades = [];
function stepBladesLocal(dt) {
  for (let i = blades.length - 1; i >= 0; i--) {
    const b = blades[i], spec = b.spec, owner = b.owner;
    b.t += dt;
    if (!owner || !owner.alive || b.t > spec.life + 0.2) { endBladeLocal(i, false); continue; }
    if (b.phase === 'back') {
      const eye = center(owner, 1.2);
      const to = eye.clone().sub(b.pos); const L = to.length() || 1;
      b.dir.copy(to).divideScalar(L);
      if (L < 0.85) { endBladeLocal(i, true); saberSfx.catch(); continue; }
    }
    const step = spec.speed * (b.phase === 'back' ? 1.15 : 1) * dt;
    const wall = wallDistance(b.pos, b.dir, step + 0.05);
    let hit = null;
    for (const t of entities) {
      if (t === owner || !t.alive || friends(t, owner)) continue;
      const bag = b.phase === 'back' ? b.backHit : b.hit;
      if (bag.has(t)) continue;
      for (const [y, r] of [[1.5, 0.5], [0.8, 0.58]]) {
        const tt = raySphere(b.pos, b.dir, center(t, y), r + spec.radius);
        if (tt > 0 && tt <= step + 0.05 && (!wall || tt < wall.distance) && (!hit || tt < hit.tt)) hit = { t, tt };
      }
    }
    if (hit) {
      (b.phase === 'back' ? b.backHit : b.hit).add(hit.t);
      const at = b.pos.clone().addScaledVector(b.dir, hit.tt);
      saberSparks(at, 12); saberSfx.clash();
      if (!b.net) damage(hit.t, b.phase === 'back' ? spec.backDmg : spec.outDmg, owner, SABER, false);
    }
    if (wall && b.phase === 'out') { b.phase = 'back'; b.dir.multiplyScalar(-1); b.dir.y = 0.05; b.dir.normalize(); saberSparks(b.pos.clone(), 6); continue; }
    b.pos.addScaledVector(b.dir, step);
    if (b.phase === 'out') { b.traveled += step; if (b.traveled >= spec.range) b.phase = 'back'; }
    b.mesh.position.copy(b.pos);
    b.mesh.lookAt(b.pos.clone().add(b.dir));
    b.mesh.rotateZ(gameTime * 18);
  }
}
function endBladeLocal(i, caught) {
  const b = blades[i];
  if (b.owner && b.owner.saber) catchBlade(b.owner.saber);
  scene.remove(b.mesh);
  blades.splice(i, 1);
  if (caught) saberSparks(b.pos.clone(), 5);
}
function deflectLocal(proj, dt, speed) {
  if (online || (proj.guardSkip && gameTime < proj.guardSkip)) return false;
  const pos = proj.pos, dir = proj.dir || (proj.vel ? proj.vel.clone().normalize() : null);
  if (!pos || !dir) return false;
  const sp = proj.vel ? proj.vel.length() : speed;
  const to = pos.clone().addScaledVector(dir, sp * dt);
  for (const e of entities) {
    if (!e.alive || e === proj.owner) continue;
    const touch = bladeTouch(e.pos, e.yaw, saberSpace(e), pos, to, dir, gameTime, ensureSaber(e), isSaber(e.weapon));
    if (!touch) continue;
    payProjectile(e.saber, gameTime, touch.perfect);
    const nd = new V3(touch.dir.x, touch.dir.y, touch.dir.z);
    if (proj.vel) proj.vel.copy(nd).multiplyScalar(Math.max(0.01, sp));
    if (proj.dir && proj.dir.copy) proj.dir.copy(nd);
    if (touch.perfect) proj.owner = e;
    proj.guardSkip = gameTime + 0.3;
    saberSfx.parry(touch.perfect); saberSparks(pos.clone(), touch.perfect ? 16 : 8);
    if (proj.mesh && proj.mesh.lookAt) proj.mesh.lookAt(pos.clone().add(nd));
    return true;
  }
  return false;
}
function saberPreMove(p, dt) {
  if (!p || !p.alive || !isSaber(p.weapon)) return;
  stepOneSaber(p, dt, !!online);
}
function stepLocalSabers(dt) {
  if (!online) for (const e of entities) if (e !== player && e.alive && isSaber(e.weapon)) stepOneSaber(e, dt, false);
  stepBladesLocal(dt); // online a lâmina é só visual; o dano fica no servidor
}
function stepOneSaber(e, dt, netPlayer) {
  const st = ensureSaber(e), prof = saberProfile(WEAPONS[e.weapon]); if (!prof) return;
  const holding = e.isPlayer ? rightDown && e.stunUntil <= gameTime && fp.actionT <= 0 && gameTime >= st.lockUntil : !!st.wantBlock;
  stepStamina(st, gameTime, dt, holding);
  if (e.isPlayer && netPlayer) {
    const bit = st.blocking ? 1 : 0;
    if (bit !== e.saberNetBlock) { e.saberNetBlock = bit; netEv(['sbg', bit, +(performance.now() / 1000).toFixed(3)]); }
  }
  if (gameTime < st.dashUntil) {
    const rate = st.dashDist / Math.max(0.05, st.dashDur || 0.16);
    e.vel.x = st.dashDir.x * rate; e.vel.z = st.dashDir.z * rate;
  }
  if (!netPlayer && !st.dashStruck && gameTime >= st.dashStrikeAt) {
    st.dashStruck = true;
    const D = prof.dash;
    if (saberArcLocal(e, center(e, EYE), st.dashDir, D.dmg, D.reach, D.arc)) saberSfx.clash();
  }
  if (!netPlayer) {
    const tick = spinDue(st, gameTime, prof);
    if (tick) saberRadiusLocal(e, tick.dmg, tick.radius);
  }
}
function botSaberThink(b, t, dist) {
  const prof = saberProfile(WEAPONS[b.weapon]); if (!prof || b.stunUntil > gameTime || spawnShielded(b)) return;
  const st = ensureSaber(b);
  const skill = botSkill(b.reaction, b.accuracy);
  if (gameTime >= (b.saberPlanUntil || 0)) {
    let foes = 0;
    for (const o of entities) if (o !== b && o.alive && !friends(o, b) && Math.hypot(o.pos.x - b.pos.x, o.pos.z - b.pos.z) <= (prof.spin ? prof.spin.radius : 3)) foes++;
    const gun = !!(t && WEAPONS[t.weapon] && !WEAPONS[t.weapon].melee);
    b.saberPlan = botPlan(skill, {
      dist, dual: !!WEAPONS[b.weapon].dual, foesNear: foes, gun, hp: b.hp,
      dashReady: gameTime >= st.dashReady, specialReady: gameTime >= st.specialReady && !st.bladeOut,
      canBlock: gameTime >= st.lockUntil && st.stam > 22, inReach: dist <= prof.reach + 0.15, roll: Math.random(),
    });
    b.saberPlanUntil = gameTime + (b.saberPlan.block ? b.saberPlan.blockSeconds || 0.25 : 0.28);
  }
  const plan = b.saberPlan || {};
  let block = !!plan.block;
  if (block && plan.blockSeconds <= 0.22 && st.blocking && gameTime - st.blockAt > SABER_KIT.block.parry) block = false;
  st.wantBlock = block;
  if (plan.dash && gameTime >= st.dashReady) saberDash(b);
  else if (plan.special) saberSpecial(b);
  else if (plan.swing && dist <= prof.reach + 0.2) swingSaber(b);
}
// Arco: segura o clique para puxar a corda. Soltar cedo sai fraco; no talo, mais forte. A besta continua no clique.
// Minigun: qualquer botão embala (0,6 s); só o esquerdo atira, e só embalada. Cada tiro esquenta; no talo trava, solta vapor e só volta fria.
function updateMinigun(p, dt, w) {
  const S = w.spin, free = p.reloadEnd <= gameTime && p.switchEnd <= gameTime && p.stunUntil <= gameTime && !p.charging;
  const want = free && !p.mgHot && (mouseDown || rightDown);
  if (want !== !!p.mgWant) { p.mgWant = want; if (online) netEv(['mgs', want ? 1 : 0, +(performance.now() / 1000).toFixed(3)]); if (want && (p.mgSpin || 0) < 0.3) sfx.mgStart(); else if (!want && (p.mgSpin || 0) > 0.5) sfx.mgStop(); }
  p.mgSpin = clamp((p.mgSpin || 0) + (want ? dt / S.up : -dt / S.down), 0, 1);
  const firing = p.mgFiring = want && mouseDown && p.mgSpin >= 1;
  if (!firing) { p.mgHeat = Math.max(0, (p.mgHeat || 0) - S.cool * dt); if (p.mgHot && p.mgHeat <= 0) p.mgHot = false; }
  if (p.mgHot) mgSteam(dt);
  if (!firing || gameTime < p.nextFire) return;
  if (p.mag[MINIGUN] <= 0) { sfx.empty(); p.nextFire = gameTime + 0.25; startReload(p); return; }
  p.mag[MINIGUN]--; p.nextFire = gameTime + w.rate; p.invulnUntil = Math.min(p.invulnUntil, gameTime);
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion), moving = Math.hypot(p.vel.x, p.vel.z) > 1 || !p.onGround;
  const spread = w.spread * (moving ? 1.35 : 1) * (1 + (p.mgHeat || 0) * 0.5); // quente abre um pouco
  fire(p, camera.position.clone(), dir, MINIGUN, spread, camera.localToWorld(new V3(0.16, -0.24, -1.0)));
  sfx.minigun(); fp.kick = Math.min(0.05, fp.kick + 0.012); fp.flashT = 0.035; shake = Math.max(shake, 0.07); ejectCase(fp.mgCase);
  applyShotRecoil(p, w);
  p.mgHeat = (p.mgHeat || 0) + S.heat; if (p.mgHeat >= 1) { p.mgHeat = 1; p.mgHot = true; p.mgFiring = false; sfx.steam(); flashMsg('Minigun superaqueceu!'); }
  window.__lastShot = { dir: dir.toArray(), origin: camera.position.toArray(), spread, w: MINIGUN }; window.__mgShots = (window.__mgShots || 0) + 1; // testes
  if (p.mag[MINIGUN] === 0) startReload(p);
}
// vapor saindo dos canos quentes (fumaça clara na boca da arma, no mundo)
const mgSteamGeo = new THREE.SphereGeometry(0.06, 6, 5);
function mgSteam(dt) { fp.steamAcc = (fp.steamAcc || 0) + dt; while (fp.steamAcc > 0.05) { fp.steamAcc -= 0.05; const m = new THREE.Mesh(mgSteamGeo, new THREE.MeshBasicMaterial({ color: 0xf4f4f4, transparent: true, opacity: 0.6, depthWrite: false })); m.position.copy(camera.localToWorld(new V3(0.16 + rand(-0.04, 0.04), -0.2, -0.95))); scene.add(m); particles.push({ mesh: m, vel: new V3(rand(-0.2, 0.2), rand(0.6, 1.1), rand(-0.2, 0.2)), life: rand(0.6, 0.9), t: 0, kind: 'smoke', s0: rand(1, 1.6) }); window.__mgSteam = (window.__mgSteam || 0) + 1; } }
function releaseBow(p) {
  const w = WEAPONS[BOW];
  const can = p.alive && p.reloadEnd <= gameTime && p.switchEnd <= gameTime && p.stunUntil <= gameTime && !p.charging && p.mag[BOW] > 0 && gameTime >= p.nextFire;
  if (!can) { p.bowDraw = 0; return; }
  if (mouseDown && !p.bowDraw) p.bowDraw = gameTime;
  const tap = !p.bowDraw && !mouseDown && clickLatch && performance.now() - clickLatch < 250;
  const release = !!p.bowDraw && !mouseDown;
  if (!tap && !release) return;
  const k = tap ? 0 : clamp((gameTime - p.bowDraw) / (w.draw || 0.7), 0, 1);
  p.bowDraw = 0; firedThisPress = true; clickLatch = 0;
  p.mag[BOW]--; p.nextFire = gameTime + w.rate; p.invulnUntil = Math.min(p.invulnUntil, gameTime);
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  const spread = w.spread * (1.7 - k);
  const muzzle = camera.localToWorld(new V3(0.2, -0.18, -0.9));
  const force = 0.35 + 0.95 * k;
  fire(p, camera.position.clone(), dir, BOW, spread, muzzle, force);
  gunShot(w, 1, 0, 0, shotTier(p, BOW)); fp.kick = Math.min(0.14, fp.kick + w.recoil * (1.2 + k)); fp.flashT = 0.04; fp.stringT = 0.14;
  launchShaft(muzzle, dir, 16 + 26 * k);
  p.pitch = clamp(p.pitch + w.recoil * (0.35 + k), -1.5, 1.5);
  window.__lastShot = { dir: dir.toArray(), origin: camera.position.toArray(), spread, w: BOW, force };
  if (p.mag[BOW] === 0) startReload(p);
}
// Estilingue: segura o clique pra esticar o elástico e solta pra lançar o ovo (sem clarão, sem traçante, quase sem barulho)
function releaseEgg(p) {
  const w = WEAPONS[EGG_W];
  const can = p.alive && p.reloadEnd <= gameTime && p.switchEnd <= gameTime && p.stunUntil <= gameTime && !p.charging && gameTime >= p.nextFire;
  if (can && p.mag[EGG_W] <= 0) { p.eggDraw = 0; if (mouseDown && !firedThisPress) { firedThisPress = true; sfx.empty(); p.nextFire = gameTime + 0.25; startReload(p); } return; }
  if (!can) { p.eggDraw = 0; return; }
  if (mouseDown && !p.eggDraw) { p.eggDraw = gameTime; sfx.estica(); }
  const tap = !p.eggDraw && !mouseDown && clickLatch && performance.now() - clickLatch < 250;
  const release = !!p.eggDraw && !mouseDown;
  if (!tap && !release) return;
  const k = tap ? 0 : clamp((gameTime - p.eggDraw) / (w.draw || 0.55), 0, 1);
  p.eggDraw = 0; firedThisPress = true; clickLatch = 0;
  p.mag[EGG_W]--; p.nextFire = gameTime + w.rate; p.invulnUntil = Math.min(p.invulnUntil, gameTime);
  const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  launchEgg(p, camera.localToWorld(new V3(0.12, -0.1, -0.6)), dir, k);
  sfx.estilingue(); fp.kick = Math.min(0.1, fp.kick + w.recoil * (1 + k)); fp.stringT = 0.14;
  window.__lastShot = { dir: dir.toArray(), origin: camera.position.toArray(), spread: 0, w: EGG_W, force: k };
  if (p.mag[EGG_W] === 0) startReload(p);
}
function shootRevolver(p, w, latched) {
  if (p.charging || p.stunUntil > gameTime || p.switchEnd > gameTime || p.reloadEnd > gameTime) return;
  if (!p.handAt) p.handAt = [-9, -9];
  const rLatched = !rightDown && rightLatch && performance.now() - rightLatch < 250;
  const hands = [];
  if (w.akimbo) {
    if ((mouseDown || latched) && !firedThisPress) hands.push(0);
    if (((rightDown && !rightStale) || rLatched) && !rightFired) hands.push(1);
  } else if ((mouseDown || latched) && !firedThisPress && gameTime >= p.nextFire) hands.push(0);
  for (const h of hands) {
    const clock = w.akimbo ? (p.handAt[h] || 0) : p.nextFire;
    if (gameTime < clock) continue;
    const mark = () => { if (h === 0) { firedThisPress = true; clickLatch = 0; } else { rightFired = true; rightLatch = 0; } };
    if (rounds(p, p.weapon, h) <= 0) {
      mark(); sfx.empty();
      if (w.akimbo ? drumsEmpty(p, p.weapon) : true) startReload(p);
      continue;
    }
    mark();
    spendRound(p, p.weapon, h);
    if (w.akimbo) p.handAt[h] = gameTime + w.rate; else p.nextFire = gameTime + w.rate;
    p.invulnUntil = Math.min(p.invulnUntil, gameTime);
    const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
    const moving = Math.hypot(p.vel.x, p.vel.z) > 1 || !p.onGround;
    const mv = w.moveSpread ?? 1.55;
    const spread = w.spread * (moving ? mv - ads * (mv - 1) * 0.67 : 1) * (1 - (1 - w.adsSpread) * ads);
    const side = h === 1 ? -1 : 1;
    const muzzle = camera.localToWorld(new V3((w.akimbo ? 0.16 * side : 0.2 * (1 - ads)), -0.16 + ads * 0.05, -0.85));
    fire(p, camera.position.clone(), dir, p.weapon, spread, muzzle, 1, h);
    gunShot(w, 1, 0, 0, shotTier(p, p.weapon)); noteCapataz('shot', { hand: h, dual: !!w.akimbo });
    fp.kick = Math.min(0.22, fp.kick + w.recoil * 2.4);
    applyShotRecoil(p, w);
    shake = Math.max(shake, w.akimbo ? 0.07 : 0.12);
    window.__lastShot = { dir: dir.toArray(), origin: camera.position.toArray(), spread, w: p.weapon, hand: h };
  }
}
function applyShotRecoil(p, w, shotScoped = false) {
  kickRecoil(p, w, gameTime, ads, shotScoped);
  camera.rotation.set(p.pitch, p.yaw, 0);
}
function enterDownLocal(e) {
  if (!e || e.down || online) return;
  beginDown(e, gameTime);
  e.reloadEnd = 0; e.switchEnd = 0; e.charging = false;
  if (e === player && emote.on) stopEmote();
  armDownPistol(e);
  if (e === player) { const msg = $('centermsg'); if (msg) { msg.textContent = ''; msgTimer = 0; } }
}
function armDownPistol(e) {
  if (!e.downSnapWeapon && e.loadSnap) e.downSnapWeapon = e.loadSnap.weapon;
  setWeapon(e, DOWNED.pistol);
}
function standUpLocal(e) {
  finishRevive(e);
  e.invulnUntil = gameTime + INVULN;
  e.downBlend = 0;
  setWeapon(e, e.weapon);
  if (e.model) { e.model.group.rotation.x = 0; e.model.group.rotation.order = 'XYZ'; }
  if (e === player) { flashMsg('De pé, com as armas de antes.'); if (state === 'playing') lockPointer(); }
}
let downMem = { allDownAt: 0 };
function stepDownOffline(dt) {
  if (online || !survOn() || state !== 'playing') return;
  const humans = entities.filter((e) => e.isPlayer && !e.zt);
  for (const h of humans) h.revHold = !!((keys[DOWNED.key] || (h === player && padHold.revive)) && h.alive && !h.down);
  const res = stepDowned(humans, dt, gameTime, (a, b) => losClear(new V3(a.x, a.y, a.z), new V3(b.x, b.y, b.z)), downMem, (h) => DOWNED.hold * (isHistoria(mode) ? coveiroScale(h) : 1));
  for (const t of res.up) standUpLocal(t);
  for (const t of res.bleed) { t.downFinal = true; t.down = false; t.hp = 0; kill(t, t.lastAttacker, t.weapon, false); }
}
function downShoot(p) {
  if (emote.on) stopEmote();
  if (p.weapon !== DOWNED.pistol) setWeapon(p, DOWNED.pistol);
  const w = WEAPONS[DOWNED.pistol];
  const latched = !mouseDown && clickLatch && performance.now() - clickLatch < 250;
  if ((mouseDown || latched) && !firedThisPress && gameTime >= p.nextFire) {
    firedThisPress = true; clickLatch = 0;
    if ((p.downMag | 0) <= 0) { sfx.empty(); p.nextFire = gameTime + 0.25; return; }
    p.downMag--; p.nextFire = gameTime + w.rate;
    const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
    const origin = new V3(p.pos.x, p.pos.y + DOWNED.eye, p.pos.z);
    fire(p, origin, dir, DOWNED.pistol, w.spread * 1.15, origin.clone());
    gunShot(w, 1, 0, 0, 0);
    fp.kick = Math.min(0.14, fp.kick + w.recoil * 2.5);
    window.__lastShot = { dir: dir.toArray(), origin: origin.toArray(), spread: w.spread, w: DOWNED.pistol, down: true };
  }
}
function steerHistoriaAim(p, dt) {
  let best = null, bestScore = 1e9;
  const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
  for (const e of entities) {
    if (!e.zt || !e.alive) continue;
    const dx = e.pos.x - p.pos.x, dy = (e.pos.y + 1.55 * (e.size || 1)) - (p.pos.y + 1.6), dz = e.pos.z - p.pos.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.6 || dist > 42) continue;
    const flat = Math.hypot(dx, dz) || 1;
    const ang = Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / flat)));
    if (ang > 0.85) continue;
    const score = ang * 10 + dist * 0.03;
    if (score < bestScore) { bestScore = score; best = { dx, dy, dz, dist }; }
  }
  if (!best) return;
  const yaw = Math.atan2(-best.dx, -best.dz);
  const pitch = Math.atan2(best.dy, Math.hypot(best.dx, best.dz));
  const dyaw = Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw));
  const k = Math.min(1, dt * 14);
  p.yaw += dyaw * k;
  p.pitch = clamp(p.pitch + (pitch - p.pitch) * k, -1.2, 1.2);
}
function updatePlayer(dt) {
  const p = player;
  if (quartelOn()) { mouseDown = false; rightDown = false; utilArm = null; } // Quartel: ninguém atira, mira nem saca granada
  if (p && p.demoForward) keys.KeyW = true;
  if (p && p.demoBlock) rightDown = true;
  // Consome o toque mesmo no ar: segurar Espaço não rearma o pulo ao aterrissar.
  const jumpPressed = !!keys.Space || padHold.jump; keys.Space = false;
  if (brOn() && brControl(p, dt, jumpPressed)) return;
  if (noclipLive()) {
    flyNoclip(p, dt);
    stepRecoil(p, dt, gameTime);
    stepFlinch(dt);
    camera.position.set(p.pos.x, p.pos.y + eyeHeight(p), p.pos.z); camera.rotation.set(p.pitch, p.yaw, 0);
    if (shake > 0) shake = Math.max(0, shake - dt * 1.8);
    return;
  }
  if (!p.alive) {
    if (ac130) endAc130(false);
  if (ksDragonfire.isActive()) ksDragonfire.end(false); if (ksGrupo1.isGuiding() || ksGrupo1.isPicking()) ksGrupo1.clear(true); // o corpo no chão morreu: solta a mira da Grelha e mostra a câmera da morte (o avião continua no ar)
    if (gunner) endGunner(false); // garantia: mira do Chopper nunca sobrevive à morte (resetRewards já solta; "guiando" trava o WASD)
    if (emote.on) stopEmote();
    saberSfx.hum(false);
    if (p.charging) { p.charging = false; arcLine.visible = arcMark.visible = false; }
    deathFx(p); if (gfSpectate(dt)) { /* 3ª pessoa no aliado, depois da killcam curta */ } else if (compSpectate(dt)) { /* competitivo: só o seu time, depois de ver quem matou */ } else if (!invSpectate()) deathCam(p, dt);
    // humano não renasce sozinho: espera RESPAWN_TIME e o clique em RENASCER (ou Espaço/Enter) — ver requestRespawn()
    updateAds(dt, false);
    return;
  }
  // mira com zoom: segura o botão direito (Shift agacha; com a faca o botão direito é a estocada). No ferrolho da sniper a luneta desce pra mão aparecer.
  const guiding = !!predator || !!gunner || !!ac130 || ksGrupo1.isGuiding() || ksDragonfire.isActive();
  const ultOn = isHistoria(mode) && p.ultForm && p.ultUntil > gameTime;
  if (isHistoria(mode) && p.ultForm && !ultOn) { if (p.ultForm === 'vampiro') p.fly = 0; p.ultForm = ''; }
  const vamp = ultOn && p.ultForm === 'vampiro';
  const bebado = ultOn && p.ultForm === 'bebado';
  stepCrouch(p, (p.down || p.tank || p.big || vamp) ? 0 : (!guiding && !chatTyping() && (keys.ShiftLeft || keys.ShiftRight || padHold.crouch) ? 1 : 0), dt, PHYS);
  const bolting = fp.actionT > 0 && WEAPONS[p.weapon].bolt;
  updateAds(dt, !p.utilSel && !p.down && !guiding && !bolting && !emote.on && !isKnife(p.weapon) && !isSaber(p.weapon) && !WEAPONS[p.weapon].noAds && rightDown && p.reloadEnd <= gameTime && p.switchEnd <= gameTime); // minigun sem zoom: o botão direito só embala. Caído não mira. Granada na mão: o direito joga na força mínima.
  if (p.weapon !== MINIGUN && p.mgHeat) { p.mgHeat = Math.max(0, p.mgHeat - WEAPONS[MINIGUN].spin.cool * dt); if (p.mgHeat <= 0) p.mgHot = false; } // guardada também esfria
  saberSfx.hum(isSaber(p.weapon) && !guiding);
  if (isSaber(p.weapon) && !guiding) saberSfx.humDrive(Math.min(1, Math.hypot(p.vel.x, p.vel.z) / SPEED + (fp.actionT > 0 ? 0.65 : 0) + (p.saber && p.saber.blocking ? 0.3 : 0)));
  fwd.set(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)); right.set(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
  const wish = new V3();
  if (!guiding && (keys.KeyW || keys.ArrowUp)) wish.add(fwd); if (!guiding && (keys.KeyS || keys.ArrowDown)) wish.sub(fwd);
  if (!guiding && (keys.KeyD || keys.ArrowRight)) wish.add(right); if (!guiding && (keys.KeyA || keys.ArrowLeft)) wish.sub(right);
  if (!guiding && (padMove.x || padMove.y)) { wish.addScaledVector(fwd, -padMove.y); wish.addScaledVector(right, padMove.x); } // analógico: anda devagar com o analógico pela metade
  p.useHold = !!((keys[BOMB.KEY] || padHold.use) && p.alive && !emote.on); if (bombLock(p) || gfLock(p)) wish.set(0, 0, 0); // Bomba e Gunfight: parado na preparação
  const graveSpot = invMode() && !survOn() && p.alive && !p.down ? nearestGrave(p) : null;
  p.graveHold = !!(graveSpot && p.useHold); // Invasão Normal: cavando a cruz (mesmo E do useHold)
  if (p.graveHold) { wish.set(0, 0, 0); const dx = graveSpot.grave.x - p.pos.x, dz = graveSpot.grave.z - p.pos.z; if (dx * dx + dz * dz > 0.04) p.yaw = Math.atan2(-dx, -dz); } // cavando: olha pra cruz e não anda
  if (p.hRootUntil > gameTime) wish.set(0, 0, 0); // Pelo bem da Cheers: parado
  if (bebado) wish.set(0, 0, 0);
  if (p.eggHideUntil > gameTime) { wish.set(0, 0, 0); p.vel.x = p.vel.z = 0; } // pulou o muro: some por 10 s
  if (p.eggSeat || p.eggTrap) {
    wish.set(0, 0, 0); p.vel.x = p.vel.z = 0; p.crouch = 0.9;
    if (p.eggSeatPos) { p.pos.x = p.eggSeatPos.x; p.pos.z = p.eggSeatPos.z; }
    p.yaw = Math.PI;
  }
  if (wish.lengthSq()) { const wl = wish.length(); wish.divideScalar(Math.max(1, wl)).multiplyScalar(SPEED * (p.down ? DOWNED.speed : 1) * (p.hSpeedUntil > gameTime ? 1.5 : 1) * (isHistoria(mode) ? passoMul(p) : 1) * moveScale(WEAPONS[p.weapon], p.weapon, KNIFE, MELEE.speedMul) * (p.stunUntil > gameTime && !(p.flashUntil > gameTime) ? SHOCK.slow : 1) * (brPowers && brOn() ? brPowers.speedMul(p) : 1) * (p.ghostOn ? 1.3 : 1) * (1 - (1 - ADS_SPEED) * ads) * (1 - (1 - CROUCH.speed) * p.crouch) * (pitMode() ? pitSpeedMul() : 1))}; // caído rasteja. Em pé: faca corre; sabre anda normal; agachado anda mais devagar. Flashbang não deixa lento. Passinho do Hotmilk soma em cima. A Pocilga acelera só na reta final.
  if (pitHolding()) { wish.set(0, 0, 0); p.vel.x = p.vel.z = 0; }
  if (hideFrozen(hideS, p)) wish.set(0, 0, 0); else if (hideS && p.hider) wish.multiplyScalar(p.propLock ? 0 : HIDE.SPEED); // Docão Escondido: Caçador preso na preparação · Escondido mais lento
  if (!online) { const wasJet = !!p.jet, wasBig = !!p.big; stepCheats(p, gameTime, p.onGround); if (wasJet && !p.jet) flashMsg(p.jetGlide ? 'Jetpack acabou · descendo devagar' : 'Jetpack acabou'); if (wasBig && !p.big) flashMsg('Voltou ao tamanho normal'); }
  if (p.tank && wish.lengthSq()) wish.multiplyScalar(TANK.speed / SPEED);
  if (!online && wish.lengthSq()) wish.multiplyScalar(ksJuggernaut.speedMul(p));
  else if (p.jet && wish.lengthSq()) { const len = wish.length(); if (len > 0.01) wish.multiplyScalar(JET.horiz / len); }
  if (p.shieldDashUntil > gameTime && !bombLock(p)) wish.copy(fwd).multiplyScalar(SHIELD.charge.speed); // investida curta, na direção da mira
  const acc = p.onGround ? 14 : 4;
  p.vel.x += (wish.x - p.vel.x) * Math.min(1, acc * dt); p.vel.z += (wish.z - p.vel.z) * Math.min(1, acc * dt);
  if (bebado && p.ultAnchor) {
    p.ultAng = (p.ultAng || 0) + dt * 2.1;
    const nx = p.ultAnchor.x + Math.cos(p.ultAng) * 3.2, nz = p.ultAnchor.z + Math.sin(p.ultAng) * 3.2;
    p.vel.x = clamp((nx - p.pos.x) / Math.max(dt, 0.016), -8, 8);
    p.vel.z = clamp((nz - p.pos.z) / Math.max(dt, 0.016), -8, 8);
    p.vel.y = 0; p.yaw += dt * 2.4;
  }
  jetVertical(p, !!((spaceHold || padHold.jump) && !chatTyping() && !guiding && !bombLock(p) && !gfLock(p)), dt);
  if (vamp) {
    const up = !!((spaceHold || padHold.jump) && !chatTyping() && !guiding);
    const down = !!(keys.ShiftLeft || keys.ShiftRight || padHold.crouch);
    const target = up ? 7 : down ? -6.5 : 0;
    p.vel.y += (target - p.vel.y) * Math.min(1, 6 * dt);
    p.fly = 1;
  }
  if (!p.fly && !vamp && !bebado && !p.down && !p.tank && !guiding && !motoRiding() && jumpPressed && p.onGround && !bombLock(p) && !gfLock(p) && !p.graveHold && !(hideS && p.propLock) && !(p.hRootUntil > gameTime) && !(p.eggHideUntil > gameTime)) { p.vel.y = JUMP * (isHistoria(mode) ? molaMul(p) : 1); p.onGround = false; sfx.jump(); }
  saberPreMove(p, dt);
  p.hPhase = !!(isHistoria(mode) && p.hPhaseUntil > gameTime);
  const stepY0 = p.pos.y, stepX0 = p.pos.x, stepZ0 = p.pos.z, stepG0 = p.onGround;
  if (motoRiding()) driveLocalMoto(p, dt); else moveEntity(p, dt);
  checkFall(p); if (!p.alive) return;
  // degrau (step-up/down da física, até STEP): a câmera não pula seco, alcança o corpo em ~0,1 s. Só visual.
  // degrau = o chão mudou de altura e o piso novo é plano (rampa e relevo inclinados seguem colados, sem suavizar)
  { const sdy = p.pos.y - stepY0, sx = p.pos.x - stepX0, sz = p.pos.z - stepZ0, sh = Math.hypot(sx, sz);
    if (stepG0 && p.onGround && sh > 1e-4 && Math.abs(sdy) > 0.06 && Math.abs(sdy) <= STEP + 0.01) {
      const back = groundAt(p.pos.x - sx / sh * 0.05, p.pos.z - sz / sh * 0.05, p.pos.y + 0.01);
      if (Math.abs(back - p.pos.y) < 0.01) p.stepEase = (p.stepEase || 0) - sdy;
    } }
  if (p.stepEase) { p.stepEase = Math.max(-0.6, Math.min(0.6, p.stepEase)) * Math.exp(-16 * dt); if (Math.abs(p.stepEase) < 0.005) p.stepEase = 0; }
  const bob = (!motoRiding() && p.onGround ? Math.abs(Math.sin(fp.bob)) * 0.05 * stanceScale(p.crouch) : 0) + (p.stepEase || 0);
  stepRecoil(p, dt, gameTime);
  stepFlinch(dt);
  if (p.hAimUntil > gameTime) steerHistoriaAim(p, dt);
  camera.position.set(p.pos.x, p.pos.y + (p.down ? DOWNED.eye : (p.tank || p.big) ? cheatEye(p) : eyeHeight(p)) + (p.down || p.tank ? 0 : bob), p.pos.z); camera.rotation.set(p.pitch, p.yaw, 0);
  if (gfLock(p)) return;
  if (p.down) { downShoot(p); return; }
  if (hideS && p.hider) hideThirdPerson(p); // Escondido: câmera em 3ª pessoa pra ver o próprio disfarce
  if (quartelOn() && p.alive) quartelThirdPerson(p, dt); else quartelHideSelf(); // Quartel: 3ª pessoa, vê o próprio Docão
  if (p.alive && p.stunUntil > gameTime && !(p.flashUntil > gameTime)) { camera.rotation.x += rand(-1, 1) * 0.012; camera.rotation.y += rand(-1, 1) * 0.012; } // levou choque: mira tremendo. Flashbang só tapa a tela.
  if (shake > 0) {
    if (!guiding) { camera.position.add(new V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(shake * 0.25)); camera.rotation.z += rand(-1, 1) * shake * 0.05; }
    shake = Math.max(0, shake - dt * 1.8);
  }
  if (p.subido && subidoMotionOk() && !guiding) {
    const t = gameTime, a = SUBIDO.sway;
    camera.rotation.x += Math.sin(t * 0.85) * a;
    camera.rotation.y += Math.cos(t * 0.55) * a * 0.8;
    camera.rotation.z += Math.sin(t * 0.7) * a * 1.1;
    camera.position.x += Math.sin(t * 0.6) * SUBIDO.bob;
    camera.position.y += Math.cos(t * 0.8) * SUBIDO.bob * 0.6;
  }
  if (gunner || guiding || radioCall) p.bowDraw = p.eggDraw = 0; // killstreak/rádio no meio da puxada: solta o elástico sem atirar
  if (gunner) { updateGunnerMode(dt); return; }
  if (ac130) { updateAc130Mode(dt); return; }
  if (ksGrupo1.updateGuiding(dt)) return;
  if (ksDragonfire.isActive()) { ksDragonfire.update(dt); return; }
  if (guiding) { updatePredator(dt); if (predator) posePredatorCam(); return; }
  if (radioCall) { if (gameTime >= radioCall.at) finishRadioCall(); else return; } // chamando no rádio: sem tiro até terminar
  if (p.tank) { fireTank(p); return; }
  if (p.graveHold) { p.charging = false; p.bowDraw = 0; p.eggDraw = 0; p.burstLeft = 0; arcLine.visible = arcMark.visible = false; return; } // pá na mão: sem tiro até soltar
  if (p.soul) { p.charging = false; p.bowDraw = 0; p.eggDraw = 0; p.burstLeft = 0; arcLine.visible = arcMark.visible = false; return; } // alma sugada: zumbi não atira nem golpeia
  if (isHistoria(mode) && p.eggShock) {
    const shockLatch = !mouseDown && clickLatch && performance.now() - clickLatch < 250;
    if ((mouseDown || shockLatch) && !(p.eggShockAt > gameTime)) { firedThisPress = true; clickLatch = 0; storyShockPulse(p); }
    return;
  }
  if (bebado) { p.charging = false; p.bowDraw = 0; p.eggDraw = 0; p.burstLeft = 0; arcLine.visible = arcMark.visible = false; camera.rotation.z += Math.sin(gameTime * 8) * 0.28; return; }
  if (emote.on) { // dança: anda e olha, mas a arma não dispara até a animação acabar
    if (gameTime >= emote.until) stopEmote();
    else {
      p.charging = false; p.bowDraw = 0; p.eggDraw = 0; p.burstLeft = 0;
      arcLine.visible = arcMark.visible = false;
      return;
    }
  }
  if (p.utilSel) { arcLine.visible = arcMark.visible = false; return; } // na mão até soltar o clique: o mouseup é quem joga
  // tiro
  finishReload(p);
  const w = gunOf(p, p.weapon);
  if (spawnShielded(p) && (w.shield || w.melee || isSaber(p.weapon) || (ultOn && p.ultForm === 'frenesi'))) {
    clickLatch = 0; rightLatch = 0; return;
  }
  if (p.charging) updateArc();
  // Calibre 12: atirar interrompe a recarga cartucho a cartucho
  const canFire = p.reloadEnd <= gameTime || (w.shellReload && p.mag[p.weapon] > 0);
  if (survOn() && p.papUntil > gameTime && p.papGun === p.weapon) return; // a Papada está com a arma
  const latched = !mouseDown && clickLatch && performance.now() - clickLatch < (w.burst ? 450 : 250); // FAMAS: clique na pausa entre rajadas fica guardado pra próxima
  if (ultOn && p.ultForm === 'frenesi') {
    if ((mouseDown || latched) && p.stunUntil <= gameTime && gameTime >= p.nextFire && p.switchEnd <= gameTime) {
      firedThisPress = true; clickLatch = 0; p.nextFire = gameTime + 0.48;
      if (online) netEv(['qe', 'arm']); else if (inv) inv.frenzyArm(p);
    }
    return;
  }
  if (w.shield) { // clique = porrada; botão direito = investida (não é granada nem a tecla F)
    const rLatched = !rightDown && rightLatch && performance.now() - rightLatch < 250;
    if (!p.charging && p.stunUntil <= gameTime && p.switchEnd <= gameTime) {
      if ((mouseDown || latched) && gameTime >= p.nextFire) { firedThisPress = true; clickLatch = 0; shieldStrike(p, 0, camera.position.clone(), new V3(0, 0, -1).applyQuaternion(camera.quaternion)); }
      else if (((rightDown && !rightStale && !rightFired) || rLatched)) {
        rightFired = true; rightLatch = 0;
        if (gameTime < (p.shieldDashAt || 0)) { if (gameTime >= (p._dashEmpty || 0)) { sfx.empty(); p._dashEmpty = gameTime + 0.45; } }
        else shieldStrike(p, 1, camera.position.clone(), new V3(0, 0, -1).applyQuaternion(camera.quaternion));
      }
    }
    return;
  }
  if (isSaber(p.weapon)) {
    if (!p.charging && p.stunUntil <= gameTime && (mouseDown || latched) && gameTime >= p.nextFire && p.switchEnd <= gameTime) {
      firedThisPress = true; clickLatch = 0; swingSaber(p);
    }
    return;
  }
  if (w.melee) { // faca: clique = golpe (segurando repete), botão direito = estocada
    const rLatched = !rightDown && rightLatch && performance.now() - rightLatch < 250;
    const rHeld = rightDown && !rightStale;
    if (!p.charging && p.stunUntil <= gameTime && gameTime >= p.nextFire && p.switchEnd <= gameTime && (rHeld || rLatched || mouseDown || latched)) {
      const kind = rHeld || rLatched ? 'stab' : 'slash'; if (kind === 'stab') rightFired = true; else firedThisPress = true; clickLatch = 0; rightLatch = 0;
      fp.knifeT = 0; fp.knifeKind = kind;
      knifeAttack(p, kind, camera.position.clone(), new V3(0, 0, -1).applyQuaternion(camera.quaternion));
    }
    return;
  }
  if (w.spin) { updateMinigun(p, dt, w); return; }
  if (w.revolver) { shootRevolver(p, w, latched); return; }
  // FAMAS: um clique dispara a rajada inteira (os tiros seguintes saem mesmo soltando o botão)
  const bursting = !!(w.burst && p.burstLeft > 0 && p.burstW === p.weapon);
  if (p.weapon === BOW) releaseBow(p);
  else if (p.weapon === EGG_W) releaseEgg(p);
  else if ((mouseDown || latched || bursting) && !p.charging && p.stunUntil <= gameTime && (w.auto || bursting || !firedThisPress || latched) && gameTime >= p.nextFire && canFire && p.switchEnd <= gameTime) {
    firedThisPress = true; clickLatch = 0;
    const aim = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
    if (!online && pitMode() && pitBallShot(camera.position.x, camera.position.y, camera.position.z, aim.x, aim.y, aim.z)) {
      p.nextFire = gameTime + 0.28;
    } else if (p.mag[p.weapon] > 0) {
      if (p.reloadEnd > gameTime) p.reloadEnd = 0;
      if (w.burst) { if (!bursting) { p.burstLeft = w.burst; p.burstW = p.weapon; } p.burstLeft--; }
      p.mag[p.weapon]--; p.nextFire = gameTime + (w.burst && !p.burstLeft ? w.burstDelay : w.rate); p.invulnUntil = Math.min(p.invulnUntil, gameTime);
      if (w.burst && p.mag[p.weapon] === 0) p.burstLeft = 0;
      const shotScoped = scoped(); // captura antes de iniciar o ferrolho, que fecha a luneta
      const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
      const moving = Math.hypot(p.vel.x, p.vel.z) > 1 || !p.onGround;
      let spread;
      if (w.scope) spread = sniperSpread(scoped(), Math.hypot(p.vel.x, p.vel.z), !p.onGround, w.scopeStyle === 'torresmo', w.hipMul || 1, w.swayMul || 1); // luneta + parado = zero; Torresmo sem luneta abre bem mais
      else { const mv = w.moveSpread ?? 2.2; spread = w.spread * (moving ? mv - ads * (mv - 1) * 0.67 : 1) * (1 - (1 - w.adsSpread) * ads); } // moveSpread: quanto o cone abre andando (Calibre 12 abre pouco)
      const muzzle = scoped() ? camera.localToWorld(new V3(0, -0.12, -0.6)) : p.weapon === CROSS ? camera.localToWorld(new V3(0.25 * (1 - ads), -0.19 + ads * 0.15, -1.0)) : camera.localToWorld(new V3(0.2 * (1 - ads), -0.18 + ads * 0.06, -0.9));
      if (w.rocket) {
        const d = dir.clone(); if (spread) { d.x += rand(-1, 1) * spread; d.y += rand(-1, 1) * spread; d.normalize(); }
        launchRocket(p, camera.localToWorld(new V3(0.08 * (1 - ads), -0.05, 0)), d);
      } else if (w.disc) launchDisc(p, camera.localToWorld(new V3(0.1 * (1 - ads), -0.12, 0)), dir);
      else if (w.ray) launchRay(p, camera.localToWorld(new V3(0.06 * (1 - ads), -0.04, -0.15)), dir);
      else if (w.corn) { launchCorn(p, camera.localToWorld(new V3(0.12 * (1 - ads), -0.1, 0)), dir); fp.cornCrankT = 0.2; } // manivela dá uma volta
      else if (w.gift) { launchGift(p, camera.localToWorld(new V3(0.14 * (1 - ads), -0.08, 0)), dir); fp.giftTossT = 0.28; }
      else fire(p, camera.position.clone(), dir, p.weapon, spread, muzzle);
      gunShot(w, 1, 0, 0, shotTier(p, p.weapon)); fp.kick = Math.min(0.14, fp.kick + w.recoil * 2.5 * (w.redDot && ads >= (w.redDotAds ?? RED_DOT.ads) ? RED_DOT.visual : 1)); fp.flashT = w.rocket ? 0.08 : 0.04;
      if (p.weapon === CROSS || p.weapon === BOW) { fp.stringT = 0.14; launchShaft(muzzle, dir, p.weapon === CROSS ? 42 : 28); }
      if (w.pump) { sfx.pump(0.9, 0.3); fp.actionT = fp.actionLen = w.rate; fp.kick = 0.2; shake = Math.max(shake, 0.2); } // Calibre 12: coice e tranco de câmera mais pesados
      if (w.bolt) { playSniperBolt(w, 0.9, 0, 0); fp.actionT = fp.actionLen = w.rate; }
      if (w.burst) { fp.cycT = 0.06; fp.climb = Math.min(0.12, fp.climb + 0.04); ejectCase(fp.famasCase); } // alavanca corre, arma sobe na rajada, cápsula sai pela direita
      else if (ejectsBrass(w.key)) ejectBrass(w.key);
      if (heatsBarrel(w.key) && !w.spin) fp.lmgHeat = Math.min(1, (fp.lmgHeat || 0) + 0.045); // LMG: o cano esquenta. A minigun já tem o calor dela.
      if (w.scope) shake = Math.max(shake, 0.15);
      applyShotRecoil(p, w, shotScoped);
      window.__lastShot = { dir: dir.toArray(), origin: camera.position.toArray(), spread, w: p.weapon }; // testes
      if (p.mag[p.weapon] === 0) startReload(p);
    } else { sfx.empty(); p.nextFire = gameTime + 0.25; startReload(p); }
  }
}

// ---------------- Bots ----------------
function updateBot(b, dt) {
  if (b.zt) { updateZombie(b, dt); return; } // Invasão: zumbi (o core/servidor move)
  const m = b.model;
  if (!b.alive) {
    hideGta(b);
    deathFx(b);
    if (b.swallowedAt != null && b.swallowedAt === b.deathAt) m.group.visible = false; // engolido
    else if (b.fxDeath === b.deathAt && b.baconOk) popModel(m.group, gameTime - b.deathAt, b.yaw); // pop → puf → bacon
    else { const k = Math.min(1, (gameTime - b.deathAt) / 0.15); m.group.scale.set(1 + 0.45 * k, 1 - 0.85 * k, 1 + 0.45 * k); if (gameTime - b.deathAt > 2.2) m.group.visible = false; }
    if (!b.remote && gameTime >= b.respawnAt) respawn(b);
    return;
  }
  if (b.remote) { interpRemote(b); animateBot(b, dt); poseRemote(b, scene, gameTime); docaoLod(b); return; } // online: posição vem do servidor
  if (b.dummy) { placeDummy(b); const sp = b.travelV / Math.max(dt, 1e-3); b.vel.x = sp; animateBot(b, dt); b.vel.x = 0; return; } // Treino: não pensa nem atira
  if (hideS && (b.hider || hideFrozen(hideS, b))) { b.vel.set(0, 0, 0); b.target = null; m.group.position.copy(b.pos); m.group.rotation.y = b.yaw; if (!b.hider) animateBot(b, dt); return; } // Docão Escondido: objeto não pensa; Caçador espera a preparação
  if (!online && (bombFrozen(bombS) || (gfLive() && gunfightFrozen(gfS)))) { b.vel.set(0, 0, 0); b.useHold = false; animateBot(b, dt); return; } // Bomba e Gunfight: preparação
  if (b.frozen) { m.group.position.copy(b.pos); m.group.rotation.y = b.yaw; if (b.frozen === 'anim') animateBot(b, dt); return; } // usado só em testes ('anim': parado mas animando)
  finishReload(b);
  const mind = profileOf(b);
  b.think -= dt;
  if (b.think <= 0) {
    b.think = nextThink(mind);
    b.sloppy = Math.random() < mind.wrongGun;
    let best = null, bs = 1e9; const eye = center(b, 1.5);
    for (const o of entities) {
      if (o === b || !o.alive || friends(o, b)) continue;
      const d = o.pos.distanceTo(b.pos);
      if (hideS && o.hider && d > HIDE.SPOT_R && o !== b.lastAttacker && !(o.hideSeenUntil > gameTime)) continue; // objeto parado de longe não chama atenção
      const score = considerTarget(mind, d, { attacker: o === b.lastAttacker, player: !!o.isPlayer, hp: o.hp });
      if (score != null && score < bs && canSpot(b, o, gameTime) && losClear(eye, center(o, 1.2)) && !smoked(eye, center(o, 1.2))) { best = o; bs = score; }
    }
    if (b.empUntil > gameTime) b.think = Math.max(b.think, 0.85);
    if (b.passive || b.stunUntil > gameTime || b.flashUntil > gameTime) best = null; // atordoado ou cego pela flash não trava alvo; fumaça continua cegando
    if (best !== b.target) { b.target = best; b.aim = 0; }
    if (best) {
      b.lastSeen = best.pos.clone(); b.lastSeenAt = gameTime;
      const losPt = (a, c) => losClear(new V3(a.x, a.y, a.z), new V3(c.x, c.y, c.z));
      refreshCover(mind, b, best.pos, () => (nav ? nav.randomNode() : null), losPt, gameTime);
      if (!(b.coverUntil > gameTime)) refreshFlank(mind, b, best.pos, best.pos.distanceTo(b.pos), gameTime);
      else { b.flankUntil = 0; b.flankGoal = null; }
      const W = WEAPONS[b.weapon]; if (W && W.mag && wantPanicReload(mind, b.mag[b.weapon] / W.mag)) startReload(b);
    } else if (mind.nadeFlush && b.nades > 0 && b.lastSeen && gameTime - b.lastSeenAt < mind.nadeFlush && gameTime > b.nextNade && Math.random() < mind.nadeP) {
      botThrow(b, { pos: b.lastSeen, vel: { x: 0, y: 0, z: 0 } }); // copo no último lugar visto, não através da parede
    }
  }
  if (b.target && !b.target.alive) b.target = null;
  const t = b.target; const move = new V3(); let desiredYaw = b.yaw;
  if (t) {
    const to = t.pos.clone().sub(b.pos); to.y = 0; const dist = to.length(); to.normalize();
    desiredYaw = Math.atan2(to.x, to.z);
    const want = botWeaponFor(b, dist);
    if (want !== b.weapon && b.switchEnd <= gameTime && (b.reloadEnd <= gameTime || WEAPONS[b.weapon].shellReload)) switchWeapon(b, want);
    const range = (BOT_RANGE[b.weapon] || 10) + mind.rangeBias;
    const dy = t.pos.y - b.pos.y;
    const zg = zoneGoal(b);
    const coverOn = b.coverUntil > gameTime && b.coverGoal;
    const flankOn = !coverOn && b.flankUntil > gameTime && b.flankGoal;
    if (zg) { const st = steer(b, zg); if (st) move.add(st.multiplyScalar(1.5)); } // Dominação: vai pra zona atirando
    else if (zone || bombS || (gfS && gfS.phase === 'ot')) { /* dentro da zona / no objetivo: segura a posição, só strafe */ }
    else if (coverOn) { const st = steer(b, new V3(b.coverGoal.x, b.coverGoal.y, b.coverGoal.z)); if (st) move.add(st); } // ferido: some da linha de visão
    else if (flankOn) { const st = steer(b, new V3(b.flankGoal.x, b.flankGoal.y, b.flankGoal.z)); if (st) move.add(st); } // dá a volta em vez de correr reto
    else if (Math.abs(dy) > 1.2 && dist > 3) { const st = steer(b, t.pos); if (st) move.add(st); } // outro andar: vai pelo grafo (rampas)
    else if (isSaber(b.weapon)) { const reach = (saberProfile(WEAPONS[b.weapon]) || { reach: 2.4 }).reach; if (dist > reach - 0.15) move.add(to); botSaberThink(b, t, dist); }
    else if (isKnife(b.weapon) || WEAPONS[b.weapon].melee) { if (dist > 1.1) move.add(to); } // faca: cola no alvo
    else if (WEAPONS[b.weapon].shield) { if (dist > 1.8) move.add(to); } // tampa: chega na porrada
    else if (gfLive() && WEAPONS[b.weapon].rocket && dist < 9) move.sub(to); // bazuca: não entra na própria explosão
    else if (gfLive() && WEAPONS[b.weapon].key === 'canhao' && dist < 8) move.sub(to);
    else if (dist > range + 3) move.add(to); else if (dist < range - 3) move.sub(to);
    const faceShield = raisedAt(t, modelYaw(t), b.pos);
    b.strafeT -= dt; if (b.strafeT <= 0) { const s = rollStrafe(mind); b.strafeDir = s.dir; b.strafeT = s.t; if (s.jump && b.onGround) b.vel.y = JUMP; }
    if (mind.burstStop && b.aim > b.reaction * 0.75 && gameTime >= (b.burstAt || 0)) { b.holdUntil = gameTime + mind.burstStop; b.burstAt = gameTime + mind.burstEvery; }
    const stopping = gameTime < (b.holdUntil || 0); // contra-strafe: para um instante pra o tiro sair reto
    if (!coverOn && !stopping) move.add(new V3(to.z, 0, -to.x).multiplyScalar(b.strafeDir * mind.strafeW * (faceShield ? 2 : 1))); // tampa levantada: abre o flanco
    let nade = nadeChoice(mind, b, dist, t.pos.y - b.pos.y, gameTime);
    if (faceShield && nade === 'wait' && Math.random() < SHIELD.botNade) nade = 'throw'; // contra a tampa, o copo sai com mais vontade
    if (nade === 'throw') botThrow(b, t); else if (nade === 'wait') b.nextNade = gameTime + nadeWaitFor(mind);
    b.aim += dt;
    const sky = WEAPONS[b.weapon].shield ? null : heliAimBot(b, dist);
    let shotT = t, shotDist = dist;
    if (sky) { shotT = sky.h; shotDist = sky.d; desiredYaw = Math.atan2(sky.h.pos.x - b.pos.x, sky.h.pos.z - b.pos.z); }
    let diff = desiredYaw - b.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const needAim = b.reaction + scopeDelay(mind, b.weapon, !!WEAPONS[b.weapon].scope); // sniper: ainda demora mais pra mirar
    if (b.aim > needAim && Math.abs(diff) < (sky ? mind.aimGate + 0.25 : mind.aimGate)) botShoot(b, shotT, shotDist);
  } else {
    let goal = null;
    const hp = b.hp < 45 ? pickups.filter((p) => p.active && p.type === 'health').sort((a, c) => a.pos.distanceTo(b.pos) - c.pos.distanceTo(b.pos))[0] : null;
    const nadeP = !hp && b.nades < 2 ? pickups.filter((p) => p.active && p.type === 'grenade' && p.pos.distanceTo(b.pos) < 22).sort((a, c) => a.pos.distanceTo(b.pos) - c.pos.distanceTo(b.pos))[0] : null;
    const zg = zoneGoal(b), bc = b.hp < 60 ? nearBacon(b, 12) : null;
    const heardFresh = b.heard && gameTime - b.heardAt < mind.hearMemory;
    const seenFresh = b.lastSeen && gameTime - b.lastSeenAt < mind.memory;
    if (bc && !gfLive()) goal = bc.pos; else if (hp && b.hp < 30 && !gfLive()) goal = hp.pos; else if (zg) goal = zg; else if (zone || bombS || (gfS && gfS.phase === 'ot')) goal = b.pos; else if (hp && !gfLive()) goal = hp.pos; else if (nadeP && !gfLive()) goal = nadeP.pos;
    else if (heardFresh && (!seenFresh || b.heardAt >= b.lastSeenAt)) goal = new V3(b.heard.x, b.heard.y || b.pos.y, b.heard.z);
    else if (seenFresh) goal = b.lastSeen;
    else { if (!b.wp) b.wp = randomWaypoint(); goal = b.wp; }
    const to = goal.clone().sub(b.pos); to.y = 0;
    if (to.length() < 1.5 && Math.abs(goal.y - b.pos.y) < 0.5 && !bc) { if (goal === b.wp) b.wp = null; else if (goal === b.lastSeen) b.lastSeenAt = -99; else if (b.heard && goal.x === b.heard.x) b.heardAt = -99; }
    else { const st = steer(b, goal) || to.normalize(); move.copy(st); desiredYaw = Math.atan2(st.x, st.z); }
    const W = WEAPONS[b.weapon];
    if (W && W.revolver) { if (ammoLow(b, b.weapon)) startReload(b); }
    else if (W && W.mag && wantSafeReload(mind, b.mag[b.weapon] / W.mag)) startReload(b);
  }
  if (b.useHold) move.set(0, 0, 0); // plantando/desarmando
  if (move.lengthSq()) move.normalize().multiplyScalar(BOT_SPEED * moveScale(WEAPONS[b.weapon], b.weapon, KNIFE, MELEE.speedMul) * (b.stunUntil > gameTime ? SHOCK.slow : 1));
  const botDash = b.saber && gameTime < b.saber.dashUntil;
  if (b.shieldDashUntil > gameTime) { b.vel.x = Math.sin(b.yaw) * SHIELD.charge.speed; b.vel.z = Math.cos(b.yaw) * SHIELD.charge.speed; }
  else if (botDash) { const rate = b.saber.dashDist / Math.max(0.05, b.saber.dashDur || 0.16); b.vel.x = b.saber.dashDir.x * rate; b.vel.z = b.saber.dashDir.z * rate; }
  else { const acc = b.onGround ? 10 : 3; b.vel.x += (move.x - b.vel.x) * Math.min(1, acc * dt); b.vel.z += (move.z - b.vel.z) * Math.min(1, acc * dt); }
  const blocked = moveEntity(b, dt); checkFall(b); if (!b.alive) return;
  if (blocked) { b.stuck += dt; if (b.onGround) b.vel.y = JUMP; if (b.stuck > 1.2) { b.wp = randomWaypoint(); b.path = null; b.lastSeenAt = -99; b.strafeDir *= -1; b.stuck = 0; b.stuckCount = (b.stuckCount || 0) + 1; } }
  else b.stuck = Math.max(0, b.stuck - dt);
  let d = desiredYaw - b.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); b.yaw += d * Math.min(1, dt * mind.turn);
  if (!x1Mode() && !compOn()) for (const i of b.slots) if (b.reserve[i] < WEAPONS[i].mag && !(WEAPONS[i].rocket && b.reserve[i] > 0)) b.reserve[i] = WEAPONS[i].reserve; // bots nunca ficam totalmente sem bala (no X1 e no Competitivo caçam o que compraram)
  animateBot(b, dt);
}
function bumpWorldCyl(e, w, akimbo) {
  const g = e.model && e.model.guns[w]; if (!g) return;
  const piece = akimbo ? ((e.revHand = e.revHand === 0 ? 1 : 0) ? g.userData.twin : g.userData.extra) : g;
  const cyl = piece && piece.userData.cyl; if (!cyl) return;
  cyl.userData.to = (cyl.userData.to || 0) + Math.PI * 2 / 6;
}
function spinWorldRevolver(m, dt, gi, reloading, el, reloadT) {
  const W = WEAPONS[gi]; const g = m.guns[gi]; if (!W || !g) return;
  const pieces = W.akimbo ? [g.userData.extra, g.userData.twin] : [g];
  pieces.forEach((piece, idx) => {
    if (!piece || !piece.userData.cyl) return;
    const cyl = piece.userData.cyl;
    const target = cyl.userData.to || 0;
    cyl.userData.shown = (cyl.userData.shown || 0) + (target - (cyl.userData.shown || 0)) * Math.min(1, dt * 14);
    cyl.rotation.z = cyl.userData.shown;
    const hinge = piece.userData.hinge; if (!hinge) return;
    let open = 0;
    if (reloading && reloadT > 0) {
      const k = clamp(el / reloadT, 0, 1);
      const span = W.akimbo ? (idx === 0 ? clamp(k / 0.62, 0, 1) : clamp((k - 0.38) / 0.62, 0, 1)) : k;
      if (span > 0.14 && span < 0.88) open = 1.15 * (piece.userData.side || 1);
    }
    hinge.rotation.y += (open - hinge.rotation.y) * Math.min(1, dt * 10);
  });
}
// LOD de sala cheia (30 Docões): longe da câmera o contorno vira sub-pixel e a sombra quase não aparece. Desligar os dois
// lá longe corta boa parte das draw calls sem mudar o que se vê de perto. A distância considera o zoom da mira (sniper).
const LOD_OUTLINE = 16, LOD_SHADOW = 24, LOD_HYST = 1.5, TAN_FOV0 = Math.tan((75 * Math.PI / 180) / 2);
function docaoLod(e) {
  const m = e.model; if (!m) return;
  const d = camera.position.distanceTo(e.pos) * Math.tan((camera.fov * Math.PI / 180) / 2) / TAN_FOV0;
  const cur = m._lod | 0, h = (lim, was) => (was ? d > lim - LOD_HYST : d > lim + LOD_HYST);
  const next = (h(LOD_OUTLINE, cur >= 1) ? 1 : 0) + (h(LOD_SHADOW, cur >= 2) ? 1 : 0);
  if (next === cur) return; m._lod = next;
  m.group.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.isOutline) { if (o.userData.lodVis == null) o.userData.lodVis = o.visible; o.visible = next >= 1 ? false : o.userData.lodVis; return; }
    if (o.userData.tiny) o.visible = next < 2; // dente/garra do zumbi: some junto com a sombra (menos de 2 px a 24 m)
    if (o.userData.lodCast == null) o.userData.lodCast = o.castShadow; o.castShadow = next >= 2 ? false : o.userData.lodCast;
  });
}
function animateBot(b, dt) { // visual: andar, flutuar, piscar ao levar dano, bolha de proteção, pose de recarga
  const m = b.model;
  if (m && b.soul && b.alive) {
    if (!b.soulMesh) { b.soulMesh = makeZombie('walker'); scene.add(b.soulMesh.group); }
    m.group.visible = false; b.soulMesh.group.visible = true;
    if (b.tagSprite && b.tagSprite.parent !== b.soulMesh.group) b.soulMesh.group.add(b.tagSprite);
    animateZombie(b.soulMesh, b, dt, gameTime, gameTime < b.flashUntil);
    return;
  }
  if (b.soulMesh) {
    b.soulMesh.group.visible = false;
    if (m) m.group.visible = b.alive !== false;
    if (b.tagSprite && m && b.tagSprite.parent !== m.group) m.group.add(b.tagSprite);
  }
  if (b.emote) {
    b.emoteT = (b.emoteT || 0) + dt;
    if (b.emoteT > (b.emote === XIEXIE_DANCE ? XIEXIE_TIME : DANCE_TIME)) { b.emote = ''; resetVictoryPose(m); setWeapon(b, b.weapon); }
    else {
      if (!m._gunsHidden) hideVictoryGuns(m);
      const lift = b.float ? 0.14 + Math.sin(gameTime * 2.6 + (b.floatPh || 0)) * 0.07 : 0;
      m.danceBase = { x: b.pos.x, y: b.pos.y + lift, z: b.pos.z, yaw: b.yaw };
      if (m.cheers3d) { m.group.position.set(b.pos.x, b.pos.y + lift, b.pos.z); m.group.rotation.set(0, b.yaw, 0); updateCheers3D(m, dt, { speed: 0, onGround: true, emote: b.emote }); } else poseVictory(m, b.emote, b.emoteT);
      if (b.emote === XIEXIE_DANCE) xiexieShow(b, b.emoteT, m.danceBase);
      const flashing = gameTime < b.flashUntil;
      for (const mat of m.flashMats) mat.emissive.copy(flashing ? FLASH : mat.userData.baseEmissive);
      b.bubble.visible = gameTime < b.invulnUntil;
      return;
    }
  }
  if (b.down) {
    b.downBlend = Math.min(1, (b.downBlend || 0) + dt / 0.35);
    m.group.scale.set(1, 1, 1);
    m.group.position.set(b.pos.x, b.pos.y, b.pos.z);
    m.group.rotation.set(0, b.yaw, 0);
    setDownPose(m, b.downBlend);
    if (b.weapon !== DOWNED.pistol) setWeapon(b, DOWNED.pistol);
    b.wasPose = 'down';
    const flashing = gameTime < b.flashUntil;
    for (const mat of m.flashMats) mat.emissive.copy(flashing ? FLASH : mat.userData.baseEmissive);
    b.bubble.visible = false;
    return;
  }
  if (b.wasPose === 'down') {
    b.downBlend = 0; b.wasPose = '';
    m.group.rotation.order = 'XYZ'; m.group.rotation.x = 0; m.group.rotation.z = 0; m.group.scale.set(1, 1, 1);
  }
  if (b.digging && b.alive) {
    m.group.scale.set(1, 1, 1);
    m.group.position.set(b.pos.x, b.pos.y, b.pos.z);
    m.group.rotation.order = 'XYZ';
    m.group.rotation.set(0, b.yaw, 0);
    const hit = poseDig(m, gameTime);
    if (hit && gameTime > (b.digThud || 0)) { b.digThud = gameTime + 0.7; puff(new V3(b.pos.x, b.pos.y + 0.05, b.pos.z), 0x8a6840); noise(0.06, 220, 0.16 * distVol(b.pos)); }
    b.wasDig = true; b.wasPose = 'dig';
    const flashing = gameTime < b.flashUntil;
    for (const mat of m.flashMats) mat.emissive.copy(flashing ? FLASH : mat.userData.baseEmissive);
    b.bubble.visible = false;
    return;
  }
  if (b.wasDig) { clearDigPose(m); b.wasDig = false; if (b.wasPose === 'dig') b.wasPose = ''; }
  const speed = Math.hypot(b.vel.x, b.vel.z); b.walk += dt * speed * 2.2; b.travel = (b.travel || 0) + speed * dt;
  if (b.float) { // Fantasminha: flutua de leve e deixa um rastro fraquinho
    m.group.position.set(b.pos.x, b.pos.y + 0.14 + Math.sin(gameTime * 2.6 + b.floatPh) * 0.07, b.pos.z);
    if (gameTime > b.nextWisp && speed > 1) { b.nextWisp = gameTime + 0.12; wisp(b.pos); }
  } else m.group.position.set(b.pos.x, b.pos.y + (!m.cheers3d && b.onGround ? Math.abs(Math.sin(b.walk)) * 0.07 : 0), b.pos.z);
  m.group.rotation.y = b.yaw;
  if (!m.cheers3d) { m.legs[0].rotation.x = Math.sin(b.walk) * 0.6 * Math.min(1, speed); m.legs[1].rotation.x = -m.legs[0].rotation.x; }
  setCrouchPose(m, b.crouch);
  if (m.cheers3d) updateCheers3D(m, dt, { speed, onGround: b.onGround, emote: '' });
  const sw = b.swingT ?? 9; if (sw < 0.05 && !b.swingFaced) { setExpression(m, 'angry', 0.55); b.swingFaced = true; } else if (sw >= 0.05) b.swingFaced = false; // faca/sabre (local ou online)
  updateExpression(m, dt);
  const flashing = gameTime < b.flashUntil;
  for (const mat of m.flashMats) mat.emissive.copy(flashing ? FLASH : mat.userData.baseEmissive);
  b.bubble.visible = gameTime < b.invulnUntil;
  const Ww = WEAPONS[b.weapon], reloading = b.reloadEnd > gameTime, pose = b.weapon === TAMPA ? 'shield' : isKnife(b.weapon) ? 'knife' : b.weapon === SABER2 ? 'saber2' : b.weapon === SABER ? 'saber' : Ww && Ww.revolver && Ww.akimbo ? 'revolver2' : Ww && Ww.revolver ? 'revolver' : reloading ? 'reload' : 'gun';
  if (pose !== b.wasPose) { setPose(m, pose); b.wasPose = pose; }
  // recarga em 3ª pessoa (bots e outros jogadores online: a flag de recarga já vem no snapshot)
  const gi = b.weapon, gun = m.guns[gi];
  if (gun && gun.userData.barrels) { const on = b.mgSpinOn || gameTime - (b.mgShotT ?? -9) < 0.2; b.mgSpinV = clamp((b.mgSpinV || 0) + (on ? dt / 0.6 : -dt / 0.9), 0, 1); gun.userData.barrels.rotation.z += b.mgSpinV * dt * 40; } // canos da minigun girando
  if (Ww && Ww.revolver) spinWorldRevolver(m, dt, gi, reloading, gameTime - (b.reloadStartT ?? gameTime), Ww.reload);
  if (gun && !isKnife(gi) && !isSaber(gi) && !(Ww && Ww.revolver)) {
    if (gun.userData.baseY === undefined) gun.userData.baseY = gun.position.y;
    let rx = 0, rz = 0, py = 0;
    if (reloading) {
      const W = WEAPONS[gi], el = gameTime - (b.reloadStartT ?? gameTime), k = W.shellReload ? (el % W.reload) / W.reload : clamp(el / W.reload, 0, 1);
      const env = W.shellReload ? 1 : sstep(0, 0.14, k) * (1 - sstep(0.86, 1, k));
      if (W.rocket) { rx = -0.55 * env; py = -0.3 * env; } else { rz = 0.6 * env; rx = 0.15 * env; }
      m.arms[1].rotation.x = -0.8 + 0.45 * Math.sin(k * Math.PI * 2); // mão de apoio: tira/põe pente, cartucho, foguete
      const dropsMag = gi === 0 || gi === PISTOL || gi === COMMANDO || gi === UZI || gi === FAMAS || gi === LMG || gi === SEMI || gi === P90;
      if (dropsMag && k >= 0.25 && b.magDropKey !== b.reloadStartT) { b.magDropKey = b.reloadStartT; worldMagDrop(b, gi); }
      const extra = tpReloadExtra(WEAPONS[gi].key);
      rx += extra.rx * env; rz += extra.rz * env;
    }
    gun.rotation.set(rx, 0, rz); gun.position.y = gun.userData.baseY + py;
    if (!reloading && b.switchEnd > gameTime && !isKnife(gi) && !isSaber(gi) && gi !== TAMPA) {
      const kk = 1 - clamp((b.switchEnd - gameTime) / (b.switchDur || 0.35), 0, 1), dip = (1 - kk) * (1 - kk);
      gun.position.y -= dip * 0.22; gun.rotation.z += dip * 0.85; gun.rotation.x += dip * 0.3; // saque: a arma sobe de baixo
    }
    if (b.tpKick > 0 && gi !== TAMPA) { gun.rotation.x += b.tpKick; b.tpKick = Math.max(0, b.tpKick - dt * 6); }
    if (gi === TAMPA) {
      if (gun.userData.baseZ === undefined) gun.userData.baseZ = gun.position.z;
      b.swingT = (b.swingT ?? 9) + dt;
      const k = b.swingT < 0.32 ? Math.sin(Math.min(1, b.swingT / 0.32) * Math.PI) : 0;
      gun.position.z = gun.userData.baseZ + (b.swingKind === 'charge' ? 0.55 : 0.32) * k;
    }
  }
  syncShieldWorn(b);
  if (pose === 'knife') { // golpe em 3ª pessoa: braço direito faz o arco (golpe) ou fura pra frente (estocada)
    b.swingT = (b.swingT ?? 9) + dt; const L = KNIFE_ANIM[b.swingKind || 'slash'], k = b.swingT / L, a = m.arms[0];
    const kn = m.guns[KNIFE];
    const cane = b.weapon === KNIFE && kn?.userData.knifeKind === 'candy-cane';
    a.rotation.set(-1.05, 0.25, -0.1);
    if (cane) {
      const draw = 1 - clamp((b.switchEnd - gameTime) / MELEE.draw, 0, 1);
      const motion = k < 1 ? candyCaneHit(b.swingKind, k) : candyCaneDraw(draw);
      const scale = reducedAnims() ? 0.35 : 1;
      a.rotation.set(-1.43 - motion.rx * scale, 0.25 - motion.ry * scale, -0.1 + motion.rz * scale * 0.6);
    } else if (k < 1) {
      const sn = Math.sin(Math.min(1, k / 0.6) * Math.PI);
      if (b.swingKind === 'stab') { a.rotation.x = k < 0.3 ? -1.05 + 0.5 * (k / 0.3) : -0.55 - 1.0 * Math.sin(Math.min(1, (k - 0.3) / 0.4) * Math.PI / 2) * (1 - Math.max(0, (k - 0.7) / 0.3)); }
      else { a.rotation.y = 0.25 + (k < 0.25 ? -0.9 * (k / 0.25) : -0.9 + 2.0 * Math.min(1, (k - 0.25) / 0.35)) * (1 - Math.max(0, (k - 0.6) / 0.4)); a.rotation.x = -1.05 - 0.35 * sn; }
      if (b.swingVar) { const ex = knifeExtra(b.swingVar, Math.min(1, k)); a.rotation.y += ex.ry * 0.45; a.rotation.x += ex.rx * 0.35; }
    }
    if (kn && kn.userData.bflyBlade && b.weapon === KNIFE) {
      if (b.bflyKey !== b.switchEnd) { b.bflyKey = b.switchEnd; b.bflyT = 0; }
      const attacking = (b.swingT ?? 9) < 0.6;
      if (attacking || reducedAnims()) b.bflyT = 0.95;
      else if (b.bflyT < 0.95) b.bflyT += dt;
      poseButterfly(kn, Math.min(1, (b.bflyT || 0) / 0.95));
    }
  }
  if (pose === 'saber') { // as duas mãos no cabo; o corte gira o braço direito e o sabre vai junto
    b.swingT = (b.swingT ?? 9) + dt; const k = b.swingT / 0.48, a = m.arms[0], off = m.arms[1];
    const spinning = (b.saber && b.saber.spinUntil > gameTime) || b.saberSpinUntil > gameTime;
    const blocking = !!(b.saber && b.saber.blocking) || !!b.saberBlocking;
    a.rotation.set(-1.15, 0.42, -0.08); off.rotation.set(-1.05, -0.55, 0.28);
    if (spinning) { const sn = Math.sin(gameTime * 18); a.rotation.y = sn * 1.4; off.rotation.y = -sn * 1.4; a.rotation.x = -0.4; off.rotation.x = -0.4; }
    else if (blocking) { a.rotation.set(-0.35, 0.15, -0.2); off.rotation.set(-0.35, -0.2, 0.15); }
    else if (k < 1) { const sn = Math.sin(Math.min(1, k / 0.45) * Math.PI); a.rotation.y = 0.42 - 1.15 * sn; a.rotation.x = -1.15 - 0.2 * sn; off.rotation.y = -0.55 - 0.65 * sn; }
  }
  if ((pose === 'knife' || pose === 'saber' || pose === 'saber2') && b.switchEnd > gameTime && (b.swingT ?? 9) > 0.5) {
    const kk = 1 - clamp((b.switchEnd - gameTime) / (b.switchDur || 0.25), 0, 1);
    m.arms[0].rotation.x += (1 - kk) * 0.7; // saque do corpo a corpo: o braço sobe
  }
  if (b.isPlayer && b.utilSel) {
    b.throwPose = true;
    const wind = b.charging ? chargePower() : 0;
    const flick = fp.cupThrowT > 0 ? 1 - fp.cupThrowT / 0.25 : 0;
    const arm = m.arms[0];
    if (flick > 0) {
      const s = Math.sin(Math.min(1, flick) * Math.PI);
      arm.rotation.set(-0.3 - 1.05 * s, 0.7 - 1.15 * s, -0.4 + 0.5 * s);
    } else {
      const sway = reducedAnims() ? 0 : Math.sin(gameTime * 2.4) * 0.05;
      arm.rotation.set(-0.4 - 0.55 * wind, 0.85 + 0.35 * wind, -0.55 - 0.25 * wind + sway);
    }
    m.guns.forEach((g) => { g.visible = false; if (g.userData.twin) g.userData.twin.visible = false; if (g.userData.extra) g.userData.extra.visible = false; });
  } else if (b.throwPose) { b.throwPose = false; b.wasPose = ''; setWeapon(b, b.weapon); }
  if (b.hAnimUntil > gameTime && b.hAnim && HUPS[b.hAnim]) {
    poseHistoria(m, b.hAnim, 1 - (b.hAnimUntil - gameTime) / HUPS[b.hAnim].anim);
    b.wasHAnim = true;
  } else if (b.wasHAnim) { clearHistoriaPose(m); b.wasHAnim = false; b.wasPose = ''; }
}

const magGeo = new THREE.BoxGeometry(0.1, 0.24, 0.13);
function worldMagDrop(b, gi) { // pente caindo da arma de quem recarrega (3ª pessoa)
  const m = new THREE.Mesh(magGeo, new THREE.MeshBasicMaterial({ color: gi === PISTOL ? 0xff9fb6 : 0xe63946, transparent: true }));
  m.position.set(b.pos.x + Math.sin(b.yaw) * 0.5, b.pos.y + 0.75, b.pos.z + Math.cos(b.yaw) * 0.5); scene.add(m);
  particles.push({ mesh: m, vel: new V3(rand(-0.4, 0.4), 0.5, rand(-0.4, 0.4)), life: 2.2, t: 0, kind: 'mag', spin: new V3(rand(-5, 5), 0, rand(-5, 5)) });
  window.__worldMags = (window.__worldMags || 0) + 1;
}
// Dominação: ponto dentro da zona pra onde o bot vai (null = já está dentro / sem zona)
function zoneGoal(b) {
  if (online) return null;
  if (gfS && gfS.phase === 'ot' && gfS.zone) {
    const z = gfS.zone, r = z.r || GF.ZONE_R;
    if (Math.hypot(b.pos.x - z.x, b.pos.z - z.z) <= r * 0.55) return null;
    if (!b.gfOff || b.gfOff.round !== gfS.round) { const a = rand(0, Math.PI * 2), rad = rand(0, r * 0.35); b.gfOff = { round: gfS.round, p: new V3(z.x + Math.cos(a) * rad, z.y || b.pos.y, z.z + Math.sin(a) * rad) }; }
    return b.gfOff.p;
  }
  if (bombS && bombL) { const o = botObjective(bombS, b, bombL.sites, entities); return o ? new V3(o.x, o.y, o.z) : null; } // Bomba
  if (!zone) return null;
  if (inZone(zone, b.pos) && Math.hypot(b.pos.x - zone.x, b.pos.z - zone.z) < DOM.RADIUS * 0.7) return null;
  if (!b.zoneOff || b.zoneOff.z !== zone) { const a = rand(0, Math.PI * 2), r = rand(0, DOM.RADIUS * 0.5); b.zoneOff = { z: zone, p: new V3(zone.x + Math.cos(a) * r, zone.y, zone.z + Math.sin(a) * r) }; }
  return b.zoneOff.p;
}
// navegação: segue o caminho A* do grafo do mapa até o objetivo; devolve a direção horizontal
function randomWaypoint() { const n = nav && nav.randomNode(); return n ? new V3(n.x, n.y, n.z) : new V3(rand(-10, 10), 0, rand(-10, 10)); }
function steer(b, goal) {
  if (!nav) { const v = goal.clone().sub(b.pos); v.y = 0; return v.lengthSq() > 0.01 ? v.normalize() : null; }
  if (!b.path || !b.pathGoalPos || b.pathGoalPos.distanceToSquared(goal) > 4 || gameTime > b.repathAt) {
    b.path = nav.path(b.pos, goal) || []; b.pathGoalPos = goal.clone(); b.repathAt = gameTime + rand(2.5, 3.5);
  }
  const P = b.path;
  while (P.length) { const n = P[0], dx = n.x - b.pos.x, dz = n.z - b.pos.z; if (dx * dx + dz * dz < 0.8 && Math.abs(n.y - b.pos.y) < 1.4) P.shift(); else break; }
  let tgt = P.length ? P[0] : goal;
  if (P.length > 1 && gameTime > (b.nextShortcut || 0)) { // atalho: pula nó intermediário se dá pra ir reto
    b.nextShortcut = gameTime + 0.25; const n2 = P[1];
    if (Math.abs(n2.y - b.pos.y) < 0.3 && Math.abs(P[0].y - b.pos.y) < 0.3 && Math.hypot(n2.x - b.pos.x, n2.z - b.pos.z) < 3.2 && nav.walk(b.pos, n2) >= 0) { P.shift(); tgt = n2; }
  }
  const v = new V3(tgt.x - b.pos.x, 0, tgt.z - b.pos.z); return v.lengthSq() > 0.01 ? v.normalize() : null;
}

// escolha de arma dos bots pelo alcance: Calibre 12 de perto, Sniper de longe, Bazuca a média distância, pistola no resto
function botWeapon(b, i) { return b.mag[i] > 0 || b.reserve[i] > 0; }
function botWeaponFor(b, dist) {
  if (armsMode()) return b.primary;
  if (x1Mode() || gfLive()) return b.slots[0] ?? b.primary;
  const mind = profileOf(b), hp = b.target ? b.target.hp : 100;
  const side = b.slots[1] ?? PISTOL, pr = b.primary;
  if (isShieldW(pr)) { if (b.shieldBroken) return side; b.knifeMode = false; return dist < SHIELD.holdRange ? pr : side; } // mag 0 não pode cair no "sem bala"
  // faca: colado no alvo, e no Cachaço só pra acabar quem já está baixo
  if (dist < 3 && gameTime > (b.knifeRoll || 0)) { b.knifeRoll = gameTime + 1.5; b.knifeMode = hp <= mind.knifeHp && Math.random() < mind.knifeP; }
  if (b.knifeMode && dist < 7) return b.slots[2] ?? KNIFE; if (dist >= 7) b.knifeMode = false;
  if (b.sloppy && botWeapon(b, b.weapon)) return b.weapon; // Leitão insiste na arma errada pro alcance
  if (!botWeapon(b, pr)) return side;
  if (pr === 1) return dist < 14 ? pr : side;
  if (WEAPONS[pr].scope) { const min = pr === 5 ? 14 : pr === 6 ? 6 : 9; return dist >= min ? pr : side; }
  if (pr === 3) return dist >= 6 && dist <= 28 ? pr : side;
  if (pr === UZI) return dist < 24 ? pr : side;
  if (pr === P90) return dist < 36 ? pr : side;
  if (pr === SEMI) return dist < 16 ? pr : side;
  if (pr === CORN_W) return dist >= 4 && dist <= 13 ? pr : side; // pipoca: nem colado (se explode) nem longe (estoura antes)
  if (WEAPONS[side] && WEAPONS[side].revolver && dist < (WEAPONS[side].akimbo ? 6 : 8) && pr !== 1 && pr !== SEMI) return side;
  return pr;
}
const BOT_RATE = [() => rand(2.2, 3.4), () => 1.4, () => 1.6, () => 1, () => rand(1.8, 2.6), () => 1.15, () => 1.05, () => 1.5];
function botShoot(b, t, dist = 10) {
  if (b.stunUntil > gameTime || b.flashUntil > gameTime || spawnShielded(b)) return; // escudo de nascimento: bot também não ataca
  const w = WEAPONS[b.weapon];
  if (isSaber(b.weapon)) return; // combo, bloqueio, investida e especial ficam em botSaberThink
  if (w.shield) {
    if (gameTime < b.nextFire || b.switchEnd > gameTime || b.shieldBroken) return;
    const eye = center(b, 1.4), dir = new V3(Math.sin(b.yaw), 0, Math.cos(b.yaw));
    if (dist > 2.4 && dist < 6.5 && gameTime >= (b.shieldDashAt || 0) && gameTime >= (b.shieldRoll || 0)) {
      b.shieldRoll = gameTime + 1.2;
      if (Math.random() < 0.35) { shieldStrike(b, 1, eye, dir); b.nextFire = gameTime + 0.4; return; }
    }
    if (dist > SHIELD.bash.reach + 0.35) return;
    const at = center(t, 1.1);
    shieldStrike(b, 0, eye, at.sub(eye).normalize());
    return;
  }
  if (gameTime < b.nextFire || b.switchEnd > gameTime) return;
  if (w.melee) { // faca: só golpeia de perto; às vezes estocada
    if (dist > MELEE.slash.range + 0.8) return;
    const kind = Math.random() < 0.3 ? 'stab' : 'slash', eye = center(b, 1.5), dir = center(t, 1.1).sub(eye).normalize();
    knifeAttack(b, kind, eye, dir); b.nextFire = gameTime + MELEE[kind].rate * rand(1.3, 1.9); return;
  }
  if (b.reloadEnd > gameTime) { if (w.shellReload && b.mag[b.weapon] > 0) b.reloadEnd = 0; else return; }
  const mind = profileOf(b);
  const stopping = gameTime < (b.holdUntil || 0);
  const selfMoving = !stopping && Math.hypot(b.vel.x, b.vel.z) > 1.15;
  if (w.akimbo) {
    const slack = 1 + Math.max(0, ((b.accuracy || 0.05) - 0.045) * 8);
    const h = akimboReady(b, b.weapon, gameTime, slack);
    if (h < 0) { if (drumsEmpty(b, b.weapon)) startReload(b); return; }
    if (mind.holdFire && selfMoving) return; // Cachaço só dispara parado
    spendRound(b, b.weapon, h); b.nextFire = gameTime + w.rate * 0.45 * mind.fireMul;
  } else {
    if (b.mag[b.weapon] <= 0) { startReload(b); return; }
    if (w.rocket && dist < (gfLive() ? 8 : 6)) return; // não se explode
    if (w.corn && dist < 4) return;
    if (w.gift && dist < 4.5) return;
    if (mind.holdFire && selfMoving && !w.melee && !w.rocket && !w.corn && !w.gift && !(w.pellets > 1)) return; // Cachaço só dispara hitscan no contra-strafe
    b.mag[b.weapon]--;
    b.nextFire = gameTime + w.rate * (BOT_RATE[b.weapon] || (() => 1.2))() * mind.fireMul;
  }
  setExpression(b.model, 'angry', 0.5); // bazuca/milho/rajada também
  b.tpKick = Math.min(0.45, (b.tpKick || 0) + (w.recoil || 0.02) * tpKickScale(w.key) * 4);
  if (w.burst) { b.burstLeft = (b.burstLeft || w.burst) - 1; b.nextFire = gameTime + (b.burstLeft > 0 ? w.rate : w.burstDelay * rand(1.6, 2.6)); } // FAMAS: rajada de 3 e respira
  const origin = center(b, 1.3);
  const tMoving = Math.hypot(t.vel.x, t.vel.z) > 2;
  const muzzle = origin.clone().add(new V3(Math.sin(b.yaw) * 1.0, -0.25, Math.cos(b.yaw) * 1.0));
  if (w.rocket) { // mira no pé, com antecipação física; o erro lateral é que muda com a dificuldade
    const lead = dist / w.rocket.speed; const at = t.pos.clone().add(new V3(t.vel.x * lead + rand(-mind.rocketErr, mind.rocketErr), 0.25, t.vel.z * lead + rand(-mind.rocketErr, mind.rocketErr)));
    const o = center(b, 1.4); launchRocket(b, o, at.sub(o).normalize());
  } else if (w.corn) { // mira com queda (shared/corn.js cornAim)
    const o = center(b, 1.4), a = cornAim(o, t.pos.clone().add(new V3(t.vel.x * mind.cornLead + rand(-mind.cornErr, mind.cornErr), 0.7, t.vel.z * mind.cornLead + rand(-mind.cornErr, mind.cornErr)))); launchCorn(b, o, new V3(a.x, a.y, a.z));
  } else if (w.gift) {
    const o = center(b, 1.4), a = giftAim(o, t.pos.clone().add(new V3(t.vel.x * mind.cornLead + rand(-mind.cornErr, mind.cornErr), 0.7, t.vel.z * mind.cornLead + rand(-mind.cornErr, mind.cornErr)))); launchGift(b, o, new V3(a.x, a.y, a.z));
  } else if (w.disc || w.ray || w.egg) { // range 0: hitscan não sai da boca. O disco/raio/ovo é o tiro.
    const o = center(b, 1.4);
    const at = t.pos.clone().add(new V3(t.vel.x * 0.12, w.egg ? 0.45 + Math.min(2.2, dist * 0.18) : 1.05, t.vel.z * 0.12));
    const dir = at.sub(o).normalize();
    if (w.disc) launchDisc(b, o, dir); else if (w.ray) launchRay(b, o, dir); else launchEgg(b, o, dir, 0.9);
  } else {
    const aim = hitscanAim(mind, b, t.pos, t.vel, { aimTime: b.aim, scope: !!w.scope, pellets: w.pellets, pistol: b.weapon === PISTOL || (!!w.revolver && !w.akimbo), targetMoving: tMoving, selfMoving, egged: b.eggUntil > gameTime, weaponSpread: w.spread, stance: stanceScale(t.crouch) });
    if (w.akimbo) aim.spread *= 1.45; else if (w.revolver) aim.spread *= 0.72 / (mind.pistolMul || 0.9);
    const yawT = modelYaw(t), sa = !w.scope && t.pos && shieldAim(b.pos, t, yawT, (b.reaction || 0.5) < 0.48);
    if (sa) { const off = aimOffset(yawT, sa.xOff); aim.x = t.pos.x + off.x; aim.y = t.pos.y + sa.y; aim.z = t.pos.z + off.z; }
    const dir = new V3(aim.x - origin.x, aim.y - origin.y, aim.z - origin.z).normalize();
    fire(b, origin, dir, b.weapon, aim.spread, muzzle);
    if (w.revolver) bumpWorldCyl(b, b.weapon, !!w.akimbo);
    if (w.scope) b.aim = b.reaction * 0.4; // precisa remirar depois de cada tiro de sniper
  }
  const bDist = b.pos.distanceTo(player.pos), bPan = stereoPan(b.pos), bVol = distVol(b.pos);
  at3(b.pos, () => gunShot(w, bVol * 0.7, bDist, bPan, shotTier(b, b.weapon)));
  at3(b.pos, () => { if (w.pump) sfx.pump(bVol * 0.5, 0.3); if (w.bolt) playSniperBolt(w, bVol * 0.55, bDist, bPan); });
  b.invulnUntil = Math.min(b.invulnUntil, gameTime);
}

// Entradas do menu fazem parte da vitrine; a comanda mantém a partida a um clique.
const menuViewButtons = [...document.querySelectorAll('[data-menu-view]')];
let menuViewTrigger = null;
let wardrobeDraft = false;
function setMenuView(view, trigger) {
  if (view !== 'operator' && wardrobeDraft) commitMenuSkin();
  if (view !== 'arsenal') closeBench(); // fechou a caixa do Arsenal: a bancada fecha junto
  for (const name of ['match', 'arsenal', 'operator', 'settings']) $('menu-' + name).hidden = name !== view;
  for (const button of menuViewButtons) button.setAttribute('aria-expanded', String(button.dataset.menuView === view));
  $('menuBack').hidden = view === 'match';
  $('menu').dataset.view = view;
  $('menu').querySelector('.menu-content').scrollTop = 0;
  if (trigger) menuViewTrigger = trigger;
  if (view !== 'match') $('menu-' + view).focus();
  else if (menuViewTrigger) menuViewTrigger.focus();
  if (view === 'operator') refreshWardrobeLook();
}
// Uma única progressão dirige tampa, personagem, câmera e interface, inclusive na volta.
const crateJourney = { progress: 0, target: 0, phase: 'closed', view: 'arsenal', nextView: 'match', homeNear: .1, homePosition: new V3(), homeQuaternion: new THREE.Quaternion(), homeOffset: 0 };
function crateMenuBusy(busy) {
  const menu = $('menu'); menu.setAttribute('aria-busy', String(busy));
  for (const selector of ['.menu-panel', '.menu-top-bar', '.menu-side-rail', '.menu-tools', '.showcase-actions', '.menu-key-hints', '.loadout-dock', '.elo-dock']) { const el = menu.querySelector(selector); if (el) el.inert = busy; }
  if (busy) { menu.tabIndex = -1; menu.focus({ preventScroll: true }); }
}
function openMenuView(view, trigger) {
  if ((view === 'arsenal' || view === 'operator') && crateJourney.phase === 'closed') {
    if (trigger) menuViewTrigger = trigger;
    crateJourney.view = view; crateJourney.homeNear = camera.near;
    $('menu').dataset.container = view === 'operator' ? 'wardrobe' : 'arsenal';
    crateJourney.homePosition.copy(camera.position); crateJourney.homeQuaternion.copy(camera.quaternion);
    crateJourney.homeOffset = camera.view?.enabled ? camera.view.offsetX / innerWidth : 0;
    crateJourney.target = 1; crateJourney.phase = 'opening';
    $('menu').dataset.crateState = 'opening'; crateMenuBusy(true);
    return;
  }
  if (crateJourney.phase !== 'closed') {
    if (view === crateJourney.view) return;
    crateJourney.nextView = view; crateJourney.target = 0; crateJourney.phase = 'closing';
    $('menu').dataset.crateState = 'closing'; crateMenuBusy(true);
    return;
  }
  setMenuView(view, trigger);
}
menuViewButtons.forEach((button) => button.onclick = () => openMenuView(button.dataset.menuView, button));
$('menuBack').onclick = () => openMenuView('match');
$('menu').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('menu').dataset.view === 'arsenal' && arsenalUi?.back()) { event.preventDefault(); event.stopPropagation(); return; }
  if (event.key === 'Escape' && benchIsOpen()) { event.preventDefault(); event.stopPropagation(); closeBench(); return; }
  if (event.key === 'Escape' && (crateJourney.phase !== 'closed' || ($('menu').dataset.view && $('menu').dataset.view !== 'match'))) {
    event.preventDefault(); openMenuView('match');
  }
});
// Mudo e volumes (Geral/Efeitos/Música/Vozes) ficam salvos no navegador (audio.js, 'docao.audio').
function paintVolumeUI() {
  const muted = isMuted();
  $('menuSound').setAttribute('aria-pressed', String(muted));
  $('menuSound').setAttribute('aria-label', muted ? 'Ativar áudio' : 'Silenciar áudio');
  $('menuSound').title = muted ? 'Ativar áudio' : 'Silenciar áudio';
  for (const el of document.querySelectorAll('input[data-vol]')) { if (document.activeElement !== el) el.value = String(getVolume(el.dataset.vol)); el.style.setProperty('--v', String(Number(el.value))); } /* --v: só pinta a trilha */
  for (const el of document.querySelectorAll('[data-vol-out]')) el.value = Math.round(getVolume(el.dataset.volOut) * 100) + '%';
  for (const el of document.querySelectorAll('input[data-vol-mute]')) el.checked = muted;
}
$('menuSound').onclick = () => { setVolume('mudo', !isMuted()); paintVolumeUI(); };
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el && el.dataset && el.dataset.vol) { setVolume(el.dataset.vol, Number(el.value)); paintVolumeUI(); }
  else if (el && el.dataset && 'volMute' in el.dataset) { setVolume('mudo', !!el.checked); paintVolumeUI(); }
});
paintVolumeUI();
// Clique de interface (menu, pausa, loja): sample curto, no barramento de efeitos. Na partida não toca.
document.addEventListener('click', (e) => {
  if (state === 'playing' || !e.isTrusted) return;
  const el = e.target && e.target.closest ? e.target.closest('button, [role="button"], summary, input[type="checkbox"], .tab, [data-menu-view]') : null;
  if (!el || el.disabled) return;
  initAudio();
  if (!actx || !master) return;
  try { sfx.ui(el.matches('input[type="checkbox"]') ? 'ui-toggle' : 'ui-click'); } catch (er) { /* clique mudo */ }
});

// Os valores acompanham os controles nativos, inclusive pelo teclado.
for (const id of ['sens', 'sensAds']) {
  const updateRangeTicket = () => {
    $(id + 'Value').value = Number($(id).value).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  };
  $(id).addEventListener('input', updateRangeTicket);
  // As preferências salvas são carregadas mais abaixo durante a inicialização.
  requestAnimationFrame(updateRangeTicket);
}

// ---------------- Fluxo do jogo ----------------
// Vitrine independente: a arte do menu e sua luz não alteram os mapas jogáveis.
const menuScene = new THREE.Scene();
menuScene.background = new THREE.Color(0xdfb477);
const menuBackdrop = makeMenuBackdrop(THREE, menuScene, camera);
startMenuSnow();
menuScene.add(new THREE.HemisphereLight(0xffe6bd, 0x79522f, 2.1));
const menuSun = new THREE.DirectionalLight(0xffd292, 2.4);
menuSun.position.set(-3, 7, 5); menuScene.add(menuSun);
const menuStage = new THREE.Group(); menuScene.add(menuStage);
const menuActorRoot = new THREE.Group(); menuScene.add(menuActorRoot);
const crateLid = new THREE.Group(); crateLid.position.set(0, -.02, -.53); menuStage.add(crateLid);
function onCrateLid(mesh) { crateLid.attach(mesh); return mesh; }
// Pinceladas largas e veios quentes aproximam a caixa do assoalho ilustrado.
const crateWood = ['#a76a36', '#b77b43', '#986032'].map((base, board) => {
  const map = canvasTex(512, 256, (ctx) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 256);
    let seed = 43 + board * 137;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 65; i++) {
      const x = rand() * 512, y = rand() * 256, length = 25 + rand() * 170;
      ctx.fillStyle = i % 3 ? '#4c281318' : '#f4bd7425';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + length, y - 2 - rand() * 5);
      ctx.lineTo(x + length * .82, y + 2); ctx.lineTo(x - 12, y + 3 + rand() * 5); ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      const x = rand() * 512, y = rand() * 256;
      ctx.strokeStyle = '#512a1965'; ctx.lineWidth = 1 + rand() * 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 30, y - 5, x + 65, y + 6, x + 100, y - 2); ctx.stroke();
    }
    // Nós e pequenas lascas, desenhados em poucos planos como o chão da cena.
    const knotX = 115 + board * 113, knotY = 90 + board * 32;
    ctx.strokeStyle = '#59331d66'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(knotX, knotY, 27, 7, -.05, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#59331d66'; ctx.beginPath(); ctx.ellipse(knotX + 3, knotY, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
    for (const x of [35 + board * 23, 340 - board * 35]) {
      ctx.fillStyle = '#5b331c88'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 9, 0); ctx.lineTo(x + 4, 25); ctx.lineTo(x - 5, 34); ctx.fill();
      ctx.fillStyle = '#e4a56066'; ctx.beginPath(); ctx.moveTo(x + 9, 0); ctx.lineTo(x + 13, 0); ctx.lineTo(x + 8, 27); ctx.lineTo(x - 5, 34); ctx.fill();
    }
    ctx.strokeStyle = '#e8ac644c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(512, 3); ctx.stroke();
    ctx.fillStyle = '#49291455'; ctx.fillRect(0, 249, 512, 7);
  });
  return new THREE.MeshStandardMaterial({ map, roughness: .95 });
});
const crateIron = new THREE.MeshStandardMaterial({ color: 0x544a37, roughness: 0.8, metalness: 0.12 });
function crateBox(w, h, d, x, y, z, material) {
  // Chanfros pequenos capturam a luz nas bordas das tábuas sem textura realista.
  let geometry;
  if (crateWood.includes(material) && Math.min(w, h, d) >= 0.1) {
    const bevel = Math.min(0.015, Math.min(w, h, d) / 8);
    const shape = new THREE.Shape();
    const hw = w / 2 - bevel, hh = h / 2 - bevel;
    shape.moveTo(-hw, -hh); shape.lineTo(hw, -hh); shape.lineTo(hw, hh); shape.lineTo(-hw, hh); shape.closePath();
    geometry = new THREE.ExtrudeGeometry(shape, { depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, steps: 1 });
    geometry.translate(0, 0, -d / 2 + bevel);
  } else geometry = new THREE.BoxGeometry(w, h, d);
  const part = new THREE.Mesh(geometry, material);
  part.position.set(x, y, z); menuStage.add(part); return part;
}
// Tampa, corpo de tábuas e moldura frontal: o personagem fica sobre a caixa.
for (let i = 0; i < 6; i++) {
  onCrateLid(crateBox(0.34, 0.13, 1.1, (i - 2.5) * 0.35, -0.085, 0, crateWood[i % 3]));
}
for (let row = 0; row < 3; row++) {
  const y = -0.24 - row * 0.26;
  // Quatro paredes, em vez de blocos maciços: a câmera pode entrar de verdade.
  for (const z of [-.478, .478]) crateBox(2.06, .25, .075, 0, y, z, crateWood[row % 3]);
  for (const x of [-.993, .993]) crateBox(.075, .25, .9, x, y, 0, crateWood[(row + 1) % 3]);
}
crateBox(2.06, .1, 1.03, 0, -.88, 0, crateWood[0]);
crateBox(2.13, 0.12, 0.12, 0, -0.18, 0.55, crateWood[2]);
crateBox(2.13, 0.12, 0.12, 0, -0.91, 0.55, crateWood[0]);
for (const x of [-0.97, 0.97]) {
  crateBox(0.14, 0.85, 0.14, x, -0.54, 0.56, crateWood[2]);
}
for (const x of [-0.76, 0.76]) {
  crateBox(0.095, 0.88, 0.035, x, -0.52, 0.61, crateIron);
  onCrateLid(crateBox(0.095, 0.028, 1.09, x, -0.011, 0, crateIron));
  for (const y of [-0.17, -0.86]) {
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 6), new THREE.MeshBasicMaterial({ color: 0xb7a37d }));
    rivet.rotation.x = Math.PI / 2; rivet.position.set(x, y, 0.64); menuStage.add(rivet);
  }
}
// Pequeno estojo sobre a tampa, ao lado do Docão.
onCrateLid(crateBox(0.48, 0.18, 0.24, -0.68, 0.08, -0.18, new THREE.MeshStandardMaterial({ color: 0x893d2b, roughness: 1 })));
for (const x of [-0.83, -0.53]) onCrateLid(crateBox(0.035, 0.19, 0.25, x, 0.085, -0.18, crateIron));
// Dobradiças e travessas ficam visíveis com a tampa aberta.
for (const x of [-.72, .72]) {
  crateBox(.17, .09, .10, x, -.12, -.53, crateIron);
  onCrateLid(crateBox(.10, .06, .94, x, -.18, 0, crateWood[0]));
}
// Mala de figurinos apoiada na quina direita, com a base no mesmo piso da caixa.
const wardrobeCase = makeWardrobeCase(THREE, canvasTex);
wardrobeCase.position.set(1.43, -.975, .38); wardrobeCase.rotation.set(0, .10, .14);
menuStage.add(wardrobeCase);
const wardrobeAnchor = new V3(), wardrobeCorner = new V3();
// A tinta faz parte da geometria: recebe a mesma luz e perspectiva da madeira.
// O botão HTML transparente preserva foco, teclado e nome acessível.
const cratePaint = new THREE.MeshStandardMaterial({ color: 0xe5bf85, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
const crateInscription = new THREE.Mesh(new THREE.PlaneGeometry(1.38, .34), cratePaint);
crateInscription.position.set(0, -.52, .518); crateInscription.visible = false; menuStage.add(crateInscription);
const crateLetters = new Image();
crateLetters.onload = () => {
  cratePaint.map = canvasTex(1024, 256, (ctx) => {
    ctx.drawImage(crateLetters, 200, 8, 810, 240);
    const pixels = ctx.getImageData(0, 0, 1024, 256);
    for (let i = 0; i < pixels.data.length; i += 4) {
      // Retira a extrusão escura do lettering original, mantendo só a face pintada.
      const face = Math.min(1, Math.max(0, (pixels.data[i + 1] - 95) / 60));
      pixels.data[i + 3] *= face * .92;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) {
      const x = 25 + i * 48;
      ctx.beginPath(); ctx.moveTo(x, 214); ctx.lineTo(x + 2, 76); ctx.lineTo(x + 17, 27);
      ctx.lineTo(x + 33, 76); ctx.lineTo(x + 34, 214); ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = 'destination-out';
    // Falhas de tinta seguem os veios e a junta entre as duas tábuas.
    for (let i = 0; i < 110; i++) {
      ctx.fillStyle = i % 4 ? '#0005' : '#000b';
      ctx.fillRect((i * 173 + 39) % 1024, (i * 47 + 13) % 256, 4 + i % 23, 1 + i % 2);
    }
    ctx.clearRect(0, 202, 1024, 8);
  });
  cratePaint.needsUpdate = true; crateInscription.visible = false; // home sem caixas: sem a pintura ARSENAL
};
crateLetters.src = './assets/menu/lettering-arsenal.webp';
const crateLabelPoint = new V3(), crateBasePoint = new V3(), crateLabelLeft = new V3(), crateLabelRight = new V3(), pigPoint = new V3();
const stageShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), new THREE.MeshBasicMaterial({
  map: canvasTex(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, '#24160cc0'); g.addColorStop(1, '#24160c00');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  }), transparent: true, depthWrite: false,
}));
stageShadow.rotation.x = -Math.PI / 2; stageShadow.position.y = -0.012; menuStage.add(stageShadow);
const crateContactShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.7), stageShadow.material.clone());
crateContactShadow.rotation.x = -Math.PI / 2;
crateContactShadow.position.set(.08, -.98, .05); menuStage.add(crateContactShadow);
const wardrobeShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .65), stageShadow.material.clone());
wardrobeShadow.rotation.x = -Math.PI / 2; wardrobeShadow.position.set(1.45, -.98, .38); menuStage.add(wardrobeShadow);
// Home sem caixas: o caixote ARSENAL e a mala TROCAR VISUAL saem do cenário, junto com as sombras de contato deles.
// O Docão desce até o assoalho pintado no fundo (piso do palco, y ≈ -0,985) e ganha uma sombra de contato sutil ali.
const HOME_DECK_Y = -.975;
for (const child of menuStage.children) if (child !== stageShadow) child.visible = false;
stageShadow.position.y = HOME_DECK_Y + .006; stageShadow.scale.set(.62, .62, 1); stageShadow.material.opacity = .7;
const homeDeckDrop = HOME_DECK_Y;
const crateEndPosition = new V3(), crateEndLook = new V3(), crateLookMatrix = new THREE.Matrix4(), crateEndQuaternion = new THREE.Quaternion();
const crateEase = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function updateCrateJourney(dt) {
  const trip = crateJourney;
  if (trip.phase === 'closed') { menuActorRoot.position.set(0, homeDeckDrop, 0); stageShadow.material.opacity = .7; return; }
  const reducedMotion = prefersReducedMotion.matches;
  const direction = trip.target ? 1 : -1;
  trip.progress = reducedMotion ? trip.target : clamp(trip.progress + direction * dt / 1.85, 0, 1);
  const p = trip.progress, dressing = trip.view === 'operator';
  // O Docão dá espaço à tampa antes de a câmera descer.
  const step = dressing ? 0 : crateEase(p / .24);
  stageShadow.material.opacity = 1 - step;
  menuActorRoot.position.set(1.75 * step, homeDeckDrop + (-.94 - homeDeckDrop) * step, -.8 * step).applyAxisAngle(new V3(0, 1, 0), menuStage.rotation.y);
  const opening = crateEase((p - .14) / .38);
  crateLid.rotation.x = dressing ? 0 : -1.95 * opening;
  wardrobeCase.userData.door.rotation.y = dressing ? -1.95 * opening : 0;
  const dive = crateEase((p - .32) / .68);
  if (dressing) {
    crateEndPosition.set(0, .42, .035).applyMatrix4(wardrobeCase.matrixWorld);
    crateEndLook.set(0, .42, -.16).applyMatrix4(wardrobeCase.matrixWorld);
  } else {
    crateEndPosition.set(0, -.23, .21).applyMatrix4(menuStage.matrixWorld);
    crateEndLook.set(0, -.79, -.37).applyMatrix4(menuStage.matrixWorld);
  }
  crateLookMatrix.lookAt(crateEndPosition, crateEndLook, camera.up); crateEndQuaternion.setFromRotationMatrix(crateLookMatrix);
  camera.position.lerpVectors(trip.homePosition, crateEndPosition, dive);
  camera.quaternion.copy(trip.homeQuaternion).slerp(crateEndQuaternion, dive);
  camera.near = THREE.MathUtils.lerp(trip.homeNear, dressing ? .015 : .1, dive);
  camera.setViewOffset(innerWidth, innerHeight, trip.homeOffset * innerWidth * (1 - dive), 0, innerWidth, innerHeight);
  if (trip.target && p === 1 && trip.phase === 'opening') {
    trip.phase = 'inside'; $('menu').dataset.crateState = 'inside';
    crateMenuBusy(false); setMenuView(trip.view);
    $('menuBack').textContent = dressing ? '← FECHAR MALA' : '← FECHAR CAIXA';
  } else if (!trip.target && p === 0) {
    trip.phase = 'closed'; delete $('menu').dataset.crateState; delete $('menu').dataset.container;
    crateMenuBusy(false); setMenuView(trip.nextView);
    $('menuBack').textContent = '← VOLTAR À PARTIDA';
    menuActorRoot.position.set(0, homeDeckDrop, 0);
  }
}
const showcase = new THREE.Group(); showcase.position.set(0, 3, 0); scene.add(showcase);
const wardrobePreviewScene = new THREE.Scene();
wardrobePreviewScene.add(new THREE.HemisphereLight(0xffedca, 0x46573a, 2.1));
const wardrobePreviewLight = new THREE.DirectionalLight(0xffd79b, 2.4);
wardrobePreviewLight.position.set(-3, 7, 5); wardrobePreviewScene.add(wardrobePreviewLight);
const wardrobePreviewCamera = new THREE.PerspectiveCamera(38, 1, .1, 20);
wardrobePreviewCamera.position.set(0, 1.05, 4.5); wardrobePreviewCamera.lookAt(0, 1.05, 0);
const wardrobePreviewPosition = new V3(), wardrobePreviewRotation = new THREE.Quaternion();
let wardrobePreviewRenderer = null;
let wardrobePreviewWidth = 0, wardrobePreviewHeight = 0;
let wardrobeGun = { key: 'rifle', id: '', name: 'Fuzil de fábrica' };
let wardrobeHold = null;
let previewShown = '';
function wardrobeHoldModel(skinId) {
  if (wardrobeHold && wardrobeHold.skin === skinId) return wardrobeHold.model;
  const model = makeDocao(skinId || DEFAULT_SKIN, { withGun: true, pose: 'gun' });
  model.guns.forEach((g) => { g.visible = false; if (g.userData.twin) g.userData.twin.visible = false; });
  wardrobeHold = { skin: skinId, model };
  return model;
}
function showWardrobeGun(model) {
  const idx = WEAPONS.findIndex((w) => w.key === wardrobeGun.key);
  const i = idx < 0 ? 0 : idx;
  const stamp = `${i}|${wardrobeGun.id || ''}`;
  const previewScale = { pistol: 2.2, sniper: 1.2, canhao: 1.05, p90: 1.55, carabina: 1.55, rifle: 1.45 }[wardrobeGun.key] || 1.45;
  model.guns.forEach((g, n) => {
    const on = n === i;
    g.visible = on;
    if (g.userData.twin) g.userData.twin.visible = false;
    if (on) g.scale.setScalar(previewScale);
  });
  if (model.group.userData.wardrobeStamp === stamp) return;
  model.group.userData.wardrobeStamp = stamp;
  if (WEAPONS[i] && WEAPONS[i].key === 'sniper') paintSniper(model, wardrobeGun.id);
  else if (model.guns[i]) paintGunMesh(model.guns[i], wardrobeGun.id);
}
document.addEventListener('docao-gun-preview', (e) => {
  const d = e.detail || {};
  wardrobeGun = { key: d.key || 'rifle', id: d.id || '', name: d.name || 'Arma de fábrica' };
  const cap = $('wardrobePreview') && $('wardrobePreview').querySelector('span');
  if (cap) cap.textContent = wardrobeGun.name;
  if (wardrobeHold) wardrobeHold.model.group.userData.wardrobeStamp = '';
});
function renderWardrobePreview() {
  if (crateJourney.phase !== 'inside' || crateJourney.view !== 'operator') return;
  if (!wardrobePreviewRenderer) {
    wardrobePreviewRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    wardrobePreviewRenderer.setPixelRatio(previewPixelRatio());
    wardrobePreviewRenderer.domElement.setAttribute('aria-hidden', 'true');
    $('wardrobePreview').appendChild(wardrobePreviewRenderer.domElement);
  }
  const rect = $('wardrobePreview').getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const model = wardrobeHoldModel(previewShown || selectedSkin);
  showWardrobeGun(model);
  const group = model.group;
  wardrobePreviewScene.add(group); group.position.set(0, 0, 0); group.rotation.set(0, 0.95 + Math.sin(menuT * 1.8) * 0.04, 0);
  wardrobePreviewCamera.position.set(1.15, 1.2, 2.55); wardrobePreviewCamera.lookAt(0.05, 0.95, 0.15);
  wardrobePreviewCamera.aspect = rect.width / rect.height; wardrobePreviewCamera.updateProjectionMatrix();
  if (wardrobePreviewWidth !== rect.width || wardrobePreviewHeight !== rect.height) {
    wardrobePreviewRenderer.setSize(rect.width, rect.height, false);
    wardrobePreviewWidth = rect.width; wardrobePreviewHeight = rect.height;
  }
  wardrobePreviewRenderer.render(wardrobePreviewScene, wardrobePreviewCamera);
  wardrobePreviewScene.remove(group);
}
let selectedSkin = getSkin(localStorage.getItem('docao.skin') || DEFAULT_SKIN).id, preview = null;
// Cinco classes no navegador. A última usada é a que nasce. docao.primary continua espelhando a classe armada.
let arsenalUi = null;
let classes = [], classIndex = 0, spawnedClass = 0, benchOn = false, benchWeapon = 0, benchSlot = 'optic', benchLook = '', arsenalFocus = -1, pauseArmTab = 'rajada', deathArmTab = 'rajada', deathSkinBusy = false;
const DEATH_HINT = '1–5 escolhe a classe. O arsenal grava a arma nela. A skin entra nesta partida. U volta na última · Espaço nasce.';
const LIVE_HINT = '1–5 escolhe a classe. O arsenal troca a arma agora e o pente não enche sozinho. U volta pra última. O tracinho branco é a arma de fábrica.';
let selectedPrimary = 0, selectedSecondary = PISTOL, selectedMelee = KNIFE;
function bootClasses() {
  let raw = null, legacy = {};
  try {
    raw = JSON.parse(localStorage.getItem('docao.classes') || 'null');
    legacy = { primary: parseInt(localStorage.getItem('docao.primary')), secondary: parseInt(localStorage.getItem('docao.secondary')), melee: parseInt(localStorage.getItem('docao.melee')), hand: localStorage.getItem('docao.hand') };
    classIndex = clampClassIndex(parseInt(localStorage.getItem('docao.classe')));
  } catch (e) { raw = null; classIndex = 0; }
  classes = normalizeClasses(raw, legacy);
  const c = classes[classIndex];
  selectedPrimary = c.primary; selectedSecondary = c.secondary; selectedMelee = c.melee; spawnHold = normHand(c.hand); spawnedClass = classIndex;
  saveClasses();
}
function saveClasses() {
  try { localStorage.setItem('docao.classes', JSON.stringify(classes)); localStorage.setItem('docao.classe', String(classIndex)); } catch (e) { /* sem storage */ }
}
function kitsNow() {
  const pack = classLoad(classes[classIndex], activeWeapons());
  return { load: pack, kits: pack.kits };
}
function mirrorLegacy() {
  const c = classes[classIndex]; if (!c) return;
  try {
    localStorage.setItem('docao.primary', String(c.primary));
    localStorage.setItem('docao.secondary', String(c.secondary));
    localStorage.setItem('docao.melee', String(c.melee));
    localStorage.setItem('docao.hand', normHand(c.hand));
  } catch (e) { /* sem storage */ }
}
bootClasses();
let saberColor = (() => { try { const v = localStorage.getItem('docao.saber'); if (SABER_COLORS.some((c) => c.hex === v)) return v; } catch (e) { /* sem storage */ } return SABER_COLORS[0].hex; })();
function paintSabers() {
  colorSabers(fp.guns, saberColor);
  for (const e of entities) if (e.model) colorSabers(e.model.guns, saberColor);
}
function buildSaberColors() {
  const row = $('saberColors'); if (!row) return;
  row.innerHTML = '';
  for (const c of SABER_COLORS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'saberchip'; b.title = c.id; b.style.background = c.hex;
    b.classList.toggle('active', c.hex === saberColor);
    b.onclick = () => {
      saberColor = c.hex; try { localStorage.setItem('docao.saber', saberColor); } catch (e) { /* sem storage */ }
      document.querySelectorAll('.saberchip').forEach((el) => el.classList.toggle('active', el.title === c.id));
      paintSabers();
    };
    row.appendChild(b);
  }
  paintSabers();
  const wrap = $('saberRow'); if (wrap) wrap.hidden = !isSaber(selectedMelee);
}
function primChip(i, keyHint, onPick, kind) {
  const w = WEAPONS[i]; const b = document.createElement('button'); b.className = 'primchip'; b.dataset.i = i; b.dataset.pick = kind || 'primary';
  const name = w.key === 'shotgun' ? 'Calibre 12 Chiqueiro' : w.name;
  b.innerHTML = `${keyHint ? `<kbd>[${keyHint}]</kbd>` : ''}<span class="wthumb" data-w="${i}"></span><span class="wtxt">${escapeHtml(name)}<small>${escapeHtml(w.desc)}</small></span>`;
  if (weaponThumbs[i]) b.querySelector('.wthumb').style.backgroundImage = `url("${weaponThumbs[i]}")`;
  b.onclick = () => onPick(i); return b;
}
function markPick(kind, i) {
  document.querySelectorAll(`.primchip[data-pick="${kind}"]`).forEach((c) => c.classList.toggle('active', +c.dataset.i === i));
}
// ---------------- Treino (Estande do Docão) ----------------
// B / N / M: próxima primária / secundária / faca-sabre, na hora e com pente cheio (online o servidor faz o mesmo ao receber 'pr')
function courseWeapon() {
  return currentMap && currentMap.id === 'granja' ? GUN_MESH.carabina : PISTOL;
}
function armPit() {
  const p = player; if (!p) return;
  const w = courseWeapon();
  const knife = w === PISTOL ? KNIFE : w;
  p.slots = [w, w, knife];
  p.primary = w; p.secondary = w; p.melee = knife;
  p.nextPrimary = w; p.nextSecondary = w; p.nextMelee = knife;
  p.mag[w] = WEAPONS[w].mag; p.reserve[w] = WEAPONS[w].reserve;
  p.reloadEnd = 0; p.switchEnd = 0; p.burstLeft = 0;
  if (p.weapon !== w) setWeapon(p, w);
}
function trainSwap(code) {
  const cyc = (list, cur) => { const L = pool(list); if (!L.length) return cur; const i = L.includes(cur) ? L.indexOf(cur) : 0; return L[(i + 1) % L.length]; };
  let w;
  if (code === 'KeyB') { setPrimary(cyc(PRIMARIES, selectedPrimary)); w = selectedPrimary; }
  else if (code === 'KeyN') { setSecondary(cyc(SECONDARIES, selectedSecondary)); w = selectedSecondary; }
  else { setMelee(cyc(MELEES, selectedMelee)); w = selectedMelee; }
  equipLiveLoadout(w);
}
// aplica o loadout escolhido no jogador vivo: slots novos, pente cheio só nas armas que entraram, saca a que trocou
function equipClassNow(p, hold) {
  if (armsMode() || survOn()) return;
  if (!p) return;
  const old = p.slots.slice();
  const pack = kitsNow();
  p.kit = pack.kits;
  p.primary = p.nextPrimary = pack.load.primary; p.secondary = p.nextSecondary = pack.load.secondary; p.melee = p.nextMelee = pack.load.melee;
  p.slots = [p.primary, p.secondary, p.melee];
  for (const i of p.slots) {
    const cap = gunOf(p, i).mag;
    if (!old.includes(i)) { p.mag[i] = cap; p.reserve[i] = WEAPONS[i].reserve; if (WEAPONS[i].revolver) setDrum(p, i, WEAPONS[i].mag); }
    else p.mag[i] = Math.min(p.mag[i] | 0, cap);
  }
  const w = hold != null && p.slots.includes(hold) ? hold : old[0] !== p.primary ? p.primary : old[1] !== p.secondary ? p.secondary : old[2] !== p.melee ? p.melee : p.weapon;
  p.reloadEnd = 0; p.knifeMode = false;
  if (p.slots.includes(w)) { switchWeapon(p, w); if (p.weapon !== w) setWeapon(p, w); }
}
function equipLiveLoadout(w) {
  equipClassNow(player, w);
  if (player && WEAPONS[w]) flashMsg(`${WEAPONS[w].name} · ${WEAPONS[w].desc}`);
}
// munição de reserva infinita e Copo Bomba/fumaça voltam sozinhos; pau de choque em 10 s (offline e online; online o servidor confere)
function trainRefill() {
  const p = player; if (!p || !p.alive) return;
  for (const i of p.slots) p.reserve[i] = WEAPONS[i].reserve;
  if (p.nades < NADE.max && gameTime - (p.lastNadeT ?? -9) > TRAIN.nadeRefill + 0.25 && !p.charging) p.nades = NADE.max;
  if (!online) { p.smokeNades = clientPower('smoke') ? Math.max(p.smokeNades || 0, 1) : 0; shockRefill(p); } // pau de choque: volta em 10 s (online o servidor manda 'skn')
}
// número de dano subindo em cima do alvo (amarelo = cabeça) + painel "último acerto"
const dmgPops = [];
function dmgPopup(t, amount, head) {
  const n = Math.round(amount); if (!(n > 0) || !t.pos) return;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const x = cv.getContext('2d');
  x.font = '900 64px Fredoka, "Trebuchet MS", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#2a1410';
  const txt = head ? `${n}!` : String(n); x.strokeText(txt, 128, 52); x.fillStyle = head ? '#ffd23a' : '#ffffff'; x.fillText(txt, 128, 52);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
  sp.renderOrder = 999; const s = head ? 0.085 : 0.065; sp.scale.set(s * 2.67, s, 1);
  sp.position.set(t.pos.x + rand(-0.35, 0.35), t.pos.y + 2.3 + rand(0, 0.25), t.pos.z); scene.add(sp); dmgPops.push({ sp, born: gameTime, vy: 1.1 });
  const d = player ? Math.round(Math.hypot(t.pos.x - player.pos.x, t.pos.z - player.pos.z)) : 0;
  const tot = (t.trainTot && gameTime - t.trainLast < 3 ? t.trainTot : 0) + n; t.trainTot = tot; t.trainLast = gameTime;
  const el = $('trainInfo'); if (el) { el.classList.remove('hidden'); el.innerHTML = `Último: <b class="${head ? 'hd' : ''}">${n}</b> ${head ? 'CABEÇA' : 'corpo'} · ${d} m · ${escapeHtml(t.name)} · seguidos: <b>${tot}</b>`; }
}
function updateDmgPops(dt) {
  for (let i = dmgPops.length - 1; i >= 0; i--) {
    const q = dmgPops[i], age = gameTime - q.born; q.sp.position.y += q.vy * dt; q.sp.material.opacity = Math.max(0, 1 - Math.max(0, age - 0.5) / 0.4);
    if (age > 0.9 || age < 0) { scene.remove(q.sp); q.sp.material.map.dispose(); q.sp.material.dispose(); dmgPops.splice(i, 1); }
  }
}
function sendLoadout() {
  const live = !!(player && player.alive && (bombPick || invPick || (typeof training === 'function' && training())));
  if (live) equipClassNow(player);
  if (bombPick) renderBLoad();
  if (!online || !online.net) return;
  const pack = kitsNow();
  const inLobby = !online.lobby || online.lobby.state !== 'playing';
  if (inLobby) online.net.send({ t: 'prof', name: myName(), skin: selectedSkin, primary: pack.load.primary, secondary: pack.load.secondary, melee: pack.load.melee, kit: pack.kits });
  else netEv(['pr', pack.load.primary, pack.load.secondary, pack.load.melee, pack.kits]);
}
function setSpawnHand(h) {
  spawnHold = normHand(h);
  if (classes[classIndex]) classes[classIndex].hand = spawnHold;
  saveClasses(); mirrorLegacy();
  syncLoadoutUi();
}
function setPrimary(i) {
  selectedPrimary = i;
  if (classes[classIndex]) classes[classIndex].primary = i;
  saveClasses(); mirrorLegacy();
  if (player) player.nextPrimary = i;
  if (player && !player.alive) setSpawnHand('primary');
  sendLoadout();
  markPick('primary', i);
  syncLoadoutUi();
}
function setSecondary(i) {
  selectedSecondary = i;
  if (classes[classIndex]) classes[classIndex].secondary = i;
  saveClasses(); mirrorLegacy();
  if (player) player.nextSecondary = i;
  sendLoadout();
  markPick('secondary', i);
  syncLoadoutUi();
}
function setMelee(i) {
  selectedMelee = i;
  if (classes[classIndex]) classes[classIndex].melee = i;
  saveClasses(); mirrorLegacy();
  if (player) player.nextMelee = i;
  sendLoadout();
  markPick('melee', i);
  const row = $('saberRow'); if (row) row.hidden = !isSaber(i);
  syncLoadoutUi();
}
function armClass(i) {
  if (armsMode() && state !== 'menu') return;
  classIndex = clampClassIndex(i);
  const pack = kitsNow();
  selectedPrimary = pack.load.primary; selectedSecondary = pack.load.secondary; selectedMelee = pack.load.melee;
  spawnHold = pack.load.hand;
  if (classes[classIndex]) classes[classIndex].hand = spawnHold;
  saveClasses(); mirrorLegacy();
  if (player) { player.nextPrimary = pack.load.primary; player.nextSecondary = pack.load.secondary; player.nextMelee = pack.load.melee; }
  sendLoadout();
  if ($('pause') && !$('pause').classList.contains('hidden') && pauseClassesAllowed()) showPauseLoadout(true);
  markPick('primary', selectedPrimary); markPick('secondary', selectedSecondary); markPick('melee', selectedMelee);
  syncLoadoutUi();
}
function tuneClass(i, patch) {
  const c = classes[clampClassIndex(i)]; if (!c || !patch) return;
  if (patch.name != null) c.name = String(patch.name).trim().slice(0, 16) || c.name;
  if (patch.primary != null) c.primary = patch.primary | 0;
  if (patch.secondary != null) c.secondary = patch.secondary | 0;
  if (patch.melee != null) c.melee = patch.melee | 0;
  if (patch.hand) c.hand = normHand(patch.hand);
  if (patch.kits && typeof patch.kits === 'object') c.kits = patch.kits;
  saveClasses();
  paintClassSurfaces();
}
function buildPrimaryPickers() {
  const l = $('primList'); l.innerHTML = '';
  for (const cat of CATEGORIES) {
    const box = document.createElement('div'); box.className = 'wcat';
    const title = document.createElement('div'); title.className = 'label2'; title.textContent = cat.title; box.appendChild(title);
    const grid = document.createElement('div'); grid.className = 'wgrid' + (cat.weapons.length < 3 || cat.id === 'secundaria' ? ' small' : '');
    const basePick = cat.pick === 'secondary' ? setSecondary : cat.pick === 'melee' ? setMelee : setPrimary;
    const onPick = (i) => {
      if (cat.pick === 'primary' && i === selectedPrimary && arsenalFocus === i) { openBench(i); return; }
      if (cat.pick === 'primary') arsenalFocus = i;
      basePick(i);
    };
    for (const i of cat.weapons) grid.appendChild(primChip(i, '', onPick, cat.pick));
    box.appendChild(grid);
    if (cat.id === 'faca') { const row = $('saberRow'); if (row) box.appendChild(row); }
    l.appendChild(box);
  }
  markPick('primary', selectedPrimary); markPick('secondary', selectedSecondary); markPick('melee', selectedMelee);
  buildDeathPrimaries();
  const row = $('saberRow'); if (row) row.hidden = !isSaber(selectedMelee);
  buildDeathSec(); buildDeathMelee();
}
function paintPreview(id, persist) {
  const skin = getSkin(id), shown = skin.id;
  previewShown = shown;
  if (persist) {
    selectedSkin = shown; wardrobeDraft = false;
    try { localStorage.setItem('docao.skin', selectedSkin); } catch (e) { /* sem storage */ }
    saveAcctSkin(selectedSkin);
  } else wardrobeDraft = true;
  if (preview) { preview.disposed = true; showcase.remove(preview.group); }
  preview = makeDocao(shown, { withGun: false, pose: 'idle', hd: gfxPixelRatio() >= 1.5 }); showcase.add(preview.group); // vitrine do menu: rosto e camiseta em 2× quando a tela é densa
  $('skinName').textContent = skin.name;
  $('wardrobePreview').setAttribute('aria-label', `Prévia do visual ${skin.name}`);
  { const n = SKINS.findIndex((s) => s.id === shown); $('skinIdx').textContent = n < 0 ? (persist ? 'meu visual' : 'rascunho') : `${n + 1}/${SKINS.length}`; }
  document.querySelectorAll('.skinchip').forEach((c) => c.classList.toggle('active', persist && c.dataset.id === selectedSkin));
}
function setPreview(id) { paintPreview(id, true); }
function buildSkinPicker() {
  const list = $('skinList'); list.innerHTML = '';
  for (const sk of SKINS) {
    const b = document.createElement('button'); b.className = 'skinchip'; b.dataset.id = sk.id; b.title = sk.name;
    const base = sk.shirt && sk.shirt.color ? sk.shirt.color : '#d8261c'; const acc = (sk.parts || []).find((p) => p.color);
    b.style.background = acc ? `linear-gradient(180deg, ${acc.color} 0 45%, ${base} 45% 100%)` : base; b.onclick = () => { setPreview(sk.id); document.dispatchEvent(new CustomEvent('docao-skin-catalog')); }; list.appendChild(b);
  }
  const step = (d) => { let i = SKINS.findIndex((s) => s.id === selectedSkin); if (i < 0) i = d > 0 ? -1 : 0; setPreview(SKINS[(i + d + SKINS.length) % SKINS.length].id); document.dispatchEvent(new CustomEvent('docao-skin-catalog')); };
  $('skinPrev').onclick = () => step(-1); $('skinNext').onclick = () => step(1);
}
const weaponThumbs = [];
const arsenalKnifeModels = new Map(), arsenalFactoryThumbs = new Map();
function arsenalModel(i, skinId = '') {
  if (i !== KNIFE) return fp.guns[i];
  if (!arsenalKnifeModels.has(skinId)) {
    const look = knifeLook(skinId), model = makeKnife(1, 0.004, look.kind, look.finish);
    if (look.kind === 'butterfly') poseButterfly(model, 0, 1);
    arsenalKnifeModels.set(skinId, model);
  }
  return arsenalKnifeModels.get(skinId);
}
function arsenalSkinThumb(i, id = '') {
  if (id) return lootItemThumb(itemById(id));
  if (!arsenalFactoryThumbs.has(i) && weaponThumbs[i]) {
    const model = arsenalModel(i);
    const url = renderWeaponThumb(model, 192, 112, clone => {
      if (i !== KNIFE && skinChannel(i)) paintThumbGun(clone, { gun: WEAPONS[i].key });
    });
    arsenalFactoryThumbs.set(i, url);
  }
  return arsenalFactoryThumbs.get(i) || weaponThumbs[i] || '';
}
arsenalUi = createArsenal($('arsenalApp'), {
  thumbs: weaponThumbs,
  snapshot: () => ({ classes, index: classIndex }),
  pool, model: arsenalModel, arm: armClass,
  skins: i => ({
    items: ownedWeaponSkins(i, getItems()),
    equipped: equippedWeaponSkin(i, getAccount()),
    signedIn: !!getAccount(),
    local: !!getAccount()?.dev,
  }),
  knifeModels: () => unlockedKnifeModels(getItems(), getAccount()?.knife || ''),
  skinThumb: arsenalSkinThumb,
  prepareSkin: (i, id, clone) => {
    if (i !== KNIFE && skinChannel(i)) paintThumbGun(clone, itemById(id) || { gun: WEAPONS[i].key });
  },
  equipSkin: (i, id) => equipWeaponSkin(i, id),
  saber: i => isSaber(i) ? { colors: SABER_COLORS, selected: saberColor } : null,
  colorSaber: hex => {
    if (!SABER_COLORS.some(c => c.hex === hex)) return;
    saberColor = hex;
    try { localStorage.setItem('docao.saber', hex); } catch (e) { /* sem storage */ }
    paintSabers();
  },
  rename: name => tuneClass(classIndex, { name: name.trim() || `Classe ${classIndex + 1}` }),
  equip: (slot, i, kit) => {
    const c = classes[classIndex], key = WEAPONS[i].key;
    c.kits[key] = clampKit(i, kit);
    (slot === 'primary' ? setPrimary : slot === 'secondary' ? setSecondary : setMelee)(i);
  },
  close: () => openMenuView('match'),
  shoot: () => { $('modeShoot').click(); openMenuView('match'); },
  truco: () => { $('modeTruco').click(); openMenuView('match'); },
});
arsenalUi.render();
initQuartel({ // Quartel (hub social): ganchos pro quartel.js
  get scene() { return scene; },
  startLocal: () => startQuartelLocal(),
  isOnline: () => !!online,
  joinRoom: (code, opts) => joinRoom(code, opts),
  leave: (silent) => { if (online) leaveOnline(silent); else if (!silent) toMenu(); },
  freeMouse: () => { deathUnlock = true; releaseLook(); if (document.pointerLockElement) document.exitPointerLock(); },
  relock: () => { deathUnlock = false; if (state === 'playing') lockPointer(); },
  flash: (msg) => flashMsg(msg), toast: (msg) => flashMsg(msg),
  myId: () => (online ? online.myId : (player ? player.id : 1)), myName: () => profile().name,
  player: () => player, entities: () => entities, currentMap: () => currentMap,
  startEmote: () => { if (player && player.alive && !emote.on) startEmote(); },
  send: (o) => { if (online && online.net) online.net.send(o); },
  groundAt: (x, z) => { try { return groundAt(x, z, 3); } catch (e) { return 0; } },
});
buildSkinPicker(); setPreview(selectedSkin); buildPrimaryPickers(); buildSaberColors();
function paintWeaponThumbs() {
  document.querySelectorAll('.wthumb').forEach((el) => {
    const url = weaponThumbs[+el.dataset.w];
    if (url) el.style.backgroundImage = `url("${url}")`;
  });
}
function makeWeaponThumbs() {
  let i = 0;
  const next = () => {
    if (i >= fp.guns.length) { paintWeaponThumbs(); paintClassSurfaces(); window.__gunThumbs = weaponThumbs.length; warmLootThumbs(); return; }
    try { weaponThumbs[i] = renderWeaponThumb(fp.guns[i]); } catch (e) { console.warn('miniatura da arma', i, e); }
    i++; requestAnimationFrame(next);
  };
  requestAnimationFrame(next);
}
makeWeaponThumbs();

// ---------------- Mapas ----------------
let navMs = 0, showBaseY = 3, menuPreviewX = 0, showCamYaw = 0;
let showSpin = 0, showSpinVel = 0, showDrag = null; // giro manual do Docão no menu
function menuCanSpin(ev) {
  if (state !== 'menu' || crateJourney.phase !== 'closed' || (ev.button != null && ev.button !== 0)) return false;
  const t = ev.target;
  return !!(t && t.closest && !t.closest('button, a, input, select, textarea, label, summary, .menu-panel, .loadout-dock, .elo-dock, .showcase-actions, .menu-tools, .menu-key-hints'));
}
$('menu').addEventListener('pointerdown', (ev) => {
  if (!menuCanSpin(ev)) return;
  showDrag = { x0: ev.clientX, spin0: showSpin, lastX: ev.clientX, lastT: performance.now() };
  showSpinVel = 0;
  $('menu').classList.add('spinning');
  try { $('menu').setPointerCapture(ev.pointerId); } catch (e) { /* sem capture */ }
});
$('menu').addEventListener('pointermove', (ev) => {
  if (!showDrag) return;
  const now = performance.now(), step = Math.max(0.016, (now - showDrag.lastT) / 1000);
  showSpin = showDrag.spin0 + (ev.clientX - showDrag.x0) * 0.012;
  showSpinVel = Math.max(-2.2, Math.min(2.2, (ev.clientX - showDrag.lastX) / step * 0.012));
  showDrag.lastX = ev.clientX; showDrag.lastT = now;
});
const endShowDrag = () => { if (!showDrag) return; showDrag = null; $('menu').classList.remove('spinning'); };
$('menu').addEventListener('pointerup', endShowDrag);
$('menu').addEventListener('pointercancel', endShowDrag);

// Sombras do menu: três Docões em miniatura, sempre dançando. O clique escolhe a da vitória.
const danceScene = new THREE.Scene();
const danceCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
danceCam.position.set(0.9, 2.4, 8);
const danceCast = DANCES.map((d) => ({ ...d, model: null }));
let danceRenderer = null, danceW = 0, danceH = 0;
function setDance(id) {
  selectedDance = normDance(id);
  try { localStorage.setItem('docao.dance', selectedDance); } catch (e) { /* sem storage */ }
  document.querySelectorAll('[data-dance]').forEach((b) => b.classList.toggle('on', b.dataset.dance === selectedDance));
  if (online && online.net) online.net.send({ t: 'prof', dance: myDance() });
  danceCast.forEach((d) => { if (d.model && d.model.shadowMat) d.model.shadowMat.color.set(d.id === selectedDance ? 0x3a1612 : 0x140e0c); });
}
function buildDancePicks() {
  const card = (d, cls) => `<button type="button" class="${cls}" data-dance="${d.id}">${cls === 'small' ? d.name : `<b>${d.name}</b><small>${d.line}</small>`}</button>`;
  const pause = $('pauseDancePicks');
  if (pause) {
    pause.innerHTML = DANCES.map((d) => card(d, 'small')).join('');
    pause.addEventListener('click', (ev) => { const b = ev.target.closest('[data-dance]'); if (b) setDance(b.dataset.dance); });
  }
  setDance(selectedDance);
}
buildDancePicks();
document.addEventListener('docao-dance-pick', (e) => setDance(e.detail));
document.addEventListener('docao-knife-pick', (e) => {
  applyHeldKnife(e.detail);
  arsenalUi?.render();
  paintDeathSkins();
  if (player && player.weapon === KNIFE) startButterfly();
  if (online && online.net) online.net.send({ t: 'prof', knife: e.detail || '' });
});
document.addEventListener('docao-sniper-pick', (e) => {
  applyHeldSniper(e.detail);
  arsenalUi?.render();
  paintDeathSkins();
  if (online && online.net) online.net.send({ t: 'prof', sniper: e.detail || '' });
});
document.addEventListener('docao-gun-pick', (e) => {
  const d = e.detail || {};
  applyHeldGun(d.key, d.id || '');
  arsenalUi?.render();
  paintDeathSkins();
  if (online && online.net) online.net.send({ t: 'prof', gun: { k: d.key, id: d.id || '' } });
});
document.addEventListener('docao-look-preview', (e) => paintPreview(e.detail, false));
function layoutDanceCast() {
  danceCast.forEach((d) => {
    if (!d.model) { d.model = makeShadowDancer(); danceScene.add(d.model.group); }
  });
  setDance(selectedDance);
}
function renderDanceShadows(t) {
  if ($('menu').classList.contains('hidden') || crateJourney.phase !== 'closed') return;
  const stage = $('danceStage'); if (!stage) return;
  const rect = stage.getBoundingClientRect();
  if (rect.width < 8 || rect.height < 8) return;
  if (!danceRenderer) {
    danceRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    danceRenderer.setPixelRatio(previewPixelRatio());
    danceRenderer.setClearColor(0x000000, 0);
    danceRenderer.domElement.setAttribute('aria-hidden', 'true');
    stage.insertBefore(danceRenderer.domElement, stage.firstChild);
  }
  if (!danceCast[0].model) layoutDanceCast();
  if (danceW !== rect.width || danceH !== rect.height) { danceRenderer.setSize(rect.width, rect.height, false); danceW = rect.width; danceH = rect.height; }
  const stacked = rect.height >= rect.width;
  const cols = stacked ? 1 : 3, rows = stacked ? 3 : 1;
  const cw = rect.width / cols, ch = rect.height / rows;
  danceRenderer.setScissorTest(true);
  danceRenderer.setClearColor(0x000000, 0);
  danceCast.forEach((d, i) => {
    const yaw = d.id === 'moonwalk' ? 0.95 : d.id === 'mewing' ? -0.65 : 0.15;
    d.model.group.scale.setScalar(1);
    d.model.danceBase = { x: 0, y: 0, z: 0, yaw };
    d.model.group.visible = true;
    danceCast.forEach((o, j) => { if (o.model) o.model.group.visible = j === i; });
    poseVictory(d.model, d.id, t);
    const col = stacked ? 0 : i, row = stacked ? i : 0;
    const x = col * cw, y = rect.height - (row + 1) * ch;
    danceRenderer.setViewport(x, y, cw, ch);
    danceRenderer.setScissor(x, y, cw, ch);
    const aspect = cw / ch, height = stacked ? 3.9 : 2.7, width = height * aspect, lookY = stacked ? 0.28 : 0.9;
    danceCam.left = -width / 2; danceCam.right = width / 2;
    danceCam.bottom = lookY - height / 2; danceCam.top = lookY + height / 2;
    danceCam.position.set(0.55, lookY, 6); danceCam.lookAt(0, lookY, 0);
    danceCam.updateProjectionMatrix();
    danceRenderer.clear(true, true, false);
    danceRenderer.render(danceScene, danceCam);
  });
  danceCast.forEach((d) => { if (d.model) d.model.group.visible = true; });
  danceRenderer.setScissorTest(false);
  danceRenderer.setViewport(0, 0, rect.width, rect.height);
}
// câmera da vitrine: por padrão olha o Docão de frente (+Z), mas se tiver parede/ônibus/casa no caminho (ex.: Vizinhança Cheers,
// onde a câmera ficava dentro do ônibus e o menu mostrava só um fundo escuro) gira em volta até achar um ângulo livre.
function pickShowcaseCam() {
  const sp = showcase.position, head = new V3(sp.x, showBaseY + 1.0, sp.z);
  for (const a of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, Math.PI]) {
    const far = new V3(sp.x + Math.sin(a) * 4.6, showBaseY + 1.25, sp.z + Math.cos(a) * 4.6);
    if (losClear(head, far)) { showCamYaw = a; return; }
  }
  showCamYaw = 0;
}
let gasSim = null, gasView = null;
function ensureGasView() {
  if (gasView) return gasView;
  gasView = createGasView(scene, { hiss(vol) { if (!(vol > 0.02)) return; noise(0.12, 2400, vol * 0.55, 'highpass'); tone('triangle', 720, 540, 0.09, vol * 0.12); } });
  return gasView;
}
function bindGas(mapId, pack) {
  ensureGasView().mount(mapId);
  gasSim = createGasSim(mapId);
  if (pack) gasSim.apply(pack);
  gasView.syncAll(gasSim.list);
}
function boomGasClient(c, attacker) {
  if (gasView) gasView.sync(c);
  const p = gasCenter(c);
  blast(new V3(p.x, p.y, p.z), attacker, { radius: GAS.blast.radius, maxDmg: GAS.blast.maxDmg, selfMul: GAS.blast.selfMul, knock: GAS.blast.knock, lift: GAS.blast.lift, wIdx: W_GAS, kind: 'g', gasId: c.id });
}
function noteGasHit(c, dmg, shooter) {
  if (!gasSim || online) return false;
  const r = gasSim.hurt(c, dmg, gameTime, shooter);
  if (gasView) gasView.sync(c);
  if (r === 'boom') gasSim.detonate(c, gameTime, shooter, (ev) => boomGasClient(ev.c, ev.attacker));
  return !!r;
}
function stepGasLocal() {
  if (!gasSim || online) return;
  gasSim.step(gameTime, {
    boom: (c, credit) => gasSim.detonate(c, gameTime, credit, (ev) => boomGasClient(ev.c, ev.attacker)),
    sync: (c) => { if (gasView) gasView.sync(c); },
  });
}
function splashGasClient(pos, owner, o) {
  if (!gasSim || online || !gasSim.list.length) return;
  gasSim.splash(pos, o, gameTime, owner, {
    boom: (c, credit) => gasSim.detonate(c, gameTime, credit, (ev) => boomGasClient(ev.c, ev.attacker)),
    sync: (c) => { if (gasView) gasView.sync(c); },
  });
}
function loadMap(id, inv = false) { // inv: Invasão tem mais caixas de munição (map.invPickups)
  let map = getMap(id);
  if (map.glb && !glbMapReady(id)) { prepareGlbMap(id).catch(() => {}); console.warn('mapa ainda baixando', id); map = currentMap || MAPS[0]; id = map.id; } // quem chama espera o download (mapReady); aqui é só a rede de segurança
  const local = !!map.glb;
  if (currentMap === map && worldGroup) { bindGas(map.id); return map; }
  if (worldGroup) { scene.remove(worldGroup); disposeWorld(worldGroup); }
  for (const p of pickups) scene.remove(p.mesh); pickups.length = 0;
  const w = local ? buildGlbWorld(id) : buildWorld(map); worldGroup = w.group; scene.add(worldGroup);
  nevascaShow = map.id === 'posto-nevasca' ? mountNevasca(worldGroup, map) : null;
  doorGroups = new Map(); for (const g of w.doors || []) doorGroups.set(g.userData.doorId, g);
  nightLights = w.nightLights || []; nightAmb.stop();
  solids = w.solids; worldMeshes = w.meshes; mapBounds = map.size; indexSolids(map);
  applyPalette(scene, hemi, sun, map); fpHemi.intensity = map.palette.stars ? 1.25 : 1.8; applyDecorLights(gfxCfg().decor);
  SPAWNS = map.spawns.map(([x, z, y = 0]) => new V3(x, groundAt(x, z, y + 0.3), z));
  for (const [t, x, z, y] of inv && map.invPickups ? [...map.pickups, ...map.invPickups] : map.pickups) makePickup(t, x, z, y || 0);
  pickups.forEach((p) => (p.mesh.visible = state !== 'menu'));
  const t0 = performance.now();
  nav = buildNav({ hx: map.size[0], hz: map.size[1], spacing: map.navSpacing || 2, collides, groundAt, solids, topAt, solidsAt, snap: !!map.navSnap, seeds: SPAWNS.map((s) => [s.x, s.y, s.z]), extra: map.waypoints || [], avoid: map.navAvoid || [] });
  navMs = performance.now() - t0;
  showcase.position.set(...map.showcase); showBaseY = map.showcase[1]; pickShowcaseCam();
  currentMap = map; bindGas(map.id); return map;
}
// Survival: folhas fechadas entram na colisão e saem quando a porta abre. O grafo dos zumbis refaz junto.
function syncSurvivalSpace() {
  if (!currentMap || !surv) return;
  solids = mapSolids(currentMap).concat(closedDoorSolids(currentMap, surv.open));
  mapBounds = currentMap.size; indexSolids();
  const src = currentMap.survival.playerSpawns;
  SPAWNS = src.map(([x, z, y = 0]) => new V3(x, groundAt(x, z, y + 0.3), z));
  const seeds = currentMap.spawns.map(([x, z, y = 0]) => [x, groundAt(x, z, y + 0.3), z]);
  const t0 = performance.now();
  nav = buildNav({ hx: currentMap.size[0], hz: currentMap.size[1], spacing: currentMap.navSpacing || 2, collides, groundAt, solids, topAt, solidsAt, snap: !!currentMap.navSnap, seeds, extra: currentMap.waypoints || [], avoid: currentMap.navAvoid || [] });
  navMs = performance.now() - t0;
  if (inv) { inv.A.nav = nav; inv.A.P = PHYS; inv.rev = null; for (const z of inv.zombies || []) z.node = null; }
}
function applyDoorLeaf(id, open) {
  const g = doorGroups.get(id); if (!g) return;
  g.userData.want = open ? g.userData.openAngle : 0;
  if (open) g.rotation.y = g.userData.want;
}
function beginSurvival(saved) {
  if (!currentMap || !currentMap.survival) { surv = null; return; }
  surv = createMatchSurvival(currentMap);
  if (saved) { for (const id of saved.open || []) surv.open.add(id); for (const id of saved.areas || []) surv.areas.add(id); }
  if (isHistoria(mode)) openStoryCampus(currentMap, surv);
  for (const e of entities) if (e && !e.zt && !e.bot && e.points == null && e.pts == null) acceptPurse(e, SURVIVAL.START_POINTS, 0);
  syncSurvivalSpace();
  for (const [id, g] of doorGroups) applyDoorLeaf(id, surv.open.has(id));
  initAudio(); if (actx && master) nightAmb.start(actx, master);
  refreshSurvPts();
}
function paintSurvPurse() {
  const el = $('survPts'); if (!el) return;
  const on = survivalMode() && !!player && state !== 'menu';
  el.classList.toggle('hidden', !on);
  document.body.classList.toggle('survmode', on && state === 'playing');
  if (!on) return;
  const n = fmtPts((player.pts != null ? player.pts : player.points) | 0);
  const num = el.querySelector('span');
  if (num) num.textContent = n;
  else el.textContent = n;
}
function refreshSurvPts() { paintSurvPurse(); }
function survPop(n) {
  const box = $('points'); if (!box || !n) return;
  const node = document.createElement('div');
  node.className = 'pop' + (n > 0 ? ' kill' : '');
  node.textContent = (n > 0 ? '+' : '') + n;
  box.appendChild(node);
  setTimeout(() => node.remove(), 700);
}
function tryBuyDoor() {
  if (!survivalMode() || !surv || !player || !player.alive || player.down || state !== 'playing') return;
  const near = nearestClosedDoor(currentMap, surv, player.pos); if (!near) return;
  if (online && online.net) { online.net.send({ t: 'door', id: near.door.id }); return; }
  const r = evaluateDoorBuy(currentMap, surv, player, near.door.id);
  if (!r.ok) { if (DOOR_FAIL[r.reason]) flashMsg(DOOR_FAIL[r.reason]); return; }
  commitDoorBuy(surv, player, r.door);
  applyDoorLeaf(r.door.id, true); syncSurvivalSpace();
  flashMsg(`${r.door.name} aberta`); survPop(-r.price); refreshSurvPts(); sfx.pickup();
}
function survivalPrompt() {
  const el = $('bPrompt'); if (!el || !survivalMode()) return;
  if (!surv || !player || !player.alive || state !== 'playing') { el.classList.add('hidden'); return; }
  const near = nearestClosedDoor(currentMap, surv, player.pos);
  if (!near) { el.classList.add('hidden'); return; }
  const d = near.door, have = (player.pts != null ? player.pts : player.points) | 0;
  const doorPrice = blessCost(player, d.price);
  el.classList.remove('hidden'); el.className = have >= doorPrice ? 'hot' : 'soft';
  el.querySelector('.bp1').innerHTML = `Aperte <kbd>E</kbd> · ${d.prompt}`;
  el.querySelector('.bp2').textContent = have >= doorPrice ? `${fmtPts(doorPrice)} pts` : `${fmtPts(doorPrice)} pts · falta ${fmtPts(doorPrice - have)}`;
}
function tickNight(dt) {
  const calm = typeof reducedAnims === 'function' && reducedAnims();
  for (const l of nightLights) {
    const base = l.userData.base || 1;
    if (calm) { l.intensity = base; continue; }
    if (l.userData.flicker === 'alarm') l.intensity = base * (((gameTime * 2.2) % 1) < 0.55 ? 1 : 0.15);
    else l.intensity = base * (Math.sin(gameTime * 47) > 0.92 ? 0.18 : 0.84 + 0.16 * Math.sin(gameTime * 21));
  }
  for (const g of doorGroups.values()) { const w = g.userData.want || 0; g.rotation.y += (w - g.rotation.y) * Math.min(1, dt * 5); }
  if (survivalMode()) nightAmb.tick();
}
// seletor: mapa salvo no navegador ('random' = aleatório a cada partida)
const invMenu = () => $('modeSel').value === INV.mode; // Invasão tem lista de mapas própria (Rodízio + Fazenda + os normais)
const historiaMenu = () => isHistoria($('modeSel').value);
const bombMenu = () => $('modeSel').value === 'bomb';
const compMenu = () => $('modeSel').value === COMP.mode;
const menuSurvival = () => invMenu() && isSurvival($('survSel') && $('survSel').value); // Survival é variante da Invasão, não um modo solto
const menuPool = (md, surv = false) => {
  if (md === GF_MODE && GF_LIVE) {
    const ids = GF_MAP_POOL[normFormat(gfFormatValue())] || [];
    const L = MAPS.filter((m) => ids.includes(m.id));
    if (L.length) return L;
  }
  if (isHistoria(md)) { const one = getMap(HISTORIA.map); return one ? [one] : []; }
  if (isBR(md)) { const one = getMap(BR.MAP); return one ? [one] : []; } // Battle Royale: só a Ilha Pururuca (com o Gulag no céu)
  return (surv || isSurvivalMode(md)) ? SURVIVAL_PLAY_MAPS : isX1(md) ? X1_MAPS : (md === 'bomb' || md === COMP.mode) ? BOMB_MAPS : isInvasion(md) ? INV_MAPS : PLAY_MAPS;
}; // Survival: mapas da Invasão e a HOTMILK à Noite. Bomba e Competitivo: sites feitos à mão. X1: currais. Gunfight: pool do formato.
const mapKey = () => (bombMenu() || compMenu() ? 'docao.bombMap' : invMenu() ? 'docao.invMap' : x1Menu() ? 'docao.x1Map' : 'docao.map');
const x1Menu = () => $('modeSel').value === X1.mode;
const mapPool = () => menuPool($('modeSel').value, menuSurvival());
const menuMap = (id) => getMap(id);
const glbStatus = new Map();
// mapas GLB (Breeze, Dust 2…): baixam uma vez sob demanda e só depois carregam. Online, a sala avisa antes (lobby) pra todo mundo já ir baixando.
const mapReady = (id) => { const m = getMap(id); return !m.glb || glbMapReady(m.id); };
function fetchMap(id, onReady) {
  const m = getMap(id); if (!m.glb) { onReady && onReady(); return; }
  if (glbMapReady(m.id)) { glbStatus.delete(m.id); onReady && onReady(); return; }
  glbStatus.set(m.id, `Baixando ${m.name}…`); refreshMapUI();
  prepareGlbMap(m.id).then(() => { glbStatus.delete(m.id); refreshMapUI(); onReady && onReady(); }).catch((error) => {
    glbStatus.set(m.id, `Falha ao baixar ${m.name}. Escolha de novo para tentar.`); console.warn(m.name, error); refreshMapUI();
  });
}
function storedMap() { let v = null; try { v = localStorage.getItem(mapKey()); } catch (e) { /* */ } if (v === 'random' || mapPool().some((m) => m.id === v)) return v; if (bombMenu() || compMenu()) return BOMB_MAP; if (menuSurvival() || isSurvivalMode($('modeSel').value)) return mapPool().some((m) => m.id === SURVIVAL.DEFAULT_MAP) ? SURVIVAL.DEFAULT_MAP : (mapPool()[0] ? mapPool()[0].id : INV.DEFAULT_MAP); if (invMenu()) return INV.DEFAULT_MAP; return MAPS[0].id; }
let selectedMap = storedMap();
const pitMenu = () => $('modeSel').value === PIT.mode;
function pitMapId() {
  let v = 'pocilga';
  try { v = localStorage.getItem('docao.pitMap') || 'pocilga'; } catch (e) { /* */ }
  return v === 'granja' ? 'granja' : 'pocilga';
}
function paintPitBlurb(id) {
  const el = $('pitBlurb'); if (!el) return;
  if (!paintPitBlurb.pocilga) paintPitBlurb.pocilga = el.innerHTML;
  if (id !== 'granja') { el.innerHTML = paintPitBlurb.pocilga; return; }
  el.innerHTML = `<b>${GRANJA_TITLE}</b> é o circuito da <b>Carabina da Granja</b>. Cada seção tem cinco Barriguinhas, em ondas, e um corredor fechado pra recarregar andando. O campo é longe, visto da sacada. Civil azul soma 3 s. 3 estrelas até 0:58 sem civil, 2 até 1:14. Esc fecha o cartaz e R recomeça. <b>T</b> recomeça a qualquer momento.`;
}
function setPitMap(id) {
  const next = id === 'granja' ? 'granja' : 'pocilga';
  try { localStorage.setItem('docao.pitMap', next); } catch (e) { /* */ }
  selectedMap = next;
  paintPitBlurb(next);
  const box = $('pitMaps');
  if (box) box.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.pitMap === next));
  if (!currentMap || currentMap.id !== next) loadMap(next);
  refreshMapUI();
  paintPitMenu(next);
}
function syncMapForMode() {
  if (pitMenu()) {
    selectedMap = pitMapId();
    paintPitBlurb(selectedMap);
    const box = $('pitMaps');
    if (box) box.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.pitMap === selectedMap));
    if (!currentMap || currentMap.id !== selectedMap) loadMap(selectedMap);
    $('mapModal').classList.add('hidden');
    buildMapGrid();
    return;
  }
  if (historiaMenu()) {
    selectedMap = HISTORIA.map;
    if (!currentMap || currentMap.id !== selectedMap) loadMap(selectedMap, true);
    $('mapModal').classList.add('hidden');
    buildMapGrid();
    return;
  }
  if (menuSurvival()) {
    // Relê docao.invMap: o selectedMap inicial roda antes do modo/variante voltarem do storage e cai na Arena (MAPS[0]).
    const v = storedMap();
    if (v !== selectedMap) selectedMap = v;
    if (selectedMap !== 'random' && (!currentMap || currentMap.id !== selectedMap)) loadMap(selectedMap, true);
    $('mapModal').classList.add('hidden');
    buildMapGrid();
    return;
  }
  if (x1Menu()) { selectedMap = 'random'; if (!currentMap || !currentMap.x1) loadMap(X1_MAPS[0].id); buildMapGrid(); return; }
  const v = storedMap(); if (v !== selectedMap) { selectedMap = v; previewSelectedMap(); } buildMapGrid();
}
const thumbs = glbThumbs();
function mapCard(id) {
  const b = document.createElement('button'); b.className = 'mapcard' + (id === 'random' ? ' random' : ''); b.dataset.map = id;
  const m = id === 'random' ? null : menuMap(id);
  b.innerHTML = `<span class="thumb">${m ? '' : '?'}</span><span class="mtxt"><b>${m ? escapeHtml(m.name) : 'Aleatório'}</b><small>${m ? escapeHtml(m.desc) : 'Um mapa diferente sorteado a cada partida.'}</small></span>`;
  if (m && thumbs[id]) b.querySelector('.thumb').style.backgroundImage = `url(${thumbs[id]})`;
  b.onclick = () => { selectMap(id); $('mapModal').classList.add('hidden'); };
  return b;
}
function refreshMapUI() {
  const card = $('mapBtn');
  const story = historiaMenu();
  const pit = pitMenu();
  card.classList.remove('locked'); card.title = story ? 'HOTMILK à Noite, mapa fixo do Modo história' : pit ? 'O mapa do Pistoleiro se escolhe nos botões do circuito' : 'Escolher mapa';
  card.disabled = story || pit;
  const ch = card.querySelector('.mchange'); if (ch) ch.textContent = story || pit ? 'FIXO' : '↻ TROCAR';
  if (x1Menu()) {
    $('mapName').textContent = 'Sortido'; $('mapDesc').textContent = 'Um curral pequeno, sorteado. Cada um nasce de um lado.';
    const th = $('mapBtn').querySelector('.thumb'); th.textContent = '?'; th.style.backgroundImage = ''; th.classList.add('rnd');
    document.querySelectorAll('#mapGrid .mapcard').forEach((c) => c.classList.toggle('active', c.dataset.map === 'random'));
    return;
  }
  const m = selectedMap === 'random' ? null : menuMap(selectedMap);
  $('mapName').textContent = m ? m.name : 'Aleatório';
  $('mapDesc').textContent = story ? 'Campus da HOTMILK à noite, com Papada, barraca, parede e portas. Sempre este mapa.' : m && m.glb && glbStatus.get(m.id) ? glbStatus.get(m.id) : m ? m.desc : 'Um mapa diferente sorteado a cada partida.';
  const th = $('mapBtn').querySelector('.thumb'); th.textContent = m ? '' : '?'; th.style.backgroundImage = m && thumbs[m.id] ? `url(${thumbs[m.id]})` : '';
  th.classList.toggle('rnd', !m);
  document.querySelectorAll('#mapGrid .mapcard').forEach((c) => c.classList.toggle('active', c.dataset.map === selectedMap));
}
function previewSelectedMap() {
  if (selectedMap === 'random') return;
  const id = selectedMap;
  if (mapReady(id)) { loadMap(id); return; }
  fetchMap(id, () => { if (selectedMap === id && state === 'menu') loadMap(id); });
}
function selectMap(id) {
  if (historiaMenu()) return;
  if (x1Menu()) { if (id !== 'random') loadMap(id); refreshMapUI(); return; } // no X1 o mapa da partida é sorteado; o clique só mostra o curral
  selectedMap = id; try { localStorage.setItem(mapKey(), id); } catch (e) { /* sem storage */ }
  previewSelectedMap();
  refreshMapUI();
}
let invThumbsBusy = false;
function invThumbs() { // Rodízio/Fazenda: renderiza a miniatura só quando o menu da Invasão aparece (não pesa nos outros modos)
  if (invThumbsBusy) return; const todo = INV_MAPS.filter((m) => !thumbs[m.id] && !PLAY_MAPS.includes(m)); if (!todo.length) return; invThumbsBusy = true;
  const next = () => { if (state !== 'menu' && todo.length) { setTimeout(next, 500); return; } const m = todo.shift(); if (!m) { invThumbsBusy = false; buildMapGrid(); return; } try { thumbs[m.id] = renderThumb(m); } catch (e) { console.warn('miniatura', m.id, e); } refreshMapUI(); requestAnimationFrame(next); };
  requestAnimationFrame(next);
}
function buildMapGrid() { if (invMenu()) invThumbs(); const g = $('mapGrid'); g.innerHTML = ''; for (const m of mapPool()) g.appendChild(mapCard(m.id)); if (!historiaMenu()) g.appendChild(mapCard('random')); refreshMapUI(); }
function makeThumbs() { // miniaturas renderizadas da vista aérea, uma por quadro pra não travar o menu
  const L = MAPS.filter((m) => !m.nonCombat && !m.social && !m.survivalOnly && !m.thumbUrl && (PLAY_MAPS.includes(m) || !INV_MAPS.includes(m))); // mapa GLB usa a foto (thumbUrl). HOTMILK à Noite e os mapas só da Invasão: miniatura sob demanda
  let i = 0; const next = () => {
    if (i >= L.length) { buildMapGrid(); window.__thumbsReady = true; return; }
    if (state !== 'menu') { setTimeout(next, 500); return; } // miniatura só no menu: no meio da partida ela montava o mapa inteiro num 2º WebGL e travava o quadro
    const m = L[i++]; try { thumbs[m.id] = renderThumb(m); } catch (e) { console.warn('miniatura', m.id, e); }
    refreshMapUI(); requestAnimationFrame(next);
  }; requestAnimationFrame(next);
}
function nextOfflineMap() {
  if (isHistoria(mode) || historiaMenu()) return HISTORIA.map;
  if (x1Mode() || x1Menu()) { const i = X1_MAPS.findIndex((m) => currentMap && m.id === currentMap.id); return X1_MAPS[(i + 1) % X1_MAPS.length].id; }
  const P = gfLive() ? mapPool() : plantOn() ? BOMB_MAPS : survivalMode() ? SURVIVAL_PLAY_MAPS : invMode() ? INV_MAPS : MAPS.filter((x) => PLAY_MAPS.includes(x) || !INV_MAPS.includes(x)); const Q = P.filter((x) => !x.heavy || x === currentMap); return Q[(Math.max(0, Q.indexOf(currentMap)) + 1) % Q.length].id; // mapa pesado (GLB) não entra no rodízio
} // Bomba: só mapas com sites. X1: o próximo curral.
function resolveX1Map(mapId) {
  if (typeof mapId === 'string' && X1_MAPS.some((m) => m.id === mapId) && (!currentMap || mapId !== currentMap.id)) return mapId;
  const pool = X1_MAPS.filter((m) => !currentMap || m.id !== currentMap.id);
  return (pool.length ? pool : X1_MAPS)[Math.floor(Math.random() * (pool.length || X1_MAPS.length))].id;
}
function pickMapForMatch() {
  if (historiaMenu()) return HISTORIA.map;
  if (isBR($('modeSel').value)) return BR.MAP;
  if (selectedMap !== 'random' && mapPool().some((m) => m.id === selectedMap)) return selectedMap;
  if (selectedMap !== 'random') return (bombMenu() || compMenu()) ? BOMB_MAP : menuSurvival() ? (mapPool().some((m) => m.id === SURVIVAL.DEFAULT_MAP) ? SURVIVAL.DEFAULT_MAP : INV.DEFAULT_MAP) : invMenu() ? INV.DEFAULT_MAP : $('modeSel').value === GF_MODE ? (mapPool()[0] ? mapPool()[0].id : 'galpao-assalto') : PLAY_MAPS[0].id; // Survival: se o salvo não vale, HOTMILK à Noite. Bomba e Competitivo: mapa sem sites → Rodízio. Gunfight: primeiro do pool.
  const pool = mapPool().filter((m) => !m.heavy && (!currentMap || m.id !== currentMap.id)); return pool[Math.floor(Math.random() * pool.length)].id;
}
$('mapBtn').onclick = () => { if (historiaMenu() || pitMenu() || isBR($('modeSel').value)) return; buildMapGrid(); $('mapModal').classList.remove('hidden'); };
$('mapClose').onclick = () => $('mapModal').classList.add('hidden');
loadMap(selectedMap === 'random' || !mapReady(selectedMap) ? MAPS[0].id : selectedMap); if (selectedMap !== 'random' && !mapReady(selectedMap)) previewSelectedMap(); buildMapGrid(); makeThumbs();

function clearBots() {
  for (const e of entities) if (e.model) scene.remove(e.model.group); entities = [];
  for (const n of grenades) scene.remove(n.mesh); grenades.length = 0; for (const r of rockets) scene.remove(r.mesh); rockets.length = 0; for (const d of discs) scene.remove(d.mesh); discs.length = 0; clearRays(); for (const g of eggs) scene.remove(g.mesh); eggs.length = 0; for (const s of eggStains) scene.remove(s.m); eggStains.length = 0; eggSplatUntil = 0; for (const g of corns) scene.remove(g.mesh); corns.length = 0; cornPops.length = 0; for (const g of gifts) scene.remove(g.mesh); gifts.length = 0; for (const p of particles) scene.remove(p.mesh); particles.length = 0; shake = 0;
  clearStrikes();
  clearTacticals();
  clearHeli();
  clearGunships();
  clearBacon(); if (ghost) ghost.model.group.visible = false;
  for (const q of dmgPops) scene.remove(q.sp); dmgPops.length = 0; $('trainInfo').classList.add('hidden');
}
function cycleExplorePrimary(dir) {
  if (!exploreMode() || !player || !player.alive) return;
  const L = pool(PRIMARIES); if (!L.length) return; const cur = L.indexOf(player.primary);
  const i = L[(cur + dir + L.length) % L.length];
  setPrimary(i);
  player.primary = player.nextPrimary = i;
  player.slots[0] = i;
  player.kit = kitsNow().kits; player.mag[i] = gunOf(player, i).mag; player.reserve[i] = WEAPONS[i].reserve;
  player.reloadEnd = 0;
  if (player.weapon !== i) switchWeapon(player, i); else setWeapon(player, i);
  flashMsg(WEAPONS[i].name);
}
function commitMenuSkin() {
  if (!wardrobeDraft) return;
  setPreview(selectedSkin);
  document.dispatchEvent(new CustomEvent('docao-skin-catalog'));
}
// ---------------- Aquecimento de shaders (só cliente) ----------------
// Cada combinação nova de material vira um shader compilado na hora em que aparece pela 1ª vez: trocar para uma arma,
// um bot sacar outra arma, o primeiro tiro (traçante). No visual 2.0 (vinil) esses shaders são maiores e a compilação
// travava o quadro no meio da troca de tiro. Aqui compila tudo no começo da partida, em paralelo quando o navegador
// deixa (compileAsync + KHR_parallel_shader_compile), e mantém vivos os shaders dos efeitos que nascem e morrem.
const fxKeepScene = new THREE.Scene(); let prewarmRT = null;
{ const g = new THREE.BufferGeometry().setFromPoints([new V3(), new V3()]); fxKeepScene.add(new THREE.Line(g, tracerMat)); }
function prewarmShaders() {
  try { // compile() do three.js percorre a cena inteira, inclusive o que está escondido (armas guardadas na mão e no 1ª pessoa)
    const go = (sc, cam, target) => (renderer.compileAsync ? renderer.compileAsync(sc, cam, target) : (renderer.compile(sc, cam, target), null));
    const prev = renderer.getRenderTarget(), jobs = [go(fpScene, fpCam)]; // 1ª pessoa: desenhada direto na tela
    // o mundo vai para um alvo intermediário quando há pós-efeito/FXAA (muda a variante do shader): compila igual
    if (postFxOn() || fxaaOn()) { if (!prewarmRT) prewarmRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }); renderer.setRenderTarget(prewarmRT); }
    try { jobs.push(go(scene, camera), go(fxKeepScene, camera, scene)); } finally { renderer.setRenderTarget(prev); }
    for (const j of jobs) if (j && j.catch) j.catch(() => {});
  } catch (e) { console.warn('aquecimento de shaders', e); }
}
function startQuartelLocal() {
  commitMenuSkin();
  clearMatchEnding(); closeBench();
  endVictory(); stopEmote();
  resetAds(); stopInspect(true);
  initAudio();
  loadMap(QUARTEL.MAP, false);
  const name = myName(); saveName(name);
  sens = parseFloat($('sens').value) || 1.4; sensAds = parseFloat($('sensAds').value) || 1;
  try { localStorage.setItem('docao.sens', String(sens)); localStorage.setItem('docao.sensAds', String(sensAds)); } catch (e) { /* sem storage */ }
  revengeName = null; resetNemesis(); resetFeedback(); resetRewards(); resetMatchCamos();
  clearBots(); gameTime = 0; inv = null; invNet = null; survClear();
  mode = QUARTEL.mode; matchVariant = ''; survLive = false; armsWinner = null; teamScore = [0, 0]; zone = null; window.__capLog = [];
  noclipOn = false; noclipSpeed = 22; paintNoclip();
  matchLimits = { weapons: null, powers: null }; rulesLive = false;
  player = makeEntity(name, true, selectedSkin, '#ffd27a'); entities.push(player); fp.setSkin(selectedSkin);
  endBomb(); endHide(); player.id = 1; applyTeam(player, -1);
  player.caps = 0; player.alive = false;
  respawn(player);
  const sp0 = QUARTEL_SPAWNS[0];
  if (sp0) { player.pos.set(sp0.pos[0], groundAt(sp0.pos[0], sp0.pos[2], 3), sp0.pos[2]); player.yaw = sp0.yaw; player.pitch = -0.05; }
  pickups.forEach((p) => { p.active = false; p.mesh.visible = false; p.respawnAt = Infinity; });
  invApplyLook(false); showcase.visible = false; $('killfeed').innerHTML = ''; clearGunfight();
  refreshModeHud();
  $('menu').classList.add('hidden'); $('gameover').classList.add('hidden'); $('pause').classList.add('hidden');
  $('hud').classList.remove('hidden'); $('socialHud').classList.remove('hidden'); $('voiceHud').classList.add('hidden'); chatSetRoom(true);
  camera.clearViewOffset(); state = 'playing'; cancelCountdown();
  quartelStart();
  lockPointer();
  prewarmShaders();
}
function startGame(mapId) {
  const pickedRaw = $('modeSel').value;
  if (isBR(pickedRaw)) { startBRSolo(); return; }
  const gfNotice = pickedRaw === GF_MODE && !GF_LIVE ? GF_STUB_NOTICE : '';
  const picked = gfNotice ? 'dm' : pickedRaw;
  const wantSurv = menuSurvival() || isHistoria(picked);
  const id = isHistoria(picked) ? HISTORIA.map : picked === TRAIN.mode ? TRAIN.map : picked === PIT.mode ? pitMapId() : picked === HIDE.mode ? HIDE.MAP : picked === X1.mode ? resolveX1Map(mapId) : (typeof mapId === 'string' ? mapId : pickMapForMatch());
  if (!mapReady(id)) { // Breeze: baixa e começa sozinho quando terminar (se ainda estiver no menu)
    if (startGame.waiting) return; startGame.waiting = true;
    fetchMap(id, () => { startGame.waiting = false; if (state === 'menu') startGame(id); });
    setTimeout(() => { if (!mapReady(id)) startGame.waiting = false; }, 60000);
    return;
  }
  commitMenuSkin();
  clearMatchEnding(); closeBench(); // bancada do Arsenal aberta no menu comia W/S/setas/1-5 dentro da partida
  endVictory(); stopEmote();
  resetAds(); stopInspect(true); // inspeção velha não sobrevive ao 'Jogar de novo'
  initAudio();
  loadMap(id, wantSurv || picked === INV.mode);
  const name = myName(); saveName(name);
  sens = parseFloat($('sens').value) || 1.4; sensAds = parseFloat($('sensAds').value) || 1;
  try { localStorage.setItem('docao.sens', String(sens)); localStorage.setItem('docao.sensAds', String(sensAds)); } catch (e) { /* sem storage */ }
  revengeName = null; resetNemesis(); resetFeedback(); resetRewards(); resetMatchCamos();
  clearBots(); gameTime = 0; inv = null; invNet = null; survClear();
  saveBotDiff($('botDiff').value);
  mode = MODE_OK(picked); matchVariant = wantSurv ? 'survival' : ''; survLive = wantSurv; armsWinner = null; teamScore = [0, 0]; zone = null; window.__capLog = []; offlineMinutes = normTime($('timeSel').value);
  noclipOn = false; noclipSpeed = 22; paintNoclip();
  matchLimits = { weapons: null, powers: null }; rulesLive = true; // solo: arsenal inteiro. O limite de armas é regra da sala, escolhida ao criar.
  player = makeEntity(name, true, selectedSkin, '#ffd27a'); entities.push(player); fp.setSkin(selectedSkin);
  const legal = clampLoadout(selectedPrimary, selectedSecondary, selectedMelee, matchLimits.weapons);
  player.nextPrimary = legal.primary; player.nextSecondary = legal.secondary; player.nextMelee = legal.melee;
  if (training()) (currentMap.dummies || []).forEach((d, i) => { const b = makeEntity(d.name, false, SKINS[Math.floor(Math.random() * SKINS.length)].id, TAG_COLORS[i % TAG_COLORS.length]); b.dummy = d; entities.push(b); });
  else if (!pitMode()) { const sideN = compOn() ? normSide(+$('compSide').value) : 0; const n = x1Mode() ? 1 : exploreMode() || invMode() ? 0 : compOn() ? sideN * 2 - 1 : gfLive() ? normFormat(gfFormatValue()) * 2 - 1 : (parseInt($('botCount').value, 10) || 5);
    for (let i = 0; i < n; i++) { const b = makeEntity(BOT_DEFS[i].name, false, SKINS[Math.floor(Math.random() * SKINS.length)].id, TAG_COLORS[i % TAG_COLORS.length]); b.nextSecondary = pickBotSecondary(null); entities.push(b); } }
  endBomb(); endHide(); entities.forEach((e, i) => (e.id = i + 1));
  if (teamMode()) { // seu time (escolhido no menu ou automático); bots completam os dois lados
    applyTeam(player, menuTeam >= 0 ? menuTeam : Math.random() < 0.5 ? 0 : 1);
    for (const b of entities) if (!b.isPlayer) { const c = [0, 0]; for (const x of entities) if (x.team === 0 || x.team === 1) c[x.team]++; applyTeam(b, smallerTeam(c)); }
    if (mode === 'dom') zone = newZoneState(pickZone(nav));
  } else if (gfLive()) {
    applyTeam(player, menuTeam >= 0 ? menuTeam : 0);
    for (const b of entities) if (!b.isPlayer) { const c = [0, 0]; for (const x of entities) if (x.team === 0 || x.team === 1) c[x.team]++; applyTeam(b, c[0] <= c[1] ? 0 : 1); }
  } else for (const e of entities) applyTeam(e, -1);
  const bombEv = plantOn() ? startBombOffline() : [];
  const hideEv = hideMode() ? startHideOffline() : [];
  for (const e of entities) e.caps = 0;
  for (const e of entities) { e.alive = false; if (survivalMode() && !e.bot) { e.points = SURVIVAL.START_POINTS; e.pts = e.points; e._purse = e.points; e.purseN = 0; } }
  if (survivalMode()) beginSurvival();
  if (x1Mode()) { x1Gun = rollX1Weapon(-1, x1WeaponOk); entities.forEach((e, i) => { e.x1Side = i % 2; }); }
  if (compOn() && player) { const g = { ...((getAccount() && getAccount().guns) || {}) }; player.guns = { ...g }; player.ownGuns = { ...g }; }
  if (compOn() && bombS) for (const e of entities) compEnterRound(e, bombS.round);
  for (const e of entities) respawn(e);
  pickups.forEach((p) => { const on = compOn() ? false : clientPower(p.type); p.active = on; p.mesh.visible = on; if (!on) p.respawnAt = Infinity; });
  invApplyLook(invMode()); if (invMode()) { player.id = -1; player.spawnedOnce = true; startInvasionOffline(); } // Invasão: decoração + core local
  showcase.visible = false;
  $('killfeed').innerHTML = '';
  const diffWord = botDiffMeta(botDiff).label;
  if (survOn()) survBuild(bindStations(currentMap, PHYS, player.pos));
  clearGunfight();
  let gfEv = [];
  if (gfLive()) {
    gfEv = startGfOffline();
    for (const e of entities) respawn(e);
    pickups.forEach((p) => { p.active = false; p.mesh.visible = false; p.respawnAt = Infinity; });
  }
  if (pitMode()) beginCourse({
    scene, player: () => player, groundAt, weapon: () => player && player.weapon,
    map: currentMap && currentMap.id, scoped: () => scoped(), reserveCap: (w) => WEAPONS[w].reserve,
    armPistol: () => armPit(),
    reloading: () => !!(player && player.reloadEnd > gameTime),
    lock: lockPointer, unlock: () => { if (document.pointerLockElement) document.exitPointerLock(); },
    menu: toMenu,
    openDoor: () => { if (!solids.some((s) => s.door)) return; solids = solids.filter((s) => !s.door); indexSolids(); },
    sfx: {
      hit: () => sfx.hit(), oink: () => sfx.oink(0.9, 1.25), pickup: () => sfx.pickup(), fanfare: () => sfx.kill(),
      bonusGood: () => { tone('sine', 784, 1318, 0.11, 0.16); tone('triangle', 1568, 2093, 0.16, 0.11, 0.08); },
      bonusBad: () => { tone('sawtooth', 196, 78, 0.2, 0.15); tone('square', 98, 52, 0.22, 0.09, 0.06); },
    },
  });
  flashMsg(gfNotice || (armsMode() ? `Corrida Armada · time ${TEAM_NAMES[player.team]} · 2 abates por etapa · V rouba etapa` : compOn() ? `Competitivo ${normSide(+$('compSide').value)}v${normSide(+$('compSide').value)} · time ${TEAM_NAMES[player.team]} · B compra na preparação` : mode === 'bomb' ? `Bomba · você é do time ${TEAM_NAMES[player.team]} · bots ${diffWord}` : hideMode() ? `Docão Escondido (protótipo) · time ${TEAM_NAMES[player.team]} · bots ${diffWord}` : survOn() ? `Survival · ${currentMap.name} · pistola e faca · ${SURV.useLabel} usa a loja · E abre porta` : invMode() ? `Invasão 🎃 · horda ${diffWord} · ${currentMap.name} · ${INV.WAVES} waves · ${KEYS.useLabel} usa poder · ${KEYS.cycleLabel} troca` : x1Mode() ? `X1 · ${currentMap.name} · primeiro a ${X1.KILLS} · ${WEAPONS[x1Gun].short}` : exploreMode() ? `Exploração · ${currentMap.name} · N noclip · , . ou [ ] trocam a primária` : teamMode() ? `Dominação · você é do time ${TEAM_NAMES[player.team]} · bots ${diffWord}` : training() ? 'Estande do Docão · B/N/M trocam a arma' : pitMode() ? `${currentMap.name} · ${currentMap.id === 'granja' ? 'só a Carabina' : 'só a Pistolinha'}` : `Mapa: ${currentMap.name} · bots ${diffWord}`)); if (gfNotice) msgTimer = 4.5; refreshModeHud();
  for (const ev of bombEv) onBombEvent(ev);
  for (const ev of hideEv) onHideEvent(ev);
  for (const ev of gfEv) onGfEvent(ev);
  $('menu').classList.add('hidden'); $('gameover').classList.add('hidden'); $('pause').classList.add('hidden'); $('hud').classList.remove('hidden'); $('socialHud').classList.remove('hidden'); $('voiceHud').classList.add('hidden'); chatSetRoom(true); // offline: o chat fica (pros códigos), sem voz $('overChat').classList.add('hidden');
  applyHeldKnife(getAccount() && getAccount().knife);
  applyHeldSniper(getAccount() && getAccount().sniper);
  applyHeldGuns(getAccount() && getAccount().guns);
  camera.clearViewOffset(); state = 'playing'; lockPointer();
  prewarmShaders();
  if (countdownWanted(mode, false)) startCountdown(); else cancelCountdown(); // countdown de 3 s em preto e branco
}
let podiumStage = null;
function podiumRows() {
  if (online && online.endMsg && Array.isArray(online.endMsg.podium)) return online.endMsg.podium;
  const rows = entities.filter((e) => !e.zt).sort((a, b) => scoreOf(b) - scoreOf(a) || a.deaths - b.deaths);
  return awardPodium(rows.map((e) => ({
    id: e.id, name: e.name, skin: e.skinId, dance: e.isPlayer ? myDance() : (e.dance || ''),
    kills: e.kills | 0, deaths: e.deaths | 0, caps: e.caps | 0, fun: e.fun,
  })));
}
function paintPodiumCards(rows) {
  const box = $('podiumCards'); if (!box) return;
  const byPlace = new Map((rows || []).map((r) => [r.place, r]));
  box.innerHTML = [2, 1, 3].map((place) => {
    const r = byPlace.get(place);
    if (!r) return '<article class="podium-card empty"></article>';
    return `<article class="podium-card p${place}"><b>${place}º ${escapeHtml(r.name)}</b><em>${r.emoji} ${escapeHtml(r.title)}</em><small>${escapeHtml(r.line)}</small></article>`;
  }).join('');
}
function showPodium() {
  const root = $('podium'), canvas = $('podiumCanvas'); if (!root || !canvas) return;
  const rows = podiumRows();
  root.classList.remove('hidden');
  paintPodiumCards(rows);
  if (!podiumStage) podiumStage = createPodiumStage(canvas);
  podiumStage.setCast(rows);
}
function hidePodium() {
  const root = $('podium'); if (root) root.classList.add('hidden');
  if (podiumStage) { podiumStage.dispose(); podiumStage = null; }
}
function endGame() {
  stopStoryNarrator();
  stopStoryCut();
  stopInspect(true); stopEmote(); // fim no meio da inspeção ou da dança (a mira com zoom continua na câmera lenta)
  if (state === 'over' || !player) return;
  if (invMode() && isHistoria(mode) && !online) clearAdventureLocal();
  const boom = nukeWin; nukeWin = false; // Fim da chapa: o dono (ou o time dele) vence, mesmo atrás no placar
  beginMatchEnding();
  if (boom && teamMode() && player && (player.team === 0 || player.team === 1) && teamScore[1 - player.team] > teamScore[player.team]) teamScore[player.team] = teamScore[1 - player.team] + 1;
  const rows = entities.filter((e) => !e.zt).sort((a, b) => scoreOf(b) - scoreOf(a) || a.deaths - b.deaths);
  invClosePick();
  const scoredTeam = teamScore[0] > teamScore[1] ? 0 : teamScore[1] > teamScore[0] ? 1 : -1;
  const nukeTeam = boom && player && (player.team === 0 || player.team === 1) ? player.team : scoredTeam;
  const gfW = gfLive() ? scoredTeam : -1;
  const teamW = armsMode() ? (armsWinner ? armsWinner.team : -1) : teamMode() ? nukeTeam : gfLive() ? gfW : -1;
  let outcome;
  if (invMode()) { $('winner').dataset.tone = inv && inv.won ? 'won' : 'lost'; $('winner').textContent = invEndText(); outcome = inv && inv.won ? 'win' : 'loss'; }
  else if (teamMode() || gfLive()) { setTeamWinner(teamW); outcome = teamW < 0 ? 'draw' : player.team === teamW ? 'win' : 'loss'; }
  else if (boom) {
    $('winner').textContent = player.isPlayer ? 'Você venceu! 🏆' : `${player.name} venceu!`;
    outcome = player.isPlayer ? 'win' : 'loss';
  } else {
    const tied = rows.length > 1 && scoreOf(rows[0]) === scoreOf(rows[1]) && rows[0].deaths === rows[1].deaths;
    $('winner').textContent = tied ? 'Empate!' : rows[0] && rows[0].isPlayer ? 'Você venceu! 🏆' : `${rows[0] ? rows[0].name : '???'} venceu!`;
    outcome = tied ? 'draw' : rows[0] && rows[0].isPlayer ? 'win' : 'loss';
  }
  if (training()) outcome = 'end';
  const winRows = boom && !teamMode() ? [player, ...rows.filter((e) => e !== player)] : rows;
  matchEnding.dance = outcome === 'win' && playerWonMatch({ mode, rows: winRows, teamW, invWon: inv && inv.won }); // a dança começa quando o placar entra
  $('finalboard').innerHTML = boardHtml();
  if (player && player.shieldBlocked > 0) $('finalboard').insertAdjacentHTML('beforeend', `<p class="shieldend">Dano segurado na tampa: ${Math.round(player.shieldBlocked)}</p>`);
  if (getAccount()) $('finalboard').insertAdjacentHTML('beforeend', '<p class="overnote">🌐 Partida offline não conta pros desafios do dia nem dá Docoins: jogue numa sala online (pode ser só com bots) pra valer.</p>');
  const nm = getMap(nextOfflineMap()); $('overMap').innerHTML = `Mapa: <b>${escapeHtml(currentMap.name)}</b> · próximo: <b>${escapeHtml(nm.name)}</b>`;
  ['againBtn', 'nextMapBtn'].forEach((id) => $(id).classList.remove('hidden')); $('overWait').classList.add('hidden');
  $('overChat').classList.add('hidden');
  presentMatchResult(outcome);
}
function setTeamWinner(w) {
  const el = $('winner'); el.dataset.tone = w === 0 ? 'red' : w === 1 ? 'blue' : ''; // cor no papel da comanda (style.css)
  if (armsMode()) { el.textContent = armsWinner ? `${armsWinner.name} venceu com a Faca Dourada! Time ${TEAM_NAMES[w]} 🏆` : 'Corrida Armada encerrada'; return; }
  el.textContent = w < 0 ? `Empate! ${teamScore[0]} × ${teamScore[1]}` : `Time ${TEAM_NAMES[w]} venceu! ${teamScore[0]} × ${teamScore[1]}${player && player.team === w ? ' 🏆' : ''}`;
}
function refreshModeHud() {
  document.body.classList.toggle('armsmode', armsMode());
  if (armsMode()) { closePauseClass(); closeBombPick(); invClosePick(); killcamGuns = false; }
  $('domhud').classList.toggle('hidden', mode !== 'dom'); $('bombhud').classList.toggle('hidden', !plantOn()); document.body.classList.toggle('bombmode', plantOn());
  document.body.classList.toggle('gfmode', gfLive());
  document.body.classList.toggle('elo-match', eloMatch());
  const gfHud = $('gfhud'); if (gfHud) gfHud.classList.toggle('hidden', !gfLive());
  if (!gfLive()) { gfWatching = false; const w = $('gfWatch'); if (w && !compWatching) w.classList.add('hidden'); }
  const hint = $('deathSub');
  if (hint) hint.textContent = x1Mode() ? 'A arma é a mesma pros dois e troca quando alguém cai' : '';
  if (teamMode() && player) { $('myTeam').textContent = `Você: Time ${TEAM_NAMES[player.team] || '?'}`; $('myTeam').style.color = TEAM_COLORS[player.team] || '#fff'; }
  $('winner').dataset.tone = '';
}
// A pausa escolhe classe e manda 'pr' (vale na próxima vida). 'px' continua no protocolo pra cliente antigo.
let pauseSwapUntil = 0; // online: o 'k' da troca chega depois do clique; enquanto isso, não reabre a pausa nem solta a mira
let pauseSwapWeapon = -1; // arma que o clique escolheu, pra nascer com ela na mão
const pauseSwapQuiet = () => performance.now() < pauseSwapUntil;
function buildPauseGuns() { paintClassSurfaces(); }
function pauseClassOpen() { const el = $('pauseClass'); return !!(el && !el.classList.contains('hidden')); }
function openPauseClass() {
  if (invMode() || x1Mode() || armsMode() || gfLive() || !$('pauseClass')) return;
  buildPauseGuns();
  const sub = $('pauseClassSub');
  if (sub) sub.textContent = training() ? 'No estande a classe entra agora e o pente não enche sozinho.' : 'A classe escolhida entra na próxima vida. Não derruba.';
  $('pauseClass').classList.remove('hidden');
  document.body.classList.add('cls-on');
}
function closePauseClass() {
  const el = $('pauseClass'); if (!el || el.classList.contains('hidden')) return;
  el.classList.add('hidden');
  if (!document.body.classList.contains('dead') && !bombPick && !invPick) document.body.classList.remove('cls-on');
}
let pauseSwapLast = -1e9; // online: último pedido que derrubou (o servidor também limita; aqui é só pra avisar)
const PX_COOLDOWN = 10; // s, igual ao servidor
buildPauseGuns();
function releaseLook() { mouseDown = false; rightDown = false; utilArm = null; keys.Space = keys.ShiftLeft = keys.ShiftRight = false; resetAds(); if (player) { player.charging = false; player.bowDraw = 0; player.eggDraw = 0; arcLine.visible = arcMark.visible = false; } if (pickingStrike) { pickingStrike = false; closeStrikeMap(); } }
function tuckDeathMenu() { const el = $('deathpick'); if (el) el.classList.add('hidden'); killcamGuns = false; }
function pauseClassesAllowed() { return !(invMode() || x1Mode() || armsMode() || gfLive()); }
// Pausa: "Opções da chapa" começa fechado e só aparece pelo botão Opções (abre/fecha). O quadro "A partida" fica escondido.
function setPauseOptions(on) {
  const root = $('pause'); if (!root) return;
  if (on) setPauseKillstreaks(false);
  root.classList.toggle('options-on', !!on);
  const btn = $('pauseOptBtn'); if (btn) btn.setAttribute('aria-expanded', String(!!on));
}
// Killstreaks na pausa: só offline (online segue o ciclo do servidor) e só onde killstreak existe (fora da Invasão/Survival e de partida valendo Elo).
function pauseKsAllowed() { return !online && !invMode() && !eloMatch(); }
function syncPauseKs() {
  const ok = pauseKsAllowed();
  const btn = $('pauseKsBtn'); if (btn) btn.classList.toggle('hidden', !ok);
  const box = $('pauseKs'); if (box) box.hidden = !ok;
  if (!ok) setPauseKillstreaks(false);
  const on = ok && $('pause').classList.contains('ks-on');
  if (btn) { btn.classList.toggle('is-on', on); btn.setAttribute('aria-expanded', String(on)); }
}
// Pausa: o seletor de killstreaks também começa fechado e só aparece pelo item Killstreaks (abre/fecha).
// Abrir os killstreaks fecha as Opções; abrir as Opções fecha os killstreaks.
function setPauseKillstreaks(on) {
  const root = $('pause'); if (!root) return;
  root.classList.toggle('ks-on', !!on);
  const btn = $('pauseKsBtn'); if (btn) btn.setAttribute('aria-expanded', String(!!on));
}
function showPauseLoadout(on) {
  const root = $('pause'); if (!root) return;
  const show = !!on && pauseClassesAllowed() && !root.classList.contains('hidden');
  root.classList.toggle('loadout-on', show);
  const view = $('pauseLoadoutView'); if (view) view.classList.toggle('hidden', !show);
  syncPauseKs();
}
function pauseActs() {
  const nav = [...document.querySelectorAll('#pauseNav [data-pause-act]')].filter((b) => !b.classList.contains('hidden'));
  const box = $('pauseClasses');
  const rows = box && !box.classList.contains('hidden') ? [...box.querySelectorAll('.clsrow')] : [];
  const quit = nav.filter((b) => b.id === 'quitBtn');
  return [...nav.filter((b) => b.id !== 'quitBtn'), ...rows, ...quit];
}
let pauseFocus = 0;
function paintPauseFocus() {
  const acts = pauseActs();
  if (!acts.length) return;
  pauseFocus = Math.max(0, Math.min(pauseFocus, acts.length - 1));
  acts.forEach((b, i) => b.classList.toggle('is-focus', i === pauseFocus));
}
function movePauseFocus(dir) {
  const acts = pauseActs();
  if (!acts.length) return;
  pauseFocus = (pauseFocus + dir + acts.length) % acts.length;
  paintPauseFocus();
  try { acts[pauseFocus].focus({ preventScroll: true }); } catch (e) { acts[pauseFocus].focus(); }
}
function activatePauseFocus() {
  const acts = pauseActs();
  const b = acts[pauseFocus];
  if (b) b.click();
}
function fillPauseBrief() {
  const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };
  const modeLabel = gfLive() ? 'Gunfight' : armsMode() ? 'Corrida Armada' : compOn() ? 'Competitivo' : mode === 'bomb' ? 'Bomba' : survOn() ? 'Survival' : invMode() ? 'Invasão' : x1Mode() ? 'X1' : exploreMode() ? 'Exploração' : mode === 'dom' ? 'Dominação' : training() ? 'Estande' : pitMode() ? (currentMap && currentMap.name) : 'Mata-mata';
  set('pauseMode', modeLabel);
  set('pauseMap', currentMap ? currentMap.name : '—');
  set('pauseTime', $('timer') ? $('timer').textContent : '—');
  const p = player;
  const kd = p ? (p.kills / Math.max(1, p.deaths)).toFixed(2) : '0.00';
  set('pauseKd', p ? `${p.kills} abates · ${p.deaths} mortes · K/D ${kd}` : '—');
  let obj = `Primeiro a ${KILL_LIMIT} abates.`;
  if (gfLive()) obj = `Primeiro a ${GF_TO_WIN} rounds. A classe troca sozinha. Sem renascer no meio.`;
  else if (survOn()) obj = 'F usa a loja. E compra a porta. Aguente as waves.';
  else if (invMode()) obj = 'Aguente as waves. A horda não pode passar.';
  else if (x1Mode()) obj = `Primeiro a ${X1.KILLS} abates.`;
  else if (armsMode()) obj = 'Dois abates por etapa. A faca dourada decide.';
  else if (mode === 'dom') obj = 'Segure a zona. O tempo do time decide.';
  else if (plantOn()) obj = compOn() ? 'Compre na preparação. Plante ou desarme.' : 'Plante o botijão ou desarme.';
  else if (training()) obj = 'Treino no estande. Sem placar.';
  else if (pitMode()) obj = 'Derrube os Barriguinhas, poupe os civis e cruze a chegada. T recomeça.';
  else if (exploreMode()) obj = 'Passeio no mapa. N liga o noclip.';
  set('pauseObjective', obj);
  let score = p ? `${p.kills} abates` : '—';
  if (mode === 'dom' && $('ts0')) score = `Vermelho ${$('ts0').textContent} × Azul ${$('ts1').textContent}`;
  else if (plantOn() && $('bs0')) score = `Ataque ${$('bs0').textContent} × Defesa ${$('bs1').textContent}`;
  else if (invMode() && $('invWaveN')) score = $('invWaveN').textContent;
  else if (armsMode() && p) score = `Etapa ${p.armsStage + 1}/${ARMS_STAGES.length} · ${p.armsKills | 0}/2`;
  set('pauseScore', score);
}
function pause() { if (state !== 'playing') return; softPauseOn = false; state = 'paused'; const saveBtn = $('saveAdvBtn'); if (saveBtn) saveBtn.classList.toggle('hidden', !isHistoria(mode) || !!(online && online.myId !== online.hostId)); releaseLook(); closePauseClass(); tuckDeathMenu(); if (player && player.alive) document.body.classList.remove('dead', 'deadgray', 'cls-on', 'killcam'); $('pauseInvite').classList.toggle('hidden', !online); $('pauseVoice').classList.toggle('hidden', !online); const note = $('pauseClassNote'); if (note) note.textContent = x1Mode() ? 'No X1 a arma é sortida e igual pra todo mundo. Não dá pra trocar.' : survOn() ? 'No Survival a arma se compra na partida, na loja.' : invMode() ? 'Na Invasão a classe entra no painel B, entre as waves.' : training() ? 'No estande a classe entra agora e o pente não enche sozinho.' : 'A classe escolhida entra na próxima vida. Não derruba.'; const swap = $('pauseClassBtn'); if (swap) swap.classList.add('hidden'); const again = $('pauseRestartBtn'); if (again) again.classList.toggle('hidden', !pitMode()); const classBox = $('pauseClasses'); if (classBox) classBox.classList.toggle('hidden', !pauseClassesAllowed()); buildPauseGuns(); $('pauseDance').classList.toggle('hidden', invMode()); fillPauseBrief(); showPauseLoadout(false); pauseFocus = 0; paintPauseFocus(); const opt = $('pauseOptions'); if (opt) opt.classList.remove('is-hot'); setPauseOptions(false); setPauseKillstreaks(false); syncPauseKs(); $('pause').classList.remove('hidden'); showPauseLoadout(false); if (document.pointerLockElement) document.exitPointerLock(); }
// ` solta o mouse como o Esc, sem a pausa na chapa: o HUD fica como estava. Clique ou ` de novo volta a mirar.
function softPause() { if (state !== 'playing') return; state = 'paused'; softPauseOn = true; releaseLook(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { closePauseClass(); showPauseLoadout(false); setPauseOptions(false); setPauseKillstreaks(false); softPauseOn = false; $('pause').classList.add('hidden'); state = 'playing'; if (!document.body.classList.contains('dead') && !bombPick && !invPick) document.body.classList.remove('cls-on'); const storyMouse = isHistoria(mode) && (($('hOffer') && !$('hOffer').classList.contains('hidden')) || ($('hMap') && !$('hMap').classList.contains('hidden'))); if (!storyMouse) lockPointer(); }
function updateDeathSkinFx(dt) { deathSkinFx.update(dt); }
function toMenu() {
  cancelCountdown();
  clearCourse();
  stopStoryNarrator();
  storyDoorOn = false;
  clearMatchEnding(); deathSkinFx.clear();
  if (online) leaveOnline();
  quartelStop(); endVictory(); stopEmote(); quartelHideSelf(); document.body.classList.remove('deadgray');
  zone = null; mode = 'dm'; document.body.classList.remove('armsmode'); clearGunfight(); endBomb(); $('domhud').classList.add('hidden'); $('zoneMark').classList.add('hidden'); $('teamPick').classList.add('hidden');
  state = 'menu'; rulesLive = false; survLive = false; matchVariant = ''; surv = null; survClear(); nightAmb.stop(); clearBots(); inv = null; invNet = null; noclipOn = false; paintNoclip(); resetRewards(); if (selectedMap !== 'random') loadMap(selectedMap); invApplyLook(false); showcase.visible = true; pickups.forEach((p) => (p.mesh.visible = false)); camera.clearViewOffset(); refreshSurvPts();
  closePauseClass(); ['pause', 'pauseClass', 'gameover', 'hud'].forEach((id) => { const el = $(id); if (el) el.classList.add('hidden'); }); document.body.classList.remove('cls-on', 'dead', 'killcam'); $('menu').classList.remove('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
  paintHistoriaBar();
}
// pede o pointer lock DENTRO do gesto do usuário (clique/tecla). Se o navegador recusar, mostra o aviso e o próximo clique no jogo tenta de novo.
const RELOCK_MSG = 'Clique pra voltar a mirar';
function lockPointer() {
  window.__lockCalls = (window.__lockCalls || 0) + 1;
  if (TOUCH_MODE) { deathUnlock = false; hadLock = true; if ($('centermsg').textContent === RELOCK_MSG) { $('centermsg').textContent = ''; msgTimer = 0; } return; } // toque não tem mouse pra prender: a mira é o arrasto na tela
  const fail = () => { if (state === 'playing' && player && player.alive && document.pointerLockElement !== canvas) flashMsg(RELOCK_MSG); };
  try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(fail); } catch (e) { fail(); }
}

$('playBtn').onclick = () => startGame(); $('menuBtn').onclick = toMenu;
$('resumeBtn').onclick = resume; $('quitBtn').onclick = toMenu;
$('pauseRestartBtn').onclick = () => { if (!pitMode()) return; resume(); restartCourse(); };
if ($('saveAdvBtn')) $('saveAdvBtn').onclick = () => { saveStoryAdventure(); resume(); };
if ($('dropAdvBtn')) $('dropAdvBtn').onclick = () => { if (online) online.net.send({ t: 'dropAdv' }); else { clearAdventureLocal(); flashMsg('Jogo salvo apagado'); } };
if ($('pauseClassBtn')) $('pauseClassBtn').onclick = () => { if (pauseClassesAllowed()) showPauseLoadout(true); else openPauseClass(); };
if ($('pauseLoadoutBack')) $('pauseLoadoutBack').onclick = () => showPauseLoadout(false);
if ($('pauseOptBtn')) $('pauseOptBtn').onclick = () => { const root = $('pause'); if (!root) return; showPauseLoadout(false); const open = !root.classList.contains('options-on'); setPauseOptions(open); syncPauseKs(); const box = $('pauseOptions'); if (open && box) { try { box.focus({ preventScroll: true }); } catch (e) { /* sem focus */ } } };
if ($('pauseKsBtn')) $('pauseKsBtn').onclick = () => { const root = $('pause'); if (!root) return; showPauseLoadout(false); const open = !root.classList.contains('ks-on'); setPauseOptions(false); setPauseKillstreaks(open && pauseKsAllowed()); syncPauseKs(); };
const pauseNav = $('pauseNav');
if (pauseNav) pauseNav.addEventListener('mouseover', (ev) => {
  const b = ev.target.closest('[data-pause-act]');
  if (!b || b.classList.contains('hidden')) return;
  const i = pauseActs().indexOf(b);
  if (i >= 0) { pauseFocus = i; paintPauseFocus(); }
});
if ($('pauseClassBack')) $('pauseClassBack').onclick = () => closePauseClass();
if ($('bLoadClose')) $('bLoadClose').onclick = () => closeBombPick();
if ($('cBuyClose')) $('cBuyClose').onclick = () => closeCompBuy();
if ($('iLoadClose')) $('iLoadClose').onclick = () => invClosePick();
$('nameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } e.stopPropagation(); });

document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === canvas) { hadLock = true; deathUnlock = false; chatNoteLocked(); if ($('centermsg').textContent === RELOCK_MSG) { $('centermsg').textContent = ''; msgTimer = 0; } }
  else if (state === 'playing' && hadLock && !deathUnlock && !pickingStrike && !ksGrupo1.isPicking() && !chatConsumeUnlock() && !pauseSwapQuiet()) {
    if (pitResultOn()) { dismissResult(); return; } // Esc solta a mira: fecha o cartaz da Pocilga e não abre a pausa
    if (pitEscQuiet()) return;
    pause();
  }
});
document.addEventListener('mousemove', (e) => {
  if (state !== 'playing' || (document.pointerLockElement !== canvas && !(e.touchLook && TOUCH_MODE) && !e.padLook) || !player) return; // celular: o arrasto do dedo (mobile.js) manda um mousemove sintético com touchLook, sem pointer lock
  if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return; // ignora saltos espúrios do pointer lock
  if (e.touchLook) { touchAssist.lastLook = performance.now(); if (touchAssist.slow !== 1) e = { movementX: e.movementX * touchAssist.slow, movementY: e.movementY * touchAssist.slow }; } // celular: freio perto de inimigo
  if (ksGrupo1.onMouseMove(e)) return;
  if (gunner) { const k = sens * (gunner.fov / BASE_FOV) * 0.0015; gunner.yaw -= e.movementX * k; gunner.pitch = clamp(gunner.pitch - e.movementY * k, -1.5, -0.1); return; }
  if (ac130) { const k = sens * (camera.fov / BASE_FOV) * 0.0015; ac130.yaw -= e.movementX * k; ac130.pitch = clamp(ac130.pitch - e.movementY * k, -1.5, -0.18); return; }
  if (ksDragonfire.isActive()) { ksDragonfire.onMouseMove(e.movementX, e.movementY); return; }
  if (predator && predator.phase === 'fly') {
    predator.yaw -= e.movementX * 0.0022;
    predator.pitch = clamp(predator.pitch - e.movementY * 0.002, -1.2, 0.22);
    return;
  }
  if (predator) return;
  if (!e.movementX && !e.movementY) return;
  const s = sens * (ads > 0.2 ? sensAds : 1) * (camera.fov / BASE_FOV); // mirando usa o slider "Mirando"; o zoom ainda deixa o mouse mais lento
  // A nova direção escolhida pelo jogador encerra a recuperação do coice.
  cancelRecoilReturn(player);
  lookInputSeq++;
  player.yaw -= e.movementX * 0.0015 * s; player.pitch = clamp(player.pitch - e.movementY * 0.0015 * s, -1.5, 1.5);
});
// toque na Grelha: arrastar a tela mira. Fora do avião, um dedo é o clique e dois dedos são o botão direito (investida da Tampa).
let acTouch = null;
const touchIds = new Set();
canvas.addEventListener('touchstart', (e) => {
  if (!ac130 || state !== 'playing') return;
  const t = e.changedTouches[0]; acTouch = { id: t.identifier, x: t.clientX, y: t.clientY }; e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
  if (!ac130 || !acTouch) return;
  const t = [...e.changedTouches].find((x) => x.identifier === acTouch.id); if (!t) return;
  const k = sens * (camera.fov / BASE_FOV) * 0.0045;
  ac130.yaw -= (t.clientX - acTouch.x) * k;
  ac130.pitch = clamp(ac130.pitch - (t.clientY - acTouch.y) * k, -1.5, -0.18);
  acTouch.x = t.clientX; acTouch.y = t.clientY; e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', (e) => { if (acTouch && [...e.changedTouches].some((t) => t.identifier === acTouch.id)) acTouch = null; });
canvas.addEventListener('touchcancel', () => { acTouch = null; });
canvas.addEventListener('mousedown', (e) => {
  if (!e.padInput && (e.button === 0 || e.button === 2)) padPhys[e.button] = true;
  if (softPauseOn) { if (e.button === 0) resume(); return; }
  if (touchIds.size) return; // o toque já entrou pelo pointerdown
  if (state !== 'playing') return;
  if (!$('teamPick').classList.contains('hidden')) return; // escolhendo time
  if (gfLive() && player && !player.alive && e.button === 0) { gfNudge(1); return; } // espectador: clique esquerdo troca o alvo
  if (compOn() && player && !player.alive && e.button === 0) { compNudge(1); return; }
  if (brOn() && player && !player.alive) { if (!document.pointerLockElement) lockPointer(); else if (e.button === 0) { if (brView && brView.st(online.myId) === 'out') brNudge(1); else brThrowReq(); } return; } // eliminado: clique troca quem assiste
  if ((player && !player.alive) || invPick || ksGrupo1.isPicking()) return; // morto, painel de armas ou mapa tático aberto
  if (ksGrupo1.onMouseDown(e)) return;
  if (chatTyping()) closeChat(false);
  if (e.button === 2) e.preventDefault(); // senão o navegador solta o mouse ao abrir o menu
  if (e.button === 0 && (e.padInput || document.pointerLockElement || !deathUnlock)) { mouseDown = true; firedThisPress = false; armUtil('left'); }
  if (e.button === 2 && (e.padInput || document.pointerLockElement || !deathUnlock)) { rightDown = true; rightFired = false; rightStale = false; armUtil('right'); }
  if (!e.padInput && !document.pointerLockElement) lockPointer(); // controle não pede pointer lock (o navegador recusaria fora de um gesto)
});
// botão direito: mira (ADS) nas armas de fogo; com a faca na mão vira a estocada
let clickLatch = 0, rightDown = false, rightLatch = 0, rightFired = false, rightStale = false; // clique mais curto que um frame ainda dispara (máquinas lentas)
document.addEventListener('contextmenu', (e) => { if (state === 'playing' || document.pointerLockElement) e.preventDefault(); });
document.addEventListener('mouseup', (e) => {
  if (!e.padInput && (e.button === 0 || e.button === 2)) padPhys[e.button] = false;
  if (e.padInput && padPhys[e.button]) return; // o controle soltou o gatilho, mas o botão do mouse continua apertado
  if (e.button === 0) { if (utilArm === 'left') releaseUtil('left'); else if (mouseDown && !firedThisPress) clickLatch = performance.now(); mouseDown = false; }
  if (e.button === 2) { if (utilArm === 'right') releaseUtil('right'); else { const ww = player && WEAPONS[player.weapon]; if (rightDown && !rightFired && !rightStale && player && (isKnife(player.weapon) || (ww && (ww.shield || ww.akimbo)))) rightLatch = performance.now(); } rightDown = false; rightStale = false; }
});
// celular: um dedo é o clique (porrada), dois dedos é a investida, arrastar olha. Andar continua no teclado. Na Grelha o toque mira o avião.
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' || ac130 || state !== 'playing' || !player || !player.alive) return;
  touchIds.add(e.pointerId); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* sem capture */ }
  if (touchIds.size >= 2) { rightDown = true; rightFired = false; rightStale = false; armUtil('right'); }
  else { mouseDown = true; firedThisPress = false; armUtil('left'); }
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' || ac130 || !touchIds.has(e.pointerId) || state !== 'playing' || !player || !player.alive) return;
  const s = sens * (ads > 0.2 ? sensAds : 1) * 2.2;
  player.yaw -= e.movementX * 0.0022 * s; player.pitch = clamp(player.pitch - e.movementY * 0.0022 * s, -1.5, 1.5);
});
function touchUp(e) {
  if (!e.pointerId || !touchIds.has(e.pointerId)) return;
  touchIds.delete(e.pointerId);
  if (touchIds.size < 2) { if (utilArm === 'right') releaseUtil('right'); else if (rightDown && !rightFired) rightLatch = performance.now(); rightDown = false; }
  if (!touchIds.size) { if (utilArm === 'left') releaseUtil('left'); else if (mouseDown && !firedThisPress) clickLatch = performance.now(); mouseDown = false; }
}
canvas.addEventListener('pointerup', touchUp);
canvas.addEventListener('pointercancel', touchUp);
document.addEventListener('wheel', (e) => { // rodinha: primária → pistola → faca (e volta). Na Grelha, troca Espeto / Panela / Caldeirão. No noclip, muda a velocidade.
  if (state !== 'playing' || !player || !player.alive) return;
  if (noclipLive()) {
    e.preventDefault();
    if (e.deltaY) noclipSpeed = Math.min(NOCLIP_MAX, Math.max(NOCLIP_MIN, noclipSpeed * (e.deltaY > 0 ? 1 / 1.18 : 1.18)));
    return;
  }
  if (ac130) { const i = AC130_ORDER.indexOf(ac130.mode); setAc130Mode(AC130_ORDER[(i + (e.deltaY > 0 ? 1 : AC130_ORDER.length - 1)) % AC130_ORDER.length]); e.preventDefault(); return; }
  if (bombPick || invPick) { armClass((classIndex + (e.deltaY < 0 ? classes.length - 1 : 1)) % classes.length); return; } // painel de classe: rodinha troca a classe
  if (compBuy) return;
  if (compOn()) { cycleComp(e.deltaY < 0 ? -1 : 1); return; }
  const S = player.slots, i = Math.max(0, S.indexOf(player.weapon)), n = S.length; switchWeapon(player, S[(i + (e.deltaY < 0 ? n - 1 : 1)) % n]);
}, { passive: false });
function tryOpenChat(e) {
  if (e.repeat || !chatShown() || !chatRoomOn() || state !== 'playing') return false;
  if (e.code === 'KeyT') { chatUseAll(); return openChat('all'); }
  if (e.code === 'KeyY' || e.code === 'KeyU') return openChat(socialTeam() ? 'team' : 'all');
  if ((e.code === 'Enter' || e.code === 'NumpadEnter') && player && player.alive && performance.now() - lastRespawnMs > 900) return openChat('all'); // Enter que renasceu (ou o 2º Enter do 'Nascendo...') não abre o chat: senão o WASD ia digitar na caixinha
  return false;
}
document.addEventListener('keydown', (e) => {
  const tag = e.target && e.target.tagName;
  if (countdownActive() && !(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT')) { // durante a contagem: só andar/pular/agachar/pausa; sem trocar arma, recarregar, streak etc.
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'playing') pause(); else if (state === 'paused') resume(); return; }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'KeyC'].includes(e.code)) { if (e.code !== 'Space' || !e.repeat) keys[e.code] = true; if (e.code === 'Space') spaceHold = true; }
    return;
  }
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (chatTyping()) { if (e.code === 'Escape') { e.preventDefault(); closeChat(true); } return; }
  if (pitEscQuiet() && (e.code === 'Escape' || e.code === 'KeyP')) { e.preventDefault(); return; }
  if (state === 'playing' && quartelOn() && quartelKey(e)) { e.preventDefault(); return; } // Quartel: E usa a barraca, Q abre o embarque; teclas de combate não fazem nada
  // Pistoleiro: T recomeça pelo mesmo caminho do botão Reiniciar e do R da chegada.
  // Ctrl/Cmd/Alt ficam com o navegador. Fora do Pistoleiro o T continua abrindo o chat.
  if ((state === 'playing' || state === 'paused') && pitMode() && e.code === 'KeyT') {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat || (e.target && e.target.isContentEditable)) return;
    e.preventDefault();
    if (state === 'paused') resume();
    restartCourse();
    return;
  }
  if (pitFinished() && state === 'playing') {
    if (e.code === 'KeyR' && !e.repeat) { e.preventDefault(); restartCourse(); return; }
    if (pitResultOn() && !e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) { e.preventDefault(); dismissResult(); return; }
  }
  if (state === 'playing' && player && historiaKey(e)) { e.preventDefault(); return; } // oferta 1/2/3, Z e o mapa do Grok antes do painel de classe
  if (benchKey(e)) { e.preventDefault(); return; }
  if (killcamGunKey(e)) { e.preventDefault(); return; }
  if (classMenuKey(e)) { e.preventDefault(); return; }
  if (e.code === 'KeyK') voicePtt(true);
  if (e.code === 'KeyJ' && !e.repeat && online) { e.preventDefault(); voiceCycle(); }
  if (state === 'playing' && isBomb() && bombFrozen(bombS) && player && player.alive && !e.repeat) { // Bomba, preparação: painel de troca de arma
    if (e.code === 'KeyB') { if (compOn()) { if (compBuy) closeCompBuy(); else openCompBuy(); return; } if (bombPick) closeBombPick(); else openBombPick(); return; }
    if ((bombPick || compBuy) && e.code === 'KeyG') { deathUnlock = true; if (document.pointerLockElement) document.exitPointerLock(); return; }
  }
  if (state === 'playing' && hideS && player && player.alive && player.hider && !e.repeat && (e.code === HIDE.KEY || e.code === HIDE.ROT_KEY || e.code === HIDE.LOCK_KEY)) { // Escondido: E troca o objeto · R gira · L trava a posição
    if (e.code === HIDE.LOCK_KEY) { player.propLock = !player.propLock; flashMsg(player.propLock ? `🔒 Posição travada · só a câmera mexe (${HIDE.LOCK_LABEL} destrava)` : '🔓 Posição destravada'); return; }
    if (e.code === HIDE.KEY) { player.prop = nextProp(player.prop, hideS.props); flashMsg(`Agora você é: ${PROP_NAMES[player.prop]}`); } else player.propRot = ((player.propRot || 0) + Math.PI / 4) % (Math.PI * 2);
    hideSeen(player); return;
  }
  if (state === 'playing' && player && ksGrupo1.isPicking() && ksGrupo1.onKeyDown(e)) return;
  if (tryOpenChat(e)) { e.preventDefault(); return; }
  if (e.code === 'KeyH' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && state === 'playing') { // H: liga/desliga as vozes da granada no meio da partida (mesma preferência do menu)
    setNadeVoice(!grenadeVoiceEnabled()); flashMsg(grenadeVoiceEnabled() ? '🔊 Vozes da granada: ligadas' : '🔇 Vozes da granada: desligadas'); return;
  }
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.code !== 'Space' || !e.repeat) keys[e.code] = true;
  if (e.code === 'Space') spaceHold = true;
  if (state === 'playing' && isHistoria(mode) && e.code === 'KeyE' && !e.repeat && player && player.alive) {
    const hit = eggPrompt(player, eggBook());
    if (hit && hit.id !== 'urina' && !(surv && nearestClosedDoor(currentMap, surv, player.pos))) { e.preventDefault(); if (online) netEv(['qe', 'u', hit.id]); else if (inv) inv.eggUse(player, hit.id); return; }
  }
  if (state === 'playing' && survivalMode() && e.code === 'KeyE' && !e.repeat && player && player.alive && !nearestGrave(player)) { e.preventDefault(); tryBuyDoor(); return; }
  if (state === 'playing' && player && (historiaKey(e) || invKey(e))) { e.preventDefault(); return; } // Invasão: G poder · X troca · B painel. História: Z upgrade
  if (state === 'playing' && player && ksGrupo1.onKeyDown(e)) return;
  if (state === 'playing' && player && gunner) { // no Chopper: 1/2 trocam a arma dele, F sai
    if (e.code === 'Digit1') setGunnerMode('mini');
    if (e.code === 'Digit2') setGunnerMode('sniper');
    if (e.code === 'KeyF' && !e.repeat) endGunner(true);
    if (e.code === 'Tab') $('tabboard').classList.remove('hidden');
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
    if (e.code === 'Backquote') { e.preventDefault(); softPause(); }
    return;
  }
  if (state === 'playing' && player && ksDragonfire.isActive()) {
    if (ksDragonfire.onKeyDown(e.code, e.repeat)) return;
    if (e.code === 'Tab') $('tabboard').classList.remove('hidden');
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
    if (e.code === 'Backquote') { e.preventDefault(); softPause(); }
    return;
  }
  if (state === 'playing' && player && ac130) { // na Grelha: 1/2/3 trocam a arma, F sai (a mesma tecla do Chopper)
    if (e.code === 'Digit1' || e.code === 'Numpad1') setAc130Mode('espeto');
    if (e.code === 'Digit2' || e.code === 'Numpad2') setAc130Mode('panela');
    if (e.code === 'Digit3' || e.code === 'Numpad3') setAc130Mode('caldeirao');
    if (e.code === 'KeyF' && !e.repeat) endAc130(true);
    if (e.code === 'Tab') $('tabboard').classList.remove('hidden');
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
    if (e.code === 'Backquote') { e.preventDefault(); softPause(); }
    return;
  }
  if (state === 'playing' && player) {
    if (gfLive() && !player.alive && !e.repeat && (e.code === 'KeyQ' || e.code === 'KeyE')) { e.preventDefault(); gfNudge(e.code === 'KeyE' ? 1 : -1); return; }
    if (compOn() && !player.alive && !e.repeat && (e.code === 'KeyQ' || e.code === 'KeyE')) { e.preventDefault(); compNudge(e.code === 'KeyE' ? 1 : -1); return; }
    if (brOn() && !player.alive && !e.repeat && brView && brView.st(online.myId) === 'out' && (e.code === 'KeyQ' || e.code === 'KeyE')) { e.preventDefault(); brNudge(e.code === 'KeyE' ? 1 : -1); return; } // espectador do BR: Q/E troca
    if (brOn() && e.code === 'Space' && !e.repeat && brView) { const bs = brView.st(online.myId); if (bs === 'plane') { e.preventDefault(); brJumpReq(); return; } if (bs === 'air') brView.chuteWant = true; } // tecla vale no ato (quadro lento não perde o toque)
    if (brOn() && e.code === 'KeyE' && !e.repeat) { e.preventDefault(); if (brView && brView.st(online.myId) === 'plane') brJumpReq(); else if (player.alive && brPowers && brPowers.near(player) && !nearestGround(player)) brPowers.grab(player); else if (player.alive && nearestGround(player)) requestGrabGun(); return; }
    if (brOn() && e.code === 'KeyQ' && !e.repeat && player.alive && brPowers && brPowers.active) { e.preventDefault(); brPowers.use(); return; } // BR: Q usa o poder raro
    if (!emote.on && e.code === 'KeyR' && !(player && player.down) && !player.utilSel) startReload(player);
    if (!player.alive && (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat && requestRespawn()) keys[e.code] = false; // Espaço não vira pulo ao renascer
    else {
      if (!emote.on && e.code === 'Digit1') selectGun(player.slots[0]);
      if (!emote.on && !gfLive() && e.code === 'Digit2') { if (!(survOn() && player.slotOn && player.slotOn[1] === 0)) selectGun(player.slots[1]); }
      if (!emote.on && !gfLive() && e.code === 'Digit3') selectGun(player.slots[2]);
      if (!emote.on && !gfLive() && e.code === 'KeyV' && !e.repeat) quickKnife(player);
      if (exploreMode() && !online && e.code === 'KeyN' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && player.alive) { e.preventDefault(); toggleNoclip(); }
      if (!emote.on && e.code === 'KeyC' && player.alive && !e.repeat && !noclipOn) saberDash(player);
      if (!emote.on && e.code === 'KeyZ' && player.alive && !e.repeat) saberSpecial(player);
      if (!emote.on && e.code === 'KeyI' && player.alive && !e.repeat) startInspect(player);
      if (!emote.on && !gfLive() && e.code === 'Digit4' && player.alive && !e.repeat) { if (compOn()) selectUtil('nade'); else selectUtil('smoke'); }
      if (!emote.on && !gfLive() && e.code === 'Digit5' && player.alive && !e.repeat) { if (compOn()) selectUtil('smoke'); else throwShock(); }
      if (!emote.on && e.code === 'Digit6' && player.alive && !e.repeat && compOn()) selectUtil('flash');
      if (!emote.on && e.code === 'KeyG' && player.alive && !e.repeat && compOn() && !compBuy && !bombPick) requestDropGun();
      if (!emote.on && e.code === 'KeyX' && player.alive && !e.repeat && compOn()) requestDropBomb();
      if (!emote.on && e.code === 'KeyF' && player.alive && !e.repeat && !invMode()) { if (brOn() && requestMoto()) { /* moto tem prioridade */ } else if (brOn() && brPowers && brPowers.near(player) && !nearestGround(player)) brPowers.grab(player); else if ((compOn() || brOn()) && nearestGround(player)) requestGrabGun(); else if (!brOn() || !(brPowers && brPowers.grab(player))) useStreak(); }
      if (!emote.on && !online && e.code === 'KeyE' && player.alive && !e.repeat && ksCarePackage.tryOpen(player)) { e.preventDefault(); return; }
      // Treino offline: teclas 7, 8 e 9 liberam os 3 killstreaks equipados no menu; tecla 0 libera a Nuke
      if (training() && !online && player.alive && !emote.on && !e.repeat && ['Digit7', 'Digit8', 'Digit9', 'Digit0'].includes(e.code)) {
        const equipped = getKsLoadout();
        const pick = e.code === 'Digit0' ? 'nuke' : equipped[Number(e.code.slice(5)) - 7];
        if (pick) bankStreak(pick);
        return;
      }
      if (training() && player.alive && !emote.on && !e.repeat && (e.code === 'KeyB' || e.code === 'KeyN' || e.code === 'KeyM')) trainSwap(e.code);
      else if (e.code === 'KeyB' && !e.repeat && player.alive && !invMode() && !invPick) startEmote(); // Invasão: B é só o painel de armas (invKey), nunca dança
      else if (e.code === 'KeyN' && !e.repeat && player.alive && isHistoria(mode) && !invPick && !player.down) startEmote(); // Modo história: N dança (o ritual do mictório)
      if (exploreMode() && player.alive && !emote.on && !e.repeat && (e.code === 'Comma' || e.code === 'Period' || e.code === 'BracketLeft' || e.code === 'BracketRight')) cycleExplorePrimary(e.code === 'Period' || e.code === 'BracketRight' ? 1 : -1);
    }
    if (!emote.on && !gfLive() && e.code === 'KeyQ' && !e.repeat && !(player && player.down)) { if (player.pokeballs > 0) { cancelUtilPress(); player.utilSel = ''; startCharge(); } else selectUtil('nade'); }
    if (e.code === 'Tab') { $('tabboard').classList.remove('hidden'); if (pitMode() && !e.repeat) fillPitTab(currentMap && currentMap.id); }
    if (e.code === 'Escape' || e.code === 'KeyP') pause();
    if (e.code === 'Backquote') { e.preventDefault(); softPause(); }
  } else if (state === 'paused' && softPauseOn && e.code === 'Backquote') { e.preventDefault(); resume(); }
  else if (state === 'paused' && !softPauseOn && !pauseClassOpen()) {
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { e.preventDefault(); movePauseFocus(e.code === 'ArrowDown' ? 1 : -1); return; }
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) { e.preventDefault(); activatePauseFocus(); return; }
    if (/^Digit[1-5]$/.test(e.code) && !e.repeat && pauseClassesAllowed()) { e.preventDefault(); armClass(Number(e.code.slice(5)) - 1); return; }
    if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if ($('pause').classList.contains('loadout-on')) showPauseLoadout(false); else resume(); }
  } else if (state === 'paused' && (e.code === 'KeyP')) resume();
});
document.addEventListener('keyup', (e) => { if (e.code === 'KeyK') voicePtt(false); if (e.code === 'Space') spaceHold = false; keys[e.code] = false; if (e.code === 'KeyQ' && state === 'playing') releaseCharge(); if (e.code === 'Tab') $('tabboard').classList.add('hidden'); });
addEventListener('blur', () => { voicePtt(false); spaceHold = false; for (const k in keys) keys[k] = false; mouseDown = false; rightDown = false; utilArm = null; if (player) { player.charging = false; player.bowDraw = 0; player.eggDraw = 0; arcLine.visible = arcMark.visible = false; } });

// ---------------- Loop ----------------
const clock = new THREE.Clock(); let menuT = 0, danceT = 0;
function loop() {
  requestAnimationFrame(loop);
  const realDt = clock.getDelta();
  stepGfxResolution(realDt);
  let dt = Math.min(realDt, 0.05);
  if (countdownActive()) { // countdown de início: tempo de jogo parado, só a câmera acompanha o olhar
    tickCountdown(Math.min(realDt, 0.25), state === 'playing');
    if (player && player.alive) { camera.position.set(player.pos.x, player.pos.y + eyeHeight(player), player.pos.z); camera.rotation.set(player.pitch, player.yaw, 0); try { updateFP(0); } catch (e) { /* arma na mão */ } }
    if (countdownActive()) dt = 0; // ainda contando: tempo de jogo parado
    else { mouseDown = false; clickLatch = 0; rightDown = false; rightLatch = 0; } // clique dado durante a contagem não dispara no começo
  }
  const cdHold = countdownActive();
  if (window.__stopAt != null) dt = Math.max(0, Math.min(dt, window.__stopAt - gameTime)); // testes/screenshots: congela o tempo de jogo num instante exato
  if (!cdHold && (state === 'playing' || (online && state === 'paused' && player))) { // online o jogo não pausa · countdown de início segura a simulação
    gameTime += dt;
    syncNevasca(gameTime);
    if (exploreMode() && player && player.alive) refillExplore(player);
    markDiggers();
    if (state === 'playing') { updatePlayer(dt); if (TOUCH_MODE) stepTouchAssist(dt); } else if (player.alive) { stepCrouch(player, 0, dt, PHYS); player.vel.x = player.vel.z = 0; moveEntity(player, dt); }
    if (emote.on && state === 'playing') stepEmote(dt);
    if (quartelOn()) quartelTick(dt);
    xiexieSweep();
    if (online) netTick(dt);
    for (const e of entities) if (!e.isPlayer) updateBot(e, dt);
    updateFootsteps(dt);
    if (gasSim && !online) stepGasLocal();
    if (gasView) gasView.update(dt, gameTime, player ? player.pos : null);
    updatePickups(dt); updateGrenades(dt); updateTacticals(dt); updateShocks(dt); updateRockets(dt); updateDiscs(dt); updateRays(dt); updateCorn(dt); updateGifts(dt); updateEggs(dt); updatePokeFx(dt); stepLocalSabers(dt); updateStrikes(dt); updateParticles(dt); updateDeathSkinFx(dt); updateBacon(dt); updateBaconPickups(); if (training()) { trainRefill(); updateDmgPops(dt); } if (!online && !x1Mode() && !compOn() && !gfLive()) for (const e of entities) if (!e.zt) regenStep(e, gameTime, dt, isHistoria(mode) ? caldoTune(e) : null); stepHistoriaWorld(dt); stepEggLooks(dt); updateFP(dt); updateEffects(dt); updateShafts(dt); updateHud(dt); updateRewards(dt);
    updateDomOffline(dt); updateZoneGfx(dt); invTick(dt); stepDownOffline(dt); updateBombOffline(dt); updateGfOffline(dt); stepGroundGuns(dt); updateBombGfx(dt); updateHideOffline(dt); tickNight(dt); if (survivalMode()) survivalPrompt(); paintEggPrompt(); paintDownHud(); updateGraveView();
    if (brView && brView.active && brView.squadKey !== brTagKey) { // duo: plaquinha verde no parceiro
      brTagKey = brView.squadKey; const m = brView.duo ? entOf(brView.mateOf(online.myId)) : null;
      // sem dispose: o aquecimento de shaders (compileAsync) do começo da partida ainda pode estar olhando o material antigo
      if (m && m.model && !m.isPlayer) { if (m.tagSprite) m.model.group.remove(m.tagSprite); m.tagSprite = nameSprite(`🤝 ${m.name}`, '#7dff7a', isNemesis(m)); m.model.group.add(m.tagSprite); }
    }
    if (brPowers && brPowers.active) brPowers.update(dt, gameTime);
    if (motoView && motoView.active) motoView.update(dt);
    motoEngine.tick();
    if (brView && brView.active) brView.update(dt, gameTime, { entOf, me: player, watch: brWatching && brSpec.id ? entOf(brSpec.id) : null, nameOf: (id) => { const e = entOf(id); return e ? e.name : ''; }, offer: player && player.alive ? groundOfferLine(player) : '', motos: motoView && motoView.active ? motoView.list : [] });
    try { flushSleigh(); } catch (e) { /* trenó espera o contexto */ }
    if (nevascaShow) updateNevasca(nevascaShow, gameTime, dt, () => { flashMsg('O Docão tá passando! 🎅'); msgTimer = 2.4; queueSleigh(); });
    if (state === 'playing' && pitMode()) tickCourse(dt);
    if (!online && !exploreMode() && !hideMode() && !pitMode() && gameTime >= matchLimit()) endGame(); // Docão Escondido acaba pelo placar das rodadas
  } else if (state === 'menu') {
    menuT += dt * 0.25; danceT += dt;
    const sp = showcase.position; camera.position.set(sp.x + Math.sin(showCamYaw) * 3.5, showBaseY + 1.25, sp.z + Math.cos(showCamYaw) * 3.5); camera.lookAt(sp.x, showBaseY + 1.0, sp.z);
    // Docão da vitrine centralizado no espaço livre à direita do painel do menu (recalcula a cada frame: janela redimensionada,
    // menu mais largo com as 6 primárias...). Antes era um deslocamento fixo de 22% e, em janelas menores, a skin ficava atrás do menu.
    const pr = $('menu').classList.contains('hidden') || crateJourney.phase !== 'closed' ? null : $('menu').querySelector('.panel').getBoundingClientRect();
    const free = pr ? innerWidth - pr.right : innerWidth;
    const cx = pr && free >= 200 ? pr.right + free * (innerWidth > 720 ? 0.42 : 0.5) : innerWidth * 0.72;
    const offX = innerWidth / 2 - cx; menuPreviewX = cx;
    if (!camera.view || !camera.view.enabled || Math.abs(camera.view.offsetX - offX) > 0.5 || camera.view.fullWidth !== innerWidth || camera.view.fullHeight !== innerHeight) camera.setViewOffset(innerWidth, innerHeight, offX, 0, innerWidth, innerHeight);
    if (!showDrag) { showSpin += showSpinVel * dt; showSpinVel *= Math.exp(-6 * dt); if (Math.abs(showSpinVel) < 0.02) showSpinVel = 0; }
    const showIdle = showDrag || Math.abs(showSpinVel) > 0.05 ? 0 : Math.sin(menuT * 1.8) * 0.12;
    showcase.rotation.y = showCamYaw + 0.15 + showSpin + showIdle; showcase.position.y = showBaseY + (preview && preview.cheers3d ? 0 : (getSkin(selectedSkin).float ? 0.1 + Math.sin(menuT * 10) * 0.06 : Math.abs(Math.sin(menuT * 6)) * 0.06));
    if (preview) { if (preview.cheers3d) updateCheers3D(preview, dt, { speed: 0, onGround: true }); else blinkTick(preview, dt); } // vitrine do menu: anima 3D ou pisca
    for (const p of pickups) p.mesh.rotation.y += dt;
    updateDeathSkinFx(dt);
    renderDanceShadows(danceT);
  } else if (state === 'over') {
    if (matchEnding) updateMatchEnding(realDt); // câmera lenta do fim, na visão do jogador (e o relógio que leva à dança)
    if (podiumStage) podiumStage.tick(dt);
    if (victory.on) {
      if (window.__danceT != null) victory.clock = window.__danceT; // testes: congela o passo da dança
      else victory.clock += dt;
      poseVictory(victory.model, myDance(), victory.clock);
      frameVictoryCam();
    }
  }
  if (worldGroup) updateWeather(worldGroup, dt);
  renderer.clear();
  const subidoOn = state === 'playing' && !!(player && player.alive && player.subido);
  const camO = window.__cam; // testes/screenshots: câmera livre { p: [x, y, z], t: [x, y, z], fov }
  if (camO) { camera.position.set(...camO.p); camera.lookAt(...camO.t); if (camO.fov && camera.fov !== camO.fov) { camera.fov = camO.fov; camera.updateProjectionMatrix(); } }
  if (state === 'menu' && !camO) {
    if (showcase.parent !== menuActorRoot) menuActorRoot.add(showcase);
    menuStage.position.set(showcase.position.x, showBaseY, showcase.position.z);
    menuStage.rotation.y = showCamYaw - 0.23;
    menuStage.updateMatrixWorld(true);
    updateCrateJourney(dt);
    camera.updateMatrixWorld(true);
    if (crateJourney.phase === 'closed') menuBackdrop.fit(showBaseY - .985);
    if (innerWidth > 720) {
      crateLabelPoint.set(0, -0.52, 0.65).applyMatrix4(menuStage.matrixWorld).project(camera);
      crateBasePoint.set(0, -0.97, 0.61).applyMatrix4(menuStage.matrixWorld).project(camera);
      crateLabelLeft.set(-0.6, -0.52, 0.65).applyMatrix4(menuStage.matrixWorld).project(camera);
      crateLabelRight.set(0.6, -0.52, 0.65).applyMatrix4(menuStage.matrixWorld).project(camera);
      const labelAngle = Math.atan2(-(crateLabelRight.y - crateLabelLeft.y) * innerHeight, (crateLabelRight.x - crateLabelLeft.x) * innerWidth) * 180 / Math.PI;
      const menuStyle = $('menu').style;
      menuStyle.setProperty('--crate-label-angle', `${labelAngle}deg`);
      wardrobeAnchor.set(0, .44, .17).applyMatrix4(wardrobeCase.matrixWorld).project(camera);
      menuStyle.setProperty('--wardrobe-x', `${(wardrobeAnchor.x + 1) * innerWidth / 2}px`);
      menuStyle.setProperty('--wardrobe-y', `${(1 - wardrobeAnchor.y) * innerHeight / 2}px`);
      wardrobeCorner.set(.39, .94, .17).applyMatrix4(wardrobeCase.matrixWorld).project(camera);
      const wardrobeTop = (1 - wardrobeCorner.y) * innerHeight / 2;
      wardrobeCorner.set(-.39, 0, .17).applyMatrix4(wardrobeCase.matrixWorld).project(camera);
      menuStyle.setProperty('--wardrobe-height', `${Math.max(60, (1 - wardrobeCorner.y) * innerHeight / 2 - wardrobeTop)}px`);
      menuStyle.setProperty('--wardrobe-width', `${Math.max(55, Math.abs(wardrobeCorner.x - wardrobeAnchor.x) * innerWidth * 1.08)}px`);
      menuStyle.setProperty('--arsenal-x', `${(crateLabelPoint.x + 1) * innerWidth / 2}px`);
      menuStyle.setProperty('--arsenal-y', `${(1 - crateLabelPoint.y) * innerHeight / 2}px`);
      menuStyle.setProperty('--crate-bottom', `${Math.min(innerHeight - 55, (1 - crateBasePoint.y) * innerHeight / 2)}px`);
      showcase.getWorldPosition(pigPoint); pigPoint.y += 1.15; pigPoint.project(camera);
      const pigX = menuPreviewX || ((pigPoint.x + 1) * innerWidth / 2), pigY = (1 - pigPoint.y) * innerHeight / 2;
      const dockW = 168, stackH = 360, arsenalY = (1 - crateLabelPoint.y) * innerHeight / 2;
      const panelRight = $('menu').querySelector('.panel').getBoundingClientRect().right;
      const chest = pigY - stackH * 0.28, top = Math.max(58, Math.min(chest, arsenalY - stackH - 18));
      const left = Math.max(8, Math.min(panelRight + 18, pigX - dockW - 96));
      menuStyle.setProperty('--dock-x', `${left}px`);
      menuStyle.setProperty('--dock-y', `${top}px`);
      const danceW = 148;
      menuStyle.setProperty('--dance-x', `${Math.min(innerWidth - danceW - 10, Math.max(pigX + 130, left + dockW + 12))}px`);
      menuStyle.setProperty('--dance-y', '96px');
    }
    renderAA(menuScene, camera);
    renderWardrobePreview();
  } else {
    if (showcase.parent !== scene) scene.add(showcase);
    if (predator && !camO) renderMissileScreen();
    placeNameTags();
    if (subidoOn) subidoBind(renderer);
    if (!subidoOn && postFxOn()) { if (!postFx) postFx = createPostFx(renderer); postFx.render(scene, camera); } else if (!subidoOn) renderAA(scene, camera); else renderer.render(scene, camera);
  }
  poseGunnerRig(dt); if (fp.root && (gunner || ac130 || ksDragonfire.isActive() || (player && player.tank))) fp.root.visible = false; // só esconde no tanque/Chopper/Grelha; na luneta a arma já some mais acima
  if (state === 'playing' && player) poseLocal(player, scene);
  jetHum(!!(state === 'playing' && player && player.alive && player.jet && (spaceHold || padHold.jump)));
  try { tickAudio(); } catch (e) { /* áudio falho não trava o quadro */ }
  mgWhirr.set(state === 'playing' && player && player.alive && player.weapon === MINIGUN && !gunner ? player.mgSpin || 0 : 0, !!(player && player.mgFiring)); // giro da minigun (zera fora do jogo: nunca fica zumbindo)
  if (state !== 'menu' && (state !== 'over' || (matchEnding && matchEnding.firstPerson && !victory.on)) && !emote.on && player && player.alive && !camO && !(hideS && player.hider)) { if (subidoOn) subidoBind(renderer); renderer.clearDepth(); renderer.render(fpScene, fpCam); } else if (cookieRl.active && !(online && state === 'paused')) cookieReloadReset(); // pausa/menu/morte: pacote some e a arma volta ao normal // no fim suave a arma continua na mão
  if (subidoOn) subidoPresent(renderer, gameTime, !subidoMotionOk());
}
mountUav();
mountStreakUi();
mountKsMenu();
mountPauseKsMenu();
onKsLoadoutChange(() => { streakBarKey = ''; syncStreakBarLoadout(); });
if (!$('fogVeil')) { const v = document.createElement('div'); v.id = 'fogVeil'; document.body.appendChild(v); } // Invasão: tela roxa fora da área segura
if (!$('smokeVeil')) {
  const veil = document.createElement('div');
  veil.id = 'smokeVeil';
  veil.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle,rgba(210,214,216,.15),rgba(140,146,150,.86));opacity:0';
  document.body.appendChild(veil);
}
if (!$('stunFlash')) {
  const flash = document.createElement('div');
  flash.id = 'stunFlash';
  flash.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none;background:radial-gradient(circle,rgba(160,220,255,.18),rgba(70,150,255,.62));opacity:0';
  document.body.appendChild(flash);
}
loop();


// ============================================================
//  Times, Dominação (zonas), placar no canto e tela de morte clicável
//  Regras em shared/domination.js (iguais no servidor).
// ============================================================
const outlineTeamCache = new Map();
function teamOutline(base, team) {
  const key = base.uuid + team; if (outlineTeamCache.has(key)) return outlineTeamCache.get(key);
  const m = base.clone(); m.onBeforeCompile = base.onBeforeCompile; const ck = base.customProgramCacheKey(); m.customProgramCacheKey = () => ck;
  m.color.setHex(TEAM_DARK[team]); outlineTeamCache.set(key, m); return m;
}
// cor do time: contorno, anel no pé e nome
function applyTeam(e, team) {
  e.team = team; if (!e.model) return;
  const on = teamMode() && (team === 0 || team === 1);
  e.model.group.traverse((o) => { if (!o.userData.isOutline) return; if (!o.userData.baseMat) o.userData.baseMat = o.material; o.material = on ? teamOutline(o.userData.baseMat, team) : o.userData.baseMat; });
  paintNameTag(e);
  if (!e.teamRing) { e.teamRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.8, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); e.teamRing.rotation.x = -Math.PI / 2; e.teamRing.position.y = 0.04; e.model.group.add(e.teamRing); }
  e.teamRing.visible = on; if (on) e.teamRing.material.color.setHex(TEAM_HEX[team]);
}
// zona no mundo: anel no chão, coluna translúcida e disco de progresso
const zoneGfx = (() => {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  const ring = new THREE.Mesh(new THREE.RingGeometry(DOM.RADIUS - 0.25, DOM.RADIUS, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(DOM.RADIUS, DOM.RADIUS, 7, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
  col.position.y = 3.5; g.add(col);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(DOM.RADIUS - 0.3, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
  fill.rotation.x = -Math.PI / 2; fill.position.y = 0.06; g.add(fill);
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: 0xffffff })); beacon.position.y = 7.6; g.add(beacon);
  return { g, ring, col, fill, beacon };
})();
function zoneColor(z) { return z.contested ? 0xffd27a : z.team >= 0 ? TEAM_HEX[z.team] : 0xffffff; }
function updateZoneGfx(dt) {
  const G = zoneGfx; G.g.visible = !!zone && state !== 'menu';
  if (!zone) { $('zoneMark').classList.add('hidden'); return; }
  G.g.position.set(zone.x, zone.y, zone.z); const c = zoneColor(zone);
  for (const m of [G.ring, G.col, G.fill, G.beacon]) m.material.color.setHex(c);
  G.fill.scale.setScalar(Math.max(0.001, zone.progress)); G.beacon.rotation.y += dt * 2; G.beacon.position.y = 7.6 + Math.sin(gameTime * 3) * 0.2;
  G.col.material.opacity = zone.contested ? 0.18 + Math.sin(gameTime * 12) * 0.06 : 0.13;
  // HUD
  const pct = Math.round(zone.progress * 100), cnt = zone.counts || [0, 0];
  $('zoneFill').style.width = pct + '%'; $('zoneFill').style.background = zone.team >= 0 ? TEAM_COLORS[zone.team] : '#888';
  $('zoneBar').classList.toggle('contested', !!zone.contested);
  $('zoneText').textContent = zone.contested ? `CONTESTADA! (${cnt[0]} × ${cnt[1]})` : zone.team >= 0 ? `Zona: ${pct}% ${TEAM_NAMES[zone.team]}${cnt[zone.team] ? ` · ${cnt[zone.team]} dentro` : ''}` : 'Zona neutra — entre pra capturar';
  $('ts0').textContent = teamScore[0]; $('ts1').textContent = teamScore[1];
  // marcador na tela / indicador fora da tela
  const mk = $('zoneMark'), wp = new V3(zone.x, zone.y + 3, zone.z), d = player ? Math.hypot(zone.x - player.pos.x, zone.z - player.pos.z) : 0;
  const inside = player && inZone(zone, player.pos);
  mk.classList.toggle('hidden', !player || state === 'over' || inside);
  const v = wp.clone().project(camera), behind = v.z > 1; let x = v.x, y = v.y;
  if (behind) { x = -x; y = -y; }
  const off = behind || Math.abs(x) > 0.92 || Math.abs(y) > 0.85;
  if (off) { const k = 0.9 / Math.max(Math.abs(x) / 0.92, Math.abs(y) / 0.85, 1e-3); x *= k; y *= k; if (behind && Math.abs(y) < 0.85) y = -0.8; }
  let px = (x + 1) / 2 * innerWidth, py = (1 - y) / 2 * innerHeight;
  if (off) { const r = $('tl').getBoundingClientRect(); if (px < r.right + 30 && py < r.bottom + 30) { if (py < r.bottom + 30 && Math.abs(y) < 0.85) py = r.bottom + 40; else px = r.right + 40; } } // não cobre o placar
  mk.style.left = px + 'px'; mk.style.top = py + 'px';
  mk.style.color = '#' + c.toString(16).padStart(6, '0');
  mk.querySelector('.zarrow').style.transform = off ? `rotate(${Math.atan2(x, y)}rad)` : 'rotate(180deg)';
  $('zoneDist').textContent = Math.round(d) + ' m'; mk.dataset.off = off ? '1' : '0';
}
// Dominação offline: mesma regra do servidor
function updateDomOffline(dt) {
  if (!zone || online) return;
  const got = stepZone(zone, zoneCounts(zone, entities), dt);
  if (got >= 0) onZoneCaptured(got, null);
}
function onZoneCaptured(team, next, capsList) {
  if (!online) { teamScore[team]++; for (const e of entities) if (e.alive && e.team === team && inZone(zone, e.pos)) e.caps = (e.caps || 0) + 1; }
  const mine = player && player.team === team;
  flashMsg(`${mine ? 'Seu time' : 'Time ' + TEAM_NAMES[team]} capturou a zona! (${teamScore[0]} × ${teamScore[1]})`); (mine ? sfx.kill : sfx.die)(0.6);
  window.__capLog = (window.__capLog || []).concat([[team, teamScore[0], teamScore[1]]]);
  zone = newZoneState(next || pickZone(nav, zone));
  if (!online && teamScore[team] >= DOM.WIN_CAPS) endGame();
}
const scoreOf = (e) => (armsMode() ? armsScore(e) : teamMode() ? e.kills + 2 * (e.caps || 0) : e.kills);
// placar compacto no canto superior esquerdo (offline e online)
let lbT = 0;
// duração da partida: online vem do servidor (start.limit); offline do select "Tempo" (0 = padrão do modo)
let offlineMinutes = 0;
function matchLimit() {
  if (armsMode() || gfLive()) return Infinity; // Gunfight acaba nos rounds, não no relógio do Mata-mata
  if (training() || invMode() || pitMode()) return Infinity; // Treino e A Pocilga: não acaba no relógio da partida · Invasão: acaba na wave 20 ou quando todos caem
  if (x1Mode()) { // padrão: só os 10 abates. Tempo do menu ou da sala, se o anfitrião marcou.
    if (online) return online.limit > 0 ? online.limit : Infinity;
    return offlineMinutes ? offlineMinutes * 60 : Infinity;
  }
  if (online && online.limit) return online.limit;
  if (plantOn()) return Infinity; // Bomba e Competitivo: acaba nas rodadas
  return offlineMinutes ? offlineMinutes * 60 : teamMode() ? DOM.TIME_LIMIT_DOM : TIME_LIMIT;
}
function updateLeaderboard(dt) {
  lbT -= dt; if (lbT > 0) return; lbT = 0.25;
  const rows = entities.filter((e) => !e.zt).sort((a, b) => scoreOf(b) - scoreOf(a) || a.deaths - b.deaths).slice(0, 10);
  const head = gfLive() ? `<div class="lbh"><span class="r">Vermelho ${teamScore[0]}</span><span>/${(gfState && gfState.toWin) || GF_TO_WIN}</span><span class="b">${teamScore[1]} Azul</span></div>` : armsMode() ? `<div class="lbh"><span>Corrida Armada</span><span>progresso</span></div>` : invMode() ? `<div class="lbh"><span>Invasão 🎃</span><span>abates</span></div>` : exploreMode() ? `<div class="lbh"><span>Exploração</span><span>só você</span></div>` : teamMode() ? `<div class="lbh"><span class="r">Vermelho ${teamScore[0]}</span><span>/${hideMode() ? HIDE.WIN : plantOn() ? (compOn() ? COMP.WIN : BOMB.WIN) : DOM.WIN_CAPS}</span><span class="b">${teamScore[1]} Azul</span></div>` : `<div class="lbh"><span>Placar</span><span>abates</span></div>`;
  $('lb').innerHTML = head + rows.map((e, i) => { const pid = online ? (e.isPlayer ? online.myId : (e.netId || 0)) : 0; return `<div class="row${e.isPlayer ? ' me' : ''}${e.alive ? '' : ' dead'}${pid && voiceTalking(pid) ? ' talking' : ''}${pid && voiceMuted(pid) ? ' vmuted' : ''}"${pid ? ` data-pid="${pid}"` : ''}><span>${i + 1}</span><span class="dot" style="background:${teamDotColor(e)}"></span><span class="n">${duelName(e)}</span><span class="k">${scoreOf(e)}</span></div>`; }).join('');
}
// botões de time (Vermelho / Azul / Automático)
function teamButtons(el, current, onPick, counts) { // atualiza no lugar: o lobby re-renderiza a cada ping e não pode engolir cliques
  const defs = [[0, 'Vermelho', 't0'], [1, 'Azul', 't1'], [-1, 'Automático', 'ta']];
  if (el.children.length !== 3) { el.innerHTML = ''; for (const [t, , cls] of defs) { const b = document.createElement('button'); b.className = `teambtn ${cls}`; b.dataset.team = t; el.appendChild(b); } }
  defs.forEach(([t, label, cls], i) => {
    const b = el.children[i], html = `${label}${counts && t >= 0 ? `<small>${counts[t]} jogador${counts[t] === 1 ? '' : 'es'}</small>` : t < 0 ? '<small>equilibra</small>' : ''}`;
    if (b.innerHTML !== html) b.innerHTML = html; b.className = `teambtn ${cls}${current === t ? ' active' : ''}`;
    b.onclick = (ev) => { ev.stopPropagation(); onPick(t); };
  });
}
let menuTeam = -1;
const MENU_RULES = {
  br: `${BR.NAMES.mode} · Ilha Pururuca. Todo mundo sai do avião (Espaço ou E salta, Espaço abre e fecha o paraquedas) só com a Pistolinha. As placas ARMA viram arma de verdade: F ou E pega (cada uma uma vez só). O gás fecha em 5 fases e machuca fora do círculo. Caiu a 1ª vez? Vai pro ${BR.NAMES.gulag}: 1v1 contra outro caído, quem vence volta de paraquedas. Quem espera na arquibancada taca pedra (clique, não mata). 2ª queda = eliminado. Sobrou um: ${BR.NAMES.victory}.`,
  arms: 'CORRIDA ARMADA · Dois times, progresso individual. Snipers → rifles → submetralhadoras → escopetas → pistolas → faca dourada. Duas eliminações de adversários por arma. 3/V: a faca padrão rouba uma etapa e rebaixa a vítima. Morrer mantém o progresso. Na última etapa só há a faca dourada, sem faca no 3/V: uma eliminação com ela vence para você e seu time. Sem limite de tempo.',
  dm: 'Todos contra todos · vence quem fizer 20 abates ou liderar em 5 minutos',
  dom: 'Times · capture a zona · o primeiro a completar as capturas vence',
  treino: 'Estande do Docão: alvos que não atacam e voltam em 2 s. B/N/M trocam a arma, munição infinita, sem tempo.',
  pocilga: 'PISTOLEIRO · Dois circuitos. Pocilga: só a Pistolinha, o mesmo percurso de sempre. Granja: só a Carabina, seções de cinco placas, corredor pra recarregar, campo longo e curral apertado. Barriguinha na placa cai; civil azul soma 3 s e tira as 3 estrelas. Placa esquecida trava a chegada. Esc fecha o cartaz e R volta pra largada. T recomeça a corrida a qualquer momento.',
  bomb: `💣 COMO JOGAR · Bomba (protótipo, estilo Valorant)\n🔥 Ataque: leve o Botijão até o site A ou B e segure ${BOMB.KEY_LABEL} por ${BOMB.PLANT} s pra plantar. Ele explode em ${BOMB.FUSE} s.\n🛡️ Defesa: impeça a plantação ou segure ${BOMB.KEY_LABEL} por ${BOMB.DEFUSE} s perto do Botijão pra desarmar.\n🔁 ${BOMB.PREP} s de preparação por rodada (dá pra trocar de arma com 1–9) · renascimento normal · primeiro a ${BOMB.WIN} rodadas · troca de lado depois da ${BOMB.HALF}ª.`,
  comp: `COMPETITIVO · 3 a 5 por time, só em mapa de plantar o botijão.\nA grana compra arma, colete, kit de desarmar, Copo Bomba, fumaça e flashbang na preparação (B). O kit corta o tempo de desarmar o botijão. Matar e ganhar a rodada pagam. Colete e capacete diminuem o dano e não aparecem na skin.\nSem bazuca, lança-milho, ray gun e saco de presentes. 4, 5 e 6 escolhem Copo Bomba, fumaça e flashbang (a rodinha também). Elas ficam na mão direita até soltar o clique. O esquerdo carrega a força. O direito joga na força mínima. Q escolhe o Copo Bomba.\nG joga a arma principal pra frente. X joga o botijão pra frente. Quem morre deixa a arma no chão. F troca pela arma que está perto — passar por cima não troca sozinho. A que está com você continua na rodada seguinte, skin inclusive. Só some a que ficou no chão, sem ninguém.\nAo morrer, aparece quem te derrubou e depois você assiste só os vivos do seu time (clique ou Q/E troca). Rodada de pistola no começo e sempre que troca quem planta. Primeiro a 13. 12 a 12 vai a dois, trocando o lado a cada rodada.`,
  inv: 'Invasão 🎃 · co-op contra 20 waves de Docões zumbis. 2 vidas cada, poderes caem dos zumbis (G usa, X troca) e a Névoa Assombrada fecha o mapa.',
  historia: 'Modo história · a Invasão zumbi, sempre na HOTMILK à Noite e no Normal. Papada, barraca, parede e portas do mapa continuam valendo. Dá pra jogar solo ou em sala. Com dois ou mais jogadores, a partir da wave 5, um Shapeshifter tem 15% de chance em cada wave. Z usa o upgrade.',
  survival: 'Survival, dentro da Invasão: a Papada aparece em todos os mapas. Nasce de pistola e faca. Na HOTMILK à Noite, F também usa a barraca e a parede, e E compra a porta. A Ray Gun só sai na barraca.',
  explore: 'Mapa vazio, só você. Ande e teste as armas. Vírgula, ponto ou [ ] trocam a primária. N liga o noclip: voa na direção da mira, atravessa parede, Espaço sobe, Ctrl ou C desce, Shift acelera, a rodinha muda a velocidade. Munição não acaba e a partida não termina.',
  hide: `🫥 COMO JOGAR · Docão Escondido (protótipo, estilo Prop Hunt)\n🙈 Escondidos: você vira um objeto do mapa. ${HIDE.KEY_LABEL} troca o objeto (só os que existem no mapa), ${HIDE.ROT_LABEL} gira, ${HIDE.LOCK_LABEL} trava a posição (só a câmera mexe). Mapa: Rodízio do Docão. Fique parado e sobreviva até o tempo acabar.\n🔫 Caçadores: ${HIDE.PREP} s presos e cegos no spawn, depois ${Math.round(HIDE.ROUND / 60 * 10) / 10} min pra achar e abater todos os objetos-Docão.\n🔁 Os papéis trocam toda rodada · primeiro time a ${HIDE.WIN} vence.`,
  x1: 'X1 · duelo. Mapa pequeno sorteado, cada um nasce de um lado. Primeiro a 10 abates. Só munição no chão, sem vida. A arma é a mesma pros dois e troca quando alguém cai.',
  gf: `GUNFIGHT · 1v1, 2v2, 3v3 ou 4v4. Uma vida por round. Primeiro a ${GF_TO_WIN}. A classe é a mesma pra todo mundo e troca a cada 2 rounds, junto com o lado. Prep de ${GF.PREP} s. No overtime a zona decide; se ninguém capturar, vale a vida somada. Quem cai assiste um aliado (clique ou Q/E troca). Sem regen, reforços, poder ou pickup.`,
};
function readLimitStore() {
  try { const o = JSON.parse(localStorage.getItem('docao.limits') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
}
function limitsFor(md) { return savedToLimits(readLimitStore()[md]); }
function saveLimits(md, limits) {
  const all = readLimitStore(); all[md] = limitsToSaved(limits);
  try { localStorage.setItem('docao.limits', JSON.stringify(all)); } catch (e) { /* sem storage */ }
}
function activeWeapons() {
  const inRoom = online && online.cfg && (($('lobby') && !$('lobby').classList.contains('hidden')) || online.inMatch || rulesLive);
  if (inRoom) return online.cfg.weapons || null;
  if (rulesLive) return matchLimits.weapons;
  return null;
}
function activePowers() {
  const inRoom = online && online.cfg && (($('lobby') && !$('lobby').classList.contains('hidden')) || online.inMatch || rulesLive);
  if (inRoom) return online.cfg.powers == null ? null : online.cfg.powers;
  if (rulesLive) return matchLimits.powers;
  return null;
}
function clientPower(id) {
  if (['uav', 'missile', 'heli', 'gunner', 'ac130', 'carepackage', 'juggernaut', 'dogs', 'dragonfire', 'swarm', 'emp', 'nuke', ...KS_GRUPO1_IDS].includes(id) || ksInfo(id)) return !eloMatch() && !invMode() && powerOn(id, activePowers());
  if (gfLive()) return false; if (armsMode() && rulesLive && id !== 'ammo' && id !== 'health') return false; return powerOn(id, activePowers());
}
function weaponAllowed(i) { const w = activeWeapons(); return !w || w.includes(i); }
function pool(list) {
  const w = activeWeapons(); if (!w) return list.slice();
  return list.filter((i) => w.includes(i));
}
function pickBotPrimary() { const L = botPool(activeWeapons()); return L[Math.floor(Math.random() * L.length)]; }
function limitSummary(limits) {
  const saved = limitsToSaved(limits || { weapons: null, powers: null });
  const allW = saved.cats.length === CATEGORIES.length, allP = !limits || limits.powers == null;
  if (allW && allP) return 'Armas e power-ups deste modo · tudo liberado';
  const w = allW ? 'todas as armas' : saved.cats.map((id) => (CATEGORIES.find((c) => c.id === id) || {}).title).filter(Boolean).join(', ');
  const p = allP ? 'todos os power-ups' : (limits.powers.length ? limits.powers.map((id) => (POWER_UPS.find((x) => x.id === id) || {}).title).filter(Boolean).join(', ') : 'nenhum power-up');
  return `Armas: ${w} · Power-ups: ${p}`;
}
function limitsFromChecks(root) {
  const cats = [...root.querySelectorAll('[data-cat]:checked')].map((el) => el.dataset.cat);
  const powers = [...root.querySelectorAll('[data-pow]')].filter((el) => el.checked || el.dataset.was === '1').map((el) => el.dataset.pow);
  return savedToLimits({ cats, powers });
}
function paintLimits(root, limits, editable) {
  const saved = limitsToSaved(limits), prev = root.querySelector('details');
  const open = prev ? prev.open : root.id === 'roomLimits';
  root.innerHTML = `<details ${open ? 'open' : ''}><summary>${escapeHtml(limitSummary(limits))}</summary><div class="label2">Tipos de arma</div><div class="limit-grid" data-cats></div><div class="label2">Power-ups</div><div class="limit-grid" data-pow></div><div class="sub limit-msg" data-msg></div></details>`;
  const cats = root.querySelector('[data-cats]'), pow = root.querySelector('[data-pow]');
  for (const c of CATEGORIES) { const lab = document.createElement('label'); lab.className = 'limit-chip'; lab.innerHTML = `<input type="checkbox" data-cat="${c.id}" ${saved.cats.includes(c.id) ? 'checked' : ''} ${editable ? '' : 'disabled'}> ${escapeHtml(c.title)}`; cats.appendChild(lab); }
  for (const p of POWER_UPS) { const lab = document.createElement('label'); lab.className = 'limit-chip'; lab.innerHTML = `<input type="checkbox" data-pow="${p.id}" ${saved.powers.includes(p.id) ? 'checked' : ''} ${editable ? '' : 'disabled'}> ${escapeHtml(p.title)}`; pow.appendChild(lab); }
}
function bindLimits(root, onChange) {
  root._onLim = onChange;
  if (root.dataset.bound) return; root.dataset.bound = '1';
  root.addEventListener('change', (ev) => {
    const t = ev.target; if (!t || !t.dataset || t.disabled) return;
    if (t.dataset.cat && !t.checked) {
      const on = [...root.querySelectorAll('[data-cat]:checked')].map((el) => el.dataset.cat);
      const cat = CATEGORIES.find((c) => c.id === t.dataset.cat);
      if (cat && !CATEGORIES.some((c) => c.pick === cat.pick && on.includes(c.id))) {
        t.checked = true; const msg = root.querySelector('[data-msg]'); if (msg) msg.textContent = 'Deixa pelo menos um tipo nesse grupo.'; return;
      }
    }
    const msg = root.querySelector('[data-msg]'); if (msg) msg.textContent = '';
    const next = limitsFromChecks(root), sum = root.querySelector('summary'); if (sum) sum.textContent = limitSummary(next);
    if (root._onLim) root._onLim(next);
  });
}
function syncRoomLimits() {
  const root = $('roomLimits'); if (!root) return; const md = $('roomMode').value, limits = limitsFor(md), key = md + JSON.stringify(limitsToSaved(limits));
  if (root.dataset.key !== key) { root.dataset.key = key; paintLimits(root, limits, true); }
  bindLimits(root, (next) => { root.dataset.key = $('roomMode').value + JSON.stringify(limitsToSaved(next)); saveLimits($('roomMode').value, next); });
}
function syncLobbyLimits(cfg, isHost) {
  const root = $('lobbyLimits'); if (!root || !cfg) return;
  const limits = { weapons: cfg.weapons || null, powers: cfg.powers == null ? null : cfg.powers };
  const editable = !!(isHost && online && online.lobby && online.lobby.state !== 'playing');
  const key = (cfg.mode || '') + JSON.stringify(limitsToSaved(limits)) + (editable ? '1' : '0');
  if (root.dataset.key !== key) { root.dataset.key = key; paintLimits(root, limits, editable); }
  bindLimits(root, (next) => {
    if (!(online && online.lobby && online.lobby.state !== 'playing' && online.myId === online.hostId)) return;
    saveLimits($('lobbyMode').value, next);
    root.dataset.key = $('lobbyMode').value + JSON.stringify(limitsToSaved(next)) + '1';
    sendCfg(next);
  });
}
const LOADOUT_FIELDS = [
  ['Primary', 'Primária', PRIMARIES, () => selectedPrimary, (v) => setPrimary(v)],
  ['Secondary', 'Secundária', SECONDARIES, () => selectedSecondary, (v) => setSecondary(v)],
  ['Melee', 'Corpo a corpo', MELEES, () => selectedMelee, (v) => setMelee(v)],
];
function loadoutNote() {
  const w = activeWeapons(); if (!w) return '';
  const chip = (list) => { const i = pool(list)[0]; return i == null ? '' : WEAPONS[i].chip; };
  const bits = [];
  if (!w.includes(selectedPrimary)) bits.push(`primária ${chip(PRIMARIES)}`);
  if (!w.includes(selectedSecondary)) bits.push(`secundária ${chip(SECONDARIES)}`);
  if (!w.includes(selectedMelee)) bits.push(`corpo a corpo ${chip(MELEES)}`);
  return bits.length ? `A sua escolha continua salva. Neste modo entra: ${bits.join(' · ')}.` : '';
}
function fillLoadoutRow(rowId, prefix, fancy) {
  const row = $(rowId); if (!row) return;
  if (!row.childElementCount) {
    for (const [id, label, list, , set] of LOADOUT_FIELDS) {
      const lab = document.createElement('label'); lab.innerHTML = fancy ? `<span class="field-caption">${label}</span>` : label;
      const sel = document.createElement('select'); sel.id = prefix + id; sel.setAttribute('aria-label', label); lab.appendChild(sel); row.appendChild(lab);
      sel.onchange = () => { const n = +sel.value; if (list.includes(n)) set(n); };
    }
    const lab = document.createElement('label'); lab.innerHTML = fancy ? '<span class="field-caption">Na mão</span>' : 'Na mão';
    const hand = document.createElement('select'); hand.id = prefix + 'Hand'; hand.setAttribute('aria-label', 'Arma na mão ao nascer');
    hand.innerHTML = '<option value="primary">Primária</option><option value="secondary">Secundária</option><option value="melee">Corpo a corpo</option>';
    lab.appendChild(hand); row.appendChild(lab); hand.onchange = () => setSpawnHand(hand.value);
  }
  for (const [id, , list, get] of LOADOUT_FIELDS) {
    const el = $(prefix + id); let opts = pool(list); if (!opts.length) opts = list.slice(0, 1); const cur = get(), show = opts.includes(cur) ? cur : opts[0], sig = opts.join(',') + ':' + show;
    if (el.dataset.sig !== sig) { el.innerHTML = opts.map((i) => `<option value="${i}">${escapeHtml(WEAPONS[i].name)}</option>`).join(''); el.value = String(show); el.dataset.sig = sig; }
  }
  const hand = $(prefix + 'Hand'); if (hand && hand.value !== spawnHold) hand.value = spawnHold;
  let note = row.parentElement.querySelector('.loadout-note');
  if (!note) { note = document.createElement('div'); note.className = 'sub loadout-note'; row.insertAdjacentElement('afterend', note); }
  const txt = loadoutNote(); if (note.textContent !== txt) note.textContent = txt;
}
function classRows() {
  return classes.map((c, i) => {
    const pack = classLoad(c, activeWeapons());
    const w = WEAPONS[pack.primary];
    return {
      i, name: c.name, weapon: pack.primary, weaponName: w.short || w.name,
      primary: pack.primary, secondary: pack.secondary, melee: pack.melee,
      on: i === classIndex, last: i === spawnedClass,
    };
  });
}
function gunView(c) {
  const pack = classLoad(c, activeWeapons());
  const i = pack.primary;
  const fac = WEAPONS[i];
  const w = resolveWeapon(i, pack.kits[fac.key]);
  const kit = pack.kits[fac.key] || {};
  const slots = slotsOf(i).map((s) => ({
    id: s.id,
    label: s.label,
    piece: (pieceInfo(i, s.id, kit[s.id] || '') || {}).name || '',
  }));
  const noteOf = (wi) => {
    if (!familyOf(wi)) return 'sem peça';
    const own = pack.kits[WEAPONS[wi].key] || {};
    return slotsOf(wi).some((s) => own[s.id]) ? 'temperada' : 'de fábrica';
  };
  const sec = WEAPONS[pack.secondary], mel = WEAPONS[pack.melee];
  return {
    name: fac.name,
    className: `${c.name} · ${sec.short} · ${mel.short}`,
    weapon: i,
    slots,
    bars: statBars(w, fac).map((b) => ({ ...b, num: barCaption(b) })),
    side: [
      { label: 'Secundária', weapon: pack.secondary, name: sec.short, note: noteOf(pack.secondary) },
      { label: 'Faca', weapon: pack.melee, name: mel.short, note: noteOf(pack.melee) },
    ],
  };
}
function barCaption(b) {
  if (b.id === 'alcance' && / m$/.test(b.num)) return 'cai aos ' + b.num;
  if (b.id === 'mobilidade') return b.fill >= 60 ? 'anda mais' : b.fill >= 40 ? 'passo firme' : 'anda menos';
  if (b.id === 'controle') return 'recuo ' + b.num;
  return b.num;
}
function sheetSpec(hint) {
  return { rows: classRows(), thumbs: weaponThumbs, gun: gunView(classes[classIndex]), hint, onPick: (i) => armClass(i) };
}
async function equipWeaponSkin(i, id) {
  if (id === equippedWeaponSkin(i, getAccount())) return { ok: true };
  const channel = skinChannel(i);
  if (!channel || (id && !ownedWeaponSkins(i, getItems()).some((item) => item.id === id))) return { error: 'Essa skin não está na sua mochila.' };
  const result = await (channel === 'knife' ? equipKnife(id) : channel === 'sniper' ? equipSniper(id) : equipGun(channel, id));
  if (!result.error) {
    const event = channel === 'knife' ? 'docao-knife-pick' : channel === 'sniper' ? 'docao-sniper-pick' : 'docao-gun-pick';
    document.dispatchEvent(new CustomEvent(event, { detail: channel === 'knife' || channel === 'sniper' ? id : { key: channel, id } }));
  }
  return result;
}
function paintDeathSkins() {
  const gun = $('classGun');
  if (!gun) return;
  const old = gun.querySelector('.gs-skins');
  if (old) old.remove();
  const pack = classes[classIndex] ? classLoad(classes[classIndex], activeWeapons()) : null;
  if (!pack) return;
  const rows = [
    ['Primária', pack.primary],
    ['Secundária', pack.secondary],
    ['Corpo a corpo', pack.melee],
  ].map(([label, weapon]) => (skinChannel(weapon) ? { label, weapon, items: ownedWeaponSkins(weapon, getItems()), equipped: equippedWeaponSkin(weapon, getAccount()) } : null)).filter(Boolean);
  if (!rows.length) return;
  const box = document.createElement('div');
  box.className = 'gs-skins';
  const title = document.createElement('h3');
  title.textContent = 'Skins';
  box.appendChild(title);
  const signed = !!getAccount();
  const note = document.createElement('p');
  note.className = 'gs-skin-note';
  note.textContent = signed ? 'Entra agora. Quem está na sala vê a pintura.' : 'Entre na conta para trocar a skin nesta partida.';
  box.appendChild(note);
  const place = () => {
    const anchor = gun.querySelector('.gs-head');
    if (anchor) anchor.insertAdjacentElement('afterend', box);
    else gun.appendChild(box);
  };
  if (!signed) { place(); return; }
  for (const row of rows) {
    const wrap = document.createElement('div');
    wrap.className = 'gs-skin-row';
    const title = document.createElement('p');
    const w = WEAPONS[row.weapon];
    title.textContent = `${row.label} · ${w.short || w.name}`;
    wrap.appendChild(title);
    const chips = document.createElement('div');
    chips.className = 'gs-skin-chips';
    const add = (id, name) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gs-skin' + (id === row.equipped ? ' on' : '');
      b.textContent = name;
      b.disabled = deathSkinBusy;
      b.setAttribute('aria-pressed', id === row.equipped ? 'true' : 'false');
      b.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); pickDeathSkin(row.weapon, id); };
      chips.appendChild(b);
    };
    add('', 'De fábrica');
    for (const item of row.items) add(item.id, `${item.emoji ? item.emoji + ' ' : ''}${item.name}`);
    wrap.appendChild(chips);
    if (!row.items.length) {
      const empty = document.createElement('p');
      empty.className = 'gs-skin-note';
      empty.textContent = 'Nenhuma pintura na mochila.';
      wrap.appendChild(empty);
    }
    box.appendChild(wrap);
  }
  place();
}
async function pickDeathSkin(weapon, id) {
  if (deathSkinBusy || id === equippedWeaponSkin(weapon, getAccount())) return;
  deathSkinBusy = true;
  paintDeathSkins();
  const result = await equipWeaponSkin(weapon, id);
  deathSkinBusy = false;
  if (result && result.error) flashMsg(result.error);
  paintDeathSkins();
}
function paintPair(listId, gunId, hint) {
  const list = $(listId), gun = $(gunId);
  if (list && gun) {
    fillSheet(list, gun, sheetSpec(hint));
    if (listId === 'deathList') { paintDeathSkins(); gun.classList.remove('is-fresh'); void gun.offsetWidth; gun.classList.add('is-fresh'); }
  }
}
function armChip(i, kind, on, onPick) {
  const w = WEAPONS[i];
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'primchip armchip' + (on ? ' active' : '');
  b.dataset.i = String(i);
  b.dataset.pick = kind;
  b.title = `${w.name}. ${w.desc}`;
  b.setAttribute('aria-label', w.name);
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  const thumb = document.createElement('span');
  thumb.className = 'wthumb';
  thumb.dataset.w = String(i);
  if (weaponThumbs[i]) thumb.style.backgroundImage = `url("${weaponThumbs[i]}")`;
  b.appendChild(thumb);
  const txt = document.createElement('span');
  txt.className = 'wtxt';
  txt.textContent = w.chip || w.short || w.name;
  b.appendChild(txt);
  b.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); onPick(i); };
  return b;
}
function paintTabbedArms(host, which) {
  if (!host) return;
  const cats = CATEGORIES.map((c) => ({ ...c, weapons: pool(c.weapons) })).filter((c) => c.weapons.length);
  host.innerHTML = '';
  if (!cats.length) {
    const empty = document.createElement('p');
    empty.className = 'cls-arms-empty';
    empty.textContent = 'Nenhuma arma liberada nesta sala.';
    host.appendChild(empty);
    return;
  }
  let tab = which === 'death' ? deathArmTab : pauseArmTab;
  if (!cats.some((c) => c.id === tab)) tab = cats[0].id;
  if (which === 'death') deathArmTab = tab; else pauseArmTab = tab;
  const tabs = document.createElement('div');
  tabs.className = 'arm-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Categorias');
  for (const cat of cats) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'arm-tab' + (cat.id === tab ? ' on' : '');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', cat.id === tab ? 'true' : 'false');
    b.textContent = cat.title;
    b.onclick = (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      if (which === 'death') deathArmTab = cat.id; else pauseArmTab = cat.id;
      paintTabbedArms(host, which);
    };
    tabs.appendChild(b);
  }
  host.appendChild(tabs);
  const cat = cats.find((c) => c.id === tab);
  const list = document.createElement('div');
  list.className = 'arm-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', cat.title);
  const pack = classes[classIndex] ? classLoad(classes[classIndex], activeWeapons()) : null;
  const pick = cat.pick === 'secondary' ? setSecondary : cat.pick === 'melee' ? setMelee : setPrimary;
  const cur = !pack ? -1 : cat.pick === 'secondary' ? pack.secondary : cat.pick === 'melee' ? pack.melee : pack.primary;
  for (const i of cat.weapons) list.appendChild(armChip(i, cat.pick, i === cur, pick));
  host.appendChild(list);
}
function paintPauseArms() { paintTabbedArms($('pauseArms'), 'pause'); }
function paintArms() {
  const pack = classes[classIndex] ? classLoad(classes[classIndex], activeWeapons()) : null;
  paintPauseArms();
  paintTabbedArms($('deathArms'), 'death');
  for (const id of ['bLoadArms', 'iLoadArms']) {
    const host = $(id);
    if (!host) continue;
    host.innerHTML = '';
    const title = document.createElement('p');
    title.className = 'cls-arms-title';
    title.textContent = 'Arsenal · qualquer arma';
    host.appendChild(title);
    let n = 0;
    for (const cat of CATEGORIES) {
      const weapons = pool(cat.weapons);
      if (!weapons.length) continue;
      n += weapons.length;
      const box = document.createElement('div');
      box.className = 'wcat';
      const head = document.createElement('div');
      head.className = 'label2';
      head.textContent = cat.title;
      box.appendChild(head);
      const grid = document.createElement('div');
      grid.className = 'wgrid';
      const pick = cat.pick === 'secondary' ? setSecondary : cat.pick === 'melee' ? setMelee : setPrimary;
      const cur = !pack ? -1 : cat.pick === 'secondary' ? pack.secondary : cat.pick === 'melee' ? pack.melee : pack.primary;
      for (const i of weapons) grid.appendChild(armChip(i, cat.pick, i === cur, pick));
      box.appendChild(grid);
      host.appendChild(box);
    }
    if (!n) {
      const empty = document.createElement('p');
      empty.className = 'cls-arms-empty';
      empty.textContent = 'Nenhuma arma liberada nesta sala.';
      host.appendChild(empty);
    }
  }
}
function paintClassSurfaces() {
  if (arsenalUi) arsenalUi.render();
  paintPair('deathList', 'classGun', DEATH_HINT);
  paintPair('pauseGuns', 'pauseGun', '1–5 escolhe a classe. O arsenal grava a arma nela e vale na próxima vida.');
  paintPair('bLoadList', 'bLoadGun', LIVE_HINT);
  paintPair('iLoadList', 'iLoadGun', LIVE_HINT);
  paintArms();
  const chips = $('lobbyClasses');
  if (chips) fillChips(chips, { rows: classRows(), thumbs: weaponThumbs, onPick: (i) => armClass(i) });
  if (benchOn) paintBench();
}
function buildDeathPrimaries() { paintClassSurfaces(); }
function opticLook(row, idx, slot) {
  const key = WEAPONS[idx] && WEAPONS[idx].key;
  const has = !!(row && row.kits && key && Object.prototype.hasOwnProperty.call(row.kits, key));
  const k = has ? clampKit(idx, row.kits[key]) : defaultKit(idx);
  return (k && k[slot]) || '';
}
function benchIsOpen() { return benchOn; }
function openBench(idx) {
  const w = WEAPONS[idx];
  if (!w || !familyOf(idx)) { tone('square', 140, 80, 0.08, 0.05); return; }
  const slots = slotsOf(idx);
  if (!benchOn || benchWeapon !== idx || !slots.some((s) => s.id === benchSlot)) benchSlot = (slots[0] || {}).id || 'optic';
  benchOn = true; benchWeapon = idx;
  const fac = classLoad(classes[classIndex], activeWeapons());
  benchLook = (fac.kits[w.key] || {})[benchSlot] || '';
  const bench = $('bench'); if (bench) bench.hidden = false;
  const name = $('benchName'); if (name) name.value = classes[classIndex].name;
  const pick = document.querySelector('#menu-arsenal .primpick'); if (pick) pick.classList.add('hidden');
  const temper = $('temperBtn'); if (temper) temper.classList.add('hidden');
  paintBench();
}
function closeBench() {
  if (!benchOn) return;
  benchOn = false;
  const bench = $('bench'); if (bench) bench.hidden = true;
  const pick = document.querySelector('#menu-arsenal .primpick'); if (pick) pick.classList.remove('hidden');
  const temper = $('temperBtn'); if (temper) temper.classList.remove('hidden');
  buildPrimaryPickers();
}
function paintBench() {
  const w = WEAPONS[benchWeapon];
  const body = $('benchBody');
  if (!w || !body) return;
  const pack = classLoad(classes[classIndex], activeWeapons());
  const equipped = { ...(pack.kits[w.key] || {}) };
  const lookKit = { ...equipped, [benchSlot]: benchLook };
  const slots = slotsOf(benchWeapon);
  const pieces = piecesOf(benchWeapon, benchSlot);
  const guns = [];
  for (let i = 0; i < WEAPONS.length; i++) if (familyOf(i) === familyOf(benchWeapon)) guns.push(i);
  const chipHost = $('benchChips');
  if (chipHost) fillChips(chipHost, {
    rows: classRows(),
    onPick: (i) => {
      const row = classes[clampClassIndex(i)];
      benchLook = opticLook(row, benchWeapon, benchSlot);
      armClass(i);
    },
  });
  fillBench(body, {
    thumbs: weaponThumbs,
    family: { rajada: 'Rajada', escopeta: 'Escopeta', precisao: 'Precisão' }[familyOf(benchWeapon)] || '',
    weapons: pool(guns).map((i) => ({ i, name: WEAPONS[i].short || WEAPONS[i].name, on: i === benchWeapon })),
    slots: slots.map((s) => ({ ...s, on: s.id === benchSlot })),
    slotLabel: (slots.find((s) => s.id === benchSlot) || {}).label || '',
    pieces: pieces.map((p) => ({ ...p, look: p.id === benchLook, stamped: p.id === (equipped[benchSlot] || '') })),
    rows: compare(resolveWeapon(benchWeapon, equipped), resolveWeapon(benchWeapon, lookKit)),
    blurb: pieceBlurb(benchWeapon, benchSlot, benchLook),
    same: (equipped[benchSlot] || '') === benchLook,
    onWeapon: (i) => openBench(i),
    onSlot: (id) => { benchSlot = id; benchLook = equipped[id] || ''; paintBench(); },
    onLook: (id) => { benchLook = id; paintBench(); },
    onStamp: () => stampBench(),
  });
  const name = $('benchName');
  if (name && document.activeElement !== name) name.value = classes[classIndex].name;
}
function stampBench() {
  const w = WEAPONS[benchWeapon];
  if (!w) return;
  const c = classes[classIndex];
  c.kits[w.key] = clampKit(benchWeapon, { ...(c.kits[w.key] || {}), [benchSlot]: benchLook });
  if (kitIsDefault(benchWeapon, c.kits[w.key])) delete c.kits[w.key];
  saveClasses(); mirrorLegacy();
  tone('square', 620, 480, 0.05, 0.08);
  const live = $('benchLive');
  const piece = pieceInfo(benchWeapon, benchSlot, benchLook);
  if (live) live.textContent = (piece ? piece.name : 'Peça') + ' carimbada na ' + (w.short || w.name) + '.';
  paintClassSurfaces();
}
function benchKey(e) {
  if (!benchOn) return false;
  if (state !== 'menu') { closeBench(); return false; } // a bancada é do menu: aberta e esquecida (FECHAR CAIXA não fechava) ela comia W/S/setas/1-5 a partida inteira

  const slots = slotsOf(benchWeapon);
  const pieces = piecesOf(benchWeapon, benchSlot);
  if (!slots.length || !pieces.length) { if (e.code === 'Escape') { closeBench(); return true; } return false; }
  const si = Math.max(0, slots.findIndex((s) => s.id === benchSlot));
  const pi = Math.max(0, pieces.findIndex((p) => p.id === benchLook));
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
    benchSlot = slots[(si + (e.code === 'ArrowRight' ? 1 : -1) + slots.length) % slots.length].id;
    const equipped = classLoad(classes[classIndex], activeWeapons()).kits[WEAPONS[benchWeapon].key] || {};
    benchLook = equipped[benchSlot] || '';
    paintBench();
    return true;
  }
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'KeyW' || e.code === 'KeyS') {
    benchLook = pieces[(pi + ((e.code === 'ArrowDown' || e.code === 'KeyS') ? 1 : -1) + pieces.length) % pieces.length].id;
    paintBench();
    return true;
  }
  if (e.code === 'Enter') { stampBench(); return true; }
  if (e.code === 'Escape') { closeBench(); return true; }
  if (/^Digit[1-5]$/.test(e.code)) {
    const i = Number(e.code.slice(5)) - 1;
    const row = classes[clampClassIndex(i)];
    benchLook = opticLook(row, benchWeapon, benchSlot);
    armClass(i);
    return true;
  }
  return false;
}
let deathGunsTimer = 0;
function toggleDeathGuns(force) { // B na kill cam: abre e fecha a mesma ficha da pausa, por cima de quem matou.
  if (state !== 'playing' || !player || player.alive || x1Mode() || armsMode()) return;
  if (!(deathCamState.on && deathCamState.killer)) return;
  const next = force == null ? !killcamGuns : !!force;
  const dp = $('deathpick');
  if (deathGunsTimer) { clearTimeout(deathGunsTimer); deathGunsTimer = 0; }
  if (!next && killcamGuns && dp && !reducedAnims()) {
    dp.classList.add('is-closing');
    deathGunsTimer = setTimeout(() => {
      deathGunsTimer = 0;
      killcamGuns = false;
      if (dp) dp.classList.remove('is-closing');
      if (deathCamState.on && deathCamState.killer) document.body.classList.add('killcam');
    }, 170);
    return;
  }
  killcamGuns = next;
  if (dp) dp.classList.remove('is-closing');
  if (next) {
    deathUnlock = true;
    document.body.classList.remove('killcam');
    if (dp) dp.classList.add('guns-on');
    if (document.pointerLockElement) document.exitPointerLock();
  } else if (deathCamState.on && deathCamState.killer) document.body.classList.add('killcam');
}
function killcamGunKey(e) { // B é o arsenal (Invasão e Bomba). Morto, na kill cam, abre e fecha a ficha.
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (state !== 'playing' || !player || player.alive || x1Mode() || armsMode() || gfLive() || compOn()) return false;
  if (!(deathCamState.on && deathCamState.killer)) return false;
  if (e.code === 'KeyB') { toggleDeathGuns(); return true; }
  if (e.code === 'Escape' && (killcamGuns || ( $('deathpick') && $('deathpick').classList.contains('is-closing')))) { toggleDeathGuns(false); return true; }
  return false;
}
function classMenuOn() {
  if (armsMode()) return false;
  if (bombPick || invPick || pauseClassOpen()) return true;
  if (player && !player.alive && $('deathpick') && !$('deathpick').classList.contains('hidden')) return true;
  return false;
}
function classMenuKey(e) {
  if (e.code === 'Escape') {
    if (pauseClassOpen()) { closePauseClass(); return true; }
    if ($('pause') && $('pause').classList.contains('loadout-on')) { showPauseLoadout(false); return true; }
    if (bombPick) { closeBombPick(); return true; }
    if (compBuy) { closeCompBuy(); return true; }
    if (invPick) { invClosePick(); return true; }
  }
  if (!classMenuOn()) return false;
  const n = classes.length;
  if (/^Digit[1-5]$/.test(e.code)) { armClass(Number(e.code.slice(5)) - 1); return true; }
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'KeyW' || e.code === 'KeyS' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'KeyD') {
    const dir = (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'ArrowRight' || e.code === 'KeyD') ? 1 : -1;
    armClass((classIndex + dir + n) % n);
    return true;
  }
  if (e.code === 'KeyU') { armClass(spawnedClass); return true; }
  if (e.code === 'Enter' && player && !player.alive) {
    const btn = $('respawnBtn');
    if (btn && document.activeElement !== btn) { btn.focus(); return true; }
  }
  return false;
}
if ($('temperBtn')) $('temperBtn').onclick = () => openBench(arsenalFocus >= 0 ? arsenalFocus : selectedPrimary);
if ($('benchBack')) $('benchBack').onclick = () => closeBench();
if ($('benchName')) $('benchName').addEventListener('input', () => {
  const v = $('benchName').value.replace(/[<>]/g, '').slice(0, 16);
  classes[classIndex].name = v.trim() ? v : ('Classe ' + (classIndex + 1));
  saveClasses();
  const chipHost = $('benchChips');
  if (chipHost) fillChips(chipHost, { rows: classRows(), onPick: (i) => { const row = classes[clampClassIndex(i)]; benchLook = opticLook(row, benchWeapon, benchSlot); armClass(i); } });
});
const DOCK_SLOTS = [
  ['primary', 'Primária', PRIMARIES, () => selectedPrimary, (v) => setPrimary(v)],
  ['secondary', 'Secundária', SECONDARIES, () => selectedSecondary, (v) => setSecondary(v)],
  ['melee', 'Corpo a corpo', MELEES, () => selectedMelee, (v) => setMelee(v)],
];
function paintLoadoutDock() {
  const root = $('loadoutDock'); if (!root) return;
  if (!root.querySelector('.gun-card')) {
    for (const [slot, , list, get, set] of DOCK_SLOTS) {
      const card = document.createElement('div'); card.className = 'gun-card'; card.dataset.slot = slot;
      card.innerHTML = '<button type="button" class="gun-step" data-dir="-1" aria-label="Arma anterior">‹</button><button type="button" class="gun-face"><span class="wthumb" data-w="0"></span><b></b><small></small></button><button type="button" class="gun-step" data-dir="1" aria-label="Próxima arma">›</button>';
      card.querySelector('.gun-face').onclick = () => setSpawnHand(slot);
      card.querySelectorAll('.gun-step').forEach((b) => b.onclick = () => {
        const L = list, cur = get(), at = L.indexOf(cur);
        const n = L[(Math.max(0, at) + (b.dataset.dir === '1' ? 1 : L.length - 1)) % L.length];
        set(n);
      });
      root.appendChild(card);
    }
  }
  for (const [slot, label, , get] of DOCK_SLOTS) {
    const card = root.querySelector(`[data-slot="${slot}"]`), i = get(), w = WEAPONS[i];
    const thumb = card.querySelector('.wthumb'); thumb.dataset.w = String(i);
    thumb.style.backgroundImage = weaponThumbs[i] ? `url("${weaponThumbs[i]}")` : '';
    card.querySelector('b').textContent = (w && w.name) || '';
    const hand = spawnHold === slot; card.classList.toggle('in-hand', hand);
    card.querySelector('small').textContent = hand ? `${label} · na mão` : label;
    card.querySelector('.gun-face').setAttribute('aria-label', hand ? `${label}, ${w ? w.name : ''}. Já nasce com ela na mão` : `Nascer com ${label}`);
  }
}
// Lobby online: as mesmas três armas da classe, em miniatura, no lugar dos selects.
function paintLobbyLoadout() {
  const row = $('lobbyLoadoutRow'); if (!row) return;
  row.classList.add('lobby-guns');
  if (!row.querySelector('.lobby-gun')) {
    row.innerHTML = '';
    for (const [slot, label, list, get, set] of DOCK_SLOTS) {
      const card = document.createElement('div');
      card.className = 'lobby-gun';
      card.dataset.slot = slot;
      card.innerHTML = '<button type="button" class="gun-step" data-dir="-1" aria-label="Arma anterior">‹</button><button type="button" class="lobby-gun-face"><span class="wthumb" data-w="0"></span><b></b><small></small></button><button type="button" class="gun-step" data-dir="1" aria-label="Próxima arma">›</button>';
      card.querySelector('.lobby-gun-face').onclick = () => setSpawnHand(slot);
      card.querySelectorAll('.gun-step').forEach((b) => {
        b.onclick = () => {
          const L = pool(list); if (!L.length) return;
          const cur = get(), at = L.indexOf(cur);
          const n = L[(Math.max(0, at) + (b.dataset.dir === '1' ? 1 : L.length - 1)) % L.length];
          set(n);
        };
      });
      row.appendChild(card);
    }
  }
  for (const [slot, label, , get] of DOCK_SLOTS) {
    const card = row.querySelector(`[data-slot="${slot}"]`); if (!card) continue;
    const i = get(), w = WEAPONS[i];
    const thumb = card.querySelector('.wthumb'); thumb.dataset.w = String(i);
    thumb.style.backgroundImage = weaponThumbs[i] ? `url("${weaponThumbs[i]}")` : '';
    card.querySelector('b').textContent = (w && (w.short || w.name)) || '';
    const hand = spawnHold === slot; card.classList.toggle('in-hand', hand);
    card.querySelector('small').textContent = hand ? `${label} · na mão` : label;
    card.querySelector('.lobby-gun-face').setAttribute('aria-label', hand ? `${label}, ${w ? w.name : ''}. Já nasce com ela na mão` : `Nascer com ${label}`);
  }
  let note = row.parentElement.querySelector('.loadout-note');
  if (!note) { note = document.createElement('div'); note.className = 'sub loadout-note'; row.insertAdjacentElement('afterend', note); }
  const txt = loadoutNote(); if (note.textContent !== txt) note.textContent = txt;
}
function syncLoadoutUi() { paintLoadoutDock(); paintLobbyLoadout(); buildDeathPrimaries(); buildDeathSec(); buildDeathMelee(); }
function refreshMenuMode() {
  if ($('modeSel').value === 'survival') { $('modeSel').value = INV.mode; if ($('survSel')) $('survSel').value = 'survival'; }
  const v = [HIDE.mode, 'dom', ARMS_RACE.mode, 'bomb', COMP.mode, 'explore', TRAIN.mode, PIT.mode, INV.mode, HISTORIA.mode, X1.mode, GF_MODE, BR.mode].includes($('modeSel').value) ? $('modeSel').value : 'dm';
  const inv = v === INV.mode;
  const story = isHistoria(v);
  const surv = inv && isSurvival($('survSel') && $('survSel').value);
  const comp = v === COMP.mode;
  $('menuTrain').classList.toggle('hidden', v !== TRAIN.mode);
  $('pitDetails').classList.toggle('hidden', v !== PIT.mode);
  if ($('menuPit')) { $('menuPit').classList.toggle('hidden', v !== PIT.mode); if (v === PIT.mode) paintPitMenu(pitMapId()); }
  $('menuTeam').classList.toggle('hidden', v !== 'dom' && !isArmsRace(v) && v !== 'bomb' && v !== COMP.mode && v !== HIDE.mode && v !== GF_MODE);
  const box = (id) => { const el = $(id); return el ? el.closest('label') : null; };
  if (box('botCount')) box('botCount').classList.toggle('hidden', v === 'explore' || v === TRAIN.mode || v === PIT.mode || inv || story || v === X1.mode || comp);
  if (box('timeSel')) box('timeSel').classList.toggle('hidden', v === 'explore' || v === TRAIN.mode || v === PIT.mode || inv || story || isArmsRace(v) || v === HIDE.mode || comp);
  if ($('compSideLabel')) $('compSideLabel').classList.toggle('hidden', !comp);
  syncGfPick();
  const showDiff = v !== 'explore' && v !== TRAIN.mode && v !== PIT.mode;
  $('botDiffLabel').classList.toggle('hidden', !showDiff);
  $('botDiffNote').classList.toggle('hidden', !showDiff);
  if ($('survLabel')) {
    $('survLabel').classList.toggle('hidden', !inv);
    if (inv) {
      const el = $('survLabel');
      const box = el.getBoundingClientRect();
      const scroller = el.closest('.menu-content');
      const view = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      if (box.height && (box.bottom > view.bottom - 4 || box.top < view.top + 4)) el.scrollIntoView({ block: 'nearest' });
    }
  }
  if ($('survNote')) $('survNote').classList.toggle('hidden', !inv);
  if (showDiff) paintDiffNote();
  if (inv) paintSurvNote();
  const brMenu = isBR(v);
  const playTitle = brMenu ? 'BATTLE ROYALE' : story ? 'HISTÓRIA' : inv ? 'SOBREVIVER' : v === 'explore' ? 'EXPLORAR' : v === TRAIN.mode ? 'TREINAR' : v === PIT.mode ? 'PISTOLEIRO' : v === X1.mode ? 'X1' : '<img class="menu-lettering" src="./assets/menu/lettering-jogar.webp" alt="Jogar">';
  const playHint = brMenu ? `ILHA PURURUCA · ${brSquadPick() === 2 ? 'DUO' : 'SOLO'} · ATÉ ${BR.MAX} · COM BOTS` : story ? 'HOTMILK · NORMAL · ZUMBIS' : surv ? 'PAPADA EM TODOS OS MAPAS' : inv ? 'CLÁSSICA · 20 WAVES' : v === 'explore' ? 'SEM BOTS · SEM PRESSA' : v === TRAIN.mode ? 'ESTANDE · SEM LIMITE' : v === PIT.mode ? 'CIRCUITO · CONTRA O RELÓGIO' : v === X1.mode ? 'DUELO · PRIMEIRO A 10' : comp ? 'BOTIJÃO · ECONOMIA · PRIMEIRO A 13' : v === GF_MODE ? (GF_LIVE ? 'ROUNDS · PRIMEIRO A 6' : 'EM BREVE · CAI NO MATA-MATA') : 'SOLO · CONTRA BOTS';
  $('playBtn').innerHTML = `<span class="play-title">${playTitle}</span><small>${playHint}</small>`;
  $('menuRules').textContent = story ? MENU_RULES.historia : inv ? (surv ? 'Survival · a Papada fica em todos os mapas. A loja completa e as portas continuam na HOTMILK à Noite. Com dois ou mais jogadores, a partir da wave 5, pode nascer um Shapeshifter.' : 'Invasão clássica · 20 waves, poderes e a Névoa Assombrada. Algumas waves vêm com tema. Da wave 10 em diante, 1% da horda pode ser o Docão Mutação Macabra. Com dois ou mais jogadores, a partir da wave 5, um Shapeshifter (só um) pode nascer fora da visão, copia alguém e suga a alma de quem chega perto. Nas últimas entram zumbis ferozes. Sem vidas, a cruz fica no chão: segure E para desenterrar.') : MENU_RULES[v];
  $('menuRulesPreview').textContent = $('menuRules').textContent.split('\n')[0];
  const details = $('menuDetails'), detailsMode = `${v}:${surv}`;
  if (details.dataset.mode !== detailsMode) { details.open = false; details.dataset.mode = detailsMode; }
  teamButtons($('menuTeamBtns'), menuTeam, (t) => { menuTeam = t; refreshMenuMode(); });
  syncLoadoutUi();
}
function paintDiffNote() {
  const meta = botDiffMeta($('botDiff').value);
  const inv = $('modeSel').value === INV.mode || isHistoria($('modeSel').value);
  $('botDiffNote').textContent = inv
    ? `${meta.label} · ${meta.tier}: a horda muda o cuspe, o cerco e a reação. A vida das waves continua igual. ${meta.hint}`
    : `${meta.label} · ${meta.tier}: ${meta.hint}`;
}
function saveBotDiff(id) {
  botDiff = normBotDiff(id);
  try { localStorage.setItem('docao.botDiff', botDiff); } catch (e) { /* sem storage */ }
  for (const el of [$('botDiff'), $('roomDiff')]) if (el && el.value !== botDiff) el.value = botDiff;
  if ($('botDiffNote') && !$('botDiffNote').classList.contains('hidden')) paintDiffNote();
}
function paintSurvNote() {
  const el = $('survNote'); if (!el) return;
  const surv = isSurvival($('survSel').value);
  el.textContent = surv
    ? 'Survival: a Papada aparece em todos os mapas. Nasce de pistola e faca. Na HOTMILK à Noite, F também usa a barraca e a parede, e E compra a porta.'
    : 'Invasão clássica: 20 waves, 2 vidas, poderes no chão (G usa, X troca) e a Névoa Assombrada fecha o mapa. Algumas waves vêm com tema. Da wave 10 em diante, 1% dos zumbis pode nascer Docão Mutação Macabra, com o poder de dois tipos. Com dois ou mais jogadores, a partir da wave 5, um único Docão Shapeshifter pode nascer escondido, fora da visão, copiando a pele e a arma de alguém: se você chega perto, ele suga a alma e você vira zumbi sem poder atirar, até pegar vida, ser curado ou esse Shapeshifter morrer. Da wave 13 em diante entram zumbis ferozes. Sem vidas, a cruz fica no chão e um aliado segura E por 5 s para desenterrar. Os mapas da Invasão continuam valendo, inclusive o Rodízio.';
}
$('survSel').onchange = () => { try { localStorage.setItem('docao.surv', $('survSel').value); } catch (e) { /* */ } refreshMenuMode(); syncMapForMode(); };
try { const s = localStorage.getItem('docao.surv'); if (s === 'survival' || s === 'padrao') $('survSel').value = s; } catch (e) { /* */ }
$('botDiff').onchange = () => saveBotDiff($('botDiff').value);
$('roomDiff').onchange = () => saveBotDiff($('roomDiff').value);
try { const d = localStorage.getItem('docao.botDiff'); if (d) saveBotDiff(d); } catch (e) { /* */ }
$('modeSel').onchange = () => { try { localStorage.setItem('docao.mode', $('modeSel').value); } catch (e) { /* */ } refreshMenuMode(); syncMapForMode(); };
const pitMapsEl = $('pitMaps');
if (pitMapsEl) pitMapsEl.onclick = (e) => {
  const b = e.target.closest('button[data-pit-map]');
  if (!b) return;
  setPitMap(b.dataset.pitMap);
};
try { const m = localStorage.getItem('docao.mode'); if (m === 'survival') { $('modeSel').value = INV.mode; $('survSel').value = 'survival'; } else if (m !== COMP.mode && (isHide(m) || m === 'dom' || isArmsRace(m) || m === 'dm' || m === 'explore' || m === TRAIN.mode || m === PIT.mode || m === INV.mode || isHistoria(m) || m === 'bomb' || m === X1.mode || m === GF_MODE || isBR(m))) $('modeSel').value = m; } catch (e) { /* */ }
try { const f = localStorage.getItem('docao.gfFormat'); if (f) applyGfFormat(f); } catch (e) { /* */ }
for (const id of ['gfSide', 'roomGf', 'lobbyGf']) { const el = $(id); if (el) el.onchange = () => { applyGfFormat(el.value); const n = normFormat(el.value); if ($('roomMode') && $('roomMode').value === GF_MODE && $('roomMax')) $('roomMax').value = String(n * 2); if ($('roomMap') && $('roomMode') && $('roomMode').value === GF_MODE) fillMapSelect($('roomMap'), $('roomMap').value, GF_MODE); if ($('lobbyGf') && id === 'lobbyGf') sendCfg(); if (id === 'gfSide' && $('modeSel') && $('modeSel').value === GF_MODE) refreshMapUI(); }; }
if (invMenu() || historiaMenu() || bombMenu() || compMenu() || x1Menu() || pitMenu() || $('modeSel').value === 'explore') syncMapForMode();
$('timeSel').onchange = () => { try { localStorage.setItem('docao.time', $('timeSel').value); } catch (e) { /* */ } };
try { $('timeSel').value = String(normTime(localStorage.getItem('docao.time'))); } catch (e) { /* */ }
let modeBeforeComp = 'dm';
function leaveCompTab() {
  document.body.classList.remove('comp-menu');
  if ($('modeComp')) $('modeComp').classList.remove('on');
  if ($('compPanel')) $('compPanel').hidden = true;
  if ($('modeSel').value === COMP.mode) {
    $('modeSel').value = modeBeforeComp && modeBeforeComp !== COMP.mode ? modeBeforeComp : 'dm';
    try { localStorage.setItem('docao.mode', $('modeSel').value); } catch (e) { /* */ }
    refreshMenuMode(); syncMapForMode();
  }
}
function showCompTab() {
  document.body.classList.add('comp-menu');
  document.body.classList.remove('truco-menu', 'uno-menu');
  $('modeComp').classList.add('on');
  for (const id of ['modeShoot', 'modeTruco', 'modeUno']) if ($(id)) $(id).classList.remove('on');
  if ($('trucoPanel')) $('trucoPanel').hidden = true;
  if ($('unoPanel')) $('unoPanel').hidden = true;
  $('compPanel').hidden = false;
  if ($('modeSel').value !== COMP.mode) modeBeforeComp = $('modeSel').value || 'dm';
  $('modeSel').value = COMP.mode;
  try { localStorage.setItem('docao.mode', COMP.mode); } catch (e) { /* */ }
  refreshMenuMode(); syncMapForMode();
}
function paintCompSetup(lobbyMode) {
  const room = $('roomMode') && $('roomMode').value === COMP.mode;
  const lobby = (lobbyMode || ($('lobbyMode') && $('lobbyMode').value)) === COMP.mode;
  if ($('paneCreate')) $('paneCreate').classList.toggle('comp-setup', !!room);
  if ($('hostCtl')) $('hostCtl').classList.toggle('comp-setup', !!lobby);
  if ($('lobbyLoadout')) $('lobbyLoadout').classList.toggle('hidden', !!lobby);
}
$('modeComp').addEventListener('click', showCompTab);
$('modeShoot').addEventListener('click', leaveCompTab);
$('modeTruco').addEventListener('click', leaveCompTab);
$('modeUno').addEventListener('click', leaveCompTab);
mountGunfightHud();
refreshMenuMode();
try { if (localStorage.getItem('docao.mode') === COMP.mode) showCompTab(); } catch (e) { /* */ }
// tela de morte: primária e secundária clicáveis; solta o mouse ao morrer e trava de novo ao voltar
let deathUnlock = false;
function buildDeathSec() {
  const d = $('deathSec'); if (!d) return; d.innerHTML = '';
  for (const i of pool(SECONDARIES)) {
    const b = primChip(i, '', (picked) => { selectedSecondary = picked; try { localStorage.setItem('docao.secondary', String(picked)); } catch (e) { /* */ } if (player) player.nextSecondary = picked; setSpawnHand('secondary'); sendLoadout(); markPick('secondary', picked); buildDeathSec(); }, 'secondary');
    b.classList.toggle('active', i === selectedSecondary);
    b.querySelector('small').textContent = i === selectedSecondary && spawnHold === 'secondary' ? 'Renasce com ela na mão ✓' : 'Clique pra levar essa';
    d.appendChild(b);
  }
}
function buildDeathMelee() {
  const d = $('deathMelee'); if (!d) return; d.innerHTML = '';
  for (const i of pool(MELEES)) {
    const b = primChip(i, i === KNIFE ? 'V' : '', setMelee, 'melee');
    b.classList.toggle('active', i === selectedMelee);
    d.appendChild(b);
  }
}
// botão RENASCER: só libera depois de RESPAWN_TIME; online pede ao servidor ({t:'rs'}), que é quem decide
let rsSent = false;
const invMeOut = () => { const v = invMode() && invView(); const s = v && v.lives.get(online ? online.myId : player && player.id); return !!(s && s.out); };
const respawnReady = (p) => !!p && !p.alive && Number.isFinite(p.respawnAt) && gameTime >= p.respawnAt && !invMeOut() && !gfLive() && !brOn();
function deathLine(p) {
  if (!p) return '';
  if (p.killW === W_BOMB) return 'Você explodiu com o botijão';
  const who = whoHtml(p);
  if (isKnife(p.killW)) return who ? `Você foi moggado por ${who}${p.killBack ? ' pelas costas' : ''}` : 'Você se moggou';
  if (p.killW === TAMPA) return who ? `Você foi amassado na tampa por ${who}` : 'Você se amassou na tampa';
  if (p.killW === EGG_W) return who ? `Você foi omeletado por ${who}` : 'Você se omeletou';
  return who ? `Você foi pururucado por ${who}` : 'Você se pururucou';
}
function updateRespawnBtn(p) {
  const b = $('respawnBtn'), ok = respawnReady(p) && !rsSent;
  const left = Number.isFinite(p.respawnAt) ? Math.max(0, p.respawnAt - gameTime) : respawnDelay();
  const secs = left.toFixed(1).replace('.', ',');
  let txt = 'Aguarde…';
  let sub = 'Espaço';
  if (armsMode()) { txt = rsSent ? 'Nascendo…' : ok ? 'Renascer' : `Renascer em ${secs}s`; sub = 'Espaço'; }
  else if (invMeOut()) { txt = 'Sem vidas'; sub = 'A cruz ficou no chão · ou a Ressurreição'; }
  else if (rsSent) txt = 'Nascendo…';
  else if (ok) txt = 'Nasce';
  else if (Number.isFinite(p.respawnAt)) txt = `Nascer em ${secs}s`;
  const main = b && b.querySelector('b'), small = b && b.querySelector('small');
  if (b) { if (b.disabled === ok) b.disabled = !ok; b.classList.toggle('ready', ok); }
  if (main) { if (main.textContent !== txt) main.textContent = txt; }
  else if (b && b.textContent !== txt) b.textContent = txt;
  if (small && small.textContent !== sub) small.textContent = sub;
  const fill = $('respawnFill');
  if (fill) {
    const pct = !Number.isFinite(p.respawnAt) ? 0 : ok || rsSent ? 100 : (1 - left / Math.max(0.05, respawnDelay())) * 100;
    const w = Math.max(0, Math.min(100, pct)).toFixed(1) + '%';
    if (fill.style.width !== w) fill.style.width = w;
  }
}
// ---------- Battle Royale (DOC-17) ----------
// Solo: o servidor é a autoridade (zona, Gulag, armas), então "Jogar" cria uma sala só sua cheia de bots e começa sozinho.
async function startBRSolo() {
  if (startBRSolo.busy) return; startBRSolo.busy = true; commitMenuSkin(); initAudio();
  try {
    const code = await createRoom({ map: BR.MAP, max: BR.MAX, fillBots: true, botDiff, mode: BR.mode, time: 10, squad: brSquadPick() });
    joinRoom(code); if (online) online.autoStart = true;
    $('lobbyStatus').textContent = brSquadPick() === 2 ? `${BR.NAMES.mode} duo: você e um bot de dupla, chamando os bots…` : `${BR.NAMES.mode} solo: chamando os bots…`;
  } catch (e) { flashMsg(`Não deu pra abrir o ${BR.NAMES.mode}: ${e.message || 'servidor fora do ar'}`); $('menu').classList.remove('hidden'); }
  startBRSolo.busy = false;
}
function brJumpReq() { if (!brView || brView.jumpSent) return; brView.jumpSent = true; netEv(['brj']); }
function brThrowReq() {
  if (!brView || brView.st(online.myId) !== 'gq') return;
  const now = performance.now(); if (now - (brThrowReq.at || 0) < BR.GULAG.rockCd * 1000) return; brThrowReq.at = now;
  const d = new V3(); camera.getWorldDirection(d); netEv(['brr', [d.x, d.y + 0.25, d.z]]);
}
// avião, queda/paraquedas e arquibancada do Gulag. Devolve true quando cuidou do quadro (o resto do updatePlayer não roda).
function brControl(p, dt, jumpPressed) {
  if (!brView || !brView.active) return false;
  const st = brView.st(online.myId);
  if (st === 'plane' && p.alive) {
    const q = brView.planePos(gameTime); if (!q) return false;
    p.pos.set(q.x, q.y, q.z); p.vel.set(0, 0, 0); p.onGround = false;
    if (jumpPressed) brJumpReq();
    const back = 14, up = 6, cy = Math.cos(p.pitch);
    camera.position.set(q.x + Math.sin(p.yaw) * back * cy, q.y + up - Math.sin(p.pitch) * back * 0.5, q.z + Math.cos(p.yaw) * back * cy);
    camera.lookAt(q.x, q.y + 1.5, q.z);
    return true;
  }
  if (st === 'air' && p.alive && !p.onGround) {
    const alt = p.pos.y - PHYS.groundAt(p.pos.x, p.pos.z, p.pos.y + 0.2);
    // paraquedas abre e fecha com ESPAÇO (ou o botão PULA do celular): fechado = queda livre rápida, aberto = descida lenta.
    // O estado é do cliente (a queda também é simulada aqui) e vai pro servidor só pra mostrar a lona pros outros.
    let chute = !!brView.chuteLocal;
    const want = jumpPressed || brView.chuteWant; brView.chuteWant = false;
    const low = autoChute(alt);
    let next = chute;
    if (want && !low) next = !chute; // perto do chão não dá pra fechar
    if (low) next = true; // abre sozinho perto do chão
    if (next !== chute) {
      sfx.toss(next ? 0.5 : 0.3);
      chute = next; brView.chuteLocal = next; brView.chuteSent = next; netEv(['brc', next ? 1 : 0]);
    }
    brView.chuteLocal = chute;
    const fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - padMove.y, side = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + padMove.x;
    const hs = (chute ? BR.FALL.horizChute : BR.FALL.horizFree) * SPEED, len = Math.hypot(fwd, side) || 1;
    const sx = -Math.sin(p.yaw), sz = -Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
    if (brPowers && brPowers.zipping(p)) { /* Teia: o puxão do grapple manda no ar */ } else {
    p.vel.x = ((sx * fwd + rx * side) / Math.max(1, len)) * hs; p.vel.z = ((sz * fwd + rz * side) / Math.max(1, len)) * hs;
    p.vel.y = airVertical(p.vel.y, alt, chute, dt); }
    p.fly = 1; moveEntity(p, dt); p.fly = 0;
    camera.position.set(p.pos.x, p.pos.y + eyeHeight(p), p.pos.z); camera.rotation.set(p.pitch, p.yaw, 0);
    return true;
  }
  if (!p.alive && (st === 'gq' || st === 'out' || st === 'gf') && gameTime - (p.deathAt || 0) > 2.2) {
    if (st === 'gq') { const s = brView.seat(online.myId); camera.position.set(s.x, s.y + 1.6, s.z); camera.rotation.set(p.pitch, p.yaw, 0); return true; }
    if (brSpectate(dt)) return true; // eliminado: 3ª pessoa num jogador vivo (parceiro primeiro no duo)
    // ninguém vivo pra assistir: câmera alta girando devagar sobre a zona atual
    const z = brView.zone(gameTime); if (!z) return false;
    const a = gameTime * 0.08, r = Math.max(20, z.cur.r * 0.9);
    camera.position.set(z.cur.x + Math.sin(a) * r, 34, z.cur.z + Math.cos(a) * r); camera.lookAt(z.cur.x, 2, z.cur.z);
    return true;
  }
  return false;
}
function brNudge(dir) { brSpec.step += dir < 0 ? -1 : 1; }
// Espectador do BR: igual ao do Gunfight/Competitivo (câmera atrás do alvo, clique/E/Q troca), só com quem está vivo na ilha
function brSpectate(dt) {
  brWatching = false;
  const watch = $('gfWatch');
  const hide = () => { if (watch && !gfLive() && !compWatching) watch.classList.add('hidden'); };
  if (!brOn() || !brView || !player || player.alive || brView.st(online.myId) !== 'out') { brSpec.id = null; hide(); return false; }
  const live = entities.filter((e) => e && e !== player && e.alive && e.pos && !e.zt && (brView.st(e.netId) === 'ground' || brView.st(e.netId) === 'air' || brView.st(e.netId) === 'gf'));
  if (!live.length) { brSpec.id = null; hide(); return false; }
  const mate = brView.duo ? live.filter((e) => brView.sameSquad(e.netId, player.netId)) : [];
  const pool = [...mate, ...live.filter((e) => !mate.includes(e))]; // parceiro primeiro
  let cur = pool.find((e) => e.netId === brSpec.id) || null;
  if (brSpec.step) { const i = pool.indexOf(cur); cur = pool[((i < 0 ? 0 : i) + (brSpec.step < 0 ? -1 : 1) + pool.length * 4) % pool.length]; brSpec.step = 0; }
  if (!cur) cur = pool[0];
  brSpec.id = cur.netId;
  const back = new V3(-Math.sin(cur.yaw || 0), 0, -Math.cos(cur.yaw || 0));
  const cam = cur.pos.clone().addScaledVector(back, 4.5); cam.y += cur.down ? 2 : 3;
  camera.position.lerp(cam, Math.min(1, (dt || 0.016) * 6));
  camera.lookAt(cur.pos.x, cur.pos.y + (cur.down ? 0.5 : 1.4), cur.pos.z);
  const tag = brView.duo && brView.sameSquad(cur.netId, player.netId) ? ' (sua dupla)' : '';
  const line = `👀 Assistindo ${cur.name || 'jogador'}${tag} · ❤ ${Math.max(0, Math.round(cur.hp || 0))} · clique ou E/Q troca (${pool.indexOf(cur) + 1}/${pool.length}) · ESC → Sair pro menu`;
  if (watch) { if (watch.textContent !== line) watch.textContent = line; watch.classList.remove('hidden'); }
  brWatching = true; killcamGuns = false;
  const stamp = $('stamp'); if (stamp) stamp.classList.remove('show');
  const who = $('deathWho'); if (who) { who.textContent = ''; delete who.dataset.line; }
  return true;
}
function brBoardHtml(m) {
  const place = new Map(m.br.places || []);
  const rows = (m.board || []).map((r) => ({ id: r[0], name: r[1], kills: r[2] | 0, place: place.get(r[0]) || 0 })).sort((a, b) => (a.place || 99) - (b.place || 99));
  const tr = rows.map((r) => `<tr class="${r.id === online.myId ? 'me' : ''}"><td>${r.place ? r.place + 'º' : '—'}</td><td>${escapeHtml(r.name || '?')}${r.id === m.br.winner ? ' 🏆' : ''}</td><td>${r.kills}</td></tr>`).join('');
  return `<table class="board brboard"><thead><tr><th>Lugar</th><th>Porco</th><th>Abates</th></tr></thead><tbody>${tr}</tbody></table>`;
}
function requestRespawn() {
  if (gfLive() || brOn()) return false; // Gunfight: sem botão Renascer; o round segue com espectador
  const p = player; if (state !== 'playing' || !respawnReady(p) || rsSent) return false;
  lockPointer(); // primeiro, ainda dentro do gesto (clique em RENASCER ou Espaço/Enter): a mira volta na hora
  if (online) { rsSent = true; online.net.send({ t: 'rs' }); } else respawn(p);
  return true;
}
$('respawnBtn').onclick = (ev) => { ev.stopPropagation(); requestRespawn(); };
if ($('deathArmsBtn')) $('deathArmsBtn').onclick = (ev) => { ev.stopPropagation(); toggleDeathGuns(); };
function onPlayerDeath(opts) { clearHitMarks(); noclipOn = false; paintNoclip(); if (player) { player.flinch = null; player.mgWant = false; player.mgSpin = 0; player.mgFiring = false; player.utilSel = ''; } rsSent = false; resetRewards(true); if (!(opts && opts.keepAim) && document.pointerLockElement) { deathUnlock = true; document.exitPointerLock(); } mouseDown = false; rightDown = false; utilArm = null; if (player) player.bowDraw = player.eggDraw = 0; }
let lastRespawnMs = -1e9;
function onPlayerRespawn() { if (player) resetRecoil(player); clearHitMarks(); rsSent = false; lastRespawnMs = performance.now(); if (gunner) endGunner(false); if (predator) clearPredator(); if (ksDragonfire.isActive()) ksDragonfire.end(false); if (ksGrupo1.isGuiding() || ksGrupo1.isPicking()) ksGrupo1.clear(true); closeBench(); // nada de mira guiada nem bancada sobrando da vida anterior (travava o andar)
  deathCamState.on = false; deathCamState.killer = null; killcamGuns = false; compWatching = false; compSpec.id = null; compSpec.step = 0; { const watch = $('gfWatch'); if (watch && !gfLive()) watch.classList.add('hidden'); } tuckDeathMenu(); document.body.classList.remove('deadgray', 'dead', 'killcam'); if (!bombPick && !invPick && !pauseClassOpen()) document.body.classList.remove('cls-on'); if (ghost) ghost.model.group.visible = false;
  // o pointer lock é assíncrono: só avisa se ainda estiver sem mouse depois de um tempinho (o clique em RENASCER já pediu o lock)
  setTimeout(() => { if (!document.pointerLockElement && deathUnlock && state === 'playing' && player && player.alive) flashMsg(RELOCK_MSG); }, 600); }

// ============================================================
//  Online (Cloudflare Worker + Durable Object — ver server/ e net.js)
//  O servidor manda em acertos, dano, abates, placar, renascimento, pickups, Copo Bomba/foguetes e tempo.
//  Este cliente: move o próprio Docão (predição local), envia estado + eventos de tiro a SEND_HZ,
//  e desenha os outros com interpolação (INTERP_DELAY atrás do último pacote).
// ============================================================
const v3a = (v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
const a3v = (a) => new V3(a[0], a[1], a[2]);
function netEv(ev) { if (online) online.evq.push(ev); }
// tempo de servidor do que está sendo desenhado agora (interpolação) — vai junto do tiro pra compensação de lag exata
function renderServerT() {
  const M = online && online.tmap; if (!M || !M.length) return gameTime;
  const rt = performance.now() / 1000 - INTERP_DELAY;
  for (let i = M.length - 1; i > 0; i--) if (M[i - 1].t <= rt) { const a = M[i - 1], b = M[i], k = clamp((rt - a.t) / Math.max(1e-3, b.t - a.t), 0, 1.2); return a.T + (b.T - a.T) * k; }
  return M[0].T - (M[0].t - rt);
}
// ---------- nome do jogador: um só valor nos 3 campos (menu, janela online, lobby), salvo no navegador ----------
const NAME_FIELDS = ['nameInput', 'onlineName', 'lobbyName'];
function myName() { const a = getAccount(); return a && !a.dev ? a.nick : cleanName($('nameInput').value); } // conta: o apelido é fixo
function saveName(n, from) {
  const acc = getAccount(); n = acc && !acc.dev ? acc.nick : cleanName(n); for (const id of NAME_FIELDS) if (id !== from) $(id).value = n;
  if (!acc || acc.dev) { try { localStorage.setItem('docao.name', n); } catch (e) { /* sem storage */ } } // o apelido da conta não vira o nome de convidado
  return n;
}
function profile() {
  const load = clampLoadout(selectedPrimary, selectedSecondary, selectedMelee, online && online.cfg ? online.cfg.weapons : null);
  return { name: saveName(myName()), skin: selectedSkin, primary: load.primary, secondary: load.secondary, melee: load.melee };
}
try { saveName(localStorage.getItem('docao.name') || $('nameInput').value); } catch (e) { saveName($('nameInput').value); }
for (const id of NAME_FIELDS) {
  const el = $(id); el.maxLength = NAME_MAX;
  el.addEventListener('input', () => { for (const o of NAME_FIELDS) if (o !== id) $(o).value = el.value; });
  el.addEventListener('change', () => { const n = saveName(el.value); el.value = n; if (id === 'lobbyName') sendName(); });
  el.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && id === 'lobbyName') { el.blur(); } });
}
// lobby: manda o nome novo pro servidor (ele limpa e evita repetido, ex.: "Matheus (2)")
function sendName() { if (!online || !online.net) return; const n = saveName($('lobbyName').value); const pack = kitsNow(); online.net.send({ t: 'prof', name: n, skin: selectedSkin, primary: pack.load.primary, secondary: pack.load.secondary, melee: pack.load.melee, kit: pack.kits }); online.nameSent = n; }
$('lobbyNameBtn').onclick = () => sendName();
// ---------- conta (opcional): apelido fixo + skin guardada ----------
function applyAccount(a) {
  $('accountNameHint').textContent = a && !a.dev ? 'Este é o apelido fixo da sua conta.' : 'Como convidado, você pode trocar seu nome aqui.';
  for (const id of NAME_FIELDS) { const el = $(id); el.readOnly = !!a && !a.dev; el.title = a && !a.dev ? 'Apelido fixo da sua conta' : ''; el.classList.toggle('locked', !!a && !a.dev); }
  if (a) { if (!a.dev) saveName(a.nick); if (a.skin && skinOk(a.skin) && a.skin !== selectedSkin) setPreview(a.skin); else if (!a.skin) saveAcctSkin(selectedSkin); applyHeldKnife(a.knife); applyHeldSniper(a.sniper); applyHeldGuns(a.guns); }
  else { if (selectedSkin.startsWith('x1.')) setPreview(DEFAULT_SKIN); /* visual personalizado é só de conta */ applyHeldKnife(''); let n = ''; try { n = localStorage.getItem('docao.name') || ''; } catch (e) { /* sem storage */ } for (const id of NAME_FIELDS) $(id).value = cleanName(n || 'Docão'); }
}
setLootThumbSource(lootItemThumb); setPassThumbSource(lootItemThumb);
onAccount(a => { applyAccount(a); arsenalUi?.render(); paintDeathSkins(); }); initAccountUI(); initFriendsUI({
  openAcct: () => $('acctBtn')?.click(),
  joinRoom,
  getStatus: () => {
    const mode = online ? ((online.lobby && online.lobby.cfg && online.lobby.cfg.mode) || (online.cfg && online.cfg.mode) || null) : null;
    const modalOpen = !!document.querySelector('#acctModal:not(.hidden), #rankModal:not(.hidden), #passModal:not(.hidden), #closetModal:not(.hidden), #onlineModal:not(.hidden)');
    return {
      status: online ? (online.inMatch ? 'playing' : 'lobby') : 'menu',
      room_code: online ? online.code : null,
      mode,
      onHome: !online && state === 'menu' && !$('menu').classList.contains('hidden') && !modalOpen,
    };
  },
}); initCloset(prepareCrateAudio, lootPreviewModel); initPass(); document.addEventListener('docao-look-saved', () => { const a = getAccount(); if (a && a.skin && skinOk(a.skin)) setPreview(a.skin); }); loadMe().then(() => applyAccount(getAccount()));
const roomLink = (code) => { const u = new URL(location.href); u.search = ''; const sv = new URLSearchParams(location.search).get('server'); if (sv) u.searchParams.set('server', sv); u.searchParams.set('sala', code); return u.toString(); };
function socialTeam() { if (!online) return false; const cfg = (online.lobby && online.lobby.cfg) || online.cfg; return !!(cfg && (cfg.mode === 'dom' || isArmsRace(cfg.mode) || cfg.mode === 'bomb' || isComp(cfg.mode))); }
// Competitivo: microfone e áudio só do time (sem "Todos" na sala).
function socialVoiceTeamOnly() { if (!online) return false; const cfg = (online.lobby && online.lobby.cfg) || online.cfg; return !!(cfg && isComp(cfg.mode)); }
function inviteBlurb(code) { return `Bora jogar Docão Shooter! Sala ${code}\n${roomLink(code)}`; }
function fillInvite(code) { const link = roomLink(code); document.querySelectorAll('.invite-link').forEach((el) => { el.value = link; }); }
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; } ta.remove(); return ok;
  }
}
function bindInvite(root) {
  const toast = root.querySelector('[data-toast]'); let timer = 0;
  const ping = (msg) => { toast.textContent = msg; clearTimeout(timer); timer = setTimeout(() => { if (toast.textContent === msg) toast.textContent = ''; }, 2200); };
  const code = () => (online && online.code) || '';
  root.querySelector('[data-act=link]').onclick = async () => { if (!code()) return; ping((await copyText(roomLink(code()))) ? 'Link copiado!' : 'Não deu para copiar'); };
  root.querySelector('[data-act=code]').onclick = async () => { if (!code()) return; ping((await copyText(code())) ? 'Código copiado!' : 'Não deu para copiar'); };
  root.querySelector('[data-act=wa]').onclick = () => { if (!code()) return; window.open('https://wa.me/?text=' + encodeURIComponent(inviteBlurb(code())), '_blank', 'noopener'); };
  root.querySelector('[data-act=tg]').onclick = () => { if (!code()) return; window.open('https://t.me/share/url?url=' + encodeURIComponent(roomLink(code())) + '&text=' + encodeURIComponent(inviteBlurb(code())), '_blank', 'noopener'); };
  root.querySelector('[data-act=slack]').onclick = async () => { if (!code()) return; await copyText(inviteBlurb(code())); ping('Mensagem copiada. Cole no Slack.'); window.open('slack://open'); };
  const native = root.querySelector('[data-act=native]');
  if (!navigator.share) native.classList.add('hidden');
  else { native.classList.remove('hidden'); native.onclick = async () => { if (!code()) return; try { await navigator.share({ title: 'Docão Shooter', text: inviteBlurb(code()), url: roomLink(code()) }); } catch (e) { /* cancelou */ } }; }
}

function joinRoom(code) {
  code = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) { $('onlineErr').textContent = 'O código tem 4 letras'; return; }
  if (online) leaveOnline(true);
  initAudio();
  online = { code, myId: 0, hostId: 0, ents: new Map(), evq: [], sendAcc: 0, cfg: null, lobby: null, inMatch: false, status: 'connecting' };
  online.net = new Net(code, profile(), { onMessage: onNetMessage, onStatus: onNetStatus });
  history.replaceState(null, '', roomLink(code));
  $('lobbyCode').textContent = code; fillInvite(code); chatClear(); voiceReset();
  $('lobbyPlayers').innerHTML = ''; $('lobbyStatus').textContent = 'Conectando…'; $('lobbyInfo').textContent = '';
  $('hostCtl').classList.add('hidden'); $('lobbyWait').classList.add('hidden');
  ['menu', 'onlineModal', 'gameover', 'pause'].forEach((id) => $(id).classList.add('hidden')); $('lobby').classList.remove('hidden');
  notifyPresenceNow();
}
function leaveOnline(silent) {
  const o = online; if (!o) return; if (brView) brView.stop(); if (brPowers) brPowers.stop(); if (motoView) motoView.stop(); motoEngine.stop(); voiceReset(); chatClear(); online = null; o.net.close();
  const u = new URL(location.href); u.searchParams.delete('sala'); history.replaceState(null, '', u.toString());
  $('lobby').classList.add('hidden'); $('netbar').classList.add('hidden'); $('socialHud').classList.add('hidden'); $('overChat').classList.add('hidden');
  syncPartyRoom(null, null); notifyPresenceNow();
  if (!silent && state !== 'menu') toMenu(); else if (!silent) $('menu').classList.remove('hidden');
  if (getAccount()) setTimeout(() => { if (!online && getAccount()) loadMe(); }, 3000); // saiu no meio: o servidor grava o que contou ao sair; o painel de desafios e o saldo atualizam (antes ficavam velhos até recarregar)
}
function onNetStatus(st, detail) {
  if (!online) return; online.status = st;
  if (st === 'error' && /^Sessão expirada/.test(detail || '')) {
    leaveOnline();
    // A sala recusou o token. Só apaga o login se o /api/me também disser 401.
    // Assim um erro pontual (D1, rede, teto de sessões já evictado noutro aparelho)
    // não limpa um token que ainda vale.
    const check = getToken() ? loadMe() : Promise.resolve(null);
    check.then(() => {
      flashMenuErr(getToken() ? 'Não deu para entrar na sala com a conta. Tente de novo.' : (detail || 'Sessão expirada. Entre de novo na sua conta (ou jogue como convidado).'));
    });
    return;
  }
  const txt = st === 'reconnecting' ? 'Reconectando…' : st === 'connecting' ? 'Conectando…' : st === 'error' ? (detail || 'Erro de conexão') : '';
  $('lobbyStatus').textContent = txt; $('netStatus').textContent = st === 'open' ? '' : ' · ' + txt;
  if (st === 'error') {
    if (state === 'playing' || state === 'paused' || state === 'over') { const msg = txt; leaveOnline(); flashMenuErr(msg); }
    else { $('lobbyStatus').textContent = txt; }
  }
}
function flashMenuErr(msg) { $('onlineErr').textContent = msg; $('onlineModal').classList.remove('hidden'); $('menu').classList.add('hidden'); }
function onNetMessage(m) {
  const o = online; if (!o) return;
  switch (m.t) {
    case 'welcome': o.myId = m.id; o.hostId = m.hostId; o.cfg = m.cfg; voiceReset(); chatSeed(m.chat); chatSetRoom(!m.cfg || m.cfg.chat !== false); chatSetTeam(socialTeam()); sendLoadout(); syncPartyRoom(o.code, o.cfg && o.cfg.mode); notifyPresenceNow(); break;
    case 'lobby': o.lobby = m; o.hostId = m.hostId; o.cfg = m.cfg; renderLobby(); syncPartyRoom(o.code, o.cfg && o.cfg.mode); if (o.autoStart && o.myId && o.myId === m.hostId && m.state !== 'playing') { o.autoStart = false; o.net.send({ t: 'start', map: BR.MAP }); } break;
    case 'chat': chatPush(m); break;
    case 'voices': voiceRoster(m.list); break;
    case 'sig': voiceSignal(m.from, m.kind, m.data); break;
    case 'start': startOnlineMatch(m); break;
    case 's': if (o.pendingStart) { const b = o.snapBuf || (o.snapBuf = []); b.push(m); if (b.length > 3000) b.shift(); break; } if (o.inMatch && state !== 'over') applySnapshot(m); break; // resultado fechado: snapshot atrasado não mexe na cena
    case 'p': if (o.inMatch && state !== 'over') for (const ev of m.ev) personalEvent(ev); break;
    case 'end': if (o.inMatch) onlineEnd(m); break;
    case 'elo': {
      if (!Array.isArray(m.deltas) || !o.myId) break;
      const mine = m.deltas.find((d) => d && d.id === o.myId);
      if (mine) {
        const sign = mine.delta >= 0 ? '+' : '';
        flashMsg(`Elo ${m.modeName || ''} ${sign}${mine.delta} · ${mine.after} (${mine.emoji || ''} ${mine.tierName || mine.tier || ''})`.replace(/\s+/g, ' ').trim());
        if (getAccount()) setTimeout(() => loadMe(), 800);
      }
      break;
    }
    case 'hostMsg': if (m.msg) { $('lobbyStatus').textContent = m.msg; flashMsg(m.msg); } break;
    case 'teamOk': {
      o.myPref = m.pref; const msg = m.blocked ? 'Esse time ficaria com 2 jogadores a mais — você foi pro Automático (equilibrado).' : '';
      $('lobbyTeamErr').textContent = msg; $('teamPickErr').textContent = msg;
      if (o.inMatch && !$('teamPick').classList.contains('hidden')) { $('teamPick').classList.add('hidden'); if (m.blocked) flashMsg(msg); }
      renderLobby(); break;
    }
    default: break;
  }
}
// ---------- lobby ----------
function fillMapSelect(sel, value, md, surv = false) { // Invasão: lista própria. Survival: a mesma lista, mais a HOTMILK à Noite. X1: o mapa é sempre sortido.
  if (isX1(md)) {
    if (sel.dataset.pool !== 'x1') { sel.innerHTML = ''; sel.dataset.pool = 'x1'; sel.add(new Option('Sortido · curral pequeno', 'random')); }
    sel.value = 'random'; return;
  }
  const iv = isInvasion(md), story = isHistoria(md), sv = !!(surv || isSurvivalMode(md)), plant = md === 'bomb' || md === COMP.mode, gf = md === GF_MODE && GF_LIVE, L = menuPool(md, sv), key = gf ? `gf${normFormat(gfFormatValue())}` : plant ? 'bomb' : story ? 'historia' : sv ? 'surv' : iv ? 'inv' : 'play';
  if (!sel.options.length || sel.dataset.pool !== key) { sel.innerHTML = ''; sel.dataset.pool = key; for (const m of L) sel.add(new Option(m.name, m.id)); if (!sv && !plant && !story) sel.add(new Option('Aleatório', 'random')); }
  if (story) sel.value = HISTORIA.map;
  else if (value && [...sel.options].some((o) => o.value === value)) sel.value = value; else if (value) sel.value = plant ? BOMB_MAP : sv ? SURVIVAL.DEFAULT_MAP : iv ? INV.DEFAULT_MAP : L[0].id;
  if (plant && (value === 'random' || sel.value === 'random')) sel.value = BOMB_MAP;
  sel.disabled = story;
}
function renderLobby() {
  const o = online, L = o.lobby; if (!L) return;
  const isHost = o.myId === o.hostId, cfg = L.cfg;
  const mapName = cfg.map === 'random' ? 'Aleatório' : getMap(cfg.map).name + (mapReady(cfg.map) ? '' : ' (baixando…)');
  if (cfg.map !== 'random' && !mapReady(cfg.map) && !o.pendingStart) fetchMap(cfg.map, () => { if (online === o && o.lobby) renderLobby(); }); // Breeze escolhido na sala: todo mundo já vai baixando
  const openSlots = Math.max(0, cfg.max - L.players.filter((p) => !p.bot).length);
  const diffWord = botDiffMeta(cfg.botDiff).label;
  $('lobbyInfo').textContent = `${mapName} · até ${cfg.max} jogadores · bots: ${cfg.fillBots ? 'sim' : 'não'} · dificuldade: ${diffWord} · ${cfg.time ? cfg.time + ' min' : 'tempo padrão'}${L.state === 'playing' ? ' · partida em andamento' + (openSlots > 0 ? (cfg.fillBots ? ' · dá pra entrar no lugar de um bot' : ` · ainda cabem ${openSlots}`) : '') : ''}${limitBlurb(cfg)}`;
  const rows = L.players.filter((p) => !p.bot), dom = cfg.mode === 'dom' || isArmsRace(cfg.mode) || cfg.mode === 'bomb' || isComp(cfg.mode) || (cfg.mode === GF_MODE && GF_LIVE);
  const counts = [0, 0]; for (const p of rows) if (p.team === 0 || p.team === 1) counts[p.team]++;
  $('lobbyTeam').classList.toggle('hidden', !dom);
  if (dom) { const me = rows.find((p) => p.id === o.myId); teamButtons($('lobbyTeamBtns'), me ? me.pref : -1, (t) => o.net.send({ t: 'team', team: t }), counts); }
  $('lobbyInfo').textContent = (isArmsRace(cfg.mode) ? 'CORRIDA ARMADA · ' : isComp(cfg.mode) ? 'COMPETITIVO · ' : cfg.mode === 'bomb' ? 'BOMBA (protótipo) · ' : cfg.mode === GF_MODE ? `GUNFIGHT ${normFormat(cfg.gfFormat)}v${normFormat(cfg.gfFormat)} · ` : isHistoria(cfg.mode) ? 'MODO HISTÓRIA · ' : isInvasion(cfg.mode) ? 'INVASÃO 🎃 (co-op) · ' : isX1(cfg.mode) ? 'X1 · ' : dom ? 'DOMINAÇÃO · ' : isTraining(cfg.mode) ? 'TREINO (Estande do Docão) · ' : 'MATA-MATA · ') + $('lobbyInfo').textContent;
  if (cfg.elo) $('lobbyInfo').textContent += ' · VALENDO ELO';
  $('lobbyPlayers').innerHTML = `<table><tr><th style="text-align:left">Jogadores (${rows.length}/${cfg.max})</th><th>Ping</th></tr>${rows.map((p) =>
    `<tr data-pid="${p.bot ? '' : p.id}" class="${p.id === o.myId ? 'me' : ''}${!p.bot && voiceTalking(p.id) ? ' talking' : ''}${!p.bot && voiceMuted(p.id) ? ' vmuted' : ''}"><td style="text-align:left"><span class="dot" style="background:${(getSkin(p.skin).shirt || {}).color || '#d8261c'}"></span>${escapeHtml(p.name)}${p.id === L.hostId ? '<span class="host">★ anfitrião</span>' : ''}${dom && p.team >= 0 ? `<span class="tm${p.team}">${TEAM_NAMES[p.team]}${p.pref < 0 ? ' (auto)' : ''}</span>` : ''}</td><td>${p.id === o.myId ? o.net.ping : p.ping} ms</td></tr>`).join('')}</table>`;
  chatSetRoom(cfg.chat !== false); chatSetTeam(!!dom); voiceRefresh();
  { const me = L.players.find((p) => p.id === o.myId); const inGame = L.state === 'playing';
    $('lobbyName').disabled = $('lobbyNameBtn').disabled = inGame;
    $('lobbyNameMsg').textContent = me && me.name !== myName() ? `Na sala você aparece como “${me.name}”${inGame ? '' : ' (nome repetido ou ajustado)'}` : inGame ? 'Partida em andamento: o nome muda na próxima partida' : ''; }
  $('hostCtl').classList.toggle('hidden', !isHost); $('lobbyWait').classList.toggle('hidden', isHost || L.state !== 'lobby');
  const lobbyVariant = cfg.mode === 'survival' || cfg.variant === 'survival' || isSurvival(cfg.surv);
  const lobbyMode = cfg.mode === 'survival' ? INV.mode : (cfg.mode || 'dm');
  if (isHost) { fillMapSelect($('lobbyMap'), cfg.map, lobbyMode, lobbyVariant); $('lobbyMax').value = String(cfg.max); if ($('lobbySide') && cfg.side) $('lobbySide').value = String(normSide(cfg.side)); $('lobbyBots').value = cfg.fillBots ? '1' : '0'; $('lobbyDiff').value = normBotDiff(cfg.botDiff); $('lobbyMode').value = lobbyMode; if ($('lobbyElo')) $('lobbyElo').checked = !!cfg.elo; $('lobbySurv').value = lobbyVariant ? 'survival' : 'padrao'; if ($('lobbyInvDiff')) $('lobbyInvDiff').value = normInvDiff(cfg.invDiff); $('lobbyTime').value = String(normTime(cfg.time)); $('lobbyChatOn').value = cfg.chat === false ? '0' : '1'; }
  $('lobbySurvLabel').classList.toggle('hidden', lobbyMode !== INV.mode);
  if ($('lobbySquadLabel')) { $('lobbySquadLabel').classList.toggle('hidden', !isBR(lobbyMode)); if ($('lobbySquad')) { $('lobbySquad').value = String(normSquad(cfg.squad)); $('lobbySquad').disabled = !isHost; } }
  if ($('lobbyInvDiffLabel')) $('lobbyInvDiffLabel').classList.toggle('hidden', lobbyMode !== INV.mode);
  if ($('lobbySideLabel')) $('lobbySideLabel').classList.toggle('hidden', lobbyMode !== COMP.mode);
  if ($('lobbyGfLabel')) $('lobbyGfLabel').classList.toggle('hidden', lobbyMode !== GF_MODE);
  if ($('lobbyMax')) $('lobbyMax').closest('label').classList.toggle('hidden', lobbyMode === COMP.mode);
  if (isHistoria(cfg.mode)) $('lobbyInfo').textContent += ' · HOTMILK À NOITE · NORMAL';
  if (isHistoria(cfg.mode) && L.adventure) $('lobbyInfo').textContent += ` · aventura salva na wave ${L.adventure.wave} · o código fica desta partida por até 10 dias`;
  if ($('dropAdvBtn')) $('dropAdvBtn').classList.toggle('hidden', !(isHost && isHistoria(cfg.mode) && L.adventure));
  else if (lobbyMode === INV.mode) $('lobbyInfo').textContent += (lobbyVariant ? ' · SURVIVAL · HOTMILK À NOITE' : ' · CLÁSSICA') + ' · ' + INV_DIFF_LABEL[normInvDiff(cfg.invDiff)].toUpperCase();
  if ((lobbyMode === GF_MODE || cfg.gfStub) && !GF_LIVE) $('lobbyInfo').textContent += ' · GUNFIGHT EM BREVE · a partida cai no Mata-mata';
  if ($('lobbyGf') && cfg.gfFormat) $('lobbyGf').value = String(normFormat(cfg.gfFormat));
  syncGfPick();
  syncLobbyLimits(cfg, isHost); syncLoadoutUi(); paintCompSetup(lobbyMode); paintEloPick();
  if (state === 'over') { const h = o.myId === o.hostId; $('againBtn').classList.toggle('hidden', !h); $('nextMapBtn').classList.toggle('hidden', !h); $('overWait').classList.toggle('hidden', h); }
}
function limitBlurb(cfg) {
  const saved = limitsToSaved({ weapons: cfg.weapons || null, powers: cfg.powers == null ? null : cfg.powers });
  const allW = saved.cats.length === CATEGORIES.length, allP = cfg.powers == null;
  if (allW && allP) return '';
  const w = allW ? 'todas as armas' : saved.cats.map((id) => (CATEGORIES.find((c) => c.id === id) || {}).title).filter(Boolean).join(', ');
  const p = allP ? 'todos os power-ups' : (cfg.powers.length ? cfg.powers.map((id) => (POWER_UPS.find((x) => x.id === id) || {}).title).filter(Boolean).join(', ') : 'nenhum power-up');
  return ` · armas: ${w} · power-ups: ${p}`;
}
const eloOptMode = (mode) => mode === 'dm' || mode === 'arms' || mode === X1.mode || mode === GF_MODE;
function paintEloPick() {
  const mode = $('roomMode') && $('roomMode').value;
  const opt = eloOptMode(mode), comp = mode === COMP.mode, roomOn = comp || (opt && $('roomElo') && $('roomElo').checked);
  if ($('roomEloLabel')) $('roomEloLabel').classList.toggle('hidden', !opt);
  if ($('roomEloNote')) $('roomEloNote').classList.toggle('hidden', !comp);
  if ($('roomBots')) { $('roomBots').disabled = !!roomOn; if (roomOn) $('roomBots').value = '0'; }
  const lm = $('lobbyMode') && $('lobbyMode').value;
  const lopt = eloOptMode(lm), lcomp = lm === COMP.mode, lobbyOn = lcomp || (lopt && $('lobbyElo') && $('lobbyElo').checked);
  if ($('lobbyEloLabel')) $('lobbyEloLabel').classList.toggle('hidden', !lopt);
  if ($('lobbyEloNote')) $('lobbyEloNote').classList.toggle('hidden', !lcomp);
  if ($('lobbyBots')) { $('lobbyBots').disabled = !!lobbyOn; if (lobbyOn) $('lobbyBots').value = '0'; }
  lockStreakLimits($('roomLimits'), roomOn);
  lockStreakLimits($('lobbyLimits'), lobbyOn);
  refreshLockedSummary($('roomLimits'), roomOn);
  refreshLockedSummary($('lobbyLimits'), lobbyOn);
}
const STREAK_POWERS = ['uav', 'missile', 'heli', 'gunner', 'ac130', 'dragonfire', 'swarm', 'emp', 'nuke'];
function lockStreakLimits(root, elo) {
  if (!root) return;
  root.querySelectorAll('[data-pow]').forEach((el) => {
    if (!STREAK_POWERS.includes(el.dataset.pow)) return;
    if (elo) {
      if (!el.dataset.was) el.dataset.was = el.checked ? '1' : '0';
      el.checked = false; el.disabled = true;
    } else if (el.dataset.was) {
      el.checked = el.dataset.was === '1'; el.disabled = false; delete el.dataset.was;
    }
  });
}
function refreshLockedSummary(root, elo) {
  const sum = root && root.querySelector('summary');
  if (!sum) return;
  if (!elo) { sum.textContent = limitSummary(limitsFromChecks(root)); return; }
  const cats = [...root.querySelectorAll('[data-cat]:checked')].map((el) => el.dataset.cat);
  const powers = [...root.querySelectorAll('input[data-pow]:checked')].map((el) => el.dataset.pow);
  sum.textContent = limitSummary(savedToLimits({ cats, powers }));
}
const sendCfg = (lim) => {
  if (!online) return; const mode = $('lobbyMode').value, L = lim || limitsFor(mode);
  if (mode === GF_MODE && !GF_LIVE && $('lobbyStatus')) $('lobbyStatus').textContent = GF_STUB_NOTICE;
  const elo = mode === COMP.mode || (eloOptMode(mode) && $('lobbyElo') && $('lobbyElo').checked);
  const story = isHistoria(mode);
  online.net.send({ t: 'cfg', map: story ? HISTORIA.map : $('lobbyMap').value, max: mode === COMP.mode ? normSide(+$('lobbySide').value) * 2 : mode === GF_MODE ? normFormat(+$('lobbyGf').value) * 2 : +$('lobbyMax').value, side: mode === COMP.mode ? normSide(+$('lobbySide').value) : undefined, fillBots: elo ? false : $('lobbyBots').value === '1', elo, botDiff: normBotDiff($('lobbyDiff').value), mode, squad: isBR(mode) && $('lobbySquad') ? normSquad(+$('lobbySquad').value) : undefined, format: mode === GF_MODE ? normFormat(+$('lobbyGf').value) : undefined, time: +$('lobbyTime').value, chat: $('lobbyChatOn').value === '1', weapons: L.weapons, powers: L.powers, surv: story ? 'survival' : $('lobbySurv').value, variant: story ? 'survival' : undefined, invDiff: story ? 'normal' : ($('lobbyInvDiff') ? normInvDiff($('lobbyInvDiff').value) : undefined) });
};
['lobbyMap', 'lobbyMax', 'lobbyBots', 'lobbyTime', 'lobbyChatOn', 'lobbySide', 'lobbySquad'].forEach((id) => { if ($(id)) $(id).onchange = sendCfg; });
$('lobbyDiff').onchange = () => { saveBotDiff($('lobbyDiff').value); sendCfg(); };
$('lobbySurv').onchange = () => {
  if (isSurvival($('lobbySurv').value)) { const ex = exclusiveSurvivalMap(MAPS.map((m) => m.id)); if (ex) $('lobbyMap').value = ex; }
  fillMapSelect($('lobbyMap'), $('lobbyMap').value, $('lobbyMode').value, isSurvival($('lobbySurv').value));
  sendCfg();
};
if ($('lobbyInvDiff')) $('lobbyInvDiff').onchange = () => sendCfg(); // Invasão: Normal / Hardcore
$('lobbyMode').onchange = () => {
  const mode = $('lobbyMode').value, humans = online && online.lobby ? online.lobby.players.filter((p) => !p.bot).length : 0;
  if (mode === X1.mode && humans > X1.MAX) { $('lobbyMode').value = (online.cfg && online.cfg.mode) || 'dm'; $('lobbyStatus').textContent = `X1 é duelo: só cabem ${X1.MAX} jogadores. Tem ${humans} na sala.`; return; }
  if (mode === X1.mode) $('lobbyMax').value = '2';
  $('lobbySurvLabel').classList.toggle('hidden', mode !== INV.mode); if ($('lobbyInvDiffLabel')) $('lobbyInvDiffLabel').classList.toggle('hidden', mode !== INV.mode);
  if ($('lobbySideLabel')) $('lobbySideLabel').classList.toggle('hidden', mode !== COMP.mode);
  if ($('lobbyGfLabel')) $('lobbyGfLabel').classList.toggle('hidden', mode !== GF_MODE);
  if ($('lobbySquadLabel')) $('lobbySquadLabel').classList.toggle('hidden', !isBR(mode));
  if (mode === GF_MODE && !GF_LIVE) $('lobbyStatus').textContent = GF_STUB_NOTICE;
  if ($('lobbyMax')) $('lobbyMax').closest('label').classList.toggle('hidden', mode === COMP.mode);
  if (isHistoria(mode)) $('lobbyMap').value = HISTORIA.map;
  else if (mode === INV.mode && isSurvival($('lobbySurv').value)) { const ex = exclusiveSurvivalMap(MAPS.map((m) => m.id)); if (ex) $('lobbyMap').value = ex; }
  fillMapSelect($('lobbyMap'), isHistoria(mode) ? HISTORIA.map : $('lobbyMode').value === 'bomb' || $('lobbyMode').value === COMP.mode ? BOMB_MAP : $('lobbyMap').value, mode, mode === INV.mode && isSurvival($('lobbySurv').value)); paintEloPick(); sendCfg(limitsFor(mode)); paintCompSetup();
};
$('startOnline').onclick = () => {
  if (!online) return; const humans = online.lobby ? online.lobby.players.filter((p) => !p.bot).length : 0;
  if (isX1($('lobbyMode').value) && humans > X1.MAX) { $('lobbyStatus').textContent = `X1 é duelo: só cabem ${X1.MAX} jogadores. Tem ${humans} na sala.`; return; }
  if ($('lobbyMode').value === GF_MODE && !GF_LIVE) $('lobbyStatus').textContent = GF_STUB_NOTICE;
  initAudio(); online.net.send({ t: 'start', map: $('lobbyMap').value });
};
$('leaveLobby').onclick = () => leaveOnline();
// ---------- menu online ----------
function onlineTab(create) { $('tabCreate').classList.toggle('active', create); $('tabJoin').classList.toggle('active', !create); $('paneCreate').classList.toggle('hidden', !create); $('paneJoin').classList.toggle('hidden', create); }
$('roomMode').onchange = () => { if ($('roomMode').value === X1.mode) $('roomMax').value = '2'; const inv = $('roomMode').value === INV.mode; const story = isHistoria($('roomMode').value); const comp = $('roomMode').value === COMP.mode; $('roomSurvLabel').classList.toggle('hidden', !inv); if ($('roomInvDiffLabel')) $('roomInvDiffLabel').classList.toggle('hidden', !inv); if ($('roomSideLabel')) $('roomSideLabel').classList.toggle('hidden', !comp); syncGfPick(); if ($('roomMode').value === GF_MODE && !GF_LIVE) $('onlineErr').textContent = GF_STUB_NOTICE; $('roomMax').closest('label').classList.toggle('hidden', comp); const surv = inv && isSurvival($('roomSurv').value); if (story) $('roomMap').value = HISTORIA.map; else if (surv) { const ex = exclusiveSurvivalMap(MAPS.map((m) => m.id)); if (ex) $('roomMap').value = ex; } fillMapSelect($('roomMap'), story ? HISTORIA.map : $('roomMode').value === 'bomb' || comp ? BOMB_MAP : $('roomMap').value, $('roomMode').value, surv); syncRoomLimits(); paintCompSetup(); paintEloPick(); };
if ($('roomElo')) $('roomElo').onchange = paintEloPick;
if ($('lobbyElo')) $('lobbyElo').onchange = () => { paintEloPick(); sendCfg(); };
$('roomSurv').onchange = () => { const surv = isSurvival($('roomSurv').value); if (surv) { const ex = exclusiveSurvivalMap(MAPS.map((m) => m.id)); if (ex) $('roomMap').value = ex; } fillMapSelect($('roomMap'), $('roomMap').value, $('roomMode').value, surv); };
$('onlineBtn').onclick = () => { commitMenuSkin(); const surv = menuSurvival(); if (historiaMenu()) { $('roomMode').value = HISTORIA.mode; } else if (invMenu()) { $('roomMode').value = INV.mode; $('roomSurv').value = surv ? 'survival' : 'padrao'; } else if (bombMenu()) $('roomMode').value = 'bomb'; else if (compMenu()) { $('roomMode').value = COMP.mode; if ($('roomSide') && $('compSide')) $('roomSide').value = $('compSide').value; } else if ($('modeSel').value === GF_MODE) { $('roomMode').value = GF_MODE; if ($('roomGf') && $('gfSide')) $('roomGf').value = $('gfSide').value; } else if (isBR($('modeSel').value)) $('roomMode').value = BR.mode; if ($('roomSurvLabel')) $('roomSurvLabel').classList.toggle('hidden', !invMenu()); if ($('roomInvDiffLabel')) $('roomInvDiffLabel').classList.toggle('hidden', !invMenu()); if ($('roomSideLabel')) $('roomSideLabel').classList.toggle('hidden', !compMenu()); syncGfPick(); $('roomMax').closest('label').classList.toggle('hidden', compMenu()); fillMapSelect($('roomMap'), historiaMenu() ? HISTORIA.map : selectedMap, $('roomMode').value, surv); syncRoomLimits(); paintCompSetup(); paintEloPick(); $('onlineErr').textContent = $('roomMode').value === GF_MODE && !GF_LIVE ? GF_STUB_NOTICE : ''; $('menu').classList.add('hidden'); $('onlineModal').classList.remove('hidden'); };
$('onlineClose').onclick = () => { $('onlineModal').classList.add('hidden'); $('menu').classList.remove('hidden'); };
$('tabCreate').onclick = () => onlineTab(true); $('tabJoin').onclick = () => { onlineTab(false); $('joinCode').focus(); };
$('createBtn').onclick = async () => {
  const b = $('createBtn'); b.disabled = true; $('onlineErr').textContent = 'Criando sala…';
  try { const lim = limitsFor($('roomMode').value); saveBotDiff($('roomDiff').value); const comp = $('roomMode').value === COMP.mode; const story = isHistoria($('roomMode').value); const side = comp ? normSide(+$('roomSide').value) : 0; const gfRoom = $('roomMode').value === GF_MODE; const elo = comp || (eloOptMode($('roomMode').value) && $('roomElo') && $('roomElo').checked); const code = await createRoom({ map: $('roomMode').value === X1.mode ? 'random' : story ? HISTORIA.map : $('roomMap').value, max: $('roomMode').value === X1.mode ? 2 : comp ? side * 2 : gfRoom ? normFormat(+$('roomGf').value) * 2 : +$('roomMax').value, side: comp ? side : undefined, fillBots: elo ? false : $('roomBots').value === '1', elo, botDiff, mode: $('roomMode').value, squad: isBR($('roomMode').value) ? normSquad(+$('roomSquad').value) : undefined, format: gfRoom ? normFormat(+$('roomGf').value) : undefined, time: +$('roomTime').value, weapons: lim.weapons, powers: lim.powers, surv: story ? 'survival' : $('roomSurv').value, variant: story ? 'survival' : undefined, invDiff: story ? 'normal' : ($('roomInvDiff') ? normInvDiff($('roomInvDiff').value) : 'normal') }); $('onlineErr').textContent = ''; joinRoom(code); }
  catch (e) { $('onlineErr').textContent = 'Não deu pra criar a sala: ' + (e.message || 'servidor fora do ar'); }
  b.disabled = false;
};
$('joinBtn').onclick = async () => {
  const code = $('joinCode').value.trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) { $('onlineErr').textContent = 'O código tem 4 letras'; return; }
  $('onlineErr').textContent = 'Procurando sala…';
  try {
    const info = await roomInfo(code); if (!info.exists) { $('onlineErr').textContent = 'Sala não encontrada'; return; }
    const open = info.open != null ? info.open : info.max - info.players;
    if (open <= 0) { $('onlineErr').textContent = 'Sala cheia'; return; }
    $('onlineErr').textContent = ''; joinRoom(code);
    if (info.state === 'playing') $('lobbyStatus').textContent = info.bots > 0 ? 'Entrando na partida no lugar de um bot…' : 'Entrando na partida…';
  }
  catch (e) { $('onlineErr').textContent = 'Servidor fora do ar'; }
};
$('joinCode').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') $('joinBtn').click(); });
// ---------- partida ----------
function remoteEnt(info) {
  const o = online; if (info.id === o.myId || o.ents.has(info.id)) return o.ents.get(info.id);
  if (info.zt) { // Invasão: zumbi do servidor
    const z = info.zt === 'shape' ? makeShapeEnt({ skin: info.skin, w: info.w, name: info.name }) : makeZombieEnt(info.zt, info.name, info.mu);
    Object.assign(z, { id: info.id, remote: true, netId: info.id, bot: true, buf: [], alive: false, hp: info.hp ?? z.hp, maxHp: info.mx || z.maxHp, ping: 0, pose: ZPOSE[info.zp] || '', feral: !!info.fr, parts: info.mu || null, egg: info.eg || '', skin: info.skin || '', weapon: info.w | 0 });
    z.model.group.visible = false; o.ents.set(info.id, z); entities.push(z); return z;
  }
  const e = makeEntity(info.name, false, info.skin, info.tag || '#ffffff');
  Object.assign(e, { id: info.id, remote: true, netId: info.id, bot: !!info.bot, buf: [], kills: info.kills || 0, deaths: info.deaths || 0, points: info.pts | 0, alive: false, primary: info.primary || 0, ping: 0 });
  if (armsMode()) { [e.armsStage, e.armsKills] = info.arms || [0, 0]; equipArmsLocal(e); }
  e.model.group.visible = false; setWeapon(e, info.w || 0); e.slots = [e.primary, e.secondary ?? PISTOL, e.melee ?? KNIFE]; if (info.soul) e.soul = info.soul; if (info.gr) applyGr(e, info.gr[0], info.gr[1], info.gr[2], info.gr[3], info.gr[4], info.gr[5], info.gr[6], info.gr[7], info.gr[8], info.gr[9], info.gr[10]); e.caps = info.caps || 0; if (armsMode()) equipArmsLocal(e); applyTeam(e, info.team ?? -1); if (info.kn) applyWorldKnife(e, info.kn); if (info.sn) applyWorldSniper(e, info.sn); if (info.gn) applyWorldGuns(e, info.gn); if (isHistoria(mode)) applyHistoriaKit(e, info);
  o.ents.set(info.id, e); entities.push(e); return e;
}
function removeEnt(id) {
  const o = online, e = o.ents.get(id); if (!e || e === player) return;
  scene.remove(e.model.group); if (e.soulMesh) scene.remove(e.soulMesh.group); o.ents.delete(id); entities = entities.filter((x) => x !== e); forgetNemesis(e);
}
function startOnlineMatch(m) {
  if (!mapReady(m.map)) { // mapa GLB ainda baixando: guarda o início e os snapshots, entra quando o GLB chegar
    const o = online; o.pendingStart = m; o.snapBuf = o.snapBuf || [];
    const targetMap = getMap(m.map), sizeTag = glbSizeLabel(targetMap.id);
    if ($('lobbyInfo')) $('lobbyInfo').textContent = `Baixando ${targetMap.name}${sizeTag ? ` (${sizeTag})` : ''}… a partida começa assim que terminar.`;
    fetchMap(m.map, () => {
      if (online !== o || !o.pendingStart) return;
      const pm = o.pendingStart, buf = o.snapBuf || []; o.pendingStart = null; o.snapBuf = null;
      startOnlineMatch(pm); for (const sn of buf) if (o.inMatch && state !== 'over') applySnapshot(sn);
    });
    return;
  }
  closeBench();
  setTimeout(() => notifyPresenceNow(), 50);
  const o = online; stopInspect(true);
  if (o.inMatch && o.mapId === m.map && state !== 'over' && player) { // reconexão no meio da partida: só ressincroniza
    for (const info of m.ents) if (!o.ents.has(info.id) && info.id !== o.myId) remoteEnt(info);
    const meNow = m.ents.find((x) => x.id === o.myId);
    if (meNow && meNow.pts != null && survOn()) { player.pts = meNow.pts | 0; player.points = player.pts; player._purse = player.pts; player.purseN = meNow.pn | 0; paintSurvPurse(); }
    if (meNow && isHistoria(mode)) applyHistoriaKit(player, meNow);
    if (meNow) player.soul = meNow.soul || 0;
    if (m.gas && gasSim) { gasSim.apply(m.gas); if (gasView) gasView.syncAll(gasSim.list); }
    if (Array.isArray(m.gg)) syncGround(m.gg);
    if (brView && m.br) brView.apply(m.br);
    if (motoView && m.mo) motoView.apply(m.mo);
    return;
  }
  clearMatchEnding(); resetAds(); loadMap(m.map, isInvasion(m.mode) || isSurvivalMode(m.mode, m)); if (m.gas && gasSim) { gasSim.apply(m.gas); if (gasView) gasView.syncAll(gasSim.list); } clearBots(); gameTime = m.T; o.mapId = m.map; o.inMatch = true; o.ents.clear(); o.tmap = [];
  endHide(); mode = MODE_OK(m.mode); matchVariant = m.variant === 'survival' || m.mode === 'survival' ? 'survival' : ''; survLive = !!m.surv || matchVariant === 'survival'; armsWinner = null; if (x1Mode()) x1Gun = m.gun ?? 0; inv = null; invNet = m.iv ? parseState(m.iv) : null; window.__capLog = []; o.limit = m.limit > 0 ? m.limit : 0; endBomb(); survClear();
  matchLimits = { weapons: (o.cfg && o.cfg.weapons) || null, powers: o.cfg && o.cfg.powers != null ? o.cfg.powers : null }; rulesLive = true;
  zone = m.zone ? newZoneState({ x: m.zone[0], y: m.zone[1], z: m.zone[2] }) : null; teamScore = m.zone ? [m.zone[8], m.zone[9]] : [0, 0];
  const me = m.ents.find((x) => x.id === o.myId) || { name: profile().name, skin: selectedSkin };
  player = makeEntity(me.name, true, me.skin, '#ffd27a'); player.netId = player.id = o.myId; player.sq = 0; player.alive = false; player.respawnAt = Infinity; player.soul = me.soul || 0;
  player.kills = me.kills || 0; player.deaths = me.deaths || 0; player.points = me.pts != null ? me.pts : (survivalMode() ? SURVIVAL.START_POINTS : 0); player.pts = player.points; player._purse = player.points; player.purseN = me.pn | 0; player.gunKills = WEAPONS.map(() => 0); revengeName = null; resetNemesis(); resetFeedback(); resetRewards(); resetMatchCamos(); // partida nova: sequência e banco de killstreak zeram
  player.primary = player.nextPrimary = selectedPrimary; player.nextSecondary = selectedSecondary; player.nextMelee = selectedMelee; player.slots = [selectedPrimary, selectedSecondary, selectedMelee]; setWeapon(player, selectedPrimary); // até o servidor mandar o renascimento
  if (survOn()) { player.pts = me.pts | 0; player.points = player.pts; player._purse = player.pts; player.purseN = me.pn | 0; player.pap = me.pap || {}; player.slotOn = me.slotOn || [1, 0, 1]; if (me.slots) player.slots = me.slots.slice(); }
  if (isHistoria(mode)) applyHistoriaKit(player, me);
  if (armsMode()) { [player.armsStage, player.armsKills] = me.arms || [0, 0]; equipArmsLocal(player); }
  entities.push(player); o.ents.set(o.myId, player); fp.setSkin(me.skin); applyHeldKnife(me.kn); applyHeldSniper(me.sn); applyHeldGuns(me.gn); player.sniper = me.sn || ''; player.guns = { ...(me.gn || {}) }; player.ownGuns = { ...player.guns }; player.caps = me.caps || 0; if (me.gr) applyGr(player, me.gr[0], me.gr[1], me.gr[2], me.gr[3], me.gr[4], me.gr[5], me.gr[6], me.gr[7], me.gr[8], me.gr[9], me.gr[10]); applyTeam(player, me.team ?? -1);
  for (const info of m.ents) remoteEnt(info);
  if (survivalMode()) beginSurvival(m.doors);
  invApplyLook(invMode()); if (invMode()) for (const [id, ki, pos] of m.drops || []) invAddDrop(id, DROP_KEYS[ki], pos);
  if (survOn() && m.stations) survBuild(m.stations);
  if (mode === 'bomb' || mode === COMP.mode) { if (m.bomb) { setupBomb({ sites: m.bomb.sites.map(([x, y, z], i) => ({ x, y, z, name: SITE_NAMES[i] })), atk: m.bomb.atk, def: m.bomb.def, pts: m.bomb.pts ? m.bomb.pts.map(([x, y, z]) => ({ x, y, z })) : undefined }, unpackBomb(m.bomb.s)); if (compOn()) armComp(bombS); } else mode = 'dm'; }
  clearGunfight();
  if (mode === GF_MODE && m.gf && m.gf.s) { gfS = unpackGunfight(m.gf.s); pushGunfight(gunfightHud(gfS, entities), []); paintGfZone(); }
  if (Array.isArray(m.gg)) syncGround(m.gg);
  if (!brView) brView = createBRView(scene);
  if (!brPowers) brPowers = createBRPowers({ scene, camera, netEv, entOf, getPlayer: () => player, myId: () => (online ? online.myId : 0), time: () => gameTime, flashMsg, tone, noise, distVol, nameOf: (id) => { const e = entOf(id); return e ? e.name : ''; }, ents: () => (online ? [...online.ents.values()] : []), island: () => !!(brView && brView.active && (brView.st(online.myId) === 'ground' || brView.st(online.myId) === 'air')) });
  if (!motoView) motoView = createMotoView(scene);
  brView.myChute = chuteIndex(myChute());
  if (isBR(m.mode) && m.br) { brView.start(m.br, o.myId, currentMap.size); brPowers.start(); motoView.start(m.mo || [], o.myId); } else { brView.stop(); brPowers.stop(); motoView.stop(); motoEngine.stop(); }
  refreshModeHud(); $('teamPick').classList.add('hidden');
  if (teamMode() && me.pend) showTeamPick(m.ents);
  pickups.forEach((p, i) => { p.active = !!(m.pk ? m.pk[i] : 1); p.mesh.visible = p.active; });
  showcase.visible = false; $('killfeed').innerHTML = ''; flashMsg(survOn() ? `Survival · ${currentMap.name} · ${SURV.useLabel} usa a loja · E abre porta` : invMode() ? `Invasão 🎃 · ${currentMap.name} · ${KEYS.useLabel} usa poder · ${KEYS.cycleLabel} troca` : x1Mode() ? `X1 · ${currentMap.name} · primeiro a ${X1.KILLS} · ${WEAPONS[x1Gun] ? WEAPONS[x1Gun].short : ''}` : gfLive() ? `Gunfight ${gfS ? gfS.format : ''} · ${currentMap.name} · primeiro a ${GF_TO_WIN}` : `Mapa: ${currentMap.name}`);
  ['menu', 'gameover', 'pause', 'lobby', 'onlineModal'].forEach((id) => $(id).classList.add('hidden')); $('hud').classList.remove('hidden'); $('socialHud').classList.remove('hidden'); $('voiceHud').classList.remove('hidden'); $('overChat').classList.add('hidden');
  $('netbar').classList.remove('hidden'); $('netRoom').textContent = 'Sala ' + o.code;
  camera.clearViewOffset(); state = 'playing'; prewarmShaders(); if (o.net) o.net.send({ t: 'prof', dance: myDance(), chute: myChute() }); if ($('teamPick').classList.contains('hidden')) lockPointer(); // escolhendo time: mouse livre pros botões
}
function netTick(dt) {
  const o = online; if (!o || !o.inMatch || !player) return;
  o.sendAcc += dt; if (o.sendAcc < 1 / SEND_HZ) return; o.sendAcc = 0;
  const p = player, msg = { t: 'u', sq: p.sq, y: +p.yaw.toFixed(3), pi: +p.pitch.toFixed(3), c: +p.crouch.toFixed(3), g: p.onGround ? 1 : 0, w: p.weapon, pg: o.net.ping, dn: emote.on ? myDance() : '' };
  if (p.alive) { msg.p = v3a(p.pos); msg.v = v3a(p.vel); }
  if (motoRiding()) { const th = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - padMove.y; const st = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + padMove.x; msg.mt = [+Math.max(-1, Math.min(1, th)).toFixed(2), +Math.max(-1, Math.min(1, st)).toFixed(2)]; }
  if ((survOn() || brDuoOn()) && (keys[DOWNED.key] || padHold.revive) && p.alive && !p.down) msg.rh = 1;
  if ((bombS || (invMode() && !survOn())) && p.useHold) msg.bk = 1; // Bomba: segurando E · Invasão Normal: segurando E na cruz
  if (o.evq.length) { msg.ev = o.evq; o.evq = []; }
  o.net.send(msg);
  $('netPing').textContent = o.net.ping + ' ms';
}
function interpRemote(e) {
  const B = e.buf; if (!B.length) return;
  const rt = performance.now() / 1000 - INTERP_DELAY;
  while (B.length > 2 && B[1].t <= rt) B.shift();
  let a = B[0], b = B[1] || B[0];
  const k = b === a ? 1 : clamp((rt - a.t) / (b.t - a.t), 0, 1.2); // extrapola no máximo 20% se o pacote atrasar
  const nx = a.x + (b.x - a.x) * k, ny = a.y + (b.y - a.y) * k, nz = a.z + (b.z - a.z) * k;
  const span = Math.max(1e-3, b.t - a.t); e.vel.set((b.x - a.x) / span, (b.y - a.y) / span, (b.z - a.z) / span);
  e.pos.set(nx, ny, nz);
  e.crouch = crouchAmount((a.crouch || 0) + ((b.crouch || 0) - (a.crouch || 0)) * Math.min(1, k));
  let dy = b.yaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); e.yaw = a.yaw + dy * Math.min(1, k);
}
function applySnapshot(s) {
  const o = online, now = performance.now() / 1000;
  if (Math.abs(gameTime - s.T) > 0.25) gameTime = s.T; else gameTime += (s.T - gameTime) * 0.1;
  o.tmap.push({ t: now, T: s.T }); if (o.tmap.length > 40) o.tmap.shift();
  if (s.d && zone) { const d = s.d; Object.assign(zone, { x: d[0], y: d[1], z: d[2], progress: d[3], team: d[4], contested: !!d[5], counts: [d[6], d[7]] }); teamScore = [d[8], d[9]]; }
  if (s.iv) invNet = parseState(s.iv);
  if (s.b && bombS) { unpackBomb(s.b, bombS); teamScore = bombS.score; }
  if (s.g && gfLive()) { if (!gfS) gfS = unpackGunfight(s.g); else unpackGunfight(s.g, gfS); teamScore = [gfS.score[0] | 0, gfS.score[1] | 0]; }
  if (s.mo && motoView) { motoView.apply(s.mo); if (motoView.riding() && player && player.alive) { const bike = motoView.mine(); if (bike) player.pos.set(bike.x, bike.y, bike.z); } }
  for (const ev of s.ev) netEvent(ev);
  for (const row of s.e) {
    const [id, x, y, z, yaw, pitch, w, fl, hp, ping, crouch = 0, sh] = row;
    const e = o.ents.get(id); if (!e) continue;
    e.ping = ping; e.hp = hp; e.onGround = !!(fl & 4); e.regenOn = !!(fl & 16); // 16: regenerando (servidor novo)
    if (row.length > 15) unpackCheats(e, row[15], row[16], row[17]);
    if (typeof sh === 'number') applyShieldSnap(e, sh);
    syncDownRow(e, row);
    if (e === player) continue;
    const alive = !!(fl & 1);
    if (alive && !e.alive) { e.alive = true; e.model.group.visible = true; e.model.group.scale.setScalar(e.zt ? e.model.group.userData.size || 1 : 1); e.buf = []; e.pos.set(x, y, z); }
    else if (!alive && e.alive) { e.alive = false; e.deathAt = gameTime; }
    if (w !== e.weapon) {
      setWeapon(e, w);
      const W = WEAPONS[w];
      if (W && e.alive) { e.switchDur = isKnife(w) ? MELEE.draw : isSaber(w) ? 0.22 : W.heavy ? 0.7 : 0.35; e.switchEnd = gameTime + e.switchDur; } // saque visível pros outros (só visual)
    }
    e.invulnUntil = fl & 2 ? gameTime + 0.15 : 0; e.reloadEnd = fl & 8 ? gameTime + 0.15 : 0;
    if ((fl & 8) && !e.wasRl) { e.reloadStartT = gameTime; const W = WEAPONS[w]; if (W && !W.shellReload && !W.melee) at3(e.pos, () => reloadSfx(W, distVol(e.pos) * 0.5, e.pos.distanceTo(player.pos), stereoPan(e.pos))); } e.wasRl = !!(fl & 8);
    if (e.wasRl !== !!e.natalRl) { natalReloadFx(e, !e.wasRl); e.natalRl = e.wasRl; }
    e.buf.push({ t: now, x, y, z, yaw, crouch: crouchAmount(crouch) });
    if (e.buf.length > 30) e.buf.shift();
  }
}
const entOf = (id) => (online ? online.ents.get(id) : null);
function remoteMuzzle(e) { return center(e, 1.3).add(new V3(Math.sin(e.yaw) * 1.0, -0.25, Math.cos(e.yaw) * 1.0)); }
const NET_SHOOTER = { sh: 1, ml: 1, dl: 2, yl: 2, el: 2, cl: 1, rk: 2, sk: 2 }; // índice do id de quem disparou em cada evento
function netEvent(ev) {
  const o = online, k = ev[0];
  if (k === 'door' && surv) {
    const door = (currentMap.survival && currentMap.survival.doors || []).find((d) => d.id === ev[1]);
    surv.open.add(ev[1]); for (const id of ev[4] || []) surv.areas.add(id);
    applyDoorLeaf(ev[1], true); syncSurvivalSpace();
    const buyer = entOf(ev[2]);
    if (buyer) acceptPurse(buyer, ev[3], ev.length > 5 ? ev[5] : null);
    if (buyer === player) paintSurvPurse();
    flashMsg(`${door ? door.name : 'Porta'} aberta`); sfx.pickup();
    return;
  }
  { const si = NET_SHOOTER[k]; const se = si && entOf(ev[si]); if (se && se.model) setExpression(se.model, 'angry', 0.5); } // cara de brava de quem atirou/golpeou
  if (INV_EVENTS.has(k)) { invEvent(ev); return; } // Invasão
  if (k === 'spts' || k === 'spap' || k === 'sgun' || k === 'sbox' || k === 'ldk' || k === 'dnw') { survNet(ev); return; }
  if (k === 'sh') {
    const [, sid, w, , ends] = ev; if (sid === o.myId) return; const e = entOf(sid); if (!e) return; const W = WEAPONS[w];
    const dist = e.pos.distanceTo(player.pos), pan = stereoPan(e.pos), vol = distVol(e.pos) * 0.7;
    at3(e.pos, () => { gunShot(W, vol, dist, pan, e.pap ? (e.pap[w] | 0) : 0); if (W.pump) sfx.pump(vol * 0.7, 0.3); if (W.bolt) playSniperBolt(W, vol * 0.75, dist, pan); }); if (W.revolver) bumpWorldCyl(e, w, !!W.akimbo);
    e.invulnUntil = 0; const mz = remoteMuzzle(e); if (W.spin) e.mgShotT = gameTime;
    e.tpKick = Math.min(0.45, (e.tpKick || 0) + (W.recoil || 0.02) * tpKickScale(W.key) * 4);
    ends.slice(0, 4).forEach(([x, y, z, hit]) => { const end = new V3(x, y, z); tracer(mz, end, !!W.beam); puff(end, hit ? 0xff9fb0 : 0xffffff); });
    const hs = ev[5] || []; for (const q of hs) bulletHole({ p: { x: q[0], y: q[1], z: q[2] }, n: { x: q[3], y: q[4], z: q[5] }, out: !!q[6] }, true); // furos da bala que atravessou parede
    if (hs.length) sfx.wallPen(vol);
  } else if (k === 'h') {
    const [, tid, aid, hp, head] = ev; const t = entOf(tid), a = entOf(aid); if (!t) return;
    const prevHp = t.hp; t.hp = hp; t.flashUntil = gameTime + 0.12; t.lastAttacker = a || null;
    if (t === player) { hurtFlash(); const dealt = ev[5] ?? Math.max(0, prevHp - hp); if (hp > 0 && dealt > 0) noteHit(ev.length > 7 ? ev[7] : a && a !== player && !a.fog ? a.pos : null); if (a && a !== player && dealt > 0) noteFlinch(dealt); sfx.oink(0.8, 1.15); } else if (Math.random() < 0.3) sfx.oink(distVol(t.pos) * 0.6, 1.3);
    if (aid === o.myId && t !== player) { if (hp > 0 && !(survOn() && t.zt)) feedbackHit({ head: !!head, wall: !!((ev[6] || 0) & 1) }); if (head) sfx.headshot(); else sfx.hit(); if (training()) dmgPopup(t, ev[5] ?? Math.max(0, prevHp - hp), !!head); }
  } else if (k === 'td') { // tampa levou dano: [id, hp, quebrada, dano segurado]
    const e = entOf(ev[1]); if (!e) return;
    const was = !!e.shieldBroken, blocked = ev[4] || 0;
    e.shieldHp = ev[2]; e.shieldBroken = !!ev[3];
    if (e === player && blocked > (e.shieldBlocked || 0) && !e.shieldMedal && blocked >= SHIELD.medalAt) { e.shieldMedal = true; feedbackMedal('Muralha', 'segurou o churrasco'); }
    e.shieldBlocked = Math.max(e.shieldBlocked || 0, blocked);
    if (e.shieldBroken && !was) { sfx.tampaBreak(e === player ? 1 : distVol(e.pos)); if (e.isPlayer) { fp.breakT = 1.1; flashMsg('A tampa quebrou! Ficou na pistola.'); } }
    else if ((ev[2] || 0) < SHIELD.hp) sfx.tampa(e === player ? 0.5 : distVol(e.pos) * 0.55);
    if (e.shieldBroken && isShieldW(e.weapon)) setWeapon(e, (e.slots && e.slots[1]) ?? PISTOL);
    else syncShieldWorn(e);
  } else if (k === 'tb') { // porrada ou investida de outra pessoa (o dano vem no 'h')
    const e = entOf(ev[1]); if (!e || e === player) return;
    e.swingT = 0; e.swingKind = ev[2] ? 'charge' : 'bash'; at3(e.pos, () => sfx.tampaBash(distVol(e.pos)));
    if (ev[2]) e.shieldDashUntil = gameTime + SHIELD.charge.time;
  } else if (k === 'ml') { // golpe de faca de alguém: animação + som (o dano vem nos eventos 'h'/'k')
    const [, id, kind, hit] = ev; const e = entOf(id); if (!e) return; const kn = MELEE_KINDS[kind] || 'slash';
    if (e === player) { if (hit) sfx.knifeHit(1); return; }
    e.swingT = 0; e.swingKind = kn; e.invulnUntil = 0; at3(e.pos, () => { sfx.knife(distVol(e.pos) * 0.8, kn); if (hit) sfx.knifeHit(distVol(e.pos) * 0.7); });
  } else if (k === 'dn') {
    const e = entOf(ev[1]); if (!e || e === player || !e.model) return;
    if (e.emote) { resetVictoryPose(e.model); setWeapon(e, e.weapon); }
    e.emote = danceId(ev[2]); e.emoteT = 0;
    if (e.emote === XIEXIE_DANCE && e.pos) xiexieSfx.play(distVol(e.pos)); // quem está perto ouve mais alto
  } else if (k === 'k') {
    // ev[7] (servidor novo): 1 = faca, 2 = faca pelas costas. ev[3] vem como pistola pra clientes antigos.
    // ev[8] (servidor novo): killstreak 'p' míssil, 'h' Gavião, 'x' nuke. Gavião e nuke não contam pra sequência (Gavião vale 25 pts).
    const [, aid, tid, w0, head, aK, tD, mk, ks, fx = 0] = ev; const a = entOf(aid), t = entOf(tid); if (!t) return; const w = mk === 4 ? W_GAS : mk === 3 ? W_BOMB : mk ? KNIFE : w0, back = mk === 2; // ev[9]: 1 pela parede, 2 collateral; mk 3 = botijão da Bomba, mk 4 = botijão do mapa
    if (t.zt) { // Invasão: zumbi caiu (sem bacon; feed só pro chefão)
      if (a) a.kills = aK; t.alive = false; t.hp = 0; t.deathAt = gameTime; t.respawnAt = Infinity; sfx.die(distVol(t.pos) * 0.7);
      if (isBoss(t.zt)) addKillFeed(a, t, w, head, back);
      if (a === player) { sfx.kill(); if (!survOn() && ks !== 'h' && ks !== 'x' && ks !== 'a') notePlayerKill(t, !!head); if (w >= 0 && w < WEAPONS.length) noteWeaponKill(player, w); }
      return;
    }
    if (a) a.kills = aK; t.deaths = tD; t.mgSpinOn = false; t.alive = false; t.hp = 0; t.deathAt = gameTime; t.respawnAt = compOn() || brOn() ? Infinity : gameTime + respawnDelay(); t.lastAttacker = a || null; t.killW = w; t.killBack = back;
    { const named = a && a !== t && a.name ? a.name : ''; const row = !named && aid && o.lobby && o.lobby.players && o.lobby.players.find((p) => p.id === aid); t.killerName = named || (row && row.name) || (ks === 'fog' ? 'Névoa Assombrada' : ''); }
    if (w === -2) { t.fxDeath = t.deathAt; return; } // trocou de time (sem bacon)
    const nemAtk = ks === 'fog' ? null : a;
    if (t === player) noteNemesisKill(nemAtk, t);
    addKillFeed(a, t, w, head, back, ks === 'fog' ? 'Névoa Assombrada' : KS_KILL_NAME[ks] || null, fx); sfx.die(t === player ? 1 : distVol(t.pos));
    if (t !== player) noteNemesisKill(nemAtk, t);
    if (a === player && t !== player) { sfx.kill(); if (ks === 'h' || ks === 'x' || ks === 'g' || ks === 'a') { if (ks === 'h' || ks === 'g') feedbackAward(HELI.points); } else { notePlayerKill(t, !!head, fx); if (w >= 0) noteWeaponKill(player, w); } }
    if (t.down) { t.down = false; t.downBlend = 0; }
    if (t === player) { const swap = pauseSwapQuiet(); if (!swap && a && a !== player) revengeName = a.name; onPlayerDeath(swap || brOn() ? { keepAim: true } : undefined); if (!swap) showStamp(w); player.charging = false; arcLine.visible = arcMark.visible = false; }
  } else if (k === 'ar') {
    const e = entOf(ev[1]); if (!e || !armsMode()) return;
    e.armsStage = ev[2]; e.armsKills = ev[3];
    if (ev[4]) equipArmsLocal(e);
  } else if (k === 'xw') { // X1: arma nova pra quem ainda está de pé
    const w = ev[1]; if (!WEAPONS[w]) return;
    for (const e of entities) if (e.alive) equipX1Local(e, w);
    flashMsg(`Nova arma: ${WEAPONS[w].short}`);
  } else if (k === 'sp') {
    const [, id, pos, yaw, prim, sq] = ev; const e = entOf(id); if (!e) return;
    e.pos.set(pos[0], pos[1], pos[2]); e.vel.set(0, 0, 0); e.crouch = 0; e.hp = 100; e.alive = true; e.invulnUntil = e.spawnLock = gameTime + INVULN; resetRegen(e);
    if (armsMode()) equipArmsLocal(e);
    else if (x1Mode()) { e.x1Side = pos[0] < 0 ? 0 : 1; equipX1Local(e, prim); }
    else if (gfLive()) { equipGunfight(e, prim); e.hp = GF.HP; e.respawnAt = Infinity; setWeapon(e, prim); }
    else if (survOn()) { e.down = false; e.downBlend = 0; e.primary = prim; e.reloadEnd = 0; e.switchEnd = 0; e.nades = NADE.spawnWith; e.stunUntil = 0; resetShield(e); }
    else if (compOn()) { e.reloadEnd = 0; e.switchEnd = 0; e.stunUntil = 0; e.flashUntil = 0; resetShield(e); if (!e.slots || e.slots.length < 3) e.slots = [PISTOL, PISTOL, KNIFE]; setWeapon(e, e.slots.includes(e.weapon) ? e.weapon : e.slots[0]); }
    else if (brOn()) { e.primary = prim; e.secondary = PISTOL; e.melee = KNIFE; e.slots = [prim, PISTOL, KNIFE]; e.mag = WEAPONS.map((x) => x.mag); e.reserve = WEAPONS.map((x) => x.reserve); resetDrums(e); e.reloadEnd = 0; e.switchEnd = 0; e.nades = 0; e.smokeNades = 0; e.stunNades = 0; e.stunUntil = 0; e.flashUntil = 0; resetShield(e); setWeapon(e, prim); }
    else { e.primary = prim; e.secondary = e.secondary ?? PISTOL; e.melee = e.melee ?? KNIFE; e.slots = [prim, e.secondary, e.melee]; e.mag = WEAPONS.map((x) => x.mag); e.reserve = WEAPONS.map((x) => x.reserve); resetDrums(e); e.reloadEnd = 0; e.switchEnd = 0; e.nades = NADE.spawnWith; e.smokeNades = clientPower('smoke') ? 1 : 0; e.stunNades = clientPower('stun') ? SHOCK.spawnWith : 0; e.stunUntil = 0; e.mgSpin = 0; e.mgHeat = 0; e.mgHot = false; e.mgWant = false; e.mgFiring = false; e.mgSpinOn = false; resetShield(e); setWeapon(e, prim); }
    if (e === player) { keys.Space = false; eggSplatUntil = 0; player.sq = sq; player.yaw = yaw + Math.PI; player.pitch = 0; player.flinch = null; player.respawnAt = Infinity; player.onGround = true; $('stamp').classList.remove('show'); $('teamPick').classList.add('hidden'); if (brOn()) player.onGround = false; if (!x1Mode() && !armsMode() && !survOn() && !compOn() && !gfLive() && !brOn()) { player.nextPrimary = prim; const handLoad = clampLoadout(prim, selectedSecondary, selectedMelee, activeWeapons()); player.secondary = handLoad.secondary; player.melee = handLoad.melee; player.slots = [prim, player.secondary, player.melee]; player.kit = kitsNow().kits; for (const i of player.slots) player.mag[i] = gunOf(player, i).mag; spawnedClass = classIndex; const hand = pauseSwapWeapon >= 0 && player.slots.includes(pauseSwapWeapon) ? pauseSwapWeapon : spawnHold === 'melee' ? player.melee : spawnHold === 'secondary' ? player.secondary : prim; if (player.slots.includes(hand)) setWeapon(player, hand); } onPlayerRespawn(); if (pauseSwapQuiet()) { flashMsg('Nasceu de novo com o equipamento novo'); pauseSwapWeapon = -1; pauseSwapUntil = performance.now() + 800; if (state === 'paused') resume(); } }
    else { e.yaw = yaw; e.model.group.visible = true; e.model.group.scale.set(1, 1, 1); e.buf = [{ t: performance.now() / 1000 - INTERP_DELAY, x: pos[0], y: pos[1], z: pos[2], yaw }]; }
  } else if (k === 'pk') { const p = pickups[ev[1]]; if (p) { p.active = !!ev[2]; p.mesh.visible = p.active; } }
  else if (k === 'sk') { const [, pid, oid, op, vel] = ev; const owner = entOf(oid); spawnShock({ net: true, pid, owner, pos: a3v(op), vel: a3v(vel) }); if (oid !== o.myId && owner) at3(owner.pos, () => sfx.toss(distVol(owner.pos))); } // pau de choque lançado
  else if (k === 'sx') { const s = shocks.find((x) => x.pid === ev[1]); if (s) { s.wait = false; stickShock(s, { x: ev[2][0], y: ev[2][1], z: ev[2][2] }, { x: ev[3][0], y: ev[3][1], z: ev[3][2] }); } } // fincou (posição do servidor)
  else if (k === 'sz') { const s = shocks.find((x) => x.pid === ev[1]); const v = (ev[2] || []).map(entOf).filter(Boolean); if (s && s.stuck) shockPulseFx(s, v); else for (const t of v) t.stunUntil = Math.max(t.stunUntil || 0, gameTime + shockStun(t)); } // pulso (o dano vem nos 'h')
  else if (k === 'se') { const i = shocks.findIndex((x) => x.pid === ev[1]); if (i >= 0) removeShock(i); }
  else if (k === 'nd') {
    const [, pid, oid, op, vel, pk] = ev; const mesh = pk ? makePokeball() : makeCup(1.15); scene.add(mesh); const owner = entOf(oid);
    grenades.push({ net: true, poke: !!pk, pid, owner, pos: a3v(op), vel: a3v(vel), explodeAt: gameTime + (pk ? POKE.fuse : NADE.fuse), mesh, spin: new V3(rand(-8, 8), rand(-4, 4), rand(-8, 8)), lastBounce: 0 });
    if (oid !== o.myId && owner) { at3(owner.pos, () => sfx.toss(distVol(owner.pos))); if (!pk) playGrenadeVoice('granada', nadeEarVol(owner.pos, 60), 0.3); } // Pokébola (pk) não tem a voz
  } else if (k === 'pke') { // Pokébola abriu (o servidor já matou quem foi engolido)
    const [, pid, pos, ids] = ev; const i = grenades.findIndex((x) => x.pid === pid); if (i >= 0) { scene.remove(grenades[i].mesh); grenades.splice(i, 1); }
    pokeOpenFx(a3v(pos), ids.map((id) => entOf(id)).filter(Boolean));
  } else if (k === 'dl') { // disco de alguém: voa aqui com a mesma conta; o servidor corrige em cada quique
    const [, pid, oid, pos, dir] = ev; spawnDiscFx({ net: true, pid, owner: entOf(oid), pos: a3v(pos), dir: a3v(dir), bounces: 0, t: 0 });
    if (oid !== o.myId) sfx.disco(distVol(a3v(pos)));
  } else if (k === 'db') { const d = discs.find((x) => x.pid === ev[1]); if (d) { d.pos.copy(a3v(ev[2])); d.dir.copy(a3v(ev[3])); d.bounces = ev[4]; } }
  else if (k === 'dx') { const i = discs.findIndex((x) => x.pid === ev[1]); if (i >= 0) removeDisc(i, a3v(ev[2]), !!ev[3]); }
  else if (k === 'yl') {
    const [, pid, oid, pos, dir] = ev; const d = a3v(dir);
    spawnRay({ net: true, pid, owner: entOf(oid), pos: a3v(pos), dir: d, bounces: 0, t: 0, traveled: 0 });
    if (oid !== o.myId) sfx.ray(distVol(a3v(pos)));
  } else if (k === 'yb') { const r = rays.find((x) => x.pid === ev[1]); if (r) { r.pos.copy(a3v(ev[2])); r.dir.copy(a3v(ev[3])); r.bounces = ev[4]; } }
  else if (k === 'bm' && ev[2] === 'y') {
    const i = rays.findIndex((x) => x.pid === ev[1]); if (i >= 0) { dropRayMesh(rays[i].mesh); rays.splice(i, 1); }
    const at = a3v(ev[3]); rayBurst(at); if (player) at3(at, () => sfx.rayHit(clamp(1 - at.distanceTo(player.pos) / 28, 0.2, 1)));
  }
  else if (k === 'el') { // ovo de alguém (estilingue é quase mudo: só ouve quem está perto)
    const [, pid, oid, pos, vel, kk] = ev; spawnEggFx({ net: true, pid, owner: entOf(oid), pos: a3v(pos), vel: a3v(vel), k: kk || 0, t: 0 });
    if (oid !== o.myId) sfx.estilingue(distVol(a3v(pos)) * 0.2);
  } else if (k === 'ex') { // ovo quebrou: [, pid, pos, acertou, normal|0]
    const i = eggs.findIndex((x) => x.pid === ev[1]); if (i >= 0) { scene.remove(eggs[i].mesh); eggs.splice(i, 1); }
    const at = a3v(ev[2]); eggBreakFx(at, !!ev[3]); if (!ev[3] && Array.isArray(ev[4])) eggStain(at, a3v(ev[4]));
  }
  else if (k === 'cl') { const [, oid, list] = ev; for (const [pid, pos, vel] of list || []) spawnCornFx({ net: true, pid, owner: entOf(oid), pos: a3v(pos), vel: a3v(vel), t: 0 }); } // grãos de alguém (o som veio no 'sh')
  else if (k === 'gl') { const [, pid, oid, pos, vel] = ev; spawnGiftFx({ net: true, pid, owner: entOf(oid), pos: a3v(pos), vel: a3v(vel), t: 0 }); if (oid !== o.myId) sfx.saco(distVol(a3v(pos))); }
  else if (k === 'rk') {
    const [, pid, oid, pos, dir] = ev; const start = a3v(pos), d = a3v(dir);
    const mesh = makeRocket(ev[5] ? 1.7 : 1.5); scene.add(mesh); mesh.position.copy(start); mesh.lookAt(start.clone().add(d));
    rockets.push({ net: true, pid, owner: entOf(oid), pos: start, dir: d, mesh, born: gameTime, nextSmoke: 0, spd: ev[5] || 0, tank: !!ev[5] });
  } else if (k === 'bm' && ev[2] === 'c') { // pipoca do Lança-Milho (o servidor já deu o dano)
    const [, pid, , c] = ev; const i = pid ? corns.findIndex((x) => x.pid === pid) : -1; if (i >= 0) { scene.remove(corns[i].mesh); corns.splice(i, 1); }
    popFx(a3v(c));
  } else if (k === 'bm' && ev[2] === 's') { // presente do Saco (o servidor já deu o dano)
    const [, pid, , c] = ev; const i = pid ? gifts.findIndex((x) => x.pid === pid) : -1; if (i >= 0) { scene.remove(gifts[i].mesh); gifts.splice(i, 1); }
    giftFx(a3v(c));
  } else if (k === 'cy') {
    const c = gasSim && gasSim.list[ev[1]]; if (!c) return;
    c.phase = ev[2]; c.hp = ev[3];
    if (c.phase === 1) c.explodeAt = ev[4]; else if (c.phase === 2) c.respawnAt = ev[4]; else { c.explodeAt = 0; c.respawnAt = 0; }
    if (gasView) gasView.sync(c);
  } else if (k === 'bm' && ev[2] === 'g') {
    const at = a3v(ev[3]); blastFx(at, GAS.blast.radius);
    const c = gasSim && gasSim.list[ev[4]]; if (c) { c.phase = 2; c.hp = 0; if (gasView) gasView.sync(c); }
  } else if (k === 'bm') {
    const [, pid, kind, c] = ev;
    const list = kind === 'n' ? grenades : rockets; const i = list.findIndex((x) => x.pid === pid && pid); if (i >= 0) { scene.remove(list[i].mesh); list.splice(i, 1); }
    if (kind === 'n') playGrenadeVoice('banana', nadeEarVol(a3v(c)), 0.25); // só o Copo Bomba (não míssil/foguete)
    blastFx(a3v(c), kind === 'm' ? 7 : kind === 'n' ? NADE.radius : kind === 'p' ? PREDATOR.radius : WEAPONS[3].rocket.radius);
    if (kind === 'p') shake = Math.max(shake, 0.9);
  }
  else if (k === 'hl') netHeliSpawn(ev);
  else if (k === 'hh') { const h = netHelis.get(ev[1]); if (h) h.hp = ev[2]; }
  else if (k === 'hx') netHeliDown(ev[1], ev[2]);
  else if (k === 'mk') { if (ev[1] === o.myId) feedbackMedal('Collateral', `${ev[2]} de uma bala só`); } // várias mortes num tiro só (servidor)
  else if (k === 'gs') { const h = netHelis.get(ev[1]); if (h && h.owner !== player) { const from = h.pos.clone(); from.y -= 1.6; tracer(from, a3v(ev[2]), !!ev[3]); (ev[3] ? sfx.sniper : sfx.uzi)(distVol(h.pos) * 0.5); } } // tiro do Chopper de outro jogador
  else if (k === 'al') netAc130Spawn(ev);
  else if (k === 'ah') { const h = netGunships.get(ev[1]); if (h && h.alive) h.hp = ev[2]; }
  else if (k === 'ae') netAc130Down(ev[1], !!ev[2]);
  else if (k === 'as') { const h = netGunships.get(ev[1]); if (h && h.owner !== player) { const end = a3v(ev[2]); const kind = ev[3] | 0; const mode = kind === 2 ? 'caldeirao' : kind === 1 ? 'panela' : 'espeto'; ac130Fx(ac130Port(h), end, mode, false); } }
  else if (k === 'hs') { const h = netHelis.get(ev[1]); if (h) { const from = h.pos.clone(); from.y -= 0.4; tracer(from, a3v(ev[2]), false); sfx.rifle(distVol(h.pos) * 0.45); } }
  else if (k === 'nk') { const [, oid, at] = ev; if (oid !== o.myId) { netNukeAt = at; nukeRiderDone = false; const e = entOf(oid); flashMsg(`${e ? e.name : 'Alguém'} puxou o rádio · Fim da chapa`); showNukeCount(Math.max(1, Math.ceil(at - gameTime))); } }
  else if (k === 'nb') { netNukeAt = 0; nukeRiderDone = true; dropNukeRider(); if (!nukeAt) hideNuke(); sfx.boom(1); shake = Math.max(shake, 1.2); nukeFlash(); window.__nukeBooms = (window.__nukeBooms || 0) + 1; } else if (k === 'zc') {
    const [, team, s0, s1, nz, caps] = ev; teamScore = [s0, s1];
    for (const [id, c] of caps || []) { const e = entOf(id); if (e) e.caps = c; }
    onZoneCaptured(team, { x: nz[0], y: nz[1], z: nz[2] });
  } else if (k === 'tm') { const e = entOf(ev[1]); if (e) { applyTeam(e, ev[2]); if (e === player) refreshModeHud(); } }
  else if (k === 'bc') { // bacon comido (servidor): [, morto, quem comeu, vida nova]
    const [, did, eid, hp] = ev; const d = entOf(did), e = entOf(eid);
    if (e && hp != null) e.hp = hp; baconEaten(d && d.bacon && d.bacon.on ? d.bacon : null, e);
  }
  else if (k === 'mgs') { const e = entOf(ev[1]); if (e && e !== player) { const was = e.mgSpinOn; e.mgSpinOn = !!ev[2]; if (e.mgSpinOn && !was) sfx.mgStart(distVol(e.pos) * 0.6); else if (!e.mgSpinOn && was) sfx.mgStop(distVol(e.pos) * 0.5); } } // minigun de outro jogador embalando/parando
  else if (k === 'br') { if (brView && brView.active) brView.apply(ev[1]); }
  else if (k === 'bpd' || k === 'bpx' || k === 'bpc' || k === 'bpf' || k === 'bpt') { if (brPowers) brPowers.onEvent(ev); } // BR: poderes raros (item no chão, efeitos, estalo e esfarelar)
  else if (k === 'brk') { if (brView && brView.active) { brView.rock(ev[1], ev[3], ev[4]); const e = entOf(ev[2]); if (e && e !== player) at3(e.pos, () => sfx.toss(distVol(e.pos))); else if (e === player) sfx.toss(0.6); } }
  else if (k === 'brx') { if (brView) brView.rockGone(ev[1]); if (ev[2] === online.myId) flashMsg('Tomou uma pedrada!'); }
  else if (k === 'brm') { flashMsg(ev[1]); msgTimer = 2.6; }
  else if (k === 'mo') { if (ev[2] === online.myId) flashMsg(ev[3] === 2 ? 'Moto sem gasolina' : ev[3] ? 'Na moto · WASD dirige · mouse mira · F desce' : 'Desceu da moto'); }
  else if (k === 'mh') { if (motoView) { const bike = motoView.list.find((x) => x.id === ev[1]); if (bike) bike.hp = ev[2]; } }
  else if (k === 'wd') showGroundGun(ev[1], ev[2], ev[3], ev[4], ev[5], ev[6], ev[7], ev[8]);
  else if (k === 'wx') removeGroundGun(ev[1]);
  else if (k === 'wc') clearGroundGuns();
  else if (k === 'ww') applyWield(entOf(ev[1]), ev[2], ev[3], ev[4], ev[5], ev[6], ev[7]);
  else if (k === 'gns') applyGunSkins(entOf(ev[1]), ev[2], ev[3], ev[4], ev[5], ev[6]);
  else if (k === 'bb') { if (bombS) onBombEvent(ev.slice(1)); } // Modo Bomba (servidor novo)
  else if (k === 'gf') onGfEvent(ev.slice(1));
  else if (k === 'swg') {
    const e = entOf(ev[1]); if (!e || e === player) return;
    e.swingT = 0; e.invulnUntil = 0; saberSfx.swing(ev[2] === 2 ? 1.25 : 1);
  } else if (k === 'sdp') {
    const e = entOf(ev[1]); if (!e || e === player) return;
    e.swingT = 0; saberSfx.dash();
  } else if (k === 'ssp') {
    const e = entOf(ev[1]); if (!e) return;
    e.saberSpinUntil = gameTime + (Number(ev[2]) || 0.48); if (e !== player) saberSfx.spin();
  } else if (k === 'sbb') {
    const e = entOf(ev[1]); if (!e) return;
    e.saberBlocking = !!ev[2]; if (e.saber) e.saber.blocking = !!ev[2];
  } else if (k === 'sbl') {
    const owner = entOf(ev[2]); if (!owner || blades.some((b) => b.pid === ev[1])) return;
    spawnBladeLocal(owner, a3v(ev[3]), { x: ev[4][0], z: ev[4][2] }, SABER_KIT.single.throw);
    blades[blades.length - 1].net = true; blades[blades.length - 1].pid = ev[1];
  } else if (k === 'sbr') {
    const b = blades.find((x) => x.pid === ev[1]); if (!b) return;
    b.phase = 'back'; if (ev[2]) b.pos.copy(a3v(ev[2]));
  } else if (k === 'sbx') {
    const i = blades.findIndex((x) => x.pid === ev[1]); if (i >= 0) endBladeLocal(i, !!ev[2]);
  } else if (k === 'srd') {
    const list = ev[1] === 'r' ? rockets : ev[1] === 'd' ? discs : ev[1] === 'e' ? eggs : ev[1] === 's' ? gifts : corns;
    const proj = list.find((x) => x.pid === ev[2]); if (!proj) return;
    if (ev[4]) proj.pos.copy(a3v(ev[4]));
    const nd = a3v(ev[5]);
    if (proj.dir && proj.dir.copy) proj.dir.copy(nd);
    if (proj.vel) proj.vel.copy(nd).multiplyScalar(Math.max(0.01, proj.vel.length() || 16));
    if (ev[6]) proj.owner = entOf(ev[3]);
    if (proj.mesh && proj.mesh.lookAt) proj.mesh.lookAt(proj.pos.clone().add(nd));
  } else if (k === 'spr') {
    const at = a3v(ev[3]); saberSparks(at, ev[2] === 2 ? 16 : 8);
    if (ev[2] === 2) saberSfx.parry(true); else if (ev[2] === 3) saberSfx.spinHit(); else saberSfx.clash();
  } else if (k === 'j') { remoteEnt(ev[1]); }
  else if (k === 'jkn') { const e = entOf(ev[1]); if (e === player) applyHeldKnife(ev[2]); else applyWorldKnife(e, ev[2]); }
  else if (k === 'jsn') { const e = entOf(ev[1]); if (e === player) applyHeldSniper(ev[2]); else applyWorldSniper(e, ev[2]); }
  else if (k === 'jgn') { const e = entOf(ev[1]); if (e === player) applyHeldGun(ev[2], ev[3]); else applyWorldGun(e, ev[2], ev[3]); }
  else if (k === 'l') { removeEnt(ev[1]); }
  else if (k === 'gr') { applyGr(entOf(ev[1]), ev[2], ev[3], ev[4], ev[5], ev[6], ev[7], ev[8], ev[9], ev[10], ev[11], ev[12]); }
  else if (k === 'tn') {
    const mesh = ev[3] === 'flash' ? makeFlashMesh() : makeTacticalMesh(); scene.add(mesh);
    tacticals.push({ net: true, id: ev[1], kind: ev[3], pos: a3v(ev[4]), vel: a3v(ev[5]), mesh, explodeAt: gameTime + (ev[3] === 'flash' ? COMP.FLASH_FUSE : COMP.SMOKE_FUSE), spin: new V3(rand(-6, 6), rand(-3, 3), rand(-6, 6)), lastBounce: 0 });
  } else if (k === 'tx') {
    const pos = a3v(ev[3]); const i = tacticals.findIndex((n) => n.net && n.id === ev[1]);
    if (i >= 0) { scene.remove(tacticals[i].mesh); tacticals.splice(i, 1); }
    if (ev[2] === 'flash') blindFromFlash(pos, ev[4] || []);
    else { const cloud = makeSmokeCloud(pos); scene.add(cloud.group); smokes.push(cloud); at3(pos, () => sfx.pop(distVol(pos))); }
  }
  else if (k === 'ga') { const e = entOf(ev[1]); if (e) { e.armor = ev[2] | 0; e.helmet = !!ev[3]; } }
}
function personalEvent(ev) {
  const p = player; if (!p) return;
  if (ev[0] === 'grn') { flashMsg(ev[1] || 'Não deu.'); return; }
  if (ev[0] === 'pts') {
    const seq = ev.length > 3 ? ev[3] | 0 : 0;
    const changed = acceptPurse(p, ev[1], ev.length > 3 ? ev[3] : null);
    if (ev[2] && (changed || (p._pursePop | 0) < seq)) { p._pursePop = seq; survPop(ev[2]); }
    paintSurvPurse();
    return;
  }
  if (ev[0] === 'doorNo') { const msg = DOOR_FAIL[ev[1]]; if (msg) flashMsg(msg); return; }
  if (ev[0] === 'hno') { flashMsg(ev[1] || 'Não deu.'); if (player && player.hPend && player.hCd) delete player.hCd[player.hPend]; if (player) player.hPend = null; return; }
  if (ev[0] === 'heal') { p.hp = ev[1]; return; }
  if (ev[0] === 'pos') { p.pos.set(ev[1][0], ev[1][1], ev[1][2]); p.vel.set(0, 0, 0); }
  else if (ev[0] === 'pxw') { pauseSwapLast = performance.now() - (PX_COOLDOWN - (ev[1] | 0)) * 1000; flashMsg(`Espera ${ev[1]} s pra trocar de arma de novo`); } // servidor recusou a troca que derruba
  else if (ev[0] === 'inv') invSetInv(ev[1] || []); // Invasão: inventário de poderes
  else if (ev[0] === 'pkb') { const had = p.pokeballs || 0; p.pokeballs = ev[1]; if (ev[1] > had) { flashMsg(`Pokébola na mão (${ev[1]}) · Q joga`); sfx.pickup(); } }
  else if (ev[0] === 'mgn') grantMinigun(p); // servidor deu a minigun (código no chat)
  else if (ev[0] === 'gtam' && ev[1]) flashMsg(ev[1]); // CJ05, LGPD, BIG
  else if (ev[0] === 'bpw' || ev[0] === 'bps') { if (brPowers) brPowers.onEvent(ev); } // BR: meu slot de poder / efeito em mim
  else if (ev[0] === 'kn') { const [x, y, z] = ev[1]; p.vel.x += x; p.vel.z += z; p.vel.y = Math.max(p.vel.y, y); p.onGround = false; lastKnock = gameTime; }
  else if (ev[0] === 'egg') { if (p.alive) eggSplat(Number(ev[1]) || EGG.splat); } // levou ovada: tela suja (evento pessoal do servidor)
  else if (ev[0] === 'skn') p.stunNades = ev[1] | 0; // servidor confirma as cargas do pau de choque
  else if (ev[0] === 'ndn') p.nades = ev[1] | 0; // servidor recusou o copo (choque): devolve a contagem
  else if (ev[0] === 'svno') survDenied(ev);
  else if (ev[0] === 'got') {
    const [, type, hp, nades] = ev; sfx.pickup(); p.hp = hp; p.nades = nades; if (type === 'ammo') refillAmmo(p); if (ev[4] != null) p.stunNades = ev[4];
    const back = type === 'health' && p._soulFlash && gameTime - p._soulFlash < 0.4;
    flashMsg(type === 'health' ? (back ? 'A alma voltou · +50 de vida' : '+50 de vida') : type === 'grenade' ? `+1 Copo Bomba (${p.nades}/${NADE.max})${clientPower('stun') ? ` · Pau de choque ${p.stunNades || 0}/${SHOCK.max}` : ''}` : p.primary === 3 ? `Munição! +${invMode() ? INV_AMMO.rockets : 1} foguete${invMode() ? 's' : ''} (${p.reserve[3]}/${invMode() ? Math.ceil(WEAPONS[3].reserve * INV_AMMO.reserveMul) : WEAPONS[3].reserve})` : 'Munição cheia!');
  }
}
function onlineEnd(m) {
  if (getAccount()) setTimeout(() => loadMe(), 3500); // com conta: confere o saldo de Docoins uma vez por fim de partida (o servidor já gravou), sem polling
  dropNukeRider(); // o fim online já veio do servidor; só tira o docão se o 'nb' não tiver passado
  const o = online; stopInspect(true); stopEmote(); // a mira com zoom continua na câmera lenta
  if (state === 'over' || !player) return;
  o.endMsg = m; beginMatchEnding();
  for (const [id, , k, d] of m.board) { const e = entOf(id); if (e) { e.kills = k; e.deaths = d; } }
  for (const r of m.board) { const e = entOf(r[0]); if (e && r[6] != null) e.caps = r[6]; }
  const w = m.board[0];
  invClosePick();
  if (isInvasion(m.mode) || isSurvivalMode(m.mode, m)) { $('winner').dataset.tone = m.inv && m.inv.won ? 'won' : 'lost'; $('winner').textContent = invEndText(); }
  else if (m.mode === 'dom' || isArmsRace(m.mode) || m.mode === 'bomb' || isComp(m.mode) || m.mode === GF_MODE) { teamScore = m.ts || teamScore; if (isArmsRace(m.mode)) armsWinner = entOf(m.winner); setTeamWinner(m.winTeam ?? -1); }
  else if (isBR(m.mode) && m.br) { const ws = (m.br.winners && m.br.winners.length ? m.br.winners : [m.br.winner]), names = ws.map((id) => { const x = entOf(id); return x ? x.name : '—'; }).join(' + '); $('winner').textContent = ws.includes(o.myId) ? (m.br.duo ? `Vocês são os ${m.br.title}s! 🐷🐷🏆` : `Você é o ${m.br.title}! 🐷🏆`) : `${m.br.title}: ${names}`; }
  else $('winner').textContent = w && w[0] === o.myId ? 'Você venceu! 🏆' : `${w ? w[1] : '???'} venceu!`;
  const rows = entities.filter((e) => !e.zt).sort((a, b) => scoreOf(b) - scoreOf(a) || a.deaths - b.deaths);
  const teamGame = m.mode === 'dom' || isArmsRace(m.mode) || m.mode === 'bomb' || isComp(m.mode) || m.mode === GF_MODE, winTeam = m.winTeam ?? -1;
  const tied = !isBR(m.mode) && !isInvasion(m.mode) && !isSurvivalMode(m.mode, m) && !teamGame && m.board.length > 1 && m.board[0][2] === m.board[1][2] && m.board[0][3] === m.board[1][3];
  if (tied) $('winner').textContent = 'Empate!';
  const outcome = isInvasion(m.mode) || isSurvivalMode(m.mode, m) ? (m.inv && m.inv.won ? 'win' : 'loss') : teamGame ? (winTeam < 0 ? 'draw' : player.team === winTeam ? 'win' : 'loss') : isBR(m.mode) && m.br ? (m.br.winner === o.myId || (m.br.winners || []).includes(o.myId) ? 'win' : 'loss') : tied ? 'draw' : w && w[0] === o.myId ? 'win' : 'loss';
  matchEnding.dance = outcome === 'win' && playerWonMatch({ mode: m.mode, rows, teamW: winTeam, invWon: m.inv && m.inv.won });
  $('finalboard').innerHTML = isBR(m.mode) && m.br ? brBoardHtml(m) : boardHtml();
  if (brView) brView.stop();
  if (brPowers) brPowers.stop();
  if (motoView) motoView.stop();
  motoEngine.stop();
  if (player && player.shieldBlocked > 0) $('finalboard').insertAdjacentHTML('beforeend', `<p class="shieldend">Dano segurado na tampa: ${Math.round(player.shieldBlocked)}</p>`);
  if (Array.isArray(m.mapBoxes) && m.mapBoxes.includes(o.myId)) $('finalboard').insertAdjacentHTML('beforeend', '<p class="overnote">🌽 Top 4 da sala: você ganhou 1 caixote pra abrir no Brechó.</p>');
  $('overMap').innerHTML = `Mapa: <b>${escapeHtml(getMap(m.map).name)}</b> · próximo: <b>${escapeHtml(getMap(m.next).name)}</b>`;
  $('overChat').classList.remove('hidden');
  renderLobby();
  presentMatchResult(outcome);
  const h = o.myId === o.hostId; $('againBtn').classList.toggle('hidden', !h); $('nextMapBtn').classList.toggle('hidden', !h); $('overWait').classList.toggle('hidden', h);
}
// entrou no meio de uma partida de Dominação: escolhe o time antes de nascer
function showTeamPick(ents) {
  const c = [0, 0]; for (const e of ents) if (e.id !== online.myId && (e.team === 0 || e.team === 1)) c[e.team]++;
  $('teamPickErr').textContent = ''; $('teamPick').classList.remove('hidden');
  deathUnlock = true; if (document.pointerLockElement) document.exitPointerLock(); // mouse livre (não pausa)
  teamButtons($('teamPickBtns'), -1, (t) => { online.net.send({ t: 'team', team: t }); lockPointer(); }, c);
}
// botões do fim de jogo: offline como antes; online só o anfitrião reinicia
$('againBtn').onclick = () => (online ? online.net.send({ t: 'start', map: online.mapId }) : startGame(currentMap.id));
$('nextMapBtn').onclick = () => (online ? online.net.send({ t: 'start', map: online.endMsg ? online.endMsg.next : 'random' }) : startGame(nextOfflineMap()));
function placeSocialHud() {
  const kf = $('killfeed'); if (!kf) return;
  if (!document.body.classList.contains('dead')) { kf.style.top = ''; return; }
  const tl = $('tl'); kf.style.top = Math.round((tl ? tl.getBoundingClientRect().bottom : 72) + 8) + 'px';
}
function paintVoiceMarks() {
  document.querySelectorAll('[data-pid]').forEach((el) => {
    const id = +el.dataset.pid; if (!id) return;
    el.classList.toggle('talking', voiceTalking(id));
    el.classList.toggle('vmuted', voiceMuted(id));
  });
}
initChat({
  send: (m) => { if (online && online.net) online.net.send(m); else if (m && m.t === 'say' && state === 'playing') { if (!invMode() && !x1Mode() && !compOn() && !gfLive() && !armsMode()) { if (isPokeCode(m.text)) grantPokeball(); if (isMiniCode(m.text)) grantMinigun(); const g1 = ksGrupo1.matchChatCode(m.text); if (g1) bankStreak(g1); const _kt = String(m.text || '').trim().toLowerCase(); if (['carepackage', 'juggernaut', 'dogs', 'dragonfire', 'swarm', 'emp'].includes(_kt)) bankStreak(_kt); } const msg = player && !compOn() && applyCheatText(player, m.text, gameTime); if (msg) flashMsg(msg); } }, // offline: o chat só serve pros códigos. Competitivo sempre vale Elo, então o código não entra. Online, a sala é que recusa quando está valendo Elo.
  teamMode: () => socialTeam(),
  me: () => {
    if (!online) return player ? { id: 0, name: player.name, team: -1, dead: !player.alive } : null;
    const id = online.myId;
    const row = online.lobby && online.lobby.players.find((p) => p.id === id);
    return { id, name: (player && player.name) || (row && row.name) || 'Você', team: player ? player.team : (row ? row.team : -1), dead: !!(state === 'playing' && player && !player.alive) };
  },
  shouldLock: () => state === 'playing' && !!player && player.alive && $('pause').classList.contains('hidden') && $('teamPick').classList.contains('hidden'),
  lockPointer,
  clearKeys: () => { for (const k in keys) keys[k] = false; mouseDown = false; rightDown = false; utilArm = null; if (player) player.charging = false; },
  nemesis: (id) => {
    if (!id) return false;
    const e = online && online.ents ? online.ents.get(id) : entities.find((x) => x.id === id);
    return isNemesis(e);
  },
});
initVoice({
  send: (m) => { if (online && online.net) online.net.send(m); },
  teamMode: () => socialTeam(),
  teamOnly: () => socialVoiceTeamOnly(),
  myId: () => (online && online.myId) || 0,
  onChange: paintVoiceMarks,
});
$('lb').addEventListener('click', (ev) => {
  const row = ev.target.closest('[data-pid]'); if (!row || !online) return;
  const id = +row.dataset.pid; if (!id || id === online.myId) return;
  voiceToggleMute(id); paintVoiceMarks();
});
$('lobbyPlayers').addEventListener('click', (ev) => {
  const row = ev.target.closest('tr[data-pid]'); if (!row || !online) return;
  const id = +row.dataset.pid; if (!id || id === online.myId) return;
  voiceToggleMute(id); paintVoiceMarks();
});
document.querySelectorAll('.invite').forEach(bindInvite);
// link ?sala=ABCD entra direto
{ const sala = new URLSearchParams(location.search).get('sala'); if (sala) joinRoom(sala); }

// ============================================================
//  Modo Bomba (PROTÓTIPO) — "Planta o Botijão". Regras em shared/bomb.js (iguais no servidor).
//  Offline: este cliente roda stepBomb e aplica explosão/renascimento. Online: o servidor manda o estado no snapshot ('b')
//  e os eventos 'bb'; aqui só desenha (sites, botijão, bipe, HUD, faixas e kill feed).
// ============================================================
const PLANT_PHRASES = [(a, s) => `${a} plantou o botijão no ${s}!`, (a, s) => `${a} abriu o gás no ${s}!`, (a, s) => `${a} deixou o churrasco armado no ${s}!`, (a, s) => `${a} acendeu a churrasqueira no ${s}!`];
const DEFUSE_PHRASES = [(a) => `${a} desarmou o botijão!`, (a) => `${a} fechou o registro do gás!`, (a) => `${a} salvou o churrasco!`, (a) => `${a} apagou o carvão a tempo!`];
const BOOM_PHRASES = [(t) => `${t} virou churrasco no botijão`, (t) => `${t} foi assado no gás`, (t) => `${t} voou com a explosão do botijão`, (t) => `${t} virou torresmo no estouro`];
const bombGfx = { sites: [], bomb: null, back: null, beepAt: 0, ledT: 0, fire: null, bannerT: 0, tickAt: 0 };
const byBid = (id) => (id ? entities.find((e) => e.id === id) : null);
const isBomb = () => plantOn() && !!bombS && !!bombL;
function bombLock(p) { return isBomb() && !!p && (bombFrozen(bombS) || (p.useHold && bombCanUse(bombS, p, bombL.sites))); }
function gfLock(p) { return gfLive() && !!p && gunfightFrozen(gfS); }
function setupBomb(layout, S) {
  clearBombGfx(); bombL = layout; bombS = S; teamScore = S.score;
  bombGfx.sites = layout.sites.map((s) => { const g = makeSiteMark(s.name); g.position.set(s.x, s.y, s.z); scene.add(g); return g; });
  bombGfx.bomb = makeBotijao(1.3); bombGfx.bomb.visible = false; scene.add(bombGfx.bomb);
  bombGfx.back = makeBotijao(0.55); bombGfx.back.visible = false; scene.add(bombGfx.back);
}
function clearBombGfx() {
  for (const g of bombGfx.sites) scene.remove(g); bombGfx.sites = [];
  for (const k of ['bomb', 'back']) if (bombGfx[k]) { scene.remove(bombGfx[k]); bombGfx[k] = null; }
  if (bombGfx.fire) { scene.remove(bombGfx.fire.mesh); bombGfx.fire = null; }
  for (const id of ['bombhud', 'bProg', 'bombBanner', 'siteMark0', 'siteMark1', 'bombMark']) { const el = $(id); if (el) el.classList.add('hidden'); }
  $('timer').style.color = '';
}
// Bomba: na preparação escolhe uma das cinco classes. Vale na hora. B fecha/abre. G solta o mouse.
let bombPick = false, compBuy = false;
function applyGr(e, cash, armor, helm, s0, s1, s2, w, nades, smoke, flash, kit) {
  if (!e) return;
  e.cash = cash | 0; e.armor = armor | 0; e.helmet = !!helm;
  e.slots = [s0, s1, s2]; e.primary = e.nextPrimary = s0; e.secondary = e.nextSecondary = s1; e.melee = e.nextMelee = s2;
  if (nades != null) e.nades = nades | 0;
  if (smoke != null) e.smokeNades = smoke | 0;
  if (flash != null) e.flashNades = flash | 0;
  if (kit != null) e.defuseKit = !!kit;
  fillGun(e, s0); fillGun(e, s1); fillGun(e, s2);
  if (e.alive) setWeapon(e, e.slots.includes(w) ? w : s0);
  if (e === player && compBuy) paintCompBuy();
}
function paintCompBuy() {
  if (!player || !$('cBuy')) return;
  $('cBuyCash').textContent = cashLabel(player.cash);
  const pistol = bombS && isPistolRound(bombS.round);
  $('cBuyNote').textContent = pistol ? 'Rodada de pistola: sem fuzil. Copo Bomba, fumaça, flashbang e o kit de desarmar continuam na loja.' : 'Quem morre perde a arma, o colete, as granadas e o kit. A grana fica. O kit de desarmar corta o tempo no botijão.';
  const arm = $('cBuyArmor'); arm.innerHTML = '';
  for (const [kind, label, cost] of [['vest', 'Colete', COMP.VEST], ['helmet', 'Capacete', COMP.HELM], ['kit', 'Kit colete+capacete', COMP.KIT], ['defuseKit', 'Kit de desarmar', COMP.KIT_DEFUSE], ['nade', 'Copo Bomba', COMP.NADE], ['smoke', 'Fumaça', COMP.SMOKE], ['flash', 'Flashbang', COMP.FLASH]]) {
    const have = kind === 'nade' ? (player.nades | 0) : kind === 'smoke' ? (player.smokeNades | 0) : kind === 'flash' ? (player.flashNades | 0) : null;
    const b = document.createElement('button'); b.type = 'button';
    if (kind === 'defuseKit' && player.defuseKit) { b.textContent = `${label} · comprado`; b.disabled = true; }
    else b.textContent = have == null ? `${label} · $${cost}` : `${label} · $${cost} · ${have}`;
    b.onclick = () => tryCompBuy(kind); arm.appendChild(b);
  }
  const list = $('cBuyList'); list.innerHTML = '';
  let cat = '';
  for (const row of shopRows(!!pistol)) {
    if (row.cat !== cat) { cat = row.cat; const h = document.createElement('b'); h.textContent = cat; list.appendChild(h); }
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `${row.name} <small>$${row.price}</small>`;
    b.onclick = () => tryCompBuy(row.id); list.appendChild(b);
  }
}
function openCompBuy() {
  if (!player || !isBomb() || !compOn() || !bombFrozen(bombS)) return;
  compBuy = true; paintCompBuy(); $('cBuy').classList.remove('hidden');
  deathUnlock = true; if (document.pointerLockElement) document.exitPointerLock();
}
function closeCompBuy() {
  if (!compBuy) return; compBuy = false; if ($('cBuy')) $('cBuy').classList.add('hidden');
  if (state === 'playing' && player && player.alive && document.pointerLockElement !== canvas) lockPointer();
}
function updateCompBuy() {
  if (!compBuy) return;
  if (!isBomb() || !compOn() || !bombFrozen(bombS)) { closeCompBuy(); return; }
  const left = Math.max(0, bombS.phaseEnd - gameTime);
  $('cBuyClock').textContent = `loja fecha em ${Math.ceil(left)} s`;
  $('cBuyCash').textContent = cashLabel(player.cash);
}
function tryCompBuy(what) {
  if (!compOn() || !player || !bombS || !bombFrozen(bombS)) { flashMsg('A loja só abre na preparação.'); return; }
  if (online) { netEv(['by', what]); return; }
  const pistol = isPistolRound(bombS.round);
  const util = what === 'nade' || what === 'smoke' || what === 'flash';
  const r = what === 'defuseKit' ? buyDefuseKit(player) : util ? buyUtil(player, what) : typeof what === 'string' ? buyArmor(player, what) : buyWeapon(player, what | 0, pistol);
  if (!r.ok) { flashMsg(r.why || 'Não deu.'); return; }
  if (r.id != null) { applyBuy(player, r); setWeapon(player, player.weapon); }
  paintCompBuy(); sfx.pickup();
}
function renderBLoad() {
  paintPair('bLoadList', 'bLoadGun', LIVE_HINT);
}
function openBombPick() {
  if (!player || !isBomb() || !bombFrozen(bombS)) return;
  bombPick = true; document.body.classList.add('bombpick'); renderBLoad(); $('bLoad').classList.remove('hidden');
  window.__bombPicks = (window.__bombPicks || 0) + 1;
}
function closeBombPick() {
  if (!bombPick) return; bombPick = false; document.body.classList.remove('bombpick'); $('bLoad').classList.add('hidden');
  if (state === 'playing' && player && player.alive && document.pointerLockElement !== canvas && deathUnlock) lockPointer();
}
function updateBLoad() {
  if (!bombPick) return; if (!isBomb() || !bombFrozen(bombS)) { closeBombPick(); return; }
  const left = Math.max(0, bombS.phaseEnd - gameTime); $('bLoadFill').style.width = (100 * left / BOMB.PREP).toFixed(1) + '%';
  $('bLoadT').textContent = `rodada começa em ${Math.ceil(left)} s`;
}
function bombEquipNow() { equipClassNow(player); }
//  Modo Invasão 🎃 (cliente): core offline, eventos (offline e do servidor), zumbis, decoração, névoa, HUD,
//  poderes (G usa · X troca) e painel de troca de arma nas pausas entre waves. Regras em shared/invasion.js.
// ============================================================
function invView() { return online ? invNet : inv ? coreView(inv) : null; }
function makeShapeEnt(face) {
  const skin = getSkin(face && face.skin);
  const e = { name: (face && face.name) || ZOMBIES.shape.name, isPlayer: false, zt: 'shape', skinId: skin.id, float: !!skin.float, floatPh: Math.random() * 6, shirt: (skin.shirt && skin.shirt.color) || '#d8261c', tag: '#f2f4f8', pos: new V3(), vel: new V3(), yaw: 0, pitch: 0, crouch: 0, onGround: true, hp: ZOMBIES.shape.hp, maxHp: ZOMBIES.shape.hp, alive: true,
    kills: 0, deaths: 0, invulnUntil: 0, weapon: 0, primary: 0, slots: [0], mag: WEAPONS.map(() => 0), reserve: WEAPONS.map(() => 0), reloadEnd: 0, nextFire: 0, switchEnd: 0,
    respawnAt: Infinity, deathAt: 0, fxDeath: 0, flashUntil: 0, nades: 0, stunUntil: 0, walk: 0, team: 1, caps: 0, gunKills: WEAPONS.map(() => 0), lastAttacker: null, pose: '', isZombie: true };
  e.model = makeDocao(skin); e.model.group.userData.size = 1; scene.add(e.model.group);
  colorSabers(e.model.guns, saberColor);
  e.tagSprite = nameSprite(e.name, e.tag); e.model.group.add(e.tagSprite);
  e.bubble = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 14), new THREE.MeshBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.25, depthWrite: false }));
  e.bubble.position.y = 1; e.bubble.visible = false; e.model.group.add(e.bubble);
  setWeapon(e, (face && face.w) | 0);
  return e;
}
function makeZombieEnt(type, name, parts) {
  const mutant = type === 'mutant' && parts && parts.length === 2;
  const st = mutant ? mutantProfile(parts[0], parts[1]) : (ZOMBIES[type] || ZOMBIES.walker);
  const e = { name: name || st.name, isPlayer: false, zt: type, parts: mutant ? parts.slice() : null, size: st.size, pos: new V3(), vel: new V3(), yaw: 0, pitch: 0, crouch: 0, onGround: true, hp: st.hp, maxHp: st.hp, alive: true,
    kills: 0, deaths: 0, invulnUntil: 0, weapon: KNIFE, primary: KNIFE, slots: [KNIFE], mag: WEAPONS.map(() => 0), reserve: WEAPONS.map(() => 0), reloadEnd: 0, nextFire: 0, switchEnd: 0,
    respawnAt: Infinity, deathAt: 0, fxDeath: 0, flashUntil: 0, nades: 0, stunUntil: 0, walk: 0, shirt: '#7d5228', team: 1, caps: 0, gunKills: WEAPONS.map(() => 0), lastAttacker: null };
  e.model = mutant ? makeMutant(parts[0], parts[1]) : makeZombie(type); scene.add(e.model.group); return e;
}
// zumbi: só visual (offline o core move; online vem do servidor)
function updateZombie(z, dt) {
  const m = z.model;
  if (!z.alive) { if (m && m.group && m.group.userData.cast) { m.group.visible = false; return; } if (m && dieZombie(m, z, gameTime)) m.group.visible = false; if (z.soulMesh) z.soulMesh.group.visible = false; return; }
  if ((z.zt === 'shape' || (m.group && m.group.userData.cast)) && m && m.legs) {
    if (z.remote) interpRemote(z);
    m.group.visible = true; animateBot(z, dt);
    if (z.pose === 'suck') m.group.rotation.x = 0.85;
    return;
  }
  if (z.remote) interpRemote(z);
  m.group.visible = true; z.stunned = z.stunUntil > gameTime;
  animateZombie(m, z, dt, gameTime, gameTime < z.flashUntil);
  docaoLod(z);
  voiceZombie(z);
}
function voiceZombie(z) {
  if (!player || !z.pos) return;
  if (z.voiceAt == null) z.voiceAt = gameTime + ((z.id || 0) % 8) * 0.45;
  if (gameTime < z.voiceAt) return;
  const d = z.pos.distanceTo(player.pos);
  const crying = (z.zt === 'cry' || (z.parts && z.parts.includes('cry'))) && z.pose === 'cry';
  const bossClose = isBoss(z.zt) && d < 16;
  if (d > (crying ? 40 : 28)) { z.voiceAt = gameTime + 0.7; return; }
  let kind = 'idle', vol = distVol(z.pos) * (isBoss(z.zt) ? 0.72 : 0.48);
  let wait = (isBoss(z.zt) ? 2.1 : 3.2) + Math.random() * 2.2;
  if (crying) { kind = 'cry'; vol = distVol(z.pos) * 0.95; wait = 1.3 + Math.random() * 0.85; }
  else if (bossClose) { kind = 'near'; vol = distVol(z.pos) * (d < 7 ? 1 : 0.84); wait = (d < 7 ? 1.1 : 1.75) + Math.random() * 0.65; }
  const voiceZt = z.zt === 'mutant' && z.parts ? (crying ? 'cry' : z.parts[0]) : z.zt;
  if (invasionSfx.voice(voiceZt, vol, kind)) z.voiceAt = gameTime + wait;
  else z.voiceAt = gameTime + 0.35;
}
function killZombieLocal(t, a, wIdx, head, back) {
  t.alive = false; t.hp = 0; t.deaths++; t.deathAt = gameTime; t.respawnAt = Infinity; t.fxDeath = t.deathAt;
  if (a && a !== t && !a.zt) { a.kills++; if (!online && a.fun) notePodiumKill(a.fun, { head, knife: isKnife(wIdx), dist: a.pos && t.pos ? Math.hypot(a.pos.x - t.pos.x, a.pos.z - t.pos.z) : 0 }); }
  sfx.die(distVol(t.pos) * 0.7);
  if (a && a.isPlayer) { sfx.kill(); if (!survOn()) notePlayerKill(t, head); if (wIdx >= 0) noteWeaponKill(a, wIdx); }
  if (isBoss(t.zt)) addKillFeed(a, t, wIdx, head, back);
  if (inv) inv.onZombieDeath(t, a);
}
// ---------- core offline ----------
function startInvasionOffline() {
  const fogSrc = { fog: true, name: 'Névoa Assombrada', zt: 'fog', isPlayer: false, pos: new V3(), kills: 0 }; // "atacante" da névoa (câmera de morte olha pro centro)
  inv = new InvasionCore({
    T: () => gameTime, P: PHYS, nav, size: currentMap.size, fall: () => currentMap && currentMap.fall, botDiff: () => botDiff,
    survival: survOn(),
    story: () => isHistoria(mode),
    deny: (_p, msg) => flashMsg(msg),
    specFor: survOn() ? (w, n) => getSurvivalWaveTuning(w, n) : null,
    players: () => entities.filter((e) => e.isPlayer),
    spawnZombie(type, pos, parts, face) { const z = type === 'shape' ? makeShapeEnt(face) : makeZombieEnt(type, null, parts); z.id = invZid++; z.pos.set(pos.x, pos.y, pos.z); z.yaw = Math.atan2(-pos.x, -pos.z); entities.push(z); return z; },
    spawnPoints: () => {
      if (!survivalMode() || !surv || !currentMap) return null;
      return unlockedZombieSpawns(currentMap, surv).map((s) => ({ x: s.x, z: s.z, y: groundAt(s.x, s.z, s.y + 0.35) })).filter((s) => !collides(s.x, s.y, s.z));
    },
    spawnAreas: () => {
      if (!survivalMode() || !surv || !currentMap || !currentMap.survival) return [];
      return currentMap.survival.areas.filter((a) => surv.areas.has(a.id)).map((a) => a.box);
    },
    storyBlocks: () => {
      if (!isHistoria(mode) || !survivalMode() || !surv || !currentMap || !currentMap.survival) return [];
      return currentMap.survival.areas.filter((a) => surv.areas.has(a.id)).map((a) => ({
        id: a.id,
        box: a.box,
        points: (a.zspawns || []).map((s) => ({ x: s[0], z: s[1], y: groundAt(s[0], s[1], (s[2] || 0) + 0.35) })).filter((s) => !collides(s.x, s.y, s.z)),
      }));
    },
    targetable: (p) => !!(p && !p.down),
    removeZombie(z) { scene.remove(z.model.group); entities = entities.filter((x) => x !== z); },
    hurtPlayer(p, dmg, src) { if (!src) fogSrc.pos.set(inv.fog.cx, p.pos.y, inv.fog.cz); damage(p, dmg, src || fogSrc, src ? KNIFE : W_NADE, false); },
    hurtZombie(z, dmg, by, kind) { damage(z, dmg, by, kind === 'fall' ? W_FALL : W_NADE, false); },
    knock(e, v) { e.vel.x += v.x; e.vel.z += v.z; e.vel.y = Math.max(e.vel.y, v.y); e.onGround = false; if (e.isPlayer) lastKnock = gameTime; },
    heal(p, hp) { const cap = isHistoria(mode) && passLv(p, 'porcao') ? passHp(passLv(p, 'porcao')) : 100; p.hp = Math.min(cap, p.hp + hp); if (p.soul) inv.cure(p); },
    revive(p, at, o) { p.reviveAt = at; p.reviveExact = !!(o && o.exact); p.respawnAt = gameTime; if (p.isPlayer && !p.alive) { respawn(p); if (o && o.hp) p.hp = Math.min(p.hp, o.hp); if (state === 'playing') lockPointer(); } },
    invChanged(p) { if (p.isPlayer) invSetInv(p.inv.map((k) => POWER_KEYS.indexOf(k))); },
    giveAmmo(p) { return !!p.isPlayer && refillAmmo(p); }, // caixa que o zumbi solta
    emit(ev) { invEvent(ev); },
    aimOf(p) { const d = new V3(); camera.getWorldDirection(d); return { o: camera.position.clone(), d }; },
    over(won) { const finale = !!(won && isHistoria(mode) && storyWaveCap() >= 30); if (finale) startStoryCut(); setTimeout(() => endGame(), finale ? 14000 : 1800); },
  });
  inv.start();
  const savedAdv = isHistoria(mode) ? readAdventureLocal() : null;
  if (savedAdv && applyAdventure(inv, [player], savedAdv)) { inv.notePowers(player.primary, player.secondary, player.melee); flashMsg(`Aventura retomada na wave ${savedAdv.wave}`); }
}
// ---------- eventos (core offline chama direto; online chegam no snapshot) ----------
const INV_EVENTS = new Set(['wv', 'za', 'zs', 'zx', 'zb', 'dp', 'dg', 'pw', 'pb', 'zh', 'zf', 'zp', 'cxr', 'soul', 'hoffer', 'hgot', 'hcast', 'hbuff', 'hsh', 'hpoffer', 'hpgot', 'hem', 'hbk', 'hest', 'hpi', 'hcas', 'qe']);
function invEvent(ev) {
  const k = ev[0], ent = (id) => (online ? entOf(id) : inv ? inv.zombies.find((z) => z.id === id) : null);
  const isMe = (id) => (online ? id === online.myId : !!player && id === player.id);
  if (k === 'wv') {
    const [, ph, w, x] = ev;
    if (ph === 0) { if (isHistoria(mode)) { storyCapN = 0; storyEggMirror = null; for (const g of eggPee) if (g.mesh) scene.remove(g.mesh); eggPee = []; clearStoryFire(); } invBanner(isHistoria(mode) ? 'HOTMILK À NOITE' : '🎃 INVASÃO', `Prepare-se! A wave 1 começa em ${survOn() ? getSurvivalWaveTuning(1).prep : INV.PREP} s · ${survOn() ? SURV.useLabel + ' usa a loja' : 'troque de arma no painel (B)'}`); }
    else if (ph === 1) {
      const bossName = x > 0 && ZOMBIES[BOSS_TYPES[x - 1]] ? ZOMBIES[BOSS_TYPES[x - 1]].name : '';
      const theme = ev[6] > 0 ? WAVE_THEMES[ev[6] - 1] : null;
      const late = w >= 13 && !bossName && !theme;
      const title = theme ? theme.name : `WAVE ${w}/${storyWaveCap()}`;
      const sub = theme ? (bossName ? `🎃 ${bossName} chegou · ${theme.blurb}` : theme.blurb) : bossName ? `🎃 ${bossName} chegou!` : w === 1 ? 'Os zumbis estão vindo da névoa!' : late ? 'Zumbis ferozes saíram da névoa.' : 'A névoa está fechando…';
      invBanner(title, sub, !!(bossName || theme)); sfx.incoming(0.9); invClosePick();
    }
    else if (ph === 2) { invBanner(`WAVE ${w} LIMPA!`, `Pausa de ${survOn() ? getSurvivalWaveTuning(w).gap : INV.BREAK} s · ${survOn() ? SURV.useLabel + ' usa a loja' : 'B troca de arma'}`); sfx.pickup(); if (player && player.alive) invOpenPick(); }
    else if (ph === 3) { invBanner(x ? 'VOCÊS SOBREVIVERAM! 🎃' : 'A HORDA VENCEU', x ? `Sobreviveram às ${storyWaveCap()} waves` : `Sobreviveu até a wave ${w}`, true); if (x && isHistoria(mode) && storyWaveCap() >= 30) startStoryCut(); }
  } else if (k === 'za') { const z = ent(ev[1]); if (z) { z.atkT = gameTime; z.voiceAt = gameTime + 0.7; if (player && z.pos.distanceTo(player.pos) < 25) invasionSfx.voice(z.zt, distVol(z.pos) * 0.9, 'bite'); } }
  else if (k === 'zs') { const [, id, style, p, v] = ev; const st = style | 0; const grav = st === 3 ? 0.35 : st === 4 ? 0.35 : st === 5 ? 0.12 : st === 8 ? 0.04 : st === 9 ? 0.12 : 1; const m = makeSpitMesh(st); m.position.set(...p); scene.add(m); invGfx.projs.set(id, { m, pos: a3v(p), vel: a3v(v), born: gameTime, spit: true, grav, home: st === 5, life: st === 8 ? 8 : st === 5 ? 4.5 : 4 }); if (player) tone('sawtooth', st === 3 ? 90 : st === 1 ? 160 : st === 2 ? 120 : 320, st === 3 ? 40 : st === 1 ? 90 : 140, 0.18, 0.12 * distVol(a3v(p))); }
  else if (k === 'zx') { const [, id, c, style] = ev; invKillProj(id); const at = a3v(c); const st = style | 0; invRing(at, st === 3 ? '#d6ff6a' : st === 1 ? '#ff8a1a' : st === 2 ? '#c8b830' : '#7dff4a', 0.2, st === 3 ? 3.8 : st === 1 ? 3.6 : st === 2 ? 3.0 : 1.8, 0.4); if (st === 1 || st === 3) blastFx(at, st === 3 ? 3.8 : 3.6); else { puff(at, st === 2 ? 0xc8b830 : 0x7dff4a); noise(0.2, st === 2 ? 500 : 900, 0.3 * distVol(at), 'bandpass'); } }
  else if (k === 'hoffer') { if (isMe(ev[1])) { player.hOffer = ev.slice(2); player.hPOffer = null; openHOffer(player.hOffer, 'up'); } }
  else if (k === 'hgot') {
    const e = isMe(ev[1]) ? player : (online ? entOf(ev[1]) : null);
    if (e) { if (!e.hUps) e.hUps = []; if (!e.hUps.includes(ev[2])) e.hUps.push(ev[2]); if (!e.hSel) e.hSel = ev[2]; }
    if (isMe(ev[1])) { player.hOffer = null; closeHOffer(); const u = HUPS[ev[2]]; flashMsg(u ? `${u.icon} ${u.name} ficou com você` : 'Upgrade'); if (state === 'playing' && player.alive) lockPointer(); }
  }
  else if (k === 'hpoffer') { if (isMe(ev[1])) { player.hPOffer = ev.slice(2); player.hOffer = null; openHOffer(player.hPOffer, 'pass'); } }
  else if (k === 'hpgot') {
    const e = isMe(ev[1]) ? player : (online ? entOf(ev[1]) : null);
    if (e) { if (!e.hPass) e.hPass = {}; e.hPass[ev[2]] = ev[3] | 0; if ((ev[5] | 0) > 100) e.hpCap = ev[5] | 0; if ((ev[4] | 0) > 0) e.hp = ev[4] | 0; e.hAnim = (HPASS[ev[2]] && HPASS[ev[2]].pose) || ''; e.hAnimUntil = gameTime + 0.75; }
    if (isMe(ev[1])) { player.hPOffer = null; closeHOffer(); const u = HPASS[ev[2]]; flashMsg(u ? `${u.icon} ${u.name} · ${RANKS[ev[3] | 0] || ''}` : 'Passiva'); historiaRing(player.pos, '#F7A531', 1.8); if (state === 'playing' && player.alive) lockPointer(); }
  }
  else if (k === 'hem') spawnHEmber(ev[1], ev[3], ev[2], ev[4], ev[5]);
  else if (k === 'hbk') { tone('triangle', 880, 1320, 0.08, 0.16); }
  else if (k === 'hest') { const at = a3v(ev.slice(1)); historiaRing(at, '#ffb347', ESTALO_R); puff(at, 0xffb347); }
  else if (k === 'hpi') { const z = ent(ev[1]); if (z && z.pos) puff(center(z, z.size || 1), 0xff4a1a); }
  else if (k === 'hcas') { const e = isMe(ev[1]) ? player : (online ? entOf(ev[1]) : null); if (e) { e.hImmuneUntil = gameTime + (+ev[2] || 0.45); historiaRing(e.pos, '#f4f7ff', 1.15); } }
  else if (k === 'qe') storyEggEvent(ev);
  else if (k === 'hcast') { historiaCastFx(ev); }
  else if (k === 'hbuff') {
    const e = isMe(ev[1]) ? player : (online ? entOf(ev[1]) : null);
    if (e && ev[2] === 'dmg') { e.hDmgUntil = gameTime + stretchDur(e, HUPS.bencao.dur); invRing(e.pos, '#ffe38a', 0.3, 2.4, 0.4); }
  }
  else if (k === 'hsh') { const e = isMe(ev[1]) ? player : (online ? entOf(ev[1]) : null); if (e) e.hShield = ev[2] | 0; }
  else if (k === 'zh') {
    const z = ent(ev[1]); const at = a3v(ev[2]); const rad = ev[3] > 0 ? +ev[3] : 11; const style = ev[4] | 0;
    const col = ['#a8c8ff', '#ff8a1a', '#c8b830', '#ff4ad0'][style] || '#a8c8ff';
    invRing(at, col, Math.min(1.2, rad * 0.18), rad, 0.55);
    if (style === 0) { const kind = z && z.zt === 'cry' ? 'cry' : 'howl'; if (!(z && invasionSfx.voice(z.zt, (z && z.zt === 'cry' ? 1 : 0.85) * distVol(at), kind))) tone('sawtooth', 90, 280, 0.35, 0.2 * distVol(at)); }
    else { noise(0.22, style === 2 ? 160 : style === 1 ? 80 : 220, 0.28 * distVol(at), 'lowpass'); if (style === 1) blastFx(at, Math.min(rad, 4.2)); }
  }
  else if (k === 'zf') { const z = entOf(ev[1]); if (z && z.model) { z.phaseUntil = ev[2] ? gameTime + 3 : 0; setGhostLook(z.model, !!ev[2] || z.zt === 'bossGhost'); } }
  else if (k === 'zp') { const z = ent(ev[1]); if (z) z.pose = ZPOSE[ev[2]] || ''; }
  else if (k === 'soul') {
    const who = (player && player.id === ev[1]) ? player : (online ? entOf(ev[1]) : entities.find((x) => x && x.id === ev[1]));
    if (who) { who.soul = ev[2] | 0; if (who === player) { who._soulFlash = gameTime; flashMsg(who.soul ? 'Sua alma foi sugada' : 'A alma voltou'); } }
  }
  else if (k === 'zb') { const at = a3v(ev[2]); blastFx(at, ZOMBIES.tank.boom.radius); invRing(at, '#ff7a1a', 0.5, ZOMBIES.tank.boom.radius, 0.5); }
  else if (k === 'dp') { const [, id, ki, p] = ev; invAddDrop(id, DROP_KEYS[ki], p); }
  else if (k === 'dg') { const [, id, pid, ki] = ev; const d = invGfx.drops.get(id); if (d) { scene.remove(d.m); invGfx.drops.delete(id); }
    if (DROP_KEYS[ki] === 'ammo') { if (pid && isMe(pid)) { if (online && player) refillAmmo(player); sfx.pickup(); flashMsg('📦 Munição!'); } } // offline o core já encheu (giveAmmo); online o servidor enche e a gente espelha
    else if (pid && isMe(pid)) { sfx.pickup(); flashMsg(`${POWERS[POWER_KEYS[ki]].icon} ${POWERS[POWER_KEYS[ki]].name}! · ${KEYS.useLabel} usa`); }
    else if (pid) { const e = online ? entOf(pid) : null; if (e && POWER_KEYS[ki] === 'revive') flashMsg(`✨ ${e.name} pegou uma Ressurreição`); } }
  else if (k === 'pw') invPowerFx(ev);
  else if (k === 'cxr') { // cruz: alguém levantou um aliado
    const who = online ? entOf(ev[1]) : player, by = online ? entOf(ev[2]) : null, c = invGfx.crosses.get(ev[1]);
    if (c) invRing(c.position, '#ffd24a', 0.4, 4, 0.8, 0.2); tone('triangle', 520, 1320, 0.6, 0.22);
    flashMsg(isMe(ev[1]) ? `✝ ${by ? by.name : 'Um aliado'} te reviveu! (sem vida extra)` : isMe(ev[2]) ? `✝ Você reviveu ${who ? who.name : 'o aliado'}!` : `✝ ${by ? by.name : 'Alguém'} reviveu ${who ? who.name : 'um aliado'}`);
  }
  else if (k === 'pb') { const [, id, c] = ev; invKillProj(id); const at = a3v(c); blastFx(at, POWERS.pumpkin.radius); invRing(at, '#ff8a1a', 0.5, POWERS.pumpkin.radius, 0.45); }
}
function invKillProj(id) { const p = invGfx.projs.get(id); if (p) { scene.remove(p.m); invGfx.projs.delete(id); } }
function invRing(at, color, from, to, life, y = 0.12) { const r = makeRing(color, from, to, life); r.position.set(at.x, (at.y || 0) + y, at.z); scene.add(r); invGfx.rings.push(r); }
function invAddDrop(id, kind, p) { if (invGfx.drops.has(id)) return; const m = makeDropMesh(kind); m.position.set(p[0], p[1], p[2]); scene.add(m); invGfx.drops.set(id, { m, kind, born: gameTime }); }
function invPowerFx(ev) {
  const [, ki, uid, p, d] = ev, kind = POWER_KEYS[ki], at = a3v(p), me = online ? uid === online.myId : true, user = online ? entOf(uid) : player;
  const v = player ? distVol(at) : 1;
  if (kind === 'pumpkin') { const [, , , , , pid, o, vel] = ev; const m = makePowerPumpkin(); m.position.set(...o); scene.add(m); invGfx.projs.set(pid, { m, pos: a3v(o), vel: a3v(vel), born: gameTime, nade: true }); sfx.toss(v); }
  else if (kind === 'howl') { invRing(at, '#a8c8ff', 0.5, POWERS.howl.radius, 0.6, 1); invRing(at, '#ffffff', 0.3, POWERS.howl.radius * 0.7, 0.45, 0.3); tone('sawtooth', 260, 520, 0.35, 0.25 * v); tone('sawtooth', 520, 200, 0.9, 0.22 * v, 0.3); shake = Math.max(shake, me ? 0.4 : 0.15); }
  else if (kind === 'potion') { invRing(at, '#5aff8a', 0.4, POWERS.potion.radius, 0.7); for (let i = 0; i < 14; i++) puff(at.clone().add(new V3(rand(-2, 2), rand(0.3, 2), rand(-2, 2))), 0x7dff9a); tone('sine', 520, 1040, 0.3, 0.2 * v); }
  else if (kind === 'lantern') { tone('sine', 880, 1320, 0.5, 0.15 * v); }
  else if (kind === 'ghost') { tone('sine', 700, 300, 0.7, 0.15 * v); if (me) flashMsg('👻 Fantasma! Os zumbis não te veem'); }
  else if (kind === 'revive') { invRing(at, '#ffd24a', 0.5, 12, 1.0, 0.2); tone('triangle', 520, 1560, 0.8, 0.25); flashMsg(`✨ ${user ? user.name : 'Alguém'} usou a Ressurreição! (${ev[5] || 0} de volta)`); }
  if (me && kind !== 'revive' && kind !== 'ghost') flashMsg(`${POWERS[kind].icon} ${POWERS[kind].name}`);
}
// inventário do jogador local (índices em POWER_KEYS)
function invSetInv(list) { invGfx.inv = list.map((i) => POWER_KEYS[i]).filter(Boolean); if (invGfx.sel >= invGfx.inv.length) invGfx.sel = Math.max(0, invGfx.inv.length - 1); invRenderSlots(); }
function invRenderSlots() {
  const el = $('invSlots'); if (!el) return; let h = '';
  for (let i = 0; i < INV.INV_MAX; i++) { const k = invGfx.inv[i]; h += `<div class="islot${k ? ' on' : ''}${k && i === invGfx.sel ? ' sel' : ''}" title="${k ? escapeHtml(POWERS[k].name + ' · ' + POWERS[k].desc) : 'vazio'}">${k ? POWERS[k].icon : ''}<small>${k ? escapeHtml(POWERS[k].name) : ''}</small></div>`; }
  el.innerHTML = h;
}
function invUsePower() {
  if (!player || !player.alive || !invGfx.inv.length) { if (player && player.alive) flashMsg('Sem poder · pegue os que caem dos zumbis'); return; }
  const slot = invGfx.sel, d = new V3(); camera.getWorldDirection(d); const o = camera.position.clone();
  if (invGfx.inv[slot] === 'revive' && !entities.some((e) => !e.zt && !e.alive && e !== player)) { flashMsg('✨ Ninguém pra reviver agora · guarde a Ressurreição'); return; }
  if (online) netEv(['pw', slot, v3a(o), v3a(d)]); else inv.usePower(player, slot, { o, d });
}
function invCycle() { if (invGfx.inv.length > 1) { invGfx.sel = (invGfx.sel + 1) % invGfx.inv.length; invRenderSlots(); const k = invGfx.inv[invGfx.sel]; flashMsg(`${POWERS[k].icon} ${POWERS[k].name} selecionado`); } }
// ---------- decoração de Halloween + névoa (só no modo Invasão) ----------
function invApplyLook(on) {
  if (invGfx.hal) { scene.remove(invGfx.hal); invGfx.hal.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); invGfx.hal = null; }
  if (!invGfx.fog) { invGfx.fog = makeFogWall(); scene.add(invGfx.fog.group); }
  invGfx.fog.group.visible = false;
  for (const c of invGfx.crosses.values()) scene.remove(c); invGfx.crosses.clear();
  for (const d of invGfx.drops.values()) scene.remove(d.m); invGfx.drops.clear(); for (const p of invGfx.projs.values()) scene.remove(p.m); invGfx.projs.clear(); for (const r of invGfx.rings) scene.remove(r); invGfx.rings.length = 0;
  for (const c of invGfx.cones.values()) c.parent && c.parent.remove(c); invGfx.cones.clear();
  if (!currentMap) return;
  if (on) { applyHalloweenPalette(scene, hemi, sun, currentMap); fpHemi.intensity = 1.2; invGfx.hal = buildHalloween(currentMap, nav, groundAt); scene.add(invGfx.hal); applyDecorLights(gfxCfg().decor); }
  else { applyPalette(scene, hemi, sun, currentMap); fpHemi.intensity = currentMap.palette.stars ? 1.25 : 1.8; }
  document.body.classList.toggle('invmode', !!on); invMusicOn(!!on);
  ['invhud', 'invPowers'].forEach((id) => $(id).classList.toggle('hidden', !on)); if (!on) document.body.classList.remove('invout', 'ghostfx'); if (!on) { $('invBoss').classList.add('hidden'); $('invOut').classList.add('hidden'); $('invBanner').classList.add('hidden'); const gh = $('graveHud'); if (gh) gh.classList.add('hidden'); clearGraveMarks(); invBannerT = 0; $('fogVeil').style.opacity = '0'; invClosePick(); const sp = $('sPrompt'); if (sp) sp.classList.add('hidden'); for (const id of ['papMark', 'boxMark', 'papCard']) { const m = $(id); if (m) m.classList.add('hidden'); } $('invWaveN').textContent = 'WAVE 1/20'; $('invWaveSub').textContent = ''; const msg = $('centermsg'); if (msg) msg.style.top = ''; }
  invGfx.inv = []; invGfx.sel = 0; invRenderSlots();
}
// ---------- por quadro ----------
let digCut = false, digThud = 0, digView = false, digWas = false;
function graveName(id) { return invCrossName(id); }
function graveRows() {
  const v = invMode() && !survOn() ? invView() : null;
  if (!v || !v.crosses) return [];
  return v.crosses.map((c) => ({ id: c.id, grave: { x: c.x, y: c.y, z: c.z }, revP: c.by ? c.prog / INV_CROSS.hold : 0, revBy: c.by || 0, name: invCrossName(c.id) }));
}
function nearestGrave(p) {
  if (!p || !p.pos || !invMode() || survOn()) return null;
  const c = (p === player) ? invCrossNear() : null;
  if (c) return { id: c.id, grave: { x: c.x, y: c.y, z: c.z }, revP: c.by ? c.prog / INV_CROSS.hold : 0, revBy: c.by || 0, name: invCrossName(c.id) };
  let best = null, bd = Infinity;
  for (const row of graveRows()) {
    if (row.id === p.id) continue;
    const dx = p.pos.x - row.grave.x, dy = (p.pos.y || 0) - (row.grave.y || 0), dz = p.pos.z - row.grave.z;
    const d = Math.hypot(dx, dz);
    if (d > INV_CROSS.range || Math.abs(dy) > INV_CROSS.reachY || d >= bd) continue;
    bd = d; best = row;
  }
  return best;
}
function markDiggers() {
  const ids = new Set();
  for (const row of graveRows()) if (row.revBy && row.revP > 0) ids.add(row.revBy);
  for (const e of entities) if (e && !e.isPlayer) e.digging = ids.has(e.id);
}
function clearGraveMarks() {
  digCut = false; digThud = 0; digWas = false;
  if (digView && ghost && player && player.alive) { ghost.model.group.visible = false; clearDigPose(ghost.model); }
  digView = false;
  const gh = $('graveHud'); if (gh) gh.classList.add('hidden');
}
function updateGraveView() {
  const mineId = online ? online.myId : player && player.id;
  const row = player && player.alive ? graveRows().find((r) => r.revBy === mineId && r.revP > 0) : null;
  if (!row || !player || !player.alive || state !== 'playing') {
    if (digView && ghost) clearDigPose(ghost.model);
    if (digView && ghost && player && player.alive) ghost.model.group.visible = false;
    digView = false;
    return;
  }
  const g = ensureGhost(player.skinId);
  g.model.group.visible = true;
  g.model.group.scale.set(1, 1, 1);
  g.model.group.position.set(player.pos.x, player.pos.y, player.pos.z);
  g.model.group.rotation.order = 'XYZ';
  g.model.group.rotation.set(0, player.yaw + Math.PI, 0);
  const hit = poseDig(g.model, gameTime);
  if (hit && gameTime > digThud) { digThud = gameTime + 0.7; puff(new V3(row.grave.x, (row.grave.y || 0) + 0.05, row.grave.z), 0x8a6840); noise(0.08, 180, 0.22); }
  const ang = player.yaw + 0.75;
  camera.position.set(player.pos.x + Math.sin(ang) * 3.3, player.pos.y + 1.6, player.pos.z + Math.cos(ang) * 3.3);
  camera.lookAt(player.pos.x, player.pos.y + 0.9, player.pos.z);
  if (fp.root) fp.root.visible = false;
  cookieReloadReset();
  digView = true;
}
function invTick(dt) {
  if (survOn()) survTick(dt);
  if (!invMode()) return;
  if (!online && inv && state === 'playing') inv.step(dt);
  const v = invView(); if (!v) return;
  if (invMusic && invMusic.on) { if (v.phase === 'over') invMusic.stop(3); else { invMusic.setLevel(v.phase === 'wave' ? (v.bossId || v.wave % INV.BOSS_EVERY === 0 ? 2 : 1) : 0); invMusic.tick(); } }
  if (invGfx.hal) invGfx.hal.userData.tick(gameTime);
  invGfx.fog.update(v.fog, gameTime, v.phase === 'wave' || v.phase === 'break');
  for (const d of invGfx.drops.values()) tickDrop(d.m, gameTime, d.born);
  invSyncCrosses(v);
  for (const [id, p] of invGfx.projs) {
    if (p.nade) { for (let s = 0; s < 2; s++) PHYS.stepNade(p.pos, p.vel, dt / 2); p.m.rotation.x += dt * 6; }
    else {
      if (p.home && player && player.alive) {
        const dx = player.pos.x - p.pos.x, dy = player.pos.y + 1 - p.pos.y, dz = player.pos.z - p.pos.z, L = Math.hypot(dx, dy, dz) || 1, sp = 6.5;
        p.vel.x += (dx / L * sp - p.vel.x) * 0.18; p.vel.y += (dy / L * sp - p.vel.y) * 0.18; p.vel.z += (dz / L * sp - p.vel.z) * 0.18;
      }
      p.vel.y -= SPIT_GRAV * (p.grav != null ? p.grav : 1) * dt; p.pos.addScaledVector(p.vel, dt);
    }
    p.m.position.copy(p.pos); if (gameTime - p.born > (p.life || 4.5)) invKillProj(id);
  }
  for (let i = invGfx.rings.length - 1; i >= 0; i--) if (tickRing(invGfx.rings[i], dt)) { scene.remove(invGfx.rings[i]); invGfx.rings.splice(i, 1); }
  // lanterna: cone na frente de quem usou
  const lit = new Set();
  for (const [id, left] of v.lanterns) {
    if (left <= 0) continue; const e = online ? entOf(id) : player; if (!e || !e.alive) continue; lit.add(id);
    let c = invGfx.cones.get(id); if (!c) { c = makeLanternCone(); invGfx.cones.set(id, c); scene.add(c); }
    if (e === player) { c.position.copy(camera.position).add(new V3(0, -0.25, 0)); c.quaternion.copy(camera.quaternion); }
    else { c.position.set(e.pos.x, e.pos.y + 1.4, e.pos.z); c.rotation.set(-(e.pitch || 0), e.yaw + Math.PI, 0, 'YXZ'); }
    c.material.opacity = 0.12 + Math.sin(gameTime * 20) * 0.03;
  }
  for (const [id, c] of invGfx.cones) if (!lit.has(id)) { scene.remove(c); invGfx.cones.delete(id); }
  // fantasma: jogadores transparentes (outros) / tela azulada (você)
  const meId = online ? online.myId : player && player.id;
  for (const [id, s] of v.lives) { const e = online ? entOf(id) : null; if (e && e !== player && e.model && !!e.ghostLook !== s.ghost) { e.ghostLook = s.ghost; setGhostLook(e.model, s.ghost); } }
  const me = v.lives.get(meId) || null;
  if (player) player.ghostOn = !!(me && me.ghost);
  document.body.classList.toggle('ghostfx', !!(me && me.ghost && player && player.alive));
  invHud(v, me, dt);
}
// cruz (Invasão Normal): uma por jogador sem vidas, posição e progresso vêm do core/snapshot
function invCrossName(id) { const e = online ? entOf(id) : (player && player.id === id ? player : null); return e ? e.name : 'Aliado'; }
function invSyncCrosses(v) {
  const seen = new Set();
  for (const c of v.crosses || []) {
    seen.add(c.id); let m = invGfx.crosses.get(c.id);
    if (!m) { m = makeCrossMesh(invCrossName(c.id)); invGfx.crosses.set(c.id, m); scene.add(m); }
    m.position.set(c.x, c.y, c.z); setCrossProgress(m, c.by ? c.prog / INV_CROSS.hold : 0); tickCross(m, gameTime);
  }
  for (const [id, m] of invGfx.crosses) if (!seen.has(id)) { scene.remove(m); invGfx.crosses.delete(id); }
}
// cruz mais perto de mim que dá pra reviver (mesma conta do core: raio no chão e altura)
function invCrossNear() {
  const v = invMode() && !survOn() && invView(); if (!v || !v.crosses || !v.crosses.length || !player || !player.alive) return null;
  const meId = online ? online.myId : player.id; let best = null, bd = 1e9;
  for (const c of v.crosses) { if (c.id === meId) continue; const d = Math.hypot(player.pos.x - c.x, player.pos.z - c.z); if (d <= INV_CROSS.range && Math.abs(player.pos.y - c.y) <= INV_CROSS.reachY && d < bd) { bd = d; best = c; } }
  return best;
}
let invBannerT = 0;
let storyTalk = 0;
function stopStoryNarrator() {
  storyTalk++;
  try { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); } catch (e) { /* sem voz */ }
}
function storyVoice() {
  try {
    const voices = speechSynthesis.getVoices();
    const pt = voices.filter((v) => /pt-BR/i.test(v.lang) || /^pt/i.test(v.lang || ''));
    return pt.find((v) => /felipe|daniel|ricardo|antonio|male|mascul/i.test(v.name)) || pt[0] || null;
  } catch (e) { return null; }
}
function speakStory(text) {
  if (typeof speechSynthesis === 'undefined' || !text) return;
  const token = ++storyTalk;
  try { speechSynthesis.cancel(); } catch (e) { /* sem voz */ }
  setTimeout(() => {
    if (token !== storyTalk) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'pt-BR'; u.rate = 0.9; u.pitch = 0.78; u.volume = 1;
      const voice = storyVoice(); if (voice) u.voice = voice;
      if (speechSynthesis.paused) speechSynthesis.resume();
      speechSynthesis.speak(u);
    } catch (e) { /* sem voz */ }
  }, 60);
}
function storyNarrate(wave, title, hint) {
  const line = storyLine(wave | 0);
  if (!line || !isHistoria(mode)) return;
  invBanner(title || 'Narrador', line, true);
  const b = $('invBanner');
  b.classList.add('narr');
  if (hint) { const s = document.createElement('span'); s.className = 'hint'; s.textContent = hint; b.appendChild(s); }
  invBannerT = 12;
  speakStory(line);
}
if (typeof speechSynthesis !== 'undefined') {
  speechSynthesis.getVoices();
  speechSynthesis.addEventListener('voiceschanged', () => speechSynthesis.getVoices());
}
function invBanner(title, sub, big = false) { const b = $('invBanner'); stopStoryNarrator(); b.classList.remove('narr'); b.innerHTML = `<b>${escapeHtml(title)}</b><span>${escapeHtml(sub || '')}</span>`; b.classList.remove('hidden'); b.classList.toggle('big', big); invBannerT = big ? 4 : 3; }
// escreve no DOM só quando o valor muda (antes o invHud reescrevia ~8 nós por frame: recalcula estilo/layout à toa)
const _domTxt = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };
const _domHtml = (el, v) => { if (el && el._hv !== v) { el._hv = v; el.innerHTML = v; } };
function invHud(v, me, dt) {
  if (invBannerT > 0) { invBannerT -= dt; if (invBannerT <= 0) $('invBanner').classList.add('hidden'); }
  const ph = v.phase;
  _domTxt($('invWaveN'), ph === 'prep' ? 'PREPARAÇÃO' : `WAVE ${Math.max(1, v.wave)}/${storyWaveCap()}`);
  const theme = ph === 'wave' && v.theme ? WAVE_THEMES[v.theme - 1] : null;
  _domTxt($('invWaveSub'), ph === 'wave' ? `${theme ? theme.name + ' · ' : ''}🧟 ${v.remaining} zumbi${v.remaining === 1 ? '' : 's'} restando` : ph === 'break' || ph === 'prep' ? `Próxima wave em ${Math.ceil(v.left)} s · ${survOn() ? SURV.useLabel + ' usa a loja' : 'B troca de arma'}` : ph === 'over' ? 'Fim' : '');
  $('timer').textContent = ph === 'wave' ? `🧟 ${v.remaining}` : ph === 'over' ? '—' : `${Math.ceil(v.left)} s`;
  // chefão
  const boss = v.bossId ? (online ? entOf(v.bossId) : inv && inv.zombies.find((z) => z.id === v.bossId)) : null;
  $('invBoss').classList.toggle('hidden', !(boss && boss.alive));
  if (boss && boss.alive) {
    const bossName = (ZOMBIES[boss.zt] && ZOMBIES[boss.zt].name) || boss.name || 'Chefão';
    _domTxt($('invBossName'), `🎃 ${bossName.toUpperCase()}`);
    { const w = (100 * Math.max(0, boss.hp) / (boss.maxHp || 1)).toFixed(1) + '%', f = $('invBossFill'); if (f.style.width !== w) f.style.width = w; }
  }
  // vidas
  if (me) _domHtml($('invLives'), `${'❤'.repeat(Math.max(0, me.lives))}<span class="lost">${'❤'.repeat(Math.max(0, INV.LIVES - me.lives))}</span>`);
  const out = !!(me && me.out && player && !player.alive);
  $('invOut').classList.toggle('hidden', !out); document.body.classList.toggle('invout', out); // sem vidas: some a tela de morte normal
  if (out) { const mates = entities.filter((e) => !e.zt && e !== player && e.alive); $('invOutTxt').textContent = !mates.length ? 'Ninguém de pé…' : v.hard ? `Assistindo ${mates[0].name} · Hardcore: sem volta até o fim` : survOn() ? `Assistindo ${mates[0].name} · um aliado pode te reviver com a ✨ Ressurreição` : `Assistindo ${mates[0].name} · ✝ um aliado pode te reviver na cruz (segurando ${INV_CROSS.keyLabel} 5 s) ou com a ✨ Ressurreição`; }
  { const tag = $('invDiffTag'); if (tag) { _domTxt(tag, v.hard ? '💀 HARDCORE' : 'NORMAL'); tag.classList.toggle('hard', !!v.hard); } }
  // névoa: fora da área segura = tela roxa + seta pro centro
  let outside = false;
  if (player && player.alive && v.fog) {
    const dx = v.fog.cx - player.pos.x, dz = v.fog.cz - player.pos.z, d = Math.hypot(dx, dz); outside = d > v.fog.r;
    const arr = $('invFogArrow'); arr.classList.toggle('hidden', !outside);
    if (outside) { const ang = Math.atan2(dx, dz), rel = ang - (player.yaw + Math.PI); arr.querySelector('i').style.transform = `rotate(${-rel}rad)`; $('invFogDist').textContent = Math.ceil(d - v.fog.r) + ' m'; }
  } else $('invFogArrow').classList.add('hidden');
  { const op = outside ? (0.55 + Math.sin(gameTime * 4) * 0.1).toFixed(2) : '0', fv = $('fogVeil'); if (fv.style.opacity !== op) fv.style.opacity = op; }
  if (invPick) invUpdatePick(v);
  paintHistoriaBar();
}
function gfFormatValue() {
  const el = $('gfSide') || $('roomGf') || $('lobbyGf');
  return normFormat(el ? el.value : GF_DEFAULT_FORMAT_SAFE());
}
function GF_DEFAULT_FORMAT_SAFE() { return 2; }
function applyGfFormat(v) {
  const n = String(normFormat(v));
  for (const id of ['gfSide', 'roomGf', 'lobbyGf']) { const el = $(id); if (el && el.value !== n) el.value = n; }
  try { localStorage.setItem('docao.gfFormat', n); } catch (e) { /* sem storage */ }
}
function syncGfPick() {
  const menu = $('modeSel') && $('modeSel').value === GF_MODE;
  const room = $('roomMode') && $('roomMode').value === GF_MODE;
  const lobby = $('lobbyMode') && $('lobbyMode').value === GF_MODE;
  if ($('gfSideLabel')) $('gfSideLabel').classList.toggle('hidden', !menu);
  if ($('roomGfLabel')) $('roomGfLabel').classList.toggle('hidden', !room);
  if ($('lobbyGfLabel')) $('lobbyGfLabel').classList.toggle('hidden', !lobby);
  syncBrSquadPick();
}
// Battle Royale: Solo ou Duo (menu, criar sala e sala). O valor fica salvo em docao.brSquad.
function brSquadPick() { const el = $('brSquadSel'); return normSquad(el ? +el.value : 1); }
function syncBrSquadPick() {
  if ($('brSquadLabel')) $('brSquadLabel').classList.toggle('hidden', !($('modeSel') && isBR($('modeSel').value)));
  if ($('roomSquadLabel')) $('roomSquadLabel').classList.toggle('hidden', !($('roomMode') && isBR($('roomMode').value)));
  if ($('lobbySquadLabel')) $('lobbySquadLabel').classList.toggle('hidden', !($('lobbyMode') && isBR($('lobbyMode').value)));
}
function saveBrSquad(v) { const n = String(normSquad(+v)); for (const id of ['brSquadSel', 'roomSquad']) { const el = $(id); if (el && el.value !== n) el.value = n; } try { localStorage.setItem('docao.brSquad', n); } catch (e) { /* sem storage */ } }
try { const q = localStorage.getItem('docao.brSquad'); if (q) saveBrSquad(q); } catch (e) { /* sem storage */ }
if ($('brSquadSel')) $('brSquadSel').onchange = () => { saveBrSquad($('brSquadSel').value); refreshMenuMode(); };
if ($('roomSquad')) $('roomSquad').onchange = () => saveBrSquad($('roomSquad').value);
function gfRosterFromWorld() {
  const red = [], blue = [];
  for (const e of entities) {
    if (!e || e.zt || (e.team !== 0 && e.team !== 1)) continue;
    const row = { id: e.id, name: e.name, hp: Math.max(0, e.hp || 0), alive: !!e.alive };
    (e.team === 1 ? blue : red).push(row);
  }
  const sum = (list) => list.reduce((a, p) => a + (p.alive ? p.hp : 0), 0);
  return normalizeGunfight({ format: gfFormatValue(), round: (gfState && gfState.round) || 1, phase: (gfState && gfState.phase) || 'live', timeLeft: gfState ? gfState.timeLeft : 0, score: teamScore, toWin: (gfState && gfState.toWin) || GF_TO_WIN, classId: gfState && gfState.classId, nextClassId: gfState && gfState.nextClassId, sideSwapped: !!(gfState && gfState.sideSwapped), roster: { red, blue }, teamHp: [sum(red), sum(blue)], zone: gfState && gfState.zone, lastWin: gfState && gfState.lastWin });
}
function clearGunfight() {
  gfState = null; gfS = null; gfSpec.id = null; gfSpec.step = 0; gfWatching = false;
  if (gfZoneMesh) gfZoneMesh.visible = false;
  resetGunfightHud(document);
  document.body.classList.remove('gfmode');
}
function startGfOffline() {
  const n = normFormat(gfFormatValue());
  gfS = createGunfight({ format: `${n}v${n}`, zone: currentMap && currentMap.gf && currentMap.gf.zone });
  return gfStartRound(gfS, { ents: entities });
}
function gfSweep() {
  for (const n of grenades) scene.remove(n.mesh); grenades.length = 0;
  for (const r of rockets) scene.remove(r.mesh); rockets.length = 0;
  for (const d of discs) scene.remove(d.mesh); discs.length = 0;
  clearRays();
  for (const g of eggs) scene.remove(g.mesh); eggs.length = 0;
  for (const g of corns) scene.remove(g.mesh); corns.length = 0;
  for (const g of gifts) scene.remove(g.mesh); gifts.length = 0;
  clearTacticals();
}
function paintGfZone() {
  const show = gfLive() && gfS && gfS.phase === 'ot' && gfS.zone;
  if (!gfZoneMesh) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(GF.ZONE_R - 0.3, GF.ZONE_R, 48), new THREE.MeshBasicMaterial({ color: 0xffd27a, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
    ring.rotation.x = -Math.PI / 2; g.add(ring);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(GF.ZONE_R, GF.ZONE_R, GF.ZONE_H, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    col.position.y = GF.ZONE_H / 2; g.add(col);
    scene.add(g); gfZoneMesh = g;
  }
  gfZoneMesh.visible = !!show;
  if (!show) return;
  const z = gfS.zone, y = groundAt(z.x, z.z, (z.y || 0) + 0.3);
  gfZoneMesh.position.set(z.x, y + 0.06, z.z);
  const s = (z.r || GF.ZONE_R) / GF.ZONE_R;
  gfZoneMesh.scale.set(s, 1, s);
}
function updateGfOffline(dt) {
  if (!gfLive() || online || !gfS) return;
  for (const ev of stepGunfight(gfS, dt, { ents: entities, zone: gfS.zone })) applyGfOffline(ev);
}
function applyGfOffline(ev) {
  if (!ev) return;
  if (ev[0] === 'round' && gfS && gfS.round > 1) { gfSweep(); for (const e of entities) if (!e.zt) respawn(e); }
  onGfEvent(ev);
}
function gfClearRoundChrome() {
  const stamp = $('stamp'); if (stamp) stamp.classList.remove('show');
  const cm = $('centermsg');
  if (cm && (/^Você (foi |se |explodiu|se amassou)/.test(cm.textContent) || cm.dataset.line)) { cm.textContent = ''; delete cm.dataset.line; msgTimer = 0; }
  const who = $('deathWho'); if (who) { who.textContent = ''; delete who.dataset.line; }
}
function onGfEvent(ev) {
  if (!gfLive() || !gfS || !ev) return;
  if (ev[0] === 'round' || ev[0] === 'go' || ev[0] === 'swap') gfClearRoundChrome();
  pushGunfight(gunfightHud(gfS, entities), [ev]);
  if (ev[0] === 'go' || ev[0] === 'ot' || ev[0] === 'swap') { try { sfx.pickup(); } catch (err) { /* sem saída de áudio */ } }
  if (ev[0] === 'win') { try { (player && player.team === ev[1] ? sfx.kill : sfx.die)(0.7); } catch (err) { /* sem saída de áudio */ } }
  paintGfZone();
}
function pushGunfight(next, events) {
  if (!gfLive() || !next) return [];
  // next pode ser o objeto de gunfightHud(S, ents). O roster sai das entidades da partida.
  const src = { ...next, format: next.format || gfFormatValue(), ents: next.ents || entities, roster: next.roster };
  const evs = syncGunfightHud(src, { events });
  gfState = normalizeGunfight(src);
  if (gfState.score) teamScore = [gfState.score[0] | 0, gfState.score[1] | 0];
  for (const ev of evs) if (ev.kind === 'over' && state === 'playing' && !online) endGame();
  return evs;
}
function gfNudge(dir) { gfSpec.step += dir < 0 ? -1 : 1; }
function compNudge(dir) { compSpec.step += dir < 0 ? -1 : 1; }
function compSpectate(dt) {
  compWatching = false;
  const watch = $('gfWatch');
  const hideWatch = () => { if (watch && !gfLive()) watch.classList.add('hidden'); };
  if (!compOn() || gfLive() || !player || player.alive) { compSpec.id = null; hideWatch(); return false; }
  if (gameTime - player.deathAt < COMP_SPEC_AFTER) { hideWatch(); return false; }
  const mates = entities.filter((e) => e && e !== player && e.alive && e.team === player.team && (e.team === 0 || e.team === 1) && e.pos && !e.zt);
  if (!mates.length) { compSpec.id = null; hideWatch(); return false; }
  let cur = mates.find((e) => e.id === compSpec.id) || null;
  if (compSpec.step) {
    const i = mates.indexOf(cur);
    const j = ((i < 0 ? 0 : i) + (compSpec.step < 0 ? -1 : 1) + mates.length * 4) % mates.length;
    cur = mates[j];
    compSpec.step = 0;
  }
  if (!cur) cur = mates[0];
  compSpec.id = cur.id;
  const back = new V3(-Math.sin(cur.yaw || 0), 0, -Math.cos(cur.yaw || 0));
  const cam = cur.pos.clone().addScaledVector(back, 4.5); cam.y += 3;
  camera.position.lerp(cam, Math.min(1, (dt || 0.016) * 6));
  camera.lookAt(cur.pos.x, cur.pos.y + 1.4, cur.pos.z);
  const line = `Assistindo ${cur.name || 'aliado'} · clique troca · só o seu time`;
  if (watch) { if (watch.textContent !== line) watch.textContent = line; watch.classList.remove('hidden'); }
  compWatching = true; killcamGuns = false;
  return true;
}
function gfSpectate(dt) {
  gfWatching = false;
  document.body.classList.remove('gfspec');
  const watch = $('gfWatch');
  if (!gfLive() || !player || player.alive) { gfSpec.id = null; if (watch) watch.classList.add('hidden'); return false; }
  if (gameTime - player.deathAt < KILLERCAM_AFTER) { if (watch) watch.classList.add('hidden'); return false; }
  const view = gfState || gfRosterFromWorld();
  const pool = spectatePool(view, player.team === 1 ? 'blue' : 'red', player.id);
  if (!pool.list.length) { if (watch) watch.classList.add('hidden'); return false; }
  let cur = pool.list.find((x) => x.id === gfSpec.id) || null;
  if (gfSpec.step) { cur = cycleSpectate(pool.list, cur && cur.id, gfSpec.step); gfSpec.step = 0; }
  if (!cur) cur = pool.list[0];
  gfSpec.id = cur.id;
  const ent = entities.find((e) => e && (e.id === cur.id || e.netId === cur.id));
  if (!ent || !ent.alive || !ent.pos) { if (watch) watch.classList.add('hidden'); return false; }
  const back = new V3(-Math.sin(ent.yaw || 0), 0, -Math.cos(ent.yaw || 0));
  const cam = ent.pos.clone().addScaledVector(back, 4.5); cam.y += 3;
  camera.position.lerp(cam, Math.min(1, (dt || 0.016) * 6));
  camera.lookAt(ent.pos.x, ent.pos.y + 1.4, ent.pos.z);
  const line = spectateCaption(ent.name || cur.name);
  if (watch) { if (watch.textContent !== line) watch.textContent = line; watch.classList.remove('hidden'); }
  gfWatching = true; killcamGuns = false;
  document.body.classList.add('gfspec');
  const stamp = $('stamp'); if (stamp) stamp.classList.remove('show');
  const cm = $('centermsg'); if (cm) { cm.textContent = ''; delete cm.dataset.line; }
  const who = $('deathWho'); if (who) { who.textContent = ''; delete who.dataset.line; }
  return true;
}
// espectador (sem vidas): câmera atrás de um aliado vivo
function invSpectate() {
  if (!invMode() || !player || player.alive || !invMeOut()) return false;
  if (gameTime - player.deathAt < 2.5) return false;
  const mates = entities.filter((e) => !e.zt && e !== player && e.alive); const t = mates[0]; if (!t) return false;
  const back = new V3(-Math.sin(t.yaw), 0, -Math.cos(t.yaw)); const cam = t.pos.clone().addScaledVector(back, 4.5); cam.y += 3;
  camera.position.lerp(cam, 0.15); camera.lookAt(t.pos.x, t.pos.y + 1.4, t.pos.z); return true;
}
// ---------- classes entre as waves (mesmo painel da Bomba) ----------
let invPick = false;
function invRenderPick() {
  paintPair('iLoadList', 'iLoadGun', LIVE_HINT);
}
const invCanPick = () => { const v = invView(); return !!(invMode() && v && (v.phase === 'break' || v.phase === 'prep') && player && player.alive); };
function invOpenPick(unlock = false) { if (survOn()) { flashMsg('No Survival a arma se compra na partida'); return; } if (!invCanPick()) return; if (unlock) { deathUnlock = true; if (document.pointerLockElement) document.exitPointerLock(); } invPick = true; document.body.classList.add('invpick'); invRenderPick(); $('iLoad').classList.remove('hidden'); window.__invPicks = (window.__invPicks || 0) + 1; }
function invClosePick() { if (!invPick) return; invPick = false; document.body.classList.remove('invpick'); $('iLoad').classList.add('hidden'); if (state === 'playing' && player && player.alive && document.pointerLockElement !== canvas && deathUnlock) lockPointer(); }
function invUpdatePick(v) { if (!invCanPick()) { invClosePick(); return; } const tot = v.phase === 'prep' ? (survOn() ? getSurvivalWaveTuning(1).prep : INV.PREP) : (survOn() ? getSurvivalWaveTuning(Math.max(1, v.wave)).gap : INV.BREAK); $('iLoadFill').style.width = (100 * v.left / tot).toFixed(1) + '%'; $('iLoadT').textContent = `wave ${v.wave + 1} em ${Math.ceil(v.left)} s`; }
function invEquipNow() { equipClassNow(player); }
// Bomba, rodada nova: a sequência e os streaks guardados continuam (trocar de rodada não é morrer), mas o que estava
// no ar acaba: o Gavião vai embora, e o míssil pilotado e o Fim da chapa ainda na contagem voltam pro banco (F de novo).
function bombRoundStreaks() {
  if (predator) { clearPredator(); bankStreak('missile'); }
  if (nukeAt > gameTime) { nukeAt = 0; radioWant = 0; hideNuke(); bankStreak('nuke'); }
  if (netNukeAt) { netNukeAt = 0; hideNuke(); }
  removeHeli(); clearStrikes();
}
function endBomb() { closeBombPick(); closeCompBuy(); clearBombGfx(); clearGroundGuns(); bombS = null; bombL = null; }
function startBombOffline() {
  setupBomb(bombLayout(nav, SPAWNS, currentMap, groundAt), newBombState());
  if (compOn()) armComp(bombS);
  return startRound(bombS, gameTime, entities);
}
function updateBombOffline(dt) {
  if (!isBomb() || online) return;
  for (const ev of stepBomb(bombS, entities, gameTime, dt, bombL.sites)) applyBombEvOffline(ev);
}
function applyBombEvOffline(ev) {
  const k = ev[0];
  if (k === 'plant' || k === 'defuse') { const e = byBid(ev[1]); if (e) { e.caps = (e.caps || 0) + 1; if (compOn()) payObj(e, k); } }
  if (k === 'boom') { const pl = byBid(ev[4]); for (const v of blastVictims(bombS, entities, { x: ev[1], y: ev[2], z: ev[3] })) kill(v, pl && pl !== v && !friends(pl, v) ? pl : null, W_BOMB, false, false, true); }
  if (k === 'win' && compOn()) payRound(entities, ev[1]);
  if (k === 'round') { clearTacticals(); clearGroundGuns(); for (const n of grenades) scene.remove(n.mesh); grenades.length = 0; for (const r of rockets) scene.remove(r.mesh); rockets.length = 0; for (const e of entities) { if (compOn()) compEnterRound(e, ev[1]); respawn(e); if (compOn()) paintGunLook(e); } }
  onBombEvent(ev);
  if (k === 'over') endGame();
}
function addFeedLine(html, canon) {
  const div = document.createElement('div'); div.className = 'kf bomb'; div.innerHTML = html;
  { const L = (window.__feedLog ||= []); L.push(canon); if (L.length > 20) L.shift(); }
  const kf = $('killfeed'); kf.prepend(div); while (kf.children.length > 6) kf.lastChild.remove(); setTimeout(() => div.remove(), 6000);
}
function bombBanner(t1, t2, color = '#fff', dur = 3) {
  const b = $('bombBanner'); b.querySelector('.b1').textContent = t1; b.querySelector('.b1').style.color = color; b.querySelector('.b2').textContent = t2 || '';
  b.classList.remove('hidden'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; bombGfx.bannerT = dur;
  window.__bombBanners = (window.__bombBanners || []).concat([t1]).slice(-30);
}
// eventos da rodada (offline vêm do stepBomb; online do servidor como ['bb', ...])
function onBombEvent(ev) {
  const S = bombS; if (!S) return; const k = ev[0];
  const nm = (id) => { const e = byBid(id); return e ? `<b class="${e.isPlayer ? 'me' : ''}">${escapeHtml(e.name)}</b>` : '<b>???</b>'; };
  const raw = (id) => { const e = byBid(id); return e ? e.name : '???'; };
  const mySide = player ? sideOf(S, player.team) : -1;
  if (k === 'round') {
    bombRoundStreaks(); if (compOn()) openCompBuy(); else openBombPick();
    const meCarry = player && ev[3] === player.id;
    bombBanner(`Rodada ${ev[1]} · ${mySide === 0 ? 'ATAQUE' : mySide === 1 ? 'DEFESA' : ''}`, mySide === 0 ? `Leve o botijão até o A ou o B e segure ${BOMB.KEY_LABEL} por ${BOMB.PLANT} s pra plantar${meCarry ? ' · VOCÊ está com o botijão!' : ''}` : mySide === 1 ? `Impeça a plantação ou segure ${BOMB.KEY_LABEL} por ${defuseNeed(player)} s no botijão pra desarmar` : '', mySide >= 0 ? TEAM_COLORS[player.team] : '#fff', 5);
  } else if (k === 'swap') {
    bombBanner('Troca de lado!', `Agora o time ${TEAM_NAMES[attackTeam(S.round, S)]} ataca${mySide >= 0 ? ` · você está no ${SIDE_NAMES[mySide]}` : ''}`, '#ffd27a', 4);
  } else if (k === 'go') { closeBombPick(); closeCompBuy(); flashMsg(mySide === 0 ? 'VALENDO! Leve o botijão até o A ou o B 🔥' : mySide === 1 ? 'VALENDO! Defenda o A e o B 🛡️' : 'VALENDO!'); sfx.pickup(); }
  else if (k === 'pick') addFeedLine(`${nm(ev[1])} pegou o botijão`, `${raw(ev[1])} pegou o botijão`);
  else if (k === 'drop') addFeedLine(`${nm(ev[1])} deixou o botijão cair!`, `${raw(ev[1])} deixou o botijão cair`);
  else if (k === 'plant') {
    const site = SITE_NAMES[ev[2]] || '?'; addFeedLine(pick(PLANT_PHRASES)(nm(ev[1]), site), `${raw(ev[1])} plantou o botijão no ${site}`);
    bombBanner('BOTIJÃO PLANTADO!', `Site ${site} · explode em ${BOMB.FUSE} s${mySide === 1 ? ` · segure ${BOMB.KEY_LABEL} perto dele pra desarmar` : ''}`, '#ff6b6b', 3);
    tone('square', 600, 900, 0.15, 0.25); tone('square', 900, 1300, 0.15, 0.25, 0.16); bombGfx.beepAt = gameTime + 0.4;
  } else if (k === 'defuse') {
    addFeedLine(pick(DEFUSE_PHRASES)(nm(ev[1])), `${raw(ev[1])} desarmou o botijão`);
    tone('sine', 1400, 300, 0.4, 0.3); noise(0.5, 3000, 0.25, 'highpass'); // psssss
  } else if (k === 'boom') bombBoomFx(new V3(ev[1], ev[2], ev[3]));
  else if (k === 'win') {
    const [, team, reason, s0, s1] = ev; if (online) { S.score = [s0, s1]; teamScore = S.score; }
    const side = sideOf(S, team), mine = player && player.team === team;
    const why = { boom: 'O botijão explodiu! 💥', defuse: 'O botijão foi desarmado 🧯', time: 'O tempo acabou sem plantar ⏱️', elim: 'O time inimigo foi eliminado' }[reason] || '';
    bombBanner(`${SIDE_NAMES[side]} venceu a rodada!`, `${why} · Vermelho ${s0} × ${s1} Azul${mine ? ' · boa, seu time!' : ''}`, TEAM_COLORS[team], BOMB.END - 0.3);
    (mine ? sfx.kill : sfx.die)(0.7);
  }
}
function bombBoomFx(c) {
  blastFx(c, 9); for (let i = 0; i < 4; i++) burst(c.clone().add(new V3(rand(-4, 4), rand(0, 2), rand(-4, 4))), 8);
  sfx.boom(1); setTimeout(() => sfx.boom(0.8), 120); noise(2.5, 200, 1.2, 'lowpass', 0.05);
  if (player) shake = Math.max(shake, clamp(1 - c.distanceTo(player.pos) / 60, 0.2, 1) * 1.4);
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85, depthWrite: false }));
  mesh.position.copy(c); scene.add(mesh); if (bombGfx.fire) scene.remove(bombGfx.fire.mesh); bombGfx.fire = { mesh, t: 0 };
  window.__bombBooms = (window.__bombBooms || 0) + 1;
}
// marcador na tela (ou seta na borda quando fora de vista), igual ao da zona da Dominação
function placeMark(mk, wp, color, text) {
  mk.classList.remove('hidden'); mk.querySelector('span').textContent = text; mk.style.color = color;
  const v = wp.clone().project(camera), behind = v.z > 1; let x = v.x, y = v.y; if (behind) { x = -x; y = -y; }
  const off = behind || Math.abs(x) > 0.92 || Math.abs(y) > 0.85;
  if (off) { const k = 0.9 / Math.max(Math.abs(x) / 0.92, Math.abs(y) / 0.85, 1e-3); x *= k; y *= k; if (behind && Math.abs(y) < 0.85) y = -0.8; }
  let px = (x + 1) / 2 * innerWidth, py = (1 - y) / 2 * innerHeight;
  if (off) { const r = $('tl').getBoundingClientRect(); if (px < r.right + 30 && py < r.bottom + 30) { if (Math.abs(y) < 0.85) py = r.bottom + 40; else px = r.right + 40; } }
  mk.style.left = px + 'px'; mk.style.top = py + 'px'; mk.dataset.off = off ? '1' : '0';
  mk.querySelector('.zarrow').style.transform = off ? `rotate(${Math.atan2(x, y)}rad)` : 'rotate(180deg)';
}
const fmtT = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function updateBombGfx(dt) {
  if (!isBomb() || state === 'menu') return;
  const S = bombS, G = bombGfx, me = player, mySide = me ? sideOf(S, me.team) : -1, atk = attackTeam(S.round, S);
  // sites no chão
  G.sites.forEach((g, i) => { const hot = S.planted && S.site === i, u = g.userData, c = hot ? 0xff4d4d : 0xffd27a;
    u.ring.material.color.setHex(c); u.colm.material.color.setHex(c); u.colm.material.opacity = hot ? 0.16 + Math.sin(gameTime * 10) * 0.06 : 0.08;
    u.sprite.position.y = 6.5 + Math.sin(gameTime * 2 + i) * 0.25; });
  // botijão no chão (caído ou plantado) e nas costas de quem carrega
  const showBomb = !!S.bomb && (S.planted || S.dropped || (S.phase === 'end' && S.reason === 'defuse'));
  G.bomb.visible = showBomb;
  if (showBomb) { G.bomb.position.set(S.bomb.x, S.bomb.y, S.bomb.z); if (S.dropped) G.bomb.rotation.y += dt * 1.5; }
  const c = S.carrier ? byBid(S.carrier) : null, onBack = !!(c && c.alive && c.model && c.model.group.visible && (S.phase === 'prep' || S.phase === 'live'));
  G.back.visible = onBack;
  if (onBack) { G.back.position.set(c.pos.x - Math.sin(c.yaw) * 0.42, c.pos.y + 0.55, c.pos.z - Math.cos(c.yaw) * 0.42); G.back.rotation.y = c.yaw; }
  // bipe: 1/s, depois 2/s (20 s), 4/s (10 s), 8/s (4 s) — a luz pisca junto
  const led = G.bomb.userData.led.material;
  if (S.phase === 'planted') {
    const rem = S.explodeAt - gameTime, iv = rem > 20 ? 1 : rem > 10 ? 0.5 : rem > 4 ? 0.25 : 0.12;
    if (gameTime >= G.beepAt) { G.beepAt = gameTime + iv; G.ledT = 0.07; const vol = me ? clamp(1 - G.bomb.position.distanceTo(me.pos) / 70, 0.18, 1) : 0.5; tone('square', rem > 4 ? 1900 : 2300, rem > 4 ? 1900 : 2300, 0.06, 0.22 * vol); window.__bombBeeps = (window.__bombBeeps || 0) + 1; }
  }
  G.ledT -= dt; led.color.setHex(G.ledT > 0 ? 0xff2020 : S.phase === 'planted' ? 0x661111 : 0x331111);
  if (G.fire) { const f = G.fire; f.t += dt; const k = f.t / 0.9; f.mesh.scale.setScalar(1 + k * BOMB.BLAST_R); f.mesh.material.opacity = Math.max(0, 0.85 * (1 - k)); if (k >= 1) { scene.remove(f.mesh); G.fire = null; } }
  // faixa central
  if (G.bannerT > 0) { G.bannerT -= dt; if (G.bannerT <= 0) $('bombBanner').classList.add('hidden'); }
  // HUD: placar (Ataque × Defesa), tempo, quem carrega, seu lado
  const sa = $('bScore').querySelector('.ba'), sd = $('bScore').querySelector('.bd');
  sa.style.color = TEAM_COLORS[atk]; sd.style.color = TEAM_COLORS[1 - atk];
  sa.firstChild.textContent = `ATAQUE · ${TEAM_NAMES[atk].toUpperCase()} `; sd.lastChild.textContent = ` DEFESA · ${TEAM_NAMES[1 - atk].toUpperCase()}`;
  $('bs0').textContent = S.score[atk]; $('bs1').textContent = S.score[1 - atk];
  let tt = '';
  if (S.phase === 'prep') tt = `Preparação ${Math.ceil(Math.max(0, S.phaseEnd - gameTime))}`;
  else if (S.phase === 'live') tt = fmtT(Math.max(0, S.phaseEnd - gameTime));
  else if (S.phase === 'planted') tt = `💣 ${Math.max(0, S.explodeAt - gameTime).toFixed(1)} s`;
  else if (S.phase === 'end') tt = S.over ? 'Fim de jogo!' : `Próxima rodada em ${Math.ceil(Math.max(0, S.phaseEnd - gameTime))}`;
  else tt = 'Fim de jogo!';
  $('timer').textContent = tt; $('timer').style.color = S.phase === 'planted' ? '#ff4d4d' : S.phase === 'prep' ? '#ffd27a' : '';
  $('leader').textContent = compOn()
    ? `Competitivo · Rodada ${S.round}${S.score[0] >= 12 && S.score[1] >= 12 ? ' · 12 a 12, vai a 2' : ` · primeiro a ${COMP.WIN}`}${isPistolRound(S.round) ? ' · rodada de pistola' : ''}`
    : `Bomba · Rodada ${S.round} · primeiro a ${BOMB.WIN}${S.round <= BOMB.HALF ? ` · troca após a ${BOMB.HALF}ª` : ''}`;
  let ct = '';
  if (S.planted) ct = `Botijão plantado no ${SITE_NAMES[S.site]}! ${mySide === 1 ? `Segure ${BOMB.KEY_LABEL} perto dele pra desarmar` : 'Proteja até explodir!'}`;
  else if (S.dropped) ct = mySide === 0 ? 'O botijão caiu! Passe por cima pra pegar' : 'O botijão caiu no chão!';
  else if (c && c === me) ct = `Você está com o botijão! Leve até o A ou o B e segure ${BOMB.KEY_LABEL} (${BOMB.PLANT} s)`;
  else if (c) ct = `Botijão: ${c.name}${mySide === 0 ? ' (escolte!)' : ''}`;
  $('bCarrier').textContent = ct;
  bombPrompt(S, me, mySide, c); updateBLoad(); updateCompBuy();
  $('bSide').textContent = me && mySide >= 0 ? `Você: ${SIDE_NAMES[mySide]} · Time ${TEAM_NAMES[me.team]}${compOn() ? ` · ${cashLabel(me.cash)} · ${armorLabel(me)}` : ''}` : '';
  $('bSide').style.color = me ? TEAM_COLORS[me.team] || '#fff' : '#fff';
  // barra de plantar/desarmar
  const pb = $('bProg'), planting = S.phase === 'live' && S.plantProg > 0, defusing = S.phase === 'planted' && (S.defuser || S.defuseProg > 0);
  pb.classList.toggle('hidden', !(planting || defusing)); pb.classList.toggle('defuse', !!defusing);
  if (planting) { $('bProgFill').style.width = (100 * S.plantProg / BOMB.PLANT).toFixed(0) + '%'; $('bProgText').textContent = `${S.planter === (me && me.id) ? 'Plantando' : (byBid(S.planter) || {}).name + ' plantando'} o botijão… ${(BOMB.PLANT - S.plantProg).toFixed(1)} s`; }
  else if (defusing) {
    const who = S.defuser ? byBid(S.defuser) : me;
    const need = defuseNeed(who), half = who && who.defuseKit ? BOMB.DEFUSE_KIT / 2 : BOMB.HALF_DEFUSE;
    const left = Math.max(0, need - S.defuseProg).toFixed(1), saved = S.defuseProg >= half ? ' (metade salva)' : '';
    $('bProgFill').style.width = (100 * Math.min(1, S.defuseProg / need)).toFixed(0) + '%';
    $('bProgText').textContent = S.defuser ? `${S.defuser === (me && me.id) ? 'Desarmando' : ((byBid(S.defuser) || {}).name || 'Alguém') + ' desarmando'}… ${left} s${saved}` : `Desarme pela metade (salvo) · ${left} s`;
  }
  if ((planting || (defusing && S.defuser)) && gameTime >= G.tickAt) { const who = S.defuser ? byBid(S.defuser) : me; G.tickAt = gameTime + 0.5; tone('triangle', 700 + 400 * (planting ? S.plantProg / BOMB.PLANT : S.defuseProg / defuseNeed(who)), 700, 0.05, 0.08); }
  // marcadores A/B e do botijão com distância
  const hide = !me || state === 'over';
  bombL.sites.forEach((s, i) => { const mk = $('siteMark' + i); if (hide || inSiteNear(s, me)) { mk.classList.add('hidden'); return; }
    const hot = S.planted && S.site === i; placeMark(mk, new V3(s.x, s.y + 3, s.z), hot ? '#ff4d4d' : '#ffd27a', Math.round(Math.hypot(s.x - me.pos.x, s.z - me.pos.z)) + ' m'); });
  const bm = $('bombMark'), showMk = !hide && S.bomb && (S.planted || (S.dropped && mySide === 0));
  if (showMk) placeMark(bm, new V3(S.bomb.x, S.bomb.y + 1.6, S.bomb.z), S.planted ? '#ff4d4d' : '#ffd27a', Math.round(Math.hypot(S.bomb.x - me.pos.x, S.bomb.z - me.pos.z)) + ' m'); else bm.classList.add('hidden');
}
// instrução grande no meio da tela: o que fazer agora e com qual tecla
function bombPrompt(S, me, mySide, c) {
  const el = $('bPrompt'), K = `<kbd>${BOMB.KEY_LABEL}</kbd>`; let p1 = '', p2 = '', cls = 'soft';
  const dTo = (q) => Math.round(Math.hypot(q.x - me.pos.x, q.z - me.pos.z));
  const sitesTxt = () => bombL.sites.map((s) => `${s.name} ${dTo(s)} m`).join(' · ');
  if (me && me.alive && state === 'playing' && mySide >= 0) {
    const can = bombCanUse(S, me, bombL.sites);
    if (S.phase === 'prep') { p1 = mySide === 0 ? '🔥 ATAQUE: leve o botijão até o A ou o B' : '🛡️ DEFESA: proteja o A e o B'; p2 = (mySide === 0 ? `Lá dentro, segure ${K} por ${BOMB.PLANT} s pra plantar` : `Plantaram? Segure ${K} por ${defuseNeed(me)} s no botijão pra desarmar${me && me.defuseKit ? ' · kit' : ''}`) + (compOn() ? ' · B abre a loja' : ''); }
    else if (S.phase === 'live' && mySide === 0) {
      if (c === me && S.planter === me.id && S.plantProg > 0) { p1 = ''; }
      else if (c === me && can) { p1 = `Segure ${K} para plantar o botijão`; p2 = `${BOMB.PLANT} s parado dentro do site ${SITE_NAMES[siteAt(bombL.sites, me.pos)] || ''}`; cls = 'hot'; }
      else if (c === me) { p1 = '💣 Você está com o botijão! Leve até o A ou o B'; p2 = sitesTxt(); }
      else if (S.dropped && S.bomb) { p1 = 'O botijão caiu! Passe por cima pra pegar'; p2 = `${dTo(S.bomb)} m`; }
      else if (c) { p1 = `Escolte ${escapeHtml(c.name)} até o A ou o B`; p2 = sitesTxt(); }
    } else if (S.phase === 'live' && mySide === 1) { p1 = 'Defenda o A e o B'; p2 = `Não deixe o Ataque plantar · ${sitesTxt()}`; }
    else if (S.phase === 'planted' && S.bomb) {
      const left = Math.max(0, S.explodeAt - gameTime).toFixed(0), sn = SITE_NAMES[S.site] || '';
      if (mySide === 1 && S.defuser === me.id) p1 = '';
      else if (mySide === 1 && can) { const need = defuseNeed(me), half = me && me.defuseKit ? BOMB.DEFUSE_KIT / 2 : BOMB.HALF_DEFUSE; p1 = `Segure ${K} para desarmar`; p2 = `${need} s${me && me.defuseKit ? ' · kit' : ''}${S.defuseProg >= half ? ' (metade já salva)' : ` · passou de ${String(half).replace('.', ',')} s fica salvo`} · explode em ${left} s`; cls = 'hot'; }
      else if (mySide === 1) { p1 = `Corra pro ${sn} e desarme o botijão!`; p2 = `${dTo(S.bomb)} m · explode em ${left} s`; }
      else { p1 = `Proteja o botijão no ${sn}!`; p2 = `Explode em ${left} s · ${dTo(S.bomb)} m`; }
    }
  }
  el.classList.toggle('hidden', !p1); if (!p1) return;
  el.className = cls + (mySide === 1 ? ' def' : ''); el.querySelector('.bp1').innerHTML = p1; el.querySelector('.bp2').innerHTML = p2;
  window.__bombPrompt = el.textContent;
}
const inSiteNear = (s, p) => Math.hypot(s.x - p.pos.x, s.z - p.pos.z) < BOMB.SITE_R && Math.abs(p.pos.y - s.y) < 3;
// ganchos de teste do Modo Bomba (offline)
const bombTest = {
  get S() { return bombS; }, get L() { return bombL; }, BOMB, attackTeam, sideOf,
  plant(site = 0, who = null) { const S = bombS; if (!S) return null; if (S.phase === 'prep') { S.phase = 'live'; S.phaseEnd = gameTime + BOMB.ROUND; }
    const atk = attackTeam(S.round, S), e = who ? byBid(who) : (byBid(S.carrier) || entities.find((x) => x.team === atk)); const s = bombL.sites[site];
    e.pos.set(s.x, s.y, s.z); const ev = plantNow(S, gameTime, e, site); applyBombEvOffline(ev); return ev; },
  skip() { if (!bombS) return; if (bombS.phase === 'planted') bombS.explodeAt = gameTime; else bombS.phaseEnd = gameTime; }, // pula a fase atual
  setRound(n, s0, s1) { const S = bombS; S.round = n; S.score = [s0, s1]; teamScore = S.score; },
};
// ---------- Survival: Papada, Barraca da Sorte, armas na parede (só esta variante) ----------
let survGfx = null, survBox = { phase: 'idle', weapon: -1, until: 0, owner: 0 }, papCardT = 0;
function survClear() {
  if (survGfx) { for (const m of survGfx.meshes) scene.remove(m); if (survGfx.offer) scene.remove(survGfx.offer); }
  survGfx = null; survBox = { phase: 'idle', weapon: -1, until: 0, owner: 0 };
  const pts = $('survPts'), card = $('papCard'), pr = $('sPrompt');
  if (pts) pts.classList.add('hidden'); if (card) card.classList.add('hidden'); if (pr) pr.classList.add('hidden');
  for (const id of ['papMark', 'boxMark']) { const m = $(id); if (m) m.classList.add('hidden'); }
}
function survBuild(layout) {
  survClear(); if (!layout) return;
  const meshes = [];
  const put = (mesh, p, yaw) => { mesh.position.set(p.x, (p.y || 0), p.z); mesh.rotation.y = yaw || 0; scene.add(mesh); meshes.push(mesh); return mesh; };
  const pap = layout.papada ? put(makePapada(), layout.papada, layout.papada.yaw) : null;
  const box = layout.box ? put(makeMysteryBox(), layout.box, layout.box.yaw) : null;
  const walls = (layout.walls || []).map((w) => { const m = put(makeWallGun(WEAPONS[w.w] ? WEAPONS[w.w].short : 'Arma', fmtPts(w.price)), w, w.yaw); m.userData.wall = w; return m; });
  survGfx = { layout, meshes, pap, box, walls, offer: null };
}
// Marcadores fora da tela caem no mesmo canto e cobrem o placar. Sobe um por vez até sair da HUD e um do outro.
function unstickSurvMarks() {
  const ids = ['papMark', 'boxMark'];
  const blocks = [];
  for (const id of ['score', 'tl', 'invhud', 'bottomleft', 'ammo', 'wname', 'slots', 'sPrompt', 'papCard', 'leader', 'invPowers']) {
    const e = $(id);
    if (!e || e.classList.contains('hidden')) continue;
    const st = getComputedStyle(e);
    if (st.display === 'none' || st.visibility === 'hidden') continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    blocks.push({ left: r.left - 18, right: r.right + 18, top: r.top - 22, bottom: r.bottom + 14 });
  }
  // Munição à direita, poderes à esquerda, e a arma na mão no meio de baixo.
  blocks.push({ left: innerWidth - 500, right: innerWidth, top: innerHeight - 220, bottom: innerHeight });
  blocks.push({ left: 0, right: 380, top: innerHeight - 340, bottom: innerHeight });
  blocks.push({ left: innerWidth * 0.35, right: innerWidth * 0.92, top: innerHeight * 0.62, bottom: innerHeight });
  const placed = [];
  const hit = (a, b) => !(a.right < b.left + 2 || a.left > b.right - 2 || a.bottom < b.top + 2 || a.top > b.bottom - 2);
  for (const id of ids) {
    const el = $(id);
    if (!el || el.classList.contains('hidden')) continue;
    const w = el.offsetWidth || 96, h = el.offsetHeight || 40;
    let x = parseFloat(el.style.left) || innerWidth / 2;
    let y = parseFloat(el.style.top) || innerHeight / 2;
    const box = (px, py) => ({ left: px - w / 2, right: px + w / 2, top: py - h / 2, bottom: py + h / 2 });
    for (let n = 0; n < 14; n++) {
      const a = box(x, y);
      if (!blocks.some((b) => hit(a, b)) && !placed.some((b) => hit(a, b))) break;
      y -= h + 8;
      if (y - h / 2 < 8) { y = innerHeight - h / 2 - 8 - (n % 3) * (h + 8); x += w + 12; }
    }
    x = Math.max(w / 2 + 4, Math.min(innerWidth - w / 2 - 4, x));
    y = Math.max(h / 2 + 4, Math.min(innerHeight - h / 2 - 4, y));
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    placed.push(box(x, y));
  }
}
function survNearest() {
  if (!survGfx || !player) return null;
  const spots = [{ kind: 'pap', p: survGfx.layout.papada, mesh: survGfx.pap }, survGfx.layout.box ? { kind: 'box', p: survGfx.layout.box, mesh: survGfx.box } : null, ...survGfx.walls.map((m, i) => ({ kind: 'wall', p: survGfx.layout.walls[i], mesh: m, i }))].filter((s) => s && s.p);
  let best = null, bd = SURV.reach;
  for (const s of spots) { const d = Math.hypot(player.pos.x - s.p.x, player.pos.z - s.p.z); if (d < bd && Math.abs(player.pos.y - (s.p.y || 0)) < 2.4) { bd = d; best = s; } }
  return best;
}
function survDenied(ev) {
  const why = ev[1];
  const cost = ev[2] | 0, have = ev[3] | 0;
  if (why === 'pontos') flashMsg(`Falta dinheiro · ${fmtPts(have)} / ${fmtPts(cost)} pts`);
  else if (why === 'max') flashMsg('Essa arma já está na Pururuca (tier 3)');
  else if (why === 'lamina') flashMsg('A Papada não pega em lâmina');
  else if (why === 'escudo') flashMsg('A tampa não entra no espeto');
  else if (why === 'especial') flashMsg('Essa arma não passa na Papada');
  else if (why === 'cozinha') flashMsg('A arma ainda está na brasa');
  else if (why === 'cheia') flashMsg('Munição já está cheia');
  else if (why === 'ocupada') flashMsg('A barraca já está girando');
  else if (why === 'longe') flashMsg('Chega mais perto');
  else if (why === 'padrao') flashMsg('A loja só existe no Survival');
}
function survShowCard(title, text) {
  const card = $('papCard'); if (!card) return;
  card.innerHTML = `<b>${escapeHtml(title)}</b><span>${escapeHtml(text)}</span>`;
  card.classList.remove('hidden'); papCardT = 4.5;
}
function survApplyGun(e, weapon) {
  if (!e.mag) return;
  const g = withPap(WEAPONS[weapon], papTierOf(e, weapon));
  e.mag[weapon] = g.mag; e.reserve[weapon] = g.reserve;
}
function survPaintHeld() {
  if (!player || !fp || !fp.guns) return;
  const tier = papTierOf(player, player.weapon);
  const g = fp.guns[player.weapon];
  if (g && (g.userData.papTier | 0) !== tier) { g.userData.papTier = tier; applyWeaponCamo(g, tier); }
}
function survUse() {
  const hit = survNearest(); if (!hit || !player.alive) return;
  if (hit.kind === 'pap') {
    if (online) { netEv(['sv', 'pap']); return; }
    const r = tryPap(player, WEAPONS, gameTime);
    if (!r.ok) { survDenied(['svno', r.reason, r.cost, r.have, r.tier]); return; }
    player.papGun = r.weapon; player.papUntil = gameTime + SURV.cook;
    survShowCard(`${PAPADA_NAME} ${r.tier}/3 · ${r.line.name}`, r.line.text);
    survPop(-r.cost); paintSurvPurse();
    return;
  }
  if (hit.kind === 'box') {
    if (survBox.phase === 'offer' && survBox.owner === (online ? online.myId : player.id)) {
      if (online) netEv(['sv', 'take']);
      else { const got = takeBox(player, survBox.weapon); survApplyGun(player, got.weapon); setWeapon(player, player.weapon); survBox = { phase: 'idle', weapon: -1, until: 0, owner: 0 }; flashMsg(`Pegou ${WEAPONS[got.weapon].short}`); }
      return;
    }
    if (survBox.phase !== 'idle') { flashMsg('A barraca já está girando'); return; }
    if (online) { netEv(['sv', 'box']); return; }
    const pay = tryBoxPay(player);
    if (!pay.ok) { survDenied(['svno', pay.reason, pay.cost, pay.have]); return; }
    survPop(-pay.cost); paintSurvPurse();
    const weapon = isHistoria(mode) ? rollStoryBox(Math.random, player.weapon) : rollBox(Math.random, player.weapon);
    survBox = { phase: 'spin', weapon, until: gameTime + SURV.boxSpin, owner: player.id };
    return;
  }
  if (hit.kind === 'wall') {
    if (online) { netEv(['sv', 'wall', hit.i]); return; }
    const r = tryWall(player, hit.p);
    if (!r.ok) { survDenied(['svno', r.reason, r.cost, r.have]); return; }
    survApplyGun(player, r.weapon); setWeapon(player, player.weapon);
    survPop(-r.cost); paintSurvPurse();
    flashMsg(r.kind === 'ammo' ? `Munição · -${fmtPts(r.cost)}` : `${WEAPONS[r.weapon].short} · -${fmtPts(r.cost)}`);
  }
}
function syncDownRow(e, row) {
  if (!e || row.length < 13) return;
  const down = row[12] === 1;
  if (down && !e.down) {
    if (!e.loadSnap) e.loadSnap = snapshotLoadout(e);
    e.down = true; e.alive = true; e.downMag = e.downMag || DOWNED.mag; e.downBlend = e.downBlend || 0;
    setWeapon(e, DOWNED.pistol);
  }
  if (!down && e.down && e !== player) { e.down = false; e.downBlend = 0; }
  e.revP = down ? (row[13] || 0) : 0;
  e.revBy = down ? (row[14] || 0) : 0;
}
function downTargetFor(me) {
  if (!me || !me.alive || me.down) return null;
  let best = null, bd = Infinity;
  for (const e of entities) {
    if (!e || e === me || e.zt || !e.alive || !e.down) continue;
    const dx = me.pos.x - e.pos.x, dy = me.pos.y - e.pos.y, dz = me.pos.z - e.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > DOWNED.range || Math.abs(dy) > DOWNED.reachY || d >= bd) continue;
    const pts = losPoints(me, e);
    if (!losClear(new V3(pts.a.x, pts.a.y, pts.a.z), new V3(pts.b.x, pts.b.y, pts.b.z))) continue;
    bd = d; best = e;
  }
  return best;
}
function parkDownFlash(open) {
  const msg = $('centermsg');
  if (!msg) return;
  if (open) msg.style.top = '30%';
  else if (msg.style.top === '30%') msg.style.top = '';
}
function paintDownHud() { try { paintDownHudBody(); } catch (e) { /* HUD do down não pode travar o quadro */ } }
function paintDownHudBody() {
  const el = $('downHud'); if (!el) return;
  if (invMode() && !survOn() && state === 'playing' && player) { paintCrossHud(el); return; }
  const on = (survOn() || brDuoOn()) && state === 'playing' && player;
  if (!on) { el.classList.add('hidden'); parkDownFlash(false); return; }
  const title = $('downTitle'), sub = $('downSub'), fill = $('downFill');
  if (player.down) {
    el.classList.remove('hidden');
    parkDownFlash(true);
    const left = Math.max(0, (player.downUntil || 0) - gameTime);
    title.textContent = 'Você está caído';
    const rev = (player.revP || 0) > 0;
    sub.textContent = rev ? 'Estão te levantando' : `Pistolinha no chão · ${brDuoOn() ? 'sua dupla' : 'amigo'} segura L · ${Math.ceil(left)}s`;
    fill.style.width = `${Math.round((player.revP || 0) * 100)}%`;
    return;
  }
  const mate = downTargetFor(player);
  if (!mate) { el.classList.add('hidden'); parkDownFlash(false); return; }
  el.classList.remove('hidden');
  parkDownFlash(true);
  const mine = mate.revBy === (online ? online.myId : player.id) || (!online && mate.revBy === player.id);
  const busy = mate.revBy && !mine;
  title.textContent = busy ? `${mate.name} já está sendo levantado` : `Levantar ${mate.name}`;
  sub.textContent = busy ? 'Espera o outro terminar' : `Segure ${DOWNED.keyLabel} · perto e sem parede`;
  fill.style.width = `${Math.round((mine ? mate.revP || 0 : 0) * 100)}%`;
}
// Invasão Normal: perto da cruz de um aliado, segure E por 5 s
function paintCrossHud(el) {
  const c = invCrossNear();
  if (!c) { el.classList.add('hidden'); parkDownFlash(false); digCut = false; digWas = false; return; }
  el.classList.remove('hidden'); parkDownFlash(true);
  const meId = online ? online.myId : player.id, name = invCrossName(c.id), holding = !!(player && player.useHold);
  const mine = c.by === meId && c.prog > 0, busy = c.by && !mine;
  if (!holding) { if (digWas) digCut = true; }
  else if (mine) { digWas = true; digCut = false; }
  else if (digWas) digCut = true;
  $('downTitle').textContent = mine ? `Revivendo ${name}…` : digCut ? 'Solte e segure de novo' : busy ? `${invCrossName(c.by)} está revivendo ${name}` : `✝ ${name}`;
  $('downSub').textContent = mine ? `Segure ${INV_CROSS.keyLabel} · ${Math.max(0, INV_CROSS.hold - c.prog).toFixed(1)} s` : digCut ? 'O dano cortou o reviver' : busy ? 'Espera o outro terminar' : `Segure ${INV_CROSS.keyLabel} para reviver`;
  $('downFill').style.width = `${Math.round((mine || (c.by && c.prog > 0) ? Math.min(1, c.prog / INV_CROSS.hold) : 0) * 100)}%`;
}
function survNet(ev) {
  const k = ev[0];
  if (k === 'spts') {
    const who = entOf(ev[1]);
    const changed = who ? acceptPurse(who, ev[2], ev.length > 4 ? ev[4] : null) : false;
    if (changed && player && ev[1] === online.myId && ev[3]) survPop(ev[3]);
    if (player && ev[1] === online.myId) paintSurvPurse();
  } else if (k === 'spap') {
    const who = entOf(ev[1]); if (who) { if (!who.pap) who.pap = {}; who.pap[ev[2]] = ev[3]; who.papGun = ev[2]; who.papUntil = ev[7]; const before = who.pts | 0; if (acceptPurse(who, ev[4], ev.length > 8 ? ev[8] : null) && who === player && (who.pts | 0) !== before) survPop((who.pts | 0) - before); }
    if (player && ev[1] === online.myId) { survApplyGun(player, ev[2]); survShowCard(`${PAPADA_NAME} ${ev[3]}/3`, ev[6] || ''); paintSurvPurse(); }
  } else if (k === 'sgun') {
    const who = entOf(ev[1]); if (!who) return;
    const before = who.pts | 0;
    who.slots = [ev[2], ev[3], who.slots ? who.slots[2] : KNIFE]; who.slotOn = [1, ev[4] ? 1 : 0, 1]; who.weapon = ev[5];
    if (ev.length > 9) { if (acceptPurse(who, ev[6], ev[9]) && who === player && (who.pts | 0) !== before) survPop((who.pts | 0) - before); }
    else acceptPurse(who, ev[6], null);
    if (!who.mag) who.mag = WEAPONS.map((w) => w.mag);
    if (!who.reserve) who.reserve = WEAPONS.map((w) => w.reserve);
    survApplyGun(who, who.slots[0]); if (who.slotOn[1]) survApplyGun(who, who.slots[1]);
    setWeapon(who, who.weapon);
    if (who === player && ev[8]) flashMsg(ev[8] === 'ammo' ? 'Munição cheia' : `Nova arma: ${WEAPONS[who.weapon].short}`);
    if (who === player) paintSurvPurse();
  } else if (k === 'dnw') {
    const who = entOf(ev[1]); if (!who) return;
    if (!who.down) who.loadSnap = snapshotLoadout(who);
    who.lives = ev[2] | 0;
    who.downUntil = ev[3];
    who.down = true; who.alive = true; who.out = false; who.downFinal = false;
    who.downMag = DOWNED.mag; who.crouch = 0; who.revP = 0; who.revBy = 0;
    if (!who.downBlend) who.downBlend = 0;
    setWeapon(who, DOWNED.pistol);
    if (who === player) { const msg = $('centermsg'); if (msg) { msg.textContent = ''; msgTimer = 0; } }
  } else if (k === 'ldk') {
    const who = entOf(ev[1]); if (!who) return;
    const stood = ev[18] === 1;
    applyKeep(who, ev.slice(2, 18));
    who.down = false; who.downBlend = 0; who.revP = 0; who.revBy = 0; who.downMag = 0;
    if (stood) { who.alive = true; who.hp = Math.max(who.hp || 0, 100); who.out = false; who.invulnUntil = gameTime + INVULN; }
    setWeapon(who, who.weapon);
    if (who.model) { who.model.group.rotation.order = 'XYZ'; who.model.group.rotation.x = 0; who.model.group.rotation.z = 0; }
    if (who === player && stood) { flashMsg('De pé, com as armas de antes.'); if (state === 'playing') lockPointer(); }
    if (who === player) paintSurvPurse();
  } else if (k === 'sbox') {
    survBox = { phase: ev[1], weapon: ev[2], until: ev[3], owner: ev[4] };
    if (player && ev[4] === online.myId && ev.length > 6) {
      const before = player.pts | 0;
      if (acceptPurse(player, ev[5], ev[6]) && (player.pts | 0) !== before) survPop((player.pts | 0) - before);
      paintSurvPurse();
    }
    if (ev[1] === 'idle' && survGfx && survGfx.offer) { scene.remove(survGfx.offer); survGfx.offer = null; }
  }
}
function parkSurvFlash(open) {
  const msg = $('centermsg');
  if (msg) msg.style.top = open ? '42%' : '';
}
function survPrompt(hit) {
  const el = $('sPrompt'); if (!el) return;
  if (!hit || state !== 'playing' || !player || !player.alive) { el.classList.add('hidden'); parkSurvFlash(false); return; }
  const segure = `Segure ${SURV.useLabel}`;
  let p1 = '', p2 = '';
  if (hit.kind === 'pap') {
    const w = WEAPONS[player.weapon], why = papRefuse(w), tier = papTierOf(player, player.weapon);
    if (player.papUntil > gameTime && player.papGun === player.weapon) { p1 = `${PAPADA_NAME} · na brasa`; p2 = 'espera a arma voltar'; }
    else if (why === 'lamina') { p1 = PAPADA_NAME; p2 = 'lâmina não entra'; }
    else if (why) { p1 = PAPADA_NAME; p2 = 'essa arma não entra'; }
    else if (tier >= 3) { p1 = `${PAPADA_NAME} · tier 3`; p2 = statLine(w, 2, 3).text; }
    else { const cost = blessCost(player, [10000, 25000, 50000][tier]), line = statLine(w, tier, tier + 1); p1 = `${PAPADA_NAME} ${tier ? '· tier ' + tier : ''} · ${fmtPts(cost)} pts`; p2 = `${line.text}${player.pts < cost ? ` · falta ${fmtPts(cost - (player.pts | 0))}` : ` · ${segure}`}`; }
  } else if (hit.kind === 'box') {
    if (survBox.phase === 'spin') { p1 = BOX_NAME; p2 = 'girando…'; }
    else if (survBox.phase === 'offer') { p1 = `${BOX_NAME} · ${WEAPONS[survBox.weapon] ? WEAPONS[survBox.weapon].short : ''}`; p2 = survBox.owner === (online ? online.myId : player.id) ? `${segure} pra pegar` : 'esperando quem girou'; }
    else { const boxCost = blessCost(player, SURV.boxPrice); p1 = `${BOX_NAME} · ${fmtPts(boxCost)} pts`; p2 = (player.pts | 0) < boxCost ? `falta ${fmtPts(boxCost - (player.pts | 0))}` : segure; }
  } else {
    const wall = hit.p, name = WEAPONS[wall.w] ? WEAPONS[wall.w].name : 'Arma';
    const on = player.slotOn || [1, 1, 1];
    const owns = player.slots && ((on[0] && player.slots[0] === wall.w) || (on[1] && player.slots[1] === wall.w));
    const need = owns && needsAmmo(player, wall.w);
    const cost = blessCost(player, owns ? wall.ammo : wall.price);
    p1 = owns && !need ? name : `${name} · ${fmtPts(cost)} pts`;
    p2 = !owns ? ((player.pts | 0) < cost ? `falta ${fmtPts(cost - (player.pts | 0))}` : segure) : need ? ((player.pts | 0) < cost ? `munição · falta ${fmtPts(cost - (player.pts | 0))}` : `munição · ${segure}`) : 'munição cheia';
  }
  el.classList.remove('hidden'); el.querySelector('.bp1').innerHTML = p1; el.querySelector('.bp2').innerHTML = p2;
  parkSurvFlash(true);
}
function survTick(dt) {
  if (!survOn()) { if ($('sPrompt')) $('sPrompt').classList.add('hidden'); document.body.classList.remove('survmode'); if ($('survPts')) $('survPts').classList.add('hidden'); return; }
  paintSurvPurse();
  if (papCardT > 0) { papCardT -= dt; if (papCardT <= 0 && $('papCard')) $('papCard').classList.add('hidden'); }
  if (!online && survBox.phase === 'spin' && gameTime >= survBox.until) survBox = { ...survBox, phase: 'offer', until: gameTime + SURV.boxHold };
  if (!online && survBox.phase === 'offer' && gameTime >= survBox.until) survBox = { phase: 'idle', weapon: -1, until: 0, owner: 0 };
  if (survGfx) {
    tickStation(survGfx.pap, gameTime, 'on'); tickStation(survGfx.box, gameTime, survBox.phase);
    const show = survBox.phase === 'offer' || survBox.phase === 'spin';
    const want = survBox.weapon | 0;
    if (show && (!survGfx.offer || survGfx.offer.userData.w !== want)) {
      if (survGfx.offer) scene.remove(survGfx.offer);
      survGfx.offer = WEAPONS[want] && WEAPONS[want].ray ? makeRayOffer() : makeOfferGun();
      survGfx.offer.userData.w = want; scene.add(survGfx.offer);
    }
    if (survGfx.offer) {
      const b = survGfx.layout.box; survGfx.offer.visible = show && !!b; if (b) survGfx.offer.position.set(b.x, (b.y || 0), b.z); tickStation(survGfx.offer, gameTime);
      if (!show) { scene.remove(survGfx.offer); survGfx.offer = null; }
    }
  }
  const hit = player && player.alive ? survNearest() : null;
  survPrompt(hit);
  if (player && hit && !player.down && (keys[SURV.use] || padHold.lb)) { // controle: LB faz o papel do F no Survival
    if (!player.survHoldAt) player.survHoldAt = gameTime;
    if (gameTime - player.survHoldAt >= SURV.hold && !player.survFired) { player.survFired = true; survUse(); }
  } else if (player) { player.survHoldAt = 0; player.survFired = false; }
  if (survGfx && player && player.alive) {
    const pin = (id, p, color) => {
      const el = $(id); if (!el) return;
      const d = Math.hypot(player.pos.x - p.x, player.pos.z - p.z);
      if (d < 4) { el.classList.add('hidden'); return; }
      placeMark(el, new V3(p.x, (p.y || 0) + 2.8, p.z), color, Math.round(d) + ' m');
    };
    if (survGfx.layout.papada) pin('papMark', survGfx.layout.papada, '#ff7a18');
    if (survGfx.layout.box) pin('boxMark', survGfx.layout.box, '#ffd24a');
    else { const m = $('boxMark'); if (m) m.classList.add('hidden'); }
    unstickSurvMarks();
  } else {
    for (const id of ['papMark', 'boxMark']) { const m = $(id); if (m) m.classList.add('hidden'); }
  }
  survPaintHeld();
  if (player && player.papUntil && gameTime >= player.papUntil && player.papGun === player.weapon) { player.papUntil = 0; survPaintHeld(); }
}
// ---------- Modo história: oferta, barra, mapa do Grok e cast. A invasão clássica não entra aqui. ----------
const HCAST = {
  grok: ['#7DF9FF', 2.4, 'sine', 420, 880],
  monster: ['#b6ff3a', 1.7, 'square', 160, 520],
  torta: ['#ffd0e4', 2.2, 'sine', 520, 1040],
  tosse: ['#d6ff6a', 1.2, 'sawtooth', 180, 90],
  barriga: ['#9ad7ff', 8, 'triangle', 240, 80],
  bencao: ['#ffe38a', 8, 'sine', 660, 990],
  cachaca: ['#ffb347', 1.8, 'sawtooth', 140, 70],
  grokbot: ['#7DF9FF', 1.5, 'square', 880, 440],
  integra: ['#f4f7ff', 2.1, 'triangle', 700, 1400],
  cheers: ['#ff4a2a', 8.5, 'sawtooth', 90, 40],
  joelhos: ['#d7c4ff', 1.3, 'sine', 280, 640],
  cafe: ['#c47a3a', 1.6, 'sine', 420, 760],
};
function historiaRing(at, color, to) { if (!at) return; invRing(at, color, 0.2, to || 1.4, 0.4, 0.15); }
function storyEstalo(shooter, hurt) {
  if (!shooter || !hurt) return;
  const dmg = estaloRoll(passLv(shooter, 'estalo'), Math.random);
  if (!(dmg > 0)) return;
  let at = null;
  for (const e of hurt) if (e && e.zt && e.pos) { at = e.pos; break; }
  if (!at) return;
  historiaRing(at, '#ffb347', ESTALO_R); puff(at, 0xffb347);
  for (const z of entities) {
    if (!z || !z.zt || !z.alive || hurt.has(z) || !z.pos) continue;
    const d = Math.hypot(z.pos.x - at.x, z.pos.z - at.z);
    if (d > ESTALO_R || Math.abs(z.pos.y - at.y) > 2.2) continue;
    damage(z, dmg * (0.45 + 0.55 * (1 - d / ESTALO_R)), shooter, W_NADE, false);
  }
}
const hEmbers = [];
const hPlateMeshes = new Map();
function spawnHEmber(x, y, z, r, life) {
  if (!isHistoria(mode)) return;
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(Math.max(0.4, r || 1), 12), new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0.72, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, (y || 0) + 0.06, z);
  scene.add(mesh);
  hEmbers.push({ mesh, until: gameTime + (life > 0 ? life : 2.2) });
}
let storyCapN = 0, storyEggMirror = null, eggSet = null, eggPee = [];
function storyWaveCap() { return isHistoria(mode) ? ((!online && inv && inv.egg) ? eggCap(inv.egg) : (storyCapN || INV.WAVES)) : INV.WAVES; }
function eggBook() { if (!isHistoria(mode)) return null; if (!online && inv && inv.egg) return inv.egg; return storyEggMirror || (storyEggMirror = createEgg(() => 0)); }
function historiaMe(id) { return online ? id === online.myId : !!player && id === player.id; }
function storyWho(id) { return historiaMe(id) ? player : (online ? entOf(id) : null); }
function storyShockPulse(p) {
  if (!p || p.eggShockAt > gameTime) return;
  p.eggShockAt = gameTime + 1.15;
  historiaRing(p.pos, '#7DF9FF', 6.5);
  if (online) { netEv(['qe', 's']); return; }
  if (inv) inv.eggShock(p);
}
function storyEggEvent(ev) {
  const book = eggBook(), kind = ev[1];
  if (kind === 'msg') { flashMsg(ev[2]); msgTimer = 4.2; return; }
  if (kind === 'cagas') {
    const e = storyWho(ev[2]);
    if (e && e.pos) {
      const good = (ev[3] | 0) === 1;
      historiaRing(e.pos, good ? '#b7f3a0' : '#c4a574', 3.4);
      puff(center(e, 0.35), good ? 0xb7f3a0 : 0x8d6b3a);
    }
    return;
  }
  if (kind === 'cap') { storyCapN = ev[2] | 0; return; }
  if (kind === 'step' && book) { book.steps[ev[2]] = true; return; }
  if (kind === 'fridge' && book) { book.fridge = true; return; }
  if (kind === 'z') { const z = online ? entOf(ev[2]) : (inv && inv.zombies.find((x) => x.id === ev[2])); if (z) { z.egg = ev[3]; if (ev[3] === 'ally') z.friendly = true; if (ev[4]) z.name = ev[4]; if (ev[5] > 0) z.hp = z.maxHp = ev[5]; if (ev[6] > 0) z.size = ev[6]; } return; }
  if (kind === 'ult') { const e = storyWho(ev[2]); const u = ULTS[ev[3]]; if (e && u) { e.hUlt = ev[3]; e.hSel = ev[3]; if (historiaMe(ev[2])) flashMsg(`${u.icon} ${u.name}`); } return; }
  if (kind === 'form') { const e = storyWho(ev[2]); if (e) { e.ultForm = ev[3]; e.ultUntil = gameTime + (+ev[4] || 0); } return; }
  if (kind === 'ally') { redressUltAlly(ev[2], ev[3], +ev[4] || 0); return; }
  if (kind === 'line') { storyBeams.push({ x: ev[2], y: ev[3], z: ev[4], fx: ev[5], fz: ev[6], len: 78, color: 0xf4f1ea, until: gameTime + 0.38, mesh: null }); return; }
  if (kind === 'pud') { storyPuddle(ev[2], ev[3], ev[4], ev[5], ev[6]); return; }
  if (kind === 'arm') { const e = storyWho(ev[2]); if (e && e.pos) { puff(center(e, 1.4), 0x7dff4a); historiaRing(e.pos, '#b6ff3b', 3.2); } return; }
  if (kind === 'pee') { eggPee.push({ x: ev[2], y: ev[4] || 0.04, z: ev[3], until: gameTime + 5.5, mesh: null }); return; }
  if (kind === 'zap') { historiaRing({ x: ev[3], y: ev[4], z: ev[5] }, '#7DF9FF', 6.5); tone('square', 180, 90, 0.12, 0.22); return; }
  if (kind === 'anim') { const e = storyWho(ev[2]); if (e) { e.hAnim = 'joelhos'; e.hAnimUntil = gameTime + (ev[3] === 'wall' ? 0.8 : 2); if (ev[3] === 'wall' && historiaMe(ev[2])) { e.vel.y = 8; e.onGround = false; } } return; }
  if (kind === 'hide') { const e = storyWho(ev[2]); if (e) e.eggHideUntil = gameTime + (+ev[3] || 10); return; }
  if (kind === 'suit') { const e = storyWho(ev[2]); if (e) e.eggSuit = true; return; }
  if (kind === 'shock') { const e = storyWho(ev[2]); if (e) { e.eggShock = true; e.eggShockNext = false; if (historiaMe(ev[2])) flashMsg('Controle da cancela · atire para dar choque'); } return; }
  if (kind === 'boost') { const e = storyWho(ev[2]); if (e) { e.hp = ev[3] | 0; e.hpCap = ev[4] | 0; } if (book && historiaMe(ev[2])) book.drunk[ev[2]] = 1; return; }
  if (kind === 'hp') { const e = storyWho(ev[2]); if (e) { e.hp = ev[3] | 0; e.hpCap = ev[4] | 0; e.eggShock = false; } return; }
  if (kind === 'muro' && book) { book.muroTaken = true; return; }
  if (kind === 'seat') {
    const e = storyWho(ev[2]); if (!e) return;
    if ((ev[3] | 0) > 0) {
      e.eggSeat = true; e.crouch = 0.9;
      e.eggSeatPos = { x: LINK_ROOM.sofa.x, y: e.pos ? e.pos.y : 0, z: LINK_ROOM.sofa.z };
    } else if (!e.eggTrap) { e.eggSeat = false; e.eggSeatPos = null; e.crouch = 0; }
    return;
  }
  if (kind === 'link') {
    storyDoorOn = (ev[4] | 0) === 1;
    const e = ev[2] ? storyWho(ev[2]) : null;
    if (e) {
      e.eggTrap = storyDoorOn;
      e.eggSeat = storyDoorOn;
      if (!storyDoorOn) { e.eggSeat = false; e.eggTrap = false; e.eggSeatPos = null; e.crouch = 0; }
    }
    if (!storyDoorOn && linkDoorMesh) linkDoorMesh.visible = false;
    return;
  }
  if (kind === 'wv') { invBanner(ev[2], ev[3] || '', true); return; }
  if (kind === 'nar') { storyNarrate(ev[2], ev[3], ev[4]); return; }
  if (kind === 'fire') { ensureStoryFire(); return; }
  if (kind === 'warn' && historiaMe(ev[2])) { flashMsg(ev[3]); msgTimer = 2.4; return; }
  if (kind === 'bread') { const z = online ? entOf(ev[2]) : (inv && inv.zombies.find((x) => x.id === ev[2])); if (z) z.breadUntil = gameTime + (+ev[3] || 3); return; }
  if (kind === 'laser') { storyBeams.push({ x: ev[2], y: ev[3], z: ev[4], fx: ev[5], fz: ev[6], until: gameTime + 0.32, mesh: null }); return; }
  if (kind === 'camp') { const z = online ? entOf(ev[2]) : (inv && inv.zombies.find((x) => x.id === ev[2])); if (z && z.pos) { z.pos.set(ev[3], ev[4], ev[5]); if (z.vel) z.vel.set(0, 0, 0); } return; }
  if (kind === 'ruin') { storyRuin(); return; }
}
const ADV_LOCAL = 'docao-historia-save';
function readAdventureLocal() {
  try { const raw = localStorage.getItem(ADV_LOCAL); if (!raw) return null; const snap = JSON.parse(raw); if (adventureExpired(snap)) { localStorage.removeItem(ADV_LOCAL); return null; } return snap; } catch (e) { return null; }
}
function writeAdventureLocal(snap) { try { localStorage.setItem(ADV_LOCAL, JSON.stringify(snap)); } catch (e) { /* o navegador recusou o storage */ } }
function clearAdventureLocal() { try { localStorage.removeItem(ADV_LOCAL); } catch (e) { /* já estava limpo */ } }
function saveStoryAdventure() {
  if (!isHistoria(mode) || state !== 'paused') return;
  if (online) { if (online.myId === online.hostId) online.net.send({ t: 'saveAdv' }); return; }
  if (!inv || !inv.egg) return;
  writeAdventureLocal(packAdventure(inv, [player]));
  flashMsg(`Aventura salva na wave ${inv.wave}. O código local vale por 10 dias.`);
}
function paintEggPrompt() {
  // Os capítulos secretos não escrevem a receita na tela. Quem acha, acha.
}
function buildEggSet() {
  if (eggSet || !scene) return;
  eggSet = new THREE.Group(); scene.add(eggSet);
  const white = new THREE.MeshBasicMaterial({ color: 0xf4f1ea }), bowl = new THREE.MeshBasicMaterial({ color: 0xd7e4ee });
  for (const u of EGG_SPOTS.urinals) {
    const g = new THREE.Group(); g.position.set(u.x, 0.85, u.z);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 0.28), white));
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.22), bowl); b.position.set(0, -0.28, -0.16); g.add(b);
    eggSet.add(g);
  }
  const pool = new THREE.Group(); pool.position.set(EGG_SPOTS.pool.x, EGG_SPOTS.pool.y + 0.78, EGG_SPOTS.pool.z);
  pool.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 1.15), new THREE.MeshBasicMaterial({ color: 0x1c6b3a })));
  const felt = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.04, 0.9), new THREE.MeshBasicMaterial({ color: 0x2f9e57 })); felt.position.y = 0.1; pool.add(felt);
  for (const c of [[-1, 0], [1, 0], [0, -0.5], [0, 0.5]]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), new THREE.MeshBasicMaterial({ color: 0x6b3a1c })); leg.position.set(c[0], -0.42, c[1]); pool.add(leg); }
  eggSet.add(pool);
  const fridge = new THREE.Group(); fridge.position.set(EGG_SPOTS.fridge.x, 0.9, EGG_SPOTS.fridge.z); fridge.visible = false; fridge.name = 'promo';
  fridge.add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.7, 0.7), new THREE.MeshBasicMaterial({ color: 0xe8eef2 })));
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.15, 0.06), new THREE.MeshBasicMaterial({ color: 0xb9d7ee })); door.position.set(0, 0.15, 0.36); fridge.add(door);
  eggSet.add(fridge);
}
function stepEggLooks() {
  const on = isHistoria(mode) && state === 'playing';
  if (!on) { if (eggSet) eggSet.visible = false; return; }
  buildEggSet(); eggSet.visible = true;
  const book = eggBook();
  const fridge = eggSet.children.find((c) => c.name === 'promo');
  if (fridge) fridge.visible = !!(book && book.fridge);
  for (const p of entities) {
    if (!p || p.zt) continue;
    const hidden = p.eggHideUntil > gameTime;
    if (p.model && p.model.group) {
      if (hidden) { if (p._eggVis == null) p._eggVis = p.model.group.visible; p.model.group.visible = false; }
      else if (p._eggVis != null) { p.model.group.visible = p._eggVis; p._eggVis = null; }
      const big = !hidden && p.ultForm === 'frenesi' && p.ultUntil > gameTime;
      const s = big ? 1.85 : 1;
      if (p.model.group.userData.ultScale !== s) { p.model.group.scale.setScalar(s); p.model.group.userData.ultScale = s; }
    }
    if (historiaMe(p.id) && fp && fp.root) {
      if (hidden) { if (p._eggFp == null) p._eggFp = fp.root.visible; fp.root.visible = false; }
      else if (p._eggFp != null) { fp.root.visible = p._eggFp; p._eggFp = null; }
      const big = !hidden && p.ultForm === 'frenesi' && p.ultUntil > gameTime;
      fp.root.scale.setScalar(big ? 1.65 : 1);
    }
    if (p.eggSuit && p.model && p.model.group && !p.model.group.userData.suit) {
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.55, 0.42), new THREE.MeshBasicMaterial({ color: 0x1f6b45 }));
      vest.position.y = 1.15; p.model.group.add(vest); p.model.group.userData.suit = vest;
    }
  }
  for (const z of entities) {
    if (!z || !z.zt || !z.model || !z.model.group) continue;
    if ((z.zt === 'corrupt' || z.zt === 'bossBig') && z.skin) dressCast(z);
    dressStoryExtra(z);
    const s = z.egg === 'refri' ? 1.28 : z.egg === 'cria' ? 0.72 : z.egg === 'lanche' ? 1.05 : 0;
    if (s && !z.model.group.userData.eggFit) { z.model.group.scale.multiplyScalar(s); z.model.group.userData.eggFit = s; }
    if (z.egg === 'chavi') dressChavi(z);
    if (z.egg === 'refri' && z.alive && Math.random() < 0.08) puff(center(z, (z.size || 1) * 1.2), 0xb7f3ff);
    if (z.egg === 'lanche' && z.alive) z.model.group.position.y = (z.pos.y || 0) + Math.sin(gameTime * 4) * 0.04;
    if (z.friendly && z.alive && !z.model.group.userData.ally) {
      const mark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0x3ecf6e }));
      mark.position.y = 2.05; z.model.group.add(mark); z.model.group.userData.ally = 1;
    }
  }
  const keep = [];
  for (const g of eggPee) {
    if (g.until <= gameTime) { if (g.mesh) scene.remove(g.mesh); continue; }
    if (!g.mesh) { g.mesh = new THREE.Mesh(new THREE.CircleGeometry(1.15, 12), new THREE.MeshBasicMaterial({ color: 0xd6e24a, transparent: true, opacity: 0.55, depthWrite: false })); g.mesh.rotation.x = -Math.PI / 2; g.mesh.position.set(g.x, (g.y || 0) + 0.05, g.z); scene.add(g.mesh); }
    keep.push(g);
  }
  eggPee = keep;
  for (let i = ultPuddles.length - 1; i >= 0; i--) {
    if (ultPuddles[i].until > gameTime) continue;
    scene.remove(ultPuddles[i].mesh);
    ultPuddles.splice(i, 1);
  }
  stepStoryFire();
  stepStoryBeams();
  stepStoryCut();
  stepLinkDoor();
}
let storyFire = null, storyBeams = [], storyCut = null, linkShirtTex = null, ultPuddles = [];
function storyPuddle(x, z, y, r, dur) {
  if (!scene) return;
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(Math.max(1, +r || 7), 22), new THREE.MeshBasicMaterial({ color: 0xd6e24a, transparent: true, opacity: 0.42, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, (y || 0) + 0.06, z); scene.add(mesh);
  ultPuddles.push({ mesh, until: gameTime + (+dur || 8) });
}
function redressUltAlly(id, zt, size) {
  const z = online ? entOf(id) : (inv && inv.zombies.find((x) => x.id === id));
  if (!z) return;
  z.zt = zt || z.zt; z.friendly = true; z.egg = 'ally';
  if (size > 0) z.size = size;
  if (!z.model || !z.model.group || !scene) return;
  scene.remove(z.model.group);
  z.model = makeZombie(z.zt);
  z.model.group.userData.size = z.size || 1;
  if (z.pos) z.model.group.position.copy(z.pos);
  scene.add(z.model.group);
}
let chaviShirtTex = null;
function chaviShirtMap() {
  if (chaviShirtTex) return chaviShirtTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#f4f7ff'; x.fillRect(0, 0, 256, 96);
  x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1a1c22';
  x.fillText('CHAVI', 128, 50);
  chaviShirtTex = new THREE.CanvasTexture(c); chaviShirtTex.colorSpace = THREE.SRGBColorSpace;
  return chaviShirtTex;
}
function dressChavi(z) {
  if (!z.model || !z.model.group || z.model.group.userData.chavi) return;
  scene.remove(z.model.group);
  z.model = makeDocao(getSkin('classico'));
  const skinM = z.model.flashMats && z.model.flashMats[0];
  const shirt = z.model.flashMats && z.model.flashMats[2];
  if (skinM) { skinM.color.set('#f7fbff'); if (skinM.emissive) { skinM.emissive.set('#fff4b0'); skinM.emissiveIntensity = 0.9; } }
  if (z.model.snout && z.model.snout.material) { z.model.snout.material.color.set('#ffe9a8'); if (z.model.snout.material.emissive) z.model.snout.material.emissive.set('#fff1a8'); }
  if (shirt) { shirt.map = chaviShirtMap(); shirt.color.set('#ffffff'); if (shirt.emissive) shirt.emissive.set('#ffffff'); }
  if (z.pos) z.model.group.position.copy(z.pos);
  z.model.group.rotation.y = z.yaw || 0;
  z.model.group.userData.chavi = 1;
  scene.add(z.model.group);
}
function stepLinkDoor() {
  if (!scene) return;
  if (!linkDoorMesh) {
    linkDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.44, 2.55, 0.08), new THREE.MeshBasicMaterial({ color: 0xd7eef8, transparent: true, opacity: 0.62, depthWrite: false }));
    linkDoorMesh.position.set(0, 1.28, -25.39);
    scene.add(linkDoorMesh);
  }
  linkDoorMesh.visible = !!(isHistoria(mode) && storyDoorOn && state === 'playing');
}
function linkShirtMap() {
  if (linkShirtTex) return linkShirtTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#111'; x.fillRect(0, 0, 256, 96);
  x.font = 'bold 42px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#F7A531';
  x.fillText('LINK NELES', 128, 50);
  linkShirtTex = new THREE.CanvasTexture(c); linkShirtTex.colorSpace = THREE.SRGBColorSpace;
  return linkShirtTex;
}
function bigSkin() {
  const item = itemById('c20');
  if (item && item.costume) return Object.assign({ id: 'c20', name: 'Él Big' }, item.costume);
  return getSkin('classico');
}
function dressCast(z) {
  if (!z.model || !z.model.group || z.model.group.userData.cast) return;
  const big = z.zt === 'bossBig';
  scene.remove(z.model.group);
  z.model = makeDocao(big ? bigSkin() : getSkin(z.skin || 'classico'));
  rottenCast(z.model);
  if (z.pos) z.model.group.position.copy(z.pos);
  z.model.group.rotation.y = z.yaw || 0;
  z.model.group.userData.cast = 1;
  z.model.group.userData.size = z.size || (big ? 2.15 : 1);
  if (big) z.model.group.scale.setScalar(2.15);
  scene.add(z.model.group);
  z.bubble = new THREE.Mesh(new THREE.SphereGeometry(1.25, 12, 10), new THREE.MeshBasicMaterial({ color: 0x7DF9FF, transparent: true, opacity: 0.25, depthWrite: false }));
  z.bubble.position.y = 1.1; z.bubble.visible = false; z.model.group.add(z.bubble);
  if (z.swingT == null) z.swingT = 9;
  const w = big ? 0 : ((z.weapon | 0) || 1);
  z.weapon = w; z.slots = [w, w, KNIFE];
  setWeapon(z, w);
  if (big && z.model.guns) {
    for (const g of z.model.guns) g.traverse((o) => {
      if (!o.material || o.userData.isOutline) return;
      for (const m of [].concat(o.material)) if (m.color) m.color.set('#d8261c');
    });
  }
}
function dressStoryExtra(z) {
  const g = z.model.group;
  const link = z.zt === 'sinuca' || z.zt === 'bonezinho' || z.zt === 'bossOclinhos';
  if (link && !g.userData.link) {
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: linkShirtMap(), depthWrite: false }));
    spr.position.set(0, z.zt === 'bossOclinhos' ? 1.35 : 1.05, 0.46);
    spr.scale.set(0.86, 0.32, 1);
    g.add(spr);
    const cue = new THREE.Mesh(new THREE.BoxGeometry(0.06, z.zt === 'bossOclinhos' ? 2.4 : 1.15, 0.06), new THREE.MeshBasicMaterial({ color: 0x8a5a28 }));
    cue.position.set(0.42, 0.9, 0.15); cue.rotation.z = 0.7;
    g.add(cue);
    g.userData.link = 1;
  }
  if (z.zt === 'bossOclinhos' && !g.userData.specs) {
    const specs = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.06), new THREE.MeshBasicMaterial({ color: 0x111 }));
    specs.position.set(0, 1.72, 0.42); g.add(specs); g.userData.specs = 1;
  }
  if (z.breadUntil > gameTime) {
    if (!g.userData.bread) {
      const s = new THREE.Mesh(new THREE.SphereGeometry((z.size || 1) * 1.15, 12, 8), new THREE.MeshBasicMaterial({ color: 0xf2d27a, transparent: true, opacity: 0.38, depthWrite: false }));
      s.position.y = 1.05; g.add(s); g.userData.bread = s;
    }
  } else if (g.userData.bread) { g.remove(g.userData.bread); g.userData.bread = null; }
}
const FIRE_SPOTS = [[-24, 7.2, 12], [24, 7.2, 12], [-22, 10, 40], [22, 10, 40], [0, 12, 28], [-8, 4.2, 22], [12, 6, 34], [20, 3, 8]];
function ensureStoryFire() {
  if (storyFire || !scene) return;
  storyFire = new THREE.Group(); scene.add(storyFire);
  for (const [x, y, z] of FIRE_SPOTS) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.9, depthWrite: false }));
    s.position.set(x, y, z); s.scale.setScalar(1.6 + Math.random()); s.userData.base = s.scale.x;
    storyFire.add(s);
  }
}
function clearStoryFire() {
  if (storyFire) { scene.remove(storyFire); storyFire = null; }
  for (const b of storyBeams) if (b.mesh) scene.remove(b.mesh);
  storyBeams = [];
  if (eggSet) {
    eggSet.userData.ruined = 0;
    for (const c of [...eggSet.children]) if (c.name === 'patio') eggSet.remove(c);
  }
}
function stepStoryFire() {
  if (!storyFire) return;
  let i = 0;
  for (const s of storyFire.children) { s.scale.setScalar(s.userData.base * (0.75 + 0.35 * Math.abs(Math.sin(gameTime * 7 + i)))); i++; }
}
function storyRuin() {
  ensureStoryFire();
  if (!eggSet || eggSet.userData.ruined) return;
  eggSet.userData.ruined = true;
  if (storyFire) storyFire.visible = false;
  const patio = new THREE.Mesh(new THREE.BoxGeometry(52, 0.08, 36), new THREE.MeshBasicMaterial({ color: 0x3a2a22 }));
  patio.name = 'patio'; patio.position.set(0, 0.05, 28); eggSet.add(patio);
  const grass = new THREE.Mesh(new THREE.BoxGeometry(18, 0.04, 10), new THREE.MeshBasicMaterial({ color: 0x2f6b32 }));
  grass.name = 'patio'; grass.position.set(0, 0.1, 24); eggSet.add(grass);
  flashMsg('O bloco 1 da Cheers virou pátio da HOTMILK');
}
function stepStoryBeams() {
  const keep = [];
  for (const b of storyBeams) {
    if (b.until <= gameTime) { if (b.mesh) scene.remove(b.mesh); continue; }
    if (!b.mesh) {
      const len = b.len || 22;
      b.mesh = new THREE.Mesh(new THREE.BoxGeometry(b.len ? 0.28 : 0.16, b.len ? 0.28 : 0.16, len), new THREE.MeshBasicMaterial({ color: b.color || 0xF7A531 }));
      b.mesh.position.set(b.x + b.fx * len * 0.5, b.y, b.z + b.fz * len * 0.5);
      b.mesh.rotation.y = Math.atan2(b.fx, b.fz);
      scene.add(b.mesh);
    }
    keep.push(b);
  }
  storyBeams = keep;
}
function ensureStoryCut() {
  let el = $('storyCut');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'storyCut';
  el.style.cssText = 'position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;background:rgba(12,6,4,0.92);color:#ffe7b0;font:700 28px sans-serif;text-align:center;padding:48px;letter-spacing:0.3px';
  document.body.appendChild(el);
  return el;
}
function startStoryCut() {
  if (storyCut) return;
  storyCut = { t0: gameTime };
  const el = ensureStoryCut();
  el.style.display = 'flex';
  try { document.exitPointerLock(); } catch (e) { /* a câmera solta quando o navegador deixa */ }
}
function stopStoryCut() {
  storyCut = null;
  const el = $('storyCut'); if (el) el.style.display = 'none';
}
function stepStoryCut() {
  if (!storyCut) return;
  const el = ensureStoryCut();
  const lines = [
    'A HOTMILK ainda queima, mas a horda parou.',
    'O Big da Cheers estava corrompido.',
    'Vocês não vieram para matar. Vieram libertar.',
    'O bloco 1 virou pátio. O C da camisa volta a brilhar.',
    'O Big abre os olhos. Está livre.',
    'A história da HOTMILK continua.',
  ];
  const i = Math.min(lines.length - 1, Math.floor((gameTime - storyCut.t0) / 2.2));
  el.textContent = lines[i];
}
function stepHistoriaWorld(dt) {
  if (!isHistoria(mode)) {
    if (hEmbers.length || hPlateMeshes.size) clearHistoriaWorld();
    return;
  }
  for (let i = hEmbers.length - 1; i >= 0; i--) {
    const em = hEmbers[i];
    const left = em.until - gameTime;
    if (left <= 0) { scene.remove(em.mesh); em.mesh.geometry.dispose(); hEmbers.splice(i, 1); continue; }
    em.mesh.material.opacity = Math.max(0.08, Math.min(0.72, left / 2.2));
  }
  const seen = new Set();
  for (const e of entities) {
    if (!e || !e.alive || !e.pos || e.zt) continue;
    const n = passLv(e, 'pratos');
    if (!n) continue;
    seen.add(e.id);
    let group = hPlateMeshes.get(e.id);
    if (!group || group.userData.n !== n) {
      if (group) { scene.remove(group); group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
      group = new THREE.Group(); group.userData.n = n;
      const color = n >= 3 ? 0xf7a531 : n === 2 ? 0xd5dbe3 : 0xcd7f32;
      for (let i = 0; i < n; i++) group.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 8, 16), new THREE.MeshBasicMaterial({ color })));
      scene.add(group); hPlateMeshes.set(e.id, group);
    }
    const pts = platePoints(e, gameTime);
    group.children.forEach((m, i) => { const q = pts[i]; if (q) m.position.set(q.x, q.y, q.z); m.rotation.y += dt * 3; });
  }
  for (const [id, group] of hPlateMeshes) if (!seen.has(id)) { scene.remove(group); group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); hPlateMeshes.delete(id); }
}
function clearHistoriaWorld() {
  for (const em of hEmbers) { scene.remove(em.mesh); if (em.mesh.geometry) em.mesh.geometry.dispose(); }
  hEmbers.length = 0;
  for (const group of hPlateMeshes.values()) { scene.remove(group); group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  hPlateMeshes.clear();
}
function historiaLive() { return isHistoria(mode) && state === 'playing' && !!player; }
function historiaDigit(code) {
  if (code === 'Digit1' || code === 'Numpad1') return 0;
  if (code === 'Digit2' || code === 'Numpad2') return 1;
  if (code === 'Digit3' || code === 'Numpad3') return 2;
  return -1;
}
function historiaFreeMouse() {
  deathUnlock = true;
  if (document.pointerLockElement) document.exitPointerLock();
}
function hMapOpen() { const el = $('hMap'); return !!(el && !el.classList.contains('hidden')); }
function historiaActor(pid) {
  if (player && (pid === player.id || (online && pid === online.myId))) return player;
  return online ? entOf(pid) : null;
}
function historiaWhy(id) {
  const u = HUPS[id] || ULTS[id];
  if (!player || !u) return 'Agora não';
  if (ULTS[id]) { if (player.hUlt !== id) return 'Esse ultimate não é seu'; }
  else if (!(player.hUps || []).includes(id)) return 'Você ainda não tem esse upgrade';
  if (!player.alive || player.down) return 'Só de pé';
  if (player.hRootUntil > gameTime) return 'Você está parado';
  const left = player.hCd && player.hCd[id] > gameTime ? Math.ceil(player.hCd[id] - gameTime) : 0;
  if (left > 0) return `${u.icon} ${u.name} · ${left} s`;
  return '';
}
function historiaOfferIds() {
  if (player && player.hOffer && player.hOffer.length) return player.hOffer;
  if (player && player.hPOffer && player.hPOffer.length) return player.hPOffer;
  return null;
}
function storyReviveNear() {
  if (!player || !player.alive || player.down || !survOn()) return false;
  for (const e of entities) {
    if (!e || e === player || !e.alive || !e.down || !e.pos) continue;
    if (Math.hypot(e.pos.x - player.pos.x, e.pos.z - player.pos.z) <= DOWNED.range + 0.35 && Math.abs(e.pos.y - player.pos.y) <= DOWNED.reachY) return true;
  }
  return false;
}
function applyHistoriaKit(e, info) {
  if (!e || !info) return;
  if (Array.isArray(info.hu)) { e.hUps = info.hu.slice(); e.hSel = info.hut || e.hUps[0] || e.hSel || ''; }
  if (info.hpss && typeof info.hpss === 'object') e.hPass = { ...info.hpss };
  if (info.hut) { e.hUlt = info.hut; e.hSel = info.hut; }
  if (info.lives != null) e.lives = info.lives | 0;
}
function historiaKey(e) { // true = a tecla fica no Modo história
  if (!isHistoria(mode) || state !== 'playing' || !player) return false;
  const offer = historiaOfferIds();
  const n = offer ? historiaDigit(e.code) : -1;
  if (n >= 0) { if (!e.repeat && offer[n]) historiaPick(offer[n]); return true; }
  if (e.code === 'KeyZ') { if (isSaber(player.weapon)) return false; if (!e.repeat && player.alive && !player.down) historiaUseSelected(); return true; }
  if (e.code === 'Escape' && hMapOpen()) { if (!e.repeat) closeHMap(); return true; }
  return false;
}
function historiaPick(id) {
  if (!isHistoria(mode) || !player || !id) return;
  const pass = player.hPOffer && player.hPOffer.includes(id) && !(player.hOffer && player.hOffer.includes(id));
  if (pass) { if (online) netEv(['hs', id]); else if (inv) inv.pickPassiva(player, id); return; }
  if (online) netEv(['hp', id]);
  else if (inv) inv.pickHistoria(player, id);
}
function historiaAim() { const d = new V3(); camera.getWorldDirection(d); return d; }
function historiaUse(id, extra) {
  if (!isHistoria(mode) || !player) return;
  const why = historiaWhy(id);
  if (why) { flashMsg(why); return; }
  const aimed = extra && Number.isFinite(+extra.x) && Number.isFinite(+extra.z);
  if (id === 'grok' && !aimed) { openHMap(); return; }
  if (online) {
    let x = player.pos.x, z = player.pos.z;
    const ult = ULTS[id];
    if (ult) {
      const T = gameTime;
      if (!player.hCd) player.hCd = {};
      player.hPend = id; player.hCd[id] = T + ult.cd;
      const udur = stretchDur(player, ult.dur);
      if (udur > 0) { player.ultForm = id; player.ultUntil = T + udur; }
      if (id === 'ceo') player.hPhaseUntil = T + udur;
      else if (id === 'vampiro') { player.fly = 1; player.hHopUntil = T + udur; }
      else if (id === 'bebado') { player.hImmuneUntil = T + udur; player.ultAnchor = { x: player.pos.x, z: player.pos.z }; player.ultAng = 0; }
      else if (id === 'vendedor') player.hImmuneUntil = T + udur;
      const d = historiaAim();
      netEv(['hu', id, x, z, d.x, d.y, d.z]);
      return;
    }
    if (id === 'cafe') {
      const yaw = player.yaw || 0;
      player.vel.x += -Math.sin(yaw) * 13;
      player.vel.z += -Math.cos(yaw) * 13;
    } else if (id === 'joelhos') {
      player.vel.y = 20; player.onGround = false;
    } else if (id === 'grok') {
      const spot = historiaSpot(PHYS, currentMap.size, extra.x, extra.z);
      if (!spot) { flashMsg('O PC do Grok não achou chão aí'); return; }
      player.pos.set(spot.x, spot.y, spot.z); player.vel.set(0, 0, 0); player.onGround = true;
      x = spot.x; z = spot.z;
    }
    const d = historiaAim();
    if (!player.hCd) player.hCd = {};
    player.hPend = id; player.hCd[id] = gameTime + HUPS[id].cd;
    netEv(['hu', id, x, z, d.x, d.y, d.z]);
    if (id === 'grok') closeHMap();
    return;
  }
  if (!inv) return;
  const got = inv.useHistoria(player, id, aimed ? { x: +extra.x, z: +extra.z } : {});
  if (id === 'grok' && got) closeHMap();
}
function historiaUseSelected() {
  if (!historiaLive() || !player.alive || player.down) return;
  if (player.hRootUntil > gameTime) { flashMsg('Você está parado'); return; }
  const ups = player.hUps || [];
  const ult = player.hUlt;
  const ready = (id) => !!(id && (id === ult || ups.includes(id)) && !(player.hCd && player.hCd[id] > gameTime));
  const id = ready(player.hSel) ? player.hSel : (ready(ult) ? ult : ups.find(ready));
  if (!id) { flashMsg(ups.length || ult ? 'Upgrade em recarga' : 'Nenhum upgrade ainda'); return; }
  player.hSel = id;
  historiaUse(id);
}
function openHOffer(ids, kind) {
  const box = $('hOfferCards'), el = $('hOffer');
  if (!box || !el || !isHistoria(mode)) return;
  const pass = kind === 'pass' || (kind !== 'up' && player && player.hPOffer && player.hPOffer.length && !(player.hOffer && player.hOffer.length));
  const title = el.querySelector('h3'), blurb = el.querySelector('p');
  if (title) title.textContent = pass ? 'Wave limpa' : 'O chefão caiu';
  if (blurb) blurb.textContent = pass ? 'Escolhe 1 passiva. Ela sobe de bronze até ouro e, no ouro, não volta mais.' : 'Escolhe 1 upgrade. Ele fica com você até o fim da partida.';
  box.innerHTML = '';
  (ids || []).forEach((id, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    if (pass) {
      const u = HPASS[id]; if (!u) return;
      const have = player && player.hPass ? (player.hPass[id] | 0) : 0;
      const next = Math.min(3, have + 1);
      b.innerHTML = `<i>${i + 1}</i> ${u.icon} ${escapeHtml(u.name)}<span>${escapeHtml(u.line(next))}</span><small class="rank-${next}">${RANKS[next]}</small>`;
    } else {
      const u = HUPS[id]; if (!u) return;
      b.innerHTML = `<i>${i + 1}</i> ${u.icon} ${escapeHtml(u.name)}<span>${escapeHtml(u.desc)}</span><small>recarga ${u.cd} s</small>`;
    }
    b.onclick = () => historiaPick(id);
    box.appendChild(b);
  });
  el.classList.remove('hidden');
  historiaFreeMouse();
}
function closeHOffer() {
  const el = $('hOffer'); if (el) el.classList.add('hidden');
  const box = $('hOfferCards'); if (box) box.innerHTML = '';
}
function openHMap() {
  const el = $('hMap'); if (!el || !historiaLive()) return;
  el.classList.remove('hidden');
  historiaFreeMouse();
  paintHMap();
}
function closeHMap() {
  const el = $('hMap'); if (el) el.classList.add('hidden');
  const offer = $('hOffer');
  if (offer && !offer.classList.contains('hidden')) return;
  if (state === 'playing' && player && player.alive) lockPointer();
}
function hMapPoint(ev) {
  const cvs = $('hMapCvs'), rect = cvs.getBoundingClientRect(), [hx, hz] = currentMap.size;
  const u = (ev.clientX - rect.left) / Math.max(1, rect.width);
  const v = (ev.clientY - rect.top) / Math.max(1, rect.height);
  return { x: (u * 2 - 1) * hx, z: (v * 2 - 1) * hz };
}
function paintHMap() {
  const cvs = $('hMapCvs'); if (!cvs || !hMapOpen() || !currentMap) return;
  const ctx = cvs.getContext('2d'), w = cvs.width, h = cvs.height, [hx, hz] = currentMap.size;
  if (!(hx > 0) || !(hz > 0)) return;
  const X = (x) => (x / hx + 1) * 0.5 * w, Z = (z) => (z / hz + 1) * 0.5 * h;
  ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#3ecf6e';
  for (const n of (nav && nav.nodes) || []) {
    if (n.ok === false) continue;
    ctx.fillRect(X(n.x) - 1.6, Z(n.z) - 1.6, 3.2, 3.2);
  }
  ctx.fillStyle = '#ff3b3b';
  for (const z of entities) {
    if (!z || !z.zt || !z.alive || !z.pos) continue;
    ctx.beginPath(); ctx.arc(X(z.pos.x), Z(z.pos.z), 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if (player && player.pos) {
    ctx.fillStyle = '#7DF9FF';
    ctx.beginPath(); ctx.arc(X(player.pos.x), Z(player.pos.z), 4.6, 0, Math.PI * 2); ctx.fill();
  }
}
function onHMapClick(ev) {
  if (!hMapOpen() || !player || !currentMap) return;
  const p = hMapPoint(ev);
  let spot = historiaSpot(PHYS, currentMap.size, p.x, p.z);
  if (!spot && nav && nav.nodes) {
    let best = null, bd = 2.6;
    for (const n of nav.nodes) {
      if (n.ok === false) continue;
      const d = Math.hypot(n.x - p.x, n.z - p.z);
      if (d < bd) { bd = d; best = n; }
    }
    if (best) spot = historiaSpot(PHYS, currentMap.size, best.x, best.z);
  }
  if (!spot) { flashMsg('O PC do Grok não achou chão aí'); return; }
  historiaUse('grok', { x: spot.x, z: spot.z });
}
function historiaCastFx(ev) {
  const id = ev[2], u = HUPS[id] || ULTS[id]; if (!u || !isHistoria(mode)) return;
  const e = historiaActor(ev[1]); if (!e || !e.pos) return;
  e.hAnim = id; e.hAnimUntil = gameTime + (u.anim || 0.8);
  if (ULTS[id]) {
    if (e === player) {
      if (player.hPend === id) player.hPend = null;
      if (!player.hCd) player.hCd = {};
      player.hCd[id] = gameTime + u.cd;
      if (u.dur > 0) { player.ultForm = id; player.ultUntil = gameTime + stretchDur(player, u.dur); }
      flashMsg(`${u.icon} ${u.name}`);
    }
    return;
  }
  const fx = HCAST[id];
  if (fx) {
    invRing(e.pos, fx[0], 0.25, fx[1], id === 'cheers' ? 0.55 : 0.4, id === 'cheers' || id === 'barriga' || id === 'bencao' ? 0.2 : 0.12);
    const vol = e === player ? 0.34 : 0.28 * distVol(e.pos);
    if (id === 'cheers') blastFx(e.pos, 8.5);
    else tone(fx[2], fx[3], fx[4], id === 'barriga' ? 0.34 : 0.18, vol);
  }
  if (e !== player) return;
  if (player.hPend === id) player.hPend = null;
  if (!player.hCd) player.hCd = {};
  player.hCd[id] = gameTime + u.cd;
  if (Number.isFinite(+ev[3])) player.hp = +ev[3];
  player.hShield = ev[4] | 0;
  const T = gameTime;
  const buff = stretchDur(player, u.dur);
  if (id === 'monster') player.hSpeedUntil = T + buff;
  else if (id === 'torta') player.hShieldUntil = T + buff;
  else if (id === 'bencao') player.hDmgUntil = T + buff;
  else if (id === 'cachaca') player.hImmuneUntil = T + buff;
  else if (id === 'grokbot') player.hAimUntil = T + buff;
  else if (id === 'integra') player.hReflectUntil = T + buff;
  else if (id === 'cheers') { player.hRootUntil = T + 3; player.hShieldUntil = 0; }
  flashMsg(`${u.icon} ${u.name}`);
  if (id === 'grok') closeHMap();
}
function paintHistoriaBar() {
  const bar = $('hBar'), offer = $('hOffer'), map = $('hMap'), slots = $('hSlots');
  const inMatch = isHistoria(mode) && !!player && (state === 'playing' || state === 'paused');
  if (!inMatch) {
    if (bar) bar.classList.add('hidden');
    if (slots) { slots.innerHTML = ''; delete slots.dataset.ups; }
    if (offer) offer.classList.add('hidden');
    if (map) map.classList.add('hidden');
    const sh = $('hShield'); if (sh) sh.classList.add('hidden');
    return;
  }
  const ups = (player.hUps || []).slice();
  if (player.hUlt && ULTS[player.hUlt] && !ups.includes(player.hUlt)) ups.unshift(player.hUlt);
  const owned = player.hPass || {};
  const passIds = Object.keys(owned).filter((id) => HPASS[id] && owned[id] > 0);
  if (bar) bar.classList.toggle('hidden', ups.length === 0 && passIds.length === 0);
  if (slots) {
    const sig = ups.join(',');
    if (slots.dataset.ups !== sig) {
      slots.dataset.ups = sig; slots.innerHTML = '';
      for (const id of ups) {
        const u = HUPS[id] || ULTS[id]; if (!u) continue;
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.id = id;
        b.onclick = () => { player.hSel = id; historiaUse(id); };
        slots.appendChild(b);
      }
    }
    for (const b of slots.querySelectorAll('button')) {
      const id = b.dataset.id, u = HUPS[id] || ULTS[id]; if (!u) continue;
      const left = player.hCd && player.hCd[id] > gameTime ? Math.ceil(player.hCd[id] - gameTime) : 0;
      b.classList.toggle('on', id === player.hSel);
      b.classList.toggle('cd', left > 0);
      _domHtml(b, `<b>${u.icon} ${escapeHtml(u.name)}</b><small>${left > 0 ? `${left} s` : 'pronto'}</small>`);
    }
  }
  const sh = $('hShield');
  if (sh) {
    const n = player.hShield > 0 && player.hShieldUntil > gameTime ? player.hShield | 0 : 0;
    sh.classList.toggle('hidden', n <= 0);
    if (n > 0) sh.textContent = `🍰 ${n}`;
  }
  const pips = $('hPips');
  if (pips) {
    const sig = passIds.map((id) => `${id}${owned[id]}`).join(',');
    if (pips.dataset.pass !== sig) {
      pips.dataset.pass = sig; pips.innerHTML = '';
      for (const id of passIds) {
        const u = HPASS[id], lv = owned[id] | 0;
        const s = document.createElement('span');
        s.className = `rank-${lv}`;
        s.title = `${u.name} · ${RANKS[lv]}`;
        s.textContent = `${u.icon} ${RANKS[lv]}`;
        pips.appendChild(s);
      }
    }
    pips.classList.toggle('hidden', passIds.length === 0);
  }
  if (player.hOffer && player.hOffer.length) { if (offer && offer.classList.contains('hidden')) openHOffer(player.hOffer, 'up'); }
  else if (player.hPOffer && player.hPOffer.length) { if (offer && offer.classList.contains('hidden')) openHOffer(player.hPOffer, 'pass'); }
  else if (offer && !offer.classList.contains('hidden')) closeHOffer();
  if (hMapOpen()) paintHMap();
}
if ($('hMapClose')) $('hMapClose').onclick = () => closeHMap();
if ($('hMapCvs')) $('hMapCvs').addEventListener('click', onHMapClick);
function invKey(e) { // teclas da Invasão; true = consumiu
  if (!invMode() || state !== 'playing' || !player || e.repeat || player.down) return false;
  if (e.code === KEYS.use && !invPick) { if (!emote.on) invUsePower(); return true; }
  if (e.code === KEYS.cycle) { invCycle(); return true; }
  if (invCanPick()) {
    if (e.code === 'KeyB') { if (invPick) invClosePick(); else invOpenPick(true); return true; }
  }
  return false;
}
function invEndText() {
  const v = invView(), won = online ? !!(online.endMsg && online.endMsg.inv && online.endMsg.inv.won) : !!(inv && inv.won);
  const w = online ? (online.endMsg && online.endMsg.inv ? online.endMsg.inv.wave : v ? v.wave : 0) : inv ? inv.wave : 0;
  return won ? `Vocês sobreviveram às ${storyWaveCap()} waves! 🎃🏆` : `Sobreviveu até a wave ${w} 🧟`;
}

// ganchos para testes automatizados
window.__docao = { renderer, fxBurst: (x, y, z) => burst(new V3(x, y, z)), setBrChest: (on) => { brChestOff = !on; for (const g of groundGuns.slice()) showGroundGun(g.id, g.w, g.skin, g.mag, g.reserve, g.x, g.y, g.z); }, /* teste: liga/desliga o baú do BR (comparar com o visual antigo) */ get fpView() { return fp; }, get br() { return brView; }, get brPowers() { return brPowers; }, get motos() { return motoView; }, setChute, get scene() { return scene; }, get groundGuns() { return groundGuns; }, get gfx() { return { quality: gfxQuality, pr: renderer.getPixelRatio(), aa: gfxRendererAA !== false, shadow: sun.shadow.mapSize.x, decor: gfxCfg().decor, dyn: gfxDynPr }; }, setGfx: (q) => applyGfxQuality(q), GFX, get gta() { const p = player; if (!p) return null; const eye = camera.position.y - p.pos.y; return { tank: !!p.tank, jet: !!p.jet, glide: !!p.jetGlide, big: !!p.big, subido: !!p.subido, hp: p.hp, hpCap: p.hpCap || 100, jetLeft: +(p.jetLeft || 0).toFixed(2), bigLeft: +(p.bigLeft || 0).toFixed(2), eye: +eye.toFixed(2), bodyH: p.bodyH || 0, bodyR: p.bodyR || 0, wave: document.body.dataset.subidoWave === '1', green: document.body.classList.contains('subido'), lowHz: subidoLp ? Math.round(subidoLp.frequency.value) : 0, hud: ($('gtaHud') && !$('gtaHud').classList.contains('hidden')) ? $('gtaHud').textContent : '' }; }, get state() { return state; }, get mapId() { return currentMap ? currentMap.id : null; }, get navGood() { return nav ? nav.good.length : 0; }, get zombies() { return inv ? inv.zombies : []; }, get invInfo() { return inv ? { wave: inv.wave, phase: inv.phase, left: inv.left, n: (inv.zombies || []).length, t: inv.t } : null; }, get bombInfo() { return bombS ? { phase: bombS.phase, t: bombS.t, carrier: bombS.carrier } : null; }, get mode() { return mode; }, toMenu: () => toMenu(), get pit() { return courseSnap(); }, pitRestart: () => restartCourse(), pitStep: (dt) => tickCourse(Math.max(0, +dt || 0)), pitSeal: () => sealCourseGhost(), pitSamples: () => courseSamples(), pitGhostVisible: (on) => setGhostVisible(on), pitStrike: (id) => player && pitHit(id, player.weapon, null), triggerDown: () => { mouseDown = true; firedThisPress = false; }, triggerUp: () => { mouseDown = false; firedThisPress = false; }, benchOpen: () => benchOn, victoryFit: () => { const m = victory.model; if (!m) return null; m.group.updateMatrixWorld(true); const box = new THREE.Box3(), c = []; m.group.traverseVisible((o) => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } }); const _u = 0, v = new V3(); for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera); c.push([v.x, v.y]); } return { minX: Math.min(...c.map((q) => q[0])), maxX: Math.max(...c.map((q) => q[0])), minY: Math.min(...c.map((q) => q[1])), maxY: Math.max(...c.map((q) => q[1])), h: box.max.y - box.min.y, fov: camera.fov, dist: camera.position.distanceTo(m.group.position) }; }, get ending() { return matchEnding; }, get entities() { return entities; }, get player() { return player; }, get camera() { return camera; }, TAMPA, get shield() { const p = player; return p ? { hp: p.shieldHp || 0, broken: !!p.shieldBroken, blocked: Math.round(p.shieldBlocked || 0), raised: shieldRaised(p), stage: shieldStage(p.shieldHp) } : null; }, shieldAttack: (kind = 0) => player && shieldStrike(player, kind, camera.position.clone(), new V3(0, 0, -1).applyQuaternion(camera.quaternion)), startGame, endGame, pause, visible: (e) => losClear(center(player, EYE), center(e, 1.2)),
  set time(v) { gameTime = v; }, get time() { return gameTime; }, get grenades() { return grenades; }, get grenadeAim() { return { origin: throwOrigin().toArray(), velocity: throwVelocity(throwPower()).toArray(), points: Array.from(arcGeo.attributes.position.array.slice(0, arcGeo.drawRange.count * 3)), marker: arcMark.position.toArray(), visible: arcLine.visible, cupVisible: fp.cup.visible, handVisible: fp.cupHand.visible, cupX: heldUtilMesh().position.x, smokeVisible: !!(fp.smokeCan && fp.smokeCan.visible), flashVisible: !!(fp.flashCan && fp.flashCan.visible) }; }, get tacticals() { return tacticals; }, get explosions() { return explosions; }, get pickups() { return pickups; }, get ads() { return ads; }, get noclip() { return noclipLive(); }, get noclipSpeed() { return noclipSpeed; }, get fov() { return camera.fov; }, get rockets() { return rockets; }, get lastKnock() { return lastKnock; }, WEAPONS, setPrimary, tuneClass, armClass, get classes() { return classes; }, get classIndex() { return classIndex; }, get held() { return player ? gunOf(player, player.weapon) : null; }, get scoped() { return scoped(); }, get fpVisible() { return !!(fp.root && fp.root.visible); },
  MAPS, loadMap, selectMap, get map() { return currentMap; }, get gas() { return gasSim ? gasSim.list.map((c) => ({ id: c.id, x: c.x, y: c.y, z: c.z, r: c.r, h: c.h, hp: +c.hp.toFixed(1), phase: c.phase, explodeAt: +c.explodeAt.toFixed(2), respawnAt: +c.respawnAt.toFixed(2) })) : []; }, get nav() { return nav; }, get navMs() { return navMs; }, get spawns() { return SPAWNS; }, groundAt, collides, get solids() { return solids; },
  get online() { return online; }, joinRoom, leaveOnline, netEv,
  get mode() { return mode; }, get botDiff() { return botDiff; }, get zone() { return zone; }, set zone(v) { zone = v; }, get teamScore() { return teamScore; }, get spawnHold() { return spawnHold; }, get selectedPrimary() { return selectedPrimary; },
  ARMS_STAGES, GOLD_KNIFE, equipArmsLocal, get armsWinner() { return armsWinner; }, DOM, applyTeam, damage, respawn: (e) => respawn(e), get discs() { return discs; }, get rays() { return rays; }, armRay: (tier = 0) => { const p = player; if (!p) return; if (!p.slotOn) p.slotOn = [1, 1, 1]; p.slotOn[1] = 1; p.slots[1] = RAY; p.secondary = RAY; if (!p.pap) p.pap = {}; p.pap[RAY] = tier | 0; if (!p.mag || p.mag.length < WEAPONS.length) p.mag = WEAPONS.map((w) => w.mag); if (!p.reserve || p.reserve.length < WEAPONS.length) p.reserve = WEAPONS.map((w) => w.reserve); const g = withPap(WEAPONS[RAY], tier | 0); p.mag[RAY] = g.mag; p.reserve[RAY] = g.reserve; switchWeapon(p, RAY); setWeapon(p, RAY); p.switchEnd = gameTime; }, showBox: (w) => { survBox = { phase: 'offer', weapon: w, until: gameTime + 40, owner: player ? player.id : 0 }; }, get survLayout() { return survGfx && survGfx.layout; }, shootRay: () => { if (!player) return; const dir = new V3(0, 0, -1).applyQuaternion(camera.quaternion); launchRay(player, camera.localToWorld(new V3(0.06, -0.04, -0.15)), dir); }, fire, get lastTrace() { return window.__lastTrace; }, get holeCount() { return holes.length; }, get PHYS() { return PHYS; }, bulletHole, get eggs() { return eggs; }, get eggStains() { return eggStains.length; }, get eggSplat() { return Math.max(0, eggSplatUntil - gameTime); }, launchEgg: (e, o, d, k) => launchEgg(e, new V3(...o), new V3(...d).normalize(), k), fpGunNames: () => fp.guns.map((g) => g.name || ''), EGG_W, get effects() { return effects; }, fpGunEgg: () => { const e = fp.sling.userData.egg; return { vis: e.visible, y: +e.position.y.toFixed(3), z: +e.position.z.toFixed(3), pouchZ: +fp.sling.userData.pouch.position.z.toFixed(3) }; }, grantPokeball, get pokeFx() { return pokeFx; }, grantMinigun: () => grantMinigun(), MINIGUN, get mini() { const p = player; return p ? { spin: p.mgSpin || 0, heat: p.mgHeat || 0, hot: !!p.mgHot, firing: !!p.mgFiring, rot: fp.mini ? fp.mini.barrels.rotation.z : 0, glow: fp.mini ? fp.mini.glowMat.opacity : 0, glowOn: !!(fp.mini && fp.mini.glow.visible), shots: window.__mgShots || 0, steam: window.__mgSteam || 0, fov: camera.fov, guns: fp.guns.length, drops: fp.drops.length, hud: !document.getElementById('mgHud')?.hidden } : null; }, setMgHeat: (h) => { if (player) player.mgHeat = h; }, get fpSaberSide() { return fp.saberSide || 0; }, inspect: () => startInspect(player), stopInspect: () => stopInspect(true), get inspecting() { const s = fp.ins; return s ? { t: s.t, wpn: s.wpn, kind: s.kind, out: s.out, fade: s.fade, hold: s.hold } : null; },
  fpPumpZ: () => +fp.pumpPart.position.z.toFixed(3), get shake() { return shake; },
  fpHands: () => ({ arms: fp.fpRef.arms.visible, armsP: fp.fpRef.armsP.visible, pump: fp.pumpHand.visible, saberR: !!fp.fpRef.saberR && fp.fpRef.saberR.visible, saberL: !!fp.fpRef.saberL && fp.fpRef.saberL.visible, bowGrip: !!fp.fpRef.bowGrip && fp.fpRef.bowGrip.visible, bowDraw: !!fp.fpRef.bowDraw && fp.fpRef.bowDraw.visible, kr: fp.kr.visible, knifeFlip: fp.kpiv.rotation.x }),
  fpCross: () => { const g = fp.guns[CROSS]; fp.root.updateMatrixWorld(true); const w = (v) => g.localToWorld(v.clone()), h = fp.fpRef.bowDraw.getWorldPosition(new V3()); const tip = w(new V3(0, 0.05, -0.44)).project(fpCam), lt = w(new V3(-0.24, 0.14, -0.46)).project(fpCam), butt = w(new V3(0, -0.01, 0.33)); return { tip: [tip.x, tip.y], limbL: [lt.x, lt.y], butt: butt.toArray(), fore: h.distanceTo(w(g.userData.fore)), knot: h.distanceTo(w(g.userData.draw)) }; },
  fpHandErr: () => { const p = player, g = fp.guns[p.weapon]; if (!g) return 0; fp.root.updateWorldMatrix(true, true); const d = (h, o, pt) => h.getWorldPosition(new V3()).distanceTo(o.localToWorld(pt.clone()));
    if ((p.weapon === BOW || p.weapon === CROSS || p.weapon === EGG_W) && g.userData.grip) return d(fp.fpRef.bowGrip, g, g.userData.grip);
    if (isSaber(p.weapon)) { const tw = g.userData.twin; return Math.max(d(fp.fpRef.saberR, g.userData.saber, tw ? DUAL_GRIP : SABER_GRIPS[0]), d(fp.fpRef.saberL, tw ? tw.userData.saber : g.userData.saber, tw ? DUAL_GRIP : SABER_GRIPS[1])); }
    return 0; }, fpPose: () => ({ x: fp.root.position.x, y: fp.root.position.y, rx: fp.root.rotation.x, ry: fp.root.rotation.y, rz: fp.root.rotation.z, sway: fp.swayX || 0, strafe: fp.strafe || 0 }),
  fpLidNdc: () => {
    const g = fp.guns[TAMPA]; const span = g && g.userData.span; if (!span) return null;
    fp.root.updateMatrixWorld(true);
    let minX = 1, maxX = -1, minY = 1, maxY = -1;
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2;
      const v = g.localToWorld(new V3(Math.cos(a) * span.rx, Math.sin(a) * span.ry, 0)).project(fpCam);
      minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    }
    const w = (Math.min(1, maxX) - Math.max(-1, minX)) / 2, h = (Math.min(1, maxY) - Math.max(-1, minY)) / 2;
    return { minX: +minX.toFixed(2), maxX: +maxX.toFixed(2), minY: +minY.toFixed(2), maxY: +maxY.toFixed(2), box: +(w * h).toFixed(2), cover: +((Math.PI / 4) * w * h).toFixed(2) };
  }, get gunner() { return gunner; }, camPos: () => camera.position.toArray(), grantGunner, setGunnerMode, endGunner, get gunHeli() { return gunHeli; }, get radioCall() { return radioCall; }, kill: (e) => kill(e, null, 0, false), V3, KNIFE, MELEE, switchWeapon, quickKnife, knifeAttack, meleeHit, modelYaw, get fpBoltHand() { const g = fp.guns[player ? player.weapon : -1]; return !!(g && g.userData.boltHand && g.userData.boltHand.visible && fp.sRound.parent === g); }, get menuPreviewX() { return menuPreviewX; }, get menuSpin() { return { y: +showcase.rotation.y.toFixed(3), spin: +showSpin.toFixed(3), vel: +showSpinVel.toFixed(3), drag: !!showDrag, stage: +menuStage.rotation.y.toFixed(3) }; }, get dance() { return selectedDance; }, setDance, get victoryOn() { return victory.on; }, get emoting() { return emote.on; }, get previewScreen() { if (!preview || !showcase.visible) return null; const v = showcase.position.clone(); v.y += 0.9; v.project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, skin: selectedSkin, kids: preview.group.children.length }; }, get fpKnife() { return { t: fp.knifeT, kind: fp.knifeKind, visible: fp.kr.visible }; }, get bacon() { return baconStats; }, los: (a, b) => losClear(new V3(...a), new V3(...b)), activeBacons, BACON, get deathCam() { return deathCamState; },
  blastAt: (x, y, z, kind = 'r', owner) => blast(new V3(x, y, z), owner || player, kind === 'n' ? { radius: NADE.radius, maxDmg: NADE.maxDmg, selfMul: NADE.selfMul, knock: NADE.knock, lift: NADE.lift, wIdx: W_NADE } : { ...WEAPONS[3].rocket, wIdx: 3 }),
  rocketAt: (o, d, owner) => launchRocket(owner || player, new V3(...o), new V3(...d).normalize()),
  cornAt: (o, d, owner) => launchCorn(owner || player, new V3(...o), new V3(...d).normalize()), get corns() { return corns; }, get cornPopsQ() { return cornPops; }, giftAt: (o, d, owner) => launchGift(owner || player, new V3(...o), new V3(...d).normalize()), get gifts() { return gifts; }, fpGift: () => ({ vis: fp.guns[GIFT_W] && fp.guns[GIFT_W].visible, toss: fp.giftTossT, loaded: !!(fp.giftLoaded && fp.giftLoaded.visible) }), fpCorn: () => ({ vis: fp.guns[CORN_W].visible, cobY: fp.cornCob.position.y, cobVis: fp.cornCob.visible, crank: fp.cornCrank.rotation.x, kernels: fp.cornKernels.filter((g) => g.visible).length, cobScr: (() => { fp.root.updateMatrixWorld(true); const v = fp.cornCob.localToWorld(new V3(0, 0.1, 0)).project(fpCam); return [v.x, v.y]; })() }), setWeaponOf: (e, i) => setWeapon(e, i),
  rewardKill: () => onRewardKill(), grantStreak: (id) => bankStreak(id), bankStreak, carePackage: ksCarePackage, juggernaut: ksJuggernaut, dogs: ksDogs, ksGrupo1, endAc130, grantAc130,
  grantDragonfire: () => ksDragonfire.grant(player), endDragonfire: (exp = false) => ksDragonfire.end(exp), aimDragonfire: (y, p) => ksDragonfire.aim(y, p), dragonfireFire: () => ksDragonfire.fireGun(), dragonfireRocket: () => ksDragonfire.fireRocket(), get dragonfireOn() { return ksDragonfire.isActive(); }, get dragonfireState() { return ksDragonfire.getState(); },
  grantSwarm: () => ksSwarm.grant(player), get swarmState() { return ksSwarm.getState(); },
  grantEmp: () => ksEmp.grant(player), testEnemyEmp: (s) => ksEmp.triggerEnemyEmpOnLocal(s), get empState() { return ksEmp.getState(); }, setAc130Mode, aimAc130: (yaw, pitch) => { if (!ac130) return; if (yaw != null) ac130.yaw = yaw; if (pitch != null) ac130.pitch = pitch; }, ac130Fire: () => { if (ac130) ac130Shot(ac130); }, get ac130On() { return !!ac130; }, get ac130State() { return ac130 ? { mode: ac130.mode, fov: camera.fov, yaw: ac130.yaw, pitch: ac130.pitch, hp: ac130.h.hp, until: ac130.h.until, shots: window.__ac130Shots || 0, booms: window.__ac130Booms || 0, jobs: ac130Jobs.length } : null; }, get rewardKills() { return rewardKills; }, useStreak, get streakReady() { return streakReady.slice(); }, callNuke, get nukeReady() { return nukeReady || streakReady.includes('nuke'); }, get nukeAt() { return nukeAt; }, spawnHeli: () => grantHeli(), get heli() { return heli; }, get netHelis() { return [...netHelis.values()].map((h) => ({ id: h.id, owner: h.owner ? h.owner.name : '', hp: h.hp, alive: h.alive, pos: h.pos.toArray() })); }, get netNukeAt() { return netNukeAt; }, hurtHeli, get predator() { return predator; }, throwSmoke: () => throwTactical(), throwStun: () => throwShock(), throwShock: () => throwShock(), spawnShock: (owner, pos, vel) => spawnShock({ owner, pos: new V3(...pos), vel: new V3(...vel) }), get shocks() { return shocks; }, SHOCK, get smokes() { return smokes; }, get tacticals() { return tacticals; }, strikeAt: (x, z) => spawnSkyMissile({ x, z }, player), get strikes() { return strikes; }, STRIKE, PREDATOR, get gunKills() { return player ? player.gunKills : null; }, addWeaponKills: (w, n = 1) => { for (let i = 0; i < n; i++) noteWeaponKill(player, w); }, camoLevel,
  swingSaber: () => swingSaber(player), saberDash: () => saberDash(player), saberSpecial: () => saberSpecial(player),
  holdMove: (on) => { if (player) player.demoForward = !!on; keys.KeyW = !!on; },
  holdBlock: (on) => { if (player) player.demoBlock = !!on; rightDown = !!on; },
  saberBlock: (on) => { if (player) { const st = ensureSaber(player); st.wantBlock = !!on; st.blocking = !!on && gameTime >= st.lockUntil; } },
  get saber() { return player && player.saber; }, get blades() { return blades; }, SABER_KIT,
  sniperAudioReady: () => ['sniper', 'canhao', 'carabina'].every((k) => sniperSfx.ready(k)),
  sniperHeard: (key, dist = 28) => { const vol = clamp(1 - dist / 60, 0.05, 1) * (dist > 0.5 ? 0.7 : 1); const shot = sniperSfx.shot(key, vol, dist, 0); if (shot) sniperSfx.bolt(key, vol * 0.7, dist, 0); return shot; },
  holdFire: (button, down) => { if (button === 2) { rightDown = !!down; if (down) { rightFired = false; rightStale = false; armUtil('right'); } else if (utilArm === 'right') releaseUtil('right'); else if (!rightFired) rightLatch = performance.now(); } else { mouseDown = !!down; if (down) { firedThisPress = false; armUtil('left'); } else if (utilArm === 'left') releaseUtil('left'); else if (!firedThisPress) clickLatch = performance.now(); } },
  forceFumble: () => { if (player) player.forceFumble = true; },
  rev: () => capatazRead(),
  revFrame: () => {
    const p = player; if (!p) return null;
    const g = fp.guns[p.weapon]; if (!g || !g.userData.guns) return null;
    fp.root.updateMatrixWorld(true);
    const gun = g.userData.guns[0], left = g.userData.guns[1];
    const proj = (obj, x, y, z) => { const v = obj.localToWorld(new V3(x, y, z)).project(fpCam); return [+v.x.toFixed(3), +v.y.toFixed(3)]; };
    const hand = gun.hand ? proj(gun.hand, 0, 0, 0) : null;
    const support = gun.support && gun.support.visible ? proj(gun.support, 0, 0, 0) : null;
    return { ads: +ads.toFixed(2), sight: proj(gun.spin, 0, 0.052, -0.3), muzzle: proj(gun.spin, 0, 0.02, -0.36), grip: proj(gun.spin, 0, -0.09, 0.04), hand, support, leftMuzzle: left ? proj(left.spin, 0, 0.02, -0.36) : null, hud: $('mag') ? $('mag').textContent : '', mode: fireModeLabel(WEAPONS[p.weapon]) };
  },
  setSecondary, REV, REV2,
  // Invasão 🎃
  get inv() { return inv; }, get surv() { return survGfx ? survGfx.layout : null; }, get survOn() { return survOn(); }, get invView() { return invView(); }, get invInv() { return invGfx.inv.slice(); }, get invSel() { return invGfx.sel; }, get invDrops() { return [...invGfx.drops.keys()]; }, get invPick() { return invPick; },
  invUse: () => invUsePower(), invCycle: () => invCycle(), invOpenPick: () => invOpenPick(), invEquipNow, INV, POWERS, ZOMBIES, INV_MAPS, makeZombieEnt, get invHal() { return invGfx.hal; }, get invMusic() { return invMusic && { on: invMusic.on, level: invMusic.level }; },
  invGive: (list) => { if (inv && player) { player.inv = list.slice(0, INV.INV_MAX); invSetInv(player.inv.map((k) => POWER_KEYS.indexOf(k))); } else if (online) online.net.send({ t: 'testInv', give: list }); },
  bomb: bombTest,
  gunfight: { push: (s, ev) => pushGunfight(s, ev), live: () => gfLive(), format: () => gfFormatValue(), notice: GF_STUB_NOTICE, GF_LIVE, GF_MODE, get S() { return gfS; }, get hud() { return gfState; } },
  makeKnife, poseButterfly,
};

// ============================================================
//  Docão Escondido (estilo Prop Hunt) — PROTÓTIPO offline. Regras em shared/hide.js; aqui: objetos, câmera, bots e HUD.
// ============================================================
const HIDE_MAT = {}; const hmat = (c) => (HIDE_MAT[c] ||= new THREE.MeshLambertMaterial({ color: c }));
function hidePropMesh(t) { // V2: mesma malha do prop do mapa (world.js); caixote = caixa do Rodízio
  if (t === 'crate') { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), hmat('#9c6b3a')); m.position.y = 0.8; g.add(m); return g; }
  return buildPropMesh({ t });
}
function hideSyncProp(e) {
  const want = !!(hideS && e.hider && e.alive && e.prop);
  if (e.propMesh && (!want || e.propMeshT !== e.prop)) { scene.remove(e.propMesh); e.propMesh = null; }
  if (want && !e.propMesh) { e.propMesh = hidePropMesh(e.prop); e.propMeshT = e.prop; scene.add(e.propMesh); }
  if (e.propMesh) { if (!e.propLock || e.propYaw == null) e.propYaw = e.yaw; e.propMesh.position.copy(e.pos); e.propMesh.rotation.y = e.propYaw + (e.propRot || 0); } // travado: o objeto não gira com a câmera
  if (e.model && want) e.model.group.visible = false; // o Docão some; só o objeto fica
}
function hideSeen(e) { e.hideSeenUntil = gameTime + 2.5; } // trocou/girou o objeto: Caçador bot nota de mais longe por um tempinho
// ---------------- Quartel: câmera em 3ª pessoa (por cima do ombro) ----------------
const qCam = { on: false, walk: 0, dist: 0, want: 0, vis: false };
const QC = { dist: 4.0, shoulder: 0.55, pivotY: 1.5, lift: 0.2, margin: 0.3 };
const qPivot = new V3(), qWant = new V3(), qDir = new V3();
function quartelThirdPerson(p, dt) {
  const g = ensureGhost(p.skinId), m = g.model;
  qCam.on = true;
  if (!emote.on) {
    if (m._qDance) { resetVictoryPose(m); m._qDance = false; }
    hideVictoryGuns(m);
    const speed = Math.hypot(p.vel.x, p.vel.z), k = Math.min(1, speed);
    qCam.walk += dt * speed * 2.2;
    m.group.visible = true; m.group.scale.set(1, 1, 1);
    m.group.rotation.order = 'XYZ'; m.group.rotation.set(0, p.yaw + Math.PI, 0);
    m.group.position.set(p.pos.x, p.pos.y + (p.onGround ? Math.abs(Math.sin(qCam.walk)) * 0.07 * k : 0), p.pos.z);
    if (m.legs && m.legs.length >= 2) { m.legs[0].rotation.x = Math.sin(qCam.walk) * 0.6 * k; m.legs[1].rotation.x = -m.legs[0].rotation.x; }
  } else { m._qDance = true; m.group.visible = true; }
  if (m.guns) for (const gun of m.guns) if (gun) { gun.visible = false; if (gun.userData.twin) gun.userData.twin.visible = false; }
  const cp = Math.cos(p.pitch), sp = Math.sin(p.pitch);
  const fx = -Math.sin(p.yaw) * cp, fy = sp, fz = -Math.cos(p.yaw) * cp;
  const rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
  qPivot.set(p.pos.x + rx * QC.shoulder * 0.6, p.pos.y + QC.pivotY, p.pos.z + rz * QC.shoulder * 0.6);
  qWant.set(qPivot.x - fx * QC.dist + rx * QC.shoulder, qPivot.y - fy * QC.dist + QC.lift, qPivot.z - fz * QC.dist + rz * QC.shoulder);
  qDir.copy(qWant).sub(qPivot); const len = qDir.length() || 1; qDir.multiplyScalar(1 / len);
  let d = len;
  const hit = wallDistance(qPivot, qDir, len + QC.margin);
  if (hit) d = Math.max(0.05, Math.min(len, hit.distance - QC.margin));
  qWant.copy(qPivot).addScaledVector(qDir, d);
  if (!hit) { const gy = groundAt(qWant.x, qWant.z, qWant.y + 0.2); if (qWant.y < gy + 0.3) qWant.y = gy + 0.3; }
  if (!qCam.dist || d < qCam.dist) qCam.dist = d; else qCam.dist += (d - qCam.dist) * Math.min(1, dt * 6);
  camera.position.copy(qPivot).addScaledVector(qDir, Math.min(d, qCam.dist));
  camera.rotation.set(p.pitch, p.yaw, 0);
  if (Math.min(d, qCam.dist) < 1.3) m.group.visible = false;
  qCam.want = d; qCam.vis = m.group.visible;
}
function quartelHideSelf() {
  if (!qCam.on) return; qCam.on = false; qCam.dist = 0;
  if (ghost && ghost.model && !emote.on && !victory.on && !deathCamState.on && !digView) { if (ghost.model._qDance) { resetVictoryPose(ghost.model); ghost.model._qDance = false; } ghost.model.group.visible = false; }
}
function hidePlaceBot(b) { // Escondido bot: escolhe um canto do mapa longe do spawn e vira objeto parado
  let best = null, bd = -1;
  for (let i = 0; i < 12; i++) { const n = nav && nav.randomNode(); if (!n) break; const d = Math.min(...SPAWNS.map((s) => Math.hypot(s.x - n.x, s.z - n.z))); if (d > bd) { bd = d; best = n; } }
  if (best) b.pos.set(best.x, best.y, best.z);
  b.yaw = Math.random() * Math.PI * 2; b.propRot = ((Math.random() * 8) | 0) * Math.PI / 4;
}
function hideThirdPerson(p) {
  const big = p.prop === 'tree'; // árvore é alta: câmera mais longe e mais alta pra não ficar dentro da copa
  const back = new V3(Math.sin(p.yaw), 0, Math.cos(p.yaw)).multiplyScalar(big ? 7 : 3.6);
  camera.position.set(p.pos.x + back.x, p.pos.y + (big ? 4.6 : 2.2), p.pos.z + back.z);
  if (!losClear(new V3(p.pos.x, p.pos.y + 1.6, p.pos.z), camera.position)) camera.position.set(p.pos.x + back.x * 0.35, p.pos.y + 1.9, p.pos.z + back.z * 0.35); // parede atrás: chega mais perto
}
function endHide() {
  for (const e of entities) if (e.propMesh) { scene.remove(e.propMesh); e.propMesh = null; }
  for (const e of entities) { e.hider = false; e.prop = null; e.propLock = false; }
  hideS = null; if (hideBlindEl) hideBlindEl.style.display = 'none'; const h = document.getElementById('hidehud'); if (h) h.classList.add('hidden');
}
function startHideOffline() {
  hideS = newHideState(propsForMap(currentMap)); teamScore = hideS.score;
  return startHideRound(hideS, gameTime, entities);
}
function updateHideOffline(dt) {
  if (!hideS || online) return;
  window.__hide = { S: hideS, entities, player };
  if (bombGfx.bannerT > 0) { bombGfx.bannerT -= dt; if (bombGfx.bannerT <= 0) $('bombBanner').classList.add('hidden'); } // a faixa central é a mesma da Bomba
  for (const ev of stepHide(hideS, entities, gameTime)) { if (ev[0] === 'round') hideNewRound(); onHideEvent(ev); if (ev[0] === 'over') { endGame(); return; } }
  for (const e of entities) { hideSyncProp(e); if (hideFrozen(hideS, e)) e.nextFire = Math.max(e.nextFire, gameTime + 0.2); }
  if (player && player.hider && player.alive && Math.hypot(player.vel.x, player.vel.z) > 0.5) hideSeen(player); // andando chama atenção
  if (!hideBlindEl) { hideBlindEl = document.createElement('div'); hideBlindEl.style.cssText = 'position:fixed;inset:0;background:#000;z-index:5;display:none;pointer-events:none;color:#fff;font:900 34px var(--font, Arial);text-align:center;padding-top:30vh'; document.body.appendChild(hideBlindEl); }
  const blind = player && hideFrozen(hideS, player);
  hideBlindEl.style.display = blind ? 'block' : 'none';
  const left = Math.max(0, hideS.phaseEnd - gameTime);
  if (blind) hideBlindEl.textContent = `Os Docões estão se escondendo… ${Math.ceil(left)} s`;
  let h = document.getElementById('hidehud');
  if (!h) { h = document.createElement('div'); h.id = 'hidehud'; h.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:6;background:rgba(0,0,0,.55);color:#fff;padding:6px 14px;border-radius:10px;font:700 16px Arial;pointer-events:none;text-align:center'; document.body.appendChild(h); }
  h.classList.remove('hidden'); h.style.display = state === 'playing' ? '' : 'none';
  const role = player ? ROLE_NAMES[player.hider ? 1 : 0] : '';
  const fase = hideS.phase === 'prep' ? 'Escondendo' : hideS.phase === 'live' ? 'Caçada' : hideS.phase === 'end' ? 'Fim da rodada' : '';
  const wl = hideS.phase === 'live' && hideS.whistleAt ? hideS.whistleAt - gameTime : 99;
  h.innerHTML = `Rodada ${hideS.round} · <b>${role}</b> · ${fase} ${fmtT(left)} · 🙈 ${hidersAlive(hideS, entities)} vivos · ${wl <= HIDE.WHISTLE_WARN ? `<b style="color:#ffd27a">📯 apito em ${Math.ceil(wl)}</b> · ` : hideS.phase === 'live' ? `📯 ${Math.ceil(wl)} s · ` : ''} <span style="color:${TEAM_COLORS[0]}">${hideS.score[0]}</span> × <span style="color:${TEAM_COLORS[1]}">${hideS.score[1]}</span>${player && player.hider && player.prop ? ` · ${PROP_NAMES[player.prop]} (${HIDE.KEY_LABEL} troca · ${HIDE.ROT_LABEL} gira · ${HIDE.LOCK_LABEL} ${player.propLock ? '🔒 travado' : 'trava'})` : ''}`;
}
function hideNewRound() { // papéis já trocaram em startHideRound: limpa projéteis e todo mundo renasce
  clearTacticals(); for (const n of grenades) scene.remove(n.mesh); grenades.length = 0; for (const r of rockets) scene.remove(r.mesh); rockets.length = 0;
  for (const e of entities) respawn(e);
}
function onHideEvent(ev) {
  const k = ev[0], me = player && player.hider;
  if (k === 'round') bombBanner(`Rodada ${ev[1]} · ${me ? 'VOCÊ SE ESCONDE' : 'VOCÊ CAÇA'}`, me ? `Vire um objeto (${HIDE.KEY_LABEL} troca · ${HIDE.ROT_LABEL} gira · ${HIDE.LOCK_LABEL} trava) e se esconda em ${HIDE.PREP} s` : `Time ${TEAM_NAMES[ev[2]]} está se escondendo · aguarde ${HIDE.PREP} s`, TEAM_COLORS[player ? player.team : 0], 4);
  else if (k === 'whistle') { // apito obrigatório: cada Escondido vivo apita de onde está
    window.__hideWhistles = (window.__hideWhistles || 0) + 1;
    for (const e of entities) if (e.hider && e.alive) { const v = e === player ? 1 : distVol(e.pos); tone('sine', 1500, 2300, 0.18, 0.22 * v); tone('sine', 2300, 1700, 0.2, 0.22 * v, 0.2); hideSeen(e); }
    flashMsg(me ? '📯 APITO! Você apitou — os Caçadores ouviram' : '📯 APITO! Escute de onde veio');
  }
  else if (k === 'go') { flashMsg(me ? 'Os Caçadores foram soltos! Fique quietinho 🤫' : 'VALENDO! Ache os objetos-Docão 🔫'); sfx.pickup(); }
  else if (k === 'win') { const mine = player && player.team === ev[1]; bombBanner(`${TEAM_NAMES[ev[1]]} venceu a rodada!`, `${ev[2] === 'time' ? 'O tempo acabou e sobrou Escondido ⏱️' : 'Todos os Escondidos foram achados 🔎'} · Vermelho ${ev[3]} × ${ev[4]} Azul`, TEAM_COLORS[ev[1]], HIDE.END - 0.3); (mine ? sfx.kill : sfx.die)(0.7); }
}

// ---------------- Controles de toque (mobile.js) ----------------
// Só o que o mobile.js precisa saber do jogo: o contexto (pra mostrar só os botões que fazem sentido) e o giro de câmera.
if (TOUCH_MODE) {
  window.__touch = {
    ctx: () => {
      const p = player;
      const w = p && WEAPONS[p.weapon];
      const inGame = state === 'playing' || state === 'paused';
      const panel = !!(bombPick || invPick || compBuy || pauseClassOpen() || benchOn || chatTyping() || killcamGuns || (document.getElementById('teamPick') && !document.getElementById('teamPick').classList.contains('hidden')) || (document.getElementById('hOffer') && !document.getElementById('hOffer').classList.contains('hidden')) || (document.getElementById('hMap') && !document.getElementById('hMap').classList.contains('hidden')));
      return {
        state, inGame, panel,
        alive: !!(p && p.alive), down: !!(p && p.down),
        killcam: !!(deathCamState.on && deathCamState.killer) && !x1Mode() && !armsMode() && !gfLive(),
        guided: !!(gunner || ac130 || predator),
        gunner: !!gunner, ac130: !!ac130, predator: !!predator,
        hider: !!(hideS && p && p.hider), hide: !!hideS,
        inv: invMode(), surv: survivalMode(), hist: isHistoria(mode), bomb: isBomb(), comp: compOn(),
        training: training(), explore: exploreMode(), noclip: !!noclipOn, pit: pitMode(),
        melee: !!(p && (isKnife(p.weapon) || (w && (w.saber || w.shield || w.akimbo)))), saber: !!(p && isSaber(p.weapon)),
        gf: gfLive(), online: !!online,
        brPower: !!(brOn() && brPowers && brPowers.active && p && p.alive && brPowers.slot()),
      };
    },
  };
}

// ---------------- Assistência de mira (celular) ----------------
// Leve de propósito: não trava em ninguém e não faz nada se o dedo não está na mira nem no ATIRA.
const TA = {
  SLOW_CONE: 3.5 * Math.PI / 180,   // freio: a até 3,5° da borda do inimigo (a borda conta o tamanho dele na tela)
  MAG_CONE: 5.5 * Math.PI / 180,    // puxão: a até 5,5° da borda
  SLOW_MIN: 0.58,                   // com o inimigo perto o dedo anda a 58% da velocidade
  PULL: 0.26,                       // puxa 26% do erro por segundo
  PULL_MAX: 18 * Math.PI / 180,     // e nunca mais que 18°/s
  NEAR: 8, FAR: 40, MIN: 1.5,       // força total até 8 m, some aos 40 m; ninguém a menos de 1,5 m
  GRACE_MS: 140,                    // "dedo na mira" = mexeu na mira nos últimos 140 ms
};
function stepTouchAssist(dt) {
  touchAssist.slow = 1; touchAssist.target = null;
  const p = player;
  if (!touchAssist.on || !p || !p.alive || p.down || hideS || gunner || ac130 || predator || noclipOn || emote.on) return;
  const w = WEAPONS[p.weapon];
  if (!w || isKnife(p.weapon) || w.saber || w.shield || w.akimbo || p.utilSel || p.charging) return;
  const eye = new V3(p.pos.x, p.pos.y + eyeHeight(p), p.pos.z);
  const cp = Math.cos(p.pitch), fwd = new V3(-Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp);
  let best = null;
  for (const e of entities) {
    if (e === p || !e.alive || e.friendly || friends(p, e) || e.invulnUntil > gameTime || !e.pos) continue;
    const t = center(e, 1.15), d = t.clone().sub(eye), dist = d.length();
    if (dist < TA.MIN || dist > TA.FAR + 5) continue;
    d.divideScalar(dist);
    const ang = Math.acos(Math.max(-1, Math.min(1, d.dot(fwd))));
    const edge = Math.max(0, ang - Math.atan(0.4 * (e.size || 1) / dist));
    if (edge > TA.MAG_CONE || (best && ang >= best.ang)) continue;
    if (!losClear(eye, t)) continue; // nunca puxa através de parede
    best = { e, d, dist, ang, edge };
  }
  if (!best) return;
  const fall = best.dist <= TA.NEAR ? 1 : Math.max(0, 1 - (best.dist - TA.NEAR) / (TA.FAR - TA.NEAR));
  if (fall <= 0) return;
  touchAssist.target = best.e;
  if (best.edge < TA.SLOW_CONE) touchAssist.slow = 1 - (1 - TA.SLOW_MIN) * fall;
  const active = performance.now() - touchAssist.lastLook < TA.GRACE_MS || mouseDown;
  if (!active) return;
  const yawT = Math.atan2(-best.d.x, -best.d.z), pitchT = Math.asin(Math.max(-1, Math.min(1, best.d.y)));
  const dyaw = Math.atan2(Math.sin(yawT - p.yaw), Math.cos(yawT - p.yaw)), dpitch = pitchT - p.pitch;
  const err = Math.hypot(dyaw, dpitch);
  if (err < 0.004) return;
  const step = Math.min(err * TA.PULL * fall * dt, TA.PULL_MAX * dt) / err; // fração do caminho até o centro
  p.yaw += dyaw * step; p.pitch = clamp(p.pitch + dpitch * step, -1.5, 1.5);
}
function setTouchAssist(on) {
  touchAssist.on = !!on;
  try { localStorage.setItem('docao.touchAim', on ? '1' : '0'); } catch (e) { /* sem storage */ }
  document.querySelectorAll('[data-touch-aim]').forEach((el) => { el.checked = touchAssist.on; });
}
document.querySelectorAll('[data-touch-aim]').forEach((el) => { el.checked = touchAssist.on; el.addEventListener('change', () => setTouchAssist(el.checked)); });
if (TOUCH_MODE) window.__touchAssist = touchAssist;

// ---------------- Controle (gamepad.js) ----------------
// O controle vira as mesmas ações do teclado/mouse: toques = eventos de tecla sintéticos, gatilhos = cliques sintéticos
// marcados com padInput, analógicos = padMove/padLook lidos direto pelo movimento e pela mira. Sem controle, nada muda.
{
  const PAD_KEY = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyR: 'r', KeyQ: 'q', KeyV: 'v', KeyF: 'f', KeyE: 'e', KeyB: 'b', KeyG: 'g', KeyX: 'x', KeyI: 'i', KeyU: 'u', Space: ' ', Tab: 'Tab', Escape: 'Escape', Enter: 'Enter', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4' };
  const padKey = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: PAD_KEY[code] || code, bubbles: true, cancelable: true }));
  const padTapTimers = new Map();
  function padTapUp(code) {
    if (!padTapTimers.has(code)) return;
    clearTimeout(padTapTimers.get(code)); padTapTimers.delete(code);
    padKey(code, false);
    if (code === 'KeyQ' && state === 'playing') releaseCharge();
  }
  function padTap(code) {
    padTapUp(code);
    padKey(code, true);
    // soltar só depois de ~80 ms: o pulo e outras ações lidas por quadro não podem se perder entre dois quadros
    padTapTimers.set(code, setTimeout(() => { padTapTimers.delete(code); padKey(code, false); if (code === 'KeyQ' && state === 'playing') releaseCharge(); }, 80));
  }
  function padMouse(button, down) {
    const ev = new MouseEvent(down ? 'mousedown' : 'mouseup', { button, buttons: down ? (button === 2 ? 2 : 1) : 0, bubbles: true, cancelable: true });
    ev.padInput = true;
    (down ? canvas : document).dispatchEvent(ev);
  }
  const padWheel = (dir) => document.dispatchEvent(new WheelEvent('wheel', { deltaY: dir * 100, bubbles: true, cancelable: true }));
  let padLookOn = false, padWasDead = false, padLastT = performance.now();

  function padInteractable() {
    const p = player;
    if (!p) return false;
    if (brOn() && brView) { const st = brView.st(online.myId); if (st === 'plane') return true; }
    if (!p.alive) return false;
    if ((compOn() || brOn()) && nearestGround(p)) return true;
    if (brOn() && brPowers && brPowers.near(p)) return true;
    if (motoRiding() || nearestMotoOffer(p)) return true;
    if (survivalMode() && surv && nearestClosedDoor(currentMap, surv, p.pos)) return true;
    if (isBomb() || invMode()) return true; // Bomba: E planta/desarma · Invasão: E cava a cruz / usa
    if (hideS && p.hider) return false;
    return false;
  }
  function padSpectating() {
    const p = player;
    if (!p || p.alive) return false;
    if (gfLive() || compOn()) return true;
    if (brOn() && brView && brView.st(online.myId) === 'out') return true;
    return false;
  }
  function padContext() {
    const p = player;
    const overlayOpen = [...document.querySelectorAll('.overlay')].some((el) => !el.classList.contains('hidden') && el.id !== 'menu' && el.id !== 'pause' && el.id !== 'gameover');
    let ui = 'none';
    if (state === 'playing') {
      const cls = classMenuOn() || bombPick || compBuy || invPick || killcamGuns;
      ui = cls ? 'class' : 'play';
    } else if (state === 'paused') {
      ui = softPauseOn ? 'softpause' : (pauseClassOpen() || ($('pause') && $('pause').classList.contains('loadout-on'))) ? 'class' : 'pause';
    } else if (state === 'over') ui = 'over';
    if (ui === 'play' && overlayOpen) ui = 'other';
    const dead = !!(p && !p.alive);
    if (ui === 'play' && dead && padLookOn) { /* morto ainda pode olhar a killcam */ }
    padWasDead = dead;
    return {
      ui, typing: chatTyping(),
      alive: !!(p && p.alive), spectating: padSpectating(),
      interact: padInteractable(),
      br: brOn(), inv: invMode() && !survivalMode(), surv: survivalMode(), comp: compOn(),
      revive: survOn() || brDuoOn(),
      hider: !!(hideS && p && p.hider),
    };
  }

  const pad = createGamepad({
    context: padContext,
    dt: () => { const now = performance.now(); const dt = Math.min(0.05, Math.max(0.001, (now - padLastT) / 1000)); padLastT = now; return dt; },
    move: (x, y) => { padMove.x = x; padMove.y = y; },
    look: (x, y, dt, padSens) => {
      if (state !== 'playing' || !player) return;
      // mesmo caminho do mouse (sensibilidade, zoom da mira, FOV, Chopper/Grelha/míssil), sem precisar de pointer lock
      const pxPerRad = 1 / 0.0015;
      const ev = new Event('mousemove');
      ev.padLook = true;
      ev.movementX = x * LOOK_YAW * padSens * dt * pxPerRad;
      ev.movementY = y * LOOK_PITCH * padSens * dt * pxPerRad;
      padLookOn = true;
      document.dispatchEvent(ev);
    },
    lookStop: () => { padLookOn = false; },
    fire: (down) => padMouse(0, down),
    ads: (down) => padMouse(2, down),
    swap: (dir) => padWheel(dir),
    tap: padTap,
    tapUp: padTapUp,
    hold: (name, on) => {
      if (name === 'nade') { // RB segura = segurar Q (Copo Bomba carregado); soltar arremessa
        if (on) { if (state === 'playing') padKey('KeyQ', true); }
        else { padKey('KeyQ', false); if (state === 'playing') releaseCharge(); }
        padHold.nade = on;
        return;
      }
      if (name in padHold) padHold[name] = on;
    },
    score: (on) => {
      padScore = on;
      if (state !== 'playing' && on) return;
      $('tabboard').classList.toggle('hidden', !on);
      if (on && pitMode()) fillPitTab(currentMap && currentMap.id);
    },
    resumeSoft: () => { if (state === 'paused' && softPauseOn) resume(); },
    toast: (t) => padToast(t),
    status: (on, kind) => document.querySelectorAll('[data-pad-status]').forEach((el) => { el.textContent = on ? `🎮 Controle conectado${kind === 'ps' ? ' (PlayStation)' : kind === 'nintendo' ? ' (Nintendo)' : ''}` : '🎮 Nenhum controle detectado · aperte um botão do controle para ele aparecer'; }),
  });
  pad.start();
  window.__gamepad = pad;

  // aviso discreto
  const toast = document.createElement('div'); toast.id = 'padToast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  let toastTimer = 0;
  function padToast(t) { toast.textContent = t; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); }

  // guia de botões + sensibilidade (Ajustes do menu e Opções da pausa)
  const rows = [
    ['Analógico esquerdo', 'Mover (devagar ou rápido, conforme inclina)'],
    ['Analógico direito', 'Mirar / girar a câmera (não precisa prender o mouse)'],
    ['RT / R2', 'Atirar · golpear'],
    ['LT / L2', 'Mirar com zoom (segurar) · faca: estocada · escudo: defender'],
    ['A / ✕', 'Pular · abrir/fechar paraquedas · renascer · confirmar nos menus'],
    ['B / ○', 'Agachar (segurar) · voltar nos menus'],
    ['X / □', 'Recarregar · pegar arma / interagir / porta / plantar e desarmar (segurar)'],
    ['Y / △', 'Trocar arma'],
    ['RB / R1', 'Granada: segurar carrega, soltar arremessa'],
    ['LB / L1', 'Reforço · Invasão: poder (G) · BR: poder raro (Q) · Survival: loja (segurar)'],
    ['L3', 'Inspecionar arma · Survival/Duo: reviver aliado (segurar)'],
    ['R3', 'Faca rápida'],
    ['Direcional ↑ → ↓', 'Primária · pistola · faca'],
    ['Direcional ←', 'Fumaça · Competitivo: granada · Invasão: trocar poder'],
    ['Start / Options', 'Pausar / continuar'],
    ['Select / Share', 'Placar (segurar)'],
    ['LB/RB ou ←/→ morto', 'Trocar quem você está assistindo'],
  ];
  const guide = () => `<details class="pad-guide"><summary>🎮 Controle <span data-pad-status>🎮 Nenhum controle detectado · aperte um botão do controle para ele aparecer</span></summary>
    <label class="pad-sens">Sensibilidade do analógico direito <input type="range" min="0.3" max="3" step="0.1" data-pad-sens> <output data-pad-sens-out></output></label>
    <div class="pad-map">${rows.map(([b, a]) => `<b>${b}</b><span>${a}</span>`).join('')}</div></details>`;
  const settings = $('menu-settings');
  if (settings) { const c = settings.querySelector('.controls'); if (c) c.insertAdjacentHTML('afterend', guide()); else settings.insertAdjacentHTML('beforeend', guide()); }
  const po = $('pauseOptions');
  if (po) po.insertAdjacentHTML('beforeend', guide());
  const paintSens = () => { document.querySelectorAll('[data-pad-sens]').forEach((el) => { el.value = pad.sens; }); document.querySelectorAll('[data-pad-sens-out]').forEach((el) => { el.textContent = String(pad.sens.toFixed(1)).replace('.', ',') + '×'; }); };
  document.querySelectorAll('[data-pad-sens]').forEach((el) => el.addEventListener('input', () => { pad.setSens(el.value); paintSens(); }));
  paintSens();
  if (pad.connected) document.querySelectorAll('[data-pad-status]').forEach((el) => { el.textContent = '🎮 Controle conectado'; });
}
