# Créditos de áudio

Nada nesta pasta veio de Call of Duty, da Activision ou de vídeo de gameplay.
O repositório é público: sample extraído de jogo comercial não entra aqui.

## Samples do jogo (`sfx.ogg`) e trilhas (`music/`)

Tudo abaixo é **CC0** (domínio público): pode redistribuir num repositório público sem atribuição
obrigatória. Os créditos ficam aqui mesmo assim. Nenhum sample veio de jogo comercial nem de
pacote com licença restrita (Sonniss e Freesound ficaram de fora).

`sfx.ogg` é um sprite único (um arquivo, um download, um decode) gerado por
`tools/build-sfx-assets.py` a partir dos pacotes originais: corta no ataque, aplica fade,
filtro passa-alta, alguns tiros têm pitch deslocado (variações) e saturação leve, mono 48 kHz,
Ogg Vorbis. As posições e a loudness de cada trecho ficam em `sfx-manifest.js`.

| Uso no jogo | Pacote | Autor | Fonte | Licença |
| --- | --- | --- | --- | --- |
| tiros (pistola, revólver, SMG, fuzis, escopetas, minigun, pregos) e caudas de eco | The Free Firearm Sound Library | bart | https://opengameart.org/content/the-free-firearm-sound-library | CC0 |
| bazuca (disparo) e explosões | 25 CC0 bang / firework SFX | rubberduck | https://opengameart.org/content/25-cc0-bang-firework-sfx | CC0 |
| recarga: pente sai, ferrolho de fuzil, carga | Gun reload sounds | SpringySpringo | https://opengameart.org/content/gun-reload-sounds | CC0 |
| recarga: pente entra, cartucho | Gun Reload Sound Effects | BMacZero | https://opengameart.org/content/gun-reload-sound-effects | CC0 |
| recarga: ferrolho de pistola | Handgun Reload Sound Effect | zer0_sol | https://opengameart.org/content/handgun-reload-sound-effect | CC0 |
| escopeta: bombada e cartucho entrando | Shotgun Reload Sound effects | zer0_sol | https://opengameart.org/content/shotgun-reload-sound-effects | CC0 |
| recarga: ferrolho/slide | 2 Gun Reloads | StarNinjas | https://opengameart.org/content/2-gun-reloads | CC0 |
| passos por piso (concreto, madeira, grama, neve), queda, metal/madeira da recarga, soco da faca, ping do headshot | Impact Sounds | Kenney | https://kenney.nl/assets/impact-sounds | CC0 |
| faca (corte, saque), clique de arma vazia, pano (pulo, Saco de Presentes) | RPG Audio | Kenney | https://kenney.nl/assets/rpg-audio | CC0 |
| hitmarker, cliques e toggles do menu | Interface Sounds | Kenney | https://kenney.nl/assets/interface-sounds | CC0 |
| caixote: tique da roleta e fichas da revelação | Casino Audio | Kenney | https://kenney.nl/assets/casino-audio | CC0 |
| caixote: jingle da revelação laranja e dourada | Music Jingles | Kenney | https://kenney.nl/assets/music-jingles | CC0 |
| explosão grave, carga da Ray Gun | Sci-fi Sounds | Kenney | https://kenney.nl/assets/sci-fi-sounds | CC0 |

| Trilha (`music/`) | Onde toca | Autor | Fonte | Licença |
| --- | --- | --- | --- | --- |
| `menu.ogg` — Funky Disco Beats to Boogie/Woogie to (disco/funk, instrumentos e metais produzidos) | menu e lobby | Fupi | https://opengameart.org/content/funky-disco-beats-to-boogiewoogie-to | CC0 |
| `fazenda.ogg` — Fields of Cabbage | Duas Pocilgas, X1 Chiqueiro, X1 Curral | ARoachIFoundOnMyPillow | https://opengameart.org/content/fields-of-cabbage | CC0 |
| `faroeste.ogg` — Spaghetti Western | mapas sem trilha própria (arena, galpões, torres...) | Spring Spring | https://opengameart.org/content/spaghetti-western | CC0 |
| `bar.ogg` — Crowded Pub | Bar Cheers, Rodízio | Bobjt | https://opengameart.org/content/crowded-pub | CC0 |
| `natal.ogg` — Cheerful Christmas Time | Posto Nevasca (abaixa quando o trenó passa com o Jingle Bells) | Tarush Singhal | https://opengameart.org/content/cheerful-christmas-time | CC0 |
| `jazz.ogg` — Shop Theme: “Buy Something!” (bossa nova / jazz leve) | Vizinhança Cheers, Mercadão, Hot Milk | CleytonKauffman | https://opengameart.org/content/shop-theme | CC0 |

Em 2026-12-08 duas trilhas saíram por soarem chiptune/8-bit: a do menu, *Lasso Lady*
(congusbongus, descrita como "NES-style", feita no Famitracker), e a da vizinhança, *Bossa Nova*
(Joth, arquivo `8bit_Bossa.mp3`, em coleções de chiptune). As duas foram trocadas pelas da tabela acima.
*Cheerful Christmas Time* (Posto Nevasca) aparece com a tag "8bit" nas coleções, mas o projeto do
FL Studio publicado pelo autor usa instrumentos de biblioteca (Hawaiian Guitar, baixo, cordas,
sopros/flauta, LABS Electric Piano), sem plugin de chip, então ficou como estava.

A Invasão continua com a trilha de terror procedural (`invasion-music.js`); Fazenda
Assombrada, Hot Milk à noite e o Treino ficam só com o ambiente.

## Reverência 谢谢 (`reverencia.mp3`)

O arquivo antigo veio do Myinstants, sem licença documentada, e estava clipado (+1,6 dBTP).
Foi trocado por um gongo **CC0** (`gong_01.ogg` do pacote "100 CC0 SFX", rubberduck,
https://opengameart.org/content/100-cc0-sfx) com uma melodia pentatônica curta sintetizada
pelo próprio projeto (Karplus-Strong, em `tools/build-sfx-assets.py`). Mesma duração (~4,2 s),
pico em -1,5 dBFS.

## Snipers (Sniper Torresmo, Canhão do Barril, Carabina da Granja)

| Arquivo | O que é | Fonte | Licença |
| --- | --- | --- | --- |
| `sniper/torresmo-*.ogg` | tiro perto (2 variações), tiro longe, ferrolho, recarga | síntese original | obra do projeto, redistribuível com o jogo |
| `sniper/canhao-*.ogg` | idem, sniper pesada | síntese original | obra do projeto, redistribuível com o jogo |
| `sniper/carabina-*.ogg` | idem, sniper leve | síntese original | obra do projeto, redistribuível com o jogo |

Gerados por `tools/synth-sniper-audio.py` (numpy). Cada tiro é síntese procedural:
onda N do estalo supersônico, ruído de choque, corpo com queda de pitch, saturação
leve e cauda de terreiro (reflexos borrados que decaem — não um segundo tiro).
O ferrolho é atrito de aço e impacto curto, no tempo da animação. Codificado em
Ogg Vorbis com ffmpeg (`libvorbis`, qualidade 8). Não há sample de banco
(Freesound, Sonniss ou outro) nem áudio de terceiros: a licença é a do próprio jogo.

O tiro não tem eco nem slapback. O peso é o thump (cerca de 40–120 Hz) e o crack.
A Carabina é a mais curta e aguda, o Torresmo fica no meio, o Canhão é o grave
mais longo. A recarga da Carabina tem um assobio bem baixo, de propósito.

Para regerar:

```bash
python3 tools/synth-sniper-audio.py
```

O ferrolho segue as frações da animação em `sniper-view.js` (abre, puxa, cápsula, fecha).
A recarga segue os momentos já usados em `main.js` (abre, três cartuchos, fecha).

## Vozes do Copo Bomba (já existiam)

| Arquivo | Fonte | Licença |
| --- | --- | --- |
| `granada.mp3` | gravação do Matheus, ver `grenade-voice.js` | não documentada no repositório; arquivo anterior a este trabalho |
| `banana.mp3` | gravação do Matheus, ver `grenade-voice.js` | não documentada no repositório; arquivo anterior a este trabalho |

Este trabalho não altera esses dois arquivos.

## Reverência 谢谢 (gesto do Passe de Batalha, nível 30)

| Arquivo | O que é | Fonte | Licença |
| --- | --- | --- | --- |
| `reverencia.mp3` | gongo + musiquinha tocada no gesto | [Asian Gong & Music no Myinstants](https://www.myinstants.com/en/instant/asian-gong-music-80094/) (`/media/sounds/asian-gong-music.mp3`) | clipe de efeito sonoro redistribuído pelo Myinstants; no jogo: mono, ~96 kbps, cortado em 4,18 s (fade termina 100 ms antes do ataque da frase seguinte, em 4,28 s) e volume normalizado |

