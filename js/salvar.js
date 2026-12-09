(function () {
  const V = (window.Valdria = window.Valdria || {});
  const CHAVE_LEGADO = "valdria-cronica-v1";
  const CHAVE_RUIM = "valdria-cronica-corrompido";
  const CHAVE_AUTO = "valdria-slot-auto";
  const PREFIXO = "valdria-slot-";
  const TOTAL_SLOTS = 3;

  function deposito() {
    if (typeof localStorage !== "undefined" && localStorage) return localStorage;
    if (!V._memoria) V._memoria = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(V._memoria, k) ? V._memoria[k] : null; },
      setItem: function (k, valor) { V._memoria[k] = String(valor); },
      removeItem: function (k) { delete V._memoria[k]; },
    };
  }

  function numero(valor, minimo, maximo, padrao) {
    const n = Number(valor);
    if (!isFinite(n)) return padrao;
    return Math.min(maximo, Math.max(minimo, Math.round(n)));
  }

  function chaveSlot(slot) {
    if (slot === "auto" || slot == null) return CHAVE_AUTO;
    const n = Number(slot);
    if (n >= 1 && n <= TOTAL_SLOTS) return PREFIXO + n;
    return CHAVE_AUTO;
  }

  function derivarEtapa(flags) {
    if (flags.vitoria_final) return 7;
    if (flags.passagem_minas || flags.salao_limpo) return 6;
    if (flags.arquivo_thalos || flags.fragmento_ruinas) return 5;
    if (flags.passagem_campo || flags.memoria_mata) return 4;
    if (flags.fragmento_mata) return 3;
    if (flags.se_apresentou) return 2;
    return 1;
  }

  function migrarProgressao(flags, overworld, avisos) {
    if (flags.fragmento_ruinas && !flags.passagem_campo) {
      flags.passagem_campo = true;
      avisos.push("Save antigo: a estrada do Campo de Valdria foi liberada.");
    }
    if (flags.vitoria_final && !flags.passagem_minas) {
      flags.passagem_minas = true;
      avisos.push("Save antigo: o túnel das Minas do Eco foi liberado.");
    }
    if ((flags.passagem_campo || flags.fragmento_ruinas || flags.passagem_minas || flags.vitoria_final) && !flags.memoria_mata) {
      flags.memoria_mata = true;
      avisos.push("Save antigo: a memória do bosque foi reconhecida para manter o caminho aberto.");
    }
    if ((flags.passagem_minas || flags.vitoria_final || (overworld && (overworld.zona === "minas" || overworld.zona === "castelo"))) && !flags.arquivo_thalos) {
      flags.arquivo_thalos = true;
      avisos.push("Save antigo: o arquivo de Thalos foi reconhecido para manter as minas acessíveis.");
    }
    if (overworld && overworld.zona === "castelo" && flags.fragmento_ruinas && !flags.passagem_minas) {
      flags.passagem_minas = true;
      avisos.push("Você já estava no castelo: o Eco de Pedra não tranca o caminho de volta.");
    }
    if (overworld && overworld.zona === "ruinas" && flags.fragmento_mata && !flags.passagem_campo) {
      flags.passagem_campo = true;
      avisos.push("Você já estava nas ruínas: a estrada do campo permanece aberta.");
    }
    if (overworld && (overworld.zona === "campo" || overworld.zona === "ruinas") && !flags.memoria_mata) {
      flags.memoria_mata = true;
    }
  }

  function normalizarPessoa(bruto) {
    if (!bruto || typeof bruto !== "object") return null;
    let modelo = typeof bruto.modelo === "string" ? bruto.modelo : bruto.uid;
    if (!V.PESSOAS[modelo] && typeof bruto.uid === "string" && V.PESSOAS[bruto.uid]) modelo = bruto.uid;
    if (!V.PESSOAS[modelo]) return null;
    const base = V.criarPessoa(modelo, bruto.nome);
    if (typeof bruto.uid === "string") {
      base.uid = V.especieRaiz ? V.especieRaiz(bruto.uid) : bruto.uid;
      if (!V.PESSOAS[base.uid] && V.especieRaiz) base.uid = V.especieRaiz(modelo);
    }
    base.nivel = numero(bruto.nivel, 1, 12, 1);
    base.xp = numero(bruto.xp, 0, 9999, 0);
    base.hpMax = numero(bruto.hpMax, 1, 999, base.hpMax);
    base.manaMax = numero(bruto.manaMax, 0, 999, base.manaMax);
    base.hp = numero(bruto.hp, 0, base.hpMax, base.hpMax);
    base.mana = numero(bruto.mana, 0, base.manaMax, base.manaMax);
    base.atk = numero(bruto.atk, 1, 99, base.atk);
    base.def = numero(bruto.def, 0, 99, base.def);
    base.mag = numero(bruto.mag, 0, 99, base.mag);
    base.spd = numero(bruto.spd, 1, 99, base.spd);
    if (Array.isArray(bruto.habilidades)) {
      const habilidades = bruto.habilidades.filter(function (id) { return V.HABILIDADES[id]; });
      if (habilidades.length) base.habilidades = habilidades;
    }
    if (V.sincronizarEvolucoes) V.sincronizarEvolucoes(base);
    const forma = V.PESSOAS[base.modelo];
    if (forma) {
      base.sprite = forma.sprite || base.sprite;
      base.titulo = forma.titulo || base.titulo;
      base.texto = forma.texto || base.texto;
      base.afinidade = forma.afinidade || base.afinidade;
    }
    return base;
  }

  V.normalizarSave = function (dados) {
    const avisos = [];
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
      return { ok: false, detalhe: "O salvamento não tem a estrutura esperada." };
    }
    if (dados.versao !== 1 && dados.versao !== 2) {
      return { ok: false, detalhe: "Este salvamento é de uma versão que o jogo não conhece." };
    }
    if (typeof dados.nome !== "string" || !V.nomeValido(dados.nome)) {
      return { ok: false, detalhe: "O nome do aventureiro está ausente ou inválido." };
    }
    if (!Array.isArray(dados.grupo)) {
      return { ok: false, detalhe: "A equipe de criaturas está ausente." };
    }
    const grupo = [];
    dados.grupo.forEach(function (bruto) {
      const pessoa = normalizarPessoa(bruto);
      if (!pessoa) {
        avisos.push("Um integrante ilegível foi deixado de fora.");
        return;
      }
      const modelo = V.PESSOAS[pessoa.modelo || pessoa.uid];
      if (!modelo || modelo.especie === "humano" || pessoa.uid === "andarilho" || pessoa.uid === "lira") {
        avisos.push((pessoa.nome || "Alguém") + " saiu da equipe: agora só criaturas lutam.");
        return;
      }
      pessoa.especie = "criatura";
      if (!grupo.some(function (p) { return p.uid === pessoa.uid; })) grupo.push(pessoa);
    });
    const flags = dados.flags && typeof dados.flags === "object" && !Array.isArray(dados.flags) ? Object.assign({}, dados.flags) : {};
    if (grupo.length && !flags.starter_escolhido) {
      flags.starter_escolhido = true;
      flags.starter = grupo[0].uid;
      avisos.push("Save antigo migrado: você agora é treinador e só as criaturas lutam.");
    }
    if (!grupo.length && flags.starter_escolhido) {
      flags.starter_escolhido = false;
      delete flags.starter;
      avisos.push("Equipe vazia: escolha de novo o primeiro pacto.");
    } else if (!grupo.length) {
      avisos.push("Equipe vazia: escolha o primeiro pacto.");
    }
    const itens = [];
    if (Array.isArray(dados.itens)) {
      dados.itens.forEach(function (item) {
        if (!item || !V.ITENS[item.id]) {
          avisos.push("Um item desconhecido foi descartado.");
          return;
        }
        const qtd = numero(item.qtd, 1, 99, 1);
        const achou = itens.find(function (i) { return i.id === item.id; });
        if (achou) achou.qtd = Math.min(99, achou.qtd + qtd);
        else itens.push({ id: item.id, qtd: qtd });
      });
    } else {
      avisos.push("A bolsa estava ausente e foi recriada vazia.");
    }
    const arsenal = [];
    const fonte = Array.isArray(dados.arsenal) ? dados.arsenal : ["lamina", "manto"];
    fonte.forEach(function (id) {
      if (V.EQUIPAMENTOS[id] && arsenal.indexOf(id) < 0) arsenal.push(id);
    });
    if (!arsenal.length) {
      arsenal.push("lamina", "manto");
      avisos.push("O equipamento estava ausente. A lâmina emprestada e o manto voltaram.");
    }
    const equip = { arma: null, armadura: null, amuleto: null };
    const brutoEquip = dados.equip && typeof dados.equip === "object" ? dados.equip : {};
    ["arma", "armadura", "amuleto"].forEach(function (slot) {
      const id = brutoEquip[slot];
      if (id && V.EQUIPAMENTOS[id] && V.EQUIPAMENTOS[id].slot === slot && arsenal.indexOf(id) >= 0) equip[slot] = id;
    });
    if (!equip.arma) equip.arma = arsenal.find(function (id) { return V.EQUIPAMENTOS[id].slot === "arma"; }) || null;
    if (!equip.armadura) equip.armadura = arsenal.find(function (id) { return V.EQUIPAMENTOS[id].slot === "armadura"; }) || null;
    let cena = typeof dados.cena === "string" ? dados.cena : "praca";
    if (!V.CENAS[cena]) {
      cena = "praca";
      avisos.push("O lugar salvo não existe mais. Você volta à praça.");
    }
    let ativo = grupo.length ? numero(dados.ativo, 0, grupo.length - 1, 0) : 0;
    if (grupo.length && grupo[ativo].hp <= 0) ativo = Math.max(0, grupo.findIndex(function (p) { return p.hp > 0; }));
    let principal = grupo.length ? numero(dados.principal, 0, grupo.length - 1, ativo) : 0;
    if (principal >= grupo.length) principal = Math.max(0, grupo.length - 1);
    const armazem = [];
    if (Array.isArray(dados.armazem)) {
      dados.armazem.forEach(function (bruto) {
        const pessoa = normalizarPessoa(bruto);
        if (!pessoa) return;
        const modelo = V.PESSOAS[pessoa.modelo || pessoa.uid];
        if (!modelo || modelo.especie === "humano") return;
        pessoa.especie = "criatura";
        if (!armazem.some(function (p) { return p.uid === pessoa.uid; }) &&
            !grupo.some(function (p) { return p.uid === pessoa.uid; })) {
          armazem.push(pessoa);
        }
      });
    }
    const maxEq = V.MAX_EQUIPE || 6;
    const maxArm = V.MAX_ARMAZEM || 24;
    while (grupo.length > maxEq) {
      armazem.push(grupo.pop());
      avisos.push("Criatura extra enviada ao Armazém do Pacto (limite de equipe: " + maxEq + ").");
    }
    if (armazem.length > maxArm) {
      armazem.length = maxArm;
      avisos.push("Armazém acima do limite; o excesso foi aparado.");
    }
    if (ativo >= grupo.length) ativo = Math.max(0, grupo.length - 1);
    if (principal >= grupo.length) principal = Math.max(0, grupo.length - 1);
    const cronica = [];
    if (Array.isArray(dados.cronica)) {
      dados.cronica.forEach(function (linha) {
        if (typeof linha === "string") cronica.push({ texto: linha, etapa: numero(dados.etapa, 1, 7, 1) });
        else if (linha && typeof linha === "object" && typeof linha.texto === "string") {
          cronica.push({ texto: linha.texto, etapa: numero(linha.etapa, 1, 7, 1) });
        }
      });
    }
    if (cronica.length > 50) cronica.splice(0, cronica.length - 50);
    const powerups = [];
    if (Array.isArray(dados.powerups)) {
      dados.powerups.forEach(function (p) {
        if (!p || !V.POWERUPS || !V.POWERUPS[p.id]) return;
        const cargas = numero(p.cargas, 1, 99, 1);
        const achou = powerups.find(function (x) { return x.id === p.id; });
        if (achou) achou.cargas = Math.min(99, achou.cargas + cargas);
        else powerups.push({ id: p.id, cargas: cargas });
      });
    }
    const bencoes = Array.isArray(dados.bencoes)
      ? dados.bencoes.filter(function (id) { return V.BENCOES && V.BENCOES[id]; })
      : [];
    const reliquias = Array.isArray(dados.reliquias)
      ? dados.reliquias.filter(function (id) { return V.RELIQUIAS && V.RELIQUIAS[id]; })
      : [];
    const encantamentos = V.normalizarEncantamentos
      ? V.normalizarEncantamentos(dados.encantamentos)
      : {};
    const moedasEncanto = numero(dados.moedasEncanto, 0, 9999, 0);
    const codex = {
      inimigos: Array.isArray(dados.codex && dados.codex.inimigos) ? dados.codex.inimigos.filter(function (id) { return V.INIMIGOS[id]; }) : [],
      locais: Array.isArray(dados.codex && dados.codex.locais) ? dados.codex.locais.filter(function (id) { return typeof id === "string"; }) : [],
    };
    if (dados.versao === 1) avisos.push("Salvamento antigo migrado para a versão 2.");
    let overworld = { zona: "brumalva", x: 20, y: 16, dir: "cima" };
    if (dados.overworld && typeof dados.overworld === "object") {
      const z = typeof dados.overworld.zona === "string" && V.ZONAS && V.ZONAS[dados.overworld.zona]
        ? dados.overworld.zona
        : "brumalva";
      const zona = V.ZONAS ? V.ZONAS[z] : null;
      const maxX = zona ? zona.tiles[0].length - 1 : 19;
      const maxY = zona ? zona.tiles.length - 1 : 15;
      overworld = {
        zona: z,
        x: numero(dados.overworld.x, 0, maxX, 10),
        y: numero(dados.overworld.y, 0, maxY, 13),
        dir: ["cima", "baixo", "esquerda", "direita"].indexOf(dados.overworld.dir) >= 0 ? dados.overworld.dir : "cima",
      };
    } else {
      avisos.push("Posição no mapa criada na praça de Brumalva.");
    }
    migrarProgressao(flags, overworld, avisos);
    const etapa = derivarEtapa(flags);
    if (dados.etapa !== etapa) avisos.push("A etapa da missão foi ajustada pelos fatos salvos.");
    return {
      ok: true,
      avisos: avisos,
      estado: {
        versao: 2,
        salvoEm: typeof dados.salvoEm === "string" ? dados.salvoEm : null,
        nome: V.nomeValido(dados.nome),
        cena: cena,
        ouro: numero(dados.ouro, 0, 99999, 0),
        etapa: etapa,
        flags: flags,
        cronica: cronica,
        grupo: grupo,
        armazem: armazem,
        ativo: ativo,
        principal: principal,
        dificuldade: V.normalizarDificuldade
          ? V.normalizarDificuldade(dados.dificuldade)
          : (["facil", "normal", "dificil"].indexOf(dados.dificuldade) >= 0 ? dados.dificuldade : "normal"),
        itens: itens,
        arsenal: arsenal,
        equip: equip,
        vitorias: numero(dados.vitorias, 0, 9999, 0),
        powerups: powerups,
        bencoes: bencoes,
        reliquias: reliquias,
        moedasEncanto: moedasEncanto,
        encantamentos: encantamentos,
        codex: codex,
        overworld: overworld,
        aparencia: V.normalizarAparencia(dados.aparencia),
        ciclo: numero(dados.ciclo, 0, 999999, 20),
        achados: dados.achados && typeof dados.achados === "object" ? dados.achados : {},
        slotAtivo: dados.slotAtivo == null ? null : dados.slotAtivo,
      },
    };
  };

  V.interpretarSave = function (texto) {
    if (typeof texto !== "string" || !texto.trim()) {
      return { ok: false, motivo: "vazio", detalhe: "Não há dados para carregar." };
    }
    let dados;
    try {
      dados = JSON.parse(texto);
    } catch (erro) {
      return { ok: false, motivo: "corrompido", detalhe: "O texto não é um JSON válido." };
    }
    const normal = V.normalizarSave(dados);
    if (!normal.ok) return { ok: false, motivo: "corrompido", detalhe: normal.detalhe };
    return { ok: true, motivo: "ok", estado: normal.estado, avisos: normal.avisos };
  };

  function guardarRuim(texto) {
    try {
      deposito().setItem(CHAVE_RUIM, String(texto || "").slice(0, 20000));
    } catch (erro) {
      /* a cópia de emergência é tentativa */
    }
  }

  function lerBruto(chave) {
    try { return deposito().getItem(chave); }
    catch (erro) { return null; }
  }

  function migrarLegado() {
    const legado = lerBruto(CHAVE_LEGADO);
    if (!legado) return;
    if (!lerBruto(CHAVE_AUTO)) {
      try { deposito().setItem(CHAVE_AUTO, legado); } catch (e) { /* ignore */ }
    }
    if (!lerBruto(PREFIXO + "1")) {
      try { deposito().setItem(PREFIXO + "1", legado); } catch (e) { /* ignore */ }
    }
  }

  V.resumoSave = function (estado) {
    if (!estado) return null;
    const etapa = V.ETAPAS && V.ETAPAS[estado.etapa] ? V.ETAPAS[estado.etapa].titulo : ("Etapa " + estado.etapa);
    const zonaId = estado.overworld && estado.overworld.zona;
    const zona = zonaId && V.ZONAS && V.ZONAS[zonaId] ? V.ZONAS[zonaId].nome : "Brumalva";
    const quando = estado.salvoEm ? new Date(estado.salvoEm) : null;
    return {
      nome: estado.nome || "—",
      etapa: etapa,
      zona: zona,
      ouro: estado.ouro || 0,
      grupo: (estado.grupo || []).length,
      dificuldade: V.nomeDificuldade ? V.nomeDificuldade(estado) : null,
      salvoEm: estado.salvoEm || null,
      quandoTexto: quando && !isNaN(quando.getTime()) ? quando.toLocaleString("pt-BR") : "sem data",
    };
  };

  V.listarSlots = function () {
    migrarLegado();
    const lista = [];
    function entrada(id, rotulo) {
      const texto = lerBruto(chaveSlot(id));
      if (!texto) {
        lista.push({ id: id, rotulo: rotulo, vazio: true, resumo: null });
        return;
      }
      const lido = V.interpretarSave(texto);
      if (!lido.ok) {
        lista.push({ id: id, rotulo: rotulo, vazio: false, corrompido: true, resumo: null, detalhe: lido.detalhe });
        return;
      }
      lista.push({
        id: id,
        rotulo: rotulo,
        vazio: false,
        resumo: V.resumoSave(lido.estado),
        salvoEm: lido.estado.salvoEm,
      });
    }
    entrada("auto", "Autosave");
    for (let i = 1; i <= TOTAL_SLOTS; i++) entrada(i, "Slot " + i);
    return lista;
  };

  V.temAlgumSave = function () {
    migrarLegado();
    if (lerBruto(CHAVE_AUTO) || lerBruto(CHAVE_LEGADO)) return true;
    for (let i = 1; i <= TOTAL_SLOTS; i++) {
      if (lerBruto(PREFIXO + i)) return true;
    }
    return false;
  };

  V.salvarJogo = function (estado, slot) {
    const normal = V.normalizarSave(estado);
    if (!normal.ok) return { ok: false, detalhe: normal.detalhe };
    normal.estado.salvoEm = new Date().toISOString();
    normal.estado.slotAtivo = slot == null ? (estado.slotAtivo || "auto") : slot;
    const alvo = chaveSlot(slot == null ? "auto" : slot);
    try {
      const texto = JSON.stringify(normal.estado);
      deposito().setItem(alvo, texto);
      // Compatibilidade com Continuar antigo / bookmarks
      if (alvo === CHAVE_AUTO || slot == null) deposito().setItem(CHAVE_LEGADO, texto);
      return { ok: true, estado: normal.estado, slot: slot == null ? "auto" : slot };
    } catch (erro) {
      return { ok: false, detalhe: "O navegador recusou gravar o salvamento." };
    }
  };

  V.salvarSilencioso = function (estado) {
    return V.salvarJogo(estado, "auto");
  };

  V.carregarSlot = function (slot) {
    migrarLegado();
    const texto = lerBruto(chaveSlot(slot));
    if (!texto) return { ok: false, motivo: "vazio", detalhe: "Esse slot está vazio." };
    const lido = V.interpretarSave(texto);
    if (!lido.ok) {
      guardarRuim(texto);
      return lido;
    }
    lido.estado.slotAtivo = slot;
    return lido;
  };

  V.carregarJogo = function (slot) {
    migrarLegado();
    if (slot != null) return V.carregarSlot(slot);
    const ordem = ["auto", 1, 2, 3];
    let melhor = null;
    ordem.forEach(function (id) {
      const texto = lerBruto(chaveSlot(id));
      if (!texto) return;
      const lido = V.interpretarSave(texto);
      if (!lido.ok) return;
      const t = Date.parse(lido.estado.salvoEm || "") || 0;
      if (!melhor || t >= melhor.t) melhor = { t: t, lido: lido, slot: id };
    });
    if (!melhor) {
      const legado = lerBruto(CHAVE_LEGADO);
      if (!legado) return { ok: false, motivo: "vazio", detalhe: "Não há jornada salva neste navegador." };
      const lido = V.interpretarSave(legado);
      if (!lido.ok) {
        guardarRuim(legado);
        try { deposito().removeItem(CHAVE_LEGADO); } catch (erro) { /* segue */ }
        return lido;
      }
      lido.estado.slotAtivo = "auto";
      return lido;
    }
    melhor.lido.estado.slotAtivo = melhor.slot;
    return melhor.lido;
  };

  V.apagarSlot = function (slot) {
    try {
      deposito().removeItem(chaveSlot(slot));
      if (slot === "auto" || slot == null) deposito().removeItem(CHAVE_LEGADO);
      return { ok: true };
    } catch (erro) {
      return { ok: false, detalhe: "Não foi possível apagar o slot." };
    }
  };

  V.exportarSave = function (estado) {
    const normal = V.normalizarSave(estado);
    if (!normal.ok) return { ok: false, detalhe: normal.detalhe };
    return { ok: true, texto: JSON.stringify(normal.estado, null, 2) };
  };

  V.SLOTS_MANUAIS = TOTAL_SLOTS;
})();
