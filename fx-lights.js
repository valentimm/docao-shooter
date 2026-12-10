// ============================================================
//  Luzes de efeito num conjunto fixo (explosão da granada, raio, AC-130, brilho de foguete).
//  Por quê: no three.js o número de luzes entra no código do shader. Criar ou tirar uma PointLight no meio da
//  partida recompila TODOS os materiais iluminados (Docão vinil, mapa, armas) e isso trava o quadro — no visual
//  2.0 os shaders ficaram maiores e a travada ficou visível. Aqui as luzes ficam sempre na cena (intensidade 0
//  quando livres): o shader nunca muda. Se todas estiverem ocupadas, a mais antiga é reaproveitada.
//  Só cliente: nada disto passa pela rede.
// ============================================================
import * as THREE from 'three';

export function createFxLights(scene, n = 2) {
  const slots = []; let seq = 0;
  for (let i = 0; i < n; i++) {
    const light = new THREE.PointLight(0xffffff, 0, 1, 2); light.userData.fxPool = true; scene.add(light);
    slots.push({ light, kind: null, gen: 0, born: 0, t: 0, life: 0, power: 0, follow: null, off: new THREE.Vector3() });
  }
  const take = () => slots.find((s) => !s.kind) || slots.slice().sort((a, b) => (a.kind === 'follow') - (b.kind === 'follow') || a.born - b.born)[0];
  const setup = (s, color, power, distance, decay) => { s.gen++; s.born = ++seq; s.t = 0; s.power = power; const l = s.light; l.color.set(color); l.intensity = power; l.distance = distance; l.decay = decay; return { s, gen: s.gen }; };
  const free = (s) => { s.kind = null; s.follow = null; s.light.intensity = 0; };
  const inScene = (o) => { while (o) { if (o === scene) return true; o = o.parent; } return false; };
  const _v = new THREE.Vector3();
  return {
    // clarão que apaga sozinho: intensidade cai de `power` até 0 em `life` s
    flash(pos, color, power, distance, life, decay = 2) { const s = take(); const h = setup(s, color, power, distance, decay); s.kind = 'flash'; s.follow = null; s.life = life; s.light.position.copy(pos); return h; },
    // luz presa a um objeto (foguete, bolinha do raio); solta sozinha quando o objeto sai da cena
    attach(obj, color, power, distance, offset = null, decay = 2) { const s = take(); const h = setup(s, color, power, distance, decay); s.kind = 'follow'; s.follow = obj; s.off.set(0, 0, 0); if (offset) s.off.copy(offset); return h; },
    release(h) { if (h && h.s.gen === h.gen && h.s.kind) free(h.s); },
    setIntensity(h, v) { if (h && h.s.gen === h.gen && h.s.kind) h.s.light.intensity = v; },
    update(dt) {
      for (const s of slots) {
        if (s.kind === 'flash') { s.t += dt; const k = s.t / s.life; s.light.intensity = s.power * Math.max(0, 1 - k); if (k >= 1) free(s); }
        else if (s.kind === 'follow') { if (!inScene(s.follow)) { free(s); continue; } s.follow.updateWorldMatrix(true, false); s.light.position.copy(s.follow.localToWorld(_v.copy(s.off))); }
      }
    },
    clear() { for (const s of slots) free(s); },
    get size() { return slots.length; },
  };
}
