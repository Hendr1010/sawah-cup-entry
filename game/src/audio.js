// Sawah Cup sounds: every sound is synthesized with WebAudio, no audio files.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});
  var ctx = null;
  var crowdGain = null;
  var crowdLevel = 0; // 0 quiet .. 1 roaring, driven by the match

  function ensureAudio() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      crowdGain = ctx.createGain();
      crowdGain.gain.value = 0.0;
      crowdGain.connect(ctx.destination);
      startCrowdBed();
    } catch (e) { ctx = null; }
    return ctx;
  }

  // Looping filtered noise: the crowd bed. Its volume follows crowdLevel.
  function startCrowdBed() {
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    var filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = 500; filt.Q.value = 0.6;
    src.connect(filt); filt.connect(crowdGain);
    src.start();
  }

  function setCrowd(level) {
    crowdLevel = Math.max(0, Math.min(1, level));
    if (ctx && crowdGain) crowdGain.gain.setTargetAtTime(0.02 + crowdLevel * 0.10, ctx.currentTime, 0.4);
  }

  function tone(freq, dur, type, vol, when) {
    if (!ensureAudio()) return;
    var t = ctx.currentTime + (when || 0);
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function playWhistle(blasts) {
    if (!ensureAudio()) return;
    for (var i = 0; i < blasts; i++) {
      tone(2350, 0.22, 'square', 0.06, i * 0.28);
      tone(2450, 0.22, 'square', 0.05, i * 0.28);
    }
  }

  function playKick(power) {
    if (!ensureAudio()) return;
    tone(140 + power * 60, 0.10, 'sine', 0.25);
    tone(70, 0.12, 'triangle', 0.20);
  }

  function playCheer() {
    if (!ensureAudio()) return;
    setCrowd(1);
    tone(660, 0.5, 'sine', 0.08);
    tone(880, 0.6, 'sine', 0.07, 0.08);
    tone(1320, 0.5, 'sine', 0.05, 0.16);
  }

  function playClick() { tone(900, 0.05, 'square', 0.05); }

  SAWAH.audio = {
    ensure: ensureAudio, setCrowd: setCrowd,
    whistle: playWhistle, kick: playKick, cheer: playCheer, click: playClick
  };
})();
