(function () {
  const V = window.Valdria;
  let estado = null;
  let combate = null;
  let encontroAtual = null;
  let snapshot = null;
  let ocupado = false;
  let pendente = null;
  let fila = [];
  let depoisFila = null;
  let timer = null;
  let focoAntes = null;
  let aoFechar = null;

  const $ = function (id) { return document.getElementById(id); };

  function temaDaTela(id) {
    if (id === "tela-batalha") return "batalha";
    if (id === "tela-overworld" || id === "tela-jogo") return "overworld";
    return "titulo";
  }

  function mostrar(id) {
    const menus = id === "tela-titulo" || id === "tela-intro" || id === "tela-nome";
    document.body.classList.toggle("em-titulo", menus);
    document.body.classList.toggle("em-jogo", id === "tela-overworld" || id === "tela-batalha" || id === "tela-jogo");
    document.body.classList.toggle("em-batalha", id === "tela-batalha");
    ["tela-titulo", "tela-intro", "tela-nome", "tela-jogo", "tela-overworld", "tela-batalha"].forEach(function (tela) {
      const el = $(tela);
      if (!el) return;
      el.hidden = tela !== id;
      el.classList.remove("tela-entrando");
    });
    if (id !== "tela-overworld" && V.overworld) V.overworld.sair();
    if (V.mobile) V.mobile.ligarJogo(id === "tela-overworld" || id === "tela-batalha");
    if (V.audio) {
      if (V.audio.desbloquear) V.audio.desbloquear();
      if (V.audio.tocarTema) V.audio.tocarTema(temaDaTela(id));
    }
    const atual = $(id);
    if (atual) {
      void atual.offsetWidth;
      atual.classList.add("tela-entrando");
    }
    const alvo = atual && atual.querySelector("h1, h2, canvas");
    if (alvo) {
      alvo.tabIndex = -1;
      try { alvo.focus({ preventScroll: true }); }
      catch (erro) { try { alvo.focus(); } catch (e2) { /* ok */ } }
    }
  }

  function abrirEncantamentos() {
    if (!estado || ocupado || !!combate) return;
    if (!$("modal").hidden || (V.ui && (V.ui.pauseAberto || V.ui.configAberto))) return;
    if (V.hud.loreAberto || V.aparencia.aberto) return;
    if (V.inventario && V.inventario.aberto) V.inventario.fechar();
    if (V.mapaMundo && V.mapaMundo.aberto) V.mapaMundo.fechar();
    if (V.encantamentosUi) V.encantamentosUi.abrir();
  }

  function uiBloqueada() {
    return !$("modal").hidden || (V.ui && (V.ui.pauseAberto || V.ui.configAberto)) || ocupado || !!combate ||
      V.inventario.aberto || V.hud.loreAberto || V.aparencia.aberto ||
      (V.encantamentosUi && V.encantamentosUi.aberto) || (V.mapaMundo && V.mapaMundo.aberto);
  }

  function abrirMapaReino() {
    if (!estado || !noOverworld()) return;
    if (ocupado || !!combate) return;
    if (!$("modal").hidden || (V.ui && (V.ui.pauseAberto || V.ui.configAberto))) return;
    if (V.hud.loreAberto || V.aparencia.aberto) return;
    if (V.inventario.aberto) V.inventario.fechar();
    if (V.mapaMundo && V.mapaMundo.aberto) {
      V.mapaMundo.fechar();
      return;
    }
    if (V.mapaMundo) V.mapaMundo.ligar({
      getEstado: function () { return estado; },
      bloqueado: function () { return false; },
    });
    if (V.mapaMundo) V.mapaMundo.abrir();
  }

  function atualizarHudOw() {
    if (!estado) return;
    if (estado.overworld) estado.cena = V.cenaHubDeZona(estado.overworld.zona);
    V.hud.atualizar(estado);
  }

  function abrirInventario(aba) {
    if (!estado || !noOverworld() || uiBloqueada()) return;
    V.inventario.abrir(aba);
  }

  function entrarOverworld() {
    if (!estado) return;
    if (precisaStarter()) {
      abrirEscolhaStarter();
      return;
    }
    if (!estado.overworld) {
      const s = V.ZONAS.brumalva.spawn;
      estado.overworld = { zona: "brumalva", x: s.x, y: s.y, dir: s.dir };
    }
    estado.cena = V.cenaHubDeZona(estado.overworld.zona);
    V._estadoRef = estado;
    $("btn-pause").hidden = false;
    mostrar("tela-overworld");
    atualizarHudOw();
    if (!V.overworld.canvas) {
      V.overworld.ligar($("mapa-canvas"), {
        getEstado: function () { return estado; },
        bloqueado: uiBloqueada,
        persistir: function () { persistir(true); },
        onHud: atualizarHudOw,
        onAviso: avisar,
        onBatalha: function (id) { comecarBatalha(id); },
        onInteracao: tratarInteracaoMapa,
        onPasso: function (correndo) {
          V.tutorial.evento("passo", correndo);
          if (V.audio && V.audio.passo) V.audio.passo(correndo);
        },
      });
      V.inventario.ligar({
        getEstado: function () { return estado; },
        persistir: function () { persistir(true); },
        aoFechar: atualizarHudOw,
        abrirAparencia: abrirAparencia,
        abrirMapa: abrirMapaReino,
        abrirEncantamentos: abrirEncantamentos,
      });
      if (V.encantamentosUi) {
        V.encantamentosUi.ligar({
          getEstado: function () { return estado; },
          persistir: function () { persistir(true); },
          avisar: avisar,
          onHud: atualizarHudOw,
          aoFechar: atualizarHudOw,
        });
      }
      if (V.mapaMundo) {
        V.mapaMundo.ligar({
          getEstado: function () { return estado; },
          bloqueado: function () {
            return !$("modal").hidden || (V.ui && (V.ui.pauseAberto || V.ui.configAberto)) ||
              V.inventario.aberto || V.hud.loreAberto || V.aparencia.aberto ||
              (V.encantamentosUi && V.encantamentosUi.aberto) || ocupado || !!combate;
          },
        });
      }
    }
    if (V.mapaMundo) V.mapaMundo.marcar(estado, estado.overworld.zona);
    V.overworld.entrar(estado);
  }

  function tratarInteracaoMapa(acao) {
    if (!acao) return;
    V.tutorial.evento("interagiu");
    if (acao.tipo === "lore") {
      V.hud.abrirLore(acao.id, function () {
        if (acao.flag && !estado.flags[acao.flag]) {
          estado.flags[acao.flag] = true;
          persistir(true);
        }
      });
      return;
    }
    if (acao.tipo === "starter") {
      abrirEscolhaStarter();
      return;
    }
    if (acao.tipo === "dialogo") {
      abrirDialogo(acao.id);
      return;
    }
    if (acao.tipo === "armazem") {
      abrirArmazem();
      return;
    }
    if (acao.tipo === "loja") {
      abrirLoja(acao.id);
      return;
    }
    if (acao.tipo === "batalha") {
      if (noOverworld()) V.overworld.iniciarBatalha(acao.id);
      else comecarBatalha(acao.id);
      return;
    }
    if (acao.tipo === "aviso") {
      avisar(acao.texto || "");
      return;
    }
    if (acao.tipo === "efeito") {
      const texto = V.aplicarEfeito(acao.id, estado);
      persistir();
      refreshExploracao();
      avisar(texto);
      return;
    }
    if (acao.tipo === "epilogo") {
      const box = document.createElement("div");
      preencher(V.textoEpilogo(estado)).split("\n\n").forEach(function (bloco) {
        if (bloco.trim()) box.append(paragrafo(bloco));
      });
      box.append(botao("Nova jornada com eco do selo", function () {
        const msg = V.aplicarEfeito("ng_plus", estado);
        persistir();
        fecharModal();
        entrarOverworld();
        avisar(msg);
      }, true));
      abrirModal("Depois do selo", box);
      return;
    }
    if (acao.tipo === "menu" && acao.opcoes) {
      const box = document.createElement("div");
      acao.opcoes.forEach(function (op) {
        box.append(botao(op.rotulo, function () {
          fecharModal();
          if (op.efeito) {
            const texto = V.aplicarEfeito(op.efeito, estado);
            persistir();
            atualizarHudOw();
            avisar(texto);
          } else if (op.loja) abrirLoja(op.loja);
          else if (op.dialogo) abrirDialogo(op.dialogo);
        }, true));
      });
      abrirModal(acao.titulo || "Conversa", box);
    }
  }

  function noOverworld() {
    return $("tela-overworld") && !$("tela-overworld").hidden;
  }

  function refreshExploracao() {
    if (noOverworld()) atualizarHudOw();
    else if ($("tela-jogo") && !$("tela-jogo").hidden) renderJogo();
    else atualizarHudOw();
  }

  function avisar(texto) {
    V.hud.avisar(texto);
    if (texto) V.audio.tocar("aviso");
    const legado = $("aviso-legado");
    if (legado) legado.textContent = texto || "";
  }

  function preencher(texto) {
    return String(texto || "").split("{nome}").join(estado && estado.nome ? estado.nome : "viajante");
  }

  function persistir(silencioso) {
    if (!estado) return false;
    const resultado = V.salvarSilencioso ? V.salvarSilencioso(estado) : V.salvarJogo(estado, "auto");
    if (!resultado.ok) {
      if (!silencioso) avisar(resultado.detalhe);
      return false;
    }
    estado = resultado.estado;
    if (V.hud) V.hud.atualizar(estado);
    return true;
  }

  function persistirSlot(slot) {
    if (!estado) return false;
    const resultado = V.salvarJogo(estado, slot);
    if (!resultado.ok) {
      avisar(resultado.detalhe);
      return false;
    }
    estado = resultado.estado;
    V.salvarSilencioso(estado);
    V.hud.atualizar(estado);
    return true;
  }

  let modalSemFechar = false;

  function abrirModal(titulo, nodo, opcoes) {
    opcoes = opcoes || {};
    focoAntes = document.activeElement;
    $("modal-titulo").textContent = titulo;
    $("modal-corpo").replaceChildren(nodo);
    const fechar = $("modal-fechar");
    modalSemFechar = !!opcoes.semFechar;
    fechar.hidden = modalSemFechar;
    fechar.textContent = opcoes.rotuloFechar || "Fechar";
    aoFechar = opcoes.aoFechar || null;
    $("modal").hidden = false;
    const alvo = fechar.hidden ? nodo.querySelector("button") : fechar;
    if (alvo && alvo.focus) {
      try { alvo.focus({ preventScroll: true }); }
      catch (e) { try { alvo.focus(); } catch (e2) { /* ok */ } }
    }
  }

  function fecharModal() {
    $("modal").hidden = true;
    modalSemFechar = false;
    const callback = aoFechar;
    aoFechar = null;
    if (focoAntes && focoAntes.focus) focoAntes.focus();
    if (callback) callback();
  }

  function paragrafo(texto) {
    const p = document.createElement("p");
    p.textContent = texto;
    return p;
  }

  function botao(rotulo, aoClicar, principal) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = principal ? "hk-acao principal" : "hk-acao";
    b.textContent = rotulo;
    b.addEventListener("click", function (evento) {
      if (b.disabled) {
        evento.preventDefault();
        return;
      }
      aoClicar(evento);
    });
    return b;
  }

  function botaoPk(rotulo, classeExtra, aoClicar) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pk-cmd" + (classeExtra ? " " + classeExtra : "");
    b.textContent = rotulo;
    b.addEventListener("click", function (evento) {
      if (b.disabled) {
        evento.preventDefault();
        return;
      }
      if (V.audio) V.audio.tocar("clique");
      aoClicar(evento);
    });
    return b;
  }

  function mostrarPkInfo(htmlOuTexto, comoHtml) {
    const el = $("pk-info");
    if (!el) return;
    if (!htmlOuTexto) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    if (comoHtml) el.innerHTML = htmlOuTexto;
    else el.textContent = htmlOuTexto;
  }

  function limparPkInfo() {
    mostrarPkInfo("");
  }

  function botaoVoltarPk() {
    return botaoPk("◀ Voltar", "pk-voltar", function () {
      pendente = null;
      mostrarHabDetalhe("");
      limparPkInfo();
      renderAcoes();
    });
  }

  function atualizarSom() {
    const mudo = V.audio.mudo;
    $("btn-som").textContent = (V.i18n && V.i18n.t) ? V.i18n.t(mudo ? "ui.somMudo" : "ui.somLigado") : (mudo ? "Som: mudo" : "Som: ligado");
    $("btn-som").setAttribute("aria-pressed", mudo ? "true" : "false");
  }

  function temSave() {
    return !!(V.temAlgumSave && V.temAlgumSave());
  }

  function mobileLigado() {
    if (V.mobile && V.mobile.forcar) return true;
    return !!(V.config && V.config.dados && V.config.dados.controlesTouch === true);
  }

  function sincronizarBotaoMobile() {
    const btn = $("btn-mobile");
    if (!btn) return;
    const on = mobileLigado();
    btn.classList.toggle("ativo", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.title = on
      ? "Controles touch ligados — entra na jornada com o D-pad na tela"
      : "Liga o D-pad na tela e entra na jornada (Continuar ou nova)";
  }

  function prepararTitulo() {
    $("btn-continuar").disabled = !temSave();
    $("btn-pause").hidden = true;
    mostrar("tela-titulo");
    if (V.i18n) V.i18n.aplicarDom();
    sincronizarBotaoMobile();
    const aviso = $("aviso-titulo");
    if (aviso && !aviso.textContent && V.config && V.nomeDificuldade) {
      const pref = V.config.dados.dificuldadePreferida || "normal";
      aviso.textContent = "Preferência de dificuldade: " + V.nomeDificuldade(pref) + ".";
    }
  }

  function jogarMobile() {
    acordarAudio();
    if (V.audio && V.audio.tocar) V.audio.tocar("clique");
    if (V.mobile && V.mobile.ativarControles) V.mobile.ativarControles(true);
    else if (V.config) V.config.set("controlesTouch", true);
    sincronizarBotaoMobile();
    const aviso = $("aviso-titulo");
    if (aviso) aviso.textContent = "Controles touch ligados.";
    if (temSave()) {
      continuar();
      return;
    }
    mostrar("tela-intro");
  }

  function lerDificuldadeForm() {
    const marcado = document.querySelector('#form-nome input[name="dificuldade"]:checked');
    const valor = marcado ? marcado.value : ((V.config && V.config.dados && V.config.dados.dificuldadePreferida) || "normal");
    return V.normalizarDificuldade ? V.normalizarDificuldade(valor) : valor;
  }

  function atualizarResumoDificuldade() {
    const resumo = $("diff-resumo");
    if (!resumo) return;
    const id = lerDificuldadeForm();
    resumo.textContent = V.resumoDificuldade ? V.resumoDificuldade(id) : "";
  }

  function comecarDoNome(nome) {
    const limpo = V.nomeValido(nome);
    if (!limpo) {
      $("aviso-nome").textContent = "Use de 2 a 18 letras, sem os símbolos < e >.";
      return;
    }
    const dificuldade = lerDificuldadeForm();
    if (V.config) V.config.set("dificuldadePreferida", dificuldade);
    const novo = V.novoJogo(limpo, { dificuldade: dificuldade });
    V.aparencia.abrir({
      inicial: novo.aparencia,
      equip: novo.equip,
      titulo: "Seu treinador",
      rotuloConfirmar: "Seguir para o prólogo",
      rotuloCancelar: "Voltar",
      podeCancelar: true,
      aoCancelar: function () { $("campo-nome").focus(); },
      aoConfirmar: function (ap) {
        novo.aparencia = ap;
        estado = novo;
        combate = null;
        V.hud.reiniciar();
        abrirPrologoAnime();
      },
    });
  }

  function abrirPrologoAnime() {
    const slides = [
      { t: "Episódio 1 — O pacto rachado", c: "Valdria amanhece coberta de pó branco. Pontes, lã e poços: o reino ainda respira, mas o selo sob Aerion partiu." },
      { t: "A Cinza-Mãe", c: "Não é um monstro de tapeçaria. É magia antiga que vira carne em pedra pálida. Durante anos dormiu. Agora escuta o próprio eco." },
      { t: "Você não luta com a lâmina", c: "Em Valdria, quem firma pacto manda criaturas à frente. O treinador decide. O bicho sofre o golpe — e devolve." },
      { t: "Brumalva", c: "A anciã Maela guarda um fragmento do selo e três criaturas à espera do primeiro pacto. Depois vêm bosque, campo, ruínas, minas e o castelo — o caminho ficou longo de propósito." },
    ];
    let i = 0;
    function pintar() {
      const s = slides[i];
      const box = document.createElement("div");
      box.className = "prologo-anime";
      const ep = document.createElement("p");
      ep.className = "sobretitulo";
      ep.textContent = "Crônicas de Valdria";
      const h = document.createElement("h2");
      h.textContent = s.t;
      box.append(ep, h, paragrafo(s.c));
      const acoes = document.createElement("div");
      acoes.className = "acoes";
      if (i < slides.length - 1) {
        acoes.append(botao("Continuar", function () { i += 1; pintar(); }, true));
        acoes.append(botao("Pular prólogo", function () { fecharModal(); abrirEscolhaStarter(); }));
      } else {
        acoes.append(botao("Escolher o primeiro pacto", function () { fecharModal(); abrirEscolhaStarter(); }, true));
      }
      box.append(acoes);
      abrirModal(s.t, box);
    }
    pintar();
  }

  function precisaStarter() {
    return !estado || !estado.grupo || !estado.grupo.length || !estado.flags.starter_escolhido;
  }

  function abrirEscolhaStarter() {
    if (!estado) return;
    if (estado.flags.starter_escolhido && estado.grupo && estado.grupo.length) {
      persistir(true);
      entrarOverworld();
      V.tutorial.iniciar();
      return;
    }
    if (estado.flags.starter_escolhido && (!estado.grupo || !estado.grupo.length)) {
      estado.flags.starter_escolhido = false;
      delete estado.flags.starter;
    }
    const box = document.createElement("div");
    box.className = "starter-escolha";
    box.append(paragrafo("Maela deixou três criaturas no círculo de pedra. Toque ou clique em uma para firmar o primeiro pacto."));
    const grade = document.createElement("div");
    grade.className = "starter-grade";
    let ocupadoEscolha = false;
    (V.STARTERS || []).forEach(function (id) {
      const p = V.PESSOAS[id];
      if (!p) return;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "starter-card";
      card.setAttribute("aria-label", "Escolher " + p.nome);
      const fig = document.createElement("div");
      fig.className = "starter-sprite";
      try {
        const url = V.pixel && V.pixel.dataUrl(p.sprite || id, "baixo");
        if (url) {
          const img = document.createElement("img");
          img.src = url;
          img.alt = "";
          fig.append(img);
        }
      } catch (erro) {
        fig.textContent = p.nome.charAt(0);
      }
      const nome = document.createElement("strong");
      nome.textContent = p.nome;
      const af = document.createElement("span");
      af.textContent = V.nomeAfinidade(p.afinidade) + " · " + p.titulo;
      const tx = document.createElement("p");
      tx.textContent = p.texto;
      card.append(fig, nome, af, tx);
      card.addEventListener("click", function (evento) {
        evento.preventDefault();
        evento.stopPropagation();
        if (ocupadoEscolha) return;
        ocupadoEscolha = true;
        card.disabled = true;
        const efeito = id === "relento" ? "starter_relento" : id === "piril" ? "starter_piril" : "starter_cinabre";
        const msg = V.aplicarEfeito(efeito, estado);
        if (!estado.grupo || !estado.grupo.length) {
          ocupadoEscolha = false;
          card.disabled = false;
          avisar(msg || "O pacto não firmou. Escolha de novo.");
          return;
        }
        persistir(true);
        fecharModal();
        avisar(msg);
        entrarOverworld();
        V.tutorial.iniciar();
        setTimeout(function () {
          avisar("Fale com Maela na praça. Ela espera o seu primeiro comando.");
        }, 700);
      });
      grade.append(card);
    });
    box.append(grade);
    abrirModal("O primeiro pacto", box, {
      semFechar: true,
      rotuloFechar: "Escolha uma criatura",
    });
  }

  function abrirAparencia() {
    if (!estado || !noOverworld()) return;
    V.aparencia.abrir({
      inicial: estado.aparencia,
      equip: estado.equip,
      titulo: "Aparência",
      podeCancelar: true,
      aoConfirmar: function (ap) {
        estado.aparencia = ap;
        persistir();
        V.inventario.atualizar();
        avisar("Visual atualizado.");
      },
    });
  }

  function continuar() {
    const lido = V.carregarJogo();
    if (!lido.ok) {
      $("aviso-titulo").textContent = lido.detalhe + " Comece uma jornada nova. Uma cópia do texto ruim ficou guardada neste navegador.";
      $("btn-continuar").disabled = !temSave();
      return;
    }
    estado = lido.estado;
    combate = null;
    V.hud.reiniciar();
    if (!estado.flags.starter_escolhido || !estado.grupo.length) {
      abrirEscolhaStarter();
      if (lido.avisos && lido.avisos.length) avisar(lido.avisos[0]);
      return;
    }
    entrarOverworld();
    V.tutorial.iniciar();
    if (lido.avisos && lido.avisos.length) avisar(lido.avisos[0]);
  }

  function irPara(cenaId) {
    const motivo = V.motivoCena(estado, cenaId);
    if (motivo) {
      avisar(motivo);
      V.audio.tocar("erro");
      return;
    }
    const origem = estado.cena;
    estado.cena = cenaId;
    persistir(true);
    renderJogo();
    avisar("");
    V.audio.tocar("clique");
    if (origem !== cenaId && cenaId === "mata_trilha" && V.sortearEmboscadaTrilha) {
      const emboscada = V.sortearEmboscadaTrilha(estado);
      if (emboscada) {
        setTimeout(function () {
          if (!estado || estado.cena !== "mata_trilha" || combate) return;
          avisar("Algo se move na névoa...");
          comecarBatalha(emboscada);
        }, 450);
      }
    }
  }

  function renderJogo() {
    V._estadoRef = estado;
    const cena = V.CENAS[estado.cena] || V.CENAS.praca;
    estado.codex = estado.codex || { inimigos: [], locais: [] };
    if (estado.codex.locais.indexOf(estado.cena) < 0) estado.codex.locais.push(estado.cena);
    $("btn-pause").hidden = false;
    const artigo = $("cena");
    artigo.replaceChildren();
    const olho = document.createElement("p");
    olho.className = "sobretitulo";
    olho.textContent = cena.regiao;
    const titulo = document.createElement("h2");
    titulo.textContent = cena.nome;
    artigo.append(olho, titulo);
    preencher(V.descreverCena(estado)).split("\n\n").forEach(function (bloco) {
      if (bloco.trim()) artigo.append(paragrafo(bloco));
    });
    const sprites = document.createElement("div");
    sprites.className = "cena-sprites";
    const frente = estado.grupo[estado.ativo] || estado.grupo[0];
    const idsSprite = [frente ? (frente.sprite || frente.uid) : "andarilho"];
    if (estado.cena === "mata_trilha" && !estado.flags.lira_aliada && !estado.flags.lira_recusou) idsSprite.push("lira");
    if (estado.cena === "mata_lobo" && !estado.flags.lobo_pacto && !estado.flags.lobo_ignorado) idsSprite.push("uivo");
    if (estado.cena === "fornalha" && estado.flags.chave_fornalha && !estado.flags.cinabre_pacto && !estado.flags.cinabre_ignorado) idsSprite.push("cinabre");
    if (estado.cena === "mata_carvalho" && !estado.flags.raiz_pacto) idsSprite.push("raiz");
    if ((estado.cena === "praca" || estado.cena === "ferreiro" || estado.cena === "herbalista") && V.lojasNaCena(estado).length) {
      idsSprite.push("mercador");
    }
    if (estado.cena === "mata_trilha" && estado.flags.fragmento_mata) idsSprite.push("mercador");
    idsSprite.filter(function (id, i, arr) { return arr.indexOf(id) === i; }).slice(0, 3).forEach(function (id) {
      const wrap = document.createElement("div");
      wrap.innerHTML = V.sprite(id);
      if (wrap.firstChild) sprites.append(wrap.firstChild);
    });
    artigo.append(sprites);
    const acoes = document.createElement("div");
    acoes.className = "acoes";
    V.acoesDaCena(estado).forEach(function (acao) {
      let rotulo = acao.rotulo;
      if (acao.efeito === "descansar" && V.custoDescanso) {
        rotulo = acao.rotulo + " (" + V.custoDescanso(estado) + " moedas)";
      }
      if (acao.loja) {
        const b = botao(rotulo, function () { executarAcaoCena(acao); }, acao.principal || true);
        b.classList.add("acao-loja");
        acoes.append(b);
        return;
      }
      acoes.append(botao(rotulo, function () { executarAcaoCena(acao); }, acao.principal));
    });
    artigo.append(acoes);

    document.querySelectorAll("[data-mapa]").forEach(function (botaoMapa) {
      const mapa = botaoMapa.getAttribute("data-mapa");
      const bloqueio = V.motivoMapa(estado, mapa);
      botaoMapa.setAttribute("aria-disabled", bloqueio ? "true" : "false");
      botaoMapa.setAttribute("aria-current", cena.mapa === mapa ? "true" : "false");
      botaoMapa.classList.toggle("mapa-bloqueado", !!bloqueio);
      botaoMapa.classList.toggle("mapa-aberto", !bloqueio);
      botaoMapa.title = bloqueio || "";
    });

    const painel = $("painel");
    painel.replaceChildren();
    const etapa = V.ETAPAS[estado.etapa] || V.ETAPAS[1];
    const h = document.createElement("h2");
    h.textContent = etapa.titulo;
    painel.append(h, paragrafo(etapa.detalhe),
      paragrafo((V.i18n ? V.i18n.t("ui.moedas") : "Moedas") + ": " + estado.ouro +
        " · Encantamento: " + (estado.moedasEncanto || 0) + " ✦"));
    const puHud = (estado.powerups || []).filter(function (p) { return p.cargas > 0; });
    if (puHud.length) {
      painel.append(paragrafo("Power-ups: " + puHud.map(function (p) {
        return V.POWERUPS[p.id].nome + " ×" + p.cargas;
      }).join(", ")));
    }
    if ((estado.bencoes || []).length) {
      painel.append(paragrafo("Bênçãos: " + estado.bencoes.map(function (id) { return V.BENCOES[id].nome; }).join(", ")));
    }
    if ((estado.reliquias || []).length) {
      painel.append(paragrafo("Relíquias: " + estado.reliquias.map(function (id) { return V.RELIQUIAS[id].nome; }).join(", ")));
    }
    const hGrupo = document.createElement("h3");
    hGrupo.textContent = "Criaturas em campo";
    painel.append(hGrupo);
    if (!estado.grupo.length) painel.append(paragrafo("Nenhuma criatura no pacto ainda."));
    estado.grupo.forEach(function (pessoa, indice) {
      const ehPrincipal = V.ehPrincipal ? V.ehPrincipal(estado, indice) : indice === (estado.principal || 0);
      const cartao = document.createElement("button");
      cartao.type = "button";
      cartao.className = "pessoa-mini" + (indice === estado.ativo ? " frente" : "") + (ehPrincipal ? " principal" : "") + (pessoa.hp <= 0 ? " caida" : "");
      const titulo = document.createElement("strong");
      let rotulo = pessoa.nome + " · nv." + pessoa.nivel;
      if (ehPrincipal) rotulo += " · principal";
      if (pessoa.hp <= 0) rotulo += " · caída";
      titulo.textContent = rotulo;
      cartao.append(titulo);
      cartao.append(barra("Vida", pessoa.hp, pessoa.hpMax, ""));
      cartao.append(barra("Alento", pessoa.mana, pessoa.manaMax, "alento"));
      cartao.addEventListener("click", function () {
        if (pessoa.hp <= 0) {
          avisar(pessoa.nome + " está caída. Descanse na estalagem ou use um elixir.");
          return;
        }
        estado.ativo = indice;
        persistir();
        renderJogo();
      });
      painel.append(cartao);
    });
  }

  function barra(rotulo, valor, maximo, classe) {
    const caixa = document.createElement("div");
    const pct = maximo > 0 ? Math.max(0, Math.min(100, (valor / maximo) * 100)) : 0;
    caixa.className = "barra " + classe;
    caixa.title = rotulo + " " + valor + " de " + maximo;
    const span = document.createElement("span");
    span.style.width = pct + "%";
    caixa.append(span);
    caixa.setAttribute("role", "meter");
    caixa.setAttribute("aria-label", rotulo);
    caixa.setAttribute("aria-valuenow", String(valor));
    caixa.setAttribute("aria-valuemax", String(maximo));
    caixa.setAttribute("aria-valuemin", "0");
    return caixa;
  }

  function executarAcaoCena(acao) {
    if (acao.vai) {
      irPara(acao.vai);
      return;
    }
    if (acao.dialogo) {
      abrirDialogo(acao.dialogo);
      return;
    }
    if (acao.efeito) {
      const texto = V.aplicarEfeito(acao.efeito, estado);
      persistir();
      refreshExploracao();
      avisar(texto);
      return;
    }
    if (acao.loja) {
      abrirLoja(acao.loja);
      return;
    }
    if (acao.batalha) comecarBatalha(acao.batalha);
  }

  function abrirDialogo(id) {
    const dialogo = V.DIALOGOS[id];
    if (!dialogo) {
      avisar("Essa conversa não está disponível.");
      return;
    }
    desenharNo(dialogo, dialogo.entrada, "");
  }

  function aposDialogoMaela() {
    if (!estado || !estado.flags.se_apresentou || estado.flags.prova_inicial) return;
    if (!estado.grupo || !estado.grupo.length) return;
    setTimeout(function () {
      if (!estado || combate || estado.flags.prova_inicial) return;
      avisar("Um rato de cinza salta da erva — a primeira prova começa.");
      comecarBatalha("prova_inicial");
    }, 500);
  }

  function desenharNo(dialogo, chave, extra) {
    const no = dialogo.nos[chave];
    const box = document.createElement("div");
    if (no.quem) {
      const quem = document.createElement("p");
      quem.className = "quem";
      quem.textContent = no.quem;
      box.append(quem);
    }
    box.append(paragrafo(preencher(no.texto)));
    if (extra) box.append(paragrafo(extra));
    const acoes = document.createElement("div");
    acoes.className = "acoes";
    if (no.escolhas) {
      no.escolhas.forEach(function (opcao) {
        acoes.append(botao(opcao.rotulo, function () {
          let efeito = "";
          if (opcao.efeito) efeito = V.aplicarEfeito(opcao.efeito, estado);
          persistir();
          if (opcao.proximo) desenharNo(dialogo, opcao.proximo, efeito);
          else {
            fecharModal();
            refreshExploracao();
            avisar(efeito);
            if (opcao.efeito === "aceitar_selo" || opcao.efeito === "hesitar_selo") aposDialogoMaela();
          }
        }, true));
      });
    } else if (no.proximo) {
      acoes.append(botao("Continuar", function () { desenharNo(dialogo, no.proximo, ""); }, true));
    } else {
      acoes.append(botao("Encerrar conversa", function () {
        fecharModal();
        refreshExploracao();
        aposDialogoMaela();
      }, true));
    }
    box.append(acoes);
    abrirModal(no.quem || "Conversa", box);
  }

  function abrirGrupo() {
    const box = document.createElement("div");
    estado.grupo.forEach(function (pessoa, indice) {
      const atributos = V.atributos(pessoa, estado);
      const ehPrincipal = V.ehPrincipal ? V.ehPrincipal(estado, indice) : indice === (estado.principal || 0);
      const bloco = document.createElement("section");
      const h = document.createElement("h3");
      h.textContent = pessoa.nome + " — " + pessoa.titulo + (ehPrincipal ? " · principal" : "");
      bloco.append(h, paragrafo(pessoa.texto));
      bloco.append(paragrafo(
        "Nível " + pessoa.nivel + " · experiência " + pessoa.xp + "/" + V.xpPara(pessoa.nivel) +
        " · vida " + pessoa.hp + "/" + pessoa.hpMax +
        " · alento " + pessoa.mana + "/" + pessoa.manaMax +
        (ehPrincipal ? " · +50% XP" : "")
      ));
      bloco.append(paragrafo(
        "Ataque " + atributos.atk + " · defesa " + atributos.def +
        " · magia " + atributos.mag + " · agilidade " + atributos.spd +
        " · afinidade " + V.nomeAfinidade(pessoa.afinidade)
      ));
      bloco.append(paragrafo("Habilidades:"));
      pessoa.habilidades.forEach(function (id) {
        const hab = V.HABILIDADES[id];
        if (!hab) return;
        bloco.append(paragrafo("• " + hab.nome + " — " + (V.descricaoHabilidade ? V.descricaoHabilidade(hab) : hab.texto)));
      });
      if (!ehPrincipal) {
        bloco.append(botao("Tornar principal", function () {
          const msg = V.definirPrincipal
            ? V.definirPrincipal(estado, indice)
            : ((estado.principal = indice), pessoa.nome + " é o principal.");
          persistir();
          avisar(msg);
          if (V.audio) V.audio.tocar("nivel");
          fecharModal();
          abrirGrupo();
        }));
      } else {
        bloco.append(paragrafo("Companheiro principal: recebe +50% de experiência nas vitórias."));
      }
      if (pessoa.afinidade && V.FORTE_AFINIDADE && V.FORTE_AFINIDADE[pessoa.afinidade]) {
        const vs = V.FORTE_AFINIDADE[pessoa.afinidade].map(function (id) { return V.nomeAfinidade(id); }).join(", ");
        bloco.append(paragrafo("Estilo " + V.nomeAfinidade(pessoa.afinidade) + " é super eficaz contra " + vs + "."));
      }
      box.append(bloco);
    });
    box.append(paragrafo("Equipamento do treinador (fortalece as criaturas)"));
    ["arma", "armadura", "amuleto"].forEach(function (slot) {
      const rotulo = document.createElement("label");
      const nomeSlot = { arma: "Arma", armadura: "Armadura", amuleto: "Amuleto" }[slot];
      rotulo.textContent = nomeSlot;
      const select = document.createElement("select");
      select.setAttribute("aria-label", nomeSlot);
      if (slot === "amuleto") {
        const vazio = document.createElement("option");
        vazio.value = "";
        vazio.textContent = "Nenhum";
        select.append(vazio);
      }
      estado.arsenal.forEach(function (id) {
        const item = V.EQUIPAMENTOS[id];
        if (!item || item.slot !== slot) return;
        const op = document.createElement("option");
        op.value = id;
        op.textContent = item.nome;
        if (estado.equip[slot] === id) op.selected = true;
        select.append(op);
      });
      select.addEventListener("change", function () {
        const id = select.value;
        if (!id && slot === "amuleto") estado.equip.amuleto = null;
        else if (V.EQUIPAMENTOS[id] && estado.arsenal.indexOf(id) >= 0) estado.equip[slot] = id;
        persistir();
        renderJogo();
      });
      rotulo.append(select);
      box.append(rotulo);
    });
    abrirModal("Grupo", box);
  }

  function abrirBolsa() {
    const box = document.createElement("div");
    if (!estado.itens.length) box.append(paragrafo("Nenhum item comum na bolsa."));
    estado.itens.forEach(function (entrada) {
      const item = V.ITENS[entrada.id];
      const bloco = document.createElement("p");
      bloco.textContent = item.nome + " × " + entrada.qtd + ". " + item.texto;
      box.append(bloco);
      if (item.tipo === "cura" || item.tipo === "mana") {
        const select = document.createElement("select");
        select.setAttribute("aria-label", "Quem recebe " + item.nome);
        estado.grupo.forEach(function (pessoa) {
          const op = document.createElement("option");
          op.value = pessoa.uid;
          op.textContent = pessoa.nome;
          if (pessoa.uid === estado.grupo[estado.ativo].uid) op.selected = true;
          select.append(op);
        });
        box.append(select);
        box.append(botao("Usar " + item.nome, function () {
          const texto = V.usarFora(estado, entrada.id, select.value);
          persistir();
          fecharModal();
          renderJogo();
          avisar(texto);
        }));
      }
    });
    const powerups = (estado.powerups || []).filter(function (p) { return p.cargas > 0; });
    if (powerups.length) {
      const h = document.createElement("h3");
      h.textContent = "Power-ups";
      box.append(h);
      powerups.forEach(function (p) {
        const def = V.POWERUPS[p.id];
        box.append(paragrafo(def.nome + " ×" + p.cargas + ". " + def.texto + " Use na batalha."));
      });
    }
    abrirModal("Bolsa", box);
  }

  function abrirDiario() {
    const box = document.createElement("div");
    const etapa = V.ETAPAS[estado.etapa];
    box.append(paragrafo("Missão principal: " + etapa.titulo + ". " + etapa.detalhe));
    const secundarias = V.listarSecundarias(estado);
    if (!secundarias.length) box.append(paragrafo("Nenhuma tarefa secundária anotada ainda."));
    secundarias.forEach(function (tarefa) {
      box.append(paragrafo(tarefa.nome + " — " + tarefa.estado + ". " + tarefa.texto));
    });
    const h = document.createElement("h3");
    h.textContent = "Crônica";
    box.append(h);
    const filtro = document.createElement("label");
    filtro.textContent = "Filtrar por etapa ";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Filtrar crônica por etapa");
    [
      { v: "0", t: "Todas" },
      { v: "1", t: "1 — Brumalva" },
      { v: "2", t: "2 — Bosque" },
      { v: "3", t: "3 — Campo" },
      { v: "4", t: "4 — Ruínas" },
      { v: "5", t: "5 — Minas" },
      { v: "6", t: "6 — Castelo" },
      { v: "7", t: "7 — Selo" },
    ].forEach(function (op) {
      const o = document.createElement("option");
      o.value = op.v;
      o.textContent = op.t;
      select.append(o);
    });
    const lista = document.createElement("div");
    function textoLinha(linha) {
      return typeof linha === "string" ? linha : (linha && linha.texto) || "";
    }
    function etapaLinha(linha) {
      return typeof linha === "string" ? estado.etapa : (linha && linha.etapa) || 1;
    }
    function desenharCronica() {
      lista.replaceChildren();
      const escolhida = Number(select.value) || 0;
      const linhas = (estado.cronica || []).slice().reverse().filter(function (linha) {
        return !escolhida || etapaLinha(linha) === escolhida;
      });
      if (!linhas.length) lista.append(paragrafo("Nada nesta etapa ainda."));
      linhas.forEach(function (linha) { lista.append(paragrafo(textoLinha(linha))); });
    }
    select.addEventListener("change", desenharCronica);
    filtro.append(select);
    box.append(filtro, lista);
    desenharCronica();
    abrirModal("Diário", box);
  }

  function abrirSalvar() {
    const box = document.createElement("div");
    box.className = "save-painel";
    box.append(paragrafo("Autosave grava sozinho enquanto você joga. Use os slots para cópias manuais (útil no celular)."));

    function montar() {
      const lista = document.createElement("div");
      lista.className = "save-slots";
      (V.listarSlots() || []).forEach(function (slot) {
        const card = document.createElement("div");
        card.className = "save-slot" + (slot.vazio ? " vazio" : "") + (slot.corrompido ? " ruim" : "");
        const titulo = document.createElement("strong");
        titulo.textContent = slot.rotulo;
        card.append(titulo);
        if (slot.vazio) {
          card.append(paragrafo("Vazio"));
        } else if (slot.corrompido) {
          card.append(paragrafo("Arquivo ilegível."));
        } else {
          const r = slot.resumo;
          card.append(paragrafo(r.nome + " · " + r.etapa + (r.dificuldade ? " · " + r.dificuldade : "")));
          card.append(paragrafo(r.zona + " · " + r.grupo + " criatura(s) · " + r.ouro + " moedas"));
          card.append(paragrafo(r.quandoTexto));
        }
        const acoes = document.createElement("div");
        acoes.className = "save-acoes";
        if (estado) {
          acoes.append(botao(slot.vazio ? "Salvar aqui" : "Sobrescrever", function () {
            if (!persistirSlot(slot.id)) return;
            if (V.audio) V.audio.tocar("salvar");
            fecharModal();
            avisar("Jornada gravada em " + slot.rotulo + ".");
          }, true));
        }
        if (!slot.vazio && !slot.corrompido) {
          acoes.append(botao("Carregar", function () {
            const lido = V.carregarSlot(slot.id);
            if (!lido.ok) {
              avisar(lido.detalhe);
              return;
            }
            estado = lido.estado;
            combate = null;
            persistir(true);
            fecharModal();
            V.hud.reiniciar();
            if (!estado.flags.starter_escolhido || !estado.grupo.length) {
              abrirEscolhaStarter();
            } else {
              entrarOverworld();
              V.tutorial.iniciar();
            }
            avisar(lido.avisos && lido.avisos.length ? lido.avisos[0] : ("Carregou " + slot.rotulo + "."));
          }));
          acoes.append(botao("Apagar", function () {
            const conf = document.createElement("div");
            conf.append(paragrafo("Apagar " + slot.rotulo + "? Isso não desfaz."));
            conf.append(botao("Apagar de verdade", function () {
              V.apagarSlot(slot.id);
              fecharModal();
              abrirSalvar();
              avisar(slot.rotulo + " apagado.");
            }, true));
            conf.append(botao("Cancelar", function () { fecharModal(); abrirSalvar(); }));
            abrirModal("Apagar slot", conf, { semFechar: true });
          }));
        }
        card.append(acoes);
        lista.append(card);
      });
      box.append(lista);
    }
    montar();

    if (estado) {
      box.append(botao("Salvar agora (autosave)", function () {
        if (persistir()) {
          fecharModal();
          avisar("Autosave atualizado.");
        }
      }, true));
      box.append(botao("Exportar arquivo", function () {
        const exp = V.exportarSave(estado);
        if (!exp.ok) {
          avisar(exp.detalhe);
          return;
        }
        const blob = new Blob([exp.texto], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "valdria-" + (estado.nome || "jornada").toLowerCase() + ".json";
        link.click();
        URL.revokeObjectURL(link.href);
      }));
    }

    const arquivo = document.createElement("input");
    arquivo.type = "file";
    arquivo.accept = "application/json,.json";
    arquivo.setAttribute("aria-label", "Importar arquivo de jornada");
    arquivo.addEventListener("change", function () {
      const file = arquivo.files && arquivo.files[0];
      if (!file) return;
      const leitor = new FileReader();
      leitor.onload = function () {
        const lido = V.interpretarSave(String(leitor.result || ""));
        if (!lido.ok) {
          avisar(lido.detalhe + " A jornada atual foi mantida.");
          return;
        }
        estado = lido.estado;
        combate = null;
        persistirSlot(estado.slotAtivo || 1);
        fecharModal();
        V.hud.reiniciar();
        if (!estado.flags.starter_escolhido || !estado.grupo.length) abrirEscolhaStarter();
        else {
          entrarOverworld();
          V.tutorial.iniciar();
        }
        avisar(lido.avisos && lido.avisos.length ? lido.avisos[0] : "Arquivo importado.");
      };
      leitor.readAsText(file, "utf-8");
    });
    const rotuloArq = document.createElement("label");
    rotuloArq.className = "save-import";
    rotuloArq.textContent = "Importar arquivo JSON ";
    rotuloArq.append(arquivo);
    box.append(rotuloArq);

    if (estado) {
      box.append(botao("Voltar ao título", function () {
        persistir(true);
        combate = null;
        fecharModal();
        prepararTitulo();
      }));
    }
    abrirModal("Salvar e carregar", box);
  }

  function abrirAjuda() {
    const box = document.createElement("div");
    $("ajuda-fonte").childNodes.forEach(function (nodo) {
      box.append(nodo.cloneNode(true));
    });
    abrirModal("Ajuda", box);
  }

  function linhaCriatura(pessoa) {
    return (pessoa.nomeExibido || pessoa.nome) + " · nv." + pessoa.nivel +
      " · " + pessoa.hp + "/" + pessoa.hpMax + " PV";
  }

  function abrirArmazem() {
    if (!estado) return;
    V.garantirArmazem(estado);
    V.normalizarEquipeArmazem(estado);

    function pintar() {
      const box = document.createElement("div");
      box.className = "armazem-box";
      box.append(paragrafo(
        "Equipe ativa: até " + (V.MAX_EQUIPE || 6) + " criaturas. O resto fica no Armazém do Pacto (" +
        (estado.armazem.length) + "/" + (V.MAX_ARMAZEM || 24) + ")."
      ));

      const colEq = document.createElement("div");
      colEq.className = "armazem-col";
      const hEq = document.createElement("h3");
      hEq.textContent = "Equipe (" + estado.grupo.length + "/" + (V.MAX_EQUIPE || 6) + ")";
      colEq.append(hEq);
      if (!estado.grupo.length) colEq.append(paragrafo("Vazia."));
      estado.grupo.forEach(function (p, i) {
        const linha = document.createElement("div");
        linha.className = "armazem-linha";
        const marcas = [];
        if (i === estado.ativo) marcas.push("frente");
        if (V.ehPrincipal ? V.ehPrincipal(estado, i) : i === (estado.principal || 0)) marcas.push("principal");
        linha.append(paragrafo(linhaCriatura(p) + (marcas.length ? " · " + marcas.join(" · ") : "")));
        if (estado.grupo.length > 1) {
          linha.append(botao("Guardar", function () {
            const msg = V.depositarNoArmazem(estado, i);
            persistir(true);
            avisar(msg);
            if (V.audio) V.audio.tocar("salvar");
            pintar();
            atualizarHudOw();
          }));
        }
        colEq.append(linha);
      });

      const colArm = document.createElement("div");
      colArm.className = "armazem-col";
      const hArm = document.createElement("h3");
      hArm.textContent = "Armazém (" + estado.armazem.length + "/" + (V.MAX_ARMAZEM || 24) + ")";
      colArm.append(hArm);
      if (!estado.armazem.length) colArm.append(paragrafo("Nenhuma criatura guardada."));
      estado.armazem.forEach(function (p, i) {
        const linha = document.createElement("div");
        linha.className = "armazem-linha";
        linha.append(paragrafo(linhaCriatura(p)));
        linha.append(botao("Retirar", function () {
          const msg = V.retirarDoArmazem(estado, i);
          persistir(true);
          avisar(msg);
          if (V.audio) V.audio.tocar(msg.indexOf("entra") >= 0 ? "nivel" : "erro");
          pintar();
          atualizarHudOw();
        }, estado.grupo.length < (V.MAX_EQUIPE || 6)));
        colArm.append(linha);
      });

      const grade = document.createElement("div");
      grade.className = "armazem-grade";
      grade.append(colEq, colArm);
      box.append(grade);
      abrirModal("Armazém do Pacto", box);
    }

    pintar();
  }

  function comecarBatalha(id) {
    if (!estado.grupo || !estado.grupo.length) {
      avisar("Sem criatura no pacto não há luta. Fale com Maela e escolha seu primeiro companheiro.");
      return;
    }
    if (V.overworld) V.overworld.sair();
    snapshot = V.clonar(estado);
    persistir(true);
    encontroAtual = id;
    const vigor = !!estado.flags.vigor_descanso;
    combate = V.prepararCombate(estado, id);
    pendente = null;
    const zonaAtual = estado.overworld ? V.zonaPorId(estado.overworld.zona) : null;
    $("arena").dataset.bioma = zonaAtual ? zonaAtual.bioma : "vila";
    mostrar("tela-batalha");
    const rotuloDiff = V.nomeDificuldade ? V.nomeDificuldade(estado) : "";
    $("batalha-titulo").textContent = combate.titulo + (rotuloDiff ? " · " + rotuloDiff : "");
    $("log").replaceChildren();
    if (vigor) {
      const p = document.createElement("p");
      p.textContent = "O descanso recente envolve o grupo num véu curto. Defesa reforçada nesta luta.";
      $("log").append(p);
    }
    montarArena();
    renderAcoes();
    atualizarVez();
    V.audio.tocar("entrarBatalha");
  }

  function pessoaPorBid(bid) {
    return combate.aliados.concat(combate.inimigos).find(function (p) { return p.bid === bid; });
  }

  function montarArena() {
    desenharFileira($("lado-inimigos"), combate.inimigos, "inimigo");
    desenharFileira($("lado-aliados"), combate.aliados, "aliado");
  }

  function desenharFileira(pai, lista, lado) {
    pai.replaceChildren();
    lista.forEach(function (pessoa) {
      const carta = document.createElement("article");
      carta.className = "carta " + lado;
      carta.dataset.bid = pessoa.bid;
      carta.dataset.lado = lado;
      carta.setAttribute("role", "button");
      carta.tabIndex = 0;
      const figura = document.createElement("div");
      figura.className = "figura";
      figura.innerHTML = V.sprite(pessoa.sprite || pessoa.modelo || pessoa.uid, lado === "aliado" ? "direita" : "esquerda");
      const nome = document.createElement("strong");
      nome.className = "nome";
      const afin = document.createElement("span");
      afin.className = "afinidade";
      const nums = document.createElement("p");
      nums.className = "nums";
      const vida = barra("Vida", pessoa.hp, pessoa.hpMax, "");
      const alento = barra("Alento", pessoa.mana, pessoa.manaMax, "alento");
      const status = document.createElement("ul");
      status.className = "status-lista";
      const flutuante = document.createElement("span");
      flutuante.className = "flutuante";
      carta.append(figura, nome, afin, nums, vida, alento, status, flutuante);
      carta.addEventListener("click", function (evento) {
        evento.preventDefault();
        clicarCartaBatalha(pessoa.bid, lado);
      });
      carta.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
          evento.preventDefault();
          clicarCartaBatalha(pessoa.bid, lado);
        }
      });
      pai.append(carta);
      atualizarCarta(carta, pessoa);
    });
    marcarCartasClicaveis();
  }

  function nomeCombatente(pessoa) {
    return (pessoa && (pessoa.nomeExibido || pessoa.nome)) || "?";
  }

  function atualizarMiraBatalha() {
    const el = $("batalha-mira");
    if (!el) return;
    if (!combate || combate.fim) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    const atacante = combate.aliados[combate.ativo];
    el.hidden = false;
    if (pendente && pendente.modo === "alvo") {
      const ladoTxt = pendente.lado === "aliado" ? "aliado" : "inimigo";
      el.innerHTML = "<span class=\"mira-atacante\">Ataca: <strong>" + nomeCombatente(atacante) +
        "</strong></span> <span class=\"mira-seta\">→</span> <span class=\"mira-alvo mira-escolha\">Escolha o " + ladoTxt + "</span>";
      return;
    }
    if (pendente && pendente.modo === "atacante") {
      el.innerHTML = "<span class=\"mira-escolha\">Escolha quem vai atacar</span>";
      return;
    }
    el.innerHTML = "<span class=\"mira-atacante\">Ataca: <strong>" + nomeCombatente(atacante) +
      "</strong></span> <span class=\"mira-seta\">→</span> <span class=\"mira-alvo\">escolha o alvo no golpe</span>";
  }

  function definirAtacante(indice, silencioso) {
    if (!combate || combate.fim) return false;
    const pessoa = combate.aliados[indice];
    if (!pessoa || pessoa.hp <= 0) return false;
    if (indice === combate.ativo) return true;
    combate.ativo = indice;
    if (estado && estado.grupo) {
      const gIdx = estado.grupo.findIndex(function (g) { return g.uid === pessoa.uid; });
      if (gIdx >= 0) estado.ativo = gIdx;
    }
    montarArena();
    if (!silencioso) {
      const li = document.createElement("li");
      li.textContent = nomeCombatente(pessoa) + " fica pronto para atacar.";
      $("log").append(li);
      if (V.audio && V.audio.tocar) V.audio.tocar("clique");
    }
    return true;
  }

  function marcarCartasClicaveis() {
    const cartas = document.querySelectorAll("#arena .carta");
    cartas.forEach(function (carta) {
      carta.classList.remove("clicavel", "alvo-ok", "alvo-bloqueado", "mira-atacante");
      if (!combate || combate.fim || ocupado) {
        carta.removeAttribute("title");
        return;
      }
      const pessoa = pessoaPorBid(carta.dataset.bid);
      const lado = carta.dataset.lado;
      if (!pessoa || pessoa.hp <= 0) {
        carta.classList.add("alvo-bloqueado");
        carta.title = "Caído";
        return;
      }
      if (pendente && pendente.modo === "alvo") {
        if (lado === pendente.lado) {
          carta.classList.add("clicavel", "alvo-ok");
          carta.title = "Clique para escolher quem recebe o golpe";
        } else {
          carta.classList.add("alvo-bloqueado");
          carta.title = "Alvo inválido para esta ação";
        }
        return;
      }
      if (pendente && (pendente.modo === "trocar" || pendente.modo === "atacante")) {
        if (lado === "aliado") {
          carta.classList.add("clicavel", "alvo-ok");
          if (pessoa.bid === (combate.aliados[combate.ativo] && combate.aliados[combate.ativo].bid)) {
            carta.classList.add("mira-atacante");
            carta.title = "Já é quem vai atacar";
          } else {
            carta.title = "Clique para escolher quem ataca";
          }
        } else {
          carta.classList.add("alvo-bloqueado");
        }
        return;
      }
      if (pendente) {
        carta.classList.add("alvo-bloqueado");
        carta.title = "Escolha uma opção abaixo ou Voltar";
        return;
      }
      if (lado === "aliado") {
        const ativo = combate.aliados[combate.ativo];
        carta.classList.add("clicavel");
        if (ativo && pessoa.bid === ativo.bid) {
          carta.classList.add("mira-atacante");
          carta.title = "Quem ataca agora · clique em outro aliado para trocar";
        } else {
          carta.title = "Clique para escolher quem ataca (não gasta o turno)";
        }
      } else {
        carta.classList.add("clicavel", "alvo-ok");
        carta.title = "Clique para atacar este inimigo";
      }
    });
    atualizarMiraBatalha();
  }

  function clicarCartaBatalha(bid, lado) {
    if (ocupado || !combate || combate.fim || $("modal").hidden === false) return;
    if (V.ui && (V.ui.pauseAberto || V.ui.configAberto)) return;
    const pessoa = pessoaPorBid(bid);
    if (!pessoa || pessoa.hp <= 0) {
      avisarBatalha("Esse combatente já caiu.");
      return;
    }

    if (pendente && pendente.modo === "alvo") {
      if (lado !== pendente.lado) {
        avisarBatalha(pendente.lado === "inimigo" ? "Escolha um inimigo." : "Escolha um aliado.");
        return;
      }
      const acao = pendente.acao;
      pendente = null;
      mostrarHabDetalhe("");
      agir(Object.assign({ alvo: bid }, acao));
      return;
    }

    if (pendente && (pendente.modo === "trocar" || pendente.modo === "atacante")) {
      if (lado !== "aliado") {
        avisarBatalha("Escolha quem vai atacar na sua equipe.");
        return;
      }
      const indice = combate.aliados.findIndex(function (p) { return p.bid === bid; });
      if (indice < 0) return;
      pendente = null;
      mostrarHabDetalhe("");
      definirAtacante(indice);
      renderAcoes();
      return;
    }

    if (pendente) return;

    if (lado === "aliado") {
      const indice = combate.aliados.findIndex(function (p) { return p.bid === bid; });
      if (indice < 0) return;
      if (indice === combate.ativo) {
        avisarBatalha(nomeCombatente(pessoa) + " já é quem vai atacar.");
        return;
      }
      definirAtacante(indice);
      renderAcoes();
      return;
    }

    if (lado === "inimigo") {
      const agente = combate.aliados[combate.ativo];
      if (!agente || agente.hp <= 0) return;
      mostrarHabDetalhe("Ataque básico · estilo " + V.nomeAfinidade(agente.afinidade) + " · poder 10.");
      escolherAlvo({ tipo: "atacar" }, "inimigo", bid);
    }
  }

  function atualizarCarta(carta, pessoa) {
    const ativo = combate.aliados[combate.ativo];
    const ehPrincipal = !!(estado && V.ehPrincipal && pessoa && pessoa.uid &&
      estado.grupo.some(function (g, i) {
        return g.uid === pessoa.uid && V.ehPrincipal(estado, i);
      }));
    carta.classList.toggle("ativo", ativo && ativo.bid === pessoa.bid && pessoa.hp > 0);
    carta.classList.toggle("principal", ehPrincipal && pessoa.hp > 0);
    carta.classList.toggle("caido", pessoa.hp <= 0);
    carta.classList.toggle("ferido", pessoa.hp > 0 && pessoa.hp <= pessoa.hpMax * 0.35);
    const nomeBase = pessoa.nomeExibido || pessoa.nome;
    carta.querySelector(".nome").textContent = ehPrincipal ? nomeBase + " ★" : nomeBase;
    const afin = carta.querySelector(".afinidade");
    afin.textContent = V.nomeAfinidade(pessoa.afinidade);
    carta.querySelector(".nums").textContent = "Vida " + pessoa.hp + "/" + pessoa.hpMax + " · Alento " + pessoa.mana + "/" + pessoa.manaMax;
    const barras = carta.querySelectorAll(".barra > span");
    barras[0].style.width = (pessoa.hpMax ? (pessoa.hp / pessoa.hpMax) * 100 : 0) + "%";
    barras[1].style.width = (pessoa.manaMax ? (pessoa.mana / pessoa.manaMax) * 100 : 0) + "%";
    carta.querySelector(".barra").setAttribute("aria-valuenow", String(pessoa.hp));
    carta.querySelector(".barra.alento").setAttribute("aria-valuenow", String(pessoa.mana));
    const lista = carta.querySelector(".status-lista");
    lista.replaceChildren();
    (pessoa.status || []).forEach(function (s) {
      const li = document.createElement("li");
      li.textContent = (V.STATUS[s.id] || {}).nome || s.id;
      lista.append(li);
    });
  }

  function atualizarVez() {
    const pessoa = combate && combate.aliados[combate.ativo];
    if (!pessoa || combate.fim) {
      $("vez").textContent = "";
      atualizarMiraBatalha();
      return;
    }
    $("vez").textContent = "Atacante: " + nomeCombatente(pessoa) + " — o que fará?";
    marcarCartasClicaveis();
  }

  function vivos(lista) {
    return lista.filter(function (p) { return p.hp > 0; });
  }

  function renderAcoes() {
    const pai = $("acoes-batalha");
    pai.replaceChildren();
    pai.className = "pk-grade";
    limparPkInfo();
    if (!combate || combate.fim) {
      mostrarHabDetalhe("");
      atualizarMiraBatalha();
      marcarCartasClicaveis();
      return;
    }
    const agente = combate.aliados[combate.ativo];
    if (!pendente) {
      mostrarHabDetalhe("Clique num aliado para escolher quem ataca. Em Lutar, escolha o golpe e depois quem recebe.");
      atualizarVez();
      const luta = botaoPk("Lutar", "pk-lutar", function () { menuLutar(); });
      const bolsa = botaoPk("Bolsa", "pk-bolsa", function () { menuBolsa(); });
      const equipe = botaoPk("Quem ataca", "pk-equipe", function () { menuTroca(); });
      const fuga = botaoPk(combate.fugir ? "Fugir" : "Sem fuga", "pk-fugir", function () { agir({ tipo: "fugir" }); });
      if (!combate.fugir) fuga.disabled = true;
      pai.append(luta, bolsa, equipe, fuga);
      atualizarAfinidadeDica();
      marcarCartasClicaveis();
      return;
    }

    pai.className = pendente.grade || "pk-grade pk-grade-lista";
    if (pendente.modo !== "lutar") pai.append(botaoVoltarPk());
    (pendente.botoes || []).forEach(function (item) { pai.append(item); });
    if (pendente.modo === "lutar") pai.append(botaoVoltarPk());
    if (pendente.modo === "alvo") {
      $("vez").textContent = pendente.dica || "Escolha quem será atacado.";
      mostrarHabDetalhe("Clique na carta do alvo ou no botão com o nome.");
    } else if (pendente.modo === "trocar" || pendente.modo === "atacante") {
      $("vez").textContent = "Quem vai atacar?";
      mostrarHabDetalhe("Escolher atacante não gasta o turno. Depois use Lutar e escolha o alvo.");
    } else if (pendente.modo === "lutar") {
      $("vez").textContent = agente ? ("Qual golpe de " + nomeCombatente(agente) + "?") : "Escolha um golpe.";
    } else if (pendente.modo === "bolsa") {
      $("vez").textContent = "Abrir a bolsa.";
    }
    marcarCartasClicaveis();
  }

  function menuLutar() {
    const agente = combate.aliados[combate.ativo];
    if (!agente) return;
    const inimigo = vivos(combate.inimigos)[0];
    const botoes = [];

    const atk = botaoPk("Ataque", "pk-golpe", function () {
      pendente = null;
      limparPkInfo();
      escolherAlvo({ tipo: "atacar" }, "inimigo");
      atualizarAfinidadeDica();
    });
    atk.dataset.estilo = agente.afinidade || "neutro";
    const dicaAtk = "Ataque básico · " + V.nomeAfinidade(agente.afinidade) + " · poder 10";
    atk.title = dicaAtk;
    atk.addEventListener("mouseenter", function () {
      mostrarHabDetalhe(dicaAtk);
      mostrarPkInfo(
        "<span class=\"pk-info-tipo\">" + V.nomeAfinidade(agente.afinidade) + "</span>" +
        "<span class=\"pk-info-pp\">Poder 10</span>",
        true
      );
    });
    atk.addEventListener("focus", function () {
      mostrarHabDetalhe(dicaAtk);
      mostrarPkInfo(
        "<span class=\"pk-info-tipo\">" + V.nomeAfinidade(agente.afinidade) + "</span>" +
        "<span class=\"pk-info-pp\">Poder 10</span>",
        true
      );
    });
    botoes.push(atk);

    (agente.habilidades || []).forEach(function (id) {
      const hab = V.HABILIDADES[id];
      if (!hab) return;
      const b = botaoPk(hab.nome, "pk-golpe hab-btn", function () {
        if (hab.custo > agente.mana) {
          avisarBatalha("Alento insuficiente.");
          return;
        }
        pendente = null;
        limparPkInfo();
        if (hab.alvo === "si" || hab.alvo === "grupo-inimigo" || hab.alvo === "grupo-aliado") {
          mostrarHabDetalhe("");
          agir({ tipo: "habilidade", habilidade: id });
        } else {
          escolherAlvo({ tipo: "habilidade", habilidade: id }, hab.alvo === "aliado" ? "aliado" : "inimigo");
        }
      });
      b.dataset.estilo = hab.afinidade || "neutro";
      let dica = V.descricaoHabilidade(hab);
      if (inimigo && hab.afinidade && (hab.alvo === "inimigo" || hab.alvo === "grupo-inimigo")) {
        dica += " Contra " + inimigo.nome + ": " + V.rotuloEficacia(hab.afinidade, inimigo.afinidade) + ".";
      }
      b.title = dica;
      const infoHtml =
        "<span class=\"pk-info-tipo\">" + (hab.afinidade ? V.nomeAfinidade(hab.afinidade) : "Neutro") + "</span>" +
        "<span class=\"pk-info-pp\">Alento " + agente.mana + "/" + agente.manaMax + " · custo " + (hab.custo || 0) + "</span>";
      b.addEventListener("mouseenter", function () {
        mostrarHabDetalhe(dica);
        mostrarPkInfo(infoHtml, true);
      });
      b.addEventListener("focus", function () {
        mostrarHabDetalhe(dica);
        mostrarPkInfo(infoHtml, true);
      });
      if (hab.custo > agente.mana) b.disabled = true;
      botoes.push(b);
    });

    pendente = { modo: "lutar", grade: "pk-grade pk-grade-golpes", botoes: botoes };
    renderAcoes();
  }

  function menuBolsa() {
    const usaveis = (estado.itens || []).filter(function (entrada) {
      const item = V.ITENS[entrada.id];
      return item && item.tipo !== "missao";
    });
    const powers = (estado.powerups || []).filter(function (p) { return p.cargas > 0; });
    if (!usaveis.length && !powers.length) {
      avisarBatalha("A bolsa está vazia.");
      return;
    }
    const botoes = [];
    usaveis.forEach(function (entrada) {
      const item = V.ITENS[entrada.id];
      const b = botaoPk(item.nome + " ×" + entrada.qtd, "pk-item", function () {
        pendente = null;
        limparPkInfo();
        if (item.tipo === "buff") agir({ tipo: "item", item: item.id });
        else if (item.tipo === "dano" || item.tipo === "captura") escolherAlvo({ tipo: "item", item: item.id }, "inimigo");
        else escolherAlvo({ tipo: "item", item: item.id }, "aliado");
      });
      b.title = item.texto;
      b.addEventListener("mouseenter", function () {
        mostrarHabDetalhe(item.texto);
        mostrarPkInfo(item.nome + " ×" + entrada.qtd);
      });
      b.addEventListener("focus", function () {
        mostrarHabDetalhe(item.texto);
        mostrarPkInfo(item.nome + " ×" + entrada.qtd);
      });
      botoes.push(b);
    });
    powers.forEach(function (p) {
      const def = V.POWERUPS[p.id];
      if (!def) return;
      const b = botaoPk(def.nome + " ×" + p.cargas, "pk-power", function () {
        pendente = null;
        limparPkInfo();
        agir({ tipo: "powerup", powerup: p.id });
      });
      b.title = def.texto || def.nome;
      botoes.push(b);
    });
    pendente = { modo: "bolsa", grade: "pk-grade pk-grade-lista", botoes: botoes };
    renderAcoes();
  }

  function estiloDaAcao(acao, agente) {
    if (!acao) return agente && agente.afinidade;
    if (acao.tipo === "habilidade" && acao.habilidade && V.HABILIDADES[acao.habilidade]) {
      return V.HABILIDADES[acao.habilidade].afinidade || null;
    }
    if (acao.tipo === "atacar") return agente && agente.afinidade;
    if (acao.tipo === "item" && acao.item && V.ITENS[acao.item]) return V.ITENS[acao.item].afinidade || null;
    return null;
  }

  function mostrarHabDetalhe(texto) {
    const el = $("hab-detalhe");
    if (!el) return;
    if (!texto) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = texto;
  }

  function botaoAlvo(pessoa, acao, agente) {
    const estilo = estiloDaAcao(acao, agente);
    const ladoAlvo = pessoa.lado === "aliado" || (combate.aliados || []).some(function (a) { return a.bid === pessoa.bid; });
    let rotulo = (ladoAlvo ? "Em " : "Atacar ") + (pessoa.nomeExibido || pessoa.nome);
    let classe = "pk-alvo";
    if (estilo && pessoa.afinidade && V.rotuloEficacia) {
      const r = V.multiplicadorAfinidade(estilo, pessoa.afinidade);
      if (r.nota === "vantagem") {
        rotulo += " · Super!";
        classe += " eficaz";
      } else if (r.nota === "resistiu") {
        rotulo += " · Fraco";
        classe += " resistente";
      } else {
        rotulo += " · Neutro";
      }
    }
    const b = botaoPk(rotulo, classe, function () {
      pendente = null;
      mostrarHabDetalhe("");
      limparPkInfo();
      agir(Object.assign({ alvo: pessoa.bid }, acao));
    });
    b.title = V.nomeAfinidade(pessoa.afinidade) + (estilo ? " · golpe " + V.nomeAfinidade(estilo) : "");
    return b;
  }

  function escolherAlvo(acao, tipo, preferidoBid) {
    const agente = combate.aliados[combate.ativo];
    let lista = tipo === "aliado" ? vivos(combate.aliados) : vivos(combate.inimigos);
    if (tipo === "si") {
      agir(Object.assign({ alvo: agente.bid }, acao));
      return;
    }
    if (!lista.length) {
      avisarBatalha("Não há alvo válido.");
      return;
    }
    // Clique direto na carta: já escolheu o alvo.
    if (preferidoBid && lista.some(function (p) { return p.bid === preferidoBid; })) {
      agir(Object.assign({ alvo: preferidoBid }, acao));
      return;
    }
    const hab = acao.tipo === "habilidade" ? V.HABILIDADES[acao.habilidade] : null;
    let dica = "";
    if (hab) dica = V.descricaoHabilidade(hab);
    else if (acao.tipo === "atacar") {
      dica = "Ataque básico · estilo " + V.nomeAfinidade(agente.afinidade) + " · poder 10.";
    } else if (acao.tipo === "item" && acao.item && V.ITENS[acao.item]) {
      dica = V.ITENS[acao.item].texto || V.ITENS[acao.item].nome;
    }
    const pergunta = tipo === "aliado"
      ? ("Quem " + nomeCombatente(agente) + " ajuda?")
      : ("Quem " + nomeCombatente(agente) + " ataca?");
    if (dica) mostrarHabDetalhe(dica);
    pendente = {
      modo: "alvo",
      grade: "pk-grade pk-grade-lista",
      lado: tipo === "aliado" ? "aliado" : "inimigo",
      acao: acao,
      dica: pergunta,
      botoes: lista.map(function (pessoa) { return botaoAlvo(pessoa, acao, agente); }),
    };
    renderAcoes();
  }

  function menuHabilidades() {
    menuLutar();
  }

  function menuItens() {
    menuBolsa();
  }

  function menuTroca() {
    const vivosAliados = combate.aliados.map(function (pessoa, indice) {
      return { pessoa: pessoa, indice: indice };
    }).filter(function (item) {
      return item.pessoa.hp > 0;
    });
    if (vivosAliados.length <= 1) {
      avisarBatalha("Só há uma criatura em condições de atacar.");
      return;
    }
    pendente = {
      modo: "atacante",
      grade: "pk-grade pk-grade-lista",
      botoes: vivosAliados.map(function (item) {
        const ativo = item.indice === combate.ativo;
        const rotulo = (ativo ? "▶ " : "") + nomeCombatente(item.pessoa) + " · nv." + item.pessoa.nivel +
          (ativo ? " (atacante)" : "");
        return botaoPk(rotulo, "pk-membro" + (ativo ? " pk-membro-ativo" : ""), function () {
          pendente = null;
          limparPkInfo();
          definirAtacante(item.indice, ativo);
          renderAcoes();
        });
      }),
    };
    renderAcoes();
  }

  function avisarBatalha(texto) {
    const li = document.createElement("li");
    li.textContent = texto;
    $("log").append(li);
    V.audio.tocar("erro");
  }

  function agir(acao) {
    if (ocupado || !combate || combate.fim) return;
    const resultado = V.executarAcao(combate, acao, estado);
    if (resultado.erro) {
      avisarBatalha(resultado.erro);
      return;
    }
    combate = resultado.combate;
    reproduzir(resultado.mensagens, encerrarTurno);
  }

  function reproduzir(mensagens, fim) {
    fila = mensagens.slice();
    depoisFila = fim;
    ocupado = true;
    marcarCartasClicaveis();
    $("acoes-batalha").hidden = true;
    const comandos = document.querySelector(".pk-comandos");
    if (comandos) comandos.hidden = true;
    const painel = document.querySelector(".pk-painel");
    if (painel) painel.classList.add("pk-narrando");
    limparPkInfo();
    $("btn-pular").hidden = !fila.length;
    passo();
  }

  function passo() {
    if (!fila.length) {
      ocupado = false;
      marcarCartasClicaveis();
      $("btn-pular").hidden = true;
      $("acoes-batalha").hidden = false;
      const comandos = document.querySelector(".pk-comandos");
      if (comandos) comandos.hidden = false;
      const painel = document.querySelector(".pk-painel");
      if (painel) painel.classList.remove("pk-narrando");
      const callback = depoisFila;
      depoisFila = null;
      if (callback) callback();
      return;
    }
    mostrarMensagem(fila.shift());
    $("btn-pular").hidden = false;
    const vel = (V.config && V.config.dados && V.config.dados.velocidadeTexto) || "normal";
    const atraso = vel === "rapido" ? 120 : vel === "lento" ? 520 : 280;
    timer = setTimeout(passo, atraso);
  }

  function pular() {
    if (timer) clearTimeout(timer);
    while (fila.length) mostrarMensagem(fila.shift());
    fila = [];
    passo();
  }

  function mostrarMensagem(mensagem) {
    const li = document.createElement("li");
    li.className = "log-" + (mensagem.tipo || "info");
    li.textContent = mensagem.texto;
    const log = $("log");
    log.append(li);
    log.scrollTop = log.scrollHeight;
    (mensagem.visuais || []).forEach(function (visual) {
      const carta = document.querySelector('[data-bid="' + visual.bid + '"]');
      const pessoa = pessoaPorBid(visual.bid);
      if (pessoa && typeof visual.hp === "number") {
        pessoa.hp = visual.hp;
        if (typeof visual.mana === "number") pessoa.mana = visual.mana;
      }
      if (carta && pessoa) {
        atualizarCarta(carta, pessoa);
        carta.classList.remove("treme", "brilho", "investida", "hit-eficaz", "hit-resistiu", "hit-critico");
        void carta.offsetWidth;
        if (visual.classe === "dano") {
          carta.classList.add("treme");
          if (visual.nota === "vantagem") carta.classList.add("hit-eficaz");
          if (visual.nota === "resistiu") carta.classList.add("hit-resistiu");
          if (visual.critico) carta.classList.add("hit-critico");
        }
        if (visual.classe === "cura") carta.classList.add("brilho");
        if (visual.classe === "golpe") carta.classList.add("investida");
        if (visual.valor) {
          const flutuante = carta.querySelector(".flutuante");
          flutuante.textContent = (visual.classe === "cura" ? "+" : "−") + visual.valor;
          flutuante.className = "flutuante";
          void flutuante.offsetWidth;
          const extras = [visual.classe];
          if (visual.nota) extras.push(visual.nota);
          if (visual.critico) extras.push("critico");
          flutuante.className = "flutuante " + extras.join(" ");
        }
      }
    });
    if (mensagem.tipo === "cura") V.audio.tocar("cura");
    else if (mensagem.tipo === "vitoria" || mensagem.tipo === "captura") V.audio.tocar(mensagem.tipo === "captura" ? "captura" : "vitoria");
    else if (mensagem.tipo === "derrota") V.audio.tocar("derrota");
    else if (mensagem.tipo === "dano") {
      if (mensagem.texto && mensagem.texto.indexOf("Acerto preciso") >= 0) V.audio.tocar("critico");
      else if (mensagem.texto && mensagem.texto.indexOf("super eficaz") >= 0) V.audio.tocar("eficaz");
      else V.audio.tocar("golpe");
    }
    else if (mensagem.tipo === "status" || mensagem.tipo === "magia") V.audio.tocar("magia");
  }

  function encerrarTurno() {
    if (!combate) return;
    if (combate.fim === "vitoria") {
      V.aplicarVida(estado, combate, true);
      const resultado = V.concluirVitoria(estado, encontroAtual);
      persistir();
      combate = null;
      mostrarRecompensa(resultado);
      return;
    }
    if (combate.fim === "derrota") {
      estado = V.clonar(snapshot);
      mostrarDerrota();
      return;
    }
    if (combate.fim === "fuga") {
      estado.flags.fugiu_alguma = true;
      V.aplicarVida(estado, combate, true);
      persistir();
      combate = null;
      entrarOverworld();
      avisar("O grupo escapa. Quem caiu volta com 1 de vida.");
      return;
    }
    pendente = null;
    montarArena();
    renderAcoes();
    atualizarVez();
  }

  function mostrarRecompensa(resultado) {
    setTimeout(function () {
      const box = document.createElement("div");
      box.className = "resultado vitoria";
      box.append(paragrafo("Moedas agora: " + estado.ouro));
      if (V.nomeDificuldade) {
        box.append(paragrafo("Dificuldade: " + V.nomeDificuldade(estado)));
      }
      resultado.mensagens.forEach(function (texto) { box.append(paragrafo(texto)); });
      if (resultado.subidas.length) {
        const houveEvo = resultado.subidas.some(function (s) { return s.evoluiu; });
        V.audio.tocar(houveEvo ? "evolucao" : "nivel");
        const h = document.createElement("h3");
        h.textContent = "Níveis";
        box.append(h);
        let encGanhas = 0;
        resultado.subidas.forEach(function (subida) {
          let frase = subida.nome + " chega ao nível " + subida.nivel + ".";
          if (subida.evoluiu) {
            frase = (subida.de || subida.nomeAntigo || "A criatura") + " evolui para " + (subida.para || subida.nome) + "!";
            frase += " (nível " + subida.nivel + ")";
          }
          if (subida.habilidade) frase += " Aprende " + subida.habilidade + ".";
          if (subida.moedasEncanto) {
            encGanhas += subida.moedasEncanto;
            frase += " +" + subida.moedasEncanto + " ✦";
          }
          box.append(paragrafo(frase));
        });
        if (encGanhas) {
          box.append(paragrafo("Moedas de encantamento: " + (estado.moedasEncanto || 0) + " ✦ (Pausa → Encantamentos)."));
        }
      }
      if ((estado.bencoes || []).length) {
        box.append(paragrafo("Bênçãos ativas: " + estado.bencoes.map(function (id) { return V.BENCOES[id].nome; }).join(", ")));
      }
      abrirModal("Vitória", box, {
        aoFechar: function () {
          entrarOverworld();
          if (estado.flags.vitoria_final) avisar("O selo foi refeito. Fale com o poço no castelo.");
        },
      });
    }, 380);
  }

  function mostrarDerrota() {
    setTimeout(function () {
      const box = document.createElement("div");
      box.className = "resultado derrota";
      box.append(paragrafo("A cinza vence este encontro. O grupo recua até o momento anterior à luta: vida, bolsa e lugar voltam ao que eram."));
      const acoes = document.createElement("div");
      acoes.className = "acoes";
      acoes.append(botao("Tentar de novo", function () {
        aoFechar = null;
        fecharModal();
        comecarBatalha(encontroAtual);
      }, true));
      acoes.append(botao("Recuar", function () {
        aoFechar = null;
        fecharModal();
        combate = null;
        entrarOverworld();
        avisar("Você recua. Nada do que foi gasto na luta perdida ficou gasto.");
      }));
      box.append(acoes);
      abrirModal("Derrota", box, {
        aoFechar: function () {
          combate = null;
          entrarOverworld();
        },
      });
    }, 420);
  }

  function atalhoBatalha(tecla) {
    if ($("tela-batalha").hidden || ocupado || $("modal").hidden === false) return;
    if (pendente && tecla === "Escape") {
      pendente = null;
      renderAcoes();
      return;
    }
    if (pendente) return;
    // 1 Lutar, 2 Bolsa, 3 Equipe, 4 Fugir — no submenu, 1–4 escolhem os golpes/itens
    const mapa = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 };
    if (mapa[tecla] == null) return;
    const botoes = $("acoes-batalha").querySelectorAll("button:not(.pk-voltar)");
    const botaoAcao = botoes[mapa[tecla]];
    if (botaoAcao && !botaoAcao.disabled) botaoAcao.click();
  }

  function contextoPause() {
    if (!$("tela-batalha").hidden) return "batalha";
    return "jogo";
  }

  function abrirPause() {
    if (!$("tela-overworld").hidden || !$("tela-jogo").hidden || !$("tela-batalha").hidden) {
      V.inventario.fechar();
      V.ui.abrirPause(contextoPause());
      V.audio.tocar("clique");
      V.tutorial.evento("pausa");
    }
  }

  function fecharPause() {
    V.ui.fecharPause();
  }

  function abrirCreditos() {
    const box = document.createElement("div");
    box.className = "creditos-corpo";
    String(V.i18n.t("creditos.corpo") || "").split("\n").forEach(function (linha) {
      if (linha.trim()) box.append(paragrafo(linha));
      else box.append(document.createElement("br"));
    });
    abrirModal(V.i18n.t("ui.creditos"), box);
  }

  function abrirLoja(lojaId) {
    if (!estado) return;
    const ids = lojaId ? [lojaId] : V.lojasNaCena(estado);
    if (!ids.length) {
      avisar("Não há loja aberta neste lugar.");
      return;
    }
    const id = ids[0];
    const loja = V.LOJAS[id];
    const box = document.createElement("div");
    const status = document.createElement("p");
    status.id = "loja-status";
    status.setAttribute("role", "status");
    box.append(paragrafo(V.i18n.t("ui.moedas") + ": " + estado.ouro));
    box.append(status);
    function avisoLoja(texto, erro) {
      status.textContent = texto || "";
      if (erro) V.audio.tocar("erro");
    }
    loja.estoque.forEach(function (oferta, indice) {
      const det = V.detalheOferta ? V.detalheOferta(oferta) : { nome: oferta.id, efeito: "", texto: "", categoria: "" };
      const linha = document.createElement("div");
      linha.className = "loja-linha";

      const cabeca = document.createElement("div");
      cabeca.className = "loja-cabeca";
      const titulo = document.createElement("strong");
      titulo.className = "loja-nome";
      titulo.textContent = det.nome;
      const preco = document.createElement("span");
      preco.className = "loja-preco";
      preco.textContent = oferta.preco + " moedas";
      cabeca.append(titulo, preco);
      linha.append(cabeca);

      if (det.categoria) {
        const cat = document.createElement("p");
        cat.className = "loja-cat";
        cat.textContent = det.categoria;
        linha.append(cat);
      }
      if (det.efeito) {
        const efeito = document.createElement("p");
        efeito.className = "loja-efeito";
        efeito.textContent = det.efeito;
        linha.append(efeito);
      }
      if (det.texto) {
        const desc = document.createElement("p");
        desc.className = "loja-desc";
        desc.textContent = det.texto;
        linha.append(desc);
      }

      const comprar = botao(V.i18n.t("ui.comprar"), function () {
        const r = V.comprar(estado, id, indice);
        if (!r.ok) {
          avisoLoja(r.detalhe, true);
          return;
        }
        persistir();
        V.audio.tocar("compra");
        fecharModal();
        abrirLoja(id);
        avisar(r.detalhe);
      }, true);
      if (estado.ouro < oferta.preco) {
        comprar.disabled = true;
        comprar.title = V.i18n.t("ui.semMoedas");
      }
      linha.append(comprar);
      box.append(linha);
    });
    const h = document.createElement("h3");
    h.textContent = V.i18n.t("ui.vender");
    box.append(h);
    let temVenda = false;
    (estado.itens || []).forEach(function (item) {
      if (!V.ITENS[item.id] || V.ITENS[item.id].tipo === "missao") return;
      temVenda = true;
      box.append(botao(V.ITENS[item.id].nome + " ×" + item.qtd, function () {
        const r = V.venderItem(estado, item.id);
        if (!r.ok) {
          avisoLoja(r.detalhe, true);
          return;
        }
        persistir();
        V.audio.tocar("compra");
        fecharModal();
        abrirLoja(id);
        avisar(r.detalhe);
      }));
    });
    if (!temVenda) box.append(paragrafo("Nada para vender agora."));
    abrirModal(loja.nome, box);
  }

  function abrirCodex() {
    if (!estado) return;
    estado.codex = estado.codex || { inimigos: [], locais: [] };
    const box = document.createElement("div");
    const h1 = document.createElement("h3");
    h1.textContent = "Locais";
    box.append(h1);
    estado.codex.locais.forEach(function (id) {
      const cena = V.CENAS[id];
      box.append(paragrafo(cena ? (cena.regiao + " — " + cena.nome) : id));
    });
    const h2 = document.createElement("h3");
    h2.textContent = "Inimigos";
    box.append(h2);
    if (!estado.codex.inimigos.length) box.append(paragrafo("Nenhum combate registrado ainda."));
    estado.codex.inimigos.forEach(function (id) {
      const inimigo = V.INIMIGOS[id];
      if (!inimigo) {
        box.append(paragrafo(id));
        return;
      }
      const linha = document.createElement("div");
      linha.className = "codex-linha";
      const fig = document.createElement("div");
      fig.innerHTML = V.sprite(inimigo.sprite || id);
      linha.append(fig.firstChild || fig);
      linha.append(paragrafo(inimigo.nome + " · " + V.nomeAfinidade(inimigo.afinidade) + ". " + inimigo.texto));
      box.append(linha);
    });
    if ((estado.powerups || []).length) {
      const h3 = document.createElement("h3");
      h3.textContent = "Power-ups";
      box.append(h3);
      estado.powerups.forEach(function (p) {
        box.append(paragrafo(V.POWERUPS[p.id].nome + " ×" + p.cargas));
      });
    }
    abrirModal(V.i18n.t("ui.codex"), box);
  }

  function menuPowerups() {
    menuBolsa();
  }

  function atualizarAfinidadeDica() {
    const el = $("afinidade-dica");
    if (!el || !combate) return;
    const agente = combate.aliados[combate.ativo];
    const alvo = vivos(combate.inimigos)[0];
    if (!agente || !alvo) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    const r = V.multiplicadorAfinidade(agente.afinidade, alvo.afinidade);
    const de = V.nomeAfinidade(agente.afinidade);
    const contra = V.nomeAfinidade(alvo.afinidade);
    if (r.nota === "vantagem") {
      el.textContent = de + " → " + contra + ": super eficaz (×2). Ataque e habilidades do estilo " + de + " doem mais.";
    } else if (r.nota === "resistiu") {
      el.textContent = de + " → " + contra + ": pouco eficaz (×½). Prefira outro estilo se puder.";
    } else {
      el.textContent = de + " → " + contra + ": neutro. Olhe as descrições das habilidades para achar super eficaz.";
    }
  }

  function voltarAoTitulo() {
    const sair = function () {
      if (estado) persistir();
      combate = null;
      estado = null;
      V._estadoRef = null;
      $("btn-pause").hidden = true;
      fecharPause();
      V.ui.fecharConfig();
      V.inventario.fechar();
      V.tutorial.parar();
      prepararTitulo();
    };
    if (V.config.dados.confirmarSaida) {
      const box = document.createElement("div");
      box.append(paragrafo("Salvar e voltar ao título?"));
      box.append(botao("Sim", function () { fecharModal(); sair(); }, true));
      box.append(botao("Não", function () { fecharModal(); }));
      abrirModal("Confirmar", box, { semFechar: true });
    } else sair();
  }

  function acordarAudio() {
    if (!V.audio) return;
    if (V.audio.desbloquear) V.audio.desbloquear();
    if (!V.audio.mudo) {
      const tela = !$("tela-batalha").hidden ? "tela-batalha"
        : !$("tela-overworld").hidden ? "tela-overworld"
        : !$("tela-jogo").hidden ? "tela-jogo"
        : "tela-titulo";
      V.audio.tocarTema(temaDaTela(tela));
    }
  }

  $("btn-som").addEventListener("click", function () {
    acordarAudio();
    V.audio.alternar();
    atualizarSom();
    if (!V.audio.mudo) {
      V.audio.tocar("clique");
      acordarAudio();
    }
  });
  $("btn-ajuda").addEventListener("click", function () { acordarAudio(); abrirAjuda(); });
  $("btn-nova").addEventListener("click", function () {
    acordarAudio();
    V.audio.tocar("clique");
    if (!temSave()) {
      mostrar("tela-intro");
      return;
    }
    const box = document.createElement("div");
    box.append(paragrafo("Já existe jornada salva. Uma nova partida usa o autosave; os slots manuais só mudam se você sobrescrever."));
    box.append(botao("Começar nova", function () {
      fecharModal();
      mostrar("tela-intro");
    }, true));
    box.append(botao("Abrir slots", function () {
      fecharModal();
      abrirSalvar();
    }));
    box.append(botao("Cancelar", function () { fecharModal(); }));
    abrirModal("Nova jornada", box, { semFechar: true });
  });
  function abrirTelaNome() {
    const pref = (V.config && V.config.dados && V.config.dados.dificuldadePreferida) || "normal";
    const radio = document.querySelector('#form-nome input[name="dificuldade"][value="' + pref + '"]');
    if (radio) radio.checked = true;
    atualizarResumoDificuldade();
    mostrar("tela-nome");
    $("campo-nome").focus();
  }
  $("btn-intro-seguir").addEventListener("click", abrirTelaNome);
  $("btn-intro-pular").addEventListener("click", abrirTelaNome);
  $("btn-intro-voltar").addEventListener("click", prepararTitulo);
  $("btn-nome-voltar").addEventListener("click", function () { mostrar("tela-intro"); });
  document.querySelectorAll('#form-nome input[name="dificuldade"]').forEach(function (radio) {
    radio.addEventListener("change", atualizarResumoDificuldade);
  });
  $("btn-continuar").addEventListener("click", function () { acordarAudio(); continuar(); });
  $("btn-mobile").addEventListener("click", function () { jogarMobile(); });
  $("btn-slots").addEventListener("click", function () { acordarAudio(); abrirSalvar(); });
  $("btn-config").addEventListener("click", function () { acordarAudio(); V.ui.abrirConfig(); });
  $("btn-creditos").addEventListener("click", function () { acordarAudio(); abrirCreditos(); });
  $("btn-sair").addEventListener("click", function () {
    try { window.close(); } catch (e) { /* navegador bloqueia */ }
    $("aviso-titulo").textContent = "Feche esta aba do navegador para sair.";
  });
  $("form-nome").addEventListener("submit", function (evento) {
    evento.preventDefault();
    comecarDoNome($("campo-nome").value);
  });
  $("btn-hk-mapa").addEventListener("click", function () { abrirMapaReino(); });
  $("btn-hk-inventario").addEventListener("click", function () { abrirInventario(); });
  $("btn-hk-menu").addEventListener("click", abrirPause);
  $("ow-prompt").addEventListener("click", function () { V.overworld.interagir(); });
  $("hk-lore").addEventListener("click", function () { V.hud.fecharLore(); });
  $("btn-voltar-overworld").addEventListener("click", function () { entrarOverworld(); });
  $("btn-pause").addEventListener("click", abrirPause);
  $("btn-pause-batalha").addEventListener("click", abrirPause);
  $("btn-pular").addEventListener("click", pular);
  $("modal-fechar").addEventListener("click", function () {
    if (modalSemFechar) return;
    fecharModal();
  });
  $("pause-continuar").addEventListener("click", fecharPause);
  $("pause-mapa").addEventListener("click", function () {
    fecharPause();
    if (noOverworld()) abrirMapaReino();
  });
  $("pause-inventario").addEventListener("click", function () {
    fecharPause();
    if (noOverworld()) abrirInventario();
    else abrirBolsa();
  });
  $("pause-encantamentos").addEventListener("click", function () {
    fecharPause();
    abrirEncantamentos();
  });
  $("pause-aparencia").addEventListener("click", function () { fecharPause(); abrirAparencia(); });
  $("pause-loja").addEventListener("click", function () { fecharPause(); abrirLoja(); });
  $("pause-ajuda").addEventListener("click", function () { fecharPause(); abrirAjuda(); });
  $("pause-config").addEventListener("click", function () { fecharPause(); V.ui.abrirConfig(); });
  $("pause-salvar").addEventListener("click", function () { fecharPause(); abrirSalvar(); });
  $("pause-titulo-btn").addEventListener("click", function () { fecharPause(); voltarAoTitulo(); });
  $("cfg-salvar").addEventListener("click", function () {
    V.ui.lerConfigDoForm();
    if (estado && $("cfg-dificuldade")) {
      const nova = V.normalizarDificuldade
        ? V.normalizarDificuldade($("cfg-dificuldade").value)
        : $("cfg-dificuldade").value;
      if (nova !== estado.dificuldade) {
        estado.dificuldade = nova;
        persistir(true);
        if (V.hud) V.hud.atualizar(estado);
        avisar("Dificuldade da jornada: " + (V.nomeDificuldade ? V.nomeDificuldade(nova) : nova) + ".");
      } else {
        avisar("Configurações aplicadas.");
      }
    } else {
      avisar("Configurações aplicadas.");
    }
    atualizarSom();
    V.i18n.aplicarDom();
    V.audio.tocar("clique");
  });
  $("cfg-fechar").addEventListener("click", function () { V.ui.fecharConfig(); });
  $("cfg-tela-cheia").addEventListener("click", function () { V.ui.toggleTelaCheia(); });
  document.querySelectorAll("[data-mapa]").forEach(function (botaoMapa) {
    botaoMapa.addEventListener("click", function () {
      if (!estado) return;
      const mapa = botaoMapa.getAttribute("data-mapa");
      const motivo = V.motivoMapa(estado, mapa);
      if (motivo) {
        avisar(motivo);
        return;
      }
      irPara(V.HUBS[mapa]);
    });
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      if (V.aparencia.aberto) {
        V.aparencia.cancelar();
        return;
      }
      if (V.mapaMundo && V.mapaMundo.aberto) {
        V.mapaMundo.fechar();
        return;
      }
      if (V.inventario.aberto) {
        V.inventario.fechar();
        return;
      }
      if (V.ui.configAberto) {
        V.ui.fecharConfig();
        return;
      }
      if (V.ui.pauseAberto) {
        fecharPause();
        return;
      }
      if (!$("modal").hidden) {
        if (modalSemFechar) return;
        fecharModal();
        return;
      }
      if (!$("tela-overworld").hidden || !$("tela-jogo").hidden || !$("tela-batalha").hidden) {
        abrirPause();
        return;
      }
    }
    if (V.ui.pauseAberto || V.ui.configAberto || V.inventario.aberto || V.hud.loreAberto || V.aparencia.aberto || (V.mapaMundo && V.mapaMundo.aberto)) {
      if (V.mapaMundo && V.mapaMundo.aberto && (evento.key || "").toLowerCase() === "m") {
        evento.preventDefault();
        V.mapaMundo.fechar();
      }
      return;
    }
    if (!$("modal").hidden) return;
    const noMapa = !$("tela-overworld").hidden;
    if (noMapa && estado && !evento.ctrlKey && !evento.metaKey && !evento.altKey) {
      const tecla = (evento.key || "").toLowerCase();
      if (tecla === "m") {
        evento.preventDefault();
        abrirMapaReino();
        return;
      }
      const aba = { i: "itens", tab: "itens", b: "itens", g: "grupo", j: "diario", c: "codice" }[tecla];
      if (aba && !uiBloqueada()) {
        evento.preventDefault();
        evento.stopPropagation();
        abrirInventario(tecla === "i" || tecla === "tab" ? null : aba);
        return;
      }
      if (tecla === "l") { evento.preventDefault(); abrirLoja(); return; }
    }
    if (!$("tela-jogo").hidden && estado && !evento.ctrlKey && !evento.metaKey && !evento.altKey) {
      const tecla = (evento.key || "").toLowerCase();
      if (tecla === "g") { evento.preventDefault(); abrirGrupo(); return; }
      if (tecla === "b") { evento.preventDefault(); abrirBolsa(); return; }
      if (tecla === "l") { evento.preventDefault(); abrirLoja(); return; }
      if (tecla === "c") { evento.preventDefault(); abrirCodex(); return; }
      if (tecla === "j" || tecla === "d") { evento.preventDefault(); abrirDiario(); return; }
      if (tecla === "s") { evento.preventDefault(); abrirSalvar(); return; }
    }
    atalhoBatalha(evento.code);
  });
  window.addEventListener("error", function (evento) {
    const banner = $("erro-fatal");
    banner.hidden = false;
    banner.textContent = "O jogo encontrou um erro: " + (evento.message || "falha desconhecida") + ".";
  });

  V.aparencia.ligar();
  V.config.carregar();
  V.i18n.setIdioma(V.config.dados.idioma);
  if (V.mobile) V.mobile.iniciar();
  atualizarSom();
  prepararTitulo();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline opcional */ });
    });
  }
})();
