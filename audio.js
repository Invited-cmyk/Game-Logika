/* Logika Seru - efek suara sintetis (WebAudio, tanpa file audio, jalan offline) */
(function (w) {
  'use strict';
  var ctx = null, on = true;

  function ensure() {
    if (!ctx) {
      var C = w.AudioContext || w.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(f0, f1, dur, type, vol, delay) {
    var c = ensure();
    if (!c || !on) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, vol, delay, freq) {
    var c = ensure();
    if (!c || !on) return;
    var t = c.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 800;
    var g = c.createGain();
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + dur + 0.03);
  }

  var N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568 };

  var SOUNDS = {
    click: function () { tone(660, 880, 0.07, 'sine', 0.14); },
    step: function () { tone(420, 520, 0.09, 'triangle', 0.2); },
    turn: function () { tone(340, 300, 0.08, 'triangle', 0.16); tone(500, 560, 0.06, 'triangle', 0.1, 0.05); },
    jump: function () { tone(260, 760, 0.22, 'square', 0.11); tone(760, 1000, 0.1, 'sine', 0.09, 0.18); },
    bump: function () { tone(170, 70, 0.28, 'sawtooth', 0.22); noise(0.14, 0.2, 0, 300); },
    lava: function () { tone(520, 80, 0.55, 'sawtooth', 0.16); noise(0.5, 0.18, 0, 1200); tone(220, 60, 0.5, 'square', 0.08, 0.05); },
    yes: function () { tone(880, 1180, 0.09, 'sine', 0.12); },
    no: function () { tone(300, 230, 0.12, 'sine', 0.12); },
    correct: function () {
      tone(N.C5, N.C5, 0.14, 'triangle', 0.22);
      tone(N.E5, N.E5, 0.14, 'triangle', 0.22, 0.11);
      tone(N.G5, N.G5, 0.28, 'triangle', 0.24, 0.22);
    },
    wrong: function () {
      tone(330, 330, 0.16, 'square', 0.12);
      tone(247, 196, 0.34, 'square', 0.12, 0.15);
    },
    win: function () {
      var seq = [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E6];
      seq.forEach(function (f, i) { tone(f, f, i === seq.length - 1 ? 0.5 : 0.16, 'triangle', 0.22, i * 0.13); });
      [N.G6, N.E6, N.G6].forEach(function (f, i) { tone(f, f, 0.1, 'sine', 0.1, 0.95 + i * 0.07); });
    },
    error: function () { tone(220, 150, 0.2, 'sawtooth', 0.1); },
    unlock: function () { tone(523, 784, 0.12, 'triangle', 0.14); tone(784, 1046, 0.14, 'triangle', 0.14, 0.1); }
  };

  w.Sound = {
    play: function (n) { try { if (on && SOUNDS[n]) SOUNDS[n](); } catch (e) {} },
    unlock: function () { ensure(); },
    setOn: function (v) { on = !!v; },
    isOn: function () { return on; }
  };
})(window);
