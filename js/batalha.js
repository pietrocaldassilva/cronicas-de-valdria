(function () {
  const V = (window.Valdria = window.Valdria || {});
  let combateAtual = null;

  // Placard de estilos (estilo Pokémon): o atacante lista contra quem é forte.
  const FORTE = {
    fogo: ["gelo", "natureza"],
    gelo: ["natureza", "sombra"],
    natureza: ["sombra", "arcano"],
    luz: ["sombra", "gelo"],
    sombra: ["luz", "arcano"],
    arcano: ["luz", "fogo"],
  };

  function rng() {
    return typeof V._rng === "function" ? V._rng() : Math.random();
  }

  function multiplicadorAfinidade(ataque, defesa) {
    if (!ataque || !defesa) return { m: 1, nota: null, rotulo: "Neutro" };
    const fortes = FORTE[ataque] || [];
    if (fortes.indexOf(defesa) >= 0) return { m: 2, nota: "vantagem", rotulo: "Super eficaz" };
    const revida = FORTE[defesa] || [];
    if (revida.indexOf(ataque) >= 0) return { m: 0.5, nota: "resistiu", rotulo: "Pouco eficaz" };
    return { m: 1, nota: null, rotulo: "Neutro" };
  }

  function vivos(lista) {
    return (lista || []).filter(function (p) { return p.hp > 0; });
  }

  function porBid(combate, bid) {
    return combate.aliados.concat(combate.inimigos).find(function (p) { return p.bid === bid; }) || null;
  }

  function nomeDe(pessoa) {
    return pessoa.nomeExibido || pessoa.nome;
  }

  function aliadoAtivo(combate) {
    return combate.aliados[combate.ativo] || null;
  }

  function temStatus(pessoa, id) {
    return (pessoa.status || []).some(function (s) { return s.id === id && s.duracao > 0; });
  }

  function rotularInimigos(inimigos) {
    const total = {};
    inimigos.forEach(function (p) { total[p.nome] = (total[p.nome] || 0) + 1; });
    const visto = {};
    inimigos.forEach(function (p) {
      if (total[p.nome] > 1) {
        visto[p.nome] = (visto[p.nome] || 0) + 1;
        p.nomeExibido = p.nome + " " + visto[p.nome];
      } else {
        p.nomeExibido = p.nome;
      }
    });
  }

  function visual(pessoa, classe, valor, extra) {
    const base = {
      bid: pessoa.bid,
      hp: pessoa.hp,
      hpMax: pessoa.hpMax,
      mana: pessoa.mana,
      manaMax: pessoa.manaMax,
      classe: classe,
      valor: valor,
    };
    if (extra) {
      if (extra.nota) base.nota = extra.nota;
      if (extra.critico) base.critico = true;
    }
    return base;
  }

  function aplicarStatus(pessoa, efeito, mensagens) {
    if (!efeito) return false;
    const chance = efeito.chance == null ? 1 : efeito.chance;
    if (rng() > chance) return false;
    pessoa.status = pessoa.status || [];
    const existente = pessoa.status.find(function (s) { return s.id === efeito.id; });
    if (existente) existente.duracao = Math.max(existente.duracao, efeito.duracao || 2);
    else pessoa.status.push({ id: efeito.id, duracao: efeito.duracao || 2 });
    const nome = (V.STATUS[efeito.id] || {}).nome || efeito.id;
    mensagens.push({
      tipo: "status",
      texto: nomeDe(pessoa) + " fica com " + nome.toLowerCase() + ".",
      visuais: [visual(pessoa, "status")],
    });
    return true;
  }

  function tickDuracao(pessoa) {
    if (!pessoa.status) return;
    pessoa.status.forEach(function (s) { s.duracao -= 1; });
    pessoa.status = pessoa.status.filter(function (s) { return s.duracao > 0; });
  }

  function modificadorSaida(pessoa, tipo) {
    let m = 1;
    if (temStatus(pessoa, "ofuscado")) m *= 0.85;
    if (tipo === "fisico" && temStatus(pessoa, "oleo")) m *= 1.2;
    return m;
  }

  function modificadorEntrada(pessoa) {
    return temStatus(pessoa, "escudo") ? 0.75 : 1;
  }

  function calcularDano(atacante, defensor, spec, combate) {
    spec = spec || {};
    const tipo = spec.tipo || "fisico";
    let poder = spec.poder == null ? 10 : spec.poder;
    const buffs = (combate && combate.buffs) || {};
    if (tipo === "fisico" && buffs.atk_luta) poder += buffs.atk_luta;
    let base;
    if (spec.fixo) base = poder + atacante.mag * 0.25 - defensor.def * 0.2;
    else if (tipo === "fisico") base = atacante.atk * (poder / 10) - defensor.def * 0.6;
    else base = atacante.mag * (poder / 10) - defensor.def * 0.35;
    base = Math.max(1, base);
    const estiloAtaque = spec.afinidade || null;
    const afinidade = multiplicadorAfinidade(estiloAtaque, defensor.afinidade);
    let dano = base * afinidade.m * modificadorSaida(atacante, tipo) * modificadorEntrada(defensor);
    // Bônus de estilo próprio (STAB): golpe do mesmo tipo da criatura.
    if (estiloAtaque && atacante.afinidade && estiloAtaque === atacante.afinidade) dano *= 1.25;
    dano *= 0.92 + rng() * 0.16;
    let critico = false;
    if (tipo === "fisico" && !spec.fixo && combate && combate.buffs && combate.buffs.crit_prox) {
      dano *= 1.5;
      critico = true;
      combate.buffs.crit_prox = false;
    } else if (tipo === "fisico" && !spec.fixo && rng() < 0.08) {
      dano *= 1.5;
      critico = true;
    }
    return {
      dano: Math.max(1, Math.round(dano)),
      nota: afinidade.nota,
      rotulo: afinidade.rotulo,
      critico: critico,
      multiplicador: afinidade.m,
    };
  }

  function fraseDano(atacante, defensor, resultado, como) {
    let texto = nomeDe(atacante) + " " + como + " " + nomeDe(defensor) + " e causa " + resultado.dano + " de dano.";
    if (resultado.critico) texto += " Acerto preciso!";
    if (resultado.nota === "vantagem") texto += " É super eficaz!";
    if (resultado.nota === "resistiu") texto += " Não é muito eficaz...";
    if (defensor.hp - resultado.dano <= 0) texto += " " + nomeDe(defensor) + " cai.";
    return texto;
  }

  function causarDano(atacante, defensor, spec, mensagens, como) {
    const resultado = calcularDano(atacante, defensor, spec, combateAtual);
    const texto = fraseDano(atacante, defensor, resultado, como);
    defensor.hp = Math.max(0, defensor.hp - resultado.dano);
    mensagens.push({
      tipo: "dano",
      texto: texto,
      visuais: [
        visual(atacante, "golpe"),
        visual(defensor, "dano", resultado.dano, { nota: resultado.nota, critico: resultado.critico }),
      ],
    });
    return defensor.hp <= 0;
  }

  function causarCura(usuario, alvo, quantidade, mensagens, origem) {
    const falta = alvo.hpMax - alvo.hp;
    const cura = Math.max(0, Math.min(quantidade, falta));
    alvo.hp += cura;
    const texto = cura > 0
      ? nomeDe(usuario) + " restaura " + cura + " de vida a " + nomeDe(alvo) + (origem ? " com " + origem : "") + "."
      : nomeDe(alvo) + " já está com a vida cheia.";
    mensagens.push({
      tipo: "cura",
      texto: texto,
      visuais: [visual(alvo, "cura", cura)],
    });
  }

  function alvosDe(usuario, combate, alvoTipo, alvoBid) {
    const amigos = usuario.lado === "aliado" ? combate.aliados : combate.inimigos;
    const rivais = usuario.lado === "aliado" ? combate.inimigos : combate.aliados;
    if (alvoTipo === "si") return [usuario];
    if (alvoTipo === "grupo-inimigo") return vivos(rivais);
    if (alvoTipo === "grupo-aliado") return vivos(amigos);
    if (alvoTipo === "aliado") {
      const escolhido = alvoBid ? porBid(combate, alvoBid) : vivos(amigos)[0];
      if (!escolhido || escolhido.hp <= 0 || amigos.indexOf(escolhido) < 0) return [];
      return [escolhido];
    }
    const escolhido = alvoBid ? porBid(combate, alvoBid) : vivos(rivais)[0];
    if (!escolhido || escolhido.hp <= 0 || rivais.indexOf(escolhido) < 0) return [];
    return [escolhido];
  }

  function usarHabilidade(usuario, combate, hab, alvoBid, mensagens) {
    const alvos = alvosDe(usuario, combate, hab.alvo || "inimigo", alvoBid);
    if (!alvos.length) return "Não há alvo válido.";
    usuario.mana -= hab.custo || 0;
    if (hab.tipo === "cura") {
      alvos.forEach(function (alvo) {
        causarCura(usuario, alvo, Math.round(hab.poder + usuario.mag * 0.35), mensagens, hab.nome);
      });
      return null;
    }
    if (hab.tipo === "suporte") {
      alvos.forEach(function (alvo) {
        const ok = aplicarStatus(alvo, hab.efeito || { id: "escudo", duracao: 3 }, mensagens);
        if (!ok) {
          mensagens.push({ tipo: "info", texto: hab.nome + " não segura em " + nomeDe(alvo) + "." });
        }
      });
      return null;
    }
    alvos.forEach(function (alvo) {
      causarDano(
        usuario,
        alvo,
        {
          tipo: hab.tipo === "fisico" ? "fisico" : "magico",
          poder: hab.poder,
          afinidade: hab.afinidade,
        },
        mensagens,
        "usa " + hab.nome + " em"
      );
      if (alvo.hp > 0) aplicarStatus(alvo, hab.efeito, mensagens);
    });
    return null;
  }

  function inicioTurno(pessoa, mensagens) {
    if (pessoa.hp <= 0) return { pula: true };
    const regen = Math.min(2, (pessoa.manaMax || 0) - (pessoa.mana || 0));
    if (regen > 0) pessoa.mana += regen;
    let dano = 0;
    if (temStatus(pessoa, "queimadura")) dano += 4;
    if (temStatus(pessoa, "veneno")) dano += 3;
    if (dano > 0) {
      pessoa.hp = Math.max(0, pessoa.hp - dano);
      mensagens.push({
        tipo: "dano",
        texto: nomeDe(pessoa) + " sofre " + dano + " pelo efeito em curso.",
        visuais: [visual(pessoa, "dano", dano)],
      });
    }
    if (temStatus(pessoa, "bencao") && pessoa.hp > 0 && pessoa.hp < pessoa.hpMax) {
      const cura = Math.min(5, pessoa.hpMax - pessoa.hp);
      pessoa.hp += cura;
      mensagens.push({
        tipo: "cura",
        texto: nomeDe(pessoa) + " recupera " + cura + " de vida pela bênção.",
        visuais: [visual(pessoa, "cura", cura)],
      });
    }
    if (pessoa.hp <= 0) return { pula: true };
    if (temStatus(pessoa, "geada") && rng() < 0.35) {
      mensagens.push({
        tipo: "info",
        texto: nomeDe(pessoa) + " está preso na geada e perde a ação.",
        visuais: [visual(pessoa, "status")],
      });
      return { pula: true };
    }
    return { pula: false };
  }

  function verificarFim(combate, mensagens) {
    if (combate.fim) return true;
    if (!vivos(combate.aliados).length) {
      combate.fim = "derrota";
      mensagens.push({ tipo: "derrota", texto: "Todo o grupo caiu." });
      return true;
    }
    if (!vivos(combate.inimigos).length) {
      combate.fim = "vitoria";
      mensagens.push({ tipo: "vitoria", texto: "Os inimigos recuam." });
      return true;
    }
    return false;
  }

  function validar(combate, agente, acao, estado) {
    if (acao.tipo === "fugir") {
      if (!combate.fugir) return "Não há para onde correr.";
      if (temStatus(agente, "enraizado")) return "As raízes prendem os pés. Não dá para fugir.";
      return null;
    }
    if (acao.tipo === "trocar") {
      if (temStatus(agente, "enraizado")) return "As raízes impedem a troca.";
      const pessoa = combate.aliados[acao.indice];
      if (!pessoa || pessoa.hp <= 0) return "Essa pessoa não pode entrar.";
      if (acao.indice === combate.ativo) return "Essa pessoa já está na frente.";
      return null;
    }
    if (acao.tipo === "item") {
      const item = V.ITENS[acao.item];
      if (!item) return "Item desconhecido.";
      if (!estado || !V.temItem(estado, acao.item)) return "Esse item não está na bolsa.";
      if (["cura", "mana", "limpar", "buff", "dano", "captura"].indexOf(item.tipo) < 0) return "Isso não se usa em batalha.";
      if (acao.alvo && (item.tipo === "cura" || item.tipo === "mana")) {
        const alvo = porBid(combate, acao.alvo);
        if (alvo && item.tipo === "cura" && alvo.hp >= alvo.hpMax) return "A vida já está cheia.";
        if (alvo && item.tipo === "mana" && alvo.mana >= alvo.manaMax) return "O alento já está cheio.";
      }
      if (item.tipo === "captura") {
        if (!acao.alvo) return "Escolha um inimigo para o vaso.";
        const alvoCap = porBid(combate, acao.alvo);
        if (!alvoCap || alvoCap.hp <= 0 || alvoCap.lado !== "inimigo") return "Não há alvo válido.";
      }
      return null;
    }
    if (acao.tipo === "habilidade") {
      const hab = V.HABILIDADES[acao.habilidade];
      if (!hab || (agente.habilidades || []).indexOf(acao.habilidade) < 0) return "Habilidade indisponível.";
      if ((hab.custo || 0) > agente.mana) return "Alento insuficiente.";
      return null;
    }
    if (acao.tipo === "atacar") return null;
    if (acao.tipo === "powerup") {
      if (!estado || !acao.powerup) return "Power-up inválido.";
      const slot = (estado.powerups || []).find(function (p) { return p.id === acao.powerup && p.cargas > 0; });
      if (!slot) return "Você não tem esse power-up.";
      return null;
    }
    return "Ação desconhecida.";
  }

  function resolverJogador(combate, agente, acao, estado, mensagens) {
    if (acao.tipo === "fugir") {
      const media = vivos(combate.inimigos).reduce(function (soma, p) { return soma + p.spd; }, 0) / Math.max(1, vivos(combate.inimigos).length);
      let chance = Math.min(0.85, Math.max(0.25, 0.5 + (agente.spd - media) * 0.03));
      if (V.chanceFugaDificuldade) chance = V.chanceFugaDificuldade(estado, chance);
      if (rng() < chance) {
        combate.fim = "fuga";
        mensagens.push({ tipo: "info", texto: "O grupo escapa pelo mato." });
      } else {
        mensagens.push({ tipo: "info", texto: "A fuga falha. O caminho fecha." });
      }
      return null;
    }
    if (acao.tipo === "trocar") {
      const entra = combate.aliados[acao.indice];
      combate.ativo = acao.indice;
      mensagens.push({ tipo: "info", texto: nomeDe(agente) + " recua. " + nomeDe(entra) + " entra na frente." });
      return null;
    }
    if (acao.tipo === "item") {
      const item = V.ITENS[acao.item];
      if (!V.gastarItem(estado, item.id, 1)) return "Esse item não está na bolsa.";
      if (item.tipo === "cura") {
        const alvos = alvosDe(agente, combate, "aliado", acao.alvo);
        causarCura(agente, alvos[0] || agente, item.poder, mensagens, item.nome);
      } else if (item.tipo === "mana") {
        const alvos = alvosDe(agente, combate, "aliado", acao.alvo);
        const alvo = alvos[0] || agente;
        const ganho = Math.max(0, Math.min(item.poder, alvo.manaMax - alvo.mana));
        alvo.mana += ganho;
        mensagens.push({
          tipo: "cura",
          texto: nomeDe(alvo) + " recupera " + ganho + " de alento com " + item.nome + ".",
          visuais: [visual(alvo, "cura", ganho)],
        });
      } else if (item.tipo === "limpar") {
        const alvos = alvosDe(agente, combate, "aliado", acao.alvo);
        const alvo = alvos[0] || agente;
        alvo.status = (alvo.status || []).filter(function (s) {
          return s.id === "escudo" || s.id === "bencao" || s.id === "oleo";
        });
        mensagens.push({ tipo: "status", texto: nomeDe(alvo) + " livra-se dos males com " + item.nome + ".", visuais: [visual(alvo, "cura")] });
      } else if (item.tipo === "buff") {
        aplicarStatus(agente, item.efeito, mensagens);
      } else if (item.tipo === "dano") {
        const alvos = alvosDe(agente, combate, "inimigo", acao.alvo);
        if (!alvos.length) {
          V.darItem(estado, item.id, 1);
          return "Não há alvo válido.";
        }
        causarDano(agente, alvos[0], { tipo: "magico", fixo: true, poder: item.poder, afinidade: item.afinidade }, mensagens, "lança " + item.nome + " em");
      } else if (item.tipo === "captura") {
        const alvos = alvosDe(agente, combate, "inimigo", acao.alvo);
        if (!alvos.length) {
          V.darItem(estado, item.id, 1);
          return "Não há alvo válido.";
        }
        const alvo = alvos[0];
        const idBase = String(alvo.modelo || alvo.uid || "").split("-")[0];
        const def = V.INIMIGOS[idBase];
        if (!def || def.chefe || !def.captura) {
          V.darItem(estado, item.id, 1);
          return def && def.chefe
            ? "Chefes não entram em vaso. O pacto deles é outro."
            : "Essa criatura não aceita o vaso.";
        }
        if (V.temCriatura && V.temCriatura(estado, def.captura)) {
          V.darItem(estado, item.id, 1);
          const nome = (V.PESSOAS[def.captura] || {}).nome || def.nome;
          return nome + " já firma pacto com você.";
        }
        const maxEq = V.MAX_EQUIPE || 6;
        const maxArm = V.MAX_ARMAZEM || 24;
        const arm = V.garantirArmazem ? V.garantirArmazem(estado) : (estado.armazem || []);
        if ((estado.grupo || []).length >= maxEq && arm.length >= maxArm) {
          V.darItem(estado, item.id, 1);
          return "Equipe e armazém cheios. Liberte espaço antes de capturar.";
        }
        mensagens.push({
          tipo: "magia",
          texto: "Você lança " + item.nome + " em " + nomeDe(alvo) + ".",
          visuais: [visual(alvo, "status")],
        });
        const chance = V.chanceCaptura ? V.chanceCaptura(estado, alvo, item) : 0.35;
        if (rng() >= chance) {
          mensagens.push({
            tipo: "info",
            texto: "O vaso treme… e estilhaça. " + nomeDe(alvo) + " permanece livre.",
            visuais: [visual(alvo, "golpe")],
          });
          return null;
        }
        const hpRatio = alvo.hpMax ? Math.max(0.25, alvo.hp / alvo.hpMax) : 0.5;
        const nivel = Math.max(1, Math.min(12, Math.round((agente.nivel || 1) * 0.85)));
        alvo.hp = 0;
        const textoPacto = V.capturarCriatura
          ? V.capturarCriatura(estado, def.captura, { nivel: nivel, hpRatio: hpRatio })
          : (nomeDe(alvo) + " firma pacto.");
        mensagens.push({
          tipo: "captura",
          texto: "O vaso fecha em luz baixa. " + textoPacto,
          visuais: [visual(alvo, "cura")],
        });
        verificarFim(combate, mensagens);
      }
      return null;
    }
    if (acao.tipo === "habilidade") {
      return usarHabilidade(agente, combate, V.HABILIDADES[acao.habilidade], acao.alvo, mensagens);
    }
    if (acao.tipo === "powerup") {
      if (!V.usarPowerupBatalha(combate, estado, acao.powerup, mensagens)) return "Não foi possível usar o power-up.";
      return null;
    }
    const alvos = alvosDe(agente, combate, "inimigo", acao.alvo);
    if (!alvos.length) return "Não há alvo válido.";
    causarDano(agente, alvos[0], {
      tipo: "fisico",
      poder: 10,
      afinidade: agente.afinidade || null,
    }, mensagens, "ataca");
    return null;
  }

  function escolherIa(combate, inimigo) {
    const alvos = vivos(combate.aliados);
    if (!alvos.length) return { tipo: "atacar" };
    const perfil = V.perfilDificuldade
      ? V.perfilDificuldade(combate.dificuldade || (combateAtual && combateAtual.dificuldade) || "normal")
      : { iaHab: 0.78, iaSuporte: 0.35, iaAoe: 0.5 };
    const fraco = alvos.slice().sort(function (a, b) {
      return a.hp / Math.max(1, a.hpMax) - b.hp / Math.max(1, b.hpMax) || a.hp - b.hp;
    })[0];
    const habs = (inimigo.habilidades || []).map(function (id) { return V.HABILIDADES[id]; }).filter(Boolean);
    const cura = habs.find(function (h) { return h.tipo === "cura" && (h.custo || 0) <= inimigo.mana; });
    const limiarCura = perfil.iaHab >= 0.85 ? 0.5 : 0.4;
    if (cura && inimigo.hp < inimigo.hpMax * limiarCura) {
      return { tipo: "habilidade", habilidade: cura.id, alvo: inimigo.bid };
    }
    const suporte = habs.find(function (h) {
      const idStatus = (h.efeito && h.efeito.id) || "escudo";
      return h.tipo === "suporte" && (h.custo || 0) <= inimigo.mana && !temStatus(inimigo, idStatus);
    });
    if (suporte && inimigo.hp < inimigo.hpMax * 0.7 && rng() < (perfil.iaSuporte != null ? perfil.iaSuporte : 0.35)) {
      return { tipo: "habilidade", habilidade: suporte.id, alvo: inimigo.bid };
    }
    const ofensivas = habs.filter(function (h) {
      return h.tipo !== "cura" && h.tipo !== "suporte" && (h.custo || 0) <= inimigo.mana;
    }).sort(function (a, b) {
      const ma = multiplicadorAfinidade(a.afinidade, fraco.afinidade).m;
      const mb = multiplicadorAfinidade(b.afinidade, fraco.afinidade).m;
      return mb - ma || (b.poder || 0) - (a.poder || 0);
    });
    const grupo = ofensivas.find(function (h) { return h.alvo === "grupo-inimigo"; });
    if (grupo && alvos.length > 1 && rng() < (perfil.iaAoe != null ? perfil.iaAoe : 0.5)) {
      return { tipo: "habilidade", habilidade: grupo.id, alvo: null };
    }
    if (ofensivas.length && rng() < (perfil.iaHab != null ? perfil.iaHab : 0.78)) {
      const single = ofensivas.find(function (h) { return h.alvo !== "grupo-inimigo"; }) || ofensivas[0];
      return { tipo: "habilidade", habilidade: single.id, alvo: fraco.bid };
    }
    return { tipo: "atacar", alvo: fraco.bid };
  }

  function agirInimigo(combate, inimigo, mensagens) {
    if (inimigo.hp <= 0 || combate.fim) return;
    const turno = inicioTurno(inimigo, mensagens);
    if (inimigo.hp <= 0) return;
    if (!turno.pula) {
      const acao = escolherIa(combate, inimigo);
      if (acao.tipo === "habilidade") {
        usarHabilidade(inimigo, combate, V.HABILIDADES[acao.habilidade], acao.alvo, mensagens);
      } else if (acao.alvo) {
        const alvo = porBid(combate, acao.alvo);
        if (alvo && alvo.hp > 0) {
          causarDano(inimigo, alvo, {
            tipo: "fisico", poder: 10, afinidade: inimigo.afinidade || null,
          }, mensagens, "ataca");
        }
      }
    }
    if (inimigo.hp > 0) tickDuracao(inimigo);
  }

  function assumirFrente(combate, mensagens) {
    const atual = aliadoAtivo(combate);
    if (atual && atual.hp > 0) return atual;
    const idx = combate.aliados.findIndex(function (p) { return p.hp > 0; });
    if (idx < 0) return null;
    combate.ativo = idx;
    mensagens.push({ tipo: "info", texto: nomeDe(combate.aliados[idx]) + " assume a frente." });
    return combate.aliados[idx];
  }

  V.FORTE_AFINIDADE = FORTE;
  V.multiplicadorAfinidade = multiplicadorAfinidade;
  V.calcularDano = calcularDano;
  V.rotuloEficacia = function (ataque, defesa) {
    return multiplicadorAfinidade(ataque, defesa).rotulo;
  };
  V.textoPlacarEstilos = function () {
    return Object.keys(FORTE).map(function (id) {
      const nome = V.nomeAfinidade(id);
      const lista = FORTE[id].map(function (x) { return V.nomeAfinidade(x); }).join(", ");
      return nome + " → forte contra " + lista;
    }).join("\n");
  };

  V.iniciarCombate = function (aliados, inimigos, opcoes) {
    opcoes = opcoes || {};
    const combate = {
      id: "c" + Date.now(),
      aliados: aliados,
      inimigos: inimigos,
      ativo: 0,
      fugir: opcoes.fugir !== false,
      titulo: opcoes.titulo || "Batalha",
      encontroId: opcoes.encontroId || null,
      dificuldade: V.normalizarDificuldade
        ? V.normalizarDificuldade(opcoes.dificuldade)
        : (opcoes.dificuldade || "normal"),
      fim: null,
      buffs: {},
    };
    if (Number.isInteger(opcoes.ativo) && aliados[opcoes.ativo] && aliados[opcoes.ativo].hp > 0) {
      combate.ativo = opcoes.ativo;
    } else {
      combate.ativo = Math.max(0, aliados.findIndex(function (p) { return p.hp > 0; }));
    }
    rotularInimigos(inimigos);
    return combate;
  };

  V.executarAcao = function (combate, acao, estado) {
    if (!combate || combate.fim) return { combate: combate, mensagens: [], erro: "A batalha já terminou." };
    combateAtual = combate;
    combate.buffs = combate.buffs || {};
    acao = acao || {};
    const mensagens = [];
    let agente = assumirFrente(combate, mensagens);
    if (!agente) {
      combate.fim = "derrota";
      mensagens.push({ tipo: "derrota", texto: "Todo o grupo caiu." });
      return { combate: combate, mensagens: mensagens };
    }
    const erro = validar(combate, agente, acao, estado);
    if (erro) return { combate: combate, mensagens: [], erro: erro };

    const turno = inicioTurno(agente, mensagens);
    if (verificarFim(combate, mensagens)) return { combate: combate, mensagens: mensagens };
    if (agente.hp <= 0) {
      agente = assumirFrente(combate, mensagens);
      if (verificarFim(combate, mensagens) || !agente) return { combate: combate, mensagens: mensagens };
      if (agente.hp > 0) tickDuracao(combate.aliados.find(function (p) { return p.hp <= 0; }) || agente);
    } else if (turno.pula) {
      tickDuracao(agente);
    } else {
      const falha = resolverJogador(combate, agente, acao, estado, mensagens);
      if (falha) return { combate: combate, mensagens: [], erro: falha };
      if (agente.hp > 0) tickDuracao(agente);
    }
    if (verificarFim(combate, mensagens)) return { combate: combate, mensagens: mensagens };
    const ordem = vivos(combate.inimigos).slice().sort(function (a, b) { return b.spd - a.spd; });
    ordem.forEach(function (inimigo) {
      if (combate.fim) return;
      agirInimigo(combate, inimigo, mensagens);
      verificarFim(combate, mensagens);
    });
    if (!combate.fim) assumirFrente(combate, mensagens);
    return { combate: combate, mensagens: mensagens };
  };
})();
