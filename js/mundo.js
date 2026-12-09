(function () {
  const V = (window.Valdria = window.Valdria || {});

  function anotar(estado, texto) {
    estado.cronica = estado.cronica || [];
    estado.cronica.push({ texto: texto, etapa: estado.etapa || 1 });
    if (estado.cronica.length > 50) estado.cronica = estado.cronica.slice(-50);
  }

  function nivelBase(estado) {
    let n = 1;
    (estado.grupo || []).forEach(function (p) {
      if (p.nivel > n) n = p.nivel;
    });
    return n;
  }

  function recrutar(estado, modelo, ferido, opcoes) {
    opcoes = opcoes || {};
    const base = V.PESSOAS[modelo];
    if (!base) return "Criatura desconhecida.";
    if (base.especie === "humano") return base.nome + " não entra no pacto de luta.";
    estado.grupo = estado.grupo || [];
    V.garantirArmazem(estado);
    if (V.temCriatura && V.temCriatura(estado, modelo)) {
      return base.nome + " já firma pacto com você (equipe ou armazém).";
    }
    const pessoa = V.criarPessoa(modelo);
    pessoa.especie = "criatura";
    let seguro = 0;
    let alvo = nivelBase(estado);
    if (opcoes.nivel != null) alvo = Math.max(1, Math.min(12, opcoes.nivel));
    while (pessoa.nivel < alvo && seguro < 12) {
      V.subirNivel(pessoa);
      seguro += 1;
    }
    pessoa.xp = 0;
    pessoa.hp = pessoa.hpMax;
    pessoa.mana = pessoa.manaMax;
    if (ferido) pessoa.hp = Math.max(1, Math.round(pessoa.hpMax * (opcoes.hpRatio != null ? opcoes.hpRatio : 0.7)));
    const maxEq = V.MAX_EQUIPE || 6;
    const maxArm = V.MAX_ARMAZEM || 24;
    if (estado.grupo.length >= maxEq) {
      if (estado.armazem.length >= maxArm) {
        return "Equipe e armazém cheios (" + maxEq + "/" + maxArm + "). Libere espaço em Brumalva.";
      }
      estado.armazem.push(pessoa);
      anotar(estado, pessoa.nome + " firma pacto e vai ao Armazém do Pacto (equipe cheia).");
      return pessoa.nome + " firma pacto, mas a equipe já tem " + maxEq + ". Foi para o Armazém do Pacto em Brumalva.";
    }
    estado.grupo.push(pessoa);
    if (estado.ativo == null || estado.ativo < 0 || estado.ativo >= estado.grupo.length) estado.ativo = 0;
    anotar(estado, pessoa.nome + " firma pacto e passa a lutar por você.");
    return pessoa.nome + " entra na sua equipe de criaturas.";
  }

  V.capturarCriatura = function (estado, modelo, opcoes) {
    return recrutar(estado, modelo, true, opcoes || {});
  };

  V.modeloCapturaDe = function (inimigo) {
    if (!inimigo) return null;
    const id = inimigo.modelo || inimigo.uid;
    const def = V.INIMIGOS[id] || V.INIMIGOS[String(id).split("-")[0]];
    if (!def) return null;
    if (def.chefe) return null;
    return def.captura || null;
  };

  V.chanceCaptura = function (estado, inimigo, item) {
    const id = inimigo && (inimigo.modelo || inimigo.uid);
    const def = V.INIMIGOS[id] || V.INIMIGOS[String(id).split("-")[0]];
    if (!def || def.chefe || !def.captura) return 0;
    const taxaBase = def.taxaCaptura != null ? def.taxaCaptura : 0.35;
    const bonusItem = (item && item.captura) || 1;
    const hpRatio = inimigo.hpMax ? inimigo.hp / inimigo.hpMax : 1;
    let chance = taxaBase * bonusItem * (1.25 - hpRatio * 0.95);
    const diff = V.perfilDificuldade ? V.perfilDificuldade(estado) : null;
    if (diff && diff.id === "facil") chance *= 1.15;
    if (diff && diff.id === "dificil") chance *= 0.85;
    return Math.max(0.04, Math.min(0.92, chance));
  };

  function escolherStarter(estado, modelo) {
    if ((V.STARTERS || []).indexOf(modelo) < 0) return "Essa não é uma escolha inicial.";
    if (estado.flags.starter_escolhido && estado.grupo && estado.grupo.length) {
      return "O primeiro pacto já foi firmado.";
    }
    // Flag presa sem criatura (fechou o modal cedo, save estranho): libera de novo.
    if (estado.flags.starter_escolhido && (!estado.grupo || !estado.grupo.length)) {
      estado.flags.starter_escolhido = false;
      delete estado.flags.starter;
    }
    const msg = recrutar(estado, modelo, false);
    if (!estado.grupo || !estado.grupo.length) {
      return msg || "O pacto não firmou. Tente outra criatura.";
    }
    estado.flags.starter_escolhido = true;
    estado.flags.starter = modelo;
    if (modelo === "cinabre") estado.flags.cinabre_pacto = true;
    if (modelo === "relento") estado.flags.relento_pacto = true;
    if (modelo === "piril") estado.flags.piril_pacto = true;
    estado.ativo = 0;
    estado.principal = 0;
    anotar(estado, "O primeiro pacto foi " + V.PESSOAS[modelo].nome + ".");
    return msg;
  }

  const EFEITOS = {
    aceitar_selo: function (estado) {
      if (estado.flags.se_apresentou) return "Maela já confiou o caminho a você.";
      estado.flags.se_apresentou = true;
      estado.flags.chave_fornalha = true;
      estado.etapa = 2;
      V.darItem(estado, "seiva", 1);
      estado.powerups = estado.powerups || [];
      estado.powerups.push({ id: "runa_folego", cargas: 1 });
      estado.ouro = Math.min(99999, (estado.ouro || 0) + 5);
      anotar(estado, "Você aceitou reunir os fragmentos do selo.");
      return "Maela entrega a chave da fornalha, um elixir de seiva, uma runa de fôlego e 5 moedas.";
    },
    hesitar_selo: function (estado) {
      if (estado.flags.se_apresentou) return "O caminho já está nas suas mãos.";
      estado.flags.se_apresentou = true;
      estado.flags.chave_fornalha = true;
      estado.flags.hesitou = true;
      estado.etapa = 2;
      estado.ouro = Math.min(99999, (estado.ouro || 0) + 2);
      anotar(estado, "Você hesitou diante de Maela. A chave veio mesmo assim.");
      return "Maela entrega só a chave e 2 moedas. O elixir fica no banco.";
    },
    recrutar_lira: function (estado) {
      estado.flags.lira_aliada = true;
      anotar(estado, "Sira Vale passa a guiar a trilha. As criaturas continuam lutando.");
      return "Sira Vale guia o caminho. Ela não luta no seu lugar.";
    },
    recusar_lira: function (estado) {
      estado.flags.lira_recusou = true;
      anotar(estado, "Você recusou a companhia de Sira Vale na mata.");
      return "Sira Vale fica no marco. A trilha segue só com suas criaturas.";
    },
    recrutar_lira_tarde: function (estado) {
      estado.flags.lira_aliada = true;
      anotar(estado, "Sira Vale volta manca para guiar a trilha.");
      return "Sira Vale guia apesar do joelho. Suas criaturas seguem na frente da luta.";
    },
    starter_cinabre: function (estado) { return escolherStarter(estado, "cinabre"); },
    starter_relento: function (estado) { return escolherStarter(estado, "relento"); },
    starter_piril: function (estado) { return escolherStarter(estado, "piril"); },
    prova_feita: function (estado) {
      if (estado.flags.prova_inicial) return "A primeira prova já ficou para trás.";
      estado.flags.prova_inicial = true;
      V.darItem(estado, "baga", 2);
      anotar(estado, "A primeira prova com a criatura foi vencida.");
      return "Maela sorri de canto. Você ganha duas bagas de orvalho. O pacto aguenta o chão.";
    },
    pactar_cinabre: function (estado) {
      if (estado.flags.cinabre_pacto) return "Brasca já viaja com você.";
      estado.flags.cinabre_pacto = true;
      return recrutar(estado, "cinabre", false);
    },
    ignorar_cinabre: function (estado) {
      estado.flags.cinabre_ignorado = true;
      anotar(estado, "Você deixou Brasca na fornalha.");
      return "A grade continua fechada.";
    },
    pactar_uivo: function (estado) {
      if (estado.flags.lobo_pacto) return "Nevulho já caminha com você.";
      const heroi = estado.grupo[0];
      heroi.hp = Math.max(1, heroi.hp - 6);
      estado.flags.lobo_pacto = true;
      return "Os espinhos tiram 6 de vida. " + recrutar(estado, "uivo", false);
    },
    ignorar_lobo: function (estado) {
      estado.flags.lobo_ignorado = true;
      anotar(estado, "Você passou pelo lobo preso e não voltou.");
      return "O espinheiro fica para trás.";
    },
    encher_frasco: function (estado) {
      if (estado.flags.frasco_lua || estado.flags.carvalho_regado) return "O frasco já cumpriu o que tinha de cumprir.";
      estado.flags.frasco_lua = true;
      anotar(estado, "Você encheu um frasco na água lunar do santuário.");
      return "A água lunar fica fria dentro do vidro.";
    },
    regar_carvalho: function (estado) {
      if (!estado.flags.frasco_lua) return "Falta a água lunar.";
      if (estado.flags.carvalho_regado) return "O carvalho já bebeu.";
      estado.flags.frasco_lua = false;
      estado.flags.carvalho_regado = true;
      anotar(estado, "A água lunar acordou o carvalho antigo.");
      return "A água desce pela casca. O espírito abre os olhos devagar.";
    },
    pactar_raiz: function (estado) {
      if (estado.flags.raiz_pacto) return "Verdo já viaja com você.";
      estado.flags.raiz_pacto = true;
      return recrutar(estado, "raiz", false);
    },
    presentear_raiz: function (estado) {
      if (estado.flags.raiz_so_presente || estado.flags.raiz_pacto) return "O carvalho já recebeu a sua resposta.";
      estado.flags.raiz_so_presente = true;
      V.darItem(estado, "seiva", 1);
      anotar(estado, "Você deu a água lunar sem pedir companhia. O carvalho retribuiu com seiva.");
      return "Verdo fica no tronco e deixa um elixir de seiva.";
    },
    pactar_relento: function (estado) {
      if (estado.flags.relento_pacto) return "Relento já viaja com você.";
      estado.flags.relento_pacto = true;
      return recrutar(estado, "relento", false);
    },
    ignorar_relento: function (estado) {
      estado.flags.relento_ignorado = true;
      anotar(estado, "Você deixou Relento na margem do lago.");
      return "O sapo volta à água sem pressa.";
    },
    pactar_piril: function (estado) {
      if (estado.flags.piril_pacto) return "Piril já viaja com você.";
      estado.flags.piril_pacto = true;
      return recrutar(estado, "piril", false);
    },
    ignorar_piril: function (estado) {
      estado.flags.piril_ignorado = true;
      anotar(estado, "Você deixou Piril entre as flores do bosque.");
      return "A mariposa sobe e some.";
    },
    pactar_talco: function (estado) {
      if (estado.flags.talco_pacto) return "Talco já viaja com você.";
      estado.flags.talco_pacto = true;
      return recrutar(estado, "talco", false);
    },
    ignorar_talco: function (estado) {
      estado.flags.talco_ignorado = true;
      anotar(estado, "Você deixou Talco riscando o pó das ruínas.");
      return "O giz continua sozinho.";
    },
    aceitar_bram: function (estado) {
      if (estado.flags.quest_bram_feita) return "Bram já fez a lâmina.";
      estado.flags.quest_bram_ativa = true;
      anotar(estado, "Bram pediu minério pálido das Ruínas de Thalos.");
      return "A tarefa fica anotada: minério pálido para Bram.";
    },
    entregar_bram: function (estado) {
      if (estado.flags.quest_bram_feita) return "Bram já entregou a espada e a cota.";
      if (!V.temItem(estado, "minerio")) return "Você não tem o minério pálido.";
      V.gastarItem(estado, "minerio", 1);
      estado.flags.quest_bram_ativa = true;
      estado.flags.quest_bram_feita = true;
      V.darEquipamento(estado, "espada_selo");
      V.darEquipamento(estado, "cota");
      anotar(estado, "Bram forjou a espada do selo e a cota de Brumalva.");
      return "Bram martela até tarde. A espada do selo e a cota passam a ser suas.";
    },
    aceitar_nessa: function (estado) {
      if (estado.flags.quest_nessa_feita) return "Nessa já recebeu a pétala.";
      estado.flags.quest_nessa_ativa = true;
      anotar(estado, "Nessa pediu uma pétala-lua da clareira.");
      return "A tarefa fica anotada: uma pétala-lua para Nessa.";
    },
    entregar_nessa: function (estado) {
      if (estado.flags.quest_nessa_feita) return "Nessa já preparou o amuleto.";
      if (!V.temItem(estado, "petala")) return "Você não tem a pétala-lua.";
      V.gastarItem(estado, "petala", 1);
      estado.flags.quest_nessa_ativa = true;
      estado.flags.quest_nessa_feita = true;
      V.darEquipamento(estado, "amuleto_seiva");
      V.darItem(estado, "orvalho", 2);
      anotar(estado, "Nessa trocou a pétala-lua por um amuleto de seiva e dois frascos de orvalho.");
      return "Nessa entrega o amuleto de seiva e dois frascos de orvalho.";
    },
    descansar: function (estado) {
      const custo = estado.flags.hesitou ? 10 : 8;
      if (estado.ouro < custo) return "Toma pede " + custo + " moedas. Você tem " + estado.ouro + ".";
      estado.ouro -= custo;
      estado.grupo.forEach(function (p) {
        p.hp = p.hpMax;
        p.mana = p.manaMax;
      });
      if (V.limparBencoesDescanso) V.limparBencoesDescanso(estado);
      estado.flags.vigor_descanso = true;
      estado.ciclo = Math.floor((estado.ciclo || 0) / 140) * 140;
      anotar(estado, "O grupo descansou na estalagem por " + custo + " moedas.");
      return "O quarto está quente. Vida e alento voltam ao máximo. Na próxima luta o grupo começa mais firme. Bênçãos de mapa se esgotam. Custou " + custo + " moedas.";
    },
    fogueira: function (estado) {
      if (estado.flags.fogueira_usada) return "A fogueira desta trilha já foi usada.";
      const temCarvao = (estado.itens || []).some(function (i) { return i.id === "carvao" && i.qtd > 0; });
      if (temCarvao) V.gastarItem(estado, "carvao", 1);
      else if (estado.ouro >= 6) estado.ouro -= 6;
      else return "Precisa de pó de carvão ou 6 moedas para acender a fogueira.";
      estado.flags.fogueira_usada = true;
      estado.grupo.forEach(function (p) {
        if (p.hp > 0) {
          p.hp = Math.min(p.hpMax, p.hp + Math.ceil(p.hpMax * 0.35));
          p.mana = Math.min(p.manaMax, p.mana + 6);
        }
      });
      if (V.limparBencoesDescanso) V.limparBencoesDescanso(estado);
      estado.flags.vigor_descanso = true;
      anotar(estado, "O grupo aqueceu-se numa fogueira do Bosque Névoa.");
      return "A fogueira aquece o grupo. Vida e alento sobem um pouco. Na próxima luta o grupo começa mais firme. Bênçãos de mapa se esgotam.";
    },
    abrir_bau_praca: function (estado) {
      if (estado.flags.bau_praca) return "O baú da praça já foi aberto.";
      estado.flags.bau_praca = true;
      V.darItem(estado, "seiva", 1);
      V.darItem(estado, "baga", 2);
      estado.ouro = Math.min(99999, estado.ouro + 8);
      anotar(estado, "Um baú escondido atrás da ferraria tinha seiva, bagas e moedas.");
      return "No baú: elixir de seiva, duas bagas de orvalho e 8 moedas.";
    },
    abrir_bau_jardim: function (estado) {
      if (estado.flags.bau_jardim) return "O baú do jardim já foi aberto.";
      estado.flags.bau_jardim = true;
      V.darItem(estado, "orvalho", 1);
      V.darItem(estado, "sais", 1);
      estado.ouro = Math.min(99999, estado.ouro + 12);
      anotar(estado, "No jardim sul de Brumalva havia um baú com orvalho, sais e moedas.");
      return "No baú do jardim: frasco de orvalho, sais de limpeza e 12 moedas.";
    },
    abrir_bau_moinho: function (estado) {
      if (estado.flags.bau_moinho) return "Elias já compartilhou o que tinha.";
      estado.flags.bau_moinho = true;
      V.darItem(estado, "baga", 3);
      estado.ouro = Math.min(99999, estado.ouro + 6);
      anotar(estado, "Elias do moinho deu bagas e algumas moedas.");
      return "Elias entrega três bagas de orvalho e 6 moedas. \"Para a estrada.\"";
    },
    sentar_banco: function (estado) {
      if (estado.flags.banco_brumalva) return "O banco já deu o descanso que podia.";
      estado.flags.banco_brumalva = true;
      (estado.grupo || []).forEach(function (p) {
        p.hp = Math.min(p.hpMax, p.hp + 4);
        p.mana = Math.min(p.manaMax, p.mana + 2);
      });
      anotar(estado, "O grupo sentou no banco leste da praça.");
      return "O vento da praça alivia um pouco a equipe. Vida e alento sobem.";
    },
    abrir_bau_bosque: function (estado) {
      if (estado.flags.bau_bosque) return "O baú do bosque já foi aberto.";
      estado.flags.bau_bosque = true;
      V.darItem(estado, "carvao", 1);
      V.darItem(estado, "oleo", 1);
      estado.ouro = Math.min(99999, estado.ouro + 10);
      anotar(estado, "Um baú sob o musgo do bosque tinha carvão, óleo e moedas.");
      return "No baú: pó de carvão, óleo de brasa e 10 moedas.";
    },
    abrir_bau_bosque_sul: function (estado) {
      if (estado.flags.bau_bosque_sul) return "O baú sob as raízes já foi aberto.";
      estado.flags.bau_bosque_sul = true;
      V.darItem(estado, "seiva", 1);
      estado.ouro = Math.min(99999, estado.ouro + 9);
      anotar(estado, "Sob raízes do bosque sul havia seiva e moedas.");
      return "No baú: elixir de seiva e 9 moedas.";
    },
    abrir_bau_castelo: function (estado) {
      if (estado.flags.bau_castelo) return "O baú do castelo já foi aberto.";
      estado.flags.bau_castelo = true;
      V.darItem(estado, "lamparina", 1);
      V.darItem(estado, "orvalho", 1);
      estado.ouro = Math.min(99999, estado.ouro + 18);
      anotar(estado, "No salão de Aerion havia um baú com lamparina, orvalho e moedas.");
      return "No baú: lamparina benta, frasco de orvalho e 18 moedas.";
    },
    beber_poco: function (estado) {
      if (estado.flags.poco_brumalva) return "O poço da praça já deu o que tinha a dar hoje.";
      estado.flags.poco_brumalva = true;
      const heroi = estado.grupo[estado.ativo] || estado.grupo[0];
      heroi.hp = Math.min(heroi.hpMax, heroi.hp + 12);
      heroi.mana = Math.min(heroi.manaMax, heroi.mana + 4);
      anotar(estado, "Você bebeu do poço de Brumalva.");
      return heroi.nome + " bebe do poço. A água é fria e limpa um pouco a cinza da garganta.";
    },
    fragmento_mata: function (estado) {
      if (estado.flags.fragmento_mata) return "O fragmento da mata já está com você.";
      estado.flags.fragmento_mata = true;
      estado.etapa = 3;
      V.darItem(estado, "orvalho", 1);
      anotar(estado, "O fragmento do santuário foi recuperado. Ainda falta a memória no círculo de raízes.");
      return "Você recolhe o fragmento do selo. Um frasco de orvalho estava na borda do poço. Ao sul, o círculo de raízes guarda a lembrança do primeiro pacto — sem ela o campo não abre. A leste, a Costa das Brumas segue aberta.";
    },
    memoria_mata: function (estado) {
      if (estado.flags.memoria_mata) return "A lembrança do primeiro pacto já está registrada.";
      estado.flags.memoria_mata = true;
      estado.etapa = 4;
      V.darItem(estado, "lamparina", 1);
      anotar(estado, "No círculo das primeiras raízes, o grupo descobriu que a Cinza-Mãe pediu para ser selada. O Campo de Valdria se abre.");
      return "A lembrança se completa: a Cinza-Mãe pediu que a contivessem antes que sua fome de calor consumisse Valdria. O fragmento aquece e o caminho do campo se revela. Uma lamparina antiga ficou entre as raízes.";
    },
    guarda_nevoa_feita: function (estado) {
      if (estado.flags.guarda_nevoa_feita) return "A guarda da névoa já caiu.";
      estado.flags.guarda_nevoa_feita = true;
      V.darItem(estado, "sais", 1);
      estado.ouro = Math.min(99999, (estado.ouro || 0) + 12);
      anotar(estado, "A guarda da névoa cedeu. A trilha sul do bosque ficou mais clara.");
      return "A armadura vazia desaba. A névoa afina. Sais despertos e 12 moedas ficam no pó.";
    },
    colher_trigo: function (estado) {
      if (estado.flags.trigo) return "O trigo do campo já está na bolsa.";
      estado.flags.trigo = true;
      V.darItem(estado, "trigo", 1);
      anotar(estado, "O espantalho de cinza caiu. O trigo do campo voltou à bolsa.");
      return "As espigas caem sem pó. Leve o trigo a Elias, no moinho de Brumalva.";
    },
    aceitar_iria: function (estado) {
      if (estado.flags.quest_iria_feita || estado.flags.quest_iria_ativa) return "A carta de Iria já está a caminho.";
      estado.flags.quest_iria_ativa = true;
      V.darItem(estado, "carta_iria", 1);
      anotar(estado, "Iria confiou uma carta lacrada para Orna, no Campo de Valdria.");
      return "A carta pesa pouco e pede respeito. Entregue a Orna sem abrir o lacre.";
    },
    entregar_iria: function (estado) {
      if (estado.flags.quest_iria_feita) return "A carta já foi entregue.";
      if (!V.temItem(estado, "carta_iria")) return "Falta a carta de Iria.";
      V.gastarItem(estado, "carta_iria", 1);
      estado.flags.quest_iria_feita = true;
      estado.flags.quest_iria_ativa = false;
      V.darItem(estado, "baga", 3);
      estado.ouro = Math.min(99999, (estado.ouro || 0) + 10);
      anotar(estado, "Orna leu a carta de Iria em silêncio e pagou a entrega com farinha da estrada.");
      return "Orna quebra o lacre, lê, e não comenta. Três bagas e 10 moedas — o pagamento de quem entrega sem curiosidade.";
    },
    aceitar_elias: function (estado) {
      if (estado.flags.quest_elias_feita || estado.flags.quest_elias_ativa) return "Elias já pediu o trigo.";
      estado.flags.quest_elias_ativa = true;
      anotar(estado, "Elias pediu o trigo guardado pelo espantalho de cinza no Campo de Valdria.");
      return "Traga o trigo do campo. O moinho espera.";
    },
    entregar_elias: function (estado) {
      if (estado.flags.quest_elias_feita) return "O trigo já foi moído.";
      if (!V.temItem(estado, "trigo")) return "Falta o trigo do campo.";
      V.gastarItem(estado, "trigo", 1);
      estado.flags.quest_elias_feita = true;
      estado.flags.quest_elias_ativa = false;
      V.darItem(estado, "orvalho", 1);
      V.darItem(estado, "baga", 2);
      estado.ouro = Math.min(99999, (estado.ouro || 0) + 14);
      anotar(estado, "Elias moeu o trigo do campo e pagou com orvalho, bagas e moedas.");
      return "A farinha sai clara. Elias entrega um frasco de orvalho, duas bagas e 14 moedas. Guarde o fôlego para Aerion.";
    },
    passagem_campo: function (estado) {
      if (estado.flags.passagem_campo) return "A estrada do campo já está limpa.";
      estado.flags.passagem_campo = true;
      estado.etapa = 4;
      V.darItem(estado, "baga", 2);
      anotar(estado, "A matilha cedeu. Orna abre a estrada das Ruínas de Thalos.");
      return "Os cães de cinza fogem. Orna acena do marco: a estrada das ruínas está aberta. Duas bagas caem da bolsa de viagem.";
    },
    fogueira_campo: function (estado) {
      if (estado.flags.fogueira_campo) return "A fogueira do campo já foi usada.";
      const temCarvao = (estado.itens || []).some(function (i) { return i.id === "carvao" && i.qtd > 0; });
      if (temCarvao) V.gastarItem(estado, "carvao", 1);
      else if (estado.ouro >= 6) estado.ouro -= 6;
      else return "Precisa de pó de carvão ou 6 moedas para acender a fogueira.";
      estado.flags.fogueira_campo = true;
      estado.grupo.forEach(function (p) {
        if (p.hp > 0) {
          p.hp = Math.min(p.hpMax, p.hp + Math.ceil(p.hpMax * 0.35));
          p.mana = Math.min(p.manaMax, p.mana + 6);
        }
      });
      if (V.limparBencoesDescanso) V.limparBencoesDescanso(estado);
      estado.flags.vigor_descanso = true;
      anotar(estado, "O grupo aqueceu-se numa fogueira do Campo de Valdria.");
      return "A fogueira do campo aquece o grupo. Vida e alento sobem. Na próxima luta o grupo começa mais firme.";
    },
    abrir_bau_campo: function (estado) {
      if (estado.flags.bau_campo) return "O baú do campo já foi aberto.";
      estado.flags.bau_campo = true;
      V.darItem(estado, "seiva", 1);
      V.darItem(estado, "carvao", 1);
      estado.ouro = Math.min(99999, estado.ouro + 12);
      anotar(estado, "Um baú no marco do campo tinha seiva, carvão e moedas.");
      return "No baú: elixir de seiva, pó de carvão e 12 moedas.";
    },
    pactar_varzea: function (estado) {
      if (estado.flags.varzea_pacto) return "Várzea já viaja com você.";
      estado.flags.varzea_pacto = true;
      return recrutar(estado, "varzea", false);
    },
    ignorar_varzea: function (estado) {
      estado.flags.varzea_ignorado = true;
      anotar(estado, "Você deixou Várzea no milho seco.");
      return "A lebre some entre as hastes.";
    },
    aceitar_davi: function (estado) {
      if (estado.flags.quest_davi_feita) return "Davi já recebeu a pérola.";
      estado.flags.quest_davi_ativa = true;
      anotar(estado, "Davi pediu uma pérola de bruma na Costa das Brumas.");
      return "A tarefa fica anotada: pérola de bruma para Davi.";
    },
    colher_perola: function (estado) {
      if (estado.flags.perola) return "A pérola de bruma já foi colhida.";
      estado.flags.perola = true;
      V.darItem(estado, "perola", 1);
      anotar(estado, "Você tirou a pérola de bruma da poça salgada.");
      return "A pérola sai fosca e fria. Davi vai reconhecer.";
    },
    entregar_davi: function (estado) {
      if (estado.flags.quest_davi_feita) return "Davi já pagou a troca.";
      if (!V.temItem(estado, "perola")) return "Você não tem a pérola de bruma.";
      V.gastarItem(estado, "perola", 1);
      estado.flags.quest_davi_ativa = true;
      estado.flags.quest_davi_feita = true;
      V.darItem(estado, "oleo", 1);
      V.darItem(estado, "seiva", 2);
      anotar(estado, "Davi trocou a pérola por óleo de brasa e dois elixires de seiva.");
      return "Davi entrega óleo de brasa e dois elixires de seiva.";
    },
    abrir_bau_costa: function (estado) {
      if (estado.flags.bau_costa) return "O baú da costa já foi aberto.";
      estado.flags.bau_costa = true;
      V.darItem(estado, "orvalho", 1);
      V.darItem(estado, "baga", 2);
      estado.ouro = Math.min(99999, estado.ouro + 14);
      anotar(estado, "Um baú na Costa das Brumas tinha orvalho, bagas e moedas.");
      return "No baú: frasco de orvalho, duas bagas e 14 moedas.";
    },
    pactar_mare: function (estado) {
      if (estado.flags.mare_pacto) return "Maré já viaja com você.";
      estado.flags.mare_pacto = true;
      return recrutar(estado, "mare", false);
    },
    ignorar_mare: function (estado) {
      estado.flags.mare_ignorado = true;
      anotar(estado, "Você deixou Maré na pedra da costa.");
      return "O caranguejo volta à espuma.";
    },
    passagem_minas: function (estado) {
      if (estado.flags.passagem_minas) return "O túnel do castelo já está aberto.";
      estado.flags.passagem_minas = true;
      estado.etapa = 6;
      V.darItem(estado, "sal_geada", 1);
      anotar(estado, "O Eco de Pedra calou. O túnel de Aerion abre.");
      return "O eco some. O túnel do castelo fica quieto o bastante para atravessar. Um sal de geada cai do teto.";
    },
    abrir_bau_minas: function (estado) {
      if (estado.flags.bau_minas) return "O baú das minas já foi aberto.";
      estado.flags.bau_minas = true;
      V.darItem(estado, "minerio", 1);
      V.darItem(estado, "carvao", 2);
      estado.ouro = Math.min(99999, estado.ouro + 16);
      anotar(estado, "Um baú na galeria das Minas do Eco tinha minério, carvão e moedas.");
      return "No baú: minério pálido, dois pós de carvão e 16 moedas.";
    },
    pactar_eco: function (estado) {
      if (estado.flags.eco_pacto) return "Eco já viaja com você.";
      estado.flags.eco_pacto = true;
      return recrutar(estado, "eco", false);
    },
    ignorar_eco: function (estado) {
      estado.flags.eco_ignorado = true;
      anotar(estado, "Você deixou Eco na fenda da mina.");
      return "A toupeira some no cristal.";
    },
    colher_petala: function (estado) {
      if (estado.flags.petala) return "A pétala-lua já foi colhida.";
      estado.flags.petala = true;
      V.darItem(estado, "petala", 1);
      anotar(estado, "Você colheu a pétala-lua na clareira.");
      return "A pétala-lua sai inteira, pálida como leite.";
    },
    abrir_bau: function (estado) {
      if (estado.flags.bau_ruinas) return "O baú já foi aberto.";
      estado.flags.bau_ruinas = true;
      V.darItem(estado, "minerio", 1);
      estado.ouro = Math.min(99999, estado.ouro + 14);
      anotar(estado, "O baú da galeria tinha minério pálido e algumas moedas.");
      return "No baú: minério pálido e 14 moedas. O sal de geada veio junto do encontro.";
    },
    fragmento_ruinas: function (estado) {
      if (estado.flags.fragmento_ruinas) return "O fragmento da Sentinela já está com você.";
      estado.flags.fragmento_ruinas = true;
      estado.etapa = 5;
      anotar(estado, "A Sentinela de Pedra cedeu o segundo fragmento. O arquivo de Thalos ainda precisa ser protegido.");
      return "A estátua ajoelha. O fragmento sai quente da pedra. Ao sul das ruínas, o arquivo de Thalos espera — sem ele as minas não abrem.";
    },
    arquivo_thalos: function (estado) {
      if (estado.flags.arquivo_thalos) return "O registro de Thalos já foi recuperado.";
      estado.flags.arquivo_thalos = true;
      estado.etapa = 5;
      V.darItem(estado, "sal_geada", 1);
      anotar(estado, "O arquivo de Thalos revelou que o selo perdeu uma das vozes. As Minas do Eco se abrem.");
      return "O registro sobreviveu: três guardiões ofereceram suas vozes para ensinar a Cinza-Mãe a dormir. Uma dessas vozes se perdeu, e por isso o selo rachou. As minas respondem a esse saber. Um sal de geada estava sob as tábuas.";
    },
    salao_limpo: function (estado) {
      if (estado.flags.salao_limpo) return "O salão já está quieto.";
      estado.flags.salao_limpo = true;
      estado.etapa = 6;
      anotar(estado, "Os estilhaços do salão de Aerion foram dispersos. O Guardião da Cinza espera no poço.");
      return "O salão esvazia. A escada do poço aparece debaixo do pó. O Guardião — última trava, não a Cinza-Mãe — espera no fundo.";
    },
    vitoria_final: function (estado) {
      if (estado.flags.vitoria_final) return "O selo já está fechado.";
      estado.flags.vitoria_final = true;
      estado.etapa = 7;
      estado.cena = "epilogo";
      estado.grupo.forEach(function (p) {
        p.hp = p.hpMax;
        p.mana = p.manaMax;
      });
      anotar(estado, "O selo fecha. A Cinza-Mãe volta a dormir.");
      return "Os fragmentos encaixam. A cinza recua como maré. O grupo recupera o fôlego.";
    },
    ng_plus: function (estado) {
      const nome = estado.nome;
      const dificuldade = estado.dificuldade || "normal";
      const bonus = estado.flags.ng_plus ? 40 : 28;
      const fresco = V.novoJogo(nome, { dificuldade: dificuldade });
      if (!fresco) return "Não foi possível reiniciar a jornada.";
      Object.keys(estado).forEach(function (chave) { delete estado[chave]; });
      Object.assign(estado, fresco);
      estado.ouro = Math.min(99999, estado.ouro + bonus);
      estado.flags.ng_plus = true;
      anotar(estado, nome + " recomeça com o eco do selo já conhecido. +" + bonus + " moedas de partida.");
      return "Uma nova jornada começa. Você traz só o nome, a memória do selo e " + bonus + " moedas a mais.";
    },
  };

  V.aplicarEfeito = function (id, estado) {
    const efeito = EFEITOS[id];
    if (!efeito) return "";
    return efeito(estado) || "";
  };

  V.sortearEmboscadaTrilha = function (estado) {
    if (!estado || estado.cena !== "mata_trilha") return null;
    if (estado.flags.vitoria_final) return null;
    const mult = (V.perfilDificuldade ? V.perfilDificuldade(estado).encontro : 1) || 1;
    const rolagem = Math.random();
    if (rolagem < 0.22 * mult) return "lodo";
    if (rolagem < 0.38 * mult) return "corvos";
    if (estado.flags.fragmento_mata && rolagem < 0.48 * mult) return "emboscada";
    return null;
  };

  V.anotar = anotar;

  V.novoJogo = function (nome, opcoes) {
    const limpo = V.nomeValido(nome);
    if (!limpo) return null;
    opcoes = opcoes || {};
    const pref = (V.config && V.config.dados && V.config.dados.dificuldadePreferida) || "normal";
    const dificuldade = V.normalizarDificuldade
      ? V.normalizarDificuldade(opcoes.dificuldade || pref)
      : (opcoes.dificuldade || pref || "normal");
    const perfil = V.perfilDificuldade ? V.perfilDificuldade(dificuldade) : { ouroInicial: 22, itensExtra: [] };
    const itens = [
      { id: "seiva", qtd: 2 }, { id: "sais", qtd: 1 }, { id: "carvao", qtd: 1 },
      { id: "baga", qtd: 2 }, { id: "vaso_pacto", qtd: 3 },
    ];
    (perfil.itensExtra || []).forEach(function (extra) {
      const achou = itens.find(function (i) { return i.id === extra.id; });
      if (achou) achou.qtd += extra.qtd || 1;
      else itens.push({ id: extra.id, qtd: extra.qtd || 1 });
    });
    return {
      versao: 2,
      salvoEm: null,
      nome: limpo,
      cena: "praca",
      ouro: perfil.ouroInicial != null ? perfil.ouroInicial : 22,
      etapa: 1,
      flags: {},
      cronica: [{
        texto: limpo + " chega a Brumalva ao anoitecer, pronto para o primeiro pacto e o rumor da Cinza-Mãe. Jornada em " +
          (V.nomeDificuldade ? V.nomeDificuldade(dificuldade) : dificuldade) + ".",
        etapa: 1,
      }],
      grupo: [],
      armazem: [],
      ativo: 0,
      principal: 0,
      dificuldade: dificuldade,
      itens: itens,
      arsenal: ["lamina", "manto"],
      equip: { arma: "lamina", armadura: "manto", amuleto: null },
      vitorias: 0,
      powerups: [],
      bencoes: [],
      reliquias: [],
      moedasEncanto: 0,
      encantamentos: V.normalizarEncantamentos ? V.normalizarEncantamentos(null) : {},
      codex: { inimigos: [], locais: ["praca"] },
      overworld: { zona: "brumalva", x: 20, y: 16, dir: "cima" },
      aparencia: V.normalizarAparencia(null),
      ciclo: 20,
      achados: {},
    };
  };

  V.criaturasDoGrupo = function (estado) {
    return (estado.grupo || []).filter(function (p) {
      const modelo = V.PESSOAS[p.modelo || p.uid];
      return modelo && modelo.especie !== "humano" && p.uid !== "andarilho" && p.uid !== "lira";
    });
  };

  V.faseDoDia = function (estado) {
    const ciclo = Math.max(0, estado && estado.ciclo || 0);
    return Math.floor(ciclo / 35) % 4;
  };

  V.nomeFaseDia = function (estado) {
    return ["Manhã", "Dia", "Tarde", "Noite"][V.faseDoDia(estado)] || "Dia";
  };

  V.avancarCiclo = function (estado, passos) {
    if (!estado) return;
    const antes = V.faseDoDia(estado);
    estado.ciclo = (estado.ciclo || 0) + (passos || 1);
    return V.faseDoDia(estado) !== antes ? V.nomeFaseDia(estado) : null;
  };

  V.colherMundo = function (estado, tipo, chave) {
    estado.achados = estado.achados || {};
    if (estado.achados[chave]) {
      return tipo === "agua"
        ? "Esta margem já foi vasculhada."
        : tipo === "flor"
          ? "Estas flores já foram colhidas."
          : "Não há mais nada aqui.";
    }
    estado.achados[chave] = true;
    const r = Math.random();
    if (tipo === "flor") {
      if (r < 0.45) { V.darItem(estado, "baga", 1); return "Você colhe uma baga de orvalho entre as pétalas."; }
      if (r < 0.7) { V.darItem(estado, "seiva", 1); return "Uma gota de seiva escorre da haste. Guardada."; }
      if (r < 0.88) { estado.ouro = Math.min(99999, estado.ouro + 3); return "Sob as flores, 3 moedas esquecidas."; }
      return "As flores soltam perfume e nada mais. Ainda assim vale a pausa.";
    }
    if (tipo === "agua") {
      if (r < 0.4) { V.darItem(estado, "baga", 1); return "Na beira, uma baga fria. Parece peixe, mas é fruta."; }
      if (r < 0.65) { V.darItem(estado, "carvao", 1); return "No limo, um pedaço de carvão usable."; }
      if (r < 0.82) { estado.ouro = Math.min(99999, estado.ouro + 4); return "Uma moeda brilha no fundo raso. +4."; }
      return "A água só devolve o seu reflexo. Sem pesca hoje.";
    }
    return "Nada.";
  };

  V.sortearEventoTrilha = function (estado) {
    if (!estado || !estado.overworld) return null;
    if (Math.random() > 0.07) return null;
    const zona = estado.overworld.zona;
    const tabela = [
      { texto: "Um vento curto passa. Cheira a chuva que ainda não caiu." },
      { texto: "Você acha 2 moedas no barro da trilha.", ouro: 2 },
      { texto: "Uma baga rolou do mato até o seu pé.", item: "baga" },
      { texto: "O grupo recupera o fôlego sem perceber.", cura: 4 },
      { texto: "Uma pedra antiga tem um risco: «o selo pede três».", soBosque: true },
      { texto: "Pó branco cai do teto rachado. Você limpa a manga.", soRuinas: true },
      { texto: "Alguém deixou um punhado de carvão junto a um marco.", item: "carvao", soBosque: true },
      { texto: "O vento do campo traz cheiro de milho seco e cinza.", soCampo: true },
      { texto: "Uma moeda brilha entre pedras da estrada.", ouro: 3, soCampo: true },
      { texto: "A maré deixa um fio de sal na bota.", soCosta: true },
      { texto: "Você acha uma baga gelada na espuma.", item: "baga", soCosta: true },
      { texto: "O túnel responde um passo atrasado. Eco de pedra, não de gente.", soMinas: true },
      { texto: "Um pedaço de carvão rola do teto da galeria.", item: "carvao", soMinas: true },
    ];
    const ok = tabela.filter(function (e) {
      if (e.soBosque && zona !== "bosque") return false;
      if (e.soRuinas && zona !== "ruinas") return false;
      if (e.soCampo && zona !== "campo") return false;
      if (e.soCosta && zona !== "costa") return false;
      if (e.soMinas && zona !== "minas") return false;
      return true;
    });
    const ev = ok[Math.floor(Math.random() * ok.length)];
    if (!ev) return null;
    if (ev.ouro) estado.ouro = Math.min(99999, (estado.ouro || 0) + ev.ouro);
    if (ev.item) V.darItem(estado, ev.item, 1);
    if (ev.cura) {
      estado.grupo.forEach(function (p) {
        if (p.hp > 0) p.hp = Math.min(p.hpMax, p.hp + ev.cura);
      });
    }
    return ev.texto;
  };

  V.cumpre = function (requer, estado) {
    if (!requer) return true;
    if (requer.flag && !estado.flags[requer.flag]) return false;
    if (requer.semFlag && estado.flags[requer.semFlag]) return false;
    const flags = requer.flags || [];
    const sem = requer.semFlags || [];
    if (flags.some(function (f) { return !estado.flags[f]; })) return false;
    if (sem.some(function (f) { return estado.flags[f]; })) return false;
    if (requer.etapaMin && estado.etapa < requer.etapaMin) return false;
    if (requer.item && !V.temItem(estado, requer.item)) return false;
    if (requer.semItem && V.temItem(estado, requer.semItem)) return false;
    return true;
  };

  V.motivoCena = function (estado, cenaId) {
    const cena = V.CENAS[cenaId];
    if (!cena) return "Lugar desconhecido.";
    if (cena.mapa === "mata" && estado.etapa < 2) return "O Bosque Névoa ainda está fechado. Fale com a anciã Maela.";
    if (cena.mapa === "campo" && !estado.flags.memoria_mata && (estado.etapa || 1) < 4) return "O campo só se revela depois que você entende a lembrança guardada no Bosque Névoa.";
    if (cena.mapa === "ruinas" && !estado.flags.passagem_campo) return "As ruínas esperam a estrada limpa no Campo de Valdria.";
    if (cena.mapa === "minas" && !estado.flags.arquivo_thalos && (estado.etapa || 1) < 6) return "O arquivo de Thalos ainda guarda uma verdade necessária para atravessar as minas.";
    if (cena.mapa === "castelo" && !estado.flags.passagem_minas) return "O castelo não abre sem silenciar o Eco de Pedra.";
    if (cenaId === "epilogo" && !estado.flags.vitoria_final) return "A história ainda não chegou ao fim.";
    return null;
  };

  V.motivoMapa = function (estado, mapa) {
    if (mapa === "mata" && estado.etapa < 2) return "A anciã ainda não abriu o caminho.";
    if (mapa === "campo" && !estado.flags.memoria_mata && (estado.etapa || 1) < 4) return "A lembrança do primeiro pacto ainda não foi recuperada.";
    if (mapa === "ruinas" && !estado.flags.passagem_campo) return "A estrada do campo ainda está tomada.";
    if (mapa === "minas" && !estado.flags.arquivo_thalos && (estado.etapa || 1) < 6) return "O arquivo de Thalos ainda não foi recuperado.";
    if (mapa === "castelo" && !estado.flags.passagem_minas) return "O Eco de Pedra ainda fecha o túnel.";
    return null;
  };

  V.HUBS = {
    pedralva: "praca",
    mata: "mata_trilha",
    campo: "campo_estrada",
    costa: "costa_praia",
    ruinas: "ruinas_entrada",
    minas: "minas_galeria",
    castelo: "castelo_portao",
  };

  V.descreverCena = function (estado) {
    if (estado.cena === "epilogo" || estado.flags.vitoria_final && estado.cena === "epilogo") {
      return V.textoEpilogo(estado);
    }
    const cena = V.CENAS[estado.cena] || V.CENAS.praca;
    const extras = (cena.notas || []).filter(function (nota) {
      return V.cumpre(nota.requer, estado);
    }).map(function (nota) { return nota.texto; });
    const base = estado.cena === "epilogo" ? V.textoEpilogo(estado) : cena.descricao;
    return [base].concat(extras).filter(Boolean).join("\n\n");
  };

  V.acoesDaCena = function (estado) {
    const cena = V.CENAS[estado.cena] || V.CENAS.praca;
    return (cena.acoes || []).filter(function (acao) { return V.cumpre(acao.requer, estado); });
  };

  V.textoEpilogo = function (estado) {
    const partes = [
      "O poço do Castelo Aerion fica quieto. " + estado.nome + " encaixa os fragmentos e o selo fecha com um som de pedra molhada.",
      "A Cinza-Mãe não morre. Ela dorme. Valdria ganha tempo, que é o que os reinos vivos sabem fazer.",
    ];
    if (estado.flags.hesitou) partes.push("Em Brumalva, Maela recebe você com pão e com um silêncio que ainda lembra a sua dúvida.");
    else partes.push("Em Brumalva, Maela guarda um lugar à mesa e não pergunta quantas vezes você teve medo.");
    if (estado.flags.lira_aliada && estado.flags.lira_recusou) partes.push("Sira Vale caminha manca e não cobra a recusa da mata.");
    else if (estado.flags.lira_aliada) partes.push("Sira Vale limpa o arco e diz que a mata, por hoje, pode descansar.");
    if (estado.flags.cinabre_pacto) partes.push("Brasca dorme sobre a lareira. O pacto foi cumprido, e ela pode ir quando quiser.");
    if (estado.flags.lobo_pacto) partes.push("Nevulho some na névoa da ponte e volta na hora do pão.");
    if (estado.flags.raiz_pacto) partes.push("Verdo deixa uma folha nova no batente da porta.");
    else if (estado.flags.raiz_so_presente) partes.push("O carvalho da mata floresce fora de época. O espírito não veio, mas a água foi bem dada.");
    if (estado.flags.relento_pacto) partes.push("Relento dorme numa tigela rasa junto à porta. O orvalho dela não molha o chão.");
    if (estado.flags.piril_pacto) partes.push("Piril apaga e acende no beiral, como quem conta as horas sem pressa.");
    if (estado.flags.talco_pacto) partes.push("Talco deixa um risco branco no batente e some atrás do móvel.");
    if (estado.flags.varzea_pacto) partes.push("Várzea dorme no limiar e só acorda com vento de campo.");
    if (estado.flags.mare_pacto) partes.push("Maré arrasta a pinça na soleira, como quem conta maré mesmo em terra.");
    if (estado.flags.eco_pacto) partes.push("Eco escuta a parede da casa e aprova o silêncio.");
    if (estado.flags.quest_bram_feita) partes.push("Bram pendura a lâmina emprestada na parede, como quem guarda uma história.");
    if (estado.flags.quest_nessa_feita) partes.push("Nessa pendura a pétala-lua para secar, longe da cinza.");
    if (estado.flags.quest_davi_feita) partes.push("Davi manda dizer que a rede voltou a pegar peixe sem cinza.");
    if (estado.flags.quest_iria_feita) partes.push("Iria guarda a resposta de Orna numa gaveta, sem ler em voz alta.");
    if (estado.flags.quest_elias_feita) partes.push("Elias deixa um pão na soleira, ainda quente do moinho.");
    if (estado.flags.memoria_mata) partes.push("No bosque, o círculo de raízes ficou quieto — a lembrança cumpriu o combinado.");
    if (estado.flags.arquivo_thalos) partes.push("O arquivo de Thalos não some mais: alguém leu, e isso basta para a pedra.");
    if (estado.flags.passagem_campo) partes.push("Orna deixa o marco do campo sem cães de guarda.");
    if (estado.flags.passagem_minas) partes.push("Korr jura que o Eco de Pedra ainda sussurra, mas baixo demais para fechar o túnel.");
    return partes.join("\n\n");
  };

  V.listarSecundarias = function (estado) {
    const lista = [];
    if (estado.flags.fragmento_mata && !estado.flags.memoria_mata) {
      lista.push({ nome: "Memória do bosque", estado: "Em curso", texto: "No sul do Bosque Névoa, enfrente a lembrança no círculo de raízes." });
    } else if (estado.flags.memoria_mata) {
      lista.push({ nome: "Memória do bosque", estado: "Feita", texto: "A Cinza-Mãe pediu contenção. O campo se abriu." });
    }
    if (estado.flags.fragmento_ruinas && !estado.flags.arquivo_thalos) {
      lista.push({ nome: "Arquivo de Thalos", estado: "Em curso", texto: "Proteja o arquivo nas ruínas. Sem ele as minas não abrem." });
    } else if (estado.flags.arquivo_thalos) {
      lista.push({ nome: "Arquivo de Thalos", estado: "Feita", texto: "O selo perdeu uma voz. As minas responderam." });
    }
    if (estado.flags.quest_bram_feita) lista.push({ nome: "Aço de Bram", estado: "Feita", texto: "A espada do selo e a cota foram forjadas." });
    else if (estado.flags.quest_bram_ativa) lista.push({ nome: "Minério pálido", estado: "Em curso", texto: "Leve minério pálido das ruínas ao ferreiro Bram." });
    if (estado.flags.quest_nessa_feita) lista.push({ nome: "Pétala de Nessa", estado: "Feita", texto: "O amuleto de seiva ficou com você." });
    else if (estado.flags.quest_nessa_ativa) lista.push({ nome: "Pétala-lua", estado: "Em curso", texto: "Leve uma pétala-lua da clareira para Nessa." });
    if (estado.flags.quest_iria_feita) lista.push({ nome: "Carta de Iria", estado: "Feita", texto: "Orna recebeu a carta lacrada." });
    else if (estado.flags.quest_iria_ativa) lista.push({ nome: "Carta de Iria", estado: "Em curso", texto: "Entregue a carta lacrada a Orna, no Campo de Valdria." });
    if (estado.flags.quest_elias_feita) lista.push({ nome: "Trigo do moinho", estado: "Feita", texto: "Elias moeu o trigo do campo." });
    else if (estado.flags.quest_elias_ativa) lista.push({ nome: "Trigo do moinho", estado: "Em curso", texto: "Derrote o espantalho no campo e leve o trigo a Elias." });
    if (estado.flags.chave_fornalha && !estado.flags.cinabre_pacto && !estado.flags.cinabre_ignorado) {
      lista.push({ nome: "Brasa presa", estado: "Em curso", texto: "Brasca está na fornalha velha. Um pacto se oferece; uma coleira, não." });
    }
    if (estado.flags.lobo_pacto) lista.push({ nome: "Pacto do espinheiro", estado: "Feita", texto: "Nevulho veio por resgate, não por captura." });
    if (estado.flags.raiz_pacto) lista.push({ nome: "Pacto do carvalho", estado: "Feita", texto: "Verdo aceitou abrigo." });
    if (!estado.flags.relento_pacto && !estado.flags.relento_ignorado) {
      lista.push({ nome: "Sapo da margem", estado: "Em curso", texto: "Relento está no limo perto da água de Brumalva." });
    } else if (estado.flags.relento_pacto) {
      lista.push({ nome: "Pacto do limo", estado: "Feita", texto: "Relento viaja no ombro, frio e quieto." });
    }
    if (!estado.flags.piril_pacto && !estado.flags.piril_ignorado) {
      lista.push({ nome: "Lume do bosque", estado: "Em curso", texto: "Piril gira nas flores do Bosque Névoa." });
    } else if (estado.flags.piril_pacto) {
      lista.push({ nome: "Pacto do pólen", estado: "Feita", texto: "Piril aceitou a mão aberta." });
    }
    if (estado.flags.fragmento_mata && !estado.flags.talco_pacto && !estado.flags.talco_ignorado) {
      lista.push({ nome: "Giz das ruínas", estado: "Em curso", texto: "Talco risca o pó sob os pilares de Thalos." });
    } else if (estado.flags.talco_pacto) {
      lista.push({ nome: "Pacto do giz", estado: "Feita", texto: "Talco marca a bota e segue." });
    }
    if (estado.flags.memoria_mata && !estado.flags.passagem_campo) {
      lista.push({ nome: "Estrada do campo", estado: "Em curso", texto: "Limpe a matilha no Campo de Valdria para Orna abrir o caminho." });
    } else if (estado.flags.passagem_campo) {
      lista.push({ nome: "Estrada do campo", estado: "Feita", texto: "A matilha cedeu. Thalos tem estrada." });
    }
    if (estado.flags.fragmento_mata && !estado.flags.guarda_nevoa_feita) {
      lista.push({ nome: "Guarda da névoa", estado: "Em curso", texto: "Uma armadura vazia bloqueia a trilha sul do bosque." });
    } else if (estado.flags.guarda_nevoa_feita) {
      lista.push({ nome: "Guarda da névoa", estado: "Feita", texto: "A névoa afiou. A trilha sul ficou mais clara." });
    }
    if (estado.flags.fragmento_mata && !estado.flags.varzea_pacto && !estado.flags.varzea_ignorado) {
      lista.push({ nome: "Lebre do campo", estado: "Em curso", texto: "Várzea espera no milho seco do Campo de Valdria." });
    } else if (estado.flags.varzea_pacto) {
      lista.push({ nome: "Pacto do vento", estado: "Feita", texto: "Várzea viaja no ombro." });
    }
    if (estado.flags.quest_davi_feita) lista.push({ nome: "Pérola de Davi", estado: "Feita", texto: "Óleo e seiva vieram da costa." });
    else if (estado.flags.quest_davi_ativa) lista.push({ nome: "Pérola de bruma", estado: "Em curso", texto: "Leve uma pérola de bruma da poça da costa para Davi." });
    else if (estado.flags.fragmento_mata) lista.push({ nome: "Costa das Brumas", estado: "Em curso", texto: "A leste do bosque há costa, pescador e pacto de pinça." });
    if (!estado.flags.mare_pacto && !estado.flags.mare_ignorado && estado.flags.fragmento_mata) {
      lista.push({ nome: "Caranguejo da costa", estado: "Em curso", texto: "Maré está na pedra da Costa das Brumas." });
    } else if (estado.flags.mare_pacto) {
      lista.push({ nome: "Pacto da maré", estado: "Feita", texto: "Maré aperta a bota e segue." });
    }
    if (estado.flags.fragmento_ruinas && !estado.flags.passagem_minas) {
      lista.push({ nome: "Túnel do eco", estado: "Em curso", texto: "Silencie o Eco de Pedra nas Minas do Eco." });
    } else if (estado.flags.passagem_minas) {
      lista.push({ nome: "Túnel do eco", estado: "Feita", texto: "Aerion tem caminho pelo subterrâneo." });
    }
    if (estado.flags.fragmento_ruinas && !estado.flags.eco_pacto && !estado.flags.eco_ignorado) {
      lista.push({ nome: "Cristal da mina", estado: "Em curso", texto: "Eco escuta a parede nas Minas do Eco." });
    } else if (estado.flags.eco_pacto) {
      lista.push({ nome: "Pacto do eco", estado: "Feita", texto: "Eco viaja na manga." });
    }
    return lista;
  };

  V.prepararCombate = function (estado, encontroId) {
    const encontro = V.ENCONTROS[encontroId];
    if (!encontro) throw new Error("Encontro desconhecido: " + encontroId);
    const bonus = V.bonusReliquias ? V.bonusReliquias(estado) : { atk: 0, def: 0, mag: 0 };
    const vigor = !!estado.flags.vigor_descanso;
    if (vigor) estado.flags.vigor_descanso = false;
    const equipe = V.criaturasDoGrupo(estado);
    if (!equipe.length) throw new Error("Sem criaturas para lutar.");
    let ativoUid = estado.grupo[estado.ativo] && estado.grupo[estado.ativo].uid;
    if (!ativoUid || !equipe.some(function (p) { return p.uid === ativoUid && p.hp > 0; })) {
      const viva = equipe.find(function (p) { return p.hp > 0; }) || equipe[0];
      ativoUid = viva.uid;
      estado.ativo = Math.max(0, estado.grupo.findIndex(function (p) { return p.uid === ativoUid; }));
    }
    const aliados = equipe.map(function (pessoa) {
      const copia = V.clonar(pessoa);
      const atributos = V.atributos(pessoa, estado);
      const hpMax = V.hpMaxDe ? V.hpMaxDe(pessoa, estado) : pessoa.hpMax;
      const manaMax = V.manaMaxDe ? V.manaMaxDe(pessoa, estado) : pessoa.manaMax;
      copia.hpMax = hpMax;
      copia.manaMax = manaMax;
      copia.hp = Math.min(hpMax, Math.max(0, pessoa.hp));
      copia.mana = Math.min(manaMax, Math.max(0, pessoa.mana));
      copia.atk = atributos.atk + (bonus.atk || 0);
      copia.def = atributos.def + (bonus.def || 0) + (vigor ? 2 : 0);
      copia.mag = atributos.mag + (bonus.mag || 0);
      copia.spd = atributos.spd;
      copia.bid = pessoa.uid;
      copia.lado = "aliado";
      copia.especie = "criatura";
      copia.status = vigor ? [{ id: "escudo", duracao: 2 }] : [];
      return copia;
    });
    const inimigos = encontro.inimigos.map(function (id, indice) {
      const base = V.clonar(V.INIMIGOS[id]);
      base.uid = id;
      base.modelo = id;
      base.bid = id + "-" + indice;
      base.lado = "inimigo";
      base.hpMax = base.hp;
      base.manaMax = base.mana;
      base.nivel = 1;
      base.status = [];
      if (V.escalarInimigoPorDificuldade) V.escalarInimigoPorDificuldade(base, estado);
      return base;
    });
    const ativoCombate = Math.max(0, aliados.findIndex(function (p) { return p.uid === ativoUid; }));
    return V.iniciarCombate(aliados, inimigos, {
      fugir: encontro.fugir,
      titulo: encontro.titulo,
      encontroId: encontroId,
      ativo: ativoCombate,
      dificuldade: estado.dificuldade || "normal",
    });
  };

  V.aplicarVida = function (estado, combate, reviver) {
    combate.aliados.forEach(function (copia) {
      const pessoa = estado.grupo.find(function (g) { return g.uid === copia.uid; });
      if (!pessoa) return;
      const hpTeto = V.hpMaxDe ? V.hpMaxDe(pessoa, estado) : pessoa.hpMax;
      const manaTeto = V.manaMaxDe ? V.manaMaxDe(pessoa, estado) : pessoa.manaMax;
      pessoa.hp = Math.max(0, Math.min(hpTeto, copia.hp));
      pessoa.mana = Math.max(0, Math.min(manaTeto, copia.mana));
    });
    if (reviver) {
      estado.grupo.forEach(function (pessoa) {
        if (pessoa.hp <= 0) pessoa.hp = 1;
      });
    }
    const ativo = combate.aliados[combate.ativo];
    if (ativo) {
      const idx = estado.grupo.findIndex(function (g) { return g.uid === ativo.uid; });
      if (idx >= 0 && estado.grupo[idx].hp > 0) estado.ativo = idx;
    }
  };

  V.concluirVitoria = function (estado, encontroId) {
    const encontro = V.ENCONTROS[encontroId];
    const mensagens = [];
    estado.vitorias = (estado.vitorias || 0) + 1;
    estado.codex = estado.codex || { inimigos: [], locais: [] };
    (encontro.inimigos || []).forEach(function (id) {
      if (estado.codex.inimigos.indexOf(id) < 0) estado.codex.inimigos.push(id);
    });
    if (encontro.ouro) {
      const diffOuro = (V.perfilDificuldade ? V.perfilDificuldade(estado).ouro : 1) || 1;
      const ganho = Math.max(1, Math.round(encontro.ouro * (V.multiplicadorOuro ? V.multiplicadorOuro(estado) : 1) * diffOuro));
      estado.ouro = Math.min(99999, estado.ouro + ganho);
      mensagens.push("O grupo encontra " + ganho + " moedas.");
    }
    (encontro.itens || []).forEach(function (item) {
      V.darItem(estado, item.id, item.qtd);
      mensagens.push("Você obtém " + V.ITENS[item.id].nome + ".");
    });
    if (!encontro.chefe && Math.random() < 0.22) {
      const vaso = Math.random() < 0.18 ? "vaso_bruma" : "vaso_pacto";
      V.darItem(estado, vaso, 1);
      mensagens.push("Entre os restos, um " + V.ITENS[vaso].nome + " intacto.");
    }
    if (encontro.efeito) {
      const texto = V.aplicarEfeito(encontro.efeito, estado);
      if (texto) mensagens.push(texto);
    }
    const xpBase = encontro.xp || 0;
    const diffXp = (V.perfilDificuldade ? V.perfilDificuldade(estado).xp : 1) || 1;
    const xp = Math.max(0, Math.round(xpBase * (V.multiplicadorXp ? V.multiplicadorXp(estado) : 1) * diffXp));
    const subidas = V.concederXp(estado, xp);
    const principal = V.pessoaPrincipal ? V.pessoaPrincipal(estado) : null;
    const xpPrincipal = principal
      ? Math.max(xp, Math.round(xp * (V.XP_MULT_PRINCIPAL || 1.5)))
      : xp;
    if (principal && xpPrincipal > xp) {
      mensagens.push(
        "O grupo ganha " + xp + " de experiência. " +
        principal.nome + " (principal) recebe " + xpPrincipal + "."
      );
    } else {
      mensagens.push("O grupo ganha " + xp + " de experiência.");
    }
    if (estado.flags.vitoria_final && V.config) {
      V.config.conquista("selo_refeito");
      if (!estado.flags.fugiu_alguma) V.config.conquista("sem_fugir");
      if (estado.dificuldade === "dificil") V.config.conquista("cinza_dificil");
    }
    if (estado.grupo.length >= (V.MAX_EQUIPE || 6) && V.config) V.config.conquista("grupo_cheio");
    return { mensagens: mensagens, subidas: subidas };
  };

  V.usarFora = function (estado, id, uid) {
    const item = V.ITENS[id];
    if (!item) return "Item desconhecido.";
    if (item.tipo !== "cura" && item.tipo !== "mana") return "Isso é para usar no meio da batalha.";
    const pessoa = estado.grupo.find(function (p) { return p.uid === uid; }) || estado.grupo[estado.ativo] || estado.grupo[0];
    if (!pessoa) return "Não há ninguém para receber isso.";
    if (item.tipo === "cura" && pessoa.hp >= pessoa.hpMax) return pessoa.nome + " já está com a vida cheia.";
    if (item.tipo === "mana" && pessoa.mana >= pessoa.manaMax) return pessoa.nome + " já está com o alento cheio.";
    if (!V.gastarItem(estado, id, 1)) return "A bolsa não tem esse item.";
    if (item.tipo === "cura") {
      const antes = pessoa.hp;
      pessoa.hp = Math.min(pessoa.hpMax, pessoa.hp + item.poder);
      return pessoa.nome + " recupera " + (pessoa.hp - antes) + " de vida.";
    }
    const antes = pessoa.mana;
    pessoa.mana = Math.min(pessoa.manaMax, pessoa.mana + item.poder);
    return pessoa.nome + " recupera " + (pessoa.mana - antes) + " de alento.";
  };

  V.custoDescanso = function (estado) {
    return estado.flags.hesitou ? 10 : 8;
  };
})();
