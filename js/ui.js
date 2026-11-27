window.HoriHori = window.HoriHori || {};

window.HoriHori.UI = (function () {
  var DATA = window.HoriHori.DATA;
  var Format = window.HoriHori.Format;
  var Sprites = window.HoriHori.Sprites;
  var Sound = window.HoriHori.Sound;
  var State = window.HoriHori.State;
  var Render = window.HoriHori.Render;
  var Engine = window.HoriHori.Engine;

  var activeTab = "abilities";
  var settingsOpen = false;
  var mapOpen = false;
  var clearModalOpen = false;
  var clearStats = null;
  var prestigeOpen = false;
  var selectedPrestigeSkillId = "star_glow";
  var prestigeTreeCentered = false;
  var portalTransTimer = null;
  var modalCloseGuardUntil = 0;
  var muryotaisuOpen = false;
  var bigBangModalOpen = false;
  var overflowShakeTimer = null;
  var confirmReset = false;
  var confirmResetTimer = null;

  var debugUnlocked = false;
  var debugPanelOpen = false;
  var versionTapCount = 0;
  var versionTapTimer = null;

  var tutorialToastText = "";
  var tutorialToastTimer = null;
  var biomeBannerText = "";
  var biomeBannerTimer = null;
  var treasureToastText = "";
  var treasureToastTimer = null;
  var selectedTreasureId = null;
  var zukanFilter = "all";
  var treasureModalId = null;
  var potionModalOpen = false;

  var offlineTapsLeft = 3;
  var offlineClaimedData = null;

  var els = {};
  var domCache = {
    abilities: null,
    pickaxe: null,
    helpers: null,
    zukan: null,
    worldSteps: null,
    worldMap: null,
    prestige: null,
    settings: null
  };
  var holdState = {
    delayTimer: null,
    intervalTimer: null,
    btn: null
  };

  function cacheElements() {
    els.app = document.getElementById("app");
    els.miningArea = document.getElementById("mining-area");
    els.canvas = document.getElementById("game-canvas");

    els.statCoinsBox = document.getElementById("stat-coins-box");
    els.iconCoin = document.getElementById("icon-coin");
    els.iconDepth = document.getElementById("icon-depth");
    els.iconPower = document.getElementById("icon-power");
    els.iconSound = document.getElementById("icon-sound");
    els.iconGear = document.getElementById("icon-gear");

    els.labelCoins = document.getElementById("label-coins");
    els.labelDepth = document.getElementById("label-depth");
    els.labelPower = document.getElementById("label-power");
    els.labelDps = document.getElementById("label-dps");

    els.valCoins = document.getElementById("val-coins");
    els.valDepth = document.getElementById("val-depth");
    els.valPower = document.getElementById("val-power");
    els.valDps = document.getElementById("val-dps");

    els.bigbangBadge = document.getElementById("bigbang-badge");
    els.crownBadge = document.getElementById("crown-badge");
    els.btnOpenPrestige = document.getElementById("btn-open-prestige");
    els.prestigeGuideBubble = document.getElementById("prestige-guide-bubble");
    els.btnToggleLang = document.getElementById("btn-toggle-lang");
    els.btnToggleSound = document.getElementById("btn-toggle-sound");
    els.btnOpenSettings = document.getElementById("btn-open-settings");

    els.debugPanel = document.getElementById("debug-panel");
    els.btnDebugClose = document.getElementById("btn-debug-close");
    els.btnDebugAutoTap = document.getElementById("btn-debug-autotap");
    els.debugSpeedBtns = document.querySelectorAll('[data-debug="speed"]');

    els.missionBarText = document.getElementById("mission-bar-text");
    els.overflowChip = document.getElementById("overflow-chip");
    els.btnOpenMap = document.getElementById("btn-open-map");
    els.biomeBadge = document.getElementById("biome-badge");
    els.goalText = document.getElementById("goal-text");
    els.goalBarFill = document.getElementById("goal-bar-fill");
    els.worldSteps = document.getElementById("world-steps");

    els.blockName = document.getElementById("block-name");
    els.hpBarFill = document.getElementById("hp-bar-fill");
    els.hpBarText = document.getElementById("hp-bar-text");

    els.feverBar = document.getElementById("fever-bar");
    els.feverBarText = document.getElementById("fever-bar-text");
    els.feverBarFill = document.getElementById("fever-bar-fill");
    els.overflowBanner = document.getElementById("overflow-banner");
    els.biomeBanner = document.getElementById("biome-banner");
    els.treasureToast = document.getElementById("treasure-toast");

    els.tutorialToast = document.getElementById("tutorial-toast");
    els.tapHint = document.getElementById("tap-hint");
    els.tapHintText = document.getElementById("tap-hint-text");

    els.tabGuideBubble = document.getElementById("tab-guide-bubble");

    els.introOverlay = document.getElementById("intro-overlay");
    els.introTitle = document.getElementById("intro-title");
    els.introDesc = document.getElementById("intro-desc");
    els.btnStartGame = document.getElementById("btn-start-game");

    els.settingsModal = document.getElementById("settings-modal");
    els.settingsModalTitle = document.getElementById("settings-modal-title");
    els.btnCloseSettings = document.getElementById("btn-close-settings");
    els.settingsModalBody = document.getElementById("settings-modal-body");

    els.offlineModal = document.getElementById("offline-modal");
    els.offlineModalTitle = document.getElementById("offline-modal-title");
    els.offlineMsg = document.getElementById("offline-msg");
    els.btnOfflineCart = document.getElementById("btn-offline-cart");
    els.iconOfflineCart = document.getElementById("icon-offline-cart");
    els.offlineTapGuide = document.getElementById("offline-tap-guide");
    els.offlineRewardBox = document.getElementById("offline-reward-box");
    els.offlineRewardAmount = document.getElementById("offline-reward-amount");
    els.offlineRewardBlocks = document.getElementById("offline-reward-blocks");
    els.btnOfflineDone = document.getElementById("btn-offline-done");

    els.worldMapModal = document.getElementById("world-map-modal");
    els.mapModalTitle = document.getElementById("map-modal-title");
    els.btnCloseMap = document.getElementById("btn-close-map");
    els.mapModalBody = document.getElementById("map-modal-body");

    els.clearModal = document.getElementById("clear-modal");
    els.clearModalTitle = document.getElementById("clear-modal-title");
    els.clearModalSub = document.getElementById("clear-modal-sub");
    els.clearStatCoinsLabel = document.getElementById("clear-stat-coins-label");
    els.clearStatCoinsVal = document.getElementById("clear-stat-coins-val");
    els.clearStatTreasuresLabel = document.getElementById("clear-stat-treasures-label");
    els.clearStatTreasuresVal = document.getElementById("clear-stat-treasures-val");
    els.btnClearContinue = document.getElementById("btn-clear-continue");

    els.prestigeScreen = document.getElementById("prestige-screen");
    els.prestigeScreenTitle = document.getElementById("prestige-screen-title");
    els.btnClosePrestige = document.getElementById("btn-close-prestige");
    els.pstatStarsLabel = document.getElementById("pstat-stars-label");
    els.pstatStarsVal = document.getElementById("pstat-stars-val");
    els.pstatPendingLabel = document.getElementById("pstat-pending-label");
    els.pstatPendingVal = document.getElementById("pstat-pending-val");
    els.pstatBonusLabel = document.getElementById("pstat-bonus-label");
    els.pstatBonusVal = document.getElementById("pstat-bonus-val");
    els.prestigeStepGuide = document.getElementById("prestige-step-guide");
    els.prestigeKeepNote = document.getElementById("prestige-keep-note");
    els.prestigeResetNote = document.getElementById("prestige-reset-note");
    els.btnDoPrestige = document.getElementById("btn-do-prestige");
    els.prestigeTreeViewport = document.getElementById("prestige-tree-viewport");
    els.prestigeTreeSvg = document.getElementById("prestige-tree-svg");
    els.prestigeTreeNodes = document.getElementById("prestige-tree-nodes");
    els.pdetailIcon = document.getElementById("pdetail-icon");
    els.pdetailName = document.getElementById("pdetail-name");
    els.pdetailLv = document.getElementById("pdetail-lv");
    els.pdetailDesc = document.getElementById("pdetail-desc");
    els.prestigeDetailBar = document.getElementById("prestige-detail-bar");
    els.btnBuyPskill = document.getElementById("btn-buy-pskill");
    els.btnBigbangPrestige = document.getElementById("btn-bigbang-prestige");
    els.btnDepartWorld = document.getElementById("btn-depart-world");
    els.portalTransition = document.getElementById("portal-transition");

    els.muryotaisuModal = document.getElementById("muryotaisu-modal");
    els.muryotaisuTitle = document.getElementById("muryotaisu-title");
    els.muryotaisuSub = document.getElementById("muryotaisu-sub");
    els.muryotaisuDesc = document.getElementById("muryotaisu-desc");
    els.btnMuryotaisuOk = document.getElementById("btn-muryotaisu-ok");

    els.bigbangModal = document.getElementById("bigbang-modal");
    els.bigbangTitle = document.getElementById("bigbang-title");
    els.bigbangSub = document.getElementById("bigbang-sub");
    els.bigbangDesc = document.getElementById("bigbang-desc");
    els.btnBigbangOk = document.getElementById("btn-bigbang-ok");

    els.treasureModal = document.getElementById("treasure-modal");
    els.treasureModalTitle = document.getElementById("treasure-modal-title");
    els.btnCloseTreasure = document.getElementById("btn-close-treasure");
    els.treasureModalIconBox = document.getElementById("treasure-modal-icon-box");
    els.treasureModalIcon = document.getElementById("treasure-modal-icon");
    els.treasureModalRarity = document.getElementById("treasure-modal-rarity");
    els.treasureModalBonus = document.getElementById("treasure-modal-bonus");
    els.treasureModalDesc = document.getElementById("treasure-modal-desc");
    els.treasureModalHint = document.getElementById("treasure-modal-hint");

    els.btnPotion = document.getElementById("btn-potion");
    els.potionModal = document.getElementById("potion-modal");
    els.potionModalTitle = document.getElementById("potion-modal-title");
    els.btnClosePotion = document.getElementById("btn-close-potion");
    els.potionAppleTitle = document.getElementById("potion-apple-title");
    els.potionAppleDesc = document.getElementById("potion-apple-desc");
    els.potionTntTitle = document.getElementById("potion-tnt-title");
    els.potionTntDesc = document.getElementById("potion-tnt-desc");
    els.potionOverchargeTitle = document.getElementById("potion-overcharge-title");
    els.potionOverchargeDesc = document.getElementById("potion-overcharge-desc");

    els.tabBtns = document.querySelectorAll(".tab-btn");
    els.tabBtnAbilities = document.getElementById("tab-btn-abilities");
    els.tabBtnPickaxe = document.getElementById("tab-btn-pickaxe");
    els.tabBtnHelpers = document.getElementById("tab-btn-helpers");
    els.tabBtnZukan = document.getElementById("tab-btn-zukan");
    els.btnToggleAutobuy = document.getElementById("btn-toggle-autobuy");

    els.tabContent = document.getElementById("tab-content");
    els.panelAbilities = document.getElementById("panel-abilities");
    els.panelPickaxe = document.getElementById("panel-pickaxe");
    els.panelHelpers = document.getElementById("panel-helpers");
    els.panelZukan = document.getElementById("panel-zukan");
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && (window.location.protocol === "http:" || window.location.protocol === "https:")) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }
  }

  function getTextPack(hiraganaMode) {
    return hiraganaMode ? DATA.UI_TEXT.hira : DATA.UI_TEXT.kanji;
  }

  function formatDuration(sec, hira) {
    var days = Math.floor(sec / 86400);
    if (days >= 1) {
      return days + (hira ? "にち" : "日");
    }
    var hours = Math.floor(sec / 3600);
    if (hours >= 1) {
      return hours + (hira ? "じかん" : "時間");
    }
    var mins = Math.max(1, Math.floor(sec / 60));
    return mins + (hira ? "ふん" : "分");
  }

  function getActiveTutorialGuide(s, t) {
    var mission = State.getCurrentMission(s);
    if (!mission || !s.introSeen) {
      return null;
    }
    if (mission.id === "m_break_1") {
      return { kind: "tap_block" };
    }
    if (mission.id === "m_power_1" && s.coins >= State.getAbilityCost("power", 0)) {
      return {
        kind: "buy_ability",
        tab: "abilities",
        targetId: "power",
        tabBubble: t.guideTabAbilities,
        innerGuide: t.guideBuyAbility
      };
    }
    if (mission.id === "m_stone_px" && s.coins >= DATA.PICKAXES[1].cost) {
      return {
        kind: "buy_pickaxe",
        tab: "pickaxe",
        targetLevel: 1,
        tabBubble: t.guideTabPickaxe,
        innerGuide: t.guideBuyStonePx
      };
    }
    if (mission.id === "m_villager_1" && s.coins >= State.getHelperCost("villager", 0)) {
      return {
        kind: "buy_helper",
        tab: "helpers",
        targetId: "villager",
        tabBubble: t.guideTabHelpers,
        innerGuide: t.guideBuyVillager
      };
    }
    return null;
  }

  function getAbilityStatusText(ab, lv, hira, s) {
    if (ab.id === "power") {
      return (hira ? "いりょく: " : "威力: ") + "+" + lv;
    }
    if (ab.id === "crit") {
      var critPct = Math.round(State.getCritChance(s) * 100);
      if (lv > 100) {
        var extraMult = Number(((lv - 100) * ab.overflowMultPerLevel).toFixed(1));
        return (hira ? "いま " : "現在 ") + critPct + "% (ばいりつ+" + extraMult + (hira ? "ばい)" : "倍)");
      }
      return (hira ? "いま " : "現在 ") + critPct + "%";
    }
    if (ab.id === "sell") {
      return (hira ? "いま " : "現在 ") + "+" + (lv * 15) + "%";
    }
    if (ab.id === "lucky") {
      var luckyPct = Math.round(State.getLuckyChance(s) * 100);
      if (lv > 100) {
        var luckyExtra = Number(((lv - 100) * ab.overflowMultPerLevel).toFixed(1));
        return (hira ? "いま " : "現在 ") + luckyPct + "% (ばいりつ+" + luckyExtra + (hira ? "ばい)" : "倍)");
      }
      return (hira ? "いま " : "現在 ") + luckyPct + "%";
    }
    if (ab.id === "combo") {
      return (hira ? "さいだい " : "最大 ") + "+" + Math.round(State.getComboMaxBonus(s) * 100) + "%";
    }
    if (ab.id === "feverDuration") {
      var durSec = Number((DATA.GOLDEN_APPLE_SEC + lv * ab.ratePerLevel).toFixed(1));
      return (hira ? "きほん " : "基本 ") + durSec + (hira ? "びょう" : "秒");
    }
    if (ab.id === "feverPower") {
      var gMult = Number((DATA.GOLDEN_APPLE_MULT + lv * ab.goldPerLevel).toFixed(2));
      var eMult = Number((DATA.ENCHANTED_APPLE_CLICK_MULT + lv * ab.enchPerLevel).toFixed(1));
      return (hira ? "きん×" : "金×") + gMult + " / エンチャ×" + eMult;
    }
    if (ab.id === "appleFreq") {
      var rng = State.getAppleIntervalRange(s);
      return (hira ? "いま " : "現在 ") + Number(rng.min.toFixed(1)) + "〜" + Number(rng.max.toFixed(1)) + (hira ? "びょう" : "秒");
    }
    if (ab.id === "tntPower") {
      return (hira ? "かんつう " : "貫通 ") + "+" + State.getTntPierceBonus(s) + (hira ? "こ" : "個");
    }
    if (ab.id === "tntFreq") {
      var tRng = State.getTntBlocksRange(s);
      return (hira ? "いま " : "現在 ") + tRng.min + "〜" + tRng.max + (hira ? "こ" : "個");
    }
    if (ab.id === "treasureRate") {
      var trPct = Number((State.getTreasureDropChance(s) * 100).toFixed(1));
      return (hira ? "いま " : "現在 ") + trPct + "%";
    }
    if (ab.id === "helperCheer") {
      return (hira ? "いま " : "現在 ") + "+" + (lv * 10) + "%";
    }
    if (ab.id === "synergy") {
      return (hira ? "いま " : "現在 ") + lv + "%";
    }
    if (ab.id === "critDamage") {
      return (hira ? "かいしん " : "会心 ") + "×" + State.getCritMultiplier(s);
    }
    if (ab.id === "hpReduce") {
      return (hira ? "いま " : "現在 ") + "-" + Math.round(State.getHpReduceRate(s) * 100) + "%";
    }
    if (ab.ratePerTreasure) {
      var tMult = State.getTabletTierMultiplier(ab.id, s);
      var tMultStr = tMult < 10000 ? String(Number(tMult.toFixed(2))) : Format.formatNumber(tMult, hira);
      return (hira ? "いま " : "現在 ") + "×" + tMultStr;
    }
    return "";
  }

  function getAbilityUnlockText(ab, hira) {
    if (ab.requiresHelper) {
      return hira ? "なかまを 1たい やとうと かいほう" : "仲間を1体雇うと解放";
    }
    if (ab.unlockDepth && ab.unlockTreasures) {
      return (hira ? "ふかさ " : "深さ ") + ab.unlockDepth + "m " + (hira ? "または おたから " : "または お宝 ") + ab.unlockTreasures + (hira ? "しゅで かいほう" : "種で解放");
    }
    if (ab.unlockDepth) {
      return (hira ? "ふかさ " : "深さ ") + ab.unlockDepth + (hira ? "m で かいほう" : "m で解放");
    }
    return "";
  }

  function createEl(tag, className) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    return el;
  }

  function ensureAbilitiesDom() {
    if (domCache.abilities) {
      return domCache.abilities;
    }
    var frag = document.createDocumentFragment();
    var guideEl = createEl("div", "tutorial-pointer-badge");
    guideEl.style.display = "none";
    guideEl.style.order = "-1";
    frag.appendChild(guideEl);

    var items = [];
    for (var i = 0; i < DATA.ABILITIES.length; i++) {
      var ab = DATA.ABILITIES[i];
      var card = createEl("div", "upgrade-card");
      var iconBox = createEl("div", "upgrade-icon-box");
      var img = document.createElement("img");
      img.alt = "";
      img.src = Sprites.getSpriteDataUrl(ab.spriteId, 2);
      iconBox.appendChild(img);

      var info = createEl("div", "upgrade-info");
      var titleRow = createEl("div", "upgrade-title-row");
      var nameEl = createEl("span", "upgrade-name");
      var lvEl = createEl("span", "upgrade-lv-badge");
      titleRow.appendChild(nameEl);
      titleRow.appendChild(lvEl);

      var subEl = createEl("div", "upgrade-sub");
      info.appendChild(titleRow);
      info.appendChild(subEl);

      var btn = createEl("button", "mc-buy-btn");
      btn.type = "button";
      btn.setAttribute("data-ability-id", ab.id);

      card.appendChild(iconBox);
      card.appendChild(info);
      card.appendChild(btn);
      frag.appendChild(card);

      items.push({
        def: ab,
        index: i,
        card: card,
        nameEl: nameEl,
        lvEl: lvEl,
        subEl: subEl,
        btn: btn
      });
    }

    els.panelAbilities.innerHTML = "";
    els.panelAbilities.appendChild(frag);
    domCache.abilities = { guideEl: guideEl, items: items };
    return domCache.abilities;
  }

  function updateAbilitiesTab(s, t, baseDps, guide) {
    var cache = ensureAbilitiesDom();
    var hira = s.settings.hiraganaMode;

    if (guide && guide.kind === "buy_ability") {
      cache.guideEl.textContent = guide.innerGuide;
      cache.guideEl.style.display = "";
    } else {
      cache.guideEl.style.display = "none";
    }

    var lockedItems = [];
    var i;
    for (i = 0; i < cache.items.length; i++) {
      var r = cache.items[i];
      var rLv = (s.abilities && s.abilities[r.def.id]) || 0;
      var rUnlocked = State.isAbilityUnlocked(s, r.def.id);
      if (!rUnlocked && rLv <= 0) {
        lockedItems.push({ row: r, cost: State.getAbilityCost(r.def.id, 0) });
      }
    }
    lockedItems.sort(function (a, b) {
      return a.cost - b.cost;
    });
    var lockedVisibility = {};
    for (i = 0; i < lockedItems.length; i++) {
      if (i < 2) {
        lockedVisibility[lockedItems[i].row.def.id] = "normal";
      } else if (i === 2) {
        lockedVisibility[lockedItems[i].row.def.id] = "silhouette";
      } else {
        lockedVisibility[lockedItems[i].row.def.id] = "hide";
      }
    }

    for (i = 0; i < cache.items.length; i++) {
      var row = cache.items[i];
      var ab = row.def;
      var lv = (s.abilities && s.abilities[ab.id]) || 0;
      var unlocked = State.isAbilityUnlocked(s, ab.id);
      var isMax = ab.maxLevel !== null && ab.maxLevel !== undefined && lv >= ab.maxLevel;
      var cost = State.getAbilityCost(ab.id, lv);
      var canBuy = unlocked && !isMax && s.coins >= cost;
      var isTutorialTarget = Boolean(guide && guide.kind === "buy_ability" && ab.id === guide.targetId && canBuy);

      row.card.style.order = unlocked ? String(row.index) : String(100 + row.index);
      row.card.classList.toggle("is-locked", !unlocked);
      row.card.classList.toggle("is-next", isTutorialTarget);

      if (!unlocked && lv <= 0) {
        var vis = lockedVisibility[ab.id] || "hide";
        if (vis === "hide") {
          row.card.style.display = "none";
          continue;
        }
        row.card.style.display = "";
        var isSil = vis === "silhouette";
        row.card.classList.toggle("is-silhouette", isSil);
        row.nameEl.textContent = "？？？";
        row.lvEl.textContent = "LOCK";
        row.subEl.textContent = isSil ? t.silhouetteLock : getAbilityUnlockText(ab, hira);
        row.subEl.classList.add("locked-text");
        row.btn.disabled = true;
        row.btn.textContent = "🔒";
        row.btn.classList.remove("owned-btn");
        row.btn.classList.remove("can-buy");
        row.btn.classList.remove("tutorial-highlight");
        continue;
      }

      row.card.style.display = "";
      row.card.classList.remove("is-silhouette");

      row.nameEl.textContent = hira ? ab.nameHira : ab.nameKanji;
      row.lvEl.textContent = "Lv." + lv;
      var desc = hira ? ab.descHira : ab.descKanji;
      var statusText = getAbilityStatusText(ab, lv, hira, s);
      row.subEl.textContent = desc + " / " + statusText;
      row.subEl.classList.remove("locked-text");

      if (isMax) {
        row.btn.disabled = true;
        row.btn.textContent = t.maxLabel;
        row.btn.classList.add("owned-btn");
        row.btn.classList.remove("can-buy");
        row.btn.classList.remove("tutorial-highlight");
      } else {
        row.btn.disabled = !canBuy;
        row.btn.textContent = Format.formatNumber(cost, hira);
        row.btn.classList.remove("owned-btn");
        row.btn.classList.toggle("can-buy", canBuy);
        row.btn.classList.toggle("tutorial-highlight", isTutorialTarget);
      }
    }
  }

  function ensurePickaxeDom() {
    if (domCache.pickaxe) {
      return domCache.pickaxe;
    }
    var frag = document.createDocumentFragment();
    var guideEl = createEl("div", "tutorial-pointer-badge");
    guideEl.style.display = "none";
    guideEl.style.order = "-1";
    frag.appendChild(guideEl);

    var items = [];
    for (var i = 0; i < DATA.PICKAXES.length; i++) {
      var px = DATA.PICKAXES[i];
      if (px.phase > 2) {
        continue;
      }
      var card = createEl("div", "upgrade-card");
      var iconBox = createEl("div", "upgrade-icon-box");
      var img = document.createElement("img");
      img.alt = "";
      img.src = Sprites.getSpriteDataUrl(px.spriteId, 2);
      iconBox.appendChild(img);

      var info = createEl("div", "upgrade-info");
      var nameEl = createEl("div", "upgrade-name");
      var subEl = createEl("div", "upgrade-sub");
      info.appendChild(nameEl);
      info.appendChild(subEl);

      var btn = createEl("button", "mc-buy-btn");
      btn.type = "button";
      btn.setAttribute("data-pickaxe-level", String(px.level));

      card.appendChild(iconBox);
      card.appendChild(info);
      card.appendChild(btn);
      frag.appendChild(card);

      items.push({
        def: px,
        card: card,
        nameEl: nameEl,
        subEl: subEl,
        btn: btn
      });
    }

    els.panelPickaxe.innerHTML = "";
    els.panelPickaxe.appendChild(frag);
    domCache.pickaxe = { guideEl: guideEl, items: items };
    return domCache.pickaxe;
  }

  function updatePickaxeTab(s, t, guide) {
    var cache = ensurePickaxeDom();
    var hira = s.settings.hiraganaMode;

    if (guide && guide.kind === "buy_pickaxe") {
      cache.guideEl.textContent = guide.innerGuide;
      cache.guideEl.style.display = "";
    } else {
      cache.guideEl.style.display = "none";
    }

    var lockedPickaxes = [];
    var i;
    for (i = 0; i < cache.items.length; i++) {
      var pRow = cache.items[i];
      var pDef = pRow.def;
      var pOwned = s.pickaxeLevel >= pDef.level;
      var pCanBuy = !pOwned && s.coins >= pDef.cost;
      if (!pOwned && !pCanBuy) {
        lockedPickaxes.push(pDef);
      }
    }
    var pickaxeVis = {};
    for (i = 0; i < lockedPickaxes.length; i++) {
      if (i < 2) {
        pickaxeVis[lockedPickaxes[i].level] = "normal";
      } else if (i === 2) {
        pickaxeVis[lockedPickaxes[i].level] = "silhouette";
      } else {
        pickaxeVis[lockedPickaxes[i].level] = "hide";
      }
    }

    for (i = 0; i < cache.items.length; i++) {
      var row = cache.items[i];
      var px = row.def;
      var isEquipped = s.pickaxeLevel === px.level;
      var isOwned = s.pickaxeLevel >= px.level;
      var isNext = px.level === s.pickaxeLevel + 1;
      var canBuy = !isOwned && s.coins >= px.cost;
      var isTutorialTarget = Boolean(guide && guide.kind === "buy_pickaxe" && px.level === guide.targetLevel && canBuy);

      // 現在装備中(0) → 未購入(1+lv) → 古い所持済み(100+lv) の順に並べる
      row.card.style.order = isEquipped ? "0" : (!isOwned ? String(1 + px.level) : String(100 + px.level));

      if (!isOwned && !canBuy) {
        var pVis = pickaxeVis[px.level] || "hide";
        if (pVis === "hide") {
          row.card.style.display = "none";
          continue;
        }
        row.card.style.display = "";
        if (pVis === "silhouette") {
          row.card.classList.add("is-silhouette");
          row.card.classList.remove("is-owned", "is-next");
          row.nameEl.textContent = "？？？";
          row.subEl.textContent = t.silhouetteLock;
          row.btn.disabled = true;
          row.btn.textContent = "🔒";
          row.btn.classList.remove("owned-btn", "can-buy", "tutorial-highlight");
          continue;
        }
      }

      row.card.style.display = "";
      row.card.classList.remove("is-silhouette");

      var multStr = px.multiplier === 2.5 ? "×2.5" : ("×" + Format.formatNumber(px.multiplier, hira));
      row.nameEl.textContent = hira ? px.nameHira : px.nameKanji;
      row.subEl.textContent = t.multLabel + ": " + multStr;

      row.card.classList.toggle("is-owned", isOwned);
      row.card.classList.toggle("is-next", !isOwned && (isNext || isTutorialTarget));

      if (isOwned) {
        row.btn.disabled = true;
        row.btn.textContent = isEquipped ? t.equippedNow : t.equipped;
        row.btn.classList.add("owned-btn");
        row.btn.classList.remove("can-buy");
        row.btn.classList.remove("tutorial-highlight");
      } else {
        row.btn.disabled = !canBuy;
        row.btn.textContent = Format.formatNumber(px.cost, hira);
        row.btn.classList.remove("owned-btn");
        row.btn.classList.toggle("can-buy", canBuy);
        row.btn.classList.toggle("tutorial-highlight", isTutorialTarget);
      }
    }
  }

  function ensureHelpersDom() {
    if (domCache.helpers) {
      return domCache.helpers;
    }
    var frag = document.createDocumentFragment();
    var guideEl = createEl("div", "tutorial-pointer-badge");
    guideEl.style.display = "none";
    frag.appendChild(guideEl);

    var items = [];
    for (var i = 0; i < DATA.HELPERS.length; i++) {
      var hd = DATA.HELPERS[i];
      var card = createEl("div", "upgrade-card");
      var iconBox = createEl("div", "upgrade-icon-box");
      var img = document.createElement("img");
      img.alt = "";
      img.src = Sprites.getSpriteDataUrl(hd.spriteId, 2);
      iconBox.appendChild(img);

      var info = createEl("div", "upgrade-info");
      var titleRow = createEl("div", "upgrade-title-row");
      var nameEl = createEl("span", "upgrade-name");
      var lvEl = createEl("span", "upgrade-lv-badge");
      titleRow.appendChild(nameEl);
      titleRow.appendChild(lvEl);

      var subEl = createEl("div", "upgrade-sub");
      var dpsText = document.createTextNode("");
      var milestoneEl = createEl("span", "milestone-badge");
      subEl.appendChild(dpsText);
      subEl.appendChild(milestoneEl);

      var synergyEl = createEl("div", "helper-synergy");

      info.appendChild(titleRow);
      info.appendChild(subEl);
      info.appendChild(synergyEl);

      var btn = createEl("button", "mc-buy-btn");
      btn.type = "button";
      btn.setAttribute("data-helper-id", hd.id);

      card.appendChild(iconBox);
      card.appendChild(info);
      card.appendChild(btn);
      frag.appendChild(card);

      items.push({
        def: hd,
        card: card,
        nameEl: nameEl,
        lvEl: lvEl,
        dpsText: dpsText,
        milestoneEl: milestoneEl,
        synergyEl: synergyEl,
        btn: btn
      });
    }

    els.panelHelpers.innerHTML = "";
    els.panelHelpers.appendChild(frag);
    domCache.helpers = { guideEl: guideEl, items: items };
    return domCache.helpers;
  }

  function updateHelpersTab(s, t, buffs, guide) {
    var cache = ensureHelpersDom();
    var hira = s.settings.hiraganaMode;

    if (guide && guide.kind === "buy_helper") {
      cache.guideEl.textContent = guide.innerGuide;
      cache.guideEl.style.display = "";
    } else {
      cache.guideEl.style.display = "none";
    }

    var boostLv = State.getPrestigeSkillLevel(s, "helper_boost");
    var boostFactor = DATA.HELPER_BOOST_MULTS[Math.min(DATA.HELPER_BOOST_MULTS.length - 1, boostLv)];

    var lockedHelpers = [];
    var i;
    for (i = 0; i < cache.items.length; i++) {
      var hRow = cache.items[i];
      var hDef = hRow.def;
      var hCount = (s.helpers && s.helpers[hDef.id]) || 0;
      var hCost = State.getHelperCost(hDef.id, hCount);
      var hCanBuy = s.coins >= hCost;
      if (hCount <= 0 && !hCanBuy) {
        lockedHelpers.push(hDef);
      }
    }
    var helperVis = {};
    for (i = 0; i < lockedHelpers.length; i++) {
      if (i < 2) {
        helperVis[lockedHelpers[i].id] = "normal";
      } else if (i === 2) {
        helperVis[lockedHelpers[i].id] = "silhouette";
      } else {
        helperVis[lockedHelpers[i].id] = "hide";
      }
    }

    for (i = 0; i < cache.items.length; i++) {
      var row = cache.items[i];
      var hd = row.def;
      var count = (s.helpers && s.helpers[hd.id]) || 0;
      var cost = State.getHelperCost(hd.id, count);
      var canBuy = s.coins >= cost;
      var isTutorialTarget = Boolean(guide && guide.kind === "buy_helper" && hd.id === guide.targetId && canBuy);

      if (count <= 0 && !canBuy) {
        var hVis = helperVis[hd.id] || "hide";
        if (hVis === "hide") {
          row.card.style.display = "none";
          continue;
        }
        row.card.style.display = "";
        if (hVis === "silhouette") {
          row.card.classList.add("is-silhouette");
          row.card.classList.remove("is-owned", "is-next");
          row.nameEl.textContent = "？？？";
          row.lvEl.textContent = "LOCK";
          row.dpsText.nodeValue = t.silhouetteLock;
          row.milestoneEl.textContent = "";
          row.synergyEl.style.display = "none";
          row.btn.disabled = true;
          row.btn.textContent = "🔒";
          row.btn.classList.remove("can-buy", "tutorial-highlight");
          continue;
        }
      }

      row.card.style.display = "";
      row.card.classList.remove("is-silhouette");

      var mult = State.getHelperMilestoneMultiplier(count, s);
      var nextRem = State.getHelperNextMilestone(count);
      var helperDps = count > 0 ? State.getHelperDps(hd.id, s, buffs) : hd.baseDps;

      var multStr = mult > 1 ? (" ×" + Format.formatNumber(mult, hira)) : "";
      var milestoneText = nextRem !== null
        ? (t.milestoneNextPrefix + nextRem + (hira ? "たいで " : "体で ") + boostFactor + (hira ? "ばい！" : "倍！"))
        : ("MAX ×" + Format.formatNumber(mult, hira));

      row.nameEl.textContent = hira ? hd.nameHira : hd.nameKanji;
      row.lvEl.textContent = count + t.helperCountSuffix + multStr;
      row.dpsText.nodeValue = t.helperDpsLabel + ": " + Format.formatNumber(helperDps, hira) + "/s ";
      row.milestoneEl.textContent = milestoneText;

      var syn = State.getHelperSynergyInfo ? State.getHelperSynergyInfo(hd.id, s) : null;
      if (!syn) {
        row.synergyEl.style.display = "none";
      } else {
        row.synergyEl.style.display = "";
        if (syn.active) {
          var synPct = Math.round(syn.bonusRate * 100);
          row.synergyEl.classList.add("active");
          row.synergyEl.textContent = t.synergyActive.replace("{pct}", Format.formatNumber(synPct, hira));
        } else {
          var partnerDef = State.getHelperDef(syn.partnerId);
          var partnerName = partnerDef ? (hira ? partnerDef.nameHira : partnerDef.nameKanji) : "";
          row.synergyEl.classList.remove("active");
          row.synergyEl.textContent = t.synergyLocked.replace("{partner}", partnerName);
        }
      }

      row.card.classList.toggle("is-owned", count > 0);
      row.card.classList.toggle("is-next", count === 0 && isTutorialTarget);

      row.btn.disabled = !canBuy;
      row.btn.textContent = Format.formatNumber(cost, hira);
      row.btn.classList.toggle("can-buy", canBuy);
      row.btn.classList.toggle("tutorial-highlight", isTutorialTarget);
    }
  }

  function ensureZukanDom() {
    if (domCache.zukan) {
      return domCache.zukan;
    }
    var frag = document.createDocumentFragment();
    var summaryEl = createEl("div", "zukan-summary");
    frag.appendChild(summaryEl);

    var msTargets = [10, 25, 50, 75, 100];
    var msWrap = createEl("div", "zukan-milestones");
    var milestones = [];
    for (var mIdx = 0; mIdx < msTargets.length; mIdx++) {
      var chip = createEl("span", "zukan-ms-chip");
      chip.textContent = msTargets[mIdx] + "しゅ";
      msWrap.appendChild(chip);
      milestones.push({ target: msTargets[mIdx], el: chip });
    }
    frag.appendChild(msWrap);

    var filterDefs = [
      { id: "all", className: "zukan-filter-btn active" },
      { id: "found", className: "zukan-filter-btn" },
      { id: "missing", className: "zukan-filter-btn" }
    ];
    var filterWrap = createEl("div", "zukan-filters");
    var filterBtns = [];
    for (var fIdx = 0; fIdx < filterDefs.length; fIdx++) {
      var fBtn = createEl("button", filterDefs[fIdx].className);
      fBtn.type = "button";
      fBtn.setAttribute("data-zukan-filter", filterDefs[fIdx].id);
      filterWrap.appendChild(fBtn);
      filterBtns.push({ id: filterDefs[fIdx].id, btn: fBtn });
    }
    frag.appendChild(filterWrap);

    var detailCard = createEl("div", "zukan-detail-card");
    var detailIconBox = createEl("div", "zukan-detail-icon");
    var detailImg = document.createElement("img");
    detailImg.alt = "";
    detailIconBox.appendChild(detailImg);

    var detailText = createEl("div", "zukan-detail-text");
    var detailName = createEl("div", "zukan-detail-name");
    var detailDesc = createEl("div", "zukan-detail-desc");
    detailText.appendChild(detailName);
    detailText.appendChild(detailDesc);

    var detailGuide = createEl("div", "zukan-detail-desc");
    detailCard.appendChild(detailIconBox);
    detailCard.appendChild(detailText);
    detailCard.appendChild(detailGuide);
    frag.appendChild(detailCard);

    var grid = createEl("div", "zukan-grid");
    var cells = [];
    for (var i = 0; i < DATA.TREASURES.length; i++) {
      var tr = DATA.TREASURES[i];
      var rarityCls = "rarity-" + (tr.rarity || "common");
      var cellBtn = createEl("button", "zukan-cell locked " + rarityCls);
      cellBtn.type = "button";
      cellBtn.setAttribute("data-treasure-id", tr.id);

      var cImg = document.createElement("img");
      cImg.alt = "";
      cImg.src = Sprites.getSpriteDataUrl(tr.spriteId, 2);

      var numSpan = createEl("span", "zukan-cell-num");
      numSpan.textContent = "#" + (i + 1);

      cellBtn.appendChild(cImg);
      cellBtn.appendChild(numSpan);
      grid.appendChild(cellBtn);
      cells.push({ def: tr, btn: cellBtn });
    }
    frag.appendChild(grid);

    var secretBox = createEl("div", "secret-memo-box");
    var secretHeader = createEl("div", "secret-memo-header");
    var secretTitleEl = createEl("div", "secret-memo-title");
    var secretMasterEl = createEl("span", "secret-master-badge hidden");
    secretHeader.appendChild(secretTitleEl);
    secretHeader.appendChild(secretMasterEl);
    secretBox.appendChild(secretHeader);

    var secretGrid = createEl("div", "secret-memo-grid");
    var secretRows = [];
    var secDefs = DATA.SECRETS || [];
    for (var sIdx = 0; sIdx < secDefs.length; sIdx++) {
      var sd = secDefs[sIdx];
      var sRow = createEl("div", "secret-memo-row");
      var sIcon = createEl("div", "secret-memo-icon");
      sIcon.textContent = sd.icon;
      var sText = createEl("div", "secret-memo-text");
      var sName = createEl("div", "secret-memo-name");
      var sDesc = createEl("div", "secret-memo-desc");
      sText.appendChild(sName);
      sText.appendChild(sDesc);
      sRow.appendChild(sIcon);
      sRow.appendChild(sText);
      secretGrid.appendChild(sRow);
      secretRows.push({ def: sd, row: sRow, iconEl: sIcon, nameEl: sName, descEl: sDesc });
    }
    secretBox.appendChild(secretGrid);
    frag.insertBefore(secretBox, frag.firstChild);

    els.panelZukan.innerHTML = "";
    els.panelZukan.appendChild(frag);
    domCache.zukan = {
      secretTitleEl: secretTitleEl,
      secretMasterEl: secretMasterEl,
      secretRows: secretRows,
      summaryEl: summaryEl,
      milestones: milestones,
      filterBtns: filterBtns,
      detailIconBox: detailIconBox,
      detailImg: detailImg,
      detailText: detailText,
      detailName: detailName,
      detailDesc: detailDesc,
      detailGuide: detailGuide,
      cells: cells
    };
    return domCache.zukan;
  }

  function updateZukanTab(s, t) {
    var cache = ensureZukanDom();
    var hira = s.settings.hiraganaMode;
    var foundList = Array.isArray(s.treasures) ? s.treasures : [];
    var count = foundList.length;
    var bonusPct = State.getTreasureBonusPercent(s);

    var foundSecrets = Array.isArray(s.secrets) ? s.secrets : [];
    var secTotal = cache.secretRows.length;
    var secCount = 0;
    for (var srIdx = 0; srIdx < secTotal; srIdx++) {
      var sItem = cache.secretRows[srIdx];
      var sFound = foundSecrets.indexOf(sItem.def.id) !== -1;
      if (sFound) {
        secCount += 1;
      }
      sItem.row.classList.toggle("found", sFound);
      sItem.iconEl.textContent = sFound ? sItem.def.icon : "❔";
      sItem.nameEl.textContent = sFound ? (hira ? sItem.def.nameHira : sItem.def.nameKanji) : t.secretLockedName;
      sItem.descEl.textContent = sFound
        ? (hira ? sItem.def.descHira : sItem.def.descKanji)
        : (hira ? sItem.def.hintHira : sItem.def.hintKanji);
    }
    cache.secretTitleEl.textContent = t.secretMemoTitle.replace("{found}", String(secCount)).replace("{total}", String(secTotal));
    cache.secretMasterEl.textContent = t.secretMasterBadge;
    cache.secretMasterEl.classList.toggle("hidden", secTotal === 0 || secCount < secTotal);

    cache.summaryEl.textContent = t.zukanSummary.replace("{count}", count).replace("{bonus}", bonusPct);

    for (var mIdx = 0; mIdx < cache.milestones.length; mIdx++) {
      var ms = cache.milestones[mIdx];
      ms.el.textContent = ms.target + (hira ? "しゅ" : "種");
      ms.el.classList.toggle("done", count >= ms.target);
    }

    for (var fIdx = 0; fIdx < cache.filterBtns.length; fIdx++) {
      var fb = cache.filterBtns[fIdx];
      fb.btn.textContent = fb.id === "all" ? t.zukanFilterAll : (fb.id === "found" ? t.zukanFilterFound : t.zukanFilterMissing);
      fb.btn.classList.toggle("active", zukanFilter === fb.id);
    }

    var sel = selectedTreasureId ? State.getTreasureDef(selectedTreasureId) : null;
    if (sel) {
      var isSelFound = foundList.indexOf(sel.id) !== -1;
      cache.detailIconBox.style.display = "";
      cache.detailText.style.display = "";
      cache.detailGuide.style.display = "none";
      cache.detailIconBox.classList.toggle("locked", !isSelFound);
      cache.detailImg.src = Sprites.getSpriteDataUrl(sel.spriteId, 2);
      cache.detailName.textContent = isSelFound ? (hira ? sel.nameHira : sel.nameKanji) : t.zukanUnknownName;
      cache.detailDesc.textContent = isSelFound
        ? (hira ? sel.descHira : sel.descKanji)
        : getTreasureHintText(sel, t, hira);
    } else {
      cache.detailIconBox.style.display = "none";
      cache.detailText.style.display = "none";
      cache.detailGuide.style.display = "";
      cache.detailGuide.textContent = t.zukanTapGuide;
    }

    for (var i = 0; i < cache.cells.length; i++) {
      var cell = cache.cells[i];
      var isFound = foundList.indexOf(cell.def.id) !== -1;
      var isSel = selectedTreasureId === cell.def.id;
      var visible = zukanFilter === "all" || (zukanFilter === "found" && isFound) || (zukanFilter === "missing" && !isFound);
      cell.btn.style.display = visible ? "" : "none";
      cell.btn.classList.toggle("found", isFound);
      cell.btn.classList.toggle("locked", !isFound);
      cell.btn.classList.toggle("selected", isSel);
    }
  }

  function ensureWorldStepsDom() {
    if (domCache.worldSteps) {
      return domCache.worldSteps;
    }
    var frag = document.createDocumentFragment();
    var dots = [];
    for (var i = 0; i < DATA.BIOMES.length; i++) {
      var dot = createEl("span", i === DATA.BIOMES.length - 1 ? "world-step-dot goal-end" : "world-step-dot");
      frag.appendChild(dot);
      dots.push({ biome: DATA.BIOMES[i], el: dot });
    }
    els.worldSteps.innerHTML = "";
    els.worldSteps.appendChild(frag);
    domCache.worldSteps = dots;
    return domCache.worldSteps;
  }

  function renderWorldSteps(s, currentBiome) {
    var dots = ensureWorldStepsDom();
    for (var i = 0; i < dots.length; i++) {
      var item = dots[i];
      var isCurrent = item.biome.id === currentBiome.id;
      var isDone = !isCurrent && s.depth >= item.biome.minDepth;
      item.el.classList.toggle("current", isCurrent);
      item.el.classList.toggle("done", isDone);
    }
  }

  function ensureWorldMapDom() {
    if (domCache.worldMap) {
      return domCache.worldMap;
    }
    var frag = document.createDocumentFragment();
    var rows = [];
    for (var i = 0; i < DATA.BIOMES.length; i++) {
      var row = createEl("div", "map-row");
      var left = createEl("div", "map-row-left");
      var nameEl = createEl("span", "map-row-name");
      var depthEl = createEl("span", "map-row-depth");
      left.appendChild(nameEl);
      left.appendChild(depthEl);
      var statusEl = createEl("span", "map-row-status");
      row.appendChild(left);
      row.appendChild(statusEl);
      frag.appendChild(row);
      rows.push({ biome: DATA.BIOMES[i], index: i, row: row, nameEl: nameEl, depthEl: depthEl, statusEl: statusEl });
    }
    els.mapModalBody.innerHTML = "";
    els.mapModalBody.appendChild(frag);
    domCache.worldMap = rows;
    return domCache.worldMap;
  }

  function renderWorldMapModal(s, t, currentBiome) {
    els.mapModalTitle.textContent = t.mapTitle;
    els.btnCloseMap.textContent = t.closeBtn;

    if (!mapOpen) {
      els.worldMapModal.classList.add("hidden");
      return;
    }

    var rows = ensureWorldMapDom();
    var hira = s.settings.hiraganaMode;
    for (var i = 0; i < rows.length; i++) {
      var item = rows[i];
      var b = item.biome;
      var isCur = b.id === currentBiome.id;
      var isReached = s.depth >= b.minDepth;
      item.row.classList.toggle("current", isCur);
      item.row.classList.toggle("reached", !isCur && isReached);
      item.nameEl.textContent = (item.index + 1) + ". " + (hira ? b.nameHira : b.nameKanji);
      item.depthEl.textContent = b.minDepth === 4000 ? ("👑 " + t.mapGoalLabel) : (Format.formatNumber(b.minDepth, hira) + "m 〜");
      item.statusEl.textContent = isCur ? t.mapCurrent : (isReached ? t.mapCleared : t.mapLocked);
    }
    els.worldMapModal.classList.remove("hidden");
  }

  function getTreasureHintText(tr, t, hira) {
    var b = State.getBiomeById(tr.biomeId);
    var bName = hira ? b.nameHira : b.nameKanji;
    if (tr.condition === "tnt") {
      return t.zukanHintTnt.replace("{biome}", bName);
    }
    if (tr.condition === "fever") {
      return t.zukanHintFever.replace("{biome}", bName);
    }
    if (tr.condition === "prestige") {
      return t.zukanHintPrestige.replace("{biome}", bName);
    }
    return t.zukanHintPrefix + bName + t.zukanHintSuffix;
  }

  function renderTreasureModal(s, t) {
    if (!treasureModalId) {
      els.treasureModal.classList.add("hidden");
      return;
    }
    var tr = State.getTreasureDef(treasureModalId);
    if (!tr) {
      els.treasureModal.classList.add("hidden");
      return;
    }
    var hira = s.settings.hiraganaMode;
    var foundList = Array.isArray(s.treasures) ? s.treasures : [];
    var isFound = foundList.indexOf(tr.id) !== -1;
    var rDef = (DATA.TREASURE_RARITIES && DATA.TREASURE_RARITIES[tr.rarity]) || { nameHira: "コモン", nameKanji: "コモン", bonus: 0.03, color: "#c5d1de" };

    els.treasureModalTitle.textContent = isFound ? (hira ? tr.nameHira : tr.nameKanji) : t.zukanUnknownName;
    els.btnCloseTreasure.textContent = t.closeBtn;
    els.treasureModalIconBox.classList.toggle("locked", !isFound);
    els.treasureModalIcon.src = Sprites.getSpriteDataUrl(tr.spriteId, 4);
    els.treasureModalRarity.textContent = hira ? rDef.nameHira : rDef.nameKanji;
    els.treasureModalRarity.style.color = rDef.color;
    els.treasureModalBonus.textContent = (hira ? "ぜんぶの ちから +" : "全ての力 +") + Math.round(rDef.bonus * 100) + "%";

    if (isFound) {
      els.treasureModalDesc.textContent = hira ? tr.descHira : tr.descKanji;
      els.treasureModalDesc.style.display = "";
    } else {
      els.treasureModalDesc.textContent = "";
      els.treasureModalDesc.style.display = "none";
    }
    els.treasureModalHint.textContent = getTreasureHintText(tr, t, hira);
    els.treasureModal.classList.remove("hidden");
  }

  function renderClearModal(s, t) {
    if (!clearModalOpen) {
      els.clearModal.classList.add("hidden");
      return;
    }
    var hira = s.settings.hiraganaMode;
    var stats = clearStats || { totalEarned: s.totalEarned, treasures: (s.treasures || []).length };
    els.clearModalTitle.textContent = t.clearTitle;
    els.clearModalSub.textContent = t.clearSub;
    els.clearStatCoinsLabel.textContent = t.clearStatCoins;
    els.clearStatCoinsVal.textContent = Format.formatNumber(stats.totalEarned, hira);
    els.clearStatTreasuresLabel.textContent = t.clearStatTreasures;
    els.clearStatTreasuresVal.textContent = stats.treasures + " / " + DATA.TREASURES.length;
    els.btnClearContinue.textContent = t.clearContinueBtn;
    els.clearModal.classList.remove("hidden");
  }

  function ensurePrestigeDom() {
    if (domCache.prestige) {
      return domCache.prestige;
    }
    var svgNs = "http://www.w3.org/2000/svg";
    var lines = [];
    var nodeFrag = document.createDocumentFragment();
    var nodes = [];

    if (els.prestigeTreeSvg) {
      els.prestigeTreeSvg.innerHTML = "";
    }
    for (var i = 0; i < DATA.PRESTIGE_SKILLS.length; i++) {
      var sk = DATA.PRESTIGE_SKILLS[i];
      if (els.prestigeTreeSvg && Array.isArray(sk.requires)) {
        for (var r = 0; r < sk.requires.length; r++) {
          var parentDef = State.getPrestigeSkillDef(sk.requires[r]);
          if (parentDef && typeof document.createElementNS === "function") {
            var lineEl = document.createElementNS(svgNs, "line");
            lineEl.setAttribute("x1", String(parentDef.x));
            lineEl.setAttribute("y1", String(parentDef.y));
            lineEl.setAttribute("x2", String(sk.x));
            lineEl.setAttribute("y2", String(sk.y));
            lineEl.setAttribute("class", "ptree-line");
            els.prestigeTreeSvg.appendChild(lineEl);
            lines.push({ el: lineEl, parentId: parentDef.id, childId: sk.id });
          }
        }
      }

      var nodeBtn = createEl("button", "ptree-node");
      nodeBtn.type = "button";
      nodeBtn.setAttribute("data-pskill-node", sk.id);
      nodeBtn.style.left = sk.x + "px";
      nodeBtn.style.top = sk.y + "px";

      var iconEl = createEl("span", "ptree-node-icon");
      iconEl.textContent = sk.icon || "🌟";
      var lvEl = createEl("span", "ptree-node-lv");
      nodeBtn.appendChild(iconEl);
      nodeBtn.appendChild(lvEl);
      nodeFrag.appendChild(nodeBtn);
      nodes.push({ def: sk, btn: nodeBtn, iconEl: iconEl, lvEl: lvEl });
    }

    if (els.prestigeTreeNodes) {
      els.prestigeTreeNodes.innerHTML = "";
      els.prestigeTreeNodes.appendChild(nodeFrag);
    }

    domCache.prestige = { lines: lines, nodes: nodes };
    return domCache.prestige;
  }

  function renderPrestigeScreen(s, t) {
    if (!els.prestigeScreen) {
      return;
    }
    if (!prestigeOpen) {
      els.prestigeScreen.classList.add("hidden");
      return;
    }

    var cache = ensurePrestigeDom();
    var hira = s.settings.hiraganaMode;
    var gained = State.calcPendingNetherStars(s);
    var curStars = (s.prestige && s.prestige.netherStars) || 0;
    var mult = State.getPrestigeMultiplier(s);

    els.prestigeScreenTitle.textContent = t.prestigeTitle;
    els.btnClosePrestige.textContent = t.prestigeBackBtn;
    els.pstatStarsLabel.textContent = t.prestigeCurStars;
    els.pstatStarsVal.textContent = "🌟 " + Format.formatNumber(curStars, hira);
    els.pstatPendingLabel.textContent = t.prestigeGainLabel;
    els.pstatPendingVal.textContent = "+" + Format.formatNumber(gained, hira);
    els.pstatBonusLabel.textContent = t.prestigeTotalBonus;
    els.pstatBonusVal.textContent = "×" + Format.formatNumber(mult, hira);
    els.prestigeKeepNote.textContent = "✓ " + t.prestigeKeepTitle + ": " + t.prestigeKeepItems;
    els.prestigeResetNote.textContent = "↺ " + t.prestigeResetTitle + ": " + t.prestigeResetItems;

    var showStepGuide = !s.prestigeTutorialDone || gained > 0;
    els.prestigeStepGuide.textContent = t.prestigeStepGuide;
    els.prestigeStepGuide.classList.toggle("hidden", !showStepGuide);

    els.btnDoPrestige.textContent = t.prestigeClaimBtn + " (+" + Format.formatNumber(gained, hira) + ")";
    els.btnDoPrestige.classList.toggle("hidden", gained <= 0);
    els.btnDoPrestige.disabled = gained <= 0;
    if (els.btnBigbangPrestige) {
      els.btnBigbangPrestige.classList.add("hidden");
    }
    els.btnDepartWorld.textContent = t.prestigeDepartBtn;

    for (var lIdx = 0; lIdx < cache.lines.length; lIdx++) {
      var ln = cache.lines[lIdx];
      var parentOwned = State.getPrestigeSkillLevel(s, ln.parentId) > 0;
      var childOwned = State.getPrestigeSkillLevel(s, ln.childId) > 0;
      var childUnlocked = State.isPrestigeSkillUnlocked(s, ln.childId);
      ln.el.classList.toggle("owned", parentOwned && childOwned);
      ln.el.classList.toggle("unlocked", !(parentOwned && childOwned) && childUnlocked);
    }

    for (var nIdx = 0; nIdx < cache.nodes.length; nIdx++) {
      var node = cache.nodes[nIdx];
      var sk = node.def;
      var lv = State.getPrestigeSkillLevel(s, sk.id);
      var unlocked = State.isPrestigeSkillUnlocked(s, sk.id);
      var isMax = sk.maxLevel !== null && sk.maxLevel !== undefined && lv >= sk.maxLevel;
      var cost = State.getPrestigeSkillCost(sk.id, lv);
      var canBuy = unlocked && !isMax && curStars >= cost;

      node.btn.classList.toggle("is-hidden-locked", !unlocked && lv <= 0);
      node.btn.classList.toggle("is-unlocked", unlocked && lv === 0);
      node.btn.classList.toggle("can-buy", canBuy);
      node.btn.classList.toggle("is-owned", lv > 0 && !isMax);
      node.btn.classList.toggle("is-max", isMax);
      node.btn.classList.toggle("is-selected", sk.id === selectedPrestigeSkillId);

      node.iconEl.textContent = unlocked || lv > 0 ? (sk.icon || "🌟") : "🔒";
      node.lvEl.textContent = isMax ? "MAX" : (lv > 0 ? ("Lv" + lv) : (unlocked ? Format.formatNumber(cost, hira) : ""));
    }

    var selDef = State.getPrestigeSkillDef(selectedPrestigeSkillId) || DATA.PRESTIGE_SKILLS[0];
    if (selDef) {
      var selLv = State.getPrestigeSkillLevel(s, selDef.id);
      var selUnlocked = State.isPrestigeSkillUnlocked(s, selDef.id);
      var selIsMax = selDef.maxLevel !== null && selDef.maxLevel !== undefined && selLv >= selDef.maxLevel;
      var selCost = State.getPrestigeSkillCost(selDef.id, selLv);
      var selCanBuy = selUnlocked && !selIsMax && curStars >= selCost;

      els.pdetailIcon.textContent = selUnlocked || selLv > 0 ? (selDef.icon || "🌟") : "🔒";
      els.pdetailName.textContent = hira ? selDef.nameHira : selDef.nameKanji;
      els.pdetailLv.textContent = selDef.maxLevel ? ("Lv." + selLv + "/" + selDef.maxLevel) : ("Lv." + selLv);
      if (!selUnlocked) {
        els.pdetailDesc.textContent = (selDef.requiresClear && !s.gameCleared) ? t.voidStoneLock : t.prestigeReqLocked;
      } else {
        els.pdetailDesc.textContent = hira ? selDef.descHira : selDef.descKanji;
      }

      els.btnBuyPskill.setAttribute("data-pskill-id", selDef.id);
      if (selIsMax) {
        els.btnBuyPskill.disabled = true;
        els.btnBuyPskill.textContent = t.maxLabel;
        els.btnBuyPskill.classList.add("owned-btn");
        els.btnBuyPskill.classList.remove("can-buy");
      } else if (!selUnlocked) {
        els.btnBuyPskill.disabled = true;
        els.btnBuyPskill.textContent = "🔒";
        els.btnBuyPskill.classList.remove("owned-btn", "can-buy");
      } else {
        els.btnBuyPskill.disabled = !selCanBuy;
        els.btnBuyPskill.textContent = "🌟 " + Format.formatNumber(selCost, hira);
        els.btnBuyPskill.classList.remove("owned-btn");
        els.btnBuyPskill.classList.toggle("can-buy", selCanBuy);
      }
    }

    els.prestigeScreen.classList.remove("hidden");
    if (!prestigeTreeCentered && els.prestigeTreeViewport) {
      prestigeTreeCentered = true;
      var vpW = els.prestigeTreeViewport.clientWidth || 375;
      var vpH = els.prestigeTreeViewport.clientHeight || 360;
      els.prestigeTreeViewport.scrollLeft = Math.max(0, 380 - vpW / 2);
      els.prestigeTreeViewport.scrollTop = Math.max(0, 380 - vpH / 2);
    }
  }

  function renderMuryotaisuModal(t) {
    if (!muryotaisuOpen) {
      els.muryotaisuModal.classList.add("hidden");
      return;
    }
    els.muryotaisuTitle.textContent = t.muryotaisuTitle;
    els.muryotaisuSub.textContent = t.muryotaisuSub;
    els.muryotaisuDesc.textContent = t.muryotaisuDesc;
    els.btnMuryotaisuOk.textContent = t.muryotaisuBtn;
    els.muryotaisuModal.classList.remove("hidden");
  }

  function renderBigBangModal(t, s) {
    if (!els.bigbangModal) {
      return;
    }
    var bbSeq = Engine.getBigBangSequence ? Engine.getBigBangSequence() : null;
    if (bbSeq && bbSeq.active && bbSeq.modalReady) {
      bigBangModalOpen = true;
    }
    if (!bigBangModalOpen) {
      els.bigbangModal.classList.add("hidden");
      return;
    }
    var curCount = s ? Math.max(Math.floor(State.safeNum(s.bigBangCount, 0)), Math.floor(State.safeNum(s.prestige && s.prestige.bigBangCount, 0))) : 0;
    var nextMult = Math.pow(DATA.BIG_BANG_COIN_MULT_BASE || 10, curCount + 1);
    var hira = Boolean(s && s.settings && s.settings.hiraganaMode);
    els.bigbangTitle.textContent = t.bigBangTitle;
    els.bigbangSub.textContent = t.bigBangSub;
    els.bigbangDesc.textContent = t.bigBangDesc.replace("{mult}", Format.formatNumber(nextMult, hira));
    if (els.btnBigbangOk) {
      els.btnBigbangOk.textContent = t.bigBangRestartBtn;
    }
    els.bigbangModal.classList.remove("hidden");
  }

  function makeSettingRow(btnClass, actionKey) {
    var row = createEl("div", "setting-row");
    var titleEl = createEl("span", "setting-title");
    var btn = createEl("button", btnClass);
    btn.type = "button";
    btn.setAttribute("data-setting", actionKey);
    row.appendChild(titleEl);
    row.appendChild(btn);
    return { row: row, titleEl: titleEl, btn: btn };
  }

  function ensureSettingsDom() {
    if (domCache.settings) {
      return domCache.settings;
    }
    var frag = document.createDocumentFragment();
    var soundRow = makeSettingRow("mc-action-btn", "sound");
    var langRow = makeSettingRow("mc-action-btn", "lang");
    var resetRow = makeSettingRow("mc-action-btn danger", "reset");

    var versionRow = createEl("div", "setting-version-row");
    var versionBtn = createEl("button", "version-tap-btn");
    versionBtn.type = "button";
    versionBtn.setAttribute("data-setting", "version");
    versionBtn.textContent = "v1.0";
    versionRow.appendChild(versionBtn);

    frag.appendChild(soundRow.row);
    frag.appendChild(langRow.row);
    frag.appendChild(resetRow.row);
    frag.appendChild(versionRow);

    els.settingsModalBody.innerHTML = "";
    els.settingsModalBody.appendChild(frag);

    domCache.settings = {
      soundRow: soundRow,
      langRow: langRow,
      resetRow: resetRow,
      versionBtn: versionBtn
    };
    return domCache.settings;
  }

  function renderSettingsModal(s, t) {
    els.settingsModalTitle.textContent = t.settingsTitle;
    els.btnCloseSettings.textContent = t.closeBtn;

    if (!settingsOpen) {
      els.settingsModal.classList.add("hidden");
      return;
    }

    var cache = ensureSettingsDom();
    cache.soundRow.titleEl.textContent = t.soundLabel;
    cache.soundRow.btn.textContent = s.settings.sound ? t.soundOn : t.soundOff;
    cache.langRow.titleEl.textContent = t.langLabel;
    cache.langRow.btn.textContent = t.langValue;
    cache.resetRow.titleEl.textContent = t.resetLabel;
    cache.resetRow.btn.textContent = confirmReset ? t.resetConfirmBtn : t.resetBtn;

    els.settingsModal.classList.remove("hidden");
  }

  function renderDebugPanel() {
    els.debugPanel.classList.toggle("hidden", !debugPanelOpen);
    if (!debugPanelOpen) {
      return;
    }
    var dbg = Engine.getDebugState();
    els.btnDebugAutoTap.textContent = "自動連打: " + (dbg.autoTap ? "ON" : "OFF");
    els.btnDebugAutoTap.classList.toggle("active", dbg.autoTap);

    for (var i = 0; i < els.debugSpeedBtns.length; i++) {
      var sBtn = els.debugSpeedBtns[i];
      var sp = parseInt(sBtn.getAttribute("data-speed"), 10);
      sBtn.classList.toggle("active", sp === dbg.speedMult);
    }
  }

  function renderOfflineModal(s, t) {
    var pending = Engine.getPendingOfflineReward();
    var hira = s.settings.hiraganaMode;

    if (!s.introSeen || (!pending && !offlineClaimedData)) {
      els.offlineModal.classList.add("hidden");
      return;
    }

    els.offlineModal.classList.remove("hidden");
    els.offlineModalTitle.textContent = t.offlineTitle;
    els.iconOfflineCart.src = Sprites.getSpriteDataUrl("helper_minecart", 4);

    if (offlineClaimedData) {
      els.offlineMsg.textContent = t.offlineOpenedMsg;
      els.btnOfflineCart.classList.add("hidden");
      els.offlineTapGuide.classList.add("hidden");
      els.offlineRewardBox.classList.remove("hidden");
      els.offlineRewardAmount.textContent = "+" + Format.formatNumber(offlineClaimedData.coins, hira) + " " + t.coins;
      els.offlineRewardBlocks.textContent = Format.formatNumber(offlineClaimedData.blocks, hira) + (hira ? "ブロック ほったよ！" : "ブロック掘ったよ！");
      els.btnOfflineDone.textContent = t.offlineCollectBtn;
    } else {
      var durStr = formatDuration(pending.elapsedSec, hira);
      els.offlineMsg.textContent = durStr + t.offlineMsgSuffix;
      els.btnOfflineCart.classList.remove("hidden");
      els.offlineTapGuide.classList.remove("hidden");
      els.offlineTapGuide.textContent = t.offlineTapGuidePrefix + offlineTapsLeft + t.offlineTapGuideSuffix;
      els.offlineRewardBox.classList.add("hidden");
    }
  }

  function showTutorialToast(msg, durationMs) {
    tutorialToastText = msg;
    if (tutorialToastTimer) {
      clearTimeout(tutorialToastTimer);
    }
    tutorialToastTimer = setTimeout(function () {
      tutorialToastTimer = null;
      tutorialToastText = "";
      updateUI();
    }, durationMs || 3000);
  }

  function processEngineEvents(t, hira) {
    var events = Engine.consumeEvents();
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (ev.type === "new_biome") {
        var bName = hira ? ev.payload.nameHira : ev.payload.nameKanji;
        biomeBannerText = t.newBiomeBanner.replace("{name}", bName);
        if (biomeBannerTimer) {
          clearTimeout(biomeBannerTimer);
        }
        biomeBannerTimer = setTimeout(function () {
          biomeBannerTimer = null;
          biomeBannerText = "";
          updateUI();
        }, 3200);
      } else if (ev.type === "treasure_found") {
        var trName = hira ? ev.payload.nameHira : ev.payload.nameKanji;
        var rDef = DATA.TREASURE_RARITIES && DATA.TREASURE_RARITIES[ev.payload.rarity];
        var trBonusPct = rDef ? Math.round(rDef.bonus * 100) : 10;
        treasureToastText = t.treasureToast.replace("{name}", trName).replace("{bonus}", String(trBonusPct));
        if (treasureToastTimer) {
          clearTimeout(treasureToastTimer);
        }
        treasureToastTimer = setTimeout(function () {
          treasureToastTimer = null;
          treasureToastText = "";
          updateUI();
        }, 3600);
      } else if (ev.type === "mission_cleared") {
        var m = ev.payload;
        var customMsg = hira ? m.clearMsgHira : m.clearMsgKanji;
        var rewardStr = Format.formatNumber(m.reward, hira);
        var toastMsg = customMsg
          ? (customMsg + (m.reward > 0 ? " (+" + rewardStr + ")" : ""))
          : t.missionClearToast.replace("{reward}", rewardStr);
        showTutorialToast(toastMsg, 3200);
      } else if (ev.type === "prestige_unlocked") {
        showTutorialToast(t.prestigeUnlockedToast, 4000);
      } else if (ev.type === "sealed_bedrock_reached") {
        showTutorialToast(t.sealedBedrockReachedToast, 4200);
      } else if (ev.type === "sealed_bedrock_hit") {
        showTutorialToast(t.sealedBedrockHitToast, 3200);
      } else if (ev.type === "game_cleared") {
        clearStats = ev.payload;
        clearModalOpen = true;
      } else if (ev.type === "muryotaisu_reached") {
        muryotaisuOpen = true;
      } else if (ev.type === "big_bang_start") {
        prestigeOpen = false;
        bigBangModalOpen = false;
      } else if (ev.type === "big_bang_modal" || ev.type === "big_bang_reached") {
        bigBangModalOpen = true;
      } else if (ev.type === "big_bang_restarted") {
        bigBangModalOpen = false;
        prestigeOpen = false;
        muryotaisuOpen = false;
        clearModalOpen = false;
        mapOpen = false;
      } else if (ev.type === "overflow_explode") {
        if (els.app) {
          els.app.classList.remove("overflow-shake");
          void els.app.offsetWidth;
          els.app.classList.add("overflow-shake");
          if (overflowShakeTimer) {
            clearTimeout(overflowShakeTimer);
          }
          overflowShakeTimer = setTimeout(function () {
            overflowShakeTimer = null;
            if (els.app) {
              els.app.classList.remove("overflow-shake");
            }
          }, 500);
        }
      } else if (ev.type === "secret_blue_torch_dark") {
        showTutorialToast(t.toastBlueTorchDark, 3200);
      } else if (ev.type === "secret_blue_torch") {
        showTutorialToast(t.toastBlueTorchOn, 3600);
      } else if (ev.type === "secret_coin_rain") {
        showTutorialToast(t.toastCoinRain.replace("{coins}", Format.formatNumber((ev.payload && ev.payload.coins) || 0, hira)), 3600);
      } else if (ev.type === "secret_lucky_777") {
        showTutorialToast(t.toastLucky777.replace("{coins}", Format.formatNumber((ev.payload && ev.payload.coins) || 0, hira)), 4000);
      } else if (ev.type === "secret_shooting_star") {
        showTutorialToast(t.toastShootingStar, 4200);
      } else if (ev.type === "secret_mimic_chest") {
        showTutorialToast(t.toastMimicOpen.replace("{coins}", Format.formatNumber((ev.payload && ev.payload.coins) || 0, hira)), 3600);
      } else if (ev.type === "secret_rainbow_creeper") {
        var rStars = (ev.payload && ev.payload.stars) || 1;
        var rCoins = (ev.payload && ev.payload.coins) || 0;
        showTutorialToast(
          t.toastRainbowCreeper.replace("{stars}", Format.formatNumber(rStars, hira)).replace("{coins}", Format.formatNumber(rCoins, hira)),
          4200
        );
      }
    }
  }

  function updateFeverUI(buffs, t, s) {
    var secRt = Engine.getSecretsRuntime ? Engine.getSecretsRuntime() : {};
    var hasBlue = (secRt.blueTorchRemain || 0) > 0;
    var hasGold = buffs.goldenRemain > 0;
    var hasEnch = buffs.enchantedRemain > 0;
    var hasOver = buffs.overchargeRemain > 0;

    els.miningArea.classList.toggle("fever-gold", hasGold && !hasEnch);
    els.miningArea.classList.toggle("fever-rainbow", hasEnch);

    if (!hasGold && !hasEnch && !hasOver && !hasBlue) {
      els.feverBar.classList.add("hidden");
      return;
    }

    els.feverBar.classList.remove("hidden");
    els.feverBar.classList.toggle("rainbow", hasEnch);

    var fever = State.getFeverStats(s);
    var gSecStr = buffs.goldenRemain.toFixed(1);
    var eSecStr = buffs.enchantedRemain.toFixed(1);
    var oSecStr = buffs.overchargeRemain.toFixed(1);
    var hira = s.settings.hiraganaMode;
    var formatMult = function (val) {
      return val < 10000 ? String(Number(val.toFixed(2))) : Format.formatNumber(val, hira);
    };
    var effectiveGoldMult = Math.pow(fever.goldMult, Math.max(1, buffs.goldenStacks || 1));

    var labelText = "";
    var fillPct = 0;
    if (hasGold && hasEnch) {
      var totalMult = formatMult(effectiveGoldMult * fever.enchMult);
      labelText = "ミラクル ×" + totalMult + "！（×" + formatMult(effectiveGoldMult) + ":" + gSecStr + "s / ×" + formatMult(fever.enchMult) + ":" + eSecStr + "s）";
      fillPct = (buffs.enchantedRemain / fever.enchSec) * 100;
    } else if (hasEnch) {
      labelText = (hira ? "ちょうフィーバー ×" : "超フィーバー ×") + formatMult(fever.enchMult) + (hira ? "（のこり " + eSecStr + "びょう）" : "（残り " + eSecStr + "秒）");
      fillPct = (buffs.enchantedRemain / fever.enchSec) * 100;
    } else if (hasGold) {
      var prefix = (buffs.goldenStacks >= 2) ? "Wフィーバー ×" : "フィーバー ×";
      labelText = prefix + formatMult(effectiveGoldMult) + (hira ? "（のこり " + gSecStr + "びょう）" : "（残り " + gSecStr + "秒）");
      fillPct = (buffs.goldenRemain / fever.goldSec) * 100;
    }

    if (hasOver) {
      var overStr = t.overchargeLabel.replace("{sec}", oSecStr);
      if (labelText) {
        labelText += " / ⚡×3:" + oSecStr + "s";
      } else {
        labelText = overStr;
        fillPct = (buffs.overchargeRemain / (DATA.POTION_OVERCHARGE_SEC || 10)) * 100;
      }
    }

    if (hasBlue) {
      var bSecStr = secRt.blueTorchRemain.toFixed(1);
      var blueStr = t.blueTorchLabel.replace("{sec}", bSecStr);
      if (labelText) {
        labelText += " / 🕯️おたから×2:" + bSecStr + "s";
      } else {
        labelText = blueStr;
        fillPct = (secRt.blueTorchRemain / (DATA.BLUE_TORCH_SEC || 15)) * 100;
      }
    }

    var safeFill = Number.isFinite(fillPct) ? Math.max(0, Math.min(100, fillPct)) : 0;
    els.feverBarText.textContent = labelText;
    els.feverBarFill.style.width = safeFill.toFixed(1) + "%";
  }

  function updatePotionUI(s, t) {
    var potion = Engine.getPotionState ? Engine.getPotionState() : { gauge: 0, ready: false };
    var pct = Math.max(0, Math.min(100, potion.gauge));
    if (els.btnPotion) {
      els.btnPotion.style.setProperty("--potion-pct", pct.toFixed(1));
      els.btnPotion.classList.toggle("ready", potion.ready);
      els.btnPotion.classList.toggle("hidden", !s.introSeen);
    }
    if (!potion.ready) {
      potionModalOpen = false;
    }
    if (!els.potionModal) {
      return;
    }
    els.potionModal.classList.toggle("hidden", !potionModalOpen);
    if (potionModalOpen) {
      els.potionModalTitle.textContent = t.potionTitle;
      els.btnClosePotion.textContent = t.closeBtn;
      els.potionAppleTitle.textContent = t.potionAppleTitle;
      els.potionAppleDesc.textContent = t.potionAppleDesc;
      els.potionTntTitle.textContent = t.potionTntTitle;
      els.potionTntDesc.textContent = t.potionTntDesc;
      els.potionOverchargeTitle.textContent = t.potionOverchargeTitle;
      els.potionOverchargeDesc.textContent = t.potionOverchargeDesc;
    }
  }

  function updateTutorialAndMissionUI(s, t, guide, eventName) {
    els.introTitle.textContent = t.title;
    els.introDesc.textContent = t.introDesc;
    els.btnStartGame.textContent = t.startBtn;

    if (!s.introSeen) {
      els.introOverlay.classList.remove("hidden");
    } else {
      els.introOverlay.classList.add("hidden");
    }

    if (eventName === "game_reset") {
      offlineTapsLeft = 3;
      offlineClaimedData = null;
      selectedTreasureId = null;
      potionModalOpen = false;
      clearModalOpen = false;
      clearStats = null;
      prestigeOpen = false;
      muryotaisuOpen = false;
      bigBangModalOpen = false;
      mapOpen = false;
      biomeBannerText = "";
      treasureToastText = "";
      tutorialToastText = "";
      if (tutorialToastTimer) {
        clearTimeout(tutorialToastTimer);
        tutorialToastTimer = null;
      }
    }

    var hira = s.settings.hiraganaMode;
    var curMission = State.getCurrentMission(s);
    if (curMission) {
      var mText = hira ? curMission.textHira : curMission.textKanji;
      els.missionBarText.textContent = t.missionPrefix + mText;
    } else {
      els.missionBarText.textContent = t.missionInfinite;
    }

    els.tapHintText.textContent = t.tapHint;
    if (guide && guide.kind === "tap_block") {
      els.tapHint.classList.remove("hidden");
    } else {
      els.tapHint.classList.add("hidden");
    }

    if (guide && guide.tab && activeTab !== guide.tab) {
      els.tabGuideBubble.textContent = guide.tabBubble;
      els.tabGuideBubble.classList.remove("hidden");
    } else {
      els.tabGuideBubble.classList.add("hidden");
    }

    if (tutorialToastText) {
      els.tutorialToast.textContent = tutorialToastText;
      els.tutorialToast.classList.remove("hidden");
    } else {
      els.tutorialToast.classList.add("hidden");
    }
  }

  function updateTabBadges(s, guide) {
    var showAbilities = activeTab !== "abilities" && State.canBuyAnyAbility(s);
    var showPickaxe = activeTab !== "pickaxe" && State.canBuyAnyPickaxe(s);
    var showHelpers = activeTab !== "helpers" && State.canBuyAnyHelper(s);
    var showZukan = activeTab !== "zukan" && Boolean(s.hasUnreadTreasure);

    els.tabBtnAbilities.classList.toggle("has-badge", showAbilities);
    els.tabBtnPickaxe.classList.toggle("has-badge", showPickaxe);
    els.tabBtnHelpers.classList.toggle("has-badge", showHelpers);
    els.tabBtnZukan.classList.toggle("has-badge", showZukan);

    var pulseTab = (guide && guide.tab && activeTab !== guide.tab) ? guide.tab : null;
    els.tabBtnAbilities.classList.toggle("tab-tutorial-pulse", pulseTab === "abilities");
    els.tabBtnPickaxe.classList.toggle("tab-tutorial-pulse", pulseTab === "pickaxe");
    els.tabBtnHelpers.classList.toggle("tab-tutorial-pulse", pulseTab === "helpers");
  }

  function updateUI(eventName) {
    var s = State.get();
    var hira = s.settings.hiraganaMode;
    var t = getTextPack(hira);
    var buffs = Engine.getActiveBuffs();
    var tnt = Engine.getTntState();
    var baseDps = State.getBaseDps(s);
    var totalDps = State.getDps(s, buffs);

    processEngineEvents(t, hira);

    var guide = getActiveTutorialGuide(s, t);

    // 静的アイコン更新
    els.iconCoin.src = Sprites.getSpriteDataUrl("coin", 2);
    els.iconDepth.src = Sprites.getSpriteDataUrl("depth", 2);
    els.iconPower.src = Sprites.getSpriteDataUrl("pickaxe_" + s.pickaxeLevel, 2);
    els.iconSound.src = Sprites.getSpriteDataUrl(s.settings.sound ? "sound_on" : "sound_off", 2);
    els.iconGear.src = Sprites.getSpriteDataUrl("gear", 2);

    // ヘッダー転生ボタン＆王冠＆ビッグバンバッジ＆転生チュートリアル導線
    var isSealed = State.isSealedBedrock ? State.isSealedBedrock(s) : false;
    var showPrestigeTutorial = Boolean(s.introSeen && !s.prestigeTutorialDone && (isSealed || (State.isPrestigeUnlocked(s) && State.calcPendingNetherStars(s) >= 1)));
    var bbCount = Math.max(
      Math.floor(State.safeNum(s.bigBangCount, 0)),
      Math.floor(State.safeNum(s.prestige && s.prestige.bigBangCount, 0))
    );
    if (els.bigbangBadge) {
      els.bigbangBadge.classList.toggle("hidden", bbCount <= 0);
      if (bbCount > 0) {
        els.bigbangBadge.textContent = "🌌×" + bbCount;
      }
    }
    els.crownBadge.classList.toggle("hidden", !s.muryotaisuReached);
    els.btnOpenPrestige.classList.toggle("hidden", !State.isPrestigeUnlocked(s));
    els.btnOpenPrestige.classList.toggle("prestige-tutorial-pulse", showPrestigeTutorial);
    els.btnOpenPrestige.textContent = "🌟";
    if (els.prestigeGuideBubble) {
      els.prestigeGuideBubble.textContent = t.prestigeHeaderGuide;
      els.prestigeGuideBubble.classList.toggle("hidden", !showPrestigeTutorial || prestigeOpen);
    }

    // ステータスバー
    els.labelCoins.textContent = t.coins;
    els.labelDepth.textContent = t.depth;
    els.labelPower.textContent = t.power;
    els.labelDps.textContent = t.dps;

    var bbSeq = Engine.getBigBangSequence ? Engine.getBigBangSequence() : { active: false, phase: "idle", elapsed: 0 };
    var isBbCollapse = Boolean(bbSeq.active && bbSeq.phase === "collapse");
    if (els.app) {
      els.app.classList.toggle("bigbang-collapse", isBbCollapse);
    }
    if (isBbCollapse) {
      var glitchText = bbSeq.elapsed < 0.4 ? "999999..." : (bbSeq.elapsed < 0.8 ? "ERROR" : "∞ OVERFLOW");
      els.valCoins.textContent = glitchText;
      els.valPower.textContent = glitchText;
      els.valDps.textContent = glitchText;
    } else {
      els.valCoins.textContent = Format.formatNumber(s.coins, hira);
      els.valPower.textContent = Format.formatNumber(State.getClickPower(s, buffs, Engine.getComboCount()), hira);
      els.valDps.textContent = Format.formatNumber(totalDps, hira) + "/s";
    }
    els.valDepth.textContent = Format.formatNumber(s.depth, hira) + "m";
    els.btnToggleLang.textContent = t.langShort;

    // 常設「つぎの もくひょう」エリア＋7ワールドステップ
    var biomeDef = State.getBiomeForDepth(s.depth);
    var nextBiome = State.getNextBiome(s.depth);
    els.biomeBadge.textContent = hira ? biomeDef.nameHira : biomeDef.nameKanji;
    renderWorldSteps(s, biomeDef);

    if (nextBiome) {
      var remain = Math.max(0, nextBiome.minDepth - s.depth);
      var span = Math.max(1, nextBiome.minDepth - biomeDef.minDepth);
      var rawProgress = Number.isFinite(span) && span > 0 ? ((s.depth - biomeDef.minDepth) / span) * 100 : 0;
      var progress = Number.isFinite(rawProgress) ? Math.max(0, Math.min(100, rawProgress)) : 0;
      var nextName = hira ? nextBiome.nameHira : nextBiome.nameKanji;
      els.goalText.textContent = t.nextWorldPrefix + nextName + t.nextWorldSuffix + Format.formatNumber(remain, hira) + "m";
      els.goalBarFill.style.width = progress.toFixed(1) + "%";
    } else {
      els.goalText.textContent = t.maxWorldGoal;
      els.goalBarFill.style.width = "100%";
    }

    // ブロック名＆HPバー
    var blockDef = State.getBlockForDepth(s.depth);
    var maxHp = State.getBlockMaxHp(s.depth, s);
    var secRuntime = Engine.getSecretsRuntime ? Engine.getSecretsRuntime() : {};

    if (isSealed) {
      els.blockName.textContent = t.sealedBedrockName;
      els.hpBarFill.style.width = "100%";
      els.hpBarFill.classList.add("low");
      els.hpBarText.textContent = "∞ / ∞";
    } else if (tnt && tnt.active) {
      if (tnt.fusing) {
        var fSec = Math.max(0, tnt.fuseTimer || 0);
        els.blockName.textContent = t.tntFuseName.replace("{sec}", fSec.toFixed(2));
        els.hpBarFill.style.width = Math.max(0, Math.min(100, (fSec / 0.35) * 100)).toFixed(1) + "%";
        els.hpBarFill.classList.add("low");
        els.hpBarText.textContent = "BOOM! " + fSec.toFixed(2) + "s";
      } else {
        els.blockName.textContent = t.tntIdleName;
        els.hpBarFill.style.width = "100%";
        els.hpBarFill.classList.add("low");
        els.hpBarText.textContent = "TNT READY";
      }
    } else {
      var rawRatio = (!Number.isFinite(s.currentBlockHp) || !Number.isFinite(maxHp) || maxHp <= 0) ? 0 : (s.currentBlockHp / maxHp);
      var clampedRatio = Math.max(0, Math.min(1, rawRatio));
      var ratio = clampedRatio * 100;
      els.blockName.textContent = secRuntime.isMimicBlock ? t.mimicBlockName : (hira ? blockDef.nameHira : blockDef.nameKanji);
      els.hpBarFill.style.width = ratio.toFixed(1) + "%";
      if (ratio <= 25) {
        els.hpBarFill.classList.add("low");
      } else {
        els.hpBarFill.classList.remove("low");
      }
      els.hpBarText.textContent = Format.formatNumber(s.currentBlockHp, hira) + " / " + Format.formatNumber(maxHp, hira);
    }

    // フィーバー・ポーション・オーバーフロー・新世界バナー・おたからトースト
    updateFeverUI(buffs, t, s);
    updatePotionUI(s, t);
    var ovStatus = Engine.getOverflowStatus ? Engine.getOverflowStatus() : { active: false, phase: "idle", cooldown: 0, ready: false };
    if (els.overflowChip) {
      var showChip = Boolean(s.introSeen && ((s.prestige && s.prestige.count > 0) || s.depth >= 100 || ovStatus.active || ovStatus.cooldown > 0));
      els.overflowChip.classList.toggle("hidden", !showChip);
      els.overflowChip.classList.toggle("ready", ovStatus.ready);
      els.overflowChip.textContent = ovStatus.ready ? t.overflowReady : t.overflowCool.replace("{sec}", String(Math.ceil(ovStatus.cooldown)));
    }
    if (els.overflowBanner) {
      var showOvBanner = Boolean(ovStatus.active && (ovStatus.phase === "glitch" || ovStatus.phase === "explode"));
      els.overflowBanner.textContent = t.overflowBanner;
      els.overflowBanner.classList.toggle("hidden", !showOvBanner);
    }
    if (biomeBannerText) {
      els.biomeBanner.textContent = biomeBannerText;
      els.biomeBanner.classList.remove("hidden");
    } else {
      els.biomeBanner.classList.add("hidden");
    }

    if (treasureToastText) {
      els.treasureToast.textContent = treasureToastText;
      els.treasureToast.classList.remove("hidden");
    } else {
      els.treasureToast.classList.add("hidden");
    }

    // チュートリアル＆ミッション＆モーダル
    updateTutorialAndMissionUI(s, t, guide, eventName);
    renderOfflineModal(s, t);
    renderWorldMapModal(s, t, biomeDef);
    renderClearModal(s, t);
    renderPrestigeScreen(s, t);
    renderMuryotaisuModal(t);
    renderBigBangModal(t, s);
    renderTreasureModal(s, t);

    // タブ文字＆通知バッジ
    els.tabBtnAbilities.textContent = t.tabAbilities;
    els.tabBtnPickaxe.textContent = t.tabPickaxe;
    els.tabBtnHelpers.textContent = t.tabHelpers;
    els.tabBtnZukan.textContent = t.tabZukan;
    if (els.btnToggleAutobuy) {
      var hasAuto = Boolean(State.hasAnyAutoBuyer && State.hasAnyAutoBuyer(s));
      var autoOn = !(s.settings && s.settings.autoBuyEnabled === false);
      els.btnToggleAutobuy.classList.toggle("hidden", !hasAuto);
      els.btnToggleAutobuy.style.display = hasAuto ? "" : "none";
      els.btnToggleAutobuy.classList.toggle("is-on", autoOn);
      els.btnToggleAutobuy.textContent = autoOn ? t.autoBuyOn : t.autoBuyOff;
    }
    updateTabBadges(s, guide);

    // 表示中のタブのみ既存DOMを差分更新（DOM再生成しない）
    if (activeTab === "abilities") {
      updateAbilitiesTab(s, t, baseDps, guide);
    } else if (activeTab === "pickaxe") {
      updatePickaxeTab(s, t, guide);
    } else if (activeTab === "helpers") {
      updateHelpersTab(s, t, buffs, guide);
    } else if (activeTab === "zukan") {
      updateZukanTab(s, t);
    }

    renderSettingsModal(s, t);
    renderDebugPanel();
  }

  function stopBuyHold() {
    if (holdState.delayTimer) {
      clearTimeout(holdState.delayTimer);
      holdState.delayTimer = null;
    }
    if (holdState.intervalTimer) {
      clearInterval(holdState.intervalTimer);
      holdState.intervalTimer = null;
    }
    if (holdState.btn) {
      holdState.btn.classList.remove("is-holding");
      holdState.btn = null;
    }
  }

  function bindBuyPanel(panelEl, selector, getArg, buyFn, allowRepeat) {
    panelEl.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      var btn = e.target.closest(selector);
      if (!btn || btn.disabled) {
        return;
      }
      e.preventDefault();
      stopBuyHold();

      var arg = getArg(btn);
      var bought = buyFn(arg);
      if (!allowRepeat || !bought || btn.disabled) {
        return;
      }

      holdState.btn = btn;
      btn.classList.add("is-holding");
      holdState.delayTimer = setTimeout(function () {
        holdState.delayTimer = null;
        if (!holdState.btn || holdState.btn.disabled) {
          stopBuyHold();
          return;
        }
        holdState.intervalTimer = setInterval(function () {
          if (!holdState.btn || holdState.btn.disabled) {
            stopBuyHold();
            return;
          }
          var nextArg = getArg(holdState.btn);
          var ok = buyFn(nextArg);
          if (!ok || !holdState.btn || holdState.btn.disabled) {
            stopBuyHold();
          }
        }, 60);
      }, 250);
    });
  }

  function switchTab(tabName) {
    stopBuyHold();
    activeTab = tabName;
    for (var i = 0; i < els.tabBtns.length; i++) {
      var btn = els.tabBtns[i];
      if (btn.getAttribute("data-tab") === tabName) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    }

    var map = {
      abilities: els.panelAbilities,
      pickaxe: els.panelPickaxe,
      helpers: els.panelHelpers,
      zukan: els.panelZukan
    };

    for (var key in map) {
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        if (key === tabName) {
          map[key].classList.add("active");
        } else {
          map[key].classList.remove("active");
        }
      }
    }

    if (tabName === "zukan") {
      Engine.markTreasuresRead();
    }
    updateUI();
  }

  function openSettings() {
    settingsOpen = true;
    confirmReset = false;
    updateUI();
  }

  function closeSettings() {
    settingsOpen = false;
    confirmReset = false;
    versionTapCount = 0;
    if (confirmResetTimer) {
      clearTimeout(confirmResetTimer);
      confirmResetTimer = null;
    }
    if (versionTapTimer) {
      clearTimeout(versionTapTimer);
      versionTapTimer = null;
    }
    updateUI();
  }

  function bindEvents() {
    els.app.addEventListener("contextmenu", function (e) {
      e.preventDefault();
    });

    els.introOverlay.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      Engine.dismissIntro();
    }, { passive: false });

    els.canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      var rect = els.canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      Engine.handleTap(x, y);
    }, { passive: false });

    if (els.statCoinsBox) {
      els.statCoinsBox.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        e.preventDefault();
        if (Engine.handleCoinIconTap) {
          Engine.handleCoinIconTap();
        }
      });
    }

    els.btnOpenMap.addEventListener("click", function () {
      mapOpen = true;
      updateUI();
    });

    els.btnCloseMap.addEventListener("click", function () {
      mapOpen = false;
      updateUI();
    });

    els.worldMapModal.addEventListener("click", function (e) {
      if (e.target === els.worldMapModal) {
        mapOpen = false;
        updateUI();
      }
    });

    els.btnClearContinue.addEventListener("click", function () {
      clearModalOpen = false;
      updateUI();
    });

    els.btnMuryotaisuOk.addEventListener("click", function () {
      muryotaisuOpen = false;
      updateUI();
    });

    if (els.btnBigbangOk) {
      els.btnBigbangOk.addEventListener("click", function () {
        bigBangModalOpen = false;
        if (Engine.confirmBigBangRestart) {
          Engine.confirmBigBangRestart();
        }
        if (els.portalTransition) {
          els.portalTransition.classList.remove("hidden");
          void els.portalTransition.offsetWidth;
          if (portalTransTimer) {
            clearTimeout(portalTransTimer);
          }
          portalTransTimer = setTimeout(function () {
            portalTransTimer = null;
            if (els.portalTransition) {
              els.portalTransition.classList.add("hidden");
            }
          }, 720);
        }
        updateUI();
      });
    }

    if (els.btnBigbangPrestige) {
      els.btnBigbangPrestige.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        e.preventDefault();
        stopBuyHold();
        if (Engine.doBigBangPrestige && Engine.doBigBangPrestige()) {
          prestigeOpen = false;
          if (els.portalTransition) {
            els.portalTransition.classList.remove("hidden");
            void els.portalTransition.offsetWidth;
            if (portalTransTimer) {
              clearTimeout(portalTransTimer);
            }
            portalTransTimer = setTimeout(function () {
              portalTransTimer = null;
              if (els.portalTransition) {
                els.portalTransition.classList.add("hidden");
              }
            }, 720);
          }
          updateUI();
        }
      });
    }

    els.btnOpenPrestige.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      Engine.setDebugAutoTap(false);
      if (Engine.setPaused) {
        Engine.setPaused(true);
      }
      prestigeOpen = true;
      prestigeTreeCentered = false;
      updateUI();
    });

    els.btnClosePrestige.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      stopBuyHold();
      prestigeOpen = false;
      if (Engine.setPaused) {
        Engine.setPaused(false);
      }
      updateUI();
    });

    if (els.btnDoPrestige) {
      els.btnDoPrestige.addEventListener("pointerdown", function (e) {
        if ((e.pointerType === "mouse" && e.button !== 0) || els.btnDoPrestige.disabled) {
          return;
        }
        e.preventDefault();
        if (Engine.doPrestige()) {
          updateUI();
        }
      });
    }

    if (els.btnDepartWorld) {
      els.btnDepartWorld.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        e.preventDefault();
        stopBuyHold();
        if (Engine.departFromPrestige) {
          Engine.departFromPrestige();
        }
        prestigeOpen = false;
        if (els.portalTransition) {
          els.portalTransition.classList.remove("hidden");
          void els.portalTransition.offsetWidth;
          if (portalTransTimer) {
            clearTimeout(portalTransTimer);
          }
          portalTransTimer = setTimeout(function () {
            portalTransTimer = null;
            if (els.portalTransition) {
              els.portalTransition.classList.add("hidden");
            }
          }, 720);
        }
        updateUI();
      });
    }

    if (els.prestigeTreeNodes) {
      els.prestigeTreeNodes.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        var nodeBtn = e.target.closest("[data-pskill-node]");
        if (!nodeBtn) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        selectedPrestigeSkillId = nodeBtn.getAttribute("data-pskill-node");
        updateUI();
      });
    }

    if (els.prestigeDetailBar) {
      bindBuyPanel(
        els.prestigeDetailBar,
        "#btn-buy-pskill",
        function () { return selectedPrestigeSkillId; },
        function (id) { return Engine.buyPrestigeSkill(id); },
        true
      );
    }

    if (els.prestigeTreeViewport) {
      var dragState = { active: false, startX: 0, startY: 0, scrollL: 0, scrollT: 0 };
      els.prestigeTreeViewport.addEventListener("pointerdown", function (e) {
        if (e.target.closest("[data-pskill-node]")) {
          return;
        }
        dragState.active = true;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.scrollL = els.prestigeTreeViewport.scrollLeft;
        dragState.scrollT = els.prestigeTreeViewport.scrollTop;
        els.prestigeTreeViewport.classList.add("is-dragging");
      });
      window.addEventListener("pointermove", function (e) {
        if (!dragState.active) {
          return;
        }
        els.prestigeTreeViewport.scrollLeft = dragState.scrollL - (e.clientX - dragState.startX);
        els.prestigeTreeViewport.scrollTop = dragState.scrollT - (e.clientY - dragState.startY);
      });
      var endTreeDrag = function () {
        if (dragState.active) {
          dragState.active = false;
          els.prestigeTreeViewport.classList.remove("is-dragging");
        }
      };
      window.addEventListener("pointerup", endTreeDrag);
      window.addEventListener("pointercancel", endTreeDrag);
    }

    els.btnToggleSound.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      Engine.toggleSound();
    });

    els.btnToggleLang.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      Engine.toggleHiragana();
    });

    els.btnOpenSettings.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      openSettings();
    });

    els.btnCloseSettings.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      closeSettings();
    });

    els.settingsModal.addEventListener("click", function (e) {
      if (e.target === els.settingsModal) {
        closeSettings();
      }
    });

    els.btnOfflineCart.addEventListener("click", function () {
      Sound.unlock();
      if (offlineClaimedData) {
        return;
      }
      els.btnOfflineCart.classList.remove("shake");
      void els.btnOfflineCart.offsetWidth;
      els.btnOfflineCart.classList.add("shake");

      offlineTapsLeft -= 1;
      if (offlineTapsLeft > 0) {
        Sound.playHit("ore");
        updateUI();
      } else {
        offlineClaimedData = Engine.claimOfflineReward();
        updateUI();
      }
    });

    els.btnOfflineDone.addEventListener("click", function () {
      offlineClaimedData = null;
      offlineTapsLeft = 3;
      updateUI();
    });

    for (var i = 0; i < els.tabBtns.length; i++) {
      els.tabBtns[i].addEventListener("click", function () {
        if (Date.now() < modalCloseGuardUntil) {
          return;
        }
        switchTab(this.getAttribute("data-tab"));
      });
    }

    if (els.btnToggleAutobuy) {
      els.btnToggleAutobuy.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        e.preventDefault();
        if (Engine.toggleAutoBuy) {
          Engine.toggleAutoBuy();
        }
      });
    }

    bindBuyPanel(
      els.panelAbilities,
      "[data-ability-id]",
      function (btn) { return btn.getAttribute("data-ability-id"); },
      function (id) { return Engine.buyAbility(id); },
      true
    );

    bindBuyPanel(
      els.panelPickaxe,
      "[data-pickaxe-level]",
      function (btn) { return parseInt(btn.getAttribute("data-pickaxe-level"), 10); },
      function (lv) { return Engine.buyPickaxe(lv); },
      false
    );

    bindBuyPanel(
      els.panelHelpers,
      "[data-helper-id]",
      function (btn) { return btn.getAttribute("data-helper-id"); },
      function (id) { return Engine.buyHelper(id); },
      true
    );

    window.addEventListener("pointerup", stopBuyHold);
    window.addEventListener("pointercancel", stopBuyHold);
    window.addEventListener("blur", stopBuyHold);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {
        stopBuyHold();
      }
    });
    if (els.tabContent) {
      els.tabContent.addEventListener("scroll", stopBuyHold, { passive: true });
    }

    els.panelZukan.addEventListener("click", function (e) {
      var filterBtn = e.target.closest("[data-zukan-filter]");
      if (filterBtn) {
        zukanFilter = filterBtn.getAttribute("data-zukan-filter");
        updateUI();
        return;
      }
      var cell = e.target.closest("[data-treasure-id]");
      if (!cell) {
        return;
      }
      var tid = cell.getAttribute("data-treasure-id");
      selectedTreasureId = tid;
      treasureModalId = tid;
      updateUI();
    });

    els.btnCloseTreasure.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      treasureModalId = null;
      updateUI();
    });

    els.treasureModal.addEventListener("click", function (e) {
      if (e.target === els.treasureModal) {
        treasureModalId = null;
        updateUI();
      }
    });

    if (els.btnPotion) {
      els.btnPotion.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        Sound.unlock();
        var s = State.get();
        var t = getTextPack(s.settings.hiraganaMode);
        var potion = Engine.getPotionState ? Engine.getPotionState() : { gauge: 0, ready: false };
        if (potion.ready) {
          potionModalOpen = true;
        } else {
          showTutorialToast(t.potionNotReadyToast.replace("{pct}", String(Math.floor(potion.gauge))), 2200);
        }
        updateUI();
      });
    }

    if (els.btnClosePotion) {
      els.btnClosePotion.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        potionModalOpen = false;
        modalCloseGuardUntil = Date.now() + 400;
        updateUI();
      });
    }

    if (els.potionModal) {
      els.potionModal.addEventListener("click", function (e) {
        e.stopPropagation();
        if (e.target === els.potionModal) {
          potionModalOpen = false;
          modalCloseGuardUntil = Date.now() + 400;
          updateUI();
        }
      });

      els.potionModal.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) {
          return;
        }
        var choiceBtn = e.target.closest("[data-potion]");
        if (!choiceBtn) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        var choice = choiceBtn.getAttribute("data-potion");
        if (Engine.usePotion(choice)) {
          potionModalOpen = false;
          modalCloseGuardUntil = Date.now() + 400;
          updateUI();
        }
      });
    }

    els.settingsModalBody.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      var btn = e.target.closest("[data-setting]");
      if (!btn) {
        return;
      }
      e.preventDefault();
      var action = btn.getAttribute("data-setting");
      if (action === "sound") {
        Engine.toggleSound();
      } else if (action === "lang") {
        Engine.toggleHiragana();
      } else if (action === "version") {
        versionTapCount += 1;
        if (versionTapTimer) {
          clearTimeout(versionTapTimer);
        }
        versionTapTimer = setTimeout(function () {
          versionTapCount = 0;
        }, 2500);

        if (versionTapCount >= 5) {
          versionTapCount = 0;
          if (versionTapTimer) {
            clearTimeout(versionTapTimer);
            versionTapTimer = null;
          }
          debugUnlocked = true;
          debugPanelOpen = true;
          settingsOpen = false;
          Sound.playLevelUp();
          updateUI();
        }
      } else if (action === "reset") {
        if (!confirmReset) {
          confirmReset = true;
          if (confirmResetTimer) {
            clearTimeout(confirmResetTimer);
          }
          confirmResetTimer = setTimeout(function () {
            confirmReset = false;
            updateUI();
          }, 3000);
          updateUI();
        } else {
          confirmReset = false;
          if (confirmResetTimer) {
            clearTimeout(confirmResetTimer);
          }
          settingsOpen = false;
          Engine.resetGame();
        }
      }
    });

    els.btnDebugClose.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      debugPanelOpen = false;
      updateUI();
    });

    els.debugPanel.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      var btn = e.target.closest("[data-debug]");
      if (!btn) {
        return;
      }
      e.preventDefault();
      var cmd = btn.getAttribute("data-debug");
      if (cmd === "autotap") {
        var cur = Engine.getDebugState();
        Engine.setDebugAutoTap(!cur.autoTap);
      } else if (cmd === "speed") {
        Engine.setDebugSpeed(parseInt(btn.getAttribute("data-speed"), 10));
      } else if (cmd === "coin-add") {
        Engine.debugAddCoins(100);
      } else if (cmd === "coin-mul") {
        Engine.debugMultiplyCoins(10);
      } else if (cmd === "depth-50") {
        Engine.debugWarpDepth(50, true);
      } else if (cmd === "depth-500") {
        Engine.debugWarpDepth(500, true);
      } else if (cmd === "depth-3995") {
        Engine.debugWarpDepth(3995, false);
      } else if (cmd === "spawn-tnt") {
        Engine.debugSpawnTnt();
      } else if (cmd === "spawn-golden") {
        Engine.debugSpawnApple("golden");
      } else if (cmd === "spawn-enchanted") {
        Engine.debugSpawnApple("enchanted");
      } else if (cmd === "spawn-treasure") {
        Engine.debugDiscoverTreasure();
      }
    });

    window.addEventListener("resize", function () {
      Render.resize();
    });
  }

  function start() {
    prestigeOpen = false;
    bigBangModalOpen = false;
    settingsOpen = false;
    mapOpen = false;
    clearModalOpen = false;
    muryotaisuOpen = false;
    cacheElements();
    Render.init(els.canvas);
    bindEvents();
    Engine.init(updateUI);
    if (Engine.setPaused) {
      Engine.setPaused(false);
    }
    switchTab(activeTab);
    registerServiceWorker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  return {
    updateUI: updateUI,
    switchTab: switchTab
  };
})();
