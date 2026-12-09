(function () {
  const V = (window.Valdria = window.Valdria || {});

  function sempre() { return true; }

  V.LORE = {
    pedra_brumalva: {
      titulo: "Pedra dos antigos",
      linhas: [
        "Sob Aerion dorme a Cinza-Mãe,",
        "a que torna carne e madeira em pedra pálida.",
        "Os antigos a prenderam com um selo de três partes.",
        "Uma ficou com quem guarda Brumalva.",
        "Outra, com o bosque que não esquece.",
        "A última, com a pedra que vigia Thalos.",
        "Entre o bosque e Thalos abre-se o Campo de Valdria.",
        "Sob Thalos, as Minas do Eco guardam o túnel de Aerion.",
        "Quem reunir as três, que as leve ao poço do castelo.",
      ],
    },
    mural_armazem: {
      titulo: "Mural do pacto",
      linhas: [
        "Equipe: até seis criaturas em campo.",
        "O restante descansa no Armazém do Pacto.",
        "Guarde, retire, e siga a estrada sem medo de perder o vínculo.",
      ],
    },
    marco_bosque: {
      titulo: "Marco do véu",
      linhas: [
        "Névoa ao norte: Brumalva.",
        "Sul: Campo de Valdria — só depois da lembrança nas raízes.",
        "Leste: Costa das Brumas, pelo atalho da lagoa.",
        "Quem leva só o fragmento, sem a memória, encontra névoa fechada.",
      ],
    },
    circulo_raizes: {
      titulo: "Círculo das primeiras raízes",
      linhas: [
        "Aqui os antigos ouviram a Cinza-Mãe pedir contenção.",
        "Não foi prisão por ódio: foi acordo contra a fome de calor.",
        "Três vozes firmaram o sono. Uma voz se perdeu.",
        "Quem reabrir a lembrança abre o caminho do campo.",
      ],
    },
    arquivo_mural: {
      titulo: "Arquivo de Thalos",
      linhas: [
        "Registro 7: o selo é ensino, não grade.",
        "Três guardiões emprestaram a voz para a Cinza-Mãe aprender a dormir.",
        "Se uma voz falhar, a pedra rachará e o pó subirá.",
        "Descer às minas sem este saber é acordar o Eco sem resposta.",
      ],
    },
    castelo_mural: {
      titulo: "Mural do poço",
      linhas: [
        "Aerion não conquista: contém.",
        "O Guardião não é a Cinza-Mãe — é a última trava do selo.",
        "Três fragmentos no peito. Uma respiração no poço. Tempo para Valdria.",
      ],
    },
    pedra_campo: {
      titulo: "Marco de Orna",
      linhas: [
        "O campo alimenta Brumalva e Thalos.",
        "Cães de cinza não são matilha de fazenda: são fome aprendendo a latir.",
        "Limpe a estrada. Thalos espera quem chega de pé.",
      ],
    },
  };

  V.NPCS_ZONA = {
    brumalva: [
      { id: "placa", nome: "Pedra dos antigos", x: 14, y: 17, sprite: "placa", objeto: true,
        visivel: sempre,
        missao: function (estado) { return !estado.flags.leu_pedra; },
        interagir: function () { return { tipo: "lore", id: "pedra_brumalva", flag: "leu_pedra" }; } },
      { id: "maela", nome: "Maela", x: 20, y: 9, sprite: "maela",
        visivel: sempre,
        missao: function (estado) {
          return !estado.flags.starter_escolhido || !estado.grupo || !estado.grupo.length || !estado.flags.se_apresentou;
        },
        interagir: function (estado) {
          if (!estado.flags.starter_escolhido || !estado.grupo || !estado.grupo.length) {
            return { tipo: "starter" };
          }
          if (!estado.flags.se_apresentou) return { tipo: "dialogo", id: "maela_pedido" };
          if (estado.flags.vitoria_final) return { tipo: "dialogo", id: "maela_fim" };
          if (estado.flags.passagem_minas) return { tipo: "dialogo", id: "maela_castelo" };
          if (estado.flags.arquivo_thalos) return { tipo: "dialogo", id: "maela_minas" };
          if (estado.flags.fragmento_ruinas) return { tipo: "dialogo", id: "maela_arquivo" };
          if (estado.flags.passagem_campo) return { tipo: "dialogo", id: "maela_ruinas" };
          if (estado.flags.memoria_mata) return { tipo: "dialogo", id: "maela_campo" };
          if (estado.flags.fragmento_mata) return { tipo: "dialogo", id: "maela_memoria" };
          return { tipo: "dialogo", id: "maela_noticias" };
        } },
      { id: "banca", nome: "Banca da praça", x: 24, y: 9, sprite: "banca", objeto: true,
        visivel: sempre,
        interagir: function () { return { tipo: "loja", id: "praca" }; } },
      { id: "guarda_pacto", nome: "Guarda do Pacto", x: 16, y: 8, sprite: "guarda",
        visivel: sempre,
        missao: function (estado) {
          return (estado.armazem && estado.armazem.length) || ((estado.grupo || []).length >= (V.MAX_EQUIPE || 6));
        },
        interagir: function () { return { tipo: "armazem" }; } },
      { id: "mural_pacto", nome: "Mural do pacto", x: 13, y: 8, sprite: "placa", objeto: true,
        visivel: sempre,
        missao: function (estado) { return !estado.flags.leu_mural_pacto; },
        interagir: function () { return { tipo: "lore", id: "mural_armazem", flag: "leu_mural_pacto" }; } },
      { id: "bram", nome: "Bram", x: 6, y: 13, sprite: "bram",
        visivel: sempre,
        missao: function (estado) {
          return (!estado.flags.quest_bram_ativa && !estado.flags.quest_bram_feita) ||
            (V.temItem(estado, "minerio") && !estado.flags.quest_bram_feita);
        },
        interagir: function (estado) {
          if (!estado.flags.quest_bram_feita && !estado.flags.quest_bram_ativa) return { tipo: "dialogo", id: "bram_pedido" };
          if (estado.flags.quest_bram_ativa && V.temItem(estado, "minerio") && !estado.flags.quest_bram_feita) {
            return { tipo: "efeito", id: "entregar_bram" };
          }
          return { tipo: "loja", id: "ferraria" };
        } },
      { id: "nessa", nome: "Nessa", x: 34, y: 7, sprite: "nessa",
        visivel: sempre,
        missao: function (estado) {
          return (!estado.flags.quest_nessa_ativa && !estado.flags.quest_nessa_feita) ||
            (V.temItem(estado, "petala") && !estado.flags.quest_nessa_feita);
        },
        interagir: function (estado) {
          if (estado.flags.quest_nessa_feita) {
            return { tipo: "menu", titulo: "Nessa", opcoes: [
              { rotulo: "Comprar ervas", loja: "nessa" },
              { rotulo: "Conversar", dialogo: "nessa_feito" },
            ] };
          }
          if (V.temItem(estado, "petala")) return { tipo: "efeito", id: "entregar_nessa" };
          if (estado.flags.quest_nessa_ativa) return { tipo: "dialogo", id: "nessa_espera" };
          return { tipo: "dialogo", id: "nessa_pedido" };
        } },
      { id: "toma", nome: "Toma", x: 36, y: 12, sprite: "toma",
        visivel: sempre,
        interagir: function (estado) {
          return { tipo: "menu", titulo: "Estalagem", opcoes: [
            { rotulo: "Descansar", efeito: "descansar" },
            { rotulo: "Conversar", dialogo: estado.flags.hesitou ? "toma_frio" : "toma" },
          ] };
        } },
      { id: "iria", nome: "Iria", x: 36, y: 25, sprite: "nessa",
        visivel: sempre,
        missao: function (estado) {
          return !estado.flags.falou_iria ||
            (!estado.flags.quest_iria_feita && !estado.flags.quest_iria_ativa) ||
            (estado.flags.quest_iria_ativa && !estado.flags.quest_iria_feita);
        },
        interagir: function (estado) {
          if (estado.flags.quest_iria_feita) return { tipo: "dialogo", id: "iria_feito" };
          if (estado.flags.quest_iria_ativa) return { tipo: "dialogo", id: "iria_espera" };
          if (estado.flags.falou_iria && estado.flags.se_apresentou) {
            return { tipo: "dialogo", id: "iria_carta" };
          }
          estado.flags.falou_iria = true;
          return { tipo: "dialogo", id: "iria_praca" };
        } },
      { id: "moleiro", nome: "Elias", x: 36, y: 6, sprite: "toma",
        visivel: sempre,
        missao: function (estado) {
          return !estado.flags.bau_moinho ||
            (estado.flags.quest_elias_ativa && V.temItem(estado, "trigo")) ||
            (!estado.flags.quest_elias_feita && estado.flags.passagem_campo);
        },
        interagir: function (estado) {
          if (estado.flags.quest_elias_feita) return { tipo: "dialogo", id: "elias_feito" };
          if (estado.flags.quest_elias_ativa && V.temItem(estado, "trigo")) {
            return { tipo: "efeito", id: "entregar_elias" };
          }
          if (estado.flags.quest_elias_ativa) return { tipo: "dialogo", id: "elias_espera" };
          if (estado.flags.passagem_campo && !estado.flags.quest_elias_feita) {
            return { tipo: "dialogo", id: "elias_trigo" };
          }
          if (estado.flags.bau_moinho) return { tipo: "aviso", texto: "Elias limpa a pedra do moinho e acena." };
          return { tipo: "dialogo", id: "elias_moinho" };
        } },
      { id: "brasca", nome: "Brasca", x: 5, y: 14, sprite: "brasca",
        visivel: function (estado) {
          return !!estado.flags.chave_fornalha && !estado.flags.cinabre_pacto && !estado.flags.cinabre_ignorado;
        },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "cinabre" }; } },
      { id: "relento", nome: "Relento", x: 6, y: 19, sprite: "relento",
        visivel: function (estado) { return !estado.flags.relento_pacto && !estado.flags.relento_ignorado; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "relento" }; } },
      { id: "bau_praca", nome: "Baú escondido", x: 7, y: 13, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_praca; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_praca" }; } },
      { id: "bau_jardim", nome: "Baú do jardim", x: 8, y: 27, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_jardim; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_jardim" }; } },
      { id: "poco_praca", nome: "Poço da praça", x: 20, y: 10, sprite: "poco", objeto: true,
        visivel: sempre,
        missao: function (estado) { return !estado.flags.poco_brumalva; },
        interagir: function () { return { tipo: "efeito", id: "beber_poco" }; } },
      { id: "banco_leste", nome: "Banco de pedra", x: 30, y: 16, sprite: "placa", objeto: true,
        visivel: sempre,
        missao: function (estado) { return !estado.flags.banco_brumalva; },
        interagir: function () { return { tipo: "efeito", id: "sentar_banco" }; } },
    ],
    bosque: [
      { id: "sira", nome: "Sira Vale", x: 5, y: 2, sprite: "sira",
        visivel: function (estado) { return !estado.flags.lira_aliada && !estado.flags.lira_recusou; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "lira" }; } },
      { id: "nevu", nome: "Nevulho", x: 3, y: 7, sprite: "nevulho",
        visivel: function (estado) { return !estado.flags.lobo_pacto && !estado.flags.lobo_ignorado; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "lobo" }; } },
      { id: "verdo", nome: "Carvalho antigo", x: 28, y: 11, sprite: "verdo",
        visivel: function (estado) { return !estado.flags.raiz_pacto && !estado.flags.raiz_so_presente; },
        missao: function (estado) { return !!estado.flags.frasco_lua || !!estado.flags.carvalho_regado; },
        interagir: function (estado) {
          if (estado.flags.frasco_lua && !estado.flags.carvalho_regado) return { tipo: "efeito", id: "regar_carvalho" };
          if (estado.flags.carvalho_regado) return { tipo: "dialogo", id: "raiz" };
          return { tipo: "aviso", texto: "O carvalho dorme. Traga água lunar do santuário." };
        } },
      { id: "santuario", nome: "Santuário", x: 18, y: 11, sprite: "santuario", objeto: true,
        visivel: function (estado) { return !estado.flags.fragmento_mata; },
        missao: sempre,
        interagir: function () { return { tipo: "batalha", id: "santuario" }; } },
      { id: "poco", nome: "Poço lunar", x: 18, y: 11, sprite: "poco", objeto: true,
        visivel: function (estado) {
          return !!estado.flags.fragmento_mata && !estado.flags.frasco_lua && !estado.flags.carvalho_regado;
        },
        interagir: function () { return { tipo: "efeito", id: "encher_frasco" }; } },
      { id: "clareira", nome: "Canteiro da pétala-lua", x: 3, y: 11, sprite: "lodo",
        visivel: function (estado) { return !estado.flags.petala; },
        interagir: function () { return { tipo: "batalha", id: "lodo_petala" }; } },
      { id: "fogueira", nome: "Fogueira", x: 22, y: 3, sprite: "fogueira", objeto: true,
        visivel: function (estado) { return !estado.flags.fogueira_usada; },
        interagir: function () { return { tipo: "efeito", id: "fogueira" }; } },
      { id: "veu", nome: "Mercador do véu", x: 18, y: 2, sprite: "veu",
        visivel: function (estado) { return !!estado.flags.fragmento_mata; },
        interagir: function () { return { tipo: "loja", id: "veu" }; } },
      { id: "piril", nome: "Piril", x: 7, y: 2, sprite: "piril",
        visivel: function (estado) { return !estado.flags.piril_pacto && !estado.flags.piril_ignorado; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "piril" }; } },
      { id: "bau_bosque", nome: "Baú musgoso", x: 22, y: 11, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_bosque; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_bosque" }; } },
      { id: "bau_bosque_sul", nome: "Baú sob raízes", x: 8, y: 28, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_bosque_sul; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_bosque_sul" }; } },
      { id: "marco_bosque", nome: "Marco de pedra", x: 30, y: 16, sprite: "placa", objeto: true,
        visivel: sempre,
        missao: function (estado) { return !estado.flags.leu_marco_bosque; },
        interagir: function () { return { tipo: "lore", id: "marco_bosque", flag: "leu_marco_bosque" }; } },
      { id: "circulo_raizes", nome: "Círculo de raízes", x: 10, y: 26, sprite: "placa", objeto: true,
        visivel: function (estado) { return !!estado.flags.fragmento_mata; },
        missao: function (estado) { return !estado.flags.memoria_mata; },
        interagir: function (estado) {
          if (estado.flags.memoria_mata) return { tipo: "lore", id: "circulo_raizes", flag: "leu_circulo_raizes" };
          return { tipo: "batalha", id: "memoria_selo" };
        } },
      { id: "guarda_nevoa", nome: "Guarda da névoa", x: 26, y: 22, sprite: "guarda",
        visivel: function (estado) {
          return !!estado.flags.fragmento_mata && !estado.flags.guarda_nevoa_feita;
        },
        missao: sempre,
        interagir: function () { return { tipo: "batalha", id: "guarda_nevoa" }; } },
      { id: "sira_memoria", nome: "Sira Vale", x: 12, y: 25, sprite: "sira",
        visivel: function (estado) {
          return !!estado.flags.fragmento_mata && !!estado.flags.lira_aliada && !estado.flags.memoria_mata;
        },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "lira_memoria" }; } },
    ],
    campo: [
      { id: "orna", nome: "Orna", x: 17, y: 4, sprite: "orna",
        visivel: sempre,
        missao: function (estado) {
          return !estado.flags.passagem_campo ||
            (estado.flags.quest_iria_ativa && !estado.flags.quest_iria_feita);
        },
        interagir: function (estado) {
          if (estado.flags.quest_iria_ativa && !estado.flags.quest_iria_feita && V.temItem(estado, "carta_iria")) {
            return { tipo: "efeito", id: "entregar_iria" };
          }
          if (estado.flags.passagem_campo) return { tipo: "dialogo", id: "orna_feito" };
          return { tipo: "dialogo", id: "orna" };
        } },
      { id: "varzea", nome: "Várzea", x: 6, y: 5, sprite: "varzea",
        visivel: function (estado) { return !estado.flags.varzea_pacto && !estado.flags.varzea_ignorado; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "varzea" }; } },
      { id: "matilha", nome: "Matilha na estrada", x: 15, y: 21, sprite: "cao",
        visivel: function (estado) { return !estado.flags.passagem_campo; },
        missao: sempre,
        interagir: function () { return { tipo: "batalha", id: "matilha_orna" }; } },
      { id: "espantalho", nome: "Espantalho de cinza", x: 8, y: 18, sprite: "estilhaco",
        visivel: function (estado) { return !estado.flags.trigo; },
        missao: function (estado) { return !!estado.flags.quest_elias_ativa; },
        interagir: function () { return { tipo: "batalha", id: "espantalho" }; } },
      { id: "fogueira_campo", nome: "Fogueira do campo", x: 6, y: 20, sprite: "fogueira", objeto: true,
        visivel: function (estado) { return !estado.flags.fogueira_campo; },
        interagir: function () { return { tipo: "efeito", id: "fogueira_campo" }; } },
      { id: "bau_campo", nome: "Baú do marco", x: 24, y: 12, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_campo; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_campo" }; } },
      { id: "pedra_campo", nome: "Marco do campo", x: 20, y: 3, sprite: "placa", objeto: true,
        visivel: sempre,
        missao: function (estado) { return !estado.flags.leu_pedra_campo; },
        interagir: function () { return { tipo: "lore", id: "pedra_campo", flag: "leu_pedra_campo" }; } },
    ],
    costa: [
      { id: "davi", nome: "Davi", x: 20, y: 3, sprite: "davi",
        visivel: sempre,
        missao: function (estado) {
          return (!estado.flags.quest_davi_ativa && !estado.flags.quest_davi_feita) ||
            (V.temItem(estado, "perola") && !estado.flags.quest_davi_feita);
        },
        interagir: function (estado) {
          if (estado.flags.quest_davi_feita) return { tipo: "dialogo", id: "davi_feito" };
          if (V.temItem(estado, "perola")) return { tipo: "efeito", id: "entregar_davi" };
          if (estado.flags.quest_davi_ativa) return { tipo: "dialogo", id: "davi_espera" };
          return { tipo: "dialogo", id: "davi" };
        } },
      { id: "mare", nome: "Maré", x: 8, y: 9, sprite: "mare",
        visivel: function (estado) { return !estado.flags.mare_pacto && !estado.flags.mare_ignorado; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "mare" }; } },
      { id: "poça", nome: "Poça da pérola", x: 18, y: 13, sprite: "poco", objeto: true,
        visivel: function (estado) { return !estado.flags.perola; },
        missao: function (estado) { return !!estado.flags.quest_davi_ativa; },
        interagir: function () { return { tipo: "batalha", id: "perola_costa" }; } },
      { id: "bau_costa", nome: "Baú da costa", x: 25, y: 5, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_costa; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_costa" }; } },
    ],
    ruinas: [
      { id: "talco", nome: "Talco", x: 8, y: 8, sprite: "talco",
        visivel: function (estado) { return !estado.flags.talco_pacto && !estado.flags.talco_ignorado; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "talco" }; } },
      { id: "bau", nome: "Baú", x: 15, y: 5, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_ruinas; },
        interagir: function () { return { tipo: "batalha", id: "guarda" }; } },
      { id: "sentinela", nome: "Sentinela de Pedra", x: 15, y: 10, sprite: "sentinela",
        visivel: function (estado) { return !estado.flags.fragmento_ruinas; },
        missao: sempre,
        interagir: function () { return { tipo: "batalha", id: "sentinela" }; } },
      { id: "arquivo", nome: "Arquivo de Thalos", x: 22, y: 14, sprite: "placa", objeto: true,
        visivel: function (estado) { return !!estado.flags.fragmento_ruinas; },
        missao: function (estado) { return !estado.flags.arquivo_thalos; },
        interagir: function (estado) {
          if (estado.flags.arquivo_thalos) {
            return { tipo: "lore", id: "arquivo_mural", flag: "leu_arquivo_mural" };
          }
          return { tipo: "batalha", id: "escriba_thalos" };
        } },
      { id: "sira_tarde", nome: "Sira Vale", x: 5, y: 1, sprite: "sira",
        visivel: function (estado) {
          return !!estado.flags.lira_recusou && !estado.flags.lira_aliada;
        },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "lira_tarde" }; } },
    ],
    minas: [
      { id: "korr", nome: "Korr", x: 8, y: 2, sprite: "korr",
        visivel: sempre,
        missao: function (estado) { return !estado.flags.passagem_minas; },
        interagir: function (estado) {
          if (estado.flags.passagem_minas) return { tipo: "dialogo", id: "korr_feito" };
          return { tipo: "dialogo", id: "korr" };
        } },
      { id: "eco", nome: "Eco", x: 26, y: 5, sprite: "eco",
        visivel: function (estado) { return !estado.flags.eco_pacto && !estado.flags.eco_ignorado; },
        missao: sempre,
        interagir: function () { return { tipo: "dialogo", id: "eco" }; } },
      { id: "eco_pedra", nome: "Eco de Pedra", x: 15, y: 15, sprite: "eco_pedra",
        visivel: function (estado) { return !estado.flags.passagem_minas; },
        missao: sempre,
        interagir: function () { return { tipo: "batalha", id: "eco_pedra" }; } },
      { id: "bau_minas", nome: "Baú da galeria", x: 4, y: 14, sprite: "bau", objeto: true,
        visivel: function (estado) { return !estado.flags.bau_minas; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_minas" }; } },
    ],
    castelo: [
      { id: "salao", nome: "Estilhaços", x: 11, y: 4, sprite: "estilhaco",
        visivel: function (estado) { return !estado.flags.salao_limpo; },
        interagir: function () { return { tipo: "batalha", id: "estilhacos" }; } },
      { id: "mural_castelo", nome: "Mural do poço", x: 4, y: 8, sprite: "placa", objeto: true,
        visivel: sempre,
        missao: function (estado) { return !estado.flags.leu_castelo_mural; },
        interagir: function () { return { tipo: "lore", id: "castelo_mural", flag: "leu_castelo_mural" }; } },
      { id: "bau_castelo", nome: "Baú do salão", x: 6, y: 6, sprite: "bau", objeto: true,
        visivel: function (estado) { return !!estado.flags.salao_limpo && !estado.flags.bau_castelo; },
        missao: sempre,
        interagir: function () { return { tipo: "efeito", id: "abrir_bau_castelo" }; } },
      { id: "guardiao", nome: "Guardião da Cinza", x: 11, y: 16, sprite: "guardiao",
        visivel: function (estado) { return !!estado.flags.salao_limpo && !estado.flags.vitoria_final; },
        missao: sempre,
        interagir: function () { return { tipo: "batalha", id: "guardiao" }; } },
      { id: "epilogo", nome: "Poço do selo", x: 11, y: 16, sprite: "selo", objeto: true,
        visivel: function (estado) { return !!estado.flags.vitoria_final; },
        missao: sempre,
        interagir: function () { return { tipo: "epilogo" }; } },
    ],
    casa_ferraria: [
      { id: "bigorna", nome: "Bigorna", x: 2, y: 2, sprite: "placa", objeto: true,
        visivel: sempre,
        interagir: function () {
          return { tipo: "aviso", texto: "A bigorna de Bram ainda quente. O cheiro de metal vive na madeira." };
        } },
    ],
    casa_estalagem: [
      { id: "cama_estalagem", nome: "Cama de hóspede", x: 6, y: 2, sprite: "placa", objeto: true,
        visivel: sempre,
        interagir: function () {
          return { tipo: "aviso", texto: "Lençóis limpos e um jarro de água da praça. Toma cobra barato pelo descanso." };
        } },
    ],
    casa_nessa: [
      { id: "prateleira_ervas", nome: "Prateleira de ervas", x: 2, y: 3, sprite: "placa", objeto: true,
        visivel: sempre,
        interagir: function () {
          return { tipo: "aviso", texto: "Frascos etiquetados: pétala-lua, raiz doce, pó de musgo. Nessa conhece cada cheiro." };
        } },
    ],
    casa_moinho: [
      { id: "saco_farinha", nome: "Sacos de farinha", x: 6, y: 3, sprite: "placa", objeto: true,
        visivel: sempre,
        interagir: function () {
          return { tipo: "aviso", texto: "Farinha grossa do moinho. Elias deixa um pouco para quem passar com fome." };
        } },
    ],
    casa_pacto: [
      { id: "mesa_pacto", nome: "Mesa do pacto", x: 4, y: 2, sprite: "placa", objeto: true,
        visivel: sempre,
        interagir: function () {
          return { tipo: "aviso", texto: "Marcas antigas no carvalho: nomes de criaturas e a primeira regra — nunca forçar um pacto." };
        } },
    ],
    casa_bosque: [
      { id: "diário_cabana", nome: "Diário empoeirado", x: 2, y: 2, sprite: "placa", objeto: true,
        visivel: sempre,
        interagir: function () {
          return { tipo: "aviso", texto: "\"A névoa canta à noite. Se ouvir três notas, não responda.\"" };
        } },
    ],
  };

  V.npcsVisiveis = function (zonaId, estado) {
    const lista = V.NPCS_ZONA[zonaId] || [];
    return lista.filter(function (npc) {
      return !npc.visivel || npc.visivel(estado);
    });
  };

  V.npcEm = function (zonaId, estado, x, y) {
    return V.npcsVisiveis(zonaId, estado).find(function (npc) {
      return npc.x === x && npc.y === y;
    }) || null;
  };

  V.npcAdjacente = function (zonaId, estado, x, y, dir) {
    const dx = { esquerda: -1, direita: 1, cima: 0, baixo: 0 };
    const dy = { esquerda: 0, direita: 0, cima: -1, baixo: 1 };
    return V.npcEm(zonaId, estado, x + (dx[dir] || 0), y + (dy[dir] || 0));
  };

  V.rotuloInteracao = function (npc, estado) {
    const acao = npc.interagir(estado);
    const tipo = acao && acao.tipo;
    if (tipo === "loja") return "Comprar — " + npc.nome;
    if (tipo === "batalha") return "Enfrentar — " + npc.nome;
    if (tipo === "efeito") return "Usar — " + npc.nome;
    if (tipo === "aviso") return "Examinar — " + npc.nome;
    if (tipo === "epilogo") return "Tocar — " + npc.nome;
    if (tipo === "lore") return "Ler — " + npc.nome;
    return "Falar — " + npc.nome;
  };
})();
