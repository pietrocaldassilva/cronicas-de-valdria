(function () {
  const V = (window.Valdria = window.Valdria || {});

  V.LOJAS = {
    praca: {
      id: "praca",
      nome: "Banca da praça",
      cena: "praca",
      estoque: [
        { tipo: "item", id: "seiva", preco: 8 },
        { tipo: "item", id: "orvalho", preco: 20 },
        { tipo: "item", id: "carvao", preco: 10 },
        { tipo: "item", id: "sais", preco: 12 },
        { tipo: "item", id: "oleo", preco: 14 },
        { tipo: "item", id: "vaso_pacto", preco: 18 },
        { tipo: "item", id: "vaso_bruma", preco: 42 },
        { tipo: "powerup", id: "runa_folego", preco: 15 },
        { tipo: "powerup", id: "veu_pronto", preco: 18 },
        { tipo: "powerup", id: "golpe_dobrado", preco: 22 },
        { tipo: "bencao", id: "sorte_moedas", preco: 28 },
        { tipo: "reliquia", id: "anel_casca", preco: 38 },
      ],
    },
    ferraria: {
      id: "ferraria",
      nome: "Balcão de Bram",
      cena: "ferreiro",
      estoque: [
        { tipo: "item", id: "lamparina", preco: 15 },
        { tipo: "item", id: "sal_geada", preco: 15 },
        { tipo: "powerup", id: "afiar_lamina", preco: 28 },
        { tipo: "reliquia", id: "fivela_pedra", preco: 45 },
      ],
    },
    nessa: {
      id: "nessa",
      nome: "Prateleira de Nessa",
      cena: "herbalista",
      estoque: [
        { tipo: "item", id: "seiva", preco: 9 },
        { tipo: "item", id: "orvalho", preco: 20 },
        { tipo: "item", id: "sais", preco: 12 },
        { tipo: "powerup", id: "seiva_quente", preco: 16 },
        { tipo: "bencao", id: "xp_leve", preco: 28 },
      ],
    },
    veu: {
      id: "veu",
      nome: "Mercador do véu",
      cena: "mata_trilha",
      requerFlag: "fragmento_mata",
      estoque: [
        { tipo: "item", id: "orvalho", preco: 26 },
        { tipo: "item", id: "vaso_bruma", preco: 48 },
        { tipo: "item", id: "vaso_selo", preco: 90 },
        { tipo: "powerup", id: "golpe_dobrado", preco: 32 },
        { tipo: "powerup", id: "veu_pronto", preco: 26 },
        { tipo: "reliquia", id: "pingente_nevoa", preco: 55 },
        { tipo: "bencao", id: "sorte_moedas", preco: 35 },
      ],
    },
  };

  V.POWERUPS = {
    runa_folego: { nome: "Runa de fôlego", tipo: "consumivel", texto: "Recupera 10 de alento na batalha.", efeito: "mana", poder: 10 },
    veu_pronto: { nome: "Véu pronto", tipo: "consumivel", texto: "Ganha Véu por 2 turnos.", efeito: "escudo", duracao: 2 },
    golpe_dobrado: { nome: "Dobra de golpe", tipo: "consumivel", texto: "O próximo ataque físico causa +50% de dano nesta luta.", efeito: "crit_prox" },
    afiar_lamina: { nome: "Pedra de afiar", tipo: "consumivel", texto: "Nesta luta, ataques físicos +3 de poder.", efeito: "atk_luta", poder: 3 },
    seiva_quente: { nome: "Seiva quente", tipo: "consumivel", texto: "Cura 20 de vida na batalha.", efeito: "cura", poder: 20 },
  };

  V.BENCOES = {
    sorte_moedas: { nome: "Bênção das moedas", texto: "Até o próximo descanso, +50% de moedas nas vitórias." },
    xp_leve: { nome: "Bênção do aprendizado", texto: "Até o próximo descanso, +25% de experiência." },
  };

  V.RELIQUIAS = {
    anel_casca: { nome: "Anel de casca", texto: "+1 de defesa permanente nesta jornada.", def: 1 },
    fivela_pedra: { nome: "Fivela de pedra", texto: "+1 de ataque permanente nesta jornada.", atk: 1 },
    pingente_nevoa: { nome: "Pingente de névoa", texto: "+1 de magia permanente nesta jornada.", mag: 1 },
  };

  function precoVenda(itemId) {
    for (const lojaId of Object.keys(V.LOJAS)) {
      const achou = V.LOJAS[lojaId].estoque.find(function (e) { return e.tipo === "item" && e.id === itemId; });
      if (achou) return Math.max(1, Math.floor(achou.preco * 0.4));
    }
    return 3;
  }

  V.detalheOferta = function (oferta) {
    if (!oferta) return { nome: "?", efeito: "", texto: "", categoria: "" };
    if (oferta.tipo === "item" && V.ITENS[oferta.id]) {
      const it = V.ITENS[oferta.id];
      let efeito = "";
      if (it.tipo === "cura") efeito = "Cura " + it.poder + " de vida (fora ou na batalha).";
      else if (it.tipo === "mana") efeito = "Recupera " + it.poder + " de alento (fora ou na batalha).";
      else if (it.tipo === "limpar") efeito = "Remove males (queimadura, geada, veneno, raiz, ofuscação) na batalha.";
      else if (it.tipo === "buff") efeito = "Aplica reforço temporário na criatura em campo (só batalha).";
      else if (it.tipo === "dano") {
        efeito = "Causa " + it.poder + " de dano mágico" +
          (it.afinidade ? " (" + (V.nomeAfinidade ? V.nomeAfinidade(it.afinidade) : it.afinidade) + ")" : "") +
          " a um inimigo (só batalha).";
      } else if (it.tipo === "captura") {
        const mult = it.captura || 1;
        const grau = mult >= 2 ? "alta" : mult >= 1.4 ? "média" : "comum";
        efeito = "Tenta firmar pacto com um inimigo (chance " + grau + "). Chefes resistem. Só em batalha.";
      } else if (it.tipo === "missao") efeito = "Item de missão — não se vende uso de combate.";
      else efeito = "Item da bolsa.";
      return { nome: it.nome, efeito: efeito, texto: it.texto || "", categoria: "Item" };
    }
    if (oferta.tipo === "powerup" && V.POWERUPS[oferta.id]) {
      const p = V.POWERUPS[oferta.id];
      let efeito = "Power-up de batalha.";
      if (p.efeito === "mana") efeito = "Na batalha: +"+ p.poder + " de alento na criatura da frente.";
      else if (p.efeito === "cura") efeito = "Na batalha: cura " + p.poder + " de vida na criatura da frente.";
      else if (p.efeito === "escudo") efeito = "Na batalha: concede Véu/escudo por " + (p.duracao || 2) + " turnos.";
      else if (p.efeito === "crit_prox") efeito = "Na batalha: o próximo ataque físico causa +50% de dano.";
      else if (p.efeito === "atk_luta") efeito = "Na batalha: ataques físicos ganham +" + p.poder + " de poder até o fim do combate.";
      return { nome: p.nome, efeito: efeito, texto: p.texto || "", categoria: "Power-up" };
    }
    if (oferta.tipo === "bencao" && V.BENCOES[oferta.id]) {
      const b = V.BENCOES[oferta.id];
      return { nome: b.nome, efeito: "Bênção ativa até o próximo descanso.", texto: b.texto || "", categoria: "Bênção" };
    }
    if (oferta.tipo === "reliquia" && V.RELIQUIAS[oferta.id]) {
      const r = V.RELIQUIAS[oferta.id];
      const partes = [];
      if (r.atk) partes.push("+" + r.atk + " ataque");
      if (r.def) partes.push("+" + r.def + " defesa");
      if (r.mag) partes.push("+" + r.mag + " magia");
      return {
        nome: r.nome,
        efeito: partes.length ? ("Bônus permanente: " + partes.join(", ") + ".") : "Relíquia permanente nesta jornada.",
        texto: r.texto || "",
        categoria: "Relíquia",
      };
    }
    return { nome: oferta.id, efeito: "", texto: "", categoria: oferta.tipo || "" };
  };

  V.lojaDisponivel = function (estado, lojaId) {
    const loja = V.LOJAS[lojaId];
    if (!loja) return false;
    if (loja.requerFlag && !estado.flags[loja.requerFlag]) return false;
    return estado.cena === loja.cena || (lojaId === "praca" && (estado.cena === "praca" || estado.cena === "banco"));
  };

  V.lojasNaCena = function (estado) {
    return Object.keys(V.LOJAS).filter(function (id) { return V.lojaDisponivel(estado, id); });
  };

  V.comprar = function (estado, lojaId, indice) {
    const loja = V.LOJAS[lojaId];
    if (!loja || !V.lojaDisponivel(estado, lojaId)) return { ok: false, detalhe: "Esta loja não está aberta aqui." };
    const oferta = loja.estoque[indice];
    if (!oferta) return { ok: false, detalhe: "Item inválido." };
    if (estado.ouro < oferta.preco) return { ok: false, detalhe: "Moedas insuficientes." };

    if (oferta.tipo === "item") {
      estado.ouro -= oferta.preco;
      V.darItem(estado, oferta.id, 1);
      return { ok: true, detalhe: "Comprado: " + V.ITENS[oferta.id].nome + "." };
    }
    if (oferta.tipo === "powerup") {
      estado.ouro -= oferta.preco;
      estado.powerups = estado.powerups || [];
      const achou = estado.powerups.find(function (p) { return p.id === oferta.id; });
      if (achou) achou.cargas += 1;
      else estado.powerups.push({ id: oferta.id, cargas: 1 });
      return { ok: true, detalhe: "Guardado: " + V.POWERUPS[oferta.id].nome + "." };
    }
    if (oferta.tipo === "bencao") {
      estado.bencoes = estado.bencoes || [];
      if (estado.bencoes.indexOf(oferta.id) >= 0) return { ok: false, detalhe: "Essa bênção já está ativa." };
      estado.ouro -= oferta.preco;
      estado.bencoes.push(oferta.id);
      return { ok: true, detalhe: "Bênção recebida: " + V.BENCOES[oferta.id].nome + "." };
    }
    if (oferta.tipo === "reliquia") {
      estado.reliquias = estado.reliquias || [];
      if (estado.reliquias.indexOf(oferta.id) >= 0) return { ok: false, detalhe: "Você já tem essa relíquia." };
      estado.ouro -= oferta.preco;
      estado.reliquias.push(oferta.id);
      return { ok: true, detalhe: "Relíquia obtida: " + V.RELIQUIAS[oferta.id].nome + "." };
    }
    return { ok: false, detalhe: "Tipo desconhecido." };
  };

  V.venderItem = function (estado, itemId) {
    if (!V.ITENS[itemId] || V.ITENS[itemId].tipo === "missao") {
      return { ok: false, detalhe: "Isso não se vende." };
    }
    if (!V.gastarItem(estado, itemId, 1)) return { ok: false, detalhe: "Você não tem esse item." };
    const valor = precoVenda(itemId);
    estado.ouro = Math.min(99999, estado.ouro + valor);
    return { ok: true, detalhe: "Vendido por " + valor + " moedas." };
  };

  V.bonusReliquias = function (estado) {
    const b = { atk: 0, def: 0, mag: 0 };
    (estado.reliquias || []).forEach(function (id) {
      const r = V.RELIQUIAS[id];
      if (!r) return;
      if (r.atk) b.atk += r.atk;
      if (r.def) b.def += r.def;
      if (r.mag) b.mag += r.mag;
    });
    return b;
  };

  V.multiplicadorOuro = function (estado) {
    return (estado.bencoes || []).indexOf("sorte_moedas") >= 0 ? 1.5 : 1;
  };

  V.multiplicadorXp = function (estado) {
    return (estado.bencoes || []).indexOf("xp_leve") >= 0 ? 1.25 : 1;
  };

  V.limparBencoesDescanso = function (estado) {
    estado.bencoes = [];
  };

  V.usarPowerupBatalha = function (combate, estado, powerId, mensagens) {
    const def = V.POWERUPS[powerId];
    const slot = (estado.powerups || []).find(function (p) { return p.id === powerId && p.cargas > 0; });
    if (!def || !slot) return false;
    const ator = combate.aliados[combate.ativo];
    if (!ator || ator.hp <= 0) return false;
    slot.cargas -= 1;
    if (slot.cargas <= 0) {
      estado.powerups = estado.powerups.filter(function (p) { return p.cargas > 0; });
    }
    combate.buffs = combate.buffs || {};
    if (def.efeito === "mana") {
      ator.mana = Math.min(ator.manaMax, ator.mana + def.poder);
      mensagens.push({ texto: ator.nome + " recupera alento com " + def.nome + ".", tipo: "cura" });
    } else if (def.efeito === "cura") {
      const antes = ator.hp;
      ator.hp = Math.min(ator.hpMax, ator.hp + def.poder);
      mensagens.push({ texto: ator.nome + " usa " + def.nome + " e recupera " + (ator.hp - antes) + " de vida.", tipo: "cura", visuais: [{ bid: ator.bid, hp: ator.hp, mana: ator.mana, valor: ator.hp - antes, classe: "cura" }] });
    } else if (def.efeito === "escudo") {
      const tem = (ator.status || []).find(function (s) { return s.id === "escudo"; });
      if (tem) tem.duracao = Math.max(tem.duracao, def.duracao);
      else {
        ator.status = ator.status || [];
        ator.status.push({ id: "escudo", duracao: def.duracao });
      }
      mensagens.push({ texto: ator.nome + " ativa " + def.nome + ".", tipo: "status" });
    } else if (def.efeito === "crit_prox") {
      combate.buffs.crit_prox = true;
      mensagens.push({ texto: def.nome + " arma o próximo golpe físico.", tipo: "status" });
    } else if (def.efeito === "atk_luta") {
      combate.buffs.atk_luta = (combate.buffs.atk_luta || 0) + def.poder;
      mensagens.push({ texto: def.nome + " fortalece os golpes nesta luta.", tipo: "status" });
    }
    return true;
  };
})();
