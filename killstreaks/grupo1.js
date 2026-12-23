// ============================================================
//  Hub modular dos killstreaks do Grupo 1:
//  rcxd · morteiros · bombing · napalm
// ============================================================
import { KS_KILL_NAME } from '../shared/killstreaks.js';
import { isTacticalTargetOpen, closeTacticalTarget, handleTacticalKey, quickTargetFromPlayer } from './tactical-map.js?v=notebook-mapa';
import { createRcxdController } from './rcxd.js';
import { createMorteirosController } from './morteiros.js?v=notebook-mapa';
import { createBombingController } from './bombing.js?v=notebook-mapa';
import { createNapalmController } from './napalm.js?v=notebook-mapa';

export const KS_GRUPO1_IDS = ['rcxd', 'morteiros', 'bombing', 'napalm'];

export const KS_GRUPO1_PROMPTS = {
  rcxd: `F · ${KS_KILL_NAME.rcxd}`,
  morteiros: `F · ${KS_KILL_NAME.morteiros}`,
  bombing: `F · ${KS_KILL_NAME.bombing}`,
  napalm: `F · ${KS_KILL_NAME.napalm}`,
};

export function createKillstreaksGrupo1(ctx) {
  const rcxd = createRcxdController(ctx);
  const morteiros = createMorteirosController(ctx);
  const bombing = createBombingController(ctx);
  const napalm = createNapalmController(ctx);

  function canHandle(id) {
    return KS_GRUPO1_IDS.includes(id);
  }

  function activate(id) {
    if (id === 'rcxd') return rcxd.start();
    if (id === 'morteiros') return morteiros.start();
    if (id === 'bombing') return bombing.start();
    if (id === 'napalm') return napalm.start();
    return false;
  }

  // Ativação rápida (sem precisar clicar no mapa) — útil pra testes automatizados
  function quickLaunch(id, opts = {}) {
    const p = ctx.getPlayer();
    const map = ctx.getMap();
    if (!p || !map) return false;
    if (id === 'rcxd') return rcxd.start();
    if (id === 'morteiros') {
      const spots = opts.spots || quickTargetFromPlayer(p, map, 'points', 3);
      return morteiros.launchAt(spots, p);
    }
    if (id === 'bombing') {
      const q = opts.center && opts.dir ? opts : quickTargetFromPlayer(p, map, 'line');
      return bombing.launchLine(q.center, q.dir, p);
    }
    if (id === 'napalm') {
      const q = opts.center && opts.dir ? opts : quickTargetFromPlayer(p, map, 'line');
      return napalm.launchLine(q.center, q.dir, p);
    }
    return false;
  }

  function update(dt) {
    morteiros.update(dt);
    bombing.update(dt);
    napalm.update(dt);
  }

  function updateGuiding(dt) {
    if (rcxd.isActive()) {
      rcxd.update(dt);
      return true;
    }
    return false;
  }

  function clear(keepField = false) {
    rcxd.clear();
    if (isTacticalTargetOpen()) closeTacticalTarget();
    if (!keepField) {
      morteiros.clear();
      bombing.clear();
      napalm.clear();
    }
  }

  function onKeyDown(e) {
    if (isTacticalTargetOpen()) return handleTacticalKey(e);
    if (rcxd.isActive()) return rcxd.onKeyDown(e);
    return false;
  }

  function onMouseMove(e) {
    if (rcxd.isActive()) return rcxd.onMouseMove(e);
    return false;
  }

  function onMouseDown(e) {
    if (rcxd.isActive()) return rcxd.onMouseDown(e);
    return false;
  }

  function matchChatCode(text) {
    const t = String(text || '').trim().toLowerCase();
    if (t === 'rcxd' || t === 'rc-xd') return 'rcxd';
    if (t === 'morteiros' || t === 'morteiro') return 'morteiros';
    if (t === 'bombing' || t === 'bombing run') return 'bombing';
    if (t === 'napalm' || t === 'napalm strike') return 'napalm';
    return null;
  }

  return {
    canHandle,
    activate,
    quickLaunch,
    update,
    updateGuiding,
    clear,
    isGuiding: () => rcxd.isActive(),
    isPicking: () => isTacticalTargetOpen(),
    onKeyDown,
    onMouseMove,
    onMouseDown,
    matchChatCode,
    detonateRcxd: () => rcxd.detonate('manual'),
    getState: () => ({
      picking: isTacticalTargetOpen(),
      rcxd: rcxd.getState(),
      morteiros: morteiros.getState(),
      bombing: bombing.getState(),
      napalm: napalm.getState(),
    }),
  };
}
