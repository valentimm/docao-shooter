# Estruturas complexas no Docão Shooter (DOC-18)

Branch `cursor/estruturas-complexas` (fork rramosjoao), a partir de `cursor/ilha-pururuca`.

## O que a engine já fazia (conferido no código)

- **Step-up já existe.** `STEP = 0,45 m` (`shared/rules.js`). `overlapping()` ignora caixa cujo topo está até 0,45 m acima do pé, e `groundAt()` sobe nela. É o mesmo `shared/physics.js` no cliente (`main.js` usa `createPhysics`) e no servidor (`server/src/game.js`). Caixote de 1 m e degrau de 0,5 m já bloqueiam; quem não pula não sobe.
- **Escada "só rampa" é escolha de conteúdo, não limite.** `building()` e `house()` usam `R()`. O Morro do Leitão já tem escadaria de degraus visuais de 0,18 m com rampa invisível por baixo (`favela-map.js`).
- **Teto e cabeça já existem.** `ceilingAt()` (pulo bate na laje) e `collides()` (o degrau não leva a cabeça pra dentro de viga). Caixa `B()` suspensa (laje, ponte, sacada, túnel) já funciona: `building()`, `slab()` e `balcony()` usam.
- **Movimento:** pulo ~1,5 m (`JUMP 8,5`, `GRAV −24`), agachar (`stance.js`). Não tem escalada nem escada de mão. Há sólidos móveis (`setMovers`: bondinho/elevador da Nevasca).
- **Tiro:** `rayWorld` contra caixa/cunha (servidor) e proxies `boxGeo` (cliente). **Nav:** grade de 2 m sobre os topos, aresta = simulação de caminhada em passos de 0,25 m, nós extras (`map.waypoints`).

## Técnicas

| Técnica | Cliente | Servidor | Nav | Custo | Risco | Ganho de jogo |
|---|---|---|---|---|---|---|
| a) Escada de degraus (caixas + step-up) | nada na física; suavização da câmera no degrau (só visual) | nada | sobe se o piso ≥ 0,4 m | **P** ✅ | baixo | alto: escadaria, caracol, degraus que dão cobertura |
| a') Degrau visual + rampa invisível | nada | nada | nós na linha da rampa | P | baixo | igual; bala bate no plano, não na quina |
| b) Relevo (heightmap) | célula `ramp.hf` (topo bilinear) na malha e no proxy de tiro | o mesmo `mapSolids` | nó em toda célula | **M** ✅ | médio (só afeta mapa com relevo) | alto: encosta, morro, duna, cratera, linha de visão quebrada |
| c) Peça girada (OBB) | colisão nova em tudo | idem | idem | G | alto | médio; 90° já sai trocando x/z; 45° só como GLB com caixas |
| d) Passarela, ponte, sacada, túnel, arco, andares | só caixas | nada | nós extras | **P** ✅ | baixo | alto: verticalidade e emboscada |
| e) Escada de mão | estado "subindo" no `moveEntity` + input + animação | validar posição | aresta nova + bot | M | médio | médio |
| e') Tirolesa/corda | reaproveita `movers`/bondinho | idem | aresta de mão única | M–G | médio | médio, divertido em BR |
| f) GLB com colisão automática (voxel → AABB) | `collide` gerado offline | igual | `navSnap` | M | médio (Breeze: 14,7 mil caixas) | médio; 1 prop = 5–50 caixas |
| f') GLB trimesh | física nova | idem | idem | G | alto | só vale pra mapa GLB inteiro |
| g) Geradores de alto nível | dados | dados | nós extras | **P** ✅ | baixo | é o que destrava o resto |

**Escada, qual é melhor:**
- **Tiro:** caixas. A bala para na quina de verdade; a rampa invisível deixa a quina "oca" uns centímetros.
- **Nav:** as duas servem. Com caixas o piso precisa ter ≥ 0,4 m: o grafo anda em passos de 0,25 m e o corpo tem 0,42 m de raio. Piso menor, o jogador sobe e o bot não.
- **Sensação:** a rampa é lisa. As caixas davam tranco a cada degrau, por isso a câmera agora alcança o corpo em ~0,1 s. É só visual, a física não muda.

## O que foi feito

1. **Relevo** (`shared/physics.js`, `world.js`, `nav.js`):
   - célula de relevo é uma caixa com `ramp: { hf: [h00, h10, h01, h11] }`, então grade, tiro, servidor e nav já sabem lidar;
   - paredão (inclinação > 1,3) não sobe andando nem pulando sem parar, e quem para em cima escorrega;
   - na borda entre células vale a inclinação, não o degrau;
   - malha com normal suave e degradê por vértice: todo o relevo é 1 malha.
2. **Câmera no degrau** (`main.js`, só visual).
3. **Geradores** (`shared/structures.js`): `stairs`, `zigzagStairs`, `spiralStairs`, `arch`, `tunnel`, `bridge`, `catwalk`, `cliffSteps` e `terrain` (com `carve` = túnel/caverna e `cut` = furo).
4. **Mapa-vitrine "Forja de Hefesto (Lab)"** (`maps-forja-hefesto.js`): heavy, 72 × 72 m.

Mapa sem relevo não muda nada: `hfCells` é falso e todas as regras novas só valem pra `ramp.hf`.

## Correção: marcações quadradas no relevo

- **Causa:** cada célula do relevo era uma caixa inteira (topo + 4 paredes + fundo) e a malha toda ganhava contorno cartoon (casca invertida). As paredes entre células vizinhas ficam enterradas, mas a casca do contorno e as emendas apareciam como uma grade de linhas escuras e riscos finos pela encosta. A normal e a cor já eram suaves; não era textura nem z-fighting.
- **Correção (`world.js`, `map-style.js`; só visual):** o relevo vira uma malha própria, soldada (`mergeVertices`), sem as paredes enterradas (só as expostas: boca de túnel/caverna e borda do relevo). O contorno sai só das faces de cima (`outlineSurface`), então só marca a silhueta. Física, servidor e nav não mudam; mapa sem relevo não passa por esse caminho.

## Escadas em mapa exportado

`rampsToStairs(lista)` (`shared/structures.js`) troca cunhas `R()` que fazem papel de escada por degraus de verdade (espelho ≤ 0,3 m, piso ≥ 0,4 m, mesma pegada e altura). Cunha com `keepRamp: true`, rampa baixa (< 0,6 m) ou piso < 0,4 m continua cunha. `stairs()` agora também põe nós ao lado do pé e do topo: o corpo não sobe de lado um degrau com espelho maior que o STEP, então o bot precisa contornar até a linha do primeiro degrau.

## Recomendação pra Ilha Pururuca (não aplicado)

1. Trocar os 3 patamares do Monte Torresmo por `terrain()` com o perfil da Forja: sopé andável, patamar, paredão, borda e cratera.
2. Uma escadaria `zigzagStairs` e uma trilha de relevo como rotas principais; `cliffSteps` como atalho de risco.
3. Túnel de lava escavado (`carve`) ligando o Cânion à Fazendinha por baixo do vulcão, com a ponte (`bridge`) sobre o rio de lava.
4. Trocar a escada-rampa da Estação Bacon por `stairs()` e pôr `catwalk` na borda da cratera.
5. Relevo também na Serra (Pico Geada) e em dunas na Praia, com `minH` pra não gerar célula no plano.

Em 100 × 76 m, células de 2 m dão no máximo ~1.900 células. Na Forja, 810 células custaram ~100 ms de nav.
