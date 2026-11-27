window.HoriHori = window.HoriHori || {};

window.HoriHori.Engine = (function () {
  var DATA = window.HoriHori.DATA;
  var Format = window.HoriHori.Format;
  var Sound = window.HoriHori.Sound;
  var State = window.HoriHori.State;
  var Render = window.HoriHori.Render;

  var rafId = null;
  var lastTime = 0;
  var autoSaveTimer = 0;
  var uiRefreshTimer = 0;
  var autoSoundCooldown = 0;
  var uiNotifyCallback = null;
  var pendingOfflineReward = null;

  var activeBuffs = { goldenRemain: 0, goldenStacks: 0, enchantedRemain: 0, overchargeRemain: 0 };
  var floatingApple = null;
  var nextAppleTimer = 90;
  var nextSilverfishTimer = 50;
  var potionGauge = 0;
  var overflowCooldown = 0;
  var overflowState = {
    active: false,
    elapsed: 0,
    duration: 1.8,
    startDepth: 0,
    targetDepth: 0,
    pierceCount: 0,
    appliedDepth: 0,
    totalCoins: 0,
    exploded: false
  };
  var blocksUntilTnt = 25;
  var tntState = { active: false, hits: 0, autoAccum: 0, fusing: false, fuseTimer: 0, idleTimer: 0, fromPotion: false };
  var eventQueue = [];
  var debugState = { autoTap: false, speedMult: 1, autoTapAccum: 0 };
  var gamePaused = false;
  var autoBuyTimer = 0;
  var comboCount = 0;
  var comboTimer = 0;
  var debugHourOverride = null;
  var wallTapTimes = [];
  var blueTorchPhase = "normal";
  var blueTorchRemain = 0;
  var blueTorchCooldown = 0;
  var coinTapCount = 0;
  var coinTapTimer = 0;
  var lucky777TriggeredThisRun = false;
  var nightBlocksCount = 0;
  var nightBlocksDate = "";
  var isMimicBlock = false;
  var rainbowCreeper = null;
  var bigBangSequence = {
    active: false,
    elapsed: 0,
    phase: "idle",
    whiteoutTriggered: false,
    modalReady: false
  };

  function createTntInactive() {
    return { active: false, hits: 0, autoAccum: 0, fusing: false, fuseTimer: 0, idleTimer: 0, fromPotion: false };
  }

  function createTntActive(fromPotion) {
    return { active: true, hits: 0, autoAccum: 0, fusing: false, fuseTimer: 0, idleTimer: 0, fromPotion: Boolean(fromPotion) };
  }

  function startTntFuse() {
    if (!tntState.active || tntState.fusing) {
      return false;
    }
    tntState.fusing = true;
    tntState.fuseTimer = 0.35;
    tntState.hits = 1;
    if (Render.triggerTntHit) {
      Render.triggerTntHit();
    }
    Sound.playFuse();
    return true;
  }

  function resetRuntimeState(s) {
    activeBuffs = { goldenRemain: 0, goldenStacks: 0, enchantedRemain: 0, overchargeRemain: 0 };
    floatingApple = null;
    potionGauge = 0;
    overflowCooldown = 0;
    overflowState.active = false;
    autoBuyTimer = 0;
    nextSilverfishTimer = randRange(DATA.SILVERFISH_SPAWN_MIN_SEC || 40, DATA.SILVERFISH_SPAWN_MAX_SEC || 70);
    comboCount = 0;
    comboTimer = 0;
    wallTapTimes = [];
    blueTorchPhase = "normal";
    blueTorchRemain = 0;
    blueTorchCooldown = 0;
    coinTapCount = 0;
    coinTapTimer = 0;
    lucky777TriggeredThisRun = Boolean(s && s.depth >= 777);
    isMimicBlock = false;
    rainbowCreeper = null;
    tntState = createTntInactive();
    bigBangSequence = {
      active: false,
      elapsed: 0,
      phase: "idle",
      whiteoutTriggered: false,
      modalReady: false
    };
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function randInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  function notifyUI(eventName) {
    if (typeof uiNotifyCallback === "function") {
      uiNotifyCallback(eventName || null);
    }
  }

  function pushEvent(type, payload) {
    eventQueue.push({ type: type, payload: payload });
  }

  function consumeEvents() {
    if (!eventQueue.length) {
      return [];
    }
    var out = eventQueue.slice();
    eventQueue.length = 0;
    return out;
  }

  function getCrackStage(hp, maxHp) {
    if (maxHp <= 0 || hp >= maxHp) {
      return 0;
    }
    var ratio = hp / maxHp;
    if (ratio > 0.75) {
      return 1;
    }
    if (ratio > 0.5) {
      return 2;
    }
    if (ratio > 0.25) {
      return 3;
    }
    return 4;
  }

  function checkBigBang(s, candidateVal) {
    if (!s || bigBangSequence.active) {
      return false;
    }
    var tap = State.getClickPower(s, activeBuffs, comboCount);
    var dps = State.getDps(s, activeBuffs);
    if (
      State.isOverflowValue(s.coins) ||
      State.isOverflowValue(s.totalEarned) ||
      State.isOverflowValue(candidateVal) ||
      State.isOverflowValue(tap) ||
      State.isOverflowValue(dps)
    ) {
      bigBangSequence = {
        active: true,
        elapsed: 0,
        phase: "collapse",
        whiteoutTriggered: false,
        modalReady: false
      };
      debugState.autoTap = false;
      debugState.autoTapAccum = 0;
      overflowState.active = false;
      tntState = { active: false, hits: 0, autoAccum: 0 };
      s.bigBangReached = true;
      Sound.playBigBangAlarm();
      if (Render.triggerBigBangCrack) {
        Render.triggerBigBangCrack();
      }
      pushEvent("big_bang_start", null);
      notifyUI("big_bang_start");
      return true;
    }
    return false;
  }

  function updateBigBangSequence(dt) {
    if (!bigBangSequence.active) {
      return false;
    }
    bigBangSequence.elapsed += Math.max(0, dt || 0);
    if (bigBangSequence.elapsed >= 1.2 && !bigBangSequence.whiteoutTriggered) {
      bigBangSequence.whiteoutTriggered = true;
      bigBangSequence.phase = "whiteout";
      Sound.playBigBangFanfare();
      if (Render.triggerBigBangCosmos) {
        Render.triggerBigBangCosmos();
      }
    }
    if (bigBangSequence.elapsed >= 2.2 && !bigBangSequence.modalReady) {
      bigBangSequence.modalReady = true;
      bigBangSequence.phase = "modal";
      pushEvent("big_bang_modal", null);
      notifyUI("big_bang_modal");
    }
    return true;
  }

  function getCurrentHour() {
    if (typeof debugHourOverride === "number") {
      return debugHourOverride;
    }
    return new Date().getHours();
  }

  function getLocalDateKey() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (day < 10 ? "0" + day : day);
  }

  function unlockSecret(s, secretId, payload) {
    if (!s || !State.getSecretDef || !State.getSecretDef(secretId)) {
      return false;
    }
    if (!Array.isArray(s.secrets)) {
      s.secrets = [];
    }
    var isFirst = s.secrets.indexOf(secretId) === -1;
    if (isFirst) {
      s.secrets.push(secretId);
    }
    pushEvent("secret_" + secretId, payload || null);
    return isFirst;
  }

  function checkLucky777(s, prevDepth) {
    if (lucky777TriggeredThisRun || prevDepth >= 777 || s.depth < 777) {
      return false;
    }
    lucky777TriggeredThisRun = true;
    var minGain = State.getFinalBreakReward(s.depth, s, activeBuffs) * 77;
    var pctGain = s.coins === Infinity ? Infinity : Math.round(s.coins * 0.77);
    var bonus = s.coins === Infinity ? Infinity : Math.max(minGain, pctGain);
    addCoins(s, bonus, { bypassSilverfish: true });
    Sound.playJackpot();
    if (Render.triggerLucky777) {
      Render.triggerLucky777();
    }
    unlockSecret(s, "lucky_777", { coins: bonus });
    return true;
  }

  function spawnRainbowCreeper() {
    var size = Render.getSize ? Render.getSize() : { width: 320, height: 320 };
    var wallW = Render.getWallWidth ? Render.getWallWidth() : 44;
    var fromLeft = Math.random() < 0.5;
    var minX = wallW + 18;
    var maxX = Math.max(minX + 40, size.width - wallW - 18);
    var startX = fromLeft ? minX : maxX;
    var endX = fromLeft ? maxX : minX;
    var dur = 3.5;
    rainbowCreeper = {
      x: startX,
      y: Math.max(96, Math.round(size.height * 0.44)),
      vx: (endX - startX) / dur,
      life: dur,
      maxLife: dur
    };
  }

  function handleCoinIconTap() {
    Sound.unlock();
    var s = State.get();
    if (!s.introSeen || s.coinRainUsedThisRun) {
      coinTapCount = 0;
      coinTapTimer = 0;
      return false;
    }
    coinTapCount += 1;
    coinTapTimer = 2.0;
    Sound.playPop();
    if (coinTapCount >= 10) {
      coinTapCount = 0;
      coinTapTimer = 0;
      s.coinRainUsedThisRun = true;
      var dps = State.getDps(s, activeBuffs);
      var blockReward = State.getFinalBreakReward(s.depth, s, activeBuffs);
      var gain = (dps === Infinity || blockReward === Infinity)
        ? Infinity
        : Math.max(blockReward * 15, Math.round(dps * 15));
      addCoins(s, gain, { bypassSilverfish: true });
      checkMissionsAndClear(s);
      Sound.playCoinRain();
      if (Render.triggerCoinRain) {
        Render.triggerCoinRain();
      }
      unlockSecret(s, "coin_rain", { coins: gain });
      State.save();
      notifyUI("secret_coin_rain");
      return true;
    }
    return false;
  }

  function addCoins(s, amount, opts) {
    if (typeof amount !== "number" || Number.isNaN(amount) || amount <= 0) {
      return;
    }
    if (!Number.isFinite(amount)) {
      checkBigBang(s, amount);
      return;
    }
    var netAmount = amount;
    if (!(opts && opts.bypassSilverfish) && Array.isArray(s.silverfish) && s.silverfish.length > 0) {
      var maxSf = DATA.SILVERFISH_MAX_COUNT || 5;
      var sfCount = Math.min(maxSf, s.silverfish.length);
      var rate = DATA.SILVERFISH_ABSORB_RATE || 0.08;
      var perShare = State.safeNum(amount * rate, 0);
      for (var i = 0; i < sfCount; i++) {
        var nextStored = State.safeNum(s.silverfish[i].storedCoins, 0) + perShare;
        s.silverfish[i].storedCoins = Number.isFinite(nextStored) ? nextStored : State.safeNum(s.silverfish[i].storedCoins, 0);
      }
      netAmount = Math.max(0, State.safeNum(amount - perShare * sfCount, 0));
    }
    if (netAmount > 0 && Number.isFinite(netAmount)) {
      var nextCoins = State.safeNum(s.coins, 0) + netAmount;
      var nextTotal = State.safeNum(s.totalEarned, 0) + netAmount;
      var nextRun = State.safeNum(s.runEarned, 0) + netAmount;
      s.coins = Number.isFinite(nextCoins) ? nextCoins : (DATA.BIG_BANG_THRESHOLD || 1e305);
      s.totalEarned = Number.isFinite(nextTotal) ? nextTotal : (DATA.BIG_BANG_THRESHOLD || 1e305);
      s.runEarned = Number.isFinite(nextRun) ? nextRun : (DATA.BIG_BANG_THRESHOLD || 1e305);
      checkBigBang(s, netAmount);
    }
  }

  function rollTreasureDrop(s, context) {
    if (!Array.isArray(s.treasures)) {
      s.treasures = [];
    }
    if (s.treasures.length >= DATA.TREASURES.length) {
      return null;
    }

    var viaTnt = Boolean(context && context.viaTnt);
    var inFever = Boolean(context && context.inFever);
    var hasPrestige = Boolean(s.prestige && (s.prestige.count > 0 || s.prestige.totalStars > 0));
    var dropChance = viaTnt
      ? Math.min(0.12, 0.04 + State.getTreasureDropChance(s))
      : State.getTreasureDropChance(s);
    if (blueTorchRemain > 0) {
      dropChance = Math.min(0.85, dropChance * 2);
    }

    var shouldDrop = false;
    if (!viaTnt && s.treasures.length === 0 && s.depth >= 25) {
      shouldDrop = true;
    } else if (!viaTnt && s.treasures.length === 0 && s.depth >= 15) {
      shouldDrop = Math.random() < 0.15;
    } else {
      shouldDrop = Math.random() < dropChance;
    }

    if (!shouldDrop) {
      return null;
    }

    var currentBiome = State.getBiomeForDepth(s.depth);
    var candidates = [];
    var totalWeight = 0;
    for (var i = 0; i < DATA.TREASURES.length; i++) {
      var tr = DATA.TREASURES[i];
      if (s.treasures.indexOf(tr.id) !== -1) {
        continue;
      }
      var trBiome = State.getBiomeById(tr.biomeId);
      if (trBiome.minDepth > currentBiome.minDepth || s.depth < trBiome.minDepth) {
        continue;
      }
      if (tr.condition === "tnt" && !viaTnt) {
        continue;
      }
      if (tr.condition === "fever" && !inFever) {
        continue;
      }
      if (tr.condition === "prestige" && !hasPrestige) {
        continue;
      }
      var rDef = DATA.TREASURE_RARITIES && DATA.TREASURE_RARITIES[tr.rarity];
      var w = (rDef && rDef.weight) || 30;
      candidates.push({ def: tr, weight: w });
      totalWeight += w;
    }

    if (candidates.length === 0 || totalWeight <= 0) {
      return null;
    }

    var roll = Math.random() * totalWeight;
    var chosen = candidates[candidates.length - 1].def;
    for (var cIdx = 0; cIdx < candidates.length; cIdx++) {
      roll -= candidates[cIdx].weight;
      if (roll <= 0) {
        chosen = candidates[cIdx].def;
        break;
      }
    }

    s.treasures.push(chosen.id);
    s.hasUnreadTreasure = true;
    State.syncUnlockedAbilities(s);
    Sound.playLucky();
    pushEvent("treasure_found", chosen);
    return chosen;
  }

  function checkBiomeDiscovery(s) {
    if (!Array.isArray(s.discoveredBiomes)) {
      s.discoveredBiomes = ["plains"];
    }
    var biome = State.getBiomeForDepth(s.depth);
    if (s.discoveredBiomes.indexOf(biome.id) === -1) {
      s.discoveredBiomes.push(biome.id);
      Sound.playFanfare();
      pushEvent("new_biome", biome);
    }
  }

  function checkMissionsAndClear(s) {
    while (s.missionIndex < DATA.MISSIONS.length && State.isMissionCompleted(DATA.MISSIONS[s.missionIndex], s)) {
      var cleared = DATA.MISSIONS[s.missionIndex];
      if (cleared.reward > 0) {
        addCoins(s, cleared.reward, { bypassSilverfish: true });
      }
      s.missionIndex += 1;
      Sound.playLevelUp();
      pushEvent("mission_cleared", cleared);
    }

    if (s.missionIndex >= 4 && s.tutorialStep < 3) {
      s.tutorialStep = 3;
    }

    if (!s.prestigeUnlockedNotified && State.isPrestigeUnlocked(s)) {
      s.prestigeUnlockedNotified = true;
      pushEvent("prestige_unlocked", null);
    }

    if (s.depth >= 4000 && !s.gameCleared) {
      s.gameCleared = true;
      Sound.playFanfare();
      Sound.playLucky();
      pushEvent("game_cleared", {
        totalEarned: s.totalEarned,
        treasures: Array.isArray(s.treasures) ? s.treasures.length : 0
      });
      State.save();
    }

    if (!s.muryotaisuReached && (s.coins >= DATA.MURYOTAISU_THRESHOLD || s.totalEarned >= DATA.MURYOTAISU_THRESHOLD)) {
      s.muryotaisuReached = true;
      Sound.playFanfare();
      Sound.playLucky();
      Render.triggerRainbowConfetti();
      pushEvent("muryotaisu_reached", null);
      State.save();
    }

    checkBigBang(s, s.coins);
  }

  function canTriggerPowerOverflow(s) {
    if (overflowState.active || overflowCooldown > 0 || State.isSealedBedrock(s)) {
      return false;
    }
    if ((!s.prestige || s.prestige.count === 0) && s.depth >= (DATA.SEALED_BEDROCK_DEPTH || 300)) {
      return false;
    }
    var maxHp = State.getBlockMaxHp(s.depth, s);
    var ratio = DATA.OVERFLOW_POWER_RATIO || 500;
    var tap = State.getClickPower(s, activeBuffs, comboCount);
    var dps = State.getDps(s, activeBuffs);
    return tap >= maxHp * ratio || dps >= maxHp * ratio;
  }

  function startPowerOverflow(s) {
    var stats = State.getOverflowStats(s);
    var pierce = stats.pierce;
    if (!s.gameCleared && s.depth < 4000) {
      pierce = Math.min(pierce, 4000 - s.depth);
    }
    if ((!s.prestige || s.prestige.count === 0) && s.depth < (DATA.SEALED_BEDROCK_DEPTH || 300)) {
      pierce = Math.min(pierce, (DATA.SEALED_BEDROCK_DEPTH || 300) - s.depth);
    }
    if (pierce <= 0) {
      return false;
    }
    overflowState = {
      active: true,
      elapsed: 0,
      duration: DATA.OVERFLOW_DURATION_SEC || 1.8,
      startDepth: s.depth,
      targetDepth: s.depth + pierce,
      pierceCount: pierce,
      appliedDepth: 0,
      totalCoins: 0,
      exploded: false
    };
    overflowCooldown = stats.cooldownSec;
    isMimicBlock = false;
    tntState = { active: false, hits: 0, autoAccum: 0 };
    Sound.playOverflow();
    pushEvent("overflow_start", { pierce: pierce });
    return true;
  }

  function updateOverflow(dt) {
    var s = State.get();
    if (!overflowState.active) {
      if (overflowCooldown > 0) {
        overflowCooldown = Math.max(0, overflowCooldown - dt);
        return true;
      }
      return false;
    }

    overflowState.elapsed += dt;
    if (overflowState.elapsed >= 0.45 && !overflowState.exploded) {
      overflowState.exploded = true;
      if (Render.triggerOverflowExplosion) {
        Render.triggerOverflowExplosion();
      }
      pushEvent("overflow_explode", null);
    }

    if (overflowState.elapsed >= 0.75) {
      var fallSpan = Math.max(0.1, overflowState.duration - 0.75);
      var p = Math.min(1, (overflowState.elapsed - 0.75) / fallSpan);
      var targetApplied = Math.floor(p * overflowState.pierceCount);
      while (overflowState.appliedDepth < targetApplied) {
        overflowState.totalCoins += State.getFinalBreakReward(s.depth, s, activeBuffs);
        var prevOvDepth = s.depth;
        s.depth += 1;
        checkLucky777(s, prevOvDepth);
        overflowState.appliedDepth += 1;
        if (Render.triggerDepthScroll) {
          Render.triggerDepthScroll(1.5);
        }
      }
    }

    if (overflowState.elapsed >= overflowState.duration) {
      while (overflowState.appliedDepth < overflowState.pierceCount) {
        overflowState.totalCoins += State.getFinalBreakReward(s.depth, s, activeBuffs);
        var prevOvDepthEnd = s.depth;
        s.depth += 1;
        checkLucky777(s, prevOvDepthEnd);
        overflowState.appliedDepth += 1;
      }
      overflowState.active = false;
      addCoins(s, overflowState.totalCoins);
      State.syncUnlockedAbilities(s);
      s.currentBlockHp = State.getBlockMaxHp(s.depth, s);
      if (State.isSealedBedrock(s)) {
        pushEvent("sealed_bedrock_reached", null);
      }
      checkBiomeDiscovery(s);
      rollTreasureDrop(s, {
        viaTnt: false,
        inFever: activeBuffs.goldenRemain > 0 || activeBuffs.enchantedRemain > 0
      });
      checkMissionsAndClear(s);
      State.save();
      pushEvent("overflow_finished", { pierce: overflowState.pierceCount, coins: overflowState.totalCoins });
      notifyUI("overflow_finished");
    }
    return true;
  }

  function awardBlockBreak(s, blockDef, playFx, allowTntCountdown, allowTreasureRoll) {
    var wasMimic = isMimicBlock;
    if (wasMimic) {
      isMimicBlock = false;
    }

    var baseFinal = State.getFinalBreakReward(s.depth, s, activeBuffs);
    var isLucky = Math.random() < State.getLuckyChance(s);
    var breakReward = !Number.isFinite(baseFinal)
      ? baseFinal
      : (isLucky ? Math.round(baseFinal * State.getLuckyMultiplier(s)) : baseFinal);

    addCoins(s, breakReward);
    var prevDepth = s.depth;
    s.depth += 1;
    checkLucky777(s, prevDepth);
    State.syncUnlockedAbilities(s);
    s.currentBlockHp = State.getBlockMaxHp(s.depth, s);

    if (State.isSealedBedrock(s)) {
      tntState = createTntInactive();
      isMimicBlock = false;
      pushEvent("sealed_bedrock_reached", null);
    }

    checkBiomeDiscovery(s);
    var droppedTreasure = null;
    if (allowTreasureRoll !== false) {
      droppedTreasure = rollTreasureDrop(s, {
        viaTnt: false,
        inFever: activeBuffs.goldenRemain > 0 || activeBuffs.enchantedRemain > 0
      });
    }

    if (wasMimic) {
      var mimicCoins = !Number.isFinite(baseFinal) ? Infinity : Math.max(1, Math.round(baseFinal * 20));
      addCoins(s, mimicCoins, { bypassSilverfish: true });
      if (!State.isSealedBedrock(s) && !tntState.active && Math.random() < 0.5) {
        tntState = createTntActive(true);
        if (Render.triggerTntDrop) {
          Render.triggerTntDrop();
        }
      } else {
        spawnFloatingApple("golden");
      }
      Sound.playSecret();
      Sound.playLucky();
      if (Render.triggerMimicOpen) {
        Render.triggerMimicOpen();
      }
      unlockSecret(s, "mimic_chest", { coins: mimicCoins });
    }

    if (allowTntCountdown !== false) {
      var hr = getCurrentHour();
      if (hr >= 21 || hr < 5) {
        var dateKey = getLocalDateKey();
        if (s.lastNightBonusDate !== dateKey) {
          if (nightBlocksDate !== dateKey) {
            nightBlocksDate = dateKey;
            nightBlocksCount = 0;
          }
          nightBlocksCount += 1;
          if (nightBlocksCount >= (DATA.NIGHT_BONUS_BLOCKS || 10)) {
            s.lastNightBonusDate = dateKey;
            nightBlocksCount = 0;
            activateAppleBuff("golden");
            Sound.playSecret();
            Sound.playFanfare();
            if (Render.triggerShootingStar) {
              Render.triggerShootingStar();
            }
            unlockSecret(s, "shooting_star", null);
          }
        }
      }
    }

    if (playFx) {
      var bonusStr = Format.formatNumber(breakReward, s.settings.hiraganaMode);
      var t = s.settings.hiraganaMode ? DATA.UI_TEXT.hira : DATA.UI_TEXT.kanji;
      Render.triggerBreak(blockDef.particleColors, bonusStr, isLucky, t.luckyText);
      if (autoSoundCooldown <= 0) {
        Sound.playBreak();
        if (isLucky) {
          Sound.playLucky();
        }
        autoSoundCooldown = 0.14;
      }
    } else if (Render.triggerDepthScroll) {
      Render.triggerDepthScroll(1);
    }

    if (allowTntCountdown !== false && !tntState.active) {
      blocksUntilTnt -= 1;
      if (blocksUntilTnt <= 0 && !State.isSealedBedrock(s)) {
        tntState = createTntActive(false);
      }
    }

    if (!wasMimic && allowTntCountdown !== false && !tntState.active && !State.isSealedBedrock(s)) {
      if (Math.random() < (DATA.MIMIC_CHANCE || 0.008)) {
        isMimicBlock = true;
      }
    }

    if (playFx && !rainbowCreeper && !State.isSealedBedrock(s)) {
      if (Math.random() < (DATA.RAINBOW_CREEPER_CHANCE || 0.003)) {
        spawnRainbowCreeper();
      }
    }

    checkMissionsAndClear(s);

    var eventName = null;
    var firstAbilityCost = State.getAbilityCost("power", 0);
    if (s.tutorialStep === 0) {
      s.tutorialStep = 1;
      eventName = "tutorial_step1";
    }
    if (s.tutorialStep === 1 && s.coins >= firstAbilityCost) {
      s.tutorialStep = 2;
      eventName = "tutorial_step2";
    }
    return { uiEvent: eventName, reward: breakReward, treasure: droppedTreasure };
  }

  function explodeTnt(s) {
    var pierceCount = Math.round(randInt(DATA.TNT_PIERCE_MIN, DATA.TNT_PIERCE_MAX) + State.getTntPierceBonus(s));
    var totalTntCoins = 0;
    var lastUiEvent = null;

    for (var i = 0; i < pierceCount; i++) {
      if (State.isSealedBedrock(s)) {
        break;
      }
      var blockDef = State.getBlockForDepth(s.depth);
      var res = awardBlockBreak(s, blockDef, false, false, false);
      totalTntCoins += res.reward;
      if (res.uiEvent) {
        lastUiEvent = res.uiEvent;
      }
    }

    tntState = createTntInactive();
    var tntRange = State.getTntBlocksRange(s);
    blocksUntilTnt = randInt(tntRange.min, tntRange.max);

    rollTreasureDrop(s, {
      viaTnt: true,
      inFever: activeBuffs.goldenRemain > 0 || activeBuffs.enchantedRemain > 0
    });

    var t = s.settings.hiraganaMode ? DATA.UI_TEXT.hira : DATA.UI_TEXT.kanji;
    var bonusStr = Format.formatNumber(totalTntCoins, s.settings.hiraganaMode);
    var boomStr = t.tntBoomText.replace("{n}", String(pierceCount));

    Render.triggerExplosion(bonusStr, boomStr);
    Sound.playExplosion();
    State.save();
    return { pierceCount: pierceCount, totalCoins: totalTntCoins, uiEvent: lastUiEvent };
  }

  function spawnFloatingApple(forceType) {
    var size = Render.getSize ? Render.getSize() : { width: 320, height: 320 };
    var fromLeft = Math.random() < 0.5;
    var isEnchanted = forceType ? (forceType === "enchanted") : (Math.random() < DATA.ENCHANTED_APPLE_CHANCE);
    var startX = fromLeft ? -24 : size.width + 24;
    var endX = fromLeft ? size.width + 24 : -24;
    var vx = (endX - startX) / DATA.APPLE_DURATION_ON_SCREEN;
    var baseY = Math.max(105, size.height * (0.28 + Math.random() * 0.35));

    floatingApple = {
      type: isEnchanted ? "enchanted" : "golden",
      x: startX,
      y: baseY,
      baseY: baseY,
      vx: vx,
      life: DATA.APPLE_DURATION_ON_SCREEN,
      age: 0
    };
  }

  function spawnSilverfish(s) {
    if (!s) {
      return false;
    }
    if (!Array.isArray(s.silverfish)) {
      s.silverfish = [];
    }
    var maxSf = DATA.SILVERFISH_MAX_COUNT || 5;
    if (s.silverfish.length >= maxSf) {
      return false;
    }
    var used = {};
    for (var i = 0; i < s.silverfish.length; i++) {
      used[s.silverfish[i].slot] = true;
    }
    var freeSlots = [];
    for (var slot = 0; slot < maxSf; slot++) {
      if (!used[slot]) {
        freeSlots.push(slot);
      }
    }
    if (freeSlots.length === 0) {
      return false;
    }
    var chosenSlot = freeSlots[Math.floor(Math.random() * freeSlots.length)];
    s.silverfish.push({ slot: chosenSlot, storedCoins: 0, hits: 0 });
    return true;
  }

  function activateAppleBuff(type) {
    var fever = State.getFeverStats(State.get());
    if (type === "enchanted") {
      activeBuffs.enchantedRemain = fever.enchSec;
    } else {
      if (activeBuffs.goldenRemain > 0) {
        activeBuffs.goldenStacks = Math.min(2, (activeBuffs.goldenStacks || 1) + 1);
        activeBuffs.goldenRemain = Math.max(activeBuffs.goldenRemain, fever.goldSec) + fever.goldSec * 0.5;
      } else {
        activeBuffs.goldenStacks = 1;
        activeBuffs.goldenRemain = fever.goldSec;
      }
    }
  }

  function usePotion(choice) {
    Sound.unlock();
    if (gamePaused || bigBangSequence.active || potionGauge < 100) {
      return false;
    }
    if (choice !== "apple" && choice !== "tnt" && choice !== "overcharge") {
      return false;
    }
    potionGauge = 0;
    if (choice === "apple") {
      spawnFloatingApple("golden");
    } else if (choice === "tnt") {
      tntState = createTntActive(true);
      if (Render.triggerTntDrop) {
        Render.triggerTntDrop();
      }
    } else if (choice === "overcharge") {
      activeBuffs.overchargeRemain = DATA.POTION_OVERCHARGE_SEC || 10;
    }
    Sound.playPotion();
    notifyUI("potion_used");
    return true;
  }

  function handleTap(canvasX, canvasY) {
    Sound.unlock();
    if (gamePaused || bigBangSequence.active) {
      return;
    }
    var s = State.get();

    if (rainbowCreeper) {
      var rdx = canvasX - rainbowCreeper.x;
      var rdy = canvasY - rainbowCreeper.y;
      if ((rdx * rdx + rdy * rdy) <= 36 * 36) {
        var starGain = Math.max(1, Math.floor(((s.prestige && s.prestige.totalStars) || 0) * 0.1));
        var rcDps = State.getDps(s, activeBuffs);
        var rcBlock = State.getFinalBreakReward(s.depth, s, activeBuffs);
        var rcCoins = (rcDps === Infinity || rcBlock === Infinity)
          ? Infinity
          : Math.max(rcBlock * 25, Math.round(rcDps * 20));
        if (!s.prestige) {
          s.prestige = { count: 0, bigBangCount: 0, netherStars: 0, totalStars: 0, skills: {} };
        }
        s.prestige.netherStars = (s.prestige.netherStars || 0) + starGain;
        s.prestige.totalStars = (s.prestige.totalStars || 0) + starGain;
        addCoins(s, rcCoins, { bypassSilverfish: true });
        checkMissionsAndClear(s);
        Sound.playSecret();
        Sound.playJackpot();
        if (Render.triggerRainbowCatch) {
          Render.triggerRainbowCatch(rainbowCreeper.x, rainbowCreeper.y, "+" + starGain + "🌟");
        }
        rainbowCreeper = null;
        unlockSecret(s, "rainbow_creeper", { stars: starGain, coins: rcCoins });
        State.save();
        notifyUI("secret_rainbow_creeper");
        return;
      }
    }

    if (floatingApple) {
      var dx = canvasX - floatingApple.x;
      var dy = canvasY - floatingApple.y;
      if ((dx * dx + dy * dy) <= 52 * 52) {
        var type = floatingApple.type;
        activateAppleBuff(type);
        var fever = State.getFeverStats(s);
        var multVal = type === "enchanted"
          ? fever.enchMult
          : Math.pow(fever.goldMult, Math.max(1, activeBuffs.goldenStacks || 1));
        var multStr = "×" + (multVal < 10000 ? Number(multVal.toFixed(2)) : Format.formatNumber(multVal, s.settings.hiraganaMode)) + (type === "enchanted" ? "!!" : "!");
        Render.triggerAppleCatch(floatingApple.x, floatingApple.y, type === "enchanted", multStr);
        Sound.playFanfare();
        floatingApple = null;
        notifyUI("apple_caught");
        return;
      }
    }

    if (Array.isArray(s.silverfish) && s.silverfish.length > 0 && Render.getSilverfishPositions) {
      var sfPositions = Render.getSilverfishPositions(s.silverfish);
      var sfNeeded = DATA.SILVERFISH_HITS_NEEDED || 3;
      for (var sfIdx = sfPositions.length - 1; sfIdx >= 0; sfIdx--) {
        var pos = sfPositions[sfIdx];
        var sdx = canvasX - pos.cx;
        var sdy = canvasY - pos.cy;
        if ((sdx * sdx + sdy * sdy) <= 28 * 28) {
          var sfObj = s.silverfish[pos.index];
          sfObj.hits = (sfObj.hits || 0) + 1;
          if (sfObj.hits >= sfNeeded) {
            s.silverfish.splice(pos.index, 1);
            var retMult = State.getSilverfishReturnMultiplier(s);
            var basePool = (sfObj.storedCoins && sfObj.storedCoins > 0)
              ? sfObj.storedCoins
              : State.getFinalBreakReward(s.depth, s, activeBuffs);
            var payout = Math.max(1, Math.round(basePool * retMult));
            addCoins(s, payout, { bypassSilverfish: true });
            checkMissionsAndClear(s);
            Sound.playPop();
            Sound.playLucky();
            var payoutStr = Format.formatNumber(payout, s.settings.hiraganaMode);
            if (Render.triggerSilverfishPop) {
              Render.triggerSilverfishPop(pos.cx, pos.cy, payoutStr);
            }
            State.save();
            notifyUI("silverfish_popped");
          } else {
            Sound.playHit("stone");
            if (Render.triggerSilverfishHit) {
              Render.triggerSilverfishHit(pos.cx, pos.cy);
            }
            State.save();
            notifyUI();
          }
          return;
        }
      }
    }

    var wallW = Render.getWallWidth ? Render.getWallWidth() : 44;
    var cSize = Render.getSize ? Render.getSize() : { width: 320, height: 320 };
    var isOnWall = !overflowState.active && (canvasX <= wallW + 12 || canvasX >= cSize.width - wallW - 12);
    if (isOnWall) {
      if (blueTorchPhase === "dark") {
        blueTorchPhase = "blue";
        blueTorchRemain = DATA.BLUE_TORCH_SEC || 15;
        blueTorchCooldown = DATA.BLUE_TORCH_COOLDOWN_SEC || 60;
        Sound.playSecret();
        unlockSecret(s, "blue_torch", { phase: "blue" });
        State.save();
        notifyUI("secret_blue_torch");
        return;
      }
      if (blueTorchPhase === "normal" && blueTorchCooldown <= 0) {
        var nowMs = Date.now();
        wallTapTimes.push(nowMs);
        wallTapTimes = wallTapTimes.filter(function (ts) { return nowMs - ts <= 1500; });
        if (wallTapTimes.length >= 5) {
          wallTapTimes = [];
          blueTorchPhase = "dark";
          Sound.playPop();
          pushEvent("secret_blue_torch_dark", null);
          notifyUI("secret_blue_torch_dark");
          return;
        }
      }
    }

    if (State.isSealedBedrock(s)) {
      Sound.playHit("stone");
      if (Render.triggerSealedHit) {
        Render.triggerSealedHit(canvasX, canvasY);
      }
      pushEvent("sealed_bedrock_hit", null);
      notifyUI("sealed_bedrock_hit");
      return;
    }

    if (tntState.active) {
      if (!tntState.fusing) {
        potionGauge = Math.min(100, potionGauge + 0.45 * State.getPotionChargeMultiplier(s));
        startTntFuse();
        notifyUI("tnt_fusing");
      }
      return;
    }

    comboCount = comboTimer > 0 ? Math.min(10, comboCount + 1) : 1;
    comboTimer = 1.0;

    var blockDef = State.getBlockForDepth(s.depth);
    var maxHp = State.getBlockMaxHp(s.depth, s);
    var hpInvalid = !Number.isFinite(s.currentBlockHp);
    if (hpInvalid) {
      s.currentBlockHp = 0;
    } else if (s.currentBlockHp <= 0) {
      s.currentBlockHp = maxHp;
    }
    var clickPower = State.getClickPower(s, activeBuffs, comboCount);
    var isCrit = Math.random() < State.getCritChance(s);
    var rawDamage = isCrit ? Math.round(clickPower * State.getCritMultiplier(s)) : clickPower;

    if (!Number.isFinite(clickPower) || !Number.isFinite(rawDamage) || hpInvalid) {
      s.currentBlockHp = 0;
      potionGauge = Math.min(100, potionGauge + 0.45 * State.getPotionChargeMultiplier(s));
      Render.triggerHit(canvasX, canvasY, Format.formatNumber(Infinity, s.settings.hiraganaMode), blockDef.particleColors, true);
      Sound.playCritHit();
      autoSoundCooldown = 0;
      var ovRes = awardBlockBreak(s, blockDef, true, true);
      if (!checkBigBang(s, rawDamage)) {
        State.save();
        notifyUI(ovRes.uiEvent);
      }
      return;
    }

    var actualDamage = Math.min(s.currentBlockHp, Math.max(1, rawDamage));
    s.currentBlockHp = Math.max(0, State.safeNum(s.currentBlockHp - actualDamage, 0));
    potionGauge = Math.min(100, potionGauge + 0.45 * State.getPotionChargeMultiplier(s));

    var dmgStr = Format.formatNumber(rawDamage, s.settings.hiraganaMode);
    Render.triggerHit(canvasX, canvasY, dmgStr, blockDef.particleColors, isCrit);
    if (isCrit) {
      Sound.playCritHit();
    } else {
      Sound.playHit(blockDef.material);
    }

    var eventName = null;
    if (s.currentBlockHp <= 0) {
      autoSoundCooldown = 0;
      var breakRes = awardBlockBreak(s, blockDef, true, true);
      eventName = breakRes.uiEvent;
      if (canTriggerPowerOverflow(s)) {
        startPowerOverflow(s);
      }
      State.save();
    }

    if (!checkBigBang(s, rawDamage)) {
      notifyUI(eventName);
    }
  }

  function processAutoMining(dt) {
    var s = State.get();
    if (gamePaused || bigBangSequence.active || overflowState.active || State.isSealedBedrock(s)) {
      return false;
    }
    var dps = State.getDps(s, activeBuffs);
    if (dps <= 0) {
      return false;
    }

    if (s.introSeen) {
      potionGauge = Math.min(100, potionGauge + dt * 1.25 * State.getPotionChargeMultiplier(s));
    }

    if (tntState.active) {
      return true;
    }

    if (!Number.isFinite(dps) || !Number.isFinite(s.currentBlockHp)) {
      s.currentBlockHp = 0;
      var infRes = awardBlockBreak(s, State.getBlockForDepth(s.depth), true, true, true);
      if (!checkBigBang(s, dps)) {
        notifyUI(infRes.uiEvent);
      }
      return true;
    }

    var damageBudget = dps * dt;
    if (damageBudget <= 0) {
      return false;
    }
    if (!Number.isFinite(damageBudget)) {
      s.currentBlockHp = 0;
      var infRes2 = awardBlockBreak(s, State.getBlockForDepth(s.depth), true, true, true);
      if (!checkBigBang(s, damageBudget)) {
        notifyUI(infRes2.uiEvent);
      }
      return true;
    }

    var breaksThisFrame = 0;
    var brokeAny = false;
    var treasureDroppedThisFrame = false;
    var lastEvent = null;
    var maxLoops = Math.min(20, DATA.MAX_BREAKS_PER_FRAME || 8);

    while (damageBudget > 0 && breaksThisFrame < maxLoops && !tntState.active && !bigBangSequence.active && !State.isSealedBedrock(s)) {
      if (!Number.isFinite(s.currentBlockHp) || !Number.isFinite(damageBudget)) {
        s.currentBlockHp = 0;
        break;
      }
      if (damageBudget >= s.currentBlockHp) {
        damageBudget = Math.max(0, State.safeNum(damageBudget - s.currentBlockHp, 0));
        breaksThisFrame += 1;
        brokeAny = true;

        var blockDef = State.getBlockForDepth(s.depth);
        var isVisualBreak = breaksThisFrame === 1;
        var res = awardBlockBreak(s, blockDef, isVisualBreak, true, !treasureDroppedThisFrame);
        if (res.treasure) {
          treasureDroppedThisFrame = true;
        }
        if (res.uiEvent) {
          lastEvent = res.uiEvent;
        }
      } else {
        s.currentBlockHp = Math.max(0, State.safeNum(s.currentBlockHp - damageBudget, 0));
        damageBudget = 0;
      }
    }

    if (damageBudget > 0 && !tntState.active) {
      var curMaxHp = Math.max(1, State.safeNum(State.getBlockMaxHp(s.depth, s), 10));
      var curReward = State.getFinalBreakReward(s.depth, s, activeBuffs);
      if (!Number.isFinite(curReward)) {
        checkBigBang(s, curReward);
        return true;
      }
      var extraCoins = Math.floor(State.safeNum((damageBudget / curMaxHp) * curReward, 0));

      if (extraCoins > 0) {
        addCoins(s, extraCoins);
        checkMissionsAndClear(s);
      }
    }

    if (brokeAny) {
      if (canTriggerPowerOverflow(s)) {
        startPowerOverflow(s);
      }
      notifyUI(lastEvent);
    }
    return true;
  }

  function updateEventsAndBuffs(dt) {
    if (gamePaused || bigBangSequence.active) {
      return false;
    }
    var changed = false;
    var s = State.get();
    if (tntState.active) {
      if (tntState.fusing) {
        tntState.fuseTimer -= dt;
        changed = true;
        if (tntState.fuseTimer <= 0) {
          explodeTnt(s);
          notifyUI("tnt_exploded");
        }
      } else {
        tntState.idleTimer = (tntState.idleTimer || 0) + dt;
        var waitNeed = tntState.fromPotion ? 0.52 : 0.4;
        if (tntState.idleTimer >= waitNeed) {
          startTntFuse();
          changed = true;
        }
      }
    }
    if (activeBuffs.goldenRemain > 0) {
      activeBuffs.goldenRemain = Math.max(0, activeBuffs.goldenRemain - dt);
      if (activeBuffs.goldenRemain === 0) {
        activeBuffs.goldenStacks = 0;
      }
      changed = true;
    }
    if (activeBuffs.enchantedRemain > 0) {
      activeBuffs.enchantedRemain = Math.max(0, activeBuffs.enchantedRemain - dt);
      changed = true;
    }
    if (activeBuffs.overchargeRemain > 0) {
      activeBuffs.overchargeRemain = Math.max(0, activeBuffs.overchargeRemain - dt);
      changed = true;
    }
    if (blueTorchPhase === "blue" && blueTorchRemain > 0) {
      blueTorchRemain = Math.max(0, blueTorchRemain - dt);
      if (blueTorchRemain === 0) {
        blueTorchPhase = "normal";
      }
      changed = true;
    } else if (blueTorchCooldown > 0 && blueTorchPhase === "normal") {
      blueTorchCooldown = Math.max(0, blueTorchCooldown - dt);
    }
    if (coinTapTimer > 0) {
      coinTapTimer = Math.max(0, coinTapTimer - dt);
      if (coinTapTimer === 0) {
        coinTapCount = 0;
      }
    }
    if (rainbowCreeper) {
      rainbowCreeper.life -= dt;
      rainbowCreeper.x += rainbowCreeper.vx * dt;
      if (rainbowCreeper.life <= 0) {
        rainbowCreeper = null;
      }
      changed = true;
    }

    if (floatingApple) {
      floatingApple.age += dt;
      floatingApple.life -= dt;
      floatingApple.x += floatingApple.vx * dt;
      floatingApple.y = floatingApple.baseY + Math.sin(floatingApple.age * 4) * 20;
      if (floatingApple.life <= 0) {
        floatingApple = null;
      }
    } else if (s.introSeen) {
      nextAppleTimer -= dt;
      if (nextAppleTimer <= 0) {
        spawnFloatingApple();
        var appleRange = State.getAppleIntervalRange(s);
        nextAppleTimer = randRange(appleRange.min, appleRange.max);
      }
    }

    var maxSf = DATA.SILVERFISH_MAX_COUNT || 5;
    var minSfDepth = DATA.SILVERFISH_MIN_DEPTH || 100;
    if (s.introSeen && s.depth >= minSfDepth && State.getDps(s, activeBuffs) > 0) {
      var sfCount = Array.isArray(s.silverfish) ? s.silverfish.length : 0;
      if (sfCount < maxSf) {
        nextSilverfishTimer -= dt;
        if (nextSilverfishTimer <= 0) {
          if (spawnSilverfish(s)) {
            State.save();
            changed = true;
          }
          nextSilverfishTimer = randRange(DATA.SILVERFISH_SPAWN_MIN_SEC || 40, DATA.SILVERFISH_SPAWN_MAX_SEC || 70);
        }
      }
    }

    return changed;
  }

  function buyAbility(abilityId) {
    Sound.unlock();
    if (bigBangSequence.active) {
      return false;
    }
    var s = State.get();
    var def = State.getAbilityDef(abilityId);
    if (!def) {
      return false;
    }

    if (!State.isAbilityUnlocked(s, abilityId)) {
      return false;
    }

    var currentLv = (s.abilities && s.abilities[abilityId]) || 0;
    if (def.maxLevel !== null && def.maxLevel !== undefined && currentLv >= def.maxLevel) {
      return false;
    }

    var cost = State.getAbilityCost(abilityId, currentLv);
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(s.coins) || s.coins < cost) {
      return false;
    }

    s.coins = Math.max(0, State.safeNum(s.coins - cost, 0));
    s.abilities[abilityId] = currentLv + 1;
    if (abilityId === "hpReduce") {
      s.currentBlockHp = Math.min(s.currentBlockHp, State.getBlockMaxHp(s.depth, s));
    }

    checkMissionsAndClear(s);
    Sound.playLevelUp();
    State.save();
    notifyUI("ability_bought");
    return true;
  }

  function buyPickaxe(level) {
    Sound.unlock();
    if (bigBangSequence.active) {
      return false;
    }
    var s = State.get();
    var target = DATA.PICKAXES[level];
    if (!target || target.phase > 2) {
      return false;
    }
    if (level <= s.pickaxeLevel) {
      return false;
    }
    if (!Number.isFinite(target.cost) || target.cost < 0 || !Number.isFinite(s.coins) || s.coins < target.cost) {
      return false;
    }

    s.coins = Math.max(0, State.safeNum(s.coins - target.cost, 0));
    s.pickaxeLevel = level;

    checkMissionsAndClear(s);
    Sound.playLevelUp();
    State.save();
    notifyUI("pickaxe_bought");
    return true;
  }

  function buyHelper(helperId) {
    Sound.unlock();
    if (bigBangSequence.active) {
      return false;
    }
    var s = State.get();
    var def = State.getHelperDef(helperId);
    if (!def) {
      return false;
    }
    var count = (s.helpers && s.helpers[helperId]) || 0;
    var cost = State.getHelperCost(helperId, count);
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(s.coins) || s.coins < cost) {
      return false;
    }

    s.coins = Math.max(0, State.safeNum(s.coins - cost, 0));
    s.helpers[helperId] = count + 1;
    State.syncUnlockedAbilities(s);
    if (Render.triggerHelperSpawn) {
      Render.triggerHelperSpawn(helperId);
    }

    checkMissionsAndClear(s);
    Sound.playLevelUp();
    State.save();
    notifyUI("helper_bought");
    return true;
  }

  function doPrestige() {
    Sound.unlock();
    if (bigBangSequence.active) {
      return false;
    }
    debugState.autoTap = false;
    debugState.autoTapAccum = 0;
    var s = State.get();
    var gained = State.calcPendingNetherStars(s);
    if (gained <= 0) {
      return false;
    }

    s.prestige.count += 1;
    s.prestige.netherStars += gained;
    s.prestige.totalStars += gained;
    s.prestigeTutorialDone = true;

    State.createResetRunState(s);
    resetRuntimeState(State.get());
    var tntRange = State.getTntBlocksRange(State.get());
    blocksUntilTnt = randInt(tntRange.min, tntRange.max);

    Sound.playFanfare();
    Sound.playLevelUp();
    State.save();
    notifyUI("prestiged");
    return true;
  }

  function confirmBigBangRestart() {
    Sound.unlock();
    debugState.autoTap = false;
    debugState.autoTapAccum = 0;
    var prev = State.get();
    var next = State.createBigBangResetState(prev);
    resetRuntimeState(next);
    var appleRange = State.getAppleIntervalRange(next);
    nextAppleTimer = randRange(appleRange.min, appleRange.max);
    var tntRange = State.getTntBlocksRange(next);
    blocksUntilTnt = randInt(tntRange.min, tntRange.max);
    eventQueue.length = 0;

    Sound.playFanfare();
    Sound.playLevelUp();
    State.save();
    notifyUI("big_bang_restarted");
    return true;
  }

  function doBigBangPrestige() {
    return confirmBigBangRestart();
  }

  function buyPrestigeSkill(skillId) {
    Sound.unlock();
    if (bigBangSequence.active) {
      return false;
    }
    var s = State.get();
    var def = State.getPrestigeSkillDef(skillId);
    if (!def) {
      return false;
    }
    if (!State.isPrestigeSkillUnlocked(s, skillId)) {
      return false;
    }

    var lv = State.getPrestigeSkillLevel(s, skillId);
    if (def.maxLevel !== null && def.maxLevel !== undefined && lv >= def.maxLevel) {
      return false;
    }

    var cost = State.getPrestigeSkillCost(skillId, lv);
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(s.prestige.netherStars) || s.prestige.netherStars < cost) {
      return false;
    }

    s.prestige.netherStars = Math.max(0, Math.floor(State.safeNum(s.prestige.netherStars - cost, 0)));
    s.prestige.skills[skillId] = lv + 1;

    checkMissionsAndClear(s);
    Sound.playLevelUp();
    State.save();
    notifyUI("prestige_skill_bought");
    return true;
  }

  function setPaused(flag) {
    gamePaused = Boolean(flag);
  }

  function departFromPrestige() {
    Sound.unlock();
    var s = State.get();
    if (State.calcPendingNetherStars(s) > 0) {
      doPrestige();
      s = State.get();
    } else if (!s.prestigeTutorialDone && s.prestige && s.prestige.count > 0) {
      s.prestigeTutorialDone = true;
    }
    var startDashLv = State.getPrestigeSkillLevel(s, "start_dash");
    if (startDashLv > 0) {
      var targetPickaxe = Math.min(DATA.PICKAXES.length - 1, startDashLv);
      if (s.pickaxeLevel < targetPickaxe) {
        s.pickaxeLevel = targetPickaxe;
      }
    }
    var starterVilLv = State.getPrestigeSkillLevel(s, "starter_villagers");
    if (starterVilLv > 0) {
      var minVil = starterVilLv * 5;
      if ((s.helpers.villager || 0) < minVil) {
        s.helpers.villager = minVil;
      }
    }
    checkMissionsAndClear(s);
    gamePaused = false;
    State.save();
    Sound.playFanfare();
    notifyUI("departed_world");
    return true;
  }

  function toggleAutoBuy() {
    var s = State.get();
    if (!s.settings) {
      s.settings = { sound: true, hiraganaMode: true, autoBuyEnabled: true };
    }
    s.settings.autoBuyEnabled = !(s.settings.autoBuyEnabled !== false);
    State.save();
    notifyUI("autobuy_toggled");
    return s.settings.autoBuyEnabled;
  }

  function buyAbilitySilent(abilityId) {
    var s = State.get();
    var def = State.getAbilityDef(abilityId);
    if (!def || !State.isAbilityUnlocked(s, abilityId)) {
      return false;
    }
    var lv = (s.abilities && s.abilities[abilityId]) || 0;
    if (def.maxLevel !== null && def.maxLevel !== undefined && lv >= def.maxLevel) {
      return false;
    }
    var cost = State.getAbilityCost(abilityId, lv);
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(s.coins) || s.coins < cost) {
      return false;
    }
    s.coins = Math.max(0, State.safeNum(s.coins - cost, 0));
    s.abilities[abilityId] = lv + 1;
    if (abilityId === "hpReduce") {
      s.currentBlockHp = Math.min(s.currentBlockHp, State.getBlockMaxHp(s.depth, s));
    }
    checkMissionsAndClear(s);
    return true;
  }

  function buyHelperSilent(helperId) {
    var s = State.get();
    var def = State.getHelperDef(helperId);
    if (!def) {
      return false;
    }
    var count = (s.helpers && s.helpers[helperId]) || 0;
    var cost = State.getHelperCost(helperId, count);
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(s.coins) || s.coins < cost) {
      return false;
    }
    s.coins = Math.max(0, State.safeNum(s.coins - cost, 0));
    s.helpers[helperId] = count + 1;
    State.syncUnlockedAbilities(s);
    if (Render.triggerHelperSpawn) {
      Render.triggerHelperSpawn(helperId);
    }
    checkMissionsAndClear(s);
    return true;
  }

  function processAutoBuyers() {
    if (gamePaused || bigBangSequence.active) {
      return false;
    }
    var s = State.get();
    if (!s || !s.introSeen || (s.settings && s.settings.autoBuyEnabled === false)) {
      return false;
    }
    var didBuy = false;

    if (State.getPrestigeSkillLevel(s, "auto_pickaxe") >= 1) {
      for (var pIdx = DATA.PICKAXES.length - 1; pIdx > s.pickaxeLevel; pIdx--) {
        var px = DATA.PICKAXES[pIdx];
        if (px && px.phase <= 2 && Number.isFinite(px.cost) && Number.isFinite(s.coins) && s.coins >= px.cost) {
          if (buyPickaxe(pIdx)) {
            didBuy = true;
          }
          break;
        }
      }
    }

    if (State.getPrestigeSkillLevel(s, "auto_ability") >= 1 && !bigBangSequence.active) {
      for (var aStep = 0; aStep < 3; aStep++) {
        var bestAbId = null;
        var bestAbCost = Infinity;
        var budgetAb = Number.isFinite(s.coins) ? s.coins * 0.1 : 0;
        for (var ai = 0; ai < DATA.ABILITIES.length; ai++) {
          var ab = DATA.ABILITIES[ai];
          if (!State.isAbilityUnlocked(s, ab.id)) {
            continue;
          }
          var abLv = (s.abilities && s.abilities[ab.id]) || 0;
          if (ab.maxLevel !== null && ab.maxLevel !== undefined && abLv >= ab.maxLevel) {
            continue;
          }
          var abCost = State.getAbilityCost(ab.id, abLv);
          if (Number.isFinite(abCost) && abCost <= budgetAb && abCost < bestAbCost) {
            bestAbCost = abCost;
            bestAbId = ab.id;
          }
        }
        if (!bestAbId || !buyAbilitySilent(bestAbId)) {
          break;
        }
        didBuy = true;
      }
    }

    if (State.getPrestigeSkillLevel(s, "auto_helper") >= 1 && !bigBangSequence.active) {
      for (var hStep = 0; hStep < 3; hStep++) {
        var bestHId = null;
        var bestHCost = Infinity;
        var budgetH = Number.isFinite(s.coins) ? s.coins * 0.1 : 0;
        for (var hi = 0; hi < DATA.HELPERS.length; hi++) {
          var hd = DATA.HELPERS[hi];
          var hCount = (s.helpers && s.helpers[hd.id]) || 0;
          var hCost = State.getHelperCost(hd.id, hCount);
          if (Number.isFinite(hCost) && hCost <= budgetH && hCost < bestHCost) {
            bestHCost = hCost;
            bestHId = hd.id;
          }
        }
        if (!bestHId || !buyHelperSilent(bestHId)) {
          break;
        }
        didBuy = true;
      }
    }

    if (didBuy) {
      notifyUI("autobuy");
    }
    return didBuy;
  }

  function markTreasuresRead() {
    var s = State.get();
    if (s.hasUnreadTreasure) {
      s.hasUnreadTreasure = false;
      State.save();
      notifyUI();
    }
  }

  function getPendingOfflineReward() {
    return pendingOfflineReward;
  }

  function claimOfflineReward() {
    if (!pendingOfflineReward) {
      return null;
    }
    Sound.unlock();
    var s = State.get();
    var reward = pendingOfflineReward;
    addCoins(s, reward.coins, { bypassSilverfish: true });
    pendingOfflineReward = null;

    checkMissionsAndClear(s);
    Sound.playLevelUp();
    Sound.playLucky();
    State.save();
    notifyUI("offline_claimed");
    return reward;
  }

  function dismissIntro() {
    Sound.unlock();
    var s = State.get();
    if (!s.introSeen) {
      s.introSeen = true;
      State.save();
      notifyUI("intro_dismissed");
    }
  }

  function toggleSound() {
    var s = State.get();
    s.settings.sound = !s.settings.sound;
    Sound.setEnabled(s.settings.sound);
    State.save();
    notifyUI();
  }

  function toggleHiragana() {
    var s = State.get();
    s.settings.hiraganaMode = !s.settings.hiraganaMode;
    State.save();
    notifyUI();
  }

  function resetGame() {
    pendingOfflineReward = null;
    gamePaused = false;
    State.reset();
    var s = State.get();
    resetRuntimeState(s);
    nightBlocksCount = 0;
    nightBlocksDate = "";
    nextAppleTimer = randRange(DATA.APPLE_MIN_SEC, DATA.APPLE_MAX_SEC);
    blocksUntilTnt = randInt(DATA.TNT_MIN_BLOCKS, DATA.TNT_MAX_BLOCKS);
    eventQueue.length = 0;
    Sound.setEnabled(s.settings.sound);
    notifyUI("game_reset");
  }

  function setDebugAutoTap(enabled) {
    debugState.autoTap = Boolean(enabled);
    debugState.autoTapAccum = 0;
    notifyUI();
  }

  function setDebugSpeed(mult) {
    if (mult === 1 || mult === 5 || mult === 20) {
      debugState.speedMult = mult;
      notifyUI();
    }
  }

  function debugAddCoins(amount) {
    var s = State.get();
    addCoins(s, amount, { bypassSilverfish: true });
    checkMissionsAndClear(s);
    State.save();
    notifyUI();
  }

  function debugMultiplyCoins(factor) {
    var s = State.get();
    var addAmount = s.coins > 0 ? s.coins * (factor - 1) : 100;
    addCoins(s, addAmount, { bypassSilverfish: true });
    checkMissionsAndClear(s);
    State.save();
    notifyUI();
  }

  function debugWarpDepth(targetDepth, isDelta) {
    var s = State.get();
    s.depth = Math.max(0, Math.floor(isDelta ? (s.depth + targetDepth) : targetDepth));
    State.syncUnlockedAbilities(s);
    s.currentBlockHp = State.getBlockMaxHp(s.depth, s);
    checkBiomeDiscovery(s);
    checkMissionsAndClear(s);
    State.save();
    notifyUI();
  }

  function debugSpawnTnt() {
    tntState = createTntActive(true);
    if (Render.triggerTntDrop) {
      Render.triggerTntDrop();
    }
    notifyUI();
  }

  function debugSpawnApple(type) {
    spawnFloatingApple(type);
    notifyUI();
  }

  function debugDiscoverTreasure() {
    var s = State.get();
    if (!Array.isArray(s.treasures)) {
      s.treasures = [];
    }
    var currentBiome = State.getBiomeForDepth(s.depth);
    var preferred = [];
    var fallback = [];
    for (var i = 0; i < DATA.TREASURES.length; i++) {
      var tr = DATA.TREASURES[i];
      if (s.treasures.indexOf(tr.id) !== -1) {
        continue;
      }
      fallback.push(tr);
      var trBiome = State.getBiomeById(tr.biomeId);
      if (trBiome.minDepth <= currentBiome.minDepth) {
        preferred.push(tr);
      }
    }
    var pool = preferred.length > 0 ? preferred : fallback;
    if (pool.length === 0) {
      return null;
    }
    var chosen = pool[Math.floor(Math.random() * pool.length)];
    s.treasures.push(chosen.id);
    s.hasUnreadTreasure = true;
    State.syncUnlockedAbilities(s);
    Sound.playLucky();
    pushEvent("treasure_found", chosen);
    State.save();
    notifyUI("treasure_found");
    return chosen;
  }

  function debugSpawnSilverfish() {
    var s = State.get();
    if (spawnSilverfish(s)) {
      State.save();
      notifyUI();
    }
  }

  function debugFillPotion() {
    potionGauge = 100;
    notifyUI();
  }

  function loop(timestamp) {
    if (!lastTime) {
      lastTime = timestamp;
    }
    var realDt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;
    var simDt = realDt * debugState.speedMult;

    if (autoSoundCooldown > 0) {
      autoSoundCooldown = Math.max(0, autoSoundCooldown - realDt);
    }

    var comboExpired = false;
    if (comboTimer > 0) {
      comboTimer = Math.max(0, comboTimer - realDt);
      if (comboTimer === 0) {
        comboCount = 0;
        comboExpired = true;
      }
    }

    var sBefore = State.get();
    if (gamePaused) {
      rafId = window.requestAnimationFrame(loop);
      return;
    }

    if (bigBangSequence.active) {
      updateBigBangSequence(realDt);
      uiRefreshTimer += realDt;
      if (uiRefreshTimer >= 0.08) {
        uiRefreshTimer = 0;
        notifyUI();
      }
      Render.render(sBefore, State.getBlockForDepth(sBefore.depth), State.getBiomeForDepth(sBefore.depth), 4, realDt, {
        tntState: tntState,
        floatingApple: floatingApple,
        feverSpeed: 1.0,
        overflowState: overflowState,
        blueTorchPhase: blueTorchPhase,
        isMimic: isMimicBlock,
        rainbowCreeper: rainbowCreeper,
        bigBangSequence: bigBangSequence
      });
      rafId = window.requestAnimationFrame(loop);
      return;
    }

    if (debugState.autoTap && sBefore.introSeen) {
      debugState.autoTapAccum += realDt * 20;
      var center = Render.getBlockCenter ? Render.getBlockCenter() : { x: 160, y: 180 };
      var taps = 0;
      while (debugState.autoTapAccum >= 1 && taps < 4) {
        debugState.autoTapAccum -= 1;
        taps += 1;
        handleTap(center.x, center.y);
      }
    }

    var overflowTicked = updateOverflow(realDt);
    var buffTicked = updateEventsAndBuffs(simDt);
    var isAutoMining = processAutoMining(simDt);
    autoBuyTimer += realDt;
    if (autoBuyTimer >= 0.25) {
      autoBuyTimer = 0;
      processAutoBuyers();
    }
    if (isAutoMining || buffTicked || overflowTicked) {
      uiRefreshTimer += realDt;
      var refreshInterval = (buffTicked || overflowState.active) ? 0.05 : 0.12;
      if (uiRefreshTimer >= refreshInterval) {
        uiRefreshTimer = 0;
        notifyUI();
      }
    } else if (comboExpired) {
      notifyUI();
    }

    autoSaveTimer += realDt;
    if (autoSaveTimer >= 5) {
      autoSaveTimer = 0;
      State.save();
    }

    var s = State.get();
    checkBigBang(s);
    var maxHp = State.getBlockMaxHp(s.depth, s);
    var blockDef = State.getBlockForDepth(s.depth);
    var biomeDef = State.getBiomeForDepth(s.depth);
    var crackStage = getCrackStage(s.currentBlockHp, maxHp);
    var baseSpeed = activeBuffs.enchantedRemain > 0 ? 2.1 : (activeBuffs.goldenRemain > 0 ? 1.5 : 1.0);
    var feverSpeed = activeBuffs.overchargeRemain > 0 ? Math.min(4.5, baseSpeed * 3) : baseSpeed;
    var renderDt = Math.min(0.15, realDt * Math.min(debugState.speedMult, 3));
    if (overflowState.active && overflowState.elapsed < 0.45) {
      renderDt *= 0.35;
    }

    Render.render(s, blockDef, biomeDef, crackStage, renderDt, {
      tntState: tntState,
      blocksUntilTnt: blocksUntilTnt,
      floatingApple: floatingApple,
      feverSpeed: feverSpeed,
      overflowState: overflowState,
      blueTorchPhase: blueTorchPhase,
      isMimic: isMimicBlock,
      rainbowCreeper: rainbowCreeper,
      bigBangSequence: bigBangSequence
    });
    rafId = window.requestAnimationFrame(loop);
  }

  function init(onUpdate) {
    uiNotifyCallback = onUpdate;
    gamePaused = false;
    var s = State.load();
    Sound.setEnabled(s.settings.sound);
    resetRuntimeState(s);
    var appleRange = State.getAppleIntervalRange(s);
    nextAppleTimer = randRange(appleRange.min, appleRange.max);
    var tntRange = State.getTntBlocksRange(s);
    blocksUntilTnt = randInt(tntRange.min, tntRange.max);
    nightBlocksCount = 0;
    nightBlocksDate = "";

    if (s.lastSavedAt > 0) {
      var elapsedSec = Math.floor((Date.now() - s.lastSavedAt) / 1000);
      pendingOfflineReward = State.calcOfflineProgress(s, elapsedSec);
    } else {
      pendingOfflineReward = null;
    }

    window.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        State.save();
      }
    });
    window.addEventListener("pagehide", function () {
      State.save();
    });

    if (!rafId) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(loop);
    }
    notifyUI();
  }

  return {
    init: init,
    handleTap: handleTap,
    processAutoMining: processAutoMining,
    buyAbility: buyAbility,
    buyPickaxe: buyPickaxe,
    buyHelper: buyHelper,
    doPrestige: doPrestige,
    departFromPrestige: departFromPrestige,
    setPaused: setPaused,
    isPaused: function () { return gamePaused; },
    toggleAutoBuy: toggleAutoBuy,
    processAutoBuyers: processAutoBuyers,
    doBigBangPrestige: doBigBangPrestige,
    confirmBigBangRestart: confirmBigBangRestart,
    getBigBangSequence: function () { return bigBangSequence; },
    _updateBigBangForTest: updateBigBangSequence,
    buyPrestigeSkill: buyPrestigeSkill,
    markTreasuresRead: markTreasuresRead,
    consumeEvents: consumeEvents,
    getActiveBuffs: function () { return activeBuffs; },
    getTntState: function () { return tntState; },
    getFloatingApple: function () { return floatingApple; },
    getComboCount: function () { return comboCount; },
    getPotionState: function () { return { gauge: potionGauge, ready: potionGauge >= 100 }; },
    getOverflowStatus: function () {
      var phase = !overflowState.active ? "idle" : (overflowState.elapsed < 0.45 ? "glitch" : (overflowState.elapsed < 0.75 ? "explode" : "fall"));
      return { active: overflowState.active, phase: phase, cooldown: overflowCooldown, ready: overflowCooldown <= 0 && !overflowState.active, pierceCount: overflowState.pierceCount };
    },
    _updateOverflowForTest: updateOverflow,
    _updateEventsForTest: updateEventsAndBuffs,
    usePotion: usePotion,
    activateAppleBuff: activateAppleBuff,
    spawnTntForTest: function (fromPotion) { tntState = createTntActive(Boolean(fromPotion)); },
    setBlocksUntilTntForTest: function (n) { blocksUntilTnt = n; },
    getPendingOfflineReward: getPendingOfflineReward,
    claimOfflineReward: claimOfflineReward,
    dismissIntro: dismissIntro,
    toggleSound: toggleSound,
    toggleHiragana: toggleHiragana,
    resetGame: resetGame,
    getDebugState: function () { return { autoTap: debugState.autoTap, speedMult: debugState.speedMult }; },
    setDebugAutoTap: setDebugAutoTap,
    setDebugSpeed: setDebugSpeed,
    debugAddCoins: debugAddCoins,
    debugMultiplyCoins: debugMultiplyCoins,
    debugWarpDepth: debugWarpDepth,
    debugSpawnTnt: debugSpawnTnt,
    debugSpawnApple: debugSpawnApple,
    debugDiscoverTreasure: debugDiscoverTreasure,
    debugSpawnSilverfish: debugSpawnSilverfish,
    debugFillPotion: debugFillPotion,
    handleCoinIconTap: handleCoinIconTap,
    getSecretsRuntime: function () {
      return {
        blueTorchPhase: blueTorchPhase,
        blueTorchRemain: blueTorchRemain,
        blueTorchCooldown: blueTorchCooldown,
        isMimicBlock: isMimicBlock,
        rainbowCreeper: rainbowCreeper
      };
    },
    _setDebugHour: function (hr) {
      debugHourOverride = hr;
    },
    _spawnMimicForTest: function () {
      isMimicBlock = true;
    },
    _spawnRainbowCreeperForTest: function () {
      spawnRainbowCreeper();
      return rainbowCreeper;
    }
  };
})();
