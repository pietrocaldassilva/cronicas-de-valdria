(function () {
  const V = (window.Valdria = window.Valdria || {});

  const PERFIS = {
    facil: {
      id: "facil",
      nome: "Fácil",
      nomeEn: "Easy",
      resumo: "Inimigos mais fracos, mais XP e moedas, fuga e encontros mais brandos.",
      resumoEn: "Weaker foes, more XP and coins, easier flee and fewer grass fights.",
      inimigoHp: 0.82,
      inimigoAtk: 0.85,
      inimigoDef: 0.9,
      inimigoMag: 0.85,
      inimigoSpd: 0.95,
      xp: 1.35,
      ouro: 1.3,
      encontro: 0.7,
      fugaBonus: 0.18,
      iaHab: 0.55,
      iaSuporte: 0.22,
      iaAoe: 0.35,
      ouroInicial: 32,
      itensExtra: [{ id: "seiva", qtd: 1 }, { id: "baga", qtd: 1 }, { id: "vaso_pacto", qtd: 2 }],
    },
    normal: {
      id: "normal",
      nome: "Normal",
      nomeEn: "Normal",
      resumo: "Equilíbrio clássico de Valdria.",
      resumoEn: "The classic Valdria balance.",
      inimigoHp: 1,
      inimigoAtk: 1,
      inimigoDef: 1,
      inimigoMag: 1,
      inimigoSpd: 1,
      xp: 1,
      ouro: 1,
      encontro: 1,
      fugaBonus: 0,
      iaHab: 0.78,
      iaSuporte: 0.35,
      iaAoe: 0.5,
      ouroInicial: 22,
      itensExtra: [],
    },
    dificil: {
      id: "dificil",
      nome: "Difícil",
      nomeEn: "Hard",
      resumo: "Inimigos duros, IA agressiva, menos perdão na fuga e na erva alta.",
      resumoEn: "Tough foes, aggressive AI, harsher flee odds and denser grass fights.",
      inimigoHp: 1.28,
      inimigoAtk: 1.22,
      inimigoDef: 1.12,
      inimigoMag: 1.18,
      inimigoSpd: 1.08,
      xp: 1.1,
      ouro: 0.9,
      encontro: 1.35,
      fugaBonus: -0.12,
      iaHab: 0.9,
      iaSuporte: 0.48,
      iaAoe: 0.62,
      ouroInicial: 16,
      itensExtra: [],
    },
  };

  V.DIFICULDADES = PERFIS;

  V.normalizarDificuldade = function (id) {
    if (id && PERFIS[id]) return id;
    return "normal";
  };

  V.perfilDificuldade = function (estadoOuId) {
    let id = estadoOuId;
    if (estadoOuId && typeof estadoOuId === "object") {
      id = estadoOuId.dificuldade;
      if (!id && V.config && V.config.dados) id = V.config.dados.dificuldadePreferida;
    }
    return PERFIS[V.normalizarDificuldade(id)] || PERFIS.normal;
  };

  V.nomeDificuldade = function (estadoOuId) {
    const p = V.perfilDificuldade(estadoOuId);
    const en = V.i18n && V.i18n.idioma === "en";
    return en ? p.nomeEn : p.nome;
  };

  V.resumoDificuldade = function (estadoOuId) {
    const p = V.perfilDificuldade(estadoOuId);
    const en = V.i18n && V.i18n.idioma === "en";
    return en ? p.resumoEn : p.resumo;
  };

  V.listarDificuldades = function () {
    return ["facil", "normal", "dificil"].map(function (id) { return PERFIS[id]; });
  };

  V.escalarInimigoPorDificuldade = function (inimigo, estado) {
    if (!inimigo) return inimigo;
    const p = V.perfilDificuldade(estado);
    function esc(v, m) { return Math.max(1, Math.round(Number(v || 1) * m)); }
    inimigo.hpMax = esc(inimigo.hpMax != null ? inimigo.hpMax : inimigo.hp, p.inimigoHp);
    inimigo.hp = inimigo.hpMax;
    inimigo.atk = esc(inimigo.atk, p.inimigoAtk);
    inimigo.def = Math.max(0, Math.round((inimigo.def || 0) * p.inimigoDef));
    inimigo.mag = esc(inimigo.mag, p.inimigoMag);
    inimigo.spd = esc(inimigo.spd, p.inimigoSpd);
    if (inimigo.manaMax != null) {
      inimigo.manaMax = Math.max(0, Math.round(inimigo.manaMax * (p.id === "dificil" ? 1.1 : p.id === "facil" ? 0.9 : 1)));
      inimigo.mana = inimigo.manaMax;
    }
    return inimigo;
  };

  V.chanceFugaDificuldade = function (estado, chanceBase) {
    const p = V.perfilDificuldade(estado);
    return Math.min(0.92, Math.max(0.12, chanceBase + (p.fugaBonus || 0)));
  };

  V.chanceEncontroDificuldade = function (estado, chanceBase) {
    const p = V.perfilDificuldade(estado);
    return Math.min(0.45, Math.max(0.02, (chanceBase || 0.12) * (p.encontro || 1)));
  };

  V.aplicarInicioDificuldade = function (estado) {
    if (!estado) return estado;
    const p = V.perfilDificuldade(estado);
    estado.dificuldade = p.id;
    estado.ouro = p.ouroInicial;
    (p.itensExtra || []).forEach(function (item) {
      if (V.darItem) V.darItem(estado, item.id, item.qtd || 1);
    });
    return estado;
  };
})();
