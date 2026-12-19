/**
 * Efeitos sonoros e música sintetizados com Web Audio (nenhum arquivo de áudio,
 * nenhuma licença de terceiros, funciona 100% offline).
 */
export type Sfx =
  | 'spark'
  | 'smoke'
  | 'party'
  | 'arena'
  | 'king'
  | 'shuffle'
  | 'deal'
  | 'card'
  | 'roundWin'
  | 'roundLose'
  | 'truco'
  | 'coins'
  | 'legend'
  | 'win'
  | 'lose'
  | 'click'
  | 'signal'
  | 'chat'
  | 'tick'
  | 'epic'
  | 'slap'
  | 'chips'
  | 'thunder'
  | 'count'
  // Zap de cada kit
  | 'zapGold'
  | 'katana'
  | 'meteor'
  | 'howl'
  | 'cannon'
  | 'wave'
  | 'clash'
  | 'roar'
  | 'zeus'
  | 'allin'
  | 'royal'
  | 'flourish'
  | 'sleigh';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  sfxOn = true;
  sfxVolume = 0.8;
  musicOn = false;
  musicVolume = 0.4;
  vibrationOn = true;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  /** Deve ser chamado num gesto do usuário (toque) para liberar o áudio no iOS. */
  unlock(): boolean {
    const ctx = this.ensure();
    if (!ctx) return false;
    // iOS: tocar um buffer mudo dentro do gesto libera o contexto de vez
    try {
      const b = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = b;
      src.connect(ctx.destination);
      src.start(0);
    } catch { /* ignora */ }
    if (this.musicOn && !this.musicTimer) this.startMusic();
    return ctx.state === 'running';
  }

  /** Ao voltar do segundo plano o iOS suspende/interrompe o áudio: retomar. */
  resume() {
    if (!this.ctx) return;
    const st = this.ctx.state as string;
    if (st === 'suspended' || st === 'interrupted') void this.ctx.resume().catch(() => undefined);
  }

  /** iPhone: tocar mesmo com a chave do silencioso ligada (Safari 16.4+). */
  setPlayInSilent(on: boolean) {
    const nav = navigator as unknown as { audioSession?: { type: string } };
    if (nav.audioSession) {
      try { nav.audioSession.type = on ? 'playback' : 'ambient'; } catch { /* ignora */ }
    }
  }

  configure(o: { sfx: boolean; sfxVolume: number; music: boolean; musicVolume: number; vibration: boolean }) {
    this.sfxOn = o.sfx;
    this.sfxVolume = o.sfxVolume;
    this.vibrationOn = o.vibration;
    const musicChanged = this.musicOn !== o.music;
    this.musicOn = o.music;
    this.musicVolume = o.musicVolume;
    if (this.musicGain) this.musicGain.gain.value = this.musicVolume * 0.18;
    if (musicChanged) {
      if (o.music && this.ctx) this.startMusic();
      else this.stopMusic();
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.3, when = 0, slideTo?: number) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * this.sfxVolume, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol = 0.2, when = 0, hp = 1500, type: BiquadFilterType = 'highpass') {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hp;
    const g = ctx.createGain();
    g.gain.value = vol * this.sfxVolume;
    src.connect(f).connect(g).connect(this.master);
    src.start(t);
  }

  play(s: Sfx) {
    if (!this.sfxOn) return;
    switch (s) {
      case 'shuffle':
        for (let i = 0; i < 7; i++) this.noise(0.05, 0.15, i * 0.045, 2500);
        break;
      case 'deal':
        this.noise(0.06, 0.12, 0, 3000);
        break;
      case 'card':
        this.noise(0.07, 0.25, 0, 1200);
        this.tone(180, 0.06, 'triangle', 0.15);
        break;
      case 'roundWin':
        this.tone(660, 0.12, 'triangle', 0.2);
        this.tone(880, 0.18, 'triangle', 0.2, 0.1);
        break;
      case 'roundLose':
        this.tone(330, 0.15, 'triangle', 0.18);
        this.tone(247, 0.22, 'triangle', 0.18, 0.12);
        break;
      case 'truco':
        this.tone(220, 0.35, 'sawtooth', 0.22, 0, 440);
        this.tone(330, 0.35, 'square', 0.12, 0.05, 660);
        this.noise(0.25, 0.2, 0, 400);
        break;
      case 'coins':
        [1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.15, i * 0.07));
        break;
      case 'win':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.22, i * 0.12));
        break;
      case 'lose':
        [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.2, i * 0.15));
        break;
      case 'click':
        this.tone(900, 0.04, 'square', 0.06);
        break;
      case 'signal':
        this.tone(1200, 0.06, 'sine', 0.1);
        this.tone(1500, 0.06, 'sine', 0.1, 0.06);
        break;
      case 'chat':
        this.tone(700, 0.05, 'sine', 0.1);
        break;
      case 'tick':
        this.tone(1500, 0.04, 'square', 0.08);
        break;
      case 'slap': // tapa na mesa
        this.noise(0.12, 0.55, 0, 900, 'lowpass');
        this.tone(95, 0.18, 'sine', 0.45, 0, 55);
        this.noise(0.05, 0.25, 0, 3000);
        break;
      case 'chips': // fichas batendo
        for (let i = 0; i < 9; i++) {
          this.tone(2400 + ((i * 397) % 900), 0.05, 'triangle', 0.09, i * 0.055);
          this.noise(0.03, 0.08, i * 0.055, 4000);
        }
        break;
      case 'thunder': // trovão
        this.noise(0.12, 0.5, 0, 5000);
        this.noise(1.4, 0.6, 0.05, 260, 'lowpass');
        this.tone(55, 1.2, 'sawtooth', 0.12, 0.05, 35);
        break;
      case 'zapGold': // brilho dourado + impacto na mesa
        this.tone(80, 0.35, 'sine', 0.5, 0, 45);
        this.noise(0.15, 0.5, 0, 700, 'lowpass');
        [784, 988, 1175, 1568, 1976].forEach((f, i) => this.tone(f, 0.6, 'sine', 0.09, 0.15 + i * 0.06));
        break;
      case 'katana': // fumaça, shurikens e corte
        this.noise(0.5, 0.25, 0, 500, 'lowpass');
        for (let i = 0; i < 4; i++) this.noise(0.12, 0.18, 0.55 + i * 0.12, 5000);
        this.noise(0.18, 0.4, 1.15, 6000);
        this.tone(3200, 0.7, 'sine', 0.08, 1.18, 2400);
        break;
      case 'meteor': // assobio caindo + explosão
        this.tone(1800, 0.75, 'sine', 0.12, 0, 200);
        this.noise(0.75, 0.2, 0, 2000);
        this.tone(60, 1.0, 'sine', 0.6, 0.75, 30);
        this.noise(1.1, 0.6, 0.75, 400, 'lowpass');
        break;
      case 'howl': // uivo de lobo
        this.tone(330, 0.5, 'sine', 0.22, 0.1, 620);
        this.tone(620, 1.3, 'sine', 0.22, 0.6, 470);
        this.tone(660, 1.3, 'triangle', 0.06, 0.6, 500);
        this.noise(0.5, 0.12, 1.4, 1500);
        break;
      case 'cannon': // tiro de canhão + moedas
        this.noise(0.6, 0.7, 0, 300, 'lowpass');
        this.tone(70, 0.6, 'sine', 0.6, 0, 35);
        [1318, 1568, 2093, 1760, 2349].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.12, 0.5 + i * 0.08));
        break;
      case 'wave': // onda gigante
        this.noise(1.6, 0.45, 0, 600, 'lowpass');
        this.noise(1.0, 0.2, 0.5, 3000);
        this.tone(110, 1.4, 'sine', 0.2, 0, 70);
        break;
      case 'clash': // espadas cruzando
        this.noise(0.25, 0.2, 0, 4000);
        [2637, 3136, 3951].forEach((f, i) => this.tone(f, 0.9, 'triangle', 0.09, 0.3 + i * 0.01));
        this.noise(0.08, 0.5, 0.3, 6000);
        break;
      case 'roar': // rugido
        this.tone(140, 0.9, 'sawtooth', 0.18, 0, 70);
        this.noise(0.9, 0.35, 0, 500, 'lowpass');
        this.tone(95, 0.9, 'square', 0.08, 0.05, 60);
        break;
      case 'zeus': // três raios + coro
        for (let i = 0; i < 3; i++) this.noise(0.12, 0.45, i * 0.22, 5000);
        this.noise(1.6, 0.55, 0.1, 240, 'lowpass');
        [262, 330, 392, 523].forEach((f) => this.tone(f, 1.6, 'triangle', 0.07, 0.7));
        break;
      case 'allin': // torre de fichas explodindo
        for (let i = 0; i < 16; i++) {
          this.tone(2000 + ((i * 523) % 1400), 0.05, 'triangle', 0.09, i * 0.04);
          this.noise(0.03, 0.08, i * 0.04, 4000);
        }
        this.tone(90, 0.4, 'sine', 0.4, 0, 50);
        break;
      case 'royal': // chuva de fichas e diamantes + coroa
        for (let i = 0; i < 12; i++) this.tone(2200 + ((i * 431) % 1600), 0.08, 'sine', 0.08, i * 0.09);
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.16, 1.1 + i * 0.1));
        break;
      case 'sleigh': // guizos do trenó + "ho ho ho"
        for (let i = 0; i < 14; i++) {
          this.tone(2637 + ((i * 311) % 700), 0.06, 'triangle', 0.08, i * 0.07);
          this.tone(3520, 0.04, 'sine', 0.05, i * 0.07 + 0.03);
        }
        [0, 0.28, 0.56].forEach((t) => this.tone(150, 0.22, 'sawtooth', 0.14, 1.1 + t, 120));
        [523, 659, 784].forEach((f, i) => this.tone(f, 0.6, 'triangle', 0.1, 1.9 + i * 0.08));
        break;
      case 'flourish': // naipes girando
        [659, 784, 988, 1318].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.14, i * 0.12));
        this.tone(1568, 0.8, 'sine', 0.1, 0.6);
        break;
      case 'count':
        this.tone(440, 0.12, 'square', 0.12);
        this.tone(220, 0.12, 'sine', 0.2);
        break;
      case 'legend': // kit lendário: brilho cristalino
        [1046, 1318, 1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.1, i * 0.05));
        this.tone(523, 0.6, 'triangle', 0.08, 0, 1046);
        break;
      case 'spark': // estalos elétricos
        for (let i = 0; i < 6; i++) this.noise(0.03, 0.3, i * 0.06 + (i % 2) * 0.02, 6000);
        this.tone(1900, 0.25, 'square', 0.06, 0, 900);
        break;
      case 'smoke': // sopro de fumaça
        this.noise(0.9, 0.3, 0, 350, 'lowpass');
        this.tone(160, 0.6, 'sine', 0.12, 0.05, 90);
        break;
      case 'party': // apito de festa + confete
        this.tone(900, 0.35, 'square', 0.08, 0, 1600);
        for (let i = 0; i < 8; i++) this.noise(0.02, 0.12, 0.3 + i * 0.04, 5000);
        break;
      case 'arena': // gongo + torcida
        this.tone(196, 1.4, 'triangle', 0.3, 0, 180);
        this.tone(392, 1.0, 'sine', 0.12);
        this.noise(1.3, 0.25, 0.2, 900, 'bandpass');
        break;
      case 'king': // trombetas da coroação
        [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.35, 'sawtooth', 0.1, i * 0.12));
        this.tone(1046, 1.0, 'sawtooth', 0.12, 0.5);
        [1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.8, 'sine', 0.06, 0.6 + i * 0.05));
        break;
      case 'epic':
        [110, 147, 196, 262].forEach((f, i) => this.tone(f, 0.9, 'sawtooth', 0.14, i * 0.06, f * 2));
        this.noise(0.9, 0.25, 0.05, 200);
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.15, 0.4 + i * 0.08));
        break;
    }
  }

  /** Som de cada pedido: TRUCO tapa, SEIS fichas, NOVE trovão, DOZE silêncio → contagem → explosão. */
  shout(word: string, value = 3, sfx?: string) {
    if (!this.sfxOn) return;
    const later = (ms: number, fn: () => void) => window.setTimeout(fn, ms);
    if (sfx) {
      // grito de truco com som próprio (pedido 61): o som do tema no lugar do tapa/fichas/trovão
      const own = sfx as Sfx;
      if (value >= 12) {
        [450, 750, 1050].forEach((ms) => later(ms, () => this.play('count')));
        later(1350, () => {
          this.play(own);
          this.play('epic');
          this.speak(word, value);
        });
      } else {
        this.play(own);
        later(value >= 9 ? 250 : 220, () => this.speak(word, value));
      }
      return;
    }
    if (value >= 12) {
      // a) silêncio  b) 3… 6… 9…  c) explosão
      [450, 750, 1050].forEach((ms) => later(ms, () => this.play('count')));
      later(1350, () => {
        this.play('epic');
        this.play('thunder');
        this.speak(word, value);
      });
      return;
    }
    if (value >= 9) {
      this.play('thunder');
      later(250, () => this.speak(word, value));
    } else if (value >= 6) {
      this.play('chips');
      later(200, () => this.speak(word, value));
    } else {
      later(330, () => this.play('slap'));
      later(380, () => this.speak(word, value));
    }
  }

  /** Grito com a voz sintetizada do aparelho (offline quando disponível). */
  private speak(word: string, value: number) {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const u = new SpeechSynthesisUtterance(word + '!');
      u.lang = 'pt-BR';
      u.pitch = value >= 12 ? 0.6 : value >= 9 ? 0.7 : 0.85;
      u.rate = value >= 9 ? 1.0 : 1.15;
      u.volume = this.sfxVolume;
      const v = synth.getVoices().find((x) => x.lang?.toLowerCase().startsWith('pt') && x.localService);
      if (v) u.voice = v;
      else if (synth.getVoices().length && !synth.getVoices().some((x) => x.lang?.toLowerCase().startsWith('pt'))) return;
      synth.cancel();
      synth.speak(u);
    } catch {
      /* sem voz */
    }
  }

  vibrate(pattern: number | number[]) {
    if (!this.vibrationOn) return;
    if (canVibrate()) navigator.vibrate(pattern);
  }

  startMusic() {
    const ctx = this.ensure();
    if (!ctx || !this.musicGain || this.musicTimer !== null) return;
    this.musicGain.gain.value = this.musicVolume * 0.18;
    // loop curto de violão "caipira" sintetizado: I - IV - V - I em Sol
    const chords = [
      [196, 247, 294],
      [262, 330, 392],
      [294, 370, 440],
      [196, 247, 294],
    ];
    let step = 0;
    const tick = () => {
      if (!this.ctx || !this.musicGain) return;
      const chord = chords[Math.floor(step / 4) % chords.length];
      const t = this.ctx.currentTime;
      const notes = step % 2 === 0 ? [chord[0] / 2] : chord;
      notes.forEach((f, i) => {
        const o = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.02);
        g.gain.exponentialRampToValueAtTime(0.5, t + i * 0.02 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.02 + 0.5);
        o.connect(g).connect(this.musicGain!);
        o.start(t + i * 0.02);
        o.stop(t + 0.6);
      });
      step++;
    };
    tick();
    this.musicTimer = window.setInterval(tick, 400);
  }

  stopMusic() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}

export function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export const sound = new SoundEngine();
