window.HoriHori = window.HoriHori || {};

window.HoriHori.Render = (function () {
  var DATA = window.HoriHori.DATA;
  var Sprites = window.HoriHori.Sprites;
  var State = window.HoriHori.State;

  var canvas = null;
  var ctx = null;
  var width = 320;
  var height = 320;
  var dpr = 1;

  // 固定長リングバッファ（GCゼロ設計）
  var PARTICLE_POOL_SIZE = 80;
  var TEXT_POOL_SIZE = 32;
  var COIN_POOL_SIZE = 16;
  var COIN_RAIN_POOL_SIZE = 50;
  var MAX_AMBIENT = 24;
  var BASE_MAX_HELPERS = 180;

  var particlePool = new Array(PARTICLE_POOL_SIZE);
  var particleCursor = 0;
  var textPool = new Array(TEXT_POOL_SIZE);
  var textCursor = 0;
  var coinPool = new Array(COIN_POOL_SIZE);
  var coinCursor = 0;
  var coinRainPool = new Array(COIN_RAIN_POOL_SIZE);
  var ambientParticles = new Array(MAX_AMBIENT);

  var shakeTimer = 0;
  var squashTimer = 0;
  var swingTimer = 0;
  var flashTimer = 0;
  var explosionFlashTimer = 0;
  var bigBangCrackTimer = 0;
  var lucky777Timer = 0;
  var shootingStarTimer = 0;
  var shootingStarX = 0;
  var shootingStarY = 0;
  var mimicOpenTimer = 0;
  var tntDropTimer = 0;
  var scrollOffset = 0;
  var animClock = 0;

  // 動的FPSセーフティ
  var emaFps = 60;
  var fpsSlowTimer = 0;
  var fpsFastTimer = 0;
  var lowPerfMode = false;

  // 仲間エンティティ群（最大180体・変更時のみ同期）
  var helperEntities = [];
  var lastHelperSig = "";
  var pendingSpawnHelperId = null;
  var helperParticleCooldown = 0;

  function initPools() {
    var i;
    for (i = 0; i < PARTICLE_POOL_SIZE; i++) {
      particlePool[i] = { active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, color: "#ffffff", life: 0, maxLife: 1 };
    }
    for (i = 0; i < TEXT_POOL_SIZE; i++) {
      textPool[i] = { active: false, x: 0, y: 0, vy: 0, text: "", color: "#ffffff", isBig: false, life: 0, maxLife: 1 };
    }
    for (i = 0; i < COIN_POOL_SIZE; i++) {
      coinPool[i] = { active: false, x: 0, y: 0, vx: 0, vy: 0, bonusText: "", life: 0, maxLife: 1 };
    }
    for (i = 0; i < COIN_RAIN_POOL_SIZE; i++) {
      coinRainPool[i] = { active: false, x: 0, y: 0, vx: 0, vy: 0, size: 18, life: 0, maxLife: 1 };
    }
  }

  function initAmbient() {
    for (var i = 0; i < MAX_AMBIENT; i++) {
      ambientParticles[i] = {
        x: Math.random() * width,
        y: Math.random() * height,
        size: 3 + Math.floor(Math.random() * 3),
        speed: 14 + Math.random() * 28,
        drift: (Math.random() - 0.5) * 20,
        phase: Math.random() * Math.PI * 2
      };
    }
  }

  initPools();

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    resize();
    initAmbient();
    if (typeof ResizeObserver !== "undefined" && canvas && canvas.parentElement) {
      var ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(canvas.parentElement);
    }
  }

  function resize() {
    if (!canvas || !canvas.parentElement) {
      return;
    }
    var rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(200, Math.floor(rect.width));
    height = Math.max(200, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    lastHelperSig = "";
  }

  function getSize() {
    return { width: width, height: height };
  }

  function getBlockLayout() {
    var scale = Math.max(5, Math.min(7, Math.floor(Math.min(width, height) * 0.34 / 16)));
    var size = 16 * scale;
    var x = ((width - size) / 2) | 0;
    var y = Math.max(108, ((height - size) * 0.40) | 0);
    return { scale: scale, size: size, x: x, y: y };
  }

  function getBlockCenter() {
    var layout = getBlockLayout();
    return {
      x: layout.x + layout.size / 2,
      y: layout.y + layout.size / 2
    };
  }

  function getActiveParticleLimit() {
    return lowPerfMode ? 40 : PARTICLE_POOL_SIZE;
  }

  function getMaxVisualHelpers() {
    return lowPerfMode ? 90 : BASE_MAX_HELPERS;
  }

  function getPerfStats() {
    return {
      lowPerfMode: lowPerfMode,
      maxHelpers: getMaxVisualHelpers(),
      maxParticles: getActiveParticleLimit(),
      emaFps: Math.round(emaFps),
      activeHelperEntities: helperEntities.length
    };
  }

  function spawnParticles(x, y, colors, count, speedScale) {
    var list = colors && colors.length ? colors : ["#a3a3a3", "#737373"];
    var limit = getActiveParticleLimit();
    var actualCount = lowPerfMode ? Math.max(1, (count * 0.5) | 0) : count;

    for (var i = 0; i < actualCount; i++) {
      var p = particlePool[particleCursor];
      particleCursor = (particleCursor + 1) % limit;

      var angle = -Math.PI + Math.random() * Math.PI * 2;
      var speed = (65 + Math.random() * 175) * (speedScale || 1);
      var life = 0.36 + Math.random() * 0.26;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 16;
      p.y = y + (Math.random() - 0.5) * 16;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 85;
      p.size = 4 + Math.floor(Math.random() * 3) * 2;
      p.color = list[Math.floor(Math.random() * list.length)];
      p.life = life;
      p.maxLife = life;
    }
  }

  function spawnFloatingText(x, y, text, color, isBig) {
    var layout = getBlockLayout();
    var minTextY = layout.y + 18;
    var maxTextY = layout.y + layout.size - 8;
    var ft = textPool[textCursor];
    textCursor = (textCursor + 1) % TEXT_POOL_SIZE;
    var life = isBig ? 0.95 : 0.55;
    ft.active = true;
    ft.x = x + (Math.random() - 0.5) * 18;
    ft.y = Math.max(minTextY, Math.min(maxTextY, y - 4));
    ft.vy = isBig ? -44 : -34;
    ft.text = text;
    ft.color = color || "#ffffff";
    ft.isBig = Boolean(isBig);
    ft.life = life;
    ft.maxLife = life;
  }

  function spawnSoldCoin(x, y, bonusText) {
    var layout = getBlockLayout();
    var fc = coinPool[coinCursor];
    coinCursor = (coinCursor + 1) % COIN_POOL_SIZE;
    fc.active = true;
    fc.x = x;
    fc.y = Math.max(layout.y + 20, Math.min(layout.y + layout.size - 10, y));
    fc.vx = (Math.random() - 0.5) * 26;
    fc.vy = -52;
    fc.bonusText = bonusText;
    fc.life = 0.85;
    fc.maxLife = 0.85;
  }

  function triggerDepthScroll(steps) {
    scrollOffset = Math.min(1.5, scrollOffset + (steps || 1));
  }

  function triggerHelperSpawn(helperId) {
    pendingSpawnHelperId = helperId || null;
  }

  function getSilverfishPositions(silverfishList) {
    var out = [];
    if (!Array.isArray(silverfishList) || silverfishList.length === 0) {
      return out;
    }
    var layout = getBlockLayout();
    var scrollPx = (scrollOffset * layout.size) | 0;
    var size = 28;
    var slotOffsets = [
      { ox: -10, oy: 14, facingRight: true },
      { ox: layout.size - 16, oy: 20, facingRight: false },
      { ox: -12, oy: Math.round(layout.size * 0.5) - 8, facingRight: true },
      { ox: layout.size - 16, oy: layout.size - 34, facingRight: false },
      { ox: -10, oy: layout.size - 28, facingRight: true }
    ];
    for (var i = 0; i < silverfishList.length; i++) {
      var sf = silverfishList[i];
      var slot = (typeof sf.slot === "number" && sf.slot >= 0 && sf.slot < slotOffsets.length) ? sf.slot : (i % slotOffsets.length);
      var cfg = slotOffsets[slot];
      var wiggleX = Math.sin(animClock * 7 + slot * 1.9) * 2.5;
      var wiggleY = Math.cos(animClock * 5.5 + slot * 2.3) * 2;
      var x = (layout.x + cfg.ox + wiggleX) | 0;
      var y = (layout.y + scrollPx + cfg.oy + wiggleY) | 0;
      out.push({
        index: i,
        slot: slot,
        x: x,
        y: y,
        cx: x + 14,
        cy: y + 14,
        facingRight: cfg.facingRight,
        size: size,
        hits: sf.hits || 0
      });
    }
    return out;
  }

  function triggerSilverfishHit(x, y) {
    shakeTimer = 0.08;
    spawnParticles(x, y, ["#9aa4b2", "#cfd8e3", "#5c6470"], 6, 0.8);
  }

  function triggerSilverfishPop(x, y, payoutText) {
    shakeTimer = 0.14;
    spawnParticles(x, y, ["#ffd230", "#cfd8e3", "#9beeff", "#ffffff"], 20, 1.3);
    if (payoutText) {
      spawnSoldCoin(x, y, "+" + payoutText);
    }
    spawnFloatingText(x, y - 16, "ポコッ！", "#9beeff", true);
  }

  function triggerSealedHit(x, y) {
    shakeTimer = 0.10;
    squashTimer = 0.05;
    swingTimer = 0.14;
    spawnParticles(x, y, ["#9333ea", "#e879f9", "#2b2438", "#ffffff"], 10, 0.9);
  }

  function triggerHit(x, y, damageText, colors, isCrit) {
    shakeTimer = isCrit ? 0.16 : 0.11;
    squashTimer = isCrit ? 0.14 : 0.10;
    swingTimer = 0.14;
    flashTimer = isCrit ? 0.09 : 0.06;

    var layout = getBlockLayout();
    var px = typeof x === "number" ? x : layout.x + layout.size / 2;
    var py = typeof y === "number" ? y : layout.y + layout.size / 2;

    spawnParticles(px, py, colors, isCrit ? 10 : 6, isCrit ? 1.15 : 0.85);
    spawnParticles(px, py, isCrit ? ["#ffe047", "#ff8800", "#ffffff"] : ["#ffe066", "#ffffff"], isCrit ? 6 : 2, isCrit ? 1.35 : 1.1);

    if (isCrit) {
      spawnFloatingText(px, py - 14, "★-" + damageText + "!", "#ffe047", true);
    } else {
      spawnFloatingText(px, py - 6, "-" + damageText, "#ffffff", false);
    }
  }

  function triggerBreak(colors, bonusText, isLucky, luckyLabel) {
    shakeTimer = 0.20;
    squashTimer = 0.16;
    swingTimer = 0.18;
    flashTimer = isLucky ? 0.14 : 0.10;
    triggerDepthScroll(1);

    var layout = getBlockLayout();
    var cx = layout.x + layout.size / 2;
    var cy = layout.y + layout.size / 2;

    spawnParticles(cx, cy, colors, 20, 1.35);
    spawnParticles(cx, cy, isLucky ? ["#ffd230", "#7cff6b", "#ffffff"] : ["#ffd230", "#fff59e"], isLucky ? 14 : 6, isLucky ? 1.55 : 1.2);
    if (bonusText) {
      spawnSoldCoin(cx, cy, "+" + bonusText);
    }
    if (isLucky && luckyLabel) {
      spawnFloatingText(cx, cy - 4, luckyLabel, "#7cff6b", true);
    }
  }

  function triggerTntHit() {
    shakeTimer = 0.18;
    squashTimer = 0.14;
    flashTimer = 0.16;
    var layout = getBlockLayout();
    var cx = layout.x + layout.size / 2;
    var cy = layout.y + layout.size / 2;
    spawnParticles(cx, cy, ["#ffffff", "#ffcf33", "#ff5522"], 10, 1.1);
  }

  function triggerTntDrop() {
    tntDropTimer = 0.28;
    shakeTimer = 0.14;
  }

  function triggerExplosion(bonusText, boomLabel) {
    shakeTimer = 0.42;
    squashTimer = 0.20;
    explosionFlashTimer = 0.26;
    triggerDepthScroll(1.5);

    var layout = getBlockLayout();
    var cx = layout.x + layout.size / 2;
    var cy = layout.y + layout.size / 2;

    spawnParticles(cx, cy, ["#ff3824", "#ff8c1a", "#ffe047", "#ffffff"], 36, 1.8);
    if (boomLabel) {
      spawnFloatingText(cx, cy - 4, boomLabel, "#ff6b4a", true);
    }
    if (bonusText) {
      spawnSoldCoin(cx, cy + 6, "+" + bonusText);
    }
  }

  function triggerAppleCatch(x, y, isEnchanted, labelText) {
    var colors = isEnchanted
      ? ["#cc52ff", "#ff8cff", "#42f5e6", "#ffffff"]
      : ["#ffd230", "#fff59e", "#ffffff"];
    spawnParticles(x, y, colors, 20, 1.35);
    var label = labelText || (isEnchanted ? "×10!!" : "×2!");
    spawnFloatingText(x, y - 18, label, isEnchanted ? "#f0a8ff" : "#ffe047", true);
  }

  function triggerRainbowConfetti() {
    var rainbow = ["#ff4d6d", "#ffae19", "#ffe047", "#48e662", "#42f5e6", "#6b7cff", "#e066ff"];
    var limit = getActiveParticleLimit();
    var count = lowPerfMode ? 32 : 56;
    for (var i = 0; i < count; i++) {
      var p = particlePool[particleCursor];
      particleCursor = (particleCursor + 1) % limit;
      var life = 1.3 + Math.random() * 0.7;
      p.active = true;
      p.x = Math.random() * width;
      p.y = -10 - Math.random() * 40;
      p.vx = (Math.random() - 0.5) * 180;
      p.vy = 60 + Math.random() * 140;
      p.size = 6 + Math.floor(Math.random() * 3) * 2;
      p.color = rainbow[i % rainbow.length];
      p.life = life;
      p.maxLife = life;
    }
  }

  function triggerOverflowExplosion() {
    shakeTimer = 0.55;
    explosionFlashTimer = 0.35;
    var ovColors = ["#ff3824", "#ff8c1a", "#ffe047", "#48e662", "#42f5e6", "#d45bff", "#ffffff"];
    var layout = getBlockLayout();
    var cx = layout.x + layout.size * 0.5;
    var cy = layout.y + layout.size * 0.5;
    spawnParticles(cx, cy, ovColors, 36, 2.2);
    spawnParticles(24, height * 0.45, ovColors, 16, 1.9);
    spawnParticles(width - 24, height * 0.45, ovColors, 16, 1.9);
    spawnParticles(cx, layout.y + layout.size + 40, ovColors, 16, 1.8);
  }

  function triggerBigBangCrack() {
    bigBangCrackTimer = 1.6;
    shakeTimer = 1.2;
    explosionFlashTimer = 0.3;
    triggerOverflowExplosion();
  }

  function triggerBigBangCosmos() {
    explosionFlashTimer = 0.4;
    triggerRainbowConfetti();
    var starCols = ["#ffffff", "#e879f9", "#42f5e6", "#ffe047", "#60a5fa"];
    spawnParticles(width * 0.5, height * 0.45, starCols, 42, 2.4);
  }

  function getWallWidth() {
    return Math.max(36, Math.min(60, (width * 0.135) | 0));
  }

  function triggerCoinRain() {
    for (var i = 0; i < COIN_RAIN_POOL_SIZE; i++) {
      var c = coinRainPool[i];
      var life = 1.7 + Math.random() * 0.6;
      c.active = true;
      c.x = 10 + Math.random() * Math.max(40, width - 30);
      c.y = -20 - Math.random() * 140;
      c.vx = (Math.random() - 0.5) * 36;
      c.vy = 160 + Math.random() * 130;
      c.size = 16 + (i % 3) * 3;
      c.life = life;
      c.maxLife = life;
    }
    spawnParticles(width * 0.5, 28, ["#ffe047", "#fff59e", "#ffb820"], 20, 1.3);
  }

  function triggerLucky777() {
    lucky777Timer = 2.8;
    shakeTimer = 0.3;
    triggerRainbowConfetti();
    spawnParticles(width * 0.25, height * 0.25, ["#ffe047", "#ff4d6d", "#ffffff"], 22, 1.5);
    spawnParticles(width * 0.75, height * 0.25, ["#42f5e6", "#ffe047", "#ffffff"], 22, 1.5);
  }

  function triggerShootingStar() {
    shootingStarTimer = 1.6;
    shootingStarX = width + 20;
    shootingStarY = Math.max(20, (height * 0.14) | 0);
  }

  function triggerMimicOpen() {
    mimicOpenTimer = 0.65;
    var layout = getBlockLayout();
    var cx = layout.x + layout.size * 0.5;
    var cy = layout.y + layout.size * 0.5;
    spawnParticles(cx, cy, ["#ffd230", "#fff59e", "#42f5e6", "#ffffff"], 30, 1.6);
  }

  function triggerRainbowCatch(x, y, labelText) {
    triggerRainbowConfetti();
    spawnParticles(x, y, ["#ff4d6d", "#ffe047", "#48e662", "#42f5e6", "#e066ff", "#ffffff"], 28, 1.6);
    if (labelText) {
      spawnFloatingText(x, y - 12, labelText, "#ff8cff", true);
    }
  }

  function updateFpsSafety(dt) {
    if (dt <= 0.001) {
      return;
    }
    var instantFps = Math.min(120, 1 / dt);
    emaFps = emaFps * 0.9 + instantFps * 0.1;
    if (emaFps < 45) {
      fpsSlowTimer += dt;
      fpsFastTimer = 0;
      if (fpsSlowTimer >= 1.2) {
        lowPerfMode = true;
      }
    } else if (emaFps >= 54) {
      fpsFastTimer += dt;
      fpsSlowTimer = 0;
      if (fpsFastTimer >= 3.0) {
        lowPerfMode = false;
      }
    }
  }

  function update(dt, biomeId) {
    animClock += dt;
    updateFpsSafety(dt);

    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
    }
    if (squashTimer > 0) {
      squashTimer = Math.max(0, squashTimer - dt);
    }
    if (swingTimer > 0) {
      swingTimer = Math.max(0, swingTimer - dt);
    }
    if (flashTimer > 0) {
      flashTimer = Math.max(0, flashTimer - dt);
    }
    if (explosionFlashTimer > 0) {
      explosionFlashTimer = Math.max(0, explosionFlashTimer - dt);
    }
    if (bigBangCrackTimer > 0) {
      bigBangCrackTimer = Math.max(0, bigBangCrackTimer - dt);
    }
    if (lucky777Timer > 0) {
      lucky777Timer = Math.max(0, lucky777Timer - dt);
    }
    if (mimicOpenTimer > 0) {
      mimicOpenTimer = Math.max(0, mimicOpenTimer - dt);
    }
    if (tntDropTimer > 0) {
      tntDropTimer = Math.max(0, tntDropTimer - dt);
    }
    if (shootingStarTimer > 0) {
      shootingStarTimer = Math.max(0, shootingStarTimer - dt);
      shootingStarX -= (width + 60) * 0.72 * dt;
      shootingStarY += 72 * dt;
    }
    if (helperParticleCooldown > 0) {
      helperParticleCooldown = Math.max(0, helperParticleCooldown - dt);
    }

    // 1m落下スクロール（約0.12秒の滑らかイージング）
    if (scrollOffset > 0) {
      scrollOffset -= scrollOffset * Math.min(1, dt * 18);
      if (scrollOffset < 0.004) {
        scrollOffset = 0;
      }
    }

    var risesUp = (biomeId === "nether" || biomeId === "cave" || biomeId === "end");
    for (var a = 0; a < MAX_AMBIENT; a++) {
      var ap = ambientParticles[a];
      if (risesUp) {
        ap.y -= ap.speed * dt;
        ap.x += Math.sin(animClock * 2 + ap.phase) * 14 * dt;
        if (ap.y < -10) {
          ap.y = height + 8;
          ap.x = Math.random() * width;
        }
      } else if (biomeId === "plains") {
        ap.y += ap.speed * 0.7 * dt;
        ap.x += Math.sin(animClock * 1.5 + ap.phase) * 20 * dt;
        if (ap.y > height + 10) {
          ap.y = -8;
          ap.x = Math.random() * width;
        }
      } else {
        ap.y += Math.sin(animClock + ap.phase) * 8 * dt;
        ap.x += ap.drift * 0.25 * dt;
        if (ap.x < -10) ap.x = width + 8;
        if (ap.x > width + 10) ap.x = -8;
      }
    }

    var gravity = 580;
    var i;
    for (i = 0; i < PARTICLE_POOL_SIZE; i++) {
      var p = particlePool[i];
      if (!p.active) {
        continue;
      }
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    var layout = getBlockLayout();
    var minTextY = layout.y + 12;
    var minCoinY = layout.y + 16;

    for (i = 0; i < TEXT_POOL_SIZE; i++) {
      var ft = textPool[i];
      if (!ft.active) {
        continue;
      }
      ft.life -= dt;
      if (ft.life <= 0) {
        ft.active = false;
        continue;
      }
      ft.y = Math.max(minTextY, ft.y + ft.vy * dt);
    }

    for (i = 0; i < COIN_POOL_SIZE; i++) {
      var fc = coinPool[i];
      if (!fc.active) {
        continue;
      }
      fc.life -= dt;
      if (fc.life <= 0) {
        fc.active = false;
        continue;
      }
      fc.x += fc.vx * dt;
      fc.y = Math.max(minCoinY, fc.y + fc.vy * dt);
      fc.vy *= 0.97;
    }

    for (i = 0; i < COIN_RAIN_POOL_SIZE; i++) {
      var cr = coinRainPool[i];
      if (!cr.active) {
        continue;
      }
      cr.life -= dt;
      if (cr.life <= 0) {
        cr.active = false;
        continue;
      }
      cr.x += cr.vx * dt;
      cr.y += cr.vy * dt;
      cr.vy += 120 * dt;
    }
  }

  function getAmbientStyle(biomeId) {
    if (biomeId === "plains") return ["#6ee058", "#a87043"];
    if (biomeId === "cave") return ["#ffb042", "#ffe07d"];
    if (biomeId === "deepslate") return ["#4cc9ff", "#9beeff"];
    if (biomeId === "gem_vein") return ["#38e864", "#d6a3ff", "#42f5e6"];
    if (biomeId === "nether") return ["#ff591c", "#ffd036"];
    if (biomeId === "end") return ["#cc52ff", "#f0b8ff"];
    return ["#52d1ff", "#ff6be6", "#ffffff"];
  }

  function drawBackground(biomeDef) {
    var id = biomeDef.id;
    var grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, biomeDef.bgTop);
    grad.addColorStop(1, biomeDef.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    if (id === "end") {
      var aura = ctx.createLinearGradient(0, height * 0.15, width, height * 0.65);
      aura.addColorStop(0, "rgba(180, 60, 255, 0.04)");
      aura.addColorStop(0.5, "rgba(190, 80, 255, 0.18)");
      aura.addColorStop(1, "rgba(60, 200, 255, 0.04)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);
    } else if (id === "nether") {
      var lava = ctx.createLinearGradient(0, height * 0.65, 0, height);
      lava.addColorStop(0, "rgba(255, 80, 0, 0)");
      lava.addColorStop(1, "rgba(255, 90, 10, 0.35)");
      ctx.fillStyle = lava;
      ctx.fillRect(0, height * 0.65, width, height * 0.35);
    }

    var colors = getAmbientStyle(id);
    for (var i = 0; i < MAX_AMBIENT; i++) {
      var ap = ambientParticles[i];
      var blink = (id === "deepslate" || id === "gem_vein" || id === "space")
        ? (0.35 + 0.65 * Math.abs(Math.sin(animClock * 2.4 + ap.phase)))
        : 0.65;
      ctx.globalAlpha = blink;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(ap.x | 0, ap.y | 0, ap.size, ap.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawShaftWalls(biomeDef, layout, worldDepth, torchMode) {
    var wallW = getWallWidth();
    var wallBlockId = (biomeDef.blocks && biomeDef.blocks[0]) || "stone";
    var wallSpriteId = (DATA.BLOCKS[wallBlockId] && DATA.BLOCKS[wallBlockId].spriteId) || "stone";
    var wallCanvas = Sprites.getSpriteCanvas(wallSpriteId);

    var tile = 32;
    var rawY = -(worldDepth * layout.size);
    var offsetY = ((rawY % tile) + tile) % tile;
    var startY = (offsetY - tile) | 0;

    if (wallCanvas) {
      for (var y = startY; y < height; y += tile) {
        // 左岩壁
        ctx.drawImage(wallCanvas, 0, y, tile, tile);
        if (wallW > tile) {
          ctx.drawImage(wallCanvas, (wallW - tile) | 0, y, tile, tile);
        }
        // 右岩壁
        ctx.drawImage(wallCanvas, (width - wallW) | 0, y, tile, tile);
        if (wallW > tile) {
          ctx.drawImage(wallCanvas, (width - tile) | 0, y, tile, tile);
        }
      }
    }

    // 岩壁の陰影＆内側縁取り（地下坑道の立体感）
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.fillRect(0, 0, wallW, height);
    ctx.fillRect((width - wallW) | 0, 0, wallW, height);

    ctx.fillStyle = "#14100d";
    ctx.fillRect((wallW - 3) | 0, 0, 3, height);
    ctx.fillRect((width - wallW) | 0, 0, 3, height);

    // たいまつ＆10mごとの深さ看板
    var isDarkTorch = torchMode === "dark";
    var isBlueTorch = torchMode === "blue";
    var torchCanvas = Sprites.getSpriteCanvas(isBlueTorch ? "soul_torch" : "torch");
    var minD = Math.max(0, Math.floor(worldDepth - 3));
    var maxD = Math.ceil(worldDepth + 5);
    for (var d = minD; d <= maxD; d++) {
      var sy = (layout.y + (d - worldDepth) * layout.size) | 0;
      if (sy < -40 || sy > height + 32) {
        continue;
      }

      if (torchCanvas && d % 3 === 1) {
        var onLeft = (d % 6 === 1);
        var tx = onLeft ? ((wallW - 18) | 0) : ((width - wallW - 6) | 0);
        var ty = (sy + 12) | 0;
        if (!isDarkTorch) {
          var flicker = (isBlueTorch ? 0.22 : 0.14) + 0.06 * Math.sin(animClock * 9 + d);
          ctx.globalAlpha = flicker;
          ctx.fillStyle = isBlueTorch ? "#42f5e6" : "#ffae38";
          ctx.fillRect((tx - 8) | 0, (ty - 8) | 0, 40, 40);
          ctx.globalAlpha = 1;
          ctx.drawImage(torchCanvas, tx, ty, 24, 24);
        } else {
          ctx.fillStyle = "#5c3f26";
          ctx.fillRect((tx + 10) | 0, (ty + 9) | 0, 4, 14);
        }
      }

      if (d > 0 && d % 10 === 0) {
        var leftSign = (d % 20 === 0);
        var sx = leftSign ? 4 : ((width - 46) | 0);
        var signY = (sy + 4) | 0;
        ctx.fillStyle = "#5c3f26";
        ctx.fillRect(sx, signY, 42, 16);
        ctx.strokeStyle = "#14100d";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx, signY, 42, 16);
        ctx.font = "900 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fff3b0";
        ctx.fillText(d + "m", (sx + 21) | 0, (signY + 12) | 0);
      }
    }

    return wallW;
  }

  function getHelperLayer(id) {
    if (id === "minecart" || id === "crystal" || id === "nethergate" || id === "spacetime" || id === "starforge") {
      return "rail";
    }
    if (id === "wither" || id === "dragon" || id === "endership" || id === "sunmine" || id === "blackholevac" || id === "creatorhand" || id === "dimdragon" || id === "cosmicguard") {
      return "air";
    }
    return "ground";
  }

  function getHelperSize(id) {
    if (id === "golem" || id === "wither" || id === "dragon" || id === "command" || id === "warden" || id === "endership" || id === "sunmine" || id === "creatorhand" || id === "infinitegen" || id === "worldtree" || id === "stargiant" || id === "dimdragon" || id === "cosmicguard" || id === "alldigger") {
      return 32;
    }
    return 24;
  }

  function formatCompactCount(n) {
    if (n >= 1000000) {
      return Math.floor(n / 1000000) + "M";
    }
    if (n >= 1000) {
      return Math.floor(n / 1000) + "k";
    }
    return String(n);
  }

  function syncHelperEntities(state, layout, wallW) {
    var helpersMap = (state && state.helpers) || {};
    var maxVisual = getMaxVisualHelpers();
    var sigParts = [width, height, wallW, maxVisual];
    var totalOwned = 0;

    for (var i = 0; i < DATA.HELPERS.length; i++) {
      var c = helpersMap[DATA.HELPERS[i].id] || 0;
      totalOwned += c;
      sigParts.push(c);
    }

    var sig = sigParts.join("|");
    if (sig === lastHelperSig) {
      return;
    }
    lastHelperSig = sig;
    helperEntities.length = 0;

    if (totalOwned <= 0) {
      pendingSpawnHelperId = null;
      return;
    }

    var ownedList = [];
    for (i = 0; i < DATA.HELPERS.length; i++) {
      var def = DATA.HELPERS[i];
      var cnt = helpersMap[def.id] || 0;
      if (cnt > 0) {
        ownedList.push({ def: def, count: cnt, displayCount: cnt });
      }
    }

    var compressed = totalOwned > maxVisual;
    if (compressed) {
      var remaining = Math.max(0, maxVisual - ownedList.length);
      for (i = 0; i < ownedList.length; i++) {
        ownedList[i].displayCount = 1;
      }
      var extraTotal = totalOwned - ownedList.length;
      if (extraTotal > 0 && remaining > 0) {
        var assigned = 0;
        for (i = 0; i < ownedList.length; i++) {
          var share = Math.floor(((ownedList[i].count - 1) / extraTotal) * remaining);
          ownedList[i].displayCount += share;
          assigned += share;
        }
        var leftover = remaining - assigned;
        for (i = 0; i < ownedList.length && leftover > 0; i++) {
          if (ownedList[i].displayCount < ownedList[i].count) {
            ownedList[i].displayCount += 1;
            leftover -= 1;
          }
        }
      }
    }

    var innerLeft = wallW + 4;
    var innerRight = width - wallW - 4;
    var groundTop = Math.max(layout.y + 4, 114);
    var groundBottom = Math.min(height - 16, layout.y + layout.size + 64);
    var groundIdx = 0;
    var railIdx = 0;
    var airIdx = 0;

    // 事前配置の計算用
    var entityIdx = 0;
    for (i = 0; i < ownedList.length; i++) {
      var entry = ownedList[i];
      var hd = entry.def;
      var layer = getHelperLayer(hd.id);
      var size = getHelperSize(hd.id);
      var isCapped = entry.count > entry.displayCount;
      var leftBoundMax = Math.max(innerLeft, layout.x - size - 2);
      var rightBoundMin = Math.min(innerRight - size, layout.x + layout.size + 2);
      var rightBoundMax = Math.max(rightBoundMin, innerRight - size);

      for (var k = 0; k < entry.displayCount; k++) {
        var isLead = isCapped && k === 0;
        var isNewSpawn = (pendingSpawnHelperId === hd.id) && (k === entry.displayCount - 1);
        var homeX = layout.x;
        var homeY = layout.y;
        var side = 1; // -1: 右側で左向き, 1: 左側で右向き

        if (layer === "ground") {
          var onLeftSide = (groundIdx % 2 === 0);
          var lane = Math.floor(groundIdx / 2);
          var col = lane % 3;
          var row = Math.floor(lane / 3) % 4;
          var spanL = Math.max(0, leftBoundMax - innerLeft);
          var spanR = Math.max(0, rightBoundMax - rightBoundMin);
          var tCol = (col + 0.5) / 3;
          var tRow = (row + 0.5) / 4;
          var jitterX = ((entityIdx * 17) % 9) - 4;
          var jitterY = ((entityIdx * 13) % 9) - 4;

          if (onLeftSide) {
            homeX = Math.max(innerLeft, Math.min(leftBoundMax, innerLeft + spanL * (1 - tCol) + jitterX));
            side = 1;
          } else {
            homeX = Math.max(rightBoundMin, Math.min(rightBoundMax, rightBoundMin + spanR * tCol + jitterX));
            side = -1;
          }
          homeY = groundTop + Math.max(8, groundBottom - groundTop - size) * tRow + jitterY;
          homeY = Math.max(groundTop, Math.min(height - size - 6, homeY));
          groundIdx += 1;
        } else if (layer === "rail") {
          var railLeft = (railIdx % 2 === 0);
          var railRow = Math.floor(railIdx / 2) % 3;
          homeX = railLeft ? innerLeft : rightBoundMax;
          homeY = layout.y + 8 + railRow * 22;
          side = railLeft ? 1 : -1;
          railIdx += 1;
        } else {
          var airBand = airIdx % 3;
          var airMaxX = Math.max(innerLeft, innerRight - size);
          homeX = innerLeft + ((airIdx * 43) % Math.max(16, (airMaxX - innerLeft) | 0));
          var airMinY = Math.max(94, layout.y - 38);
          var airMaxY = Math.max(airMinY + 6, layout.y - 12);
          homeY = airMinY + ((airBand / 2) * (airMaxY - airMinY));
          side = (airIdx % 2 === 0) ? 1 : -1;
          airIdx += 1;
        }

        helperEntities.push({
          id: hd.id,
          spriteId: hd.spriteId,
          layer: layer,
          size: size,
          homeX: homeX,
          homeY: homeY,
          side: side,
          phase: ((entityIdx * 0.137) % 1),
          period: 0.68 + ((entityIdx * 7) % 11) * 0.055,
          hitTriggered: false,
          popTimer: isNewSpawn ? 0.35 : 0,
          showCrown: isLead,
          badgeText: isLead ? ("×" + formatCompactCount(entry.count)) : "",
          patrolSpan: Math.max(18, (width - wallW * 2 - size - 16) * 0.45),
          laserTimer: 0
        });
        entityIdx += 1;
      }
    }

    pendingSpawnHelperId = null;
  }

  function updateAndDrawHelpers(state, blockDef, layout, wallW, scrollPx, dt, feverSpeed) {
    syncHelperEntities(state, layout, wallW);
    var count = helperEntities.length;
    if (count === 0) {
      return;
    }

    var innerLeft = wallW + 4;
    var innerRight = width - wallW - 4;
    var cx = layout.x + layout.size * 0.5;
    var cy = layout.y + layout.size * 0.5 + scrollPx;
    var speedFactor = feverSpeed || 1;
    var crownCanvas = Sprites.getSpriteCanvas("mini_crown");
    var blockColors = (blockDef && blockDef.particleColors) ? blockDef.particleColors : ["#a3a3a3", "#737373"];

    for (var i = 0; i < count; i++) {
      var ent = helperEntities[i];
      if (ent.popTimer > 0) {
        ent.popTimer = Math.max(0, ent.popTimer - dt);
      }
      if (ent.laserTimer > 0) {
        ent.laserTimer = Math.max(0, ent.laserTimer - dt);
      }

      ent.phase += (dt * speedFactor) / ent.period;
      if (ent.phase >= 1) {
        ent.phase -= Math.floor(ent.phase);
        ent.hitTriggered = false;
      }

      var drawX = ent.homeX;
      var drawY = ent.homeY;
      var facingRight = ent.side > 0;
      var t = ent.phase;

      if (ent.layer === "ground") {
        var dirX = ent.side > 0 ? 1 : -1;
        var targetX = ent.side > 0 ? (layout.x - ent.size + 2) : (layout.x + layout.size - 2);
        var maxJump = Math.min(20, Math.abs(targetX - ent.homeX));
        var ox = 0;
        var hop = 0;
        if (t < 0.24) {
          ox = -4 * (t / 0.24) * dirX;
        } else if (t < 0.40) {
          var p = (t - 0.24) / 0.16;
          ox = (-4 + (maxJump + 4) * p) * dirX;
          hop = -Math.sin(p * Math.PI) * 7;
        } else {
          if (!ent.hitTriggered) {
            ent.hitTriggered = true;
            if (helperParticleCooldown <= 0) {
              helperParticleCooldown = 0.06;
              if (shakeTimer < 0.04) {
                shakeTimer = 0.04;
              }
              var hitX = ent.side > 0 ? layout.x : (layout.x + layout.size);
              spawnParticles(hitX, ent.homeY + ent.size * 0.5, blockColors, 2, 0.55);
            }
          }
          if (t < 0.72) {
            ox = maxJump * (1 - (t - 0.40) / 0.32) * dirX;
          } else {
            hop = -Math.abs(Math.sin(animClock * 5 + i)) * 2;
          }
        }
        drawX = ent.homeX + ox;
        drawY = ent.homeY + hop + scrollPx * 0.25;
      } else if (ent.layer === "rail") {
        if (ent.id === "minecart") {
          var trackSpan = ent.side > 0
            ? Math.max(8, layout.x - ent.size - innerLeft)
            : Math.max(8, (innerRight - ent.size) - (layout.x + layout.size));
          var ping = t < 0.5 ? (t * 2) : ((1 - t) * 2);
          facingRight = ent.side > 0 ? (t < 0.5) : (t >= 0.5);
          if (ent.side > 0) {
            drawX = innerLeft + ping * trackSpan;
          } else {
            drawX = (innerRight - ent.size) - ping * trackSpan;
          }
          drawY = ent.homeY + scrollPx * 0.3;
          if (t >= 0.48 && !ent.hitTriggered) {
            ent.hitTriggered = true;
            if (helperParticleCooldown <= 0) {
              helperParticleCooldown = 0.06;
              var mHitX = ent.side > 0 ? layout.x : (layout.x + layout.size);
              spawnParticles(mHitX, drawY + ent.size * 0.5, ["#ffe066", "#ffffff"], 2, 0.65);
            }
          }
        } else {
          // エンドクリスタル：ふわふわ浮遊＆レーザービーム
          drawX = ent.homeX + Math.sin(animClock * 2.2 + i) * 5;
          drawY = ent.homeY + Math.cos(animClock * 3.1 + i) * 6;
          facingRight = drawX < cx;
          if (t >= 0.36 && !ent.hitTriggered) {
            ent.hitTriggered = true;
            ent.laserTimer = 0.14;
            if (helperParticleCooldown <= 0) {
              helperParticleCooldown = 0.06;
              spawnParticles(cx, cy - 10, ["#d45bff", "#42f5e6"], 2, 0.65);
            }
          }
          if (ent.laserTimer > 0) {
            var lx0 = (drawX + ent.size * 0.5) | 0;
            var ly0 = (drawY + ent.size * 0.5) | 0;
            var tx0 = (ent.side > 0 ? layout.x + 8 : layout.x + layout.size - 8) | 0;
            var ty0 = (cy - 4) | 0;
            ctx.fillStyle = "#d45bff";
            var steps = 6;
            for (var sIdx = 0; sIdx <= steps; sIdx++) {
              var frac = sIdx / steps;
              ctx.fillRect((lx0 + (tx0 - lx0) * frac - 2) | 0, (ly0 + (ty0 - ly0) * frac - 2) | 0, 4, 4);
            }
          }
        }
      } else {
        // 上空エリア（ウィザー / エンダードラゴン）
        var minAirX = innerLeft;
        var maxAirX = Math.max(minAirX + 16, innerRight - ent.size);
        var airWave = 0.5 + 0.5 * Math.sin(animClock * (1.35 * speedFactor) + i * 1.1);
        var prevWave = 0.5 + 0.5 * Math.sin((animClock - 0.05) * (1.35 * speedFactor) + i * 1.1);
        facingRight = airWave >= prevWave;
        drawX = minAirX + airWave * (maxAirX - minAirX);
        drawY = ent.homeY + Math.sin(animClock * 4.2 + i) * 5;
        if (t >= 0.45 && !ent.hitTriggered) {
          ent.hitTriggered = true;
          if (helperParticleCooldown <= 0) {
            helperParticleCooldown = 0.07;
            spawnParticles(cx + ((i % 3) - 1) * 16, layout.y + scrollPx + 8, ent.id === "dragon" ? ["#e066ff", "#ffffff"] : ["#777777", "#ffd230"], 2, 0.7);
          }
        }
      }

      if (ent.popTimer > 0) {
        drawY -= Math.sin((ent.popTimer / 0.35) * Math.PI) * 16;
      }

      // 岩壁めり込み防止クランプ
      if (ent.layer === "ground" || ent.layer === "rail") {
        if (ent.side > 0) {
          drawX = Math.max(innerLeft, Math.min(Math.max(innerLeft, layout.x - ent.size + 4), drawX));
        } else {
          drawX = Math.max(Math.min(innerRight - ent.size, layout.x + layout.size - 4), Math.min(innerRight - ent.size, drawX));
        }
      } else {
        drawX = Math.max(innerLeft, Math.min(Math.max(innerLeft, innerRight - ent.size), drawX));
      }

      var ix = drawX | 0;
      var iy = drawY | 0;
      var spr = facingRight
        ? Sprites.getSpriteCanvas(ent.spriteId)
        : Sprites.getFlippedSpriteCanvas(ent.spriteId);
      if (spr) {
        ctx.drawImage(spr, ix, iy, ent.size, ent.size);
      }

      if (ent.showCrown) {
        if (crownCanvas) {
          ctx.drawImage(crownCanvas, (ix + ((ent.size - 12) >> 1)) | 0, (iy - 10) | 0, 12, 12);
        }
        if (ent.badgeText) {
          ctx.font = "900 10px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#14100d";
          ctx.strokeText(ent.badgeText, (ix + ent.size / 2) | 0, (iy + ent.size + 8) | 0);
          ctx.fillStyle = "#ffe885";
          ctx.fillText(ent.badgeText, (ix + ent.size / 2) | 0, (iy + ent.size + 8) | 0);
        }
      }
    }
  }

  function render(state, blockDef, biomeDef, crackStage, dt, extras) {
    if (!ctx) {
      return;
    }
    var tntState = extras && extras.tntState;
    var floatingApple = extras && extras.floatingApple;
    var ov = extras && extras.overflowState;
    var bbSeq = extras && extras.bigBangSequence;
    var isBbActive = Boolean(bbSeq && bbSeq.active);
    var isBbCollapse = isBbActive && bbSeq.elapsed < 1.2;
    var isBbCosmos = isBbActive && bbSeq.elapsed >= 1.2;
    var blueTorchPhase = (extras && extras.blueTorchPhase) || "normal";
    var isMimic = Boolean(extras && extras.isMimic);
    var rainbowCreeper = extras && extras.rainbowCreeper;
    var isOvActive = Boolean(ov && ov.active);
    var isOvGlitch = (isOvActive && ov.elapsed < 0.45) || isBbCollapse;
    var isOvShattered = (isOvActive && ov.elapsed >= 0.45) || isBbCosmos;

    update(dt, biomeDef.id);
    ctx.imageSmoothingEnabled = false;

    if (isBbCosmos) {
      var spaceGrad = ctx.createLinearGradient(0, 0, 0, height);
      spaceGrad.addColorStop(0, "#050214");
      spaceGrad.addColorStop(0.55, "#150938");
      spaceGrad.addColorStop(1, "#03010a");
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      var starCols = ["#ffffff", "#42f5e6", "#f0abfc", "#fde047"];
      for (var stIdx = 0; stIdx < 48; stIdx++) {
        var stx = ((stIdx * 73 + 19) % Math.max(40, width)) | 0;
        var sty = ((stIdx * 59 + 11) % Math.max(40, height)) | 0;
        var stBlink = 0.35 + 0.65 * Math.abs(Math.sin(animClock * 2.8 + stIdx));
        ctx.globalAlpha = stBlink;
        ctx.fillStyle = starCols[stIdx % starCols.length];
        var stSz = stIdx % 5 === 0 ? 4 : 2;
        ctx.fillRect(stx, sty, stSz, stSz);
      }
      ctx.globalAlpha = 1;
    } else {
      drawBackground(biomeDef);
    }

    var layout = getBlockLayout();
    var scrollPx = Number.isFinite(scrollOffset) ? ((scrollOffset * layout.size) | 0) : 0;
    var worldDepth = state.depth - (Number.isFinite(scrollOffset) ? scrollOffset : 0);
    var blocksUntilTnt = extras && typeof extras.blocksUntilTnt === "number" ? extras.blocksUntilTnt : 99;
    var isSealed = State.isSealedBedrock ? State.isSealedBedrock(state) : false;

    var shakeX = 0;
    var shakeY = 0;
    if (shakeTimer > 0) {
      var intensity = Math.ceil((shakeTimer / 0.2) * 5);
      shakeX = ((Math.random() - 0.5) * 2 * intensity) | 0;
      shakeY = ((Math.random() - 0.5) * 2 * intensity) | 0;
    }

    if (isOvShattered) {
      // Phase B & C: ブロック＆岩壁が砕け散り、超高速落下スピードライン
      var lineColors = ["#ffffff", "#42f5e6", "#ffcf33", "#ff52d9", "#ff591c"];
      for (var sl = 0; sl < 26; sl++) {
        var lx = ((sl * 37 + ((animClock * 90) | 0)) % Math.max(40, width)) | 0;
        var ly = (((sl * 53 + animClock * 980) % (height + 90)) - 60) | 0;
        var lh = 28 + (sl % 4) * 14;
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = lineColors[sl % lineColors.length];
        ctx.fillRect(lx, ly, (sl % 3 === 0) ? 4 : 2, lh);
      }
      ctx.globalAlpha = 1;
    } else {
      var wallW = drawShaftWalls(biomeDef, layout, worldDepth, blueTorchPhase);

      // 1. 足元の地層スタック（次の2段分のブロック）
      for (var k = 2; k >= 1; k--) {
        var nextDepth = state.depth + k;
        var isUpcomingTnt = !(tntState && tntState.active) && !isSealed && blocksUntilTnt === k;
        var subBlock = State.getBlockForDepth(nextDepth);
        var subSprite = isUpcomingTnt ? "tnt" : (subBlock ? subBlock.spriteId : null);
        var subCanvas = subSprite ? Sprites.getSpriteCanvas(subSprite) : null;
        var subY = (layout.y + k * layout.size + scrollPx) | 0;
        if (subCanvas && subY < height) {
          ctx.drawImage(subCanvas, layout.x, subY, layout.size, layout.size);
          ctx.fillStyle = isUpcomingTnt
            ? (k === 1 ? "rgba(255, 80, 40, 0.14)" : "rgba(0, 0, 0, 0.34)")
            : (k === 1 ? "rgba(0, 0, 0, 0.34)" : "rgba(0, 0, 0, 0.58)");
          ctx.fillRect(layout.x, subY, layout.size, layout.size);
          ctx.strokeStyle = isUpcomingTnt ? "#ffcf33" : "#14100d";
          ctx.lineWidth = isUpcomingTnt ? 3 : 2;
          ctx.strokeRect(layout.x - 1, subY - 1, layout.size + 2, layout.size + 2);
        }
      }

      // 2. いま掘っているブロック本体
      var squashPx = squashTimer > 0 ? Math.round((squashTimer / 0.16) * 6) : 0;
      var tntSwellPx = 0;
      var tntDropY = 0;
      if (tntState && tntState.active) {
        if (tntDropTimer > 0) {
          var dropP = tntDropTimer / 0.28;
          tntDropY = (-dropP * dropP * 90) | 0;
        }
        if (tntState.fusing) {
          var fuseProgress = Math.max(0, Math.min(1, 1 - (tntState.fuseTimer || 0) / 0.35));
          tntSwellPx = Math.round(Math.sin(fuseProgress * Math.PI) * 7 + fuseProgress * 4);
        }
      }
      var bx = (layout.x + shakeX - squashPx - tntSwellPx) | 0;
      var by = (layout.y + scrollPx + shakeY + squashPx + tntDropY - tntSwellPx) | 0;
      var bw = (layout.size + squashPx * 2 + tntSwellPx * 2) | 0;
      var bh = (layout.size - squashPx + tntSwellPx * 2) | 0;

      var spriteId = isSealed ? "sealed_bedrock" : ((tntState && tntState.active) ? "tnt" : (isMimic ? "mimic_chest" : blockDef.spriteId));
      var blockCanvas = Sprites.getSpriteCanvas(spriteId);
      if (blockCanvas) {
        ctx.drawImage(blockCanvas, bx, by, bw, bh);
      }

      if (isSealed) {
        var auraAlpha = (0.45 + 0.35 * Math.sin(animClock * 5)).toFixed(2);
        ctx.strokeStyle = "rgba(192, 132, 252, " + auraAlpha + ")";
        ctx.lineWidth = 4;
        ctx.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
      } else {
        ctx.strokeStyle = (tntState && tntState.active) ? "#ffcf33" : (isMimic ? "#ffd230" : "#14100d");
        ctx.lineWidth = isMimic ? 4 : 3;
        ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
      }

      if (flashTimer > 0) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
        ctx.fillRect(bx, by, bw, bh);
      } else if (tntState && tntState.active && (tntState.fusing || tntState.hits > 0)) {
        if (Math.floor(animClock * 20) % 2 === 0) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.56)";
          ctx.fillRect(bx, by, bw, bh);
        }
        // 導火線火花ドット
        var sparkX = (bx + bw * 0.5 + Math.sin(animClock * 42) * 8) | 0;
        var sparkY = (by - 6 - Math.abs(Math.cos(animClock * 36)) * 6) | 0;
        ctx.fillStyle = Math.floor(animClock * 24) % 2 === 0 ? "#ffe047" : "#ff591c";
        ctx.fillRect(sparkX - 2, sparkY - 2, 5, 5);
      }

      if (!isSealed && !(tntState && tntState.active) && crackStage >= 1 && crackStage <= 4) {
        var crackCanvas = Sprites.getSpriteCanvas("crack_" + crackStage);
        if (crackCanvas) {
          ctx.drawImage(crackCanvas, bx, by, bw, bh);
        }
      }

      // 3. ツルハシ振りアニメーション（整数座標描画・回転なし）
      var pickaxeId = "pickaxe_" + state.pickaxeLevel;
      var pickaxeCanvas = Sprites.getFlippedSpriteCanvas(pickaxeId) || Sprites.getSpriteCanvas(pickaxeId);
      if (pickaxeCanvas) {
        var pSize = (layout.scale * 9) | 0;
        var swingProgress = swingTimer > 0 ? (swingTimer / 0.18) : 0;
        var swingDx = (-swingProgress * layout.scale * 2.4) | 0;
        var swingDy = (swingProgress * layout.scale * 2.8) | 0;
        var px = (layout.x + layout.size - pSize * 0.45 + swingDx) | 0;
        var py = (layout.y - pSize * 0.45 + scrollPx + swingDy) | 0;
        ctx.drawImage(pickaxeCanvas, px, py, pSize, pSize);
      }

      // 4. 仲間スウォーム描画（地上・レール・上空の3レイヤー、最大180体）
      updateAndDrawHelpers(state, blockDef, layout, wallW, scrollPx, dt, extras && extras.feverSpeed);

      // 4.5 おじゃま虫シルバーフィッシュ描画（中央ブロック左右フチ）
      if (Array.isArray(state.silverfish) && state.silverfish.length > 0) {
        var sfPositions = getSilverfishPositions(state.silverfish);
        var sfNeeded = DATA.SILVERFISH_HITS_NEEDED || 3;
        for (var sfIdx = 0; sfIdx < sfPositions.length; sfIdx++) {
          var pos = sfPositions[sfIdx];
          var sfCanvas = pos.facingRight
            ? Sprites.getSpriteCanvas("silverfish")
            : Sprites.getFlippedSpriteCanvas("silverfish");
          if (sfCanvas) {
            ctx.drawImage(sfCanvas, pos.x, pos.y, pos.size, pos.size);
          }
          var remainHits = Math.max(1, sfNeeded - pos.hits);
          var dotsW = remainHits * 5 - 1;
          var dotStartX = (pos.cx - dotsW * 0.5) | 0;
          var dotY = (pos.y - 4) | 0;
          for (var dIdx = 0; dIdx < remainHits; dIdx++) {
            var dxDot = (dotStartX + dIdx * 5) | 0;
            ctx.fillStyle = "#14100d";
            ctx.fillRect(dxDot - 1, dotY - 1, 5, 5);
            ctx.fillStyle = "#ffcf33";
            ctx.fillRect(dxDot, dotY, 3, 3);
          }
        }
      }

      // 4.7 にじいろクリーパー散歩
      if (rainbowCreeper) {
        var rcColors = ["#ff4d6d", "#ffe047", "#48e662", "#42f5e6", "#e066ff"];
        var rcCol = rcColors[Math.floor(animClock * 12) % rcColors.length];
        var rcx = (rainbowCreeper.x - 18) | 0;
        var rcy = (rainbowCreeper.y - 18 + Math.abs(Math.sin(animClock * 12)) * -4) | 0;
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = rcCol;
        ctx.fillRect(rcx - 4, rcy - 4, 44, 44);
        ctx.globalAlpha = 1;
        var rcCanvas = rainbowCreeper.vx >= 0
          ? Sprites.getSpriteCanvas("rainbow_creeper")
          : Sprites.getFlippedSpriteCanvas("rainbow_creeper");
        if (rcCanvas) {
          ctx.drawImage(rcCanvas, rcx, rcy, 36, 36);
        }
      }
    }

    // 4.9 あおい たいまつ暗転＆蒼光オーバーレイ
    if (blueTorchPhase === "dark") {
      var lx = layout.x | 0;
      var ly = (layout.y + scrollPx) | 0;
      var ls = layout.size | 0;
      ctx.fillStyle = "rgba(4, 6, 14, 0.88)";
      ctx.fillRect(0, 0, width, Math.max(0, ly));
      ctx.fillRect(0, ly, Math.max(0, lx), ls);
      ctx.fillRect(lx + ls, ly, Math.max(0, width - (lx + ls)), ls);
      ctx.fillRect(0, ly + ls, width, Math.max(0, height - (ly + ls)));
      ctx.fillStyle = "rgba(8, 12, 24, 0.34)";
      ctx.fillRect(lx, ly, ls, ls);
    } else if (blueTorchPhase === "blue") {
      ctx.fillStyle = "rgba(66, 245, 230, 0.08)";
      ctx.fillRect(0, 0, width, height);
    }

    // 5. 金のリンゴ／エンチャント金のリンゴ
    if (floatingApple) {
      var isEnch = floatingApple.type === "enchanted";
      var appleCanvas = Sprites.getSpriteCanvas(isEnch ? "enchanted_apple" : "golden_apple");
      var ax = floatingApple.x | 0;
      var ay = floatingApple.y | 0;
      var auraSize = 30 + Math.sin(animClock * 8) * 4;

      ctx.globalAlpha = 0.42;
      ctx.fillStyle = isEnch ? "#cc52ff" : "#ffd230";
      ctx.beginPath();
      ctx.arc(ax, ay, auraSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (appleCanvas) {
        ctx.drawImage(appleCanvas, (ax - 24) | 0, (ay - 24) | 0, 48, 48);
      }
    }

    // 6. 固定長リングバッファ破片パーティクル
    var i;
    for (i = 0; i < PARTICLE_POOL_SIZE; i++) {
      var p = particlePool[i];
      if (!p.active) {
        continue;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x | 0, p.y | 0, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // 7. 売却コイン浮遊演出
    var coinCanvas = Sprites.getSpriteCanvas("coin");
    for (i = 0; i < COIN_POOL_SIZE; i++) {
      var fc = coinPool[i];
      if (!fc.active) {
        continue;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, fc.life / fc.maxLife));
      var fcx = fc.x | 0;
      var fcy = fc.y | 0;
      if (coinCanvas) {
        ctx.drawImage(coinCanvas, (fcx - 30) | 0, (fcy - 18) | 0, 32, 32);
      }
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#14100d";
      ctx.strokeText(fc.bonusText, (fcx + 6) | 0, (fcy + 6) | 0);
      ctx.fillStyle = "#ffe047";
      ctx.fillText(fc.bonusText, (fcx + 6) | 0, (fcy + 6) | 0);
    }
    ctx.globalAlpha = 1;

    // 7.5 隠し演出：コインの雨・流れ星・ラッキー777バナー
    for (i = 0; i < COIN_RAIN_POOL_SIZE; i++) {
      var cr = coinRainPool[i];
      if (!cr.active) {
        continue;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, cr.life / 0.45));
      if (coinCanvas) {
        ctx.drawImage(coinCanvas, cr.x | 0, cr.y | 0, cr.size, cr.size);
      }
    }
    ctx.globalAlpha = 1;

    if (shootingStarTimer > 0) {
      var sx0 = shootingStarX | 0;
      var sy0 = shootingStarY | 0;
      for (var st = 5; st >= 0; st--) {
        ctx.globalAlpha = 0.14 * (6 - st);
        ctx.fillStyle = st % 2 === 0 ? "#fff59e" : "#42f5e6";
        var sSize = st === 0 ? 8 : 5;
        ctx.fillRect((sx0 + st * 12) | 0, (sy0 - st * 4) | 0, sSize, sSize);
      }
      ctx.globalAlpha = 1;
    }

    if (lucky777Timer > 0) {
      var bw7 = Math.min(width - 28, 220) | 0;
      var bx7 = ((width - bw7) * 0.5) | 0;
      var by7 = 22;
      var blink7 = Math.floor(animClock * 10) % 2 === 0;
      ctx.fillStyle = "#1c1026";
      ctx.fillRect(bx7, by7, bw7, 38);
      ctx.strokeStyle = blink7 ? "#ffe047" : "#ff4d6d";
      ctx.lineWidth = 3;
      ctx.strokeRect(bx7, by7, bw7, 38);
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = blink7 ? "#ffe047" : "#ffffff";
      ctx.fillText("🎰  7 - 7 - 7  🎰", (width * 0.5) | 0, by7 + 27);
    }

    // 8. 浮遊ダメージ・イベント文字
    for (i = 0; i < TEXT_POOL_SIZE; i++) {
      var ft = textPool[i];
      if (!ft.active) {
        continue;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.font = ft.isBig ? "900 24px system-ui, sans-serif" : "900 17px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#14100d";
      ctx.strokeText(ft.text, ft.x | 0, ft.y | 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x | 0, ft.y | 0);
    }
    ctx.globalAlpha = 1;

    // 9. Phase A グリッチ＆ビッグバンひび割れ＆爆発フラッシュ
    if (isOvGlitch) {
      var scanOffset = ((animClock * 160) | 0) % 16;
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      for (var gy = scanOffset; gy < height; gy += 16) {
        ctx.fillRect(0, gy, width, 3);
      }
      var shift = ((Math.sin(animClock * 60) * 14) | 0);
      ctx.fillStyle = "rgba(255, 40, 80, 0.24)";
      ctx.fillRect(Math.max(0, shift), (height * 0.25) | 0, width - 20, 26);
      ctx.fillStyle = "rgba(40, 245, 255, 0.24)";
      ctx.fillRect(Math.max(0, -shift), (height * 0.58) | 0, width - 20, 22);
    }

    if (bigBangCrackTimer > 0) {
      ctx.globalAlpha = Math.min(1, bigBangCrackTimer / 0.6);
      var cxMid = (width * 0.5) | 0;
      var cyMid = (height * 0.45) | 0;
      for (var ray = 0; ray < 8; ray++) {
        var ang = (ray / 8) * Math.PI * 2 + 0.2;
        for (var seg = 1; seg <= 12; seg++) {
          var rx = (cxMid + Math.cos(ang) * seg * 16 + ((seg % 2 === 0) ? 4 : -4)) | 0;
          var ry = (cyMid + Math.sin(ang) * seg * 16 + ((seg % 2 === 1) ? 3 : -3)) | 0;
          ctx.fillStyle = ray % 2 === 0 ? "#ffffff" : "#e879f9";
          ctx.fillRect(rx, ry, 4, 4);
        }
      }
      ctx.globalAlpha = 1;
    }

    if (isBbActive && bbSeq.elapsed >= 1.2 && bbSeq.elapsed < 1.65) {
      var wAlpha = Math.max(0, Math.min(1, 1 - (bbSeq.elapsed - 1.2) / 0.45));
      ctx.fillStyle = "rgba(255, 255, 255, " + wAlpha.toFixed(2) + ")";
      ctx.fillRect(0, 0, width, height);
    } else if (explosionFlashTimer > 0) {
      ctx.fillStyle = "rgba(255, 255, 255, " + (explosionFlashTimer / 0.35 * 0.72).toFixed(2) + ")";
      ctx.fillRect(0, 0, width, height);
    }
  }

  return {
    init: init,
    resize: resize,
    getSize: getSize,
    getWallWidth: getWallWidth,
    getBlockCenter: getBlockCenter,
    triggerHit: triggerHit,
    triggerBreak: triggerBreak,
    triggerTntHit: triggerTntHit,
    triggerTntDrop: triggerTntDrop,
    triggerExplosion: triggerExplosion,
    triggerOverflowExplosion: triggerOverflowExplosion,
    triggerBigBangCrack: triggerBigBangCrack,
    triggerBigBangCosmos: triggerBigBangCosmos,
    triggerCoinRain: triggerCoinRain,
    triggerLucky777: triggerLucky777,
    triggerShootingStar: triggerShootingStar,
    triggerMimicOpen: triggerMimicOpen,
    triggerRainbowCatch: triggerRainbowCatch,
    triggerAppleCatch: triggerAppleCatch,
    triggerRainbowConfetti: triggerRainbowConfetti,
    triggerDepthScroll: triggerDepthScroll,
    triggerHelperSpawn: triggerHelperSpawn,
    getSilverfishPositions: getSilverfishPositions,
    triggerSilverfishHit: triggerSilverfishHit,
    triggerSilverfishPop: triggerSilverfishPop,
    triggerSealedHit: triggerSealedHit,
    getPerfStats: getPerfStats,
    render: render
  };
})();
