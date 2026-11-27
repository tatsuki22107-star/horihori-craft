window.HoriHori = window.HoriHori || {};

window.HoriHori.Sound = (function () {
  var ctx = null;
  var masterGain = null;
  var noiseBuffer = null;
  var enabled = true;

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

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.45, ctx.currentTime);

      masterGain.connect(compressor);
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

  function playHit(material) {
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
    var jitter = 0.92 + Math.random() * 0.16;

    // 1. 芯のある打撃トーン
    var osc = audio.createOscillator();
    var gain = audio.createGain();

    if (material === "dirt") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(185 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.065);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    } else if (material === "gem" || material === "ore") {
      osc.type = "square";
      osc.frequency.setValueAtTime(520 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    } else {
      osc.type = "square";
      osc.frequency.setValueAtTime(320 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    }

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.075);

    // 2. カツッという表面ノイズ
    if (noiseBuffer) {
      var noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;
      var filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(material === "dirt" ? 900 : 2100, now);

      var nGain = audio.createGain();
      nGain.gain.setValueAtTime(0.16, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.05);
    }
  }

  function playBreak() {
    if (!enabled) {
      return;
    }
    var audio = ensureContext();
    if (!audio) {
      return;
    }

    var now = audio.currentTime;

    // 低音インパクト
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.16);

    // 破片ノイズ
    if (noiseBuffer) {
      var noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;
      var filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(300, now + 0.16);
      var nGain = audio.createGain();
      nGain.gain.setValueAtTime(0.3, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.18);
    }

    // 破壊ごほうびコイン音（ピロン♪）
    var notes = [880, 1318.5];
    for (var i = 0; i < notes.length; i++) {
      var cOsc = audio.createOscillator();
      var cGain = audio.createGain();
      var startAt = now + 0.04 + i * 0.055;
      cOsc.type = "sine";
      cOsc.frequency.setValueAtTime(notes[i], startAt);
      cGain.gain.setValueAtTime(0.18, startAt);
      cGain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.14);
      cOsc.connect(cGain);
      cGain.connect(masterGain);
      cOsc.start(startAt);
      cOsc.stop(startAt + 0.15);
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
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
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
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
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
      nGain.gain.setValueAtTime(0.45, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.35);
    }
  }

  function playCritHit() {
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

    // 鋭い高音アタック
    var hi = audio.createOscillator();
    var hiGain = audio.createGain();
    hi.type = "sawtooth";
    hi.frequency.setValueAtTime(920, now);
    hi.frequency.exponentialRampToValueAtTime(260, now + 0.11);
    hiGain.gain.setValueAtTime(0.24, now);
    hiGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    hi.connect(hiGain);
    hiGain.connect(masterGain);
    hi.start(now);
    hi.stop(now + 0.13);

    // 重みのある低音パンチ
    var lo = audio.createOscillator();
    var loGain = audio.createGain();
    lo.type = "triangle";
    lo.frequency.setValueAtTime(180, now);
    lo.frequency.exponentialRampToValueAtTime(52, now + 0.13);
    loGain.gain.setValueAtTime(0.36, now);
    loGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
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
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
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
    filter.frequency.setValueAtTime(2400, now);

    var nGain = audio.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(masterGain);
    noise.start(now);
    noise.stop(now + 0.25);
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
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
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
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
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
    gain2.gain.setValueAtTime(0.2, t2);
    gain2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.08);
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
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  return {
    unlock: unlock,
    setEnabled: setEnabled,
    playHit: playHit,
    playCritHit: playCritHit,
    playBreak: playBreak,
    playLucky: playLucky,
    playFuse: playFuse,
    playFanfare: playFanfare,
    playLevelUp: playLevelUp,
    playExplosion: playExplosion,
    playPop: playPop,
    playPotion: playPotion
  };
})();
