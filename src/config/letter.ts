export interface Milestone {
  value: string;
  label: string;
  note: string;
}

export interface LetterSection {
  numeral: string;
  title: string;
  paragraphs: string[];
}

export const LETTER_CONFIG = {
  /** Nome dela */
  destinataria: "Perla",
  /** Sua assinatura no final da carta */
  assinatura: "De Everton",
  /** Monograma no selo de cera do envelope */
  seloTexto: "P",
  /** Data no topo da tela e da carta */
  eyebrow: "31 · 12 · 2026  →  2027",
  dataCarta: "31 de dezembro de 2026 · Véspera da nossa virada",
  /** Frase inicial que aparece espreitando do envelope */
  heroSubtitulo: "desde aquela quarta, 18 de novembro",
  /** Subtítulo logo abaixo do "Para Perla," */
  subtituloCarta: "meu primeiro pensamento quando o ano virar",
  /**
   * Música de fundo:
   * Por padrão, toca a balada romântica de piano e cordas gerada no navegador.
   * Se quiser usar um MP3 próprio, salve em C:\repositorios\ano__novo\public\musica.mp3
   * e preencha abaixo: arquivo: "/musica.mp3"
   */
  musica: {
    arquivo: "",
    titulo: "Piano para Perla",
  },
  /** Três marcos clicáveis no topo da carta */
  marcos: [
    {
      value: "18 nov",
      label: "a primeira mensagem",
      note: "Naquela quarta à noite eu só mandei uma mensagem — sem imaginar que estava abrindo espaço para a pessoa mais especial do meu ano.",
    },
    {
      value: "21 nov",
      label: "o primeiro encontro",
      note: "No sábado a gente se viu pela primeira vez. Depois disso, nunca mais paramos de dar um jeito de estar juntos.",
    },
    {
      value: "2027",
      label: "a nossa virada",
      note: "Posso não te abraçar na meia-noite de hoje, mas você vai ser o meu primeiro pensamento — e o começo de tudo o que eu quero viver nesse novo ano.",
    },
  ] as Milestone[],

  /** Parágrafo de abertura (com capitular) */
  abertura:
    "Eu poderia esperar a meia-noite para te mandar uma mensagem comum de Feliz Ano Novo, mas você merece muito mais do que isso, Perla. Posso não poder te dar um abraço e um beijo na virada de hoje, mas saiba de uma coisa: quando o relógio virar para 2027, você vai ser o meu primeiro pensamento.",

  /** Seções organizadas para leitura fluida e envolvente */
  secoes: [
    {
      numeral: "I",
      title: "Desde aquela quarta à noite",
      paragraphs: [
        "Parece loucura pensar que tudo começou numa quarta à noite, no dia 18 de novembro, com uma primeira mensagem. Três dias depois, no sábado dia 21, veio o nosso primeiro encontro — e desde então a gente simplesmente não parou mais de se ver. Tem quase um mês e meio que estamos nos encontrando sempre que podemos, mas o que eu sinto quando estou perto de você não cabe nesse pouco tempo.",
        "Você mudou a minha visão sobre relacionamentos. Antes eu achava que amar precisava ser pesado, confuso ou cheio de dúvidas — e aí chegou você, com essa leveza verdadeira, me mostrando na prática o quanto faz bem estar ao lado de alguém que realmente quer ficar. Ontem, na minha surpresa de aniversário, quando eu te vi ali comigo, meu coração teve ainda mais certeza de que é você.",
      ],
    },
    {
      numeral: "II",
      title: "O que eu vejo em você",
      paragraphs: [
        "Eu preciso te dizer com toda sinceridade o que eu penso toda vez que olho para você: você é linda. Linda de rosto, linda de corpo e ainda mais linda de alma — linda em qualquer aspecto. Os seus olhos brilham de um jeito que me encanta, e o seu sorriso é magnífico. É o tipo de sorriso que eu quero poder ver todos os dias e para o qual eu quero ser motivo, sempre.",
        "Você é cuidadosa e amorosa de um jeito completamente diferente e belo — algo raro, único, que a gente não encontra em outro lugar. Você ama de verdade e demonstra isso sem medo, nos detalhes, no carinho, no olhar e na forma como se faz presente. Sempre que posso eu faço o possível por nós, e sempre vou fazer: quero buscar mais para te dar mais, para cuidar de você e te mostrar, a cada dia, o quanto você é incrível.",
      ],
    },
    {
      numeral: "III",
      title: "Sem medo de ser quem somos",
      paragraphs: [
        "Uma das coisas que eu mais amo nos nossos momentos é a paz de poder ser completamente eu com você. Com você eu posso falar de tudo, brincar, rir das nossas besteiras, ser amoroso sem vergonha e sem medo. A gente pode falar dos nossos sonhos em conjunto e planejar o nosso futuro de coração aberto, sem trava, sem receio.",
        "Quando a gente conversa sobre o que ainda quer viver — sobre futuro, filhos, a família que sonhamos construir — tudo parece fazer sentido. Eu quero realizar os seus sonhos ao seu lado. Quero comemorar o meu aniversário, o seu aniversário, o nosso aniversário, o dos nossos filhos e cada nova data que a vida ainda vai nos dar de presente.",
      ],
    },
  ] as LetterSection[],

  /** Bloco final antes da passagem bíblica */
  secaoFinal: {
    numeral: "IV",
    title: "O que as palavras não alcançam",
    paragraphs: [
      "Eu amo estar com você, mas acima de tudo eu amo você, Perla. Há muito tempo eu não sentia algo assim — e, sinceramente, mesmo agora é diferente de tudo o que eu já vivi. Não é algo que dê para colocar inteiro em palavras, porque é grande demais e verdadeiro demais. Mas existe uma passagem que traduz muito bem o que eu vejo em nós e o que eu quero viver com você:",
    ],
  },

  /** Passagem bíblica em destaque especial */
  passagemBiblica: {
    referencia: "1 Coríntios 13:4–7",
    texto:
      "“O amor é paciente, o amor é bondoso. Não inveja, não se vangloria, não se orgulha. Não maltrata, não procura seus interesses, não se ira facilmente, não guarda rancor. O amor não se alegra com a injustiça, mas se alegra com a verdade. Tudo sofre, tudo crê, tudo espera, tudo suporta.”",
  },

  /** Citação em destaque */
  destaque:
    "“A gente já tem intensidade, carinho e verdade de sobra. Eu escolho estar aqui com você, cuidar de você e construir a nossa história, todos os dias.”",

  /** Parágrafo de encerramento */
  encerramento:
    "Obrigado por aquela quarta à noite, por aquele sábado, por ontem e por cada segundo ao seu lado. Entrar em 2027 com você na minha vida — e no meu primeiro pensamento da virada — é o melhor começo que eu poderia pedir.",

  /** Pós-escrito */
  ps: "P.S.: Feliz 2027, Perla. Guarde esse abraço e esse beijo que ficaram para depois da virada — assim que eu te ver, eu cobro os dois com juros.",

  /** Mensagem ao clicar no botão de brinde */
  mensagemBrinde:
    "Um brinde ao dia 18, ao dia 21, à surpresa de ontem, ao brilho dos seus olhos, ao seu sorriso e a toda uma vida de aniversários e sonhos ao seu lado.",
};
