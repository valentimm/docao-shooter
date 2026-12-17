// ============================================================
//  Skins de paraquedas (Battle Royale): a lona 3D de cada skin do catálogo (shared/br-powers.js CHUTE_SKINS).
//  Usado no ar (br-view.js, todo mundo vê a skin de cada um) e na prévia do Brechó (closet-ui.js).
//  Tudo procedural: textura de canvas por estilo + peças extras (coroa, labaredas, asas, orelhas...).
// ============================================================
import * as THREE from 'three';
import { CHUTE_SKINS, chuteAt } from './shared/br-powers.js';

const TEX = new Map();
function canvasTex(style, colors) {
  const key = style; if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const W = c.width, H = c.height, gores = (list, n = 12) => { for (let i = 0; i < n; i++) { x.fillStyle = list[i % list.length]; x.fillRect((i * W) / n, 0, W / n + 1, H); } };
  if (style === 'gores') gores(colors, 12);
  else if (style === 'rei') {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff1b0'); g.addColorStop(0.5, colors[0]); g.addColorStop(1, colors[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#8a5a00'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo((i * W) / 12, 0); x.lineTo((i * W) / 12, H); x.stroke(); }
    for (let i = 0; i < 12; i++) { const cx = ((i + 0.5) * W) / 12, cy = H * 0.7; x.fillStyle = ['#d8261c', '#1446b8', '#17b394'][i % 3]; x.beginPath(); x.moveTo(cx, cy - 12); x.lineTo(cx + 9, cy); x.lineTo(cx, cy + 12); x.lineTo(cx - 9, cy); x.closePath(); x.fill(); }
    x.fillStyle = '#fff8'; x.fillRect(0, H * 0.9, W, 6);
  } else if (style === 'chamas') {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a0a00'); g.addColorStop(0.35, '#a31400'); g.addColorStop(0.7, colors[0]); g.addColorStop(1, colors[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) { const cx = (i + 0.5) * (W / 18), h = H * (0.35 + 0.25 * ((i * 37) % 7) / 7); x.fillStyle = i % 2 ? '#ffd23a' : '#ff7a12'; x.beginPath(); x.moveTo(cx - 16, H); x.quadraticCurveTo(cx - 18, H - h * 0.5, cx, H - h); x.quadraticCurveTo(cx + 18, H - h * 0.5, cx + 16, H); x.fill(); }
  } else if (style === 'arcoiris') gores(colors, 12);
  else if (style === 'camuflado') {
    x.fillStyle = colors[1]; x.fillRect(0, 0, W, H); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) { x.fillStyle = colors[i % colors.length]; x.beginPath(); const cx = r() * W, cy = r() * H; for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, rr = 14 + r() * 26; x.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
  } else if (style === 'neon') {
    x.fillStyle = colors[0]; x.fillRect(0, 0, W, H); x.lineWidth = 4; x.shadowBlur = 12;
    for (let i = 0; i < 12; i++) { const col = i % 2 ? colors[1] : colors[2]; x.strokeStyle = col; x.shadowColor = col; const X0 = (i * W) / 12; x.beginPath(); x.moveTo(X0 + 6, 0); x.lineTo(X0 + 6, H * 0.4); x.lineTo(X0 + 26, H * 0.55); x.lineTo(X0 + 26, H); x.stroke(); x.beginPath(); x.arc(X0 + 26, H * 0.55, 5, 0, 7); x.stroke(); }
    x.strokeStyle = colors[1]; x.shadowColor = colors[1]; x.beginPath(); x.moveTo(0, H - 4); x.lineTo(W, H - 4); x.stroke();
  } else if (style === 'anjo') {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f2ecdf'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#e6c46a'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo((i * W) / 12, 0); x.lineTo((i * W) / 12, H); x.stroke(); }
    x.fillStyle = colors[1]; x.fillRect(0, H - 14, W, 14);
  } else if (style === 'morcego') {
    gores([colors[0], '#1a0822'], 12); x.fillStyle = colors[1]; for (let i = 0; i < 24; i++) { const cx = (i + 0.5) * (W / 24); x.beginPath(); x.moveTo(cx - 10, H); x.lineTo(cx, H - 22); x.lineTo(cx + 10, H); x.fill(); }
  } else if (style === 'porquinho') {
    x.fillStyle = colors[0]; x.fillRect(0, 0, W, H); x.fillStyle = colors[1]; for (let i = 0; i < 12; i += 2) x.fillRect((i * W) / 12, 0, W / 12, H * 0.25);
    // cara do porquinho (aparece de frente e de trás)
    for (const cx of [W * 0.25, W * 0.75]) {
      x.fillStyle = '#1d1410'; x.beginPath(); x.arc(cx - 34, H * 0.55, 10, 0, 7); x.arc(cx + 34, H * 0.55, 10, 0, 7); x.fill();
      x.fillStyle = '#e66fa8'; x.beginPath(); x.ellipse(cx, H * 0.75, 34, 24, 0, 0, 7); x.fill();
      x.fillStyle = '#8a2c58'; x.beginPath(); x.ellipse(cx - 11, H * 0.75, 6, 9, 0, 0, 7); x.ellipse(cx + 11, H * 0.75, 6, 9, 0, 0, 7); x.fill();
    }
    x.fillStyle = '#fff'; x.font = 'bold 30px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('CHEERS', W * 0.5, H * 0.45); x.fillText('CHEERS', 0, H * 0.45); x.fillText('CHEERS', W, H * 0.45);
  } else gores(colors, 12);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; TEX.set(key, t); return t;
}

const G = {};
function geos() {
  if (G.dome) return G;
  G.dome = new THREE.SphereGeometry(1.7, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.3);
  G.cord = new THREE.CylinderGeometry(0.012, 0.012, 1, 4); G.cord.translate(0, 0.5, 0);
  return G;
}
function wing(color, bat) {
  const s = new THREE.Shape();
  if (bat) { s.moveTo(0, 0); s.lineTo(1.8, 0.9); s.lineTo(1.5, 0.2); s.lineTo(1.2, 0.5); s.lineTo(0.95, -0.05); s.lineTo(0.6, 0.25); s.lineTo(0.35, -0.2); s.closePath(); }
  else { s.moveTo(0, 0); s.bezierCurveTo(0.6, 1.0, 1.6, 1.1, 2.0, 0.7); s.bezierCurveTo(1.6, 0.5, 1.7, 0.25, 1.3, 0.1); s.bezierCurveTo(1.4, -0.1, 1.0, -0.2, 0.7, -0.25); s.bezierCurveTo(0.6, -0.4, 0.3, -0.3, 0, 0); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, emissive: bat ? 0x14001a : 0x332a10 }));
  return m;
}
// lona completa: a origem é o ponto de cima do jogador (onde as cordas se juntam); a cúpula fica ~2,4 m acima.
export function makeChute(skin) {
  const S = typeof skin === 'object' && skin ? skin : chuteAt(skin);
  const g = geos(), root = new THREE.Group(); root.name = 'chute-' + S.id;
  const tex = canvasTex(S.style, S.colors);
  const mat = S.style === 'neon' ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, emissive: S.style === 'rei' ? 0x2a1c00 : 0x000000 });
  const dome = new THREE.Mesh(g.dome, mat); dome.scale.set(1, 0.62, 1); dome.position.y = 2.1; dome.castShadow = true; root.add(dome);
  const cordMat = new THREE.MeshBasicMaterial({ color: S.style === 'neon' ? 0x00f0ff : S.style === 'rei' ? 0xffd86a : 0xeeeeee });
  for (let i = 0; i < 8; i++) { // cordas: da borda da lona até os ombros
    const a = (i / 8) * Math.PI * 2, top = new THREE.Vector3(Math.cos(a) * 1.62, 2.1 + 0.35, Math.sin(a) * 1.62), bot = new THREE.Vector3(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18);
    const c = new THREE.Mesh(g.cord, cordMat); c.position.copy(bot); const d = top.clone().sub(bot); c.scale.y = d.length(); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); root.add(c);
  }
  const extra = new THREE.Group(); extra.position.y = 2.1; root.add(extra);
  if (S.style === 'rei') { // coroa no topo
    const gold = new THREE.MeshLambertMaterial({ color: 0xf3c64a, emissive: 0x4a3000 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.22, 16, 1, true), gold); band.position.y = 1.12; extra.add(band);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), gold); sp.position.set(Math.cos(a) * 0.42, 1.36, Math.sin(a) * 0.42); extra.add(sp);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: [0xd8261c, 0x1446b8, 0x17b394][i % 3] })); gem.position.set(Math.cos(a) * 0.47, 1.12, Math.sin(a) * 0.47); extra.add(gem); }
  } else if (S.style === 'chamas') { // labaredas saindo da borda
    const fm = [new THREE.MeshBasicMaterial({ color: 0xff7a12, transparent: true, opacity: 0.9 }), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.9 })];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 6), fm[i % 2]); f.position.set(Math.cos(a) * 1.65, -0.05, Math.sin(a) * 1.65); f.rotation.x = Math.PI; f.userData.flame = i; extra.add(f); }
    root.userData.tick = (t) => { for (const f of extra.children) if (f.userData.flame != null) f.scale.y = 0.8 + 0.4 * Math.abs(Math.sin(t * 9 + f.userData.flame)); };
  } else if (S.style === 'anjo' || S.style === 'morcego') {
    const bat = S.style === 'morcego', col = bat ? 0x3a1248 : 0xffffff;
    const L = wing(col, bat), R = wing(col, bat); L.position.set(1.2, 0.2, 0); R.position.set(-1.2, 0.2, 0); R.scale.x = -1; extra.add(L, R);
    root.userData.tick = (t) => { const k = Math.sin(t * (bat ? 7 : 3)) * 0.35; L.rotation.y = k; R.rotation.y = -k; };
    if (!bat) { const halo = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffe08a })); halo.rotation.x = Math.PI / 2; halo.position.y = 1.35; extra.add(halo); }
  } else if (S.style === 'porquinho') { // orelhas no topo
    const pm = new THREE.MeshLambertMaterial({ color: 0xe66fa8, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4), pm); e.position.set(sx * 0.7, 1.05, 0); e.rotation.z = -sx * 0.5; extra.add(e); }
  } else if (S.style === 'neon') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: 0xff2bd6 })); ring.rotation.x = Math.PI / 2; extra.add(ring);
    root.userData.tick = (t) => { ring.material.color.setHSL((0.85 + 0.08 * Math.sin(t * 3)) % 1, 1, 0.55); };
  }
  return root;
}
// estilo CSS (amostra) pro card do Brechó
export function chuteSwatch(skin) {
  const S = typeof skin === 'object' && skin ? skin : chuteAt(skin);
  const c = S.colors;
  if (S.style === 'arcoiris' || S.style === 'gores') return 'conic-gradient(' + c.concat(c).map((v, i, a) => v + ' ' + Math.round((i / a.length) * 360) + 'deg ' + Math.round(((i + 1) / a.length) * 360) + 'deg').join(',') + ')';
  if (S.style === 'neon') return 'radial-gradient(circle,' + c[0] + ' 45%,' + c[1] + ' 55%,' + c[2] + ' 70%,' + c[0] + ' 72%)';
  if (S.style === 'camuflado') return 'radial-gradient(circle at 30% 30%,' + c[0] + ' 20%,transparent 21%),radial-gradient(circle at 70% 60%,' + c[2] + ' 18%,transparent 19%),' + c[1];
  return 'linear-gradient(160deg,' + c.join(',') + ')';
}
export { CHUTE_SKINS };
