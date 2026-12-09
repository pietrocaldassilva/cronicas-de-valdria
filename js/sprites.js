(function () {
  const V = (window.Valdria = window.Valdria || {});

  function svg(corpo) {
    return '<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">' + corpo + "</svg>";
  }

  const FIGURAS = {
    andarilho: svg('<path d="M60 18 a12 12 0 1 0 0.1 0z" fill="#e6c98a"/><path d="M40 46 h40 l8 40 h-56z" fill="#5c3a28"/><path d="M78 48 l24 8 -6 8 -16 -4z" fill="#c9ccd1"/><path d="M86 44 h4 v28 h-4z" fill="#d7dbe0"/>'),
    lira: svg('<path d="M58 16 a11 11 0 1 0 0.1 0z" fill="#e6c98a"/><path d="M70 20 q16 18 4 36" fill="none" stroke="#8a5a3c" stroke-width="4"/><path d="M42 44 h34 l6 40 h-46z" fill="#234c38"/><path d="M28 58 q20 -16 40 0" fill="none" stroke="#e6c98a" stroke-width="3"/>'),
    cinabre: svg('<ellipse cx="62" cy="62" rx="28" ry="14" fill="#3a241c"/><path d="M78 58 l22 4 -10 10z" fill="#e07a3d"/><path d="M48 48 l6 -16 8 14 8 -18 6 20z" fill="#e07a3d"/><circle cx="48" cy="58" r="3" fill="#f6e2a8"/>'),
    uivo: svg('<path d="M30 62 q20 -28 36 -6 q10 -24 28 2 q16 8 8 22 q-20 16 -40 8 q-22 6 -32 -8z" fill="#8d93a0"/><circle cx="78" cy="52" r="3" fill="#f6edd9"/><path d="M34 40 l6 -14 8 12z" fill="#d7dbe2"/>'),
    raiz: svg('<rect x="48" y="28" width="24" height="40" rx="8" fill="#6b4a2e"/><path d="M40 70 q20 20 40 0" fill="none" stroke="#234c38" stroke-width="6"/><circle cx="54" cy="44" r="3" fill="#c6f3c0"/><circle cx="68" cy="44" r="3" fill="#c6f3c0"/>'),
    relento: svg('<ellipse cx="60" cy="62" rx="28" ry="18" fill="#7aa8b8"/><ellipse cx="60" cy="48" rx="18" ry="16" fill="#7aa8b8"/><circle cx="52" cy="46" r="3" fill="#1a2a33"/><circle cx="68" cy="46" r="3" fill="#1a2a33"/><path d="M78 58 l16 2 -6 6z" fill="#4f7382"/>'),
    piril: svg('<ellipse cx="36" cy="48" rx="16" ry="22" fill="#ffd25a" opacity="0.85"/><ellipse cx="84" cy="48" rx="16" ry="22" fill="#ffd25a" opacity="0.85"/><rect x="54" y="40" width="12" height="28" rx="5" fill="#5c4020"/><circle cx="60" cy="54" r="4" fill="#fff6c8"/>'),
    talco: svg('<ellipse cx="60" cy="58" rx="30" ry="16" fill="#e8e2d4"/><rect x="28" y="50" width="14" height="12" rx="3" fill="#b0a890"/><rect x="78" y="50" width="14" height="12" rx="3" fill="#b0a890"/><circle cx="50" cy="54" r="3" fill="#2a2433"/><circle cx="70" cy="54" r="3" fill="#2a2433"/><path d="M48 70 h24" stroke="#7fd3ff" stroke-width="3"/>'),
    lodo: svg('<ellipse cx="60" cy="64" rx="32" ry="20" fill="#3f6b45"/><path d="M40 58 l-8 -16 12 8 6 -18 8 18 10 -14 4 16z" fill="#1f3d28"/><circle cx="48" cy="62" r="3" fill="#d7f5c8"/>'),
    corvo: svg('<path d="M28 58 q24 -30 48 -8 q10 -20 22 4 q-20 4 -28 16 q-16 8 -42 -4z" fill="#2b3038"/><circle cx="78" cy="48" r="3" fill="#e6c98a"/><path d="M90 50 l16 4 -14 6z" fill="#c4512c"/>'),
    rato: svg('<ellipse cx="58" cy="62" rx="28" ry="14" fill="#c9c2b4"/><ellipse cx="36" cy="56" rx="12" ry="10" fill="#c9c2b4"/><circle cx="30" cy="52" r="3" fill="#2a2433"/><path d="M82 58 l20 -6 -4 8z" fill="#8a8378"/>'),
    aranha: svg('<ellipse cx="60" cy="58" rx="16" ry="14" fill="#3a2a40"/><circle cx="60" cy="40" r="12" fill="#3a2a40"/><circle cx="54" cy="38" r="2" fill="#e05a7a"/><circle cx="66" cy="38" r="2" fill="#e05a7a"/><path d="M30 50 l20 8 M90 50 l-20 8 M28 70 l22 -4 M92 70 l-22 -4" stroke="#5a4860" stroke-width="3"/>'),
    guarda: svg('<path d="M60 16 l22 10 v18 l-22 28 -22 -28 v-18z" fill="#4c5966"/><path d="M60 34 v24" stroke="#e6c98a" stroke-width="3"/><rect x="50" y="70" width="20" height="16" fill="#3e4a55"/>'),
    sentinela: svg('<path d="M60 8 l28 14 v22 l-28 40 -28 -40 v-22z" fill="#6e7c88"/><path d="M60 28 v30" stroke="#d5e4ef" stroke-width="4"/><rect x="46" y="78" width="28" height="14" fill="#8ea0ae"/>'),
    estilhaco: svg('<path d="M60 18 l16 20 -6 36 -22 -10 4 -28z" fill="#d9d4ea"/><path d="M60 18 l8 48" stroke="#5c4d73" stroke-width="2"/>'),
    guardiao: svg('<path d="M60 14 a10 10 0 1 0 0.1 0z" fill="#1b2830"/><path d="M36 42 h48 l10 46 h-68z" fill="#2a2433"/><path d="M48 36 h24 l-4 16 h-16z" fill="#cfc6bf"/><path d="M60 58 v24" stroke="#e7c98a" stroke-width="3"/><path d="M42 70 h36" stroke="#8d2f24" stroke-width="2" opacity="0.7"/>'),
    mercador: svg('<rect x="34" y="40" width="52" height="36" rx="6" fill="#5c3a28"/><path d="M34 48 h52" stroke="#e7c98a" stroke-width="2"/><circle cx="60" cy="28" r="10" fill="#e6c98a"/><path d="M48 76 h24 v10 h-24z" fill="#31423c"/><circle cx="52" cy="58" r="3" fill="#f0d7a2"/><circle cx="68" cy="58" r="3" fill="#8fd0aa"/>'),
  };

  V.sprite = function (id) {
    if (FIGURAS[id]) return FIGURAS[id];
    if (V.especieRaiz) {
      const raiz = V.especieRaiz(id);
      if (FIGURAS[raiz]) return FIGURAS[raiz];
    }
    const forma = V.PESSOAS && V.PESSOAS[id];
    if (forma && forma.origem && FIGURAS[forma.origem]) return FIGURAS[forma.origem];
    return FIGURAS.andarilho;
  };
})();

