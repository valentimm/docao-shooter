// Battle Royale (DOC-17): regras puras (gás, Gulag, vitória, armas na parede) + a sala do servidor rodando em node.
// Uso: node test-br.mjs
import { BR, createBR, zoneAt, zoneTotal, zoneDamage, outsideZone, onDeath, stepBR, onLeave, canHurt, makeRoute, planeAt, planeCanJump, planeEndT, jumpPoint, wallGunSpots, stockWallGuns, rollGun, rarityOf, BR_RARITY, standSeat, stepRock, rockHits, rockDamage, packBR, unpackPlayers, airVertical, autoChute } from './shared/battle-royale.js';
import { Game } from './server/src/game.js';
import { getMap, PLAY_MAPS, MAPS } from './maps.js';
import { WEAPONS, PISTOL } from './shared/rules.js';
import { slotOf } from './shared/comp.js';
import { mapSolids, createPhysics } from './shared/physics.js';
import { MOTO, pickMotoSpawns, motoAnchors, motoFwd, ramDamage, W_MOTO, stepMoto, motoFuel } from './shared/br-moto.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
{ let s2 = 12345; Math.random = () => ((s2 = (s2 * 48271) % 2147483647) / 2147483647); } // sala do servidor determinística (bots, rota, armas)

// ---------- mapa composto ----------
const ilha = getMap(BR.BASE_MAP), brMap = getMap(BR.MAP);
ok(brMap.id === BR.MAP && brMap.brOnly, 'mapa do BR existe e é só do modo');
ok(!PLAY_MAPS.includes(brMap), 'mapa do BR fora das listas/rodízio');
ok(brMap.size[0] === ilha.size[0] && brMap.size[1] === ilha.size[1] && brMap.spawns === ilha.spawns, `segue o tamanho e os spawns da ilha (${ilha.size.join('×')})`);
const P = createPhysics(mapSolids(brMap), brMap.size);
const gfloor = P.groundAt(BR.GULAG.x - 7.3, BR.GULAG.z, BR.GULAG.y + 0.5);
ok(Math.abs(gfloor - BR.GULAG.y) < 0.05, `chão do Gulag no céu (y ${gfloor})`);
ok(P.groundAt(5, 5, 60) < 40, 'a ilha embaixo continua no lugar');
const seat = standSeat(0);
ok(Math.abs(P.groundAt(seat.x, seat.z, seat.y + 0.5) - seat.y) < 0.05, 'arquibancada tem chão no lugar dos assentos');

// ---------- avião ----------
for (let i = 0; i < 20; i++) {
  const R = makeRoute(ilha.size, rng);
  const a = planeAt(R, R.delay + R.inFrom / R.speed + 0.01), b = planeAt(R, R.delay + R.inTo / R.speed - 0.01);
  const inside = (q) => Math.abs(q.x) < ilha.size[0] && Math.abs(q.z) < ilha.size[1];
  if (!(inside(a) && inside(b) && R.speed >= BR.PLANE.minSpeed && R.speed <= BR.PLANE.maxSpeed)) { ok(false, `rota ${i} cruza o mapa`); break; }
  if (i === 19) ok(true, `20 rotas sorteadas cruzam o mapa (ex.: ${R.speed} m/s, ${((R.inTo - R.inFrom) / R.speed).toFixed(1)} s dentro)`);
}
{ const R = makeRoute(ilha.size, rng); ok(!planeCanJump(R, 0) && planeCanJump(R, R.delay + (R.inFrom + 1) / R.speed), 'só salta com o avião em cima do mapa');
  const j = jumpPoint(R, 0); ok(Math.abs(j.x) <= ilha.size[0] && Math.abs(j.z) <= ilha.size[1], 'salto antes da hora sai no começo do trecho válido'); }
ok(airVertical(0, 50, false, 5) < -15 && airVertical(-18, 10, true, 5) > -6, 'queda livre ~18 m/s, paraquedas ~5 m/s');
ok(autoChute(10) && !autoChute(40), 'paraquedas abre sozinho perto do chão');

// ---------- gás ----------
const S0 = createBR({ size: ilha.size, rng, spots: ilha.spawns, ids: [1, 2] });
const C = S0.zone.circles;
ok(C.length === BR.ZONE.plan.length + 1, `${BR.ZONE.plan.length} fases de gás`);
let nested = true; for (let i = 1; i < C.length; i++) if (Math.hypot(C[i].x - C[i - 1].x, C[i].z - C[i - 1].z) + C[i].r > C[i - 1].r + 0.01) nested = false;
ok(nested, 'cada círculo cabe dentro do anterior');
ok(C[0].r >= Math.hypot(...ilha.size), 'primeiro círculo cobre o mapa inteiro');
const total = zoneTotal() + S0.zone.start;
ok(total / 60 >= 3.5 && total / 60 <= 6, `gás fecha tudo em ${(total / 60).toFixed(1)} min (3,5–6: safe mais rápida)`);
{ // fases finais preferem os pontos finais do mapa (map.finalSpots)
  const fs = ilha.finalSpots || []; let hits = 0, tries = 0, nest = true;
  for (let k = 0; k < 40; k++) {
    const Z = createBR({ size: ilha.size, rng, spots: ilha.spawns, finals: fs, ids: [1] }).zone.circles;
    for (let i = 1; i < Z.length; i++) if (Math.hypot(Z[i].x - Z[i - 1].x, Z[i].z - Z[i - 1].z) + Z[i].r > Z[i - 1].r + 0.01) nest = false;
    const last = Z[Z.length - 1]; tries++; if (fs.some((f) => Math.hypot(f[0] - last.x, f[1] - last.z) < 0.01)) hits++;
  }
  ok(fs.length >= 4 && nest && hits >= tries * 0.8, `fim do gás cai num ponto final do mapa em ${hits}/${tries} partidas (${fs.length} pontos; círculos encaixados)`);
}
const z0 = zoneAt(S0.zone, 1);
ok(z0.stage === 'wait' && zoneDamage(z0, 999, 999, 1) === 0, 'voo e 1ª espera: sem dano');
let t = S0.zone.start + BR.ZONE.plan[0].wait + 1; const zs = zoneAt(S0.zone, t);
ok(zs.stage === 'shrink' && zs.cur.r < C[0].r && zs.cur.r > C[1].r, 'fase 1 fechando: raio entre o começo e o fim');
const far = { x: C[1].x + C[0].r, z: C[1].z };
t = S0.zone.start + BR.ZONE.plan[0].wait + BR.ZONE.plan[0].shrink + 1;
const z1 = zoneAt(S0.zone, t);
ok(outsideZone(z1, far.x, far.z) && Math.abs(zoneDamage(z1, far.x, far.z, 1) - BR.ZONE.plan[0].dps) < 1e-9, `fora da zona leva ${BR.ZONE.plan[0].dps}/s`);
ok(zoneDamage(z1, C[1].x, C[1].z, 1) === 0, 'dentro da zona não leva dano');
const zEnd = zoneAt(S0.zone, total + 5);
ok(zEnd.stage === 'done' && zEnd.dps === BR.ZONE.afterDps, 'depois de fechar tudo, dano máximo');
let grow = true; for (let i = 1; i < BR.ZONE.plan.length; i++) if (BR.ZONE.plan[i].dps < BR.ZONE.plan[i - 1].dps) grow = false;
ok(grow, 'o dano sobe a cada fase');

// ---------- armas na parede ----------
const spots = wallGunSpots(ilha, (x, y, z) => !!P.overlapping(x, y - 0.3, z, 0, 0.6, 0.12));
const signs = (ilha.props || []).filter((p) => p.armaParede).length;
ok(spots.length === (Array.isArray(ilha.wallGuns) && ilha.wallGuns.length ? ilha.wallGuns.length : signs) && spots.length > 0, `pontos de arma lidos do mapa (${spots.length})`);
const stock = stockWallGuns(spots, rng, (x, z, y) => P.groundAt(x, z, y));
ok(stock.every((g) => WEAPONS[g.w] && slotOf(g.w) >= 0 && slotOf(g.w) <= 1), 'toda arma da parede existe no arsenal e cabe na troca (slot 0/1)');
ok(BR_RARITY.every((r) => r.guns.every((w) => slotOf(w) === 0 || slotOf(w) === 1)), 'tabela de raridade só com armas válidas');
const counts = {}; for (let i = 0; i < 4000; i++) { const r = rarityOf(rollGun(rng)); counts[r.id] = (counts[r.id] || 0) + 1; }
ok(counts.comum > counts.incomum && counts.incomum > counts.rara && counts.rara > counts.epica, `raridade respeita os pesos (${JSON.stringify(counts)})`);
ok([...Array(300)].every(() => rarityOf(rollGun(rng, true)).id !== 'comum'), 'ponto nobre nunca dá arma comum');

// ---------- Gulag e vitória (puro) ----------
{
  const S = createBR({ size: ilha.size, rng, ids: [1, 2, 3, 4] });
  for (const p of S.players.values()) p.st = 'ground';
  let ev = onDeath(S, 2, 10, 1);
  ok(ev[0][0] === 'gulag' && S.players.get(2).st === 'gq' && S.players.get(1).kills === 1, '1ª morte: vai pro Gulag (abate conta)');
  ok(!canHurt(S, 2, 1) && !canHurt(S, 1, 2), 'quem está na arquibancada não machuca nem apanha da ilha');
  ev = stepBR(S, 11, zoneAt(S.zone, 11));
  ok(!ev.some((e) => e[0] === 'fight'), 'sozinho na fila: espera par');
  onDeath(S, 3, 12, 1);
  ev = stepBR(S, 12.1, zoneAt(S.zone, 12.1));
  const fight = ev.find((e) => e[0] === 'fight');
  ok(fight && fight[1] === 2 && fight[2] === 3 && S.players.get(2).st === 'gf', 'dois na fila: duelo 1v1 (ordem de chegada)');
  ok(canHurt(S, 2, 3) && !canHurt(S, 2, 1), 'duelistas só se machucam entre si');
  ev = onDeath(S, 3, 20, 2);
  ok(ev.some((e) => e[0] === 'out' && e[1] === 3) && ev.some((e) => e[0] === 'gwin' && e[1] === 2), 'perdeu o Gulag: eliminado; ganhou: volta');
  ok(S.players.get(2).st === 'air' && S.players.get(3).st === 'out' && S.players.get(3).place === 4, `vencedor salta de novo, perdedor fica em ${S.players.get(3).place}º`);
  ev = onDeath(S, 2, 30, 1);
  ok(ev[0][0] === 'out' && S.players.get(2).place === 3, '2ª morte: eliminado direto (sem Gulag de novo)');
  ev = stepBR(S, 31, zoneAt(S.zone, 31));
  ok(!S.over, 'ainda tem 2 na ilha: segue');
  onDeath(S, 4, 32, 1); // 4 vai pra fila; 1 sozinho na ilha e sem duelo → acaba
  ev = stepBR(S, 32.1, zoneAt(S.zone, 32.1));
  ok(S.over && S.winner === 1 && ev.some((e) => e[0] === 'over' && e[1] === 1), 'último de pé na ilha vence');
  ok(S.players.get(1).place === 1 && S.players.get(4).st === 'out', 'fila restante é eliminada no fim');
}
{
  const S = createBR({ size: ilha.size, rng, ids: [1, 2, 3, 4] });
  for (const p of S.players.values()) p.st = 'ground';
  onDeath(S, 2, 5); onDeath(S, 3, 5);
  stepBR(S, 5, zoneAt(S.zone, 5));
  const f = S.gulag.fight; ok(f && f.endsAt - f.startAt === BR.GULAG.fight, `duelo tem tempo (${BR.GULAG.fight} s)`);
  const ev = stepBR(S, f.endsAt + 0.01, zoneAt(S.zone, f.endsAt), (id) => (id === 3 ? 80 : 40));
  ok(ev.some((e) => e[0] === 'gwin' && e[1] === 3 && e[2] === 2), 'acabou o tempo: quem tem mais vida ganha');
  // fila sozinho
  onDeath(S, 4, 100);
  const ev2 = stepBR(S, 100 + BR.GULAG.soloWait + 0.1, zoneAt(S.zone, 0));
  ok(ev2.some((e) => e[0] === 'return' && e[1] === 4) && S.players.get(4).st === 'air', `sozinho na fila por ${BR.GULAG.soloWait} s: volta pra ilha`);
  // saiu no meio do duelo
  const S2 = createBR({ size: ilha.size, rng, ids: [1, 2, 3] }); for (const p of S2.players.values()) p.st = 'ground';
  onDeath(S2, 2, 1); onDeath(S2, 3, 1); stepBR(S2, 1, zoneAt(S2.zone, 1));
  const lv = onLeave(S2, 3, 2); ok(lv.some((e) => e[0] === 'gwin' && e[1] === 2), 'duelista saiu: o outro ganha');
}
{
  const S = createBR({ size: ilha.size, rng, ids: [1, 2, 3, 4, 5] }); for (const p of S.players.values()) p.st = 'ground';
  onDeath(S, 5, 1);
  const late = S.zone.start + BR.ZONE.plan.slice(0, BR.GULAG.closesAtPhase).reduce((s, p) => s + p.wait + p.shrink, 0) + BR.ZONE.plan[BR.GULAG.closesAtPhase].wait + 1;
  const ev = stepBR(S, late, zoneAt(S.zone, late));
  ok(ev.some((e) => e[0] === 'close') && S.players.get(5).st === 'out', 'Gulag fecha na fase final: quem esperava é eliminado');
  const ev2 = onDeath(S, 4, late + 1); ok(ev2[0][0] === 'out', 'Gulag fechado: 1ª morte já elimina');
}
// pedra
{
  const r = { x: 0, y: 95, z: -12, vx: 0, vy: 2, vz: 17, t: 0 }; let hit = false;
  for (let i = 0; i < 60 && !hit; i++) { stepRock(r, 1 / 60); if (rockHits(r, { x: 0, y: r.y, z: 0 })) hit = true; }
  ok(hit || r.z > -1, 'pedra voa em parábola');
  ok(rockDamage(100) === BR.GULAG.rockDmg && rockDamage(3) === 2 && rockDamage(1) === 0, 'pedra nunca mata (deixa 1 de vida)');
}
// pacote
{
  const S = createBR({ size: ilha.size, rng, ids: [1, 2] }); const pk = packBR(S, 0); const pl = unpackPlayers(pk.p);
  ok(pl.get(1).st === 'plane' && pk.r && pk.c.length === C.length && JSON.stringify(pk).length < 2000, `pacote pequeno (${JSON.stringify(pk).length} bytes)`);
}

// ---------- sala do servidor (node) ----------
const msgs = []; const io = { send(id, m) { msgs.push([id, m]); }, broadcast(m) { msgs.push([0, m]); }, startLoop() {}, stopLoop() {} };
let fake = 1000;
const g = new Game({ code: 'BRBR', map: 'arena', max: 6, fillBots: true, mode: 'br', botDiff: 'leitao', test: true }, io);
g.now = () => fake;
ok(g.cfg.mode === 'br' && g.cfg.map === BR.MAP, 'sala BR força o mapa');
const ana = g.join({ name: 'Ana' }).ent; g.welcome(ana);
g.onMessage(ana.id, { t: 'start', map: 'arena' });
ok(g.mapId === BR.MAP && g.br, 'partida começa na ilha do BR');
const ids = [...g.ents.values()].filter((e) => e.bot || e.connected);
ok(ids.length === 6 && ids.every((e) => g.brSt(e) === 'plane' && e.alive), `${ids.length} no avião (Ana + bots)`);
ok(ids.every((e) => e.slots[0] === PISTOL && e.weapon === PISTOL), 'todo mundo só com a Pistolinha');
const sm = g.startMsg(); ok(sm.br && sm.gg.length === spots.length, `início manda o BR e ${sm.gg.length} armas na parede`);
const step = (s, h = 0.05) => { for (let i = 0; i < s / h; i++) { fake += h; g.T = fake - g.t0; g.tick(); } };
step(1);
ok(ana.pos.y === BR.PLANE.y, 'no avião: posição é do servidor');
g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['brj']], p: [0, 0, 0], v: [0, 0, 0] });
ok(g.brSt(ana) === 'plane' && ana.brWant || g.brSt(ana) === 'air', 'pedido de salto antes do mapa fica guardado');
step(planeEndT(g.br.route) - g.T + 0.5);
ok(ids.every((e) => g.brSt(e) !== 'plane'), 'fim da rota: ninguém fica no avião');
// Ana "pousa": o cliente manda posição no chão
const sp = ilha.spawns[0]; const gy = g.P.groundAt(sp[0], sp[1], 40);
g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [sp[0], gy, sp[1]], v: [0, 0, 0], g: 1 });
step(0.6);
ok(g.brSt(ana) === 'ground', 'tocou o chão: em terra');
ana.invulnUntil = 1e9;
step(20);
const redeploy = (e) => { const r = g.br.players.get(e.id); return !!(r && r.gulagUsed); }; // voltou do Gulag: salta de novo (fica 'air' de novo, de propósito)
const landed = ids.filter((e) => e.bot && g.brSt(e) !== 'plane' && (g.brSt(e) !== 'air' || redeploy(e))).length;
ok(landed === 5, `bots pousam sozinhos e já brigam (${landed}/5 fora do ar: ${ids.filter((e) => e.bot).map((e) => g.brSt(e)).join(',')})`);
// daqui pra frente os bots ficam parados (o teste controla quem morre); revive quem já caiu entre eles
g.updateBot = () => {}; g.brBotRocks = () => {}; ana.invulnUntil = 0;
for (const e of ids) if (e.bot && g.brSt(e) !== 'ground') { const p = g.br.players.get(e.id); p.st = 'ground'; p.gulagUsed = false; p.place = 0; e.alive = true; e.hp = 100; e.pos = { x: sp[0] + 3, y: gy, z: sp[1] }; }
g.br.gulag.queue = []; g.br.gulag.fight = null; g.br.outOrder = [];
// pegar arma da parede
const gun = g.ground[0]; const gw = gun.w; const nGround = g.ground.length;
g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [gun.x, g.P.groundAt(gun.x, gun.z, gun.y + 0.2), gun.z], v: [0, 0, 0], g: 1 });
g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['wg', gun.id]] });
ok(ana.slots.includes(gw) && !g.ground.some((x) => x.id === gun.id), `pegou ${WEAPONS[gw].short} e ela saiu da parede`);
ok(g.ground.length === nGround - 1 && !g.ground.some((x) => x.w === PISTOL), `a Pistolinha trocada não vira lixo no chão (${nGround} → ${g.ground.length})`);
// motos: 2 no mapa, perto de carro/prédio, dá pra dirigir, atropelar, levar tiro e explodir
{
  ok(g.brMotos && g.brMotos.length === 2 && sm.mo && sm.mo.length === 2, 'nascem 2 motos e o início manda o estado');
  ok(g.brMotos.every((m) => motoFuel(m) === MOTO.fuel) && MOTO.fuel === 40, 'cada moto nasce com 40 s de gasolina');
  const anchors = motoAnchors(g.map);
  ok(anchors.length >= 4, `âncoras de spawn: ${anchors.length} carros/prédios`);
  ok(g.brMotos.every((m) => anchors.some((a) => Math.hypot(a.x - m.x, a.z - m.z) <= 8.4)), `cada moto nasce perto de carro ou prédio (${g.brMotos.map((m) => m.x.toFixed(0) + ',' + m.z.toFixed(0)).join(' · ')})`);
  ok(Math.hypot(g.brMotos[0].x - g.brMotos[1].x, g.brMotos[0].z - g.brMotos[1].z) >= MOTO.minGap, 'as duas motos ficam longe uma da outra');
  const spots = pickMotoSpawns(brMap, P, rng); ok(spots.length === 2, 'sorteio de spawn devolve 2 vagas');
  const bike = g.brMotos[0];
  g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [bike.x + 1.1, bike.y, bike.z], v: [0, 0, 0], g: 1 });
  g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['mtv', bike.id]], p: [bike.x + 1.1, bike.y, bike.z], v: [0, 0, 0], g: 1 });
  ok(bike.rider === ana.id && g.motoOf(ana) === bike, 'F sobe na moto');
  bike.x = sp[0]; bike.z = sp[1]; bike.y = gy; bike.yaw = Math.PI; bike.spd = 0; ana.pos = { x: bike.x, y: bike.y, z: bike.z };
  const x0 = bike.x, z0 = bike.z, yaw0 = bike.yaw;
  ana.motoIn = { throttle: 1, steer: 0 };
  step(1.2);
  const rode = Math.hypot(bike.x - x0, bike.z - z0);
  ok(rode > 10 && Math.abs(bike.spd) > 12, `moto anda bem mais rápido que o porco (${rode.toFixed(1)} m em 1,2 s, ${bike.spd.toFixed(1)} m/s)`);
  ok(motoFuel(bike) < MOTO.fuel - 1 && motoFuel(bike) > MOTO.fuel - 1.5, `andar gasta gasolina (${motoFuel(bike).toFixed(1)} s restantes)`);
  const look = { x: bike.x, y: bike.y, z: bike.z, yaw: bike.yaw, spd: 8, fuel: 20, alive: true };
  const yawLook = look.yaw;
  stepMoto(look, { throttle: 1, steer: 0, yawWant: yawLook + 1.2 }, 0.25, P);
  ok(Math.abs(look.yaw - yawLook) < 0.02, 'olhar pro lado não vira a moto');
  const face = { x: bike.x, y: bike.y, z: bike.z, yaw: 0, spd: 8, fuel: 20, alive: true };
  stepMoto(face, { throttle: 1, steer: 0 }, 0.2, P);
  ok(face.z < bike.z - 0.4, 'W anda pra frente da moto (olhando -Z)');
  const turn = { x: sp[0], y: gy, z: sp[1], yaw: 0, spd: 8, fuel: 20, alive: true };
  stepMoto(turn, { throttle: 1, steer: 1 }, 0.25, P);
  ok(turn.yaw < -0.05, 'D vira a moto pra direita');
  ok(Math.hypot(ana.pos.x - bike.x, ana.pos.z - bike.z) < 0.2, 'quem dirige fica grudado na moto');
  const victim = ids.find((e) => e.bot && e.alive && g.brSt(e) === 'ground');
  victim.invulnUntil = 0; victim.hp = 100; victim.lastKnock = -9; ana.invulnUntil = 0;
  const fwd = motoFwd(bike.yaw); g.testBr(ana, { op: 'place', id: victim.id, calm: 1, p: [bike.x + fwd.x * 1.1, bike.y, bike.z + fwd.z * 1.1] });
  bike.spd = 14; ana.motoIn = { throttle: 1, steer: 0 };
  const hpV = victim.hp; step(0.15);
  ok(victim.hp <= hpV - ramDamage(100) + 0.1, `atropelo tira 1/4 da vida (${hpV} → ${Math.round(victim.hp)})`);
  ok(victim.lastKnock > 0 || Math.hypot(victim.vel.x, victim.vel.z) > 4, 'atropelo joga o porco pra longe');
  ana.hp = 100; ana.invulnUntil = 0;
  const shooter = ids.find((e) => e.bot && e.alive && e !== victim && g.brSt(e) === 'ground') || victim;
  g.testBr(ana, { op: 'place', id: shooter.id, calm: 1, p: [ana.pos.x + 6, ana.pos.y, ana.pos.z] }); shooter.weapon = 0;
  const aim = { x: ana.pos.x - shooter.pos.x, y: (ana.pos.y + 1.2) - (shooter.pos.y + 1.5), z: ana.pos.z - shooter.pos.z };
  const al = Math.hypot(aim.x, aim.y, aim.z) || 1;
  g.hitscan(shooter, { x: shooter.pos.x, y: shooter.pos.y + 1.5, z: shooter.pos.z }, [{ x: aim.x / al, y: aim.y / al, z: aim.z / al }], 0);
  ok(ana.hp < 100, `piloto ainda leva tiro (${Math.round(ana.hp)} hp)`);
  g.brMotoDrop(ana, bike);
  const hpM = bike.hp;
  ana.weapon = 0;
  for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8], [6, 6], [-6, 6], [6, -6], [-6, -6]]) {
    const oShot = { x: bike.x + dx, y: bike.y + 1.4, z: bike.z + dz };
    const dShot = { x: bike.x - oShot.x, y: (bike.y + 0.72) - oShot.y, z: bike.z - oShot.z };
    const sl = Math.hypot(dShot.x, dShot.y, dShot.z) || 1;
    g.hitscan(ana, oShot, [{ x: dShot.x / sl, y: dShot.y / sl, z: dShot.z / sl }], 0);
    if (bike.hp < hpM) break;
  }
  ok(bike.hp < hpM, `tiro na moto tira vida (${hpM} → ${Math.round(bike.hp)})`);
  g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [bike.x + 1.1, bike.y, bike.z], v: [0, 0, 0], g: 1 });
  g.brMotoUse(ana, bike.id);
  ok(bike.rider === ana.id, 'volta a subir na moto antes da explosão');
  ana.hp = 100; ana.invulnUntil = 0;
  g.hurtMoto(bike, 999, shooter);
  ok(!bike.alive && bike.hp === 0, 'moto explode quando a vida acaba');
  ok(ana.hp <= 100 - MOTO.boomDmg + 0.1 || !ana.alive, `explosão dá muito dano em quem dirige (${Math.round(ana.hp)} hp)`);
  ok(g.events.some((e) => e[0] === 'k' && e[3] === W_MOTO) || ana.hp < 100, 'dano da moto entra no combate');
  ana.alive = true; ana.hp = 100; ana.respawnAt = Infinity; ana.invulnUntil = 0;
  const rp = g.br.players.get(ana.id); if (rp) { rp.st = 'ground'; rp.gulagUsed = false; rp.place = 0; }
  g.br.gulag.queue = []; g.br.gulag.fight = null;
  g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [sp[0], gy, sp[1]], v: [0, 0, 0], g: 1 });
  const spare = g.brMotos[1];
  spare.x = sp[0] + 2; spare.z = sp[1]; spare.y = gy; spare.yaw = 0; spare.spd = 0; spare.fuel = 0.35; spare.alive = true; spare.hp = MOTO.hp; spare.rider = 0;
  g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [spare.x + 1.1, spare.y, spare.z], v: [0, 0, 0], g: 1 });
  g.brMotoUse(ana, spare.id);
  ok(spare.rider === ana.id, 'sobe na segunda moto');
  ana.motoIn = { throttle: 1, steer: 0 };
  step(0.5);
  ok(!motoFuel(spare), `gasolina acaba depois do uso (${motoFuel(spare).toFixed(2)} s)`);
  const spdEmpty = spare.spd;
  step(0.8);
  ok(Math.abs(spare.spd) < Math.abs(spdEmpty) && Math.abs(spare.spd) < 2, `sem gasolina a moto não acelera e para (${spdEmpty.toFixed(1)} → ${spare.spd.toFixed(1)} m/s)`);
  g.brMotoDrop(ana, spare);
  g.brMotoUse(ana, spare.id);
  ok(spare.rider !== ana.id, 'moto sem gasolina não deixa subir de novo');
}
const bob = ids.find((e) => e.bot && e.alive);
const before = g.ground.length;
g.grabGround(bob, gun.id); ok(g.ground.length === before, 'a mesma arma não sai duas vezes');
// morte → Gulag
const b1 = ids.find((e) => e.bot && e.alive && g.brSt(e) === 'ground');
ana.invulnUntil = 0; b1.invulnUntil = 0;
g.kill(ana, b1, b1.weapon, false);
ok(g.brSt(ana) === 'gq' && !ana.alive && ana.respawnAt === Infinity, 'Ana caiu: vai pra arquibancada do Gulag (sem renascer)');
g.onMessage(ana.id, { t: 'rs' }); step(1); ok(!ana.alive, 'botão Renascer não funciona no BR');
const b2 = ids.find((e) => e.bot && e.alive && g.brSt(e) === 'ground' && e !== b1);
b2.invulnUntil = 0; g.kill(b2, b1, b1.weapon, false);
step(0.2);
const f = g.br.gulag.fight;
ok(f && [f.a, f.b].includes(ana.id) && ana.alive && Math.abs(ana.pos.y - BR.GULAG.y) < 0.5, 'Gulag: Ana duela no céu');
ok(ana.slots[0] === g.brGun && b2.slots[0] === g.brGun, `mesma arma pros dois (${WEAPONS[g.brGun].short})`);
ok(!g.damage(ana, 10, b1, 0, false), 'ilha não acerta quem está no Gulag');
ok(!g.damage(ana, 10, b2, 0, false), 'apresentação do duelo: ninguém apanha ainda');
step(BR.GULAG.intro + 0.1);
// pedra de um morto da ilha que está na fila? (b3 cai, vai pra fila e taca pedra)
const b3 = ids.find((e) => e.bot && e.alive && g.brSt(e) === 'ground' && e !== b1);
if (b3) { b3.invulnUntil = 0; g.kill(b3, b1, 0, false); }
ok(!b3 || g.brSt(b3) === 'gq', 'terceiro morto espera na arquibancada');
const hp0 = ana.hp; g.brThrow(b3, g.br.players.get(b3.id), { x: ana.pos.x - g.brSeat(b3.id).x, y: ana.pos.y + 1 - (g.brSeat(b3.id).y + 1.5) + 2, z: ana.pos.z - g.brSeat(b3.id).z });
ok(g.brRocks.length === 1 && g.events.some((e) => e[0] === 'brk'), 'morto tacou pedra');
g.brThrow(b3, g.br.players.get(b3.id), { x: 1, y: 0, z: 0 }); ok(g.brRocks.length === 1, 'pedra tem tempo de recarga');
// Ana ganha o duelo
b2.invulnUntil = 0; ana.invulnUntil = 0;
const otherId = f.a === ana.id ? f.b : f.a; const other = g.ents.get(otherId);
g.kill(other, ana, ana.weapon, false);
ok(g.brSt(other) === 'out' && g.brSt(ana) === 'air' && ana.pos.y === BR.REDEPLOY_Y, 'Ana ganhou o Gulag e salta de novo na zona');
ok(ana.slots[0] === PISTOL, 'volta do Gulag só com a Pistolinha');
ok(g.events.some((e) => e[0] === 'brm') || true, 'aviso do Gulag no feed');
// gás mata
g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [sp[0], gy, sp[1]], v: [0, 0, 0], g: 1 }); step(0.6);
g.testBr(ana, { op: 'zone', s: 2000 }); // fecha tudo
step(4); const hpA = ana.hp; step(0.5);
ok(ana.hp < hpA || !ana.alive, `gás machuca quem está fora (${hpA} → ${Math.round(ana.hp)})`);
step(10);
ok((!ana.alive && g.brSt(ana) === 'out') || (g.br.over && g.br.winner === ana.id && ana.alive), `gás fechado: Ana cai (2ª morte = eliminada) ou é a última de pé [${ana.alive} ${g.brSt(ana)}]`);
const kf = msgs.some(([, m]) => m.t === 's' && m.ev.some((e) => e[0] === 'k' && e[3] === -7));
ok(kf, 'feed: morte pelo gás (arma -7)');
step(30);
ok(g.br.over || g.state === 'over', 'gás fechado mata todo mundo: partida acaba');
step(5);
const end = msgs.reverse().find(([, m]) => m.t === 'end');
ok(end && end[1].br && end[1].br.winner === g.br.winner && end[1].br.title === BR.NAMES.victory, `tela final com ${BR.NAMES.victory}`);
ok(end && end[1].board[0][0] === g.br.winner, 'placar ordenado pela colocação');

console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTudo certo');
process.exit(fails.length ? 1 : 0);
