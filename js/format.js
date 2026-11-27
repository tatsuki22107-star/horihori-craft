window.HoriHori = window.HoriHori || {};

window.HoriHori.Format = (function () {
  var UNITS_KANJI = [
    "", "万", "億", "兆", "京", "垓", "𥝱", "穣", "溝", "澗",
    "正", "載", "極", "恒河沙", "阿僧祇", "那由他", "不可思議", "無量大数"
  ];

  var UNITS_HIRA = [
    "", "まん", "おく", "ちょう", "けい", "がい", "じょ", "じょう", "こう", "かん",
    "せい", "さい", "ごく", "ごうがしゃ", "あそうぎ", "なゆた", "ふかしぎ", "むりょうたいすう"
  ];

  function formatNumber(value, hiraganaMode) {
    if (value === null || value === undefined || typeof value !== "number" || Number.isNaN(value)) {
      return "0";
    }
    if (!Number.isFinite(value)) {
      return value > 0 ? "∞ OVERFLOW" : "0";
    }
    if (value <= 0) {
      return "0";
    }

    var n = Math.floor(value);
    if (value < 1) {
      return "0";
    }
    if (n < 10000) {
      return String(n);
    }

    var units = hiraganaMode ? UNITS_HIRA : UNITS_KANJI;
    var exp = Math.floor(Math.log10(value) / 4);
    if (!Number.isFinite(exp) || exp < 0) {
      exp = 0;
    }
    if (exp >= units.length) {
      exp = units.length - 1;
    }

    var unitValue = Math.pow(10000, exp);
    var scaled = value / unitValue;
    if (!Number.isFinite(scaled)) {
      return "∞ OVERFLOW";
    }

    // 浮動小数点誤差でちょうど10000以上になった場合のみ上の単位へ繰り上げ
    if (scaled >= 10000 && exp < units.length - 1) {
      exp += 1;
      scaled = value / Math.pow(10000, exp);
    }

    var formatted;
    if (scaled >= 1e6) {
      formatted = scaled.toExponential(2).replace("+", "");
    } else if (scaled >= 1000) {
      formatted = Math.floor(scaled).toString();
    } else if (scaled >= 100) {
      formatted = scaled.toFixed(1).replace(/\.0$/, "");
    } else {
      formatted = scaled.toFixed(2).replace(/\.?0+$/, "");
    }

    return formatted + units[exp];
  }

  return {
    UNITS_KANJI: UNITS_KANJI,
    UNITS_HIRA: UNITS_HIRA,
    formatNumber: formatNumber
  };
})();
