// ============================================================
//  Dominação estilo CoD (3 bandeiras fixas A, B, C · até 200 pontos)
//  Módulo puro (sem DOM, sem Three.js).
// ============================================================

export const DOM3 = {
  mode: 'dom3',
  map: 'nuketown',
  WIN_SCORE: 200,
  TICK_SEC: 3,          // 1 ponto por bandeira controlada a cada 3 segundos
  CAP_SOLO: 10,         // 10 s sozinho
  CAP_EXTRA_STEP: 1.5,  // -1,5 s por colega a mais dentro da zona
  CAP_MIN: 5.5,         // mínimo 5,5 s (4 ou mais jogadores)
  HOLD_SEC: 3,          // segura o progresso parcial por 3 s quando quem capturava sai
  DECAY_RATE: 0.10,     // esvazia 10% por segundo depois dos 3 s
  RADIUS: 3.2,          // raio de captura no chão (metros)
  MAX_DY: 2.6,          // limite vertical para não capturar do 2º andar
  SAFETY_DRAW_SEC: 300, // 5 min sem ninguém controlar nenhuma bandeira -> empate
};

export const isDom3 = (m) => m === DOM3.mode;

// Coordenadas verificadas na geometria real (baked) da Vila Atômica (id: nuketown):
// - A: quintal da casa verde (-X, lado do spawn oeste), chão aberto
// - B: rua norte, exatamente entre o carro amarelo (-3.53, -13.73) e os caixotes de madeira (3.07..3.84, -12.75..-13.96)
// - C: quintal da casa amarela (+X, lado do spawn leste), chão aberto
export const DOM3_MAP_FLAGS = {
  nuketown: [
    { id: 'A', x: -38.0, y: 0, z: -2.0 },
    { id: 'B', x: -0.1,  y: 0, z: -13.3 },
    { id: 'C', x: 39.0,  y: 0, z: 0.0 },
  ],
};

export function dom3FlagsForMap(mapId, spawns) {
  const registered = globalThis.__docaoDom3Flags && globalThis.__docaoDom3Flags[mapId];
  const preset = DOM3_MAP_FLAGS[mapId] || registered;
  if (preset) return preset.map((f) => ({ ...f, radius: DOM3.RADIUS }));
  // Fallback genérico caso algum dia rode em outro mapa
  const pts = Array.isArray(spawns) && spawns.length >= 2
    ? spawns.map((s) => (Array.isArray(s) ? { x: s[0], y: s.length > 2 ? s[1] : 0, z: s[s.length - 1] } : { x: s.x || 0, y: s.y || 0, z: s.z || 0 }))
    : [{ x: -20, y: 0, z: 0 }, { x: 20, y: 0, z: 0 }];
  pts.sort((a, b) => a.x - b.x);
  const a = pts[0], c = pts[pts.length - 1];
  return [
    { id: 'A', x: a.x, y: a.y, z: a.z, radius: DOM3.RADIUS },
    { id: 'B', x: (a.x + c.x) * 0.5, y: 0, z: (a.z + c.z) * 0.5, radius: DOM3.RADIUS },
    { id: 'C', x: c.x, y: c.y, z: c.z, radius: DOM3.RADIUS },
  ];
}

export function capDuration(count) {
  const n = Math.max(1, count | 0);
  return Math.max(DOM3.CAP_MIN, DOM3.CAP_SOLO - (n - 1) * DOM3.CAP_EXTRA_STEP);
}

export function inFlag(flag, pos) {
  if (!flag || !pos) return false;
  const dx = pos.x - flag.x;
  const dz = pos.z - flag.z;
  const r = flag.radius || DOM3.RADIUS;
  if (dx * dx + dz * dz > r * r) return false;
  const dy = Math.abs((pos.y || 0) - (flag.y || 0));
  return dy <= DOM3.MAX_DY;
}

export function flagCounts(flag, entities) {
  const c = [0, 0];
  if (!entities) return c;
  for (const e of entities) {
    if (!e || !e.alive) continue;
    if (e.team !== 0 && e.team !== 1) continue;
    if (inFlag(flag, e.pos)) c[e.team]++;
  }
  return c;
}

export function newDom3State(mapId = DOM3.map, spawns = null) {
  const defs = dom3FlagsForMap(mapId, spawns);
  return {
    mapId,
    flags: defs.map((f) => ({
      id: f.id,
      x: f.x,
      y: f.y || 0,
      z: f.z,
      radius: f.radius || DOM3.RADIUS,
      owner: -1,       // -1 neutro | 0 vermelho | 1 azul
      capTeam: -1,     // time com progresso atual (-1 = nenhum)
      progress: 0,     // 0..1
      holdT: 0,        // segundos restantes de retenção antes de esvaziar
      contested: false,
      counts: [0, 0],
      scoreT: 0,       // acumulador para o tick de pontuação
    })),
    score: [0, 0],
    idleT: 0,
    over: false,
    winner: -2,        // -2 em andamento | -1 empate | 0 vermelho | 1 azul
    reason: '',
  };
}

export function stepDom3(state, entities, dt) {
  const events = [];
  if (!state || state.over || !(dt > 0)) return events;

  for (const f of state.flags) {
    const counts = flagCounts(f, entities);
    f.counts = counts;

    // 1) Pontuação: o dono pontua até a tomada inimiga concluir (inclusive enquanto contestada)
    if (f.owner === 0 || f.owner === 1) {
      f.scoreT += dt;
      while (f.scoreT >= DOM3.TICK_SEC) {
        f.scoreT -= DOM3.TICK_SEC;
        state.score[f.owner]++;
      }
    }

    // 2) Captura / Contestação / Retenção / Decaimento
    const c0 = counts[0], c1 = counts[1];
    if (c0 > 0 && c1 > 0) {
      // Contestada: trava o progresso
      f.contested = true;
    } else if (c0 > 0 || c1 > 0) {
      f.contested = false;
      const t = c0 > 0 ? 0 : 1;
      const n = counts[t];
      if (t === f.owner) {
        // Dono sozinho na própria bandeira: ninguém capturando -> segura 3 s e depois esvazia
        if (f.progress > 0) {
          if (f.holdT > 0) f.holdT = Math.max(0, f.holdT - dt);
          else {
            f.progress = Math.max(0, f.progress - DOM3.DECAY_RATE * dt);
            if (f.progress === 0) f.capTeam = -1;
          }
        }
      } else {
        // Time adversário tentando tomar (neutra ou inimiga direto, sem neutralizar)
        const rate = 1 / capDuration(n);
        if (f.owner === -1 && f.capTeam >= 0 && f.capTeam !== t && f.progress > 0) {
          // Bandeira neutra com progresso parcial do outro time: esvazia o deles primeiro
          const drain = rate * dt;
          if (drain < f.progress) {
            f.progress -= drain;
            f.holdT = DOM3.HOLD_SEC;
          } else {
            const rem = drain - f.progress;
            f.capTeam = t;
            f.progress = Math.min(1, rem);
            f.holdT = DOM3.HOLD_SEC;
          }
        } else {
          f.capTeam = t;
          f.holdT = DOM3.HOLD_SEC;
          f.progress = Math.min(1, f.progress + rate * dt);
        }

        if (f.progress >= 1) {
          const prevOwner = f.owner;
          f.owner = t;
          f.progress = 0;
          f.capTeam = -1;
          f.holdT = 0;
          f.scoreT = 0;
          const capturers = [];
          if (entities) {
            for (const e of entities) {
              if (e && e.alive && e.team === t && inFlag(f, e.pos)) capturers.push(e);
            }
          }
          events.push({ type: 'captured', flagId: f.id, team: t, prevOwner, capturers });
        }
      }
    } else {
      // Ninguém dentro: segura 3 s e depois esvazia a 10%/s
      f.contested = false;
      if (f.progress > 0) {
        if (f.holdT > 0) f.holdT = Math.max(0, f.holdT - dt);
        else {
          f.progress = Math.max(0, f.progress - DOM3.DECAY_RATE * dt);
          if (f.progress === 0) f.capTeam = -1;
        }
      }
    }
  }

  // 3) Verifica vitória por 200 pontos
  const s0 = state.score[0], s1 = state.score[1];
  if (s0 >= DOM3.WIN_SCORE || s1 >= DOM3.WIN_SCORE) {
    state.over = true;
    state.winner = s0 > s1 ? 0 : s1 > s0 ? 1 : -1;
    state.reason = 'score';
    events.push({ type: 'over', winner: state.winner, reason: 'score' });
    return events;
  }

  // 4) Segurança: 5 minutos sem nenhuma bandeira controlada -> empate
  const anyOwned = state.flags.some((f) => f.owner === 0 || f.owner === 1);
  if (anyOwned) {
    state.idleT = 0;
  } else {
    state.idleT += dt;
    if (state.idleT >= DOM3.SAFETY_DRAW_SEC) {
      state.over = true;
      state.winner = -1;
      state.reason = 'idle';
      events.push({ type: 'over', winner: -1, reason: 'idle' });
    }
  }

  return events;
}

// Separa spawns por lado: time 0 nasce do lado de A (-X), time 1 do lado de C (+X)
export function dom3TeamSpawns(spawns, team) {
  if (!Array.isArray(spawns) || !spawns.length) return spawns || [];
  const side = team === 1 ? 1 : 0;
  const list = spawns.filter((s) => (side === 0 ? s.x < 0 : s.x > 0));
  return list.length ? list : spawns;
}

// Estado visual relativo ao time do jogador local (nosso = azul, inimigo = vermelho)
export function dom3FlagView(flag, myTeam) {
  const mine = myTeam === 0 || myTeam === 1 ? myTeam : 1;
  const ownerSide = flag.owner < 0 ? 'neutral' : flag.owner === mine ? 'ours' : 'enemy';
  const capSide = flag.capTeam < 0 ? 'none' : flag.capTeam === mine ? 'ours' : 'enemy';
  let status = ownerSide;
  if (flag.contested) status = 'contested';
  else if (flag.progress > 0 && capSide === 'ours') status = 'capturing';
  else if (flag.progress > 0 && capSide === 'enemy') status = ownerSide === 'ours' ? 'losing' : 'enemy-cap';
  return {
    id: flag.id,
    ownerSide,
    capSide,
    status,
    progress: flag.progress,
    contested: !!flag.contested,
    counts: flag.counts || [0, 0],
  };
}

// IA de bots: espalha os bots pelas bandeiras A, B, C para capturar e defender
export function dom3BotGoal(state, bot, entities) {
  if (!state || state.over || !bot || !bot.alive) return null;
  const t = bot.team;
  if (t !== 0 && t !== 1) return null;

  // Se o bot já está capturando ou contestando uma bandeira, fica dentro dela
  for (const f of state.flags) {
    if (inFlag(f, bot.pos)) {
      if (f.owner !== t || f.contested || (f.progress > 0 && f.capTeam !== t)) {
        return null;
      }
    }
  }

  // Conta quantos colegas já estão indo ou estão perto de cada bandeira para espalhar o time
  const matesByFlag = new Map();
  for (const f of state.flags) matesByFlag.set(f.id, 0);
  if (entities) {
    for (const e of entities) {
      if (!e || e === bot || !e.alive || e.team !== t) continue;
      if (e._dom3Target && matesByFlag.has(e._dom3Target)) {
        matesByFlag.set(e._dom3Target, matesByFlag.get(e._dom3Target) + 1);
      } else {
        for (const f of state.flags) {
          if (inFlag(f, e.pos)) matesByFlag.set(f.id, matesByFlag.get(f.id) + 1);
        }
      }
    }
  }

  // Pontua cada bandeira por prioridade + distância + dispersão
  const homeId = t === 0 ? 'A' : 'C';
  let best = null, bestScore = -Infinity;
  const seed = ((bot.id || 1) * 2654435761) >>> 0;

  for (let i = 0; i < state.flags.length; i++) {
    const f = state.flags[i];
    const dist = Math.hypot(bot.pos.x - f.x, bot.pos.z - f.z);
    const mates = matesByFlag.get(f.id) || 0;
    let prio = 0;
    if (f.owner === -1) {
      // Neutra: alta prioridade; 1 colega pega a bandeira de casa e outros avançam pra B/inimiga
      prio = f.id === homeId ? (mates === 0 ? 110 : 40) : (f.id === 'B' ? 95 : 65);
    } else if (f.owner !== t) {
      // Inimiga: prioriza B e a que está mais perto ou já tem progresso nosso
      prio = (f.id === 'B' ? 88 : 74) + (f.capTeam === t ? f.progress * 40 : 0);
    } else {
      // Nossa: defende se contestada ou sendo perdida; senão patrulha leve
      if (f.contested) prio = 105;
      else if (f.progress > 0 && f.capTeam !== t) prio = 98;
      else prio = 18;
    }
    // Dispersão entre colegas + pequeno viés estável por bot
    const bias = (((seed >> (i * 5)) & 31) / 31) * 14;
    const score = prio - dist * 0.65 - mates * 28 + bias;
    if (score > bestScore) { bestScore = score; best = f; }
  }

  if (!best) return null;
  bot._dom3Target = best.id;

  // Offset estável dentro do raio da bandeira para bots não se empilharem no mastro
  const ang = ((seed % 360) * Math.PI) / 180;
  const rad = 0.8 + ((seed % 100) / 100) * Math.max(0.5, best.radius * 0.55 - 0.8);
  return {
    x: best.x + Math.cos(ang) * rad,
    y: best.y || 0,
    z: best.z + Math.sin(ang) * rad,
  };
}
