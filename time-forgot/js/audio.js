/* Time Forgot – every sound and note is synthesised; there are no audio files. */
'use strict';
const A = {
  /* how much to raise the naturally quiet effects */
  lift: { pop: 1.7, buzz: 2.3, comet: 2.3, coil: 2.2, star: 1.4, drum: 1.2, long: 1.2, hit: 2.6, kill: 1.3, hurt: 2.4, dash: 4, cash: 3, ui: 3.4, wind: 3, moan: 1.8, rel1: 2.4, rel2: 2.4, swap: 2.6, prize: 1.7, plank: 2, crack: 1.6, orb: 2, tick: 2.4, card: 2.2, buy: 1.8, deny: 1.8, empty: 2.4, spin: 2.2, door: .45, boom: .8 },
  on: false, vol: { sfx: .8, music: .5 }, last: {},
  init() {
    this.session();
    if (this.cx && this.stuck) { try { this.cx.close(); } catch (e) { } this.cx = null; this.on = false; this.last = {}; this.next = 0; this.stuck = false; }
    if (this.cx) { if (this.cx.state !== 'running') { const p = this.cx.resume(); p && p.catch && p.catch(() => { }); } return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const c = this.cx = new AC({ latencyHint: 'interactive' }); this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 5; this.lim = c.createWaveShaper(); { const k = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, m = Math.abs(x); k[i] = Math.sign(x) * (m < .7 ? m : .7 + .27 * Math.tanh((m - .7) / .27)); } this.lim.curve = k; } const pre = c.createGain(); pre.gain.value = .5; this.comp.connect(pre); pre.connect(this.lim); this.lim.connect(c.destination);
      this.sg = c.createGain(); this.mg = c.createGain(); /* effects run through a soft clipper: it adds the upper harmonics a phone speaker can actually play */
      const sc = c.createWaveShaper(), sq = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; sq[i] = Math.tanh(x * 2.4) / Math.tanh(2.4); } sc.curve = sq; this.sg.connect(sc); sc.connect(this.comp); this.dk = c.createGain(); this.mg.connect(this.dk); this.dk.connect(this.comp);
      const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
      const sh = this.shape = c.createWaveShaper(), q = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; q[i] = Math.tanh(x * 7); } sh.curve = q; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3100; sh.connect(lp); this.gt = c.createGain(); this.gt.gain.value = .5; lp.connect(this.gt); this.gt.connect(this.mg);
      this.setVol(); this.on = true; this.live = 0; this.rm = -1; this.smp = {}; if (this.raw) for (const k in this.raw) for (const y of this.raw[k]) this.put(k, y); this.bake(); c.resume && c.resume();
    } catch (e) { this.cx = null; }
  },
  /* iPhones treat Web Audio like a ringtone: the silent switch mutes it. Asking for a "playback" session, and keeping a
     silent clip looping in a real audio element, makes the game behave like a video or music app instead. */
  session() {
    const want = this.vol.sfx + this.vol.music > 0; try { if (navigator.audioSession) navigator.audioSession.type = want ? 'playback' : 'ambient'; } catch (e) { }
    if (!(/iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1)) return;
    if (!this.hush) { const n = 8000, b = new Uint8Array(44 + n), d = new DataView(b.buffer), t = (o, q) => [...q].forEach((c, i) => b[o + i] = c.charCodeAt(0)); t(0, 'RIFF'); d.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); t(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44); let q = ''; b.forEach(c => q += String.fromCharCode(c)); const e = this.hush = document.createElement('audio'); e.loop = true; e.preload = 'auto'; e.setAttribute('playsinline', ''); e.setAttribute('x-webkit-airplay', 'deny'); e.disableRemotePlayback = true; e.src = 'data:audio/wav;base64,' + btoa(q); }
    if (want && this.hush.paused) { const p = this.hush.play(); p && p.catch && p.catch(() => { }); } else if (!want) this.hush.pause();
  },
  /* runs on every completed touch, click or key: the only moments iOS lets a page start sound */
  wake() { this.init(); if (this.cx && this.cx.state === 'running') { const t = this.cx.currentTime, n = performance.now(); if (this.wt && n - this.wn > 1500) { if (t - this.wt < .05 && this.wc === this.cx) { this.stuck = true; this.init(); } this.wt = 0; } if (!this.wt) { this.wt = Math.max(t, 1e-6); this.wn = n; this.wc = this.cx; } } },
  sleep() { this.wt = 0; if (this.hush) this.hush.pause(); if (this.cx) { const p = this.cx.suspend(); p && p.catch && p.catch(() => { }); } },
  setVol() { if (!this.cx) return; this.sg.gain.value = this.vol.sfx * 2.3; this.mg.gain.value = this.vol.music * .26; if (this.xg) { this.xg.gain.value = this.vol.sfx * .5; this.xs.gain.value = this.vol.sfx * .28; } },
  osc(type, f0, f1, dur, g, when = 0, dest) { const c = this.cx, t = c.currentTime + when, o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(v); v.connect(dest || this.sg); o.start(t); o.stop(t + dur + .02); },
  nz(type, f0, f1, dur, g, when = 0, q = 1, dest) { const c = this.cx, t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(v); v.connect(dest || this.sg); s.start(t, Math.random() * .8); s.stop(t + dur + .02); },
  play(n, a = 1) {
    if (!this.on || !this.cx || this.cx.state !== 'running') return; const H = this.map[n]; if (H && this.smp[H[0]]) { if (n === 'drum') this.hit('pump', { when: .26 }); return this.hit(H[0], H[1]); } const now = this.cx.currentTime; if (this.last[n] && now - this.last[n] < .028) return; this.last[n] = now;
    const k = this.lift[n] || 1, O = (t, f, h, d, g, ...q) => this.osc(t, f, h, d, g * k, ...q), N = (t, f, h, d, g, ...q) => this.nz(t, f, h, d, g * k, ...q);
    switch (n) {
      case 'pop': O('sine', 170, 45, .13, .42); O('square', 620, 110, .1, .17); N('highpass', 2400, 900, .07, .24); break;
      case 'buzz': O('sine', 150, 55, .07, .3); O('sawtooth', 520, 110, .06, .13); N('bandpass', 2600, 1100, .05, .26); break;
      case 'drum': O('sine', 190, 42, .28, .6); N('lowpass', 3800, 260, .26, .62); O('square', 300, 60, .1, .14); break;
      case 'comet': O('sawtooth', 900, 120, .1, .15); O('sine', 170, 60, .1, .32); N('bandpass', 1900, 700, .08, .3); break;
      case 'long': O('sawtooth', 2400, 90, .42, .2); O('sine', 150, 40, .36, .5); N('highpass', 1200, 300, .34, .32); break;
      case 'star': O('sine', 340, 70, .24, .5); N('lowpass', 1200, 200, .2, .4); break;
      case 'coil': for (let i = 0; i < 4; i++) O('sawtooth', 1500 + Math.random() * 1400, 200, .1, .1, i * .035); N('highpass', 4200, 1800, .2, .18); break;
      case 'hit': O('triangle', 950, 420, .05, .2); break;
      case 'crit': N('highpass', 5200, 2400, .11, .3); O('sine', 120, 45, .12, .36); O('square', 1250, 1900, .05, .08); O('triangle', 1900, 2500, .1, .16, .03); break;
      case 'kill': O('sine', 135, 38, .16, .2); { const f = 330 * Math.pow(2, [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27][Math.min(11, a - 1)] / 12); O('triangle', f, f, .14, .05, .03); } break;
      case 'boom': O('sine', 130, 30, .55, .75); N('lowpass', 2600, 90, .6, .7); break;
      case 'empty': O('square', 260, 200, .04, .1); break;
      case 'rel1': N('bandpass', 1700, 900, .05, .32, 0, 3); O('square', 320, 180, .04, .07); break;
      case 'rel2': N('bandpass', 2600, 1700, .06, .4, 0, 4); O('square', 520, 780, .05, .1, .03); break;
      case 'swap': N('bandpass', 900, 2600, .09, .2, 0, 2); break;
      case 'jump': O('triangle', 240, 520, .13, .13); N('bandpass', 700, 1800, .09, .12, 0, 1.2); break;
      case 'boing': O('sine', 170, 640, .3, .34); O('triangle', 340, 900, .12, .2, .03); break;
      case 'splash': N('bandpass', 1800, 500, .5, .5, 0, .8); N('highpass', 3000, 2000, .18, .35, .05); break;
      case 'coin': O('triangle', 880 * a, 890 * a, .16, .09); O('triangle', 1320 * a, 1330 * a, .16, .22, .07); break;
      case 'dash': N('bandpass', 500, 3400, .2, .36, 0, 1.5); break;
      case 'perfect': [880, 1318, 1760, 2637].forEach((f, i) => O('triangle', f, f, .34, .13, i * .045)); O('sine', 90, 45, .5, .4); break;
      case 'hurt': O('sawtooth', 210, 75, .22, .26); N('lowpass', 900, 200, .2, .42); break;
      case 'buy': [523, 784, 1047].forEach((f, i) => O('square', f, f, .11, .09, i * .06)); break;
      case 'deny': O('square', 165, 150, .13, .13); O('square', 140, 125, .16, .13, .12); break;
      case 'door': N('lowpass', 500, 160, .8, .52); O('sawtooth', 70, 55, .7, .16); O('sine', 120, 40, .3, .4, .7); break;
      case 'plank': O('square', 190, 90, .07, .15); N('bandpass', 1300, 600, .07, .34); break;
      case 'crack': N('bandpass', 900, 350, .13, .46, 0, 1.4); O('square', 130, 70, .1, .12); break;
      case 'power': for (let i = 0; i < 8; i++) O('sawtooth', 60 + i * 34, 90 + i * 60, .5, .1, i * .09); N('highpass', 2600, 6200, .9, .14, .3); break;
      case 'spin': O('square', 500 + a * 700, 600 + a * 700, .04, .07); break;
      case 'prize': [659, 784, 988, 1319, 1568].forEach((f, i) => O('square', f, f, .16, .09, i * .08)); break;
      case 'gong': [98, 147, 196.5, 261, 392].forEach((f, i) => O('sine', f, f * .985, 2.3 - i * .3, .22 / (i + 1))); N('bandpass', 1500, 500, .5, .16); break;
      case 'end': [392, 494, 587, 784].forEach((f, i) => O('triangle', f, f, .3, .15, i * .11)); break;
      case 'charge': O('sawtooth', 70, 640, .65, .24); N('bandpass', 300, 4200, .65, .3, 0, 2); break;
      case 'beam': O('sawtooth', 130, 110, .2, .16); N('lowpass', 1800, 1400, .2, .24); O('square', 65, 62, .2, .1); break;
      case 'blast': O('sine', 210, 28, 1.1, .85); N('lowpass', 5200, 90, 1.2, .72); break;
      case 'roar': O('sawtooth', 105, 52, .85, .38); O('sawtooth', 111, 47, .85, .3); N('bandpass', 520, 190, .8, .5, 0, 2); break;
      case 'moan': { const f = 58 + Math.random() * 34; O('sawtooth', f, f * .62, .8, .1); O('sawtooth', f * 1.03, f * .66, .8, .08); N('bandpass', 700, 260, .7, .16, 0, 4); break; }
      case 'wind': O('sine', 1300, 2100, .13, .09); break;
      case 'orb': O('sine', 380, 860, .2, .13); break;
      case 'item': [784, 988, 1175, 1568].forEach((f, i) => O('triangle', f, f * 1.01, .22, .14, i * .055)); break;
      case 'cash': O('square', 1319, 1319, .05, .05); O('square', 1760, 1760, .09, .05, .05); break;
      case 'card': N('bandpass', 1400, 3200, .08, .22, 0, 2); O('triangle', 440, 660, .1, .08); break;
      case 'epic': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => { O('sawtooth', f, f, .3, .06, i * .07); O('triangle', f, f, .3, .1, i * .07); }); O('sine', 80, 40, .6, .5); break;
      case 'tick': O('square', 700 + a * 700, 700 + a * 700, .025, .035); break;
      case 'ui': O('square', 660, 880, .05, .06); break;
      case 'down': O('sawtooth', 300, 38, 1.2, .3); N('lowpass', 1200, 90, 1, .3); break;
      case 'beat': O('sine', 66, 40, .13, .5); O('sine', 58, 36, .15, .4, .19); break;
      case 'clash': O('sawtooth', 160 + a * 220, 190 + a * 260, .09, .16); N('bandpass', 1200 + a * 1600, 900, .08, .26); break;
      case 'talk': O(a.w || 'square', a.f * (1 + (Math.random() - .5) * .22), a.f, .055, a.g || .05); break;
    }
  },
  /* ---- music: a small step sequencer. Notes are semitones from E2; '.' rests ---- */
  /* events that use the heavy, pre-built sounds in sound.js */
  map: { pop: ['pop', { duck: .55, top: 1 }], buzz: ['buzz', { duck: .5, top: 1 }], drum: ['drum', { duck: .3, dt: .3, top: 1 }], comet: ['comet', { duck: .45, top: 1 }], long: ['long', { duck: .2, dt: .5, top: 1 }], star: ['star', { duck: .5, top: 1 }], coil: ['coil', { duck: .5, top: 1 }], boom: ['boom', { duck: .25, dt: .4, top: 1 }], roar: ['roar', { duck: .2, dt: 1.2, top: 1 }], crack: ['smash'], hurt: ['claw', { duck: .4, dt: .25, top: 1 }] },
  songs: {
    title: { bpm: 96, riff: [0, , , , , , 0, , 1, , , , , , -2, ,], ch: [[0, 7, 12, 15], [-4, 3, 8, 12], [-2, 5, 10, 14], [-5, 2, 7, 11]], bass: 'x...x...x...x.x.', kick: 'x.......x.......', sn: '................', hat: '..x...x...x...x.', pad: 1, lead: [24, , , 27, , , 31, , 29, , , 27, , 24, , , 20, , , 24, , , 27, , 26, , , , , , , , 22, , , 26, , , 29, , 27, , , 26, , 22, , , 23, , , 26, , 30, , , 31, , , , , , , ,] },
    battle0: { bpm: 164, riff: [0, 0, , 0, 0, , 3, , 0, 0, , 0, 1, , -2, ,], ch: [[0, 7, 12], [-4, 3, 8], [-2, 5, 10], [0, 7, 12]], bass: 'x.xxx.xxx.xxx.xx', kick: 'x.xxx.x.x.xxx.x.', sn: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', gtr: 1, lead: [24, , 27, , 31, , 29, 27, 29, , , , 24, , , , 32, , 31, , 27, , 24, , 27, , , , , , , , 26, , 29, , 34, , 31, 29, 31, , , , 26, , , , 27, , 29, , 31, , 34, , 36, , , , 31, , , ,] },
    battle1: { bpm: 134, riff: [0, , , 0, , , 0, , 0, , 1, , 0, , 0, 0], ch: [[-3, 4, 9], [-3, 4, 9], [-7, 0, 5], [-5, 2, 7]], bass: 'x..x..x.x..x..x.', kick: 'x...x...x...x...', sn: '....x.......x...', hat: '..x...x...x...x.', arp: 1, lead: [33, , , , 31, , 28, , , , 28, , 31, , , , 33, , , , 36, , 38, , , , 36, , 33, , , , 29, , , , 33, , 36, , , , 38, , 36, , , , 35, , , , 31, , 28, , 31, , , , , , , ,] },
    battle2: { bpm: 152, riff: [0, 0, 0, , 1, , 0, 0, 0, , 6, , 5, , 1, ,], ch: [[0, 7, 12], [1, 8, 13], [-4, 3, 8], [-1, 6, 11]], bass: 'x.x.x.xxx.x.x.xx', kick: 'x..x..x.x..x..x.', sn: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', gtr: 1, arp: 1, lead: [31, , , 30, , , 31, , 36, , , , 31, , , , 32, , , 31, , , 32, , 37, , , , 32, , , , 27, , , 31, , , 32, , 36, , , , 39, , , , 38, , , 35, , , 30, , 35, , , , , , , ,] },
    battle3: { bpm: 108, riff: [0, , , , , , 0, , , , 1, , , , , ,], ch: [[0, 7, 15], [-4, 3, 8], [1, 8, 13], [-1, 6, 11]], bass: 'x.....x...x.....', kick: 'x.........x.....', sn: '............x...', hat: '..x...x...x...x.', arp: 1, pad: 1, lead: [] },
    battle4: { bpm: 126, riff: [0, , , 0, , , 0, , 0, , , 0, , , -2, ,], ch: [[0, 7, 12], [-2, 5, 10], [-4, 3, 8], [-5, 2, 7]], bass: 'x..x..x.x..x..x.', kick: 'x...x...x...x...', sn: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx', gtr: 1, arp: 1, lead: [] },
    battle5: { bpm: 104, riff: [0, , , , 3, , , , 5, , , , 3, , , ,], ch: [[0, 7, 12], [3, 10, 15], [5, 12, 17], [-2, 5, 10]], bass: 'x.....x.x.......', kick: 'x.......x.......', sn: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', gtr: 0, arp: 1, lead: [] },
    night1: { bpm: 98, riff: [0, , , , , , , , , , 1, , , , , ,], ch: [[0, 7, 15], [1, 8, 13], [-4, 3, 12], [-1, 6, 11]], bass: 'x.....x.....x...', kick: 'x.......x.......', sn: '................', hat: 'x...x...x...x...', arp: 1, pad: 1, lead: [] },
    night2: { bpm: 142, riff: [0, 0, , 0, , 0, 3, , 0, 0, , 5, , 3, 1, ,], ch: [[0, 7, 12], [-2, 5, 10], [-4, 3, 8], [1, 8, 13]], bass: 'x.xxx.x.x.xxx.x.', kick: 'x...x.x.x...x.x.', sn: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', gtr: 1, arp: 1, lead: [] },
    boss: { bpm: 184, riff: [0, 0, 0, 0, 1, , 0, 0, 0, 0, 3, , 1, , 0, 0], ch: [[0, 7, 12], [0, 7, 12], [1, 8, 13], [-2, 5, 10]], bass: 'xxxxxxxxxxxxxxxx', kick: 'xxx.xxx.xxx.xxxx', sn: '....x.......x.xx', hat: 'x.x.x.x.x.x.x.x.', gtr: 1, lead: [36, , 35, , 31, , 27, , 31, , , , , , , , 36, , 35, , 31, , 39, , 38, , , , , , , , 37, , 36, , 32, , 29, , 32, , , , 37, , , , 34, , 38, , 41, , 38, , 34, , , , , , , ,] },
    calm: { bpm: 84, ch: [[0, 7, 15], [3, 10, 15], [-4, 3, 12], [-2, 5, 14]], bass: 'x.......x.......', kick: '................', sn: '................', hat: '................', pad: 1, arp: 1, lead: [] },
    villain: { bpm: 92, riff: [0, , , 0, , , , , 6, , , 5, , , , ,], ch: [[0, 6, 12], [1, 7, 13], [0, 6, 12], [-1, 5, 11]], bass: 'x..x..x...x.x...', kick: 'x.......x.......', sn: '............x...', hat: '................', pad: 1, gtr: 0, lead: [24, , , , 30, , , , 29, , , , , , , , 25, , , , 31, , , , 30, , , , , , , ,] },
    win: { bpm: 138, ch: [[3, 10, 15], [-2, 5, 10], [0, 7, 12], [-4, 3, 8]], bass: 'x.x.x.x.x.x.x.x.', kick: 'x...x...x...x...', sn: '....x.......x...', hat: '..x...x...x...x.', gtr: 1, lead: [27, , 31, , 34, , , , 39, , 38, , 34, , , , 29, , 34, , 38, , , , 41, , , , 38, , , , 31, , 34, , 36, , , , 43, , 41, , 38, , , , 32, , 36, , 39, , 43, , 44, , , , , , , ,] }
  },
  music(n) { if (this.cur === n) return; this.cur = n; this.step = 0; this.next = 0; },
  f(s) { return 73.42 * Math.pow(2, s / 12); },
  tick(calm) {
    if (!this.on || !this.cur || !this.cx || this.cx.state !== 'running' || this.vol.music <= 0) return; const c = this.cx, S = this.songs[this.cur], dt = 60 / S.bpm / 4; if (this.next < c.currentTime) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .22) {
      const bed = /^(battle|night)/.test(this.cur), w = this.next - c.currentTime, i = this.step % 16, bar = (this.step >> 4) % 4, ch = S.ch[bar], full = !calm && (this.step >> 6) % 2 === 1 || S.pad, M = this.mg;
      if (S.bass[i] === 'x') { const f = this.f(ch[0] - 0); this.osc('sawtooth', f, f, dt * 1.7, .2, w, this.gt); this.osc('triangle', f, f, dt * 1.8, .26, w, M); }
      if (S.kick[i] === 'x') this.osc('sine', 145, 42, .15, .5, w, M); if (S.sn[i] === 'x') { this.nz('highpass', 1500, 1200, .13, bed ? .12 : .24, w, 1, M); this.osc('triangle', 230, 150, .09, .18, w, M); } if (S.hat[i] === 'x') this.nz('highpass', 7500, 7500, .035, bed ? .035 : .08, w, 1, M);
      if (S.riff && !calm) { const r = S.riff[i]; if (r !== undefined) for (const n of [0, 7]) for (const d of [.996, 1.005]) { const f = this.f((ch[0] % 12) * (n ? 1 : 1) + r + n); this.osc('sawtooth', f, f, dt * (S.riff[i + 1] === undefined ? 1.9 : .85), bed ? .05 : .1, w, this.shape); } }
      else if (S.gtr && i % 4 === 0 && !calm) for (const n of [0, 7, 12]) { const f = this.f(ch[0] + n); this.osc('sawtooth', f, f, dt * 3.6, .075, w, this.shape); this.osc('sawtooth', f * 1.006, f * 1.006, dt * 3.6, .06, w, this.shape); }
      if (S.arp && i % 2 === 0) { const n = ch[(i / 2) % ch.length] + 24 + (i % 8 === 6 ? 12 : 0), f = this.f(n); this.osc('square', f, f, dt * 1.5, .032, w, M); }
      if (S.pad && i === 0) for (const n of ch) for (const d of [.997, 1.004]) { const f = this.f(n + 12) * d; this.osc('sawtooth', f, f, dt * 17, .022, w, M); }
      const L = S.lead[this.step % 64]; if (L !== undefined && full && S.lead.length && !bed) { const f = this.f(L + 0); this.osc('square', f, f, dt * 3.2, .062, w, M); this.osc('sawtooth', f * 1.005, f * 1.005, dt * 3, .045, w, M); this.osc('square', f, f, dt * 2, .02, w + dt * 1.5, M); }
      this.step++; this.next += dt;
    }
  }
};
