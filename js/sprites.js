window.HoriHori = window.HoriHori || {};

window.HoriHori.Sprites = (function () {
  var cache = {};
  var flippedCache = {};
  var dataUrlCache = {};

  var PICKAXE_GRID = [
    "................",
    "......MMMMMM....",
    "....MMHHHHHHMM..",
    "...MHHMMMMMMHHM.",
    "..MHM......MMMM.",
    "..MM........SSMM",
    "...........SSMM.",
    "..........SSMM..",
    ".........SS.MM..",
    "........SS..M...",
    ".......SS.......",
    "......SS........",
    ".....SS.........",
    "....SS..........",
    "...SS...........",
    "................"
  ];

  var ORE_GRID = [
    "llllssssSSssssll",
    "sssllssssSSsssss",
    "sSSsshoossssllss",
    "ddsshoOosSssssdd",
    "sssssOOosssohoss",
    "SSssssddSSoOOoss",
    "ssddsssssssoOoSS",
    "ssssSSssddssssss",
    "llshoossSSssddss",
    "ssoOOossssssSSss",
    "sssoOoddSSshooll",
    "SSssddssssOOosss",
    "ssssSSsssssOddss",
    "ddssssllSSssssss",
    "ssSSssssddssSSdd",
    "ddddddSSddddddSS"
  ];

  var APPLE_GRID = [
    "........ss......",
    ".......ssg......",
    "......ooogg.....",
    "....oohhhhoo....",
    "...ohhhhhmmmo...",
    "..ohhhmmmmmmdo..",
    "..ohmmmmmmmmmo..",
    "..ommmmmmmmmmo..",
    "..ommmmmmmmmdo..",
    "..ommmmmmmmmdo..",
    "...ommmmmmddo...",
    "...ommmmmdddo...",
    "....ooddddoo....",
    ".....oooooo.....",
    "................",
    "................"
  ];

  var TR_GRIDS = {
    coin: [
      "................",
      ".....oooooo.....",
      "...oohhhhhhoo...",
      "..ohhhmmmmmmmo..",
      "..ohmmhhhhmmmo..",
      ".ohmhddddddhmmo.",
      ".omhdmmhhmmdhmo.",
      ".omhdmmhhmmdhmo.",
      ".omhdmmhhmmdhmo.",
      ".omhdmmhhmmdhmo.",
      ".ommhddddddhmmo.",
      "..ommmhhhhmmmo..",
      "..omdddddddddo..",
      "...ooddddddoo...",
      ".....oooooo.....",
      "................"
    ],
    shell: [
      "................",
      ".....oooooo.....",
      "...oohmmmmhoo...",
      "..ohmmddddmmho..",
      "..omdmmhhmmdmo..",
      ".ommdmhoohmmdmo.",
      ".ommdmhddhmmdmo.",
      ".ommdmhoodmmdmo.",
      ".ommmddddmmmdmo.",
      "..ommdddddmmdo..",
      "..ooommmmmmmoo..",
      "...ooodddddoo...",
      "....oooooooo....",
      "................",
      "................",
      "................"
    ],
    gem: [
      "................",
      "......oooo......",
      "....oohhhhoo....",
      "...ohhhmmmmho...",
      "..ohhmhhhhmmmo..",
      "..omhhhhhhhhmo..",
      "..ommmddddmmmo..",
      "...omddmmddmo...",
      "....omdmmdmo....",
      ".....omddmo.....",
      "......ommo......",
      ".......oo.......",
      "................",
      "................",
      "................",
      "................"
    ],
    crown: [
      "................",
      "................",
      "..oo...oo...oo..",
      ".ohho.ohho.ohho.",
      ".ommooommooommo.",
      ".ommmmmmmmmmmmo.",
      ".omddmgmmgmddmo.",
      ".ommdmgmmgmdmmo.",
      ".ommmmmmmmmmmmo.",
      ".oddddddddddddo.",
      "..oooooooooooo..",
      "................",
      "................",
      "................",
      "................",
      "................"
    ],
    pot: [
      "................",
      "....oooooooo....",
      "....ohmmmmmo....",
      ".....ooddoo.....",
      "....oohmmhoo....",
      "...ohmmmmmmmo...",
      "..ohmmggggmmmo..",
      "..ommmggggmmmo..",
      "..ommmmmmmmmmo..",
      "..omddddddddmo..",
      "...omddddddmo...",
      "...ooddddddoo...",
      "....oooooooo....",
      "................",
      "................",
      "................"
    ],
    eye: [
      "................",
      ".....oooooo.....",
      "...oohmmmmhoo...",
      "..ohmmhhhhmmho..",
      "..omhhddddhhmo..",
      ".omhdmmppmmddmo.",
      ".omhdmpggpmddmo.",
      ".omhdmpggpmddmo.",
      ".omhdmmppmmddmo.",
      "..omhhddddhhmo..",
      "..ohmmhhhhmmho..",
      "...oohmmmmhoo...",
      ".....oooooo.....",
      "................",
      "................",
      "................"
    ],
    star: [
      "................",
      ".......oo.......",
      "......ohho......",
      "......ohmo......",
      "..ooooohmooooo..",
      ".ohhhhhhhhhhhho.",
      "..ommhmmmmhmmo..",
      "...ommmmmmmmo...",
      "....ommmmmmo....",
      "...ommoddommo...",
      "..ommmo..ommmo..",
      "..oo........oo..",
      "................",
      "................",
      "................",
      "................"
    ],
    orb: [
      "................",
      "....oooooooo....",
      "..oohhhhhhhhoo..",
      ".ohhhmmmmmmmmho.",
      ".ohhmgghhggmmmo.",
      ".ommmgggggmmmmo.",
      ".ommgmmhhmmggmo.",
      ".ommmmmmmmmmmmo.",
      ".omddmmmmmmddmo.",
      ".oddddddddddddo.",
      "..ooddddddddoo..",
      "....oooooooo....",
      "................",
      "................",
      "................",
      "................"
    ],
    fang: [
      "................",
      "........oooo....",
      "......oohhhho...",
      ".....ohhmmhhmo..",
      "....ohmmmmmmdo..",
      "....ommddddmdo..",
      ".....omdddmmo...",
      ".....omddmmo....",
      "......ommmo.....",
      "......ommo......",
      ".......omo......",
      ".......oo.......",
      "................",
      "................",
      "................",
      "................"
    ],
    scroll: [
      "................",
      "....oooooooo....",
      "...ohhhhhhhho...",
      "...ommmmmmmmo...",
      "....ohmmmmho....",
      "....ohddddho....",
      "....ohmmmmho....",
      "....ohdggdho....",
      "....ohmmmmho....",
      "....ohddddho....",
      "...ommmmmmmmo...",
      "...oddddddddo...",
      "....oooooooo....",
      "................",
      "................",
      "................"
    ],
    sword: [
      "................",
      "............ooo.",
      "...........ohho.",
      "..........ohhmo.",
      ".........ohhmdo.",
      "........ohhmdo..",
      ".......ohhmdo...",
      "......ohhmdo....",
      "....oohhmdo.....",
      "...ogggmdo......",
      "....ooggdo......",
      "...ommooo.......",
      "..omdo..........",
      ".ogdo...........",
      ".ooo............",
      "................"
    ],
    robot: [
      "................",
      ".......oo.......",
      "......oggo......",
      "....oooooooo....",
      "...ohmmmmmmho...",
      "...omddmmddmo...",
      "...omggmmggmo...",
      "...ommmmmmmmo...",
      "....oooooddo....",
      "..ooggggggggoo..",
      "..ommmmmmmmmmo..",
      "..omdmmggmmdmo..",
      "..oddddddddddo..",
      "...ooo....ooo...",
      "...ooo....ooo...",
      "................"
    ],
    fossil: [
      "................",
      "...oooo..oooo...",
      "..ohmmhoohmmho..",
      "..omddmmmmddmo..",
      "...ooommmmooo...",
      ".....omddmo.....",
      "....ohmmmmho....",
      "...omddggddmo...",
      "....ooommooo....",
      ".....omddmo.....",
      "...ooommmmooo...",
      "..ohmmmmmmmmho..",
      "..oddddddddddo..",
      "...oooooooooo...",
      "................",
      "................"
    ],
    crystal: [
      "................",
      ".......oo.......",
      "......ohho......",
      ".....ohmmho.....",
      "...ooohmmhooo...",
      "..ohmohmmdohmo..",
      "..ommohmmdommo..",
      "..ommohggdommo..",
      "..omdomggdodmo..",
      "..oddomggdoddo..",
      "...ooomddmooo...",
      "....oomddmoo....",
      ".....omddmo.....",
      "......oddo......",
      ".......oo.......",
      "................"
    ],
    relic: [
      "................",
      ".....oooooo.....",
      "....ohhhhhho....",
      "...ohmmggmmho...",
      "..oommgmmgmmoo..",
      "..ohmmggggmmho..",
      "..ommddddddmmo..",
      "..omdhmmmmhdmo..",
      "..omdhmggmhdmo..",
      "..omdhmggmhdmo..",
      "..omdhmmmmhdmo..",
      "..omddddddddmo..",
      "...oddddddddo...",
      "....oooooooo....",
      "................",
      "................"
    ],
    meteor: [
      "................",
      ".......oooo.....",
      ".....oohhhhoo...",
      "....ohhhmmmmho..",
      "...ohhmggmmmmdo.",
      "..ohmmggggmmmmo.",
      "..ommmgmmgmmmmdo",
      "..ommmmmmmddmmmo",
      "..ommddmmddddmdo",
      "..omddddddddddo.",
      "...omddggddddo..",
      "....oodddddoo...",
      ".....ooooooo....",
      "................",
      "................",
      "................"
    ]
  };

  var SPRITE_DEFS = {
    grass: {
      palette: {
        g: "#59a838",
        G: "#438528",
        l: "#76c44e",
        d: "#8a5a36",
        D: "#6e4425",
        b: "#54321a",
        p: "#9e6b43"
      },
      grid: [
        "llllggggGGgggllg",
        "gggllggggggllggg",
        "gGGgggglgggGGGgg",
        "GGdGGgGGdGGGgGGG",
        "dDdGdDdDdGdDdGDd",
        "ddpddDddddpdddDd",
        "dddDdddDdddddDdd",
        "dDddpddddbddddpd",
        "ddddddbddddDdddd",
        "ddpddddddpdddddd",
        "bdddDddDddddbddd",
        "dddDddddddDddpdd",
        "ddpdddbddddddddb",
        "ddddDddddpdddDdd",
        "DbddddbddddDdddd",
        "bbbbDbbbbdbbbbbD"
      ]
    },
    dirt: {
      palette: {
        d: "#8a5a36",
        D: "#6e4425",
        b: "#54321a",
        p: "#a37048",
        s: "#7d7d85"
      },
      grid: [
        "ppddDddpddDddpdd",
        "dddDdddddddddDdd",
        "dDddpdddbddpdddd",
        "dddddsdddddDdddd",
        "bddDddddpddddbdd",
        "ddddddDddddddddd",
        "ddpdddddddbddpdd",
        "ddddDdddDddddddd",
        "dDddddpddddsdddd",
        "dddbdddddddddDdd",
        "pdddddDddpdddddd",
        "dddDddddddddbddd",
        "ddpddddbddDddpdd",
        "ddddsddddddddddd",
        "DddddddpdddDddbd",
        "bbbbDbbbbDbbbbbb"
      ]
    },
    stone: {
      palette: {
        s: "#86868f",
        S: "#6e6e78",
        d: "#56565e",
        l: "#9e9ea8"
      },
      grid: [
        "llllssssSSssssll",
        "sssllssssSSsssss",
        "sSSsssddssssllss",
        "ddssssssSSssssdd",
        "ssssllssssssddss",
        "SSssssddSSssssss",
        "ssddssssssllssSS",
        "ssssSSssddssssss",
        "llssssssSSssddss",
        "ssddllssssssSSss",
        "ssssssddSSssssll",
        "SSssddssssllssss",
        "ssssSSssssssddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    coal_ore: {
      palette: {
        s: "#86868f",
        S: "#6e6e78",
        d: "#56565e",
        l: "#9e9ea8",
        o: "#232329",
        O: "#121217"
      },
      grid: [
        "llllssssSSssssll",
        "sssllssssSSsssss",
        "sSSssOOsssssllss",
        "ddssOOosSSssssdd",
        "ssssOOosssoOodss",
        "SSssssddSSoOOoss",
        "ssddssssssoOOoSS",
        "ssssSSssddssssss",
        "llsoOossSSssddss",
        "ssoOOossssssSSss",
        "ssoOOoddSSsoOOll",
        "SSsdOossssOOosss",
        "ssssSSssssOoddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    iron_ore: {
      palette: {
        s: "#86868f",
        S: "#6e6e78",
        d: "#56565e",
        l: "#9e9ea8",
        o: "#d6ad94",
        O: "#a8795d",
        h: "#f2d6c4"
      },
      grid: [
        "llllssssSSssssll",
        "sssllssssSSsssss",
        "sSSsshoossssllss",
        "ddsshoOosSssssdd",
        "sssssOOosssohoss",
        "SSssssddSSoOOoss",
        "ssddsssssssoOoSS",
        "ssssSSssddssssss",
        "llshoossSSssddss",
        "ssoOOossssssSSss",
        "sssoOoddSSshooll",
        "SSssddssssOOosss",
        "ssssSSsssssOddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    gold_ore: {
      palette: {
        s: "#86868f",
        S: "#6e6e78",
        d: "#56565e",
        l: "#9e9ea8",
        o: "#ffd029",
        O: "#cc8f0c",
        h: "#fff59e"
      },
      grid: [
        "llllssssSSssssll",
        "sssllssssSSsssss",
        "sSSsshoossssllss",
        "ddsshoOosSssssdd",
        "sssssOOosssohoss",
        "SSssssddSSoOOoss",
        "ssddsssssssoOoSS",
        "ssssSSssddssssss",
        "llshoossSSssddss",
        "ssoOOossssssSSss",
        "sssoOoddSSshooll",
        "SSssddssssOOosss",
        "ssssSSsssssOddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    diamond_ore: {
      palette: {
        s: "#767680",
        S: "#5e5e68",
        d: "#484852",
        l: "#8f8f99",
        o: "#30f0e0",
        O: "#17a89d",
        h: "#c7fffb"
      },
      grid: [
        "llllssssSSssssll",
        "sssllssssSSsssss",
        "sSSsshoossssllss",
        "ddsshoOosSssssdd",
        "sssssOOosssohoss",
        "SSssssddSSoOOoss",
        "ssddsssssssoOoSS",
        "ssssSSssddssssss",
        "llshoossSSssddss",
        "ssoOOossssssSSss",
        "sssoOoddSSshooll",
        "SSssddssssOOosss",
        "ssssSSsssssOddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },

    // ひび割れオーバーレイ4段階
    crack_1: {
      palette: { c: "rgba(18, 14, 12, 0.72)" },
      grid: [
        "................",
        "................",
        "................",
        ".......c........",
        "......cc........",
        ".......c........",
        ".......cc.......",
        "........c.......",
        ".......c........",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    crack_2: {
      palette: { c: "rgba(16, 12, 10, 0.8)" },
      grid: [
        "................",
        "................",
        "......c.........",
        ".......cc.......",
        "......c.........",
        ".....cc..c......",
        ".......ccc......",
        "........c.......",
        ".......cc.......",
        "......c..c......",
        "..........c.....",
        "................",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    crack_3: {
      palette: { c: "rgba(14, 10, 8, 0.88)" },
      grid: [
        "................",
        "....c...........",
        ".....cc...c.....",
        "......cc.c......",
        ".....c..cc......",
        "....cc...c..c...",
        "...c...ccc.c....",
        ".......cc.cc....",
        "......cc..c.....",
        ".....c...cc.....",
        "....c.....cc....",
        "..........c.c...",
        ".....c..........",
        "................",
        "................",
        "................"
      ]
    },
    crack_4: {
      palette: { c: "rgba(10, 8, 6, 0.94)" },
      grid: [
        "..c.........c...",
        "...cc......c....",
        "....cc....cc....",
        "..c..cc..cc...c.",
        "...c..cccc..cc..",
        "....cc..ccc.....",
        "..c...cccc..cc..",
        "...cc..cc.cc....",
        ".....ccc..cc..c.",
        "...cc..c..ccc...",
        "..c.....cc..cc..",
        ".......c...c..c.",
        "...cc.....c.....",
        "..c.......cc....",
        "............c...",
        "................"
      ]
    },

    // ツルハシ8段階
    pickaxe_0: {
      palette: { M: "#9c6d41", H: "#c4905c", S: "#6b4728" },
      grid: PICKAXE_GRID
    },
    pickaxe_1: {
      palette: { M: "#8a8a94", H: "#b8b8c4", S: "#6b4728" },
      grid: PICKAXE_GRID
    },
    pickaxe_2: {
      palette: { M: "#cfd4dc", H: "#ffffff", S: "#6b4728" },
      grid: PICKAXE_GRID
    },
    pickaxe_3: {
      palette: { M: "#f5c227", H: "#fff69e", S: "#6b4728" },
      grid: PICKAXE_GRID
    },
    pickaxe_4: {
      palette: { M: "#2ce6d7", H: "#c7fffb", S: "#6b4728" },
      grid: PICKAXE_GRID
    },
    pickaxe_5: {
      palette: { M: "#524659", H: "#917c9c", S: "#473124" },
      grid: PICKAXE_GRID
    },
    pickaxe_6: {
      palette: { M: "#9a42e8", H: "#e6b8ff", S: "#3a2452" },
      grid: PICKAXE_GRID
    },
    pickaxe_7: {
      palette: { M: "#ff5ea8", H: "#ffe866", S: "#5ce6ff" },
      grid: PICKAXE_GRID
    },
    pickaxe_8: {
      palette: { M: "#7c5cff", H: "#e6f4ff", S: "#2d1f66" },
      grid: PICKAXE_GRID
    },
    pickaxe_9: {
      palette: { M: "#2563eb", H: "#67e8f9", S: "#1e1b4b" },
      grid: PICKAXE_GRID
    },
    pickaxe_10: {
      palette: { M: "#3b175e", H: "#c084fc", S: "#11071f" },
      grid: PICKAXE_GRID
    },
    pickaxe_11: {
      palette: { M: "#18181b", H: "#ff9e2c", S: "#4c1d95" },
      grid: PICKAXE_GRID
    },
    pickaxe_12: {
      palette: { M: "#0ea5e9", H: "#fde047", S: "#94a3b8" },
      grid: PICKAXE_GRID
    },
    pickaxe_13: {
      palette: { M: "#db2777", H: "#22d3ee", S: "#311042" },
      grid: PICKAXE_GRID
    },
    pickaxe_14: {
      palette: { M: "#f59e0b", H: "#ffffff", S: "#7c2d12" },
      grid: PICKAXE_GRID
    },
    pickaxe_15: {
      palette: { M: "#14b8a6", H: "#f0abfc", S: "#1e293b" },
      grid: PICKAXE_GRID
    },
    pickaxe_16: {
      palette: { M: "#dc2626", H: "#fef08a", S: "#1f1215" },
      grid: PICKAXE_GRID
    },
    pickaxe_17: {
      palette: { M: "#ff47d1", H: "#ffffff", S: "#42f5e6" },
      grid: PICKAXE_GRID
    },
    pickaxe_18: {
      palette: { M: "#eab308", H: "#fef9c3", S: "#1e3a8a" },
      grid: PICKAXE_GRID
    },
    pickaxe_19: {
      palette: { M: "#f8fafc", H: "#38bdf8", S: "#334155" },
      grid: PICKAXE_GRID
    },
    pickaxe_20: {
      palette: { M: "#10b981", H: "#fef08a", S: "#064e3b" },
      grid: PICKAXE_GRID
    },
    pickaxe_21: {
      palette: { M: "#ef4444", H: "#c084fc", S: "#18181b" },
      grid: PICKAXE_GRID
    },
    pickaxe_22: {
      palette: { M: "#6366f1", H: "#f0abfc", S: "#090d24" },
      grid: PICKAXE_GRID
    },
    pickaxe_23: {
      palette: { M: "#ff52d9", H: "#ffffff", S: "#ffd230" },
      grid: PICKAXE_GRID
    },

    // UIアイコン
    coin: {
      palette: { o: "#b57609", g: "#ffd230", h: "#fff6a8", d: "#d99814" },
      grid: [
        "................",
        ".....oooooo.....",
        "...oohhhhhhoo...",
        "..ohhhggggggoo..",
        "..ohggggggggdo..",
        ".ohggghhggggddo.",
        ".ohgghddhgggddo.",
        ".ogggghdhgggddo.",
        ".ogggghdhgggddo.",
        ".ogggghdhgggddo.",
        ".ogggghdhgggddo.",
        "..oggghhggggdo..",
        "..ogggggggggdo..",
        "...ooddddddoo...",
        ".....oooooo.....",
        "................"
      ]
    },
    depth: {
      palette: { b: "#1d3540", c: "#6ed6ff", d: "#328eb5", h: "#d1f4ff" },
      grid: [
        "................",
        "......bbbb......",
        ".....bhhhhb.....",
        ".....bhcccb.....",
        ".....bcccdb.....",
        ".....bcccdb.....",
        ".....bcccdb.....",
        "..bbbbcccdbbbb..",
        ".bhhhhccccddddb.",
        "..bhhccccccddb..",
        "...bhccccccdb...",
        "....bccccddb....",
        ".....bccddb.....",
        "......bddb......",
        ".......bb.......",
        "................"
      ]
    },
    sound_on: {
      palette: { w: "#f5f5f5", g: "#9aa0a6", c: "#8be0ff" },
      grid: [
        "................",
        ".......ww.......",
        "......www...c...",
        ".....wwww....c..",
        "..wwwwwww..c..c.",
        "..wwwwwww...c.c.",
        "..wwwwwww...c.c.",
        "..wwwwwww...c.c.",
        "..wwwwwww...c.c.",
        "..wwwwwww..c..c.",
        ".....wwww....c..",
        "......www...c...",
        ".......ww.......",
        "................",
        "................",
        "................"
      ]
    },
    sound_off: {
      palette: { w: "#9aa0a6", r: "#ff5c5c" },
      grid: [
        "................",
        ".......ww.......",
        "......www.......",
        ".....wwww.r...r.",
        "..wwwwwww..r.r..",
        "..wwwwwww...r...",
        "..wwwwwww..r.r..",
        "..wwwwwww.r...r.",
        "..wwwwwww.......",
        "..wwwwwww.......",
        ".....wwww.......",
        "......www.......",
        ".......ww.......",
        "................",
        "................",
        "................"
      ]
    },
    ability_power: {
      palette: { o: "#472312", s: "#f5b07a", h: "#ffd8b8", d: "#c97b49" },
      grid: [
        "................",
        "....oooooooo....",
        "...oshhhhhsdo...",
        "..oshhhhhhhsdo..",
        "..oshhosshhsdo..",
        "..oshhosshhsdo..",
        "...osssssssdo...",
        "...oooooooooo...",
        "....ossssssdo...",
        "...oshssssssdo..",
        "...oshssssssdo..",
        "....osdddddso...",
        ".....osddddo....",
        "......oooooo....",
        "................",
        "................"
      ]
    },
    ability_crit: {
      palette: { o: "#8a4b00", y: "#ffcf33", h: "#fff8a8", r: "#ff7326" },
      grid: [
        "................",
        "........oooo....",
        ".......ohyyo....",
        "......ohyyo.....",
        ".....ohyyo......",
        "....ohyyoooo....",
        "...ohyyyyyyo....",
        "...oooryyyo.....",
        "......oryyo.....",
        ".....oryyo......",
        "....oryyo.......",
        "...oryyo........",
        "...orro.........",
        "...oo...........",
        "................",
        "................"
      ]
    },
    ability_sell: {
      palette: { g: "#59d941", G: "#2f851e", o: "#b57609", y: "#ffd230", h: "#fff6a8" },
      grid: [
        "................",
        "...........g....",
        "..........ggg...",
        ".........ggggg..",
        "....oooo...g....",
        "..oohhhhoo.g....",
        ".ohggggggoo.....",
        ".ohyyhyyyyo.....",
        ".oyyyhyyyyo.....",
        ".oyyyhyyyyo.....",
        "..oyyhyyyo......",
        "..oyyyyyyo......",
        "...oooooo.......",
        "................",
        "................",
        "................"
      ]
    },
    ability_lucky: {
      palette: { d: "#1a5e20", g: "#48c94e", h: "#a6ff9e", y: "#ffe047" },
      grid: [
        "................",
        "..y.............",
        "....dddd.dddd...",
        "...dghhgdghhgd..",
        "...dggggdggggd..",
        "....dggd.dggd...",
        "..y..dd...dd..y.",
        "...dddd...dddd..",
        "..dghhgd.dghhgd.",
        "..dggggd.dggggd.",
        "...ddddg.gdddd..",
        ".......g........",
        "......gg........",
        ".....dg.........",
        "................",
        "................"
      ]
    },
    gear: {
      palette: { o: "#1f1f24", l: "#d0d4dc", m: "#959aa6", d: "#5f6470" },
      grid: [
        "................",
        "......oooo......",
        "....oommmmoo....",
        "..oomllmmllmoo..",
        "..ommloooolmmo..",
        "...omlo..olmo...",
        ".oomlo....olmoo.",
        ".omlo......olmo.",
        ".omlo......olmo.",
        ".oomlo....olmoo.",
        "...omlo..olmo...",
        "..ommloooolmmo..",
        "..oomddmmddmoo..",
        "....oommmmoo....",
        "......oooo......",
        "................"
      ]
    },
    ability_synergy: {
      palette: { o: "#2c1b47", p: "#c45eff", h: "#f2c9ff", y: "#ffe047" },
      grid: [
        "................",
        ".......yy.......",
        "......yhhy......",
        "...oo.yhhy.oo...",
        "..opho....ohpo..",
        ".ophppo..opphpo.",
        ".oppppyyyyppppo.",
        "..ooppyhhypoo...",
        "....ppyhhyp.....",
        "..ooppyyyypoo...",
        ".oppppo..oppppo.",
        ".ophpo....ohppo.",
        "..ooo......ooo..",
        "................",
        "................",
        "................"
      ]
    },
    helper_villager: {
      palette: { o: "#2e1f14", s: "#d9a279", n: "#b57c56", e: "#48b548", b: "#754d29", c: "#543419" },
      grid: [
        "................",
        "....oooooooo....",
        "...osssssssso...",
        "...osssssssso...",
        "...osooosooos...",
        "...oseesosees...",
        "...osssnnssso...",
        "...osssnnssso...",
        "....ooossooo....",
        "...obbbbbbbbo...",
        "..obbbccccbbbo..",
        "..obbbccccbbbo..",
        "...obbbbbbbbo...",
        "...obbo..obbo...",
        "...oooo..oooo...",
        "................"
      ]
    },
    helper_minecart: {
      palette: { o: "#1d1d21", l: "#b5bac4", m: "#7a808c", d: "#4f535c", g: "#ffd230" },
      grid: [
        "................",
        "................",
        "................",
        "......gg........",
        ".....gggggg.....",
        "..oooooooooooo..",
        ".ollllllllllllo.",
        ".ommmmmmmmmmmmo.",
        ".omddddddddddmo.",
        ".ommmmmmmmmmmmo.",
        "..oooooooooooo..",
        "...ooo....ooo...",
        "..oolo....oloo..",
        "...ooo....ooo...",
        "................",
        "................"
      ]
    },
    helper_golem: {
      palette: { o: "#2b2b30", l: "#e0e2e8", m: "#b8bcc7", d: "#8a8e99", r: "#c73434", g: "#48a63c" },
      grid: [
        "................",
        "....oooooooo....",
        "...ollllllllo...",
        "...omoommoomo...",
        "...omrrmmrrmo...",
        "...ommmddmmmo...",
        "..oolllddllloo..",
        ".olllggmmgglllo.",
        ".ommmgmmmmgmmmo.",
        ".ommmddddddmmmo.",
        ".ommoommmmoommo.",
        ".ommo.ommo.ommo.",
        "..oo..ommo..oo..",
        "......ommo......",
        "......oooo......",
        "................"
      ]
    },
    helper_redstone: {
      palette: { o: "#1f1f24", s: "#858994", d: "#565963", r: "#ff2e2e", h: "#ff9e9e" },
      grid: [
        "................",
        ".......rr.......",
        "......rhhr......",
        "...oooooooooo...",
        "..osssssssssso..",
        "..osrrssssrrso..",
        "..osrrddddrrso..",
        "..osddddddddso..",
        "...oooooooooo...",
        "....osssssso....",
        ".....osddso.....",
        "......osso......",
        ".......oo.......",
        "................",
        "................",
        "................"
      ]
    },
    helper_beacon: {
      palette: { o: "#1e3a42", g: "#9beeff", h: "#e8fcff", c: "#30e3d4", b: "#26232b" },
      grid: [
        "................",
        "..oooooooooooo..",
        ".oghhhhhhhhhhgo.",
        ".ogggccccccgggo.",
        ".oggchhhhhhcggo.",
        ".oggchccccchggo.",
        ".oggchccccchggo.",
        ".oggchhhhhhcggo.",
        ".ogggccccccgggo.",
        ".oggggggggggggo.",
        "..oobbbbbbbboo..",
        "..obbbbbbbbbbo..",
        "..oooooooooooo..",
        "................",
        "................",
        "................"
      ]
    },
    helper_crystal: {
      palette: { o: "#2c1138", m: "#d85eff", h: "#f7c4ff", c: "#9329b5", b: "#33333b" },
      grid: [
        "................",
        ".......oo.......",
        "......ohho......",
        ".....ohmmho.....",
        "....ohmmmmho....",
        "...ohmmccmmho...",
        "...omccccccmo...",
        "....omccccmo....",
        ".....omccmo.....",
        "......ommo......",
        ".......oo.......",
        "...oooooooooo...",
        "..obbbbbbbbbbo..",
        "..oooooooooooo..",
        "................",
        "................"
      ]
    },
    helper_wither: {
      palette: { o: "#121214", d: "#2e2e36", m: "#4a4a54", w: "#d9eeff" },
      grid: [
        "................",
        ".oooo..oo..oooo.",
        "oddddooooooodddo",
        "owwddodddodddwwo",
        "oddddodwwodddddo",
        ".oooooddddooooo.",
        ".....oddddo.....",
        "..oooooooooooo..",
        ".odmmmmmmmmmmmdo",
        "..oddddddddddo..",
        "....ooddddoo....",
        ".....oddddo.....",
        "......oddo......",
        ".......oo.......",
        "................",
        "................"
      ]
    },
    helper_dragon: {
      palette: { o: "#121017", d: "#2a2436", m: "#473d59", p: "#cc52ff", h: "#f0b8ff" },
      grid: [
        "................",
        ".oo..........oo.",
        "ommo..oooo..ommo",
        "odmmoddddddommdo",
        "odddodppppdodddo",
        ".ooo.oddddo.ooo.",
        "....ooddddoo....",
        "..oommmmmmmmoo..",
        ".ommddddddddmmo.",
        ".oddddddddddddo.",
        "..ooo.oddo.ooo..",
        "......oddo......",
        ".....odddo......",
        "......ooo.......",
        "................",
        "................"
      ]
    },
    helper_command: {
      palette: { o: "#2b1c12", b: "#c98352", d: "#9e6036", c: "#3cd6be", p: "#d46bff", y: "#ffd230" },
      grid: [
        "................",
        ".oooooooooooooo.",
        ".obbbbbbbbbbbbo.",
        ".obddooooooobbo.",
        ".obdoyybbccobbo.",
        ".obdoyybbccobbo.",
        ".obdobbbbbbobbo.",
        ".obdobppyybobbo.",
        ".obdobppyybobbo.",
        ".obdobbbbbbobbo.",
        ".obdoccbbppobbo.",
        ".obdoooooooobbo.",
        ".obbbbbbbbbbbbo.",
        ".oddddddddddddo.",
        ".oooooooooooooo.",
        "................"
      ]
    },
    helper_nethergate: {
      palette: { o: "#0e0814", b: "#261836", p: "#a84dff", h: "#e8b8ff", g: "#6b21a8" },
      grid: [
        "................",
        "..oooooooooooo..",
        ".obbbbbbbbbbbbo.",
        ".obbgppppppgbbo.",
        ".obbphhhhhhpbbo.",
        ".obbpggggggpbbo.",
        ".obbphppppphbbo.",
        ".obbpghhhhgpbbo.",
        ".obbphppppphbbo.",
        ".obbpggggggpbbo.",
        ".obbphhhhhhpbbo.",
        ".obbgppppppgbbo.",
        ".obbbbbbbbbbbbo.",
        ".oooooooooooooo.",
        "................",
        "................"
      ]
    },
    helper_warden: {
      palette: { o: "#091217", d: "#14262e", c: "#38d6e8", h: "#b8f7ff", b: "#213d47" },
      grid: [
        "................",
        ".oo..........oo.",
        "occo..oooo..occo",
        "occoobbbbbboocco",
        ".ooobddddddbooo.",
        "...obdchhcddbo..",
        "...obddddddbo...",
        "..oobbbbbbbboo..",
        ".obbdccccccdbbo.",
        ".obbdchhhhcdbbo.",
        ".obbdccccccdbbo.",
        ".obboddddddobbo.",
        "..oo.obbbbo.oo..",
        ".....ob..bo.....",
        ".....oo..oo.....",
        "................"
      ]
    },
    helper_endership: {
      palette: { o: "#170b24", p: "#8f52cc", l: "#c794ff", s: "#ded99e", y: "#ff52d9" },
      grid: [
        "................",
        "......oooo......",
        ".....ollllo.....",
        "....olpppppo....",
        "....oooooooo....",
        "..ooppppppppoo..",
        ".osssssssssssso.",
        ".osssyyyyyyssso.",
        "..ossppppppsso..",
        "...osssssssso...",
        "....oooooooo....",
        "......oooo......",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    helper_sunmine: {
      palette: { o: "#3b1400", r: "#ff5c1c", y: "#ffd230", h: "#fff9ad", g: "#f59e0b" },
      grid: [
        ".......yy.......",
        "..y...yggy...y..",
        "...y.oggggo.y...",
        "....oghhhhgo....",
        "..yoghhwwhhgoy..",
        "..oghhwwwwhhgo..",
        ".yoghwwwwwwhgoy.",
        "..oghhwwwwhhgo..",
        "..yoghhwwhhgoy..",
        "....oghhhhgo....",
        "...y.oggggo.y...",
        "..y...yggy...y..",
        ".......yy.......",
        "................",
        "................",
        "................"
      ]
    },
    helper_galaxydrill: {
      palette: { o: "#131736", s: "#52d1ff", l: "#ffffff", p: "#d45bff", d: "#2c3570" },
      grid: [
        "................",
        ".....oooooo.....",
        "....oppppppo....",
        "...osssssssso...",
        "...ollllllllo...",
        "....oddddddo....",
        "....osssssso....",
        ".....ollllo.....",
        ".....oddddo.....",
        "......osso......",
        "......ollo......",
        ".......oo.......",
        ".......ll.......",
        "................",
        "................",
        "................"
      ]
    },
    helper_blackholevac: {
      palette: { o: "#08080c", p: "#9333ea", c: "#42f5e6", w: "#ffffff", d: "#1f1230" },
      grid: [
        "................",
        ".....cccccc.....",
        "...ccppppppcc...",
        "..cpoooooooopc..",
        ".cpooddddddoopc.",
        ".cooddddddddooc.",
        ".codddoooooodoc.",
        ".coddooooooodoc.",
        ".cooddddddddooc.",
        ".cpooddddddoopc.",
        "..cpoooooooopc..",
        "...ccppppppcc...",
        ".....cccccc.....",
        ".......ww.......",
        "................",
        "................"
      ]
    },
    helper_spacetime: {
      palette: { o: "#111a2e", c: "#38bdf8", h: "#e0f2fe", y: "#fde047", p: "#c084fc" },
      grid: [
        "................",
        "...oooooooooo...",
        "..occcccccccco..",
        ".ochhhhyyhhhhco.",
        ".ochpppppppphco.",
        ".ocpphhhhhhppco.",
        ".ocphhyyyyhhpco.",
        ".ocphhyyyyhhpco.",
        ".ocpphhhhhhppco.",
        ".ochpppppppphco.",
        ".ochhhhyyhhhhco.",
        "..occcccccccco..",
        "...oooooooooo...",
        "................",
        "................",
        "................"
      ]
    },
    helper_creatorhand: {
      palette: { o: "#291807", y: "#ffd230", h: "#ffffff", g: "#f59e0b", c: "#42f5e6" },
      grid: [
        "................",
        "...oo.oo.oo.oo..",
        "..oyyoyyoyyoyyo.",
        "..ohhyhhyhhyhho.",
        "..oyyyyyyyyyyyo.",
        ".oooyyyyyyyyyyo.",
        "ohhoyyyyyyyyyyo.",
        ".ooyyyhccchyyyo.",
        "..oyyyhchchyyyo.",
        "..oyyyhccchyyyo.",
        "...ogggggggggo..",
        "....ogggggggo...",
        ".....ooooooo....",
        "................",
        "................",
        "................"
      ]
    },
    helper_infinitegen: {
      palette: { o: "#160d2b", c: "#42f5e6", p: "#ff52d9", y: "#ffe047", w: "#ffffff" },
      grid: [
        "................",
        ".oooooooooooooo.",
        ".occcccppppccco.",
        ".ocwwcpooopcwwco",
        ".ocwcopwwwpocwco",
        ".occcpwyyywpcwco",
        ".oppppwywywppppo",
        ".oppppwyyywppppo",
        ".occccpwwwpccwco",
        ".ocwwcopppocwwco",
        ".occcccppppccco.",
        ".oooooooooooooo.",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    helper_starforge: {
      palette: { o: "#24110b", d: "#5c2b1c", m: "#a8532a", f: "#ff781f", y: "#ffe047", w: "#ffffff" },
      grid: [
        "................",
        "......yyyy......",
        ".....ywwwwy.....",
        "...oooffffooo...",
        "..oddddddddddo..",
        "..odmmffffmmdo..",
        "..odmfwwwwfmdo..",
        "...ooddddddoo...",
        "....ooddddoo....",
        "...odmmmmmmdo...",
        "..oddddddddddo..",
        "..oooooooooooo..",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    helper_worldtree: {
      palette: { o: "#132914", g: "#38c958", h: "#a8ff9e", b: "#784923", d: "#4f2c12", c: "#42f5e6" },
      grid: [
        "................",
        "....oooooooo....",
        "...oghhgghhgo...",
        "..oghhgcchhhgo..",
        "..ogggcbbcgggo..",
        "...oggbbbbggo...",
        "....oobbbboo....",
        "......obbbo.....",
        "......obbbo.....",
        ".....obbdbo.....",
        "....obbddbbbo...",
        "...obdd..ddbo...",
        "...ooo....ooo...",
        "................",
        "................",
        "................"
      ]
    },
    helper_stargiant: {
      palette: { o: "#121636", s: "#3b4c9e", h: "#9beeff", c: "#42f5e6", y: "#ffd230", d: "#21295c" },
      grid: [
        "................",
        "....oooooooo....",
        "...osssssssso...",
        "...osyysosyys...",
        "...osssssssso...",
        "..oosssccsssoo..",
        ".osssscwwcsssso.",
        ".ossssccccsssso.",
        ".ossddssssddssso",
        ".osso.ossso.osso",
        ".ooo..ossso..ooo",
        "......odddo.....",
        ".....oddooodo...",
        ".....ooo..ooo...",
        "................",
        "................"
      ]
    },
    helper_dimdragon: {
      palette: { o: "#140826", p: "#9333ea", c: "#38bdf8", h: "#f0abfc", w: "#ffffff", d: "#4c1d95" },
      grid: [
        "................",
        ".oo..........oo.",
        "oppo..oooo..oppo",
        "ocppodddddopppco",
        "odddocwwwwcodddo",
        ".ooo.oddddo.ooo.",
        "....ooddddoo....",
        "..ooppppppppoo..",
        ".oppccccccccppo.",
        ".oddddddddddddo.",
        "..ooo.oddo.ooo..",
        "......oddo......",
        ".....odddo......",
        "......ooo.......",
        "................",
        "................"
      ]
    },
    helper_cosmicguard: {
      palette: { o: "#0a1026", b: "#1d4ed8", c: "#67e8f9", y: "#fde047", w: "#ffffff", p: "#a855f7" },
      grid: [
        ".......yy.......",
        "......ywwy......",
        "....oooooooo....",
        "...obbbccbbbo...",
        "..obccwwwwccbo..",
        "..obbbccccbbbo..",
        ".ooppppppppppoo.",
        ".obbbbbbbbbbbbo.",
        ".obbbyyyyyybbbo.",
        "..obbbbbbbbbbo..",
        "...oobbbbbboo...",
        "....oobbbboo....",
        "......oooo......",
        "................",
        "................",
        "................"
      ]
    },
    helper_alldigger: {
      palette: { o: "#1a0a14", r: "#e11d48", y: "#ffe047", h: "#ffffff", p: "#c084fc", d: "#59112c" },
      grid: [
        "................",
        "..oooooooooooo..",
        ".oyyrrrrrrrrryo.",
        ".oyhrrrrrrrryho.",
        "..oorrwwwwrroo..",
        "...orwwhhwwro...",
        "...oppwwwwppo...",
        "....oppppppo....",
        "....oddddddo....",
        ".....oddddo.....",
        "......oddo......",
        "......oyyo......",
        ".......yy.......",
        ".......hh.......",
        "................",
        "................"
      ]
    },
    sealed_bedrock: {
      palette: { o: "#09070d", d: "#1a1524", s: "#2b2438", p: "#9333ea", h: "#e879f9" },
      grid: [
        "oooooooooooooooo",
        "odssddssssddssdo",
        "odphpsddddsphpso",
        "osphpddppddphpso",
        "osddsdphhpdsddso",
        "odddpphhhhppdddo",
        "osddphppppphddso",
        "osdpphsssshppdso",
        "osdpphsssshppdso",
        "osddphppppphddso",
        "odddpphhhhppdddo",
        "osddsdphhpdsddso",
        "osphpddppddphpso",
        "odphpsddddsphpso",
        "odssddssssddssdo",
        "oooooooooooooooo"
      ]
    },

    // Phase 3 追加ブロック11種
    cobblestone: {
      palette: { l: "#a5a5ad", s: "#82828a", S: "#64646c", d: "#47474f" },
      grid: [
        "llllllllssllllll",
        "lsssssssdsssdssS",
        "lsSSSSssdssllssS",
        "ddddddddsssssddd",
        "lllsssssddddssss",
        "lssSSSSSdsssllss",
        "lsssssssdsSSSSss",
        "ddddddddssssssss",
        "ssllssdddddddddd",
        "lsssssssdssllsss",
        "lsSSSSssdsSSSSss",
        "ssssssssssssssss",
        "ddddddddddssdddd",
        "lllsssssdsssssss",
        "lssSSSSsdsSSSSSd",
        "dddddddddddddddd"
      ]
    },
    copper_ore: {
      palette: { s: "#86868f", S: "#6e6e78", d: "#56565e", l: "#9e9ea8", o: "#e07943", O: "#43b595", h: "#f7ac7c" },
      grid: ORE_GRID
    },
    deepslate: {
      palette: { l: "#616675", s: "#484c59", S: "#353845", d: "#232530" },
      grid: [
        "llllssssSSssssll",
        "sssllssssSSsssss",
        "sSSsssddssssllss",
        "ddssssssSSssssdd",
        "ssssllssssssddss",
        "SSssssddSSssssss",
        "ssddssssssllssSS",
        "ssssSSssddssssss",
        "llssssssSSssddss",
        "ssddllssssssSSss",
        "ssssssddSSssssll",
        "SSssddssssllssss",
        "ssssSSssssssddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    emerald_ore: {
      palette: { s: "#6c6e78", S: "#545661", d: "#3d3f4a", l: "#8a8d99", o: "#38e864", O: "#1ba83e", h: "#b8ffcc" },
      grid: ORE_GRID
    },
    amethyst: {
      palette: { l: "#d7a3ff", s: "#9b52e0", S: "#732eb8", d: "#481c73" },
      grid: [
        "llllssssSSssssll",
        "ssllsssssSSsssss",
        "sllsssddssSSllss",
        "ddssssssSSssssdd",
        "ssssllssssssddss",
        "SSssssddSSssssss",
        "ssddssllssllssSS",
        "ssssSSllddssssss",
        "llssssssSSssddss",
        "ssddllssssssSSss",
        "ssssssddSSssssll",
        "SSssddssssllssss",
        "ssssSSssssssddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    netherrack: {
      palette: { l: "#ab4842", s: "#822e29", S: "#631e1a", d: "#42110f" },
      grid: [
        "llllssSSssllssSS",
        "ssllssddssssssll",
        "sSSssddssllssSSd",
        "ddssssSSssssddss",
        "ssllssddssSSssss",
        "SSssllssssssddss",
        "ssddssssllssSSss",
        "ssssSSssddssssll",
        "llssssssSSssddss",
        "ssddllssSSssssss",
        "ssssddssssllssSS",
        "SSssllssddssssss",
        "ssSSssssSSssddll",
        "ddssssllssddssss",
        "ssSSssddssssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    magma: {
      palette: { l: "#fff066", s: "#ff771c", S: "#d43500", d: "#591914" },
      grid: [
        "dddddssllssddddd",
        "ddddsSllllSsdddd",
        "ddssSSssssSSssdd",
        "dsSssddddddssSsd",
        "dsSsddddddddsSsd",
        "ssSdddddssdddSss",
        "sllsdssllllssdls",
        "sllsdsSllllSsdls",
        "dsSsdSSssssSSsSd",
        "ddssddddddddddss",
        "dddssSddddddsSsd",
        "ddssllssdddsslls",
        "ddsSllSsdddSllSd",
        "dddssssdddddsssd",
        "dddddddddddddddd",
        "dddddddddddddddd"
      ]
    },
    end_stone: {
      palette: { l: "#f7f4c6", s: "#ded99e", S: "#b8b279", d: "#8c8754" },
      grid: [
        "llllssssllssssll",
        "sssllssssllsssss",
        "sSSssddssssllsss",
        "ddssssssSSssssdd",
        "ssssllssSSssddss",
        "SSssssddssssllss",
        "ssddssssllssssSS",
        "ssssSSssddssssss",
        "llssssssSSssddss",
        "ssddllssssssSSss",
        "ssssssddSSssssll",
        "SSssddssssllssss",
        "ssssSSssssssddss",
        "ddssssllSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    obsidian: {
      palette: { l: "#6c439e", s: "#3e245e", S: "#26143d", d: "#12091f" },
      grid: [
        "llssssSSddssssll",
        "sllssSSdddssslls",
        "ssssSSddssssSSss",
        "ddssddssllssSSdd",
        "ssllssSSddddssss",
        "SSssssddddllssSS",
        "ssddssllssssddss",
        "ssssSSddssllssSS",
        "llssssSSddssssss",
        "ssddllssSSddddss",
        "ssssssddSSssssll",
        "SSssddssssllssss",
        "ssssSSssddssssss",
        "ddssssllSSddssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    cosmic_block: {
      palette: { l: "#ffffff", s: "#24306e", S: "#18204d", d: "#0d1230", c: "#52d1ff", p: "#ff6be6" },
      grid: [
        "ssssssssSSssssss",
        "ssslssssSSssscss",
        "sssssddsssssspss",
        "ddssssssSSssssdd",
        "sssspsssssssddss",
        "SSssssddSSssssss",
        "ssddssssssslssSS",
        "ssssSSssddssssss",
        "ccssssssSSssddss",
        "ssddssssssslSSss",
        "ssssssddSSsssspp",
        "SSssddssssllssss",
        "ssssSSssssssddss",
        "ddsssscsSSssssss",
        "ssSSssssddssSSdd",
        "ddddddSSddddddSS"
      ]
    },
    nebula_ore: {
      palette: { s: "#1e2247", S: "#151836", d: "#0c0e24", l: "#343b75", o: "#ff52d9", O: "#42f5e6", h: "#ffe866" },
      grid: ORE_GRID
    },

    // イベント3種
    tnt: {
      palette: { o: "#1f1210", r: "#e03428", d: "#9e1c14", w: "#f7f3eb", g: "#d4cfc5", b: "#141010" },
      grid: [
        "oooooooooooooooo",
        "orrrddrrrrddrrro",
        "orrrddrrrrddrrro",
        "orrrddrrrrddrrro",
        "orrrddrrrrddrrro",
        "owwwwwwwwwwwwwwo",
        "owbbbbwgbbbwbbwo",
        "owwbbwwgbbbwbbwo",
        "owwbbwwgbbbbbbwo",
        "owwbbwwgbbwbbbwo",
        "oggggggggggggggo",
        "orrrddrrrrddrrro",
        "orrrddrrrrddrrro",
        "orrrddrrrrddrrro",
        "oddddddddddddddo",
        "oooooooooooooooo"
      ]
    },
    golden_apple: {
      palette: { o: "#754600", s: "#543419", g: "#59a838", h: "#fff799", m: "#ffd029", d: "#c9840c" },
      grid: APPLE_GRID
    },
    enchanted_apple: {
      palette: { o: "#381459", s: "#6b389c", g: "#42f5e6", h: "#ffd9ff", m: "#cc52ff", d: "#7a1fa8" },
      grid: APPLE_GRID
    },

    // おたからずかん 30種
    treasure_1: { palette: { o: "#5c3b00", h: "#fff59e", m: "#ffd230", d: "#b87809" }, grid: TR_GRIDS.coin },
    treasure_2: { palette: { o: "#3d3328", h: "#f0e6d2", m: "#c7b89d", d: "#8c7d65" }, grid: TR_GRIDS.shell },
    treasure_3: { palette: { o: "#144519", h: "#a8ff9e", m: "#49c952", d: "#23802a" }, grid: TR_GRIDS.star },
    treasure_4: { palette: { o: "#4f2d08", h: "#ffe875", m: "#d69431", d: "#875214" }, grid: TR_GRIDS.orb },
    treasure_5: { palette: { o: "#471412", h: "#ff8c7a", m: "#d94136", d: "#8f1d15", g: "#ffd230" }, grid: TR_GRIDS.pot },
    treasure_6: { palette: { o: "#332e29", h: "#ffffff", m: "#e0d8c8", d: "#a69c8a" }, grid: TR_GRIDS.fang },
    treasure_7: { palette: { o: "#241d17", h: "#fff280", m: "#ffaa29", d: "#7a5329", g: "#ffe866" }, grid: TR_GRIDS.pot },
    treasure_8: { palette: { o: "#5c3900", h: "#fff8a8", m: "#ffd029", d: "#c47d0a", g: "#e03434" }, grid: TR_GRIDS.crown },
    treasure_9: { palette: { o: "#2b303a", h: "#ffffff", m: "#cfd6e3", d: "#7f8899" }, grid: TR_GRIDS.coin },
    treasure_10: { palette: { o: "#242429", h: "#b5b8c4", m: "#7a7e8a", d: "#4c505c", g: "#42f5e6" }, grid: TR_GRIDS.scroll },
    treasure_11: { palette: { o: "#102e4a", h: "#b8f2ff", m: "#36b8ff", d: "#146cb5" }, grid: TR_GRIDS.gem },
    treasure_12: { palette: { o: "#2b2016", h: "#ffe08c", m: "#c98b3c", d: "#784c18" }, grid: TR_GRIDS.coin },
    treasure_13: { palette: { o: "#3d2814", h: "#fff2cc", m: "#e0c489", d: "#a6854c", g: "#e03c3c" }, grid: TR_GRIDS.scroll },
    treasure_14: { palette: { o: "#1f242b", h: "#f2f5fa", m: "#aeb6c4", d: "#687080", g: "#ffcf33" }, grid: TR_GRIDS.crown },
    treasure_15: { palette: { o: "#4f0a12", h: "#ffb8c2", m: "#ff2e4d", d: "#a30f25" }, grid: TR_GRIDS.gem },
    treasure_16: { palette: { o: "#0a451a", h: "#b8ffd0", m: "#2ce065", d: "#118536" }, grid: TR_GRIDS.gem },
    treasure_17: { palette: { o: "#361154", h: "#f0c2ff", m: "#b64dff", d: "#681ca3" }, grid: TR_GRIDS.gem },
    treasure_18: { palette: { o: "#113d42", h: "#ffffff", m: "#42f5e6", d: "#ff6be6" }, grid: TR_GRIDS.gem },
    treasure_19: { palette: { o: "#450d07", h: "#fff075", m: "#ff5c1c", d: "#a81a0d", g: "#ffd230" }, grid: TR_GRIDS.orb },
    treasure_20: { palette: { o: "#4f2100", h: "#fff799", m: "#ffae19", d: "#c45300" }, grid: TR_GRIDS.fang },
    treasure_21: { palette: { o: "#522b00", h: "#fff8a8", m: "#ffd230", d: "#cc7a00" }, grid: TR_GRIDS.scroll },
    treasure_22: { palette: { o: "#4a0c0a", h: "#ffcf52", m: "#ff5226", d: "#9e1911", g: "#fff59e" }, grid: TR_GRIDS.crown },
    treasure_23: { palette: { o: "#0b2421", h: "#a8fff2", m: "#24b59e", d: "#115e52", p: "#181421", g: "#52ffe8" }, grid: TR_GRIDS.eye },
    treasure_24: { palette: { o: "#170d26", h: "#c494ff", m: "#6b38a8", d: "#321852" }, grid: TR_GRIDS.shell },
    treasure_25: { palette: { o: "#120821", h: "#e8b8ff", m: "#8c30d9", d: "#3f1169" }, grid: TR_GRIDS.fang },
    treasure_26: { palette: { o: "#242c47", h: "#ffffff", m: "#b8f7ff", d: "#52b8ff" }, grid: TR_GRIDS.star },
    treasure_27: { palette: { o: "#12214a", h: "#fff8b8", m: "#52d1ff", d: "#234ea8" }, grid: TR_GRIDS.orb },
    treasure_28: { palette: { o: "#191038", h: "#ffd4ff", m: "#a84dff", d: "#34227a", g: "#42f5e6" }, grid: TR_GRIDS.orb },
    treasure_29: { palette: { o: "#5c2700", h: "#ffffff", m: "#ffcf33", d: "#ff5c1c" }, grid: TR_GRIDS.star },
    treasure_30: { palette: { o: "#2e124a", h: "#ffffff", m: "#ffe047", d: "#ff52d9" }, grid: TR_GRIDS.star },
    ability_fever_time: {
      palette: { o: "#2c1b0e", g: "#f5c542", h: "#fff3a8", d: "#c98a1c", w: "#f7fbff", b: "#3b82f6" },
      grid: [
        "................",
        "......oooo......",
        ".....oghhgo.....",
        "......oooo......",
        "....ooggggoo....",
        "...oghwwwwhgo...",
        "..ogwwwbbwwwgo..",
        "..ogwwwbbwwwgo..",
        "..ogwwwbbbbbgo..",
        "..ogwwwwwwwwgo..",
        "..ogwwwwwwwdgo..",
        "...ogdwwwwdgo...",
        "....ooddddoo....",
        "......oooo......",
        "................",
        "................"
      ]
    },
    ability_fever_power: {
      palette: { o: "#2e1608", g: "#ffd230", h: "#fff7ad", d: "#d97a14", s: "#5a3921", l: "#56d63b", p: "#d45bff" },
      grid: [
        ".......oo.......",
        "......ossoo.....",
        ".....o.olllo....",
        "..p...ossoo..p..",
        "...oooggggooo...",
        "..oghhggggggdo..",
        ".oghhggggggggdo.",
        ".oghgggggghggdo.",
        ".oggggggghhggdo.",
        ".oggggggghgggdo.",
        ".ogggggggddggdo.",
        "..oggggggddddo..",
        "..oodggddggdoo..",
        "...oooodddooo...",
        ".p............p.",
        "................"
      ]
    },
    torch: {
      palette: { o: "#2c1708", w: "#fffae0", y: "#ffd230", f: "#ff781f", d: "#7a4a24", l: "#a66b38" },
      grid: [
        "................",
        ".......yy.......",
        "......ywwy......",
        "......ywwy......",
        "......fyyf......",
        "......offo......",
        "......ollo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oooo......",
        "................"
      ]
    },
    mini_crown: {
      palette: { o: "#382105", g: "#ffd230", h: "#fff7ad", d: "#c98a14", r: "#ff3b5c", c: "#42f5e6" },
      grid: [
        "................",
        "................",
        "................",
        ".oo...oooo...oo.",
        ".oho..ohho..ogo.",
        ".ohoooohhoooogo.",
        ".ohggggggggggdo.",
        ".ogrcggggggcrdo.",
        ".ogggggggggggdo.",
        ".oddddddddddddo.",
        ".oooooooooooooo.",
        "................",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    ability_combo: {
      palette: { o: "#1f122b", y: "#ffe047", w: "#ffffff", f: "#ff7b1c", c: "#4cc9ff" },
      grid: [
        "................",
        ".........oooo...",
        "........owyyo...",
        ".......owyyo....",
        "......owyyfo....",
        "....oowyyfoo....",
        "...owyyyyyfo....",
        "..oowwwyyfo.....",
        "..ooooooyyo.....",
        "......oyyfo.....",
        ".....oyyfo...c..",
        "....oyyfo...cc..",
        "...oyyoo....c...",
        "...ooo..........",
        "..c.............",
        "................"
      ]
    },
    ability_apple_freq: {
      palette: { o: "#2c1108", r: "#e63946", h: "#ff99a8", s: "#5a3921", l: "#58c945", c: "#4cc9ff" },
      grid: [
        "........oo......",
        "...c...ossoo..c.",
        "..c...o.olllo..c",
        ".c.....ossoo...c",
        "....oooorrrooo..",
        "...orhhrrrrrro..",
        "..orhhrrrrrrrro.",
        "..orhrrrrrrrrro.",
        "..orrrrrrrrrrro.",
        "..orrrrrrrrrrro.",
        "...orrrrrrrrro..",
        "...orrrrrrrrro..",
        "....oorrrrooo...",
        "......oooo......",
        "..c..........c..",
        "................"
      ]
    },
    ability_tnt_power: {
      palette: { o: "#260c08", r: "#d62828", w: "#f5f5f5", d: "#8c1818", y: "#ffd230", f: "#ff781f" },
      grid: [
        ".......yff......",
        "......ywwfy.....",
        "...oooooooooo...",
        "..orrrrrrrrrro..",
        "..orrrrrrrrrro..",
        "..owwwwwwwwwwo..",
        "..owowwowowwwo..",
        "..owowowwowwwo..",
        "..owwwwwwwwwwo..",
        "..oddddddddddo..",
        "..odrrrrrrrrdo..",
        "..oddddddddddo..",
        "...oooooooooo...",
        "..f..........y..",
        "................",
        "................"
      ]
    },
    ability_tnt_freq: {
      palette: { o: "#260c08", r: "#d62828", w: "#ffffff", c: "#4cc9ff", y: "#ffd230" },
      grid: [
        "................",
        ".ccc....oo......",
        "..ccc..oyyo.....",
        "....ooooooooo...",
        ".cc.orrrrrrro...",
        "....orrrrrrro...",
        "..c.owwwwwwwo...",
        "....owowowwwo...",
        ".cc.owwwwwwwo...",
        "....orrrrrrro...",
        "....orrrrrrro...",
        "....ooooooooo...",
        "....c.......c...",
        "................",
        "................",
        "................"
      ]
    },
    ability_treasure_rate: {
      palette: { o: "#1b1429", g: "#ffd230", h: "#fff7ad", c: "#42f5e6", b: "#2388c9" },
      grid: [
        "......oooo......",
        "....ooghhgoo....",
        "...oghgggggho...",
        "..oghggoooggho..",
        "..oggoccccoggo..",
        ".oggocchhhcoggo.",
        ".oggocchbbcoggo.",
        ".oghocchbbcoggo.",
        ".oggocbbbbcoggo.",
        "..oggoccccoggo..",
        "..oggdgooogggo..",
        "...ogdggggggo...",
        "....ooddddoo....",
        "......oooo......",
        "................",
        "................"
      ]
    },
    ability_helper_cheer: {
      palette: { o: "#2c1708", g: "#ffd230", h: "#fff7ad", r: "#ff4d6d", w: "#ffffff", s: "#7a4a24" },
      grid: [
        "................",
        ".....ooooooo....",
        "....orrrrrrro...",
        "....orwwwwrro...",
        "....orwhwwrro...",
        "....orrrrrrro...",
        "....orgggrrro...",
        "....ooooooooo...",
        "....osso........",
        "....osso....g...",
        "....osso...ggg..",
        "....osso....g...",
        "....osso........",
        "....oooo........",
        "................",
        "................"
      ]
    },
    ability_crit_damage: {
      palette: { o: "#290909", r: "#ff2e4c", f: "#ff8c1a", y: "#ffe047", w: "#ffffff", d: "#7a1424" },
      grid: [
        ".............ooo",
        "............owwo",
        "...........owwyo",
        "..........owwyfo",
        ".........owwyfro",
        "........owwyfro.",
        "....oo.owwyfro..",
        "....oyowwyfro...",
        ".....oyyyfro....",
        "....ooyyfro.....",
        "...odwooyoo.....",
        "..oddwo..yo.....",
        ".odddo..........",
        ".oooo...........",
        "................",
        "................"
      ]
    },
    ability_hp_reduce: {
      palette: { o: "#0f241c", g: "#38d97c", h: "#a8ffcf", d: "#1a7a4a", y: "#ffd230" },
      grid: [
        "......oooo......",
        ".....oyhhgo.....",
        "....oyggggyo....",
        "...oooggggooo...",
        "..oghhggggggdo..",
        "..oghghhhhggdo..",
        "..ogghggggggdo..",
        "..ogggggggggdo..",
        "..ogdddddddddo..",
        "...ogdddddddo...",
        "....ogdddddo....",
        ".....ogdddo.....",
        "......oggo......",
        ".......oo.......",
        "................",
        "................"
      ]
    },
    silverfish: {
      palette: { o: "#20242b", s: "#9aa4b2", l: "#cfd8e3", d: "#5c6470", e: "#ff3838" },
      grid: [
        "................",
        "................",
        "....oo..........",
        "...ollooo.......",
        "..olelsssooo....",
        "..olssssddssso..",
        ".oossdsssddssso.",
        ".olssddssddsdss.",
        "..ossddssddssdd.",
        "...oossssddssso.",
        ".....oooosssooo.",
        "........oooo....",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    ability_tablet_basic: {
      palette: { o: "#1a241c", s: "#6e7a72", h: "#99aba0", d: "#434c46", g: "#58c945", l: "#a8ff9e" },
      grid: [
        "................",
        "...oooooooooo...",
        "..ohhhhhhhhhdo..",
        "..ohssgllgssdo..",
        "..ohssgddgssdo..",
        "..ohssggggssdo..",
        "..odssgllgssdo..",
        "..odssgddgssdo..",
        "..odssggggssdo..",
        "..odssssssssdo..",
        "..odssgllgssdo..",
        "..oddddddddddo..",
        "...oooooooooo...",
        "................",
        "................",
        "................"
      ]
    },
    ability_tablet_mid: {
      palette: { o: "#121a2e", s: "#3c5480", h: "#6a8ec7", d: "#233354", g: "#42f5e6", l: "#b8fff8" },
      grid: [
        "................",
        "...oooooooooo...",
        "..ohhhhhhhhhdo..",
        "..ohsgllllgsdo..",
        "..ohsgddddgsdo..",
        "..ohssggggssdo..",
        "..odsgllllgsdo..",
        "..odssgddgssdo..",
        "..odssggggssdo..",
        "..odsgllllgsdo..",
        "..odssggggssdo..",
        "..oddddddddddo..",
        "...oooooooooo...",
        "................",
        "................",
        "................"
      ]
    },
    ability_tablet_master: {
      palette: { o: "#24112e", s: "#6b3894", h: "#b56eff", d: "#3c1a59", g: "#ffd230", l: "#fff7ad" },
      grid: [
        "................",
        "...oooooooooo...",
        "..ohggggggggho..",
        "..ohsllllllsdo..",
        "..ohslgggglsdo..",
        "..ohslgllglsdo..",
        "..odslgggglsdo..",
        "..odssggggssdo..",
        "..odslgllglsdo..",
        "..odssggggssdo..",
        "..odsgllllgsdo..",
        "..oddddddddddo..",
        "...oooooooooo...",
        "................",
        "................",
        "................"
      ]
    },
    soul_torch: {
      palette: { o: "#101b2e", w: "#e6ffff", y: "#42f5e6", f: "#1d8cff", d: "#5c3d24", l: "#8c5c34" },
      grid: [
        "................",
        ".......yy.......",
        "......ywwy......",
        "......ywwy......",
        "......fyyf......",
        "......offo......",
        "......ollo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oldo......",
        "......oooo......",
        "................"
      ]
    },
    mimic_chest: {
      palette: { o: "#2c1a04", h: "#fff799", g: "#ffd230", d: "#b87809", s: "#d9dadf", r: "#ff2e4d", b: "#18141c", w: "#ffffff" },
      grid: [
        "................",
        "..oooooooooooo..",
        ".ohhhhhhhhhhhgo.",
        ".ogggggggggggdo.",
        ".ogggsssssgggdo.",
        ".ogggsbbbsgggdo.",
        ".oooooooooooooo.",
        ".odddssssssdddo.",
        ".odbbbwbbwbbbdo.",
        ".odddwddddwdddo.",
        ".odddrrrrrrdddo.",
        ".ogggggggggggdo.",
        ".oddddddddddddo.",
        "..oooooooooooo..",
        "................",
        "................"
      ]
    },
    rainbow_creeper: {
      palette: { o: "#14101c", r: "#ff4d6d", y: "#ffe047", g: "#48e662", c: "#42f5e6", b: "#6b7cff", p: "#e066ff", k: "#181421" },
      grid: [
        "................",
        "....oooooooo....",
        "...orrrrryyyo...",
        "...orkkrykkyo...",
        "...oykkygkkyo...",
        "...occckkccco...",
        "...obbkkkkbbo...",
        "...oppkoookpo...",
        "....oooooooo....",
        "....orrrrrro....",
        "....oyyyyyyo....",
        "....oggggggo....",
        "...ooccccccoo...",
        "...obbboobbbo...",
        "...opppoopppo...",
        "...oooo..oooo..."
      ]
    }
  };

  // おたからずかん 31〜100（16形状×23パレットの固有組み合わせで全種異なる見た目）
  (function registerExtendedTreasureSprites() {
    var gridKeys = [
      "sword", "robot", "fossil", "crystal", "relic", "meteor",
      "coin", "shell", "gem", "crown", "pot", "eye", "star", "orb", "fang", "scroll"
    ];
    var palettes = [
      { o: "#381c0e", h: "#f7c499", m: "#b55d35", d: "#6e341b", g: "#ffd230", p: "#4cc9ff" },
      { o: "#1a2b14", h: "#d8ffb8", m: "#5cb83c", d: "#2c6b1c", g: "#ffe866", p: "#8be0ff" },
      { o: "#11223b", h: "#b8e6ff", m: "#3685d6", d: "#19457a", g: "#ffd230", p: "#ff6be6" },
      { o: "#3b172c", h: "#ffc2e2", m: "#d9468f", d: "#7a1c4d", g: "#fff08a", p: "#42f5e6" },
      { o: "#2b2412", h: "#fff3b8", m: "#cfa134", d: "#785712", g: "#58c945", p: "#ff591c" },
      { o: "#1b2e2b", h: "#b8fff2", m: "#2db8a3", d: "#136357", g: "#ffd230", p: "#cc52ff" },
      { o: "#2b163b", h: "#e8c2ff", m: "#9845d9", d: "#4c1a78", g: "#42f5e6", p: "#ffe047" },
      { o: "#3d1212", h: "#ffb8b8", m: "#e03838", d: "#821414", g: "#ffe866", p: "#ffffff" },
      { o: "#1e262e", h: "#e4edf5", m: "#7e90a3", d: "#42505e", g: "#ffae19", p: "#42f5e6" },
      { o: "#332211", h: "#ffe0b2", m: "#c98648", d: "#75461b", g: "#4cc9ff", p: "#ff4d6d" },
      { o: "#0f2e1d", h: "#a8ffd4", m: "#28c775", d: "#12693b", g: "#ffe047", p: "#ff52d9" },
      { o: "#241936", h: "#d1c2ff", m: "#6b52db", d: "#32227a", g: "#ffd230", p: "#48e662" },
      { o: "#3b1b0a", h: "#ffd199", m: "#eb6f26", d: "#943509", g: "#fff7ad", p: "#52d1ff" },
      { o: "#172736", h: "#c4ecff", m: "#45a5d9", d: "#1b557a", g: "#ff52d9", p: "#ffe047" },
      { o: "#2f2a15", h: "#f7f5c6", m: "#b5ad4e", d: "#615b20", g: "#42f5e6", p: "#ff6b4a" },
      { o: "#2e111f", h: "#ffd1e6", m: "#ba2d6b", d: "#661237", g: "#ffd230", p: "#9beeff" },
      { o: "#12212b", h: "#b8f7ff", m: "#2d8f9e", d: "#114952", g: "#ffcf33", p: "#ff8cff" },
      { o: "#29231d", h: "#f5efe6", m: "#9c9182", d: "#544c42", g: "#58c945", p: "#ffd230" },
      { o: "#300d26", h: "#ffb8f5", m: "#d936c8", d: "#75146b", g: "#42f5e6", p: "#ffffff" },
      { o: "#181d38", h: "#c7d4ff", m: "#4e63cc", d: "#232e73", g: "#ffe866", p: "#ff5c1c" },
      { o: "#2b2b10", h: "#f0ff99", m: "#9ec924", d: "#4e6b0b", g: "#ff4d6d", p: "#42f5e6" },
      { o: "#261212", h: "#ffc9b8", m: "#b84f39", d: "#612114", g: "#42f5e6", p: "#ffe047" },
      { o: "#101e24", h: "#d4ffff", m: "#48b5c4", d: "#1b5963", g: "#ff52d9", p: "#ffe875" }
    ];
    for (var i = 0; i < 70; i++) {
      var id = "treasure_" + (31 + i);
      SPRITE_DEFS[id] = {
        palette: palettes[i % palettes.length],
        grid: TR_GRIDS[gridKeys[i % gridKeys.length]]
      };
    }
  })();

  function buildSpriteCanvas(id) {
    var def = SPRITE_DEFS[id];
    if (!def) {
      return null;
    }

    var canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (var y = 0; y < 16; y++) {
      var row = def.grid[y] || "";
      for (var x = 0; x < 16; x++) {
        var ch = row[x];
        if (!ch || ch === ".") {
          continue;
        }
        var color = def.palette[ch];
        if (!color) {
          continue;
        }
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    return canvas;
  }

  function getSpriteCanvas(id) {
    if (!cache[id]) {
      cache[id] = buildSpriteCanvas(id);
    }
    return cache[id];
  }

  function buildFlippedSpriteCanvas(id) {
    var def = SPRITE_DEFS[id];
    if (!def) {
      return null;
    }

    var canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (var y = 0; y < 16; y++) {
      var row = def.grid[y] || "";
      for (var x = 0; x < 16; x++) {
        var ch = row[x];
        if (!ch || ch === ".") {
          continue;
        }
        var color = def.palette[ch];
        if (!color) {
          continue;
        }
        ctx.fillStyle = color;
        ctx.fillRect(15 - x, y, 1, 1);
      }
    }

    return canvas;
  }

  function getFlippedSpriteCanvas(id) {
    if (!flippedCache[id]) {
      flippedCache[id] = buildFlippedSpriteCanvas(id);
    }
    return flippedCache[id];
  }

  function getSpriteDataUrl(id, scale) {
    var s = scale || 2;
    var key = id + "_" + s;
    if (dataUrlCache[key]) {
      return dataUrlCache[key];
    }

    var src = getSpriteCanvas(id);
    if (!src) {
      return "";
    }

    var out = document.createElement("canvas");
    out.width = 16 * s;
    out.height = 16 * s;
    var ctx = out.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0, out.width, out.height);

    var url = out.toDataURL();
    dataUrlCache[key] = url;
    return url;
  }

  return {
    getSpriteCanvas: getSpriteCanvas,
    getFlippedSpriteCanvas: getFlippedSpriteCanvas,
    getSpriteDataUrl: getSpriteDataUrl
  };
})();
