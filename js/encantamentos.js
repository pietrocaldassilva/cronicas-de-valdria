(function () {
  const V = (window.Valdria = window.Valdria || {});
  const $ = function (id) { return document.getElementById(id); };

  V.ENCANTAMENTOS = {
    saude: {
      nome: "Vitalidade",
      texto: "Aumenta a vida máxima de todas as criaturas do pacto.",
      max: 8,
      hp: 5,
      icone: "♥",
    },
    dano: {
      nome: "Fio cortante",
      texto: "Aumenta o ataque físico das criaturas.",
      max: 8,
      atk: 1,
      icone: "⚔",
    },
    defesa: {
      nome: "Casca rúnica",
      texto: "Aumenta a defesa das criaturas.",
      max: 8,
      def: 1,
      icone: "🛡",
    },
    magia: {
      nome: "Selo vivo",
      texto: "Aumenta a magia das criaturas.",
      max: 8,
      mag: 1,
      icone: "✦",
    },
    alento: {
      nome: "Fôlego antigo",
      texto: "Aumenta o alento máximo das criaturas.",
      max: 6,
      mana: 3,
      icone: "◇",
    },
    agilidade: {
      nome: "Passo leve",
      texto: "Aumenta a agilidade das criaturas.",
      max: 5,
      spd: 1,
      icone: "⇢",
    },
  };

  V.ORDEM_ENCANTAMENTOS = ["saude", "dano", "defesa", "magia", "alento", "agilidade"];

  function nivelDe(estado, id) {
    const mapa = (estado && estado.encantamentos) || {};
    const def = V.ENCANTAMENTOS[id];
    if (!def) return 0;
    return Math.min(def.max, Math.max(0, Math.round(Number(mapa[id]) || 0)));
  }

  V.nivelEncantamento = nivelDe;

  V.normalizarEncantamentos = function (bruto) {
    const out = {};
    V.ORDEM_ENCANTAMENTOS.forEach(function (id) {
      out[id] = 0;
      if (bruto && typeof bruto === "object") {
        const def = V.ENCANTAMENTOS[id];
        out[id] = Math.min(def.max, Math.max(0, Math.round(Number(bruto[id]) || 0)));
      }
    });
    return out;
  };

  V.custoEncantamento = function (estado, id) {
    const def = V.ENCANTAMENTOS[id];
    if (!def) return 0;
    const nv = nivelDe(estado, id);
    if (nv >= def.max) return 0;
    return 1 + Math.floor(nv / 2);
  };

  V.bonusEncantamentos = function (estado) {
    const b = { atk: 0, def: 0, mag: 0, spd: 0, hp: 0, mana: 0 };
    V.ORDEM_ENCANTAMENTOS.forEach(function (id) {
      const def = V.ENCANTAMENTOS[id];
      const nv = nivelDe(estado, id);
      if (!nv || !def) return;
      if (def.atk) b.atk += def.atk * nv;
      if (def.def) b.def += def.def * nv;
      if (def.mag) b.mag += def.mag * nv;
      if (def.spd) b.spd += def.spd * nv;
      if (def.hp) b.hp += def.hp * nv;
      if (def.mana) b.mana += def.mana * nv;
    });
    return b;
  };

  V.hpMaxDe = function (pessoa, estado) {
    if (!pessoa) return 0;
    const enc = V.bonusEncantamentos(estado || {});
    return (pessoa.hpMax || 0) + (enc.hp || 0);
  };

  V.manaMaxDe = function (pessoa, estado) {
    if (!pessoa) return 0;
    const enc = V.bonusEncantamentos(estado || {});
    return (pessoa.manaMax || 0) + (enc.mana || 0);
  };

  V.resumoEncantamento = function (id, nivel) {
    const def = V.ENCANTAMENTOS[id];
    if (!def) return "";
    const nv = Math.max(1, nivel || 1);
    const partes = [];
    if (def.hp) partes.push("+" + (def.hp * nv) + " vida máx.");
    if (def.atk) partes.push("+" + (def.atk * nv) + " ataque");
    if (def.def) partes.push("+" + (def.def * nv) + " defesa");
    if (def.mag) partes.push("+" + (def.mag * nv) + " magia");
    if (def.mana) partes.push("+" + (def.mana * nv) + " alento máx.");
    if (def.spd) partes.push("+" + (def.spd * nv) + " agilidade");
    return partes.join(" · ");
  };

  V.ganharMoedasEncanto = function (estado, qtd) {
    const n = Math.max(0, Math.round(Number(qtd) || 0));
    if (!estado || !n) return 0;
    estado.moedasEncanto = Math.min(9999, (estado.moedasEncanto || 0) + n);
    return n;
  };

  V.comprarEncantamento = function (estado, id) {
    const def = V.ENCANTAMENTOS[id];
    if (!estado || !def) return { ok: false, detalhe: "Encantamento desconhecido." };
    estado.encantamentos = V.normalizarEncantamentos(estado.encantamentos);
    const nv = estado.encantamentos[id];
    if (nv >= def.max) return { ok: false, detalhe: def.nome + " já está no nível máximo." };
    const custo = V.custoEncantamento(estado, id);
    if ((estado.moedasEncanto || 0) < custo) {
      return { ok: false, detalhe: "Faltam moedas de encantamento (" + custo + ")." };
    }
    estado.moedasEncanto -= custo;
    estado.encantamentos[id] = nv + 1;
    // Estende vida/alento atuais para acompanhar o teto novo.
    (estado.grupo || []).concat(estado.armazem || []).forEach(function (p) {
      if (!p) return;
      if (def.hp) {
        p.hp = Math.min(V.hpMaxDe(p, estado), (p.hp || 0) + def.hp);
      }
      if (def.mana) {
        p.mana = Math.min(V.manaMaxDe(p, estado), (p.mana || 0) + def.mana);
      }
    });
    return {
      ok: true,
      detalhe: def.nome + " sobe para o nível " + estado.encantamentos[id] +
        " (" + V.resumoEncantamento(id, estado.encantamentos[id]) + ").",
      nivel: estado.encantamentos[id],
    };
  };

  V.encantamentosUi = {
    aberto: false,
    hooks: {},

    ligar: function (hooks) {
      this.hooks = hooks || {};
      const self = this;
      const fechar = $("enc-fechar");
      if (fechar) fechar.addEventListener("click", function () { self.fechar(); });
      window.addEventListener("keydown", function (e) {
        if (!self.aberto) return;
        if (e.key === "Escape" || e.key === "e" || e.key === "E") {
          e.preventDefault();
          self.fechar();
        }
      });
    },

    _estado: function () {
      if (this.hooks.getEstado) return this.hooks.getEstado();
      if (this.hooks.estado) return this.hooks.estado();
      return null;
    },

    abrir: function () {
      const estado = this._estado();
      if (!estado) return;
      this.aberto = true;
      const el = $("encantamentos");
      if (el) el.hidden = false;
      this.render();
      if (V.audio && V.audio.tocar) V.audio.tocar("clique");
    },

    fechar: function () {
      if (!this.aberto) return;
      this.aberto = false;
      const el = $("encantamentos");
      if (el) el.hidden = true;
      if (this.hooks.onHud) this.hooks.onHud();
      if (this.hooks.aoFechar) this.hooks.aoFechar();
    },

    render: function () {
      const estado = this._estado();
      const lista = $("enc-lista");
      const saldo = $("enc-saldo");
      if (!estado || !lista) return;
      estado.encantamentos = V.normalizarEncantamentos(estado.encantamentos);
      if (saldo) saldo.textContent = String(estado.moedasEncanto || 0);
      lista.replaceChildren();
      const self = this;
      V.ORDEM_ENCANTAMENTOS.forEach(function (id) {
        const def = V.ENCANTAMENTOS[id];
        const nv = estado.encantamentos[id];
        const custo = V.custoEncantamento(estado, id);
        const max = nv >= def.max;
        const card = document.createElement("article");
        card.className = "enc-card" + (max ? " max" : "");
        const topo = document.createElement("div");
        topo.className = "enc-card-topo";
        const icone = document.createElement("span");
        icone.className = "enc-icone";
        icone.textContent = def.icone || "•";
        const titulo = document.createElement("div");
        titulo.className = "enc-titulos";
        const h = document.createElement("h3");
        h.textContent = def.nome;
        const nvEl = document.createElement("p");
        nvEl.className = "enc-nivel";
        nvEl.textContent = max ? ("Nível máx. " + def.max) : ("Nível " + nv + " / " + def.max);
        titulo.append(h, nvEl);
        topo.append(icone, titulo);
        const texto = document.createElement("p");
        texto.className = "enc-texto";
        texto.textContent = def.texto;
        const efeito = document.createElement("p");
        efeito.className = "enc-efeito";
        efeito.textContent = nv > 0
          ? ("Atual: " + V.resumoEncantamento(id, nv))
          : ("Próximo: " + V.resumoEncantamento(id, 1));
        const acao = document.createElement("button");
        acao.type = "button";
        acao.className = "hk-acao" + (max ? "" : " principal");
        if (max) {
          acao.textContent = "Máximo";
          acao.disabled = true;
        } else {
          acao.textContent = "Encantar · " + custo + " ✦";
          acao.disabled = (estado.moedasEncanto || 0) < custo;
          acao.addEventListener("click", function () {
            const r = V.comprarEncantamento(estado, id);
            if (!r.ok) {
              if (self.hooks.avisar) self.hooks.avisar(r.detalhe);
              if (V.audio && V.audio.tocar) V.audio.tocar("erro");
              return;
            }
            if (V.audio && V.audio.tocar) V.audio.tocar("nivel");
            if (self.hooks.persistir) self.hooks.persistir();
            if (self.hooks.avisar) self.hooks.avisar(r.detalhe);
            if (self.hooks.onHud) self.hooks.onHud();
            self.render();
          });
        }
        card.append(topo, texto, efeito, acao);
        lista.append(card);
      });
    },
  };
})();
