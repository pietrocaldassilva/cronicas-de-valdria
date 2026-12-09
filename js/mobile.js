(function () {
  const V = (window.Valdria = window.Valdria || {});

  function ehTouchPreferido() {
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return true;
    if (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) return true;
    return Math.min(window.innerWidth, window.innerHeight) < 820;
  }

  const MORTO = 0.28;
  const CORRER_AUTO = 0.82;

  function dirDoVetor(nx, ny, mag) {
    if (mag < MORTO) return null;
    if (Math.abs(nx) > Math.abs(ny)) return nx > 0 ? "direita" : "esquerda";
    return ny > 0 ? "baixo" : "cima";
  }

  V.mobile = {
    ativo: false,
    forcar: false,
    _dir: null,
    _ptr: null,
    _autoCorrer: false,

    deveMostrar: function () {
      if (this.forcar) return true;
      try {
        const cfg = V.config && V.config.dados;
        if (cfg && cfg.controlesTouch === false) return false;
        if (cfg && cfg.controlesTouch === true) return true;
      } catch (e) { /* ignore */ }
      return ehTouchPreferido();
    },

    atualizar: function () {
      const pad = document.getElementById("touch-pad");
      if (!pad) return;
      const mostrar = this.deveMostrar() && this.ativo;
      pad.hidden = !mostrar;
      document.documentElement.classList.toggle("modo-touch", mostrar);
      const batalha = document.getElementById("tela-batalha");
      if (batalha) batalha.classList.toggle("touch-batalha", mostrar);
      if (!mostrar) this._soltarStick();
    },

    ligarJogo: function (ligado) {
      this.ativo = !!ligado;
      this.atualizar();
    },

    ativarControles: function (ligado) {
      const on = ligado !== false;
      this.forcar = on;
      try {
        if (V.config) V.config.set("controlesTouch", on);
      } catch (e) { /* ignore */ }
      this.atualizar();
      return on;
    },

    _aplicarDir: function (dir) {
      if (!V.overworld) return;
      if (dir === this._dir) return;
      if (this._dir) V.overworld.soltar(this._dir);
      this._dir = dir;
      if (dir) V.overworld.pressionar(dir);
    },

    _setAutoCorrer: function (on) {
      if (this._autoCorrer === on) return;
      this._autoCorrer = on;
      const btn = document.getElementById("touch-correr");
      if (btn && btn.classList.contains("segurando")) return;
      if (V.overworld) V.overworld.setCorrer(on);
      if (btn) btn.classList.toggle("ativo", on || btn.classList.contains("segurando"));
    },

    _soltarStick: function () {
      this._ptr = null;
      this._aplicarDir(null);
      this._setAutoCorrer(false);
      const knob = document.getElementById("touch-stick-knob");
      const stick = document.getElementById("touch-stick");
      if (knob) {
        knob.style.transform = "translate(-50%, -50%)";
        knob.classList.remove("ativo");
      }
      if (stick) stick.classList.remove("ativo");
    },

    _moverStick: function (clientX, clientY) {
      const stick = document.getElementById("touch-stick");
      const knob = document.getElementById("touch-stick-knob");
      if (!stick || !knob) return;
      const rect = stick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const max = Math.min(rect.width, rect.height) * 0.36;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const mag = Math.sqrt(dx * dx + dy * dy) || 0.0001;
      const limitado = Math.min(mag, max);
      const nx = dx / mag;
      const ny = dy / mag;
      const px = nx * limitado;
      const py = ny * limitado;
      knob.style.transform = "translate(calc(-50% + " + px + "px), calc(-50% + " + py + "px))";
      knob.classList.add("ativo");
      stick.classList.add("ativo");
      const forca = limitado / max;
      this._aplicarDir(dirDoVetor(nx, ny, forca));
      this._setAutoCorrer(forca >= CORRER_AUTO);
    },

    _bind: function () {
      const self = this;
      if (this._ok) return;
      this._ok = true;
      const pad = document.getElementById("touch-pad");
      if (!pad) return;

      function ptrDown(el, fn) {
        el.addEventListener("pointerdown", function (e) {
          e.preventDefault();
          try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          fn(true, e);
        });
        el.addEventListener("pointerup", function (e) {
          e.preventDefault();
          fn(false, e);
        });
        el.addEventListener("pointercancel", function (e) {
          fn(false, e);
        });
        el.addEventListener("pointerleave", function (e) {
          if (e.buttons === 0) fn(false, e);
        });
        el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      }

      const stick = document.getElementById("touch-stick");
      if (stick) {
        stick.addEventListener("pointerdown", function (e) {
          if (e.button != null && e.button !== 0) return;
          e.preventDefault();
          self._ptr = e.pointerId;
          try { stick.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          self._moverStick(e.clientX, e.clientY);
        });
        stick.addEventListener("pointermove", function (e) {
          if (self._ptr == null || e.pointerId !== self._ptr) return;
          e.preventDefault();
          self._moverStick(e.clientX, e.clientY);
        });
        function fimStick(e) {
          if (self._ptr == null || (e && e.pointerId !== self._ptr)) return;
          if (e && e.preventDefault) e.preventDefault();
          self._soltarStick();
        }
        stick.addEventListener("pointerup", fimStick);
        stick.addEventListener("pointercancel", fimStick);
        stick.addEventListener("lostpointercapture", function () {
          if (self._ptr != null) self._soltarStick();
        });
        stick.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      }

      const correr = document.getElementById("touch-correr");
      if (correr) {
        ptrDown(correr, function (down) {
          correr.classList.toggle("ativo", down || self._autoCorrer);
          correr.classList.toggle("segurando", down);
          if (V.overworld) V.overworld.setCorrer(down || self._autoCorrer);
        });
      }

      const acao = document.getElementById("touch-acao");
      if (acao) {
        ptrDown(acao, function (down) {
          if (!down) return;
          acao.classList.add("ativo");
          setTimeout(function () { acao.classList.remove("ativo"); }, 120);
          if (V.overworld && V.overworld.ativo) V.overworld.interagir();
        });
      }

      const menu = document.getElementById("touch-menu");
      if (menu) {
        menu.addEventListener("click", function (e) {
          e.preventDefault();
          const btn = document.getElementById("btn-hk-menu") || document.getElementById("btn-pause");
          if (btn) btn.click();
        });
      }

      window.addEventListener("resize", function () { self.atualizar(); });
      if (window.matchMedia) {
        window.matchMedia("(pointer: coarse)").addEventListener("change", function () { self.atualizar(); });
      }
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) self._soltarStick();
      });
    },

    iniciar: function () {
      this._bind();
      this.atualizar();
    },
  };
})();
