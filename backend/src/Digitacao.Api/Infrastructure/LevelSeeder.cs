using System.Text.Json;
using Digitacao.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace Digitacao.Api.Infrastructure;

public static class LevelSeeder
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    public static IReadOnlyList<StoryOptionDto> GetAdvancedStories() =>
    [
        new(
            "dona-helena",
            "O Primeiro Clique de Dona Helena",
            "Inclusão Digital",
            "Como perder o medo do teclado aproximou uma avó do neto distante.",
            "Dona Helena olhava para o computador da sala com certo receio, achando que aquela máquina era complicada demais. Em uma tarde chuvosa, ela decidiu sentar, apoiou os dedos nas teclas guias e começou a praticar devagar. Uma semana depois, escreveu e enviou seu primeiro correio eletrônico para o neto que estudava em outra cidade. Quando a resposta chegou com uma foto da família, ela sorriu orgulhosa da própria conquista.",
            210
        ),
        new(
            "mouse-madeira",
            "O Mouse de Madeira e a Origem do @",
            "Curiosidades da Informática",
            "A história real do primeiro mouse feito à mão e do símbolo dos e-mails.",
            "Pouca gente imagina que o primeiro mouse da história foi construído em uma pequena caixa de madeira com duas rodinhas de metal na década de sessenta. Seu criador queria facilitar a vida das pessoas ao apontar objetos na tela. Poucos anos depois, o símbolo @ foi escolhido para separar o nome do usuário e o nome do computador nas mensagens, transformando a comunicação mundial em algo simples, rápido e acessível.",
            220
        ),
        new(
            "detetive-carlos",
            "Seu Carlos e a Regra de Ouro na Rede",
            "Segurança na Internet",
            "Uma lição prática sobre calma e atenção contra mensagens falsas.",
            "Certa manhã, Seu Carlos recebeu uma mensagem urgente pedindo que digitasse sua senha bancária em uma página desconhecida. Antes de clicar no desespero, ele respirou fundo e lembrou da aula de informática: bancos e órgãos sérios nunca pedem senhas por mensagem. Com calma, fechou a janela suspeita, ligou para o gerente pelo número oficial e descobriu que sua atenção havia evitado um golpe comum na internet.",
            220
        ),
        new(
            "viagem-arquivo",
            "A Viagem Invisível de uma Mensagem",
            "Como a Internet Funciona",
            "O caminho que suas palavras percorrem pelo mundo ao apertar Enter.",
            "Sempre que você digita uma frase carinhosa e aperta a tecla Enter, o computador divide essa mensagem em pequenos pacotes numerados. Esses pedacinhos viajam na velocidade da luz por cabos que cruzam cidades inteiras e até o fundo dos oceanos. Ao chegar ao destino, o computador da outra pessoa junta cada pacote na ordem exata em menos de um segundo, fazendo parecer mágica o encontro entre duas telas distantes.",
            215
        ),
        new(
            "historia-qwerty",
            "Das Máquinas Antigas ao Teclado Atual",
            "História do Teclado",
            "Por que as letras do teclado não seguem a ordem alfabética.",
            "Antigamente, as máquinas de escrever usavam pequenas hastes de metal que batiam em uma fita com tinta para marcar o papel. Se duas letras vizinhas fossem apertadas rápido demais, os braços mecânicos acabavam enroscando. Por isso, as teclas foram distribuídas no formato que usamos até hoje, permitindo digitar com ritmo fluido. Dominar essa posição com as duas mãos é herdar mais de um século de história da escrita.",
            225
        ),
        new(
            "lorem-longo",
            "Clássico Tipográfico Completo (Lorem Ipsum)",
            "Treino Clássico",
            "O tradicional texto em latim usado há séculos em testes de impressão e digitação.",
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
            220
        )
    ];

    public static IReadOnlyList<Level> BuildInitialLevels()
    {
        var stories = GetAdvancedStories();
        return
        [
            new Level
            {
                Id = 1,
                OrderIndex = 1,
                ModuleName = "Módulo 1 · Postura e Base",
                Title = "Posição Inicial das Mãos",
                Subtitle = "Aprendendo a apoiar os 8 dedos na fileira central (ASDF e JKLÇ)",
                PostureInstruction = "Sente-se confortavelmente. Apoie a mão esquerda sobre A, S, D, F e a mão direita sobre J, K, L, Ç. Sinta o pequeno relevo nas teclas F e J com os dedos indicadores e deixe os polegares descansando na Barra de Espaço.",
                VoiceNarrationText = "Bem-vindo à primeira aula! Apoie os dedos da mão esquerda nas teclas A, S, D, F, e os da mão direita nas teclas J, K, L, Cê-cedilha. Sinta o tracinho em alto relevo nas teclas F e J com seus indicadores. Vamos começar devagar!",
                TargetText = "asdf jklç fdsa çlkj asdf jklç fdsa çlkj",
                TimeLimitSeconds = 65,
                Difficulty = "Iniciante",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "a", "s", "d", "f", "j", "k", "l", "ç" }, JsonOpts)
            },
            new Level
            {
                Id = 2,
                OrderIndex = 2,
                ModuleName = "Módulo 1 · Postura e Base",
                Title = "Alcançando o Centro (G e H)",
                Subtitle = "Esticando levemente os indicadores para o meio do teclado",
                PostureInstruction = "Mantenha os dedos na base! Para digitar G, mova apenas o indicador esquerdo um pouco para o lado e volte para o F. Para digitar H, mova o indicador direito e volte logo para o J.",
                VoiceNarrationText = "Nesta lição vamos usar os dedos indicadores para alcançar as letras G e H no centro do teclado. Toque a letra e volte imediatamente o indicador para a tecla F ou J.",
                TargetText = "asdfg hjklç gfdsa çlkjh fg hj fgh jhg asdfg hjklç",
                TimeLimitSeconds = 70,
                Difficulty = "Iniciante",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "f", "g", "h", "j" }, JsonOpts)
            },
            new Level
            {
                Id = 3,
                OrderIndex = 3,
                ModuleName = "Módulo 1 · Postura e Base",
                Title = "Primeiras Palavras na Base",
                Subtitle = "Formando palavras reais sem tirar as mãos do lugar",
                PostureInstruction = "Agora você já consegue formar palavras inteiras usando apenas a fileira do meio! Use o polegar direito ou esquerdo para apertar a Barra de Espaço entre cada palavra.",
                VoiceNarrationText = "Parabéns por chegar até aqui! Agora vamos digitar nossas primeiras palavras completas usando apenas a fileira central e o polegar na barra de espaço.",
                TargetText = "fala sala dada fada calda galho haja laçadas salada",
                TimeLimitSeconds = 75,
                Difficulty = "Iniciante",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "a", "s", "d", "f", "g", "h", "j", "k", "l", "ç", "Espaço" }, JsonOpts)
            },
            new Level
            {
                Id = 4,
                OrderIndex = 4,
                ModuleName = "Módulo 2 · Explorando o Teclado",
                Title = "Subindo para a Fileira Superior",
                Subtitle = "Conhecendo Q, W, E, R, T e Y, U, I, O, P",
                PostureInstruction = "Sem levantar os pulsos da mesa, suba apenas o dedo indicado na tela para tocar a fileira de cima (QWERTYUIOP) e traga o dedo de volta para sua casa na fileira central.",
                VoiceNarrationText = "Vamos subir um degrau! Mantenha os pulsos relaxados e estique apenas o dedo colorido na tela para alcançar as vogais e consoantes da fileira de cima.",
                TargetText = "querer tudo poder hoje ideia ouro porta tela digite aqui",
                TimeLimitSeconds = 85,
                Difficulty = "Básico",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "q", "w", "e", "r", "t", "y", "u", "i", "o", "p" }, JsonOpts)
            },
            new Level
            {
                Id = 5,
                OrderIndex = 5,
                ModuleName = "Módulo 2 · Explorando o Teclado",
                Title = "Descendo para a Fileira Inferior",
                Subtitle = "Dominando Z, X, C, V, B, N, M e palavras do computador",
                PostureInstruction = "Dobre suavemente o dedo correspondente para baixo para alcançar as teclas Z, X, C, V, B, N e M. Observe o desenho das mãos ao lado para não cruzar os dedos.",
                VoiceNarrationText = "Agora vamos conhecer a fileira de baixo do teclado e digitar palavras muito usadas no mundo da informática, como computador, teclado, mouse e internet.",
                TargetText = "vida novo mundo computador teclado mouse janela cabo rede",
                TimeLimitSeconds = 90,
                Difficulty = "Básico",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "z", "x", "c", "v", "b", "n", "m" }, JsonOpts)
            },
            new Level
            {
                Id = 6,
                OrderIndex = 6,
                ModuleName = "Módulo 3 · Independência Digital",
                Title = "Teclas Invisíveis: Apagar, Enter e @",
                Subtitle = "Aprendendo Backspace (⌫), pular linha (↵) e digitar e-mail",
                PostureInstruction = "Quatro teclas são essenciais no dia a dia: Espaço separa palavras; Backspace (⌫) apaga quando aparecer indicado; Enter (↵) muda de linha; e Shift + 2 escreve o símbolo @ dos e-mails.",
                VoiceNarrationText = "Lição especial de informática! Aqui você vai praticar como apagar com a tecla Backspace, como mudar de linha com a tecla Enter e como fazer o símbolo arroba segurando Shift e apertando o número dois.",
                TargetText = "erro⌫certo\naluno@escola.com.br\ncontato@digital.org",
                TimeLimitSeconds = 95,
                Difficulty = "Intermediário",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "Backspace", "Enter", "@", "." }, JsonOpts)
            },
            new Level
            {
                Id = 7,
                OrderIndex = 7,
                ModuleName = "Módulo 3 · Independência Digital",
                Title = "Letras Maiúsculas e Segurança Digital",
                Subtitle = "Usando a tecla Shift da mão oposta e pontuação de frases",
                PostureInstruction = "Nunca use o Caps Lock para uma única letra maiúscula! Segure a tecla Shift com o mindinho de uma mão enquanto a outra mão aperta a letra desejada.",
                VoiceNarrationText = "Para fazer letras maiúsculas com elegância, segure a tecla Shift com uma mão e aperte a letra com a outra mão. Aproveite as frases com dicas importantes de segurança no computador.",
                TargetText = "Bom dia. O mouse aponta na tela. Nunca envie sua senha por mensagem.",
                TimeLimitSeconds = 105,
                Difficulty = "Intermediário",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "Shift", ".", "," }, JsonOpts)
            },
            new Level
            {
                Id = 8,
                OrderIndex = 8,
                ModuleName = "Módulo 4 · Português Fluente (ABNT2)",
                Title = "Acentuação Passo a Passo",
                Subtitle = "Dominando acento agudo (´), til (~) e circunflexo (^)",
                PostureInstruction = "No teclado brasileiro, o acento é digitado ANTES da vogal! Toque uma vez no acento com o mindinho direito (nada aparece na hora), solte e depois digite a vogal.",
                VoiceNarrationText = "Hora de aprender os acentos do português! O segredo é simples: primeiro toque no acento e solte. Ele fica esperando. Em seguida, aperte a vogal e a letra já aparece acentuada!",
                TargetText = "A digitação rápida vem com prática, paciência e atenção à posição das mãos.",
                TimeLimitSeconds = 115,
                Difficulty = "Avançado",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "´", "~", "^", "`", "ç" }, JsonOpts)
            },
            new Level
            {
                Id = 9,
                OrderIndex = 9,
                ModuleName = "Módulo 4 · Português Fluente (ABNT2)",
                Title = "Teste Avançado: Historinhas da Informática",
                Subtitle = "Vários textos compridos e histórias educativas sobre o mundo dos computadores",
                PostureInstruction = "Escolha uma das historinhas compridas abaixo (ou sorteie uma nova!), mantenha o olhar na tela e busque concluir sem nenhum erro antes do tempo acabar para ganhar as 5 estrelas e o nível Excelente!",
                VoiceNarrationText = "Chegamos ao teste avançado de textos longos! Escolha qualquer uma das historinhas sobre informática logo abaixo, respire fundo, mantenha o olhar na tela e confie no ritmo dos seus dedos.",
                TargetText = stories[0].Text,
                AlternateLoremIpsumText = stories[5].Text,
                StoryOptionsJson = JsonSerializer.Serialize(stories, JsonOpts),
                TimeLimitSeconds = stories[0].TimeLimitSeconds,
                Difficulty = "Avançado",
                FocusKeysJson = JsonSerializer.Serialize(new[] { "Historinhas Longas", "Informática", "Lorem Ipsum" }, JsonOpts)
            }
        ];
    }

    public static async Task SeedAsync(AppDbContext db, CancellationToken ct = default)
    {
        await db.Database.EnsureCreatedAsync(ct);

        var seedLevels = BuildInitialLevels();
        var existing = await db.Levels.ToDictionaryAsync(l => l.Id, ct);

        foreach (var seed in seedLevels)
        {
            if (existing.TryGetValue(seed.Id, out var current))
            {
                current.OrderIndex = seed.OrderIndex;
                current.ModuleName = seed.ModuleName;
                current.Title = seed.Title;
                current.Subtitle = seed.Subtitle;
                current.PostureInstruction = seed.PostureInstruction;
                current.VoiceNarrationText = seed.VoiceNarrationText;
                current.TargetText = seed.TargetText;
                current.AlternateLoremIpsumText = seed.AlternateLoremIpsumText;
                current.StoryOptionsJson = seed.StoryOptionsJson;
                current.FocusKeysJson = seed.FocusKeysJson;
                current.TimeLimitSeconds = seed.TimeLimitSeconds;
                current.Difficulty = seed.Difficulty;
            }
            else
            {
                db.Levels.Add(seed);
            }
        }

        await db.SaveChangesAsync(ct);
    }
}
