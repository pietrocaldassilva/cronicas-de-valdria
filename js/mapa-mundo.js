(function () {
  const V = (window.Valdria = window.Valdria || {});
  const $ = function (id) { return document.getElementById(id); };

  // Posições em % do palco do mapa (norte → sul, costa a leste).
  const NOS = [
    { id: "brumalva", nome: "Brumalva", x: 42, y: 10, mapa: "pedralva",
      texto: "Vila do primeiro pacto. Maela, moinho, jardim e o Armazém do Pacto (até 6 na equipe)." },
    { id: "bosque", nome: "Bosque Névoa", x: 42, y: 28, mapa: "mata",
      texto: "Trilha sob névoa. Santuário, mercador e caminho à costa." },
    { id: "costa", nome: "Costa das Brumas", x: 78, y: 28, mapa: "costa",
      texto: "Areia, maresia e pactos de pinça. Abre após o santuário." },
    { id: "campo", nome: "Campo de Valdria", x: 42, y: 46, mapa: "campo",
      texto: "Estrada aberta e marco de Orna. Porta às ruínas." },
    { id: "ruinas", nome: "Ruínas de Thalos", x: 42, y: 64, mapa: "ruinas",
      texto: "Pedra antiga e a Sentinela. Fragmento do selo." },
    { id: "minas", nome: "Minas do Eco", x: 42, y: 80, mapa: "minas",
      texto: "Galerias profundas. O Eco de Pedra fecha o túnel." },
    { id: "castelo", nome: "Castelo Aerion", x: 42, y: 94, mapa: "castelo",
      texto: "Trono rachado e o selo da Cinza-Mãe." },
  ];

  const LIGACOES = [
    ["brumalva", "bosque"],
    ["bosque", "campo"],
    ["bosque", "costa"],
    ["campo", "ruinas"],
    ["ruinas", "minas"],
    ["minas", "castelo"],
  ];

  function noPorId(id) {
    return NOS.find(function (n) { return n.id === id; });
  }

  function visitada(estado, id) {
    return !!(estado.flags && estado.flags["mapa_" + id]) ||
      (estado.overworld && estado.overworld.zona === id);
  }

  function desbloqueada(estado, no) {
    if (no.id === "brumalva") return true;
    if (no.id === "costa") return !!estado.flags.fragmento_mata;
    const motivo = V.motivoMapa ? V.motivoMapa(estado, no.mapa) : null;
    return !motivo;
  }

  function fragmentoDoNo(estado, no) {
    if (no.id === "bosque") return !!estado.flags.fragmento_mata;
    if (no.id === "ruinas") return !!estado.flags.fragmento_ruinas;
    if (no.id === "castelo") return !!estado.flags.vitoria_final;
    return null;
  }

  function statusNo(estado, no) {
    const atual = estado.overworld && estado.overworld.zona === no.id;
    const aberta = desbloqueada(estado, no);
    const vista = visitada(estado, no.id);
    if (atual) return "atual";
    if (vista) return "visitada";
    if (aberta) return "aberta";
    return "fechada";
  }

  function marcarVisita(estado, zonaId) {
    if (!estado || !zonaId || !V.ZONAS[zonaId]) return;
    if (V.ZONAS[zonaId].interior) return;
    estado.flags = estado.flags || {};
    estado.flags["mapa_" + zonaId] = true;
  }

  function svgMapa(estado) {
    const parts = [];
    parts.push('<svg class="rm-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">');
    parts.push('<defs>');
    parts.push('<radialGradient id="rm-nevoa" cx="50%" cy="20%" r="70%"><stop offset="0%" stop-color="rgba(120,150,170,0.18)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></radialGradient>');
    parts.push('<linearGradient id="rm-caminho" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8c48a"/><stop offset="100%" stop-color="#9a7a42"/></linearGradient>');
    parts.push("</defs>");
    parts.push('<rect x="0" y="0" width="100" height="100" fill="url(#rm-nevoa)"/>');
    // relevo decorativo
    parts.push('<path d="M8 18 C20 10 34 14 40 22 C48 12 62 10 74 18 C86 14 94 22 96 34 L96 96 L4 96 L4 40 C6 28 4 22 8 18 Z" fill="rgba(255,255,255,0.03)" stroke="rgba(241,240,235,0.12)" stroke-width="0.3"/>');
    parts.push('<path d="M70 22 C78 28 88 34 92 48 C90 58 84 62 78 58 C72 54 68 42 70 22 Z" fill="rgba(90,180,210,0.12)" stroke="rgba(110,200,230,0.25)" stroke-width="0.25"/>');

    LIGACOES.forEach(function (par) {
      const a = noPorId(par[0]);
      const b = noPorId(par[1]);
      if (!a || !b) return;
      const aberta = desbloqueada(estado, a) && desbloqueada(estado, b);
      const vista = visitada(estado, a.id) || visitada(estado, b.id);
      const cls = aberta ? (vista ? "rm-rota" : "rm-rota aberta") : "rm-rota fechada";
      parts.push('<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" class="' + cls + '"/>');
    });

    NOS.forEach(function (no) {
      const st = statusNo(estado, no);
      const frag = fragmentoDoNo(estado, no);
      parts.push('<g class="rm-no ' + st + '" data-zona="' + no.id + '">');
      parts.push('<circle class="rm-halo" cx="' + no.x + '" cy="' + no.y + '" r="4.2"/>');
      parts.push('<circle class="rm-ponto" cx="' + no.x + '" cy="' + no.y + '" r="2.4"/>');
      if (frag) {
        parts.push('<circle class="rm-frag" cx="' + (no.x + 3.2) + '" cy="' + (no.y - 2.6) + '" r="1.1"/>');
      }
      parts.push("</g>");
    });
    parts.push("</svg>");
    return parts.join("");
  }

  function rotuloStatus(st) {
    return ({
      atual: "Você está aqui",
      visitada: "Já explorada",
      aberta: "Caminho aberto",
      fechada: "Ainda fechada",
    })[st] || "";
  }

  V.mapaMundo = {
    aberto: false,
    hooks: {},
    sel: null,

    ligar: function (hooks) {
      this.hooks = hooks || {};
      const self = this;
      const fechar = $("rm-fechar");
      if (fechar) fechar.addEventListener("click", function () { self.fechar(); });
      const overlay = $("mapa-mundo");
      if (overlay) {
        overlay.addEventListener("click", function (e) {
          if (e.target === overlay) self.fechar();
        });
      }
    },

    abrir: function () {
      const estado = this.hooks.getEstado && this.hooks.getEstado();
      if (!estado || !estado.overworld) return;
      if (this.hooks.bloqueado && this.hooks.bloqueado()) return;
      marcarVisita(estado, estado.overworld.zona);
      this.aberto = true;
      this.sel = estado.overworld.zona;
      const overlay = $("mapa-mundo");
      if (!overlay) return;
      overlay.hidden = false;
      this._render();
      if (V.audio) V.audio.tocar("abrirMenu");
      const fechar = $("rm-fechar");
      if (fechar) fechar.focus();
    },

    fechar: function () {
      if (!this.aberto) return;
      this.aberto = false;
      const overlay = $("mapa-mundo");
      if (overlay) overlay.hidden = true;
    },

    marcar: function (estado, zonaId) {
      marcarVisita(estado, zonaId);
    },

    _render: function () {
      const estado = this.hooks.getEstado && this.hooks.getEstado();
      if (!estado) return;
      const palco = $("rm-palco");
      const lista = $("rm-lista");
      const detalhe = $("rm-detalhe");
      if (!palco || !lista || !detalhe) return;

      palco.innerHTML = svgMapa(estado);
      lista.replaceChildren();

      const self = this;
      NOS.forEach(function (no) {
        const st = statusNo(estado, no);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rm-item " + st + (self.sel === no.id ? " sel" : "");
        btn.dataset.zona = no.id;
        const nome = st === "fechada" && !visitada(estado, no.id) ? "Região velada" : no.nome;
        btn.innerHTML = "<strong>" + nome + "</strong><span>" + rotuloStatus(st) + "</span>";
        btn.addEventListener("click", function () {
          self.sel = no.id;
          self._detalhe(estado, no);
          lista.querySelectorAll(".rm-item").forEach(function (el) {
            el.classList.toggle("sel", el.dataset.zona === no.id);
          });
          palco.querySelectorAll(".rm-no").forEach(function (el) {
            el.classList.toggle("foco", el.getAttribute("data-zona") === no.id);
          });
        });
        lista.append(btn);
      });

      palco.querySelectorAll(".rm-no").forEach(function (g) {
        g.style.cursor = "pointer";
        g.addEventListener("click", function () {
          const id = g.getAttribute("data-zona");
          const item = lista.querySelector('[data-zona="' + id + '"]');
          if (item) item.click();
        });
      });

      const atual = noPorId(this.sel) || noPorId(estado.overworld.zona) || NOS[0];
      this._detalhe(estado, atual);
      palco.querySelectorAll(".rm-no").forEach(function (el) {
        el.classList.toggle("foco", el.getAttribute("data-zona") === atual.id);
      });
    },

    _detalhe: function (estado, no) {
      const detalhe = $("rm-detalhe");
      if (!detalhe || !no) return;
      const st = statusNo(estado, no);
      const vista = visitada(estado, no.id);
      const nome = st === "fechada" && !vista ? "Região velada" : no.nome;
      const texto = st === "fechada" && !vista
        ? "A névoa ainda cobre este trecho do mapa. Abra o caminho na jornada para revelá-lo."
        : no.texto;
      let motivo = "";
      if (st === "fechada") {
        if (no.id === "costa" && !estado.flags.fragmento_mata) motivo = "A costa só se abre depois do santuário.";
        else motivo = (V.motivoMapa && V.motivoMapa(estado, no.mapa)) || "Ainda inacessível.";
      }
      const frag = fragmentoDoNo(estado, no);
      detalhe.replaceChildren();
      const h = document.createElement("h3");
      h.textContent = nome;
      const stEl = document.createElement("p");
      stEl.className = "rm-status " + st;
      stEl.textContent = rotuloStatus(st);
      const p = document.createElement("p");
      p.textContent = texto;
      detalhe.append(h, stEl, p);
      if (motivo) {
        const m = document.createElement("p");
        m.className = "rm-bloqueio";
        m.textContent = motivo;
        detalhe.append(m);
      }
      if (frag === true) {
        const f = document.createElement("p");
        f.className = "rm-selo";
        f.textContent = no.id === "castelo" ? "Selo refeito." : "Fragmento obtido.";
        detalhe.append(f);
      } else if (frag === false && vista) {
        const f = document.createElement("p");
        f.className = "rm-selo falta";
        f.textContent = "Fragmento do selo ainda não recuperado.";
        detalhe.append(f);
      }
    },
  };

  V.marcarMapaZona = marcarVisita;
})();
