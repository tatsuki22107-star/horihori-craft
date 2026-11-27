window.HoriHori = window.HoriHori || {};

window.HoriHori.Sound = (function () {
  var ctx = null;
  var masterGain = null;
  var lowpassFilter = null;
  var noiseBuffer = null;
  var enabled = true;

  // 同時発音スロットリング＆ヨナ抜き音階
  var lastPlayTimes = {};
  var MIN_INTERVALS = {
    hit: 45,
    break: 75,
    coin: 65,
    crit: 80
  };
  var PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  var coinScaleStep = 0;
  var lastCoinAt = 0;

  function canPlay(kind) {
    var minMs = MIN_INTERVALS[kind] || 0;
    if (minMs <= 0) {
      return true;
    }
    var nowMs = Date.now();
    var prev = lastPlayTimes[kind] || 0;
    if (nowMs - prev < minMs) {
      return false;
    }
    lastPlayTimes[kind] = nowMs;
    return true;
  }

  function softAttackGain(gainNode, peak, startAt, endAt) {
    var safeEnd = Math.max(startAt + 0.015, endAt);
    var attackEnd = Math.min(startAt + 0.003, safeEnd - 0.005);
    gainNode.gain.setValueAtTime(0.0001, startAt);
    gainNode.gain.linearRampToValueAtTime(peak, attackEnd);
    gainNode.gain.exponentialRampToValueAtTime(0.001, safeEnd);
  }

  function ensureContext() {
    if (!enabled) {
      return null;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!ctx) {
      ctx = new AudioCtx();
      var compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(12, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);

      lowpassFilter = ctx.createBiquadFilter();
      lowpassFilter.type = "lowpass";
      lowpassFilter.frequency.setValueAtTime(3000, ctx.currentTime);

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.45, ctx.currentTime);

      masterGain.connect(lowpassFilter);
      lowpassFilter.connect(compressor);
      compressor.connect(ctx.destination);

      // 短いノイズバッファを事前生成
      var length = Math.floor(ctx.sampleRate * 0.35);
      noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      var data = noiseBuffer.getChannelData(0);
      for (var i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  function unlock() {
    var audio = ensureContext();
    if (audio && audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(enabled ? 0.45 : 0, ctx.currentTime);
    }
    if (enabled) {
      unlock();
    }
  }

  function nextPentatonicFreq() {
    var nowMs = Date.now();
    if (nowMs - lastCoinAt > 1200) {
      coinScaleStep = 0;
    }
    lastCoinAt = nowMs;
    var freq = PENTATONIC[coinScaleStep % PENTATONIC.length];
    coinScaleStep = (coinScaleStep + 1) % PENTATONIC.length;
    return freq;
  }

  function playHit(material) {
    if (!enabled || !canPlay("hit")) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }

    var now = audio.currentTime;
    var jitter = 0.92 + Math.random() * 0.16;

    var osc = audio.createOscillator();
    var gain = audio.createGain();

    if (material === "dirt") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(185 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(70 * jitter, now + 0.065);
      softAttackGain(gain, 0.28, now, now + 0.07);
    } else if (material === "gem" || material === "ore") {
      osc.type = "square";
      osc.frequency.setValueAtTime(520 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(220 * jitter, now + 0.06);
      softAttackGain(gain, 0.15, now, now + 0.065);
    } else {
      osc.type = "square";
      osc.frequency.setValueAtTime(320 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(110 * jitter, now + 0.055);
      softAttackGain(gain, 0.17, now, now + 0.06);
    }

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.075);

    if (noiseBuffer) {
      var noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;
      var filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime((material === "dirt" ? 900 : 2100) * jitter, now);

      var nGain = audio.createGain();
      softAttackGain(nGain, 0.15, now, now + 0.045);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.05);
    }
  }

  function playCoin() {
    if (!enabled || !canPlay("coin")) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    var now = audio.currentTime;
    var root = nextPentatonicFreq();
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(root, now);
    softAttackGain(gain, 0.16, now, now + 0.12);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  function playBreak() {
    if (!enabled || !canPlay("break")) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }

    var now = audio.currentTime;
    var jitter = 0.92 + Math.random() * 0.16;

    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(170 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(42 * jitter, now + 0.14);
    softAttackGain(gain, 0.28, now, now + 0.15);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.16);

    if (noiseBuffer) {
      var noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;
      var filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1600 * jitter, now);
      filter.frequency.exponentialRampToValueAtTime(300, now + 0.16);
      var nGain = audio.createGain();
      softAttackGain(nGain, 0.26, now, now + 0.17);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.18);
    }

    if (canPlay("coin")) {
      var root = nextPentatonicFreq();
      var notes = [root, root * 1.5];
      for (var i = 0; i < notes.length; i++) {
        var cOsc = audio.createOscillator();
        var cGain = audio.createGain();
        var startAt = now + 0.04 + i * 0.055;
        cOsc.type = "sine";
        cOsc.frequency.setValueAtTime(notes[i], startAt);
        softAttackGain(cGain, 0.16, startAt, startAt + 0.14);
        cOsc.connect(cGain);
        cGain.connect(masterGain);
        cOsc.start(startAt);
        cOsc.stop(startAt + 0.15);
      }
    }
  }

  function playLevelUp() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    var now = audio.currentTime;
    var freqs = [523.25, 659.25, 783.99, 1046.5];

    for (var i = 0; i < freqs.length; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.065;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freqs[i], t);
      softAttackGain(gain, 0.22, t, t + 0.18);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  function playExplosion() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    var now = audio.currentTime;

    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.32);
    softAttackGain(gain, 0.38, now, now + 0.34);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.35);

    if (noiseBuffer) {
      var noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;
      var filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(120, now + 0.32);
      var nGain = audio.createGain();
      softAttackGain(nGain, 0.42, now, now + 0.34);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.35);
    }
  }

  function playCritHit() {
    if (!enabled || !canPlay("crit")) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }

    var now = audio.currentTime;
    var jitter = 0.92 + Math.random() * 0.16;

    var hi = audio.createOscillator();
    var hiGain = audio.createGain();
    hi.type = "sawtooth";
    hi.frequency.setValueAtTime(920 * jitter, now);
    hi.frequency.exponentialRampToValueAtTime(260 * jitter, now + 0.11);
    softAttackGain(hiGain, 0.22, now, now + 0.12);
    hi.connect(hiGain);
    hiGain.connect(masterGain);
    hi.start(now);
    hi.stop(now + 0.13);

    var lo = audio.createOscillator();
    var loGain = audio.createGain();
    lo.type = "triangle";
    lo.frequency.setValueAtTime(180 * jitter, now);
    lo.frequency.exponentialRampToValueAtTime(52 * jitter, now + 0.13);
    softAttackGain(loGain, 0.32, now, now + 0.14);
    lo.connect(loGain);
    loGain.connect(masterGain);
    lo.start(now);
    lo.stop(now + 0.15);
  }

  function playLucky() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    var now = audio.currentTime;
    var freqs = [880, 1174.66, 1567.98, 2093];
    for (var i = 0; i < freqs.length; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.045;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[i], t);
      softAttackGain(gain, 0.18, t, t + 0.16);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.18);
    }
  }

  function playFuse() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio || !noiseBuffer) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    var noise = audio.createBufferSource();
    noise.buffer = noiseBuffer;
    var filter = audio.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(2800, now);

    var nGain = audio.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.24, now + 0.03);
    nGain.gain.setValueAtTime(0.2, now + 0.25);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(masterGain);
    noise.start(now);
    noise.stop(now + 0.36);

    for (var i = 0; i < 3; i++) {
      var spark = audio.createOscillator();
      var sGain = audio.createGain();
      var t = now + i * 0.1;
      spark.type = "triangle";
      spark.frequency.setValueAtTime(1400 + i * 260, t);
      spark.frequency.exponentialRampToValueAtTime(700, t + 0.05);
      softAttackGain(sGain, 0.09, t, t + 0.055);
      spark.connect(sGain);
      sGain.connect(masterGain);
      spark.start(t);
      spark.stop(t + 0.06);
    }
  }

  function playFanfare() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    var freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    for (var i = 0; i < freqs.length; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.075;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freqs[i], t);
      softAttackGain(gain, 0.2, t, t + 0.28);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  function playPop() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;

    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
    softAttackGain(gain, 0.3, now, now + 0.11);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.12);

    var pop2 = audio.createOscillator();
    var gain2 = audio.createGain();
    var t2 = now + 0.05;
    pop2.type = "triangle";
    pop2.frequency.setValueAtTime(980, t2);
    pop2.frequency.exponentialRampToValueAtTime(1480, t2 + 0.07);
    softAttackGain(gain2, 0.18, t2, t2 + 0.08);
    pop2.connect(gain2);
    gain2.connect(masterGain);
    pop2.start(t2);
    pop2.stop(t2 + 0.09);
  }

  function playPotion() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    var freqs = [440, 660, 880, 1320];
    for (var i = 0; i < freqs.length; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.055;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[i], t);
      softAttackGain(gain, 0.2, t, t + 0.18);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  function playOverflow() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;

    // 1. 電子的な上昇グリッチ音（0.0〜0.45秒）
    var glitchFreqs = [330, 440, 587, 784, 1046, 1396, 1760];
    for (var i = 0; i < glitchFreqs.length; i++) {
      var gOsc = audio.createOscillator();
      var gGain = audio.createGain();
      var t = now + i * 0.06;
      gOsc.type = i % 2 === 0 ? "square" : "sawtooth";
      gOsc.frequency.setValueAtTime(glitchFreqs[i], t);
      softAttackGain(gGain, 0.16, t, t + 0.07);
      gOsc.connect(gGain);
      gGain.connect(masterGain);
      gOsc.start(t);
      gOsc.stop(t + 0.075);
    }

    // 2. 0.45秒: 重低音衝撃波＋砕け散るノイズ＋和音
    var hitAt = now + 0.45;
    var subOsc = audio.createOscillator();
    var subGain = audio.createGain();
    subOsc.type = "sawtooth";
    subOsc.frequency.setValueAtTime(95, hitAt);
    subOsc.frequency.exponentialRampToValueAtTime(22, hitAt + 0.55);
    softAttackGain(subGain, 0.42, hitAt, hitAt + 0.58);
    subOsc.connect(subGain);
    subGain.connect(masterGain);
    subOsc.start(hitAt);
    subOsc.stop(hitAt + 0.6);

    if (noiseBuffer) {
      var n1 = audio.createBufferSource();
      n1.buffer = noiseBuffer;
      var f1 = audio.createBiquadFilter();
      f1.type = "lowpass";
      f1.frequency.setValueAtTime(1400, hitAt);
      f1.frequency.exponentialRampToValueAtTime(140, hitAt + 0.45);
      var ng1 = audio.createGain();
      softAttackGain(ng1, 0.4, hitAt, hitAt + 0.48);
      n1.connect(f1);
      f1.connect(ng1);
      ng1.connect(masterGain);
      n1.start(hitAt);
      n1.stop(hitAt + 0.5);

      var n2 = audio.createBufferSource();
      n2.buffer = noiseBuffer;
      var f2 = audio.createBiquadFilter();
      f2.type = "highpass";
      f2.frequency.setValueAtTime(2200, hitAt);
      var ng2 = audio.createGain();
      softAttackGain(ng2, 0.25, hitAt, hitAt + 0.35);
      n2.connect(f2);
      f2.connect(ng2);
      ng2.connect(masterGain);
      n2.start(hitAt);
      n2.stop(hitAt + 0.36);
    }

    var chord = [523.25, 659.25, 783.99, 1046.5, 1567.98];
    for (var c = 0; c < chord.length; c++) {
      var cOsc = audio.createOscillator();
      var cGain = audio.createGain();
      cOsc.type = "triangle";
      cOsc.frequency.setValueAtTime(chord[c], hitAt);
      softAttackGain(cGain, 0.16, hitAt, hitAt + 0.65);
      cOsc.connect(cGain);
      cGain.connect(masterGain);
      cOsc.start(hitAt);
      cOsc.stop(hitAt + 0.68);
    }
  }

  function playSecret() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    var notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    for (var i = 0; i < notes.length; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.055;
      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[i], t);
      softAttackGain(gain, 0.2, t, t + 0.22);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.24);
    }
  }

  function playCoinRain() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    for (var i = 0; i < 8; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.06;
      var base = PENTATONIC[i % PENTATONIC.length] * 2;
      osc.type = "square";
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.setValueAtTime(base * 1.25, t + 0.03);
      softAttackGain(gain, 0.14, t, t + 0.09);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  function playJackpot() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    var melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5, 1567.98];
    for (var i = 0; i < melody.length; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.065;
      osc.type = i >= 6 ? "triangle" : "square";
      osc.frequency.setValueAtTime(melody[i], t);
      softAttackGain(gain, 0.18, t, t + 0.22);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.24);
    }
  }

  function playBigBangAlarm() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    for (var i = 0; i < 6; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.18;
      osc.type = i % 2 === 0 ? "sawtooth" : "square";
      osc.frequency.setValueAtTime(i % 2 === 0 ? 880 : 622.25, t);
      osc.frequency.exponentialRampToValueAtTime(1174.66, t + 0.14);
      softAttackGain(gain, 0.2, t, t + 0.15);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  function playBigBangFanfare() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }
    if (audio.state === "suspended") {
      audio.resume().catch(function () {});
    }
    var now = audio.currentTime;
    var subOsc = audio.createOscillator();
    var subGain = audio.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(130.81, now);
    subOsc.frequency.exponentialRampToValueAtTime(65.41, now + 0.8);
    softAttackGain(subGain, 0.3, now, now + 0.85);
    subOsc.connect(subGain);
    subGain.connect(masterGain);
    subOsc.start(now);
    subOsc.stop(now + 0.88);

    var arpeggio = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
    for (var i = 0; i < arpeggio.length; i++) {
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      var t = now + i * 0.08;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(arpeggio[i], t);
      softAttackGain(gain, 0.18, t, t + 0.55);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.58);
    }
  }

  return {
    unlock: unlock,
    setEnabled: setEnabled,
    playHit: playHit,
    playCoin: playCoin,
    playCritHit: playCritHit,
    playBreak: playBreak,
    playLucky: playLucky,
    playFuse: playFuse,
    playFanfare: playFanfare,
    playLevelUp: playLevelUp,
    playExplosion: playExplosion,
    playPop: playPop,
    playPotion: playPotion,
    playOverflow: playOverflow,
    playSecret: playSecret,
    playCoinRain: playCoinRain,
    playJackpot: playJackpot,
    playBigBangAlarm: playBigBangAlarm,
    playBigBangFanfare: playBigBangFanfare,
    _getScaleStep: function () { return coinScaleStep; }
  };
})();
