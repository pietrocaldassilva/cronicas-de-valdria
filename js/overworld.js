(function () {
  const V = (window.Valdria = window.Valdria || {});

  const POR_CODE = {
    ArrowUp: "cima", ArrowDown: "baixo", ArrowLeft: "esquerda", ArrowRight: "direita",
    KeyW: "cima", KeyS: "baixo", KeyA: "esquerda", KeyD: "direita",
  };
  const POR_KEY = {
    ArrowUp: "cima", ArrowDown: "baixo", ArrowLeft: "esquerda", ArrowRight: "direita",
    w: "cima", s: "baixo", a: "esquerda", d: "direita",
  };
  const DX = { esquerda: -1, direita: 1, cima: 0, baixo: 0 };
  const DY = { esquerda: 0, direita: 0, cima: -1, baixo: 1 };
  const OPOSTO = { esquerda: "direita", direita: "esquerda", cima: "baixo", baixo: "cima" };
  const VEL_ANDAR = 8.5;
  const VEL_CORRER = 13;
  const MAX_SEGUIDORES = 5;

  const LUZES = {
    fogueira: ["rgba(255,150,60,A)", 30],
    santuario: ["rgba(231,201,138,A)", 26],
    poco: ["rgba(127,211,255,A)", 26],
    selo: ["rgba(143,208,170,A)", 44],
    brasca: ["rgba(255,140,60,A)", 20],
    brasalha: ["rgba(255,140,60,A)", 26],
    fornax: ["rgba(255,120,40,A)", 34],
    cinabre: ["rgba(255,140,60,A)", 20],
    piril: ["rgba(255,220,120,A)", 22],
    pirilao: ["rgba(255,230,140,A)", 28],
    aurelume: ["rgba(255,240,160,A)", 36],
    eco: ["rgba(140,220,255,A)", 18],
    ressono: ["rgba(140,220,255,A)", 24],
    cristaleco: ["rgba(160,240,255,A)", 32],
    estilhaco: ["rgba(200,180,255,A)", 18],
    guardiao: ["rgba(255,90,50,A)", 22],
    placa: ["rgba(160,220,255,A)", 18],
    relento: ["rgba(140,210,255,A)", 18],
    relentor: ["rgba(140,210,255,A)", 22],
    marulhao: ["rgba(150,220,255,A)", 28],
    talco: ["rgba(180,200,255,A)", 16],
    talcario: ["rgba(180,200,255,A)", 22],
    runagiz: ["rgba(200,220,255,A)", 28],
  };

  function direcaoDaTecla(e) {
    return POR_CODE[e.code] || POR_KEY[e.key] || POR_KEY[(e.key || "").toLowerCase()] || null;
  }

  function digitando(e) {
    const alvo = e.target;
    return alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.tagName === "SELECT" || alvo.isContentEditable);
  }

  V.overworld = {
    ativo: false,
    canvas: null,
    ctx: null,
    hooks: null,
    pressionadas: [],
    shift: false,
    movendo: false,
    correndo: false,
    passo: 0,
    pernada: 0,
    giro: 0,
    segurando: false,
    passosErva: 0,
    fade: 0,
    fadeDir: 0,
    fadeCb: null,
    transicao: null,
    trilha: [],
    olhar: {},
    tempo: 0,
    animId: 0,
    ultimo: 0,
    ultimoAviso: "",
    ultimoAvisoEm: 0,
    focoId: null,

    ligar: function (canvas, hooks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hooks = hooks || {};
      this._bindInput();
      const self = this;
      window.addEventListener("resize", function () { self._resize(); });
      if (window.ResizeObserver && canvas.parentElement) {
        new ResizeObserver(function () { self._resize(); }).observe(canvas.parentElement);
      }
      this._resize();
    },

    pressionar: function (dir) {
      if (!dir) return;
      const i = this.pressionadas.indexOf(dir);
      if (i >= 0) this.pressionadas.splice(i, 1);
      this.pressionadas.push(dir);
    },

    soltar: function (dir) {
      if (!dir) {
        this.pressionadas = [];
        return;
      }
      const i = this.pressionadas.indexOf(dir);
      if (i >= 0) this.pressionadas.splice(i, 1);
    },

    setCorrer: function (ligado) {
      this.shift = !!ligado;
    },

    _bindInput: function () {
      const self = this;
      if (this._inputOk) return;
      this._inputOk = true;
      window.addEventListener("keydown", function (e) {
        if (e.key === "Shift") self.shift = true;
        if (!self.ativo || digitando(e) || e.ctrlKey || e.metaKey || e.altKey) return;
        if (self.hooks.bloqueado && self.hooks.bloqueado()) return;
        const dir = direcaoDaTecla(e);
        if (dir) {
          e.preventDefault();
          self.pressionar(dir);
          return;
        }
        const k = (e.key || "").toLowerCase();
        if ((k === "e" || k === "enter" || k === " ") && !e.repeat) {
          const foco = document.activeElement;
          if (k !== "e" && foco && foco.tagName === "BUTTON") return;
          e.preventDefault();
          self.interagir();
          return;
        }
        if (k === "tab" && !e.repeat) {
          e.preventDefault();
          self.trocarFrente();
        }
      });
      window.addEventListener("keyup", function (e) {
        if (e.key === "Shift") self.shift = false;
        const dir = direcaoDaTecla(e);
        if (dir) self.soltar(dir);
      });
      window.addEventListener("blur", function () {
        self.pressionadas = [];
        self.shift = false;
      });
    },

    _resize: function () {
      if (!this.canvas) return;
      const palco = this.canvas.parentElement;
      const r = palco ? palco.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight * 0.7 };
      if (r.width < 40 || r.height < 40) return;
      const escala = Math.max(2, Math.round(r.width / 420));
      const w = Math.floor(r.width / escala);
      const h = Math.floor(r.height / escala);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
        this._vinheta = null;
      }
      this.canvas.style.width = w * escala + "px";
      this.canvas.style.height = h * escala + "px";
    },

    entrar: function (estado) {
      if (this.animId) cancelAnimationFrame(this.animId);
      this.animId = 0;
      if (!estado.overworld) {
        const s = V.ZONAS.brumalva.spawn;
        estado.overworld = { zona: "brumalva", x: s.x, y: s.y, dir: s.dir };
      }
      const ow = estado.overworld;
      const zona = V.zonaPorId(ow.zona);
      ow.zona = zona.id;
      delete ow.fx; delete ow.fy; delete ow.tx; delete ow.ty;
      if (!V.tileAndavel(zona, ow.x, ow.y) || V.npcEm(zona.id, estado, ow.x, ow.y)) {
        ow.x = zona.spawn.x;
        ow.y = zona.spawn.y;
        ow.dir = zona.spawn.dir;
      }
      this.ativo = true;
      this.pressionadas = [];
      this.movendo = false;
      this.passo = 0;
      this.giro = 0;
      this.transicao = null;
      this.fade = 1;
      this.fadeDir = -1;
      this.fadeCb = null;
      if (this._zonaAtual !== zona.id) {
        this.trilha = [];
        this._zonaAtual = zona.id;
        this._banner(zona.nome);
      }
      this.focoId = null;
      this._resize();
      this.ultimo = performance.now();
      this._loop();
    },

    sair: function () {
      this.ativo = false;
      this.pressionadas = [];
      if (this.animId) cancelAnimationFrame(this.animId);
      this.animId = 0;
      this._prompt(null);
    },

    _estado: function () {
      return this.hooks && this.hooks.getEstado ? this.hooks.getEstado() : null;
    },

    _loop: function () {
      const self = this;
      if (!this.ativo) return;
      this.animId = requestAnimationFrame(function (t) {
        const dt = Math.min(0.05, Math.max(0, (t - self.ultimo) / 1000));
        self.ultimo = t;
        self._update(dt);
        self._draw();
        self._loop();
      });
    },

    _dirAtual: function () {
      return this.pressionadas.length ? this.pressionadas[this.pressionadas.length - 1] : null;
    },

    _avisar: function (texto) {
      const agora = performance.now();
      if (texto === this.ultimoAviso && agora - this.ultimoAvisoEm < 1500) return;
      this.ultimoAviso = texto;
      this.ultimoAvisoEm = agora;
      if (this.hooks.onAviso) this.hooks.onAviso(texto);
    },

    _update: function (dt) {
      this.tempo += dt;
      let estado = this._estado();
      if (!estado || !estado.overworld) return;
      if (this.transicao) {
        this.transicao.t += dt / 0.9;
        if (this.transicao.t >= 1 && !this.transicao.feito) {
          this.transicao.feito = true;
          if (this.hooks.onBatalha) this.hooks.onBatalha(this.transicao.id);
        }
        return;
      }
      if (this.fadeDir) {
        this.fade += this.fadeDir * dt * 3;
        if ((this.fadeDir > 0 && this.fade >= 1) || (this.fadeDir < 0 && this.fade <= 0)) {
          this.fade = this.fadeDir > 0 ? 1 : 0;
          this.fadeDir = 0;
          const cb = this.fadeCb;
          this.fadeCb = null;
          if (cb) cb();
        }
        if (this.fadeDir > 0) return;
      }
      if (this.hooks.bloqueado && this.hooks.bloqueado()) return;
      if (this.movendo) {
        this.passo += dt * (this.correndo ? VEL_CORRER : VEL_ANDAR);
        if (this.passo < 1) return;
        const sobra = this.passo - 1;
        this.movendo = false;
        this.passo = 0;
        if (!this._aposPasso()) return;
        estado = this._estado();
        const dir = this._dirAtual();
        if (dir && this._tentarMover(estado, dir)) this.passo = Math.min(sobra, 0.85);
        return;
      }
      const dir = this._dirAtual();
      if (!dir) {
        this.segurando = false;
        return;
      }
      if (dir !== estado.overworld.dir) estado.overworld.dir = dir;
      this.segurando = true;
      this._tentarMover(estado, dir);
    },

    _tentarMover: function (estado, dir) {
      const ow = estado.overworld;
      const zona = V.zonaPorId(ow.zona);
      const nx = ow.x + DX[dir];
      const ny = ow.y + DY[dir];
      ow.dir = dir;
      const portal = (zona.portais || []).find(function (p) { return p.x === nx && p.y === ny; });
      if (portal) {
        if (portal.requerFlag && !estado.flags[portal.requerFlag]) {
          this._avisar(portal.bloqueio || "Caminho fechado.");
          return false;
        }
        this._atravessarPortal(portal);
        return false;
      }
      if (V.npcEm(ow.zona, estado, nx, ny)) return false;
      if (!V.tileAndavel(zona, nx, ny)) return false;
      this.trilha.unshift({ x: ow.x, y: ow.y, dir: dir });
      if (this.trilha.length > MAX_SEGUIDORES + 1) this.trilha.length = MAX_SEGUIDORES + 1;
      ow.fx = ow.x;
      ow.fy = ow.y;
      ow.tx = nx;
      ow.ty = ny;
      this.movendo = true;
      this.correndo = this.shift;
      this.pernada = (this.pernada + 1) % 2;
      this.passo = 0;
      return true;
    },

    _atravessarPortal: function (portal) {
      const self = this;
      this.pressionadas = [];
      this.fade = 0;
      this.fadeDir = 1;
      this.fadeCb = function () {
        const estado = self._estado();
        const ow = estado.overworld;
        ow.zona = portal.para;
        ow.x = portal.tx;
        ow.y = portal.ty;
        ow.dir = portal.dir || "baixo";
        estado.cena = V.cenaHubDeZona(portal.para);
        if (V.marcarMapaZona) V.marcarMapaZona(estado, portal.para);
        self.trilha = [];
        self._zonaAtual = portal.para;
        self.passosErva = 0;
        if (V.audio && V.audio.tocar) V.audio.tocar("portal");
        if (self.hooks.persistir) self.hooks.persistir();
        if (self.hooks.onHud) self.hooks.onHud();
        self._banner(V.zonaPorId(portal.para).nome);
        self.fadeDir = -1;
      };
    },

    _aposPasso: function () {
      let estado = this._estado();
      const ow = estado.overworld;
      ow.x = ow.tx;
      ow.y = ow.ty;
      delete ow.fx; delete ow.fy; delete ow.tx; delete ow.ty;
      const mudouFase = V.avancarCiclo ? V.avancarCiclo(estado, this.correndo ? 2 : 1) : null;
      if (this.hooks.persistir) this.hooks.persistir();
      estado = this._estado();
      if (this.hooks.onHud) this.hooks.onHud();
      if (this.hooks.onPasso) this.hooks.onPasso(this.correndo);
      if (mudouFase) this._banner(mudouFase);
      const zona = V.zonaPorId(estado.overworld.zona);
      if (V.tileErva(zona, estado.overworld.x, estado.overworld.y) && (zona.encontros || []).length) {
        if (!estado.grupo || !estado.grupo.length) {
          this.passosErva = 0;
          this._avisar("Sem criatura no pacto a erva só farfalha. Fale com Maela.");
        } else {
          this.passosErva += 1;
          const chanceBase = zona.chanceEncontro || 0.12;
          const chance = V.chanceEncontroDificuldade
            ? V.chanceEncontroDificuldade(estado, chanceBase)
            : chanceBase;
          if (this.passosErva >= 2 && Math.random() < chance) {
            this.passosErva = 0;
            const lista = zona.encontros;
            this.iniciarBatalha(lista[Math.floor(Math.random() * lista.length)]);
            return false;
          }
        }
      } else {
        this.passosErva = 0;
        if (V.sortearEventoTrilha) {
          const texto = V.sortearEventoTrilha(estado);
          if (texto) {
            if (this.hooks.persistir) this.hooks.persistir();
            if (this.hooks.onHud) this.hooks.onHud();
            this._avisar(texto);
          }
        }
      }
      return true;
    },

    trocarFrente: function () {
      const estado = this._estado();
      if (!estado || !estado.grupo || estado.grupo.length < 2) {
        this._avisar("Só há uma pessoa no grupo.");
        return;
      }
      let idx = (estado.ativo || 0) + 1;
      if (idx >= estado.grupo.length) idx = 0;
      estado.ativo = idx;
      const p = estado.grupo[idx];
      if (this.hooks.persistir) this.hooks.persistir();
      if (this.hooks.onHud) this.hooks.onHud();
      this._avisar((p && p.nome ? p.nome : "Uma criatura") + " entra em campo.");
    },

    iniciarBatalha: function (id) {
      if (this.transicao) return;
      this.pressionadas = [];
      this.transicao = { t: 0, id: id, feito: false };
      this._prompt(null);
      if (V.audio && V.audio.tocar) V.audio.tocar("magia");
    },

    interagir: function () {
      const estado = this._estado();
      if (!estado || !estado.overworld || this.movendo || this.transicao || this.fadeDir > 0) return;
      if (this.hooks.bloqueado && this.hooks.bloqueado()) return;
      const ow = estado.overworld;
      const npc = V.npcAdjacente(ow.zona, estado, ow.x, ow.y, ow.dir);
      if (npc) {
        this.olhar[npc.id] = OPOSTO[ow.dir];
        this.pressionadas = [];
        const acao = npc.interagir(estado);
        if (acao && this.hooks.onInteracao) this.hooks.onInteracao(acao, npc);
        return;
      }
      const fx = ow.x + DX[ow.dir];
      const fy = ow.y + DY[ow.dir];
      const zona = V.zonaPorId(ow.zona);
      const portalFrente = V.portalEm ? V.portalEm(zona, fx, fy) : (zona.portais || []).find(function (p) {
        return p.x === fx && p.y === fy;
      });
      if (portalFrente) {
        if (portalFrente.requerFlag && !estado.flags[portalFrente.requerFlag]) {
          this._avisar(portalFrente.bloqueio || "Caminho fechado.");
          return;
        }
        this.pressionadas = [];
        if (V.tutorial) V.tutorial.evento("interagiu");
        this._atravessarPortal(portalFrente);
        return;
      }
      const chave = ow.zona + ":" + fx + ":" + fy;
      if (V.tileFlor(zona, fx, fy) && V.colherMundo) {
        this.pressionadas = [];
        const texto = V.colherMundo(estado, "flor", chave);
        if (this.hooks.persistir) this.hooks.persistir();
        if (this.hooks.onHud) this.hooks.onHud();
        this._avisar(texto);
        return;
      }
      if (V.tileAgua(zona, fx, fy) && V.colherMundo) {
        this.pressionadas = [];
        const texto = V.colherMundo(estado, "agua", chave);
        if (this.hooks.persistir) this.hooks.persistir();
        if (this.hooks.onHud) this.hooks.onHud();
        this._avisar(texto);
        return;
      }
      this._avisar("Nada à frente. Flores e água dão coleta; pessoas pedem E de frente.");
    },

    _banner: function (texto) {
      const el = document.getElementById("ow-banner");
      if (!el) return;
      el.textContent = texto;
      el.classList.remove("mostrar");
      void el.offsetWidth;
      el.classList.add("mostrar");
    },

    _prompt: function (npc, estado) {
      const rotulo = npc
        ? (npc.porta ? npc.rotulo : V.rotuloInteracao(npc, estado))
        : null;
      const id = npc ? npc.id + "|" + rotulo : null;
      if (id === this.focoId) return;
      this.focoId = id;
      const el = document.getElementById("ow-prompt");
      if (!el) return;
      if (!npc) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      el.querySelector("span").textContent = rotulo;
    },

    _posPlayer: function (ow) {
      if (this.movendo && ow.fx != null) {
        const t = this.passo;
        return { x: ow.fx + (ow.tx - ow.fx) * t, y: ow.fy + (ow.ty - ow.fy) * t };
      }
      return { x: ow.x, y: ow.y };
    },

    _seguidores: function (estado, pos) {
      const lista = [];
      const comp = (estado.grupo || []).slice(0, MAX_SEGUIDORES);
      const t = this.movendo ? this.passo : 1;
      for (let i = 0; i < comp.length; i++) {
        const alvo = this.trilha[i];
        if (!alvo) break;
        const de = this.trilha[i + 1] || alvo;
        const x = this.movendo ? de.x + (alvo.x - de.x) * t : alvo.x;
        const y = this.movendo ? de.y + (alvo.y - de.y) * t : alvo.y;
        if (Math.abs(x - pos.x) < 0.5 && Math.abs(y - pos.y) < 0.5) continue;
        let dir = alvo.dir;
        if (de.x !== alvo.x || de.y !== alvo.y) {
          dir = de.x < alvo.x ? "direita" : de.x > alvo.x ? "esquerda" : de.y < alvo.y ? "baixo" : "cima";
        }
        lista.push({ x: x, y: y, dir: dir, sprite: comp[i].sprite || comp[i].uid });
      }
      return lista;
    },

    _draw: function () {
      const ctx = this.ctx;
      const cv = this.canvas;
      const estado = this._estado();
      if (!ctx || !cv || !estado || !estado.overworld || !V.pixel) return;
      const P = V.pixel;
      const T = P.T;
      const self = this;
      const t = this.tempo;
      const ow = estado.overworld;
      const zona = V.zonaPorId(ow.zona);
      const pal = P.PALETA[zona.bioma] || P.PALETA.vila;
      const W = cv.width;
      const H = cv.height;
      const mapW = zona.tiles[0].length * T;
      const mapH = zona.tiles.length * T;
      const pos = this._posPlayer(ow);
      ctx.imageSmoothingEnabled = false;

      let camX = pos.x * T + T / 2 - W / 2;
      let camY = pos.y * T + T / 2 - H / 2;
      camX = mapW <= W ? (mapW - W) / 2 : Math.max(0, Math.min(mapW - W, camX));
      camY = mapH + 14 <= H ? (mapH - 14 - H) / 2 + 7 : Math.max(-14, Math.min(mapH - H, camY));
      camX = Math.round(camX);
      camY = Math.round(camY);

      ctx.fillStyle = pal.fundo;
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(P.chao(zona), -camX, -camY);

      const largura = zona.tiles[0].length;
      const altura = zona.tiles.length;
      const x0 = Math.max(0, Math.floor(camX / T) - 1);
      const x1 = Math.min(largura - 1, Math.ceil((camX + W) / T) + 1);
      const y0 = Math.max(0, Math.floor(camY / T) - 1);
      const y1 = Math.min(altura - 1, Math.ceil((camY + H) / T) + 2);

      const desenhos = [];
      const luzes = [];
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const tl = zona.tiles[y][x];
          if (tl === "~") P.brilhoAgua(ctx, zona, x, y, x * T - camX, y * T - camY, t);
          else if (P.ALTOS[tl]) desenhos.push({ y: y, ordem: 0, x: x });
          if (tl === "L") luzes.push([x * T - camX + 8, y * T - camY - 1, "rgba(255,150,60,A)", 34, 0.3 + 0.06 * Math.sin(t * 9 + x)]);
        }
      }

      (zona.portais || []).forEach(function (p) {
        if (p.porta) return;
        const aberto = !p.requerFlag || estado.flags[p.requerFlag];
        P.seta(ctx, p.x * T - camX, p.y * T - camY, p.y === 0 ? "cima" : p.y === altura - 1 ? "baixo" : p.x === 0 ? "esquerda" : "direita",
          aberto ? "#ffe9a8" : "rgba(40,30,30,0.55)", t);
      });

      const npcs = V.npcsVisiveis(ow.zona, estado);
      npcs.forEach(function (npc) { desenhos.push({ y: npc.y, ordem: 1, npc: npc }); });
      this._seguidores(estado, pos).forEach(function (s) { desenhos.push({ y: s.y, ordem: 1, seg: s }); });
      desenhos.push({ y: pos.y, ordem: 2, heroi: true });
      desenhos.sort(function (a, b) { return a.y - b.y || a.ordem - b.ordem; });

      const livre = !this.movendo && !this.transicao && !(this.hooks.bloqueado && this.hooks.bloqueado());
      let foco = livre ? V.npcAdjacente(ow.zona, estado, ow.x, ow.y, ow.dir) : null;
      if (!foco && livre) {
        const fx = ow.x + DX[ow.dir];
        const fy = ow.y + DY[ow.dir];
        const porta = (zona.portais || []).find(function (p) { return p.porta && p.x === fx && p.y === fy; });
        if (porta) {
          const dest = V.zonaPorId(porta.para);
          const saindo = !!(zona.interior);
          foco = {
            id: "porta:" + porta.para,
            porta: true,
            rotulo: saindo ? "Sair" : ("Entrar — " + (dest.nome || "casa")),
          };
        }
      }
      this._prompt(foco, estado);
      const marcas = [];

      function desenharAtor(img, px, py, flutua) {
        const cx = px * T - camX + 8;
        const base = py * T - camY + 15;
        P.sombra(ctx, cx, base, Math.min(14, Math.max(8, Math.round(img.width * 0.65))));
        const sobe = flutua ? 3 + Math.round(Math.sin(t * 3 + px) * 1.5) : 0;
        ctx.drawImage(img, Math.round(cx - img.width / 2), Math.round(base - img.height + 1 - sobe));
        const tx = Math.round(px);
        const ty = Math.round(py);
        if (V.tileErva(zona, tx, ty)) P.ervaFrente(ctx, zona, tx * T - camX, ty * T - camY);
        return { cx: cx, topo: base - img.height - sobe };
      }

      desenhos.forEach(function (d) {
        if (d.x != null) {
          P.alto(ctx, zona, d.x, d.y, d.x * T - camX, d.y * T - camY, t);
          return;
        }
        if (d.npc) {
          const npc = d.npc;
          const n = P.quadros(npc.sprite);
          const quadro = n > 1 ? Math.floor(t * (n === 3 ? 7 : 2.5) + npc.x) % n : 0;
          const img = P.ator(npc.sprite, self.olhar[npc.id] || "baixo", quadro);
          if (!img) return;
          const r = desenharAtor(img, npc.x, npc.y, npc.sprite === "estilhaco");
          if (foco && foco.id === npc.id) marcas.push(["balao", r.cx, r.topo - 12 + Math.round(Math.sin(t * 6))]);
          else if (npc.missao && npc.missao(estado)) marcas.push(["missao", r.cx, r.topo - 12 + Math.round(Math.sin(t * 4) * 1.5)]);
          const l = LUZES[npc.sprite];
          if (l) luzes.push([r.cx, npc.y * T - camY + 6, l[0], l[1], 0.32 + 0.06 * Math.sin(t * 7 + npc.x)]);
          return;
        }
        if (d.seg) {
          const s = d.seg;
          const humano = P.ehHumano(s.sprite);
          const quadro = humano
            ? (self.movendo && self.passo < 0.5 ? 1 + ((self.pernada + 1) % 2) : 0)
            : Math.floor(t * 4) % 2;
          const img = P.ator(s.sprite, s.dir, quadro);
          if (img) {
            desenharAtor(img, s.x, s.y, false);
            const l = LUZES[(s.sprite === "cinabre") ? "brasca" : s.sprite];
            if (l) luzes.push([s.x * T - camX + 8, s.y * T - camY + 6, l[0], l[1], 0.28]);
          }
          return;
        }
        const quadro = self.movendo && self.passo < 0.5 ? 1 + self.pernada : 0;
        const img = P.ator("heroi", ow.dir, quadro);
        const r = desenharAtor(img, pos.x, pos.y, false);
        if (self.transicao && self.transicao.t < 0.4) marcas.push(["balao", r.cx, r.topo - 12]);
      });

      // clima do bioma
      if (zona.bioma === "vila") {
        ctx.fillStyle = "rgba(255,150,80,0.08)";
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 10; i++) {
          const a = (Math.sin(t * 2.2 + i * 1.7) + 1) / 2;
          ctx.fillStyle = "rgba(246,240,160," + (a * 0.8).toFixed(2) + ")";
          ctx.fillRect(Math.round(((i * 89.3 + Math.sin(t * 0.4 + i) * 20) % W + W) % W), Math.round(((i * 47.1 + Math.cos(t * 0.5 + i) * 10) % H + H) % H), 1, 1);
        }
      } else if (zona.bioma === "bosque") {
        ctx.fillStyle = "rgba(20,50,70,0.2)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(220,235,240,0.07)";
        for (let i = 0; i < 6; i++) {
          const fx = ((i * 97 + t * 5 * (1 + (i % 3))) % (W + 140)) - 70;
          const fy = (i * 53) % H + 10;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 55, 12, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (zona.bioma === "ruina") {
        ctx.fillStyle = "rgba(90,90,110,0.12)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(235,232,210,0.55)";
        for (let i = 0; i < 24; i++) {
          ctx.fillRect(Math.round((i * 73.1 + t * 4 * ((i % 3) + 1)) % W), Math.round(((i * 41.7 + Math.sin(t + i) * 6) % H + H) % H), 1, 1);
        }
      } else if (zona.bioma === "castelo") {
        ctx.fillStyle = "rgba(20,0,35,0.32)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(255,154,74,0.75)";
        for (let i = 0; i < 18; i++) {
          ctx.fillRect(Math.round(((i * 61.3 + Math.sin(t * 0.7 + i) * 8) % W + W) % W), Math.round(H - ((t * 12 * (1 + (i % 3)) + i * 37) % (H + 10))), 1, 1);
        }
      } else if (zona.bioma === "campo") {
        ctx.fillStyle = "rgba(255,220,120,0.08)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(240,230,180,0.35)";
        for (let i = 0; i < 14; i++) {
          ctx.fillRect(Math.round(((i * 71.3 + t * 8 * (1 + (i % 2))) % W + W) % W), Math.round(((i * 39.1 + Math.sin(t + i) * 4) % H + H) % H), 1, 1);
        }
      } else if (zona.bioma === "costa") {
        ctx.fillStyle = "rgba(40,80,110,0.16)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(180,220,240,0.25)";
        for (let i = 0; i < 10; i++) {
          const fx = ((i * 53 + t * 10) % (W + 40)) - 20;
          ctx.fillRect(Math.round(fx), Math.round(H * 0.55 + Math.sin(t * 2 + i) * 3), 18, 1);
        }
      } else if (zona.bioma === "mina") {
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(120,200,230,0.45)";
        for (let i = 0; i < 12; i++) {
          ctx.fillRect(Math.round(((i * 67.1 + Math.sin(t * 0.5 + i) * 6) % W + W) % W), Math.round(((i * 43.3 + t * 2) % H + H) % H), 1, 1);
        }
      }
      // ciclo dia/noite
      const fase = V.faseDoDia ? V.faseDoDia(estado) : 1;
      const tintas = [
        "rgba(255,210,140,0.1)",
        "rgba(255,255,255,0)",
        "rgba(60,80,140,0.18)",
        "rgba(8,16,40,0.34)",
      ];
      if (tintas[fase]) {
        ctx.fillStyle = tintas[fase];
        ctx.fillRect(0, 0, W, H);
      }
      if (fase === 3) {
        ctx.fillStyle = "rgba(240,240,210,0.7)";
        for (let i = 0; i < 16; i++) {
          ctx.fillRect(Math.round(((i * 83.1 + t * 1.2) % W + W) % W), Math.round(((i * 57.3 + Math.sin(t * 0.3 + i) * 4) % H + H) % H), 1, 1);
        }
      }
      luzes.forEach(function (l) { P.luz(ctx, l[0], l[1], l[3], l[2], l[4]); });
      if (!this._vinheta) {
        const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,0.45)");
        this._vinheta = g;
      }
      ctx.fillStyle = this._vinheta;
      ctx.fillRect(0, 0, W, H);

      marcas.forEach(function (m) {
        if (m[0] === "balao") P.balao(ctx, m[1], m[2]);
        else P.marcaMissao(ctx, m[1], m[2]);
      });

      if (this.fade > 0) {
        ctx.fillStyle = "rgba(0,0,0," + Math.min(1, this.fade).toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
      }
      if (this.transicao) {
        const p = this.transicao.t;
        if (p < 0.4) {
          if (Math.floor(p * 22) % 2 === 0) {
            ctx.fillStyle = "rgba(255,255,255,0.55)";
            ctx.fillRect(0, 0, W, H);
          }
        } else {
          const q = Math.min(1, (p - 0.4) / 0.55);
          const faixas = 10;
          const fh = Math.ceil(H / faixas);
          ctx.fillStyle = "#000";
          for (let i = 0; i < faixas; i++) {
            const w = Math.ceil(W * q);
            ctx.fillRect(i % 2 ? W - w : 0, i * fh, w, fh);
          }
        }
      }
    },
  };

  V.cenaHubDeZona = function (zona) {
    const z = V.ZONAS && V.ZONAS[zona];
    if (z && z.interior) return z.hub || "praca";
    return ({
      brumalva: "praca",
      bosque: "mata_trilha",
      campo: "campo_estrada",
      costa: "costa_praia",
      ruinas: "ruinas_entrada",
      minas: "minas_galeria",
      castelo: "castelo_portao",
    })[zona] || "praca";
  };
})();
