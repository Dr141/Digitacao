import type { LevelDefinition, StarEvaluation, StoryOption, WeakKeyStat } from '../types/typing';

export const ADVANCED_INFORMATICS_STORIES: StoryOption[] = [
  {
    id: 'dona-helena',
    title: 'O Primeiro Clique de Dona Helena',
    category: 'Inclusão Digital',
    summary: 'Como perder o medo do teclado aproximou uma avó do neto distante.',
    timeLimitSeconds: 210,
    text: 'Dona Helena olhava para o computador da sala com certo receio, achando que aquela máquina era complicada demais. Em uma tarde chuvosa, ela decidiu sentar, apoiou os dedos nas teclas guias e começou a praticar devagar. Uma semana depois, escreveu e enviou seu primeiro correio eletrônico para o neto que estudava em outra cidade. Quando a resposta chegou com uma foto da família, ela sorriu orgulhosa da própria conquista.',
  },
  {
    id: 'mouse-madeira',
    title: 'O Mouse de Madeira e a Origem do @',
    category: 'Curiosidades da Informática',
    summary: 'A história real do primeiro mouse feito à mão e do símbolo dos e-mails.',
    timeLimitSeconds: 220,
    text: 'Pouca gente imagina que o primeiro mouse da história foi construído em uma pequena caixa de madeira com duas rodinhas de metal na década de sessenta. Seu criador queria facilitar a vida das pessoas ao apontar objetos na tela. Poucos anos depois, o símbolo @ foi escolhido para separar o nome do usuário e o nome do computador nas mensagens, transformando a comunicação mundial em algo simples, rápido e acessível.',
  },
  {
    id: 'detetive-carlos',
    title: 'Seu Carlos e a Regra de Ouro na Rede',
    category: 'Segurança na Internet',
    summary: 'Uma lição prática sobre calma e atenção contra mensagens falsas.',
    timeLimitSeconds: 220,
    text: 'Certa manhã, Seu Carlos recebeu uma mensagem urgente pedindo que digitasse sua senha bancária em uma página desconhecida. Antes de clicar no desespero, ele respirou fundo e lembrou da aula de informática: bancos e órgãos sérios nunca pedem senhas por mensagem. Com calma, fechou a janela suspeita, ligou para o gerente pelo número oficial e descobriu que sua atenção havia evitado um golpe comum na internet.',
  },
  {
    id: 'viagem-arquivo',
    title: 'A Viagem Invisível de uma Mensagem',
    category: 'Como a Internet Funciona',
    summary: 'O caminho que suas palavras percorrem pelo mundo ao apertar Enter.',
    timeLimitSeconds: 215,
    text: 'Sempre que você digita uma frase carinhosa e aperta a tecla Enter, o computador divide essa mensagem em pequenos pacotes numerados. Esses pedacinhos viajam na velocidade da luz por cabos que cruzam cidades inteiras e até o fundo dos oceanos. Ao chegar ao destino, o computador da outra pessoa junta cada pacote na ordem exata em menos de um segundo, fazendo parecer mágica o encontro entre duas telas distantes.',
  },
  {
    id: 'historia-qwerty',
    title: 'Das Máquinas Antigas ao Teclado Atual',
    category: 'História do Teclado',
    summary: 'Por que as letras do teclado não seguem a ordem alfabética.',
    timeLimitSeconds: 225,
    text: 'Antigamente, as máquinas de escrever usavam pequenas hastes de metal que batiam em uma fita com tinta para marcar o papel. Se duas letras vizinhas fossem apertadas rápido demais, os braços mecânicos acabavam enroscando. Por isso, as teclas foram distribuídas no formato que usamos até hoje, permitindo digitar com ritmo fluido. Dominar essa posição com as duas mãos é herdar mais de um século de história da escrita.',
  },
  {
    id: 'lorem-longo',
    title: 'Clássico Tipográfico Completo (Lorem Ipsum)',
    category: 'Treino Clássico',
    summary: 'O tradicional texto em latim usado há séculos em testes de impressão e digitação.',
    timeLimitSeconds: 220,
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  },
];

export const INITIAL_LEVELS: LevelDefinition[] = [
  {
    id: 1,
    orderIndex: 1,
    moduleName: 'Módulo 1 · Postura e Base',
    title: 'Posição Inicial das Mãos',
    subtitle: 'Aprendendo a apoiar os 8 dedos na fileira central (ASDF e JKLÇ)',
    postureInstruction:
      'Sente-se confortavelmente. Apoie a mão esquerda sobre A, S, D, F e a mão direita sobre J, K, L, Ç. Sinta o pequeno relevo nas teclas F e J com os dedos indicadores e deixe os polegares descansando na Barra de Espaço.',
    voiceNarrationText:
      'Bem-vindo à primeira aula! Apoie os dedos da mão esquerda nas teclas A, S, D, F, e os da mão direita nas teclas J, K, L, Cê-cedilha. Sinta o tracinho em alto relevo nas teclas F e J com seus indicadores. Vamos começar devagar!',
    targetText: 'asdf jklç fdsa çlkj asdf jklç fdsa çlkj',
    timeLimitSeconds: 65,
    difficulty: 'Iniciante',
    focusKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ç'],
  },
  {
    id: 2,
    orderIndex: 2,
    moduleName: 'Módulo 1 · Postura e Base',
    title: 'Alcançando o Centro (G e H)',
    subtitle: 'Esticando levemente os indicadores para o meio do teclado',
    postureInstruction:
      'Mantenha os dedos na base! Para digitar G, mova apenas o indicador esquerdo um pouco para o lado e volte para o F. Para digitar H, mova o indicador direito e volte logo para o J.',
    voiceNarrationText:
      'Nesta lição vamos usar os dedos indicadores para alcançar as letras G e H no centro do teclado. Toque a letra e volte imediatamente o indicador para a tecla F ou J.',
    targetText: 'asdfg hjklç gfdsa çlkjh fg hj fgh jhg asdfg hjklç',
    timeLimitSeconds: 70,
    difficulty: 'Iniciante',
    focusKeys: ['f', 'g', 'h', 'j'],
  },
  {
    id: 3,
    orderIndex: 3,
    moduleName: 'Módulo 1 · Postura e Base',
    title: 'Primeiras Palavras na Base',
    subtitle: 'Formando palavras reais sem tirar as mãos do lugar',
    postureInstruction:
      'Agora você já consegue formar palavras inteiras usando apenas a fileira do meio! Use o polegar direito ou esquerdo para apertar a Barra de Espaço entre cada palavra.',
    voiceNarrationText:
      'Parabéns por chegar até aqui! Agora vamos digitar nossas primeiras palavras completas usando apenas a fileira central e o polegar na barra de espaço.',
    targetText: 'fala sala dada fada calda galho haja laçadas salada',
    timeLimitSeconds: 75,
    difficulty: 'Iniciante',
    focusKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ç', 'Espaço'],
  },
  {
    id: 4,
    orderIndex: 4,
    moduleName: 'Módulo 2 · Explorando o Teclado',
    title: 'Subindo para a Fileira Superior',
    subtitle: 'Conhecendo Q, W, E, R, T e Y, U, I, O, P',
    postureInstruction:
      'Sem levantar os pulsos da mesa, suba apenas o dedo indicado na tela para tocar a fileira de cima (QWERTYUIOP) e traga o dedo de volta para sua casa na fileira central.',
    voiceNarrationText:
      'Vamos subir um degrau! Mantenha os pulsos relaxados e estique apenas o dedo colorido na tela para alcançar as vogais e consoantes da fileira de cima.',
    targetText: 'querer tudo poder hoje ideia ouro porta tela digite aqui',
    timeLimitSeconds: 85,
    difficulty: 'Básico',
    focusKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  },
  {
    id: 5,
    orderIndex: 5,
    moduleName: 'Módulo 2 · Explorando o Teclado',
    title: 'Descendo para a Fileira Inferior',
    subtitle: 'Dominando Z, X, C, V, B, N, M e palavras do computador',
    postureInstruction:
      'Dobre suavemente o dedo correspondente para baixo para alcançar as teclas Z, X, C, V, B, N e M. Observe o desenho das mãos ao lado para não cruzar os dedos.',
    voiceNarrationText:
      'Agora vamos conhecer a fileira de baixo do teclado e digitar palavras muito usadas no mundo da informática, como computador, teclado, mouse e internet.',
    targetText: 'vida novo mundo computador teclado mouse janela cabo rede',
    timeLimitSeconds: 90,
    difficulty: 'Básico',
    focusKeys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  },
  {
    id: 6,
    orderIndex: 6,
    moduleName: 'Módulo 3 · Independência Digital',
    title: 'Teclas Invisíveis: Apagar, Enter e @',
    subtitle: 'Aprendendo Backspace (⌫), pular linha (↵) e digitar e-mail',
    postureInstruction:
      'Quatro teclas são essenciais no dia a dia: Espaço separa palavras; Backspace (⌫) apaga quando aparecer indicado; Enter (↵) muda de linha; e Shift + 2 escreve o símbolo @ dos e-mails.',
    voiceNarrationText:
      'Lição especial de informática! Aqui você vai praticar como apagar com a tecla Backspace, como mudar de linha com a tecla Enter e como fazer o símbolo arroba segurando Shift e apertando o número dois.',
    targetText: 'erro⌫certo\naluno@escola.com.br\ncontato@digital.org',
    timeLimitSeconds: 95,
    difficulty: 'Intermediário',
    focusKeys: ['Backspace', 'Enter', '@', '.'],
  },
  {
    id: 7,
    orderIndex: 7,
    moduleName: 'Módulo 3 · Independência Digital',
    title: 'Letras Maiúsculas e Segurança Digital',
    subtitle: 'Usando a tecla Shift da mão oposta e pontuação de frases',
    postureInstruction:
      'Nunca use o Caps Lock para uma única letra maiúscula! Segure a tecla Shift com o mindinho de uma mão enquanto a outra mão aperta a letra desejada.',
    voiceNarrationText:
      'Para fazer letras maiúsculas com elegância, segure a tecla Shift com uma mão e aperte a letra com a outra mão. Aproveite as frases com dicas importantes de segurança no computador.',
    targetText: 'Bom dia. O mouse aponta na tela. Nunca envie sua senha por mensagem.',
    timeLimitSeconds: 105,
    difficulty: 'Intermediário',
    focusKeys: ['Shift', '.', ','],
  },
  {
    id: 8,
    orderIndex: 8,
    moduleName: 'Módulo 4 · Português Fluente (ABNT2)',
    title: 'Acentuação Passo a Passo',
    subtitle: 'Dominando acento agudo (´), til (~) e circunflexo (^)',
    postureInstruction:
      'No teclado brasileiro, o acento é digitado ANTES da vogal! Toque uma vez no acento com o mindinho direito (nada aparece na hora), solte e depois digite a vogal.',
    voiceNarrationText:
      'Hora de aprender os acentos do português! O segredo é simples: primeiro toque no acento e solte. Ele fica esperando. Em seguida, aperte a vogal e a letra já aparece acentuada!',
    targetText: 'A digitação rápida vem com prática, paciência e atenção à posição das mãos.',
    timeLimitSeconds: 115,
    difficulty: 'Avançado',
    focusKeys: ['´', '~', '^', '`', 'ç'],
  },
  {
    id: 9,
    orderIndex: 9,
    moduleName: 'Módulo 4 · Português Fluente (ABNT2)',
    title: 'Teste Avançado: Historinhas da Informática',
    subtitle: 'Vários textos compridos e histórias educativas sobre o mundo dos computadores',
    postureInstruction:
      'Escolha uma das historinhas compridas abaixo (ou sorteie uma nova!), mantenha o olhar na tela e busque concluir sem nenhum erro antes do tempo acabar para ganhar as 5 estrelas e o nível Excelente!',
    voiceNarrationText:
      'Chegamos ao teste avançado de textos longos! Escolha qualquer uma das historinhas sobre informática logo abaixo, respire fundo, mantenha o olhar na tela e confie no ritmo dos seus dedos.',
    targetText: ADVANCED_INFORMATICS_STORIES[0].text,
    alternateLoremIpsumText: ADVANCED_INFORMATICS_STORIES[5].text,
    storyOptions: ADVANCED_INFORMATICS_STORIES,
    timeLimitSeconds: ADVANCED_INFORMATICS_STORIES[0].timeLimitSeconds,
    difficulty: 'Avançado',
    focusKeys: ['Historinhas Longas', 'Informática', 'Lorem Ipsum'],
  },
];

export function evaluateAttempt(
  totalChars: number,
  errors: number,
  elapsedSeconds: number,
  timeLimitSeconds: number
): StarEvaluation {
  const safeElapsed = Math.max(1, elapsedSeconds);
  const totalKeystrokes = Math.max(totalChars, totalChars + errors);
  const accuracy = Math.round((totalChars / Math.max(1, totalKeystrokes)) * 1000) / 10;
  const wpm = Math.round(totalChars / 5 / (safeElapsed / 60));
  const inTime = elapsedSeconds <= timeLimitSeconds;

  if (errors === 0 && inTime) {
    return {
      stars: 5,
      rating: 'Excelente!',
      accuracy: 100,
      wpm,
      inTime: true,
      elapsedSeconds,
      timeLimitSeconds,
      errors,
      correctKeystrokes: totalChars,
      encouragement: 'Perfeito! Você concluiu tudo sem errar nenhuma tecla e dentro do tempo!',
    };
  }

  if ((inTime && accuracy >= 96) || (errors === 0 && elapsedSeconds <= timeLimitSeconds * 1.2)) {
    return {
      stars: 4,
      rating: 'Muito Bom!',
      accuracy,
      wpm,
      inTime,
      elapsedSeconds,
      timeLimitSeconds,
      errors,
      correctKeystrokes: totalChars,
      encouragement:
        errors === 0
          ? 'Você não errou nada! Só faltou um pouquinho mais de ritmo para ganhar a 5ª estrela.'
          : 'Ótima precisão e dentro do tempo! Conclua sem erros para conquistar 5 estrelas (Excelente).',
    };
  }

  if ((inTime && accuracy >= 90) || accuracy >= 95) {
    return {
      stars: 3,
      rating: 'Bom!',
      accuracy,
      wpm,
      inTime,
      elapsedSeconds,
      timeLimitSeconds,
      errors,
      correctKeystrokes: totalChars,
      encouragement: 'Bom progresso! Seus dedos já estão encontrando o caminho certo no teclado.',
    };
  }

  if (accuracy >= 80) {
    return {
      stars: 2,
      rating: 'Em Evolução',
      accuracy,
      wpm,
      inTime,
      elapsedSeconds,
      timeLimitSeconds,
      errors,
      correctKeystrokes: totalChars,
      encouragement: 'Você chegou até o fim! Experimente o Modo Sem Pressão ou o treino de 30s para ganhar confiança.',
    };
  }

  return {
    stars: 1,
    rating: 'Continue Praticando',
    accuracy,
    wpm,
    inTime,
    elapsedSeconds,
    timeLimitSeconds,
    errors,
    correctKeystrokes: totalChars,
    encouragement: 'Todo começo é assim! Vá bem devagar olhando o dedo destacado no desenho das mãos.',
  };
}

export function generatePersonalizedWeakKeysDrill(weakKeys: WeakKeyStat[]): {
  title: string;
  targetText: string;
  focusKeys: string[];
  timeLimitSeconds: number;
} {
  const validKeys = weakKeys
    .map((w) => w.key.trim())
    .filter((k) => k.length === 1 && k !== '\n' && k !== '⌫')
    .slice(0, 3);

  const chosen = validKeys.length > 0 ? validKeys : ['f', 'j', 'ç'];
  const anchors = ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ç'];
  const blocks: string[] = [];

  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < chosen.length; i++) {
      const k = chosen[i];
      const anchorA = anchors[(i * 2 + round) % anchors.length];
      const anchorB = anchors[(i * 2 + round + 3) % anchors.length];
      blocks.push(`${anchorA}${k}${anchorB}${k}`);
    }
  }

  return {
    title: `Treino Focado de 30s (${chosen.map((k) => k.toUpperCase()).join(', ')})`,
    targetText: blocks.join(' '),
    focusKeys: chosen,
    timeLimitSeconds: 30,
  };
}
