(function () {
  const V = (window.Valdria = window.Valdria || {});

  // Legenda (andáveis):  .  chão   ,  caminho   "  erva alta (encontros)   f  flores   r  tapete
  // Legenda (sólidos):   T  árvore   H  casa   S  casa de pedra   D  porta   ~  água
  //                      #  muro   P  pilar   o  rocha   W  poço   L  braseiro
  function grid(linhas) {
    return linhas.map(function (linha) { return linha.split(""); });
  }

  V.ZONAS = {
    brumalva: {
      id: "brumalva",
      nome: "Brumalva",
      bioma: "vila",
      spawn: { x: 20, y: 16, dir: "cima" },
      tiles: grid([
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T..........................................T",
        "T..HHHHH........ooo.........HHHHH...TTTT...T",
        "T..HHHHH........ooo.........HHHHH...T..T...T",
        "T..HHHHH....................HHHHH...T..T...T",
        "T..HHDHH......SSSSS.........HHDHH...TD.T...T",
        "T....,,.......SSSSS...........,,...........T",
        "T....,,.......SSDSS....f......,,....f......T",
        "T....,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,....T",
        "T......,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,......T",
        "T.SSSS...,,,,,,,,,,,,,W,,,,,,,,,,,,,..HHHH.T",
        "T.SSSS...,,,,,,,,,,,,,,,,,,,,,,,,,,..HHHHH.T",
        "T.SDSS....,,,,,,,,,,,,,,,,,,,,,,,,,..HHDHH.T",
        "T..,,......,,,,,,,,,,,,,,,,,,,,,,,.......,,T",
        "T..........,,,,,,,,,,,,,,,,,,,,,,,.........T",
        "Tf....HHHH.,,,,,,,,,,,,,,,,,,,,,,,..~~~~.f.T",
        "T.....HDHH.,,,,,,,,,,,,,,,,,,,,,,,..~~~~...T",
        "T......,,..,,,,,,,,,,,,,,,,,,,,,,,.........T",
        "T.~~~~.....,,,,,,,,,,,,,,,,,,,,,,,....o....T",
        "T.~~~~.\"\"\",,,,,,,,,,,,,,,,,,,,,,,,\"\"\"\"\"....T",
        "T.....\"\"\"\"\".,,,,,,,,,,,,,,,,,,,,,.\"\"\"\"\"....T",
        "T.....\"\"\"\"\"..,,,,,,,,,,,,,,,,,,,..\"\"\"\".....T",
        "T......\"\"\"\"...,,,,,,,,,,,,,,,,,..\"\"\"\"......T",
        "T...HHHH.......,,,,,,,,,,,,,,......HHHH....T",
        "T...HDHH.......,,,,,,,,,,,,,,......HDHH....T",
        "T....,,........,,,,,,,,,,,,,,........,,....T",
        "T..............,,,,,,,,,,,,,,..............T",
        "T....f.........,,,,,,,,,,,,,,........f.....T",
        "T.......\"\"\"\"\"\"\",,,,,,,,,,,,,,\"\"\"\"\"\"........T",
        "T......\"\"\"\"\"\"\"\",,,,,,,,,,,,,,\"\"\"\"\"\"\".......T",
        "T..............,,,,,,,,,,,,,,..............T",
        "T.............,,,,,,,,,,,,,,,..............T",
        "T.............,,,,,,,,,,,,,,,..............T",
        "TTTTTTTTTTTTTT,,TTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      ]),
      portais: [
        { x: 14, y: 33, para: "bosque", tx: 18, ty: 1, dir: "baixo", requerFlag: "se_apresentou", bloqueio: "Fale com Maela antes de seguir ao bosque." },
        { x: 15, y: 33, para: "bosque", tx: 18, ty: 1, dir: "baixo", requerFlag: "se_apresentou", bloqueio: "Fale com Maela antes de seguir ao bosque." },
      ],
      encontros: ["lodo", "corvos", "ratos", "teias"],
      chanceEncontro: 0.1,
    },
    bosque: {
      id: "bosque",
      nome: "Bosque Névoa",
      bioma: "bosque",
      spawn: { x: 18, y: 1, dir: "baixo" },
      tiles: grid([
        "TTTTTTTTTTTTTTTTTT,TTTTTTTTTTTTTTTTTTTT",
        "T.................,...................T",
        "T......f..........,......f............T",
        "T....\"\"...........,..............o....T",
        "T....\"\"...........,...................T",
        "T.................,...................T",
        "T.........TT......,........T..........T",
        "T....\"\"\"..........,.....\"\"\"...........T",
        "T....\"\"\"..........,.....\"\"\"...........T",
        "T.................,...................T",
        "T....o......~~~,,,,,,,,,,,,,,,,,,,,,,,,",
        "T...........~~~...,...................T",
        "T..\"\".............,............f......T",
        "T..\"\".............,.....\"\"\"...........T",
        "T.................,.....\"\"............T",
        "T...HHHH..........,..........TT.......T",
        "T...HDHH..........,...................T",
        "T....,,...........,....o..............T",
        "T......\"\"\"\"\"......,......\"\"\"\"\"........T",
        "T......\"\"\"\"\"......,......\"\"\"\"\"........T",
        "T.................,...................T",
        "T....o............,...........f.......T",
        "T..\"\"\"\"\"..........,.........\"\"\"\"\".....T",
        "T..\"\"\"\"\"..........,.........\"\"\"\"\".....T",
        "T.................,...................T",
        "T.........TT......,.....TT............T",
        "T.................,...................T",
        "T......\"\"\"\"\"......,......\"\"\"\"\"........T",
        "T......\"\"\"\"\"......,......\"\"\"\"\"........T",
        "T.................,...................T",
        "T.................,...................T",
        "T.................,...................T",
        "TTTTTTTTTTTTTTTTTT,TTTTTTTTTTTTTTTTTTTT",
      ]),
      portais: [
        { x: 18, y: 0, para: "brumalva", tx: 15, ty: 32, dir: "cima" },
        { x: 18, y: 32, para: "campo", tx: 15, ty: 1, dir: "baixo", requerFlag: "memoria_mata", bloqueio: "O campo só se abre depois da lembrança do primeiro pacto, no círculo de raízes." },
        { x: 38, y: 10, para: "costa", tx: 1, ty: 8, dir: "direita", requerFlag: "fragmento_mata", bloqueio: "A costa só se abre depois do santuário." },
      ],
      encontros: ["lodo", "corvos", "emboscada", "teias", "guarda_nevoa"],
      chanceEncontro: 0.14,
    },
    campo: {
      id: "campo",
      nome: "Campo de Valdria",
      bioma: "campo",
      spawn: { x: 15, y: 1, dir: "baixo" },
      tiles: grid([
        "TTTTTTTTTTTTTTT,TTTTTTTTTTTTTTTT",
        "T..............,...............T",
        "T..TT..........,............TT.T",
        "T....\"\"\"......,,,.....\"\"\"......T",
        "T....\"\"\"......,,,.....\"\"\"......T",
        "T.......o.....,,,..............T",
        "T.............,,,......o.......T",
        "T....\"\"\"\"\"....,,,....\"\"\"\"\".....T",
        "T....\"\"\"\"\"....,,,....\"\"\"\"\".....T",
        "T.............,,,..............T",
        "T...\"\"\".......,,,.......\"\"\"....T",
        "T...\"\"........,,,.......\"\".....T",
        "T.............~~~..............T",
        "T......f......~~~.......f......T",
        "T.....o.......,,,........o.....T",
        "T.......\"\"\"...,,,...\"\"\"........T",
        "T.......\"\"....,,,...\"\".........T",
        "T.............,,,..............T",
        "T..\"\"\"\".......,,,......\"\"\"\"....T",
        "T..\"\"\"\".......,,,......\"\"\"\"....T",
        "T.TT..........,,,...........TT.T",
        "T..............,...............T",
        "T..............,...............T",
        "T..............,...............T",
        "TTTTTTTTTTTTTTT,TTTTTTTTTTTTTTTT",
      ]),
      portais: [
        { x: 15, y: 0, para: "bosque", tx: 18, ty: 31, dir: "cima" },
        { x: 15, y: 24, para: "ruinas", tx: 15, ty: 1, dir: "baixo", requerFlag: "passagem_campo", bloqueio: "Orna ainda não abriu a estrada das ruínas. Fale com ela no marco do campo." },
      ],
      encontros: ["lodo", "corvos", "matilha", "teias", "espantalho"],
      chanceEncontro: 0.15,
    },
    costa: {
      id: "costa",
      nome: "Costa das Brumas",
      bioma: "costa",
      spawn: { x: 1, y: 8, dir: "direita" },
      tiles: grid([
        "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
        "T...........,,,,,,,,,,,,,,.....T",
        "T....f......,,,,,,,,,,f,,,.....T",
        "T...........,,,,,,,,,,,,,,.....T",
        "T...\"\"......,,,,,,,,,,,,,,.....T",
        "T...\"\"......,,,,,~~,,,,,,,.....T",
        "T...........,,,,,~~,,,,,,,.....T",
        ",,..........,,,,,,,,,,,,,,.....T",
        ",,....o.....,,,,,,,,,,,,o,.....T",
        ",,..........,,,,,,,,,,,,,,.....T",
        "T.~~~~~~~~..,,,,,,,,,,,,,,.....T",
        "T.~~~~~~~~..,,,,,,,,,,,,,,.....T",
        "T.~~~~~~~~..,,,,,,\"\",,,,,,.....T",
        "T.~~~~~~~~..,,,,,,,,,,,,,,.....T",
        "T....f......,,,,,,,,,,f,,,.....T",
        "T...........,,,,,,,,,,,,,,.....T",
        "TTTTTTTTTTTT,TTTTTTTTTTTTTTTTTTT",
      ]),
      portais: [
        { x: 0, y: 7, para: "bosque", tx: 37, ty: 10, dir: "esquerda" },
        { x: 0, y: 8, para: "bosque", tx: 37, ty: 10, dir: "esquerda" },
        { x: 0, y: 9, para: "bosque", tx: 37, ty: 10, dir: "esquerda" },
        { x: 12, y: 16, para: "bosque", tx: 18, ty: 31, dir: "cima" },
      ],
      encontros: ["corvos", "maresia", "teias", "maresia"],
      chanceEncontro: 0.13,
    },
    ruinas: {
      id: "ruinas",
      nome: "Ruínas de Thalos",
      bioma: "ruina",
      spawn: { x: 15, y: 1, dir: "baixo" },
      tiles: grid([
        "###############,###############",
        "#..............,..............#",
        "#...PP.........,..........PP..#",
        "#...PP....o....,.....o....PP..#",
        "#.............,,,.............#",
        "#.....##......,.,.......##....#",
        "#.....#\"......,.,.......\"#....#",
        "#.....\"\".....,,,......\"\"......#",
        "#..............,..............#",
        "#...P.....o....,.....o.....P..#",
        "#..............,..............#",
        "#...\"\".......,,,........\"\"....#",
        "#.............,,,.............#",
        "#.....##.....,,,......##......#",
        "#.....#......,,,.......#......#",
        "#............,,,..............#",
        "#...\"\".......,,,........\"\"....#",
        "#............,,,..............#",
        "######.......,,,........#######",
        "###############,###############",
      ]),
      portais: [
        { x: 15, y: 0, para: "campo", tx: 15, ty: 23, dir: "cima" },
        { x: 15, y: 19, para: "minas", tx: 15, ty: 1, dir: "baixo", requerFlag: "arquivo_thalos", bloqueio: "O arquivo de Thalos ainda guarda uma verdade necessária para descer às minas." },
      ],
      encontros: ["guarda", "estilhacos", "teias", "guarda"],
      chanceEncontro: 0.14,
    },
    minas: {
      id: "minas",
      nome: "Minas do Eco",
      bioma: "mina",
      spawn: { x: 15, y: 1, dir: "baixo" },
      tiles: grid([
        "###############,################",
        "#.oo...........,............oo.#",
        "#.............,,,..............#",
        "#...PP........,,,.........PP...#",
        "#...PP..\"\"....,,,.....\"\"..PP...#",
        "#.............,,,..............#",
        "#....\"\"\"......,,,.....\"\"\"......#",
        "#.............,,,..............#",
        "#.......##....,,,.....##.......#",
        "#.......#.....,,,......#.......#",
        "#.............,,,..............#",
        "#..o..........,,,...........o..#",
        "#.............,,,..............#",
        "#......\"\".....,,,......\"\"......#",
        "#.............,,,..............#",
        "#...PP........,,,.........PP...#",
        "#.............,,,..............#",
        "#.....####.....,......####.....#",
        "#..............,...............#",
        "###############,################",
      ]),
      portais: [
        { x: 15, y: 0, para: "ruinas", tx: 15, ty: 18, dir: "cima" },
        { x: 15, y: 19, para: "castelo", tx: 11, ty: 1, dir: "baixo", requerFlag: "passagem_minas", bloqueio: "O Eco de Pedra ainda fecha o túnel do castelo." },
      ],
      encontros: ["guarda", "morcegos", "estilhacos", "morcegos"],
      chanceEncontro: 0.16,
    },
    castelo: {
      id: "castelo",
      nome: "Castelo Aerion",
      bioma: "castelo",
      spawn: { x: 11, y: 1, dir: "baixo" },
      tiles: grid([
        "##########rrrr##########",
        "#L.......rrrr........L.#",
        "#....P...rrrr....P.....#",
        "#........rrrr..........#",
        "#....P...rrrr....P.....#",
        "#L.......rrrr........L.#",
        "#........rrrr..........#",
        "####.##..rrrr..##.######",
        "#........rrrr..........#",
        "#....P...rrrr....P.....#",
        "#........rrrr..........#",
        "#L......rrrrrr.......L.#",
        "#.......rrrrrr.........#",
        "#....P..rrrrrr...P.....#",
        "#.......rrrrrr.........#",
        "#L......rrrrrr.......L.#",
        "#.......rrrrrr.........#",
        "#.......rrrrrr.........#",
        "########################",
      ]),
      portais: [
        { x: 11, y: 0, para: "minas", tx: 15, ty: 18, dir: "cima" },
        { x: 12, y: 0, para: "minas", tx: 15, ty: 18, dir: "cima" },
      ],
      encontros: ["estilhacos_sala", "guarda", "morcegos"],
      chanceEncontro: 0.12,
    },
  };

  V.zonaPorId = function (id) {
    return V.ZONAS[id] || V.ZONAS.brumalva;
  };

  const ANDAVEL = { ".": 1, ",": 1, "\"": 1, f: 1, r: 1 };

  V.tileEm = function (zona, x, y) {
    if (!zona || y < 0 || x < 0 || y >= zona.tiles.length || x >= zona.tiles[0].length) return null;
    return zona.tiles[y][x];
  };

  V.tileAndavel = function (zona, x, y) {
    return !!ANDAVEL[V.tileEm(zona, x, y)];
  };

  V.tileErva = function (zona, x, y) {
    return V.tileEm(zona, x, y) === "\"";
  };

  V.tileFlor = function (zona, x, y) {
    return V.tileEm(zona, x, y) === "f";
  };

  V.tileAgua = function (zona, x, y) {
    return V.tileEm(zona, x, y) === "~";
  };

  V.tilePoco = function (zona, x, y) {
    return V.tileEm(zona, x, y) === "W";
  };

  V.portalEm = function (zona, x, y) {
    if (!zona || !zona.portais) return null;
    return zona.portais.find(function (p) { return p.x === x && p.y === y; }) || null;
  };

  function tilesCasa() {
    return grid([
      "#########",
      "#.......#",
      "#..rr...#",
      "#.......#",
      "#...L...#",
      "#.......#",
      "####D####",
    ]);
  }

  function registrarCasa(id, nome, exteriorId, dx, dy, hub) {
    const ix = 4;
    const iy = 6;
    V.ZONAS[id] = {
      id: id,
      nome: nome,
      bioma: "castelo",
      interior: true,
      hub: hub || "praca",
      exterior: exteriorId,
      spawn: { x: ix, y: iy - 1, dir: "cima" },
      tiles: tilesCasa(),
      portais: [
        { x: ix, y: iy, para: exteriorId, tx: dx, ty: dy + 1, dir: "baixo", porta: true },
      ],
      encontros: [],
      chanceEncontro: 0,
    };
    const zonaExt = V.ZONAS[exteriorId];
    if (!zonaExt.portais) zonaExt.portais = [];
    zonaExt.portais.push({
      x: dx, y: dy, para: id, tx: ix, ty: iy - 1, dir: "cima", porta: true,
    });
  }

  // Portas de Brumalva e cabana do bosque
  registrarCasa("casa_pinheiro", "Casa do pinheiro", "brumalva", 5, 5);
  registrarCasa("casa_nessa", "Cabana de Nessa", "brumalva", 30, 5);
  registrarCasa("casa_moinho", "Moinho de Elias", "brumalva", 37, 5);
  registrarCasa("casa_pacto", "Casa do pacto", "brumalva", 16, 7);
  registrarCasa("casa_ferraria", "Ferraria de Bram", "brumalva", 3, 12);
  registrarCasa("casa_estalagem", "Estalagem do Véu", "brumalva", 39, 12);
  registrarCasa("casa_cisterna", "Casa da cisterna", "brumalva", 7, 16);
  registrarCasa("casa_jardim", "Casa do jardim", "brumalva", 5, 24);
  registrarCasa("casa_iria", "Casa de Iria", "brumalva", 36, 24);
  registrarCasa("casa_bosque", "Cabana do bosque", "bosque", 5, 14, "mata_trilha");
})();
