(function () {
  const V = (window.Valdria = window.Valdria || {});
  const T = 16;
  const CONTORNO = "#1b1210";

  function hex(c) { return parseInt(c.slice(1), 16); }
  function mix(a, b, t) {
    const x = hex(a);
    const y = hex(b);
    const r = Math.round(((x >> 16) & 255) * (1 - t) + ((y >> 16) & 255) * t);
    const g = Math.round(((x >> 8) & 255) * (1 - t) + ((y >> 8) & 255) * t);
    const bl = Math.round((x & 255) * (1 - t) + (y & 255) * t);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  }
  function esc(c, t) { return mix(c, "#140c18", t == null ? 0.3 : t); }
  function clr(c, t) { return mix(c, "#fff8e8", t == null ? 0.25 : t); }

  function ruido(x, y, s) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 1, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function Grade(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Array(w * h).fill(null);
  }
  Grade.prototype.p = function (x, y, c) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    return this;
  };
  Grade.prototype.g = function (x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.d[y * this.w + x];
  };
  Grade.prototype.r = function (x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c);
    return this;
  };
  Grade.prototype.elipse = function (cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.p(x, y, c);
      }
    }
    return this;
  };
  Grade.prototype.contorno = function (c) {
    const novo = this.d.slice();
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.g(x, y)) continue;
        if (this.g(x - 1, y) || this.g(x + 1, y) || this.g(x, y - 1) || this.g(x, y + 1)) novo[y * this.w + x] = c;
      }
    }
    this.d = novo;
    return this;
  };
  Grade.prototype.espelhar = function () {
    const novo = new Array(this.w * this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) novo[y * this.w + x] = this.d[y * this.w + (this.w - 1 - x)];
    }
    this.d = novo;
    return this;
  };
  Grade.prototype.canvas = function () {
    const c = document.createElement("canvas");
    c.width = this.w;
    c.height = this.h;
    const ctx = c.getContext("2d");
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const cor = this.d[y * this.w + x];
        if (!cor) continue;
        ctx.fillStyle = cor;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c;
  };

  // ---------- personagens humanos ----------

  const HUMANOS = {
    heroi: { pele: "#f1c9a0", cabelo: "#6b3e1f", estilo: "curto", roupa: "#2f6f9f", calca: "#4a3528", cinto: "#c9a14a", capa: "#a8322d", arma: "espada" },
    maela: { pele: "#e9c3a0", cabelo: "#d9d4cc", estilo: "longo", roupa: "#5d4a7a", calca: "#4a3a62", saia: true, xale: "#b5833f", arma: "cajado" },
    bram: { pele: "#d9a173", estilo: "careca", barba: "#4a2a14", roupa: "#7a4f2e", calca: "#3a2a20", avental: "#3b2b22", arma: "martelo" },
    nessa: { pele: "#f1c9a0", cabelo: "#8a3b2a", estilo: "longo", roupa: "#3f7a4a", calca: "#2f5a37", saia: true, cinto: "#e7c98a", arma: "cesta" },
    toma: { pele: "#e8b88f", cabelo: "#8a4b12", estilo: "curto", barba: "#8a4b12", roupa: "#d8cfbf", calca: "#5c3a28", avental: "#f6f0e2" },
    sira: { pele: "#e3b48d", cabelo: "#3a2a1a", estilo: "capuz", capuz: "#2f5a3a", roupa: "#4a6b3a", calca: "#3a2a1e", cinto: "#6b4423", arma: "arco" },
    veu: { pele: "#d8c0a8", estilo: "capuz", capuz: "#4a3d6b", roupa: "#3a3050", calca: "#3a3050", saia: true, cinto: "#e7c98a" },
    orna: { pele: "#e3b48d", cabelo: "#c9a14a", estilo: "curto", roupa: "#8a6a3a", calca: "#4a3a22", cinto: "#e7c98a", capa: "#6b8a3a" },
    davi: { pele: "#d9a173", cabelo: "#3a2a1a", estilo: "curto", barba: "#3a2a1a", roupa: "#3a6a8a", calca: "#2a3a4a", cinto: "#c9a14a" },
    korr: { pele: "#c9a070", estilo: "careca", barba: "#5a4030", roupa: "#5a5850", calca: "#3a3830", avental: "#6a6860", arma: "martelo" },
    guarda: { estilo: "elmo", elmo: "#7a8794", brilho: "#ffcf6a", roupa: "#4c5966", calca: "#3e4a55", sapato: "#2a3038", cinto: "#8d2f24", arma: "espada" },
    mercador: { pele: "#e8b88f", cabelo: "#3a2a1a", estilo: "chapeu", chapeu: "#7a4f2e", fita: "#e7c98a", barba: "#3a2a1a", roupa: "#8a5a2b", calca: "#4a3528", cinto: "#e7c98a" },
  };

  function cabecaFrente(g, c) {
    const pele = c.pele || "#f1c9a0";
    const cab = c.cabelo || "#5a3820";
    if (c.estilo === "elmo") {
      g.r(5, 1, 6, 1, c.elmo).r(4, 2, 8, 8, c.elmo).r(4, 2, 1, 8, clr(c.elmo, 0.3)).r(11, 2, 1, 8, esc(c.elmo, 0.25));
      g.r(5, 6, 6, 1, "#141018").p(6, 6, c.brilho).p(9, 6, c.brilho);
      g.r(7, 0, 2, 2, "#8d2f24");
      return;
    }
    g.r(5, 2, 6, 1, pele).r(4, 3, 8, 6, pele).r(5, 9, 6, 1, pele);
    g.r(11, 4, 1, 5, esc(pele, 0.18));
    g.p(6, 6, c.olhos || "#2a1a14").p(9, 6, c.olhos || "#2a1a14");
    g.p(5, 7, mix(pele, "#e86a6a", 0.35)).p(10, 7, mix(pele, "#e86a6a", 0.35));
    if (c.barba) g.r(6, 7, 4, 1, c.barba).r(5, 8, 6, 1, c.barba).r(6, 9, 4, 1, c.barba);
    if (c.estilo === "curto" || c.estilo === "longo" || c.estilo === "rabo") {
      if (c.estilo === "rabo") g.r(12, 3, 1, 4, esc(cab, 0.2)).p(13, 6, esc(cab, 0.2));
      g.r(5, 1, 6, 1, cab).r(4, 2, 8, 2, cab).r(4, 4, 8, 1, cab).p(6, 4, pele).p(9, 4, pele);
      g.r(4, 5, 1, 2, cab).r(11, 5, 1, 2, cab);
      g.p(6, 2, clr(cab, 0.35)).p(7, 2, clr(cab, 0.35));
      if (c.estilo === "longo") g.r(3, 4, 1, 7, cab).r(12, 4, 1, 7, esc(cab, 0.15)).r(4, 7, 1, 4, cab).r(11, 7, 1, 4, esc(cab, 0.15));
    } else if (c.estilo === "careca") {
      g.p(6, 3, clr(pele, 0.35)).p(7, 3, clr(pele, 0.35));
    } else if (c.estilo === "capuz") {
      const h = c.capuz;
      g.r(5, 1, 6, 1, h).r(4, 2, 8, 2, h).r(3, 4, 2, 7, h).r(11, 4, 2, 7, esc(h, 0.15)).r(4, 4, 8, 1, esc(h, 0.25));
      g.r(3, 10, 10, 1, h);
      g.p(6, 2, clr(h, 0.3));
    } else if (c.estilo === "chapeu") {
      g.r(5, 0, 6, 2, c.chapeu).r(5, 2, 6, 1, c.fita).r(2, 3, 12, 1, esc(c.chapeu, 0.2));
      g.r(4, 4, 1, 3, cab).r(11, 4, 1, 3, cab);
    }
  }

  function cabecaCostas(g, c) {
    const pele = c.pele || "#f1c9a0";
    const cab = c.cabelo || "#5a3820";
    if (c.estilo === "elmo") {
      g.r(5, 1, 6, 1, c.elmo).r(4, 2, 8, 8, c.elmo).r(11, 2, 1, 8, esc(c.elmo, 0.25)).r(7, 0, 2, 9, "#8d2f24");
      return;
    }
    g.r(5, 2, 6, 1, pele).r(4, 3, 8, 6, pele).r(5, 9, 6, 1, pele);
    if (c.estilo === "curto" || c.estilo === "longo" || c.estilo === "rabo") {
      g.r(5, 1, 6, 1, cab).r(4, 2, 8, 6, cab).r(5, 8, 6, 1, cab).r(10, 3, 2, 5, esc(cab, 0.15));
      g.p(6, 2, clr(cab, 0.3));
      if (c.estilo === "longo") g.r(4, 2, 8, 9, cab).r(3, 4, 1, 7, cab).r(12, 4, 1, 7, esc(cab, 0.15)).r(5, 10, 6, 2, cab);
      if (c.estilo === "rabo") g.r(7, 6, 2, 1, esc(cab, 0.3)).r(7, 7, 2, 5, cab).p(8, 12, esc(cab, 0.2));
    } else if (c.estilo === "careca") {
      g.r(11, 4, 1, 5, esc(pele, 0.18)).p(6, 3, clr(pele, 0.3));
    } else if (c.estilo === "capuz") {
      g.r(5, 1, 6, 1, c.capuz).r(4, 2, 8, 2, c.capuz).r(3, 4, 10, 7, c.capuz).r(11, 3, 2, 8, esc(c.capuz, 0.15)).r(6, 9, 4, 3, esc(c.capuz, 0.1));
    } else if (c.estilo === "chapeu") {
      g.r(4, 4, 8, 4, cab).r(5, 0, 6, 2, c.chapeu).r(5, 2, 6, 1, c.fita).r(2, 3, 12, 1, esc(c.chapeu, 0.2));
    }
    if (c.barba) g.r(4, 7, 1, 2, c.barba).r(11, 7, 1, 2, c.barba);
  }

  function cabecaLado(g, c) {
    const pele = c.pele || "#f1c9a0";
    const cab = c.cabelo || "#5a3820";
    if (c.estilo === "elmo") {
      g.r(5, 1, 6, 1, c.elmo).r(4, 2, 8, 8, c.elmo).r(10, 2, 2, 8, esc(c.elmo, 0.25));
      g.r(3, 6, 5, 1, "#141018").p(4, 6, c.brilho);
      g.r(8, 0, 3, 2, "#8d2f24");
      return;
    }
    g.r(5, 2, 6, 1, pele).r(4, 3, 8, 6, pele).r(5, 9, 6, 1, pele).p(3, 6, pele);
    g.p(5, 6, c.olhos || "#2a1a14").p(5, 7, mix(pele, "#e86a6a", 0.35));
    if (c.barba) g.r(3, 7, 5, 2, c.barba).r(4, 9, 4, 1, c.barba);
    if (c.estilo === "curto" || c.estilo === "longo" || c.estilo === "rabo") {
      g.r(5, 1, 6, 1, cab).r(4, 2, 8, 2, cab).p(4, 4, cab).r(8, 4, 4, 4, cab).r(10, 8, 2, 1, cab);
      g.p(6, 2, clr(cab, 0.35));
      if (c.estilo === "longo") g.r(8, 4, 5, 7, cab).r(12, 5, 1, 6, esc(cab, 0.15));
      if (c.estilo === "rabo") g.p(12, 4, esc(cab, 0.3)).r(12, 5, 2, 2, cab).r(13, 7, 1, 4, cab).p(14, 6, esc(cab, 0.2));
    } else if (c.estilo === "careca") {
      g.p(7, 3, clr(pele, 0.35)).p(8, 3, clr(pele, 0.35)).p(9, 6, esc(pele, 0.25));
    } else if (c.estilo === "capuz") {
      g.r(5, 1, 6, 1, c.capuz).r(4, 2, 8, 2, c.capuz).r(4, 4, 2, 1, esc(c.capuz, 0.25)).r(8, 3, 5, 8, c.capuz).r(12, 4, 1, 7, esc(c.capuz, 0.15));
    } else if (c.estilo === "chapeu") {
      g.r(5, 0, 6, 2, c.chapeu).r(5, 2, 6, 1, c.fita).r(1, 3, 13, 1, esc(c.chapeu, 0.2)).r(9, 4, 3, 3, cab);
    }
  }

  function humano(c, dir, frame) {
    const g = new Grade(16, 20);
    const pele = c.pele || "#f1c9a0";
    const roupa = c.roupa;
    const calca = c.calca || esc(roupa, 0.4);
    const sapato = c.sapato || "#3a2618";
    const lado = dir === "esquerda" || dir === "direita";
    const costas = dir === "cima";
    const passo = frame === 1 ? 1 : (frame === 2 ? -1 : 0);

    if (c.capa) {
      if (costas) g.r(4, 10, 8, 7, c.capa).r(10, 10, 2, 7, esc(c.capa, 0.2)).r(4, 16, 8, 1, esc(c.capa, 0.3));
      else if (lado) g.r(10, 10, 2, 7, c.capa).r(11, 11, 1, 6, esc(c.capa, 0.25));
      else g.r(3, 10, 1, 6, esc(c.capa, 0.2)).r(12, 10, 1, 6, esc(c.capa, 0.3));
    }
    if (c.arma === "arco") {
      const corda = "#e6d8b8";
      const madeira = "#8a5a3c";
      if (costas) {
        for (let i = 0; i < 9; i++) g.p(4 + i, 15 - i, madeira);
        g.r(10, 8, 2, 6, "#6b4423").p(10, 7, "#e7c98a").p(11, 7, "#e7c98a");
      } else if (lado) {
        g.r(11, 4, 1, 10, madeira).r(12, 5, 1, 8, corda);
      } else {
        g.r(13, 5, 1, 8, madeira).p(12, 4, madeira).p(12, 13, madeira).r(12, 5, 1, 8, corda);
      }
    }

    // pernas
    if (c.saia) {
      g.r(4, 15, 8, 3, calca).r(4, 17, 8, 1, esc(calca, 0.25)).r(10, 15, 2, 2, esc(calca, 0.15));
      if (lado) {
        g.r(passo ? 4 : 5, 18, 3, 1, sapato);
        if (passo) g.r(9, 18, 2, 1, esc(sapato, 0.2));
      } else {
        if (passo !== 1) g.r(5, 18, 2, 1, sapato);
        if (passo !== -1) g.r(9, 18, 2, 1, sapato);
      }
    } else if (lado) {
      if (!passo) {
        g.r(6, 15, 4, 3, calca).r(9, 15, 1, 3, esc(calca, 0.2)).r(5, 18, 4, 1, sapato);
      } else {
        g.r(6, 15, 4, 1, calca).r(5, 16, 2, 2, calca).r(9, 16, 2, 2, esc(calca, 0.25));
        g.r(4, 18, 3, 1, sapato).r(9, 18, 2, 1, esc(sapato, 0.2));
      }
    } else {
      const yE = passo === 1 ? -1 : 0;
      const yD = passo === -1 ? -1 : 0;
      g.r(5, 15, 6, 1, calca);
      g.r(5, 16 + yE, 2, 2, calca).r(9, 16 + yD, 2, 2, esc(calca, 0.15));
      g.r(5, 18 + yE, 2, 1, sapato).r(9, 18 + yD, 2, 1, sapato);
    }

    // tronco
    if (lado) {
      g.r(5, 10, 6, 5, roupa).r(10, 10, 1, 5, esc(roupa, 0.2)).r(5, 10, 1, 5, clr(roupa, 0.12));
    } else {
      g.r(4, 10, 8, 1, roupa).r(5, 11, 6, 4, roupa);
      g.r(5, 11, 1, 4, clr(roupa, 0.15)).r(10, 11, 1, 4, esc(roupa, 0.2));
      if (!costas) g.p(7, 10, esc(roupa, 0.25)).p(8, 10, esc(roupa, 0.25));
    }
    if (c.cota) {
      const elo = esc(roupa, 0.3);
      for (let y = 11; y <= 13; y++) for (let x = 5; x <= 10; x++) if ((x + y) % 2 === 0) g.p(x, y, elo);
      if (c.tabardo) {
        if (lado) g.r(5, 11, 2, 4, c.tabardo);
        else g.r(7, 11, 2, 5, c.tabardo).r(7, 11, 2, 1, clr(c.tabardo, 0.2));
      }
    }
    if (c.avental && !costas) {
      if (lado) g.r(4, 12, 2, 5, c.avental);
      else g.r(6, 12, 4, 5, c.avental).r(6, 12, 4, 1, esc(c.avental, 0.15));
    }
    if (c.cinto) {
      if (lado) g.r(5, 14, 6, 1, c.cinto);
      else g.r(5, 14, 6, 1, c.cinto).p(7, 14, clr(c.cinto, 0.4));
    }
    if (c.xale) {
      if (lado) g.r(5, 10, 7, 2, c.xale).p(5, 12, c.xale);
      else if (costas) g.r(4, 10, 8, 3, c.xale).r(6, 13, 4, 1, c.xale);
      else g.r(3, 10, 10, 1, c.xale).r(4, 11, 8, 1, c.xale).r(6, 12, 4, 1, c.xale).r(7, 13, 2, 1, esc(c.xale, 0.2));
    }

    // braços
    const manga = c.xale && !lado ? c.xale : roupa;
    if (lado) {
      const mx = passo === 1 ? 6 : (passo === -1 ? 8 : 7);
      g.r(mx, 11, 2, 3, esc(manga, 0.15)).r(mx, 14, 2, 1, pele);
    } else {
      const yA = passo === 1 ? -1 : 0;
      const yB = passo === -1 ? -1 : 0;
      g.r(3, 11, 1, 3 + yA, manga).p(3, 14 + yA, pele);
      g.r(12, 11, 1, 3 + yB, esc(manga, 0.15)).p(12, 14 + yB, pele);
    }
    if (c.cota) {
      if (lado) g.r(6, 10, 3, 2, "#c9ccd1").p(8, 11, "#9aa0a8");
      else g.r(3, 10, 2, 2, "#c9ccd1").r(11, 10, 2, 2, "#aab0b8");
    }
    if (c.gola) {
      if (lado) g.r(5, 10, 6, 1, c.gola).p(10, 11, c.gola);
      else if (costas) g.r(4, 10, 8, 1, clr(c.gola, 0.1));
      else g.r(4, 10, 8, 1, c.gola).p(4, 11, c.gola).p(11, 11, esc(c.gola, 0.2)).p(7, 10, "#e7c98a");
    }
    if (c.pingente && !costas) {
      if (lado) g.p(5, 12, c.pingente);
      else g.p(7, 11, "#e7c98a").p(8, 11, "#e7c98a").r(7, 12, 2, 2, c.pingente).p(7, 12, clr(c.pingente, 0.4));
    }

    // cabeça
    if (costas) cabecaCostas(g, c);
    else if (lado) cabecaLado(g, c);
    else cabecaFrente(g, c);

    // objetos na mão
    if (c.arma === "espada") {
      const lamina = c.lamina || "#c9ccd1";
      const guarda = c.guarda || "#c9a14a";
      if (costas) { for (let i = 0; i < 7; i++) g.p(5 + i, 15 - i, lamina); g.p(12, 8, guarda); }
      else if (lado) { g.r(9, 14, 4, 1, lamina).p(8, 14, guarda); if (c.joia) g.p(12, 14, c.joia); }
      else {
        g.r(13, 12, 1, 5, lamina).r(12, 12, 3, 1, guarda).p(13, 11, "#6b4423");
        if (c.joia) g.p(13, 12, c.joia).p(13, 16, clr(lamina, 0.6));
      }
    } else if (c.arma === "martelo" && !costas) {
      if (lado) g.r(5, 12, 1, 5, "#6b4423").r(4, 11, 3, 2, "#8a8f96");
      else g.r(13, 10, 1, 6, "#6b4423").r(12, 8, 3, 2, "#8a8f96").p(12, 8, "#b8bec6");
    } else if (c.arma === "cajado") {
      if (costas) g.r(13, 5, 1, 13, "#7a5230");
      else if (lado) g.r(3, 4, 1, 15, "#7a5230").p(3, 3, "#8fd0aa");
      else g.r(13, 5, 1, 13, "#7a5230").p(13, 4, "#8fd0aa");
    } else if (c.arma === "cesta" && !costas) {
      if (lado) g.r(5, 14, 4, 2, "#b08040").p(6, 13, "#e05a7a").p(7, 13, "#8fd0aa");
      else g.r(1, 14, 3, 2, "#b08040").p(1, 13, "#e05a7a").p(2, 13, "#8fd0aa");
    }

    g.contorno(CONTORNO);
    if (dir === "direita") g.espelhar();
    return g;
  }

  // ---------- criaturas e objetos ----------

  const CRIATURAS = {
    nevulho: function (f) {
      const g = new Grade(20, 16);
      const pelo = "#c9ced8";
      const sombra = "#8d93a0";
      const r = f === 1 ? 1 : 0;
      g.r(17, 7 - r, 2, 3, pelo).r(18, 5 - r, 2, 2, pelo).p(19, 4 - r, "#eef2f8");
      g.elipse(11.5, 9.5, 6.5, 3.5, pelo).elipse(6, 9, 3, 3.5, pelo);
      g.r(6, 12, 2, 3, pelo).r(9, 12, 2, 3, sombra).r(14, 12, 2, 3, pelo).r(16, 12, 2, 3, sombra);
      g.r(8, 12, 8, 1, sombra).r(8, 6, 8, 1, "#eef2f8");
      g.elipse(4.5, 6, 3.5, 3, pelo).r(0, 6, 3, 2, pelo).p(0, 6, "#2a2a33").r(1, 8, 3, 1, sombra);
      g.r(3, 2, 2, 2, pelo).r(6, 2, 2, 2, sombra).p(3, 2, "#eef2f8");
      g.p(3, 5, "#7fd3ff");
      return g.contorno("#2a2d36");
    },
    brasca: function (f) {
      const g = new Grade(16, 17);
      g.r(13, 9, 2, 3, "#f08a2d").p(14, 8 - (f === 1 ? 1 : 0), "#ffd25a").p(13, 8, "#c8361f");
      g.elipse(8, 10.5, 5, 4.5, "#c8361f").elipse(8, 11, 3.6, 3.2, "#f08a2d").elipse(8, 11.5, 2, 1.8, "#ffd25a");
      g.r(4, 5, 2, 3, "#c8361f").r(10, 5, 2, 3, "#c8361f");
      if (f === 1) g.p(4, 4, "#f08a2d").p(11, 3, "#f08a2d").p(7, 5, "#c8361f").p(8, 4, "#f08a2d");
      else g.p(5, 4, "#f08a2d").p(10, 4, "#f08a2d").p(8, 5, "#c8361f").p(8, 4, "#ffd25a").p(7, 3, "#f08a2d");
      g.p(6, 9, "#3a1208").p(9, 9, "#3a1208").p(5, 8, "#ffe9a8");
      g.r(5, 15, 2, 1, "#c8361f").r(9, 15, 2, 1, "#c8361f");
      return g.contorno("#3a120a");
    },
    verdo: function (f) {
      const g = new Grade(16, 19);
      const tronco = "#6b4a2e";
      const folha = "#4f8f3a";
      const s = f === 1 ? 1 : 0;
      g.r(5, 9, 6, 8, tronco).r(5, 9, 1, 8, clr(tronco, 0.15)).r(10, 9, 1, 8, esc(tronco, 0.25));
      g.p(7, 13, esc(tronco, 0.3)).p(8, 15, esc(tronco, 0.3));
      g.r(4, 17, 2, 1, tronco).r(7, 17, 2, 1, tronco).r(10, 17, 2, 1, tronco);
      g.p(4, 12, tronco).p(3, 11, tronco).p(11, 12, tronco).p(12, 11, tronco).p(12, 10, folha);
      g.elipse(8 + s * 0.6, 5.5, 6, 4.5, folha).elipse(6.5 + s * 0.6, 4, 2.6, 1.8, "#7cbf5a").r(3, 9, 10, 1, esc(folha, 0.25));
      g.p(9 + s, 3, "#e05a7a");
      g.p(6, 11, "#d8ffb8").p(9, 11, "#d8ffb8");
      return g.contorno("#1e2a16");
    },
    relento: function (f) {
      const g = new Grade(16, 14);
      const pele = "#7aa8b8";
      const sombra = "#4f7382";
      const cy = f === 1 ? 8 : 9;
      g.elipse(8, cy + 1, 6.5, 3.2, pele).elipse(8, cy - 1.5, 4.2, 3.4, pele);
      g.r(3, cy + 2, 10, 1, sombra).r(5, cy - 3, 2, 2, pele).r(9, cy - 3, 2, 2, pele);
      g.p(6, cy - 1, "#1a2a33").p(9, cy - 1, "#1a2a33").p(5, cy - 2, "#c8f0ff");
      g.r(11, cy, 3, 1, sombra).p(13, cy - (f === 1 ? 1 : 0), "#a8d8e8");
      g.p(7, cy + 1, "#c8f0ff").p(8, cy + 2, "#c8f0ff");
      return g.contorno("#24343c");
    },
    piril: function (f) {
      const g = new Grade(16, 14);
      const asa = f === 1 ? "#ffe9a0" : "#ffd25a";
      const corpo = "#5c4020";
      g.elipse(5, 6, 3.5, 4.5, asa).elipse(11, 6, 3.5, 4.5, asa);
      g.elipse(5, 6, 2, 2.6, clr(asa, 0.35)).elipse(11, 6, 2, 2.6, clr(asa, 0.35));
      g.r(7, 5, 2, 6, corpo).p(7, 4, "#e8b88f").p(8, 4, "#e8b88f");
      g.p(6, 5, "#2a1a10").p(9, 5, "#2a1a10");
      g.p(8, 8, f === 1 ? "#fff6c8" : "#ffd25a").p(7, 9, "#ffd25a");
      g.p(3, 3, asa).p(12, 3, asa).p(4, 10, "#c9a14a").p(11, 10, "#c9a14a");
      return g.contorno("#3a2a10");
    },
    talco: function (f) {
      const g = new Grade(16, 12);
      const giz = "#e8e2d4";
      const sombra = "#b0a890";
      const dy = f === 1 ? 0 : 1;
      g.elipse(8, 7 + dy, 6, 3.2, giz).r(3, 6 + dy, 10, 3, giz).r(3, 8 + dy, 10, 1, sombra);
      g.r(2, 5 + dy, 2, 2, giz).r(12, 5 + dy, 2, 2, giz).r(1, 7 + dy, 2, 2, sombra).r(13, 7 + dy, 2, 2, sombra);
      g.p(6, 6 + dy, "#2a2433").p(9, 6 + dy, "#2a2433").p(5, 5 + dy, "#9fdcff");
      g.r(5, 9 + dy, 6, 1, "#c8b8a0").p(7, 9 + dy, "#7fd3ff").p(8, 9 + dy, "#7fd3ff");
      return g.contorno("#4a4030");
    },
    varzea: function (f) {
      const g = new Grade(16, 14);
      const pelo = "#c8b070";
      const sombra = "#8a7040";
      const dy = f === 1 ? 0 : 1;
      g.elipse(9, 9 + dy, 5.5, 3.2, pelo).elipse(5, 8 + dy, 3.2, 2.8, pelo);
      g.r(3, 3 + dy, 1, 5, pelo).r(5, 2 + dy, 1, 5, sombra).p(3, 2 + dy, "#e8d8a0").p(5, 1 + dy, "#e8d8a0");
      g.r(13, 8 + dy, 2, 1, sombra).p(14, 7 + dy, pelo);
      g.p(4, 7 + dy, "#2a1a10").p(3, 8 + dy, "#e05a5a");
      g.r(7, 11 + dy, 2, 1, sombra).r(10, 11 + dy, 2, 1, sombra);
      return g.contorno("#3a2a14");
    },
    mare: function (f) {
      const g = new Grade(16, 12);
      const casca = "#7a9aaa";
      const sombra = "#4a6a78";
      const dy = f === 1 ? 0 : 1;
      g.elipse(8, 7 + dy, 5.5, 3.5, casca).r(3, 6 + dy, 10, 3, casca).r(3, 8 + dy, 10, 1, sombra);
      g.r(1, 5 + dy, 3, 2, casca).r(12, 5 + dy, 3, 2, sombra);
      g.p(6, 6 + dy, "#1a2a33").p(9, 6 + dy, "#1a2a33").p(5, 5 + dy, "#c8f0ff");
      g.r(4, 10 + dy, 2, 1, sombra).r(10, 10 + dy, 2, 1, sombra);
      return g.contorno("#24343c");
    },
    eco: function (f) {
      const g = new Grade(16, 12);
      const corpo = "#6a6878";
      const cristal = f === 1 ? "#c8f0ff" : "#7fd3ff";
      const dy = f === 1 ? 0 : 1;
      g.elipse(8, 7 + dy, 6, 3.2, corpo).r(3, 6 + dy, 10, 3, corpo);
      g.r(5, 4 + dy, 2, 2, cristal).r(9, 4 + dy, 2, 2, cristal).p(7, 5 + dy, cristal);
      g.p(6, 7 + dy, "#1a1a22").p(9, 7 + dy, "#1a1a22");
      g.r(4, 10 + dy, 2, 1, esc(corpo, 0.2)).r(10, 10 + dy, 2, 1, esc(corpo, 0.2));
      return g.contorno("#2a2830");
    },
    // ----- evoluções (formas adultas / finais) -----
    brasalha: function (f) {
      const g = new Grade(20, 22);
      const dy = f === 1 ? 0 : 1;
      g.r(16, 11 + dy, 3, 4, "#f08a2d").p(18, 9 + dy, "#ffd25a").p(17, 10 + dy, "#c8361f");
      g.elipse(10, 13 + dy, 7, 6, "#c8361f").elipse(10, 14 + dy, 5, 4.2, "#f08a2d").elipse(10, 15 + dy, 2.8, 2.2, "#ffd25a");
      g.r(4, 6 + dy, 3, 5, "#c8361f").r(13, 6 + dy, 3, 5, "#c8361f");
      g.p(5, 5 + dy, "#f08a2d").p(14, 4 + dy, "#ffd25a").p(9, 5 + dy, "#c8361f").p(10, 4 + dy, "#ffd25a");
      g.p(7, 12 + dy, "#3a1208").p(12, 12 + dy, "#3a1208").p(6, 11 + dy, "#ffe9a8");
      g.r(6, 19 + dy, 3, 2, "#c8361f").r(12, 19 + dy, 3, 2, "#c8361f");
      return g.contorno("#3a120a");
    },
    fornax: function (f) {
      const g = new Grade(24, 26);
      const dy = f === 1 ? 0 : 1;
      g.r(19, 12 + dy, 4, 6, "#f08a2d").p(22, 10 + dy, "#ffd25a").r(20, 8 + dy, 2, 3, "#c8361f");
      g.elipse(12, 15 + dy, 9, 7.5, "#c8361f").elipse(12, 16 + dy, 6.5, 5.5, "#f08a2d").elipse(12, 17 + dy, 3.5, 3, "#ffd25a");
      g.r(3, 7 + dy, 4, 7, "#c8361f").r(17, 7 + dy, 4, 7, "#c8361f");
      g.p(4, 5 + dy, "#ffd25a").p(18, 4 + dy, "#f08a2d").p(11, 5 + dy, "#c8361f").p(12, 3 + dy, "#ffd25a").p(13, 5 + dy, "#f08a2d");
      g.p(8, 14 + dy, "#3a1208").p(15, 14 + dy, "#3a1208").p(7, 13 + dy, "#ffe9a8");
      g.r(6, 22 + dy, 4, 3, "#c8361f").r(14, 22 + dy, 4, 3, "#c8361f");
      g.p(10, 11 + dy, "#ffd25a").p(14, 10 + dy, "#f08a2d");
      return g.contorno("#2a0c08");
    },
    nevorix: function (f) {
      const g = new Grade(24, 20);
      const pelo = "#c9ced8";
      const sombra = "#8d93a0";
      const r = f === 1 ? 1 : 0;
      g.r(20, 8 - r, 3, 4, pelo).r(21, 5 - r, 3, 3, pelo).p(23, 4 - r, "#eef2f8");
      g.elipse(13, 11, 8, 4.5, pelo).elipse(6.5, 10.5, 4, 4.2, pelo);
      g.r(6, 14, 3, 4, pelo).r(10, 14, 3, 4, sombra).r(16, 14, 3, 4, pelo).r(19, 14, 3, 4, sombra);
      g.r(8, 14, 10, 1, sombra).r(8, 6, 10, 1, "#eef2f8");
      g.elipse(5, 6.5, 4.2, 3.6, pelo).r(0, 6, 4, 3, pelo).p(0, 6, "#2a2a33");
      g.r(3, 1, 3, 3, pelo).r(7, 1, 3, 3, sombra).p(3, 1, "#eef2f8");
      g.p(3, 5, "#7fd3ff").p(4, 9, "#7fd3ff");
      return g.contorno("#2a2d36");
    },
    umbrolobo: function (f) {
      const g = new Grade(28, 24);
      const pelo = "#a8b0c0";
      const sombra = "#6a7080";
      const r = f === 1 ? 1 : 0;
      g.r(23, 9 - r, 4, 5, pelo).r(24, 5 - r, 4, 4, pelo).p(27, 4 - r, "#eef2f8");
      g.elipse(15, 13, 10, 5.5, pelo).elipse(7, 12, 5, 5, pelo);
      g.r(6, 17, 4, 5, pelo).r(11, 17, 4, 5, sombra).r(18, 17, 4, 5, pelo).r(22, 17, 4, 5, sombra);
      g.r(8, 17, 14, 1, sombra).r(8, 7, 14, 2, "#dfe4ee");
      g.elipse(5.5, 7, 5, 4.5, pelo).r(0, 7, 5, 4, sombra).p(0, 7, "#1a1a22");
      g.r(3, 1, 3, 4, pelo).r(8, 1, 3, 4, sombra).p(3, 1, "#eef2f8");
      g.p(3, 6, "#7fd3ff").p(5, 11, "#9fdcff").p(12, 10, "#7a6a9a");
      return g.contorno("#1a1e28");
    },
    verdano: function (f) {
      const g = new Grade(20, 24);
      const tronco = "#6b4a2e";
      const folha = "#4f8f3a";
      const s = f === 1 ? 1 : 0;
      g.r(6, 11, 8, 10, tronco).r(6, 11, 1, 10, clr(tronco, 0.15)).r(13, 11, 1, 10, esc(tronco, 0.25));
      g.r(5, 21, 3, 2, tronco).r(9, 21, 3, 2, tronco).r(13, 21, 3, 2, tronco);
      g.p(5, 14, tronco).p(3, 13, tronco).p(15, 14, tronco).p(16, 12, folha);
      g.elipse(10 + s * 0.5, 6, 8, 6, folha).elipse(8 + s, 4, 3.5, 2.5, "#7cbf5a");
      g.p(11 + s, 2, "#e05a7a").p(7, 13, "#d8ffb8").p(12, 13, "#d8ffb8");
      return g.contorno("#1e2a16");
    },
    raizancio: function (f) {
      const g = new Grade(24, 28);
      const tronco = "#5a3a22";
      const folha = "#3f7a32";
      const s = f === 1 ? 1 : 0;
      g.r(7, 12, 10, 13, tronco).r(7, 12, 2, 13, clr(tronco, 0.12)).r(15, 12, 2, 13, esc(tronco, 0.3));
      g.r(5, 25, 4, 2, tronco).r(10, 25, 4, 2, tronco).r(15, 25, 4, 2, tronco);
      g.p(4, 16, tronco).p(2, 14, tronco).p(19, 16, tronco).p(21, 13, folha);
      g.elipse(12 + s * 0.4, 6.5, 10, 7, folha).elipse(9 + s, 4, 4, 3, "#6cb64f").elipse(15, 5, 3, 2.5, "#7cbf5a");
      g.p(14 + s, 2, "#e05a7a").p(8, 15, "#d8ffb8").p(14, 15, "#d8ffb8").p(11, 18, esc(tronco, 0.35));
      return g.contorno("#142016");
    },
    relentor: function (f) {
      const g = new Grade(20, 18);
      const pele = "#7aa8b8";
      const sombra = "#4f7382";
      const cy = f === 1 ? 10 : 11;
      g.elipse(10, cy + 1, 8.5, 4.2, pele).elipse(10, cy - 2, 5.5, 4.5, pele);
      g.r(3, cy + 3, 14, 1, sombra).r(5, cy - 5, 3, 3, pele).r(12, cy - 5, 3, 3, pele);
      g.p(7, cy - 1, "#1a2a33").p(12, cy - 1, "#1a2a33").p(6, cy - 3, "#c8f0ff");
      g.r(15, cy, 4, 2, sombra).p(18, cy - (f === 1 ? 1 : 0), "#a8d8e8");
      g.p(9, cy + 1, "#c8f0ff").p(10, cy + 2, "#c8f0ff");
      return g.contorno("#24343c");
    },
    marulhao: function (f) {
      const g = new Grade(24, 22);
      const pele = "#6a98a8";
      const sombra = "#3f5f6e";
      const cy = f === 1 ? 12 : 13;
      g.elipse(12, cy + 1, 10.5, 5.2, pele).elipse(12, cy - 3, 7, 5.5, pele);
      g.r(2, cy + 4, 20, 2, sombra).r(5, cy - 7, 4, 4, pele).r(15, cy - 7, 4, 4, pele);
      g.p(8, cy - 2, "#1a2a33").p(15, cy - 2, "#1a2a33").p(7, cy - 4, "#c8f0ff");
      g.r(18, cy - 1, 5, 3, sombra).p(22, cy - 2, "#a8d8e8");
      g.p(11, cy + 1, "#c8f0ff").p(12, cy + 2, "#a8e0f0").p(13, cy + 1, "#c8f0ff");
      return g.contorno("#1a2a30");
    },
    pirilao: function (f) {
      const g = new Grade(20, 18);
      const asa = f === 1 ? "#ffe9a0" : "#ffd25a";
      const corpo = "#5c4020";
      g.elipse(5, 8, 5, 6, asa).elipse(15, 8, 5, 6, asa);
      g.elipse(5, 8, 3, 3.5, clr(asa, 0.35)).elipse(15, 8, 3, 3.5, clr(asa, 0.35));
      g.r(8, 6, 4, 9, corpo).p(9, 4, "#e8b88f").p(10, 4, "#e8b88f");
      g.p(8, 6, "#2a1a10").p(12, 6, "#2a1a10");
      g.p(10, 10, f === 1 ? "#fff6c8" : "#ffd25a").p(9, 11, "#ffd25a");
      g.p(2, 3, asa).p(17, 3, asa).p(4, 13, "#c9a14a").p(15, 13, "#c9a14a");
      return g.contorno("#3a2a10");
    },
    aurelume: function (f) {
      const g = new Grade(24, 22);
      const asa = f === 1 ? "#fff0b0" : "#ffd25a";
      const corpo = "#4a3018";
      g.elipse(5, 10, 6.5, 8, asa).elipse(19, 10, 6.5, 8, asa);
      g.elipse(5, 10, 4, 5, clr(asa, 0.4)).elipse(19, 10, 4, 5, clr(asa, 0.4));
      g.r(10, 7, 4, 12, corpo).p(11, 4, "#e8b88f").p(12, 4, "#e8b88f");
      g.p(10, 7, "#2a1a10").p(14, 7, "#2a1a10");
      g.p(12, 12, "#fff6c8").p(11, 13, "#ffd25a").p(13, 13, "#ffe9a0");
      g.p(1, 4, asa).p(22, 4, asa).p(3, 16, "#e7c98a").p(20, 16, "#e7c98a");
      return g.contorno("#2a1a08");
    },
    talcario: function (f) {
      const g = new Grade(20, 16);
      const giz = "#e8e2d4";
      const sombra = "#b0a890";
      const dy = f === 1 ? 0 : 1;
      g.elipse(10, 9 + dy, 8, 4.2, giz).r(3, 7 + dy, 14, 4, giz).r(3, 10 + dy, 14, 1, sombra);
      g.r(1, 6 + dy, 3, 3, giz).r(16, 6 + dy, 3, 3, giz).r(0, 9 + dy, 3, 3, sombra).r(17, 9 + dy, 3, 3, sombra);
      g.p(7, 8 + dy, "#2a2433").p(12, 8 + dy, "#2a2433").p(6, 7 + dy, "#9fdcff");
      g.r(6, 12 + dy, 8, 1, "#c8b8a0").p(9, 12 + dy, "#7fd3ff").p(10, 12 + dy, "#7fd3ff");
      return g.contorno("#4a4030");
    },
    runagiz: function (f) {
      const g = new Grade(24, 18);
      const giz = "#efe8d8";
      const sombra = "#a09070";
      const dy = f === 1 ? 0 : 1;
      g.elipse(12, 10 + dy, 10, 5, giz).r(3, 8 + dy, 18, 5, giz).r(3, 12 + dy, 18, 1, sombra);
      g.r(1, 6 + dy, 4, 4, giz).r(19, 6 + dy, 4, 4, giz).r(0, 10 + dy, 3, 3, sombra).r(21, 10 + dy, 3, 3, sombra);
      g.p(8, 9 + dy, "#2a2433").p(15, 9 + dy, "#2a2433").p(7, 8 + dy, "#9fdcff");
      g.r(7, 14 + dy, 10, 2, "#c8b8a0").p(10, 14 + dy, "#7fd3ff").p(12, 14 + dy, "#7fd3ff").p(11, 15 + dy, "#c8f0ff");
      return g.contorno("#3a3428");
    },
    vendavia: function (f) {
      const g = new Grade(20, 18);
      const pelo = "#c8b070";
      const sombra = "#8a7040";
      const dy = f === 1 ? 0 : 1;
      g.elipse(11, 11 + dy, 7, 4, pelo).elipse(6, 10 + dy, 4, 3.5, pelo);
      g.r(3, 2 + dy, 2, 7, pelo).r(6, 1 + dy, 2, 7, sombra).p(3, 1 + dy, "#e8d8a0").p(6, 0 + dy, "#e8d8a0");
      g.r(16, 10 + dy, 3, 1, sombra).p(18, 9 + dy, pelo);
      g.p(5, 9 + dy, "#2a1a10").p(4, 10 + dy, "#e05a5a");
      g.r(8, 14 + dy, 3, 2, sombra).r(13, 14 + dy, 3, 2, sombra);
      return g.contorno("#3a2a14");
    },
    galope: function (f) {
      const g = new Grade(24, 22);
      const pelo = "#d0b878";
      const sombra = "#7a6030";
      const dy = f === 1 ? 0 : 1;
      g.elipse(13, 13 + dy, 9, 5, pelo).elipse(6.5, 12 + dy, 5, 4.5, pelo);
      g.r(3, 1 + dy, 2, 9, pelo).r(7, 0 + dy, 2, 9, sombra).p(3, 0 + dy, "#e8d8a0").p(7, 0 + dy, "#f0e0b0");
      g.r(19, 12 + dy, 4, 2, sombra).p(22, 11 + dy, pelo);
      g.p(5, 10 + dy, "#2a1a10").p(4, 11 + dy, "#e05a5a");
      g.r(9, 17 + dy, 4, 3, sombra).r(15, 17 + dy, 4, 3, sombra);
      g.p(12, 8 + dy, "#e8d8a0");
      return g.contorno("#2a1e10");
    },
    marulho: function (f) {
      const g = new Grade(20, 16);
      const casca = "#7a9aaa";
      const sombra = "#4a6a78";
      const dy = f === 1 ? 0 : 1;
      g.elipse(10, 9 + dy, 7.5, 4.5, casca).r(3, 7 + dy, 14, 4, casca).r(3, 10 + dy, 14, 1, sombra);
      g.r(0, 6 + dy, 4, 3, casca).r(16, 6 + dy, 4, 3, sombra);
      g.p(7, 8 + dy, "#1a2a33").p(12, 8 + dy, "#1a2a33").p(6, 7 + dy, "#c8f0ff");
      g.r(5, 13 + dy, 3, 2, sombra).r(12, 13 + dy, 3, 2, sombra);
      return g.contorno("#24343c");
    },
    carapaca: function (f) {
      const g = new Grade(24, 18);
      const casca = "#6a8a9a";
      const sombra = "#3a5564";
      const dy = f === 1 ? 0 : 1;
      g.elipse(12, 10 + dy, 9.5, 5.5, casca).r(3, 8 + dy, 18, 5, casca).r(3, 12 + dy, 18, 1, sombra);
      g.r(0, 6 + dy, 5, 4, casca).r(19, 6 + dy, 5, 4, sombra);
      g.p(8, 9 + dy, "#1a2a33").p(15, 9 + dy, "#1a2a33").p(7, 8 + dy, "#c8f0ff");
      g.r(6, 14 + dy, 4, 2, sombra).r(14, 14 + dy, 4, 2, sombra);
      g.p(12, 7 + dy, "#a8c8d8");
      return g.contorno("#1a2830");
    },
    ressono: function (f) {
      const g = new Grade(20, 16);
      const corpo = "#6a6878";
      const cristal = f === 1 ? "#c8f0ff" : "#7fd3ff";
      const dy = f === 1 ? 0 : 1;
      g.elipse(10, 9 + dy, 8, 4.2, corpo).r(3, 7 + dy, 14, 4, corpo);
      g.r(5, 4 + dy, 3, 3, cristal).r(12, 4 + dy, 3, 3, cristal).p(9, 5 + dy, cristal);
      g.p(7, 9 + dy, "#1a1a22").p(12, 9 + dy, "#1a1a22");
      g.r(5, 13 + dy, 3, 2, esc(corpo, 0.2)).r(12, 13 + dy, 3, 2, esc(corpo, 0.2));
      return g.contorno("#2a2830");
    },
    cristaleco: function (f) {
      const g = new Grade(24, 18);
      const corpo = "#5a5868";
      const cristal = f === 1 ? "#e0f8ff" : "#7fd3ff";
      const dy = f === 1 ? 0 : 1;
      g.elipse(12, 10 + dy, 10, 5, corpo).r(3, 8 + dy, 18, 5, corpo);
      g.r(5, 3 + dy, 4, 4, cristal).r(15, 3 + dy, 4, 4, cristal).p(11, 4 + dy, cristal).p(12, 5 + dy, "#c8f0ff");
      g.p(8, 10 + dy, "#1a1a22").p(15, 10 + dy, "#1a1a22");
      g.r(6, 14 + dy, 4, 2, esc(corpo, 0.25)).r(14, 14 + dy, 4, 2, esc(corpo, 0.25));
      return g.contorno("#1a1820");
    },
    cao: function (f) {
      const g = new Grade(16, 14);
      const pelo = "#b0a898";
      const sombra = "#7a7068";
      const dy = f === 1 ? 0 : 1;
      g.elipse(9, 9 + dy, 5.5, 3, pelo).elipse(5, 8 + dy, 3, 2.8, pelo);
      g.r(13, 8 + dy, 2, 1, sombra).p(14, 7 + dy, pelo);
      g.r(3, 5 + dy, 2, 2, pelo).p(3, 4 + dy, "#e8e2d4");
      g.p(4, 7 + dy, "#2a1a14").p(3, 8 + dy, "#c4512c");
      g.r(7, 11 + dy, 2, 1, sombra).r(10, 11 + dy, 2, 1, sombra);
      return g.contorno("#3a342c");
    },
    caranguejo: function (f) {
      const g = new Grade(16, 12);
      const casca = "#c07050";
      const sombra = "#8a4830";
      const dy = f === 1 ? 0 : 1;
      g.elipse(8, 7 + dy, 5, 3.2, casca).r(4, 6 + dy, 8, 3, casca);
      g.r(1, 5 + dy, 3, 2, casca).r(12, 5 + dy, 3, 2, sombra);
      g.p(6, 6 + dy, "#1a1010").p(9, 6 + dy, "#1a1010");
      g.r(5, 10 + dy, 2, 1, sombra).r(9, 10 + dy, 2, 1, sombra);
      return g.contorno("#3a2018");
    },
    morcego: function (f) {
      const g = new Grade(16, 12);
      const corpo = "#3a3040";
      const asa = f === 1 ? "#5a4860" : "#4a3850";
      g.elipse(8, 7, 2.5, 2.5, corpo).r(7, 5, 2, 2, corpo);
      g.elipse(4, 7, 3.5, 2.5, asa).elipse(12, 7, 3.5, 2.5, asa);
      g.p(7, 6, "#e05a7a").p(9, 6, "#e05a7a");
      g.p(6, 4, corpo).p(9, 4, corpo);
      return g.contorno("#1a1020");
    },
    eco_pedra: function (f) {
      const g = new Grade(18, 22);
      const pedra = "#6a6878";
      const sombra = "#4a4858";
      const runa = f === 1 ? "#c8f0ff" : "#7fd3ff";
      g.r(5, 2, 8, 6, pedra).r(5, 2, 8, 1, clr(pedra, 0.3)).r(12, 3, 1, 5, sombra);
      g.p(7, 5, runa).p(10, 5, runa);
      g.r(3, 8, 12, 10, pedra).r(3, 8, 12, 1, clr(pedra, 0.3)).r(13, 9, 2, 9, sombra);
      g.r(8, 10, 2, 5, runa).p(7, 12, runa).p(10, 13, runa);
      g.r(4, 18, 4, 3, pedra).r(10, 18, 4, 3, sombra);
      return g.contorno("#222028");
    },
    lodo: function (f) {
      const g = new Grade(16, 15);
      const c = "#4c8a4f";
      const cy = f === 1 ? 10 : 9;
      g.elipse(8, cy, f === 1 ? 7 : 6, f === 1 ? 3.8 : 4.6, c).elipse(8, cy - 3, 3, 2.4, c);
      g.r(3, cy + 2, 10, 1, esc(c, 0.2));
      g.p(4, cy - 3, "#2a5230").p(8, cy - 6, "#2a5230").p(12, cy - 3, "#2a5230");
      g.p(5, cy - 2, "#a8e095").p(6, cy - 3, "#a8e095");
      g.r(5, cy - 1, 2, 2, "#f4f4e4").p(6, cy, "#1a1a1a").r(9, cy - 1, 2, 2, "#f4f4e4").p(10, cy, "#1a1a1a");
      return g.contorno("#1a3320");
    },
    corvo: function (f) {
      const g = new Grade(16, 14);
      const c = "#2b3038";
      g.r(13, 7, 3, 2, c).p(15, 6, c);
      g.elipse(8.5, 8, 5, 3.2, c).elipse(4.5, 5.5, 2.6, 2.4, c);
      g.r(0, 5, 2, 1, "#c4512c").p(1, 6, "#a03a20").p(3, 5, "#e6c98a");
      if (f === 1) g.r(8, 2, 4, 4, "#3d4552").r(9, 1, 3, 1, "#566070");
      else g.elipse(10, 7.5, 3.6, 2, "#3d4552").r(8, 6, 5, 1, "#566070");
      g.p(7, 11, "#c4512c").p(10, 11, "#c4512c").p(6, 12, "#c4512c").p(9, 12, "#c4512c");
      return g.contorno("#0e1014");
    },
    rato: function (f) {
      const g = new Grade(16, 12);
      const pelo = "#c9c2b4";
      const sombra = "#8a8378";
      const dy = f === 1 ? 0 : 1;
      g.elipse(8, 7 + dy, 6, 3, pelo).elipse(4.5, 6 + dy, 3, 2.6, pelo);
      g.r(12, 6 + dy, 3, 1, sombra).p(14, 5 + dy, pelo).p(15, 6 + dy, sombra);
      g.r(1, 5 + dy, 2, 2, pelo).p(1, 4 + dy, "#e8e2d4");
      g.p(3, 5 + dy, "#2a2433").p(2, 6 + dy, "#c4512c");
      g.r(6, 9 + dy, 2, 1, sombra).r(9, 9 + dy, 2, 1, sombra);
      return g.contorno("#3a342c");
    },
    aranha: function (f) {
      const g = new Grade(16, 14);
      const corpo = "#3a2a40";
      const pata = "#5a4860";
      g.elipse(8, 8, 3.5, 3, corpo).elipse(8, 5.5, 2.4, 2.2, corpo);
      g.p(7, 5, "#e05a7a").p(9, 5, "#e05a7a");
      const o = f === 1 ? 1 : 0;
      g.p(2, 6 + o, pata).p(3, 7, pata).p(4, 8, pata).p(12, 6 + o, pata).p(13, 7, pata).p(14, 8, pata);
      g.p(3, 10 - o, pata).p(4, 11, pata).p(12, 10 - o, pata).p(13, 11, pata);
      g.p(1, 5, "#c9b8d8").p(14, 5, "#c9b8d8");
      return g.contorno("#1a1020");
    },
    sentinela: function (f) {
      const g = new Grade(18, 22);
      const pedra = "#7d8a96";
      const sombra = "#5d6873";
      const runa = f === 1 ? "#c8f0ff" : "#7fd3ff";
      g.r(6, 1, 6, 6, pedra).r(6, 1, 6, 1, clr(pedra, 0.3)).r(11, 2, 1, 5, sombra);
      g.p(7, 4, "#ffcf6a").p(10, 4, "#ffcf6a");
      g.r(3, 7, 12, 9, pedra).r(3, 7, 12, 1, clr(pedra, 0.3)).r(13, 8, 2, 8, sombra);
      g.r(8, 9, 2, 4, runa).p(7, 10, runa).p(10, 11, runa);
      g.r(0, 7, 3, 8, pedra).r(15, 7, 3, 8, sombra).r(0, 14, 3, 3, sombra).r(15, 14, 3, 3, esc(sombra, 0.2));
      g.r(4, 16, 4, 4, pedra).r(10, 16, 4, 4, sombra).r(4, 19, 4, 1, sombra).r(10, 19, 4, 1, esc(sombra, 0.2));
      g.p(4, 8, "#5f7a52").p(5, 8, "#5f7a52").p(12, 15, "#5f7a52").p(6, 1, "#5f7a52");
      g.p(6, 12, sombra).p(5, 13, sombra);
      return g.contorno("#22282e");
    },
    estilhaco: function (f) {
      const g = new Grade(14, 18);
      for (let y = 1; y <= 15; y++) {
        const meia = y <= 6 ? Math.ceil(y * 0.8) : Math.max(1, Math.round((16 - y) * 0.55));
        g.r(7 - meia, y, meia, 1, "#e2dcf2").r(7, y, meia, 1, "#9a8fc0");
      }
      for (let y = 4; y <= 12; y++) g.p(7, y, "#5c4d73");
      if (f === 1) g.p(1, 9, "#d9d4ea").p(12, 4, "#d9d4ea");
      else g.p(1, 5, "#d9d4ea").p(12, 10, "#d9d4ea");
      return g.contorno("#2a2040");
    },
    guardiao: function (f) {
      const g = new Grade(22, 26);
      const manto = "#2a2433";
      const armadura = "#4a4458";
      g.r(19, 4, 1, 15, "#c9ccd1").p(19, 3, "#e8ecf0").r(18, 19, 3, 1, "#e7c98a").r(19, 20, 1, 3, "#6b4423");
      g.r(5, 11, 12, 12, manto).r(4, 18, 14, 5, manto).r(6, 12, 1, 11, "#3d3449");
      g.elipse(11, 7, 5, 5, manto).r(8, 5, 6, 5, "#0e0b12");
      const olho = f === 1 ? "#ffd25a" : "#ff7a3a";
      g.p(9, 7, olho).p(12, 7, olho);
      g.r(3, 10, 5, 3, armadura).r(14, 10, 5, 3, armadura).r(3, 10, 5, 1, clr(armadura, 0.3)).r(14, 10, 5, 1, clr(armadura, 0.3));
      g.r(10, 13, 2, 3, "#cfc6bf");
      for (let x = 4; x < 18; x += 2) g.p(x + (f === 1 ? 1 : 0), 22, "#e07a3d");
      return g.contorno("#09070c");
    },
    banca: function () {
      const g = new Grade(20, 22);
      g.r(2, 7, 1, 13, "#5c3a28").r(17, 7, 1, 13, "#5c3a28");
      g.r(8, 9, 4, 4, "#e8b88f").r(8, 8, 4, 2, "#3a2a1a").p(9, 11, "#2a1a14").p(10, 11, "#2a1a14");
      g.r(7, 13, 6, 2, "#8a5a2b");
      g.r(1, 14, 18, 6, "#7a4f2e").r(1, 14, 18, 1, "#a87444").r(1, 17, 18, 1, "#5c3a28");
      g.r(3, 12, 2, 2, "#e05a5a").p(3, 11, "#e7c98a").r(6, 12, 2, 2, "#5aa0e0").p(6, 11, "#e7c98a");
      g.r(13, 12, 2, 2, "#d23f2f").r(15, 12, 2, 2, "#8fd0aa");
      g.r(1, 2, 18, 1, "#7a2a22");
      for (let x = 0; x < 20; x++) {
        const cor = (x >> 1) & 1 ? "#f0e2c0" : "#b8322d";
        g.r(x, 3, 1, 5, cor);
        if (x % 2 === 0) g.p(x, 8, cor);
      }
      return g.contorno(CONTORNO);
    },
    fogueira: function (f) {
      const g = new Grade(16, 17);
      g.r(2, 14, 2, 2, "#7a7a72").r(12, 14, 2, 2, "#7a7a72").r(5, 15, 2, 1, "#8a8a80").r(9, 15, 2, 1, "#8a8a80");
      g.r(3, 12, 10, 2, "#6b4423").r(3, 12, 10, 1, "#8a5a30").r(6, 11, 4, 1, "#5c3a20");
      const dx = f === 1 ? 0.4 : (f === 2 ? -0.4 : 0);
      g.elipse(8 + dx, 9, 3, 3.2, "#e0482d").elipse(8 + dx, 10, 2, 2, "#f08a2d").r(7, 10, 2, 2, "#ffd25a");
      if (f === 0) g.p(7, 5, "#e0482d").p(9, 4, "#f08a2d");
      else if (f === 1) g.p(8, 4, "#e0482d").p(6, 6, "#f08a2d");
      else g.p(9, 5, "#e0482d").p(10, 6, "#f08a2d").p(7, 4, "#f08a2d");
      return g.contorno("#2a140c");
    },
    bau: function () {
      const g = new Grade(16, 14);
      g.r(2, 4, 12, 9, "#8a5a2b").r(3, 2, 10, 2, "#a06a34").r(2, 4, 12, 2, "#a06a34").r(2, 6, 12, 1, "#5c3a1c");
      g.r(12, 7, 2, 6, esc("#8a5a2b", 0.2));
      g.r(4, 2, 1, 11, "#e7c98a").r(11, 2, 1, 11, "#e7c98a").r(7, 6, 2, 3, "#e7c98a").p(7, 7, "#5c3a1c");
      return g.contorno(CONTORNO);
    },
    placa: function (f) {
      const g = new Grade(16, 20);
      const runa = f === 1 ? "#e6f8ff" : "#9fdcff";
      g.r(2, 16, 12, 3, "#5d6873").r(2, 16, 12, 1, "#7d8a96");
      g.r(4, 2, 8, 1, "#7d8a96").r(3, 3, 10, 13, "#7d8a96").r(3, 3, 1, 13, "#9aa6b0").r(12, 3, 1, 13, "#5d6873");
      for (let y = 5; y < 14; y += 2) g.r(5, y, (y * 7) % 5 + 2, 1, runa).r(9, y, (y * 3) % 3 + 1, 1, runa);
      g.p(4, 14, "#5f7a52").p(5, 15, "#5f7a52").p(11, 4, "#5f7a52");
      return g.contorno(CONTORNO);
    },
    santuario: function (f) { return estela(f, "#e7c98a", true); },
    poco: function (f) { return estela(f, "#7fd3ff", false); },
    selo: function (f) {
      const g = new Grade(18, 16);
      g.r(1, 8, 16, 6, "#7a848e");
      for (let x = 1; x < 17; x += 4) g.r(x, 8, 1, 6, "#5d6873");
      g.r(1, 11, 16, 1, "#5d6873");
      g.elipse(9, 8, 8, 3.5, "#9aa4ac").elipse(9, 7.6, 5.5, 2, "#1e3a2e").elipse(9, 7.6, 3.5, 1.2, f === 1 ? "#c8ffd8" : "#8fd0aa");
      return g.contorno(CONTORNO);
    },
  };

  function estela(f, cor, gema) {
    const g = new Grade(16, 24);
    g.r(2, 19, 12, 3, "#6e7880").r(2, 19, 12, 1, "#9aa4ac");
    g.r(5, 7, 6, 12, "#8e98a4").r(6, 6, 4, 1, "#8e98a4").r(5, 7, 1, 12, "#b0b9c2").r(10, 7, 1, 12, "#6e7880");
    g.r(7, 10, 2, 1, cor).p(8, 11, cor).r(7, 12, 2, 1, cor).p(7, 14, cor).p(8, 15, cor);
    g.p(5, 17, "#5f7a52").p(6, 18, "#5f7a52").p(10, 16, "#5f7a52");
    if (gema) {
      const gy = f === 1 ? 0 : 1;
      g.p(8, gy, cor).r(7, gy + 1, 3, 1, cor).p(8, gy + 2, clr(cor, 0.4)).p(8, gy + 3, cor);
    } else {
      g.r(4, 5, 8, 2, "#8e98a4").r(5, 5, 6, 1, f === 1 ? "#c8f0ff" : cor);
    }
    return g.contorno(CONTORNO);
  }

  const ALIAS = {
    andarilho: "heroi", lira: "sira", cinabre: "brasca", uivo: "nevulho", raiz: "verdo",
    estilhacos: "estilhaco",
  };
  // criaturas desenhadas olhando para a esquerda
  const OLHA_ESQUERDA = {
    nevulho: true, nevorix: true, umbrolobo: true,
    corvo: true, brasca: true, brasalha: true, fornax: true,
    relento: true, relentor: true, marulhao: true,
    talco: true, talcario: true, runagiz: true,
    rato: true, aranha: true,
    varzea: true, vendavia: true, galope: true,
    cao: true, morcego: true,
  };

  // herói: aparência escolhida + equipamento vestido
  function cfgHeroi(aparencia, equip) {
    const ap = V.normalizarAparencia ? V.normalizarAparencia(aparencia) : HUMANOS.heroi;
    const eq = equip || {};
    const c = { pele: ap.pele, cabelo: ap.cabelo, estilo: ap.estilo, olhos: ap.olhos, roupa: ap.roupa, calca: ap.calca, cinto: "#c9a14a" };
    if (eq.armadura === "cota") {
      c.cota = true;
      c.tabardo = ap.roupa;
      c.roupa = "#9aa0a8";
      c.capa = ap.capa;
    } else if (eq.armadura) {
      c.capa = ap.capa;
      c.gola = ap.capa;
    }
    if (eq.arma === "espada_selo") {
      c.arma = "espada";
      c.lamina = "#eef4ff";
      c.guarda = "#e7c98a";
      c.joia = "#7fd3ff";
    } else if (eq.arma) {
      c.arma = "espada";
      c.lamina = "#b8bec6";
      c.guarda = "#8a6a2a";
    }
    if (eq.amuleto) c.pingente = "#e0a030";
    return c;
  }

  let heroiCfg = null;
  let heroiAss = "padrao";

  function definirHeroi(estado) {
    if (!estado) return;
    const ass = JSON.stringify([estado.aparencia || null, estado.equip || null]);
    if (ass === heroiAss) return;
    heroiAss = ass;
    heroiCfg = cfgHeroi(estado.aparencia, estado.equip);
  }

  function heroiAvulso(aparencia, equip, dir, frame) {
    const chave = "avulso|" + JSON.stringify([aparencia, equip]) + "|" + dir + "|" + frame;
    if (!cache[chave]) cache[chave] = humano(cfgHeroi(aparencia, equip), dir, frame).canvas();
    return cache[chave];
  }

  const cache = {};
  function ator(id, dir, frame) {
    id = ALIAS[id] || id;
    dir = dir || "baixo";
    frame = frame || 0;
    const chave = id + "|" + dir + "|" + frame + (id === "heroi" ? "|" + heroiAss : "");
    if (cache[chave]) return cache[chave];
    let g = null;
    if (id === "heroi" && heroiCfg) g = humano(heroiCfg, dir, frame);
    else if (HUMANOS[id]) g = humano(HUMANOS[id], dir, frame);
    else if (CRIATURAS[id]) {
      g = CRIATURAS[id](frame % 3);
      if (dir === "direita" && OLHA_ESQUERDA[id]) g.espelhar();
    }
    if (!g) return null;
    cache[chave] = g.canvas();
    return cache[chave];
  }

  function existe(id) {
    id = ALIAS[id] || id;
    return !!(HUMANOS[id] || CRIATURAS[id]);
  }

  function ehHumano(id) {
    return !!HUMANOS[ALIAS[id] || id];
  }

  function quadros(id) {
    id = ALIAS[id] || id;
    if (HUMANOS[id]) return 1;
    if (id === "fogueira") return 3;
    if (id === "banca" || id === "bau") return 1;
    return 2;
  }

  // ---------- paletas de bioma ----------

  const PALETA = {
    vila: {
      fundo: "#2a3b22", grama: "#5f9e4a", grama2: "#6fb055", grama3: "#4d8a3d",
      caminho: "#c9a66b", caminhoLuz: "#dcc08a", caminhoEsc: "#9a7a4c", rejunte: "#a88a5c",
      erva: "#3f7a32", ervaLuz: "#7cc25a", ervaEsc: "#2a5a24",
      agua: "#3f7fbf", aguaLuz: "#8cc8f0", aguaEsc: "#2d5f99",
      folha: "#3f8a3a", folhaLuz: "#6cb64f", folhaEsc: "#2a5e2c", tronco: "#6b4423",
      telhado: "#a8452f", parede: "#e8d6b0", madeira: "#6b4423",
      pedraTopo: "#9aa0a0", pedraFrente: "#6e7478",
    },
    bosque: {
      fundo: "#14241c", grama: "#3d6b45", grama2: "#467a4f", grama3: "#30573a",
      caminho: "#7a6548", caminhoLuz: "#8e7a58", caminhoEsc: "#5f4e38", rejunte: "#6a573e",
      erva: "#2a5434", ervaLuz: "#5a9a6a", ervaEsc: "#1b3a24",
      agua: "#3a7a9a", aguaLuz: "#a8e8ff", aguaEsc: "#28566e",
      folha: "#2f5e4a", folhaLuz: "#4f8a68", folhaEsc: "#1d3d31", tronco: "#4a3322",
      pedraTopo: "#8a9488", pedraFrente: "#5f6a60",
    },
    ruina: {
      fundo: "#2a2c2a", grama: "#8b8a78", grama2: "#97957f", grama3: "#77766a",
      caminho: "#a39f8e", caminhoLuz: "#b8b4a2", caminhoEsc: "#86826f", rejunte: "#7d7a6b",
      erva: "#6b6a3e", ervaLuz: "#a6a35a", ervaEsc: "#4a4a2c",
      agua: "#3f6f8f", aguaLuz: "#8cc8f0", aguaEsc: "#2d5070",
      folha: "#5f7a52", folhaLuz: "#7f9a6a", folhaEsc: "#3f5a3a", tronco: "#5a4632",
      pedraTopo: "#a4a69c", pedraFrente: "#6e7270", musgo: "#5f7a52",
    },
    castelo: {
      fundo: "#120e18", grama: "#3f3650", grama2: "#4d4361", grama3: "#2a2336",
      caminho: "#4a3f5c", caminhoLuz: "#5a4f6e", caminhoEsc: "#352c44", rejunte: "#2a2336",
      erva: "#2a2433", ervaLuz: "#4a4058", ervaEsc: "#1a1622",
      agua: "#2a2a4a", aguaLuz: "#6a6aa0", aguaEsc: "#1a1a33",
      tapete: "#8d2f2f", tapeteLuz: "#a63c3c", ouro: "#e7c98a",
      pedraTopo: "#4a4058", pedraFrente: "#2f2838",
    },
    campo: {
      fundo: "#2a3a18", grama: "#7a9e4a", grama2: "#8ab055", grama3: "#5f7a3a",
      caminho: "#c9a66b", caminhoLuz: "#dcc08a", caminhoEsc: "#9a7a4c", rejunte: "#a88a5c",
      erva: "#5a7a32", ervaLuz: "#9cc25a", ervaEsc: "#3a5a24",
      agua: "#4a8fbf", aguaLuz: "#8cc8f0", aguaEsc: "#2d5f99",
      folha: "#6a8a3a", folhaLuz: "#8cb64f", folhaEsc: "#3a5e2c", tronco: "#6b4423",
      pedraTopo: "#9aa090", pedraFrente: "#6e7468",
    },
    costa: {
      fundo: "#1a2a2e", grama: "#6a8a6a", grama2: "#7a9a7a", grama3: "#4a6a5a",
      caminho: "#c8b890", caminhoLuz: "#e0d0a8", caminhoEsc: "#9a8a68", rejunte: "#a89878",
      erva: "#4a7a5a", ervaLuz: "#7aba8a", ervaEsc: "#2a5a3a",
      agua: "#2a6a9a", aguaLuz: "#7ab8e0", aguaEsc: "#1a4a70",
      folha: "#4a7a5a", folhaLuz: "#6a9a6a", folhaEsc: "#2a5a3a", tronco: "#5a4632",
      pedraTopo: "#a0a8a8", pedraFrente: "#687078",
    },
    mina: {
      fundo: "#1a181c", grama: "#5a5850", grama2: "#6a6860", grama3: "#4a4840",
      caminho: "#6a6860", caminhoLuz: "#8a8880", caminhoEsc: "#4a4840", rejunte: "#3a3830",
      erva: "#4a5a3a", ervaLuz: "#6a7a4a", ervaEsc: "#2a3a2a",
      agua: "#3a5a6a", aguaLuz: "#6a9aaa", aguaEsc: "#2a3a4a",
      folha: "#4a5a3a", folhaLuz: "#5a6a4a", folhaEsc: "#2a3a2a", tronco: "#4a3a2a",
      pedraTopo: "#8a8880", pedraFrente: "#4a4848", musgo: "#4a5a3a",
    },
  };

  const SOLIDOS = { T: 1, H: 1, S: 1, D: 1, "#": 1, P: 1, o: 1, W: 1, L: 1, "~": 1 };
  const ALTOS = { T: 1, H: 1, S: 1, D: 1, "#": 1, P: 1, o: 1, W: 1, L: 1 };
  const PREDIO = { H: 1, S: 1, D: 1 };

  function tile(zona, x, y) {
    const linha = zona.tiles[y];
    if (!linha) return null;
    const t = linha[x];
    return t == null ? null : t;
  }

  // ---------- chão ----------

  function pintarGrama(ctx, pal, x, y, px, py, bioma) {
    if (bioma === "castelo") {
      ctx.fillStyle = pal.grama;
      ctx.fillRect(px, py, T, T);
      ctx.fillStyle = pal.grama3;
      ctx.fillRect(px, py, T, 1);
      ctx.fillRect(px, py + 8, T, 1);
      ctx.fillRect(px + 0, py, 1, 8);
      ctx.fillRect(px + 8, py, 1, 8);
      ctx.fillRect(px + 4, py + 8, 1, 8);
      ctx.fillRect(px + 12, py + 8, 1, 8);
      ctx.fillStyle = pal.grama2;
      ctx.fillRect(px + 1, py + 1, 2, 1);
      ctx.fillRect(px + 9, py + 1, 2, 1);
      ctx.fillRect(px + 5, py + 9, 2, 1);
      ctx.fillRect(px + 13, py + 9, 2, 1);
      if (ruido(x, y, 7) < 0.15) {
        ctx.fillStyle = pal.grama3;
        ctx.fillRect(px + 3, py + 3, 3, 1);
        ctx.fillRect(px + 5, py + 4, 1, 2);
      }
      return;
    }
    ctx.fillStyle = pal.grama;
    ctx.fillRect(px, py, T, T);
    for (let i = 0; i < 10; i++) {
      const rx = Math.floor(ruido(x, y, i) * 16);
      const ry = Math.floor(ruido(x, y, i + 30) * 16);
      ctx.fillStyle = i % 3 === 0 ? pal.grama2 : pal.grama3;
      ctx.fillRect(px + rx, py + ry, 1, 1);
    }
    if (ruido(x, y, 99) < 0.4) {
      const tx = px + 2 + Math.floor(ruido(x, y, 100) * 10);
      const ty = py + 3 + Math.floor(ruido(x, y, 101) * 9);
      ctx.fillStyle = pal.grama3;
      ctx.fillRect(tx, ty + 1, 1, 1);
      ctx.fillRect(tx + 2, ty + 1, 1, 1);
      ctx.fillRect(tx + 1, ty + 2, 1, 1);
      ctx.fillStyle = pal.grama2;
      ctx.fillRect(tx, ty, 1, 1);
      ctx.fillRect(tx + 2, ty, 1, 1);
    }
    if (bioma === "ruina" && ruido(x, y, 55) < 0.25) {
      ctx.fillStyle = pal.musgo;
      ctx.fillRect(px + 4 + Math.floor(ruido(x, y, 56) * 8), py + 4 + Math.floor(ruido(x, y, 57) * 8), 3, 2);
    }
  }

  function ehGramado(t) { return t === "." || t === "\"" || t === "f" || t === "T" || t === "o"; }

  function pintarCaminho(ctx, pal, zona, x, y, px, py, bioma) {
    ctx.fillStyle = pal.rejunte;
    ctx.fillRect(px, py, T, T);
    if (bioma === "bosque") {
      ctx.fillStyle = pal.caminho;
      ctx.fillRect(px, py, T, T);
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 ? pal.caminhoLuz : pal.caminhoEsc;
        ctx.fillRect(px + Math.floor(ruido(x, y, i) * 15), py + Math.floor(ruido(x, y, i + 9) * 15), i % 3 ? 1 : 2, 1);
      }
    } else {
      for (let cy = 0; cy < 2; cy++) {
        for (let cx = 0; cx < 2; cx++) {
          const ox = px + cx * 8 + (cy ? 2 : 0) - (cy && cx ? 0 : 0);
          const oy = py + cy * 8;
          const w = 6 + (ruido(x * 2 + cx, y * 2 + cy, 3) < 0.5 ? 0 : -1);
          ctx.fillStyle = pal.caminho;
          ctx.fillRect(ox + 1, oy + 1, w, 6);
          ctx.fillStyle = pal.caminhoLuz;
          ctx.fillRect(ox + 1, oy + 1, w, 1);
          ctx.fillRect(ox + 1, oy + 1, 1, 5);
          ctx.fillStyle = pal.caminhoEsc;
          ctx.fillRect(ox + 1, oy + 6, w, 1);
          ctx.fillRect(ox + w, oy + 2, 1, 5);
        }
      }
    }
    const verde = bioma === "castelo" ? null : pal.grama;
    if (!verde) return;
    ctx.fillStyle = verde;
    const lados = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    lados.forEach(function (d, i) {
      const viz = tile(zona, x + d[0], y + d[1]);
      if (!ehGramado(viz)) return;
      for (let k = 0; k < 16; k++) {
        const prof = ruido(x * 31 + k, y * 17 + i, 4) < 0.45 ? 2 : 1;
        if (d[1] === -1) ctx.fillRect(px + k, py, 1, prof);
        if (d[1] === 1) ctx.fillRect(px + k, py + 16 - prof, 1, prof);
        if (d[0] === -1) ctx.fillRect(px, py + k, prof, 1);
        if (d[0] === 1) ctx.fillRect(px + 16 - prof, py + k, prof, 1);
      }
    });
  }

  function tufoErva(ctx, pal, bx, by) {
    ctx.fillStyle = pal.ervaEsc;
    ctx.fillRect(bx, by + 3, 6, 1);
    ctx.fillStyle = pal.erva;
    ctx.fillRect(bx, by + 1, 1, 2);
    ctx.fillRect(bx + 2, by, 1, 3);
    ctx.fillRect(bx + 4, by + 1, 1, 2);
    ctx.fillRect(bx + 1, by + 2, 1, 1);
    ctx.fillRect(bx + 3, by + 2, 1, 1);
    ctx.fillRect(bx + 5, by + 2, 1, 1);
    ctx.fillStyle = pal.ervaLuz;
    ctx.fillRect(bx, by, 1, 1);
    ctx.fillRect(bx + 2, by - 1, 1, 1);
    ctx.fillRect(bx + 4, by, 1, 1);
  }

  function pintarErva(ctx, pal, x, y, px, py) {
    ctx.fillStyle = pal.ervaEsc;
    ctx.fillRect(px, py, T, T);
    const des = (x + y) % 2 ? 2 : 0;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        tufoErva(ctx, pal, px + col * 5 + ((row + des) % 2 ? 2 : 0) - 1, py + row * 5 + 1);
      }
    }
  }

  function ervaFrente(ctx, zona, px, py) {
    const pal = PALETA[zona.bioma] || PALETA.vila;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px - 1, py + 9, T + 2, 8);
    ctx.clip();
    for (let col = 0; col < 3; col++) tufoErva(ctx, pal, px + col * 5 + 1, py + 11);
    ctx.restore();
  }

  function pintarFlores(ctx, pal, x, y, px, py, bioma) {
    pintarGrama(ctx, pal, x, y, px, py, bioma);
    const cores = ["#f06a6a", "#f6f6f6", "#8fb8ff", "#f0a0d0"];
    for (let i = 0; i < 3; i++) {
      const fx = px + 2 + Math.floor(ruido(x, y, 40 + i) * 11);
      const fy = py + 2 + Math.floor(ruido(x, y, 50 + i) * 11);
      ctx.fillStyle = cores[Math.floor(ruido(x, y, 60 + i) * cores.length)];
      ctx.fillRect(fx - 1, fy, 1, 1);
      ctx.fillRect(fx + 1, fy, 1, 1);
      ctx.fillRect(fx, fy - 1, 1, 1);
      ctx.fillRect(fx, fy + 1, 1, 1);
      ctx.fillStyle = "#ffd25a";
      ctx.fillRect(fx, fy, 1, 1);
      ctx.fillStyle = pal.grama3;
      ctx.fillRect(fx, fy + 2, 1, 1);
    }
  }

  function pintarAgua(ctx, pal, zona, x, y, px, py) {
    ctx.fillStyle = pal.agua;
    ctx.fillRect(px, py, T, T);
    if (tile(zona, x, y - 1) !== "~") {
      ctx.fillStyle = "#5a4a32";
      ctx.fillRect(px, py, T, 2);
      ctx.fillStyle = pal.aguaEsc;
      ctx.fillRect(px, py + 2, T, 3);
    }
    if (tile(zona, x - 1, y) !== "~") {
      ctx.fillStyle = "#5a4a32";
      ctx.fillRect(px, py, 1, T);
    }
    if (tile(zona, x + 1, y) !== "~") {
      ctx.fillStyle = "#5a4a32";
      ctx.fillRect(px + 15, py, 1, T);
    }
    if (tile(zona, x, y + 1) !== "~") {
      ctx.fillStyle = pal.aguaLuz;
      ctx.fillRect(px, py + 15, T, 1);
    }
  }

  function brilhoAgua(ctx, zona, x, y, px, py, t) {
    const pal = PALETA[zona.bioma] || PALETA.vila;
    ctx.fillStyle = pal.aguaLuz;
    for (let i = 0; i < 2; i++) {
      const fase = (t * 0.8 + ruido(x, y, 70 + i)) % 1;
      const lx = px + 2 + Math.floor(ruido(x, y, 72 + i) * 9) + Math.floor(fase * 3);
      const ly = py + 6 + i * 5;
      ctx.globalAlpha = 0.35 + 0.45 * Math.sin(fase * Math.PI);
      ctx.fillRect(lx, ly, 3, 1);
    }
    ctx.globalAlpha = 1;
  }

  function pintarTapete(ctx, pal, zona, x, y, px, py) {
    ctx.fillStyle = pal.tapete;
    ctx.fillRect(px, py, T, T);
    ctx.fillStyle = pal.tapeteLuz;
    ctx.fillRect(px + 7, py + 3, 2, 1);
    ctx.fillRect(px + 6, py + 4, 4, 1);
    ctx.fillRect(px + 7, py + 5, 2, 1);
    ctx.fillRect(px + 7, py + 11, 2, 1);
    ctx.fillRect(px + 6, py + 12, 4, 1);
    ctx.fillRect(px + 7, py + 13, 2, 1);
    ctx.fillStyle = pal.ouro;
    if (tile(zona, x - 1, y) !== "r") ctx.fillRect(px, py, 2, T);
    if (tile(zona, x + 1, y) !== "r") ctx.fillRect(px + 14, py, 2, T);
  }

  const chaoCache = {};
  function chao(zona) {
    if (chaoCache[zona.id]) return chaoCache[zona.id];
    const pal = PALETA[zona.bioma] || PALETA.vila;
    const h = zona.tiles.length;
    const w = zona.tiles[0].length;
    const c = document.createElement("canvas");
    c.width = w * T;
    c.height = h * T;
    const ctx = c.getContext("2d");
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = zona.tiles[y][x];
        const px = x * T;
        const py = y * T;
        if (t === ",") pintarCaminho(ctx, pal, zona, x, y, px, py, zona.bioma);
        else if (t === "\"") pintarErva(ctx, pal, x, y, px, py);
        else if (t === "f") pintarFlores(ctx, pal, x, y, px, py, zona.bioma);
        else if (t === "~") pintarAgua(ctx, pal, zona, x, y, px, py);
        else if (t === "r") pintarTapete(ctx, pal, zona, x, y, px, py);
        else pintarGrama(ctx, pal, x, y, px, py, zona.bioma);
      }
    }
    // sombras projetadas (luz vindo do alto à esquerda)
    ctx.fillStyle = "rgba(10,6,20,0.22)";
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const t = zona.tiles[y][x];
        if (ALTOS[t]) {
          if (t === "T" || t === "o" || t === "P" || t === "W" || t === "L") {
            ctx.beginPath();
            ctx.ellipse(x * T + 9, y * T + 14, 8, 3, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          continue;
        }
        if (t === "~") continue;
        const esq = tile(zona, x - 1, y);
        const cima = tile(zona, x, y - 1);
        if (esq && (PREDIO[esq] || esq === "#")) ctx.fillRect(x * T, y * T, 4, T);
        if (cima && (PREDIO[cima] || cima === "#")) ctx.fillRect(x * T, y * T, T, 3);
      }
    }
    chaoCache[zona.id] = c;
    return c;
  }

  // ---------- elementos altos ----------

  const altoCache = {};
  function sprAlto(chave, fazer) {
    if (!altoCache[chave]) altoCache[chave] = fazer().canvas();
    return altoCache[chave];
  }

  function arvoreRedonda(pal, v) {
    const g = new Grade(22, 30);
    const folha = v ? mix(pal.folha, "#8a9a30", 0.15) : pal.folha;
    g.r(9, 19, 4, 9, pal.tronco).r(9, 19, 1, 9, clr(pal.tronco, 0.2)).r(12, 19, 1, 9, esc(pal.tronco, 0.3));
    g.p(8, 27, pal.tronco).p(13, 27, pal.tronco);
    g.elipse(11, 11.5, 9.5, 8.5, pal.folhaEsc).elipse(10.5, 10.5, 8.5, 7.5, folha).elipse(8, 7.5, 4.5, 3.5, pal.folhaLuz);
    for (let i = 0; i < 14; i++) {
      const x = 4 + Math.floor(ruido(i, v, 3) * 14);
      const y = 5 + Math.floor(ruido(i, v, 4) * 11);
      if (g.g(x, y)) g.p(x, y, i % 2 ? pal.folhaEsc : pal.folhaLuz);
    }
    if (v) g.p(14, 9, "#e05a5a").p(7, 13, "#e05a5a");
    return g.contorno(esc(pal.folhaEsc, 0.5));
  }

  function pinheiro(pal, v) {
    const g = new Grade(20, 31);
    g.r(9, 23, 3, 6, pal.tronco).r(11, 23, 1, 6, esc(pal.tronco, 0.3));
    for (let i = 0; i < 4; i++) {
      for (let r = 0; r < 7; r++) {
        const y = 1 + i * 5 + r;
        const hw = Math.min(9, 1 + r + i);
        g.r(10 - hw, y, hw * 2, 1, r === 6 ? pal.folhaEsc : pal.folha);
        g.r(10 - hw, y, Math.max(1, Math.floor(hw * 0.6)), 1, r === 6 ? pal.folhaEsc : pal.folhaLuz);
      }
    }
    if (v) for (let i = 0; i < 5; i++) g.p(6 + i * 2, 8 + i * 3, clr(pal.folhaLuz, 0.4));
    return g.contorno(esc(pal.folhaEsc, 0.5));
  }

  function pilar(pal, quebrado) {
    const g = new Grade(12, 28);
    const c = pal.pedraTopo;
    g.r(3, 5, 6, 18, c).r(4, 5, 1, 18, clr(c, 0.25)).r(7, 5, 1, 18, esc(c, 0.2)).r(8, 5, 1, 18, esc(c, 0.35));
    g.r(1, 23, 10, 3, esc(c, 0.1)).r(1, 23, 10, 1, clr(c, 0.2));
    if (quebrado) {
      g.r(3, 4, 2, 1, c).r(5, 3, 2, 2, c).r(8, 5, 1, 1, null);
      g.p(5, 12, esc(c, 0.4)).p(6, 13, esc(c, 0.4)).p(5, 14, esc(c, 0.4));
      if (pal.musgo) g.p(3, 20, pal.musgo).p(4, 21, pal.musgo).p(8, 19, pal.musgo);
    } else {
      g.r(1, 2, 10, 3, clr(c, 0.15)).r(1, 2, 10, 1, clr(c, 0.35));
      g.r(4, 8, 4, 6, "#7a2a3a").r(4, 13, 1, 2, "#7a2a3a").r(7, 13, 1, 2, "#7a2a3a").r(5, 9, 2, 2, pal.ouro || "#e7c98a");
    }
    return g.contorno(CONTORNO);
  }

  function rocha(pal, v) {
    const g = new Grade(16, 13);
    const c = pal.pedraTopo;
    g.elipse(8, 7.5, 7, 5, esc(c, 0.15)).elipse(7.5, 6.5, 6, 4.2, c).elipse(5.5, 4.5, 2.5, 1.5, clr(c, 0.3));
    if (v) g.p(10, 8, esc(c, 0.35)).p(11, 7, esc(c, 0.35));
    if (pal.musgo) g.p(9, 3, pal.musgo).p(10, 3, pal.musgo);
    return g.contorno(CONTORNO);
  }

  function poco() {
    const g = new Grade(16, 22);
    g.r(2, 4, 1, 10, "#6b4423").r(13, 4, 1, 10, "#6b4423");
    g.r(0, 1, 16, 2, "#a8452f").r(1, 0, 14, 1, "#c8664a").r(0, 3, 16, 1, "#7a2f22");
    g.r(8, 4, 1, 7, "#c9a66b").r(7, 10, 3, 2, "#8a5a2b");
    g.r(1, 13, 14, 7, "#8a8f96");
    for (let x = 1; x < 15; x += 3) g.r(x, 13, 1, 7, "#6e7478");
    g.r(1, 16, 14, 1, "#6e7478");
    g.elipse(8, 13, 7, 2.5, "#a4a9b0").elipse(8, 13, 5, 1.5, "#1e3a5a");
    return g.contorno(CONTORNO);
  }

  function braseiro(f) {
    const g = new Grade(14, 22);
    g.r(5, 12, 4, 8, "#4a4058").r(5, 12, 1, 8, "#5a4f6b").r(3, 19, 8, 2, "#3a3048");
    g.r(2, 10, 10, 3, "#6b5f7d").r(2, 10, 10, 1, "#8a7f9a");
    const dx = f === 1 ? 0.5 : 0;
    g.elipse(7 + dx, 7, 3.5, 3.5, "#e0482d").elipse(7 + dx, 8, 2.2, 2.2, "#f08a2d").r(6, 8, 2, 2, "#ffd25a");
    g.p(f === 1 ? 8 : 6, 2, "#f08a2d").p(7, 3, "#e0482d");
    return g.contorno("#140e18");
  }

  // prédios: telhado em cima, fachada na última linha
  function predio(ctx, zona, x, y, px, py) {
    const t = tile(zona, x, y);
    const esqT = tile(zona, x - 1, y);
    const dirT = tile(zona, x + 1, y);
    const estilo = t === "D" ? ((esqT === "S" || dirT === "S") ? "S" : "H") : t;
    const pedra = estilo === "S";
    const telhado = pedra ? "#4a4a55" : "#a8452f";
    const telhadoLuz = pedra ? "#62626f" : "#c8664a";
    const telhadoEsc = pedra ? "#33333c" : "#7a2f22";
    const parede = pedra ? "#8a8a8a" : "#e8d6b0";
    const baixoEhPredio = !!PREDIO[tile(zona, x, y + 1)];
    const cimaEhPredio = !!PREDIO[tile(zona, x, y - 1)];
    const esq = !!PREDIO[esqT];
    const dir = !!PREDIO[dirT];
    if (baixoEhPredio) {
      const topo = cimaEhPredio ? py : py - 7;
      ctx.fillStyle = telhado;
      ctx.fillRect(px, topo, T, py + T - topo);
      ctx.fillStyle = telhadoEsc;
      for (let ly = py + T - 1; ly > topo; ly -= 4) ctx.fillRect(px, ly, T, 1);
      for (let ly = py + T - 4, k = 0; ly > topo; ly -= 4, k++) {
        for (let lx = (k % 2) * 3; lx < T; lx += 6) ctx.fillRect(px + lx, ly, 1, 3);
      }
      if (!cimaEhPredio) {
        ctx.fillStyle = telhadoLuz;
        ctx.fillRect(px, topo + 1, T, 2);
        ctx.fillStyle = CONTORNO;
        ctx.fillRect(px, topo, T, 1);
        if (!pedra && !esq && ruido(x, y, 9) < 0.7) {
          ctx.fillStyle = "#8a8f96";
          ctx.fillRect(px + 10, topo - 6, 4, 7);
          ctx.fillStyle = CONTORNO;
          ctx.fillRect(px + 9, topo - 7, 6, 1);
          ctx.fillRect(px + 9, topo - 6, 1, 6);
          ctx.fillRect(px + 14, topo - 6, 1, 6);
        }
      }
      ctx.fillStyle = CONTORNO;
      if (!esq) ctx.fillRect(px, topo, 1, py + T - topo);
      if (!dir) ctx.fillRect(px + 15, topo, 1, py + T - topo);
      return;
    }
    // fachada
    ctx.fillStyle = telhadoEsc;
    ctx.fillRect(px, py, T, 3);
    ctx.fillStyle = parede;
    ctx.fillRect(px, py + 3, T, 13);
    if (pedra) {
      ctx.fillStyle = "#6e6e6e";
      for (let ly = py + 6; ly < py + 16; ly += 3) ctx.fillRect(px, ly, T, 1);
      for (let ly = py + 3, k = 0; ly < py + 16; ly += 3, k++) {
        for (let lx = (k % 2) * 4; lx < T; lx += 8) ctx.fillRect(px + lx, ly, 1, 3);
      }
    } else {
      ctx.fillStyle = "#6b4423";
      ctx.fillRect(px, py + 3, T, 1);
      if (!esq) ctx.fillRect(px + 1, py + 3, 2, 13);
      if (!dir) ctx.fillRect(px + 13, py + 3, 2, 13);
    }
    if (t === "D") {
      ctx.fillStyle = "#4a2e18";
      ctx.fillRect(px + 3, py + 5, 10, 11);
      ctx.fillStyle = "#7a4f2e";
      ctx.fillRect(px + 4, py + 6, 8, 10);
      ctx.fillStyle = "#5c3a20";
      ctx.fillRect(px + 6, py + 6, 1, 10);
      ctx.fillRect(px + 9, py + 6, 1, 10);
      ctx.fillStyle = "#e7c98a";
      ctx.fillRect(px + 10, py + 11, 1, 1);
    } else if (ruido(x, y, 11) < 0.75) {
      ctx.fillStyle = "#3a2a1e";
      ctx.fillRect(px + 4, py + 6, 8, 6);
      ctx.fillStyle = "#ffe08a";
      ctx.fillRect(px + 5, py + 7, 6, 4);
      ctx.fillStyle = "#fff3c4";
      ctx.fillRect(px + 5, py + 7, 2, 1);
      ctx.fillStyle = "#3a2a1e";
      ctx.fillRect(px + 7, py + 7, 1, 4);
      ctx.fillRect(px + 5, py + 9, 6, 1);
      if (!pedra) {
        ctx.fillStyle = "#6b4423";
        ctx.fillRect(px + 4, py + 12, 8, 2);
        ctx.fillStyle = "#e05a5a";
        ctx.fillRect(px + 5, py + 11, 1, 1);
        ctx.fillRect(px + 9, py + 11, 1, 1);
        ctx.fillStyle = "#4d8a3d";
        ctx.fillRect(px + 7, py + 11, 1, 1);
      }
    }
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(px, py + 15, T, 1);
    if (!esq) ctx.fillRect(px, py, 1, T);
    if (!dir) ctx.fillRect(px + 15, py, 1, T);
  }

  function muro(ctx, zona, x, y, px, py) {
    const pal = PALETA[zona.bioma] || PALETA.ruina;
    const ehMuro = function (t) { return t === "#"; };
    const cima = ehMuro(tile(zona, x, y - 1));
    const baixo = ehMuro(tile(zona, x, y + 1));
    const esq = ehMuro(tile(zona, x - 1, y));
    const dir = ehMuro(tile(zona, x + 1, y));
    const topo = py - 8;
    ctx.fillStyle = pal.pedraTopo;
    ctx.fillRect(px, topo, T, 16);
    ctx.fillStyle = esc(pal.pedraTopo, 0.15);
    ctx.fillRect(px, topo + 7, T, 1);
    ctx.fillRect(px + ((x + y) % 2 ? 4 : 11), topo, 1, 7);
    ctx.fillRect(px + ((x + y) % 2 ? 9 : 2), topo + 8, 1, 8);
    if (zona.bioma === "ruina" || zona.bioma === "mina") {
      if (ruido(x, y, 21) < 0.45) {
        ctx.fillStyle = pal.musgo;
        ctx.fillRect(px + 2 + Math.floor(ruido(x, y, 22) * 9), topo + 2 + Math.floor(ruido(x, y, 23) * 9), 4, 2);
      }
    } else if (!cima) {
      ctx.fillStyle = clr(pal.pedraTopo, 0.2);
      ctx.fillRect(px + 1, topo, 5, 3);
      ctx.fillRect(px + 9, topo, 5, 3);
    }
    if (!baixo) {
      ctx.fillStyle = pal.pedraFrente;
      ctx.fillRect(px, py + 8, T, 8);
      ctx.fillStyle = esc(pal.pedraFrente, 0.3);
      ctx.fillRect(px, py + 11, T, 1);
      ctx.fillRect(px, py + 14, T, 1);
      ctx.fillRect(px + ((x % 2) ? 3 : 8), py + 8, 1, 3);
      ctx.fillRect(px + ((x % 2) ? 11 : 13), py + 12, 1, 2);
      ctx.fillStyle = clr(pal.pedraFrente, 0.2);
      ctx.fillRect(px, py + 8, T, 1);
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(px, py + 15, T, 1);
    }
    ctx.fillStyle = CONTORNO;
    if (!cima) ctx.fillRect(px, topo, T, 1);
    if (!esq) ctx.fillRect(px, topo, 1, baixo ? 16 : 24);
    if (!dir) ctx.fillRect(px + 15, topo, 1, baixo ? 16 : 24);
  }

  function alto(ctx, zona, x, y, px, py, tempo) {
    const t = tile(zona, x, y);
    const pal = PALETA[zona.bioma] || PALETA.vila;
    const v = ruido(x, y, 1) < 0.5 ? 0 : 1;
    if (t === "T") {
      if (zona.bioma === "bosque") ctx.drawImage(sprAlto("pinheiro" + v, function () { return pinheiro(pal, v); }), px - 2, py - 13);
      else if (zona.bioma === "mina") ctx.drawImage(sprAlto("minaRocha" + v, function () { return rocha(pal, v); }), px, py + 3);
      else ctx.drawImage(sprAlto(zona.bioma + "arvore" + v, function () { return arvoreRedonda(pal, v); }), px - 3, py - 12);
    } else if (PREDIO[t]) {
      predio(ctx, zona, x, y, px, py);
    } else if (t === "#") {
      muro(ctx, zona, x, y, px, py);
    } else if (t === "P") {
      const quebrado = zona.bioma !== "castelo";
      ctx.drawImage(sprAlto(zona.bioma + "pilar", function () { return pilar(pal, quebrado); }), px + 2, py - 12);
    } else if (t === "o") {
      ctx.drawImage(sprAlto(zona.bioma + "rocha" + v, function () { return rocha(pal, v); }), px, py + 3);
    } else if (t === "W") {
      ctx.drawImage(sprAlto("poco", poco), px, py - 6);
    } else if (t === "L") {
      const f = Math.floor(tempo * 6 + x) % 2;
      ctx.drawImage(sprAlto("braseiro" + f, function () { return braseiro(f); }), px + 1, py - 6);
    }
  }

  // ---------- extras de tela ----------

  function sombra(ctx, cx, base, largura) {
    const w = largura || 10;
    ctx.fillStyle = "rgba(10,6,20,0.3)";
    ctx.fillRect(Math.round(cx - w / 2) + 1, base - 2, w - 2, 1);
    ctx.fillRect(Math.round(cx - w / 2), base - 1, w, 2);
    ctx.fillRect(Math.round(cx - w / 2) + 1, base + 1, w - 2, 1);
  }

  function balao(ctx, cx, topo, cor) {
    const x = Math.round(cx - 4);
    const y = Math.round(topo);
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(x, y, 9, 9);
    ctx.fillRect(x + 3, y + 9, 3, 1);
    ctx.fillRect(x + 4, y + 10, 1, 1);
    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(x + 1, y + 1, 7, 7);
    ctx.fillRect(x + 4, y + 8, 1, 1);
    ctx.fillStyle = cor || "#c8361f";
    ctx.fillRect(x + 4, y + 2, 1, 3);
    ctx.fillRect(x + 4, y + 6, 1, 1);
  }

  function marcaMissao(ctx, cx, topo) {
    const x = Math.round(cx - 1);
    const y = Math.round(topo);
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(x - 1, y - 1, 5, 7);
    ctx.fillRect(x - 1, y + 6, 5, 4);
    ctx.fillStyle = "#ffd25a";
    ctx.fillRect(x, y, 3, 5);
    ctx.fillRect(x, y + 7, 3, 2);
    ctx.fillStyle = "#fff3c4";
    ctx.fillRect(x, y, 1, 4);
  }

  function seta(ctx, px, py, dir, cor, tempo) {
    const b = Math.round(Math.sin(tempo * 5) * 1.5);
    ctx.fillStyle = cor;
    const cx = px + 8;
    const cy = py + 8;
    for (let i = 0; i < 4; i++) {
      if (dir === "cima") { ctx.fillRect(cx - i, cy - 3 + i - b, 1, 2); ctx.fillRect(cx + i, cy - 3 + i - b, 1, 2); }
      else if (dir === "baixo") { ctx.fillRect(cx - i, cy + 3 - i + b, 1, 2); ctx.fillRect(cx + i, cy + 3 - i + b, 1, 2); }
      else if (dir === "esquerda") { ctx.fillRect(cx - 3 + i - b, cy - i, 2, 1); ctx.fillRect(cx - 3 + i - b, cy + i, 2, 1); }
      else { ctx.fillRect(cx + 3 - i + b, cy - i, 2, 1); ctx.fillRect(cx + 3 - i + b, cy + i, 2, 1); }
    }
  }

  function luz(ctx, x, y, raio, cor, forca) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, raio);
    grad.addColorStop(0, cor.replace("A", String(forca == null ? 0.35 : forca)));
    grad.addColorStop(1, cor.replace("A", "0"));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = grad;
    ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2);
    ctx.restore();
  }

  // ---------- ícones de itens (14x14) ----------

  function frasco(cor) {
    const g = new Grade(14, 14);
    g.r(6, 1, 2, 1, "#8a5a2b").r(6, 2, 2, 2, "#c9ccd1");
    g.elipse(7, 8.5, 4.5, 4.5, "#dfe6ee").elipse(7, 9, 3.6, 3.4, cor).r(4, 7, 6, 1, clr(cor, 0.35));
    g.p(5, 7, "#ffffff").p(5, 8, "#ffffff");
    return g;
  }
  function cristais(cor) {
    const g = new Grade(14, 14);
    g.r(3, 6, 2, 6, cor).r(6, 3, 3, 9, clr(cor, 0.2)).r(10, 7, 2, 5, cor).p(7, 2, clr(cor, 0.4));
    g.p(6, 4, "#ffffff").p(3, 7, "#ffffff").r(2, 12, 11, 1, esc(cor, 0.35));
    return g;
  }
  function espada(lamina, guarda, joia) {
    const g = new Grade(14, 14);
    for (let i = 0; i < 8; i++) g.p(4 + i, 9 - i, lamina).p(5 + i, 9 - i, clr(lamina, 0.3));
    g.p(3, 8, guarda).p(4, 9, guarda).p(5, 10, guarda).p(2, 7, guarda).p(6, 11, guarda);
    g.p(3, 10, "#6b4423").p(2, 11, "#6b4423").p(1, 12, guarda);
    if (joia) g.p(4, 9, joia);
    return g;
  }
  const ICONES = {
    seiva: function () { return frasco("#5fbf5a"); },
    orvalho: function () { return frasco("#6fb7f0"); },
    oleo: function () { return frasco("#f08a2d"); },
    seiva_quente: function () { return frasco("#e05a3a"); },
    carvao: function () {
      const g = new Grade(14, 14);
      g.elipse(7, 8.5, 5, 4.5, "#3a3a3a").r(5, 2, 4, 2, "#4a4a4a").r(6, 4, 2, 1, "#8a5a2b");
      g.p(5, 7, "#6a6a6a").p(9, 9, "#6a6a6a").p(6, 10, "#222");
      return g;
    },
    sais: function () { return cristais("#eef0ff"); },
    sal_geada: function () { return cristais("#9fd8ff"); },
    lamparina: function () {
      const g = new Grade(14, 14);
      g.p(7, 1, "#8a6a2a").r(5, 2, 4, 2, "#8a6a2a").r(4, 4, 6, 6, "#ffe9a0").r(4, 10, 6, 2, "#8a6a2a").r(3, 12, 8, 1, "#6b4f1f");
      g.r(6, 6, 2, 3, "#ffffff").p(6, 5, "#ffb347");
      return g;
    },
    petala: function () {
      const g = new Grade(14, 14);
      g.r(7, 8, 1, 5, "#4d8a3d").p(8, 10, "#4d8a3d");
      g.elipse(7, 3.5, 2, 2.2, "#f0f0ff").elipse(4, 6, 2.2, 2, "#e4e4fa").elipse(10, 6, 2.2, 2, "#e4e4fa").elipse(7, 8, 2, 1.6, "#f0f0ff");
      g.p(7, 6, "#ffd25a");
      return g;
    },
    minerio: function () {
      const g = new Grade(14, 14);
      g.elipse(7, 8, 5.5, 4.2, "#7d828a").elipse(6, 7, 3.5, 2.5, "#8a8f96");
      g.p(5, 6, "#e8f0ff").p(6, 7, "#e8f0ff").p(9, 9, "#e8f0ff").p(8, 6, "#cfe0ff");
      return g;
    },
    lamina: function () { return espada("#b8bec6", "#8a6a2a"); },
    espada_selo: function () { return espada("#e8f0ff", "#e7c98a", "#7fd3ff"); },
    manto: function () {
      const g = new Grade(14, 14);
      for (let y = 2; y < 13; y++) g.r(7 - Math.floor((y + 3) / 3), y, Math.floor((y + 3) / 3) * 2, 1, y < 4 ? "#6b4423" : "#8a5a3c");
      g.r(6, 3, 2, 1, "#e7c98a").r(7, 4, 1, 8, "#6b4423");
      return g;
    },
    cota: function () {
      const g = new Grade(14, 14);
      g.r(3, 3, 8, 9, "#9aa0a8").r(1, 3, 2, 5, "#9aa0a8").r(11, 3, 2, 5, "#9aa0a8").r(5, 2, 4, 1, "#6e7478");
      for (let y = 4; y < 12; y += 2) for (let x = 3 + (y % 4 ? 1 : 0); x < 11; x += 2) g.p(x, y, "#6e7478");
      return g;
    },
    amuleto_seiva: function () {
      const g = new Grade(14, 14);
      g.p(3, 2, "#c9a14a").p(4, 4, "#c9a14a").p(5, 5, "#c9a14a").p(10, 2, "#c9a14a").p(9, 4, "#c9a14a").p(8, 5, "#c9a14a");
      g.elipse(7, 9, 3, 3.5, "#e0a030").p(6, 7, "#ffe0a0").r(6, 5, 2, 1, "#c9a14a");
      return g;
    },
    runa_folego: function () {
      const g = new Grade(14, 14);
      g.r(3, 2, 8, 10, "#7d8a96").r(3, 2, 1, 10, "#9aa6b0").r(5, 4, 4, 1, "#7fd3ff").r(6, 5, 1, 4, "#7fd3ff").r(5, 9, 4, 1, "#7fd3ff");
      return g;
    },
    veu_pronto: function () {
      const g = new Grade(14, 14);
      g.elipse(7, 7, 5, 5.5, "#b8a8f0").elipse(7, 7, 3.5, 4, "#d8ccff").p(5, 4, "#ffffff");
      return g;
    },
    golpe_dobrado: function () {
      const g = espada("#d0d4da", "#8a6a2a");
      for (let i = 0; i < 7; i++) g.p(3 + i, 3 + i, "#c8361f");
      return g;
    },
    afiar_lamina: function () {
      const g = new Grade(14, 14);
      g.r(2, 7, 10, 4, "#8a8f96").r(2, 7, 10, 1, "#aab0b8").p(10, 4, "#ffe9a0").p(11, 3, "#ffe9a0").p(9, 5, "#ffd25a");
      return g;
    },
    anel_casca: function () {
      const g = new Grade(14, 14);
      g.elipse(7, 8, 5, 4.5, "#8a6a3a").elipse(7, 8, 3, 2.5, null).r(6, 2, 3, 3, "#5fbf5a");
      return g;
    },
    fivela_pedra: function () {
      const g = new Grade(14, 14);
      g.r(2, 3, 10, 8, "#8a8f96").r(4, 5, 6, 4, null).r(6, 5, 1, 4, "#c9ccd1");
      return g;
    },
    pingente_nevoa: function () {
      const g = new Grade(14, 14);
      g.p(4, 2, "#c9ccd1").p(5, 3, "#c9ccd1").p(9, 2, "#c9ccd1").p(8, 3, "#c9ccd1").p(7, 4, "#c9ccd1");
      g.elipse(7, 8.5, 2.8, 3.5, "#9ad0e0").p(6, 7, "#ffffff");
      return g;
    },
    sorte_moedas: function () {
      const g = new Grade(14, 14);
      g.elipse(5, 9, 3.5, 2, "#c9a14a").elipse(5, 8, 3.5, 2, "#e7c98a").elipse(9, 6, 3.5, 2, "#c9a14a").elipse(9, 5, 3.5, 2, "#ffd25a");
      return g;
    },
    xp_leve: function () {
      const g = new Grade(14, 14);
      g.r(2, 3, 10, 9, "#8a3b2a").r(3, 4, 4, 7, "#f0e6cc").r(7, 4, 4, 7, "#e6dcc0").r(7, 3, 1, 9, "#5c2a1c");
      return g;
    },
  };

  const iconeCache = {};
  function icone(id) {
    if (iconeCache[id]) return iconeCache[id];
    const fazer = ICONES[id];
    let g;
    if (fazer) g = fazer();
    else {
      g = new Grade(14, 14);
      g.elipse(7, 8, 4.5, 4, "#8a5a2b").r(5, 3, 4, 2, "#6b4423").p(6, 7, "#b07a44");
    }
    g.contorno(CONTORNO);
    iconeCache[id] = g.canvas().toDataURL();
    return iconeCache[id];
  }

  const urlCache = {};
  function dataUrl(id, dir) {
    const chave = id + "|" + (dir || "baixo") + ((ALIAS[id] || id) === "heroi" ? "|" + heroiAss : "");
    if (urlCache[chave]) return urlCache[chave];
    const c = ator(id, dir || "baixo", 0);
    if (!c) return null;
    urlCache[chave] = c.toDataURL();
    return urlCache[chave];
  }

  V.pixel = {
    T: T,
    SOLIDOS: SOLIDOS,
    ALTOS: ALTOS,
    PALETA: PALETA,
    ator: ator,
    existe: existe,
    ehHumano: ehHumano,
    quadros: quadros,
    chao: chao,
    alto: alto,
    ervaFrente: ervaFrente,
    brilhoAgua: brilhoAgua,
    sombra: sombra,
    balao: balao,
    marcaMissao: marcaMissao,
    seta: seta,
    luz: luz,
    dataUrl: dataUrl,
    icone: icone,
    definirHeroi: definirHeroi,
    heroiAvulso: heroiAvulso,
    assinaturaHeroi: function () { return heroiAss; },
  };

  const spriteSvg = V.sprite;
  V.sprite = function (id, dir) {
    if (typeof document !== "undefined" && existe(id)) {
      const url = dataUrl(id, dir);
      if (url) return '<img class="px-sprite" alt="" src="' + url + '">';
    }
    return spriteSvg ? spriteSvg(id) : "";
  };
})();
