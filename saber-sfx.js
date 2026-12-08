// Zumbido, whoosh e estalo do sabre. Samples CC0 do banco (sfx.ogg: Light Sabre Sounds, StillNorthMedia, StarNinjas, Kenney);
// o oscilador/ruído de antes fica de reserva enquanto o banco não carregou (ou se o navegador não decodifica Ogg).

export function createSaberSfx() {
  let actx = null;
  let master = null;
  let noiseBuf = null;
  let humSaw = null;
  let humSine = null;
  let humGainSaw = null;
  let humGainSine = null;
  let bank = null;
  let humLoop = null; // zumbido gravado em loop

  function stopHum() {
    if (humLoop) { try { humLoop.stop(); } catch (e) { /* já parou */ } humLoop = null; }
    const oscs = [humSaw, humSine];
    const gains = [humGainSaw, humGainSine];
    humSaw = null;
    humSine = null;
    humGainSaw = null;
    humGainSine = null;
    for (let i = 0; i < oscs.length; i++) {
      const osc = oscs[i];
      if (!osc) continue;
      try { osc.stop(); } catch (e) { /* já parado */ }
      try { osc.disconnect(); } catch (e) { /* já solto */ }
    }
    for (let i = 0; i < gains.length; i++) {
      const gain = gains[i];
      if (!gain) continue;
      try { gain.disconnect(); } catch (e) { /* já solto */ }
    }
  }

  function noiseBuffer() {
    if (noiseBuf) return noiseBuf;
    const len = actx.sampleRate;
    noiseBuf = actx.createBuffer(1, len, len);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  function burst(dur, fromHz, toHz, vol, filterType) {
    const t = actx.currentTime;
    const src = actx.createBufferSource();
    src.buffer = noiseBuffer();
    const filter = actx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(fromHz, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(toHz, 1), t + dur);
    const gain = actx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t);
    src.stop(t + dur);
  }

  function glide(type, fromHz, toHz, dur, vol) {
    const t = actx.currentTime;
    const osc = actx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(toHz, 1), t + dur);
    const gain = actx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur);
  }

  function ready() {
    return !!(actx && master);
  }
  // Toca um sample do banco (false = ainda não carregou: o sintetizado entra no lugar)
  function smp(id, vol = 1, o = {}) {
    if (!bank || !ready()) return false;
    try { return bank.play(id, { ...o, vol, out: master }); } catch (e) { return false; }
  }

  return {
    bind(ctx, out, sfxBank) {
      bank = sfxBank || null;
      const next = ctx || null;
      if (next !== actx) {
        stopHum();
        noiseBuf = null;
      }
      actx = next;
      master = next ? (out || null) : null;
    },

    hum(on) {
      if (!ready()) {
        if (!on) stopHum();
        return;
      }
      if (!on) {
        stopHum();
        return;
      }
      if (humSaw || humSine || humLoop) return;
      if (bank && bank.ready()) {
        const l = bank.loop('saber-hum', { out: master, vol: 0.8 });
        if (l) { humLoop = l; return; }
      }

      const sawGain = actx.createGain();
      sawGain.gain.value = 0.03;
      sawGain.connect(master);
      const saw = actx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.value = 70;
      saw.connect(sawGain);

      const sineGain = actx.createGain();
      sineGain.gain.value = 0.012;
      sineGain.connect(master);
      const sine = actx.createOscillator();
      sine.type = 'sine';
      sine.frequency.value = 140;
      sine.connect(sineGain);

      humSaw = saw;
      humSine = sine;
      humGainSaw = sawGain;
      humGainSine = sineGain;
      saw.start();
      sine.start();
    },

    // Tudo abaixo é oscilador e ruído gerado na hora. Nenhum sample, nenhuma faixa protegida.
    swing(loud = 1) {
      if (!ready()) return;
      const v = Math.max(0.35, Math.min(1.8, loud || 1));
      if (smp('saber-swing', Math.min(1.1, v), { rate: loud > 1.1 ? 0.88 : 1 })) return; // Sabre Duplo (loud 1,25): mais grave
      burst(0.18, 2000, 340, 0.2 * v, 'bandpass');
      glide('sine', 420, 140, 0.18, 0.07 * v);
    },

    clash() {
      if (!ready()) return;
      if (smp('saber-clash')) return;
      burst(0.12, 1800, 4200, 0.28, 'highpass');
      glide('sine', 900, 1600, 0.12, 0.14);
    },

    parry(perfect) {
      if (!ready()) return;
      if (smp(perfect ? 'saber-parry2' : 'saber-parry')) return;
      burst(perfect ? 0.16 : 0.08, perfect ? 900 : 1400, perfect ? 3200 : 2200, perfect ? 0.34 : 0.16, 'highpass');
      glide('triangle', perfect ? 520 : 300, perfect ? 1480 : 640, perfect ? 0.16 : 0.08, perfect ? 0.12 : 0.05);
    },

    dash() {
      if (!ready()) return;
      if (smp('saber-dash')) return;
      burst(0.14, 500, 180, 0.22, 'lowpass');
      glide('sawtooth', 180, 70, 0.14, 0.05);
    },

    spin() {
      if (!ready()) return;
      if (smp('saber-spin')) return;
      burst(0.42, 1600, 280, 0.18, 'bandpass');
      glide('sine', 240, 90, 0.42, 0.06);
    },

    throw() {
      if (!ready()) return;
      if (smp('saber-throw')) return;
      burst(0.2, 2400, 400, 0.16, 'bandpass');
      glide('square', 660, 180, 0.2, 0.04);
    },

    catch() {
      if (!ready()) return;
      if (smp('saber-catch')) return;
      glide('sine', 880, 220, 0.1, 0.08);
      burst(0.06, 2000, 600, 0.1, 'highpass');
    },

    spinHit() {
      if (!ready()) return;
      if (smp('saber-spinhit')) return;
      burst(0.1, 1200, 3600, 0.2, 'highpass');
    },

    humDrive(k) {
      const hot = Math.max(0, Math.min(1, k || 0));
      if (humLoop) { humLoop.set(0.8 + hot * 0.55, 1 + hot * 0.14); return; }
      if (!ready() || !humGainSaw || !humSaw) return;
      const t = actx.currentTime;
      humGainSaw.gain.setTargetAtTime(0.02 + hot * 0.05, t, 0.06);
      if (humGainSine) humGainSine.gain.setTargetAtTime(0.01 + hot * 0.02, t, 0.06);
      humSaw.frequency.setTargetAtTime(62 + hot * 36, t, 0.08);
      if (humSine) humSine.frequency.setTargetAtTime(124 + hot * 70, t, 0.08);
    },
  };
}
