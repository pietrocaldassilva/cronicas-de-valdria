(function () {
  const V = (window.Valdria = window.Valdria || {});

  V.MAX_EQUIPE = 6;
  V.MAX_ARMAZEM = 24;
  /** Bônus de XP do bixinho marcado como principal (1.5 = +50%). */
  V.XP_MULT_PRINCIPAL = 1.5;

  function mesmaEspecie(pessoa, modelo) {
    if (!pessoa) return false;
    if (pessoa.uid === modelo || pessoa.modelo === modelo) return true;
    if (!V.especieRaiz) return false;
    return V.especieRaiz(pessoa.modelo || pessoa.uid) === V.especieRaiz(modelo);
  }

  function ajustarIndiceAposRemocao(valor, removido, tamanho) {
    if (tamanho <= 0) return 0;
    if (valor == null || valor < 0) return 0;
    if (valor === removido) return Math.min(removido, tamanho - 1);
    if (valor > removido) return valor - 1;
    return Math.min(valor, tamanho - 1);
  }

  V.temCriatura = function (estado, modelo) {
    const grupo = estado.grupo || [];
    const armazem = estado.armazem || [];
    return grupo.some(function (p) { return mesmaEspecie(p, modelo); }) ||
      armazem.some(function (p) { return mesmaEspecie(p, modelo); });
  };

  V.garantirArmazem = function (estado) {
    if (!estado.armazem || !Array.isArray(estado.armazem)) estado.armazem = [];
    return estado.armazem;
  };

  V.indicePrincipal = function (estado) {
    const grupo = (estado && estado.grupo) || [];
    if (!grupo.length) return 0;
    let i = estado.principal;
    if (i == null || i < 0 || i >= grupo.length) i = 0;
    return i;
  };

  V.pessoaPrincipal = function (estado) {
    const grupo = (estado && estado.grupo) || [];
    return grupo[V.indicePrincipal(estado)] || null;
  };

  V.ehPrincipal = function (estado, indiceOuPessoa) {
    const grupo = (estado && estado.grupo) || [];
    if (!grupo.length) return false;
    const idx = V.indicePrincipal(estado);
    if (typeof indiceOuPessoa === "number") return indiceOuPessoa === idx;
    if (!indiceOuPessoa) return false;
    return grupo[idx] === indiceOuPessoa ||
      (indiceOuPessoa.uid && grupo[idx] && grupo[idx].uid === indiceOuPessoa.uid);
  };

  V.definirPrincipal = function (estado, indice) {
    const grupo = (estado && estado.grupo) || [];
    if (!grupo.length) return "Não há criaturas na equipe.";
    if (indice < 0 || indice >= grupo.length) return "Não há essa criatura na equipe.";
    estado.principal = indice;
    const pessoa = grupo[indice];
    if (V.anotar) V.anotar(estado, pessoa.nome + " passa a ser o companheiro principal.");
    return pessoa.nome + " é agora o seu principal (+50% de experiência).";
  };

  V.normalizarEquipeArmazem = function (estado, avisos) {
    avisos = avisos || [];
    estado.grupo = estado.grupo || [];
    V.garantirArmazem(estado);
    while (estado.grupo.length > V.MAX_EQUIPE) {
      estado.armazem.push(estado.grupo.pop());
    }
    if (estado.armazem.length > V.MAX_ARMAZEM) {
      estado.armazem = estado.armazem.slice(0, V.MAX_ARMAZEM);
      avisos.push("O armazém estava acima do limite; o excesso foi aparado.");
    }
    if (estado.ativo == null || estado.ativo < 0 || estado.ativo >= estado.grupo.length) {
      estado.ativo = estado.grupo.length ? 0 : 0;
    }
    if (estado.principal == null || estado.principal < 0 || estado.principal >= estado.grupo.length) {
      estado.principal = estado.grupo.length ? Math.min(estado.ativo || 0, estado.grupo.length - 1) : 0;
    }
    if (estado.grupo.length && estado.grupo[estado.ativo] && estado.grupo[estado.ativo].hp <= 0) {
      const viva = estado.grupo.findIndex(function (p) { return p.hp > 0; });
      if (viva >= 0) estado.ativo = viva;
    }
    return avisos;
  };

  V.depositarNoArmazem = function (estado, indice) {
    V.garantirArmazem(estado);
    if (!estado.grupo || indice < 0 || indice >= estado.grupo.length) return "Não há essa criatura na equipe.";
    if (estado.grupo.length <= 1) return "Precisa ficar ao menos uma criatura na equipe.";
    if (estado.armazem.length >= V.MAX_ARMAZEM) return "O armazém do pacto está cheio.";
    const [criatura] = estado.grupo.splice(indice, 1);
    estado.ativo = ajustarIndiceAposRemocao(estado.ativo, indice, estado.grupo.length);
    estado.principal = ajustarIndiceAposRemocao(estado.principal, indice, estado.grupo.length);
    estado.armazem.push(criatura);
    if (V.anotar) V.anotar(estado, criatura.nome + " descansa no Armazém do Pacto.");
    return criatura.nome + " foi guardada no armazém.";
  };

  V.retirarDoArmazem = function (estado, indice) {
    V.garantirArmazem(estado);
    if (indice < 0 || indice >= estado.armazem.length) return "Não há essa criatura no armazém.";
    if ((estado.grupo || []).length >= V.MAX_EQUIPE) return "A equipe já tem " + V.MAX_EQUIPE + " criaturas. Deposite uma antes.";
    const [criatura] = estado.armazem.splice(indice, 1);
    estado.grupo = estado.grupo || [];
    estado.grupo.push(criatura);
    if (estado.ativo == null || estado.ativo < 0) estado.ativo = 0;
    if (estado.principal == null || estado.principal < 0) estado.principal = 0;
    if (V.anotar) V.anotar(estado, criatura.nome + " volta para a equipe.");
    return criatura.nome + " entra de novo na equipe.";
  };
})();
