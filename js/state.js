window.HoriHori = window.HoriHori || {};

window.HoriHori.State = (function () {
  var DATA = window.HoriHori.DATA;
  var current = null;

  function createDefaultHelpers() {
    var map = {};
    for (var i = 0; i < DATA.HELPERS.length; i++) {
      map[DATA.HELPERS[i].id] = 0;
    }
    return map;
  }

  function createDefaultSkills() {
    var map = {};
    for (var i = 0; i < DATA.PRESTIGE_SKILLS.length; i++) {
      map[DATA.PRESTIGE_SKILLS[i].id] = 0;
    }
    return map;
  }

  function createDefaultAbilities() {
    var map = {};
    for (var i = 0; i < DATA.ABILITIES.length; i++) {
      map[DATA.ABILITIES[i].id] = 0;
    }
    return map;
  }

  function createDefaultUnlockedAbilities() {
    var list = [];
    for (var i = 0; i < DATA.ABILITIES.length; i++) {
      var ab = DATA.ABILITIES[i];
      if (!ab.unlockDepth && !ab.requiresHelper && !ab.unlockTreasures) {
        list.push(ab.id);
      }
    }
    return list;
  }

  function createDefaultState() {
    return {
      saveVersion: DATA.SAVE_VERSION,
      lastSavedAt: 0,
      coins: 0,
      totalEarned: 0,
      runEarned: 0,
      depth: 0,
      currentBlockHp: getBlockMaxHp(0, null),
      pickaxeLevel: 0,
      abilities: createDefaultAbilities(),
      unlockedAbilities: createDefaultUnlockedAbilities(),
      introSeen: false,
      tutorialStep: 0,
      missionIndex: 0,
      gameCleared: false,
      muryotaisuReached: false,
      bigBangReached: false,
      prestigeUnlockedNotified: false,
      prestigeTutorialDone: false,
      discoveredBiomes: ["plains"],
      hasUnreadTreasure: false,
      helpers: createDefaultHelpers(),
      enchants: [],
      treasures: [],
      secrets: [],
      coinRainUsedThisRun: false,
      lastNightBonusDate: "",
      silverfish: [],
      prestige: {
        count: 0,
        bigBangCount: 0,
        netherStars: 0,
        totalStars: 0,
        skills: createDefaultSkills()
      },
      settings: {
        sound: true,
        hiraganaMode: true
      }
    };
  }

  function isPlainObject(obj) {
    return obj !== null && typeof obj === "object" && !Array.isArray(obj);
  }

  function deepMerge(target, source) {
    if (!isPlainObject(source)) {
      return target;
    }
    var out = {};
    var key;
    for (key in target) {
      if (Object.prototype.hasOwnProperty.call(target, key)) {
        out[key] = target[key];
      }
    }
    for (key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        if (isPlainObject(source[key]) && isPlainObject(target[key])) {
          out[key] = deepMerge(target[key], source[key]);
        } else if (Array.isArray(target[key])) {
          out[key] = Array.isArray(source[key]) ? source[key].slice() : target[key].slice();
        } else if (source[key] !== undefined) {
          out[key] = source[key];
        }
      }
    }
    return out;
  }

  function getAbilityDef(abilityId) {
    for (var i = 0; i < DATA.ABILITIES.length; i++) {
      if (DATA.ABILITIES[i].id === abilityId) {
        return DATA.ABILITIES[i];
      }
    }
    return null;
  }

  function getHelperDef(helperId) {
    for (var i = 0; i < DATA.HELPERS.length; i++) {
      if (DATA.HELPERS[i].id === helperId) {
        return DATA.HELPERS[i];
      }
    }
    return null;
  }

  function getTreasureDef(treasureId) {
    for (var i = 0; i < DATA.TREASURES.length; i++) {
      if (DATA.TREASURES[i].id === treasureId) {
        return DATA.TREASURES[i];
      }
    }
    return null;
  }

  function getSecretDef(secretId) {
    var list = DATA.SECRETS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === secretId) {
        return list[i];
      }
    }
    return null;
  }

  function getPrestigeSkillDef(skillId) {
    for (var i = 0; i < DATA.PRESTIGE_SKILLS.length; i++) {
      if (DATA.PRESTIGE_SKILLS[i].id === skillId) {
        return DATA.PRESTIGE_SKILLS[i];
      }
    }
    return null;
  }

  function migrate(raw) {
    var base = createDefaultState();
    if (!isPlainObject(raw)) {
      return base;
    }

    // 旧バージョンの prestige.skills が配列 [] だった場合はオブジェクトへ安全変換
    var normalizedRaw = deepMerge({}, raw);
    if (normalizedRaw.prestige && Array.isArray(normalizedRaw.prestige.skills)) {
      normalizedRaw.prestige.skills = {};
    }

    var merged = deepMerge(base, normalizedRaw);
    merged.saveVersion = DATA.SAVE_VERSION;

    function sanitizeNumOrInf(val) {
      if (val === "__INFINITY__" || val === Infinity) {
        return Infinity;
      }
      return (typeof val === "number" && isFinite(val) && val >= 0) ? val : 0;
    }

    merged.coins = sanitizeNumOrInf(merged.coins);
    merged.totalEarned = sanitizeNumOrInf(merged.totalEarned);
    if (raw.runEarned !== undefined) {
      merged.runEarned = sanitizeNumOrInf(raw.runEarned);
    } else {
      merged.runEarned = merged.totalEarned;
    }
    merged.bigBangReached = Boolean(merged.bigBangReached || merged.coins === Infinity || merged.totalEarned === Infinity);
    merged.depth = (typeof merged.depth === "number" && isFinite(merged.depth) && merged.depth >= 0) ? Math.floor(merged.depth) : 0;
    merged.lastSavedAt = (typeof merged.lastSavedAt === "number" && isFinite(merged.lastSavedAt) && merged.lastSavedAt > 0) ? merged.lastSavedAt : 0;

    var maxHp = getBlockMaxHp(merged.depth, merged);
    if (typeof merged.currentBlockHp !== "number" || !isFinite(merged.currentBlockHp) || merged.currentBlockHp <= 0 || merged.currentBlockHp > maxHp) {
      merged.currentBlockHp = maxHp;
    }

    var maxPickaxeIdx = DATA.PICKAXES.length - 1;
    merged.pickaxeLevel = (typeof merged.pickaxeLevel === "number" && isFinite(merged.pickaxeLevel))
      ? Math.max(0, Math.min(maxPickaxeIdx, Math.floor(merged.pickaxeLevel)))
      : 0;

    // abilities のサニタイズ
    var hasAnyAbility = false;
    if (!isPlainObject(merged.abilities)) {
      merged.abilities = createDefaultAbilities();
    }
    for (var i = 0; i < DATA.ABILITIES.length; i++) {
      var ab = DATA.ABILITIES[i];
      var val = merged.abilities[ab.id];
      var lv = (typeof val === "number" && isFinite(val) && val >= 0) ? Math.floor(val) : 0;
      if (ab.maxLevel !== null && ab.maxLevel !== undefined) {
        lv = Math.min(ab.maxLevel, lv);
      }
      merged.abilities[ab.id] = lv;
      if (lv > 0) {
        hasAnyAbility = true;
      }
    }

    // helpers のサニタイズ
    var hasAnyHelper = false;
    for (var h = 0; h < DATA.HELPERS.length; h++) {
      var hd = DATA.HELPERS[h];
      var hVal = merged.helpers[hd.id];
      var count = (typeof hVal === "number" && isFinite(hVal) && hVal >= 0) ? Math.floor(hVal) : 0;
      merged.helpers[hd.id] = count;
      if (count > 0) {
        hasAnyHelper = true;
      }
    }

    // unlockedAbilities のサニタイズ＆補完
    var validUnlocked = [];
    if (Array.isArray(merged.unlockedAbilities)) {
      for (var u = 0; u < merged.unlockedAbilities.length; u++) {
        var uid = merged.unlockedAbilities[u];
        if (getAbilityDef(uid) && validUnlocked.indexOf(uid) === -1) {
          validUnlocked.push(uid);
        }
      }
    }
    merged.unlockedAbilities = validUnlocked;
    syncUnlockedAbilities(merged);

    // prestige のサニタイズ
    merged.prestige.count = (typeof merged.prestige.count === "number" && isFinite(merged.prestige.count) && merged.prestige.count >= 0)
      ? Math.floor(merged.prestige.count) : 0;
    merged.prestige.bigBangCount = (typeof merged.prestige.bigBangCount === "number" && isFinite(merged.prestige.bigBangCount) && merged.prestige.bigBangCount >= 0)
      ? Math.floor(merged.prestige.bigBangCount) : 0;
    merged.prestige.netherStars = (typeof merged.prestige.netherStars === "number" && isFinite(merged.prestige.netherStars) && merged.prestige.netherStars >= 0)
      ? Math.floor(merged.prestige.netherStars) : 0;
    if (typeof raw.prestige === "object" && raw.prestige !== null && typeof raw.prestige.totalStars === "number" && isFinite(raw.prestige.totalStars)) {
      merged.prestige.totalStars = Math.max(merged.prestige.netherStars, Math.floor(raw.prestige.totalStars));
    } else {
      merged.prestige.totalStars = merged.prestige.netherStars;
    }

    if (!isPlainObject(merged.prestige.skills)) {
      merged.prestige.skills = createDefaultSkills();
    }
    for (var sk = 0; sk < DATA.PRESTIGE_SKILLS.length; sk++) {
      var sDef = DATA.PRESTIGE_SKILLS[sk];
      var sVal = merged.prestige.skills[sDef.id];
      var sLv = (typeof sVal === "number" && isFinite(sVal) && sVal >= 0) ? Math.floor(sVal) : 0;
      if (sDef.maxLevel !== null && sDef.maxLevel !== undefined) {
        sLv = Math.min(sDef.maxLevel, sLv);
      }
      merged.prestige.skills[sDef.id] = sLv;
    }
    merged.prestigeTutorialDone = Boolean(merged.prestigeTutorialDone || merged.prestige.count >= 1);

    // treasures のサニタイズ
    var validTreasures = [];
    if (Array.isArray(merged.treasures)) {
      for (var tIdx = 0; tIdx < merged.treasures.length; tIdx++) {
        var tid = merged.treasures[tIdx];
        if (getTreasureDef(tid) && validTreasures.indexOf(tid) === -1) {
          validTreasures.push(tid);
        }
      }
    }
    merged.treasures = validTreasures;
    merged.hasUnreadTreasure = Boolean(merged.hasUnreadTreasure);

    // secrets のサニタイズ
    var validSecrets = [];
    if (Array.isArray(merged.secrets)) {
      for (var secIdx = 0; secIdx < merged.secrets.length; secIdx++) {
        var secId = merged.secrets[secIdx];
        if (getSecretDef(secId) && validSecrets.indexOf(secId) === -1) {
          validSecrets.push(secId);
        }
      }
    }
    merged.secrets = validSecrets;
    merged.coinRainUsedThisRun = Boolean(merged.coinRainUsedThisRun);
    merged.lastNightBonusDate = typeof merged.lastNightBonusDate === "string" ? merged.lastNightBonusDate : "";

    syncUnlockedAbilities(merged);

    // silverfish のサニタイズ
    var validSf = [];
    var usedSlots = {};
    var maxSf = DATA.SILVERFISH_MAX_COUNT || 5;
    if (Array.isArray(merged.silverfish)) {
      for (var sfIdx = 0; sfIdx < merged.silverfish.length && validSf.length < maxSf; sfIdx++) {
        var sfRaw = merged.silverfish[sfIdx];
        if (!isPlainObject(sfRaw)) {
          continue;
        }
        var slot = (typeof sfRaw.slot === "number" && isFinite(sfRaw.slot)) ? Math.floor(sfRaw.slot) : -1;
        if (slot < 0 || slot >= maxSf || usedSlots[slot]) {
          for (var cand = 0; cand < maxSf; cand++) {
            if (!usedSlots[cand]) {
              slot = cand;
              break;
            }
          }
        }
        if (slot < 0 || slot >= maxSf || usedSlots[slot]) {
          continue;
        }
        usedSlots[slot] = true;
        var stored = (typeof sfRaw.storedCoins === "number" && isFinite(sfRaw.storedCoins) && sfRaw.storedCoins >= 0) ? sfRaw.storedCoins : 0;
        var hits = (typeof sfRaw.hits === "number" && isFinite(sfRaw.hits) && sfRaw.hits >= 0) ? Math.min(2, Math.floor(sfRaw.hits)) : 0;
        validSf.push({ slot: slot, storedCoins: stored, hits: hits });
      }
    }
    merged.silverfish = validSf;

    // discoveredBiomes の補完
    var biomesList = Array.isArray(merged.discoveredBiomes) ? merged.discoveredBiomes.slice() : ["plains"];
    for (var bIdx = 0; bIdx < DATA.BIOMES.length; bIdx++) {
      var bm = DATA.BIOMES[bIdx];
      if (merged.depth >= bm.minDepth && biomesList.indexOf(bm.id) === -1) {
        biomesList.push(bm.id);
      }
    }
    merged.discoveredBiomes = biomesList;

    // チュートリアル互換処理
    var firstAbilityCost = getAbilityCost("power", 0);
    if (merged.pickaxeLevel > 0 || hasAnyAbility || hasAnyHelper || merged.prestige.count > 0) {
      merged.introSeen = true;
      merged.tutorialStep = 3;
    } else if (merged.depth > 0) {
      merged.introSeen = true;
      if (typeof merged.tutorialStep !== "number" || merged.tutorialStep < 1) {
        merged.tutorialStep = merged.coins >= firstAbilityCost ? 2 : 1;
      }
    } else {
      merged.introSeen = Boolean(merged.introSeen);
      merged.tutorialStep = (typeof merged.tutorialStep === "number" && isFinite(merged.tutorialStep))
        ? Math.max(0, Math.min(3, Math.floor(merged.tutorialStep)))
        : 0;
    }

    // ミッション進捗の安全移行
    var mIdx = (typeof merged.missionIndex === "number" && isFinite(merged.missionIndex) && merged.missionIndex >= 0)
      ? Math.floor(merged.missionIndex)
      : 0;
    if (merged.prestige.count > 0 && mIdx < 4) {
      mIdx = 4;
    }
    while (mIdx < DATA.MISSIONS.length && isMissionCompleted(DATA.MISSIONS[mIdx], merged)) {
      mIdx += 1;
    }
    merged.missionIndex = mIdx;
    merged.gameCleared = Boolean(merged.gameCleared || merged.depth >= 4000);
    merged.muryotaisuReached = Boolean(merged.muryotaisuReached || merged.coins >= DATA.MURYOTAISU_THRESHOLD || merged.totalEarned >= DATA.MURYOTAISU_THRESHOLD);
    merged.prestigeUnlockedNotified = Boolean(merged.prestigeUnlockedNotified || isPrestigeUnlocked(merged));

    return merged;
  }

  function isMissionCompleted(mission, state) {
    if (!mission || !state) {
      return false;
    }
    if (mission.type === "depth") {
      return state.depth >= mission.target;
    }
    if (mission.type === "ability") {
      var lv = (state.abilities && state.abilities[mission.key]) || 0;
      return lv >= mission.target;
    }
    if (mission.type === "pickaxe") {
      return state.pickaxeLevel >= mission.target;
    }
    if (mission.type === "helper") {
      var count = (state.helpers && state.helpers[mission.key]) || 0;
      return count >= mission.target;
    }
    return false;
  }

  function getCurrentMission(state) {
    var s = state || get();
    if (!DATA.MISSIONS || s.missionIndex >= DATA.MISSIONS.length) {
      return null;
    }
    return DATA.MISSIONS[s.missionIndex];
  }

  function load() {
    try {
      var json = window.localStorage.getItem(DATA.SAVE_KEY);
      if (!json) {
        current = createDefaultState();
        return current;
      }
      var parsed = JSON.parse(json);
      current = migrate(parsed);
    } catch (e) {
      current = createDefaultState();
    }
    return current;
  }

  function save() {
    if (!current) {
      return;
    }
    current.lastSavedAt = Date.now();
    try {
      window.localStorage.setItem(DATA.SAVE_KEY, JSON.stringify(current, function (k, v) {
        return v === Infinity ? "__INFINITY__" : v;
      }));
    } catch (e) {
      // プライベートモード等では無視
    }
  }

  function reset() {
    current = createDefaultState();
    save();
    return current;
  }

  function get() {
    if (!current) {
      return load();
    }
    return current;
  }

  function getBiomeForDepth(depth) {
    var biomes = DATA.BIOMES;
    var chosen = biomes[0];
    for (var i = 0; i < biomes.length; i++) {
      if (depth >= biomes[i].minDepth) {
        chosen = biomes[i];
      }
    }
    return chosen;
  }

  function getBiomeById(biomeId) {
    for (var i = 0; i < DATA.BIOMES.length; i++) {
      if (DATA.BIOMES[i].id === biomeId) {
        return DATA.BIOMES[i];
      }
    }
    return DATA.BIOMES[0];
  }

  function getNextBiome(depth) {
    var biomes = DATA.BIOMES;
    for (var i = 0; i < biomes.length; i++) {
      if (biomes[i].minDepth > depth) {
        return biomes[i];
      }
    }
    return null;
  }

  function meetsAbilityUnlockCondition(ab, s, treasureCount, hasHelper) {
    var condMet = true;
    if (ab.unlockDepth && ab.unlockTreasures) {
      condMet = (s.depth >= ab.unlockDepth) || (treasureCount >= ab.unlockTreasures);
    } else if (ab.unlockDepth) {
      condMet = s.depth >= ab.unlockDepth;
    } else if (ab.unlockTreasures) {
      condMet = treasureCount >= ab.unlockTreasures;
    }
    return condMet && (!ab.requiresHelper || hasHelper);
  }

  function syncUnlockedAbilities(state) {
    var s = state || get();
    if (!Array.isArray(s.unlockedAbilities)) {
      s.unlockedAbilities = createDefaultUnlockedAbilities();
    }
    var hasHelper = getBaseDps(s) > 0;
    var treasureCount = Array.isArray(s.treasures) ? s.treasures.length : 0;
    for (var i = 0; i < DATA.ABILITIES.length; i++) {
      var ab = DATA.ABILITIES[i];
      var lv = (s.abilities && s.abilities[ab.id]) || 0;
      var met = meetsAbilityUnlockCondition(ab, s, treasureCount, hasHelper);
      if ((met || lv > 0) && s.unlockedAbilities.indexOf(ab.id) === -1) {
        s.unlockedAbilities.push(ab.id);
      }
    }
    return s.unlockedAbilities;
  }

  function isAbilityUnlocked(state, abilityId) {
    var s = state || get();
    var def = getAbilityDef(abilityId);
    if (!def) {
      return false;
    }
    if (!def.unlockDepth && !def.requiresHelper && !def.unlockTreasures) {
      return true;
    }
    if (Array.isArray(s.unlockedAbilities) && s.unlockedAbilities.indexOf(abilityId) !== -1) {
      return true;
    }
    var hasHelper = getBaseDps(s) > 0;
    var treasureCount = Array.isArray(s.treasures) ? s.treasures.length : 0;
    return Boolean(meetsAbilityUnlockCondition(def, s, treasureCount, hasHelper));
  }

  function getHpReduceRate(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.hpReduce) || 0;
    var def = getAbilityDef("hpReduce");
    if (!def) {
      return 0;
    }
    return Math.min(def.maxRate, lv * def.ratePerLevel);
  }

  function getBlockMaxHp(depth, state) {
    var biome = getBiomeForDepth(depth);
    var mult = biome.hpMult || 1;
    var rawHp;
    if (depth <= 100) {
      rawHp = Math.max(10, Math.floor(DATA.BLOCK_HP_BASE * Math.pow(DATA.BLOCK_HP_GROWTH, depth) * mult));
    } else {
      var base100 = DATA.BLOCK_HP_BASE * Math.pow(DATA.BLOCK_HP_GROWTH, 100);
      if (depth <= 4000) {
        rawHp = Math.floor(base100 * Math.pow(depth / 100, DATA.DEEP_HP_POWER) * mult);
      } else {
        var hp4000 = base100 * Math.pow(40, DATA.DEEP_HP_POWER) * 12;
        rawHp = Math.floor(hp4000 * Math.pow(DATA.INFINITE_HP_GROWTH, depth - 4000));
      }
    }
    if (state === null) {
      return rawHp;
    }
    var reduce = getHpReduceRate(state || get());
    return Math.max(1, Math.floor(rawHp * (1 - reduce)));
  }

  function getBreakReward(depth) {
    var hp = getBlockMaxHp(depth, null);
    return Math.max(1, Math.floor(Math.pow(hp, DATA.BREAK_REWARD_EXP) * DATA.BREAK_REWARD_COEF));
  }

  function getBlockForDepth(depth) {
    if (depth === 0) {
      return DATA.BLOCKS.grass;
    }
    if (depth <= 2) {
      return DATA.BLOCKS.dirt;
    }
    var biome = getBiomeForDepth(depth);
    var pool = biome.blocks;
    var index = (depth * 7 + 3) % pool.length;
    var blockId = pool[index];
    return DATA.BLOCKS[blockId] || DATA.BLOCKS.stone;
  }

  function getAbilityCost(abilityId, level) {
    var def = getAbilityDef(abilityId);
    if (!def) {
      return Infinity;
    }
    return Math.floor(def.baseCost * Math.pow(def.costGrowth, level));
  }

  function getCritChance(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.crit) || 0;
    var def = getAbilityDef("crit");
    return Math.min(1, lv * def.ratePerLevel);
  }

  function getCritMultiplier(state) {
    var s = state || get();
    var critLv = (s.abilities && s.abilities.crit) || 0;
    var dmgLv = (s.abilities && s.abilities.critDamage) || 0;
    var critDef = getAbilityDef("crit");
    var dmgDef = getAbilityDef("critDamage");
    var overflow = Math.max(0, critLv - 100) * ((critDef && critDef.overflowMultPerLevel) || 0.2);
    var extra = dmgLv * ((dmgDef && dmgDef.multPerLevel) || 0.5);
    var pCritBreak = getPrestigeSkillLevel(s, "crit_limit_break") * 1.5;
    return Number((3 + overflow + extra + pCritBreak).toFixed(2));
  }

  function getSellMultiplier(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.sell) || 0;
    var def = getAbilityDef("sell");
    return 1 + lv * def.bonusPerLevel;
  }

  function getLuckyChance(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.lucky) || 0;
    var def = getAbilityDef("lucky");
    return Math.min(1, lv * def.ratePerLevel);
  }

  function getLuckyMultiplier(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.lucky) || 0;
    var def = getAbilityDef("lucky");
    var overflow = Math.max(0, lv - 100) * ((def && def.overflowMultPerLevel) || 0.2);
    return Number((3 + overflow).toFixed(2));
  }

  function getComboMaxBonus(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.combo) || 0;
    var def = getAbilityDef("combo");
    return Number((lv * ((def && def.ratePerLevel) || 0.05)).toFixed(2));
  }

  function getComboMultiplier(state, comboCount) {
    var count = Math.max(0, Math.min(10, comboCount || 0));
    if (count <= 0) {
      return 1;
    }
    return 1 + (count / 10) * getComboMaxBonus(state);
  }

  function getAppleIntervalRange(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.appleFreq) || 0;
    var def = getAbilityDef("appleFreq");
    var reduce = lv * ((def && def.reducePerLevel) || 0.4);
    var floorSec = (def && def.minInterval) || 15;
    var minSec = Math.max(floorSec, DATA.APPLE_MIN_SEC - reduce);
    var maxSec = Math.max(minSec + 5, DATA.APPLE_MAX_SEC - reduce);
    return {
      min: Number(minSec.toFixed(2)),
      max: Number(maxSec.toFixed(2))
    };
  }

  function getTntPierceBonus(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.tntPower) || 0;
    var def = getAbilityDef("tntPower");
    return Number((lv * ((def && def.piercePerLevel) || 0.2)).toFixed(2));
  }

  function getTntBlocksRange(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.tntFreq) || 0;
    var def = getAbilityDef("tntFreq");
    var reduce = lv * ((def && def.reducePerLevel) || 0.5);
    var floorBlocks = (def && def.minBlocks) || 10;
    var minBlocks = Math.max(floorBlocks, Math.round(DATA.TNT_MIN_BLOCKS - reduce));
    var maxBlocks = Math.max(minBlocks + 5, Math.round(DATA.TNT_MAX_BLOCKS - reduce));
    return { min: minBlocks, max: maxBlocks };
  }

  function getTreasureDropChance(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.treasureRate) || 0;
    var def = getAbilityDef("treasureRate");
    var pHunter = getPrestigeSkillLevel(s, "treasure_hunter") * 0.001;
    return Number((DATA.TREASURE_DROP_CHANCE + lv * ((def && def.ratePerLevel) || 0.0005) + pHunter).toFixed(4));
  }

  function getHelperCheerMultiplier(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.helperCheer) || 0;
    var def = getAbilityDef("helperCheer");
    return 1 + lv * ((def && def.bonusPerLevel) || 0.10);
  }

  function getSynergyRate(state) {
    var s = state || get();
    var lv = (s.abilities && s.abilities.synergy) || 0;
    var def = getAbilityDef("synergy");
    return lv * def.ratePerLevel;
  }

  function getTreasureBonusPercent(state) {
    var s = state || get();
    if (!Array.isArray(s.treasures) || s.treasures.length === 0) {
      return 0;
    }
    var totalPct = 0;
    for (var i = 0; i < s.treasures.length; i++) {
      var tr = getTreasureDef(s.treasures[i]);
      if (!tr) {
        continue;
      }
      var rDef = DATA.TREASURE_RARITIES && DATA.TREASURE_RARITIES[tr.rarity];
      var bonus = rDef ? rDef.bonus : DATA.TREASURE_BONUS_PER_ITEM;
      totalPct += Math.round(bonus * 100);
    }
    return totalPct;
  }

  function getTreasureMultiplier(state) {
    return 1 + getTreasureBonusPercent(state) / 100;
  }

  function getTabletTierMultiplier(abilityId, state) {
    var s = state || get();
    var def = getAbilityDef(abilityId);
    if (!def || !def.ratePerTreasure) {
      return 1;
    }
    var lv = (s.abilities && s.abilities[abilityId]) || 0;
    if (lv <= 0) {
      return 1;
    }
    var found = Array.isArray(s.treasures) ? s.treasures.length : 0;
    return 1 + lv * found * def.ratePerTreasure;
  }

  function getTabletMultiplier(state) {
    var s = state || get();
    return (
      getTabletTierMultiplier("tabletBasic", s) *
      getTabletTierMultiplier("tabletMid", s) *
      getTabletTierMultiplier("tabletMaster", s)
    );
  }

  function getSilverfishReturnMultiplier(state) {
    var s = state || get();
    var found = Array.isArray(s.treasures) ? s.treasures.length : 0;
    var total = DATA.TREASURES.length || 100;
    var ratio = Math.max(0, Math.min(1, found / total));
    var base = DATA.SILVERFISH_RETURN_BASE || 1.4;
    var max = DATA.SILVERFISH_RETURN_MAX || 1.8;
    return Number((base + (max - base) * ratio).toFixed(4));
  }

  function getHelperSynergyInfo(helperId, state) {
    var s = state || get();
    var list = DATA.HELPER_SYNERGIES || [];
    for (var i = 0; i < list.length; i++) {
      var pair = list[i];
      if (pair.a !== helperId && pair.b !== helperId) {
        continue;
      }
      var isA = pair.a === helperId;
      var partnerId = isA ? pair.b : pair.a;
      var minCount = pair.minCount || 15;
      var selfCount = (s.helpers && s.helpers[helperId]) || 0;
      var partnerCount = (s.helpers && s.helpers[partnerId]) || 0;
      var active = selfCount >= minCount && partnerCount >= minCount;
      var perPartner = isA ? pair.bToA : pair.aToB;
      var bonusRate = active ? partnerCount * perPartner : 0;
      return {
        partnerId: partnerId,
        active: active,
        bonusRate: bonusRate,
        minCount: minCount
      };
    }
    return null;
  }

  function getHelperSynergyBonus(helperId, state) {
    var s = state || get();
    var info = getHelperSynergyInfo(helperId, s);
    if (!info || !info.active) {
      return 0;
    }
    var ampLv = getPrestigeSkillLevel(s, "synergy_amp");
    return info.bonusRate * (1 + ampLv * 0.5);
  }

  function isSealedBedrock(state) {
    var s = state || get();
    return Boolean((!s.prestige || s.prestige.count === 0) && s.depth >= (DATA.SEALED_BEDROCK_DEPTH || 300));
  }

  function getPrestigeSkillLevel(state, skillId) {
    var s = state || get();
    if (!s.prestige || !s.prestige.skills) {
      return 0;
    }
    return s.prestige.skills[skillId] || 0;
  }

  function isPrestigeSkillUnlocked(state, skillId) {
    var s = state || get();
    var def = getPrestigeSkillDef(skillId);
    if (!def) {
      return false;
    }
    if (def.requiresClear && !s.gameCleared) {
      return false;
    }
    if (Array.isArray(def.requires) && def.requires.length > 0) {
      for (var i = 0; i < def.requires.length; i++) {
        if (getPrestigeSkillLevel(s, def.requires[i]) < 1) {
          return false;
        }
      }
    }
    return true;
  }

  function getPrestigeSkillCost(skillId, level) {
    var def = getPrestigeSkillDef(skillId);
    if (!def) {
      return Infinity;
    }
    if (def.maxLevel !== null && def.maxLevel !== undefined && level >= def.maxLevel) {
      return Infinity;
    }
    if (Array.isArray(def.costs)) {
      return def.costs[level] !== undefined ? def.costs[level] : Infinity;
    }
    return Math.floor(def.baseCost * Math.pow(def.costGrowth, level));
  }

  function isPrestigeUnlocked(state) {
    var s = state || get();
    var runCoins = typeof s.runEarned === "number" ? s.runEarned : s.totalEarned;
    return Boolean((s.prestige && s.prestige.count > 0) || s.depth >= DATA.PRESTIGE_MIN_DEPTH || runCoins >= DATA.PRESTIGE_MIN_COINS || s.totalEarned >= DATA.PRESTIGE_MIN_COINS);
  }

  function calcPendingNetherStars(state) {
    var s = state || get();
    var runCoins = typeof s.runEarned === "number" ? s.runEarned : s.totalEarned;
    if (runCoins === Infinity) {
      var harvestInf = getPrestigeSkillLevel(s, "star_harvest");
      var eternalInf = getPrestigeSkillLevel(s, "eternal_core");
      return Math.floor(1e24 * (1 + harvestInf * 0.2) * Math.pow(2, eternalInf));
    }
    var base = runCoins >= DATA.PRESTIGE_MIN_COINS
      ? Math.floor(Math.pow(runCoins / DATA.PRESTIGE_MIN_COINS, 0.25))
      : 0;
    if (base <= 0 && (!s.prestige || s.prestige.count === 0) && s.depth >= (DATA.SEALED_BEDROCK_DEPTH || 300)) {
      base = 1;
    }
    if (base <= 0) {
      return 0;
    }
    var harvestLv = getPrestigeSkillLevel(s, "star_harvest");
    var eternalLv = getPrestigeSkillLevel(s, "eternal_core");
    var mult = (1 + harvestLv * 0.2) * Math.pow(2, eternalLv);
    return Math.max(1, Math.floor(base * mult));
  }

  function getOverflowStats(state) {
    var s = state || get();
    var lv = getPrestigeSkillLevel(s, "overflow_boost");
    return {
      pierce: Math.min(DATA.OVERFLOW_MAX_PIERCE || 100, (DATA.OVERFLOW_BASE_PIERCE || 30) + lv * 10),
      cooldownSec: Math.max(DATA.OVERFLOW_MIN_COOLDOWN_SEC || 15, (DATA.OVERFLOW_BASE_COOLDOWN_SEC || 45) - lv * 4)
    };
  }

  function getBigBangMultiplier(state) {
    var s = state || get();
    var count = (s.prestige && s.prestige.bigBangCount) || 0;
    return count > 0 ? Math.pow(1000, count) : 1;
  }

  function getPrestigeMultiplier(state) {
    var s = state || get();
    var totalStars = (s.prestige && s.prestige.totalStars) || 0;
    var starGlowLv = getPrestigeSkillLevel(s, "star_glow");
    var starChainLv = getPrestigeSkillLevel(s, "star_chain");
    var rebirthAuraLv = getPrestigeSkillLevel(s, "rebirth_aura");
    var voidStoneLv = getPrestigeSkillLevel(s, "void_stone");
    var infGateLv = getPrestigeSkillLevel(s, "infinity_gate");
    var eternalCoreLv = getPrestigeSkillLevel(s, "eternal_core");

    var starBase = 1 + totalStars * 0.25 * (1 + starChainLv * 0.25);
    var glowMult = Math.pow(1.6, starGlowLv);
    var rebirthMult = 1 + ((s.prestige && s.prestige.count) || 0) * 0.25 * rebirthAuraLv;
    var voidMult = Math.pow(DATA.VOID_STONE_MULT, voidStoneLv);
    var infGateMult = Math.pow(10, infGateLv);
    var eternalMult = Math.pow(25, eternalCoreLv);
    return starBase * glowMult * rebirthMult * voidMult * infGateMult * eternalMult * getBigBangMultiplier(s);
  }

  function getPrestigeCoinMultiplier(state) {
    var s = state || get();
    var hunterLv = getPrestigeSkillLevel(s, "treasure_hunter");
    var forgeLv = getPrestigeSkillLevel(s, "cosmic_forge");
    var infGateLv = getPrestigeSkillLevel(s, "infinity_gate");
    return (1 + hunterLv * 0.25) * Math.pow(3, forgeLv) * Math.pow(10, infGateLv) * getBigBangMultiplier(s);
  }

  function getPotionChargeMultiplier(state) {
    var s = state || get();
    return 1 + getPrestigeSkillLevel(s, "potion_charge") * 0.25;
  }

  function getFeverStats(state) {
    var s = state || get();
    var durLv = (s.abilities && s.abilities.feverDuration) || 0;
    var powLv = (s.abilities && s.abilities.feverPower) || 0;
    var durDef = getAbilityDef("feverDuration");
    var powDef = getAbilityDef("feverPower");
    var pLv = getPrestigeSkillLevel(s, "fever_ext");
    var blessLv = getPrestigeSkillLevel(s, "golden_blessing");
    var durMult = 1 + pLv * 0.4;
    var powMult = 1 + pLv * 0.5;
    var durPerLv = (durDef && durDef.ratePerLevel) || 0.5;
    var goldPerLv = (powDef && powDef.goldPerLevel) || 0.25;
    var enchPerLv = (powDef && powDef.enchPerLevel) || 2.5;
    return {
      goldMult: Number((((DATA.GOLDEN_APPLE_MULT + powLv * goldPerLv) * powMult) + blessLv * 1.0).toFixed(2)),
      goldSec: Number(((DATA.GOLDEN_APPLE_SEC + durLv * durPerLv) * durMult).toFixed(2)),
      enchMult: Number(((DATA.ENCHANTED_APPLE_CLICK_MULT + powLv * enchPerLv) * powMult).toFixed(2)),
      enchSec: Number(((DATA.ENCHANTED_APPLE_SEC + durLv * durPerLv) * durMult).toFixed(2))
    };
  }

  function getOfflineRate(state) {
    var s = state || get();
    var lv = getPrestigeSkillLevel(s, "offline_dx");
    var idx = Math.min(DATA.OFFLINE_RATES.length - 1, Math.max(0, lv));
    return DATA.OFFLINE_RATES[idx];
  }

  function getActiveGoldMultiplier(s, buffs) {
    if (!buffs || !(buffs.goldenRemain > 0)) {
      return 1;
    }
    var fever = getFeverStats(s);
    var stacks = Math.max(1, buffs.goldenStacks || 1);
    return Math.pow(fever.goldMult, stacks);
  }

  function getOverchargeMultiplier(buffs) {
    return (buffs && buffs.overchargeRemain > 0) ? (DATA.POTION_OVERCHARGE_MULT || 3) : 1;
  }

  function getFinalBreakReward(depth, state, buffs) {
    var s = state || get();
    var base = getBreakReward(depth);
    var goldMult = getActiveGoldMultiplier(s, buffs);
    return Math.max(1, Math.round(base * getSellMultiplier(s) * getTreasureMultiplier(s) * getTabletMultiplier(s) * getPrestigeCoinMultiplier(s) * goldMult));
  }

  function getHelperCost(helperId, count) {
    var def = getHelperDef(helperId);
    if (!def) {
      return Infinity;
    }
    return Math.floor(def.baseCost * Math.pow(DATA.HELPER_COST_GROWTH, count));
  }

  function getHelperMilestoneMultiplier(count, state) {
    var s = state || get();
    var boostLv = getPrestigeSkillLevel(s, "helper_boost");
    var factor = DATA.HELPER_BOOST_MULTS[Math.min(DATA.HELPER_BOOST_MULTS.length - 1, boostLv)];
    var milestones = DATA.HELPER_MILESTONES;
    var mult = 1;
    for (var i = 0; i < milestones.length; i++) {
      if (count >= milestones[i]) {
        mult *= factor;
      }
    }
    return mult;
  }

  function getHelperNextMilestone(count) {
    var milestones = DATA.HELPER_MILESTONES;
    for (var i = 0; i < milestones.length; i++) {
      if (count < milestones[i]) {
        return milestones[i] - count;
      }
    }
    return null;
  }

  function getHelperPrestigeDpsMultiplier(s) {
    var overLv = getPrestigeSkillLevel(s, "helper_overclock");
    var crownLv = getPrestigeSkillLevel(s, "legion_crown");
    return Math.pow(2, overLv) * Math.pow(4, crownLv);
  }

  function getHelperDps(helperId, state, buffs) {
    var s = state || get();
    var def = getHelperDef(helperId);
    if (!def || !s.helpers) {
      return 0;
    }
    var count = s.helpers[helperId] || 0;
    if (count <= 0) {
      return 0;
    }
    var goldMult = getActiveGoldMultiplier(s, buffs);
    var overchargeMult = getOverchargeMultiplier(buffs);
    var synergyMult = 1 + getHelperSynergyBonus(helperId, s);
    return count * def.baseDps * getHelperMilestoneMultiplier(count, s) * synergyMult * getHelperCheerMultiplier(s) * getHelperPrestigeDpsMultiplier(s) * getTreasureMultiplier(s) * getTabletMultiplier(s) * getPrestigeMultiplier(s) * goldMult * overchargeMult;
  }

  function getBaseDps(state) {
    var s = state || get();
    if (!s || !s.helpers) {
      return 0;
    }
    var total = 0;
    for (var i = 0; i < DATA.HELPERS.length; i++) {
      var hd = DATA.HELPERS[i];
      var count = s.helpers[hd.id] || 0;
      if (count > 0) {
        var synergyMult = 1 + getHelperSynergyBonus(hd.id, s);
        total += count * hd.baseDps * getHelperMilestoneMultiplier(count, s) * synergyMult;
      }
    }
    return total;
  }

  function getDps(state, buffs) {
    var s = state || get();
    var base = getBaseDps(s);
    if (base <= 0) {
      return 0;
    }
    var goldMult = getActiveGoldMultiplier(s, buffs);
    var overchargeMult = getOverchargeMultiplier(buffs);
    return base * getHelperCheerMultiplier(s) * getHelperPrestigeDpsMultiplier(s) * getTreasureMultiplier(s) * getTabletMultiplier(s) * getPrestigeMultiplier(s) * goldMult * overchargeMult;
  }

  function getClickPower(state, buffs, comboCount) {
    var s = state || get();
    var pickaxe = DATA.PICKAXES[s.pickaxeLevel] || DATA.PICKAXES[0];
    var armLv = (s.abilities && s.abilities.power) || 0;
    var pickMasterLv = getPrestigeSkillLevel(s, "pickaxe_master");
    var tapOverLv = getPrestigeSkillLevel(s, "tap_overdrive");
    var forgeLv = getPrestigeSkillLevel(s, "cosmic_forge");
    var pickaxeMultiplier = (pickaxe.multiplier || 1) * Math.pow(1.5, pickMasterLv);
    var enchantMult = 1;
    var enchantSynergy = 0;

    if (Array.isArray(s.enchants)) {
      for (var i = 0; i < DATA.ENCHANTS.length; i++) {
        var enc = DATA.ENCHANTS[i];
        if (s.enchants.indexOf(enc.id) !== -1) {
          if (enc.type === "pickaxe_mult") {
            enchantMult *= enc.value;
          } else if (enc.type === "dps_synergy") {
            enchantSynergy += enc.value;
          }
        }
      }
    }

    var treasureMult = getTreasureMultiplier(s);
    var tabletMult = getTabletMultiplier(s);
    var prestigeMult = getPrestigeMultiplier(s);
    var tapSkillMult = Math.pow(2, tapOverLv) * Math.pow(3, forgeLv);
    var comboMult = getComboMultiplier(s, comboCount || 0);
    var fever = getFeverStats(s);
    var goldMult = getActiveGoldMultiplier(s, buffs);
    var enchMult = (buffs && buffs.enchantedRemain > 0) ? fever.enchMult : 1;

    var dpsWithBuffs = getDps(s, buffs);
    var totalSynergy = getSynergyRate(s) + enchantSynergy;
    var baseClick = (1 + armLv) * pickaxeMultiplier * enchantMult * treasureMult * tabletMult * prestigeMult * tapSkillMult * goldMult * comboMult;
    return Math.max(1, Math.floor((baseClick + (dpsWithBuffs * totalSynergy)) * enchMult));
  }

  function calcOfflineProgress(state, elapsedSec) {
    var s = state || get();
    var dps = getDps(s);
    if (dps <= 0 || elapsedSec < DATA.OFFLINE_MIN_SEC) {
      return null;
    }
    var cappedSec = Math.min(elapsedSec, DATA.OFFLINE_CAP_SEC);
    var effectiveSec = cappedSec <= 3600
      ? cappedSec
      : 3600 + 3600 * Math.log2(cappedSec / 3600);
    var rate = getOfflineRate(s);
    var effectiveDamage = dps * effectiveSec * rate;
    var hp = getBlockMaxHp(s.depth);
    var rewardPerBlock = getFinalBreakReward(s.depth, s);
    var blocks = Math.max(1, Math.floor(effectiveDamage / hp));
    var coins = Math.max(1, Math.floor((effectiveDamage / hp) * rewardPerBlock));

    return {
      elapsedSec: cappedSec,
      effectiveSec: effectiveSec,
      blocks: blocks,
      coins: coins,
      dps: dps
    };
  }

  function calcOfflineReward(dps, elapsedSec) {
    if (dps <= 0 || elapsedSec <= 0) {
      return 0;
    }
    var capped = Math.min(elapsedSec, DATA.OFFLINE_CAP_SEC);
    var effectiveSec = capped <= 3600
      ? capped
      : 3600 + 3600 * Math.log2(capped / 3600);
    return Math.floor(dps * effectiveSec * DATA.OFFLINE_RATE);
  }

  function calcNetherStars(totalEarned) {
    if (totalEarned < DATA.PRESTIGE_MIN_COINS) {
      return 0;
    }
    return Math.floor(Math.pow(totalEarned / DATA.PRESTIGE_MIN_COINS, 0.25));
  }

  function canBuyAnyAbility(state) {
    var s = state || get();
    for (var i = 0; i < DATA.ABILITIES.length; i++) {
      var ab = DATA.ABILITIES[i];
      if (!isAbilityUnlocked(s, ab.id)) {
        continue;
      }
      var lv = (s.abilities && s.abilities[ab.id]) || 0;
      if (ab.maxLevel !== null && ab.maxLevel !== undefined && lv >= ab.maxLevel) {
        continue;
      }
      if (s.coins >= getAbilityCost(ab.id, lv)) {
        return true;
      }
    }
    return false;
  }

  function canBuyAnyPickaxe(state) {
    var s = state || get();
    for (var i = 0; i < DATA.PICKAXES.length; i++) {
      var px = DATA.PICKAXES[i];
      if (px.phase > 2) {
        continue;
      }
      if (px.level > s.pickaxeLevel && s.coins >= px.cost) {
        return true;
      }
    }
    return false;
  }

  function canBuyAnyHelper(state) {
    var s = state || get();
    for (var i = 0; i < DATA.HELPERS.length; i++) {
      var hd = DATA.HELPERS[i];
      var count = (s.helpers && s.helpers[hd.id]) || 0;
      if (s.coins >= getHelperCost(hd.id, count)) {
        return true;
      }
    }
    return false;
  }

  function createResetRunState(prev) {
    var startDashLv = getPrestigeSkillLevel(prev, "start_dash");
    var initialPickaxe = Math.min(DATA.PICKAXES.length - 1, startDashLv);
    var starterVillagers = getPrestigeSkillLevel(prev, "starter_villagers") * 5;
    var next = createDefaultState();
    next.introSeen = true;
    next.tutorialStep = 3;
    next.missionIndex = 4; // チュートリアル4種スキップ済み
    next.pickaxeLevel = initialPickaxe;
    if (starterVillagers > 0) {
      next.helpers.villager = starterVillagers;
    }
    next.totalEarned = prev.totalEarned;
    next.runEarned = 0;
    next.gameCleared = prev.gameCleared;
    next.muryotaisuReached = prev.muryotaisuReached;
    next.bigBangReached = Boolean(prev.bigBangReached);
    next.prestigeUnlockedNotified = true;
    next.prestigeTutorialDone = true;
    next.treasures = Array.isArray(prev.treasures) ? prev.treasures.slice() : [];
    next.secrets = Array.isArray(prev.secrets) ? prev.secrets.slice() : [];
    next.coinRainUsedThisRun = false;
    next.lastNightBonusDate = typeof prev.lastNightBonusDate === "string" ? prev.lastNightBonusDate : "";
    next.discoveredBiomes = Array.isArray(prev.discoveredBiomes) ? prev.discoveredBiomes.slice() : ["plains"];
    next.hasUnreadTreasure = prev.hasUnreadTreasure;
    next.unlockedAbilities = Array.isArray(prev.unlockedAbilities) ? prev.unlockedAbilities.slice() : createDefaultUnlockedAbilities();
    syncUnlockedAbilities(next);
    next.prestige = deepMerge({}, prev.prestige);
    next.settings = deepMerge({}, prev.settings);
    while (next.missionIndex < DATA.MISSIONS.length && isMissionCompleted(DATA.MISSIONS[next.missionIndex], next)) {
      next.missionIndex += 1;
    }
    current = next;
    return current;
  }

  return {
    load: load,
    save: save,
    reset: reset,
    get: get,
    deepMerge: deepMerge,
    getAbilityDef: getAbilityDef,
    getAbilityCost: getAbilityCost,
    syncUnlockedAbilities: syncUnlockedAbilities,
    isAbilityUnlocked: isAbilityUnlocked,
    getHelperDef: getHelperDef,
    getHelperCost: getHelperCost,
    getHelperMilestoneMultiplier: getHelperMilestoneMultiplier,
    getHelperNextMilestone: getHelperNextMilestone,
    getHelperSynergyInfo: getHelperSynergyInfo,
    getHelperSynergyBonus: getHelperSynergyBonus,
    getHelperDps: getHelperDps,
    getTreasureDef: getTreasureDef,
    getSecretDef: getSecretDef,
    getTreasureBonusPercent: getTreasureBonusPercent,
    getTreasureMultiplier: getTreasureMultiplier,
    getTabletTierMultiplier: getTabletTierMultiplier,
    getTabletMultiplier: getTabletMultiplier,
    getSilverfishReturnMultiplier: getSilverfishReturnMultiplier,
    isSealedBedrock: isSealedBedrock,
    getPrestigeSkillDef: getPrestigeSkillDef,
    getPrestigeSkillLevel: getPrestigeSkillLevel,
    isPrestigeSkillUnlocked: isPrestigeSkillUnlocked,
    getPrestigeSkillCost: getPrestigeSkillCost,
    isPrestigeUnlocked: isPrestigeUnlocked,
    calcPendingNetherStars: calcPendingNetherStars,
    getPrestigeMultiplier: getPrestigeMultiplier,
    getPrestigeCoinMultiplier: getPrestigeCoinMultiplier,
    getPotionChargeMultiplier: getPotionChargeMultiplier,
    getOverflowStats: getOverflowStats,
    getBigBangMultiplier: getBigBangMultiplier,
    getFeverStats: getFeverStats,
    getOfflineRate: getOfflineRate,
    getCritChance: getCritChance,
    getCritMultiplier: getCritMultiplier,
    getSellMultiplier: getSellMultiplier,
    getLuckyChance: getLuckyChance,
    getLuckyMultiplier: getLuckyMultiplier,
    getComboMaxBonus: getComboMaxBonus,
    getComboMultiplier: getComboMultiplier,
    getAppleIntervalRange: getAppleIntervalRange,
    getTntPierceBonus: getTntPierceBonus,
    getTntBlocksRange: getTntBlocksRange,
    getTreasureDropChance: getTreasureDropChance,
    getHelperCheerMultiplier: getHelperCheerMultiplier,
    getSynergyRate: getSynergyRate,
    getHpReduceRate: getHpReduceRate,
    getFinalBreakReward: getFinalBreakReward,
    getBlockMaxHp: getBlockMaxHp,
    getBreakReward: getBreakReward,
    getBiomeForDepth: getBiomeForDepth,
    getBiomeById: getBiomeById,
    getNextBiome: getNextBiome,
    getBlockForDepth: getBlockForDepth,
    getBaseDps: getBaseDps,
    getDps: getDps,
    getClickPower: getClickPower,
    isMissionCompleted: isMissionCompleted,
    getCurrentMission: getCurrentMission,
    createResetRunState: createResetRunState,
    calcOfflineProgress: calcOfflineProgress,
    calcOfflineReward: calcOfflineReward,
    calcNetherStars: calcNetherStars,
    canBuyAnyAbility: canBuyAnyAbility,
    canBuyAnyPickaxe: canBuyAnyPickaxe,
    canBuyAnyHelper: canBuyAnyHelper
  };
})();
