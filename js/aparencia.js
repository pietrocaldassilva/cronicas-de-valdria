(function () {
  const V = (window.Valdria = window.Valdria || {});
  const $ = function (id) { return document.getElementById(id); };
  const DIRS = ["baixo", "esquerda", "cima", "direita"];
  const PASSADA = [1, 0, 2, 0];

  function el(tag, classe, texto) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  }

  V.aparencia = {
    aberto: false,
    linha: 0,
    ap: null,
    equip: null,
    opcoes: {},
    animId: 0,

    abrir: function (opcoes) {
      this.opcoes = opcoes || {};
      this.ap = V.normalizarAparencia(this.opcoes.inicial);
      this.equip = this.opcoes.equip || { arma: "lamina", armadura: "manto", amuleto: null };
      this.linha = 0;
      this.aberto = true;
      $("aparencia").hidden = false;
      $("ap-titulo").textContent = this.opcoes.titulo || "Aparência";
      $("ap-confirmar").textContent = this.opcoes.rotuloConfirmar || "Pronto";
      $("ap-cancelar").textContent = this.opcoes.rotuloCancelar || "Cancelar";
      $("ap-cancelar").hidden = !this.opcoes.podeCancelar;
      this._montar();
      this._animar();
      this._focarLinha();
    },

    fechar: function () {
      if (!this.aberto) return;
      this.aberto = false;
      $("aparencia").hidden = true;
      if (this.animId) cancelAnimationFrame(this.animId);
      this.animId = 0;
    },

    confirmar: function () {
      const ap = Object.assign({}, this.ap);
      const cb = this.opcoes.aoConfirmar;
      this.fechar();
      if (V.audio && V.audio.tocar) V.audio.tocar("nivel");
      if (cb) cb(ap);
    },

    cancelar: function () {
      if (!this.aberto || !this.opcoes.podeCancelar) return;
      const cb = this.opcoes.aoCancelar;
      this.fechar();
      if (cb) cb();
    },

    aleatorio: function () {
      const ap = this.ap;
      V.APARENCIA_OPCOES.forEach(function (campo) {
        ap[campo.id] = campo.opcoes[Math.floor(Math.random() * campo.opcoes.length)];
      });
      this._atualizar();
      if (V.audio && V.audio.tocar) V.audio.tocar("magia");
    },

    _mudar: function (indice, delta) {
      const campo = V.APARENCIA_OPCOES[indice];
      const atual = campo.opcoes.indexOf(this.ap[campo.id]);
      this.ap[campo.id] = campo.opcoes[(atual + delta + campo.opcoes.length) % campo.opcoes.length];
      this.linha = indice;
      this._atualizar();
      if (V.audio && V.audio.tocar) V.audio.tocar("clique");
    },

    _focarLinha: function () {
      const linha = $("ap-opcoes").querySelector('[data-linha="' + this.linha + '"]');
      if (linha) linha.focus();
    },

    _montar: function () {
      const self = this;
      const caixa = $("ap-opcoes");
      caixa.replaceChildren();
      V.APARENCIA_OPCOES.forEach(function (campo, i) {
        const linha = el("div", "hk-ap-linha");
        linha.tabIndex = 0;
        linha.dataset.linha = String(i);
        linha.setAttribute("role", "group");
        linha.setAttribute("aria-label", campo.nome);
        linha.addEventListener("focus", function () { self.linha = i; self._marcarLinha(); });
        const ant = el("button", "hk-ap-seta", "‹");
        ant.type = "button";
        ant.tabIndex = -1;
        ant.setAttribute("aria-label", campo.nome + ": anterior");
        ant.addEventListener("click", function () { self._mudar(i, -1); });
        const prox = el("button", "hk-ap-seta", "›");
        prox.type = "button";
        prox.tabIndex = -1;
        prox.setAttribute("aria-label", campo.nome + ": próxima");
        prox.addEventListener("click", function () { self._mudar(i, 1); });
        const valores = el("div", "hk-ap-valores");
        campo.opcoes.forEach(function (valor) {
          const b = el("button", "hk-ap-opcao" + (campo.tipo === "cor" ? " cor" : ""));
          b.type = "button";
          b.tabIndex = -1;
          b.dataset.valor = valor;
          if (campo.tipo === "cor") {
            b.style.setProperty("--cor", valor);
            b.setAttribute("aria-label", campo.nome + " " + valor);
          } else {
            b.textContent = campo.nomes[valor];
          }
          b.addEventListener("click", function () {
            self.ap[campo.id] = valor;
            self.linha = i;
            self._atualizar();
            self._focarLinha();
          });
          valores.append(b);
        });
        linha.append(el("span", "hk-ap-rotulo", campo.nome), ant, valores, prox);
        caixa.append(linha);
      });
      this._atualizar();
    },

    _marcarLinha: function () {
      const self = this;
      $("ap-opcoes").querySelectorAll(".hk-ap-linha").forEach(function (l, i) {
        l.classList.toggle("ativa", i === self.linha);
      });
    },

    _atualizar: function () {
      const self = this;
      V.APARENCIA_OPCOES.forEach(function (campo, i) {
        const linha = $("ap-opcoes").querySelector('[data-linha="' + i + '"]');
        if (!linha) return;
        linha.querySelectorAll(".hk-ap-opcao").forEach(function (b) {
          const sel = b.dataset.valor === self.ap[campo.id];
          b.classList.toggle("sel", sel);
          b.setAttribute("aria-pressed", sel ? "true" : "false");
        });
      });
      this._marcarLinha();
      const dirs = $("ap-dirs");
      dirs.replaceChildren();
      DIRS.forEach(function (d) {
        const img = el("img", "hk-ap-dir");
        img.alt = "";
        img.src = V.pixel.heroiAvulso(self.ap, self.equip, d, 0).toDataURL();
        dirs.append(img);
      });
      const nomes = ["arma", "armadura", "amuleto"].map(function (slot) {
        const id = self.equip[slot];
        return id && V.EQUIPAMENTOS[id] ? V.EQUIPAMENTOS[id].nome : null;
      }).filter(Boolean);
      $("ap-equip").textContent = nomes.length ? "Vestindo: " + nomes.join(" · ") : "";
    },

    _animar: function () {
      const self = this;
      const canvas = $("ap-canvas");
      const ctx = canvas.getContext("2d");
      const inicio = performance.now();
      function quadro(agora) {
        if (!self.aberto) return;
        const t = (agora - inicio) / 1000;
        const dir = DIRS[Math.floor(t / 1.8) % DIRS.length];
        const img = V.pixel.heroiAvulso(self.ap, self.equip, dir, PASSADA[Math.floor(t * 6) % PASSADA.length]);
        const escala = Math.floor(Math.min(canvas.width / img.width, (canvas.height - 16) / img.height));
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height - 14, img.width * escala * 0.38, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(img, Math.round((canvas.width - img.width * escala) / 2), canvas.height - 12 - img.height * escala,
          img.width * escala, img.height * escala);
        self.animId = requestAnimationFrame(quadro);
      }
      if (this.animId) cancelAnimationFrame(this.animId);
      this.animId = requestAnimationFrame(quadro);
    },

    ligar: function () {
      const self = this;
      $("ap-confirmar").addEventListener("click", function () { self.confirmar(); });
      $("ap-cancelar").addEventListener("click", function () { self.cancelar(); });
      $("ap-aleatorio").addEventListener("click", function () { self.aleatorio(); });
      window.addEventListener("keydown", function (e) {
        if (!self.aberto || e.ctrlKey || e.metaKey || e.altKey) return;
        const k = (e.key || "").toLowerCase();
        const n = V.APARENCIA_OPCOES.length;
        if (k === "arrowup" || k === "w") {
          e.preventDefault();
          self.linha = (self.linha - 1 + n) % n;
          self._focarLinha();
        } else if (k === "arrowdown" || k === "s") {
          e.preventDefault();
          self.linha = (self.linha + 1) % n;
          self._focarLinha();
        } else if (k === "arrowleft" || k === "a") {
          e.preventDefault();
          self._mudar(self.linha, -1);
        } else if (k === "arrowright" || k === "d") {
          e.preventDefault();
          self._mudar(self.linha, 1);
        } else if (k === "enter") {
          const foco = document.activeElement;
          if (foco && foco.tagName === "BUTTON") return;
          e.preventDefault();
          self.confirmar();
        } else if (k === "r") {
          e.preventDefault();
          self.aleatorio();
        }
      });
    },
  };
})();
