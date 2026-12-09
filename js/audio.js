(function () {
  const V = (window.Valdria = window.Valdria || {});
  let ctx = null;
  let mudo = false;
  let volumeSfx = 0.8;
  let volumeMusica = 0.55;
  let sfx = true;
  let musicaOn = true;
  let temaAtual = null;
  let musicaGain = null;
  let musicaNos = [];
  let agendaTimer = null;
  let proximoBeat = 0;
  let passoContador = 0;

  try {
    mudo = localStorage.getItem("valdria-mudo") === "1";
  } catch (erro) {
    mudo = false;
  }

  function garantir() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    if (!musicaGain && ctx) {
      musicaGain = ctx.createGain();
      musicaGain.gain.value = 0.0001;
      musicaGain.connect(ctx.destination);
    }
    return ctx;
  }

  function desbloquear() {
    try {
      if (!garantir()) return;
      if (ctx.state === "suspended") {
        const p = ctx.resume();
        if (p && p.catch) p.catch(function () { /* ok */ });
      }
      // Alguns navegadores só liberam áudio após um buffer tocar no gesto do usuário.
      if (ctx && ctx.state === "running" && !desbloquear._ping) {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        desbloquear._ping = true;
      }
    } catch (e) { /* ok */ }
  }

  function ganhoSfx(base) {
    if (mudo || !sfx) return 0.0001;
    return Math.max(0.0001, (base || 0.05) * Math.max(0.15, volumeSfx) * 1.35);
  }

  function ganhoMusicaAlvo() {
    if (mudo || !musicaOn) return 0.0001;
    return Math.max(0.0001, 0.28 * Math.max(0.12, volumeMusica));
  }

  function tom(freq, quando, duracao, tipo, ganho) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    const filtro = ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = Math.min(4200, freq * 4);
    osc.type = tipo || "triangle";
    osc.frequency.setValueAtTime(freq, quando);
    const g = ganhoSfx(ganho);
    vol.gain.setValueAtTime(Math.max(0.0001, g), quando);
    vol.gain.exponentialRampToValueAtTime(0.001, quando + duracao);
    osc.connect(filtro);
    filtro.connect(vol);
    vol.connect(ctx.destination);
    osc.start(quando);
    osc.stop(quando + duracao + 0.02);
  }

  function ruido(quando, duracao, ganho, tipoFiltro, freq) {
    if (!ctx) return;
    const n = Math.max(1, Math.floor(ctx.sampleRate * duracao));
    const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < n; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filtro = ctx.createBiquadFilter();
    filtro.type = tipoFiltro || "bandpass";
    filtro.frequency.value = freq || 800;
    filtro.Q.value = 0.8;
    const vol = ctx.createGain();
    const g = ganhoSfx(ganho);
    vol.gain.setValueAtTime(g, quando);
    vol.gain.exponentialRampToValueAtTime(0.001, quando + duracao);
    src.connect(filtro);
    filtro.connect(vol);
    vol.connect(ctx.destination);
    src.start(quando);
    src.stop(quando + duracao + 0.02);
  }

  const RECEITAS = {
    clique: function (t) { tom(620, t, 0.035, "triangle", 0.016); },
    abrirMenu: function (t) { tom(240, t, 0.08, "sine", 0.022); tom(360, t + 0.05, 0.1, "triangle", 0.018); },
    aviso: function (t) { tom(392, t, 0.07, "sine", 0.018); tom(523, t + 0.06, 0.09, "triangle", 0.014); },
    entrarBatalha: function (t) {
      ruido(t, 0.16, 0.03, "lowpass", 280);
      tom(110, t, 0.18, "sawtooth", 0.03);
      tom(165, t + 0.08, 0.16, "square", 0.024);
      tom(220, t + 0.18, 0.22, "triangle", 0.026);
    },
    eficaz: function (t) { tom(660, t, 0.06, "square", 0.028); tom(880, t + 0.05, 0.1, "triangle", 0.024); tom(1175, t + 0.12, 0.12, "sine", 0.02); },
    golpe: function (t) {
      ruido(t, 0.08, 0.028, "bandpass", 420);
      tom(180, t, 0.12, "sawtooth", 0.04);
      tom(90, t, 0.14, "square", 0.026);
    },
    magia: function (t) { tom(440, t, 0.1, "triangle", 0.034); tom(660, t + 0.08, 0.14, "sine", 0.03); },
    cura: function (t) { tom(523, t, 0.1, "sine", 0.034); tom(659, t + 0.09, 0.12, "sine", 0.03); tom(784, t + 0.18, 0.16, "sine", 0.026); },
    dano: function (t) { tom(140, t, 0.12, "square", 0.034); },
    vitoria: function (t) { [523, 659, 784, 1046].forEach(function (f, i) { tom(f, t + i * 0.12, 0.18, "triangle", 0.034); }); },
    derrota: function (t) { tom(294, t, 0.22, "sine", 0.034); tom(176, t + 0.2, 0.32, "sine", 0.034); },
    erro: function (t) { tom(196, t, 0.08, "square", 0.026); },
    compra: function (t) { tom(660, t, 0.08, "triangle", 0.03); tom(880, t + 0.07, 0.1, "sine", 0.026); },
    critico: function (t) { tom(740, t, 0.06, "square", 0.034); tom(980, t + 0.05, 0.1, "triangle", 0.03); },
    nivel: function (t) { [523, 659, 784].forEach(function (f, i) { tom(f, t + i * 0.09, 0.14, "sine", 0.03); }); },
    evolucao: function (t) {
      [392, 494, 587, 740, 880].forEach(function (f, i) { tom(f, t + i * 0.1, 0.2, "triangle", 0.03); });
      tom(1175, t + 0.55, 0.35, "sine", 0.028);
    },
    passo: function (t) { ruido(t, 0.04, 0.012, "lowpass", 180); tom(90, t, 0.04, "sine", 0.008); },
    portal: function (t) {
      tom(220, t, 0.18, "sine", 0.024);
      tom(330, t + 0.1, 0.22, "triangle", 0.022);
      tom(440, t + 0.22, 0.28, "sine", 0.02);
    },
    dialogo: function (t) { tom(480, t, 0.045, "triangle", 0.012); },
    salvar: function (t) { tom(523, t, 0.08, "sine", 0.02); tom(659, t + 0.08, 0.12, "triangle", 0.018); },
    captura: function (t) {
      tom(392, t, 0.08, "sine", 0.028);
      tom(523, t + 0.1, 0.1, "triangle", 0.026);
      tom(659, t + 0.22, 0.14, "sine", 0.03);
      ruido(t + 0.08, 0.12, 0.016, "bandpass", 900);
    },
  };

  // Temas procedurais: pads + arpejos leves (sem arquivos externos).
  const TEMAS = {
    titulo: {
      bpm: 68,
      compassos: 4,
      pad: [
        { f: 110, tipo: "sine", g: 0.045 },
        { f: 164.81, tipo: "triangle", g: 0.028 },
        { f: 196, tipo: "sine", g: 0.02 },
      ],
      melodia: [
        { beat: 0, f: 329.63, d: 0.9 },
        { beat: 1.5, f: 392, d: 0.7 },
        { beat: 3, f: 349.23, d: 0.8 },
        { beat: 4.5, f: 293.66, d: 1.1 },
        { beat: 6.5, f: 261.63, d: 1.2 },
        { beat: 8, f: 329.63, d: 0.8 },
        { beat: 9.5, f: 440, d: 1.0 },
        { beat: 11.5, f: 392, d: 1.4 },
      ],
      arpejo: [220, 261.63, 329.63, 392],
    },
    overworld: {
      bpm: 84,
      compassos: 4,
      pad: [
        { f: 98, tipo: "sine", g: 0.04 },
        { f: 146.83, tipo: "triangle", g: 0.022 },
        { f: 196, tipo: "sine", g: 0.016 },
      ],
      melodia: [
        { beat: 0, f: 392, d: 0.55 },
        { beat: 1, f: 440, d: 0.45 },
        { beat: 2, f: 349.23, d: 0.7 },
        { beat: 4, f: 329.63, d: 0.55 },
        { beat: 5, f: 392, d: 0.55 },
        { beat: 6.5, f: 493.88, d: 0.8 },
        { beat: 8, f: 440, d: 0.6 },
        { beat: 9.5, f: 349.23, d: 0.7 },
        { beat: 11, f: 329.63, d: 1.1 },
      ],
      arpejo: [196, 246.94, 293.66, 349.23],
    },
    batalha: {
      bpm: 118,
      compassos: 4,
      pad: [
        { f: 73.42, tipo: "sawtooth", g: 0.02 },
        { f: 110, tipo: "square", g: 0.012 },
        { f: 146.83, tipo: "triangle", g: 0.016 },
      ],
      melodia: [
        { beat: 0, f: 220, d: 0.28 },
        { beat: 0.5, f: 233.08, d: 0.28 },
        { beat: 1, f: 246.94, d: 0.35 },
        { beat: 2, f: 196, d: 0.35 },
        { beat: 3, f: 220, d: 0.28 },
        { beat: 4, f: 261.63, d: 0.35 },
        { beat: 5, f: 246.94, d: 0.28 },
        { beat: 6, f: 233.08, d: 0.28 },
        { beat: 7, f: 196, d: 0.45 },
        { beat: 8, f: 220, d: 0.28 },
        { beat: 9, f: 277.18, d: 0.4 },
        { beat: 10.5, f: 246.94, d: 0.55 },
      ],
      arpejo: [110, 130.81, 146.83, 164.81],
      percussao: true,
    },
  };

  function limparMusicaNos() {
    musicaNos.forEach(function (no) {
      try { no.stop(); } catch (e) { /* ok */ }
      try { no.disconnect(); } catch (e2) { /* ok */ }
    });
    musicaNos = [];
  }

  function pararAgenda() {
    if (agendaTimer) {
      clearTimeout(agendaTimer);
      agendaTimer = null;
    }
  }

  function notaMusica(freq, quando, duracao, tipo, ganho) {
    if (!ctx || !musicaGain) return;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    const filtro = ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = Math.min(2800, freq * 3.2);
    osc.type = tipo || "sine";
    osc.frequency.setValueAtTime(freq, quando);
    const g = Math.max(0.0001, ganho || 0.03);
    vol.gain.setValueAtTime(0.0001, quando);
    vol.gain.exponentialRampToValueAtTime(g, quando + 0.03);
    vol.gain.exponentialRampToValueAtTime(0.0001, quando + Math.max(0.05, duracao));
    osc.connect(filtro);
    filtro.connect(vol);
    vol.connect(musicaGain);
    osc.start(quando);
    osc.stop(quando + duracao + 0.05);
    musicaNos.push(osc);
  }

  function agendarBloco(tema, t0) {
    const beat = 60 / tema.bpm;
    const totalBeats = tema.compassos * 4;
    const durPad = totalBeats * beat;

    (tema.pad || []).forEach(function (p) {
      notaMusica(p.f, t0, durPad * 0.96, p.tipo, p.g);
      if (p.f * 2 < 900) notaMusica(p.f * 2, t0 + 0.02, durPad * 0.9, "sine", (p.g || 0.03) * 0.35);
    });

    (tema.melodia || []).forEach(function (n) {
      notaMusica(n.f, t0 + n.beat * beat, n.d * beat, "triangle", 0.034);
    });

    (tema.arpejo || []).forEach(function (f, i) {
      const quando = t0 + (i % 4) * beat + Math.floor(i / 4) * beat * 4;
      if (quando < t0 + durPad) notaMusica(f, quando, beat * 0.55, "sine", 0.016);
    });

    if (tema.percussao) {
      for (let b = 0; b < totalBeats; b += 1) {
        const quando = t0 + b * beat;
        if (b % 4 === 0) notaMusica(70, quando, 0.1, "sine", 0.04);
        else if (b % 2 === 0) notaMusica(180, quando, 0.05, "triangle", 0.012);
      }
    }
  }

  function loopMusica() {
    if (!temaAtual || !TEMAS[temaAtual] || !ctx) return;
    const tema = TEMAS[temaAtual];
    const beat = 60 / tema.bpm;
    const bloco = tema.compassos * 4 * beat;
    const agora = ctx.currentTime;
    while (proximoBeat < agora + 1.4) {
      agendarBloco(tema, proximoBeat);
      proximoBeat += bloco;
    }
    agendaTimer = setTimeout(loopMusica, 400);
  }

  function fadeMusica(para, ms) {
    if (!musicaGain || !ctx) return;
    const agora = ctx.currentTime;
    const alvo = Math.max(0.0001, para);
    musicaGain.gain.cancelScheduledValues(agora);
    musicaGain.gain.setValueAtTime(Math.max(0.0001, musicaGain.gain.value), agora);
    musicaGain.gain.linearRampToValueAtTime(alvo, agora + (ms || 600) / 1000);
  }

  function pararMusica(rapido) {
    pararAgenda();
    fadeMusica(0.0001, rapido ? 180 : 700);
    temaAtual = null;
    const atraso = rapido ? 220 : 780;
    setTimeout(function () {
      if (!temaAtual) limparMusicaNos();
    }, atraso);
  }

  function tocarTema(nome, forcar) {
    if (!musicaOn || mudo) {
      if (temaAtual) pararMusica(true);
      return;
    }
    if (!forcar && temaAtual === nome) return;
    if (!TEMAS[nome]) return;
    if (!garantir()) return;
    pararAgenda();
    limparMusicaNos();
    temaAtual = nome;
    proximoBeat = ctx.currentTime + 0.05;
    fadeMusica(ganhoMusicaAlvo(), 700);
    loopMusica();
  }

  function atualizarVolumes() {
    if (musicaGain && temaAtual) fadeMusica(ganhoMusicaAlvo(), 200);
    if ((mudo || !musicaOn) && temaAtual) pararMusica(true);
  }

  V.audio = {
    get mudo() { return mudo; },
    get temaAtual() { return temaAtual; },
    desbloquear: desbloquear,
    aplicarConfig: function (cfg) {
      mudo = !!cfg.mudo;
      volumeSfx = Math.max(0, Math.min(1, (cfg.volume || 0) / 100));
      volumeMusica = Math.max(0, Math.min(1, ((cfg.volumeMusica != null ? cfg.volumeMusica : 55) || 0) / 100));
      sfx = cfg.sfx !== false;
      musicaOn = cfg.musica !== false;
      atualizarVolumes();
      if (musicaOn && !mudo && temaAtual) tocarTema(temaAtual, true);
    },
    alternar: function () {
      mudo = !mudo;
      if (V.config && V.config.dados) {
        V.config.dados.mudo = mudo;
        V.config.salvar();
      } else {
        try { localStorage.setItem("valdria-mudo", mudo ? "1" : "0"); } catch (erro) { /* ok */ }
      }
      atualizarVolumes();
      if (!mudo && musicaOn && !temaAtual) {
        /* tema volta quando a tela pedir de novo */
      }
      return mudo;
    },
    tocar: function (nome) {
      if (mudo || !sfx || !RECEITAS[nome]) return;
      try {
        desbloquear();
        if (!garantir()) return;
        RECEITAS[nome](ctx.currentTime + 0.01);
      } catch (erro) { /* sem áudio o jogo continua */ }
    },
    tocarTema: function (nome) {
      try {
        desbloquear();
        tocarTema(nome);
      } catch (e) { /* ok */ }
    },
    pararMusica: function () {
      try { pararMusica(false); } catch (e) { /* ok */ }
    },
    passo: function (correndo) {
      if (mudo || !sfx) return;
      passoContador += 1;
      const cada = correndo ? 1 : 2;
      if (passoContador % cada !== 0) return;
      this.tocar("passo");
    },
  };

  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    window.addEventListener(ev, function () { desbloquear(); }, { once: false, passive: true });
  });
})();
