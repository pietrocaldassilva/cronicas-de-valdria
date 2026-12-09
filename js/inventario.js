(function () {
  const V = (window.Valdria = window.Valdria || {});
  const $ = function (id) { return document.getElementById(id); };

  const ABAS = [
    { id: "itens", nome: "Inventário" },
    { id: "grupo", nome: "Equipe" },
    { id: "encantos", nome: "Encantos" },
    { id: "mapa", nome: "Mapa" },
    { id: "diario", nome: "Diário" },
    { id: "codice", nome: "Códice" },
  ];
  const COLUNAS = 5;
  const SLOTS_MIN = 15;
  const NOME_SLOT = { arma: "Arma", armadura: "Armadura", amuleto: "Amuleto" };

  function el(tag, classe, texto) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  }

  function botao(rotulo, classe, aoClicar) {
    const b = el("button", classe, rotulo);
    b.type = "button";
    b.addEventListener("click", aoClicar);
    return b;
  }

  function imagem(src, classe) {
    const i = el("img", classe);
    i.src = src;
    i.alt = "";
    return i;
  }

  function statsEquip(eq) {
    const partes = [];
    if (eq.atk) partes.push("+" + eq.atk + " de ataque");
    if (eq.def) partes.push("+" + eq.def + " de defesa");
    if (eq.mag) partes.push("+" + eq.mag + " de magia");
    return partes.join(" · ");
  }

  function listarItens(estado) {
    const lista = [];
    (estado.arsenal || []).forEach(function (id) {
      const eq = V.EQUIPAMENTOS[id];
      if (!eq) return;
      lista.push({ cat: "equip", id: id, nome: eq.nome, texto: eq.texto, slot: eq.slot,
        equipado: estado.equip[eq.slot] === id, extra: statsEquip(eq) });
    });
    (estado.itens || []).forEach(function (e) {
      const it = V.ITENS[e.id];
      if (!it || e.qtd <= 0) return;
      let extra = "";
      if (it.tipo === "cura") extra = "Recupera " + it.poder + " de vida";
      else if (it.tipo === "mana") extra = "Recupera " + it.poder + " de alento";
      else if (it.tipo === "dano") extra = "Causa " + it.poder + " de dano · só em batalha";
      else if (it.tipo === "captura") extra = "Tenta firmar pacto com inimigo · só em batalha";
      else if (it.tipo === "buff" || it.tipo === "limpar") extra = "Só em batalha";
      lista.push({ cat: it.tipo === "missao" ? "missao" : "item", id: e.id, nome: it.nome, texto: it.texto, qtd: e.qtd, tipo: it.tipo, extra: extra });
    });
    (estado.powerups || []).forEach(function (p) {
      const d = V.POWERUPS && V.POWERUPS[p.id];
      if (d && p.cargas > 0) lista.push({ cat: "powerup", id: p.id, nome: d.nome, texto: d.texto, qtd: p.cargas, extra: "Use no menu Power-up da batalha" });
    });
    (estado.reliquias || []).forEach(function (id) {
      const d = V.RELIQUIAS && V.RELIQUIAS[id];
      if (d) lista.push({ cat: "reliquia", id: id, nome: d.nome, texto: d.texto, extra: "Efeito permanente" });
    });
    (estado.bencoes || []).forEach(function (id) {
      const d = V.BENCOES && V.BENCOES[id];
      if (d) lista.push({ cat: "bencao", id: id, nome: d.nome, texto: d.texto, extra: "Some no próximo descanso" });
    });
    return lista;
  }

  function nomeCategoria(item) {
    if (item.cat === "equip") return NOME_SLOT[item.slot] + (item.equipado ? " · equipado" : "");
    return ({ item: "Consumível", missao: "Item de missão", powerup: "Power-up", reliquia: "Relíquia", bencao: "Bênção" })[item.cat] || "";
  }

  V.inventario = {
    aberto: false,
    aba: "itens",
    sel: 0,
    hooks: {},

    ligar: function (hooks) {
      this.hooks = hooks || {};
      const self = this;
      const abas = $("inv-abas");
      ABAS.forEach(function (a) {
        const b = botao(a.nome, "hk-aba", function () { self.aba = a.id; self.sel = 0; self._render(); });
        b.dataset.aba = a.id;
        b.setAttribute("role", "tab");
        abas.append(b);
      });
      $("inv-fechar").addEventListener("click", function () { self.fechar(); });
      $("inv-ant").addEventListener("click", function () { self._trocarAba(-1); });
      $("inv-prox").addEventListener("click", function () { self._trocarAba(1); });
      window.addEventListener("keydown", function (e) { self._tecla(e); });
    },

    abrir: function (aba) {
      if (!this._estado()) return;
      if (aba) this.aba = aba;
      this.sel = 0;
      this.aberto = true;
      $("inventario").hidden = false;
      this._render();
      if (V.audio && V.audio.tocar) V.audio.tocar("clique");
      if (V.tutorial) V.tutorial.evento("inventario");
    },

    fechar: function () {
      if (!this.aberto) return;
      this.aberto = false;
      $("inventario").hidden = true;
      if (this.hooks.aoFechar) this.hooks.aoFechar();
    },

    atualizar: function () {
      if (this.aberto) this._render();
    },

    _estado: function () {
      return this.hooks.getEstado ? this.hooks.getEstado() : null;
    },

    _salvar: function () {
      if (this.hooks.persistir) this.hooks.persistir();
    },

    _trocarAba: function (d) {
      const i = ABAS.findIndex(function (a) { return a.id === this.aba; }, this);
      this.aba = ABAS[(i + d + ABAS.length) % ABAS.length].id;
      this.sel = 0;
      this._render();
      if (V.audio && V.audio.tocar) V.audio.tocar("clique");
    },

    _tecla: function (e) {
      if (!this.aberto || e.ctrlKey || e.metaKey || e.altKey) return;
      if (V.aparencia && V.aparencia.aberto) return;
      const k = (e.key || "").toLowerCase();
      if (k === "i" || k === "tab") {
        e.preventDefault();
        this.fechar();
        return;
      }
      if (k === "q" || k === "pageup") { e.preventDefault(); this._trocarAba(-1); return; }
      if (k === "r" || k === "pagedown") { e.preventDefault(); this._trocarAba(1); return; }
      const foco = document.activeElement;
      const noDetalhe = foco && foco.closest && foco.closest(".hk-detalhe");
      const mov = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[k];
      if (mov) {
        e.preventDefault();
        if (this.aba === "diario") {
          $("inv-corpo").querySelector(".hk-diario").scrollBy({ top: mov[1] * 60 });
          return;
        }
        if (noDetalhe) {
          const botoes = Array.from(noDetalhe.closest(".hk-detalhe").querySelectorAll("button:not([disabled])"));
          const i = botoes.indexOf(foco);
          if (mov[0] < 0) { this._focarSel(); return; }
          const prox = botoes[i + mov[1]];
          if (prox) prox.focus();
          return;
        }
        this._mover(mov[0], mov[1]);
        return;
      }
      if (k === "e" && foco && foco.tagName === "BUTTON") {
        e.preventDefault();
        foco.click();
      }
    },

    _mover: function (dx, dy) {
      const slots = this._slots();
      if (!slots.length) return;
      const colunas = this.aba === "grupo" ? 1 : COLUNAS;
      let i = this.sel + dx + dy * colunas;
      if (i < 0 || i >= slots.length) return;
      this._selecionar(i);
    },

    _slots: function () {
      return Array.from($("inv-corpo").querySelectorAll("[data-slot]"));
    },

    _focarSel: function () {
      const s = this._slots()[this.sel];
      if (s) s.focus();
    },

    _selecionar: function (i, semFoco) {
      this.sel = i;
      this._slots().forEach(function (s, j) { s.classList.toggle("sel", j === i); s.setAttribute("aria-selected", j === i ? "true" : "false"); });
      this._detalhe();
      if (!semFoco) this._focarSel();
    },

    _render: function () {
      const self = this;
      document.querySelectorAll("#inv-abas .hk-aba").forEach(function (b) {
        const ativa = b.dataset.aba === self.aba;
        b.classList.toggle("ativa", ativa);
        b.setAttribute("aria-selected", ativa ? "true" : "false");
      });
      const aba = ABAS.find(function (a) { return a.id === self.aba; });
      $("inv-titulo").textContent = aba.nome;
      const corpo = $("inv-corpo");
      corpo.replaceChildren();
      corpo.dataset.aba = this.aba;
      if (this.aba === "mapa") {
        this.fechar();
        this.aba = "itens";
        if (this.hooks.abrirMapa) this.hooks.abrirMapa();
        else if (V.mapaMundo) V.mapaMundo.abrir();
        return;
      }
      if (this.aba === "encantos") {
        this.fechar();
        this.aba = "itens";
        if (this.hooks.abrirEncantamentos) this.hooks.abrirEncantamentos();
        else if (V.encantamentosUi) V.encantamentosUi.abrir();
        return;
      }
      if (this.aba === "itens") this._renderItens(corpo);
      else if (this.aba === "grupo") this._renderGrupo(corpo);
      else if (this.aba === "diario") this._renderDiario(corpo);
      else this._renderCodice(corpo);
      const n = this._slots().length;
      if (n) this._selecionar(Math.min(this.sel, n - 1));
      else $("inv-titulo").focus();
    },

    _grade: function (entradas, desenhar) {
      const self = this;
      const grade = el("div", "hk-grade");
      grade.style.setProperty("--colunas", COLUNAS);
      grade.setAttribute("role", "listbox");
      entradas.forEach(function (entrada, i) {
        const b = el("button", "hk-slot");
        b.type = "button";
        b.dataset.slot = String(i);
        b.setAttribute("role", "option");
        desenhar(b, entrada);
        b.addEventListener("click", function () {
          if (self.sel === i && self._acaoPrimaria) self._acaoPrimaria();
          else self._selecionar(i);
        });
        grade.append(b);
      });
      for (let i = entradas.length; i < Math.max(SLOTS_MIN, Math.ceil(entradas.length / COLUNAS) * COLUNAS); i++) {
        grade.append(el("span", "hk-slot vazio"));
      }
      return grade;
    },

    // ---------- aba Inventário ----------

    _renderItens: function (corpo) {
      const estado = this._estado();
      this._lista = listarItens(estado);
      const esq = el("div", "hk-col-esq");
      esq.append(el("h3", "hk-sub", "Equipado"));
      const vestido = el("div", "hk-vestido");
      V.pixel.definirHeroi(estado);
      ["baixo", "direita"].forEach(function (d) {
        vestido.append(imagem(V.pixel.dataUrl("heroi", d), "hk-vestido-img"));
      });
      const equipados = el("div", "hk-equipados");
      ["arma", "armadura", "amuleto"].forEach(function (slot) {
        const id = estado.equip[slot];
        const caixa = el("div", "hk-equip" + (id ? "" : " vazio"));
        if (id) caixa.append(imagem(V.pixel.icone(id), "hk-icone"));
        caixa.append(el("span", "hk-equip-nome", id && V.EQUIPAMENTOS[id] ? V.EQUIPAMENTOS[id].nome : NOME_SLOT[slot] + " vazio"));
        equipados.append(caixa);
      });
      vestido.append(equipados);
      esq.append(vestido);
      esq.append(el("h3", "hk-sub", "Bolsa"));
      esq.append(this._grade(this._lista, function (b, item) {
        b.append(imagem(V.pixel.icone(item.id), "hk-icone"));
        if (item.qtd != null && item.qtd > 1) b.append(el("span", "hk-qtd", "×" + item.qtd));
        if (item.equipado) b.append(el("span", "hk-marca", "E"));
        b.classList.add("cat-" + item.cat);
        b.setAttribute("aria-label", item.nome + (item.qtd ? ", " + item.qtd : ""));
      }));
      if (!this._lista.length) esq.append(el("p", "hk-vazio-texto", "A bolsa está vazia."));
      const dir = el("div", "hk-detalhe");
      dir.id = "inv-detalhe";
      corpo.append(esq, dir);
    },

    _detalheItem: function (caixa) {
      const self = this;
      const estado = this._estado();
      const item = this._lista[this.sel];
      this._acaoPrimaria = null;
      if (!item) {
        caixa.append(el("p", "hk-det-texto", "Escolha um item na bolsa."));
        return;
      }
      caixa.append(imagem(V.pixel.icone(item.id), "hk-det-icone"));
      caixa.append(el("h3", "hk-det-nome", item.nome));
      caixa.append(el("div", "hk-ornamento"));
      caixa.append(el("p", "hk-det-cat", nomeCategoria(item)));
      caixa.append(el("p", "hk-det-texto", item.texto));
      const linhas = [];
      if (item.qtd != null) linhas.push("Quantidade: " + item.qtd);
      if (item.extra) linhas.push(item.extra);
      if (linhas.length) caixa.append(el("p", "hk-det-extra", linhas.join(" · ")));
      const acoes = el("div", "hk-det-acoes");
      const status = el("p", "hk-det-status");
      status.setAttribute("role", "status");
      if (item.cat === "item" && (item.tipo === "cura" || item.tipo === "mana")) {
        acoes.append(el("p", "hk-det-cat", "Usar em:"));
        estado.grupo.forEach(function (p) {
          const valor = item.tipo === "cura" ? p.hp + "/" + p.hpMax + " de vida" : p.mana + "/" + p.manaMax + " de alento";
          acoes.append(botao(p.nome + " — " + valor, "hk-acao", function () {
            const texto = V.usarFora(estado, item.id, p.uid);
            self._salvar();
            self._render();
            const s = $("inv-detalhe") && $("inv-detalhe").querySelector(".hk-det-status");
            if (s) s.textContent = texto;
            if (V.audio && V.audio.tocar) V.audio.tocar("cura");
          }));
        });
        this._acaoPrimaria = function () { const b = acoes.querySelector("button"); if (b) b.focus(); };
      } else if (item.cat === "equip") {
        if (!item.equipado) {
          const b = botao("Equipar", "hk-acao", function () {
            estado.equip[item.slot] = item.id;
            self._salvar();
            self._render();
            if (V.audio && V.audio.tocar) V.audio.tocar("compra");
          });
          acoes.append(b);
          this._acaoPrimaria = function () { b.click(); };
        } else if (item.slot === "amuleto") {
          const b = botao("Tirar amuleto", "hk-acao", function () {
            estado.equip.amuleto = null;
            self._salvar();
            self._render();
          });
          acoes.append(b);
          this._acaoPrimaria = function () { b.click(); };
        } else {
          acoes.append(el("p", "hk-det-cat", "Equipado agora."));
        }
      }
      caixa.append(acoes, status);
    },

    // ---------- aba Grupo ----------

    _renderGrupo: function (corpo) {
      const self = this;
      const estado = this._estado();
      const esq = el("div", "hk-col-esq");
      const lista = el("div", "hk-lista-grupo");
      lista.setAttribute("role", "listbox");
      if (!estado.grupo.length) {
        lista.append(el("p", "hk-det-texto", "Nenhuma criatura no pacto. Escolha o primeiro companheiro no começo da jornada."));
      }
      estado.grupo.forEach(function (p, i) {
        const ehPrincipal = V.ehPrincipal ? V.ehPrincipal(estado, i) : i === (estado.principal || 0);
        const b = el("button", "hk-membro-linha" + (i === estado.ativo ? " frente" : "") + (ehPrincipal ? " principal" : "") + (p.hp <= 0 ? " caido" : ""));
        b.type = "button";
        b.dataset.slot = String(i);
        b.append(imagem(V.pixel.dataUrl(p.sprite || p.uid, "baixo"), "hk-retrato"));
        const info = el("span", "hk-membro-info");
        const marcadores = [];
        if (i === estado.ativo) marcadores.push("em campo");
        if (ehPrincipal) marcadores.push("principal");
        info.append(el("strong", null, p.nome + (marcadores.length ? "  · " + marcadores.join(" · ") : "")));
        info.append(el("span", null, "Nível " + p.nivel + " · " + V.nomeAfinidade(p.afinidade)));
        const barras = el("span", "hk-barras");
        const hpMax = V.hpMaxDe ? V.hpMaxDe(p, estado) : p.hpMax;
        const manaMax = V.manaMaxDe ? V.manaMaxDe(p, estado) : p.manaMax;
        const vida = el("i", "vida");
        vida.style.setProperty("--p", Math.round((Math.max(0, p.hp) / Math.max(1, hpMax)) * 100) + "%");
        const alento = el("i", "alento");
        alento.style.setProperty("--p", Math.round((p.mana / Math.max(1, manaMax)) * 100) + "%");
        barras.append(vida, alento);
        info.append(barras);
        b.append(info);
        b.addEventListener("click", function () {
          if (self.sel === i && self._acaoPrimaria) self._acaoPrimaria();
          else self._selecionar(i);
        });
        lista.append(b);
      });
      esq.append(lista);
      const dir = el("div", "hk-detalhe");
      dir.id = "inv-detalhe";
      corpo.append(esq, dir);
    },

    _detalheGrupo: function (caixa) {
      const self = this;
      const estado = this._estado();
      const p = estado.grupo[this.sel];
      this._acaoPrimaria = null;
      if (!p) return;
      const a = V.atributos(p, estado);
      const hpMax = V.hpMaxDe ? V.hpMaxDe(p, estado) : p.hpMax;
      const manaMax = V.manaMaxDe ? V.manaMaxDe(p, estado) : p.manaMax;
      caixa.append(imagem(V.pixel.dataUrl(p.sprite || p.uid, "baixo"), "hk-det-retrato"));
      caixa.append(el("h3", "hk-det-nome", p.nome));
      caixa.append(el("div", "hk-ornamento"));
      caixa.append(el("p", "hk-det-cat", p.titulo + " · afinidade " + V.nomeAfinidade(p.afinidade)));
      caixa.append(el("p", "hk-det-texto", p.texto));
      const ehPrincipal = V.ehPrincipal ? V.ehPrincipal(estado, this.sel) : this.sel === (estado.principal || 0);
      caixa.append(el("p", "hk-det-extra",
        "Nível " + p.nivel + " · experiência " + p.xp + "/" + V.xpPara(p.nivel) +
        " · vida " + p.hp + "/" + hpMax + " · alento " + p.mana + "/" + manaMax +
        (ehPrincipal ? " · principal (+50% XP)" : "")));
      if (V.proximaEvolucao) {
        const evo = V.proximaEvolucao(p);
        if (evo && V.PESSOAS[evo.para]) {
          caixa.append(el("p", "hk-det-extra",
            "Evolui para " + V.PESSOAS[evo.para].nome + " no nível " + evo.nivel + "."));
        } else if (V.PESSOAS[p.modelo] && V.PESSOAS[p.modelo].origem) {
          caixa.append(el("p", "hk-det-extra", "Forma evolucionada."));
        }
      }
      const tabela = el("div", "hk-atributos");
      [["Ataque", a.atk], ["Defesa", a.def], ["Magia", a.mag], ["Agilidade", a.spd]].forEach(function (par) {
        const c = el("span", null);
        c.append(el("b", null, String(par[1])), el("small", null, par[0]));
        tabela.append(c);
      });
      caixa.append(tabela);
      const habs = el("ul", "hk-habs");
      p.habilidades.forEach(function (id) {
        const h = V.HABILIDADES[id];
        if (!h) return;
        const li = el("li", null);
        li.append(el("strong", null, h.nome));
        li.append(document.createTextNode(" — " + (V.descricaoHabilidade ? V.descricaoHabilidade(h) : h.texto)));
        habs.append(li);
      });
      caixa.append(el("p", "hk-det-cat", "Habilidades"), habs);
      if (p.afinidade && V.FORTE_AFINIDADE && V.FORTE_AFINIDADE[p.afinidade]) {
        const vs = V.FORTE_AFINIDADE[p.afinidade].map(function (id) { return V.nomeAfinidade(id); }).join(", ");
        caixa.append(el("p", "hk-det-extra", "Estilo " + V.nomeAfinidade(p.afinidade) + " · super eficaz contra " + vs + "."));
      }
      const acoes = el("div", "hk-det-acoes");
      if (this.sel !== estado.ativo) {
        const b = botao("Mandar ao campo", "hk-acao", function () {
          if (p.hp <= 0) {
            const s = caixa.querySelector(".hk-det-status");
            if (s) s.textContent = p.nome + " está caído. Descanse na estalagem ou use um elixir.";
            return;
          }
          estado.ativo = self.sel;
          self._salvar();
          self._render();
        });
        acoes.append(b);
        this._acaoPrimaria = function () { b.click(); };
      }
      if (!ehPrincipal) {
        const bp = botao("Tornar principal", "hk-acao", function () {
          const msg = V.definirPrincipal
            ? V.definirPrincipal(estado, self.sel)
            : ((estado.principal = self.sel), p.nome + " é o principal.");
          self._salvar();
          self._render();
          const s = document.getElementById("inv-detalhe") && document.getElementById("inv-detalhe").querySelector(".hk-det-status");
          if (s) s.textContent = msg;
          if (V.audio && V.audio.tocar) V.audio.tocar("nivel");
        });
        acoes.append(bp);
        if (!this._acaoPrimaria) this._acaoPrimaria = function () { bp.click(); };
      } else {
        caixa.append(el("p", "hk-det-extra", "Companheiro principal: ganha +50% de experiência nas vitórias."));
      }
      const status = el("p", "hk-det-status");
      status.setAttribute("role", "status");
      caixa.append(acoes, status);
    },

    // ---------- aba Diário ----------

    _renderDiario: function (corpo) {
      const estado = this._estado();
      const box = el("div", "hk-diario");
      box.tabIndex = 0;
      const etapa = V.ETAPAS[estado.etapa] || V.ETAPAS[1];
      box.append(el("p", "hk-det-cat", "Missão principal"));
      box.append(el("h3", "hk-det-nome", etapa.titulo));
      if (estado.dificuldade) {
        const rotulo = V.nomeDificuldade ? V.nomeDificuldade(estado) : estado.dificuldade;
        box.append(el("p", "hk-det-texto", "Dificuldade: " + rotulo));
      }
      box.append(el("div", "hk-ornamento"));
      box.append(el("p", "hk-det-texto", etapa.detalhe));
      const sec = V.listarSecundarias(estado);
      box.append(el("p", "hk-det-cat", "Tarefas"));
      if (!sec.length) box.append(el("p", "hk-det-texto apagado", "Nenhuma tarefa anotada ainda."));
      sec.forEach(function (t) {
        const p = el("p", "hk-tarefa" + (t.estado === "Feita" ? " feita" : ""));
        p.append(el("strong", null, t.nome), document.createTextNode(" — " + t.estado + ". " + t.texto));
        box.append(p);
      });
      box.append(el("p", "hk-det-cat", "Crônica"));
      const linhas = (estado.cronica || []).slice().reverse().slice(0, 30);
      if (!linhas.length) box.append(el("p", "hk-det-texto apagado", "Nada registrado ainda."));
      linhas.forEach(function (l) {
        box.append(el("p", "hk-cronica", typeof l === "string" ? l : (l && l.texto) || ""));
      });
      corpo.append(box);
      this._acaoPrimaria = null;
      setTimeout(function () { box.focus(); }, 0);
    },

    // ---------- aba Códice ----------

    _renderCodice: function (corpo) {
      const estado = this._estado();
      const vistos = (estado.codex && estado.codex.inimigos) || [];
      this._codex = Object.keys(V.INIMIGOS).map(function (id) {
        return { id: id, visto: vistos.indexOf(id) >= 0, dados: V.INIMIGOS[id] };
      });
      const esq = el("div", "hk-col-esq");
      esq.append(el("h3", "hk-sub", "Criaturas · " + vistos.length + " de " + this._codex.length));
      esq.append(this._grade(this._codex, function (b, c) {
        const url = V.pixel.dataUrl(c.dados.sprite || c.id, "baixo");
        if (url) b.append(imagem(url, "hk-icone criatura"));
        if (!c.visto) b.classList.add("oculto");
        b.setAttribute("aria-label", c.visto ? c.dados.nome : "Criatura desconhecida");
      }));
      const dir = el("div", "hk-detalhe");
      dir.id = "inv-detalhe";
      corpo.append(esq, dir);
    },

    _detalheCodice: function (caixa) {
      const c = this._codex[this.sel];
      this._acaoPrimaria = null;
      if (!c) return;
      const url = V.pixel.dataUrl(c.dados.sprite || c.id, "baixo");
      const img = imagem(url, "hk-det-retrato");
      if (!c.visto) img.classList.add("oculto");
      caixa.append(img);
      caixa.append(el("h3", "hk-det-nome", c.visto ? c.dados.nome : "???"));
      caixa.append(el("div", "hk-ornamento"));
      if (c.visto) {
        caixa.append(el("p", "hk-det-cat", "Afinidade " + V.nomeAfinidade(c.dados.afinidade)));
        caixa.append(el("p", "hk-det-texto", c.dados.texto || ""));
      } else {
        caixa.append(el("p", "hk-det-texto apagado", "Ainda não encontrada. Vença esta criatura para registrá-la."));
      }
    },

    _detalhe: function () {
      const caixa = $("inv-detalhe");
      if (!caixa) return;
      caixa.replaceChildren();
      if (this.aba === "itens") this._detalheItem(caixa);
      else if (this.aba === "grupo") this._detalheGrupo(caixa);
      else if (this.aba === "codice") this._detalheCodice(caixa);
    },
  };
})();
