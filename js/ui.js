(function () {
  const V = (window.Valdria = window.Valdria || {});

  V.ui = {
    pauseAberto: false,
    configAberto: false,
  };

  function $(id) { return document.getElementById(id); }

  V.ui.abrirPause = function (contexto) {
    const overlay = $("overlay-pause");
    if (!overlay) return;
    if (V.audio) V.audio.tocar("abrirMenu");
    V.ui.pauseAberto = true;
    overlay.hidden = false;
    overlay.dataset.contexto = contexto || "jogo";
    const estado = V._estadoRef;
    const sub = $("pause-diff");
    if (sub) {
      if (estado && V.nomeDificuldade) {
        sub.hidden = false;
        sub.textContent = "Dificuldade: " + V.nomeDificuldade(estado);
      } else {
        sub.hidden = true;
        sub.textContent = "";
      }
    }
    const btnLoja = $("pause-loja");
    if (btnLoja) {
      const tem = estado && V.lojasNaCena && V.lojasNaCena(estado).length > 0;
      btnLoja.hidden = !tem || contexto === "batalha";
    }
    const btnMapa = $("pause-mapa");
    if (btnMapa) btnMapa.hidden = contexto === "batalha";
    const btnInv = $("pause-inventario");
    if (btnInv) btnInv.hidden = contexto === "batalha";
    const btnAp = $("pause-aparencia");
    if (btnAp) btnAp.hidden = contexto === "batalha";
    const btnSalvar = $("pause-salvar");
    if (btnSalvar) btnSalvar.hidden = contexto === "batalha";
    const primeiro = overlay.querySelector("button:not([hidden])");
    if (primeiro) primeiro.focus();
  };

  document.addEventListener("keydown", function (e) {
    if (!V.ui.pauseAberto || V.ui.configAberto) return;
    const k = (e.key || "").toLowerCase();
    const passo = { arrowup: -1, w: -1, arrowdown: 1, s: 1 }[k];
    if (!passo) return;
    e.preventDefault();
    const botoes = Array.from($("overlay-pause").querySelectorAll("button:not([hidden])"));
    if (!botoes.length) return;
    const i = botoes.indexOf(document.activeElement);
    botoes[(i + passo + botoes.length) % botoes.length].focus();
    if (V.audio && V.audio.tocar) V.audio.tocar("clique");
  });

  V.ui.fecharPause = function () {
    const overlay = $("overlay-pause");
    if (!overlay) return;
    V.ui.pauseAberto = false;
    overlay.hidden = true;
  };

  V.ui.abrirConfig = function () {
    const overlay = $("overlay-config");
    if (!overlay) return;
    V.ui.configAberto = true;
    overlay.hidden = false;
    V.ui.preencherConfig();
    const primeiro = overlay.querySelector("button, select, input");
    if (primeiro) primeiro.focus();
  };

  V.ui.fecharConfig = function () {
    const overlay = $("overlay-config");
    if (!overlay) return;
    V.ui.configAberto = false;
    overlay.hidden = true;
  };

  V.ui.preencherConfig = function () {
    const d = V.config.dados;
    const vol = $("cfg-volume");
    const volMus = $("cfg-volume-musica");
    const sfx = $("cfg-sfx");
    const musica = $("cfg-musica");
    const qual = $("cfg-qualidade");
    const esc = $("cfg-escala");
    const idi = $("cfg-idioma");
    const vel = $("cfg-vel");
    const dicas = $("cfg-dicas");
    const conf = $("cfg-confirmar");
    const contraste = $("cfg-contraste");
    const motion = $("cfg-motion");
    const diff = $("cfg-dificuldade");
    if (vol) vol.value = d.volume;
    if (volMus) volMus.value = d.volumeMusica != null ? d.volumeMusica : 55;
    if (sfx) sfx.checked = d.sfx;
    if (musica) musica.checked = d.musica !== false;
    if (qual) qual.value = d.qualidade;
    if (esc) esc.value = String(d.escalaUi);
    if (idi) idi.value = d.idioma;
    if (vel) vel.value = d.velocidadeTexto;
    if (dicas) dicas.checked = d.dicas;
    if (conf) conf.checked = d.confirmarSaida;
    if (contraste) contraste.checked = d.altoContraste;
    if (motion) motion.checked = d.reduzirMotion;
    if (diff) {
      const estado = V._estadoRef;
      diff.value = (estado && estado.dificuldade) || d.dificuldadePreferida || "normal";
    }
    const touch = $("cfg-touch");
    if (touch) {
      touch.checked = d.controlesTouch === true || (d.controlesTouch == null && V.mobile && V.mobile.deveMostrar && V.mobile.deveMostrar());
    }
  };

  V.ui.lerConfigDoForm = function () {
    V.config.set("volume", Number($("cfg-volume").value));
    if ($("cfg-volume-musica")) V.config.set("volumeMusica", Number($("cfg-volume-musica").value));
    V.config.set("sfx", $("cfg-sfx").checked);
    if ($("cfg-musica")) V.config.set("musica", $("cfg-musica").checked);
    V.config.set("qualidade", $("cfg-qualidade").value);
    V.config.set("escalaUi", Number($("cfg-escala").value));
    V.config.set("idioma", $("cfg-idioma").value);
    V.config.set("velocidadeTexto", $("cfg-vel").value);
    if ($("cfg-dificuldade")) {
      const id = V.normalizarDificuldade
        ? V.normalizarDificuldade($("cfg-dificuldade").value)
        : $("cfg-dificuldade").value;
      V.config.set("dificuldadePreferida", id);
    }
    V.config.set("dicas", $("cfg-dicas").checked);
    V.config.set("confirmarSaida", $("cfg-confirmar").checked);
    V.config.set("altoContraste", $("cfg-contraste").checked);
    V.config.set("reduzirMotion", $("cfg-motion").checked);
    if ($("cfg-touch")) {
      const touchOn = $("cfg-touch").checked;
      V.config.set("controlesTouch", touchOn);
      if (V.mobile) {
        V.mobile.forcar = touchOn;
        V.mobile.atualizar();
      }
    }
  };

  V.ui.toggleTelaCheia = function () {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function () { /* ignore */ });
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };
})();
