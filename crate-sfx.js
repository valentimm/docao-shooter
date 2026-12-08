import { withAudioTag } from './audio.js';

// Cada nota traz frequência, duração e atraso. O impacto soa junto com a
// chegada da carta, e o motivo curto que o acompanha identifica a raridade.
// Por cima do motivo sintetizado entra uma camada gravada (fichas de cassino / jingle CC0, ver CREDITS.md).
const REVEALS = {
  green: { impact: [210, 100, 0.11], voice: 'triangle', notes: [[392, 0.09, 0]], layer: ['crate-chips', 0.6] },
  blue: { impact: [250, 105, 0.14], voice: 'sine', notes: [[494, 0.10, 0], [659, 0.20, 0.14]], layer: ['crate-chips', 0.8] },
  red: { impact: [156, 54, 0.24], voice: 'triangle', notes: [[294, 0.09, 0], [349, 0.11, 0.13], [587, 0.24, 0.28]], layer: ['crate-chips', 1] },
  orange: { impact: [235, 76, 0.21], voice: 'triangle', notes: [[440, 0.08, 0], [554, 0.08, 0.11], [659, 0.10, 0.22], [880, 0.22, 0.35]], layer: ['crate-fanfare', 0.55] },
  gold: { impact: [196, 62, 0.32], voice: 'sine', notes: [[523, 0.10, 0], [784, 0.08, 0.13], [659, 0.09, 0.24], [1047, 0.30, 0.37]], layer: ['crate-epic', 0.7] },
};
// Nivelamento: o motivo antigo saía ~7 dB abaixo do resto do jogo e o tique ~16 dB (medido em 2026-12, EBU R128).
const REVEAL_GAIN = 2.3, TICK_GAIN = 6;

export function createCrateSfx({ audible, noise, tone, playLine, sample = () => false }) {
  return {
    tick() {
      if (!audible()) return;
      withAudioTag('crate-tick', () => {
        if (sample('crate-tick', { vol: 1, pitch: 0.06 })) { tone('triangle', 610, 245, 0.028, 0.09 * 2); return; }
        noise(0.020, 2100, 0.07 * TICK_GAIN, 'bandpass');
        tone('triangle', 610, 245, 0.028, 0.09 * TICK_GAIN);
      });
    },
    reveal(tier) {
      const sound = REVEALS[tier];
      if (!sound || !audible()) return;
      const tag = `crate-drop-${tier}`;
      const [start, end, duration] = sound.impact;
      withAudioTag(tag, () => {
        tone('sine', start, end, duration, 0.16 * REVEAL_GAIN);
        playLine(sound.voice, sound.notes, 0.13 * REVEAL_GAIN, tag);
        if (tier === 'gold') tone('sine', 1568, 1397, 0.32, 0.065 * REVEAL_GAIN, 0.43);
        if (sound.layer) sample(sound.layer[0], { vol: sound.layer[1], delay: 0.03, pitch: 0 });
      });
    },
  };
}
