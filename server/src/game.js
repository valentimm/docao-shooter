// ============================================================
//  Simulação autoritativa de uma sala online (roda dentro do Durable Object).
//  Não depende de APIs da Cloudflare: recebe callbacks send/broadcast/loop.
//  Autoridade do servidor: acertos (hitscan com rewind ~100 ms + ping/2), dano, abates, placar, renascimento,
//  pickups, Copo Bomba e foguetes (física + explosão), tempo de partida, fim de partida e bots.
//  O cliente é dono só do próprio movimento (com checagem de velocidade/paredes) e manda eventos de tiro com origem+direção.
// ============================================================
import { MAPS, PLAY_MAPS, INV_MAPS, BOMB_MAPS, X1_MAPS, SURVIVAL_PLAY_MAPS, getMap } from '../../maps.js';
import { isHiddenMapId, isClassicLimitedMode, isMapAllowedForMode, mapsAllowedForMode } from '../../map-menu.js';
import { setGlbBoxes } from '../../glb-data.js';
import { BREEZE_ID } from '../../breeze-data.js';
import { DUST2_ID } from '../../dust2-data.js';
import BREEZE_BOXES from '../../assets/maps/breeze/breeze-collision.json' with { type: 'json' };
import DUST2_BOXES from '../../assets/maps/dust2/dust2-collision.json' with { type: 'json' };
import { INV, INV_AMMO, DROP_KEYS, invRefillAmmo, isInvasion, isHistoria, HISTORIA, InvasionCore, POWER_KEYS, modelAim, isBoss, ZOMBIES, zombieTaken, ZPOSE, normInvDiff, invasionFriends } from '../../shared/invasion.js';
import { packAdventure, applyAdventure, adventureExpired } from '../../shared/historia-save.js';
import { linkDoorSolid } from '../../shared/historia-egg.js';
import { createAutoDoors } from '../../shared/auto-doors.js';
import { passLv, passoMul, molaMul, portaTime, cascaTime, pimentaDmg, coveiroScale, passHp, caldoTune, estaloRoll, ESTALO_R, withEspeto, tokenMul, tokenNote } from '../../shared/historia-pass.js';
import { breadBlocks } from '../../shared/historia-finale.js';
import { frenzyTaken } from '../../shared/historia-ult.js';
import { MAP_BOX_TOP, MAP_BOX_MIN_HUMANS } from '../../shared/lootbox.js';
import { SURV, isSurvival, normSurv, withPap, tryPap, tryBoxPay, rollBox, rollStoryBox, takeBox, tryWall, applySurvivalLoadout, grantHit, grantKill, bindStations, nearPoint, papTierOf, survRefill, cornPopDmg, getSurvivalWaveTuning, SURVIVAL, isSurvivalMode, createMatchSurvival, openStoryCampus, closedDoorSolids, evaluateDoorBuy, commitDoorBuy, unlockedZombieSpawns, DOOR_FAIL } from '../../shared/survival.js';
import { DOWN, goesDown, snapshotLoadout, restoreLoadout, beginDown, finishRevive, clearDownFlags, packKeep, stepDowned } from '../../shared/downed.js';
import { TRAIN, isTraining, dummyX } from '../../shared/training.js';
import { ARMS_RACE, ARMS_STAGES, ARMS_LAST, isArmsRace, armsStage, armsScore, resetArmsRace, equipArmsRace, armsRaceKill } from '../../shared/arms-race.js';
import { isKnife } from '../../shared/rules.js';
import { X1, isX1, rollX1Weapon, x1SpawnSide } from '../../shared/x1.js';
import { BR, isBR, createBR, addPlayer as brAddPlayer, onDeath as brOnDeath, onLeave as brOnLeave, stepBR, canHurt as brCanHurt, packBR, zoneAt, zoneDamage, planeAt, planeCanJump, routeDist, jumpPoint, airVertical, autoChute, wallGunSpots, stockWallGuns, gulagSpawn, standSeat, stepRock, rockHits, rockDamage, outsideZone, W_ZONE, planeEndT, normSquad, pairSquads, mateOf as brMateOf } from '../../shared/battle-royale.js';
import { MOTO, W_MOTO, pickMotoSpawns, createMotos, packMotos, nearestMoto, motoOfRider, stepMoto, dismountSpot, ramVictims, ramDamage, ramKnock, rayMoto, motoCenter, motoFwd, drainMotoFuel, motoHasFuel } from '../../shared/br-moto.js';
import { GF_MODE, GF_LIVE, normFormat } from '../../gunfight-hud.js';
import { buildNav } from '../../nav.js';
import { SKINS, skinOk } from '../../skins.js';
import { EARN, knifeKind, sniperKind, parseGuns } from '../../shared/closet.js';
import { CHAL_MODES } from '../../shared/challenges.js';
import { cleanName, uniqueName, NAME_MAX } from '../../shared/names.js';
import { KILL_LIMIT, TIME_LIMIT, normTime, RESPAWN_TIME, INVULN, JUMP, SPEED, BOT_SPEED, EYE, WEAPONS, PRIMARIES, SECONDARIES, MELEES, PISTOL, KNIFE, SABER, SABER2, isSaber, POKE, isPokeCode, MINIGUN, isMiniCode, UZI, P90, DISC_W, CORN_W, EGG_W, NAIL, SEMI, MELEE, W_NADE, W_FALL, NADE, BACON_ITEM, noteHurt, resetRegen, regenStep, BOT_DEFS, BOT_RANGE, TAG_COLORS, TAMPA, RAY } from '../../shared/rules.js';
import { W_TANK, TANK, applyCheatText, clearCheats, stepCheats, packCheats, cheatEye, subidoTaken } from '../../shared/gta-cheats.js';
import { rideShift, nevascaSolids } from '../../shared/nevasca.js';
import { normBotDiff, applyBotDiff, profileOf, nextThink, considerTarget, hitscanAim, nadeChoice, nadeWaitFor, nadeCooldown, rollStrafe, wantPanicReload, wantSafeReload, refreshCover, refreshFlank, hearGunshot as noteGunshot, scopeDelay, noteFootstep, canSpot } from '../../shared/bot-difficulty.js';
import { SHIELD, isShieldW, shieldRaised, resetShield, bulletOnShield, splashOnShield, meleeOnShield, hurtShield, noteBlocked, shieldBashHit, classifyRay, raisedAt, shieldAim, aimOffset } from '../../shared/shield.js';
import { normWeapons, normPowers, clampLoadout, botPool, weaponOn, powerOn } from '../../shared/loadout.js';
import { clampKitMap, defaultKit, resolveWeapon } from '../../shared/attachments.js';
import { DANCE_TIME, danceId } from '../../shared/emote.js';
import { emptyFun, notePodiumKill, notePodiumHurt, notePodiumDeath, awardPodium } from '../../shared/podium.js';
import { meleeHit, MELEE_KINDS } from '../../shared/melee.js';
import { mapSolids, mapEdge, createPhysics, raySphere, HITBOXES, rayHitboxes, fellOff, resolveFall, acceptFloorY } from '../../shared/physics.js';
import { POWERS, powerOf, rollPowerDrop, newPowerSlot, canUsePower, spendPower, packPowerSlot, aimTarget, beamTargets, beamKnock, venomPull, webZip, POWER_GRAB_R, chuteIndex, isChuteId, CHUTE_SKINS } from '../../shared/br-powers.js';
import { stanceScale, stanceHeight, stepCrouch } from '../../shared/stance.js';
import { takeFootstep } from '../../shared/footsteps.js';
import { traceShot } from '../../shared/penetration.js';
import { GAS, W_GAS, createGasSim, clipTrace, pelletOnGas, gasCenter } from '../../shared/gas.js';
import { DISC, stepDisc } from '../../shared/disc.js';
import { stepRay, raySplash, rayImpactHead } from '../../shared/ray.js';
import { CORN, cornDirs, cornAim, stepCorn, popChain, popOpts } from '../../shared/corn.js';
import { EGG, eggSpeed, eggDmg, stepEgg } from '../../shared/egg.js';
import { explosionHits, rayCapsule, ROCKET_PAD, shotKnock } from '../../shared/combat.js';
import { SHOCK, stepShock, shockTop, shockReach, shockDmg, shockStun } from '../../shared/shock.js';
import { streakRewards, PREDATOR, HELI, GUNNER, NUKE, heliOrbit, heliPos, AC130 } from '../../shared/killstreaks.js';
import { DOM, pickZone, newZoneState, zoneCounts, stepZone, canJoinTeam, smallerTeam, inZone } from '../../shared/domination.js';
import { BOMB, W_BOMB, bombLayout, newBombState, startRound, stepBomb, blastVictims, packBomb, spawnList, botObjective, bombFrozen, releaseBomb } from '../../shared/bomb.js';
import { GF, createGunfight, startRound as gfStartRound, stepGunfight, onKill as gfOnKill, packGunfight, equipGunfight, sideForRound, spawnSide, gunfightFrozen, allowsRespawn } from '../../shared/gunfight.js';
import { GF_MAP_POOL, gfSpawns } from '../../shared/gunfight-maps.js';
import { COMP, isComp, normSide, armComp, mitigate, payKill, payObj, payRound, compEnterRound, buyWeapon, buyArmor, buyUtil, buyDefuseKit, applyBuy, isPistolRound, flashSeconds, deathGun, primaryGun, packGun, tossSpot, dropFromHand, takeGun, slotOf } from '../../shared/comp.js';
import { rounds, spendRound, drumsFull, drumsEmpty, refillDrums, resetDrums, setDrum, pickBotSecondary, akimboReady, ammoLow } from '../../shared/revolver.js';
import { SABER_KIT, profileOf as saberProfile, moveScale, ensureSaber, stepStamina, guardOpen, inFront, payGuard, payProjectile, bladeTouch, peekSwing, applySwing, tryDash, trySpecial, spinDue, catchBlade, botSkill, botPlan, targetsInArc } from '../../shared/saber.js';
for (const [id, boxes] of [[BREEZE_ID, BREEZE_BOXES], [DUST2_ID, DUST2_BOXES]]) setGlbBoxes(getMap(id), boxes); // mapas GLB: a colisão vem do JSON (o cliente baixa o mesmo arquivo)
const CHAL_WEAPONS = { shotgun: 'w_shot', semi: 'w_shot', sniper: 'w_snip', canhao: 'w_snip', carabina: 'w_snip', besta: 'w_bow', arco: 'w_bow', estilingue: 'w_bow', sabre: 'w_saber', sabre2: 'w_saber', bazooka: 'w_boom', milho: 'w_boom' }; // grupos de armas dos desafios
const MODE_OK = (m) => (m === 'tdm' || m === 'dom' || isArmsRace(m) || m === 'bomb' || isComp(m) || isTraining(m) || isInvasion(m) || isHistoria(m) || m === 'survival' || isX1(m) || m === GF_MODE || isBR(m) ? m : 'dm');
function applyHistoriaLock(cfg) {
  if (!cfg) return;
  if (isHistoria(cfg.mode)) {
    cfg.map = HISTORIA.map;
    cfg.invDiff = HISTORIA.diff;
    cfg.variant = 'survival';
    cfg.surv = 'survival';
    return;
  }
  // Sair do Modo história não pode deixar a sala presa na variante Survival.
  if (cfg.variant === 'survival' && cfg.mode !== 'survival' && !isSurvival(cfg.surv)) cfg.variant = '';
}

export const MAX_PLAYERS = 30;
const RS_SAFETY = 60; // s: cliente antigo que nunca manda 'rs' renasce sozinho depois disso
const SPAWN_SHIELD_BLOCK = new Set(['n', 'm', 'sw', 'sd', 'ss', 'tb', 'sk', 'tn']); // disparos de arma encerram a proteção depois de validados
const PX_COOLDOWN = 10; // s: mínimo entre duas trocas de arma na pausa que derrubam o jogador (fora Treino e Invasão)
const PENDING_WAIT = 60; // s de relógio de parede pra escolher o time ao entrar no meio; depois vai no Automático
const TICK = 0.05, HIST = 1.0, DC_GRACE = 30;
const TICK_DT = (g) => clamp(g.T - (g.lastZoneT ?? g.T), 0, 0.25) + (g.lastZoneT = g.T, 0);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = (v) => Math.round(v * 100) / 100;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const vlen = (v) => Math.hypot(v.x, v.y, v.z);
const norm = (v) => { const l = vlen(v) || 1; return { x: v.x / l, y: v.y / l, z: v.z / l }; };
const arr3 = (v) => [r2(v.x), r2(v.y), r2(v.z)];
const obj3 = (a) => (Array.isArray(a) && a.length === 3 && a.every(Number.isFinite) ? { x: a[0], y: a[1], z: a[2] } : null);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const copyKit = (k) => { const o = {}; for (const [key, v] of Object.entries(k || {})) o[key] = { ...v }; return o; };
const center = (e, y = 1.0, p = e.pos) => ({ x: p.x, y: p.y + y * stanceScale(e.crouch), z: p.z });

const HEAVY_CACHE = new Map(); // id do mapa pesado → { solids, P, nav } (geometria parada, igual em toda partida)
function limitClassicCfg(cfg, survival) {
  if (!cfg) return;
  if (isHiddenMapId(cfg.map)) {
    cfg.map = cfg.mode === GF_MODE ? 'x1-chiqueiro' : 'arena';
    return;
  }
  if (survival || !isClassicLimitedMode(cfg.mode) || isMapAllowedForMode(cfg.mode, cfg.map)) return;
  cfg.map = 'arena';
}
export class Game {
  constructor(cfg, io) {
    this.test = !!cfg.test; // só no `wrangler dev` com ALLOW_TEST=1: aceita teleporte (testes automatizados)
    const variant = cfg.variant === 'survival' || cfg.mode === 'survival' || cfg.survival === true || cfg.survival === 1 || isSurvival(cfg.surv) ? 'survival' : '';
    this.cfg = { code: cfg.code, map: cfg.map || 'arena', max: clamp(cfg.max | 0 || 6, 2, MAX_PLAYERS), fillBots: cfg.fillBots !== false, botDiff: normBotDiff(cfg.botDiff), mode: MODE_OK(cfg.mode), side: normSide(cfg.side), variant, surv: variant === 'survival' ? 'survival' : normSurv(cfg.surv), time: normTime(cfg.time), chat: cfg.chat !== false, weapons: normWeapons(cfg.weapons), powers: normPowers(cfg.powers), elo: cfg.elo === true, invDiff: normInvDiff(cfg.invDiff), squad: normSquad(cfg.squad) };
    applyHistoriaLock(this.cfg);
    if (this.cfg.mode === COMP.mode) { this.cfg.side = normSide(cfg.side); this.cfg.max = this.cfg.side * 2; this.cfg.fillBots = false; if (!BOMB_MAPS.some((x) => x.id === this.cfg.map)) this.cfg.map = 'rodizio'; }
    this.lockElo();
    if (isX1(this.cfg.mode)) { this.cfg.max = X1.MAX; this.cfg.map = 'random'; }
    if (isBR(this.cfg.mode)) { this.cfg.map = BR.MAP; this.cfg.max = clamp(this.cfg.max, 2, BR.MAX); } // Battle Royale: Ilha Pururuca fixa, até 20
    if (this.cfg.mode === GF_MODE) { this.cfg.gfFormat = normFormat(cfg.format ?? cfg.gfFormat); this.cfg.gfStub = !GF_LIVE; if (GF_LIVE) this.cfg.max = this.cfg.gfFormat * 2; }
    limitClassicCfg(this.cfg, this.survival);
    this.chatLog = Array.isArray(cfg.chatLog) ? cfg.chatLog.filter((x) => x && typeof x.text === 'string').slice(-30) : [];
    this.io = io; // { send(id, obj), broadcast(obj), startLoop(), stopLoop() }
    this.ents = new Map(); this.nextId = 1; this.hostId = 0; this.adventure = null;
    this.state = 'lobby'; this.mapId = null; this.T = 0; this.t0 = 0;
    this.events = []; this.personal = new Map(); this.nades = []; this.shocks = []; this.tacs = []; this.rockets = []; this.blades = []; this.discs = []; this.rays = []; this.eggs = []; this.corns = []; this.cornPops = []; this.pickups = []; this.bacons = []; this.helis = []; this.gunships = []; this.nukes = []; this.gas = null; this.projId = 1; this.ground = [];
    this.forcedWinTeam = null; this.nukeWinner = 0; this.x1Gun = 0; this.x1Hold = 0; // max de antes do X1, pra voltar ao sair
  }
  now() { return Date.now() / 1000; }
  // o mundo só avança com mensagens (limite de CPU): depois de um tempo parado, T fica velho. Acerta pelo relógio de parede antes de usar.
  syncClock() {
    if (this.cd && this.state === 'playing') {
      this.advanceCountdown();
      if (this.cd) { this.T = 0; return; }
    }
    if (this.state === 'playing' && this.t0) this.T = Math.max(this.T, this.now() - this.t0);
  }
  // Contagem online: espera os mapas carregarem e então congela a sala por 3 s.
  beginCountdown() {
    this.cdSeq = (this.cdSeq || 0) + 1;
    this.T = 0;
    this.cd = { id: this.cdSeq, waiting: new Set(this.humans().map((e) => e.id)), began: this.now(), endAt: 0 };
    this.advanceCountdown();
  }
  advanceCountdown() {
    const c = this.cd; if (!c) return;
    const now = this.now();
    if (!c.endAt) {
      for (const id of [...c.waiting]) { const e = this.ents.get(id); if (!e || !e.connected) c.waiting.delete(id); }
      if (!c.waiting.size || now - c.began >= 60) c.endAt = now + 3;
    }
    if (c.endAt && now >= c.endAt) {
      this.cd = null;
      this.t0 = c.endAt; this.lastTick = c.endAt; this.T = Math.max(0, now - c.endAt);
    }
  }
  countdownInfo() {
    const c = this.cd; if (!c || this.state !== 'playing') return null;
    return { id: c.id, loading: !c.endAt, left: c.endAt ? Math.max(0, +(c.endAt - this.now()).toFixed(3)) : 3 };
  }
  get gfMode() { return this.cfg.mode === GF_MODE && GF_LIVE; }
  get teamMode() { return this.cfg.mode === 'tdm' || this.cfg.mode === 'dom' || this.armsMode || this.cfg.mode === 'bomb' || this.compMode || this.gfMode; } // Dominação, Bomba, Competitivo e Gunfight têm times
  get compMode() { return this.cfg.mode === COMP.mode; }
  get armsMode() { return isArmsRace(this.cfg.mode); }
  get bombMode() { return this.cfg.mode === 'bomb' || this.compMode; }
  get brDuo() { return !!(this.br && this.br.duo); } // Battle Royale em duplas (cfg.squad = 2)
  get brMode() { return isBR(this.cfg.mode); } // Battle Royale (DOC-17): avião, gás, armas na parede e Gulag
  get x1Mode() { return isX1(this.cfg.mode); } // X1: duelo, mapa pequeno, mesma arma
  // Competitivo sempre vale Elo. Mata-mata, Corrida, Duelo (Gunfight) e X1 só se a sala foi criada com a opção.
  lockElo() {
    const opt = this.cfg.mode === 'dm' || this.armsMode || this.x1Mode || (this.cfg.mode === GF_MODE && GF_LIVE);
    if (this.cfg.mode === COMP.mode) { this.cfg.elo = true; this.cfg.fillBots = false; }
    else if (!opt) this.cfg.elo = false;
    else if (this.cfg.elo) this.cfg.fillBots = false;
  }
  eloOn() { return !!this.cfg.elo && (this.cfg.mode === 'dm' || this.compMode || this.armsMode || this.x1Mode || this.gfMode); }
  eloModeId() { return this.cfg.mode === 'dm' ? 'dm' : this.compMode ? 'comp' : this.armsMode ? 'arms' : this.x1Mode ? 'x1' : this.gfMode ? 'gf' : ''; }
  get survival() { return isSurvivalMode(this.cfg.mode, this.cfg); } // HOTMILK à Noite: portas, Papada, barraca, parede e Ray Gun
  get invasion() { return isInvasion(this.cfg.mode) || this.survival; } // Invasão, e o Survival que corre em cima das mesmas waves
  get mapList() {
    if (this.gfMode) {
      const ids = GF_MAP_POOL[normFormat(this.cfg.gfFormat)] || [];
      const L = ids.map((id) => getMap(id)).filter((m) => m && !isHiddenMapId(m.id));
      if (L.length) return L;
    }
    if (isHistoria(this.cfg.mode)) { const one = getMap(HISTORIA.map); return one && !isHiddenMapId(one.id) ? [one] : []; }
    if (this.brMode) return [getMap(BR.MAP)];
    const raw = this.x1Mode ? X1_MAPS : this.bombMode ? BOMB_MAPS : this.survival ? SURVIVAL_PLAY_MAPS : this.invasion ? INV_MAPS : mapsAllowedForMode(this.cfg.mode, PLAY_MAPS);
    return raw.filter((m) => !isHiddenMapId(m.id));
  } // Survival: mapas da Invasão e a HOTMILK à Noite. Bomba: sites feitos à mão. X1: currais. Gunfight: pool do formato.
  nextMapId() { const L = this.mapList.filter((m) => !m.heavy || m.id === this.mapId); if (!L.length) return this.mapId; return L[(L.findIndex((m) => m.id === this.mapId) + 1) % L.length].id; } // mapa pesado (GLB) só entra quando alguém escolhe
  get training() { return isTraining(this.cfg.mode); } // Estande do Docão: bots = alvos parados/andando
  live() { return [...this.ents.values()].filter((e) => e.bot || e.connected); }
  teamCounts(exclude, humansOnly = true) { const c = [0, 0]; for (const e of this.live()) if (e !== exclude && (!humansOnly || !e.bot) && (e.team === 0 || e.team === 1)) c[e.team]++; return c; }
  // escolha de time (lobby, pré-partida ou entrando no meio): -1 = automático. Bloqueia se deixaria 2+ humanos a mais.
  chooseTeam(e, want) {
    want = want === 0 || want === 1 ? want : -1; e.teamPref = want;
    if (this.gfMode) {
      const n = normFormat(this.cfg.gfFormat), c = this.teamCounts(e);
      let team = want, blocked = false;
      if (want >= 0 && c[want] >= n) { blocked = true; team = -1; e.teamPref = -1; }
      if (team < 0) team = c[0] <= c[1] ? 0 : 1;
      e.team = team; return { team, blocked };
    }
    const c = this.teamCounts(e); let team = want, blocked = false;
    if (want >= 0 && !canJoinTeam(want, c)) { blocked = true; team = -1; e.teamPref = -1; } // bloqueado: vira Automático
    if (team < 0) team = smallerTeam(c);
    e.team = team; return { team, blocked };
  }
  humans(connectedOnly = true) { return [...this.ents.values()].filter((e) => !e.bot && (!connectedOnly || e.connected)); }
  // ---------- entrada/saída ----------
  // acct (opcional): { id, nick, skin } já conferido pelo Worker. Com conta, o nome é o apelido fixo e a skin é a da conta.
  join({ name, skin, primary, secondary, melee, token, acct }) {
    this.syncClock(); this.purge();
    let e = token ? [...this.ents.values()].find((x) => !x.bot && x.token === token) : null;
    if (acct && (!e || !e.acct || e.acct.id !== acct.id)) e = [...this.ents.values()].find((x) => !x.bot && x.acct && x.acct.id === acct.id) || null; // mesma conta de volta (outra aba / voltou do zero): assume o lugar
    if (e && (acct ? (!e.acct || e.acct.id !== acct.id) : e.acct)) e = null; // token de sala que não é seu (convidado não herda lugar de conta): ignora
    if (e) { if (acct && e.acct) { e.name = acct.nick; if (skinOk(acct.skin)) e.skin = acct.skin; } e.cameBack = !e.connected; e.connected = true; e.dcAt = 0; e.voice = 'off'; } // reconexão: mesmo id e placar; o microfone volta mudo
    else {
      if (this.humans().length >= this.cfg.max) return { error: 'Sala cheia' };
      if (acct) { for (const x of this.ents.values()) if (!x.acct && x.name.toLowerCase() === acct.nick.toLowerCase()) x.name = this.freeName(Array.from(x.name).slice(0, NAME_MAX - 7).join('') + ' (conv)', x); } // o apelido da conta é dela: quem estava usando vira "(conv)"
      e = this.makeEnt({ name: acct ? acct.nick : this.freeName(name), skin: acct && skinOk(acct.skin) ? acct.skin : SKINS.some((x) => x.id === skin) ? skin : undefined, primary, secondary, melee, bot: false });
      if (this.state === 'playing' && this.survival) { e.points = SURVIVAL.START_POINTS; e.pts = e.points; e._purse = e.points; e.purseN = e.purseN | 0; }
      e.jt = this.state === 'playing' ? this.T : 0; // quando entrou (segundos de partida): bônus de fim só pra quem jogou um tempo
      if (acct) { e.acct = { id: acct.id, nick: acct.nick }; e.sk = 0; e.sd = 0; e.ck = 0; e.cpaid = 0; }
      if (this.teamMode) { this.chooseTeam(e, -1); if (this.state === 'playing') { e.pendingTeam = true; e.pendingSince = this.now(); } }
      e.token = token && /^[a-z0-9]{8,32}$/i.test(token) ? token : Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8);
      e.arrived = true;
    }
    if (acct) { e.knife = knifeKind(acct.knife) ? acct.knife : ''; e.sniper = sniperKind(acct.sniper) ? acct.sniper : ''; e.guns = parseGuns(acct.guns); e.ownGuns = { ...e.guns }; }
    // Partida no ar: o humano ocupa a vaga de um bot (mata-mata e dominação). Reconectar também, porque a saída tinha preenchido o lugar.
    if (this.state === 'playing' && this.P && !this.training && !this.invasion) this.syncBots();
    if (!this.hostId || !this.ents.get(this.hostId)?.connected) this.hostId = e.id;
    return { ent: e };
  }
  // skin equipada e JÁ conferida pelo Worker (dona dos itens); nunca vem direto do cliente
  setVerifiedSkin(id, skin) { const e = this.ents.get(id); if (e && e.acct && skinOk(skin)) { e.skin = skin; return true; } return false; }
  welcome(e) {
    this.syncClock(); if (this.state === 'playing') this.io.startLoop(); // o loop para quando o último humano sai: volta ao entrar/reconectar
    const fresh = !!e.arrived; e.arrived = false;
    this.io.send(e.id, { t: 'welcome', id: e.id, token: e.token, code: this.cfg.code, hostId: this.hostId, cfg: this.cfg, state: this.state, maps: MAPS.map((m) => [m.id, m.name]), chat: this.chatLog });
    if (this.state === 'lobby') this.sendLobby();
    else {
      this.io.send(e.id, this.startMsg());
      if (this.state === 'playing') { this.events.push(['j', this.entInfo(e)]); if (!e.alive) e.needRs = false; if (!e.alive) e.respawnAt = e.pendingTeam ? this.T + PENDING_WAIT : Math.min(e.respawnAt || this.T, this.T + 0.5); } // escolhendo time: espera até 60 s (depois vai no Automático)
      if (this.state === 'over') this.io.send(e.id, this.endMsg());
    }
    this.sendLobby();
    if (fresh) this.postChat({ sys: 1, text: `${e.name} entrou` });
    else if (e.cameBack) this.postChat({ sys: 1, text: `${e.name} voltou` });
    e.cameBack = false;
    this.sendVoices();
  }
  leave(id) {
    const e = this.ents.get(id); if (!e) return;
    if (e.acct) this.flushStats(e, false);
    this.flushGlobalKills(); // Missão Global: os abates de quem saiu (inclusive convidado) vão pro contador
    const name = e.name, bot = e.bot;
    e.connected = false; e.dcAt = this.now(); e.alive = false; e.voice = 'off';
    if (this.hostId === id) { const h = this.humans()[0]; this.hostId = h ? h.id : 0; }
    if (this.state === 'lobby') this.ents.delete(id);
    else this.events.push(['l', id]);
    if (this.br && this.state === 'playing') for (const bev of brOnLeave(this.br, id, this.T)) this.brApply(bev); // BR: saiu = eliminado
    if (this.brMotos) { const bike = this.motoOf(e); if (bike) { bike.rider = 0; e.motoIn = null; } }
    this.syncBots(); this.sendLobby();
    if (!bot) this.postChat({ sys: 1, text: `${name} saiu` });
    this.sendVoices();
    if (!this.humans().length) this.io.stopLoop();
  }
  purge() { // remove quem caiu e não voltou (o “saiu” já foi pro chat no leave)
    const t = this.now();
    for (const e of [...this.ents.values()]) if (!e.bot && !e.connected && t - e.dcAt > DC_GRACE) this.ents.delete(e.id);
  }
  // nome limpo e sem repetir ("Matheus (2)") entre quem está na sala (humanos conectados e bots)
  freeName(raw, self = null) { return uniqueName(cleanName(raw), [...this.ents.values()].filter((x) => x !== self).map((x) => x.name)); }
  // Arma fora da lista da sala volta para a primeira liberada daquele slot. live = já vale na mão (lobby); na partida vale no próximo nascimento.
  applyLoadout(e, primary, secondary, melee, live, kit) {
    const c = clampLoadout(PRIMARIES.includes(primary) ? primary : e.nextPrimary, SECONDARIES.includes(secondary) ? secondary : e.nextSecondary, MELEES.includes(melee) ? melee : e.nextMelee, this.cfg.weapons);
    e.nextPrimary = c.primary; e.nextSecondary = c.secondary; e.nextMelee = c.melee;
    if (arguments.length > 5) { e.nextKit = clampKitMap(kit); if (live) e.kit = copyKit(e.nextKit); }
    if (live) { e.primary = c.primary; e.secondary = c.secondary; e.melee = c.melee; e.slots = [c.primary, c.secondary, c.melee]; if (!e.slots.includes(e.weapon)) e.weapon = c.primary; }
    return c;
  }
  resolvedW(e, w) {
    const base = WEAPONS[w];
    if (!base || !e || e.bot) return base;
    const raw = e.kit && Object.prototype.hasOwnProperty.call(e.kit, base.key) ? e.kit[base.key] : undefined;
    const kit = resolveWeapon(w, raw === undefined ? defaultKit(w) : raw);
    return this.survival && e.pap ? withPap(kit, e.pap[w] | 0) : kit;
  }
  makeEnt({ name, skin, primary, secondary, melee, bot }) {
    const id = this.nextId++;
    const rawP = bot ? (botPool(this.cfg.weapons).includes(primary) ? primary : pick(botPool(this.cfg.weapons))) : primary;
    const c = clampLoadout(rawP, secondary, melee, this.cfg.weapons);
    const prim = c.primary, sec = c.secondary, mel = c.melee;
    const e = { id, bot, name: cleanName(name), skin: skinOk(skin) ? skin : pick(SKINS).id, tag: TAG_COLORS[(id - 1) % TAG_COLORS.length],
      primary: prim, nextPrimary: prim, secondary: sec, nextSecondary: sec, melee: mel, nextMelee: mel, slots: [prim, sec, mel], weapon: 0, kit: {}, nextKit: {},
      pos: { x: 0, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, yaw: 0, pitch: 0, crouch: 0, onGround: true, hp: 100, alive: false, kills: 0, deaths: 0, invulnUntil: 0, respawnAt: 0,
      nades: 0, mag: WEAPONS.map((w) => w.mag), reserve: WEAPONS.map((w) => w.reserve), lastShot: WEAPONS.map(() => -9), lastShotL: WEAPONS.map(() => -9), lastCt: [], lastCtL: [], reload: null, hist: [], ping: 0, lastUpd: 0, sq: 0, lastKnock: -9,
      connected: !bot, dcAt: 0, lastAttacker: 0, team: -1, teamPref: -1, caps: 0, voice: 'off', shieldHp: 0, shieldBroken: false, shieldBlocked: 0, shieldMedal: false, shieldDashAt: -99, fun: emptyFun(), dance: '' };
    if (bot) Object.assign(e, { think: 0, target: null, aim: 0, strafeDir: 1, strafeT: 0, wp: null, path: null, stuck: 0, lastSeen: null, lastSeenAt: -99, nextNade: 0, nextFire: 0, reloadEnd: 0, repathAt: 0 });
    if (bot) applyBotDiff(e, this.cfg.botDiff);
    resetArmsRace(e);
    this.ents.set(id, e); return e;
  }
  entInfo(e) { const o = { id: e.id, name: e.name, skin: e.skin, bot: e.bot, tag: e.tag, kills: e.kills, deaths: e.deaths, alive: e.alive, primary: e.primary, w: e.weapon, team: e.team, caps: e.caps, pend: e.pendingTeam ? 1 : 0, kn: e.knife || undefined, sn: e.sniper || undefined, gn: e.guns && Object.keys(e.guns).length ? e.guns : undefined };
    if (this.armsMode) { o.arms = [e.armsStage, e.armsKills]; }
    if (this.compMode) o.gr = [e.cash | 0, e.armor | 0, e.helmet ? 1 : 0, (e.slots && e.slots[0]) ?? e.primary, (e.slots && e.slots[1]) ?? PISTOL, (e.slots && e.slots[2]) ?? KNIFE, e.weapon, e.nades | 0, e.smokeNades | 0, e.flashNades | 0, e.defuseKit ? 1 : 0];
    if (e.zt) { o.zt = e.zt; o.hp = Math.round(e.hp); o.mx = Math.round(e.maxHp || 100); if (e.pose) o.zp = Math.max(0, ZPOSE.indexOf(e.pose)); if (e.feral) o.fr = 1; if (e.parts && e.parts.length) o.mu = e.parts; if (e.egg) o.eg = e.egg; }
    if (e.soul) o.soul = e.soul;
    if (isHistoria(this.cfg.mode) && !e.zt) { o.hu = e.hUps || []; o.hpss = e.hPass || {}; o.hut = e.hUlt || ''; o.lives = e.lives | 0; }
    if (this.survival && !e.zt) { o.pts = (e.pts != null ? e.pts : e.points) | 0; o.pn = e.purseN | 0; o.pap = e.pap || {}; o.slotOn = e.slotOn || [1, 1, 1]; o.slots = e.slots; }
    return o; }
  sendLobby() {
    const adv = this.adventure && !adventureExpired(this.adventure) ? { wave: this.adventure.wave | 0, exp: this.adventure.exp } : null;
    this.io.broadcast({ t: 'lobby', cfg: this.cfg, hostId: this.hostId, state: this.state, mapId: this.mapId, adventure: adv,
      players: [...this.ents.values()].filter((e) => (e.bot && !e.zt) || e.connected).map((e) => ({ id: e.id, name: e.name, skin: e.skin, bot: e.bot, ping: e.ping, kills: e.kills, deaths: e.deaths, team: e.team, pref: e.teamPref })) });
  }
  // ---------- bots de preenchimento ----------
  syncBots() {
    if (this.state === 'lobby') return;
    if (this.brMode && this.state === 'playing' && this.br) return; // BR: os bots são os da largada (ninguém entra no meio)
    if (this.invasion) return; // Invasão: sem bots de jogador (os zumbis são do core)
    if (this.training) return this.syncDummies();
    const want = this.cfg.fillBots ? Math.max(0, this.cfg.max - this.humans().length) : 0;
    let bots = [...this.ents.values()].filter((e) => e.bot);
    const tc = () => this.teamCounts(null, false);
    while (bots.length > want) { // Dominação: tira do time maior
      let b = bots[bots.length - 1]; if (this.teamMode) { const c = tc(), big = c[0] >= c[1] ? 0 : 1; b = [...bots].reverse().find((x) => x.team === big) || b; }
      bots = bots.filter((x) => x !== b); this.ents.delete(b.id); this.events.push(['l', b.id]);
    }
    if (this.teamMode) { // rebalanceia bots se um time ficou 2+ maior
      for (let i = 0; i < MAX_PLAYERS; i++) { const c = tc(), big = c[0] > c[1] ? 0 : 1; if (c[big] - c[1 - big] < 2) break; const b = bots.find((x) => x.team === big); if (!b) break; b.team = 1 - big; this.events.push(['tm', b.id, b.team]); }
    }
    const used = new Set(this.live().map((b) => b.name)); // bot não pega nome de humano
    while (bots.length < want) {
      const name = BOT_DEFS.map((d) => d.name).find((n) => !used.has(n)) || 'Bot ' + this.nextId; used.add(name);
      const b = this.makeEnt({ name, skin: pick(SKINS).id, primary: pick(botPool(this.cfg.weapons)), secondary: pickBotSecondary(this.cfg.weapons), bot: true }); bots.push(b);
      if (this.teamMode) b.team = smallerTeam(tc());
      if (this.state === 'playing') { this.events.push(['j', this.entInfo(b)]); if (!(this.gf && (this.gf.phase === 'live' || this.gf.phase === 'ot'))) this.spawn(b); }
    }
  }
  // Treino: um alvo por posição do mapa (independe de max/bots); recria se a lista mudou
  syncDummies() {
    const D = (this.map && this.map.dummies) || [], bots = [...this.ents.values()].filter((e) => e.bot);
    if (bots.length === D.length && bots.every((b, i) => b.dummy === D[i])) return;
    for (const b of bots) { this.ents.delete(b.id); this.events.push(['l', b.id]); }
    D.forEach((d) => {
      const b = this.makeEnt({ name: d.name, skin: pick(SKINS).id, primary: 0, bot: true }); b.name = d.name; b.dummy = d;
      if (this.state === 'playing') { this.events.push(['j', this.entInfo(b)]); this.spawn(b); }
    });
  }
  placeDummy(b) {
    const d = b.dummy, x = dummyX(d, this.T), y = this.P.groundAt(x, d.z, (d.y || 0) + 0.3), px = b.pos.x;
    b.pos = { x, y, z: d.z }; b.vel = { x: 0, y: 0, z: 0 }; b.onGround = true; b.yaw = d.yaw || 0; b.pitch = 0; b.weapon = PISTOL;
    return x - px;
  }
  removeOneBot() { const b = [...this.ents.values()].reverse().find((e) => e.bot); if (b) { this.ents.delete(b.id); this.events.push(['l', b.id]); } }
  gfKey() { const n = normFormat(this.cfg.gfFormat); return `${n}v${n}`; }
  tuneGf() {
    if (this.cfg.mode !== GF_MODE) { this.cfg.gfStub = false; return; }
    const n = normFormat(this.cfg.gfFormat);
    this.cfg.gfFormat = n; this.cfg.gfStub = !GF_LIVE;
    if (!GF_LIVE) return;
    const need = n * 2;
    if (this.humans().length > need) this.io.send(this.hostId, { t: 'hostMsg', msg: `Gunfight ${n}v${n} cabe ${need}. Tem ${this.humans().length} na sala.` });
    else this.cfg.max = need;
    const pool = GF_MAP_POOL[n] || [];
    if (this.cfg.map !== 'random' && pool.length && !pool.includes(this.cfg.map)) this.cfg.map = pool[0];
  }
  gfApply(ev) {
    if (!this.gf) return;
    this.events.push(['gf', ...ev]);
    this.teamScore = [this.gf.score[0] | 0, this.gf.score[1] | 0];
      if (ev[0] === 'round') {
      this.nades = []; this.shocks = []; this.tacs = []; this.rockets = []; this.blades = []; this.discs = []; this.rays = []; this.eggs = []; this.corns = []; this.cornPops = []; this.bacons = []; this.ground = []; this.helis = []; this.gunships = [];
      this.events.push(['wc']);
      for (const e of this.live()) { e.pendingTeam = false; this.spawn(e); }
    } else if (ev[0] === 'over') this.pendingEnd = true;
  }
  updateGf(dt) {
    if (!this.gf) return;
    for (const ev of stepGunfight(this.gf, dt, { ents: this.live(), zone: this.gf.zone })) this.gfApply(ev);
    this.teamScore = [this.gf.score[0] | 0, this.gf.score[1] | 0];
  }
  // ---------- partida ----------
  startMatch(mapId, countdown = false) {
    if (this.cfg.mode === GF_MODE && !GF_LIVE) { this.cfg.gfFormat = normFormat(this.cfg.gfFormat); this.cfg.gfStub = true; this.cfg.mode = 'dm'; } // regras ainda não rodam nesta sala: a partida cai no Mata-mata
    if (isHistoria(this.cfg.mode)) mapId = HISTORIA.map;
    this.br = null; if (this.brMode) mapId = BR.MAP; // (br velho some antes do syncBots: a largada enche de bots)
    const LIST = this.mapList;
    const x1Pool = X1_MAPS.filter((m) => m.id !== this.mapId);
    const x1Asked = this.mapId && X1_MAPS.some((m) => m.id === mapId) && mapId !== this.mapId; // "próximo mapa" respeita o curral seguinte; a primeira e o "de novo" sorteiam
    const survPool = SURVIVAL_PLAY_MAPS.filter((m) => !m.heavy || m.id === mapId);
    let id = isHistoria(this.cfg.mode) ? HISTORIA.map : this.survival ? (mapId === 'random' ? pick(survPool.length ? survPool : SURVIVAL_PLAY_MAPS).id : (SURVIVAL_PLAY_MAPS.some((m) => m.id === mapId) ? mapId : SURVIVAL.DEFAULT_MAP)) : this.x1Mode ? (x1Asked ? mapId : pick((x1Pool.length ? x1Pool : X1_MAPS)).id) : this.training ? TRAIN.map : mapId === 'random' || !LIST.some((m) => m.id === mapId) ? (this.invasion && mapId !== 'random' ? INV.DEFAULT_MAP : pick(LIST.filter((m) => m.id !== this.mapId && !m.heavy)).id) : mapId;
    if (this.invasion) for (const b of [...this.ents.values()]) if (b.bot) { this.ents.delete(b.id); } // começa sem zumbi velho/bot
    const map = getMap(id); this.mapId = id; this.map = map;
    this.surv = this.survival ? createMatchSurvival(map) : null;
    if (this.surv && isHistoria(this.cfg.mode)) openStoryCampus(map, this.surv);
    this.fall = resolveFall(map);
    const hc = map.heavy && !this.surv ? HEAVY_CACHE.get(map.id) : null; // mapa GLB (Breeze, 14 mil caixas): física e nav montadas uma vez por isolate
    const solids = hc ? hc.solids : mapSolids(map).concat(this.surv ? closedDoorSolids(map, this.surv.open) : []); this.P = hc ? hc.P : createPhysics(solids, map.size, this.fall, map.bounds ? mapEdge(map) : null);
    this.adoors = createAutoDoors(map);
    if (this.P.setMovers && this.adoors) this.P.setMovers(this.adoors.solids());
    const spawnSrc = this.survival && map.survival ? map.survival.playerSpawns : map.spawns;
    this.spawns = spawnSrc.map(([x, z, y = 0]) => ({ x, y: this.P.groundAt(x, z, y + 0.3), z }));
    const navSeeds = map.spawns.map(([x, z, y = 0]) => [x, this.P.groundAt(x, z, y + 0.3), z]);
    this.nav = hc ? hc.nav : buildNav({ hx: map.size[0], hz: map.size[1], spacing: map.navSpacing || 2, collides: this.P.collides, groundAt: this.P.groundAt, solids, topAt: this.P.topAt, seeds: navSeeds, extra: map.waypoints || [], avoid: map.navAvoid || [], solidsAt: this.P.solidsAt, snap: !!map.navSnap });
    if (map.heavy && !this.surv && !hc) HEAVY_CACHE.set(map.id, { solids, P: this.P, nav: this.nav });
    const rawPicks = this.invasion && map.invPickups ? [...map.pickups, ...map.invPickups] : map.pickups;
    this.pickups = (this.x1Mode ? rawPicks.filter((p) => p[0] === 'ammo') : rawPicks).map(([type, x, z, y]) => { const on = !this.gfMode && !this.compMode && (!this.armsMode || type === 'ammo' || type === 'health') && powerOn(type, this.cfg.powers); return { type, pos: { x, y: this.P.groundAt(x, z, (y || 0) + 0.3), z }, active: on, respawnAt: on ? 0 : 1e9 }; });
    this.nades = []; this.shocks = []; this.rockets = []; this.blades = []; this.discs = []; this.rays = []; this.eggs = []; this.corns = []; this.cornPops = []; this.bacons = []; this.helis = []; this.gunships = []; this.nukes = []; this.gas = createGasSim(id); this.events = []; this.personal.clear(); this.ground = [];
    this.cd = null;
    this.state = 'playing'; this.t0 = this.now(); this.T = 0; this.lastTick = this.now();
    this.curLimit = this.cfgLimit;
    for (const e of this.ents.values()) { e.ck = 0; e.cpaid = 0; e.jt = 0; e.cpl = 0; e.cdf = 0; e.vu = e.voice && e.voice !== 'off' ? 1 : 0;
      resetArmsRace(e);
      e.kills = 0; e.deaths = 0; e.alive = false; e.needRs = false; e.caps = 0; e.fun = emptyFun(); e.pendingTeam = false; e.points = this.survival && !e.bot ? SURVIVAL.START_POINTS : 0; e.pts = e.points; e._purse = e.points; e.purseN = 0; if (!this.teamMode) e.team = -1;
      // this.T e o relógio do cliente voltam a 0 na partida nova: zera cadência/anti speed-hack, senão os tiros da partida anterior
      // (lastShot/lastCt/lastMelee no futuro) fazem o servidor rejeitar todo tiro no "Próximo mapa"/"Jogar de novo" (sem dano)
      this.resetCombatClock(e);
      e.pap = {}; e.hitFarm = {}; e.slotOn = null; e.papUntil = 0; e.papGun = -1;
      e.hUps = []; e.hCd = {}; e.hOffer = null; e.hPOffer = null; e.hPass = {}; e.hQueue = []; e.hShield = 0; e.hpCap = 0;
      e.hSpeedUntil = e.hShieldUntil = e.hDmgUntil = e.hImmuneUntil = e.hAimUntil = e.hReflectUntil = e.hRootUntil = e.hDashUntil = e.hHopUntil = e.hAnimUntil = 0;
      e.cash = 0; e.armor = 0; e.helmet = false; e.loss = 0; e.keepKit = false; e.pistolLock = false;
      clearDownFlags(e);
      this.resetStreak(e); e.pokeballs = 0; e.rejectedShots = 0; e.rejectedMelee = 0; e.reload = null; e.hist = []; e.nextFire = 0; e.reloadEnd = 0; e.knifeRoll = 0; e.knifeMode = false;
      if (e.bot) Object.assign(e, { think: 0, lastSeenAt: -99, nextNade: 0, repathAt: 0 });
    }
    if (this.teamMode) { // times
      const hs = this.humans(); // os times do lobby já respeitam a regra; só completa quem está sem time e reequilibra (automáticos primeiro)
      for (const e of hs) if (e.team !== 0 && e.team !== 1) this.chooseTeam(e, e.teamPref);
      if (!this.gfMode) for (let g = 0; g < 16; g++) {
        const c = this.teamCounts(null), big = c[0] - c[1] >= 2 ? 0 : c[1] - c[0] >= 2 ? 1 : -1; if (big < 0) break;
        const mv = hs.find((x) => x.team === big && x.teamPref < 0) || hs.find((x) => x.team === big); mv.team = 1 - big;
      }
      for (const b of [...this.ents.values()].filter((x) => x.bot)) b.team = -1;
    }
    this.syncBots();
    if (this.teamMode) { for (const b of [...this.ents.values()].filter((x) => x.bot)) b.team = -1; for (const b of [...this.ents.values()].filter((x) => x.bot)) b.team = smallerTeam(this.teamCounts(null, false)); }
    this.armsWinner = 0; this.pendingEnd = false; this.teamScore = [0, 0]; this.forcedWinTeam = null; this.nukeWinner = 0; this.zone = this.cfg.mode === 'dom' ? newZoneState(pickZone(this.nav)) : null;
    this.bomb = null; this.bombL = null; this.gf = null;
    if (this.bombMode) { // Bomba e Competitivo: lados + sites A/B. O competitivo arma economia, eliminação e prorrogação.
      this.bombL = bombLayout(this.nav, this.spawns, map, this.P.groundAt); this.bomb = newBombState(); if (this.compMode) armComp(this.bomb); this.teamScore = this.bomb.score;
      for (const ev of startRound(this.bomb, 0, this.live())) this.events.push(['bb', ...ev]);
    }
    if (this.gfMode) {
      const zone = map.gf && map.gf.zone;
      this.gf = createGunfight({ format: this.gfKey(), zone });
      this.teamScore = this.gf.score;
      for (const ev of gfStartRound(this.gf, { ents: this.live() })) this.events.push(['gf', ...ev]);
    }
    this.inv = this.invasion ? this.makeInvasion() : null; if (this.inv) this.inv.start();
    this.downMem = { allDownAt: 0 };
    this.stations = null; this.boxState = null;
    this.br = this.brMode ? this.makeBR() : null; // antes dos spawns: todo mundo nasce no avião
    this.brMotos = this.br ? createMotos(pickMotoSpawns(this.map, this.P)) : null;
    if (this.x1Mode) {
      this.x1Gun = rollX1Weapon(-1, (i) => weaponOn(i, this.cfg.weapons));
      const duelists = [...this.ents.values()].filter((e) => e.bot || e.connected).sort((a, b) => a.id - b.id);
      duelists.forEach((e, i) => { e.x1Side = i % 2; });
    }
    let si = 0; for (const e of this.ents.values()) if (e.bot || e.connected) { if (this.inv && !e.bot) e.firstSpawn = si++; if (this.compMode && this.bomb) compEnterRound(e, this.bomb.round); this.spawn(e, true); if (this.compMode) this.pushGr(e); }
    if (this.inv && this.adventure && isHistoria(this.cfg.mode) && !adventureExpired(this.adventure)) {
      const snap = this.adventure;
      const who = [...this.ents.values()].filter((e) => !e.bot && !e.zt);
      if (applyAdventure(this.inv, who, snap)) {
        for (const e of who) this.events.push(['sgun', e.id, e.slots[0], e.slots[1], e.slotOn && e.slotOn[1] ? 1 : 0, e.weapon, e.pts | 0, 0, '', e.purseN | 0]);
      }
    }
    if (this.survival) {
      const hs = [...this.ents.values()].filter((e) => !e.bot && e.pos);
      const anchor = hs.length ? { x: hs.reduce((s, e) => s + e.pos.x, 0) / hs.length, z: hs.reduce((s, e) => s + e.pos.z, 0) / hs.length } : null;
      this.stations = bindStations(map, this.P, anchor);
      this.boxState = { phase: 'idle', weapon: -1, owner: 0, until: 0 };
    }
    if (countdown && !['explore', 'quartel'].includes(this.cfg.mode)) this.beginCountdown();
    this.io.broadcast(this.startMsg()); this.sendLobby();
    this.io.startLoop();
  }
  get cfgLimit() { return this.brMode ? Infinity : this.armsMode ? Infinity : this.bombMode || this.gfMode ? 1e6 : this.training || this.invasion || (this.x1Mode && !this.cfg.time) ? Infinity : this.cfg.time ? this.cfg.time * 60 : this.teamMode && this.cfg.mode !== 'tdm' ? DOM.TIME_LIMIT_DOM : TIME_LIMIT; } // Treino: não acaba; Bomba acaba em 13 rodadas; Gunfight nos rounds; X1 no padrão acaba nos 10 abates
  get timeLimit() { return this.curLimit || this.cfgLimit; } // mudar o tempo no meio da partida só vale na próxima
  zoneArr() { const z = this.zone; return z ? [r2(z.x), r2(z.y), r2(z.z), +z.progress.toFixed(3), z.team, z.contested ? 1 : 0, z.counts[0], z.counts[1], this.teamScore[0], this.teamScore[1]] : null; }
startMsg() {
    const doors = this.surv ? { open: [...this.surv.open], areas: [...this.surv.areas] } : undefined;
    const adoors = this.adoors ? this.adoors.pack() : undefined;
    return { cd: this.countdownInfo(), t: 'start', mode: this.cfg.mode, variant: this.cfg.variant || undefined, surv: this.survival ? 1 : 0, stations: this.stations || undefined, doors, adoors, iv: this.inv ? this.inv.stateArr() : undefined, drops: this.inv ? this.inv.drops.map((d) => [d.id, DROP_KEYS.indexOf(d.kind), [r2(d.x), r2(d.y), r2(d.z)]]) : undefined, zone: this.zoneArr(), bomb: this.bomb ? { sites: this.bombL.sites.map((s) => [r2(s.x), r2(s.y), r2(s.z)]), atk: this.bombL.atk, def: this.bombL.def, pts: this.bombL.pts ? this.bombL.pts.map((p) => [r2(p.x), r2(p.y), r2(p.z)]) : undefined, s: packBomb(this.bomb) } : undefined, gf: this.gf ? { format: this.gf.format, s: packGunfight(this.gf) } : undefined, win: DOM.WIN_CAPS, map: this.mapId, gas: this.gas ? this.gas.pack() : undefined, T: r2(this.T), limit: Number.isFinite(this.timeLimit) ? this.timeLimit : 0, gg: (this.ground || []).map((g) => [g.id, g.w, g.skin || '', g.mag | 0, g.reserve | 0, g.x, g.y, g.z]), kills: this.x1Mode ? X1.KILLS : KILL_LIMIT, gun: this.x1Mode ? this.x1Gun : undefined, hostId: this.hostId, ents: [...this.ents.values()].filter((e) => e.bot || e.connected).map((e) => this.entInfo(e)), pk: this.pickups.map((p) => (p.active ? 1 : 0)), br: this.br ? packBR(this.br, this.T) : undefined, mo: this.brMotos ? packMotos(this.brMotos) : undefined };
  }
  // ranking: soma abates/mortes (e partida/vitória no fim) das contas. Treino não conta. Falha de gravação nunca derruba a sala.
  // Docoins (moeda do jogo): o SERVIDOR calcula tudo aqui. Abates contam na hora (e.ck); fim de partida/vitória/waves só no flush final ou na saída.
  // Teto por partida (EARN.matchCap); o teto por dia fica no D1 (recordStats). Treino não rende (flushStats nem chega aqui).
  coinsDelta(e, final, won) {
    let raw = e.ck | 0;
    if (this.inv) { const w = Math.max(0, (this.inv.wave | 0) - 1); raw += w * EARN.invWave + (final && this.inv.won ? EARN.invWin : 0); }
    else if (final && this.T - (e.jt || 0) >= EARN.minSecs) raw += EARN.finish + (won ? EARN.win : 0);
    const earned = Math.max(0, Math.min(EARN.matchCap, raw)), delta = Math.max(0, earned - (e.cpaid | 0)); e.cpaid = earned; return delta;
  }
  // contadores dos desafios desta gravação: o que a sala somou (e.cq) + o que só se sabe no fim/saída (melhor partida, vitória...)
  chalCounts(e, final, won) {
    const q = e.cq || {}; e.cq = {}; const mode = this.cfg.mode;
    if (mode === 'dm' && e.kills > 0) q.mk = e.kills;
    if (this.inv) q.wave = this.inv.wave | 0;
    if ((e.cpl | 0) >= 3 && (e.cdf | 0) >= 2) q.pd32 = 1;
    if (final && (this.inv || this.T - (e.jt || 0) >= EARN.minSecs)) { // partida jogada até o fim (mesma regra do bônus de fim)
      q.m = 1; if (e.vu) q.voice = 1; if (this.humans().length >= 3) q.m3h = 1;
      const bit = CHAL_MODES.indexOf(mode); if (bit >= 0) q.modes = 1 << bit;
      if (won) { q.win = 1; if (mode === 'dm' && e.deaths <= 5) q.win5 = 1; if (mode === 'dom' && e.caps >= 3) q.win3c = 1; if (this.inv && e.deaths === 0) q.win0 = 1; }
    }
    for (const x in q) if (!q[x]) delete q[x];
    return Object.keys(q).length ? q : null;
  }
  // Missão Global · 1.000 abates online: abates de players e bots feitos por jogadores (com ou sem conta) nesta sala online.
  // Somados no D1 em lote (saída de jogador / fim de partida), não a cada abate. Treino não conta.
  noteGlobalKill(a) { if (!a || a.bot || a.zt || this.training) return; this.gkN = (this.gkN | 0) + 1; }
  flushGlobalKills() {
    const n = this.gkN | 0; if (!n || this.training || !this.io.globalKills) return;
    this.gkN = 0;
    try { this.io.globalKills(n); } catch (err) { console.error('missão global', err && err.message); }
  }
  flushStats(e, final, won = false, mapBox = false) {
    if (!e.acct || this.training || !this.io.stats) return;
    const k = e.sk | 0, d = e.sd | 0; e.sk = 0; e.sd = 0;
    const c = this.coinsDelta(e, final, won), q = this.chalCounts(e, final, won), b = mapBox ? 1 : 0;
    if (!k && !d && !c && !final && !q && !b) return;
    try { this.io.stats([{ acct: e.acct.id, mode: this.cfg.mode, k, d, c, w: final && won ? 1 : 0, m: final ? 1 : 0, q, b }]); } catch (err) { console.error('stats', err && err.message); }
  }
  matchWon(e, rows) {
    if (this.inv) return !!this.inv.won;
    if (this.teamMode) { const ts = (this.bomb ? this.bomb.score : this.teamScore) || [0, 0], w = this.forcedWinTeam === 0 || this.forcedWinTeam === 1 ? this.forcedWinTeam : ts[0] > ts[1] ? 0 : ts[1] > ts[0] ? 1 : -1; return w >= 0 && e.team === w; } // Fim da chapa: quem chamou vence
    if (this.nukeWinner) return this.nukeWinner === e.id;
    return !!rows[0] && rows[0].id === e.id && rows[0].kills > 0;
  }
  mapBoxWinners(rows) {
    const humans = this.humans().filter((e) => e.connected);
    if (humans.length < MAP_BOX_MIN_HUMANS) return new Set();
    const ranked = rows.filter((e) => !e.bot && !e.zt && e.connected && e.acct);
    return new Set(ranked.slice(0, MAP_BOX_TOP).map((e) => e.acct.id));
  }
  endMatch() {
    const rows = [...this.ents.values()].filter((e) => (e.bot && !e.zt) || e.connected).sort((a, b) => this.score(b) - this.score(a) || a.deaths - b.deaths);
    const boxes = this.mapBoxWinners(rows);
    this._mapBoxIds = [...rows].filter((e) => e.acct && boxes.has(e.acct.id)).map((e) => e.id);
    for (const e of rows) if (e.acct && e.connected) this.flushStats(e, true, this.matchWon(e, rows), boxes.has(e.acct.id));
    this.flushGlobalKills();
    this.flushElo(rows);
    this.state = 'over'; this.cd = null; this.io.stopLoop(); this.nades = []; this.shocks = []; this.rockets = []; this.blades = []; this.discs = []; this.rays = []; this.eggs = []; this.corns = []; this.cornPops = []; this.helis = []; this.gunships = []; this.nukes = [];
    if (isHistoria(this.cfg.mode)) { this.adventure = null; if (this.io.clearAdventure) this.io.clearAdventure(); }
    this.io.broadcast(this.endMsg()); this.sendLobby();
  }
  // Só conta Elo sem bot na sala. Quem não tem conta não entra no cálculo.
  flushElo(rows) {
    if (!this.eloOn() || !this.io.elo) return;
    const hasBots = [...this.ents.values()].some((e) => e.bot && !e.zt);
    const humans = rows.filter((e) => !e.bot && e.connected && e.acct);
    let winTeam = -1, players;
    if (this.x1Mode) {
      const duo = humans.slice(0, 2);
      if (duo.length < 2) return;
      const [a, b] = duo;
      const sa = this.score(a), sb = this.score(b);
      players = [
        { acct: a.acct.id, team: 0, score: sa, entId: a.id },
        { acct: b.acct.id, team: 1, score: sb, entId: b.id },
      ];
      winTeam = sa === sb ? -1 : sa > sb ? 0 : 1;
    } else if (this.cfg.mode === 'dm') {
      players = humans.map((e) => ({ acct: e.acct.id, team: 0, score: e.kills | 0, deaths: e.deaths | 0, win: this.nukeWinner === e.id, entId: e.id }));
      winTeam = -1;
    } else {
      const ts = (this.bomb ? this.bomb.score : this.teamScore) || [0, 0];
      const forced = this.forcedWinTeam;
      winTeam = forced === 0 || forced === 1 ? forced : (ts[0] > ts[1] ? 0 : ts[1] > ts[0] ? 1 : -1);
      players = humans.filter((e) => e.team === 0 || e.team === 1).map((e) => ({ acct: e.acct.id, team: e.team | 0, score: this.score(e), entId: e.id }));
    }
    try {
      this.io.elo({
        mode: this.eloModeId(),
        eloOn: true,
        fillBots: !!this.cfg.fillBots,
        hasBots,
        winTeam,
        players,
      });
    } catch (err) { console.error('elo', err && err.message); }
  }
  endMsg() {
    const brP = (e) => { const p = this.br && this.br.players.get(e.id); return p && p.place ? p.place : 999; };
    const rows = [...this.ents.values()].filter((e) => (e.bot && !e.zt) || e.connected).sort((a, b) => (this.br ? brP(a) - brP(b) : 0) || this.score(b) - this.score(a) || a.deaths - b.deaths);
    const ts = (this.bomb ? this.bomb.score : this.teamScore) || [0, 0], forced = this.forcedWinTeam;
    const winTeam = this.teamMode ? (forced === 0 || forced === 1 ? forced : (ts[0] > ts[1] ? 0 : ts[1] > ts[0] ? 1 : -1)) : null;
    const nukeId = !this.teamMode && this.nukeWinner ? this.nukeWinner : 0;
    const hit = nukeId && rows.find((e) => e.id === nukeId);
    const boardRows = hit ? [hit, ...rows.filter((e) => e !== hit)] : rows; // mata-mata: quem estourou fica no topo mesmo com menos abates
    const winner = (this.br && this.br.winner) || this.armsWinner || nukeId || (rows[0] ? rows[0].id : 0);
    const podium = awardPodium(boardRows.map((e) => ({ id: e.id, name: e.name, skin: e.skin, dance: e.dance || '', kills: e.kills, deaths: e.deaths, caps: e.caps | 0, fun: e.fun })));
    return { t: 'end', mode: this.cfg.mode, ts, winTeam, board: boardRows.map((e) => [e.id, e.name, e.kills, e.deaths, e.bot, e.team, e.caps]), winner, map: this.mapId, next: this.nextMapId(), hostId: this.hostId, podium,
      mapBoxes: this._mapBoxIds || [],
      inv: this.inv ? { wave: this.inv.wave, won: this.inv.won ? 1 : 0, kills: this.inv.kills } : undefined,
      br: this.br ? { winner: this.br.winner | 0, winners: [...this.br.players.values()].filter((p) => p.id === this.br.winner || (this.br.duo && p.sq === this.br.winSq)).map((p) => p.id), duo: this.br.duo ? 1 : 0, places: rows.map((e) => [e.id, brP(e) === 999 ? 0 : brP(e)]), title: BR.NAMES.victory } : undefined };
  }
  score(e) { return this.armsMode ? armsScore(e) : this.teamMode ? e.kills + 2 * e.caps : e.kills; }
  bumpPodium(a, t, w, head) {
    if (!a || a === t || !a.fun || !t || !t.pos || !a.pos) return;
    notePodiumKill(a.fun, { head, knife: isKnife(w), dist: Math.hypot(a.pos.x - t.pos.x, a.pos.z - t.pos.z) });
  }
  // ---------- mensagens dos clientes ----------
  onMessage(id, m) {
    this.syncClock();
    const e = this.ents.get(id); if (!e || !m || typeof m !== 'object') return;
    const isHost = id === this.hostId;
    if (m.t === 'cdKeep') return;
    if (m.t === 'cdReady') {
      if (this.cd && this.state === 'playing' && m.id === this.cd.id && m.ready !== false) {
        this.cd.waiting.delete(id); this.advanceCountdown();
      }
      return;
    }
    if (this.cd && this.state === 'playing' && !['prof', 'cfg', 'team', 'say', 'voice', 'sig', 'testEnd'].includes(m.t)) return;
    switch (m.t) {
      case 'u': this.onUpdate(e, m); break;
      case 'rs': if (this.state === 'playing' && !e.alive && !this.compMode && !this.gfMode && !this.brMode) e.rsReq = true; break; // botão Renascer. Competitivo e Gunfight só voltam na rodada seguinte.
      case 'prof': if (typeof m.name === 'string' && this.state !== 'playing' && !e.acct) e.name = this.freeName(m.name, e); // nome só muda fora da partida (as plaquinhas são criadas no início)
         if (SKINS.some((s) => s.id === m.skin)) e.skin = m.skin; if (typeof m.dance === 'string' && danceId(m.dance)) e.dance = danceId(m.dance); if (isChuteId(m.chute)) { e.chute = m.chute; this.brSetChute(e); } this.applyLoadout(e, m.primary, m.secondary, m.melee, this.state === 'lobby', m.kit); this.sendLobby(); break;
      case 'cfg': if (!isHost) return;
        {
          const modeOk = (m.mode === 'tdm' || m.mode === 'dm' || m.mode === 'dom' || isArmsRace(m.mode) || m.mode === 'bomb' || isComp(m.mode) || isTraining(m.mode) || isInvasion(m.mode) || isHistoria(m.mode) || m.mode === 'survival' || isX1(m.mode) || m.mode === GF_MODE || isBR(m.mode)) && this.state !== 'playing';
          if (modeOk && isX1(m.mode) && !this.x1Mode && this.humans().length > X1.MAX) { this.io.send(id, { t: 'hostMsg', msg: `X1 é duelo: só cabem ${X1.MAX} jogadores. Tem ${this.humans().length} na sala.` }); this.sendLobby(); break; } // não chuta ninguém: a troca nem entra
          if (modeOk && isX1(m.mode) && !this.x1Mode) this.x1Hold = this.cfg.max;
        }
        if (m.map === 'random' || MAPS.some((x) => x.id === m.map)) this.cfg.map = m.map;
        if ((isInvasion(m.mode) || isHistoria(m.mode) || m.mode === 'survival' || m.variant === 'survival' || m.survival === true) && m.max) m.max = Math.min(m.max | 0, INV.MAX_PLAYERS);
        if (m.max) this.cfg.max = clamp(m.max | 0, Math.max(2, this.humans().length), MAX_PLAYERS);
        if (typeof m.fillBots === 'boolean') this.cfg.fillBots = m.fillBots;
        if (typeof m.elo === 'boolean' && this.state !== 'playing') this.cfg.elo = m.elo;
        if (typeof m.botDiff === 'string') { const next = normBotDiff(m.botDiff); if (next !== this.cfg.botDiff) { this.cfg.botDiff = next; for (const b of this.ents.values()) if (b.bot && !b.zt && !b.dummy) applyBotDiff(b, next); } else this.cfg.botDiff = next; }
        if (m.surv !== undefined && this.state !== 'playing') this.cfg.surv = normSurv(m.surv);
        if (m.invDiff !== undefined && this.state !== 'playing') this.cfg.invDiff = normInvDiff(m.invDiff); // Invasão: Normal (cruz) ou Hardcore (sem Ressurreição)
        if (m.time !== undefined) this.cfg.time = normTime(m.time);
        if (m.squad !== undefined && this.state !== 'playing') this.cfg.squad = normSquad(m.squad); // Battle Royale: solo (1) ou duo (2)
          if ((m.mode === 'tdm' || m.mode === 'dm' || m.mode === 'dom' || isArmsRace(m.mode) || m.mode === 'bomb' || isComp(m.mode) || isTraining(m.mode) || isInvasion(m.mode) || isHistoria(m.mode) || m.mode === 'survival' || isX1(m.mode) || m.mode === GF_MODE || isBR(m.mode)) && this.state !== 'playing') { const leaving = this.x1Mode && !isX1(m.mode); const wasGf = this.cfg.mode === GF_MODE; this.cfg.mode = m.mode; if (m.mode === GF_MODE) { this.cfg.gfFormat = normFormat(m.format ?? m.gfFormat ?? this.cfg.gfFormat); this.cfg.gfStub = !GF_LIVE; if (!GF_LIVE && !wasGf) this.io.send(id, { t: 'hostMsg', msg: 'Gunfight em breve — quando a partida começar, esta sala cai no Mata-mata.' }); } else this.cfg.gfStub = false; if (isX1(m.mode)) { this.cfg.max = X1.MAX; this.cfg.map = 'random'; } if (isBR(m.mode)) { this.cfg.map = BR.MAP; this.cfg.max = clamp(this.cfg.max, 2, BR.MAX); } if (isHistoria(m.mode)) { this.cfg.map = HISTORIA.map; this.cfg.invDiff = HISTORIA.diff; } if (leaving) { const back = this.x1Hold >= 2 ? this.x1Hold : 6; this.x1Hold = 0; this.cfg.max = clamp(back, Math.max(2, this.humans().length), MAX_PLAYERS); } for (const h of this.humans()) { if (m.mode === 'tdm' || m.mode === 'dom' || isArmsRace(m.mode) || m.mode === 'bomb' || isComp(m.mode)) this.chooseTeam(h, h.teamPref); else { h.team = -1; if (h.voice === 'team') h.voice = 'all'; } } }
        if (this.cfg.mode === COMP.mode && this.state !== 'playing') {
          const side = normSide(m.side != null ? m.side : this.cfg.side);
          const need = side * 2;
          if (this.humans().length > need) this.io.send(id, { t: 'hostMsg', msg: `Competitivo ${side}v${side} cabe ${need}. Tem ${this.humans().length} na sala.` });
          else { this.cfg.side = side; this.cfg.max = need; }
          if (this.cfg.map === 'random' || !BOMB_MAPS.some((x) => x.id === this.cfg.map)) this.cfg.map = 'rodizio';
        }
        if (this.cfg.mode === COMP.mode) this.cfg.fillBots = false;
        if (this.state !== 'playing') this.lockElo(); else if (this.cfg.elo) this.cfg.fillBots = false;
        if (m.variant === 'survival' || m.variant === 'padrao' || m.variant === 'standard' || m.variant === '') this.cfg.variant = m.variant === 'survival' ? 'survival' : '';
        if (typeof m.survival === 'boolean') this.cfg.variant = m.survival ? 'survival' : (this.cfg.mode === 'survival' ? 'survival' : '');
        if (this.survival && this.cfg.map !== 'random' && !SURVIVAL_PLAY_MAPS.some((x) => x.id === this.cfg.map)) this.cfg.map = SURVIVAL.DEFAULT_MAP;
        applyHistoriaLock(this.cfg);
        if (typeof m.chat === 'boolean') this.cfg.chat = m.chat;
        if (m.weapons !== undefined || m.powers !== undefined) {
          if (m.weapons !== undefined) this.cfg.weapons = normWeapons(m.weapons);
          if (m.powers !== undefined) this.cfg.powers = normPowers(m.powers);
          const live = this.state !== 'playing';
          for (const h of this.humans(false)) this.applyLoadout(h, h.nextPrimary, h.nextSecondary, h.nextMelee, live);
        }
        if (this.state !== 'playing') { this.tuneGf(); limitClassicCfg(this.cfg, this.survival); }
        this.io.saveCfg && this.io.saveCfg(this.cfg); if (this.state === 'playing') this.syncBots(); this.sendLobby(); this.sendVoices(); break;
      case 'testGod': if (this.test && e.alive) e.invulnUntil = this.T + clamp(+m.s || 0, 0, 120); break; // só testes (ALLOW_TEST=1): invulnerável por s segundos
      case 'testKs': if (this.test && this.state === 'playing' && e.alive) { const n = clamp(m.n | 0, 0, 30); for (let i = 0; i < n; i++) this.streakKill(e); } break; // só testes (ALLOW_TEST=1)
      case 'testKill': if (this.test && this.state === 'playing' && e.alive) { const v = [...this.ents.values()].find((x) => x !== e && x.alive && !x.zt); if (v) this.kill(v, e, e.weapon, !!m.head); } break; // só testes (ALLOW_TEST=1): abate o 1º vivo (ranking); head: 1 = de cabeça (desafio D03)
      case 'testEnd': if (this.test && isHost && this.state === 'playing') this.endMatch(); break; // só testes (ALLOW_TEST=1)
      case 'start': if (!isHost || this.state === 'playing') return; if (this.x1Mode && this.humans().length > X1.MAX) { this.io.send(id, { t: 'hostMsg', msg: `X1 é duelo: só cabem ${X1.MAX} jogadores. Tem ${this.humans().length} na sala.` }); return; } this.startMatch(m.map || (m.next && this.mapId ? this.nextMapId() : this.cfg.map), m.cd === 1); break;
      case 'saveAdv': {
        if (!isHost || !isHistoria(this.cfg.mode) || this.state !== 'playing' || !this.inv) return;
        this.adventure = packAdventure(this.inv, [...this.ents.values()]);
        if (this.io.saveAdventure) this.io.saveAdventure(this.adventure);
        this.io.broadcast({ t: 'hostMsg', msg: `Aventura salva na wave ${this.adventure.wave}. O código fica desta sala por até 10 dias.` });
        this.sendLobby(); break;
      }
      case 'dropAdv': {
        if (!isHost) return;
        this.adventure = null;
        if (this.io.clearAdventure) this.io.clearAdventure();
        this.io.broadcast({ t: 'hostMsg', msg: 'Jogo salvo apagado. O código da sala voltou a ficar livre quando ela esvaziar.' });
        this.sendLobby(); break;
      }
      case 'testInv': if (this.test && this.inv && this.state === 'playing') this.testInv(e, m); break;
      case 'testBr': if (this.test && this.br && this.state === 'playing') this.testBr(e, m); break; // só testes (ALLOW_TEST=1)
      case 'door': this.buyDoor(e, m.id); break; // Survival: comprar porta (preço, área e spawns em shared/survival.js)
      case 'team': {
        if (!this.teamMode) return; const r = this.chooseTeam(e, m.team);
        if (this.state === 'playing') {
          if (e.pendingTeam) { e.pendingTeam = false; e.respawnAt = this.T + 0.3; this.syncBots(); }
          else if (e.alive) { e.alive = false; e.deaths++; e.respawnAt = this.T + (this.armsMode ? ARMS_RACE.respawnTime : RESPAWN_TIME); this.events.push(['k', 0, e.id, -2, 0, 0, e.deaths]); } // troca no meio: renasce no time novo
          this.events.push(['tm', e.id, e.team]);
        }
        this.io.send(e.id, { t: 'teamOk', team: r.team, blocked: r.blocked, pref: e.teamPref }); this.sendLobby(); this.sendVoices(); break;
      }
      case 'lobby': if (!isHost || this.state !== 'over') return; this.state = 'lobby'; for (const b of [...this.ents.values()]) if (b.bot) this.ents.delete(b.id); this.sendLobby(); break;
      case 'say': this.onSay(e, m); break;
      case 'voice': {
        let scope = m.scope === 'all' || m.scope === 'team' ? m.scope : 'off';
        if (scope === 'team' && !this.teamMode) scope = 'all';
        if (scope === 'all' && this.compMode) scope = this.teamMode ? 'team' : 'off'; // competitivo: voz só do time
        e.voice = scope; if (scope !== 'off') e.vu = 1; this.sendVoices(); break;
      }
      case 'sig': this.onSig(e, m); break;
      default: break;
    }
  }
  cleanChat(raw) {
    if (typeof raw !== 'string') return '';
    return raw.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  hearsChat(h, line) {
    if (line.sys || h.id === line.id) return true;
    if (line.dead && !(this.state === 'playing' && !h.alive)) return false;
    if (line.scope === 'team' && h.team !== line.team) return false;
    return true;
  }
  postChat(line) {
    const row = { id: line.id || 0, name: line.name || '', team: line.team ?? -1, scope: line.scope === 'team' ? 'team' : 'all', dead: line.dead ? 1 : 0, sys: line.sys ? 1 : 0, text: line.text, at: Date.now() };
    this.chatLog.push(row); while (this.chatLog.length > 30) this.chatLog.shift();
    const msg = { t: 'chat', ...row };
    for (const h of this.humans()) if (this.hearsChat(h, row)) this.io.send(h.id, msg);
    if (this.io.saveCfg) this.io.saveCfg();
  }
  onSay(e, m) {
    if (this.cfg.chat === false || e.bot) return;
    const text = this.cleanChat(m.text); if (!text) return;
    if (!this.eloOn() && isPokeCode(text) && this.state === 'playing' && !this.inv && !this.brMode && !this.x1Mode && !this.armsMode && !this.gfMode) { e.pokeballs = Math.min(POKE.max, (e.pokeballs || 0) + 1); this.toMe(e, ['pkb', e.pokeballs]); } // código da Pokébola
    if (!this.eloOn() && !this.brMode && this.state === 'playing' && e.alive && !e.down) { const msg = applyCheatText(e, text, this.T); if (msg) this.toMe(e, ['gtam', msg]); } // CJ05, LGPD e BIG: fora de partida valendo Elo
    const now = Date.now();
    const times = e.sayAt = (e.sayAt || []).filter((t) => now - t < 5000);
    if (times.length >= 4) return;
    times.push(now);
    if (!this.eloOn() && isMiniCode(text) && this.state === 'playing' && !this.inv && !this.brMode && !this.x1Mode && !this.armsMode && !this.compMode && !this.gfMode && e.alive && !e.slots.includes(MINIGUN)) this.giveMinigun(e); // código da minigun (passa pelo limite do chat; já tendo, não reabastece nem esfria)
    const scope = m.scope === 'team' && this.teamMode ? 'team' : 'all';
    const dead = this.state === 'playing' && !e.alive ? 1 : 0;
    this.postChat({ id: e.id, name: e.name, team: e.team, scope, dead, text }); this.cq(e, 'chat');
  }
  voiceReaches(from, to) {
    let s = from.voice || 'off'; if (s === 'off' || from === to) return false;
    if (s === 'all' && this.compMode) s = 'team'; // competitivo nunca abre a sala toda
    if (s === 'all') return true;
    return s === 'team' && this.teamMode && from.team >= 0 && from.team === to.team;
  }
  voicePair(a, b) { return this.voiceReaches(a, b) || this.voiceReaches(b, a); }
  sendVoices() {
    if (this.compMode) for (const h of this.humans()) if (h.voice === 'all') h.voice = 'team';
    this.io.broadcast({ t: 'voices', list: this.humans().map((h) => [h.id, h.voice || 'off', h.team]) });
  }
  onSig(e, m) {
    const other = this.ents.get(m.to | 0);
    if (!other || other.bot || !other.connected || other.id === e.id || !this.voicePair(e, other)) return;
    if (m.kind !== 'offer' && m.kind !== 'answer' && m.kind !== 'ice') return;
    let data = m.data;
    if (m.kind === 'ice') {
      if (!data || typeof data !== 'object' || typeof data.candidate !== 'string' || !data.candidate) return;
      data = { candidate: data.candidate.slice(0, 2000), sdpMid: typeof data.sdpMid === 'string' ? data.sdpMid.slice(0, 32) : null, sdpMLineIndex: Number.isInteger(data.sdpMLineIndex) ? data.sdpMLineIndex : null };
    } else if (typeof data !== 'string' || data.length < 8 || data.length > 6000 || !data.startsWith('v=0')) return;
    this.io.send(other.id, { t: 'sig', from: e.id, kind: m.kind, data });
  }
  onUpdate(e, m) {
    if (this.state !== 'playing') return;
    const t = this.now(); if (Number.isFinite(m.pg)) e.ping = clamp(m.pg | 0, 0, 2000);
    if (Array.isArray(m.ev)) for (const ev of m.ev) { // investida do sabre e upgrade da história valem já neste pacote, senão o anti-cheat devolve o passo
      if (!ev) continue;
      if (ev[0] === 'sd') this.saberDash(e, ev);
      else if (ev[0] === 'hu' && this.inv) this.inv.useHistoria(e, ev[1], { x: +ev[2], z: +ev[3], dx: +ev[4], dy: +ev[5], dz: +ev[6] });
    }
    if (m.sq === e.sq && e.alive) {
      const p = obj3(m.p), v = obj3(m.v); const brSt = this.br ? this.brSt(e) : '';
        if (p && this.motoOf(e) && !(this.test && m.tp)) { // BR: na moto quem manda é o servidor
          if (Array.isArray(m.mt)) e.motoIn = { throttle: clamp(+m.mt[0] || 0, -1, 1), steer: clamp(+m.mt[1] || 0, -1, 1) };
          e.lastUpd = t;
        }
        else if (p && brSt === 'plane' && !(this.test && m.tp)) { e.lastUpd = t; } // BR: no avião quem manda na posição é o servidor
        else if (p && gunfightFrozen(this.gf) && !(this.test && m.tp)) { e.vel.x = 0; e.vel.z = 0; this.toMe(e, ['pos', arr3(e.pos)]); e.lastUpd = t; }
        else if (p) {
        const digX = e.pos.x, digZ = e.pos.z;
        const dt = clamp(t - (e.lastUpd || t), 0.016, 1);
        // Não confia em uma redução instantânea da hitbox enviada pelo cliente.
        // Clientes antigos omitem c e continuam em pé.
        if (e.down || e.tank || e.big) e.crouch = 0; else stepCrouch(e, m.c, dt, this.P);
        const horiz = Math.hypot(p.x - e.pos.x, p.z - e.pos.z);
        const knocked = this.T - e.lastKnock < 2.5;
        const dash = !e.down && e.saber && e.saber.dashUntil > this.T ? e.saber : null;
        const dashRate = dash ? (dash.dashDist || 0) / Math.max(0.05, dash.dashDur || 0.16) : 0;
        const dashExtra = dash ? Math.min((dash.dashDist || 0) + 0.5, dashRate * dt + 0.5) : 0;
        const storyDash = !e.down && e.hDashUntil > this.T ? 8 * dt + 1.1 : 0;
        const rooted = e.hRootUntil > this.T;
        // Caído: teto de rastejo e sem pulo. Em pé, a folga da investida do sabre continua igual.
        const moveCap = e.down ? SPEED * DOWN.speed : SPEED;
        const maxH = rooted ? 0.25 : (moveCap * 1.35 * (e.ghostUntil > this.T ? 1.4 : 1) * (e.hSpeedUntil > this.T ? 1.5 : 1) * (isHistoria(this.cfg.mode) ? passoMul(e) : 1) * (brSt === 'air' ? 1.9 : 1) + (knocked ? 22 : 0)) * dt + (e.down ? 0.35 : 0.6) + dashExtra + storyDash;
        const hopped = e.down && !knocked && p.y - e.pos.y > 0.45;
        const [hx, hz] = this.map.size;
        const inXZ = Math.abs(p.x) <= hx && Math.abs(p.z) <= hz;
        const hBody = e.bodyH > 0 ? e.bodyH : stanceHeight(e), rBody = e.bodyR > 0 ? e.bodyR : undefined;
        const yCap = (e.jet || e.jetGlide) ? 16 : (e.hHopUntil > this.T ? 16 : (knocked ? 12 : 3.2 * (isHistoria(this.cfg.mode) ? molaMul(e) : 1)));
        const inside = inXZ && p.y >= acceptFloorY(this.fall, this.map) && p.y < (e.jet || e.jetGlide || e.hHopUntil > this.T ? 80 : brSt === 'air' ? (this.br.route.y || BR.PLANE.y) + 10 : brSt === 'gf' ? BR.GULAG.y + 12 : 45);
        const falling = e.alive && inXZ && fellOff(this.fall, p.y, this.map);
        const phasing = e.hPhaseUntil > this.T;
        if (this.test && m.tp) { e.pos = p; e.lastKnock = this.T; }
        else if (falling) {
          e.pos = p; if (v) e.vel = { x: clamp(v.x, -40, 40), y: clamp(v.y, -60, 40), z: clamp(v.z, -40, 40) };
          this.kill(e, null, W_FALL, false); // queda do mapa mata, mesmo no Survival (não cai caído no abismo)
        } else if (hopped || horiz > maxH || (rooted && p.y - e.pos.y > 0.2) || !inside || (!phasing && this.P.overlapping(p.x, p.y, p.z, 0.03, hBody, rBody)) || (p.y - e.pos.y > yCap * Math.max(dt, 0.25) + 1)) {
          e.badMoves = (e.badMoves || 0) + 1; this.toMe(e, ['pos', arr3(e.pos)]); // anti-cheat: devolve pra última posição válida
        } else { e.pos = p; if (v) e.vel = { x: clamp(v.x, -40, 40), y: clamp(v.y, -60, 40), z: clamp(v.z, -40, 40) }; }
        if (e.digLock && m.bk && e.alive) { e.pos.x = digX; e.pos.z = digZ; e.vel.x = 0; e.vel.z = 0; } // cavando a cruz: parado até soltar
        if ((e.eggTrap || e.eggSeat) && e.eggSeatPos) { e.pos.x = e.eggSeatPos.x; e.pos.z = e.eggSeatPos.z; e.vel.x = 0; e.vel.z = 0; }
        e.lastUpd = t;
      }
      if (Number.isFinite(m.y)) e.yaw = m.y + Math.PI; // câmera → modelo
      if (Number.isFinite(m.pi)) e.pitch = clamp(m.pi, -1.6, 1.6);
      e.onGround = !!m.g;
      if (!e.down && e.slots.includes(m.w) && m.w !== e.weapon && !(isShieldW(m.w) && e.shieldBroken)) { e.weapon = m.w; e.reload = null; if (m.w === EGG_W) e.eggAt = this.T; if (e.mg && e.mg.on) this.events.push(['mgs', e.id, 0]); e.mg = e.mg && { ...e.mg, on: false, v: 0, at: -1e9 }; } // tampa quebrada não volta pra mão até nascer de novo. Caído: a pistola temporária não troca o slot.
      this.pushHist(e);
    }
    e.useHold = !!m.bk; // Modo Bomba: segurando E (plantar/desarmar) · Invasão Normal: segurando E na cruz
    e.revHold = !!(m.rh && e.alive && !e.down); // Survival: segurando L para reviver quem está caído
    this.noteEmote(e, m.dn);
    if (Array.isArray(m.ev)) for (const ev of m.ev.slice(0, 24)) this.onEvent(e, ev);
  }
  noteEmote(e, raw) {
    if (typeof raw !== 'string') return;
    const id = danceId(raw);
    if (!id || !e.alive) { e.emote = ''; return; }
    if (e.emote === id) return; // o cliente manda o mesmo id até acabar; '' libera a próxima
    e.emote = id; e.emoteAt = this.T; this.events.push(['dn', e.id, id]);
    if (this.T - (e.danceCnt ?? -99) >= DANCE_TIME) { e.danceCnt = this.T; this.cq(e, 'dance'); } // desafio: uma dança a cada 3,2 s no máximo
  }
  emoting(e) { return !!(e.emote && this.T - (e.emoteAt || 0) < DANCE_TIME); }
  onEvent(e, ev) {
    if (!Array.isArray(ev)) return;
    const [k] = ev;
    if (gunfightFrozen(this.gf) && k !== 'pr' && k !== 'px') return; // Gunfight: preparação e intervalo, ninguém atira nem usa poder
    if (k === 'pr' || k === 'px') { if (this.gfMode) return; } // Gunfight: a classe é imposta
    if (this.br && (k === 'brj' || k === 'brr' || k === 'brc' || k === 'mtv')) return this.brEvent(e, ev); // BR: saltar, pedra, paraquedas, moto
    if (this.br && (k === 'bpg' || k === 'bpu')) return k === 'bpg' ? this.brGrabPower(e, ev[1] | 0) : this.brUsePower(e, ev[1], ev[2]); // BR: pegar/usar poder raro
    if (k === 'pr') { if (this.x1Mode || this.armsMode || this.compMode || this.brMode) return; this.applyLoadout(e, ev[1], ev[2], ev[3], false, ev[4]); if ((this.training || bombFrozen(this.bomb) || (this.inv && (this.inv.phase === 'break' || this.inv.phase === 'prep'))) && e.alive) this.equipNow(e); return; } // Treino, preparação da Bomba e pausas da Invasão: troca na hora. X1 e Competitivo ignoram o arsenal.
    // pausa: troca o loadout. Treino equipa na hora. Invasão: só como o 'pr' do main (preparação/pausa entre waves, sem matar nem gastar vida).
    // Nos outros modos morre (sem abate) e nasce neste tick, no máximo 1 vez a cada PX_COOLDOWN s (senão vira fuga de tiroteio).
    if (k === 'px') {
      if (this.x1Mode || this.armsMode || this.compMode || this.brMode) return; // X1: a arma é da rodada. BR: arma só da parede. Competitivo: a arma se compra.
      this.applyLoadout(e, ev[1], ev[2], ev[3], false, ev[4]);
      if (!e.alive) return;
      if (this.bombMode) { if (bombFrozen(this.bomb)) this.equipNow(e); return; } // Bomba: na preparação troca na hora; no meio da rodada só vale na próxima (nunca mata pra trocar de arma)
      if (this.training || (this.inv && (this.inv.phase === 'break' || this.inv.phase === 'prep'))) { this.equipNow(e); return; }
      if (this.inv) return; // Invasão no meio da wave: vale só no próximo renascimento, nunca mata
      if (e.slots[0] === e.nextPrimary && e.slots[1] === e.nextSecondary && e.slots[2] === e.nextMelee) return;
      if (this.T - (e.pxAt ?? -1e9) < PX_COOLDOWN) { this.toMe(e, ['pxw', Math.ceil(PX_COOLDOWN - (this.T - e.pxAt))]); return; }
      e.pxAt = this.T;
      this.kill(e, null, e.weapon, false); // atacante null: deaths++, ninguém ganha o abate
      e.respawnAt = this.T; e.rsReq = true; // o laço spawna humano quando rsReq e T >= respawnAt, sem os 5 s
      return;
    }
    if (!e.alive) return;
    if (k === 'by') return this.compBuy(e, ev[1]);
    if (k === 'dg') return this.dropPrimary(e);
    if (k === 'wg') return this.grabGround(e, ev[1]);
    if (k === 'db') return this.dropBomb(e);
    if (k === 'tn') return this.humanTac(e, ev[1], ev[2], ev[3]);
    if (this.compMode && (k === 'r' || k === 'cn' || k === 'ry' || k === 'sk' || k === 'ks')) return;
    if (e.down && k !== 'f') return; // caído: só a pistolinha. Loja, porta, poder, granada e troca ficam de fora.
    if (this.emoting(e) && (k === 'f' || k === 'mgs' || k === 'r' || k === 'dk' || k === 'ry' || k === 'cn' || k === 'eg' || k === 'n' || k === 'm' || k === 'sw' || k === 'sd' || k === 'ss' || k === 'sbg' || k === 'tb' || k === 'gf' || k === 'af' || k === 'rl' || k === 'sk' || k === 'tc')) return;
    if ((e.stunUntil > this.T || e.flashUntil > this.T) && this.T - (e.stunAt ?? -9) > 0.3 && (k === 'f' || k === 'r' || k === 'dk' || k === 'ry' || k === 'cn' || k === 'eg' || k === 'n' || k === 'm' || k === 'sw' || k === 'sd' || k === 'ss' || k === 'tb' || k === 'sk' || k === 'tn' || k === 'tc')) { if (k === 'sk') this.toMe(e, ['skn', e.shocks | 0]); else if (k === 'n') this.toMe(e, ev[3] === 'p' ? ['pkb', e.pokeballs | 0] : ['ndn', e.nades | 0]); else if (k === 'tn') this.pushGr(e); return; } // levou choque ou flash: não atira (0,3 s de folga pra rede)
    if (this.spawnShielded(e) && SPAWN_SHIELD_BLOCK.has(k)) { if (k === 'sk') this.toMe(e, ['skn', e.shocks | 0]); else if (k === 'n') this.toMe(e, ev[3] === 'p' ? ['pkb', e.pokeballs | 0] : ['ndn', e.nades | 0]); else if (k === 'tn') this.pushGr(e); e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    if (k === 'rl') { const w = ev[1], W = e.slots.includes(w) ? this.resolvedW(e, w) : null; const full = W && (W.revolver ? drumsFull(e, w) : e.mag[w] >= W.mag); if (W && !full && !W.melee && !W.shield && (this.gfMode || e.reserve[w] > 0)) e.reload = { w, start: this.T, done: 0 }; return; } // Gunfight: reserva infinita, o pente ainda recarrega
    if (k === 'f') { const Wf = WEAPONS[ev[3]]; const hand = Wf && Wf.akimbo ? ev[6] : 0; if (Wf && Wf.akimbo && hand !== 0 && hand !== 1) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; } return this.clockOk(e, ev[4], ev[3], hand) && this.mgOk(e, ev[3], ev[4]) && this.humanFire(e, ev[1], ev[2], ev[3], ev[5], ev[6]); }
    if (k === 'mgs') return this.mgSpin(e, ev[1], ev[2]);
    if (k === 'r') return this.clockOk(e, ev[3], 3) && this.humanRocket(e, ev[1], ev[2]);
    if (k === 'tc') return this.tankShot(e, ev[1], ev[2]);
    if (k === 'dk') return this.clockOk(e, ev[3], DISC_W) && this.humanDisc(e, ev[1], ev[2]);
    if (k === 'ry') return this.clockOk(e, ev[3], RAY) && this.humanRay(e, ev[1], ev[2]);
    if (k === 'cn') return this.clockOk(e, ev[3], CORN_W) && this.humanCorn(e, ev[1], ev[2]);
    if (k === 'eg') return this.clockOk(e, ev[4], EGG_W) && this.humanEgg(e, ev[1], ev[2], ev[3]);
    if (k === 'sk') return this.humanShock(e, ev[1], ev[2]);
    if (k === 'n') return this.humanNade(e, ev[1], ev[2], ev[3]);
    if (k === 'm') return this.humanMelee(e, ev[1], ev[2], ev[3], ev[4], ev[5]);
    if (k === 'tb') return ev[1] === 1 ? (this.T < (e.shieldDashAt || 0) ? undefined : this.humanBash(e, 1, ev[2], ev[3])) : this.clockOk(e, ev[4], TAMPA) && this.humanBash(e, 0, ev[2], ev[3]);
    if (k === 'sw') return this.saberSwing(e, ev);
    if (k === 'sd') return this.saberDash(e, ev);
    if (k === 'ss') return this.saberSpecial(e, ev);
    if (k === 'sbg') return this.saberBlock(e, ev[1]);
    if (k === 'ks') return this.useStreak(e, ev[1], ev[2]);
    if (k === 'ms') return this.missileImpact(e, ev[1]);
    if (k === 'pw' && this.inv) { const o = obj3(ev[2]), d = obj3(ev[3]); if (this.inv.usePower(e, ev[1] | 0, this.eyeOk(e, o) && d && vlen(d) > 0.5 ? { o, d: norm(d) } : null) === 'revive') this.cq(e, 'rev'); return; } // poder da Invasão (slot, olho, direção)
    if (k === 'hp' && this.inv) { this.inv.pickHistoria(e, ev[1]); return; }
    if (k === 'hs' && this.inv) { this.inv.pickPassiva(e, ev[1]); return; }
    if (k === 'qe' && this.inv) { if (ev[1] === 'd') e.eggDanceUntil = this.T + 3.2; else if (ev[1] === 'u') this.inv.eggUse(e, ev[2]); else if (ev[1] === 's') this.inv.eggShock(e); else if (ev[1] === 'arm') this.inv.frenzyArm(e); return; }
    if (k === 'hu') return; // já aplicado antes do anti-cheat, no mesmo pacote da posição
    if (k === 'sv') return this.onSurvival(e, ev);
    if (k === 'gf') return this.gunnerFire(e, ev[1], ev[2]);
    if (k === 'af') return this.ac130Fire(e, ev[1], ev[2]);
  }
  // ---------- killstreaks (servidor autoritativo; regras em shared/killstreaks.js) ----------
  resetStreak(e) { e.ksKills = 0; e.ksBank = { missile: 0, heli: 0, gunner: 0, ac130: 0, nuke: 0 }; e.ksMissile = null; }
  // abate que conta pra sequência (quem matou precisa estar vivo, igual ao cliente)
  streakKill(a) {
    if (!a.ksBank) this.resetStreak(a);
    if (this.inv || this.eloOn()) return; // Invasão tem os poderes dela. Killstreak só sai quando a partida vale Elo.
    a.ksKills++; if (a.ksKills === 3) this.cq(a, 'seq3');
    for (const r of streakRewards(a.ksKills)) if (powerOn(r, this.cfg.powers) && r in a.ksBank) a.ksBank[r]++;
  }
  // F: 'p' = Míssil (abre o laptop; o cliente pilota e manda o impacto em 'ms'), 'h' = Gavião, 'x' = nuke
  useStreak(e, kind, startA) {
    const B = e.ksBank; if (!B || e.bot || this.inv || this.eloOn() || bombFrozen(this.bomb)) return; // partida valendo Elo: sem killstreak. Bomba: nada de streak na preparação.
    const streakId = kind === 'p' ? 'missile' : kind === 'h' ? 'heli' : kind === 'g' ? 'gunner' : kind === 'a' ? 'ac130' : kind === 'x' ? 'nuke' : null;
    if (streakId && !powerOn(streakId, this.cfg.powers)) return;
    if (kind === 'p') {
      const st = obj3(startA); if (!B.missile || e.ksMissile || !st || Math.hypot(st.x - e.pos.x, st.z - e.pos.z) > PREDATOR.back + 2.5) return;
      B.missile--; this.cq(e, 'ks_p'); e.ksMissile = { T0: this.T, start: { x: st.x, y: this.P.groundAt(st.x, st.z, e.pos.y + 4) + PREDATOR.height, z: st.z } };
    } else if (kind === 'h') {
      if (!B.heli) return; B.heli--; this.cq(e, 'ks_h');
      for (const h of this.helis) if (h.owner === e && h.alive && !h.gunner) { h.alive = false; this.events.push(['hx', h.id, 0]); } // um Gavião por dono (como o offline); o Chopper é à parte
      const h = { id: this.projId++, owner: e, alive: true, hp: HELI.hp, ang: Math.random() * Math.PI * 2, orbit: heliOrbit(this.map.size), born: this.T, until: this.T + HELI.life, cool: 0.4 };
      this.helis.push(h); this.events.push(['hl', h.id, e.id, r2(h.ang), r2(h.orbit), r2(h.born), r2(h.until), h.hp]);
    } else if (kind === 'g') { // Chopper da granja: um por dono; o dono mira e atira com 'gf'
      if (!B.gunner || this.helis.some((h) => h.owner === e && h.gunner && h.alive)) return; B.gunner--; this.cq(e, 'ks_g');
      const h = { id: this.projId++, owner: e, gunner: true, alive: true, hp: GUNNER.hp, ang: Math.random() * Math.PI * 2, orbit: heliOrbit(this.map.size) * GUNNER.orbit, height: GUNNER.height, spin: GUNNER.spin, born: this.T, until: this.T + GUNNER.life, cool: 0, last: { mini: -9, sniper: -9 } };
      this.helis.push(h); this.events.push(['hl', h.id, e.id, r2(h.ang), r2(h.orbit), r2(h.born), r2(h.until), h.hp, 1]);
    } else if (kind === 'gx') { // saiu antes do fim: o Chopper vai embora
      for (const h of this.helis) if (h.owner === e && h.gunner && h.alive) { h.alive = false; this.events.push(['hx', h.id, 0]); }
    } else if (kind === 'a') { // Grelha da granja: um avião por dono, fora da lista do Gavião
      if (!B.ac130 || this.gunships.some((h) => h.owner === e && h.alive)) return; B.ac130--; this.cq(e, 'ks_a');
      const h = { id: this.projId++, owner: e, alive: true, hp: AC130.hp, ang: Math.random() * Math.PI * 2, orbit: heliOrbit(this.map.size) * AC130.orbit, height: AC130.height, spin: AC130.spin, born: this.T, until: this.T + AC130.life, last: { espeto: -9, panela: -9, caldeirao: -9 } };
      this.gunships.push(h); this.events.push(['al', h.id, e.id, r2(h.ang), r2(h.orbit), r2(h.born), r2(h.until), h.hp]);
    } else if (kind === 'ax') { // saiu antes do fim: o avião vai embora
      for (const h of this.gunships) if (h.owner === e && h.alive) { h.alive = false; this.events.push(['ae', h.id, 0]); }
    } else if (kind === 'x') { // sem rádio: só arma a contagem; o dono não fica segurando o rádio
      if (!B.nuke || this.nukes.some((n) => n.owner === e)) return; B.nuke--; this.cq(e, 'ks_x');
      const n = { owner: e, at: this.T + NUKE.delay }; this.nukes.push(n); this.events.push(['nk', e.id, r2(n.at)]);
    }
  }
  // impacto do míssil pilotado: precisa ter um míssil no ar e o ponto tem que ser alcançável desde o lançamento
  missileImpact(e, cA) {
    const M = e.ksMissile, c = obj3(cA); if (!M || !c) return;
    const fly = this.T - M.T0 - PREDATOR.laptop, cap = PREDATOR.speed * (PREDATOR.boost || 1), slack = 6 + clamp(e.ping / 1000, 0, 0.5) * cap;
    const [hx, hz] = this.map.size;
    if (fly < -0.4 || fly > PREDATOR.life + 2 || dist(M.start, c) > cap * Math.max(0, fly) + slack || Math.abs(c.x) > hx + 2 || Math.abs(c.z) > hz + 2 || c.y > M.start.y + 1) { e.rejectedShots = (e.rejectedShots || 0) + 1; e.ksMissile = null; return; }
    e.ksMissile = null;
    this.blast(c, e, { radius: PREDATOR.radius, maxDmg: PREDATOR.maxDmg, selfMul: PREDATOR.selfMul, knock: PREDATOR.knock, lift: PREDATOR.lift, wIdx: W_NADE, kind: 'p', ks: 'p' });
  }
  heliAt(h, T = this.T) { return heliPos(h, T); }
  heliR(h) { return h.gunner ? GUNNER.hit : HELI.hit; }
  // tiro do Chopper: sai da barriga do helicóptero do dono; minigun ou sniper (cadência com folga pra rede)
  gunnerFire(e, mode, dA) {
    const h = this.helis.find((x) => x.owner === e && x.gunner && x.alive), M = GUNNER[mode], d0 = obj3(dA);
    if (!h || !M || (mode !== 'mini' && mode !== 'sniper') || !d0) return;
    if (this.T - h.last[mode] < M.rate * 0.5) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    h.last[mode] = this.T;
    const hp = this.heliAt(h), o = { x: hp.x, y: hp.y - 1.6, z: hp.z }, d = norm(d0);
    const wall = this.P.rayWorld(o, d, GUNNER.range), wallD = wall ?? GUNNER.range; let best = null;
    for (const t of this.ents.values()) {
      if (t === e || !t.alive || (!t.bot && !t.connected) || this.friends(t, e)) continue;
      for (const [y, r, head] of HITBOXES) { const tt = raySphere(o, d, center(t, y), r); if (tt > 0 && tt < wallD && (!best || tt < best.tt)) best = { t, tt, head }; }
    }
    const L = best ? best.tt : wallD;
    this.events.push(['gs', h.id, [r2(o.x + d.x * L), r2(o.y + d.y * L), r2(o.z + d.z * L)], mode === 'sniper' ? 1 : 0, best ? 1 : 0]);
    if (best) this.damage(best.t, M.dmg * (best.head ? M.headMul : 1), e, 0, best.head, false, 'g', 0, o);
  }
  // tiro da Grelha: espeto é hitscan; panela e caldeirão estouram no chão ou na parede (alcance 180)
  ac130Fire(e, mode, dA) {
    const h = this.gunships.find((x) => x.owner === e && x.alive), M = AC130[mode], d0 = obj3(dA);
    if (!h || !M || !d0 || (mode !== 'espeto' && mode !== 'panela' && mode !== 'caldeirao')) return;
    if (this.T - h.last[mode] < M.rate * 0.5) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    h.last[mode] = this.T;
    const hp = this.heliAt(h), o = { x: hp.x, y: hp.y - 1.2, z: hp.z }, d = norm(d0), RANGE = 180;
    if (M.radius > 0) {
      const hit = this.P.rayWorld(o, d, RANGE), L = hit == null ? RANGE : hit;
      const c = { x: o.x + d.x * L, y: o.y + d.y * L, z: o.z + d.z * L };
      this.events.push(['as', h.id, arr3(c), mode === 'caldeirao' ? 2 : 1]);
      for (const t of this.ents.values()) {
        if (t === e || !t.alive || (!t.bot && !t.connected) || this.friends(t, e)) continue;
        const dd = dist(c, center(t, 1));
        if (dd < M.radius) this.damage(t, M.dmg * (1 - dd / M.radius), e, 0, false, false, 'a', 0, c);
      }
      return;
    }
    const wall = this.P.rayWorld(o, d, RANGE), wallD = wall ?? RANGE; let best = null;
    for (const t of this.ents.values()) {
      if (t === e || !t.alive || (!t.bot && !t.connected) || this.friends(t, e)) continue;
      for (const [y, r] of HITBOXES) { const tt = raySphere(o, d, center(t, y), r); if (tt > 0 && tt < wallD && (!best || tt < best.tt)) best = { t, tt }; }
    }
    const L = best ? best.tt : wallD;
    this.events.push(['as', h.id, [r2(o.x + d.x * L), r2(o.y + d.y * L), r2(o.z + d.z * L)], 0]);
    if (best) this.damage(best.t, M.dmg, e, 0, false, false, 'a', 0, o);
  }
  hurtHeli(h, amount, by) {
    if (!h.alive || !(amount > 0)) return;
    const gun = this.gunships.includes(h);
    h.hp = Math.max(0, h.hp - amount); this.events.push([gun ? 'ah' : 'hh', h.id, Math.round(h.hp)]);
    if (h.hp <= 0) { h.alive = false; this.events.push([gun ? 'ae' : 'hx', h.id, 1, by ? by.id : 0]); }
  }
  // inimigo do dono do Gavião (pode atirar nele / ele atira em você)
  heliFoe(h, e) { return e && e !== h.owner && !this.friends(e, h.owner); }
  stepHelis(dt) {
    for (const h of this.helis) {
      if (!h.alive) continue;
      if (this.T >= h.until) { h.alive = false; this.events.push(['hx', h.id, 0]); continue; }
      if (h.gunner) continue; // o Chopper não atira sozinho: quem atira é o dono ('gf')
      h.cool -= dt; if (h.cool > 0) continue;
      const hp = this.heliAt(h); let best = null, bd = 1e9;
      for (const e of this.ents.values()) {
        if (!e.alive || (!e.bot && !e.connected) || !this.heliFoe(h, e)) continue;
        const d = dist(hp, e.pos); if (d < bd && this.P.losClear(hp, center(e, 1.1))) { best = e; bd = d; }
      }
      if (!best) continue;
      h.cool = HELI.rate;
      const to = center(best, 1.0), miss = Math.random() < HELI.miss; // erra de vez em quando: o tiro passa do lado
      if (miss) { const a = Math.random() * Math.PI * 2, r = rand(0.9, 1.6); to.x += Math.cos(a) * r; to.z += Math.sin(a) * r; to.y += rand(-0.6, 0.3); }
      this.events.push(['hs', h.id, arr3(to)]);
      if (!miss) this.damage(best, HELI.dmg, h.owner, 0, false, false, 'h', 0, hp);
    }
    this.helis = this.helis.filter((h) => h.alive);
  }
  stepGunships() {
    for (const h of this.gunships) {
      if (!h.alive) continue;
      if (this.T >= h.until) { h.alive = false; this.events.push(['ae', h.id, 0]); }
    }
    this.gunships = this.gunships.filter((h) => h.alive);
  }
  stepNukes() {
    if (!this.inv) for (const n of this.nukes.filter((x) => this.T >= x.at)) {
      this.nukes = this.nukes.filter((x) => x !== n);
      const o = n.owner; if (!this.ents.has(o.id)) continue; // dono saiu de vez: cancela
      this.events.push(['nb', o.id]); // morrer depois de chamar não cancela
      for (const t of [...this.ents.values()]) if (t !== o && t.alive && (t.bot || t.connected) && !this.friends(t, o)) this.kill(t, o, W_NADE, false, false, 'x');
      if (this.teamMode && (o.team === 0 || o.team === 1)) this.forcedWinTeam = o.team;
      else if (!this.teamMode) this.nukeWinner = o.id;
      this.pendingEnd = true; // o tick manda os abates e o endMatch fecha a partida
      break;
    }
    // Offline: em updateRewards (main.js), quando a contagem chega a zero, chamar endGame()
    // com o time do player — teamMode: esse time vence; mata-mata: o player é o vencedor.
    // Não cancelar se ele morreu depois de chamar. Invasão não tem nuke.
    // O cliente ainda não faz isso; ligar no main.js depois, sem mudar o ciclo de 15.
  }
  // Minigun (código no chat): no lugar da primária até morrer; o spawn remonta os slots com e.primary
  giveMinigun(e) { if (this.armsMode) return; e.slots[0] = MINIGUN; e.mag[MINIGUN] = WEAPONS[MINIGUN].mag; e.reserve[MINIGUN] = WEAPONS[MINIGUN].reserve; e.weapon = MINIGUN; e.reload = null; e.mg = null; this.toMe(e, ['mgn', 1]); }
  // Treino: troca de arma na hora (teclas B/N/M), com pente cheio
  equipNow(e) {
    if (this.survival) return; // Survival ignora o arsenal: a arma se compra na partida
    const prev = e.slots[0];
    e.primary = e.nextPrimary; e.secondary = e.nextSecondary ?? PISTOL; e.melee = e.nextMelee ?? KNIFE; const old = e.slots.slice(); e.slots = [e.primary, e.secondary, e.melee];
    e.kit = copyKit(e.nextKit);
    for (const w of e.slots) {
      const cap = this.resolvedW(e, w).mag;
      if (!old.includes(w)) { e.mag[w] = cap; e.reserve[w] = WEAPONS[w].reserve; if (WEAPONS[w].akimbo) setDrum(e, w, WEAPONS[w].mag); if (w === EGG_W) e.eggAt = this.T; }
      else e.mag[w] = Math.min(e.mag[w] | 0, cap);
    }
    if (isShieldW(e.slots[0]) && e.slots[0] !== prev) resetShield(e);
    if (!e.slots.includes(e.weapon) || (isShieldW(e.weapon) && e.shieldBroken)) e.weapon = e.shieldBroken && isShieldW(e.primary) ? e.secondary : e.primary; e.reload = null;
  }
  // Tampa levou dano. Um evento 'td' por vez: [id, hp, quebrada, dano segurado na partida].
  payShield(e, shield, blocked) {
    if (!e || (!(shield > 0) && !(blocked > 0))) return;
    if (blocked > 0) noteBlocked(e, blocked);
    if (shield > 0) {
      const r = hurtShield(e, shield);
      if (r.broke && isShieldW(e.weapon)) { e.weapon = e.slots[1] ?? PISTOL; e.reload = null; }
    }
    this.events.push(['td', e.id, Math.round(e.shieldHp || 0), e.shieldBroken ? 1 : 0, Math.round(e.shieldBlocked || 0)]);
  }
  // Vida nova (nascimento, rodada, "jogar de novo"): o relógio do tiro não pode ficar no futuro.
  resetCombatClock(e) {
    if (!e) return;
    e.lastShot = WEAPONS.map(() => -9); e.lastShotL = WEAPONS.map(() => -9); e.lastCt = []; e.lastCtL = []; e.maxOff = undefined; e.aheadOff = null;
    e.lastMeleeCt = undefined; e.lastMeleeT = undefined; e.lastMeleeRate = 0; e.lastKnock = -9; e.mg = null; e.shotBud = [];
  }
  // performance.now() do cliente. Maior carimbo já aceito, pra perceber quando a aba recomeçou do zero.
  clientStamp(e) {
    let last = -Infinity;
    const take = (t) => { if (Number.isFinite(t) && t > -1e8 && t > last) last = t; };
    for (const t of e.lastCt || []) take(t);
    for (const t of e.lastCtL || []) take(t);
    take(e.lastMeleeCt);
    if (e.mg) take(e.mg.at);
    return last;
  }
  // Refresh, aba anônima (mesma conta) ou o Safari devolvendo performance.now() pra trás: o carimbo velho
  // ficava na entidade e rejeitava todo tiro até o relógio novo alcançar o antigo. Não é speed hack.
  rebaseIfRestart(e, ct) {
    if (!Number.isFinite(ct) || !(ct < this.clientStamp(e) - 1)) return false;
    e.lastCt = []; e.lastCtL = []; e.lastMeleeCt = undefined; e.maxOff = undefined; e.aheadOff = null;
    if (e.mg) { e.mg.at = -1e9; e.mg.lastCt = -9; e.mg.hotUntil = -1e9; }
    return true;
  }
  // (tServidor - tCliente) não pode cair mais que 0,75 s abaixo do máximo visto (speed hack).
  // Um salto único que depois fica parado (Safari com a aba pesada) reancora; relógio que continua
  // correndo na frente não reancora e segue recusado.
  noteOff(e, ct) {
    if (!Number.isFinite(ct)) return false;
    const off = this.now() - ct, max = e.maxOff;
    if (max == null || !Number.isFinite(max) || off >= max - 0.75) {
      e.maxOff = max == null || !Number.isFinite(max) ? off : Math.max(max, off);
      e.aheadOff = null;
      return true;
    }
    if (e.aheadOff == null || off < e.aheadOff - 0.01) { e.aheadOff = off; e.aheadSince = this.now(); return false; }
    if (this.now() - (e.aheadSince || 0) < 1) return false;
    e.maxOff = off; e.aheadOff = null; return true;
  }
  // cadência: usa o relógio do cliente (tiros chegam agrupados pela rede), mas o relógio do cliente não pode
  // andar mais rápido que o do servidor (speed hack): (tServidor - tCliente) não pode cair mais que 0,75 s abaixo do máximo visto
  clockOk(e, ct, w, hand = 0) {
    if (!Number.isFinite(ct) || !WEAPONS[w]) return false;
    this.rebaseIfRestart(e, ct);
    if (!this.noteOff(e, ct)) { e.rejectedShots = (e.rejectedShots || 0) + 1; return false; }
    const left = !!(WEAPONS[w].akimbo && hand === 1);
    const bag = left ? (e.lastCtL || (e.lastCtL = [])) : e.lastCt;
    const rate = this.survival ? this.resolvedW(e, w).rate : WEAPONS[w].rate;
    const last = bag[w] ?? -Infinity; if (ct - last < rate * 0.9) { e.rejectedShots = (e.rejectedShots || 0) + 1; return false; }
    bag[w] = ct; return true;
  }
  // Minigun: embalo e calor modelados no relógio do cliente (o mesmo de clockOk), com folga pra rede
  mgLevel(e, ct) { const m = e.mg, S = WEAPONS[MINIGUN].spin; if (!m) return 0; const d = Math.max(0, ct - m.at); return clamp(m.v + (m.on ? d / S.up : -d / S.down), 0, 1); }
  mgSpin(e, on, ct) {
    if (!Number.isFinite(ct) || e.weapon !== MINIGUN || !e.slots.includes(MINIGUN)) return;
    this.rebaseIfRestart(e, ct);
    const m = e.mg || (e.mg = { v: 0, on: false, at: -1e9, onT: -9, fresh: false, heat: 0, lastCt: -9, hotUntil: -1e9 });
    if (ct < m.at) return; // fora de ordem
    if (!this.noteOff(e, ct)) return; // relógio adiantado (speed hack)
    m.v = this.mgLevel(e, ct); m.fresh = !!on && m.v < 0.2; m.on = !!on; m.at = ct; if (on) m.onT = this.T;
    this.events.push(['mgs', e.id, on ? 1 : 0]);
  }
  mgOk(e, w, ct) {
    const W = WEAPONS[w], S = W && W.spin; if (!S) return true; const m = e.mg;
    // embalado (80%: folga), fora da trava de calor e, se embalou do zero, pelo menos meia subida no relógio do servidor (anti "mgs" antedatado)
    if (!m || this.mgLevel(e, ct) < 0.8 || ct < m.hotUntil || (m.fresh && this.T - m.onT < S.up * 0.5)) { e.rejectedShots = (e.rejectedShots || 0) + 1; return false; }
    m.heat = Math.max(0, m.heat - Math.max(0, ct - m.lastCt - W.rate) * S.cool) + S.heat * 0.8; m.lastCt = ct; // servidor sempre um pouco mais frio que o cliente
    if (m.heat >= 1) { m.heat = 1; m.hotUntil = ct + 0.85 / S.cool; }
    return true;
  }
  eyeOk(e, o) { if (!o) return false; const y = (e.tank || e.big) ? cheatEye(e) : EYE * stanceScale(e.crouch); return dist(o, { x: e.pos.x, y: e.pos.y + y, z: e.pos.z }) < 2.6; }
  tankShot(e, oA, dA) {
    if (!e.tank || e.down) return;
    const o = obj3(oA), d = obj3(dA);
    if (!this.eyeOk(e, o) || !d || vlen(d) < 0.5) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    if (this.T - (e.tankAt || -9) < TANK.cannon.rate * 0.8) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    e.tankAt = this.T; e.invulnUntil = Math.min(e.invulnUntil, this.T);
    this.launchRocket(e, o, norm(d), true);
  }
  // recarga do lado do servidor (mesma temporização do cliente, com 20% de folga pra rede)
  progressReload(e) {
    const R = e.reload; if (!R) return; const w = this.resolvedW(e, R.w), el = this.T - R.start, i = R.w;
    const inf = !!this.gfMode; // reserva não acaba; o pente e o tempo de recarga continuam
    if (w.shellReload) {
      const shells = el >= (w.reloadStart + w.reload) * 0.8 ? Math.floor((el - w.reloadStart * 0.8) / (w.reload * 0.8)) : 0;
      while (R.done < shells && e.mag[i] < w.mag && (inf || e.reserve[i] > 0)) { e.mag[i]++; if (!inf) e.reserve[i]--; R.done++; }
      if (e.mag[i] >= w.mag || (!inf && e.reserve[i] <= 0)) e.reload = null;
    } else if (el >= w.reload * 0.8) { refillDrums(e, i, inf); e.reload = null; if (i === EGG_W) e.eggAt = R.start + w.reload * 0.8; } // ovo na mão: a puxada conta daqui
  }
  canShoot(e, w, hand = 0) {
    if (e.soul) return false;
    if (e.down) {
      const P = WEAPONS[DOWN.pistol];
      if ((w | 0) !== DOWN.pistol || !P) return false;
      if (this.T - (e.downShot || -9) < P.rate * 0.35) return false;
      if ((e.downMag | 0) <= 0) return false;
      e.downMag--; e.downShot = this.T; e.invulnUntil = Math.min(e.invulnUntil || 0, this.T);
      return true;
    }
    const W = WEAPONS[w]; if (!W || !e.slots.includes(w) || (e.slotOn && e.slotOn[e.slots.indexOf(w)] === 0)) return false;
    if (this.survival && e.papUntil > this.T && e.papGun === w) return false; // a Papada ainda está com a arma
    const rate = this.survival ? this.resolvedW(e, w).rate : W.rate;
    const h = W.akimbo && hand === 1 ? 1 : 0;
    const bag = h === 1 ? (e.lastShotL || (e.lastShotL = WEAPONS.map(() => -9))) : e.lastShot;
    let bud = 0; if (W.spin) { bud = Math.min(6, (e.shotBud?.[w] ?? 6) + (this.T - e.lastShot[w]) / (W.rate * 0.9)); if (bud < 1) return false; } // minigun: até 6 tiros de folga, recarrega na cadência
    else if (this.T - (bag[w] ?? -9) < rate * 0.35) return false; // folga pra rede; a cadência real é checada em clockOk
    this.progressReload(e);
    if (rounds(e, w, h) <= 0) return false;
    if (e.reload && W.shellReload) e.reload = null; // atirar interrompe a recarga do Calibre 12
    else if (e.reload) return false;
    if (W.spin) (e.shotBud ||= [])[w] = bud - 1;
    spendRound(e, w, h); bag[w] = this.T; e.invulnUntil = Math.min(e.invulnUntil, this.T); e.weapon = w; return true;
  }
  humanFire(e, oA, dirs, w, rt, pull) {
    if (WEAPONS[w] && WEAPONS[w].egg) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; } // estilingue não é hitscan: só 'eg'
    const o = obj3(oA); if (!this.eyeOk(e, o) || !Number.isInteger(w) || !WEAPONS[w] || WEAPONS[w].rocket || WEAPONS[w].egg || WEAPONS[w].corn || WEAPONS[w].disc || WEAPONS[w].ray || !Array.isArray(dirs)) return; // projéteis têm evento próprio
    const hand = WEAPONS[w].akimbo && pull === 1 ? 1 : 0;
    const ds = dirs.slice(0, Math.max(1, WEAPONS[w].pellets)).map(obj3).filter(d => d && vlen(d) > 0).map(norm);
    if (!ds.length || !this.canShoot(e, w, hand)) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    // compensação de lag: o cliente manda o tempo de servidor do que estava desenhando (rt); senão estima RTT + 100 ms de interpolação
    const rewind = Number.isFinite(rt) ? clamp(rt, this.T - 0.4, this.T) : this.T - clamp(e.ping / 1000 + 0.1, 0, 0.4);
    const mul = WEAPONS[w].key === 'arco' ? clamp(Number(pull) || 1, 0.35, 1.3) : 1;
    this.hitscan(e, o, ds, w, rewind, mul);
  }
  humanRocket(e, oA, dA) {
    const o = obj3(oA), d = obj3(dA); if (!this.eyeOk(e, o) || !d || !this.canShoot(e, 3)) return;
    this.launchRocket(e, o, norm(d));
  }
  // Faca (servidor autoritativo): precisa estar com a faca na mão, olho perto do olho que o servidor conhece,
  // cadência pelo relógio do cliente (mesma checagem anti speed-hack dos tiros) + piso pelo relógio do servidor,
  // alcance/cone/pelas costas calculados aqui (shared/melee.js) contra posições e yaw voltados no tempo (lag comp).
  humanMelee(e, kindIdx, oA, dA, ct, rt) {
    if (e.soul) { e.rejectedMelee = (e.rejectedMelee || 0) + 1; return; }
    const kind = MELEE_KINDS[kindIdx], o = obj3(oA), d0 = obj3(dA);
    if (!kind || !o || !d0 || vlen(d0) < 0.5 || !isKnife(e.weapon) || !e.slots.includes(e.weapon) || dist(o, center(e, EYE)) > 1.3 || !Number.isFinite(ct)) { e.rejectedMelee = (e.rejectedMelee || 0) + 1; return; }
    this.rebaseIfRestart(e, ct);
    const lastRate = e.lastMeleeRate || 0, lastCt = e.lastMeleeCt;
    if (!this.noteOff(e, ct) || (Number.isFinite(lastCt) && ct - lastCt < lastRate * 0.9) || this.T - (e.lastMeleeT ?? -9) < lastRate * 0.35) { e.rejectedMelee = (e.rejectedMelee || 0) + 1; return; }
    e.lastMeleeCt = ct; e.lastMeleeT = this.T; e.lastMeleeRate = MELEE[kind].rate; e.invulnUntil = Math.min(e.invulnUntil, this.T);
    const rewind = Number.isFinite(rt) ? clamp(rt, this.T - 0.4, this.T) : this.T - clamp(e.ping / 1000 + 0.1, 0, 0.4);
    this.melee(e, kind, o, norm(d0), rewind);
  }
  melee(e, kind, o, d, rewindT = this.T) {
    const targets = [...this.ents.values()].filter((t) => t !== e && t.alive && (t.bot || t.connected) && !this.friends(t, e))
      .map((t) => ({ e: t, p: rewindT < this.T ? this.posAt(t, rewindT) : t.pos, yaw: rewindT < this.T ? this.yawAt(t, rewindT) : t.yaw, crouch: this.crouchAt(t, rewindT) }));
    const h = meleeHit(o, d, kind, targets, (a, b) => this.P.losClear(a, b));
    this.events.push(['ml', e.id, MELEE_KINDS.indexOf(kind), h ? 1 : 0]);
    if (h) {
      const met = meleeOnShield(h.e, h.e.yaw, o, h.dmg, kind);
      this.payShield(h.e, met.shield, met.blocked);
      if (met.dmg > 0) this.damage(h.e, met.dmg, e, e.weapon, false, h.back);
    }
    return h;
  }
  humanNade(e, oA, vA, kind) {
    if (e.soul || this.armsMode) return;
    const o = obj3(oA), v = obj3(vA); if (!this.eyeOk(e, o) || !v || vlen(v) > 34) return;
    if (kind === 'p') { if (!(e.pokeballs > 0)) return; e.pokeballs--; this.toMe(e, ['pkb', e.pokeballs]); this.throwNade(e, o, v, true); return; } // Pokébola
    if (e.nades <= 0) return;
    e.nades--; e.lastNadeT = this.T; this.throwNade(e, o, v);
  }
  humanTac(e, kind, oA, vA) {
    if (!this.compMode || (kind !== 'smoke' && kind !== 'flash')) return;
    const key = kind === 'smoke' ? 'smokeNades' : 'flashNades';
    const o = obj3(oA), v = obj3(vA);
    const cap = kind === 'smoke' ? 24 : 28;
    if (!(e[key] > 0) || !this.eyeOk(e, o) || !v || vlen(v) > cap) { this.pushGr(e); return; }
    e[key]--;
    const tac = { id: this.projId++, owner: e, kind, pos: { ...o }, vel: { ...v }, until: this.T + (kind === 'smoke' ? COMP.SMOKE_FUSE : COMP.FLASH_FUSE) };
    this.tacs.push(tac);
    this.events.push(['tn', tac.id, e.id, kind, arr3(o), arr3(v)]);
    this.pushGr(e);
  }
  stepTacs(dt) {
    for (let i = this.tacs.length - 1; i >= 0; i--) {
      const t = this.tacs[i];
      this.P.advanceNade(t, dt);
      if (this.T < t.until) continue;
      this.tacs.splice(i, 1);
      if (t.kind === 'flash') {
        const hit = [];
        for (const who of this.live()) {
          if (!who.alive) continue;
          const eye = center(who, 1.5);
          if (!this.P.losClear(eye, t.pos)) continue;
          const dx = t.pos.x - eye.x, dy = t.pos.y - eye.y, dz = t.pos.z - eye.z;
          const dist = Math.hypot(dx, dy, dz) || 1;
          const fwd = { x: Math.sin(who.yaw), y: Math.sin(who.pitch || 0), z: Math.cos(who.yaw) };
          const fl = Math.hypot(fwd.x, fwd.y, fwd.z) || 1;
          const sec = flashSeconds(dist, (fwd.x * dx + fwd.y * dy + fwd.z * dz) / (fl * dist));
          if (sec <= 0) continue;
          who.flashUntil = Math.max(who.flashUntil || 0, this.T + sec);
          if (!(who.stunUntil > this.T)) who.stunAt = this.T;
          who.stunUntil = Math.max(who.stunUntil || 0, this.T + sec);
          if (who.bot) { who.target = null; who.aim = 0; }
          hit.push([who.id, sec]);
        }
        this.events.push(['tx', t.id, 'flash', arr3(t.pos), hit]);
      } else this.events.push(['tx', t.id, 'smoke', arr3(t.pos)]);
    }
  }
  // Pau de choque (tecla 5): servidor confere carga/poder/origem, simula a estaca (shared/shock.js), dá dano que não mata e atordoa
  humanShock(e, oA, vA) {
    const o = obj3(oA), v = obj3(vA); if (!powerOn('stun', this.cfg.powers) || !(e.shocks > 0) || !this.eyeOk(e, o) || !v || vlen(v) > SHOCK.speed + 9) { this.toMe(e, ['skn', e.shocks | 0]); return; }
    e.shocks--; e.lastShockT = this.T; this.toMe(e, ['skn', e.shocks]);
    const s = { id: this.projId++, owner: e, pos: { ...o }, vel: { ...v }, t: 0, stuck: false };
    this.shocks.push(s); this.events.push(['sk', s.id, e.id, arr3(o), arr3(v)]);
  }
  stepShocks(dt) {
    for (let i = this.shocks.length - 1; i >= 0; i--) {
      const s = this.shocks[i];
      if (!s.stuck) { const hit = stepShock(this.P, s, dt); if (hit) { s.until = this.T + SHOCK.life; s.nextPulse = this.T; this.events.push(['sx', s.id, arr3(hit.pos), arr3(hit.n)]); } else if (s.dead) { this.shocks.splice(i, 1); this.events.push(['se', s.id]); } continue; }
      if (this.T >= s.until) { this.shocks.splice(i, 1); this.events.push(['se', s.id]); continue; }
      if (this.T < s.nextPulse) continue; s.nextPulse += SHOCK.tick;
      const v = shockReach(s, this.live(), this.T, (a, b) => this.friends(a, b), (a, b) => this.P.losClear(a, b), center);
      for (const t of v) { if (t !== s.owner && !(s.hitIds || (s.hitIds = new Set())).has(t.id)) { s.hitIds.add(t.id); this.cq(s.owner, 'shock'); } this.shockNow = true; if (!(t.stunUntil > this.T)) t.stunAt = this.T; t.stunUntil = Math.max(t.stunUntil || 0, this.T + shockStun(t)); const d = shockDmg(t.hp); if (d > 0) this.damage(t, d, s.owner, W_NADE, false, false, null, 0, shockTop(s)); this.shockNow = false; if (t.bot) { t.target = null; t.aim = 0; } } // damage() faz o bot mirar em quem bateu: zera depois
      this.events.push(['sz', s.id, v.map((t) => t.id), r2(SHOCK.stun)]);
    }
  }
  // Pokébola abriu: engole todo inimigo no raio com linha livre (morre na hora, sem bacon); 'pke' leva quem foi engolido pro efeito
  pokeOpen(n) {
    const eaten = [], c = { x: n.pos.x, y: n.pos.y + 0.3, z: n.pos.z };
    for (const t of this.ents.values()) {
      if (t === n.owner || !t.alive || (!t.bot && !t.connected) || this.friends(t, n.owner)) continue;
      if (dist(center(t, 1), c) > POKE.radius || !this.P.losClear(c, center(t, 1))) continue;
      if (this.T < t.invulnUntil) continue;
      eaten.push(t);
    }
    for (const t of eaten) this.damage(t, 9999, n.owner, W_NADE, false, false, 'pk');
    this.events.push(['pke', n.id, arr3(n.pos), eaten.map((t) => t.id)]);
  }
  humanBash(e, kind, oA, dA) {
    const spec = kind === 1 ? SHIELD.charge : SHIELD.bash;
    const o = obj3(oA), d0 = obj3(dA);
    if (!shieldRaised(e) || !this.eyeOk(e, o) || !d0 || vlen(d0) < 0.5) return;
    if (kind === 1) { e.shieldDashAt = this.T + SHIELD.charge.cd; e.lastKnock = this.T; e.shieldDashUntil = this.T + SHIELD.charge.time; }
    const d = norm(d0);
    const targets = [...this.ents.values()].filter((t) => t !== e && t.alive && (t.bot || t.connected) && !this.friends(t, e))
      .map((t) => ({ e: t, p: t.pos, yaw: t.yaw, crouch: t.crouch }));
    const h = shieldBashHit(o, d, spec, targets, (a, b) => this.P.losClear(a, b));
    this.events.push(['tb', e.id, kind === 1 ? 1 : 0, h ? 1 : 0]);
    if (!h) return;
    this.damage(h.e, spec.dmg, e, TAMPA, false);
    h.e.lastKnock = this.T;
    const v = { x: h.dir.x * spec.push, y: spec.lift, z: h.dir.z * spec.push };
    if (h.e.bot) { h.e.vel.x += v.x; h.e.vel.z += v.z; h.e.vel.y = Math.max(h.e.vel.y, v.y); h.e.onGround = false; }
    else this.toMe(h.e, ['kn', arr3(v)]);
  }
  // ---------- sabres (shared/saber.js). O servidor é quem aplica dano, alcance, combo, cooldown e o bloqueio. ----------
  saberSwing(e, ev) {
    const prof = saberProfile(WEAPONS[e.weapon]);
    if (e.soul || !e.alive || !prof) return;
    const o = obj3(ev[1]), dir = obj3(ev[2]);
    if (!this.eyeOk(e, o) || !dir) return;
    const st = ensureSaber(e);
    const sw0 = peekSwing(st, this.T, prof, 0.08);
    if (!sw0) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    if (!this.clockOk(e, ev[3], e.weapon)) return;
    const sw = applySwing(st, this.T, sw0);
    const fl = Math.hypot(dir.x, dir.z) || 1;
    this.saberArc(e, o, { x: dir.x / fl, z: dir.z / fl }, sw.dmg, sw.reach, sw.arc);
    this.events.push(['swg', e.id, sw.idx, e.weapon]);
  }
  saberDash(e, ev) {
    const prof = saberProfile(WEAPONS[e.weapon]);
    if (!e.alive || !prof || this.emoting(e) || e.stunUntil > this.T) return false;
    const st = ensureSaber(e);
    if (this.T + 0.05 < st.dashReady) return false;
    const dx = Number(ev[1]), dz = Number(ev[2]);
    if (!Number.isFinite(dx) || !Number.isFinite(dz)) return false;
    const res = tryDash(st, this.T, prof, { x: dx, z: dz });
    if (!res) return false;
    this.events.push(['sdp', e.id, r2(res.dx), r2(res.dz), r2(res.dur)]);
    return true;
  }
  saberSpecial(e, ev) {
    const prof = saberProfile(WEAPONS[e.weapon]);
    if (!e.alive || !prof) return;
    const st = ensureSaber(e);
    const res = trySpecial(st, this.T, prof);
    if (!res) return;
    if (res.kind === 'spin') { this.events.push(['ssp', e.id, r2(res.dur)]); return; }
    const d = obj3(ev[1]);
    const o = center(e, EYE);
    if (!d) { catchBlade(st); st.specialReady = this.T; return; }
    this.launchBlade(e, o, norm(d), res);
  }
  saberBlock(e, on) {
    if (!e.alive || !isSaber(e.weapon)) return;
    const st = ensureSaber(e);
    const want = !!on && this.T >= st.lockUntil && st.stam > 0;
    if (want === st.wantBlock && want === st.blocking) return;
    st.wantBlock = want;
    if (want && !st.blocking) { st.blocking = true; st.blockAt = this.T; }
    if (!want) st.blocking = false;
    this.events.push(['sbb', e.id, want ? 1 : 0]);
  }
  saberArc(e, o, forward, dmg, reach, arc) {
    const targets = [];
    for (const t of this.ents.values()) {
      if (t === e || !t.alive || (!t.bot && !t.connected) || this.friends(t, e)) continue;
      if (!this.P.losClear(o, center(t, 1))) continue;
      targets.push({ e: t, x: t.pos.x, z: t.pos.z });
    }
    const hits = targetsInArc(o, forward, reach, arc, targets);
    for (const h of hits) {
      const met = meleeOnShield(h.e, h.e.yaw, e.pos, dmg, 'saber');
      this.payShield(h.e, met.shield, met.blocked);
      if (met.dmg > 0) this.damage(h.e, met.dmg, e, e.weapon, false);
    }
    return hits;
  }
  saberRadius(e, dmg, radius) {
    const o = center(e, 1);
    let n = 0;
    for (const t of this.ents.values()) {
      if (t === e || !t.alive || (!t.bot && !t.connected) || this.friends(t, e)) continue;
      if (Math.abs(t.pos.y - e.pos.y) > 1.7) continue;
      if (Math.hypot(t.pos.x - e.pos.x, t.pos.z - e.pos.z) > radius) continue;
      if (!this.P.losClear(o, center(t, 1))) continue;
      const met = meleeOnShield(t, t.yaw, e.pos, dmg, 'saber');
      this.payShield(t, met.shield, met.blocked);
      if (!(met.dmg > 0)) continue;
      this.damage(t, met.dmg, e, e.weapon, false); n++;
    }
    if (n) this.events.push(['spr', e.id, 3, arr3(o)]);
    return n;
  }
  launchBlade(e, o, d, spec) {
    const id = this.projId++;
    const b = { id, owner: e, pos: { x: o.x + d.x * 0.55, y: o.y - 0.1, z: o.z + d.z * 0.55 }, dir: { x: d.x, y: 0, z: d.z }, phase: 'out', traveled: 0, t: 0, hit: new Set(), backHit: new Set(), spec };
    this.blades.push(b);
    this.events.push(['sbl', id, e.id, arr3(b.pos), arr3(b.dir)]);
  }
  stepSabers(dt) {
    for (const e of this.ents.values()) {
      if (!e.alive || !isSaber(e.weapon)) { if (e.saber) { e.saber.blocking = false; e.saber.wantBlock = false; } continue; }
      const st = ensureSaber(e), prof = saberProfile(WEAPONS[e.weapon]);
      const was = st.blocking;
      stepStamina(st, this.T, dt, !!st.wantBlock);
      if (st.blocking !== was) this.events.push(['sbb', e.id, st.blocking ? 1 : 0]);
      if (!st.dashStruck && this.T >= st.dashStrikeAt) {
        st.dashStruck = true;
        const D = prof.dash;
        this.saberArc(e, center(e, EYE), st.dashDir, D.dmg, D.reach, D.arc);
        this.events.push(['swg', e.id, 3, e.weapon]);
      }
      const tick = spinDue(st, this.T, prof);
      if (tick) this.saberRadius(e, tick.dmg, tick.radius);
    }
    this.stepBlades(dt);
  }
  stepBlades(dt) {
    for (let i = this.blades.length - 1; i >= 0; i--) {
      const b = this.blades[i], spec = b.spec || SABER_KIT.single.throw, owner = b.owner;
      b.t += dt;
      if (!owner || b.t > spec.life + 0.2) { this.endBlade(i, b, false); continue; }
      if (b.phase === 'back') {
        const eye = center(owner, 1.2);
        const dx = eye.x - b.pos.x, dy = eye.y - b.pos.y, dz = eye.z - b.pos.z, L = Math.hypot(dx, dy, dz) || 1;
        b.dir = { x: dx / L, y: dy / L, z: dz / L };
        if (L < 0.85) { this.endBlade(i, b, true); continue; }
      }
      const step = spec.speed * (b.phase === 'back' ? 1.15 : 1) * dt;
      const wall = this.P.rayWorld(b.pos, b.dir, step + 0.05);
      let hit = null;
      for (const t of this.ents.values()) {
        if (t === owner || !t.alive || (!t.bot && !t.connected) || this.friends(t, owner)) continue;
        const bag = b.phase === 'back' ? b.backHit : b.hit;
        if (bag.has(t.id)) continue;
        for (const [y, r] of HITBOXES) {
          const tt = raySphere(b.pos, b.dir, center(t, y), r + spec.radius);
          if (tt > 0 && tt <= step + 0.05 && (wall === null || tt < wall) && (!hit || tt < hit.tt)) hit = { t, tt };
        }
      }
      if (hit) {
        (b.phase === 'back' ? b.backHit : b.hit).add(hit.t.id);
        this.events.push(['spr', owner.id, 1, arr3({ x: b.pos.x + b.dir.x * hit.tt, y: b.pos.y + b.dir.y * hit.tt, z: b.pos.z + b.dir.z * hit.tt })]);
        this.damage(hit.t, b.phase === 'back' ? spec.backDmg : spec.outDmg, owner, SABER, false);
      }
      if (wall !== null && b.phase === 'out') { b.phase = 'back'; b.dir = { x: -b.dir.x, y: 0.05, z: -b.dir.z }; this.events.push(['sbr', b.id, arr3(b.pos)]); continue; }
      b.pos.x += b.dir.x * step; b.pos.y += b.dir.y * step; b.pos.z += b.dir.z * step;
      if (b.phase === 'out') { b.traveled += step; if (b.traveled >= spec.range) { b.phase = 'back'; this.events.push(['sbr', b.id, arr3(b.pos)]); } }
    }
  }
  endBlade(i, b, caught) {
    this.blades.splice(i, 1);
    if (b.owner && b.owner.saber) catchBlade(b.owner.saber);
    this.events.push(['sbx', b.id, caught ? 1 : 0, arr3(b.pos)]);
  }
  // Projétil cruzou a lâmina de quem está bloqueando. Parry perfeito devolve; segurar só desvia.
  deflectProjectile(kind, proj, dt) {
    if (!proj || (proj.guardSkip && this.T < proj.guardSkip)) return false;
    const pos = proj.pos;
    const vel = proj.vel;
    const dir = vel ? norm(vel) : proj.dir;
    if (!dir) return false;
    const speed = vel ? Math.max(0.01, vlen(vel)) : (kind === 'rocket' ? WEAPONS[3].rocket.speed : kind === 'disc' ? DISC.speed : kind === 'corn' ? CORN.speed : 16);
    const to = { x: pos.x + dir.x * speed * dt, y: pos.y + (dir.y || 0) * speed * dt, z: pos.z + dir.z * speed * dt };
    for (const e of this.ents.values()) {
      if (!e.alive || e === proj.owner || (proj.guardId === e.id && this.T < (proj.guardSkip || 0))) continue;
      const saberOn = isSaber(e.weapon);
      const touch = bladeTouch(e.pos, e.yaw, 'model', pos, to, dir, this.T, saberOn ? ensureSaber(e) : null, saberOn);
      if (!touch) continue;
      payProjectile(e.saber, this.T, touch.perfect);
      const nd = touch.dir;
      if (vel) proj.vel = { x: nd.x * speed, y: nd.y * speed, z: nd.z * speed };
      else proj.dir = { x: nd.x, y: nd.y, z: nd.z };
      if (touch.perfect) proj.owner = e;
      if (kind === 'rocket') proj.born = this.T;
      proj.guardSkip = this.T + 0.3; proj.guardId = e.id;
      const code = kind === 'rocket' ? 'r' : kind === 'disc' ? 'd' : kind === 'egg' ? 'e' : 'c';
      this.events.push(['srd', code, proj.id, e.id, arr3(pos), [r2(nd.x), r2(nd.y), r2(nd.z)], touch.perfect ? 1 : 0]);
      this.events.push(['spr', e.id, touch.perfect ? 2 : 1, arr3(pos)]);
      return true;
    }
    return false;
  }
  pileHit(hits, h) {
    const a = hits.get(h.e) || { dmg: 0, head: false, fx: 0 };
    a.dmg += h.dmg; a.head = a.head || h.head; a.fx |= (h.walls ? 1 : 0) | (h.bodies ? 2 : 0); hits.set(h.e, a);
  }
  saberGate(t, origin) {
    if (!t || !isSaber(t.weapon) || this.T < t.invulnUntil) return null;
    const open = guardOpen(t.saber, this.T);
    if (!open) return null;
    if (!inFront(t.yaw, 'model', t.pos, origin, SABER_KIT.block.half, 120)) return null;
    return open;
  }
  // ---------- histórico de posições (rewind) ----------
  pushHist(e) { e.hist.push([this.T, e.pos.x, e.pos.y, e.pos.z, e.yaw, e.crouch]); while (e.hist.length > 2 && e.hist[0][0] < this.T - HIST) e.hist.shift(); }
  posAt(e, t) {
    const h = e.hist; if (!h.length || t >= h[h.length - 1][0]) return e.pos;
    for (let i = h.length - 1; i > 0; i--) if (h[i - 1][0] <= t) { const a = h[i - 1], b = h[i], k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k, z: a[3] + (b[3] - a[3]) * k }; }
    return { x: h[0][1], y: h[0][2], z: h[0][3] };
  }
  yawAt(e, t) { const h = e.hist; let y = e.yaw; for (let i = h.length - 1; i >= 0; i--) { y = h[i][4] ?? y; if (h[i][0] <= t) break; } return y; }
  crouchAt(e, t) {
    const h = e.hist; if (!h.length || t >= h[h.length - 1][0]) return e.crouch || 0;
    for (let i = h.length - 1; i > 0; i--) if (h[i - 1][0] <= t) {
      const a = h[i - 1], b = h[i], k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return (a[5] || 0) + ((b[5] || 0) - (a[5] || 0)) * k;
    }
    return h[0][5] || 0;
  }
  // ---------- combate ----------
  // bala: atravessa parede leve e corpos (collateral) pela regra de shared/penetration.js (a mesma do cliente offline)
  hitscan(shooter, o, dirs, w, rewindT = this.T, mul = 1) {
    if (this.P.setMovers && (this.mapId === 'posto-nevasca' || isHistoria(this.cfg.mode) || this.adoors)) {
      const movers = this.mapId === 'posto-nevasca' ? nevascaSolids(this.T) : [];
      if (this.inv && this.inv.egg && this.inv.egg.chavi && this.inv.egg.chavi.locked) movers.push(linkDoorSolid());
      if (this.adoors) movers.push(...this.adoors.solids());
      this.P.setMovers(movers);
    }
    this.hearGunshot(o, shooter);
    const W = this.resolvedW(shooter, w), hits = new Map(), ends = [], holes = [], heliDmg = new Map(), motoDmg = new Map(); const heliT = this.T - (shooter.bot ? 0 : clamp(shooter.ping / 1000, 0, 0.4));
    const scale = W.key === 'arco' ? clamp(Number(mul) || 1, 0.35, 1.3) : 1;
    const targets = [...this.ents.values()].filter((t) => t !== shooter && t.alive && (t.bot || t.connected) && !this.friends(t, shooter)).map((t) => ({ e: t, p: rewindT < this.T ? this.posAt(t, rewindT) : t.pos, crouch: this.crouchAt(t, rewindT), size: t.zt ? t.size : 1, prone: !!t.down, yaw: this.yawAt(t, rewindT), spheres: t.hitSpheres || null })); // agachado achata; caído usa a hitbox deitada; BIG/tanque mandam as esferas já escaladas
    const helis = []; for (const hl of this.helis) if (hl.alive && this.heliFoe(hl, shooter)) helis.push({ h: hl, c: this.heliAt(hl, heliT), r: this.heliR(hl) }, { h: hl, c: this.heliAt(hl, rewindT), r: this.heliR(hl) }); // o cliente desenha o Gavião sem atraso: vale o ping ou o rewind
    for (const hl of this.gunships) if (hl.alive && this.heliFoe(hl, shooter)) helis.push({ h: hl, c: this.heliAt(hl, heliT), r: AC130.hit }, { h: hl, c: this.heliAt(hl, rewindT), r: AC130.hit }); // Grelha: mesma esfera do helicóptero, raio do avião
    const shotBase = this.inv ? { ...W, pierce: 8, pierceMul: 0.82 } : W; // Invasão: a bala segue na fila de zumbis (8 corpos, ×0,82 de dano). Fora dela, o pierce da arma.
    const shotW = isHistoria(this.cfg.mode) ? withEspeto(shotBase, shooter) : shotBase;
    const lids = new Map(), raw = new Map(), gasAcc = new Map();
    for (const d of dirs) {
      const tr = traceShot(this.P, o, d, shotW, targets, helis, scale);
      const gHit = this.gas ? this.gas.ray(o, d, tr.end) : null;
      if (gHit) { clipTrace(tr, o, d, gHit); gasAcc.set(gHit.c, (gasAcc.get(gHit.c) || 0) + pelletOnGas(W, gHit.t, scale)); }
      if (this.brMotos && !tr.hits.length) { // moto: o porco em cima continua acertável; a lataria só leva tiro se a bala não pegou ninguém
        let bike = null, bikeT = Infinity;
        for (const m of this.brMotos) {
          if (!m.alive || m.rider === shooter.id) continue;
          const tHit = rayMoto(o, d, m, tr.end); if (tHit != null && tHit < bikeT) { bikeT = tHit; bike = m; }
        }
        if (bike) { motoDmg.set(bike, (motoDmg.get(bike) || 0) + (W.dmg || 20) * scale); tr.end = bikeT; tr.moto = bike; }
      }
      ends.push([r2(o.x + d.x * tr.end), r2(o.y + d.y * tr.end), r2(o.z + d.z * tr.end), tr.hits.length || tr.moto ? 1 : 0]);
      for (const h of tr.holes) if (holes.length < 12) holes.push([r2(h.p.x), r2(h.p.y), r2(h.p.z), h.n.x, h.n.y, h.n.z, h.out ? 1 : 0]);
      if (tr.heli) heliDmg.set(tr.heli.h, (heliDmg.get(tr.heli.h) || 0) + tr.heli.dmg);
      let stopped = false;
      for (const h of tr.hits) {
        if (stopped) { h.dmg = 0; continue; }
        const met = bulletOnShield(h.e, h.e.yaw, o, d, h.t, W.key, h.dmg);
        if (met.shield > 0 || met.blocked > 0) { const a = lids.get(h.e) || { shield: 0, blocked: 0 }; a.shield += met.shield; a.blocked += met.blocked; lids.set(h.e, a); }
        h.dmg = met.dmg; if (met.stop) stopped = true;
        if (h.dmg > 0) { const a = raw.get(h.e) || []; a.push(h); raw.set(h.e, a); }
      }
    }
    const bounced = [];
    for (const [t, list] of raw) {
      const gate = this.saberGate(t, o);
      if (!gate) { for (const h of list) this.pileHit(hits, h); continue; }
      const pay = payGuard(ensureSaber(t), this.T, { perfect: gate.perfect, dmgEach: list.map((h) => h.dmg) });
      list.forEach((h, i) => { if (!pay.blocked[i]) this.pileHit(hits, h); });
      if (pay.blocked.some(Boolean)) this.events.push(['spr', t.id, gate.perfect && pay.reflect > 0 ? 2 : 1, arr3(center(t, 1.1))]);
      if (pay.reflect > 0) bounced.push({ t, dmg: pay.reflect });
    }
    this.events.push(holes.length ? ['sh', shooter.id, w, arr3(o), ends, holes] : ['sh', shooter.id, w, arr3(o), ends]); // [5] = furos [x,y,z,nx,ny,nz,saída]
    for (const [hl, dmg] of heliDmg) this.hurtHeli(hl, dmg, shooter);
    for (const [bike, dmg] of motoDmg) this.hurtMoto(bike, dmg, shooter);
    for (const [ent, n] of lids) this.payShield(ent, n.shield, n.blocked);
    let kills = 0; const hurt = new Set(); for (const [t, h] of hits) { if (!(h.dmg > 0)) continue; const hp0 = t.hp; if (this.damage(t, h.dmg, shooter, w, h.head, false, null, h.fx)) kills++; if (t.hp < hp0) hurt.add(t); }
    for (const b of bounced) if (shooter && shooter.alive && shooter !== b.t) this.damage(shooter, b.dmg, b.t, isSaber(b.t.weapon) ? b.t.weapon : SABER, false);
    if (W.knock) for (const [t, h] of hits) { // Calibre 12: empurra quem sobreviveu e levou dano de fato (proteção de nascimento não é empurrada; bot no servidor, humano pelo 'kn' igual ao rocket jump)
      if (!t.alive || t.dummy || !hurt.has(t)) continue; const v = shotKnock(W, o, t.pos, h.dmg, t.zt); if (!v) continue; t.lastKnock = this.T;
      if (t.bot) { t.vel.x += v.x; t.vel.z += v.z; t.vel.y = Math.max(t.vel.y, v.y); t.onGround = false; } else this.toMe(t, ['kn', arr3(v)]);
    }
    if (isHistoria(this.cfg.mode)) this.storyEstalo(shooter, hurt);
    if (kills >= 2) { this.events.push(['mk', shooter.id, kills]); if (!this.inv) this.cq(shooter, 'col'); } // collateral: várias mortes num tiro só
    for (const [c, dmg] of gasAcc) this.hurtGas(c, dmg, shooter);
    return hits;
  }
  storyEstalo(shooter, hurt) {
    const dmg = estaloRoll(passLv(shooter, 'estalo'), Math.random);
    if (!(dmg > 0) || !hurt) return;
    let at = null;
    for (const t of hurt) if (t && t.zt && t.pos) { at = t.pos; break; }
    if (!at) return;
    this.events.push(['hest', r2(at.x), r2(at.y), r2(at.z)]);
    for (const t of this.ents.values()) {
      if (!t || !t.zt || !t.alive || hurt.has(t) || !t.pos) continue;
      const d = Math.hypot(t.pos.x - at.x, t.pos.z - at.z);
      if (d > ESTALO_R || Math.abs((t.pos.y || 0) - at.y) > 2.2) continue;
      this.damage(t, dmg * (0.45 + 0.55 * (1 - d / ESTALO_R)), shooter, W_NADE, false);
    }
  }
  spawnShielded(e) { return !!(e && e.alive && this.T < Math.min(e.invulnUntil || 0, e.spawnLock || 0)); } // testGod não conta como escudo de nascimento
  friends(a, b) { if (this.br && a && b && a !== b) return !brCanHurt(this.br, a.id, b.id); if (this.invasion) return invasionFriends(a, b, isHistoria(this.cfg.mode)); return this.teamMode && a && b && a !== b && a.team === b.team && a.team >= 0; }
  damage(t, amount, a, w, head, back = false, ks = null, fx = 0, origin = a && a !== t && !a.fog ? a.pos : null) {
    if (!t.alive || this.T < t.invulnUntil || this.friends(t, a) || bombFrozen(this.bomb) || gunfightFrozen(this.gf)) return false; // sem fogo amigo; Bomba e Gunfight: ninguém leva dano na preparação
    if (t.eggHideUntil > this.T) return false; // pulou o muro
    if (this.br && !this.brVulnerable(t)) return false;
    if (this.br && t.brGod) return false; // só testes (testBr op 'god') // BR: no avião, na arquibancada ou na apresentação do Gulag ninguém apanha
    if (t.egg === 'lanche' && !isKnife(w) && w !== W_FALL) return false; // Lancheiro da tarde: só a faca
    if (breadBlocks(t, w, this.T)) return false; // pãozinho do Oclinhos: segura tiro por 3 s
    if (t.friendly && a && !a.zt) return false; // Docão amigo: o tiro do player não pega nele
    if (t.zt && t.phaseUntil > this.T) return false; // Docão Fantasma faseado: imune
    if (t.zt) amount = zombieTaken(t, amount, w === W_FALL); // Chorona chorando apanha menos; aos 25% entra no frenesi extremo
    if (this.compMode) amount = mitigate(t, amount, head);
    if (t.down && !t.zt && !this.brDuo) return false; // já está caído: o sangramento finaliza, dano extra não cria outra morte (BR duo: dá pra finalizar)
    if (this.invasion && !t.zt && a && !a.zt && !a.fog && !(w === RAY && t === a) && !(isHistoria(this.cfg.mode) && (t.soul || a.soul))) return false; // Invasão: jogador não machuca jogador. A Ray Gun é a exceção leve: o splash pega em quem atirou. Na história, quem está com a alma sugada toma o tiro dos outros.
    if (!t.zt && t.hImmuneUntil > this.T) return false; // Modo história: Cachaçado
    if (a && a.hDmgUntil > this.T && t.zt) amount *= 1.25; // Benção do Docão
    if (isHistoria(this.cfg.mode) && t.zt && !t.friendly && a && !a.zt && !a.bot) amount *= tokenMul(a);
    if (!t.zt && t.hShieldUntil > this.T && t.hShield > 0) {
      const use = Math.min(t.hShield, amount); t.hShield -= use; amount -= use;
      this.events.push(['hsh', t.id, Math.round(t.hShield)]);
      if (amount <= 0) return false;
    }
    amount = subidoTaken(t, amount); // SUBIDO: 25% menos dano, nesta vida
    amount = frenzyTaken(amount, t, this.T);
    t.hp -= amount; t.lastAttacker = a ? a.id : 0; noteHurt(t, a, this.T); if (a && a !== t && a.fun) notePodiumHurt(a.fun, amount); // regen só com dano de outro
    if (isHistoria(this.cfg.mode) && !t.zt && !t.bot && a && a.zt && a.zt !== 'fog' && !a.fog && amount > 0) tokenNote(t, 'hit');
    if (isHistoria(this.cfg.mode) && t.zt && !t.friendly && t.hp <= 0 && a && !a.zt && !a.bot) tokenNote(a, 'kill');
    if (isHistoria(this.cfg.mode) && !t.zt && a && a.alive && a.zt && a.zt !== 'fog' && !a.fog && amount > 0) {
      const back = pimentaDmg(t);
      if (back > 0) { this.events.push(['hpi', a.id]); this.damage(a, back, t, W_NADE, false); }
      if (t.alive && t.hp > 0) { const skin = cascaTime(t); if (skin > 0) { t.hImmuneUntil = Math.max(t.hImmuneUntil || 0, this.T + skin); this.events.push(['hcas', t.id, r2(skin)]); } }
    }
    const falling = t.hp <= 0 && this.wantDown(t);
    if (falling) t.hp = 1;
    if (this.survival && t.zt && a && !a.bot && !a.zt && t.hp > 0) { const add = grantHit(a, t.id); if (add) this.events.push(['spts', a.id, a.pts | 0, add, a.purseN | 0]); }
    if (t.bot && a && a !== t && !t.target) { t.target = a; t.aim = t.reaction * 0.5; }
    this.events.push(['h', t.id, a ? a.id : 0, Math.max(0, Math.round(t.hp)), head ? 1 : 0, Math.round(amount), fx, origin ? arr3(origin) : null]); // [5] = dano, [6] = parede/collateral, [7] = origem no instante do golpe
    if (this.compMode) this.events.push(['ga', t.id, t.armor | 0, t.helmet ? 1 : 0]);
    if (falling) { this.enterDown(t); return false; }
    if (t.hp <= 0) { this.kill(t, a, w, head, back, ks, fx); return true; }
    return false;
  }
  // ks: abate de killstreak ('p' míssil, 'h' Gavião, 'x' nuke) → ev[8]; Gavião e nuke não contam pra sequência
  wantDown(t) { if (this.brDuo) return this.brWantDown(t); return !!(this.survival && goesDown(t)); }
  enterDown(t) {
    if (!beginDown(t, this.T)) return;
    t.reload = null; t.emote = '';
    if (this.brDuo) this.brDowned(t);
    this.events.push(['dnw', t.id, t.lives | 0, r2(t.downUntil)]);
  }
  completeRevive(t) {
    if (!t || !t.down) return;
    finishRevive(t);
    if (this.brDuo) { t.hp = 40; t.downBy = 0; t.brDownMem = null; } // BR duo: levanta com 40 de vida
    t.invulnUntil = this.T + INVULN;
    this.events.push(['ldk', t.id, ...packKeep(t), 1]);
  }
  bleedOut(t) {
    if (!t || !t.alive || !t.down) return;
    t.downFinal = true; t.down = false; t.revP = 0; t.revBy = 0; t.hp = 0;
    this.kill(t, null, t.weapon, false);
  }
  stepDown(dt) {
    if (!this.survival || !this.inv || this.state !== 'playing') return;
    const humans = this.humans().filter((e) => e.connected);
    const res = stepDowned(humans, dt, this.T, (a, b) => this.P.losClear(a, b), this.downMem || (this.downMem = { allDownAt: 0 }), (h) => DOWN.hold * (isHistoria(this.cfg.mode) ? coveiroScale(h) : 1));
    for (const t of res.up) this.completeRevive(t);
    for (const t of res.bleed) this.bleedOut(t);
  }
  kill(t, a, w, head, back = false, ks = null, fx = 0) {
    if (this.state !== 'playing' || !t.alive || (this.armsMode && this.pendingEnd)) return;
    if (t.tank || t.jet || t.big || t.jetGlide || t.subido) clearCheats(t); // morreu: sai do tanque, do jetpack, do tamanho e do SUBIDO
    if (this.brDuo && t.down) { t.down = false; t.downFinal = true; t.revP = 0; t.revBy = 0; t.revHold = false; } // BR duo: finalizado (ou sangrou) no chão
    if (this.survival && !t.bot && !t.zt && !t.downFinal) t.loadSnap = snapshotLoadout(t);
    if (this.inv && t.zt) return this.killZombie(t, a, w, head, back, ks);
    if (this.brMotos) { const bike = this.motoOf(t); if (bike) { bike.rider = 0; t.motoIn = null; } } // morreu na moto: ela fica no chão
    t.alive = false; t.hp = 0; t.deaths++; if (t.acct) t.sd++; t.respawnAt = (this.compMode || this.gfMode) ? Infinity : this.T + (t.dummy ? TRAIN.respawn : this.armsMode ? ARMS_RACE.respawnTime : RESPAWN_TIME); if (!t.bot) { t.needRs = !this.compMode && !this.gfMode && !this.brMode; t.rsReq = false; } if (this.brMode) t.respawnAt = Infinity; // humano: só renasce clicando em Renascer. Competitivo e Gunfight esperam a próxima rodada.
    if (this.compMode) { t.armor = 0; t.helmet = false; t.keepKit = false; this.dropDeath(t); }
    if (this.br && this.brIsland(t) && deathGun(t) >= 0 && deathGun(t) !== PISTOL) this.dropDeath(t); // BR: a arma boa cai no chão (a Pistolinha não)
    if (this.br && t.power) this.brDropPower(t); // BR: o poder raro também cai (com as cargas que sobraram)
    if (a && a !== t && !this.friends(a, t)) { a.kills++; this.bumpPodium(a, t, w, head); if (this.compMode) payKill(a); this.noteGlobalKill(a); if (a.acct) { a.sk++; if (!this.inv && !(this.teamMode && a.team === t.team)) a.ck = (a.ck | 0) + (t.bot || t.zt ? EARN.killBot : EARN.killHuman); this.chalKill(a, w, head, back, ks, fx); } if (a.alive && !this.eloOn() && !this.brMode && ks !== 'h' && ks !== 'x' && ks !== 'g' && ks !== 'a') this.streakKill(a); }
    notePodiumDeath(t.fun);
    if (this.armsMode) {
      const result = armsRaceKill(a, t, w);
      for (const e of result.changed) this.equipArms(e);
      if (a && a !== t) this.events.push(['ar', a.id, a.armsStage, a.armsKills, 0]);
      if (result.winner) { this.armsWinner = a.id; this.forcedWinTeam = a.team; this.pendingEnd = true; }
    }
    t.ksKills = 0; t.ksMissile = null; // morreu: sequência zera (míssil no ar cai junto); os streaks já ganhos (ksBank) continuam guardados
    // faca: ev[3] = pistola (clientes antigos não conhecem a arma 5) e ev[7] = 1 (faca) / 2 (pelas costas)
    const knifeKill = isKnife(w), gasKill = w === W_GAS;
    const ev = ['k', a ? a.id : 0, t.id, knifeKill ? PISTOL : (w === W_BOMB || gasKill) ? W_NADE : w, head ? 1 : 0, a ? a.kills : 0, t.deaths]; if (knifeKill) ev.push(back ? 2 : 1); else if (w === W_BOMB) ev.push(3); else if (gasKill) ev.push(4); // 3 = botijão da Bomba, 4 = botijão do mapa (clientes antigos veem Copo Bomba). Faca dourada usa o mesmo sinal da faca.
    if (ks || fx) { while (ev.length < 8) ev.push(0); ev.push(ks || 0); } if (fx) ev.push(fx); // ev[9]: 1 pela parede, 2 collateral
    this.events.push(ev);
    if (this.compMode) { if (a && a !== t) this.pushGr(a); this.pushGr(t); }
    // vira bacon que cura: fica no chão onde morreu pelo mesmo tempo que o bacon aparece no cliente
    if (!this.x1Mode && !this.compMode && !this.gfMode && !(this.br && this.brSt(t) === 'gf')) { // X1, Competitivo e Gunfight (e o Gulag) não deixam bacon que cura no chão
      this.bacons = this.bacons.filter((b) => b.id !== t.id);
      this.bacons.push({ id: t.id, x: t.pos.x, y: this.P.groundAt(t.pos.x, t.pos.z, t.pos.y + 0.3), z: t.pos.z, born: this.T });
    }
    if (this.inv && !t.bot && !this.inv.onPlayerDeath(t)) { t.respawnAt = Infinity; t.needRs = false; } // Invasão: sem vidas = fica assistindo
    const cap = this.x1Mode ? X1.KILLS : KILL_LIMIT;
    const hitCap = !!(a && a !== t && a.kills >= cap && !this.teamMode && !this.training && !this.invasion && !this.brMode);
    if (this.x1Mode && !hitCap) this.swapX1Gun(); // a arma nova vale já pra quem ficou de pé; quem caiu pega ela ao nascer
    if (hitCap) this.pendingEnd = true;
    if (this.cfg.mode === 'tdm' && a && a !== t && !this.friends(a, t) && (a.team === 0 || a.team === 1)) { this.teamScore[a.team]++; if (this.teamScore[a.team] >= KILL_LIMIT) this.pendingEnd = true; }
    if (this.gfMode && this.gf) for (const gev of gfOnKill(this.gf, t, this.live())) this.gfApply(gev);
    if (this.br) for (const bev of brOnDeath(this.br, t.id, this.T, a ? a.id : 0)) this.brApply(bev);
  }
  // ---------- desafios diários: a sala só CONTA (e.cq); quem guarda e paga é o Worker (recordStats → accounts.chal) ----------
  cq(e, key, n = 1) { if (!e || !e.acct || this.training) return; const q = e.cq || (e.cq = {}); q[key] = (q[key] | 0) + n; }
  chalKill(a, w, head, back, ks, fx) {
    this.cq(a, 'k'); if (head) this.cq(a, 'hs'); if (fx & 1) this.cq(a, 'wall');
    if (isKnife(w)) { this.cq(a, 'knife'); if (back) this.cq(a, 'back'); }
    if (w === W_NADE && !ks && !this.shockNow) this.cq(a, 'nade'); // Copo Bomba (fora: Pokébola, choque, poderes)
    const g = CHAL_WEAPONS[WEAPONS[w] ? WEAPONS[w].key : '']; if (g) this.cq(a, g);
  }
  blast(c, owner, o, direct = null) {
    const bm = ['bm', o.pid || 0, o.kind, arr3(c)]; if (o.gasId >= 0) bm.push(o.gasId); this.events.push(bm);
    for (const hl of this.helis) { // explosão perto do Gavião (mesma conta do offline)
      if (!hl.alive || !this.heliFoe(hl, owner)) continue;
      const d = dist(c, this.heliAt(hl)), reach = o.radius + this.heliR(hl) * 0.4; if (d < reach) this.hurtHeli(hl, o.maxDmg * (0.35 + 0.65 * (1 - d / reach)), owner);
    }
    for (const hl of this.gunships) { // a Grelha também leva explosão (a vida dela deixa de ser só número)
      if (!hl.alive || !this.heliFoe(hl, owner)) continue;
      const d = dist(c, this.heliAt(hl)), reach = o.radius + AC130.hit * 0.4; if (d < reach) this.hurtHeli(hl, o.maxDmg * (0.35 + 0.65 * (1 - d / reach)), owner);
    }
    if (this.brMotos) for (const bike of this.brMotos) {
      if (!bike.alive) continue;
      const d = dist(c, motoCenter(bike)), reach = o.radius + MOTO.hitR; if (d < reach) this.hurtMoto(bike, o.maxDmg * (0.35 + 0.65 * (1 - d / reach)), owner);
    }
    const hits = explosionHits(c, o, this.invasion ? this.live().filter((x) => x.zt || x === owner) : this.live(), (a, b) => this.P.losClear(a, b), owner, this.teamMode, direct);
    for (const h of hits) {
      const e = h.e; e.lastKnock = this.T;
      const met = splashOnShield(e, e.yaw, c, h.dmg, e === owner, e === direct);
      if (met.knockMul !== 1) { h.knock.x *= met.knockMul; h.knock.y *= met.knockMul; h.knock.z *= met.knockMul; }
      if (e.bot) { e.vel.x += h.knock.x; e.vel.z += h.knock.z; e.vel.y = Math.max(e.vel.y, h.knock.y); e.onGround = false; }
      else this.toMe(e, ['kn', arr3(h.knock)]); // empurrão aplicado pelo próprio cliente (rocket jump)
      this.payShield(e, met.shield, met.blocked);
      if (met.dmg > 0) this.damage(e, met.dmg, owner, o.wIdx, !!(o.headId && e.id === o.headId), false, o.ks || null, 0, c);
    }
    if (this.gas && this.gas.list.length) this.splashGas(c, owner, o);
    return hits;
  }
  pushGas(c) { this.events.push(['cy', c.id, c.phase, Math.round(c.hp), r2(c.phase === 1 ? c.explodeAt : c.phase === 2 ? c.respawnAt : 0)]); }
  boomGas(c, credit) {
    this.gas.detonate(c, this.T, credit, (ev) => {
      this.pushGas(ev.c);
      const p = gasCenter(ev.c);
      this.blast(p, ev.attacker, { radius: GAS.blast.radius, maxDmg: GAS.blast.maxDmg, selfMul: GAS.blast.selfMul, knock: GAS.blast.knock, lift: GAS.blast.lift, wIdx: W_GAS, kind: 'g', gasId: ev.c.id });
    });
  }
  splashGas(pos, owner, o) {
    this.gas.splash(pos, o, this.T, owner, { boom: (c, credit) => this.boomGas(c, credit || owner), sync: (c) => this.pushGas(c) });
  }
  hurtGas(c, dmg, shooter) {
    const r = this.gas.hurt(c, dmg, this.T, shooter);
    if (r === 'boom') this.boomGas(c, shooter);
    else if (r) this.pushGas(c);
    return r;
  }
  stepGas() {
    this.gas.step(this.T, { boom: (c, credit) => this.boomGas(c, credit), sync: (c) => this.pushGas(c) });
  }
  throwNade(e, o, v, poke = false) {
    const n = { id: this.projId++, owner: e, pos: { ...o }, vel: { ...v }, explodeAt: this.T + (poke ? POKE.fuse : NADE.fuse), poke };
    this.nades.push(n); this.events.push(['nd', n.id, e.id, arr3(o), arr3(v), poke ? 1 : 0]);
  }
  hearGunshot(origin, shooter) { noteGunshot([...this.ents.values()], origin, shooter, this.T); }
  launchRocket(e, o, d, tank = false) {
    this.hearGunshot(o, e);
    const R = tank ? TANK.cannon : ((this.resolvedW(e, 3).rocket) || WEAPONS[3].rocket), wIdx = tank ? W_TANK : 3, near = this.P.rayWorld(o, d, 0.7);
    const gNear = this.gas ? this.gas.ray(o, d, near == null ? 0.7 : near) : null;
    this.events.push(['sh', e.id, 3, arr3(o), []]); // o estampido do canhão usa o som da bazuca; o abate sai como Canhão
    if (gNear && (near === null || gNear.t <= near)) { const t = Math.max(0, gNear.t - 0.05); this.blast({ x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t }, e, { ...R, wIdx, kind: 'r' }); return; }
    if (near !== null) { const t = Math.max(0, near - 0.12); this.blast({ x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t }, e, { ...R, wIdx, kind: 'r' }); return; }
    const r = { id: this.projId++, owner: e, pos: { x: o.x + d.x * 0.6, y: o.y + d.y * 0.6, z: o.z + d.z * 0.6 }, dir: d, born: this.T, tank, spd: tank ? TANK.cannon.speed : 0 };
    this.rockets.push(r);
    const ev = ['rk', r.id, e.id, arr3(r.pos), arr3(d)]; if (tank) ev.push(r2(TANK.cannon.speed));
    this.events.push(ev);
  }
  // Lança-Milho: o servidor espalha os grãos (semente = id), voa, estoura em pipoca (shared/corn.js) e dá o dano com blast() tipo 'c'
  humanCorn(e, oA, dA) { const o = obj3(oA), d = obj3(dA); if (!this.eyeOk(e, o) || !d || !this.canShoot(e, CORN_W)) return; this.launchCorn(e, o, norm(d)); }
  launchCorn(e, o, d) {
    this.events.push(['sh', e.id, CORN_W, arr3(o), []]); // som do disparo pros outros
    const id0 = this.projId; this.projId += CORN.grains; const list = [];
    cornDirs(d, id0).forEach((v, k) => { const g = { id: id0 + k, owner: e, pos: { x: o.x + v.x * 0.5, y: o.y + v.y * 0.5 - 0.1, z: o.z + v.z * 0.5 }, vel: { x: v.x * CORN.speed, y: v.y * CORN.speed, z: v.z * CORN.speed }, t: 0 }; this.corns.push(g); list.push([g.id, arr3(g.pos), arr3(g.vel)]); });
    this.events.push(['cl', e.id, list]);
  }
  stepCorns(dt) {
    for (let i = this.corns.length - 1; i >= 0; i--) {
      const g = this.corns[i];
      if (this.deflectProjectile('corn', g, dt)) continue;
      const h = stepCorn(this.P, g, dt, this.live(), (t) => (t === g.owner && g.t < 0.15) || this.friends(t, g.owner)); if (!h) continue;
      this.corns.splice(i, 1); popChain(this.P, h.pos, h.n, g.id).forEach((p, k) => this.cornPops.push({ at: this.T + k * CORN.gap, pos: p, owner: g.owner, pid: k ? 0 : g.id, direct: k ? null : h.e }));
    }
    for (let i = this.cornPops.length - 1; i >= 0; i--) { const q = this.cornPops[i]; if (this.T < q.at) continue; this.cornPops.splice(i, 1); const pop = popOpts(CORN_W); if (this.survival && q.owner) pop.maxDmg = cornPopDmg(papTierOf(q.owner, CORN_W)); this.blast(q.pos, q.owner, { ...pop, pid: q.pid }, q.direct); }
  }
  // Disco Voador: o servidor voa e quica (shared/disc.js), avisa cada quique ('db') pra todo mundo ressincronizar e aplica o dano
  humanDisc(e, oA, dA) {
    const o = obj3(oA), d = obj3(dA); if (!this.eyeOk(e, o) || !d || !this.canShoot(e, DISC_W)) return;
    this.launchDisc(e, o, norm(d));
  }
  launchDisc(e, o, d) {
    const n = norm(d), id = this.projId++;
    const disc = { id, owner: e, pos: { x: o.x + n.x * 0.5, y: o.y + n.y * 0.5 - 0.15, z: o.z + n.z * 0.5 }, dir: n, bounces: 0, t: 0 };
    this.discs.push(disc); this.events.push(['dl', id, e.id, arr3(disc.pos), arr3(n)]);
  }
  stepDiscs(dt) {
    for (let i = this.discs.length - 1; i >= 0; i--) {
      const d = this.discs[i];
      if (this.deflectProjectile('disc', d, dt)) { const step = DISC.speed * dt; d.pos.x += d.dir.x * step; d.pos.y += d.dir.y * step; d.pos.z += d.dir.z * step; continue; }
      const from = { ...d.pos }, hits = stepDisc(this.P, d, dt);
      // pedaços do caminho deste passo (pode ter dobrado num quique) contra os corpos
      const pts = [from, ...hits.map((h) => h.pos), { ...d.pos }]; let hit = null;
      for (let k = 0; k < pts.length - 1 && !hit; k++) {
        const a = pts[k], b = pts[k + 1], L = dist(a, b); if (L < 1e-5) continue; const dir = { x: (b.x - a.x) / L, y: (b.y - a.y) / L, z: (b.z - a.z) / L };
        for (const t of this.ents.values()) {
          if (t === d.owner || !t.alive || (!t.bot && !t.connected) || this.friends(t, d.owner)) continue;
          for (const [y, r, head] of HITBOXES) { const tt = raySphere(a, dir, center(t, y), r + DISC.r * 0.5); if (tt > 0 && tt <= L && (!hit || tt < hit.tt)) hit = { t, tt, head, dir, from: a, at: { x: a.x + dir.x * tt, y: a.y + dir.y * tt, z: a.z + dir.z * tt } }; }
        }
      }
      if (hit) {
        const W = this.resolvedW(d.owner, DISC_W) || WEAPONS[DISC_W];
        const raw = W.dmg * (hit.head ? W.headMul : 1);
        const met = bulletOnShield(hit.t, hit.t.yaw, hit.from, hit.dir, hit.tt, 'disco', raw);
        this.discs.splice(i, 1); this.events.push(['dx', d.id, arr3(hit.at), 1]);
        this.payShield(hit.t, met.shield, met.blocked);
        if (met.dmg > 0) this.damage(hit.t, met.dmg, d.owner, DISC_W, hit.head);
        continue;
      }
      for (const h of hits) if (!h.dead) this.events.push(['db', d.id, arr3(h.pos), arr3(d.dir), d.bounces]);
      if (d.dead) { this.discs.splice(i, 1); this.events.push(['dx', d.id, arr3(d.pos), 0]); }
    }
  }
  // Quique perto de quem atirou: o splash leve pega nele e o raio segue. O estouro cheio continua no zumbi e no fim do trajeto.
  rayNick(pos, owner) {
    if (!owner || !owner.alive) return;
    const W = this.resolvedW(owner, RAY) || WEAPONS[RAY];
    const hits = explosionHits(pos, raySplash(W), [owner], () => true, owner, false, null);
    for (const h of hits) if (h.dmg > 0) this.damage(owner, h.dmg, owner, RAY, false, false, null, 0, pos);
  }
  // Ray Gun: Survival, e também a classe do Gunfight. Fora desses modos o servidor recusa.
  humanRay(e, oA, dA) {
    if (!this.survival && !this.gfMode) { e.rejectedShots = (e.rejectedShots || 0) + 1; return; }
    const o = obj3(oA), d = obj3(dA); if (!this.eyeOk(e, o) || !d || !this.canShoot(e, RAY)) return;
    this.launchRay(e, o, norm(d));
  }
  launchRay(e, o, d) {
    const n = norm(d), id = this.projId++;
    const ray = { id, owner: e, pos: { x: o.x + n.x * 0.45, y: o.y + n.y * 0.45 - 0.05, z: o.z + n.z * 0.45 }, dir: n, bounces: 0, t: 0, traveled: 0 };
    this.rays.push(ray); this.events.push(['yl', id, e.id, arr3(ray.pos), arr3(n)]);
  }
  stepRays(dt) {
    for (let i = this.rays.length - 1; i >= 0; i--) {
      const r = this.rays[i];
      const from = { ...r.pos }, hits = stepRay(this.P, r, dt);
      const pts = [from, ...hits.map((h) => h.pos), { ...r.pos }];
      let hit = null;
      for (let k = 0; k < pts.length - 1 && !hit; k++) {
        const a = pts[k], b = pts[k + 1], L = dist(a, b); if (L < 1e-5) continue;
        const dir = { x: (b.x - a.x) / L, y: (b.y - a.y) / L, z: (b.z - a.z) / L };
        for (const t of this.ents.values()) {
          if (!t.alive || t === r.owner) continue; // o dono não para o raio; o auto-dano é o splash do estouro
          if (this.friends(t, r.owner) || (!t.bot && !t.connected)) continue;
          const pad = 0.16 * (t.size || 1);
          const tt = rayCapsule(a, dir, L, t.pos, pad, t.crouch);
          if (tt !== null && tt <= L && (!hit || tt < hit.tt)) hit = { t, tt, at: { x: a.x + dir.x * tt, y: a.y + dir.y * tt, z: a.z + dir.z * tt } };
        }
      }
      if (hit) {
        this.rays.splice(i, 1);
        const W = this.resolvedW(r.owner, RAY) || WEAPONS[RAY];
        const headId = rayImpactHead(hit.t, hit.at) ? hit.t.id : 0;
        this.blast(hit.at, r.owner, { ...raySplash(W), wIdx: RAY, kind: 'y', pid: r.id, headId }, hit.t);
        continue;
      }
      for (const h of hits) if (!h.dead) { this.events.push(['yb', r.id, arr3(h.pos), arr3(r.dir), r.bounces]); this.rayNick(h.pos, r.owner); }
      if (r.dead) {
        this.rays.splice(i, 1);
        const W = this.resolvedW(r.owner, RAY) || WEAPONS[RAY];
        const at = hits.length ? hits[hits.length - 1].pos : r.pos;
        this.blast(at, r.owner, { ...raySplash(W), wIdx: RAY, kind: 'y', pid: r.id }, null);
      }
    }
  }
  // Estilingue de Ovo: o servidor calcula a velocidade pela força (k limitado a 0..1 e ao tempo de puxada), voa em arco (shared/egg.js) e dá o dano. Sem 'sh': é silencioso
  humanEgg(e, oA, dA, pull) {
    const o = obj3(oA), d = obj3(dA), last = e.lastShot[EGG_W] ?? -Infinity; if (!this.eyeOk(e, o) || !d || vlen(d) < 0.5 || !this.canShoot(e, EGG_W)) return;
    // força limitada pelo tempo que o ovo está na mão (puxada medida no servidor, 20% de folga pra rede)
    const held = this.T - Math.max(e.eggAt ?? -Infinity, last), k = Math.min(clamp(Number(pull) || 0, 0, 1), clamp(held / (WEAPONS[EGG_W].draw * 0.8), 0, 1));
    this.launchEgg(e, o, norm(d), k);
  }
  launchEgg(e, o, d, k) {
    const n = norm(d), sp = eggSpeed(k), id = this.projId++;
    const g = { id, owner: e, k, pos: { ...o }, vel: { x: n.x * sp, y: n.y * sp, z: n.z * sp }, t: 0 };
    this.eggs.push(g); this.events.push(['el', id, e.id, arr3(g.pos), arr3(g.vel), r2(k)]);
  }
  stepEggs(dt) {
    for (let i = this.eggs.length - 1; i >= 0; i--) {
      const g = this.eggs[i];
      if (this.deflectProjectile('egg', g, dt)) continue;
      const st = stepEgg(this.P, g, dt), a = st.from, L = dist(a, g.pos); let hit = null;
      if (L > 1e-5) { const dir = { x: (g.pos.x - a.x) / L, y: (g.pos.y - a.y) / L, z: (g.pos.z - a.z) / L };
        for (const t of this.ents.values()) {
          if (t === g.owner || !t.alive || (!t.bot && !t.connected) || this.friends(t, g.owner)) continue;
          for (const [y, r, head] of HITBOXES) { const tt = raySphere(a, dir, center(t, y), r + EGG.pad); if (tt > 0 && tt <= L && (!hit || tt < hit.tt)) hit = { t, tt, head, dir, from: a, at: { x: a.x + dir.x * tt, y: a.y + dir.y * tt, z: a.z + dir.z * tt } }; }
        } }
      if (hit) { this.eggs.splice(i, 1); this.events.push(['ex', g.id, arr3(hit.at), 1, 0]); this.eggHit(hit.t, g, hit.head, hit.from, hit.dir, hit.tt); continue; }
      if (g.dead) { this.eggs.splice(i, 1); this.events.push(['ex', g.id, arr3(g.pos), 0, st.wall ? arr3(st.wall.n) : 0]); }
    }
  }
  eggHit(t, g, head, from = null, dir = null, tt = 0) {
    const raw = eggDmg(this.resolvedW(g.owner, EGG_W) || WEAPONS[EGG_W], g.k, head);
    const met = from && dir ? bulletOnShield(t, t.yaw, from, dir, tt, 'estilingue', raw) : { dmg: raw, shield: 0, blocked: 0 };
    this.payShield(t, met.shield, met.blocked);
    const ok = t.alive && this.T >= t.invulnUntil && !this.friends(t, g.owner) && met.dmg > 0;
    if (met.dmg > 0) this.damage(t, met.dmg, g.owner, EGG_W, head);
    if (ok && t.alive) { t.eggUntil = this.T + EGG.splat; this.toMe(t, ['egg', EGG.splat]); } // tela suja só pra quem levou e continua vivo
  }
  stepProjectiles(dt) {
    this.stepDiscs(dt); this.stepRays(dt); this.stepEggs(dt); this.stepCorns(dt); this.stepShocks(dt); this.stepTacs(dt);
    for (let i = this.nades.length - 1; i >= 0; i--) {
      const n = this.nades[i]; this.P.advanceNade(n, dt);
      if (this.T >= n.explodeAt && n.poke) { this.nades.splice(i, 1); this.pokeOpen(n); continue; }
      if (this.T >= n.explodeAt) { this.nades.splice(i, 1); this.blast({ ...n.pos }, n.owner, { radius: NADE.radius, maxDmg: NADE.maxDmg, selfMul: NADE.selfMul, knock: NADE.knock, lift: NADE.lift, wIdx: W_NADE, kind: 'n', pid: n.id }); }
    }
    const R = WEAPONS[3].rocket;
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i], step = (r.spd || R.speed) * dt;
      if (this.deflectProjectile('rocket', r, dt)) { r.pos.x += r.dir.x * step; r.pos.y += r.dir.y * step; r.pos.z += r.dir.z * step; continue; }
      let hitT = this.P.rayWorld(r.pos, r.dir, step + 0.1), hitE = null, hitLid = null;
      for (const e of this.ents.values()) {
        if (!e.alive || (!e.bot && !e.connected) || (e === r.owner && this.T - r.born < 0.3)) continue;
        if (this.friends(e, r.owner)) continue;
        const t = rayCapsule(r.pos, r.dir, step + 0.1, e.pos, ROCKET_PAD, e.crouch, e.cheatBody || null);
        if (t !== null && (hitT === null || t < hitT)) {
          const blocked = classifyRay(e, e.yaw, r.pos, r.dir, t).block;
          hitT = t; hitE = blocked ? null : e; hitLid = blocked ? e : null; // face da tampa para o foguete; pé, borda e fresta levam o direto
        }
      }
      const gHit = this.gas ? this.gas.ray(r.pos, r.dir, (hitT ?? step + 0.1) + 0.02) : null;
      if (gHit && (hitT === null || gHit.t < hitT)) { hitT = gHit.t; hitE = null; hitLid = null; }
      if (hitT !== null || this.T - r.born > 6) {
        const t = Math.max(0, (hitT ?? 0) - 0.05); this.rockets.splice(i, 1);
        const spec = r.tank ? TANK.cannon : R;
        this.blast({ x: r.pos.x + r.dir.x * t, y: r.pos.y + r.dir.y * t, z: r.pos.z + r.dir.z * t }, r.owner, { ...spec, wIdx: r.tank ? W_TANK : 3, kind: 'r', pid: r.id }, hitE);
        if (hitLid) this.payShield(hitLid, SHIELD.rocketFace, 0);
        continue;
      }
      r.pos.x += r.dir.x * step; r.pos.y += r.dir.y * step; r.pos.z += r.dir.z * step;
    }
  }
  // ---------- renascimento e pickups ----------
  equipArms(e) {
    equipArmsRace(e); resetDrums(e); e.handAt = [-9, -9];
    this.events.push(['ar', e.id, e.armsStage, e.armsKills, 1]);
  }
  ensureX1Side(e) {
    if (e.x1Side === 0 || e.x1Side === 1) return;
    let c0 = 0, c1 = 0;
    for (const o of this.ents.values()) if (o !== e && o.x1Side === 0) c0++; else if (o !== e && o.x1Side === 1) c1++;
    e.x1Side = c0 <= c1 ? 0 : 1;
  }
  // X1: todo mundo larga a arma atual e fica com a nova (pente cheio). Quem está morto recebe no spawn.
  equipX1(e) {
    const w = this.x1Gun;
    e.primary = e.nextPrimary = w; e.slots = [w]; e.weapon = w; e.knifeMode = false; e.mg = null; e.kit = {};
    e.mag = WEAPONS.map((x) => x.mag); e.reserve = WEAPONS.map((x) => x.reserve); resetDrums(e); e.reload = null;
    e.nades = 0; e.shocks = 0; e.stunUntil = 0; if (w === EGG_W) e.eggAt = this.T;
  }
  swapX1Gun() {
    this.x1Gun = rollX1Weapon(this.x1Gun, (i) => weaponOn(i, this.cfg.weapons));
    for (const e of this.ents.values()) if (e.alive && (e.bot || e.connected)) this.equipX1(e);
    this.events.push(['xw', this.x1Gun]);
  }
  pickSpawn(e) {
    if (this.br) return this.brSpawnPoint(e);
    if (this.gfMode && this.gf && this.map && this.map.gf && (e.team === 0 || e.team === 1)) {
      const swapped = sideForRound(this.gf.round) === 1;
      const phys = spawnSide(this.gf.round, e.team);
      const pts = gfSpawns(this.map, e.team, swapped);
      if (pts.length && (phys === 0 || phys === 1)) {
        const mates = [...this.ents.values()].filter((o) => (o.bot || o.connected) && o.team === e.team).sort((a, b) => a.id - b.id);
        const i = Math.max(0, mates.indexOf(e));
        const p = pts[i % pts.length];
        return { x: p.x, y: this.P.groundAt(p.x, p.z, (p.y || 0) + 0.3), z: p.z, yaw: p.yaw };
      }
    }
    if (this.x1Mode) {
      this.ensureX1Side(e);
      const list = this.spawns.filter((s) => x1SpawnSide(s) === e.x1Side);
      const pool = list.length ? list : this.spawns;
      return pool[(Math.random() * pool.length) | 0];
    }
    if (this.inv && !e.bot) { // Invasão: começa junto (spawns do mapa em ordem); renasce perto de um aliado, dentro da área segura
      if (e.firstSpawn != null) { const s = this.spawns[e.firstSpawn % this.spawns.length]; e.firstSpawn = null; return s; }
      if (e.reviveExact && e.reviveAt) { const at = e.reviveAt; e.reviveExact = false; e.reviveAt = null; return { x: at.x, y: this.P.groundAt(at.x, at.z, at.y + 0.3), z: at.z }; } // cruz: levanta onde caiu
      const p = this.inv.spawnPoint(e, e.reviveAt || null); e.reviveAt = null; if (p) return { x: p.x, y: this.P.groundAt(p.x, p.z, p.y + 0.3), z: p.z };
    }
    const list = spawnList(this.bomb, this.bombL, e.team, this.spawns); // Bomba: spawn do lado do time
    let best = list[0], bd = -Infinity;
    for (const s of list) {
      let md = 1e9, seen = false; const eye = { x: s.x, y: s.y + 1.5, z: s.z };
      for (const o of this.ents.values()) { if (o === e || !o.alive) continue; if (this.friends(o, e)) { if (this.bomb && dist(o.pos, s) < 2.5) md = Math.min(md, -40); continue; } // Bomba: não nasce em cima do colega
        const d = dist(o.pos, s); md = Math.min(md, d); if (!seen && d < 60 && this.P.losClear(eye, center(o, 1.5))) seen = true; }
      const score = Math.min(md, 40) + Math.random() * 6 - (seen ? 30 : 0); if (score > bd) { bd = score; best = s; }
    }
    return best;
  }
  spawn(e, silent = false) {
    if (this.br && !this.brSpawnOk(e)) return; // BR: só nasce no avião, no Gulag ou na volta do Gulag
    this.resetCombatClock(e); // refresh/rejoin e rodada nova: o relógio do tiro da vida anterior não pode zerar o dano
    clearCheats(e);
    const storyHp = isHistoria(this.cfg.mode) ? passHp(passLv(e, 'porcao')) : 100;
    if (storyHp > 100) e.hpCap = storyHp;
    const s = this.pickSpawn(e); e.pos = { ...s }; e.vel = { x: 0, y: 0, z: 0 }; e.crouch = 0; e.hp = storyHp > 100 ? storyHp : 100; e.alive = true; resetRegen(e); e.needRs = false; e.rsReq = false; e.invulnUntil = e.spawnLock = this.T + INVULN; e.sq++;
    if (isHistoria(this.cfg.mode)) { const porta = portaTime(e); if (porta > 0) { e.hImmuneUntil = this.T + porta; this.events.push(['hcas', e.id, r2(porta)]); } }
    if (this.armsMode) this.equipArms(e);
    else if (this.x1Mode) this.equipX1(e);
    else if (this.br) this.equipBR(e);
    else if (this.gfMode && this.gf) {
      equipGunfight(e, this.gf.classId);
      e.hp = GF.HP; e.respawnAt = Infinity; e.needRs = false; e.rsReq = false; e.pokeballs = 0;
      this.toMe(e, ['skn', 0]);
    }
    else if (this.compMode) {
      if (!e.slots || e.slots.length < 3) compEnterRound(e, this.bomb ? this.bomb.round : 1);
      e.primary = e.slots[0]; e.secondary = e.slots[1]; e.melee = e.slots[2]; e.weapon = e.slots.includes(e.weapon) ? e.weapon : e.primary;
      e.nextPrimary = e.primary; e.nextSecondary = e.secondary; e.nextMelee = e.melee;
      e.knifeMode = false; e.mg = null; e.kit = e.bot ? {} : copyKit(e.nextKit); e.reload = null; e.shocks = 0; e.stunUntil = 0; e.flashUntil = 0; e.lastShockT = -99; resetShield(e); resetDrums(e);
      for (const w of e.slots) { e.mag[w] = (this.resolvedW(e, w) || WEAPONS[w]).mag; e.reserve[w] = WEAPONS[w].reserve; }
      this.toMe(e, ['skn', 0]);
    } else if (this.survival && !e.bot) {
      const snap = e.loadSnap;
      e.down = false; e.downFinal = false; e.revP = 0; e.revBy = 0; e.downMag = 0; e.revHold = false;
      if (snap) restoreLoadout(e, snap);
      else { e.mag = WEAPONS.map((w) => w.mag); e.reserve = WEAPONS.map((w) => w.reserve); applySurvivalLoadout(e); e.kit = {}; resetDrums(e); }
      e.knifeMode = false; e.mg = null; e.reload = null; e.eggAt = this.T; e.nades = NADE.spawnWith; e.shocks = powerOn('stun', this.cfg.powers) ? SHOCK.spawnWith : 0; e.stunUntil = 0; e.lastShockT = -99; resetShield(e); this.toMe(e, ['skn', e.shocks]);
    } else {
      if (e.bot && (Math.random() < 0.3 || !weaponOn(e.nextPrimary, this.cfg.weapons))) e.nextPrimary = pick(botPool(this.cfg.weapons));
      const c = clampLoadout(e.nextPrimary, e.nextSecondary ?? PISTOL, e.nextMelee ?? KNIFE, this.cfg.weapons);
      e.primary = e.nextPrimary = c.primary; e.secondary = e.nextSecondary = c.secondary; e.melee = e.nextMelee = c.melee; e.slots = [e.primary, e.secondary, e.melee]; e.weapon = e.primary; e.knifeMode = false; e.mg = null; e.kit = e.bot ? {} : copyKit(e.nextKit); e.mag = WEAPONS.map((w) => w.mag); e.reserve = WEAPONS.map((w) => w.reserve); if (!e.bot) for (const w of e.slots) e.mag[w] = this.resolvedW(e, w).mag; resetDrums(e); e.reload = null; e.eggAt = this.T; e.nades = NADE.spawnWith; e.shocks = powerOn('stun', this.cfg.powers) ? SHOCK.spawnWith : 0; e.stunUntil = 0; e.lastShockT = -99; resetShield(e); this.toMe(e, ['skn', e.shocks]);
    }
    e.yaw = Number.isFinite(s.yaw) ? s.yaw : Math.atan2(-s.x, -s.z); e.pitch = 0; // Gunfight: o yaw do spawn olha a zona. Os outros modos olham o centro.
    if (e.dummy) { this.placeDummy(e); e.invulnUntil = this.T; e.slots = [0, PISTOL, KNIFE]; }
    if (e.reviveHp > 0) { e.hp = Math.min(e.hp, e.reviveHp); e.reviveHp = 0; } // revivido na cruz: meia vida
    e.hist = []; this.pushHist(e); e.lastUpd = this.now();
    if (e.bot) Object.assign(e, { target: null, wp: null, path: null, stuck: 0, reloadEnd: 0 });
    this.events.push(['sp', e.id, arr3(e.pos), r2(e.yaw), e.primary, e.sq]);
    if (this.br) this.pushWw(e);
    if (this.survival && !e.bot) {
      this.events.push(['sgun', e.id, e.slots[0], e.slots[1], e.slotOn[1] ? 1 : 0, e.weapon, e.pts | 0, 0, '', e.purseN | 0]);
      this.events.push(['ldk', e.id, ...packKeep(e), 0]);
    }
  }
  refillAmmo(e) {
    if (this.survival) return survRefill(e, WEAPONS); // Survival: teto da arma já passada na Papada
    if (this.invasion) return invRefillAmmo(e, WEAPONS); // Invasão: mais munição por caixa (mesma regra do cliente)
    let got = false;
    for (const i of e.slots) { const w = WEAPONS[i]; if (e.reserve[i] >= w.reserve) continue; e.reserve[i] = w.rocket ? Math.min(w.reserve, e.reserve[i] + 1) : w.reserve; got = true; }
    return got;
  }
  updatePickups() {
    this.pickups.forEach((p, i) => {
      if (!powerOn(p.type, this.cfg.powers)) return;
      if (!p.active) { if (this.T >= p.respawnAt) { p.active = true; this.events.push(['pk', i, 1]); } return; }
      for (const e of this.ents.values()) {
        if (!e.alive || e.zt || (!e.bot && !e.connected)) continue;
        const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z; if (dx * dx + dz * dz > 1.5 || Math.abs(e.pos.y - p.pos.y) > 1.5) continue;
        const hpCap = e.hpCap > 0 ? e.hpCap : 100;
        if (p.type === 'health') { const cursed = !!(this.invasion && this.inv && e.soul); if (e.hp >= hpCap && !cursed) continue; e.hp = Math.min(hpCap, e.hp + 50); if (cursed) this.inv.cure(e); }
        else if (p.type === 'grenade') { const sk = !e.bot && powerOn('stun', this.cfg.powers) && (e.shocks | 0) < SHOCK.max; if (e.nades >= NADE.max && !sk) continue; if (e.nades < NADE.max) e.nades++; if (sk) e.shocks = (e.shocks | 0) + 1; } // Copo Bomba também dá +1 pau de choque
        else if (!this.refillAmmo(e)) continue;
        p.active = false; p.respawnAt = this.T + (p.type === 'grenade' ? NADE.pickupRespawn : this.invasion && p.type === 'ammo' ? INV_AMMO.respawn : 15);
        this.events.push(['pk', i, 0]); if (!e.bot) this.toMe(e, ['got', p.type, Math.round(e.hp), e.nades, e.shocks | 0]);
        break;
      }
    });
  }
  // bacon que cura: quem pisar (vivo, menos o próprio morto, com vida < 100) ganha +10 e o bacon some; evento 'bc' pra todos
  updateBacons() {
    if (this.x1Mode || this.gfMode || !this.bacons.length) return;
    const R2 = BACON_ITEM.radius * BACON_ITEM.radius;
    this.bacons = this.bacons.filter((b) => {
      const age = this.T - b.born; if (age >= BACON_ITEM.life) return false; if (age < BACON_ITEM.from) return true;
      for (const e of this.ents.values()) {
        const hpCap = e.hpCap > 0 ? e.hpCap : 100;
        const cursed = !!(this.invasion && this.inv && e.soul);
        if (!e.alive || e.zt || e.id === b.id || (!e.bot && !e.connected) || (e.hp >= hpCap && !cursed)) continue;
        const dx = e.pos.x - b.x, dz = e.pos.z - b.z; if (dx * dx + dz * dz > R2 || Math.abs(e.pos.y - b.y) >= BACON_ITEM.dy) continue;
        e.hp = Math.min(hpCap, e.hp + BACON_ITEM.heal); if (cursed) this.inv.cure(e); this.events.push(['bc', b.id, e.id, Math.round(e.hp)]); return false;
      }
      return true;
    });
  }
  // ======================= Battle Royale (DOC-17) =======================
  // Regras puras em shared/battle-royale.js. Aqui só liga no mundo: avião, queda, gás, Gulag, pedras e pacote 'br'.
  brSt(e) { const p = this.br && e && this.br.players.get(e.id); return p ? p.st : ''; }
  brIsland(e) { const s = this.brSt(e); return s === 'air' || s === 'ground'; }
  brVulnerable(t) {
    if (this.br.over) return false; // festa do vencedor: ninguém apanha
    const s = this.brSt(t);
    if (s === 'air' || s === 'ground') return true;
    if (s === 'gf') { const f = this.br.gulag.fight; return !!f && this.T >= f.startAt && (f.a === t.id || f.b === t.id); }
    return !this.br.players.has(t.id); // fora da lista (não deveria acontecer): segue a regra normal
  }
  makeBR() {
    const ids = [...this.ents.values()].filter((e) => e.bot || e.connected).map((e) => e.id);
    // duo: humanos primeiro (quem entrou junto fica junto), depois os bots, de dois em dois
    const squads = this.cfg.squad === 2 ? pairSquads([...ids.filter((id) => !this.ents.get(id).bot), ...ids.filter((id) => this.ents.get(id).bot)]) : null;
    const top = (this.map.boxes || []).reduce((m, o) => { const y = o.b ? o.b[4] : 0; return y < BR.GULAG.y - 20 && y > m ? y : m; }, 0); // teto da ilha (sem o Gulag): o avião passa acima
    const S = createBR({ size: this.map.size, spots: this.map.spawns || [], finals: this.map.finalSpots || [], ids, T: this.T, top, squads });
    // armas na parede = armas no chão do sistema que já existe ('gg'/'wd'/'wx', tecla F): o servidor tira da lista, então cada uma sai uma vez só
    const spots = wallGunSpots(this.map, (x, y, z) => !!this.P.overlapping(x, y - 0.3, z, 0, 0.6, 0.12));
    for (const g of stockWallGuns(spots, Math.random, (x, z, y) => this.P.groundAt(x, z, y))) { // loot fixo: mesma arma no mesmo ponto em toda partida
      const W = WEAPONS[g.w]; if (!W) continue;
      this.spawnGround({ w: g.w, skin: '', mag: W.mag, reserve: W.reserve }, { x: g.x, y: g.y, z: g.z }, 0);
      this.ground[this.ground.length - 1].chest = true; // baú: a 1ª vez que a arma sai, pode soltar um poder raro
    }
    this.brPowerItems = []; this.events.push(['bpc']);
    for (const e of this.ents.values()) { e.power = null; e.webUntil = 0; e.slowUntil = 0; const p = S.players.get(e.id); if (p) p.ck = e.bot ? 1 + Math.floor(Math.random() * (CHUTE_SKINS.length - 1)) : chuteIndex(e.chute || 'classico'); }
    const R = S.route;
    for (const e of this.ents.values()) if (e.bot) e.brJumpAt = R.inFrom + Math.random() * (R.inTo - R.inFrom) * 0.85;
    if (squads) for (const e of this.ents.values()) { // duo: bot salta junto com o parceiro (humano: quando ele saltar; bot: o mesmo ponto)
      const m = this.ents.get(brMateOf(S, e.id)); if (!e.bot || !m) continue;
      if (!m.bot) e.brJumpAt = Infinity; else if (m.id < e.id) e.brJumpAt = m.brJumpAt;
    }
    this.brGun = rollX1Weapon(-1, (i) => weaponOn(i, this.cfg.weapons));
    this.brRocks = []; this.brSentT = -9; this.brDirty = true; this.brOverAt = 0; this.lastBrT = this.T;
    return S;
  }
  brSpawnOk(e) {
    const S = this.br; const p = S.players.get(e.id);
    if (!p) { // entrou com a partida rolando: assiste até a próxima
      brAddPlayer(S, e.id, 'out'); e.respawnAt = Infinity; e.needRs = false; this.brDirty = true;
      this.toMe(e, ['gtam', `${BR.NAMES.mode} em andamento: você assiste até a próxima partida.`]);
      return false;
    }
    if (p.st === 'plane' || p.st === 'gf' || p.st === 'air') return true;
    e.respawnAt = Infinity; e.needRs = false; return false;
  }
  brSpawnPoint(e) {
    const S = this.br, p = S.players.get(e.id), T = this.T;
    if (p && p.st === 'plane') { const q = planeAt(S.route, T); return { x: q.x, y: q.y, z: q.z, yaw: Math.atan2(S.route.dx, S.route.dz) }; }
    if (p && p.st === 'gf') {
      const f = S.gulag.fight, side = f && f.b === e.id ? 1 : 0, g = gulagSpawn(side);
      return { x: g.x, y: this.P.groundAt(g.x, g.z, g.y + 0.5), z: g.z, yaw: side ? -Math.PI / 2 : Math.PI / 2 };
    }
    const z = zoneAt(S.zone, T), pt = this.brZonePoint(z, 0.7); // volta do Gulag: salta de novo num ponto da zona atual
    return { x: pt.x, y: BR.REDEPLOY_Y, z: pt.z, yaw: Math.atan2(z.cur.x - pt.x, z.cur.z - pt.z) };
  }
  brZonePoint(z, k = 0.8) {
    const [hx, hz] = this.map.size;
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * z.cur.r * k;
      const x = clamp(z.cur.x + Math.cos(a) * r, -hx + 3, hx - 3), zz = clamp(z.cur.z + Math.sin(a) * r, -hz + 3, hz - 3);
      if (!outsideZone(z, x, zz)) return { x, z: zz };
    }
    return { x: clamp(z.cur.x, -hx + 3, hx - 3), z: clamp(z.cur.z, -hz + 3, hz - 3) };
  }
  equipBR(e) {
    const gun = this.brSt(e) === 'gf' ? this.brGun : PISTOL; // ilha: só a Pistolinha · Gulag: a arma do duelo (a mesma pros dois)
    e.primary = e.nextPrimary = gun; e.secondary = e.nextSecondary = PISTOL; e.melee = e.nextMelee = KNIFE;
    e.slots = [gun, PISTOL, KNIFE]; e.weapon = gun; e.knifeMode = false; e.mg = null; e.kit = {};
    e.mag = WEAPONS.map((x) => x.mag); e.reserve = WEAPONS.map((x) => x.reserve); resetDrums(e); e.reload = null; e.reloadEnd = 0;
    e.nades = 0; e.shocks = 0; e.stunUntil = 0; e.flashUntil = 0; e.lastShockT = -99; resetShield(e); if (gun === EGG_W) e.eggAt = this.T;
    clearDownFlags(e); e.downBy = 0;
    this.toMe(e, ['skn', 0]);
    if (e.power) { e.power = null; } this.toMe(e, ['bpw', '', 0, 0]); e.webUntil = 0; e.slowUntil = 0;
  }
  // ---------- BR duo: caído, levantar e sangrar ----------
  brMate(e) { return this.br && e ? this.ents.get(brMateOf(this.br, e.id)) || null : null; }
  brStanding(e) { return !!(e && e.alive && !e.down && this.brIsland(e)); }
  brWantDown(t) { return !t.down && !t.zt && this.brSt(t) === 'ground' && this.brStanding(this.brMate(t)); } // só cai (em vez de morrer) com o parceiro de pé na ilha
  brDowned(t) {
    t.hp = BR.DUO.downHp; t.downUntil = this.T + BR.DUO.bleed; t.downBy = t.lastAttacker || 0; t.brAloneAt = 0;
    if (t.bot) { t.target = null; t.wp = null; t.path = null; t.vel.x = t.vel.z = 0; }
    const m = this.brMate(t); if (m) this.toMe(m, ['gtam', `${t.name} caiu! Chega perto e segure L pra levantar`]);
    this.brDirty = true;
  }
  stepBRDown(dt) {
    if (!this.brDuo || this.br.over) return;
    for (const t of this.ents.values()) {
      if (!t.down || !t.alive) continue;
      const m = this.brMate(t);
      if (!this.brStanding(m)) { // parceiro caiu, morreu ou foi pro Gulag: ninguém pra levantar
        t.brAloneAt = t.brAloneAt || this.T;
        if (this.T - t.brAloneAt >= BR.DUO.alone) { this.brBleed(t); continue; }
      } else t.brAloneAt = 0;
      if (m && m.bot) m.revHold = this.brStanding(m) && Math.hypot(m.pos.x - t.pos.x, m.pos.z - t.pos.z) <= DOWN.range && Math.abs(m.pos.y - t.pos.y) <= DOWN.reachY;
      const mem = t.brDownMem || (t.brDownMem = { allDownAt: 0 });
      const res = stepDowned(m ? [t, m] : [t], dt, this.T, (a, b) => this.P.losClear(a, b), mem);
      for (const x of res.up) { this.completeRevive(x); this.brDirty = true; if (m) m.revHold = m.bot ? false : m.revHold; }
      for (const x of res.bleed) this.brBleed(x);
    }
  }
  brBleed(t) {
    if (!t || !t.alive || !t.down) return;
    const a = this.ents.get(t.downBy) || null;
    t.hp = 0; this.kill(t, a && a !== t ? a : null, a ? a.weapon : W_ZONE, false);
  }
  brJump(e, p) {
    const S = this.br, q = jumpPoint(S.route, this.T);
    p.st = 'air'; p.airAt = this.T; p.chute = false; e.brWant = false;
    e.pos = { x: q.x, y: q.y, z: q.z }; e.vel = { x: 0, y: 0, z: 0 }; e.onGround = false; e.lastUpd = this.now(); e.lastKnock = this.T;
    this.toMe(e, ['pos', arr3(e.pos)]); this.pushHist(e);
    if (e.bot) { const m = this.brMate(e); const mp = m && (m.brLand || (this.brIsland(m) ? m.pos : null)); e.brLand = mp ? { x: mp.x + rand(-3, 3), y: 0, z: mp.z + rand(-3, 3) } : this.brLandingSpot(); } // duo: cai perto do parceiro
    this.brDirty = true;
  }
  brLandingSpot() {
    const z = zoneAt(this.br.zone, this.T);
    for (let i = 0; i < 16; i++) { const n = this.nav.randomNode(); if (n && n.y < BR.GULAG.y - 20 && !outsideZone(z, n.x, n.z)) return { x: n.x, y: n.y, z: n.z }; }
    const pt = this.brZonePoint(z, 0.8); return { x: pt.x, y: 0, z: pt.z };
  }
  brBotAir(b, p, dt) {
    const tgt = b.brLand || b.pos, dx = tgt.x - b.pos.x, dz = tgt.z - b.pos.z, d = Math.hypot(dx, dz);
    const alt = b.pos.y - this.P.groundAt(b.pos.x, b.pos.z, b.pos.y + 0.2);
    if (!p.chute && autoChute(alt)) { p.chute = true; this.brDirty = true; }
    const hs = (p.chute ? BR.FALL.horizChute : BR.FALL.horizFree) * SPEED;
    b.vel.x = d > 0.6 ? (dx / d) * hs : 0; b.vel.z = d > 0.6 ? (dz / d) * hs : 0;
    b.vel.y = airVertical(b.vel.y, alt, p.chute, dt); b.fly = 1;
    if (d > 0.6) b.yaw = Math.atan2(dx, dz);
    this.P.moveEntity(b, dt); b.fly = 0;
    if (b.onGround || this.T - p.airAt > BR.FALL.maxAir) this.brLanded(b, p);
  }
  brBotEngage(b, o, d) {
    if (b.brCalm) return false; // só testes: bot parado pra foto
    if (o.id === b.lastAttacker || this.brSt(b) === 'gf') return true; // apanhou ou está no Gulag: briga
    const p = this.br.players.get(b.id);
    if (p && this.T - (p.landAt || 0) < 20 && b.slots[0] === PISTOL) return false; // primeiros 20 s em terra: loot
    return d <= 30;
  }
  brLanded(e, p) {
    p.st = 'ground'; p.landAt = this.T; p.chute = false; e.fly = 0; this.brDirty = true;
    if (e.bot) { e.wp = null; e.path = null; e.vel.x = e.vel.z = 0; }
  }
  brEvent(e, ev) {
    const S = this.br, p = S && S.players.get(e.id); if (!p || S.over) return;
    const k = ev[0];
    if (k === 'brj') { if (p.st === 'plane' && e.alive) { if (planeCanJump(S.route, this.T)) this.brJump(e, p); else e.brWant = true; } return; } // ainda fora do mapa: salta assim que entrar
    if (k === 'brc') { // paraquedas: sem valor = abre (cliente antigo) · 1 = abre · 0 = fecha. Perto do chão (FALL.chuteAt) não fecha
      if (p.st !== 'air' || !e.alive) return;
      const want = ev.length > 1 ? !!ev[1] : true;
      const alt = e.pos.y - this.P.groundAt(e.pos.x, e.pos.z, e.pos.y + 0.2);
      const next = want || autoChute(alt);
      if (p.chute !== next) { p.chute = next; this.brDirty = true; }
      return;
    }
    if (k === 'brr') { const d = obj3(ev[1]); if (d) this.brThrow(e, p, d); }
    if (k === 'mtv') this.brMotoUse(e, ev[1] | 0);
  }
  motoOf(e) { return e && this.brMotos ? motoOfRider(this.brMotos, e.id) : null; }
  brMotoUse(e, id) {
    if (!this.brMotos || !e.alive || this.brSt(e) !== 'ground') return;
    const cur = this.motoOf(e);
    if (cur) { this.brMotoDrop(e, cur); return; }
    const m = id ? this.brMotos.find((x) => x.id === id) : nearestMoto(this.brMotos, e.pos);
    if (!m || !m.alive || m.rider) return;
    if (!motoHasFuel(m)) { this.toMe(e, ['mo', m.id, e.id, 2]); return; }
    if (Math.hypot(m.x - e.pos.x, m.z - e.pos.z) > MOTO.mountR + 0.4) return;
    m.rider = e.id; m.spd = 0; e.motoIn = { throttle: 0, steer: 0 };
    e.pos = { x: m.x, y: m.y, z: m.z }; e.vel = { x: 0, y: 0, z: 0 }; e.onGround = true;
    this.toMe(e, ['pos', arr3(e.pos)]); this.events.push(['mo', m.id, e.id, 1]);
  }
  brMotoDrop(e, m = this.motoOf(e)) {
    if (!m || !e) return;
    m.rider = 0; m.spd *= 0.3; e.motoIn = null;
    const spot = dismountSpot(m, this.P);
    e.pos = { x: spot.x, y: spot.y, z: spot.z }; e.vel = { x: 0, y: 0, z: 0 };
    this.toMe(e, ['pos', arr3(e.pos)]); this.events.push(['mo', m.id, e.id, 0]);
  }
  hurtMoto(m, amount, by) {
    if (!m || !m.alive || !(amount > 0)) return;
    m.hp -= amount; this.events.push(['mh', m.id, Math.max(0, Math.round(m.hp)), by ? by.id : 0]);
    if (m.hp > 0) return;
    m.hp = 0; m.alive = false; m.spd = 0;
    const rider = m.rider ? this.ents.get(m.rider) : null;
    m.rider = 0;
    const c = motoCenter(m);
    this.events.push(['bm', 0, 'm', arr3(c)]);
    if (rider && rider.alive) {
      rider.motoIn = null; rider.lastKnock = this.T;
      const killer = by && by !== rider && !this.friends(rider, by) ? by : rider; // a explosão fere o piloto mesmo se o tiro veio da dupla
      this.damage(rider, MOTO.boomDmg, killer, W_MOTO, false, false, null, 0, c);
      if (rider.alive) { const spot = dismountSpot(m, this.P); rider.pos = { x: spot.x, y: spot.y, z: spot.z }; rider.vel = { x: 0, y: 0, z: 0 }; this.toMe(rider, ['pos', arr3(rider.pos)]); }
    }
    for (const t of this.live()) {
      if (!t.alive || t === rider) continue;
      const d = Math.hypot(t.pos.x - m.x, t.pos.z - m.z); if (d > MOTO.boomRadius) continue;
      this.damage(t, MOTO.boomNear * (1 - d / MOTO.boomRadius), by || rider, W_MOTO, false, false, null, 0, c);
    }
  }
  stepBRMotos(dt) {
    if (!this.brMotos) return;
    for (const m of this.brMotos) {
      if (!m.alive) continue;
      const rider = m.rider ? this.ents.get(m.rider) : null;
      if (m.rider && (!rider || !rider.alive || this.brSt(rider) !== 'ground')) { if (rider) this.brMotoDrop(rider, m); else m.rider = 0; }
      if (m.rider && rider) {
        drainMotoFuel(m, dt);
        const input = rider.bot ? { throttle: 0, steer: 0 } : (rider.motoIn || { throttle: 0, steer: 0 });
        stepMoto(m, motoHasFuel(m) ? input : { throttle: 0, steer: input.steer || 0 }, dt, this.P);
        const f = motoFwd(m.yaw); rider.pos = { x: m.x, y: m.y, z: m.z }; rider.vel = { x: f.x * m.spd, y: 0, z: f.z * m.spd }; rider.onGround = true; rider.yaw = m.yaw + Math.PI;
        for (const v of ramVictims(m, this.live(), this.T)) {
          if (this.friends(rider, v) || !this.brVulnerable(v)) continue;
          if (this.motoOf(v)) this.brMotoDrop(v);
          m.hitAt[v.id] = this.T;
          const kn = ramKnock(m, v); v.lastKnock = this.T;
          if (v.bot) { v.vel.x += kn.x; v.vel.z += kn.z; v.vel.y = Math.max(v.vel.y, kn.y); v.onGround = false; } else this.toMe(v, ['kn', arr3(kn)]);
          this.damage(v, ramDamage(v.hpCap), rider, W_MOTO, false, false, null, 0, motoCenter(m));
        }
      } else if (Math.abs(m.spd) > 0.05) { m.spd *= Math.max(0, 1 - 3 * dt); stepMoto(m, { throttle: 0, steer: 0 }, dt, this.P); }
    }
  }
  brThrow(e, p, d) {
    const f = this.br.gulag.fight, G = BR.GULAG;
    if (p.st !== 'gq' || !f || this.T - p.lastRock < G.rockCd) return;
    p.lastRock = this.T;
    const seat = this.brSeat(e.id), o = { x: seat.x, y: seat.y + 1.5, z: seat.z }, n = norm(d);
    const r = { id: this.projId++, by: e.id, ox: o.x, oy: o.y, oz: o.z, x: o.x, y: o.y, z: o.z, vx: n.x * G.rockSpeed, vy: n.y * G.rockSpeed + 2, vz: n.z * G.rockSpeed, t: 0 };
    this.brRocks.push(r);
    this.events.push(['brk', r.id, e.id, [r2(o.x), r2(o.y), r2(o.z)], [r2(r.vx), r2(r.vy), r2(r.vz)]]);
  }
  brSeat(id) {
    const gq = [...this.br.players.values()].filter((p) => p.st === 'gq').map((p) => p.id).sort((a, b) => a - b);
    return standSeat(Math.max(0, gq.indexOf(id)));
  }
  stepBRRocks(dt) {
    const f = this.br.gulag.fight, G = BR.GULAG;
    const duel = f ? [this.ents.get(f.a), this.ents.get(f.b)].filter((x) => x && x.alive) : [];
    this.brRocks = this.brRocks.filter((r) => {
      stepRock(r, dt);
      for (const t of duel) {
        if (!rockHits(r, center(t, 1.0), G.rockR + 0.35)) continue;
        const dmg = f && this.T >= f.startAt ? rockDamage(t.hp) : 0; // pedra incomoda, mas nunca mata
        if (dmg > 0) { t.hp -= dmg; resetRegen(t); this.events.push(['h', t.id, r.by, Math.max(1, Math.round(t.hp)), 0, dmg, 0, [r2(r.ox), r2(r.oy), r2(r.oz)]]); }
        const h = Math.hypot(r.vx, r.vz) || 1, K = G.rockKnock, kn = { x: (r.vx / h) * K, y: 2, z: (r.vz / h) * K };
        if (t.bot) { t.vel.x += kn.x; t.vel.z += kn.z; t.vel.y = Math.max(t.vel.y, kn.y); t.onGround = false; } else this.toMe(t, ['kn', arr3(kn)]);
        t.lastKnock = this.T;
        this.events.push(['brx', r.id, t.id]);
        return false;
      }
      if (r.y < G.y - 2 || r.t > 4) { this.events.push(['brx', r.id, 0]); return false; }
      return true;
    });
  }
  brBotRocks() {
    const S = this.br, f = S.gulag.fight; if (!f || this.T < f.startAt) return;
    for (const p of S.players.values()) {
      if (p.st !== 'gq') continue;
      const b = this.ents.get(p.id); if (!b || !b.bot || this.T < (b.brRockAt || 0)) continue;
      b.brRockAt = this.T + rand(2.5, 5.5);
      const tgt = this.ents.get(Math.random() < 0.5 ? f.a : f.b); if (!tgt || !tgt.alive) continue;
      const seat = this.brSeat(b.id), o = { x: seat.x, y: seat.y + 1.5, z: seat.z }, c = center(tgt, 1.0);
      const tt = Math.hypot(c.x - o.x, c.z - o.z) / BR.GULAG.rockSpeed;
      this.brThrow(b, p, { x: c.x - o.x + rand(-1, 1), y: c.y - o.y + 7 * tt * tt - 2 * tt, z: c.z - o.z + rand(-1, 1) }); // compensa a gravidade da pedra (14 m/s²)
    }
  }
  brZoneGoal(b) {
    if (this.brSt(b) !== 'ground') return null;
    const z = zoneAt(this.br.zone, this.T), c = z.stage === 'wait' && z.left < 25 ? z.next : z.cur; // perto de fechar: já vai pra próxima
    if (Math.hypot(b.pos.x - c.x, b.pos.z - c.z) <= Math.max(2, c.r * 0.8)) return null;
    if (!b.brZg || b.brZg.x !== c.x || b.brZg.z !== c.z) b.brZg = { x: c.x, y: this.P.groundAt(c.x, c.z, 30), z: c.z }; // alvo estável: o nav não recalcula a rota todo tick
    return b.brZg;
  }
  brBotGoal(b) {
    const st = this.brSt(b);
    if (st === 'gf') { const G = BR.GULAG; return { x: G.x + rand(-6, 6), y: G.y, z: G.z + rand(-6, 6) }; }
    if (st !== 'ground') return null;
    const m = this.brDuo && !b.down ? this.brMate(b) : null;
    if (m && m.alive && this.brSt(m) === 'ground' && (m.down || Math.hypot(m.pos.x - b.pos.x, m.pos.z - b.pos.z) > 28)) return { x: m.pos.x, y: m.pos.y, z: m.pos.z }; // duo: vai levantar o parceiro / não se afasta demais
    if (b.slots && b.slots[0] === PISTOL) { // só com a Pistolinha: vai na arma mais perto
      let best = null, bd = 45;
      for (const g of this.ground) { const d = Math.hypot(g.x - b.pos.x, g.z - b.pos.z) + Math.abs(g.y - b.pos.y) * 2; if (d < bd) { bd = d; best = g; } }
      if (best) return { x: best.x, y: this.P.groundAt(best.x, best.z, best.y + 0.2), z: best.z };
    }
    const z = zoneAt(this.br.zone, this.T);
    for (let i = 0; i < 12; i++) { const n = this.nav.randomNode(); if (n && n.y < BR.GULAG.y - 20 && !outsideZone(z, n.x, n.z)) return { x: n.x, y: n.y, z: n.z }; }
    return null;
  }
  brApply(ev) {
    const k = ev[0], N = BR.NAMES, ent = (id) => this.ents.get(id);
    this.brDirty = true;
    if (k === 'gulag') { const e = ent(ev[1]); if (e) this.toMe(e, ['gtam', `Você caiu! Vai pro ${N.gulag}: ganhe o duelo e volte pra ilha. Clique pra tacar pedra.`]); }
    else if (k === 'fight') {
      this.brGun = rollX1Weapon(this.brGun, (i) => weaponOn(i, this.cfg.weapons));
      for (const id of [ev[1], ev[2]]) { const e = ent(id); if (e) this.spawn(e); }
      const a = ent(ev[1]), b = ent(ev[2]);
      this.events.push(['brm', `${N.gulag}: ${a ? a.name : '?'} × ${b ? b.name : '?'} · ${WEAPONS[this.brGun] ? WEAPONS[this.brGun].short : ''}`]);
    } else if (k === 'gwin' || k === 'return') {
      const e = ent(ev[1]);
      if (e) { this.spawn(e); this.toMe(e, ['gtam', k === 'gwin' ? `Ganhou o ${N.gulag}! Salta de novo na zona.` : `Ninguém pra duelar no ${N.gulag}: você volta pra ilha.`]); }
      if (k === 'gwin') { const w = ent(ev[1]), l = ent(ev[2]); this.events.push(['brm', `${w ? w.name : '?'} venceu o ${N.gulag}${l ? ' contra ' + l.name : ''}`]); }
    } else if (k === 'out') {
      const e = ent(ev[1]);
      if (e) {
        e.respawnAt = Infinity; e.needRs = false;
        if (e.alive) this.kill(e, null, W_ZONE, false); // perdeu no tempo do Gulag (ou a fila fechou): sai de cena
        this.toMe(e, ['gtam', ev[2] ? `${N.out} · ${ev[2]}º lugar` : `${N.out} · sua dupla segue viva`]);
      }
    } else if (k === 'close') this.events.push(['brm', `O ${N.gulag} fechou: agora cair é eliminação`]);
    else if (k === 'over') { this.brOverAt = this.T || 0.001; const w = ent(ev[1]); this.events.push(['brm', `${N.victory}: ${w ? w.name : '—'}`]); }
  }
  stepBRMode() {
    const S = this.br; if (!S) return;
    const T = this.T, dt = clamp(T - (this.lastBrT ?? T), 0, 0.25); this.lastBrT = T;
    const R = S.route, q = planeAt(R, T), canJump = planeCanJump(R, T), last = routeDist(R, T) >= R.inTo;
    for (const p of S.players.values()) {
      const e = this.ents.get(p.id); if (!e) continue;
      if (p.st === 'plane') {
        if (!e.alive) continue;
        e.pos = { x: q.x, y: q.y, z: q.z }; e.vel = { x: 0, y: 0, z: 0 }; e.onGround = false; e.lastUpd = this.now();
        const mate = e.bot && S.duo ? this.brMate(e) : null;
        const want = e.brWant || (e.bot && routeDist(R, T) >= (e.brJumpAt ?? R.inFrom)) || (mate && !mate.bot && this.brSt(mate) !== 'plane');
        if ((want && canJump) || last) this.brJump(e, p); // fim da rota: ejeta quem ficou
      } else if (p.st === 'air' && e.alive) {
        if (e.bot) this.brBotAir(e, p, dt);
        else if (e.onGround && T - p.airAt > 0.4) this.brLanded(e, p);
        else if (T - p.airAt > BR.FALL.maxAir) { e.pos.y = this.P.groundAt(e.pos.x, e.pos.z, e.pos.y + 0.2); this.toMe(e, ['pos', arr3(e.pos)]); this.brLanded(e, p); }
      }
    }
    // gás: dano por segundo fora da zona (só na ilha)
    const z = zoneAt(S.zone, T);
    if (!S.over) for (const p of S.players.values()) {
      if (p.st !== 'ground' && p.st !== 'air') continue;
      const e = this.ents.get(p.id); if (!e || !e.alive) continue;
      const d = zoneDamage(z, e.pos.x, e.pos.z, dt); if (d <= 0) { e.brGasAcc = 0; continue; }
      e.brGasAcc = (e.brGasAcc || 0) + d;
      if (e.brGasAcc >= 1) { const n = Math.floor(e.brGasAcc); e.brGasAcc -= n; this.damage(e, n, null, W_ZONE, false); }
    }
    this.stepBRRocks(dt); this.brBotRocks(); this.stepBRDown(dt); this.stepBRMotos(dt);
    for (const ev of stepBR(S, T, z, (id) => { const x = this.ents.get(id); return x && x.alive ? x.hp : 0; })) this.brApply(ev);
    if (this.brDirty || T - this.brSentT >= 1) { this.events.push(['br', packBR(S, T)]); this.brSentT = T; this.brDirty = false; }
    if (S.over && this.brOverAt && T - this.brOverAt >= 4) this.pendingEnd = true; // 4 s de festa antes do placar
  }
  // ---------- BR: poderes raros dos baús (1 arma + 1 poder: o slot de poder é separado das armas) ----------
  brSetChute(e) { const p = this.br && this.br.players.get(e.id); if (!p) return; const ck = chuteIndex(e.chute || 'classico'); if (p.ck !== ck) { p.ck = ck; this.brDirty = true; } }
  brChestOpened(g, by) {
    if (!g.chest || g.opened) return; g.opened = true;
    const pw = this.brForcePower || rollPowerDrop(); this.brForcePower = '';
    if (!pw) return;
    this.brSpawnPower(pw, { x: g.x, y: g.y, z: g.z }, 0);
    if (by && !by.bot) this.toMe(by, ['gtam', '✨ O baú soltou um poder raro: ' + POWERS[pw].icon + ' ' + POWERS[pw].name + '!']);
  }
  brSpawnPower(pw, pos, ignoreId, n = 0) {
    if (!powerOf(pw)) return null;
    const row = { id: this.projId++, pw, n: n | 0, x: r2(pos.x), y: r2(pos.y), z: r2(pos.z), ignore: ignoreId || 0, until: ignoreId ? this.T + 0.8 : 0 };
    (this.brPowerItems || (this.brPowerItems = [])).push(row);
    this.events.push(['bpd', row.id, pw, row.x, row.y, row.z]);
    return row;
  }
  brDropPower(t) {
    const s = t.power; t.power = null; this.toMe(t, ['bpw', '', 0, 0]);
    if (!s || !(s.n > 0)) return;
    const y = this.P.groundAt(t.pos.x, t.pos.z, t.pos.y + 0.4);
    this.brSpawnPower(s.id, { x: t.pos.x, y: (Number.isFinite(y) ? y : t.pos.y) + 0.9, z: t.pos.z }, t.alive ? t.id : 0, s.n);
  }
  brGrabPower(e, id) {
    if (!this.br || !e || !e.alive || e.down || this.br.over || !this.brIsland(e)) return;
    const L = this.brPowerItems || [], i = L.findIndex((g) => g.id === id); if (i < 0) return;
    const g = L[i]; if (g.ignore === e.id && this.T < g.until) return;
    const dx = e.pos.x - g.x, dz = e.pos.z - g.z;
    if (dx * dx + dz * dz > POWER_GRAB_R * POWER_GRAB_R || Math.abs(e.pos.y - g.y) > 1.9) return;
    L.splice(i, 1); this.events.push(['bpx', g.id]);
    if (e.power) this.brDropPower(e); // outro poder: troca só o poder (a arma fica)
    e.power = newPowerSlot(g.pw); if (g.n > 0) e.power.n = Math.min(e.power.n, g.n);
    this.toMe(e, ['bpw', ...packPowerSlot(e.power)]);
    this.toMe(e, ['gtam', 'Poder: ' + POWERS[g.pw].icon + ' ' + POWERS[g.pw].name + ' · Q usa']);
  }
  brPush(t, v) { t.lastKnock = this.T; if (t.bot) { t.vel.x += v.x; t.vel.z += v.z; t.vel.y = Math.max(t.vel.y, v.y); t.onGround = false; } else this.toMe(t, ['kn', arr3(v)]); }
  brUsePower(e, oA, dA) {
    const s = e && e.power, o = obj3(oA), d0 = obj3(dA);
    const reject = () => { if (e) this.toMe(e, ['bpw', ...packPowerSlot(e.power)]); };
    if (!this.br || this.br.over || !e.alive || e.down || !s || !o || !d0 || vlen(d0) < 1e-6 || !this.eyeOk(e, o)) return reject();
    const st = this.brSt(e); if (st !== 'ground' && st !== 'air') return reject();
    if (!canUsePower(s, this.T)) return reject();
    const P = powerOf(s.id), d = norm(d0), T = this.T;
    spendPower(s, T);
    const cands = [...this.ents.values()].filter((t) => t !== e && t.alive && (t.bot || t.connected) && !t.zt && !this.friends(t, e) && this.brVulnerable(t)).map((t) => ({ ent: t, pos: t.pos, scale: stanceScale(t.crouch) }));
    const wall = this.P.rayWorld(o, d, P.range), wallD = wall == null ? Infinity : wall;
    const at = (L) => ({ x: o.x + d.x * L, y: o.y + d.y * L, z: o.z + d.z * L });
    if (s.id === 'venom') {
      const hit = aimTarget(o, d, cands, { range: P.range, wallD, pad: P.pad });
      const end = hit ? center(hit.ent, 1.1) : at(Math.min(P.range, wallD));
      this.events.push(['bpf', e.id, 'venom', arr3(o), arr3(end), hit ? hit.ent.id : 0]);
      if (hit) {
        const t = hit.ent; this.damage(t, P.dmg, e, P.w, false);
        if (t.alive) {
          if (!(t.stunUntil > T)) t.stunAt = T; t.stunUntil = Math.max(t.stunUntil || 0, T + P.stun); t.slowUntil = T + P.slow;
          this.brPush(t, venomPull(e.pos, t.pos)); if (t.bot) { t.target = e; t.wp = null; t.path = null; }
          this.toMe(t, ['bps', 'venom', P.slow, P.stun]);
        }
      }
    } else if (s.id === 'teia') {
      const hit = aimTarget(o, d, cands, { range: P.range, wallD, pad: P.pad });
      if (hit) {
        const t = hit.ent; t.webUntil = T + P.wrap; if (t.bot) { t.vel.x = t.vel.z = 0; t.wp = null; t.path = null; }
        this.events.push(['bpf', e.id, 'teia', arr3(o), arr3(center(t, 1.0)), t.id, r2(P.wrap)]);
        this.toMe(t, ['bps', 'teia', P.wrap, 0]);
      } else if (wall != null) {
        const anchor = at(wall);
        this.events.push(['bpf', e.id, 'teia', arr3(o), arr3(anchor), 0, 0]);
        this.brPush(e, webZip(center(e, 1.0), anchor, P)); // grapple: puxa quem lançou até a ancoragem
        this.toMe(e, ['bps', 'zip', 0.9, 0]);
      } else this.events.push(['bpf', e.id, 'teia', arr3(o), arr3(at(P.range)), 0, 0]);
    } else if (s.id === 'ciclope') {
      const hits = beamTargets(o, d, cands, { range: P.range, wallD });
      const end = at(Math.min(P.range, wallD));
      this.events.push(['bpf', e.id, 'ciclope', arr3(o), arr3(end), hits.length ? hits[0].ent.id : 0, hits.map((h) => h.ent.id)]);
      const kn = beamKnock(d, P.knock);
      for (const h of hits) { const t = h.ent; this.damage(t, P.dmg, e, P.w, false); if (t.alive) { this.brPush(t, kn); if (t.bot && !t.target) t.target = e; } }
    } else if (s.id === 'thanos') {
      const hit = aimTarget(o, d, cands, { range: P.range, wallD, pad: P.pad, padPerM: P.padPerM });
      const t = hit ? hit.ent : null, end = t ? center(t, 1.0) : at(Math.min(wallD, 150));
      this.events.push(['bpt', e.id, t ? t.id : 0, arr3(o), arr3(end), t ? arr3(t.pos) : null]);
      if (t) {
        if (this.brDuo && t.down) { t.down = false; t.downFinal = true; }
        this.kill(t, e, P.w, false); // morte na hora: shared/battle-royale.js onDeath manda pro Gulag (se ainda tem direito) ou elimina
      } else this.toMe(e, ['gtam', '🫰 Errou o estalo! A Manopla se desfez.']);
    }
    if (!(s.n > 0)) e.power = null;
    this.toMe(e, ['bpw', ...packPowerSlot(e.power)]);
    this.brDirty = true;
  }
  testBr(e, m) { // só testes (ALLOW_TEST=1)
    const S = this.br; if (!S) return;
    if (m.op === 'zone') S.zone.start -= clamp(+m.s || 0, 0, 2000); // adianta o gás
    else if (m.op === 'power') { if (powerOf(m.pw)) { e.power = newPowerSlot(m.pw); this.toMe(e, ['bpw', ...packPowerSlot(e.power)]); } } // teste: dá o poder direto
    else if (m.op === 'powerDrop') { if (powerOf(m.pw)) this.brSpawnPower(m.pw, { x: e.pos.x + 1, y: this.P.groundAt(e.pos.x + 1, e.pos.z, e.pos.y + 0.5) + 0.9, z: e.pos.z }, 0); }
    else if (m.op === 'chestPower') { this.brForcePower = powerOf(m.pw) ? m.pw : ''; } // teste: o próximo baú aberto solta este poder
    else if (m.op === 'place') { const t = this.ents.get(m.id | 0), q = obj3(m.p); if (t && q) { t.pos = { ...q }; t.vel = { x: 0, y: 0, z: 0 }; if (t.bot) { t.wp = null; t.path = null; t.brCalm = !!m.calm; } else this.toMe(t, ['pos', arr3(t.pos)]); const p = S.players.get(t.id); if (p && p.st !== 'ground' && p.st !== 'out' && p.st !== 'gq') this.brLanded(t, p); this.pushHist(t); } }
    else if (m.op === 'god') { e.brGod = !!m.on; }
    else if (m.op === 'gun') { const W = WEAPONS[m.w | 0]; if (W && e.alive) { const r = takeGun(e, { w: m.w | 0, skin: '', mag: W.mag, reserve: W.reserve }); if (r.ok) { this.pushWw(e); this.pushGuns(e); } } } // teste: arma na mão
    else if (m.op === 'info') this.toMe(e, ['brt', [...S.players.values()].map((p) => [p.id, p.st, r2(p.airAt || 0)])]); // teste: estado do servidor (quem saltou quando)
    else if (m.op === 'replane') { for (const p of S.players.values()) { const x = this.ents.get(p.id); if (x && x.alive && (p.st === 'air' || p.st === 'ground')) p.st = 'plane'; } S.route.delay = this.T + clamp(+m.s || 3, 0, 30); S.zone.start = Math.max(S.zone.start, planeEndT(S.route)); this.brDirty = true; } // teste lento: segura o avião até os clientes carregarem
    else if (m.op === 'jumpNow') { const p = S.players.get(e.id); if (p && p.st === 'plane') { S.route.delay -= Math.max(0, S.route.inFrom / S.route.speed - (this.T - S.route.delay)); this.brJump(e, p); } }
    else if (m.op === 'kill') { const t = this.ents.get(m.id | 0) || e; const a = m.by ? this.ents.get(m.by | 0) : null; if (t.alive) this.kill(t, a && a !== t ? a : null, a ? a.weapon : W_ZONE, false); }
    else if (m.op === 'fightEnd') { if (S.gulag.fight) S.gulag.fight.endsAt = this.T; }
    else if (m.op === 'soloWait') { BR.GULAG.soloWait = clamp(+m.s || 30, 0.5, 120); }
    else if (m.op === 'hp') { const t = this.ents.get(m.id | 0) || e; if (t.alive) t.hp = clamp(+m.hp || 1, 1, 100); }
    else if (m.op === 'down') { const t = this.ents.get(m.id | 0) || e; if (t.alive && this.brDuo && this.brWantDown(t)) { t.hp = 1; this.enterDown(t); } } // duo: derruba (teste)
    else if (m.op === 'mateHere') { const b = this.brMate(e); if (b && b.alive) { b.pos = { x: e.pos.x + 1.6, y: e.pos.y, z: e.pos.z + 1.2 }; b.vel = { x: 0, y: 0, z: 0 }; const p = S.players.get(b.id); if (p && p.st !== 'ground' && p.st !== 'out') this.brLanded(b, p); b.wp = null; b.path = null; } } // duo: parceiro do lado (teste)
    this.brDirty = true;
  }
  toMe(e, ev) { if (e.bot) return; if (!this.personal.has(e.id)) this.personal.set(e.id, []); this.personal.get(e.id).push(ev); }
  hearSteps(dt) {
    const bots = [];
    for (const e of this.ents.values()) if (e.bot && !e.zt) bots.push(e);
    if (!bots.length) return;
    for (const e of this.ents.values()) {
      if (this.motoOf(e) || !takeFootstep(e, dt)) continue;
      noteFootstep(bots, e, this.T, (b, w) => !this.friends(b, w));
    }
  }
  // ---------- laço do servidor (20 Hz) ----------
  tick() {
    if (this.state !== 'playing') return;
    if (this.cd) {
      this.advanceCountdown();
      if (this.cd) { this.T = 0; this.purge(); this.sendSnapshot(); return; }
    }
    const t = this.now(); let dt = clamp(t - this.lastTick, 0, 0.25); this.lastTick = t; const frameDt = dt;
    this.T = t - this.t0; this.purge();
    this.hearSteps(frameDt);
    if (this.adoors) {
      for (const ev of this.adoors.step(this.live(), dt)) this.events.push(ev);
    }
    if (this.P.setMovers && (this.mapId === 'posto-nevasca' || isHistoria(this.cfg.mode) || this.adoors)) {
      const movers = this.mapId === 'posto-nevasca' ? nevascaSolids(this.T) : [];
      if (this.inv && this.inv.egg && this.inv.egg.chavi && this.inv.egg.chavi.locked) movers.push(linkDoorSolid());
      if (this.adoors) movers.push(...this.adoors.solids());
      this.P.setMovers(movers);
    }
    while (dt > 1e-4) { const h = Math.min(TICK, dt); dt -= h; for (const e of this.ents.values()) if (e.bot && !e.zt) this.updateBot(e, h); this.stepSabers(h); if (this.inv) this.inv.step(h); this.stepProjectiles(h); this.stepHelis(h); this.stepGunships(); }
    this.stepNukes(); if (this.gas) this.stepGas(); if (this.compMode || this.br) this.stepGround(); if (this.br) this.stepBRMode();
    for (const e of this.ents.values()) {
      if (!e.alive && (e.bot || e.connected) && this.T >= e.respawnAt && !(this.gfMode && !allowsRespawn(this.gf)) && !(e.needRs && !e.rsReq && this.T < e.respawnAt + RS_SAFETY) && !(e.pendingTeam && this.now() - (e.pendingSince || 0) < PENDING_WAIT)) { if (e.pendingTeam) { e.pendingTeam = false; this.syncBots(); } this.spawn(e); }
      if (e.bot) this.pushHist(e);
      if (!e.bot && e.alive) this.progressReload(e);
      if (this.training && !e.bot && e.alive) { // munição de reserva infinita e Copo Bomba volta sozinho
        for (const w of e.slots) e.reserve[w] = WEAPONS[w].reserve;
        if (e.nades < NADE.max && this.T - (e.lastNadeT ?? -9) > TRAIN.nadeRefill) e.nades = NADE.max;
        if (powerOn('stun', this.cfg.powers) && !(e.shocks > 0) && this.T - (e.lastShockT ?? -99) > SHOCK.trainRefill) { e.shocks = 1; this.toMe(e, ['skn', 1]); } // pau de choque volta em 10 s
      }
    }
    this.updatePickups(); this.updateBacons();
    { const rt = clamp(this.T - (this.lastRegenT ?? this.T), 0, 0.25); this.lastRegenT = this.T; if (!this.x1Mode && !this.compMode && !this.gfMode) for (const e of this.ents.values()) if (!e.zt) regenStep(e, this.T, rt, isHistoria(this.cfg.mode) ? caldoTune(e) : null); }
    if (this.zone) this.updateZone(TICK_DT(this));
    if (this.bomb) this.updateBomb(clamp(this.T - (this.lastBombT ?? this.T), 0, 0.25)); this.lastBombT = this.T;
    if (this.gf) this.updateGf(clamp(this.T - (this.lastGfT ?? this.T), 0, 0.25)); this.lastGfT = this.T;
    if (this.survival) { this.stepBox(); this.stepDown(frameDt); }
    for (const e of this.ents.values()) { const jet = !!e.jet, big = !!e.big; stepCheats(e, this.T, e.onGround); if (jet && !e.jet) this.toMe(e, ['gtam', e.jetGlide ? 'Jetpack acabou · descendo devagar' : 'Jetpack acabou']); if (big && !e.big) this.toMe(e, ['gtam', 'Voltou ao tamanho normal']); }
    this.sendSnapshot();
    if (this.pendingEnd || this.T >= this.timeLimit) { this.pendingEnd = false; this.endMatch(); }
  }
  sendSnapshot() {
    const cd = this.countdownInfo();
    const snap = { ...(cd ? { cd } : {}), t: 's', T: r2(this.T), d: this.zoneArr() || undefined, ts: this.cfg.mode === 'tdm' ? [this.teamScore[0], this.teamScore[1]] : undefined, iv: this.inv ? this.inv.stateArr() : undefined, b: this.bomb ? packBomb(this.bomb) : undefined, g: this.gf ? packGunfight(this.gf) : undefined, mo: this.brMotos ? packMotos(this.brMotos) : undefined, e: [...this.ents.values()].filter((e) => e.bot || e.connected).map((e) => { const [gf, jl, bl] = packCheats(e, this.T); return [e.id, r2(e.pos.x), r2(e.pos.y), r2(e.pos.z), r2(e.yaw), r2(e.pitch), e.down ? DOWN.pistol : e.weapon,
      (e.alive ? 1 : 0) | (this.T < e.invulnUntil ? 2 : 0) | (e.onGround ? 4 : 0) | ((e.bot ? e.reloadEnd > this.T : !!e.reload) ? 8 : 0) | (e.regenOn ? 16 : 0), Math.round(e.hp), e.ping, r2(e.crouch), isShieldW(e.slots[0]) ? (e.shieldBroken ? 0 : Math.round(e.shieldHp ?? SHIELD.hp)) : -1, e.down ? 1 : 0, e.down ? r2(e.revP || 0) : 0, e.down ? (e.revBy | 0) : 0, gf, r2(jl), r2(bl)]; }), ev: this.events };
    this.events = [];
    this.io.broadcast(snap);
    for (const [id, evs] of this.personal) this.io.send(id, { t: 'p', ev: evs }); this.personal.clear();
  }
  updateZone(dt) {
    const z = this.zone, got = stepZone(z, zoneCounts(z, this.live()), dt);
    if (got >= 0) {
      this.teamScore[got]++; for (const e of this.live()) if (e.alive && e.team === got && inZone(z, e.pos)) { e.caps++; this.cq(e, 'cap'); }
      const nz = newZoneState(pickZone(this.nav, z)); this.zone = nz;
      this.events.push(['zc', got, this.teamScore[0], this.teamScore[1], [r2(nz.x), r2(nz.y), r2(nz.z)], [...this.live()].filter((e) => e.caps).map((e) => [e.id, e.caps])]);
      if (this.teamScore[got] >= DOM.WIN_CAPS) this.pendingEnd = true;
    }
  }
  // Modo Bomba: rodadas, plantar/desarmar, explosão (regras em shared/bomb.js; eventos 'bb' pros clientes)
  updateBomb(dt) {
    const S = this.bomb, live = this.live();
    for (const ev of stepBomb(S, live, this.T, dt, this.bombL.sites)) {
      this.events.push(['bb', ...ev]);
      if (ev[0] === 'plant' || ev[0] === 'defuse') { const e = this.ents.get(ev[1]); if (e) { e.caps++; this.cq(e, ev[0]); if (ev[0] === 'plant') e.cpl = (e.cpl | 0) + 1; else e.cdf = (e.cdf | 0) + 1; if (this.compMode) { payObj(e, ev[0]); this.pushGr(e); } } }
      else if (ev[0] === 'win') { for (const e of live) if (!e.bot && e.team === ev[1]) this.cq(e, 'rw'); if (this.compMode) { payRound(live, ev[1]); for (const e of live) this.pushGr(e); } }
      else if (ev[0] === 'boom') { const pl = this.ents.get(ev[4]); for (const v of blastVictims(S, live, { x: ev[1], y: ev[2], z: ev[3] })) this.kill(v, pl && pl !== v && !this.friends(pl, v) ? pl : null, W_BOMB, false); }
      else if (ev[0] === 'round') { this.bombRoundStreaks(); this.nades = []; this.tacs = []; this.rockets = []; this.blades = []; this.ground = []; this.events.push(['wc']); for (const e of live) { if (this.compMode) { compEnterRound(e, S.round); this.pushGuns(e); } if (!e.pendingTeam) this.spawn(e); if (this.compMode) this.pushGr(e); } }
      else if (ev[0] === 'over') this.pendingEnd = true;
    }
  }
  pushGuns(e) {
    if (!e) return;
    const g = e.guns || {};
    this.events.push(['gns', e.id, g.pistol || '', g.p90 || '', g.carabina || '', g.rifle || '', g]);
  }
  pushWw(e) {
    if (!e) return;
    const s = e.slots || [PISTOL, PISTOL, KNIFE], w = e.weapon;
    this.events.push(['ww', e.id, s[0], s[1], s[2], w, e.mag ? (e.mag[w] | 0) : 0, e.reserve ? (e.reserve[w] | 0) : 0]);
  }
  spawnGround(packed, pos, ignoreId) {
    if (!packed) return;
    const id = this.projId++;
    const row = { id, w: packed.w, skin: packed.skin || '', mag: packed.mag | 0, reserve: packed.reserve | 0, x: pos.x, y: pos.y, z: pos.z, ignore: ignoreId || 0, until: ignoreId ? this.T + 0.7 : 0 };
    this.ground.push(row);
    this.events.push(['wd', id, row.w, row.skin, row.mag, row.reserve, row.x, row.y, row.z]);
  }
  dropDeath(t) {
    const id = deathGun(t);
    if (id < 0) return;
    const packed = dropFromHand(t, id) || packGun(t, id);
    const y = this.P.groundAt(t.pos.x, t.pos.z, t.pos.y + 0.4);
    this.spawnGround(packed, { x: +t.pos.x.toFixed(2), y: +(y + 0.14).toFixed(2), z: +t.pos.z.toFixed(2) }, 0);
    this.pushWw(t);
  }
  dropPrimary(e) {
    if (!this.compMode || !e.alive) return;
    const id = primaryGun(e);
    if (id < 0) { this.toMe(e, ['grn', 'Sem arma principal.']); return; }
    const packed = dropFromHand(e, id);
    const spot = tossSpot(e.pos, e.yaw, e.pitch, (x, z, y) => this.P.groundAt(x, z, y));
    this.spawnGround(packed, spot, e.id);
    this.pushWw(e);
  }
  dropBomb(e) {
    if (!this.compMode || !this.bomb || !e.alive || this.bomb.carrier !== e.id) { this.toMe(e, ['grn', 'Você não está com o botijão.']); return; }
    const spot = tossSpot(e.pos, e.yaw, e.pitch, (x, z, y) => this.P.groundAt(x, z, y));
    const ev = releaseBomb(this.bomb, e.id, spot, this.T + 0.7);
    if (ev) this.events.push(['bb', ...ev]);
  }
  stepGround() {
    if (!this.ground || !this.ground.length) return;
    const R = 1.35;
    for (let i = this.ground.length - 1; i >= 0; i--) {
      const g = this.ground[i];
      for (const e of this.ents.values()) {
        if (!e.alive || e.zt || !e.bot) continue;
        if (g.ignore === e.id && this.T < g.until) continue;
        const dx = e.pos.x - g.x, dz = e.pos.z - g.z;
        if (dx * dx + dz * dz > R * R || Math.abs(e.pos.y - g.y) > 1.7) continue;
        const r = takeGun(e, g);
        this.ground.splice(i, 1);
        this.events.push(['wx', g.id]);
        if (this.br && g.chest) this.brChestOpened(g, e);
        if (r.ok) {
          if (r.dumped && !(this.br && r.dumped.w === PISTOL)) this.spawnGround(r.dumped, { x: g.x, y: g.y, z: g.z }, e.id);
          this.pushWw(e);
          this.pushGuns(e);
        }
        break;
      }
    }
  }
  grabGround(e, id) {
    if (!(this.compMode || this.br) || !e || !e.alive) return;
    const i = (this.ground || []).findIndex((g) => g.id === id);
    if (i < 0) return;
    const g = this.ground[i];
    if (g.ignore === e.id && this.T < g.until) return;
    const dx = e.pos.x - g.x, dz = e.pos.z - g.z;
    if (dx * dx + dz * dz > 1.35 * 1.35 || Math.abs(e.pos.y - g.y) > 1.7) return;
    const r = takeGun(e, g);
    this.ground.splice(i, 1);
    this.events.push(['wx', g.id]);
    if (this.br && g.chest) this.brChestOpened(g, e);
    if (r.ok) {
      if (r.dumped && !(this.br && r.dumped.w === PISTOL)) this.spawnGround(r.dumped, { x: g.x, y: g.y, z: g.z }, e.id); // BR: a Pistolinha trocada some (senão a parede vira depósito de pistola)
      this.pushWw(e);
      this.pushGuns(e);
      if (this.br) this.toMe(e, ['gtam', `Pegou: ${WEAPONS[g.w] ? WEAPONS[g.w].short : 'arma'}`]);
    }
  }
  pushGr(e) {
    if (!e) return;
    const s = e.slots || [e.primary, PISTOL, KNIFE];
    this.events.push(['gr', e.id, e.cash | 0, e.armor | 0, e.helmet ? 1 : 0, s[0], s[1], s[2], e.weapon, e.nades | 0, e.smokeNades | 0, e.flashNades | 0, e.defuseKit ? 1 : 0]);
  }
  compBuy(e, what) {
    if (!this.compMode || !bombFrozen(this.bomb)) { this.toMe(e, ['grn', 'A loja só abre na preparação.']); return; }
    const pistol = isPistolRound(this.bomb.round);
    const r = what === 'defuseKit' ? buyDefuseKit(e) : what === 'nade' || what === 'smoke' || what === 'flash' ? buyUtil(e, what) : typeof what === 'string' ? buyArmor(e, what) : buyWeapon(e, what | 0, pistol);
    if (!r.ok) { this.toMe(e, ['grn', r.why || 'Não deu.']); return; }
    if (r.id != null) applyBuy(e, r);
    this.pushGr(e);
  }
  // rodada nova: sequência e streaks guardados continuam; o que estava no ar acaba (Gavião sai; míssil no ar e nuke na contagem voltam pro banco)
  bombRoundStreaks() {
    for (const h of this.helis) if (h.alive) { h.alive = false; this.events.push(['hx', h.id, 0]); }
    this.helis = [];
    for (const n of this.nukes) if (n.owner.ksBank) n.owner.ksBank.nuke++;
    this.nukes = [];
    for (const e of this.ents.values()) if (e.ksMissile) { e.ksMissile = null; if (e.ksBank) e.ksBank.missile++; }
  }
  // ---------- Invasão Survival: Papada, Barraca da Sorte, armas na parede ----------
  onSurvival(e, ev) {
    if (!e.alive || e.down) return;
    if (!this.survival || !this.stations) { this.toMe(e, ['svno', 'padrao']); return; }
    const act = ev[1];
    const say = (row) => { this.events.push(row); };
    if (act === 'pap') {
      if (!nearPoint(e.pos, this.stations.papada)) { this.toMe(e, ['svno', 'longe']); return; }
      const r = tryPap(e, WEAPONS, this.T);
      if (!r.ok) { this.toMe(e, ['svno', r.reason, r.cost | 0, r.have | 0, r.tier | 0]); return; }
      e.papGun = r.weapon; e.papUntil = this.T + SURV.cook;
      say(['spap', e.id, r.weapon, r.tier, e.pts | 0, r.cost, r.line.text, r2(e.papUntil), e.purseN | 0]);
      return;
    }
    if (act === 'box') {
      if (!nearPoint(e.pos, this.stations.box)) { this.toMe(e, ['svno', 'longe']); return; }
      if (this.boxState.phase !== 'idle') { this.toMe(e, ['svno', 'ocupada']); return; }
      const pay = tryBoxPay(e);
      if (!pay.ok) { this.toMe(e, ['svno', pay.reason, pay.cost | 0, pay.have | 0]); return; }
      const weapon = isHistoria(this.cfg.mode) ? rollStoryBox(Math.random, e.weapon) : rollBox(Math.random, e.weapon);
      this.boxState = { phase: 'spin', weapon, owner: e.id, until: this.T + SURV.boxSpin };
      say(['sbox', 'spin', weapon, r2(this.boxState.until), e.id, e.pts | 0, e.purseN | 0]);
      return;
    }
    if (act === 'take') {
      const B = this.boxState;
      if (!B || B.phase !== 'offer' || B.owner !== e.id) { this.toMe(e, ['svno', 'nada']); return; }
      if (!nearPoint(e.pos, this.stations.box)) { this.toMe(e, ['svno', 'longe']); return; }
      const got = takeBox(e, B.weapon, WEAPONS);
      this.boxState = { phase: 'idle', weapon: -1, owner: 0, until: 0 };
      say(['sgun', e.id, e.slots[0], e.slots[1], e.slotOn[1] ? 1 : 0, e.weapon, e.pts | 0, got.weapon, got.how, e.purseN | 0]);
      say(['sbox', 'idle', -1, 0, 0]);
      return;
    }
    if (act === 'wall') {
      const i = ev[2] | 0, wall = this.stations.walls[i];
      if (!wall || !nearPoint(e.pos, wall)) { this.toMe(e, ['svno', 'longe']); return; }
      const r = tryWall(e, wall, WEAPONS);
      if (!r.ok) { this.toMe(e, ['svno', r.reason, r.cost | 0, r.have | 0, wall.w]); return; }
      say(['sgun', e.id, e.slots[0], e.slots[1], e.slotOn[1] ? 1 : 0, e.weapon, e.pts | 0, r.weapon, r.kind, e.purseN | 0]);
    }
  }
  stepBox() {
    const B = this.boxState; if (!B || B.phase === 'idle') return;
    if (B.phase === 'spin' && this.T >= B.until) { B.phase = 'offer'; B.until = this.T + SURV.boxHold; this.events.push(['sbox', 'offer', B.weapon, r2(B.until), B.owner, 0]); }
    else if (B.phase === 'offer' && this.T >= B.until) { this.boxState = { phase: 'idle', weapon: -1, owner: 0, until: 0 }; this.events.push(['sbox', 'idle', -1, 0, 0, 0]); }
  }
  // ---------- Modo Invasão (regras e simulação em shared/invasion.js) ----------
  makeInvasion() {
    const g = this;
    return new InvasionCore({
      T: () => g.T, P: g.P, nav: g.nav, size: g.map.size, fall: () => g.fall, botDiff: () => g.cfg.botDiff,
      survival: !!g.survival,
      story: () => isHistoria(g.cfg.mode),
      deny: (p, msg) => g.toMe(p, ['hno', msg]),
      hard: () => normInvDiff(g.cfg.invDiff) === 'hard', // Hardcore: sem cruz e sem Ressurreição (servidor manda)
      specFor: g.survival ? (w, n) => getSurvivalWaveTuning(w, n) : null,
      players: () => g.humans(),
      spawnZombie(type, pos, parts) {
        const z = g.makeEnt({ name: '', skin: SKINS[0].id, primary: 0, bot: true }); z.zt = type;
        if (parts && parts.length) z.parts = parts;
        z.name = (type === 'mutant' ? 'Docão Mutação Macabra' : (ZOMBIES[type] && ZOMBIES[type].name)) || 'Zumbi';
        z.pos = { x: pos.x, y: pos.y, z: pos.z }; z.vel = { x: 0, y: 0, z: 0 }; z.alive = true; z.team = 1; z.invulnUntil = 0; z.weapon = KNIFE; z.slots = [KNIFE]; z.hist = []; z.respawnAt = Infinity;
        z.yaw = Math.atan2(-pos.x, -pos.z); g.pushHist(z);
        return z;
      },
      spawned(z) { g.events.push(['j', g.entInfo(z)]); }, // depois do core preencher vida/tipo
      removeZombie(z) { if (g.ents.delete(z.id)) g.events.push(['l', z.id]); },
      hurtPlayer(p, dmg, src) { g.damage(p, dmg, src || { fog: true, id: 0, zt: 'fog' }, src ? KNIFE : W_NADE, false, false, src ? null : 'fog'); },
      hurtZombie(z, dmg, by, kind) { g.damage(z, dmg, by, kind === 'fall' ? W_FALL : W_NADE, false, false, kind === 'fall' ? null : 'i' + POWER_KEYS.indexOf(kind)); },
      knock(e, v) { e.lastKnock = g.T; if (e.bot) { e.vel.x += v.x; e.vel.z += v.z; e.vel.y = Math.max(e.vel.y, v.y); e.onGround = false; } else g.toMe(e, ['kn', arr3(v)]); },
      heal(p, hp) { const cap = isHistoria(g.cfg.mode) && passLv(p, 'porcao') ? passHp(passLv(p, 'porcao')) : 100; p.hp = Math.min(cap, p.hp + hp); g.toMe(p, ['heal', Math.round(p.hp)]); if (p.soul && g.inv) g.inv.cure(p); },
      revive(p, at, o) { p.needRs = false; p.rsReq = false; p.respawnAt = g.T + 0.4; p.reviveAt = at; p.reviveExact = !!(o && o.exact); p.reviveHp = (o && o.hp) || 0; }, // cruz: volta no lugar dela com meia vida
      invChanged(p) { const n = p.inv.length; if (n > (p.invSeen | 0)) g.cq(p, 'pw', n - (p.invSeen | 0)); p.invSeen = n; g.toMe(p, ['inv', p.inv.map((k) => POWER_KEYS.indexOf(k))]); },
      giveAmmo(p) { return g.refillAmmo(p); }, // caixa que o zumbi solta: o cliente espelha no 'dg'
      emit(ev) { g.events.push(ev); },
      aimOf(p) { return { o: center(p, EYE), d: modelAim(p.yaw, p.pitch) }; },
      over() { g.pendingEnd = true; },
      spawnPoints: () => {
        if (!g.survival || !g.surv) return null;
        return unlockedZombieSpawns(g.map, g.surv).map((s) => ({ x: s.x, z: s.z, y: g.P.groundAt(s.x, s.z, s.y + 0.35) })).filter((s) => !g.P.collides(s.x, s.y, s.z));
      },
      spawnAreas: () => {
        if (!g.survival || !g.surv || !g.map.survival) return [];
        return g.map.survival.areas.filter((a) => g.surv.areas.has(a.id)).map((a) => a.box);
      },
      storyBlocks: () => {
        if (!isHistoria(g.cfg.mode) || !g.survival || !g.surv || !g.map.survival) return [];
        return g.map.survival.areas.filter((a) => g.surv.areas.has(a.id)).map((a) => ({
          id: a.id,
          box: a.box,
          points: (a.zspawns || []).map((s) => ({ x: s[0], z: s[1], y: g.P.groundAt(s[0], s[1], (s[2] || 0) + 0.35) })).filter((s) => !g.P.collides(s.x, s.y, s.z)),
        }));
      },
      targetable: (p) => !!(p && !p.down),
    });
  }
  // Survival: tira a folha comprada e refaz colisão + navegação. O zumbi passa a usar a área nova.
  rebuildDoors() {
    if (!this.map || !this.surv) return;
    const solids = mapSolids(this.map).concat(closedDoorSolids(this.map, this.surv.open));
    this.P = createPhysics(solids, this.map.size, this.fall || resolveFall(this.map), this.map.bounds ? mapEdge(this.map) : null);
    const seeds = this.map.spawns.map(([x, z, y = 0]) => [x, this.P.groundAt(x, z, y + 0.3), z]);
    this.nav = buildNav({ hx: this.map.size[0], hz: this.map.size[1], spacing: this.map.navSpacing || 2, collides: this.P.collides, groundAt: this.P.groundAt, solids, topAt: this.P.topAt, seeds, extra: this.map.waypoints || [], avoid: this.map.navAvoid || [], solidsAt: this.P.solidsAt, snap: !!this.map.navSnap });
    if (this.inv) { this.inv.A.P = this.P; this.inv.A.nav = this.nav; this.inv.rev = null; for (const z of this.inv.zombies) z.node = null; }
  }
  buyDoor(e, doorId) {
    if (!this.survival || !this.surv || this.state !== 'playing' || !e || e.zt || e.down || !e.alive) return;
    const r = evaluateDoorBuy(this.map, this.surv, e, doorId);
    if (!r.ok) { if (DOOR_FAIL[r.reason]) this.toMe(e, ['doorNo', r.reason]); return; }
    const done = commitDoorBuy(this.surv, e, r.door);
    this.rebuildDoors();
    this.events.push(['door', r.door.id, e.id, e.points, done.unlocked, e.purseN | 0]);
    this.toMe(e, ['pts', e.points, -r.price, e.purseN | 0]);
  }
  killZombie(t, a, w, head, back, ks) {
    t.alive = false; t.hp = 0; t.deaths++; if (t.acct) t.sd++; t.respawnAt = Infinity;
    if (a && a !== t && !a.zt) { a.kills++; this.bumpPodium(a, t, w, head); if (this.survival && !a.bot) { const n = grantKill(a, t.zt, head); if (n) this.events.push(['spts', a.id, a.pts | 0, n, a.purseN | 0]); } if (a.acct) { a.sk++; this.cq(a, 'zk'); if (head) this.cq(a, 'zhs'); if (t.zt === 'spitter') this.cq(a, 'spit'); else if (t.zt === 'tank') this.cq(a, 'tank'); else if (isBoss(t.zt)) this.cq(a, 'boss'); } if (a.alive && ks !== 'h' && ks !== 'x') this.streakKill(a); }
    const ev = ['k', a ? a.id : 0, t.id, w === KNIFE ? PISTOL : w, head ? 1 : 0, a ? a.kills : 0, t.deaths]; if (w === KNIFE) ev.push(back ? 2 : 1);
    if (ks) { while (ev.length < 8) ev.push(0); ev.push(ks); }
    this.events.push(ev);
    this.inv.onZombieDeath(t, a);
  }
  // testes automatizados (ALLOW_TEST=1): pula pra uma wave, dá poderes, mata zumbis
  testInv(e, m) {
    const I = this.inv;
    if (m.give) { e.inv = m.give.filter((k) => POWER_KEYS.includes(k)).slice(0, INV.INV_MAX); I.A.invChanged(e); }
    if (m.wave) { for (const z of I.zombies) if (z.alive) { z.alive = false; this.ents.delete(z.id); this.events.push(['l', z.id]); } I.zombies = []; I.queue = []; I.bossPending = false; I.startWave(m.wave | 0); }
    if (m.killAll) for (const z of [...I.zombies]) if (z.alive) this.damage(z, 1e6, e, 0, false);
    if (m.clearQueue) { I.queue = []; I.bossPending = false; }
    if (m.drop) I.drop({ x: e.pos.x + 2, y: e.pos.y, z: e.pos.z }, false);
    if (m.ammoDrop) { for (const i of e.slots) { e.reserve[i] = 0; e.mag[i] = 0; if (WEAPONS[i].akimbo) setDrum(e, i, 0); } I.dropAmmo({ x: e.pos.x + 2, y: e.pos.y, z: e.pos.z }, 0); } // zera a munição e solta uma caixa de zumbi ao lado
    if (m.lives != null) e.lives = m.lives | 0;
    if (Array.isArray(m.pos)) {
      const x = +m.pos[0], z = +m.pos[2];
      const y = this.P.groundAt(x, z, ((m.pos[1] || 0) + 1));
      e.pos = { x, y, z }; e.lastKnock = this.T;
      this.toMe(e, ['pos', [r2(x), r2(y), r2(z)]]);
    }
    if (m.gun != null && this.survival && WEAPONS[m.gun | 0]) {
      const w = m.gun | 0;
      e.slots = [w, e.slots?.[1] ?? PISTOL, e.slots?.[2] ?? KNIFE];
      e.slotOn = [1, 1, 1];
      e.primary = e.nextPrimary = w; e.secondary = e.nextSecondary = e.slots[1]; e.melee = e.nextMelee = e.slots[2];
      e.weapon = w;
      if (m.mag != null) e.mag[w] = m.mag | 0;
      if (m.res != null) e.reserve[w] = m.res | 0;
      if (m.tier != null) { if (!e.pap) e.pap = {}; e.pap[w] = m.tier | 0; }
      this.events.push(['ldk', e.id, ...packKeep(e), 0]);
    }
    if (m.rs && !e.alive) { e.respawnAt = this.T; e.rsReq = true; }
    if (m.hurt) this.damage(e, m.hurt, null, 0, false);
    if (m.fog) Object.assign(I.fog, m.fog, { t0: 0, t1: 0 });
    if (m.hold) I.phaseEnd = this.T + 1e6; // segura a pausa/preparação (testes lentos)
    // só testes: junta a horda viva num anel em volta de [x, z] pra medir/fotografar com todo mundo na tela
    if (Array.isArray(m.crowd) && m.crowd.length >= 2) {
      const cx = +m.crowd[0], cz = +m.crowd[1];
      const alive = I.zombies.filter((z) => z.alive);
      alive.forEach((z, i) => {
        const a = (i / Math.max(1, alive.length)) * Math.PI * 2;
        const rad = 4 + (i % 4) * 1.15;
        const x = cx + Math.cos(a) * rad, zz = cz + Math.sin(a) * rad;
        const y = this.P.groundAt(x, zz, 2);
        z.pos = { x, y, z: zz }; z.vel = { x: 0, y: 0, z: 0 }; z.onGround = true;
        z.yaw = Math.atan2(cx - x, cz - zz);
      });
    }
  }
  // ---------- bots (mesma lógica dos bots offline, sem Three.js) ----------
  randomWaypoint(b) { if (this.br && b) { const g = this.brBotGoal(b); if (g) return g; } const n = this.nav.randomNode(); return n ? { x: n.x, y: n.y, z: n.z } : { x: rand(-10, 10), y: 0, z: rand(-10, 10) }; }
  steer(b, goal) {
    if (!b.path || !b.pathGoal || dist(b.pathGoal, goal) > 2 || this.T > b.repathAt) { b.path = this.nav.path(b.pos, goal) || []; b.pathGoal = { ...goal }; b.repathAt = this.T + rand(2.5, 3.5); }
    const P = b.path;
    while (P.length) { const n = P[0], dx = n.x - b.pos.x, dz = n.z - b.pos.z; if (dx * dx + dz * dz < 0.8 && Math.abs(n.y - b.pos.y) < 1.4) P.shift(); else break; }
    let tgt = P.length ? P[0] : goal;
    if (P.length > 1 && this.T > (b.nextShortcut || 0)) { b.nextShortcut = this.T + 0.25; const n2 = P[1]; if (Math.abs(n2.y - b.pos.y) < 0.3 && Math.abs(P[0].y - b.pos.y) < 0.3 && Math.hypot(n2.x - b.pos.x, n2.z - b.pos.z) < 3.2 && this.nav.walk(b.pos, n2) >= 0) { P.shift(); tgt = n2; } }
    const vx = tgt.x - b.pos.x, vz = tgt.z - b.pos.z, L = Math.hypot(vx, vz); return L > 0.1 ? { x: vx / L, z: vz / L } : null;
  }
  // Dominação: ponto dentro da zona pra onde o bot vai (null = já está dentro, ou modo sem zona)
  zoneGoal(b) {
    if (this.br) return this.brZoneGoal(b);
    if (this.gf && this.gf.phase === 'ot' && this.gf.zone) {
      const z = this.gf.zone, r = z.r || GF.ZONE_R;
      if (Math.hypot(b.pos.x - z.x, b.pos.z - z.z) <= r * 0.55) return null;
      if (!b.gfOff || b.gfOff.round !== this.gf.round) { const a = rand(0, Math.PI * 2), rad = rand(0, r * 0.35); b.gfOff = { round: this.gf.round, x: Math.cos(a) * rad, z: Math.sin(a) * rad }; }
      return { x: z.x + b.gfOff.x, y: z.y || b.pos.y, z: z.z + b.gfOff.z };
    }
    if (this.bomb) return botObjective(this.bomb, b, this.bombL.sites, this.live()); // Bomba: site/botijão (null = segura a posição)
    const z = this.zone; if (!z) return null;
    if (inZone(z, b.pos) && Math.hypot(b.pos.x - z.x, b.pos.z - z.z) < DOM.RADIUS * 0.7) return null;
    if (!b.zoneOff || b.zoneOff.z !== z) { const a = rand(0, Math.PI * 2), r = rand(0, DOM.RADIUS * 0.5); b.zoneOff = { z, x: Math.cos(a) * r, zz: Math.sin(a) * r }; }
    return { x: z.x + b.zoneOff.x, y: z.y, z: z.z + b.zoneOff.zz };
  }
  botWeaponFor(b, d) {
    if (this.armsMode) return b.primary;
    if (this.x1Mode || this.gfMode) return b.slots[0] ?? b.primary;
    const mind = profileOf(b), hp = b.target ? b.target.hp : 100;
    const side = b.slots[1] ?? PISTOL, pr = b.primary;
    if (isShieldW(pr)) { if (b.shieldBroken) return side; b.knifeMode = false; return d < SHIELD.holdRange ? pr : side; } // perto segura a tampa; longe saca a pistola e ela fica nas costas
    const hasAmmo = (i) => b.mag[i] > 0 || b.reserve[i] > 0;
    // faca: colado no alvo; no Cachaço só pra acabar quem já está baixo
    if (d < 3 && this.T > (b.knifeRoll || 0)) { b.knifeRoll = this.T + 1.5; b.knifeMode = hp <= mind.knifeHp && Math.random() < mind.knifeP; }
    if (b.knifeMode && d < 7) return b.slots[2] ?? KNIFE; if (d >= 7) b.knifeMode = false;
    if (b.sloppy && hasAmmo(b.weapon)) return b.weapon; // Leitão insiste na arma errada pro alcance
    if (pr === 1) return d < 14 ? pr : side;
    if (WEAPONS[pr] && WEAPONS[pr].scope) { const min = pr === 5 ? 14 : pr === 6 ? 6 : 9; return d >= min ? pr : side; }
    if (pr === 3) return d >= 6 && d <= 28 ? pr : side;
    if (pr === UZI) return d < 24 ? pr : side;
    if (pr === P90) return d < 36 ? pr : side;
    if (pr === SEMI) return d < 16 ? pr : side;
    if (pr === CORN_W) return d >= 4 && d <= 13 ? pr : side; // pipoca: nem colado nem longe
    if (WEAPONS[side] && WEAPONS[side].revolver && d < (WEAPONS[side].akimbo ? 6 : 8) && pr !== 1 && pr !== SEMI) return side; // revólver no colo; escopeta e semi ficam na primária
    return pr;
  }
  updateBot(b, dt) {
    if (!b.alive) return;
    if (this.br && (this.brSt(b) === 'plane' || this.brSt(b) === 'air')) return; // BR: avião e queda andam em stepBRMode
    if (b.down) { b.vel.x = b.vel.z = 0; b.target = null; b.useHold = false; this.P.moveEntity(b, dt); return; } // BR duo: bot caído espera o parceiro
    if (bombFrozen(this.bomb) || gunfightFrozen(this.gf)) { b.vel.x = b.vel.z = 0; b.useHold = false; return; } // Bomba e Gunfight: preparação, todo mundo parado
    if (b.dummy) { this.placeDummy(b); return; } // Treino: alvo não pensa, não mira, não atira
    if (b.reloadEnd && this.T >= b.reloadEnd) { const Ww = WEAPONS[b.weapon]; b.mag[b.weapon] = Ww.mag; if (Ww.akimbo) setDrum(b, b.weapon, Ww.mag); b.reloadEnd = 0; }
    const mind = profileOf(b);
    b.think -= dt;
    if (b.think <= 0) {
      b.think = nextThink(mind);
      b.sloppy = Math.random() < mind.wrongGun;
      let best = null, bs = 1e9; const eye = center(b, 1.5);
      for (const o of this.ents.values()) {
        if (o === b || !o.alive || (!o.bot && !o.connected) || this.friends(o, b)) continue;
        const d = dist(o.pos, b.pos);
        if (this.br && !this.brBotEngage(b, o, d)) continue; // BR: bot recém-pousado vai atrás de arma; de longe não puxa briga
        const score = considerTarget(mind, d, { attacker: o.id === b.lastAttacker, player: !o.bot, hp: o.hp });
        if (score != null && score < bs && canSpot(b, o, this.T) && this.P.losClear(eye, center(o, 1.2))) { best = o; bs = score; }
      }
      if (b.stunUntil > this.T || b.flashUntil > this.T) best = null; // levou choque ou flash: não trava alvo
      if (best !== b.target) { b.target = best; b.aim = 0; }
      if (best) {
        b.lastSeen = { ...best.pos }; b.lastSeenAt = this.T;
        refreshCover(mind, b, best.pos, () => this.nav.randomNode(), (a, c) => this.P.losClear(a, c), this.T);
        if (!(b.coverUntil > this.T)) refreshFlank(mind, b, best.pos, dist(best.pos, b.pos), this.T);
        else { b.flankUntil = 0; b.flankGoal = null; }
        const W = WEAPONS[b.weapon]; if (W && W.mag && wantPanicReload(mind, b.mag[b.weapon] / W.mag) && !b.reloadEnd) b.reloadEnd = this.T + W.reload;
      } else if (mind.nadeFlush && b.nades > 0 && b.lastSeen && this.T - b.lastSeenAt < mind.nadeFlush && this.T > b.nextNade && Math.random() < mind.nadeP) {
        this.botThrow(b, { pos: b.lastSeen, vel: { x: 0, y: 0, z: 0 } }); // copo no último lugar visto, não através da parede
      }
    }
    if (b.target && !b.target.alive) b.target = null;
    const t = b.target; let mx = 0, mz = 0, desiredYaw = b.yaw;
    const face = (x, z) => Math.atan2(x, z); // yaw do modelo (o boneco olha pra +z)
    if (t) {
      let tx = t.pos.x - b.pos.x, tz = t.pos.z - b.pos.z; const d = Math.hypot(tx, tz) || 1; tx /= d; tz /= d; desiredYaw = face(tx, tz);
      const want = this.botWeaponFor(b, d); if (want !== b.weapon && !b.reloadEnd) { b.weapon = want; b.nextFire = Math.max(b.nextFire, this.T + 0.35); }
      const range = (BOT_RANGE[b.weapon] || 10) + mind.rangeBias;
      const zg = this.zoneGoal(b);
      const coverOn = b.coverUntil > this.T && b.coverGoal;
      const flankOn = !coverOn && b.flankUntil > this.T && b.flankGoal;
      if (zg) { const st = this.steer(b, zg); if (st) { mx += st.x * 1.5; mz += st.z * 1.5; } } // Dominação: vai pra zona atirando
      else if (this.zone || this.bomb || (this.gf && this.gf.phase === 'ot')) { /* dentro da zona / no objetivo: segura a posição, só strafe */ }
      else if (coverOn) { const st = this.steer(b, b.coverGoal); if (st) { mx += st.x; mz += st.z; } } // ferido: some da linha de visão
      else if (flankOn) { const st = this.steer(b, b.flankGoal); if (st) { mx += st.x; mz += st.z; } } // dá a volta em vez de correr reto
      else if (Math.abs(t.pos.y - b.pos.y) > 1.2 && d > 3) { const st = this.steer(b, t.pos); if (st) { mx += st.x; mz += st.z; } }
      else if (isSaber(b.weapon)) { const reach = (saberProfile(WEAPONS[b.weapon]) || { reach: 2.4 }).reach; if (d > reach - 0.15) { mx += tx; mz += tz; } this.botSaberThink(b, t, d); }
      else if (isKnife(b.weapon) || (WEAPONS[b.weapon] && WEAPONS[b.weapon].melee)) { if (d > 1.1) { mx += tx; mz += tz; } } // faca: cola no alvo
      else if (isShieldW(b.weapon)) { if (d > 1.8) { mx += tx; mz += tz; } } // tampa: chega na porrada
      else if (this.gfMode && WEAPONS[b.weapon] && WEAPONS[b.weapon].rocket && d < 9) { mx -= tx; mz -= tz; } // bazuca: não entra na própria explosão
      else if (this.gfMode && WEAPONS[b.weapon] && WEAPONS[b.weapon].key === 'canhao' && d < 8) { mx -= tx; mz -= tz; } // canhão: não cola no alvo
      else if (d > range + 3) { mx += tx; mz += tz; } else if (d < range - 3) { mx -= tx; mz -= tz; }
      const faceShield = raisedAt(t, t.yaw, b.pos);
      b.strafeT -= dt; if (b.strafeT <= 0) { const s = rollStrafe(mind); b.strafeDir = s.dir; b.strafeT = s.t; if (s.jump && b.onGround) b.vel.y = JUMP; }
      if (mind.burstStop && b.aim > b.reaction * 0.75 && this.T >= (b.burstAt || 0)) { b.holdUntil = this.T + mind.burstStop; b.burstAt = this.T + mind.burstEvery; }
      const stopping = this.T < (b.holdUntil || 0); // contra-strafe: para um instante pra o tiro sair reto
      if (!coverOn && !stopping) { const sideStep = mind.strafeW * (faceShield ? 2 : 1); mx += tz * b.strafeDir * sideStep; mz += -tx * b.strafeDir * sideStep; }
      let nade = nadeChoice(mind, b, d, t.pos.y - b.pos.y, this.T);
      if (faceShield && nade === 'wait' && Math.random() < SHIELD.botNade) nade = 'throw';
      if (nade === 'throw') this.botThrow(b, t); else if (nade === 'wait') b.nextNade = this.T + nadeWaitFor(mind);
      b.aim += dt;
      let diff = desiredYaw - b.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      const scopeWait = scopeDelay(mind, b.weapon, !!(WEAPONS[b.weapon] && WEAPONS[b.weapon].scope));
      if (b.aim > b.reaction + scopeWait && Math.abs(diff) < mind.aimGate) this.botShoot(b, t, d);
    } else {
      this.botShootHeli(b); // sem alvo no chão: atira no Gavião inimigo que estiver à vista (como os bots offline)
      let goal = null;
      const near = (type, maxD) => this.pickups.filter((p) => p.active && p.type === type && dist(p.pos, b.pos) < maxD).sort((a, c) => dist(a.pos, b.pos) - dist(c.pos, b.pos))[0];
      const hp = b.hp < 45 ? near('health', 1e9) : null, np = !hp && b.nades < 2 ? near('grenade', 22) : null;
      const zg = this.zoneGoal(b);
      let bc = null; if (b.hp < 60) { let bd = 12; for (const x of this.bacons) { if (x.id === b.id || this.T - x.born < BACON_ITEM.from || Math.abs(x.y - b.pos.y) >= BACON_ITEM.dy) continue; const d = dist(x, b.pos); if (d < bd) { bd = d; bc = x; } } }
      const heardFresh = b.heard && this.T - b.heardAt < mind.hearMemory;
      const seenFresh = b.lastSeen && this.T - b.lastSeenAt < mind.memory;
      if (bc) goal = bc; else if (hp && b.hp < 30 && !this.gfMode) goal = hp.pos; else if (zg) goal = zg; else if (this.zone || this.bomb || (this.gf && this.gf.phase === 'ot')) goal = b.pos; else if (hp && !this.gfMode) goal = hp.pos; else if (np && !this.gfMode) goal = np.pos;
      else if (heardFresh && (!seenFresh || b.heardAt >= b.lastSeenAt)) goal = { x: b.heard.x, y: b.heard.y || b.pos.y, z: b.heard.z };
      else if (seenFresh) goal = b.lastSeen;
      else { if (!b.wp) b.wp = this.randomWaypoint(b); goal = b.wp; }
      const gx = goal.x - b.pos.x, gz = goal.z - b.pos.z;
      if (Math.hypot(gx, gz) < 1.5 && Math.abs(goal.y - b.pos.y) < 1.5 && !(bc && Math.hypot(gx, gz) > 0.1)) {
        if (goal === b.wp) b.wp = null; else if (goal === b.lastSeen) b.lastSeenAt = -99; else if (b.heard && goal.x === b.heard.x && goal.z === b.heard.z) b.heardAt = -99;
      }
      else { const st = this.steer(b, goal) || { x: gx / Math.hypot(gx, gz), z: gz / Math.hypot(gx, gz) }; mx = st.x; mz = st.z; desiredYaw = face(st.x, st.z); }
      const W = WEAPONS[b.weapon];
      if (W && W.revolver) { if (ammoLow(b, b.weapon) && !b.reloadEnd) b.reloadEnd = this.T + W.reload; }
      else if (W && W.mag && wantSafeReload(mind, b.mag[b.weapon] / W.mag) && !b.reloadEnd) b.reloadEnd = this.T + W.reload;
    }
    if (b.useHold) { mx = 0; mz = 0; } // plantando/desarmando: fica parado
    const sp = BOT_SPEED * moveScale(WEAPONS[b.weapon], b.weapon, KNIFE, MELEE.speedMul) * (b.stunUntil > this.T ? SHOCK.slow : 1) * (b.webUntil > this.T ? POWERS.teia.wrapSlow : b.slowUntil > this.T ? 0.45 : 1) * (b.brCalm ? 0 : 1), ml = Math.hypot(mx, mz); if (ml > 0) { mx = mx / ml * sp; mz = mz / ml * sp; }
    const dashing = b.saber && this.T < b.saber.dashUntil;
    if (b.shieldDashUntil > this.T) { const spc = SHIELD.charge.speed; b.vel.x = Math.sin(b.yaw) * spc; b.vel.z = Math.cos(b.yaw) * spc; } // investida: 13,5 m/s na frente do modelo, acima do cap da arma
    else if (dashing) { const rate = (b.saber.dashDist || 0) / Math.max(0.05, b.saber.dashDur || 0.16); b.vel.x = b.saber.dashDir.x * rate; b.vel.z = b.saber.dashDir.z * rate; }
    else { const acc = b.onGround ? 10 : 3; b.vel.x += (mx - b.vel.x) * Math.min(1, acc * dt); b.vel.z += (mz - b.vel.z) * Math.min(1, acc * dt); }
    const blocked = this.P.moveEntity(b, dt);
    if (this.mapId === 'posto-nevasca') {
      const ride = rideShift(b.pos, this.T, dt);
      if (ride) {
        b.pos.x = ride.x; b.pos.y = ride.floor ? ride.y : Math.max(ride.y, b.pos.y); b.pos.z = ride.z;
        if (ride.floor) { b.vel.y = 0; b.onGround = true; }
      }
    }
    if (b.alive && fellOff(this.fall, b.pos.y, this.map)) { this.kill(b, null, W_FALL, false); return; }
    if (blocked) { b.stuck += dt; if (b.onGround) b.vel.y = JUMP; if (b.stuck > 1.2) { b.wp = this.randomWaypoint(); b.path = null; b.lastSeenAt = -99; b.strafeDir *= -1; b.stuck = 0; b.stuckCount = (b.stuckCount || 0) + 1; } }
    else b.stuck = Math.max(0, b.stuck - dt);
    let d = desiredYaw - b.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); b.yaw += d * Math.min(1, dt * mind.turn);
    if (!this.x1Mode) for (const i of b.slots) if (b.reserve[i] < WEAPONS[i].mag && !(WEAPONS[i].rocket && b.reserve[i] > 0)) b.reserve[i] = WEAPONS[i].reserve;
  }
  botSaberThink(b, t, d) {
    const prof = saberProfile(WEAPONS[b.weapon]); if (!prof || b.stunUntil > this.T || b.flashUntil > this.T || this.spawnShielded(b)) return;
    const st = ensureSaber(b);
    const skill = botSkill(b.reaction, b.accuracy);
    if (this.T >= (b.saberPlanUntil || 0)) {
      let foes = 0;
      for (const o of this.ents.values()) if (o !== b && o.alive && (o.bot || o.connected) && !this.friends(o, b) && Math.hypot(o.pos.x - b.pos.x, o.pos.z - b.pos.z) <= (prof.spin ? prof.spin.radius : 3)) foes++;
      const gun = !!(t && WEAPONS[t.weapon] && !WEAPONS[t.weapon].melee);
      b.saberPlan = botPlan(skill, {
        dist: d, dual: !!WEAPONS[b.weapon].dual, foesNear: foes, gun, hp: b.hp,
        dashReady: this.T >= st.dashReady, specialReady: this.T >= st.specialReady && !st.bladeOut,
        canBlock: this.T >= st.lockUntil && st.stam > 22, inReach: d <= prof.reach + 0.15, roll: Math.random(),
      });
      b.saberPlanUntil = this.T + (b.saberPlan.block ? b.saberPlan.blockSeconds || 0.25 : 0.28);
    }
    const plan = b.saberPlan || {};
    let block = !!plan.block;
    if (block && plan.blockSeconds <= 0.22 && st.blocking && this.T - st.blockAt > SABER_KIT.block.parry) block = false;
    if (block !== st.wantBlock) this.saberBlock(b, block);
    const forward = { x: Math.sin(b.yaw), z: Math.cos(b.yaw) };
    if (plan.dash && this.T >= st.dashReady) this.saberDash(b, ['sd', forward.x, forward.z]);
    else if (plan.special && this.T >= st.specialReady && !st.bladeOut) this.saberSpecial(b, ['ss', [forward.x, 0, forward.z]]);
    else if (plan.swing && d <= prof.reach + 0.2 && peekSwing(st, this.T, prof, 0)) {
      const sw = applySwing(st, this.T, peekSwing(st, this.T, prof, 0));
      b.nextFire = st.nextSwing;
      this.saberArc(b, center(b, EYE), forward, sw.dmg, sw.reach, sw.arc);
      this.events.push(['swg', b.id, sw.idx, b.weapon]);
    }
  }
  botShoot(b, t, d) {
    const w = WEAPONS[b.weapon];
    if (b.stunUntil > this.T || b.flashUntil > this.T || this.spawnShielded(b)) return; // atordoado, cego ou no escudo de nascimento não atira
    if (isSaber(b.weapon)) return; // o sabre age em botSaberThink (combo, bloqueio, investida, especial)
    if (w.shield) { // porrada; de vez em quando investe pra fechar (não rola o dado todo quadro)
      if (this.T < b.nextFire || b.shieldBroken) return;
      if (d > 2.4 && d < 6.5 && this.T >= (b.shieldDashAt || 0) && this.T >= (b.shieldRoll || 0)) {
        b.shieldRoll = this.T + 1.2;
        if (Math.random() < 0.35) { const o = center(b, 1.4); this.humanBash(b, 1, o, { x: Math.sin(b.yaw), y: 0, z: Math.cos(b.yaw) }); b.nextFire = this.T + 0.4; return; }
      }
      if (d > SHIELD.bash.reach + 0.35) return;
      const o = center(b, 1.4), at = center(t, 1.1);
      this.humanBash(b, 0, o, { x: at.x - o.x, y: at.y - o.y, z: at.z - o.z });
      b.nextFire = this.T + SHIELD.bash.rate;
      return;
    }
    if (this.T < b.nextFire || b.reloadEnd > this.T) return;
    if (w.melee) { // faca dos bots: mesma regra dos humanos
      if (d > MELEE.slash.range + 0.8) return;
      const kind = Math.random() < 0.3 ? 'stab' : 'slash', o = center(b, 1.5), at = center(t, 1.1);
      b.nextFire = this.T + MELEE[kind].rate * rand(1.3, 1.9); b.invulnUntil = Math.min(b.invulnUntil, this.T);
      this.melee(b, kind, o, norm({ x: at.x - o.x, y: at.y - o.y, z: at.z - o.z })); return;
    }
    const mind = profileOf(b);
    const stopping = this.T < (b.holdUntil || 0);
    const selfMoving = !stopping && Math.hypot(b.vel.x, b.vel.z) > 1.15;
    if (w.akimbo) {
      const slack = 1 + Math.max(0, ((b.accuracy || 0.05) - 0.045) * 8);
      const h = akimboReady(b, b.weapon, this.T, slack);
      if (h < 0) { if (drumsEmpty(b, b.weapon)) b.reloadEnd = this.T + w.reload; return; }
      if (mind.holdFire && selfMoving) return;
      spendRound(b, b.weapon, h); b.nextFire = this.T + w.rate * 0.45 * mind.fireMul; b.invulnUntil = Math.min(b.invulnUntil, this.T);
    } else {
      if (b.mag[b.weapon] <= 0) { b.reloadEnd = this.T + w.reload; return; }
      if (w.rocket && d < (this.gfMode ? 8 : 6)) return;
      if (w.corn && d < 4) return;
      if (mind.holdFire && selfMoving && !w.melee && !w.rocket && !w.corn && !(w.pellets > 1)) return; // Cachaço só dispara hitscan no contra-strafe
      b.mag[b.weapon]--; b.nextFire = this.T + w.rate * ([rand(2.2, 3.4), 1.4, 1.6, 1, rand(1.8, 2.6), 1.15, 1.05][b.weapon] || 1.2) * mind.fireMul; b.invulnUntil = Math.min(b.invulnUntil, this.T);
    }
    if (w.burst) { b.burstLeft = (b.burstLeft || w.burst) - 1; b.nextFire = this.T + (b.burstLeft > 0 ? w.rate : w.burstDelay * rand(1.6, 2.6)); } // FAMAS: rajada de 3 e respira
    const o = center(b, 1.3), tMoving = Math.hypot(t.vel.x, t.vel.z) > 2;
    if (w.corn) { const oo = center(b, 1.4); this.launchCorn(b, oo, cornAim(oo, { x: t.pos.x + (t.vel.x || 0) * mind.cornLead + rand(-mind.cornErr, mind.cornErr), y: t.pos.y + 0.7, z: t.pos.z + (t.vel.z || 0) * mind.cornLead + rand(-mind.cornErr, mind.cornErr) })); return; }
    if (w.rocket) { const lead = d / w.rocket.speed, at = { x: t.pos.x + (t.vel.x || 0) * lead + rand(-mind.rocketErr, mind.rocketErr), y: t.pos.y + 0.25, z: t.pos.z + (t.vel.z || 0) * lead + rand(-mind.rocketErr, mind.rocketErr) }; const oo = center(b, 1.4); this.launchRocket(b, oo, norm({ x: at.x - oo.x, y: at.y - oo.y, z: at.z - oo.z })); return; }
    // Disco, Ray e Estilingue têm range 0: o hitscan morre na boca e ninguém vê tiro. O projétil é que anda.
    if (w.disc || w.ray || w.egg) {
      const oo = center(b, 1.4);
      const at = { x: t.pos.x + (t.vel.x || 0) * 0.12 + rand(-0.3, 0.3), y: t.pos.y + (w.egg ? 0.45 + Math.min(2.2, d * 0.18) : 1.05), z: t.pos.z + (t.vel.z || 0) * 0.12 + rand(-0.3, 0.3) };
      const dir = norm({ x: at.x - oo.x, y: at.y - oo.y, z: at.z - oo.z });
      if (w.disc) this.launchDisc(b, oo, dir);
      else if (w.ray) this.launchRay(b, oo, dir);
      else this.launchEgg(b, oo, dir, 0.9);
      return;
    }
    const aimPt = hitscanAim(mind, b, t.pos, t.vel, { aimTime: b.aim, scope: !!w.scope, pellets: w.pellets, pistol: b.weapon === PISTOL || (!!w.revolver && !w.akimbo), targetMoving: tMoving, selfMoving, egged: b.eggUntil > this.T, weaponSpread: w.spread, stance: stanceScale(t.crouch) });
    if (w.akimbo) aimPt.spread *= 1.45; else if (w.revolver) aimPt.spread *= 0.72 / (mind.pistolMul || 0.9);
    const sa = !w.scope && shieldAim(b.pos, t, t.yaw, (b.reaction || 0.5) < 0.48);
    if (sa) { const off = aimOffset(t.yaw, sa.xOff); aimPt.x = t.pos.x + off.x; aimPt.y = t.pos.y + sa.y; aimPt.z = t.pos.z + off.z; }
    const base = norm({ x: aimPt.x - o.x, y: aimPt.y - o.y, z: aimPt.z - o.z });
    const spread = aimPt.spread;
    const dirs = []; for (let p = 0; p < Math.max(1, w.pellets); p++) dirs.push(norm({ x: base.x + (Math.random() - 0.5) * 2 * spread, y: base.y + (Math.random() - 0.5) * 2 * spread, z: base.z + (Math.random() - 0.5) * 2 * spread }));
    this.hitscan(b, o, dirs, b.weapon);
    if (w.scope) b.aim = b.reaction * 0.4;
  }
  botShootHeli(b) {
    if (!this.helis.length || this.T < b.nextFire || b.reloadEnd > this.T) return;
    const eye = center(b, 1.5); let hl = null, hp = null;
    for (const h of this.helis) { if (!h.alive || !this.heliFoe(h, b)) continue; const p = this.heliAt(h), d = dist(eye, p); if (d <= 62 && d >= 4 && this.P.losClear(eye, p)) { hl = h; hp = p; break; } }
    if (!hl) return;
    const w = WEAPONS[b.weapon]; if (w.melee || w.rocket || w.shield || isSaber(b.weapon)) return;
    if (w.akimbo) {
      if (drumsEmpty(b, b.weapon)) { b.reloadEnd = this.T + w.reload; return; }
      const h = akimboReady(b, b.weapon, this.T, 1.2);
      if (h < 0) return;
      spendRound(b, b.weapon, h); b.nextFire = this.T + w.rate * 0.45;
    } else {
      if (b.mag[b.weapon] <= 0) { b.reloadEnd = this.T + w.reload; return; }
      b.mag[b.weapon]--; b.nextFire = this.T + w.rate * 1.6;
    }
    b.yaw = Math.atan2(hp.x - b.pos.x, hp.z - b.pos.z);
    b.invulnUntil = Math.min(b.invulnUntil, this.T);
    const o = center(b, 1.3), base = norm({ x: hp.x - o.x, y: hp.y - o.y, z: hp.z - o.z }), sp = 0.05, dirs = [];
    for (let i = 0; i < Math.max(1, w.pellets); i++) dirs.push(norm({ x: base.x + (Math.random() - 0.5) * 2 * sp, y: base.y + (Math.random() - 0.5) * 2 * sp, z: base.z + (Math.random() - 0.5) * 2 * sp }));
    this.hitscan(b, o, dirs, b.weapon);
  }
  botThrow(b, t) {
    if (this.spawnShielded(b)) return; // escudo de nascimento: não arremessa
    const p = profileOf(b), from = center(b, 1.6), tp = t.pos, tv = t.vel || { x: 0, y: 0, z: 0 };
    const to = { x: tp.x + (tv.x || 0) * p.nadeLead + rand(-p.nadeErr, p.nadeErr), y: tp.y + 0.2, z: tp.z + (tv.z || 0) * p.nadeLead + rand(-p.nadeErr, p.nadeErr) };
    const dx = to.x - from.x, dz = to.z - from.z, T = 0.55 + Math.hypot(dx, dz) / 16, g = -NADE.grav;
    b.nades--; this.throwNade(b, from, { x: dx / T, y: (to.y - from.y + 0.5 * g * T * T) / T, z: dz / T }); b.nextNade = this.T + nadeCooldown(p);
  }
}
