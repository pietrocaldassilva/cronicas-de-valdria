(function () {
  const V = (window.Valdria = window.Valdria || {});
  const CHAVE = "valdria-config-v1";

  const PADRAO = {
    versao: 1,
    volume: 80,
    volumeMusica: 55,
    sfx: true,
    musica: true,
    mudo: false,
    qualidade: "alto",
    escalaUi: 100,
    idioma: "pt",
    velocidadeTexto: "normal",
    confirmarSaida: true,
    dicas: true,
    altoContraste: false,
    reduzirMotion: false,
    controlesTouch: null,
    tutorialMapa: false,
    dificuldadePreferida: "normal",
    conquistas: {},
  };

  function deposito() {
    if (typeof localStorage !== "undefined" && localStorage) return localStorage;
    if (!V._memoriaCfg) V._memoriaCfg = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(V._memoriaCfg, k) ? V._memoriaCfg[k] : null; },
      setItem: function (k, valor) { V._memoriaCfg[k] = String(valor); },
      removeItem: function (k) { delete V._memoriaCfg[k]; },
    };
  }

  function normalizar(bruto) {
    const c = Object.assign({}, PADRAO);
    if (!bruto || typeof bruto !== "object") return c;
    c.volume = Math.min(100, Math.max(0, Math.round(Number(bruto.volume) || 80)));
    c.volumeMusica = Math.min(100, Math.max(0, Math.round(Number(bruto.volumeMusica != null ? bruto.volumeMusica : 55))));
    c.sfx = bruto.sfx !== false;
    c.musica = bruto.musica !== false;
    c.mudo = !!bruto.mudo;
    c.qualidade = ["alto", "medio", "baixo"].indexOf(bruto.qualidade) >= 0 ? bruto.qualidade : "alto";
    c.escalaUi = [90, 100, 110].indexOf(Number(bruto.escalaUi)) >= 0 ? Number(bruto.escalaUi) : 100;
    c.idioma = bruto.idioma === "en" ? "en" : "pt";
    c.velocidadeTexto = ["lento", "normal", "rapido"].indexOf(bruto.velocidadeTexto) >= 0 ? bruto.velocidadeTexto : "normal";
    c.confirmarSaida = bruto.confirmarSaida !== false;
    c.dicas = bruto.dicas !== false;
    c.altoContraste = !!bruto.altoContraste;
    c.reduzirMotion = !!bruto.reduzirMotion || c.qualidade === "baixo";
    if (bruto.controlesTouch === true || bruto.controlesTouch === false) c.controlesTouch = !!bruto.controlesTouch;
    else c.controlesTouch = null;
    c.tutorialMapa = !!bruto.tutorialMapa;
    c.dificuldadePreferida = ["facil", "normal", "dificil"].indexOf(bruto.dificuldadePreferida) >= 0
      ? bruto.dificuldadePreferida
      : "normal";
    c.conquistas = bruto.conquistas && typeof bruto.conquistas === "object" ? bruto.conquistas : {};
    return c;
  }

  V.config = {
    dados: normalizar(null),
    carregar: function () {
      try {
        const texto = deposito().getItem(CHAVE);
        this.dados = normalizar(texto ? JSON.parse(texto) : null);
      } catch (erro) {
        this.dados = normalizar(null);
      }
      // migra mudo antigo
      try {
        if (deposito().getItem("valdria-mudo") === "1") this.dados.mudo = true;
      } catch (e) { /* ok */ }
      this.aplicar();
      return this.dados;
    },
    salvar: function () {
      try {
        deposito().setItem(CHAVE, JSON.stringify(this.dados));
        deposito().setItem("valdria-mudo", this.dados.mudo ? "1" : "0");
      } catch (erro) { /* preferência só na sessão */ }
    },
    set: function (chave, valor) {
      this.dados[chave] = valor;
      this.dados = normalizar(this.dados);
      this.salvar();
      this.aplicar();
    },
    aplicar: function () {
      const d = this.dados;
      const root = document.documentElement;
      root.lang = d.idioma === "en" ? "en" : "pt-BR";
      root.classList.toggle("qualidade-alto", d.qualidade === "alto");
      root.classList.toggle("qualidade-medio", d.qualidade === "medio");
      root.classList.toggle("qualidade-baixo", d.qualidade === "baixo");
      root.classList.toggle("ui-pequena", d.escalaUi === 90);
      root.classList.toggle("ui-grande", d.escalaUi === 110);
      root.classList.toggle("alto-contraste", d.altoContraste);
      root.classList.toggle("reduzir-motion", d.reduzirMotion || d.qualidade === "baixo");
      root.style.setProperty("--escala-ui", String(d.escalaUi / 100));
      if (V.audio && V.audio.aplicarConfig) V.audio.aplicarConfig(d);
      if (V.i18n && V.i18n.setIdioma) V.i18n.setIdioma(d.idioma);
      if (V.mobile && V.mobile.atualizar) V.mobile.atualizar();
    },
    conquista: function (id) {
      if (!this.dados.conquistas[id]) {
        this.dados.conquistas[id] = true;
        this.salvar();
        return true;
      }
      return false;
    },
  };
})();
