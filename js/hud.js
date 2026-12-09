(function () {
  const V = (window.Valdria = window.Valdria || {});
  const $ = function (id) { return document.getElementById(id); };

  const MASCARA_SVG = '<svg viewBox="0 0 20 24" aria-hidden="true" focusable="false">' +
    '<path class="rosto" d="M3 1 L6.5 7 Q10 5.4 13.5 7 L17 1 L17.4 12 Q17 21 10 23 Q3 21 2.6 12 Z"/>' +
    '<ellipse class="olho" cx="7.2" cy="13" rx="2.1" ry="3"/><ellipse class="olho" cx="12.8" cy="13" rx="2.1" ry="3"/></svg>';

  const ultimo = {};

  V.hud = {
    loreAberto: false,

    atualizar: function (estado) {
      if (!estado) return;
      if (V.pixel) V.pixel.definirHeroi(estado);
      if (!$("hk-hud")) return;
      const heroi = estado.grupo[estado.ativo] || estado.grupo[0];
      if (!heroi) {
        const vaso = $("hk-vaso");
        if (vaso) {
          vaso.style.setProperty("--nivel", "0%");
          vaso.title = "Sem criatura ativa";
        }
        const caixa = $("hk-mascaras");
        if (caixa) {
          caixa.replaceChildren();
          caixa.title = "Escolha um pacto com Maela";
        }
        const ouroVazio = $("hud-ouro");
        if (ouroVazio) ouroVazio.textContent = String(estado.ouro || 0);
        return;
      }

      const vaso = $("hk-vaso");
      const manaMax = V.manaMaxDe ? V.manaMaxDe(heroi, estado) : heroi.manaMax;
      const hpMax = V.hpMaxDe ? V.hpMaxDe(heroi, estado) : heroi.hpMax;
      const pct = manaMax ? Math.round((heroi.mana / manaMax) * 100) : 0;
      vaso.style.setProperty("--nivel", pct + "%");
      vaso.title = "Alento de " + heroi.nome + ": " + heroi.mana + "/" + manaMax;
      vaso.setAttribute("aria-label", vaso.title);

      const total = Math.max(1, Math.ceil(hpMax / 10));
      const cheias = heroi.hp <= 0 ? 0 : Math.ceil(heroi.hp / 10);
      const chave = heroi.uid + ":" + total + ":" + cheias;
      if (ultimo.mascaras !== chave) {
        const caixa = $("hk-mascaras");
        const mesmoHeroi = ultimo.uid === heroi.uid;
        const antes = ultimo.cheias;
        caixa.replaceChildren();
        for (let i = 0; i < total; i++) {
          const m = document.createElement("span");
          m.className = "hk-mascara" + (i < cheias ? " cheia" : "");
          if (mesmoHeroi && antes != null) {
            if (i >= cheias && i < antes) m.classList.add("quebrou");
            if (i < cheias && i >= antes) m.classList.add("encheu");
          }
          m.innerHTML = MASCARA_SVG;
          caixa.append(m);
        }
        caixa.title = heroi.nome + ": vida " + heroi.hp + "/" + hpMax;
        caixa.setAttribute("aria-label", caixa.title);
        ultimo.mascaras = chave;
        ultimo.cheias = cheias;
        ultimo.uid = heroi.uid;
      }

      const ouro = $("hud-ouro");
      if (ouro && ultimo.ouro !== estado.ouro) {
        ouro.textContent = String(estado.ouro);
        if (ultimo.ouro != null) {
          ouro.classList.remove("pulsa");
          void ouro.offsetWidth;
          ouro.classList.add("pulsa");
        }
        ultimo.ouro = estado.ouro;
      }

      const hora = $("hud-hora");
      if (hora && V.nomeFaseDia) {
        const nome = V.nomeFaseDia(estado);
        if (ultimo.hora !== nome) {
          hora.textContent = nome;
          hora.dataset.fase = String(V.faseDoDia(estado));
          ultimo.hora = nome;
        }
      }

      const diffHud = $("hud-diff");
      if (diffHud && V.nomeDificuldade) {
        const rotulo = V.nomeDificuldade(estado);
        const id = estado.dificuldade || "normal";
        if (ultimo.diff !== id) {
          diffHud.hidden = false;
          diffHud.textContent = rotulo;
          diffHud.dataset.diff = id;
          diffHud.title = V.resumoDificuldade ? V.resumoDificuldade(estado) : ("Dificuldade: " + rotulo);
          ultimo.diff = id;
        }
      }

      const assinatura = V.pixel.assinaturaHeroi() + "|" + estado.ativo + "|" + (estado.principal || 0) + "|" + estado.grupo.map(function (p) { return p.uid + p.hp + "/" + p.hpMax; }).join("|");
      if (ultimo.grupo !== assinatura && $("hk-grupo")) {
        const caixa = $("hk-grupo");
        caixa.replaceChildren();
        estado.grupo.forEach(function (p, i) {
          const ehPrincipal = V.ehPrincipal ? V.ehPrincipal(estado, i) : i === (estado.principal || 0);
          const s = document.createElement("span");
          s.className = "hk-membro" + (i === estado.ativo ? " ativo" : "") + (ehPrincipal ? " principal" : "") + (p.hp <= 0 ? " caido" : "");
          s.title = p.nome + " · vida " + p.hp + "/" + p.hpMax +
            (ehPrincipal ? " · principal (+50% XP)" : "") +
            " · clique ou Tab para frente";
          s.tabIndex = 0;
          s.setAttribute("role", "button");
          s.addEventListener("click", function () {
            if (!estado.grupo[i] || estado.grupo[i].hp <= 0) return;
            estado.ativo = i;
            if (V.salvarSilencioso) V.salvarSilencioso(estado);
            else if (V.salvarJogo) V.salvarJogo(estado);
            V.hud.atualizar(estado);
            V.hud.avisar(p.nome + " assume a frente do grupo.");
          });
          const url = V.pixel && V.pixel.dataUrl(p.sprite || p.uid, "baixo");
          if (url) {
            const img = document.createElement("img");
            img.src = url;
            img.alt = "";
            s.append(img);
          }
          const barra = document.createElement("i");
          barra.style.setProperty("--vida", Math.round((Math.max(0, p.hp) / p.hpMax) * 100) + "%");
          s.append(barra);
          caixa.append(s);
        });
        ultimo.grupo = assinatura;
      }
    },

    reiniciar: function () {
      Object.keys(ultimo).forEach(function (k) { delete ultimo[k]; });
    },

    avisar: function (texto) {
      const el = $("aviso");
      if (!el) return;
      el.textContent = texto || "";
      el.classList.remove("mostrar");
      void el.offsetWidth;
      if (texto) el.classList.add("mostrar");
    },

    abrirLore: function (id, aoFechar) {
      const lore = V.LORE && V.LORE[id];
      const el = $("hk-lore");
      if (!lore || !el) return;
      $("hk-lore-titulo").textContent = lore.titulo;
      const corpo = $("hk-lore-texto");
      corpo.replaceChildren();
      lore.linhas.forEach(function (linha, i) {
        const p = document.createElement("p");
        p.textContent = linha;
        p.style.animationDelay = (0.3 + i * 0.22).toFixed(2) + "s";
        corpo.append(p);
      });
      el.hidden = false;
      this.loreAberto = true;
      this._loreDesde = performance.now();
      this._aoFecharLore = aoFechar || null;
      el.focus();
    },

    fecharLore: function () {
      if (!this.loreAberto) return;
      if (performance.now() - this._loreDesde < 350) return;
      $("hk-lore").hidden = true;
      this.loreAberto = false;
      const cb = this._aoFecharLore;
      this._aoFecharLore = null;
      if (cb) cb();
    },
  };

  document.addEventListener("keydown", function (e) {
    if (!V.hud.loreAberto || e.repeat) return;
    const k = (e.key || "").toLowerCase();
    if (k === "e" || k === "enter" || k === " " || k === "escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      V.hud.fecharLore();
    }
  });

  // ---------- tutorial guiado ----------

  const PASSOS = [
    { id: "andar", teclas: ["W", "A", "S", "D"], texto: "Andar", dica: "ou use as setas" },
    { id: "correr", teclas: ["Shift"], texto: "Segure para correr", dica: "enquanto anda" },
    { id: "falar", teclas: ["E"], texto: "Falar · Ler · Entrar", dica: "Pedras, pessoas e portas das casas — E de frente, ou ande na porta" },
    { id: "inventario", teclas: ["I"], texto: "Inventário", dica: "itens, grupo, diário e códice" },
    { id: "menu", teclas: ["Esc"], texto: "Menu", dica: "pausa, salvar e configurações" },
  ];

  V.tutorial = {
    ativo: false,
    visivel: false,
    indice: 0,
    passos: 0,
    corridas: 0,
    feitos: {},
    _timers: [],
    _ligado: false,

    iniciar: function () {
      this.parar();
      this._garantirPular();
      if (!V.config || !V.config.dados.dicas || V.config.dados.tutorialMapa) return;
      this.ativo = true;
      this.indice = 0;
      this.passos = 0;
      this.corridas = 0;
      this.feitos = {};
      this._depois(1900, this._mostrar);
    },

    parar: function () {
      this.ativo = false;
      this.visivel = false;
      this._timers.forEach(clearTimeout);
      this._timers = [];
      const el = $("hk-tutorial");
      if (el) {
        el.classList.remove("mostrar");
        el.hidden = true;
      }
    },

    pular: function () {
      if (!this.ativo && !this.visivel) return;
      if (V.audio && V.audio.tocar) V.audio.tocar("clique");
      if (V.config) V.config.set("tutorialMapa", true);
      this.parar();
      if (V.hud && V.hud.avisar) V.hud.avisar("Tutorial pulado. Dá para rever os atalhos em Ajuda.");
    },

    _garantirPular: function () {
      if (this._ligado) return;
      const btn = $("hk-tut-pular");
      if (!btn) return;
      this._ligado = true;
      const self = this;
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        self.pular();
      });
    },

    evento: function (tipo, correndo) {
      if (!this.ativo) return;
      if (tipo === "passo") {
        this.passos += 1;
        if (correndo) this.corridas += 1;
      } else {
        this.feitos[tipo] = true;
      }
      const passo = PASSOS[this.indice];
      if (this.visivel && passo && this._cumprido(passo)) this._avancar();
    },

    _cumprido: function (passo) {
      if (passo.id === "andar") return this.passos >= 4;
      if (passo.id === "correr") return this.corridas >= 3;
      if (passo.id === "falar") return !!this.feitos.interagiu;
      if (passo.id === "inventario") return !!this.feitos.inventario;
      return !!this.feitos.pausa;
    },

    _depois: function (ms, fn) {
      const self = this;
      this._timers.push(setTimeout(function () { fn.call(self); }, ms));
    },

    _avancar: function () {
      const el = $("hk-tutorial");
      if (el) el.classList.remove("mostrar");
      if (this.visivel && V.audio && V.audio.tocar) V.audio.tocar("clique");
      this.visivel = false;
      this.indice += 1;
      if (this.indice >= PASSOS.length) {
        this.ativo = false;
        if (V.config) V.config.set("tutorialMapa", true);
        this._depois(700, function () { if (el) el.hidden = true; });
        return;
      }
      this._depois(800, this._mostrar);
    },

    _mostrar: function () {
      if (!this.ativo) return;
      const passo = PASSOS[this.indice];
      const el = $("hk-tutorial");
      if (!passo || !el) return;
      if (this._cumprido(passo)) {
        this._avancar();
        return;
      }
      this.visivel = true;
      const teclas = el.querySelector(".hk-tut-teclas");
      teclas.replaceChildren();
      passo.teclas.forEach(function (t) {
        const k = document.createElement("kbd");
        k.textContent = t;
        if (t.length > 1) k.className = "largo";
        teclas.append(k);
      });
      el.querySelector(".hk-tut-texto").textContent = passo.texto;
      el.querySelector(".hk-tut-dica").textContent = passo.dica || "";
      el.hidden = false;
      void el.offsetWidth;
      el.classList.add("mostrar");
      const indice = this.indice;
      if (passo.id === "correr") {
        this._depois(9000, function () { if (this.ativo && this.indice === indice) this._avancar(); });
      }
      if (passo.id === "menu") {
        this._depois(12000, function () { if (this.ativo && this.indice === indice) this._avancar(); });
      }
    },
  };
})();
