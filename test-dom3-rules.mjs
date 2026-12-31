import assert from 'node:assert/strict';
import { DOM3, capDuration, newDom3State, stepDom3, dom3TeamSpawns, dom3FlagView, dom3BotGoal, inFlag } from './shared/dom3.js';

const mkEnt = (id, team, x, y, z, alive = true) => ({ id, team, pos: { x, y, z }, alive, caps: 0 });

// 1) Initial state
{
  const s = newDom3State('nuketown');
  assert.equal(s.flags.length, 3);
  assert.deepEqual(s.flags.map((f) => f.id), ['A', 'B', 'C']);
  assert.ok(s.flags.every((f) => f.owner === -1 && f.progress === 0));
  assert.deepEqual(s.score, [0, 0]);
}

// 2) Capture durations
{
  assert.equal(capDuration(1), 10);
  assert.equal(capDuration(2), 8.5);
  assert.equal(capDuration(3), 7.0);
  assert.equal(capDuration(4), 5.5);
  assert.equal(capDuration(6), 5.5);
}

// 3) Solo capture in 10 s, alive & vertical limit check
{
  const s = newDom3State('nuketown');
  const A = s.flags[0];
  const dead = mkEnt(1, 0, A.x, 0, A.z, false);
  const upstairs = mkEnt(2, 0, A.x, 3.5, A.z, true);
  stepDom3(s, [dead, upstairs], 5);
  assert.equal(A.progress, 0, 'dead and upstairs players must not capture');

  const p1 = mkEnt(3, 0, A.x, 0, A.z, true);
  stepDom3(s, [p1], 5);
  assert.ok(Math.abs(A.progress - 0.5) < 1e-6);
  const ev = stepDom3(s, [p1], 5);
  assert.equal(A.owner, 0);
  assert.equal(A.progress, 0);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].type, 'captured');
  assert.equal(ev[0].flagId, 'A');
  assert.equal(ev[0].team, 0);
}

// 4) Multi-player capture speed (4 players = 5.5 s)
{
  const s = newDom3State('nuketown');
  const B = s.flags[1];
  const squad = [1, 2, 3, 4].map((i) => mkEnt(i, 1, B.x, 0, B.z, true));
  stepDom3(s, squad, 5.4);
  assert.equal(B.owner, -1);
  const ev = stepDom3(s, squad, 0.2);
  assert.equal(B.owner, 1);
  assert.equal(ev[0].capturers.length, 4);
}

// 5) Scoring: 1 pt every 3 s per owned flag; direct enemy takeover without neutralize; owner scores until takeover finishes
{
  const s = newDom3State('nuketown');
  const A = s.flags[0];
  A.owner = 0;
  const enemy = mkEnt(1, 1, A.x, 0, A.z, true);
  // After 9 s of enemy capturing (not yet 10 s), owner 0 still owns A and has scored 3 pts (at 3s, 6s, 9s)
  stepDom3(s, [enemy], 9);
  assert.equal(A.owner, 0);
  assert.equal(s.score[0], 3);
  assert.ok(Math.abs(A.progress - 0.9) < 1e-6);
  // 1 more second -> direct takeover to team 1 (no neutral step)
  const ev = stepDom3(s, [enemy], 1.05);
  assert.equal(A.owner, 1);
  assert.equal(ev[0].prevOwner, 0);
  assert.equal(ev[0].team, 1);
}

// 6) Contested freezes progress & owner keeps scoring
{
  const s = newDom3State('nuketown');
  const A = s.flags[0];
  A.owner = 0;
  const r = mkEnt(1, 0, A.x, 0, A.z, true);
  const b = mkEnt(2, 1, A.x, 0, A.z, true);
  // Blue gets 40% progress first
  stepDom3(s, [b], 4);
  const progBefore = A.progress;
  const scoreBefore = s.score[0];
  // Both inside for 6 s -> progress frozen, owner 0 scores 2 more points
  stepDom3(s, [r, b], 6);
  assert.equal(A.contested, true);
  assert.ok(Math.abs(A.progress - progBefore) < 1e-6);
  assert.equal(s.score[0], scoreBefore + 2);
}

// 7) Hold 3 s then decay 10%/s when nobody capturing is inside
{
  const s = newDom3State('nuketown');
  const C = s.flags[2];
  const p = mkEnt(1, 1, C.x, 0, C.z, true);
  stepDom3(s, [p], 5); // 50% progress
  assert.ok(Math.abs(C.progress - 0.5) < 1e-6);
  // Everyone leaves: 3 s hold -> still 50%
  stepDom3(s, [], 3);
  assert.ok(Math.abs(C.progress - 0.5) < 1e-6);
  // 2 s decay -> 30%
  stepDom3(s, [], 2);
  assert.ok(Math.abs(C.progress - 0.3) < 1e-6);
  // 4 more s -> 0% and capTeam reset
  stepDom3(s, [], 4);
  assert.equal(C.progress, 0);
  assert.equal(C.capTeam, -1);
}

// 8) Opposing team enters neutral flag with partial progress -> drains other side first
{
  const s = newDom3State('nuketown');
  const B = s.flags[1];
  const r = mkEnt(1, 0, B.x, 0, B.z, true);
  const b = mkEnt(2, 1, B.x, 0, B.z, true);
  stepDom3(s, [r], 4); // team 0 has 0.4
  assert.equal(B.capTeam, 0);
  stepDom3(s, [b], 2); // team 1 drains 0.2 -> team 0 still at 0.2
  assert.equal(B.capTeam, 0);
  assert.ok(Math.abs(B.progress - 0.2) < 1e-6);
  stepDom3(s, [b], 3); // drains remaining 0.2 and builds 0.1 for team 1
  assert.equal(B.capTeam, 1);
  assert.ok(Math.abs(B.progress - 0.1) < 1e-6);
}

// 9) Win at 200 points
{
  const s = newDom3State('nuketown');
  s.flags[0].owner = 0;
  s.flags[1].owner = 0;
  s.score[0] = 198;
  const ev = stepDom3(s, [], 3);
  assert.equal(s.over, true);
  assert.equal(s.winner, 0);
  assert.equal(ev.some((e) => e.type === 'over' && e.winner === 0), true);
}

// 10) Safety draw after 300 s idle
{
  const s = newDom3State('nuketown');
  const ev = stepDom3(s, [], 300);
  assert.equal(s.over, true);
  assert.equal(s.winner, -1);
  assert.equal(ev[0].reason, 'idle');
}

// 11) Team spawn sides & bot spreading
{
  const spawns = [{ x: -40, y: 0, z: 0 }, { x: -30, y: 0, z: 2 }, { x: 35, y: 0, z: 0 }, { x: 45, y: 0, z: -2 }];
  assert.ok(dom3TeamSpawns(spawns, 0).every((s) => s.x < 0));
  assert.ok(dom3TeamSpawns(spawns, 1).every((s) => s.x > 0));

  const s = newDom3State('nuketown');
  const bots = [1, 2, 3].map((i) => mkEnt(i, 0, -40, 0, i * 2, true));
  const targets = new Set();
  for (const b of bots) {
    const g = dom3BotGoal(s, b, bots);
    assert.ok(g);
    targets.add(b._dom3Target);
  }
  assert.ok(targets.size >= 2, 'bots should spread across flags, got ' + [...targets].join(','));
}

// 12) Relative flag view colors
{
  const s = newDom3State('nuketown');
  const A = s.flags[0];
  A.owner = 0;
  assert.equal(dom3FlagView(A, 0).ownerSide, 'ours');
  assert.equal(dom3FlagView(A, 1).ownerSide, 'enemy');
  A.capTeam = 1; A.progress = 0.4;
  assert.equal(dom3FlagView(A, 0).status, 'losing');
  assert.equal(dom3FlagView(A, 1).status, 'capturing');
  A.contested = true;
  assert.equal(dom3FlagView(A, 0).status, 'contested');
}

console.log('OK: all 12 dom3 rule test suites passed!');
