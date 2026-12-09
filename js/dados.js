(function () {
  const V = (window.Valdria = window.Valdria || {});

  V.AFINIDADES = [
    { id: "fogo", nome: "Fogo", vence: ["Gelo", "Natureza"], cor: "#e07a3d" },
    { id: "gelo", nome: "Gelo", vence: ["Natureza", "Sombra"], cor: "#7fd3ff" },
    { id: "natureza", nome: "Natureza", vence: ["Sombra", "Arcano"], cor: "#4f8f3a" },
    { id: "luz", nome: "Luz", vence: ["Sombra", "Gelo"], cor: "#ffe9a0" },
    { id: "sombra", nome: "Sombra", vence: ["Luz", "Arcano"], cor: "#7a6a9a" },
    { id: "arcano", nome: "Arcano", vence: ["Luz", "Fogo"], cor: "#8aa0e0" },
  ];

  V.STATUS = {
    queimadura: { nome: "Queimadura" },
    geada: { nome: "Geada" },
    enraizado: { nome: "Enraizado" },
    veneno: { nome: "Veneno" },
    bencao: { nome: "Bênção" },
    ofuscado: { nome: "Ofuscado" },
    escudo: { nome: "Véu" },
    oleo: { nome: "Óleo de brasa" },
  };

  V.ETAPAS = [
    null,
    { titulo: "Ouvir Brumalva", detalhe: "Procure a anciã Maela, firme o primeiro pacto e entenda o que rachou o selo." },
    { titulo: "Fragmento da mata", detalhe: "Atravesse o Bosque Névoa e recupere o fragmento no santuário." },
    { titulo: "A memória do Bosque", detalhe: "No círculo de raízes, recupere a lembrança do primeiro pacto. Só ela abre o Campo de Valdria." },
    { titulo: "Campo e Ruínas", detalhe: "Limpe a matilha com Orna e vença a Sentinela de Pedra em Thalos." },
    { titulo: "O arquivo de Thalos", detalhe: "Proteja o arquivo perdido. Sem ele, as Minas do Eco não revelam o caminho de Aerion." },
    { titulo: "O poço do castelo", detalhe: "Silencie o Eco de Pedra, limpe o salão de Aerion e enfrente o Guardião da Cinza." },
    { titulo: "Selo refeito", detalhe: "A Cinza-Mãe dorme de novo. Valdria ganha tempo — e memória." },
  ];

  V.HABILIDADES = {
    golpe: { nome: "Golpe firme", custo: 0, tipo: "fisico", poder: 10, afinidade: null, alvo: "inimigo", texto: "Um corte direto, sem firula." },
    centelha: { nome: "Centelha rúnica", custo: 4, tipo: "magico", poder: 13, afinidade: "arcano", alvo: "inimigo", texto: "Faísca azul que segue o fio da lâmina." },
    lamina_runa: { nome: "Lâmina de runa", custo: 7, tipo: "magico", poder: 18, afinidade: "arcano", alvo: "inimigo", texto: "O corte leva uma letra antiga no meio." },
    veu_curto: { nome: "Véu curto", custo: 5, tipo: "suporte", poder: 0, afinidade: "arcano", alvo: "si", efeito: { id: "escudo", duracao: 3 }, texto: "Um véu fino reduz o impacto recebido." },
    tiro: { nome: "Tiro certo", custo: 0, tipo: "fisico", poder: 11, afinidade: null, alvo: "inimigo", texto: "Flecha curta, mira paciente." },
    espinho: { nome: "Espinho vivo", custo: 4, tipo: "magico", poder: 12, afinidade: "natureza", alvo: "inimigo", efeito: { id: "enraizado", duracao: 2, chance: 0.6 }, texto: "O chão segura o alvo por um instante." },
    nevoa_verde: { nome: "Névoa verde", custo: 6, tipo: "cura", poder: 14, afinidade: "natureza", alvo: "aliado", texto: "Névoa morna que fecha cortes." },
    raizes: { nome: "Raízes de caça", custo: 7, tipo: "magico", poder: 14, afinidade: "natureza", alvo: "inimigo", efeito: { id: "enraizado", duracao: 3 }, texto: "Raízes prendem pernas e patas." },
    arranhao: { nome: "Arranhão de brasa", custo: 0, tipo: "fisico", poder: 10, afinidade: "fogo", alvo: "inimigo", texto: "Garras quentes e curtas." },
    labareda: { nome: "Labareda curta", custo: 4, tipo: "magico", poder: 13, afinidade: "fogo", alvo: "inimigo", efeito: { id: "queimadura", duracao: 3, chance: 0.75 }, texto: "Um sopro de fornalha." },
    brasa: { nome: "Brasa contínua", custo: 7, tipo: "magico", poder: 16, afinidade: "fogo", alvo: "inimigo", efeito: { id: "queimadura", duracao: 3 }, texto: "A brasa gruda e continua queimando." },
    fornalha: { nome: "Fornalha viva", custo: 8, tipo: "magico", poder: 20, afinidade: "fogo", alvo: "inimigo", efeito: { id: "queimadura", duracao: 3 }, texto: "Calor de adulto: a brasa já não pede licença." },
    mare_gelo: { nome: "Maré de gelo", custo: 8, tipo: "magico", poder: 19, afinidade: "gelo", alvo: "inimigo", efeito: { id: "geada", duracao: 3 }, texto: "Onda adulta que trava joelho e orgulho." },
    supernova: { nome: "Pólen-supernova", custo: 8, tipo: "magico", poder: 20, afinidade: "luz", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2 }, texto: "O lume cresceu. O clarão não é mais breve." },
    uivo_fundo: { nome: "Uivo do véu", custo: 8, tipo: "magico", poder: 19, afinidade: "sombra", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 3 }, texto: "O lobo adulto faz a névoa responder." },
    bosque_vivo: { nome: "Bosque vivo", custo: 8, tipo: "magico", poder: 18, afinidade: "natureza", alvo: "inimigo", efeito: { id: "enraizado", duracao: 3 }, texto: "Raízes adultas: o chão vira armadilha." },
    runa_antiga: { nome: "Runa antiga", custo: 8, tipo: "magico", poder: 19, afinidade: "arcano", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2 }, texto: "A letra completa, escrita com casco maduro." },
    vendaval_alto: { nome: "Vendaval alto", custo: 8, tipo: "magico", poder: 19, afinidade: "natureza", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2 }, texto: "O vento do campo adulto derruba mira." },
    pinca_real: { nome: "Pinça real", custo: 8, tipo: "fisico", poder: 18, afinidade: "gelo", alvo: "inimigo", efeito: { id: "geada", duracao: 2, chance: 0.7 }, texto: "A casca adulta aperta sem pressa." },
    eco_profundo: { nome: "Eco profundo", custo: 8, tipo: "magico", poder: 20, afinidade: "arcano", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2 }, texto: "O túnel inteiro responde ao cristal maduro." },
    mordida: { nome: "Mordida pálida", custo: 0, tipo: "fisico", poder: 12, afinidade: null, alvo: "inimigo", texto: "Presas feitas de névoa sólida." },
    veu_nevoa: { nome: "Véu de névoa", custo: 4, tipo: "magico", poder: 10, afinidade: "sombra", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2, chance: 0.8 }, texto: "A névoa atrapalha a mira." },
    uivo: { nome: "Uivo de ponte", custo: 6, tipo: "magico", poder: 15, afinidade: "sombra", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2 }, texto: "O uivo faz o alvo hesitar." },
    chicote: { nome: "Chicote de raiz", custo: 0, tipo: "fisico", poder: 10, afinidade: "natureza", alvo: "inimigo", texto: "Um galho flexível como correia." },
    seiva_viva: { nome: "Seiva viva", custo: 5, tipo: "cura", poder: 15, afinidade: "natureza", alvo: "aliado", texto: "Seiva doce, com cheiro de chuva." },
    casca: { nome: "Casca antiga", custo: 5, tipo: "suporte", poder: 0, afinidade: "natureza", alvo: "si", efeito: { id: "escudo", duracao: 3 }, texto: "A casca fecha o corpo por alguns instantes." },
    cuspe: { nome: "Cuspe de espinho", custo: 3, tipo: "magico", poder: 11, afinidade: "natureza", alvo: "inimigo", efeito: { id: "veneno", duracao: 3, chance: 0.55 }, texto: "Seiva que arde depois do golpe." },
    bicada: { nome: "Bicada", custo: 0, tipo: "fisico", poder: 10, afinidade: null, alvo: "inimigo", texto: "Bico manchado de pó branco." },
    sopro_cinza: { nome: "Sopro de cinza", custo: 4, tipo: "magico", poder: 12, afinidade: "sombra", alvo: "inimigo", texto: "Pó que cega sem precisar de fogo." },
    pancada: { nome: "Pancada de pedra", custo: 0, tipo: "fisico", poder: 11, afinidade: null, alvo: "inimigo", texto: "Punho de estátua." },
    runa_hostil: { nome: "Runa hostil", custo: 5, tipo: "magico", poder: 14, afinidade: "arcano", alvo: "inimigo", texto: "Uma letra antiga escrita ao contrário." },
    golpe_pedra: { nome: "Golpe de lápide", custo: 0, tipo: "fisico", poder: 13, afinidade: "gelo", alvo: "inimigo", texto: "Impacto frio, como tampa de túmulo." },
    geada_longa: { nome: "Geada longa", custo: 6, tipo: "magico", poder: 12, afinidade: "gelo", alvo: "inimigo", efeito: { id: "geada", duracao: 2 }, texto: "O ar congela as juntas." },
    veu_cinza: { nome: "Véu de cinza", custo: 8, tipo: "magico", poder: 11, afinidade: "sombra", alvo: "grupo-inimigo", texto: "A cinza cobre todo o grupo." },
    lamento: { nome: "Lamento do poço", custo: 6, tipo: "magico", poder: 16, afinidade: "arcano", alvo: "inimigo", texto: "Um som fundo, de pedra rachando." },
    lambida: { nome: "Lambida fria", custo: 0, tipo: "fisico", poder: 10, afinidade: "gelo", alvo: "inimigo", texto: "A língua deixa um fio de geada." },
    orvalho_frio: { nome: "Orvalho frio", custo: 4, tipo: "magico", poder: 12, afinidade: "gelo", alvo: "inimigo", efeito: { id: "geada", duracao: 2, chance: 0.7 }, texto: "Gotas que endurecem no ar." },
    croac: { nome: "Croac lunar", custo: 5, tipo: "cura", poder: 13, afinidade: "gelo", alvo: "aliado", texto: "Um canto baixo que fecha cortes com frio." },
    esvoaçar: { nome: "Esvoaçar", custo: 0, tipo: "fisico", poder: 9, afinidade: null, alvo: "inimigo", texto: "Asas que batem no rosto e no orgulho." },
    polen_luz: { nome: "Pólen de lume", custo: 4, tipo: "magico", poder: 13, afinidade: "luz", alvo: "inimigo", texto: "Pó dourado que arde sem queimar madeira." },
    flare: { nome: "Flare breve", custo: 6, tipo: "magico", poder: 15, afinidade: "luz", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2 }, texto: "Um clarão curto, feito de pólen e nervo." },
    raspagem: { nome: "Raspagem", custo: 0, tipo: "fisico", poder: 11, afinidade: null, alvo: "inimigo", texto: "As patas riscama pedra e pele." },
    traco_runa: { nome: "Traço de runa", custo: 4, tipo: "magico", poder: 13, afinidade: "arcano", alvo: "inimigo", texto: "Uma letra pequena, escrita depressa demais." },
    poeira_giz: { nome: "Poeira de giz", custo: 5, tipo: "magico", poder: 11, afinidade: "arcano", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2, chance: 0.85 }, texto: "O ar fica branco e a mira some." },
    salto: { nome: "Salto curto", custo: 0, tipo: "fisico", poder: 11, afinidade: null, alvo: "inimigo", texto: "Um corpo leve que cai no peito do alvo." },
    sopro_campo: { nome: "Sopro do campo", custo: 4, tipo: "magico", poder: 13, afinidade: "natureza", alvo: "inimigo", texto: "Vento de milho seco, sem piedade." },
    vendaval: { nome: "Vendaval miúdo", custo: 7, tipo: "magico", poder: 16, afinidade: "natureza", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2, chance: 0.7 }, texto: "Palha e pó sobem e a mira some." },
    pinca: { nome: "Pinça salgada", custo: 0, tipo: "fisico", poder: 11, afinidade: "gelo", alvo: "inimigo", texto: "A pinça aperta e deixa frio." },
    espuma: { nome: "Espuma densa", custo: 4, tipo: "magico", poder: 12, afinidade: "gelo", alvo: "inimigo", efeito: { id: "geada", duracao: 2, chance: 0.65 }, texto: "Espuma que endurece nas juntas." },
    mare_alta: { nome: "Maré alta", custo: 7, tipo: "magico", poder: 16, afinidade: "gelo", alvo: "inimigo", texto: "Uma onda curta, feita de sal e teima." },
    batida_eco: { nome: "Batida de eco", custo: 0, tipo: "fisico", poder: 12, afinidade: null, alvo: "inimigo", texto: "O casco soa como pedra oca." },
    eco_runa: { nome: "Eco de runa", custo: 5, tipo: "magico", poder: 14, afinidade: "arcano", alvo: "inimigo", texto: "A letra volta mais alta do que foi dita." },
    resonancia: { nome: "Ressonância", custo: 7, tipo: "magico", poder: 17, afinidade: "arcano", alvo: "inimigo", efeito: { id: "ofuscado", duracao: 2 }, texto: "O túnel responde e o alvo perde o passo." },
    bicada_sal: { nome: "Bicada salgada", custo: 0, tipo: "fisico", poder: 10, afinidade: null, alvo: "inimigo", texto: "Bico com gosto de maré baixa." },
    asa_cinza: { nome: "Asa de cinza", custo: 4, tipo: "magico", poder: 12, afinidade: "sombra", alvo: "inimigo", texto: "Pó de mina que cola nos olhos." },
  };

  V.ITENS = {
    seiva: { nome: "Elixir de seiva", tipo: "cura", poder: 28, texto: "Seiva doce que fecha cortes leves." },
    orvalho: { nome: "Frasco de orvalho", tipo: "cura", poder: 48, texto: "Orvalho guardado em vidro fosco. Cura fundo." },
    carvao: { nome: "Pó de carvão", tipo: "mana", poder: 14, texto: "Devolve o alento das habilidades." },
    sais: { nome: "Sais despertos", tipo: "limpar", texto: "Dissolvem queimadura, geada, veneno, raiz e ofuscação." },
    oleo: { nome: "Óleo de brasa", tipo: "buff", efeito: { id: "oleo", duracao: 3 }, texto: "Os próximos golpes físicos saem mais quentes. Só em batalha." },
    lamparina: { nome: "Lamparina benta", tipo: "dano", poder: 18, afinidade: "luz", texto: "Chama branca e curta, sem fumaça. Só em batalha." },
    sal_geada: { nome: "Sal de geada", tipo: "dano", poder: 16, afinidade: "gelo", texto: "Um punhado de sal que morde como inverno. Só em batalha." },
    petala: { nome: "Pétala-lua", tipo: "missao", texto: "Flor pálida que só abre longe do sol direto. A herbalista Nessa precisa dela." },
    minerio: { nome: "Minério pálido", tipo: "missao", texto: "Veio claro das ruínas. Bram sabe martelar isso." },
    baga: { nome: "Baga de orvalho", tipo: "cura", poder: 14, texto: "Frutinha fria colhida em flor ou beira d'água. Cura pouco, mas basta." },
    perola: { nome: "Pérola de bruma", tipo: "missao", texto: "Pérola fosca da Costa das Brumas. O pescador Davi troca por óleo e seiva." },
    trigo: { nome: "Trigo do campo", tipo: "missao", texto: "Espigas que o espantalho de cinza guardava. Elias quer moer isso no moinho." },
    carta_iria: { nome: "Carta de Iria", tipo: "missao", texto: "Bilhete lacrado para Orna, no Campo de Valdria. Iria pediu entrega sem abrir." },
    vaso_pacto: {
      nome: "Vaso do pacto", tipo: "captura", captura: 1,
      texto: "Vidro de Brumalva com runa curta. Em batalha, tenta firmar pacto com um inimigo ferido (chefes resistem).",
    },
    vaso_bruma: {
      nome: "Vaso de bruma", tipo: "captura", captura: 1.55,
      texto: "Vidro fosco da névoa. Segura melhor o vínculo — chance maior de pacto forçado.",
    },
    vaso_selo: {
      nome: "Vaso do selo", tipo: "captura", captura: 2.2,
      texto: "Cápsula marcada pelo selo rachado. Quase não falha em criaturas comuns; chefes ainda recusam.",
    },
  };

  V.EQUIPAMENTOS = {
    lamina: { nome: "Lâmina emprestada", slot: "arma", atk: 1, texto: "Aço simples, cabo de couro rachado." },
    espada_selo: { nome: "Espada do selo", slot: "arma", atk: 5, texto: "Um risco de prata na lâmina brilha contra a cinza." },
    manto: { nome: "Manto de lã", slot: "armadura", def: 2, texto: "Lã de Brumalva, quente e honesta." },
    cota: { nome: "Cota de Brumalva", slot: "armadura", def: 5, texto: "Anéis pequenos, feitos para quem anda e não para quem posa." },
    amuleto_seiva: { nome: "Amuleto de seiva", slot: "amuleto", mag: 3, texto: "Uma gota de resina presa em cobre." },
  };

  V.PESSOAS = {
    andarilho: {
      nome: "Andarilho", titulo: "Treinador do selo", afinidade: "arcano", sprite: "andarilho",
      especie: "humano",
      hp: 62, mana: 20, atk: 11, def: 8, mag: 8, spd: 9,
      habilidades: ["golpe", "centelha"],
      texto: "Quem anda Valdria sem coleira nos pactos: comanda criaturas, não as troca por chicote.",
    },
    lira: {
      nome: "Sira Vale", titulo: "Caçadora do bosque", afinidade: "natureza", sprite: "lira",
      especie: "humano",
      hp: 52, mana: 18, atk: 13, def: 6, mag: 7, spd: 11,
      habilidades: ["tiro", "espinho"],
      texto: "Caçadora da mata. Não luta no seu lugar: marca a trilha e lê o chão.",
    },
    cinabre: {
      nome: "Brasca", titulo: "Brasa-viva", afinidade: "fogo", sprite: "brasca",
      especie: "criatura", starter: true, evoluiEm: 5, evoluiPara: "brasalha",
      hp: 48, mana: 22, atk: 10, def: 5, mag: 14, spd: 10,
      habilidades: ["arranhao", "labareda"],
      texto: "Criatura do tamanho de um gato, de escamas escuras e crista em brasa. Aceita pacto, não coleira.",
    },
    brasalha: {
      nome: "Brasalha", titulo: "Brasa adulta", afinidade: "fogo", sprite: "brasalha",
      especie: "criatura", origem: "cinabre", evoluiEm: 10, evoluiPara: "fornax",
      hp: 58, mana: 26, atk: 12, def: 7, mag: 17, spd: 11,
      habilidades: ["arranhao", "labareda", "brasa"],
      habilidadeEvo: "brasa",
      texto: "Brasca crescida: corpo de fornalha pequena, crista alta, calor que já não cabe no ombro.",
    },
    fornax: {
      nome: "Fornax", titulo: "Fornalha andante", afinidade: "fogo", sprite: "fornax",
      especie: "criatura", origem: "brasalha",
      hp: 72, mana: 30, atk: 14, def: 9, mag: 20, spd: 12,
      habilidades: ["arranhao", "labareda", "brasa", "fornalha"],
      habilidadeEvo: "fornalha",
      texto: "Forma final da brasa. Escamas de carvão vivo; a crista parece uma chama que aprendeu a andar.",
    },
    uivo: {
      nome: "Nevulho", titulo: "Lobo-neblina", afinidade: "sombra", sprite: "nevulho",
      especie: "criatura", evoluiEm: 5, evoluiPara: "nevorix",
      hp: 58, mana: 14, atk: 14, def: 7, mag: 6, spd: 12,
      habilidades: ["mordida", "veu_nevoa"],
      texto: "Lobo da cor de fumaça de manhã. Caminha junto por confiança, não por corrente.",
    },
    nevorix: {
      nome: "Nevorix", titulo: "Lobo do véu", afinidade: "sombra", sprite: "nevorix",
      especie: "criatura", origem: "uivo", evoluiEm: 10, evoluiPara: "umbrolobo",
      hp: 70, mana: 18, atk: 17, def: 9, mag: 9, spd: 13,
      habilidades: ["mordida", "veu_nevoa", "uivo"],
      habilidadeEvo: "uivo",
      texto: "Nevulho adulto: ombros largos, névoa densa, olhar de ponte à noite.",
    },
    umbrolobo: {
      nome: "Umbrolobo", titulo: "Sombra de ponte", afinidade: "sombra", sprite: "umbrolobo",
      especie: "criatura", origem: "nevorix",
      hp: 84, mana: 22, atk: 20, def: 11, mag: 12, spd: 14,
      habilidades: ["mordida", "veu_nevoa", "uivo", "uivo_fundo"],
      habilidadeEvo: "uivo_fundo",
      texto: "Forma final do lobo-neblina. A fumaça vira capa; o uivo fecha caminhos.",
    },
    raiz: {
      nome: "Verdo", titulo: "Espírito de casca", afinidade: "natureza", sprite: "verdo",
      especie: "criatura", evoluiEm: 5, evoluiPara: "verdano",
      hp: 56, mana: 20, atk: 8, def: 10, mag: 11, spd: 6,
      habilidades: ["chicote", "seiva_viva"],
      texto: "Um espírito pequeno que mora na casca. Sai do carvalho só se a água for oferecida com jeito.",
    },
    verdano: {
      nome: "Verdano", titulo: "Casca andante", afinidade: "natureza", sprite: "verdano",
      especie: "criatura", origem: "raiz", evoluiEm: 10, evoluiPara: "raizancio",
      hp: 68, mana: 24, atk: 10, def: 13, mag: 14, spd: 7,
      habilidades: ["chicote", "seiva_viva", "casca"],
      habilidadeEvo: "casca",
      texto: "Verdo crescido: tronco mais grosso, folhas largas, passo de árvore que resolveu viajar.",
    },
    raizancio: {
      nome: "Raizâncio", titulo: "Ancião verde", afinidade: "natureza", sprite: "raizancio",
      especie: "criatura", origem: "verdano",
      hp: 82, mana: 28, atk: 12, def: 16, mag: 17, spd: 8,
      habilidades: ["chicote", "seiva_viva", "casca", "bosque_vivo"],
      habilidadeEvo: "bosque_vivo",
      texto: "Forma final do espírito de casca. O chão responde quando ele para.",
    },
    relento: {
      nome: "Relento", titulo: "Sapo-névoa", afinidade: "gelo", sprite: "relento",
      especie: "criatura", starter: true, evoluiEm: 5, evoluiPara: "relentor",
      hp: 52, mana: 18, atk: 9, def: 8, mag: 12, spd: 8,
      habilidades: ["lambida", "orvalho_frio"],
      texto: "Sapo cinza-azulado do tamanho de um pão. A pele é úmida e o canto sai frio.",
    },
    relentor: {
      nome: "Relentor", titulo: "Sapo da maré", afinidade: "gelo", sprite: "relentor",
      especie: "criatura", origem: "relento", evoluiEm: 10, evoluiPara: "marulhao",
      hp: 64, mana: 22, atk: 11, def: 11, mag: 15, spd: 9,
      habilidades: ["lambida", "orvalho_frio", "croac"],
      habilidadeEvo: "croac",
      texto: "Relento adulto: corpo largo, orvalho grosso, croac que fecha corte de longe.",
    },
    marulhao: {
      nome: "Marulhão", titulo: "Senhor do limo", afinidade: "gelo", sprite: "marulhao",
      especie: "criatura", origem: "relentor",
      hp: 78, mana: 26, atk: 13, def: 14, mag: 18, spd: 10,
      habilidades: ["lambida", "orvalho_frio", "croac", "mare_gelo"],
      habilidadeEvo: "mare_gelo",
      texto: "Forma final do sapo-névoa. A pele espelha luar; o canto puxa geada do ar.",
    },
    piril: {
      nome: "Piril", titulo: "Mariposa-lume", afinidade: "luz", sprite: "piril",
      especie: "criatura", starter: true, evoluiEm: 5, evoluiPara: "pirilao",
      hp: 44, mana: 24, atk: 8, def: 4, mag: 15, spd: 13,
      habilidades: ["esvoaçar", "polen_luz"],
      texto: "Asas de pólen dourado. Segue quem não tenta prender a luz numa jarra.",
    },
    pirilao: {
      nome: "Pirilão", titulo: "Lume alado", afinidade: "luz", sprite: "pirilao",
      especie: "criatura", origem: "piril", evoluiEm: 10, evoluiPara: "aurelume",
      hp: 54, mana: 28, atk: 10, def: 6, mag: 18, spd: 14,
      habilidades: ["esvoaçar", "polen_luz", "flare"],
      habilidadeEvo: "flare",
      texto: "Piril crescida: asas largas, pólen que arde sem fumaça, clarão de fim de tarde.",
    },
    aurelume: {
      nome: "Aurélume", titulo: "Sol miúdo", afinidade: "luz", sprite: "aurelume",
      especie: "criatura", origem: "pirilao",
      hp: 66, mana: 34, atk: 12, def: 8, mag: 22, spd: 15,
      habilidades: ["esvoaçar", "polen_luz", "flare", "supernova"],
      habilidadeEvo: "supernova",
      texto: "Forma final da mariposa-lume. O pólen virou aurora curta; a jarra nunca a guardaria.",
    },
    talco: {
      nome: "Talco", titulo: "Giz-vivo", afinidade: "arcano", sprite: "talco",
      especie: "criatura", evoluiEm: 5, evoluiPara: "talcario",
      hp: 50, mana: 16, atk: 11, def: 9, mag: 10, spd: 7,
      habilidades: ["raspagem", "traco_runa"],
      texto: "Besouro de giz e pedra miúda. Arrasta runas antigas nas patas traseiras.",
    },
    talcario: {
      nome: "Talcário", titulo: "Giz de pedra", afinidade: "arcano", sprite: "talcario",
      especie: "criatura", origem: "talco", evoluiEm: 10, evoluiPara: "runagiz",
      hp: 62, mana: 20, atk: 13, def: 12, mag: 13, spd: 8,
      habilidades: ["raspagem", "traco_runa", "poeira_giz"],
      habilidadeEvo: "poeira_giz",
      texto: "Talco adulto: casco branco grosso, runas legíveis mesmo sem paciência.",
    },
    runagiz: {
      nome: "Runagiz", titulo: "Escritor de pedra", afinidade: "arcano", sprite: "runagiz",
      especie: "criatura", origem: "talcario",
      hp: 76, mana: 24, atk: 15, def: 15, mag: 16, spd: 9,
      habilidades: ["raspagem", "traco_runa", "poeira_giz", "runa_antiga"],
      habilidadeEvo: "runa_antiga",
      texto: "Forma final do giz-vivo. Cada passo deixa uma letra; o chão vira página.",
    },
    varzea: {
      nome: "Várzea", titulo: "Lebre-vento", afinidade: "natureza", sprite: "varzea",
      especie: "criatura", evoluiEm: 5, evoluiPara: "vendavia",
      hp: 46, mana: 18, atk: 12, def: 5, mag: 11, spd: 14,
      habilidades: ["salto", "sopro_campo"],
      texto: "Lebre do campo aberto. Orelhas longas, salto curto, vento no rastro.",
    },
    vendavia: {
      nome: "Vendávia", titulo: "Lebre da estrada", afinidade: "natureza", sprite: "vendavia",
      especie: "criatura", origem: "varzea", evoluiEm: 10, evoluiPara: "galope",
      hp: 56, mana: 22, atk: 14, def: 7, mag: 14, spd: 16,
      habilidades: ["salto", "sopro_campo", "vendaval"],
      habilidadeEvo: "vendaval",
      texto: "Várzea adulta: orelhas de bandeira, salto longo, milho seco no rastro.",
    },
    galope: {
      nome: "Galopé", titulo: "Vento de campo", afinidade: "natureza", sprite: "galope",
      especie: "criatura", origem: "vendavia",
      hp: 68, mana: 26, atk: 16, def: 9, mag: 17, spd: 18,
      habilidades: ["salto", "sopro_campo", "vendaval", "vendaval_alto"],
      habilidadeEvo: "vendaval_alto",
      texto: "Forma final da lebre-vento. Parece que o campo inteiro corre atrás dela.",
    },
    mare: {
      nome: "Maré", titulo: "Caranguejo-bruma", afinidade: "gelo", sprite: "mare",
      especie: "criatura", evoluiEm: 5, evoluiPara: "marulho",
      hp: 54, mana: 16, atk: 11, def: 11, mag: 9, spd: 6,
      habilidades: ["pinca", "espuma"],
      texto: "Caranguejo de casca fosca. Prefere pacto a armadilha de pesca.",
    },
    marulho: {
      nome: "Marulho", titulo: "Casca salgada", afinidade: "gelo", sprite: "marulho",
      especie: "criatura", origem: "mare", evoluiEm: 10, evoluiPara: "carapaca",
      hp: 66, mana: 20, atk: 13, def: 14, mag: 12, spd: 7,
      habilidades: ["pinca", "espuma", "mare_alta"],
      habilidadeEvo: "mare_alta",
      texto: "Maré adulta: pinças largas, casca de pedra molhada, humor de maré alta.",
    },
    carapaca: {
      nome: "Carapaça", titulo: "Couraça da costa", afinidade: "gelo", sprite: "carapaca",
      especie: "criatura", origem: "marulho",
      hp: 80, mana: 24, atk: 15, def: 18, mag: 14, spd: 8,
      habilidades: ["pinca", "espuma", "mare_alta", "pinca_real"],
      habilidadeEvo: "pinca_real",
      texto: "Forma final do caranguejo-bruma. A casca é muralha; a pinça, sentença.",
    },
    eco: {
      nome: "Eco", titulo: "Toupeira-cristal", afinidade: "arcano", sprite: "eco",
      especie: "criatura", evoluiEm: 5, evoluiPara: "ressono",
      hp: 52, mana: 20, atk: 10, def: 10, mag: 13, spd: 7,
      habilidades: ["batida_eco", "eco_runa"],
      texto: "Toupeira com veios de cristal. Escuta o túnel melhor do que fala.",
    },
    ressono: {
      nome: "Ressono", titulo: "Cristal ouvinte", afinidade: "arcano", sprite: "ressono",
      especie: "criatura", origem: "eco", evoluiEm: 10, evoluiPara: "cristaleco",
      hp: 64, mana: 24, atk: 12, def: 13, mag: 16, spd: 8,
      habilidades: ["batida_eco", "eco_runa", "resonancia"],
      habilidadeEvo: "resonancia",
      texto: "Eco adulto: cristais nos ombros, passo que o túnel repete um instante depois.",
    },
    cristaleco: {
      nome: "Cristaleco", titulo: "Voz da galeria", afinidade: "arcano", sprite: "cristaleco",
      especie: "criatura", origem: "ressono",
      hp: 78, mana: 30, atk: 14, def: 15, mag: 20, spd: 9,
      habilidades: ["batida_eco", "eco_runa", "resonancia", "eco_profundo"],
      habilidadeEvo: "eco_profundo",
      texto: "Forma final da toupeira-cristal. Quando fala, a mina inteira escuta.",
    },
    lodo: {
      nome: "Lodo-espinho", titulo: "Musgo errante", afinidade: "natureza", sprite: "lodo",
      especie: "criatura",
      hp: 46, mana: 14, atk: 9, def: 6, mag: 10, spd: 6,
      habilidades: ["cuspe", "pancada"],
      texto: "Lodo que aceitou o vaso. Ainda pinga, mas agora obedece ao pacto.",
    },
    corvo: {
      nome: "Corvo de cinza", titulo: "Asa de pó", afinidade: "sombra", sprite: "corvo",
      especie: "criatura",
      hp: 38, mana: 12, atk: 9, def: 4, mag: 9, spd: 13,
      habilidades: ["bicada", "sopro_cinza"],
      texto: "Grasna menos depois do pacto. O pó nos olhos ainda pica.",
    },
    rato: {
      nome: "Rato de cinza", titulo: "Roedor pálido", afinidade: "sombra", sprite: "rato",
      especie: "criatura",
      hp: 34, mana: 10, atk: 8, def: 4, mag: 5, spd: 15,
      habilidades: ["mordida", "bicada"],
      texto: "Pequeno, rápido, fiel ao queimar de fome e ao dono do vaso.",
    },
    aranha: {
      nome: "Aranha de névoa", titulo: "Fiandeira", afinidade: "natureza", sprite: "aranha",
      especie: "criatura",
      hp: 40, mana: 14, atk: 10, def: 5, mag: 9, spd: 12,
      habilidades: ["cuspe", "espinho"],
      texto: "Tece fio que o grupo enxerga. O resto do bosque, não.",
    },
    guarda: {
      nome: "Guarda-ruína", titulo: "Armadura acordada", afinidade: "arcano", sprite: "guarda",
      especie: "criatura",
      hp: 58, mana: 16, atk: 13, def: 10, mag: 11, spd: 7,
      habilidades: ["pancada", "runa_hostil"],
      texto: "A runa agora responde ao seu nome. A armadura ainda range.",
    },
    estilhaco: {
      nome: "Estilhaço pálido", titulo: "Lasca viva", afinidade: "sombra", sprite: "estilhaco",
      especie: "criatura",
      hp: 44, mana: 12, atk: 12, def: 5, mag: 11, spd: 10,
      habilidades: ["bicada", "sopro_cinza"],
      texto: "Mármore com pressa — agora a sua pressa.",
    },
    cao: {
      nome: "Cão de cinza", titulo: "Faro do campo", afinidade: "sombra", sprite: "cao",
      especie: "criatura",
      hp: 48, mana: 12, atk: 12, def: 6, mag: 7, spd: 13,
      habilidades: ["mordida", "veu_nevoa"],
      texto: "Late pó branco, mas guarda a estrada com você.",
    },
    morcego: {
      nome: "Morcego de mina", titulo: "Eco curto", afinidade: "sombra", sprite: "morcego",
      especie: "criatura",
      hp: 36, mana: 12, atk: 10, def: 4, mag: 10, spd: 15,
      habilidades: ["bicada_sal", "asa_cinza"],
      texto: "Prefere o ombro à lamparina. Ouvir o túnel ficou mais fácil.",
    },
  };

  V.STARTERS = ["cinabre", "relento", "piril"];

  V.ehCriatura = function (modelo) {
    const p = typeof modelo === "string" ? V.PESSOAS[modelo] : modelo;
    if (!p) return false;
    if (p.especie) return p.especie === "criatura";
    return !!(p.modelo ? V.PESSOAS[p.modelo] && V.PESSOAS[p.modelo].especie === "criatura" : false);
  };

  V.INIMIGOS = {
    lodo: {
      nome: "Lodo-espinho", afinidade: "natureza", sprite: "lodo",
      hp: 28, mana: 12, atk: 6, def: 3, mag: 6, spd: 5,
      habilidades: ["cuspe", "pancada"],
      texto: "Massa de musgo e farpas que escorre das trilhas úmidas.",
      captura: "lodo", taxaCaptura: 0.42,
    },
    corvo: {
      nome: "Corvo de cinza", afinidade: "sombra", sprite: "corvo",
      hp: 16, mana: 8, atk: 5, def: 2, mag: 5, spd: 10,
      habilidades: ["bicada", "sopro_cinza"],
      texto: "Pássaro manchado pelo pó do selo. O grasno sai seco.",
      captura: "corvo", taxaCaptura: 0.48,
    },
    rato: {
      nome: "Rato de cinza", afinidade: "sombra", sprite: "rato",
      hp: 14, mana: 6, atk: 5, def: 2, mag: 3, spd: 13,
      habilidades: ["mordida", "bicada"],
      texto: "Roedor magro, com pelos claros demais para ser só sujeira.",
      captura: "rato", taxaCaptura: 0.55,
    },
    aranha: {
      nome: "Aranha de névoa", afinidade: "natureza", sprite: "aranha",
      hp: 20, mana: 10, atk: 7, def: 3, mag: 6, spd: 11,
      habilidades: ["cuspe", "espinho"],
      texto: "Oito patas e um fio que some no ar. Prefere beira de trilha.",
      captura: "aranha", taxaCaptura: 0.4,
    },
    guarda: {
      nome: "Guarda-ruína", afinidade: "arcano", sprite: "guarda",
      hp: 44, mana: 16, atk: 11, def: 6, mag: 10, spd: 7,
      habilidades: ["pancada", "runa_hostil"],
      texto: "Armadura vazia, movida por uma letra que ninguém assina mais.",
      captura: "guarda", taxaCaptura: 0.22,
    },
    sentinela: {
      nome: "Sentinela de Pedra", afinidade: "gelo", sprite: "sentinela",
      hp: 108, mana: 28, atk: 14, def: 9, mag: 12, spd: 5,
      habilidades: ["golpe_pedra", "geada_longa", "pancada"],
      texto: "Estátua de vigia que esqueceu como se senta. O frio sai da pedra.",
      chefe: true, taxaCaptura: 0,
    },
    estilhaco: {
      nome: "Estilhaço pálido", afinidade: "sombra", sprite: "estilhaco",
      hp: 28, mana: 10, atk: 10, def: 3, mag: 9, spd: 9,
      habilidades: ["bicada", "sopro_cinza"],
      texto: "Lasca de mármore com pressa de gente.",
      captura: "estilhaco", taxaCaptura: 0.3,
    },
    espantalho: {
      nome: "Espantalho de cinza", afinidade: "natureza", sprite: "estilhaco",
      hp: 48, mana: 14, atk: 11, def: 5, mag: 10, spd: 6,
      habilidades: ["chicote", "sopro_campo", "cuspe"],
      texto: "Palha e pó branco costurados em forma de gente. Guarda o trigo com raiva velha.",
      taxaCaptura: 0,
    },
    guarda_nevoa: {
      nome: "Guarda da névoa", afinidade: "sombra", sprite: "guarda",
      hp: 64, mana: 20, atk: 12, def: 7, mag: 11, spd: 7,
      habilidades: ["pancada", "runa_hostil", "veu_nevoa"],
      texto: "Armadura vazia que aprendeu a andar na névoa. Bloqueia quem leva só o fragmento, sem a memória.",
      chefe: true, taxaCaptura: 0,
    },
    guardiao: {
      nome: "Guardião da Cinza", afinidade: "sombra", sprite: "guardiao",
      hp: 156, mana: 40, atk: 15, def: 8, mag: 16, spd: 8,
      habilidades: ["lamento", "sopro_cinza", "veu_cinza"],
      texto: "A voz do poço vestida de manto. Não é a Cinza-Mãe: é o que sobrou para impedir o selo.",
      chefe: true, taxaCaptura: 0,
    },
    cao_cinza: {
      nome: "Cão de cinza", afinidade: "sombra", sprite: "cao",
      hp: 26, mana: 8, atk: 9, def: 3, mag: 5, spd: 12,
      habilidades: ["mordida", "veu_nevoa"],
      texto: "Cão magro do campo. Late pó branco.",
      captura: "cao", taxaCaptura: 0.38,
    },
    caranguejo: {
      nome: "Caranguejo de sal", afinidade: "gelo", sprite: "caranguejo",
      hp: 32, mana: 10, atk: 8, def: 7, mag: 6, spd: 5,
      habilidades: ["pinca", "espuma"],
      texto: "Casca grossa, humor de maré baixa.",
      captura: "mare", taxaCaptura: 0.36,
    },
    morcego: {
      nome: "Morcego de mina", afinidade: "sombra", sprite: "morcego",
      hp: 18, mana: 8, atk: 7, def: 2, mag: 7, spd: 13,
      habilidades: ["bicada_sal", "asa_cinza"],
      texto: "Asa de couro e eco curto. Odeia lamparina.",
      captura: "morcego", taxaCaptura: 0.44,
    },
    eco_pedra: {
      nome: "Eco de Pedra", afinidade: "arcano", sprite: "eco_pedra",
      hp: 128, mana: 32, atk: 14, def: 10, mag: 15, spd: 6,
      habilidades: ["batida_eco", "eco_runa", "resonancia"],
      texto: "O túnel aprendeu a falar. A voz é pedra; a letra, cinza.",
      chefe: true, taxaCaptura: 0,
    },
  };

  V.ENCONTROS = {
    lodo: { titulo: "Lodo-espinho", fugir: true, xp: 16, ouro: 10, inimigos: ["lodo"] },
    corvos: { titulo: "Corvo de cinza", fugir: true, xp: 14, ouro: 9, inimigos: ["corvo"] },
    ratos: { titulo: "Ratos de cinza", fugir: true, xp: 16, ouro: 10, inimigos: ["rato", "rato"] },
    teias: { titulo: "Teias na trilha", fugir: true, xp: 18, ouro: 11, inimigos: ["aranha"] },
    prova_inicial: {
      titulo: "Primeira prova", fugir: false, xp: 14, ouro: 8,
      inimigos: ["rato", "rato"], efeito: "prova_feita",
    },
    emboscada: {
      titulo: "Emboscada na névoa", fugir: true, xp: 22, ouro: 12,
      inimigos: ["lodo", "corvo"],
    },
    santuario: {
      titulo: "Guardiões do santuário", fugir: false, xp: 38, ouro: 22,
      inimigos: ["corvo", "corvo", "lodo"], efeito: "fragmento_mata", itens: [{ id: "lamparina", qtd: 1 }],
    },
    memoria_selo: {
      titulo: "A lembrança que resiste", fugir: false, xp: 48, ouro: 26,
      inimigos: ["corvo", "lodo", "aranha"], efeito: "memoria_mata", itens: [{ id: "lamparina", qtd: 1 }],
    },
    guarda_nevoa: {
      titulo: "Guarda da névoa", fugir: false, xp: 42, ouro: 24, chefe: true,
      inimigos: ["guarda_nevoa"], efeito: "guarda_nevoa_feita", itens: [{ id: "sais", qtd: 1 }],
    },
    lodo_petala: {
      titulo: "O lodo do canteiro", fugir: true, xp: 18, ouro: 9,
      inimigos: ["lodo"], efeito: "colher_petala",
    },
    guarda: {
      titulo: "Guarda-ruína", fugir: true, xp: 28, ouro: 16,
      inimigos: ["guarda"], efeito: "abrir_bau", itens: [{ id: "sal_geada", qtd: 1 }],
    },
    sentinela: {
      titulo: "Sentinela de Pedra", fugir: false, xp: 70, ouro: 48, chefe: true,
      inimigos: ["sentinela"], efeito: "fragmento_ruinas", itens: [{ id: "lamparina", qtd: 1 }],
    },
    escriba_thalos: {
      titulo: "O escriba que a cinza apagou", fugir: false, xp: 72, ouro: 44,
      inimigos: ["guarda", "estilhaco", "guarda"], efeito: "arquivo_thalos", itens: [{ id: "sal_geada", qtd: 1 }],
    },
    estilhacos: {
      titulo: "Estilhaços do salão", fugir: false, xp: 40, ouro: 24,
      inimigos: ["estilhaco", "estilhaco", "guarda"], efeito: "salao_limpo",
    },
    estilhacos_sala: {
      titulo: "Pó do corredor", fugir: true, xp: 26, ouro: 14,
      inimigos: ["estilhaco", "estilhaco"],
    },
    guardiao: {
      titulo: "Guardião da Cinza", fugir: false, xp: 120, ouro: 80, chefe: true,
      inimigos: ["guardiao"], efeito: "vitoria_final",
    },
    matilha: {
      titulo: "Matilha do campo", fugir: true, xp: 26, ouro: 14,
      inimigos: ["cao_cinza", "cao_cinza"],
    },
    matilha_orna: {
      titulo: "Matilha na estrada", fugir: false, xp: 48, ouro: 28,
      inimigos: ["cao_cinza", "cao_cinza", "lodo", "cao_cinza"], efeito: "passagem_campo",
    },
    espantalho: {
      titulo: "Espantalho do trigo", fugir: false, xp: 34, ouro: 16,
      inimigos: ["espantalho", "lodo"], efeito: "colher_trigo",
    },
    maresia: {
      titulo: "Marésia", fugir: true, xp: 20, ouro: 12,
      inimigos: ["caranguejo"],
    },
    perola_costa: {
      titulo: "Poça da pérola", fugir: true, xp: 24, ouro: 14,
      inimigos: ["caranguejo", "caranguejo"], efeito: "colher_perola",
    },
    morcegos: {
      titulo: "Morcegos do túnel", fugir: true, xp: 20, ouro: 12,
      inimigos: ["morcego", "morcego"],
    },
    eco_pedra: {
      titulo: "Eco de Pedra", fugir: false, xp: 88, ouro: 58, chefe: true,
      inimigos: ["eco_pedra"], efeito: "passagem_minas", itens: [{ id: "lamparina", qtd: 1 }],
    },
  };

  V.APRENDIZADO = {
    andarilho: { 3: "lamina_runa", 5: "veu_curto" },
    lira: { 3: "nevoa_verde", 5: "raizes" },
    cinabre: { 3: "brasa" },
    brasalha: { 3: "brasa" },
    fornax: { 3: "brasa" },
    uivo: { 3: "uivo" },
    nevorix: { 3: "uivo" },
    umbrolobo: { 3: "uivo" },
    raiz: { 3: "casca" },
    verdano: { 3: "casca" },
    raizancio: { 3: "casca" },
    relento: { 3: "croac" },
    relentor: { 3: "croac" },
    marulhao: { 3: "croac" },
    piril: { 3: "flare" },
    pirilao: { 3: "flare" },
    aurelume: { 3: "flare" },
    talco: { 3: "poeira_giz" },
    talcario: { 3: "poeira_giz" },
    runagiz: { 3: "poeira_giz" },
    varzea: { 3: "vendaval" },
    vendavia: { 3: "vendaval" },
    galope: { 3: "vendaval" },
    mare: { 3: "mare_alta" },
    marulho: { 3: "mare_alta" },
    carapaca: { 3: "mare_alta" },
    eco: { 3: "resonancia" },
    ressono: { 3: "resonancia" },
    cristaleco: { 3: "resonancia" },
  };

  V.CENAS = {
    praca: {
      mapa: "pedralva", regiao: "Brumalva", nome: "Praça de Brumalva",
      descricao: "Casas de pedra e telhado de palha cercam um poço. O cheiro é de pão e de lã molhada. Uma banca coberta vende seiva, sais e runas por moedas. Desde que a água turvou, ninguém ergue a voz.",
      acoes: [
        { rotulo: "Falar com a anciã Maela", vai: "maela", principal: true, requer: { semFlag: "se_apresentou" } },
        { rotulo: "Visitar a anciã Maela", vai: "maela", requer: { flag: "se_apresentou" } },
        { rotulo: "Abrir a banca da praça", loja: "praca", principal: true, requer: { flag: "se_apresentou" } },
        { rotulo: "Entrar na ferraria", vai: "ferreiro" },
        { rotulo: "Visitar a herbalista Nessa", vai: "herbalista" },
        { rotulo: "Olhar a fornalha velha", vai: "fornalha" },
        { rotulo: "Entrar na estalagem", vai: "estalagem" },
        { rotulo: "Abrir a banca da praça", loja: "praca", requer: { semFlag: "se_apresentou" } },
      ],
    },
    maela: {
      mapa: "pedralva", regiao: "Brumalva", nome: "Banco da anciã",
      descricao: "Maela ocupa um banco baixo, xale verde nos ombros e um fragmento de pedra clara no colo. O fragmento pulsa devagar, como brasa coberta.",
      acoes: [
        { rotulo: "Ouvir o que ela pede", dialogo: "maela_pedido", principal: true, requer: { semFlag: "se_apresentou" } },
        { rotulo: "Pedir notícias do selo", dialogo: "maela_noticias", requer: { flag: "se_apresentou" } },
        { rotulo: "Voltar à praça", vai: "praca" },
      ],
    },
    ferreiro: {
      mapa: "pedralva", regiao: "Brumalva", nome: "Ferraria de Bram",
      descricao: "O calor empurra a porta. Bram, largo e queimado de faísca, olha o aço como quem ouve notícia ruim. No balcão há peças à venda por moedas e, às vezes, por minério.",
      notas: [
        { requer: { semFlag: "quest_bram_feita" }, texto: "Na parede falta uma lâmina que preste contra pedra pálida." },
      ],
      acoes: [
        { rotulo: "Perguntar se ele precisa de algo", dialogo: "bram_pedido", requer: { semFlag: "quest_bram_feita", semFlags: ["quest_bram_ativa"] } },
        { rotulo: "Entregar o minério pálido", efeito: "entregar_bram", principal: true, requer: { item: "minerio", semFlag: "quest_bram_feita" } },
        { rotulo: "Falar com Bram", dialogo: "bram_espera", requer: { flag: "quest_bram_ativa", semItem: "minerio", semFlag: "quest_bram_feita" } },
        { rotulo: "Ver a lâmina nova", dialogo: "bram_feito", requer: { flag: "quest_bram_feita" } },
        { rotulo: "Comprar no balcão de Bram", loja: "ferraria" },
        { rotulo: "Voltar à praça", vai: "praca" },
      ],
    },
    herbalista: {
      mapa: "pedralva", regiao: "Brumalva", nome: "Casa de Nessa",
      descricao: "Feixes secam no teto. Nessa mói folhas num pilão de pedra e não desperdiça o cumprimento. A prateleira da frente aceita moedas por curas e bênçãos leves.",
      acoes: [
        { rotulo: "Perguntar da pétala-lua", dialogo: "nessa_pedido", requer: { semFlag: "quest_nessa_feita", semFlags: ["quest_nessa_ativa"] } },
        { rotulo: "Entregar a pétala-lua", efeito: "entregar_nessa", principal: true, requer: { item: "petala", semFlag: "quest_nessa_feita" } },
        { rotulo: "Falar com Nessa", dialogo: "nessa_espera", requer: { flag: "quest_nessa_ativa", semItem: "petala", semFlag: "quest_nessa_feita" } },
        { rotulo: "Agradecer o amuleto", dialogo: "nessa_feito", requer: { flag: "quest_nessa_feita" } },
        { rotulo: "Ver a prateleira de Nessa", loja: "nessa" },
        { rotulo: "Voltar à praça", vai: "praca" },
      ],
    },
    fornalha: {
      mapa: "pedralva", regiao: "Brumalva", nome: "Fornalha velha",
      descricao: "A fornalha da vila apagou quando a cinza passou. A grade entortou.",
      notas: [
        { requer: { semFlag: "chave_fornalha" }, texto: "A porta está presa. Maela guarda a chave no bolso do xale." },
        { requer: { flag: "chave_fornalha", semFlags: ["cinabre_pacto", "cinabre_ignorado"] }, texto: "Lá dentro, uma brasa-viva do tamanho de um gato risca a pedra. Chama-se Brasca, se alguém perguntar com educação." },
        { requer: { flag: "cinabre_pacto" }, texto: "A fornalha esfriou de vez. Brasca viaja com você, por pacto e não por dívida." },
        { requer: { flag: "cinabre_ignorado" }, texto: "Você fechou a porta. Ainda se ouve um estalo baixo de brasa." },
      ],
      acoes: [
        { rotulo: "Falar com Brasca", dialogo: "cinabre", principal: true, requer: { flag: "chave_fornalha", semFlags: ["cinabre_pacto", "cinabre_ignorado"] } },
        { rotulo: "Voltar à praça", vai: "praca" },
      ],
    },
    estalagem: {
      mapa: "pedralva", regiao: "Brumalva", nome: "Estalagem do Toma",
      descricao: "Toma enxuga canecas que já estão secas. A lareira está acesa por teimosia, não por festa.",
      notas: [
        { requer: { flag: "hesitou" }, texto: "O preço do quarto subiu duas moedas. Ninguém explica, mas todo mundo viu a conversa com Maela." },
        { requer: { semFlag: "hesitou" }, texto: "Tem sopa no fogo e um banco perto da lareira. Descansar aqui enche vida e alento — e gasta as bênçãos de mapa." },
      ],
      acoes: [
        { rotulo: "Descansar até o fôlego voltar", efeito: "descansar", principal: true },
        { rotulo: "Ouvir o que Toma comenta", dialogo: "toma", requer: { semFlag: "hesitou" } },
        { rotulo: "Ouvir o que Toma comenta", dialogo: "toma_frio", requer: { flag: "hesitou" } },
        { rotulo: "Voltar à praça", vai: "praca" },
      ],
    },
    mata_trilha: {
      mapa: "mata", regiao: "Bosque Névoa", nome: "Trilha do véu",
      descricao: "As árvores fecham o céu. O musgo é macio e o silêncio tem peso de cobertor.",
      notas: [
        { requer: { semFlags: ["lira_aliada", "lira_recusou"] }, texto: "Uma caçadora descansa num marco de pedra. O arco está ao alcance da mão, mas a postura é de quem espera conversa." },
        { requer: { flag: "lira_aliada", semFlag: "lira_recusou" }, texto: "Sira Vale caminha um passo à frente e marca o chão firme com o calcanhar." },
        { requer: { flag: "fragmento_mata" }, texto: "Um mercador do véu armou um pano entre duas árvores. Vende caro, mas traz o que a vila não tem. Ao sul abre-se o Campo de Valdria; a leste, a Costa das Brumas." },
      ],
      acoes: [
        { rotulo: "Falar com Sira Vale", dialogo: "lira", principal: true, requer: { semFlags: ["lira_aliada", "lira_recusou"] } },
        { rotulo: "Ir até o lobo preso", vai: "mata_lobo" },
        { rotulo: "Seguir ao santuário", vai: "mata_santuario", principal: true, requer: { semFlag: "fragmento_mata" } },
        { rotulo: "Voltar ao santuário", vai: "mata_santuario", requer: { flag: "fragmento_mata" } },
        { rotulo: "Investigar as marcas antigas", vai: "mata_memoria", principal: true, requer: { flag: "fragmento_mata", semFlag: "memoria_mata" } },
        { rotulo: "Rever as marcas do pacto", vai: "mata_memoria", requer: { flag: "memoria_mata" } },
        { rotulo: "Entrar na clareira", vai: "mata_clareira" },
        { rotulo: "Procurar o carvalho antigo", vai: "mata_carvalho" },
        { rotulo: "Investigar um ruído na trilha", batalha: "lodo" },
        { rotulo: "Espantar corvos de cinza", batalha: "corvos" },
        { rotulo: "Seguir um rastro na névoa", batalha: "emboscada", requer: { flag: "fragmento_mata" } },
        { rotulo: "Acender uma fogueira", efeito: "fogueira", requer: { semFlag: "fogueira_usada" } },
        { rotulo: "Falar com o mercador do véu", loja: "veu", principal: true, requer: { flag: "fragmento_mata" } },
      ],
    },
    mata_lobo: {
      mapa: "mata", regiao: "Bosque Névoa", nome: "Espinheiro",
      descricao: "Um lobo da cor de fumaça está preso em espinhos grossos. Não rosna. Olha como quem já fez a conta do próprio orgulho.",
      notas: [
        { requer: { flag: "lobo_pacto" }, texto: "Os espinhos foram cortados. Nevulho não usa coleira: anda na sua sombra quando quer." },
        { requer: { flag: "lobo_ignorado" }, texto: "O espinheiro está vazio. Ficou um tufo de pelo pálido e a sensação de uma porta fechada." },
      ],
      acoes: [
        { rotulo: "Chegar mais perto", dialogo: "lobo", principal: true, requer: { semFlags: ["lobo_pacto", "lobo_ignorado"] } },
        { rotulo: "Voltar à trilha", vai: "mata_trilha" },
      ],
    },
    mata_santuario: {
      mapa: "mata", regiao: "Bosque Névoa", nome: "Santuário do véu",
      descricao: "Um poço redondo, cercado de pedras com letras gastas. A água é clara demais para esta mata. No fundo brilha um fragmento do selo.",
      notas: [
        { requer: { flag: "fragmento_mata", semFlag: "frasco_lua", semFlag: "carvalho_regado" }, texto: "Dá para encher um frasco. A água lunar serve a plantas que não confiam em chuva comum." },
        { requer: { flag: "frasco_lua" }, texto: "O frasco de água lunar pesa na bolsa, frio mesmo perto do corpo." },
      ],
      acoes: [
        { rotulo: "Recuperar o fragmento", batalha: "santuario", principal: true, requer: { semFlag: "fragmento_mata" } },
        { rotulo: "Encher o frasco no poço", efeito: "encher_frasco", requer: { flag: "fragmento_mata", semFlag: "frasco_lua", semFlag: "carvalho_regado" } },
        { rotulo: "Voltar à trilha", vai: "mata_trilha" },
      ],
    },
    mata_clareira: {
      mapa: "mata", regiao: "Bosque Névoa", nome: "Clareira da pétala-lua",
      descricao: "A luz aqui é indireta, filtrada. Pétalas pálidas crescem só onde o sol não encosta de frente.",
      notas: [
        { requer: { flag: "petala" }, texto: "O canteiro foi colhido com cuidado. Sobrou orvalho e um lodo mais tímido entre as raízes." },
      ],
      acoes: [
        { rotulo: "Colher a pétala-lua", batalha: "lodo_petala", principal: true, requer: { semFlag: "petala" } },
        { rotulo: "Seguir outro lodo-espinho", batalha: "lodo", requer: { flag: "petala" } },
        { rotulo: "Voltar à trilha", vai: "mata_trilha" },
      ],
    },
    mata_carvalho: {
      mapa: "mata", regiao: "Bosque Névoa", nome: "Carvalho antigo",
      descricao: "O tronco é largo como uma capela pequena. Na casca há um rosto que só aparece se você não insiste em encará-lo.",
      notas: [
        { requer: { flag: "carvalho_regado", semFlags: ["raiz_pacto", "raiz_so_presente"] }, texto: "A água lunar desceu pela casca. O espírito está acordado e espera o que você vai pedir." },
        { requer: { flag: "raiz_pacto" }, texto: "O oco ficou vazio. Verdo viaja no seu grupo e deixa folhas novas onde dorme." },
        { requer: { flag: "raiz_so_presente" }, texto: "Você deixou a água sem pedir companhia. O carvalho agradece em silêncio e em flor fora de época." },
      ],
      acoes: [
        { rotulo: "Regar a raiz com a água lunar", efeito: "regar_carvalho", principal: true, requer: { flag: "frasco_lua", semFlag: "carvalho_regado" } },
        { rotulo: "Falar com o espírito", dialogo: "raiz", principal: true, requer: { flag: "carvalho_regado", semFlags: ["raiz_pacto", "raiz_so_presente"] } },
        { rotulo: "Voltar à trilha", vai: "mata_trilha" },
      ],
    },
    mata_memoria: {
      mapa: "mata", regiao: "Bosque Névoa", nome: "Círculo das primeiras raízes",
      descricao: "Raízes grossas prendem três pedras cobertas de letras. O fragmento responde ao lugar, e uma lembrança antiga tenta emergir sob a cinza.",
      notas: [
        { requer: { flag: "memoria_mata" }, texto: "A lembrança ficou guardada no códice: os antigos não aprisionaram a Cinza-Mãe por maldade. Ela pediu para ser contida antes que a fome de calor consumisse Valdria." },
      ],
      acoes: [
        { rotulo: "Enfrentar a lembrança corrompida", batalha: "memoria_selo", principal: true, requer: { semFlag: "memoria_mata" } },
        { rotulo: "Voltar à trilha", vai: "mata_trilha" },
      ],
    },
    ruinas_entrada: {
      mapa: "ruinas", regiao: "Ruínas de Thalos", nome: "Arco de Thalos",
      descricao: "O aqueduto partido corta o céu. Pedra pálida range sob a bota, como dente.",
      notas: [
        { requer: { flag: "lira_recusou", semFlag: "lira_aliada" }, texto: "Sira Vale está sentada no arco, com o joelho enfaixado. A mata cobrou a viagem que você fez sem ela." },
      ],
      acoes: [
        { rotulo: "Ouvir Sira Vale", dialogo: "lira_tarde", principal: true, requer: { flag: "lira_recusou", semFlag: "lira_aliada" } },
        { rotulo: "Descer à galeria", vai: "ruinas_galeria" },
        { rotulo: "Investigar a sala dos registros", vai: "ruinas_arquivo", principal: true, requer: { flag: "fragmento_ruinas", semFlag: "arquivo_thalos" } },
        { rotulo: "Rever os registros de Thalos", vai: "ruinas_arquivo", requer: { flag: "arquivo_thalos" } },
      ],
    },
    ruinas_galeria: {
      mapa: "ruinas", regiao: "Ruínas de Thalos", nome: "Galeria do aqueduto",
      descricao: "A galeria ainda tem cheiro de água antiga. Um baú de ferro preto está debaixo de uma inscrição: 'para quem martela, não para quem coleta'.",
      notas: [
        { requer: { flag: "bau_ruinas" }, texto: "O guarda-ruína voltou a ser armadura oca. O baú está aberto." },
      ],
      acoes: [
        { rotulo: "Enfrentar o guarda do baú", batalha: "guarda", principal: true, requer: { semFlag: "bau_ruinas" } },
        { rotulo: "Ir à câmara da Sentinela", vai: "ruinas_camara" },
        { rotulo: "Voltar ao arco", vai: "ruinas_entrada" },
      ],
    },
    ruinas_camara: {
      mapa: "ruinas", regiao: "Ruínas de Thalos", nome: "Câmara da Sentinela",
      descricao: "Uma estátua de vigia ocupa o centro, com geada nos ombros mesmo sem vento. O segundo fragmento está cravado no peito de pedra.",
      notas: [
        { requer: { flag: "fragmento_ruinas" }, texto: "A Sentinela ajoelhou e ficou assim. O fragmento, agora na sua bolsa, está quente. Ao sul, as Minas do Eco abrem o túnel de Aerion." },
      ],
      acoes: [
        { rotulo: "Desafiar a Sentinela de Pedra", batalha: "sentinela", principal: true, requer: { semFlag: "fragmento_ruinas" } },
        { rotulo: "Voltar à galeria", vai: "ruinas_galeria" },
      ],
    },
    ruinas_arquivo: {
      mapa: "ruinas", regiao: "Ruínas de Thalos", nome: "Arquivo inundado",
      descricao: "Tábuas de pedra cobrem o chão. No mural, três mãos aparecem unidas ao redor de uma chama; a última linha foi raspada por algo que ainda se mexe entre as estantes.",
      notas: [
        { requer: { flag: "arquivo_thalos" }, texto: "O arquivo registra um pacto voluntário: três guardiões ofereceram suas vozes para ensinar a Cinza-Mãe a dormir. A cinza está acordada porque o selo perdeu uma dessas vozes." },
      ],
      acoes: [
        { rotulo: "Proteger o registro das sombras", batalha: "escriba_thalos", principal: true, requer: { semFlag: "arquivo_thalos" } },
        { rotulo: "Voltar ao arco de Thalos", vai: "ruinas_entrada" },
      ],
    },
    campo_estrada: {
      mapa: "campo", regiao: "Campo de Valdria", nome: "Estrada do campo",
      descricao: "Milho seco, vento largo e uma estrada que some no pó branco. Orna marca o marco com um pedaço de carvão.",
      notas: [
        { requer: { semFlag: "passagem_campo" }, texto: "Uma matilha de cães de cinza toma o trecho sul. Sem limpar, Thalos fica só no mapa." },
        { requer: { flag: "passagem_campo" }, texto: "A estrada está limpa. As Ruínas de Thalos ficam ao sul." },
      ],
      acoes: [
        { rotulo: "Falar com Orna", dialogo: "orna", principal: true, requer: { semFlag: "passagem_campo" } },
        { rotulo: "Falar com Orna", dialogo: "orna_feito", requer: { flag: "passagem_campo" } },
        { rotulo: "Enfrentar a matilha", batalha: "matilha_orna", principal: true, requer: { semFlag: "passagem_campo" } },
        { rotulo: "Falar com Várzea", dialogo: "varzea", requer: { semFlags: ["varzea_pacto", "varzea_ignorado"] } },
      ],
    },
    costa_praia: {
      mapa: "costa", regiao: "Costa das Brumas", nome: "Praia de sal",
      descricao: "A maré sobe sem pressa. Rede vazia, pedra fosca, cheiro de peixe e de cinza misturados.",
      notas: [
        { requer: { flag: "quest_davi_ativa", semFlag: "quest_davi_feita" }, texto: "Davi espera a pérola de bruma da poça salgada." },
        { requer: { flag: "quest_davi_feita" }, texto: "A rede de Davi voltou a balançar com peixe de verdade." },
      ],
      acoes: [
        { rotulo: "Falar com Davi", dialogo: "davi", principal: true, requer: { semFlags: ["quest_davi_ativa", "quest_davi_feita"] } },
        { rotulo: "Entregar a pérola", efeito: "entregar_davi", principal: true, requer: { item: "perola", semFlag: "quest_davi_feita" } },
        { rotulo: "Falar com Maré", dialogo: "mare", requer: { semFlags: ["mare_pacto", "mare_ignorado"] } },
        { rotulo: "Vasculhar a poça", batalha: "perola_costa", requer: { semFlag: "perola" } },
      ],
    },
    minas_galeria: {
      mapa: "minas", regiao: "Minas do Eco", nome: "Galeria baixa",
      descricao: "O túnel responde um passo atrasado. Cristais miúdos brilham como dentes. Korr aponta o fundo com o queixo.",
      notas: [
        { requer: { semFlag: "passagem_minas" }, texto: "O Eco de Pedra fecha o caminho do castelo. Não é estátua: é o buraco aprendendo a falar." },
        { requer: { flag: "passagem_minas" }, texto: "O eco calou. Aerion fica do outro lado do túnel." },
      ],
      acoes: [
        { rotulo: "Falar com Korr", dialogo: "korr", principal: true, requer: { semFlag: "passagem_minas" } },
        { rotulo: "Falar com Korr", dialogo: "korr_feito", requer: { flag: "passagem_minas" } },
        { rotulo: "Enfrentar o Eco de Pedra", batalha: "eco_pedra", principal: true, requer: { semFlag: "passagem_minas" } },
        { rotulo: "Falar com Eco", dialogo: "eco", requer: { semFlags: ["eco_pacto", "eco_ignorado"] } },
      ],
    },
    castelo_portao: {
      mapa: "castelo", regiao: "Castelo Aerion", nome: "Portão de Aerion",
      descricao: "O portão está aberto de um jeito errado: não foi arrombado, foi esquecido. Pó branco cobre as dobradiças. Você chegou pelo túnel das minas.",
      notas: [
        { requer: { flag: "passagem_minas", semFlag: "vitoria_final" }, texto: "Os fragmentos no peito esquentam perto do limiar. O poço espera lá dentro." },
        { requer: { flag: "vitoria_final" }, texto: "O pó branco rareou. O vento atravessa o portão sem cheiro de cinza." },
      ],
      acoes: [
        { rotulo: "Entrar no salão", vai: "castelo_salao", principal: true },
      ],
    },
    castelo_salao: {
      mapa: "castelo", regiao: "Castelo Aerion", nome: "Salão pálido",
      descricao: "Tapeçarias viraram pó no desenho em que estavam. Estilhaços de mármore arrastam-se como quem procura o próprio corpo.",
      notas: [
        { requer: { flag: "salao_limpo" }, texto: "O salão ficou quieto. Uma escada desce ao poço onde o selo foi feito." },
      ],
      acoes: [
        { rotulo: "Atravessar o salão", batalha: "estilhacos", principal: true, requer: { semFlag: "salao_limpo" } },
        { rotulo: "Descer ao poço", vai: "castelo_poco", principal: true, requer: { flag: "salao_limpo" } },
        { rotulo: "Voltar ao portão", vai: "castelo_portao" },
      ],
    },
    castelo_poco: {
      mapa: "castelo", regiao: "Castelo Aerion", nome: "Poço do selo",
      descricao: "O poço não tem água. Tem um círculo de pedra rachado em três e uma figura de manto que segura a rachadura com as duas mãos.",
      notas: [
        { requer: { flag: "vitoria_final" }, texto: "O círculo está inteiro. O manto caiu vazio. O ar cheira a chuva em pedra quente." },
      ],
      acoes: [
        { rotulo: "Enfrentar o Guardião da Cinza", batalha: "guardiao", principal: true, requer: { semFlag: "vitoria_final" } },
        { rotulo: "Ler o que ficou do selo", vai: "epilogo", requer: { flag: "vitoria_final" } },
        { rotulo: "Subir ao salão", vai: "castelo_salao" },
      ],
    },
    epilogo: {
      mapa: null, regiao: "Valdria", nome: "Depois do selo",
      descricao: "",
      acoes: [
        { rotulo: "Voltar à praça de Brumalva", vai: "praca" },
        { rotulo: "Nova jornada com eco do selo", efeito: "ng_plus" },
      ],
    },
  };

  V.DIALOGOS = {
    maela_pedido: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "{nome}. Você chegou no dia em que o pó branco cobriu o poço. Eu não formo heróis de lâmina: formo quem firma pacto. As criaturas de Valdria lutam. Você decide.",
          proximo: "b",
        },
        b: {
          quem: "Anciã Maela",
          texto: "A Cinza-Mãe acordou sob Aerion. O selo partiu. Eu guardo um fragmento; o bosque e as ruínas guardam os outros. Sem criatura ao lado, a erva alta engole gente.",
          escolhas: [
            { rotulo: "Aceito o caminho do pacto.", efeito: "aceitar_selo", proximo: "sim" },
            { rotulo: "Tenho medo — mas vou.", efeito: "hesitar_selo", proximo: "nao" },
          ],
        },
        sim: {
          quem: "Anciã Maela",
          texto: "Bom. Sua criatura já sente o selo. Leve a chave da fornalha: outras brasas e espíritos ainda esperam pacto honesto. Agora prove o comando — um rato de cinza testará vocês.",
          fim: true,
        },
        nao: {
          quem: "Anciã Maela",
          texto: "O medo é honesto. A chave é sua mesmo assim. Mande a criatura à frente. Gente que luta no lugar do pacto só atrasa o selo.",
          fim: true,
        },
      },
    },
    maela_noticias: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "O fragmento que ficou comigo continua quente. Primeiro o Bosque Névoa: santuário, depois o círculo de raízes. Sem a memória, o campo não se abre.",
          proximo: "b",
        },
        b: {
          quem: "Anciã Maela",
          texto: "Depois: Campo, Thalos, o arquivo, as Minas do Eco, Aerion. Três fragmentos no peito. Uma respiração no poço. Não invente atalho.",
          fim: true,
        },
      },
    },
    maela_memoria: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "Você trouxe o fragmento da mata. Bom. Ainda falta a lembrança: no sul do bosque há um círculo de raízes. Ali o primeiro pacto ainda respira.",
          proximo: "b",
        },
        b: {
          quem: "Anciã Maela",
          texto: "A Cinza-Mãe não foi presa por ódio. Ela pediu contenção. Quem não ouve isso, só carrega pedra quente e chama de vitória.",
          fim: true,
        },
      },
    },
    maela_campo: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "A memória abriu o campo. Orna marca a estrada; a matilha de cinza late pó. Limpe o sul e Thalos deixa de ser só rumor.",
          fim: true,
        },
      },
    },
    maela_ruinas: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "A Sentinela de Pedra guarda o segundo fragmento. Não é estátua de museu: é vigia que esqueceu como se senta. Traga o frio dela intacto.",
          fim: true,
        },
      },
    },
    maela_arquivo: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "O fragmento veio. Agora o arquivo: Thalos escreveu por que o selo rachou. Sem ler, o Eco de Pedra só grita. Com o registro, ele pode calar.",
          fim: true,
        },
      },
    },
    maela_minas: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "O arquivo confirma: uma das três vozes se perdeu. Silencie o Eco nas minas. Aerion espera do outro lado do túnel — e o Guardião não é a Cinza-Mãe.",
          fim: true,
        },
      },
    },
    maela_castelo: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "O túnel abriu. No salão, limpe os estilhaços antes do poço. O Guardião é a última trava. Encaixe os fragmentos. Peça tempo, não milagre.",
          fim: true,
        },
      },
    },
    maela_fim: {
      entrada: "a",
      nos: {
        a: {
          quem: "Anciã Maela",
          texto: "O pó baixou nas pontes. A Cinza-Mãe dorme — não morreu. Valdria ganhou tempo. Sente. Coma. Depois, se o selo rachar de novo, você já sabe o caminho.",
          fim: true,
        },
      },
    },
    lira: {
      entrada: "a",
      nos: {
        a: {
          quem: "Sira Vale",
          texto: "Você cheira a pacto novo. Eu sou Sira Vale. Não entro na sua luta — mando flecha e aviso de trilha. Posso ir até o santuário como guia, se quiser.",
          escolhas: [
            { rotulo: "Venha como guia.", efeito: "recrutar_lira", proximo: "sim" },
            { rotulo: "Prefiro só as criaturas.", efeito: "recusar_lira", proximo: "nao" },
          ],
        },
        sim: { quem: "Sira Vale", texto: "Então eu marco o passo. Suas criaturas batem; eu leio o chão.", fim: true },
        nao: { quem: "Sira Vale", texto: "Teimosia também é caminho. Eu fico. A mata cobra juros de quem anda sem olhar o chão.", fim: true },
      },
    },
    lira_tarde: {
      entrada: "a",
      nos: {
        a: {
          quem: "Sira Vale",
          texto: "A mata quase me ficou. Desta vez eu guio, mesmo manca. Suas criaturas lutam; eu não roubo o pacto.",
          escolhas: [
            { rotulo: "Aceite guiar agora.", efeito: "recrutar_lira_tarde", proximo: "sim" },
            { rotulo: "Ainda sigo só.", proximo: "nao" },
          ],
        },
        sim: { quem: "Sira Vale", texto: "Bom. Não espere que eu corra hoje. Espere que eu acerte o aviso certo.", fim: true },
        nao: { quem: "Sira Vale", texto: "Então não me chame quando a pedra responder.", fim: true },
      },
    },
    lira_memoria: {
      entrada: "a",
      nos: {
        a: {
          quem: "Sira Vale",
          texto: "Esse círculo não é atalho. É o lugar onde a Cinza-Mãe pediu para dormir. A lembrança morde quem chega só com pressa.",
          proximo: "b",
        },
        b: {
          quem: "Sira Vale",
          texto: "Enfrente o que restou da memória. Sem isso, o campo continua névoa. Eu marco a saída; suas criaturas fazem o resto.",
          fim: true,
        },
      },
    },
    cinabre: {
      entrada: "a",
      nos: {
        a: {
          quem: "Brasca",
          texto: "A criatura cabe numa pá de padeiro. As escamas estalam como lenha boa. Não há coleira no pescoço: há uma grade que a cinza entortou por cima dela.",
          proximo: "b",
        },
        b: {
          quem: "Narrador",
          texto: "Um pacto, aqui, é promessa dita em voz alta. Brasca entende o tom melhor do que a frase.",
          escolhas: [
            { rotulo: "Abrir a grade e oferecer viagem, não dono.", efeito: "pactar_cinabre", proximo: "sim" },
            { rotulo: "Fechar a porta e não mexer.", efeito: "ignorar_cinabre", proximo: "nao" },
          ],
        },
        sim: { quem: "Brasca", texto: "A crista acende, baixa, e acende de novo. Ela sobe no seu ombro como quem aceita estrada.", fim: true },
        nao: { quem: "Narrador", texto: "A brasa fica. Você também. Nenhuma das duas coisas parece inteira.", fim: true },
      },
    },
    lobo: {
      entrada: "a",
      nos: {
        a: {
          quem: "Narrador",
          texto: "Cortar os espinhos vai raspar a sua mão. Deixar o lobo é mais limpo e mais difícil de lembrar depois.",
          escolhas: [
            { rotulo: "Cortar os espinhos e oferecer companhia.", efeito: "pactar_uivo", proximo: "sim" },
            { rotulo: "Não me meto.", efeito: "ignorar_lobo", proximo: "nao" },
          ],
        },
        sim: { quem: "Nevulho", texto: "O lobo sangra pouco e você sangra o bastante para ser levado a sério. Ele encosta o focinho na sua mão. Isso é o pacto.", fim: true },
        nao: { quem: "Narrador", texto: "Você volta à trilha. O lobo não chama. Esse silêncio vai junto.", fim: true },
      },
    },
    raiz: {
      entrada: "a",
      nos: {
        a: {
          quem: "Verdo",
          texto: "A água lunar desceu certo. Eu posso ficar no carvalho, ou andar se o abrigo for de gente que não arranca casca à toa.",
          escolhas: [
            { rotulo: "Oferecer abrigo em troca do pacto.", efeito: "pactar_raiz", proximo: "sim" },
            { rotulo: "Deixar a água como presente e seguir.", efeito: "presentear_raiz", proximo: "nao" },
          ],
        },
        sim: { quem: "Verdo", texto: "Então eu vou. Se você mentir para árvore, eu sei.", fim: true },
        nao: { quem: "Verdo", texto: "Presente sem pedido é raro. Fique com um pouco de seiva. Eu fico com o tronco.", fim: true },
      },
    },
    relento: {
      entrada: "a",
      nos: {
        a: {
          quem: "Narrador",
          texto: "No limo da margem, um sapo cinza-azulado pisca sem pressa. A pele deixa um fio frio no ar. Ele não foge: espera a pergunta certa.",
          escolhas: [
            { rotulo: "Oferecer companhia e um lugar seco na bolsa.", efeito: "pactar_relento", proximo: "sim" },
            { rotulo: "Só observar e seguir.", efeito: "ignorar_relento", proximo: "nao" },
          ],
        },
        sim: { quem: "Relento", texto: "O sapo sobe no ombro e sopra orvalho frio na sua orelha. Isso é aceitar.", fim: true },
        nao: { quem: "Narrador", texto: "O sapo pisca de novo e some na água. A margem fica só com limo.", fim: true },
      },
    },
    piril: {
      entrada: "a",
      nos: {
        a: {
          quem: "Narrador",
          texto: "Uma mariposa de pólen dourado gira em volta das flores. A luz dela não aquece: avisa. Quem chega com jarra na mão perde a conversa.",
          escolhas: [
            { rotulo: "Estender a mão aberta, sem jarra.", efeito: "pactar_piril", proximo: "sim" },
            { rotulo: "Deixar a luz no mato.", efeito: "ignorar_piril", proximo: "nao" },
          ],
        },
        sim: { quem: "Piril", texto: "Ela pousa no nó do seu polegar e apaga um pouco, como quem confia no escuro perto de gente.", fim: true },
        nao: { quem: "Narrador", texto: "A mariposa sobe e some entre as folhas. O claro fica só nas flores.", fim: true },
      },
    },
    talco: {
      entrada: "a",
      nos: {
        a: {
          quem: "Narrador",
          texto: "Um besouro de giz arrasta o corpo sob um pilar. Nas patas traseiras há traços de runa antiga, ainda legíveis se a luz for paciente.",
          escolhas: [
            { rotulo: "Ajoelhar e oferecer viagem, não coleção.", efeito: "pactar_talco", proximo: "sim" },
            { rotulo: "Não perturbar a pedra.", efeito: "ignorar_talco", proximo: "nao" },
          ],
        },
        sim: { quem: "Talco", texto: "O besouro sobe na bota e risca um ponto no couro. Marca de quem vai junto.", fim: true },
        nao: { quem: "Narrador", texto: "Você passa. O giz continua a escrever sozinho no pó do chão.", fim: true },
      },
    },
    bram_pedido: {
      entrada: "a",
      nos: {
        a: {
          quem: "Bram",
          texto: "Aço comum entorta na pedra pálida das ruínas. Se você vir minério claro no aqueduto de Thalos, traga. Eu faço uma lâmina e uma cota que aguentam o castelo.",
          escolhas: [
            { rotulo: "Eu trago o minério.", efeito: "aceitar_bram", proximo: "sim" },
            { rotulo: "Agora não.", proximo: "nao" },
          ],
        },
        sim: { quem: "Bram", texto: "Não pegue o que estiver quente demais. Pálido, não brilhante.", fim: true },
        nao: { quem: "Bram", texto: "A forja continua aqui. O aço também.", fim: true },
      },
    },
    bram_espera: {
      entrada: "a",
      nos: {
        a: { quem: "Bram", texto: "Sem minério eu só tenho faísca e opinião. As Ruínas de Thalos ainda estão de pé o bastante para esconder um veio.", fim: true },
      },
    },
    bram_feito: {
      entrada: "a",
      nos: {
        a: { quem: "Bram", texto: "A lâmina emprestada pode descansar. A espada do selo é sua enquanto o selo precisar. Depois, se quiser, ela volta para a parede.", fim: true },
      },
    },
    nessa_pedido: {
      entrada: "a",
      nos: {
        a: {
          quem: "Nessa",
          texto: "A pétala-lua fecha corte que a seiva comum só acalma. Ela cresce na clareira do Bosque Névoa, e um lodo-espinho acha que o canteiro é cama. Traga uma pétala inteira.",
          escolhas: [
            { rotulo: "Eu trago a pétala.", efeito: "aceitar_nessa", proximo: "sim" },
            { rotulo: "Talvez mais tarde.", proximo: "nao" },
          ],
        },
        sim: { quem: "Nessa", texto: "Não amasse. Ela perde o leite se for esmagada.", fim: true },
        nao: { quem: "Nessa", texto: "A clareira não foge. O lodo também não.", fim: true },
      },
    },
    nessa_espera: {
      entrada: "a",
      nos: {
        a: { quem: "Nessa", texto: "Pétala-lua, uma, inteira. Clareira do véu. Eu espero sem drama.", fim: true },
      },
    },
    nessa_feito: {
      entrada: "a",
      nos: {
        a: { quem: "Nessa", texto: "O amuleto não é enfeite. A resina gosta de quem usa habilidade com medida.", fim: true },
      },
    },
    toma: {
      entrada: "a",
      nos: {
        a: { quem: "Toma", texto: "Quarto, pão e silêncio custam oito moedas. A cinza não entra se a porta estiver bem fechada. Isso eu ainda garanto.", fim: true },
      },
    },
    toma_frio: {
      entrada: "a",
      nos: {
        a: { quem: "Toma", texto: "Dez moedas. Maela não pediu o acréscimo. A vila pediu. O quarto continua limpo.", fim: true },
      },
    },
    iria_praca: {
      entrada: "a",
      nos: {
        a: {
          quem: "Iria",
          texto: "Brumalva cresceu: moinho, jardim e o Armazém do Pacto. Se a equipe encher — seis no máximo — o guarda guarda o resto. Sem drama.",
          proximo: "b",
        },
        b: {
          quem: "Iria",
          texto: "Maela fica no poço; o guarda, na pedra do norte. Eu, aqui, escrevo o que a praça esquece. Quando o selo rachou, a primeira coisa que sumiu foi a paciência das pessoas.",
          fim: true,
        },
      },
    },
    iria_carta: {
      entrada: "a",
      nos: {
        a: {
          quem: "Iria",
          texto: "Orna, no campo, ainda acredita que Thalos responde a carta. Eu escrevi. Leve sem abrir — o lacre é o único orgulho que me resta.",
          escolhas: [
            { rotulo: "Eu entrego a carta.", efeito: "aceitar_iria", proximo: "sim" },
            { rotulo: "Agora não.", proximo: "nao" },
          ],
        },
        sim: { quem: "Iria", texto: "Obrigado. Se Orna perguntar, diga que Brumalva ainda tem gente que escreve.", fim: true },
        nao: { quem: "Iria", texto: "A carta espera. Eu também.", fim: true },
      },
    },
    iria_espera: {
      entrada: "a",
      nos: {
        a: { quem: "Iria", texto: "Orna marca a estrada do Campo de Valdria. Entregue a carta lacrada. Sem ler. Sem drama.", fim: true },
      },
    },
    iria_feito: {
      entrada: "a",
      nos: {
        a: { quem: "Iria", texto: "Orna respondeu com farinha e silêncio. Para mim, basta. Obrigada por não abrir o lacre.", fim: true },
      },
    },
    elias_moinho: {
      entrada: "a",
      nos: {
        a: {
          quem: "Elias",
          texto: "O moinho range, mas ainda mói. Leve um pouco do que sobrou da fornalha — bagas e moedas. A estrada cobra pedágio em fome.",
          escolhas: [
            { rotulo: "Aceitar o presente.", efeito: "abrir_bau_moinho", proximo: "ok" },
            { rotulo: "Só observar o moinho.", proximo: "nao" },
          ],
        },
        ok: { quem: "Elias", texto: "Que o pó branco não pegue suas criaturas.", fim: true },
        nao: { quem: "Elias", texto: "Quando quiser, a porta do armazém fica aberta o dia todo.", fim: true },
      },
    },
    elias_trigo: {
      entrada: "a",
      nos: {
        a: {
          quem: "Elias",
          texto: "A estrada do campo limpou, mas o espantalho de cinza ainda guarda o trigo. Traga as espigas. Eu móo; você come; Valdria continua.",
          escolhas: [
            { rotulo: "Eu trago o trigo.", efeito: "aceitar_elias", proximo: "sim" },
            { rotulo: "Agora não.", proximo: "nao" },
          ],
        },
        sim: { quem: "Elias", texto: "O espantalho late pó. Não é gente. Trate como pacto ruim.", fim: true },
        nao: { quem: "Elias", texto: "A pedra do moinho espera. Eu também.", fim: true },
      },
    },
    elias_espera: {
      entrada: "a",
      nos: {
        a: { quem: "Elias", texto: "Trigo do campo, uma carga. O espantalho fica no meio da estrada, perto da fogueira.", fim: true },
      },
    },
    elias_feito: {
      entrada: "a",
      nos: {
        a: { quem: "Elias", texto: "A farinha saiu clara. Guarde o pão para o castelo. Lá em cima, a fome chega antes do Guardião.", fim: true },
      },
    },
    orna: {
      entrada: "a",
      nos: {
        a: {
          quem: "Orna",
          texto: "Eu marco a estrada do campo. A matilha de cinza tomou o trecho sul. Sem limpar isso, Thalos fica só no mapa — e Brumalva fica sem farinha.",
          escolhas: [
            { rotulo: "Eu limpo a estrada.", proximo: "sim" },
            { rotulo: "Só estou de passagem.", proximo: "nao" },
          ],
        },
        sim: { quem: "Orna", texto: "Bom. Enfrente a matilha no marco sul. Depois eu abro o caminho das ruínas. Se trouxer carta de Iria, eu leio depois da luta.", fim: true },
        nao: { quem: "Orna", texto: "Então não reclame quando o cão de cinza morder a bota.", fim: true },
      },
    },
    orna_feito: {
      entrada: "a",
      nos: {
        a: {
          quem: "Orna",
          texto: "A estrada está limpa. Thalos espera. Se passar pela costa, diga a Davi que o campo ainda respira. Se Iria escreveu, eu ainda aceito carta.",
          fim: true,
        },
      },
    },
    varzea: {
      entrada: "a",
      nos: {
        a: {
          quem: "Narrador",
          texto: "Uma lebre de orelhas longas para no meio do milho seco. O vento muda de lado quando ela pisca.",
          escolhas: [
            { rotulo: "Oferecer companhia sem laço.", efeito: "pactar_varzea", proximo: "sim" },
            { rotulo: "Deixar a lebre no campo.", efeito: "ignorar_varzea", proximo: "nao" },
          ],
        },
        sim: { quem: "Várzea", texto: "Ela sobe no ombro e cospe um fio de palha. Pacto aceito.", fim: true },
        nao: { quem: "Narrador", texto: "A lebre some entre as hastes. O vento fica sem dono.", fim: true },
      },
    },
    davi: {
      entrada: "a",
      nos: {
        a: {
          quem: "Davi",
          texto: "Rede vazia, maré teimosa. Se trouxer uma pérola de bruma da poça salgada, eu pago com óleo e seiva.",
          escolhas: [
            { rotulo: "Eu trago a pérola.", efeito: "aceitar_davi", proximo: "sim" },
            { rotulo: "Agora não.", proximo: "nao" },
          ],
        },
        sim: { quem: "Davi", texto: "Não enfie a mão sem pacto. Os caranguejos cobram pedágio.", fim: true },
        nao: { quem: "Davi", texto: "A rede continua aqui. Eu também.", fim: true },
      },
    },
    davi_espera: {
      entrada: "a",
      nos: {
        a: { quem: "Davi", texto: "Pérola de bruma, uma. Poça no meio da costa. Eu espero sem drama.", fim: true },
      },
    },
    davi_feito: {
      entrada: "a",
      nos: {
        a: { quem: "Davi", texto: "Óleo e seiva. A costa deve isso a quem não rouba a rede.", fim: true },
      },
    },
    mare: {
      entrada: "a",
      nos: {
        a: {
          quem: "Narrador",
          texto: "Um caranguejo de casca fosca levanta a pinça sem ameaça. Só pergunta, do jeito dele, se a viagem inclui mar.",
          escolhas: [
            { rotulo: "Oferecer pacto e sombra na bolsa.", efeito: "pactar_mare", proximo: "sim" },
            { rotulo: "Deixar a maré na pedra.", efeito: "ignorar_mare", proximo: "nao" },
          ],
        },
        sim: { quem: "Maré", texto: "A pinça toca o seu tornozelo e solta. Isso basta.", fim: true },
        nao: { quem: "Narrador", texto: "O caranguejo volta à espuma. A costa não cobra.", fim: true },
      },
    },
    korr: {
      entrada: "a",
      nos: {
        a: {
          quem: "Korr",
          texto: "Você leu o arquivo de Thalos? Bom. Sem isso o Eco só grita. Com isso, ele ainda grita — mas dá para calar.",
          proximo: "b",
        },
        b: {
          quem: "Korr",
          texto: "O Eco de Pedra tomou o túnel do castelo. Não é estátua: é o buraco aprendendo a falar. Silencie-o no fundo da galeria.",
          fim: true,
        },
      },
    },
    korr_feito: {
      entrada: "a",
      nos: {
        a: {
          quem: "Korr",
          texto: "O eco calou. Aerion fica do outro lado. No salão, limpe os estilhaços antes do poço. O Guardião odeia gente que chega cansada e distraída.",
          fim: true,
        },
      },
    },
    eco: {
      entrada: "a",
      nos: {
        a: {
          quem: "Narrador",
          texto: "Uma toupeira com veios de cristal escuta a parede. Quando você chega perto, o túnel parece esperar a sua voz.",
          escolhas: [
            { rotulo: "Oferecer companhia baixa, sem grito.", efeito: "pactar_eco", proximo: "sim" },
            { rotulo: "Não perturbar o cristal.", efeito: "ignorar_eco", proximo: "nao" },
          ],
        },
        sim: { quem: "Eco", texto: "Ela sobe na manga e deixa um fio frio no tecido. Eco aceito.", fim: true },
        nao: { quem: "Narrador", texto: "A toupeira some na fenda. O cristal continua a ouvir sozinho.", fim: true },
      },
    },
  };

  function marcarIds(mapa) {
    Object.keys(mapa).forEach(function (id) {
      mapa[id].id = id;
    });
  }
  marcarIds(V.HABILIDADES);
  marcarIds(V.ITENS);
  marcarIds(V.EQUIPAMENTOS);

  V.descricaoHabilidade = function (habOuId) {
    const hab = typeof habOuId === "string" ? V.HABILIDADES[habOuId] : habOuId;
    if (!hab) return "";
    const partes = [];
    const estilo = hab.afinidade ? V.nomeAfinidade(hab.afinidade) : "Neutro";
    const tipoGolpe = ({ fisico: "Físico", magico: "Mágico", cura: "Cura", suporte: "Suporte" })[hab.tipo] || hab.tipo;
    partes.push(estilo + " · " + tipoGolpe);
    if (hab.poder) partes.push("poder " + hab.poder);
    partes.push((hab.custo || 0) + " de alento");
    let texto = partes.join(" · ") + ". " + (hab.texto || "");
    if (hab.efeito && V.STATUS[hab.efeito.id]) {
      const chance = hab.efeito.chance != null ? Math.round(hab.efeito.chance * 100) + "%" : "certo";
      texto += " Efeito: " + V.STATUS[hab.efeito.id].nome + " (" + chance + ").";
    }
    if (hab.afinidade && V.FORTE_AFINIDADE && V.FORTE_AFINIDADE[hab.afinidade]) {
      const vs = V.FORTE_AFINIDADE[hab.afinidade].map(function (id) { return V.nomeAfinidade(id); }).join(", ");
      texto += " Super eficaz contra " + vs + ".";
    } else if (!hab.afinidade) {
      texto += " Estilo neutro: não ganha nem perde por afinidade.";
    }
    if (hab.alvo === "grupo-inimigo") texto += " Atinge todos os inimigos.";
    if (hab.alvo === "aliado" || hab.alvo === "grupo-aliado") texto += " Usado em aliado.";
    if (hab.alvo === "si") texto += " Usado em si.";
    return texto;
  };

  V.clonar = function (valor) {
    return JSON.parse(JSON.stringify(valor));
  };

  V.nomeAfinidade = function (id) {
    const achou = V.AFINIDADES.find(function (a) { return a.id === id; });
    return achou ? achou.nome : "Nenhuma";
  };

  V.xpPara = function (nivel) {
    return 20 + (nivel - 1) * 16;
  };

  V.especieRaiz = function (modelo) {
    let cur = modelo;
    let guard = 0;
    while (V.PESSOAS[cur] && V.PESSOAS[cur].origem && guard < 6) {
      cur = V.PESSOAS[cur].origem;
      guard += 1;
    }
    return cur || modelo;
  };

  V.proximaEvolucao = function (pessoa) {
    if (!pessoa) return null;
    const atual = V.PESSOAS[pessoa.modelo || pessoa.uid];
    if (!atual || !atual.evoluiPara || !V.PESSOAS[atual.evoluiPara]) return null;
    return { nivel: atual.evoluiEm || 5, para: atual.evoluiPara };
  };

  V.aplicarEvolucao = function (pessoa) {
    const evo = V.proximaEvolucao(pessoa);
    if (!evo || pessoa.nivel < evo.nivel) return null;
    const de = V.PESSOAS[pessoa.modelo || pessoa.uid];
    const novo = V.PESSOAS[evo.para];
    if (!de || !novo) return null;
    const nomeAntigo = pessoa.nome;
    const mantemNome = pessoa.nome && pessoa.nome !== de.nome;
    const raiz = V.especieRaiz(pessoa.modelo || pessoa.uid);
    pessoa.uid = raiz;
    pessoa.modelo = evo.para;
    pessoa.sprite = novo.sprite || evo.para;
    pessoa.titulo = novo.titulo;
    pessoa.texto = novo.texto;
    pessoa.afinidade = novo.afinidade;
    if (!mantemNome) pessoa.nome = novo.nome;
    pessoa.hpMax += 10;
    pessoa.hp = Math.min(pessoa.hpMax, pessoa.hp + 10);
    pessoa.manaMax += 4;
    pessoa.mana = Math.min(pessoa.manaMax, pessoa.mana + 4);
    pessoa.atk += 2;
    pessoa.def += 2;
    pessoa.mag += 2;
    pessoa.spd += 1;
    let habilidade = null;
    const habId = novo.habilidadeEvo;
    if (habId && V.HABILIDADES[habId] && pessoa.habilidades.indexOf(habId) < 0) {
      pessoa.habilidades.push(habId);
      habilidade = V.HABILIDADES[habId].nome;
    }
    (novo.habilidades || []).forEach(function (id) {
      if (pessoa.habilidades.indexOf(id) < 0 && V.HABILIDADES[id]) pessoa.habilidades.push(id);
    });
    return {
      nome: pessoa.nome,
      nomeAntigo: nomeAntigo,
      nivel: pessoa.nivel,
      evoluiu: true,
      de: de.nome,
      para: novo.nome,
      habilidade: habilidade,
      modelo: evo.para,
    };
  };

  V.sincronizarEvolucoes = function (pessoa) {
    const eventos = [];
    let guard = 0;
    while (guard < 4) {
      const evo = V.proximaEvolucao(pessoa);
      if (!evo || pessoa.nivel < evo.nivel) break;
      const ev = V.aplicarEvolucao(pessoa);
      if (!ev) break;
      eventos.push(ev);
      guard += 1;
    }
    return eventos;
  };

  V.criarPessoa = function (modelo, nome) {
    const base = V.PESSOAS[modelo];
    if (!base) throw new Error("Pessoa desconhecida: " + modelo);
    const limpo = String(nome || base.nome).replace(/\s+/g, " ").trim().slice(0, 18);
    const raiz = V.especieRaiz(modelo);
    return {
      uid: raiz,
      modelo: modelo,
      nome: limpo || base.nome,
      titulo: base.titulo,
      afinidade: base.afinidade,
      sprite: base.sprite || modelo,
      especie: base.especie || "criatura",
      texto: base.texto,
      nivel: 1,
      xp: 0,
      hp: base.hp,
      hpMax: base.hp,
      mana: base.mana,
      manaMax: base.mana,
      atk: base.atk,
      def: base.def,
      mag: base.mag,
      spd: base.spd,
      habilidades: base.habilidades.slice(),
    };
  };

  V.subirNivel = function (pessoa) {
    if (pessoa.nivel >= 12) return null;
    pessoa.nivel += 1;
    pessoa.hpMax += 6;
    pessoa.hp += 6;
    pessoa.manaMax += 2;
    pessoa.mana += 2;
    pessoa.atk += 2;
    pessoa.def += 1;
    pessoa.mag += 2;
    pessoa.spd += 1;
    const tabela = V.APRENDIZADO[pessoa.modelo] || V.APRENDIZADO[V.especieRaiz(pessoa.modelo)] || {};
    const id = tabela[pessoa.nivel];
    let habilidade = null;
    if (id && pessoa.habilidades.indexOf(id) < 0 && V.HABILIDADES[id]) {
      pessoa.habilidades.push(id);
      habilidade = V.HABILIDADES[id].nome;
    }
    const info = { nome: pessoa.nome, nivel: pessoa.nivel, habilidade: habilidade };
    const evoluiu = V.aplicarEvolucao(pessoa);
    if (evoluiu) {
      info.evoluiu = true;
      info.de = evoluiu.de;
      info.para = evoluiu.para;
      info.nome = evoluiu.nome;
      if (evoluiu.habilidade) info.habilidade = evoluiu.habilidade;
    }
    return info;
  };

  V.concederXp = function (estado, quantidade) {
    const subidas = [];
    const grupo = estado.grupo || [];
    const idxPrincipal = V.indicePrincipal ? V.indicePrincipal(estado) : (estado.principal || 0);
    const mult = V.XP_MULT_PRINCIPAL || 1.5;
    grupo.forEach(function (pessoa, indice) {
      const ganho = indice === idxPrincipal
        ? Math.max(quantidade, Math.round(quantidade * mult))
        : quantidade;
      pessoa.xp += ganho;
      let seguro = 0;
      while (pessoa.xp >= V.xpPara(pessoa.nivel) && pessoa.nivel < 12 && seguro < 12) {
        pessoa.xp -= V.xpPara(pessoa.nivel);
        const subiu = V.subirNivel(pessoa);
        if (subiu) {
          if (indice === idxPrincipal) subiu.principal = true;
          const ganhoEnc = V.ganharMoedasEncanto ? V.ganharMoedasEncanto(estado, 1) : 0;
          if (ganhoEnc) subiu.moedasEncanto = ganhoEnc;
          subidas.push(subiu);
        }
        seguro += 1;
      }
      V.sincronizarEvolucoes(pessoa).forEach(function (ev) {
        subidas.push({
          nome: ev.nome,
          nivel: ev.nivel,
          evoluiu: true,
          de: ev.de,
          para: ev.para,
          habilidade: ev.habilidade,
          principal: indice === idxPrincipal,
        });
      });
    });
    return subidas;
  };

  V.darItem = function (estado, id, qtd) {
    if (!V.ITENS[id] || qtd <= 0) return;
    const achou = estado.itens.find(function (item) { return item.id === id; });
    if (achou) achou.qtd += qtd;
    else estado.itens.push({ id: id, qtd: qtd });
  };

  V.temItem = function (estado, id, qtd) {
    const precisa = qtd || 1;
    const achou = (estado.itens || []).find(function (item) { return item.id === id; });
    return !!(achou && achou.qtd >= precisa);
  };

  V.gastarItem = function (estado, id, qtd) {
    const precisa = qtd || 1;
    const achou = (estado.itens || []).find(function (item) { return item.id === id; });
    if (!achou || achou.qtd < precisa) return false;
    achou.qtd -= precisa;
    estado.itens = estado.itens.filter(function (item) { return item.qtd > 0; });
    return true;
  };

  V.darEquipamento = function (estado, id) {
    if (!V.EQUIPAMENTOS[id]) return;
    if (estado.arsenal.indexOf(id) < 0) estado.arsenal.push(id);
    estado.equip[V.EQUIPAMENTOS[id].slot] = id;
  };

  V.bonusEquip = function (equip) {
    const bonus = { atk: 0, def: 0, mag: 0, spd: 0 };
    if (!equip) return bonus;
    ["arma", "armadura", "amuleto"].forEach(function (slot) {
      const item = V.EQUIPAMENTOS[equip[slot]];
      if (!item) return;
      bonus.atk += item.atk || 0;
      bonus.def += item.def || 0;
      bonus.mag += item.mag || 0;
      bonus.spd += item.spd || 0;
    });
    return bonus;
  };

  V.atributos = function (pessoa, estado) {
    // Equipamento do treinador e encantamentos fortalecem as criaturas em campo.
    const criatura = pessoa && (pessoa.especie === "criatura" || (V.PESSOAS[pessoa.modelo || pessoa.uid] || {}).especie === "criatura");
    const bonus = criatura ? V.bonusEquip(estado && estado.equip) : { atk: 0, def: 0, mag: 0, spd: 0 };
    const enc = criatura && V.bonusEncantamentos ? V.bonusEncantamentos(estado) : { atk: 0, def: 0, mag: 0, spd: 0 };
    return {
      atk: pessoa.atk + bonus.atk + (enc.atk || 0),
      def: pessoa.def + bonus.def + (enc.def || 0),
      mag: pessoa.mag + bonus.mag + (enc.mag || 0),
      spd: pessoa.spd + (bonus.spd || 0) + (enc.spd || 0),
    };
  };

  V.nomeValido = function (nome) {
    const limpo = String(nome || "").replace(/\s+/g, " ").trim();
    if (limpo.length < 2 || limpo.length > 18) return null;
    if (/[<>]/.test(limpo)) return null;
    return limpo;
  };

  V.APARENCIA_OPCOES = [
    { id: "pele", nome: "Pele", tipo: "cor", opcoes: ["#f1c9a0", "#e3b48d", "#d9a173", "#b97d52", "#8d5a3a", "#5e3b26"] },
    { id: "estilo", nome: "Cabelo", tipo: "texto", opcoes: ["curto", "longo", "rabo", "careca"],
      nomes: { curto: "Curto", longo: "Longo", rabo: "Rabo de cavalo", careca: "Raspado" } },
    { id: "cabelo", nome: "Cor do cabelo", tipo: "cor", opcoes: ["#6b3e1f", "#2a1d14", "#d9b45a", "#a8322d", "#d9d4cc", "#3a3a4a", "#8a3b2a", "#4f6fa8"] },
    { id: "olhos", nome: "Olhos", tipo: "cor", opcoes: ["#2a1a14", "#2f5a8a", "#3f7a4a", "#7a5a2a", "#6a3a8a"] },
    { id: "roupa", nome: "Roupa", tipo: "cor", opcoes: ["#2f6f9f", "#a8322d", "#3f7a4a", "#5d4a7a", "#c9a14a", "#3a3a44", "#e6dccb", "#8a5a2b"] },
    { id: "calca", nome: "Calça", tipo: "cor", opcoes: ["#4a3528", "#2a2a33", "#3e4a55", "#5c3a28", "#2f4a36", "#6b6b75"] },
    { id: "capa", nome: "Capa e manto", tipo: "cor", opcoes: ["#a8322d", "#7a4f2e", "#2f4a7a", "#3f7a4a", "#5d4a7a", "#e6dccb", "#2a2a33"] },
  ];

  V.APARENCIA_PADRAO = {
    pele: "#f1c9a0", estilo: "curto", cabelo: "#6b3e1f", olhos: "#2a1a14",
    roupa: "#2f6f9f", calca: "#4a3528", capa: "#a8322d",
  };

  V.normalizarAparencia = function (bruta) {
    const ap = {};
    V.APARENCIA_OPCOES.forEach(function (campo) {
      const valor = bruta && bruta[campo.id];
      ap[campo.id] = campo.opcoes.indexOf(valor) >= 0 ? valor : V.APARENCIA_PADRAO[campo.id];
    });
    return ap;
  };
})();
