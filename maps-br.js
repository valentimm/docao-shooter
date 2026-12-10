// ============================================================
//  Battle Royale (DOC-17): mapa composto, montado em tempo de carga.
//  = a Ilha Pururuca do jeito que estiver em maps-ilha-pururuca.js (tamanho, spawns, placas ARMA)
//  + o Gulag: o Chiqueirinho (x1-chiqueiro) copiado pro céu, em cima do centro da ilha,
//    com chão, muros de 3,5 m e uma arquibancada em volta (de onde os mortos tacam pedra).
//  Não mexe no mapa da ilha: se ele mudar (encolher, ganhar assets), o BR acompanha sozinho.
// ============================================================
import { BR } from './shared/battle-royale.js';

export function addBattleRoyaleMap(MAPS, { B }) {
  const base = MAPS.find((m) => m.id === BR.BASE_MAP);
  const pen = MAPS.find((m) => m.id === BR.GULAG_MAP);
  if (!base || !pen) return;
  const G = BR.GULAG, gx = G.x, gy = G.y, gz = G.z, H = G.half;
  const boxes = [];
  // chão da arena e da arquibancada (uma laje só, 1 m de espessura, até a borda de fora)
  boxes.push(B(gx - G.standOut, gz - G.standOut, gx + G.standOut, gz + G.standOut, 1, '#7a5a3c', gy - 1));
  // muros da arena (3,5 m): ninguém sai do duelo e a arquibancada fica por cima deles
  const wc = '#b8733a';
  boxes.push(B(gx - H - 0.5, gz - H - 0.5, gx + H + 0.5, gz - H, G.wallH, wc, gy), B(gx - H - 0.5, gz + H, gx + H + 0.5, gz + H + 0.5, G.wallH, wc, gy));
  boxes.push(B(gx - H - 0.5, gz - H, gx - H, gz + H, G.wallH, wc, gy), B(gx + H, gz - H, gx + H + 0.5, gz + H, G.wallH, wc, gy));
  // arquibancada: anel 3,5 m acima do chão da arena, de standIn até standOut, com parapeito por fora
  const si = G.standIn, so = G.standOut, sy = gy + G.standUp - 0.3, sc = '#9a6a40';
  boxes.push(B(gx - so, gz - so, gx + so, gz - si, 0.3, sc, sy), B(gx - so, gz + si, gx + so, gz + so, 0.3, sc, sy));
  boxes.push(B(gx - so, gz - si, gx - si, gz + si, 0.3, sc, sy), B(gx + si, gz - si, gx + so, gz + si, 0.3, sc, sy));
  const pc = '#6e4a2c', py = gy + G.standUp;
  boxes.push(B(gx - so, gz - so, gx + so, gz - so + 0.3, 1.1, pc, py), B(gx - so, gz + so - 0.3, gx + so, gz + so, 1.1, pc, py));
  boxes.push(B(gx - so, gz - so, gx - so + 0.3, gz + so, 1.1, pc, py), B(gx + so - 0.3, gz - so, gx + so, gz + so, 1.1, pc, py));
  // miolo do Chiqueirinho (postes e caixote), deslocado pro céu
  for (const o of pen.boxes || []) {
    const [x0, y0, z0, x1, y1, z1] = o.b;
    boxes.push({ ...o, b: [x0 + gx, y0 + gy, z0 + gz, x1 + gx, y1 + gy, z1 + gz] });
  }
  const props = (pen.props || []).filter((p) => p.t !== 'sign').map((p) => ({ ...p, x: p.x + gx, z: p.z + gz, y: (p.y || 0) + gy }));
  props.push({ t: 'sign', x: gx, y: gy + 2.4, z: gz - H + 0.05, w: 4.4, h: 1.15, rot: 0, text: BR.NAMES.gulag.toUpperCase(), bg: '#c44536', fg: '#fff6e4' });
  props.push({ t: 'sign', x: gx, y: gy + 2.4, z: gz + H - 0.05, w: 4.4, h: 1.15, rot: Math.PI, text: BR.NAMES.gulag.toUpperCase(), bg: '#c44536', fg: '#fff6e4' });

  MAPS.push({
    ...base,
    id: BR.MAP, name: `${base.name} · ${BR.NAMES.mode}`,
    desc: `${BR.NAMES.mode} na ${base.name}: avião, paraquedas, armas na parede, gás e ${BR.NAMES.gulag} (Chiqueirinho no céu).`,
    brOnly: true, heavy: true, // fora de qualquer lista/rodízio: só o modo Battle Royale abre
    boxes: [...(base.boxes || []), ...boxes],
    props: [...(base.props || []), ...props],
    waypoints: [...(base.waypoints || []), [gx - 6, gy, gz], [gx + 6, gy, gz], [gx, gy, gz - 6], [gx, gy, gz + 6]],
    gulag: { x: gx, y: gy, z: gz, half: H },
    test: undefined, // o teste genérico de mapas já cobre a ilha; o composto tem o próprio teste (test-br.mjs)
  });
}
