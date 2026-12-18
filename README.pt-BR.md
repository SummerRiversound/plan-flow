# Plan Flow

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [Español](README.es.md) | **Português** | [Deutsch](README.de.md) | [Français](README.fr.md)

Um mod do [Claude Code](https://claude.com/claude-code) que mostra o plano do trabalho que o Claude está fazendo, dentro do próprio Claude Code. Um modelo pequeno do próprio mod observa a sessão de lado e organiza o trabalho em etapas, tarefas e pontos de verificação, e você vê tudo andar: uma árvore ao vivo acima do prompt enquanto ele trabalha, e um fluxograma em uma gaveta lateral quando você quer ver o quadro completo.

![A árvore do plano acima do prompt: etapas, as tarefas sob elas e a etapa em andamento com o que ela faz](docs/images/en/band.png)

## Início rápido

No prompt de uma sessão do Claude Code:

```text
/plugin marketplace add https://github.com/SummerRiversound/plan-flow.git
/plugin install plan-flow@plan-flow
```

Depois peça ao Claude qualquer tarefa que leve mais do que alguns passos. Em poucos segundos um plano aparece acima do prompt e acompanha o trabalho conforme ele avança. Digite `/flow` para abrir o fluxograma.

## Plugin do Paseo

Desde a 0.3.0, o Plan Flow também é um plugin do [Paseo](https://paseo.sh). Ele mantém um quadro de plano ao vivo para cada agente, então você pode alternar entre muitos agentes e ainda ver em que ponto cada um está: um painel do plano que você abre pela pílula do Plan Flow acima do campo de mensagem de um agente enquanto o plano dele tiver trabalho pela frente, ou a qualquer momento pelo Explorer ou por "Abrir o Plan Flow" no Command Center, e uma contagem de etapas concluídas na linha do espaço de trabalho.

![O painel do Plan Flow no Explorer do Paseo, ao lado do chat do agente, com a pílula acima do campo de mensagem e a contagem na linha do espaço de trabalho](paseo/assets/desk.png)

Para instalar, abra a lista de plugins do Paseo e busque "Plan Flow". Ele precisa do Paseo 0.17.5 ou posterior e do comando `claude` com login na máquina que roda o daemon do Paseo. [A visão geral do plugin](paseo/OVERVIEW.pt-BR.md) diz o que ele envia e quanto custa.

## O que você vê

- **A árvore acima do prompt.** O título do plano, uma linha clara sobre para que serve o trabalho e uma barra de progresso; depois, as etapas com suas tarefas. A etapa em andamento fica em negrito e mostra uma frase sobre o que faz e por quê. Quando o Claude espera por você (uma pergunta, uma permissão, ou um turno que terminou com trabalho pendente e sem agentes, workflows ou shells em segundo plano ainda rodando; enquanto rodam, a linha diz isso em texto normal), um `● Aguardando sua resposta` azul-violeta aparece sob a barra de progresso e a etapa em andamento ganha a mesma cor. Etapas concluídas se recolhem em uma linha, e a árvore se limita a 10 linhas em volta da etapa atual, então nunca empurra sua conversa para fora. Pressione o título (`▴`) para reduzi-la ao título, àquela linha e à barra de progresso, e de novo (`▾`) para abri-la. `Fluxograma ▸` à direita abre a gaveta. Quando o plano termina, a árvore se recolhe ao título, àquela linha e à barra de progresso cheia e fica até o próximo plano começar; pressione o título para abri-la.
- **O fluxograma na gaveta.** `/flow` abre a gaveta ao lado da conversa. Cada etapa é uma caixa; etapas que andam ao mesmo tempo ficam lado a lado e se juntam de novo embaixo. As caixas se abrem um nível por vez, e a gaveta acompanha a etapa em andamento até você rolar. Em uma gaveta estreita, ou com `Ver como lista`, o mesmo plano aparece como uma lista recuada. No app de desktop e no editor, a árvore e a gaveta usam a fonte do próprio app: cada etapa é um cartão arredondado ligado por linhas, a barra de progresso é uma barra de verdade, a gaveta rola sozinha e a etapa em que o Claude está recebe o foco.
- **Links para o que cada etapa produziu.** Uma etapa pode trazer seu pull request, issue, commit, artefato ou arquivo, mostrados na gaveta com nomes curtos que abrem com um clique.
- **Etapas que só você pode confirmar.** Algumas etapas precisam de você: testar algo em um celular, fazer login, tomar uma decisão. Elas esperam sua conferência sem segurar o progresso e ficam listadas juntas sob a barra de progresso. Pressione uma na gaveta para marcá-la como `Conferido`, ou pressione `Discutir` para começar uma mensagem sobre ela no prompt.
- **Uma nota de fechamento.** Quando todas as etapas estão concluídas, a gaveta termina com o objetivo do plano e como ele foi alcançado.

![O fluxograma na gaveta: caixas de etapa, dois ramos andando lado a lado e links sob as etapas que os produziram](docs/images/en/drawer.png)

## Como o plano acompanha sua sessão

O quadro acompanha o trabalho da sessão inteira, não cada mensagem:

- Mais trabalho na mesma tarefa entra no plano atual, sob a etapa que ele continua; uma etapa nova só é criada para uma parte nova do trabalho.
- Um desvio (digamos, uma correção rápida de bug no meio do caminho) coloca o plano atual em espera, e ele volta quando o desvio termina. Os planos em espera ficam no fim da gaveta; pressione um para ver suas etapas.
- Recomeçar do zero cancela o plano atual.
- Uma etapa que precisa ser refeita é reaberta e marcada com `↺` até ser concluída.
- O trabalho que o Claude continua sem perguntar é uma etapa, incluindo a revisão, o merge ou o release que vêm depois do pedido. O trabalho depois do plano que espera seu sinal verde ou outra pessoa (digamos, um merge que você decide, ou comentários de revisão que ainda vão chegar) fica pendurado, claro e pontilhado, depois da última etapa, no máximo dois. Ele não conta para o progresso, vira uma etapa quando começa e continua lá depois que o plano termina.
- Uma tarefa nova depois de um plano concluído começa um plano novo. O concluído continua listado no topo da gaveta e citado em uma linha acima do prompt, então um olhar mostra tudo o que a sessão fez; quando o trabalho volta a ele, ele volta a ser o plano atual.

O planejador do mod decide qual desses casos se aplica a partir das suas mensagens, das chamadas que o Claude faz e do que o Claude diz. Depois de uma resposta que veio após trabalho suficiente, uma cópia da conversa pede ao Claude que desenhe o plano: o objetivo como o resultado final que você busca, as etapas como todo o caminho até lá, e onde cada etapa está agora. A conversa de trabalho nunca vê o quadro: nada é acrescentado ao que ela lê, então o mod não muda a forma como ela trabalha.

## Opções

Defina na tela de instalação, ou depois em `/config`.

| Opção | Padrão | O que faz |
| --- | --- | --- |
| `language` | `auto` | O idioma da árvore, da gaveta e dos avisos: `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `pt-BR`, `de` ou `fr`. `auto` segue a configuração de idioma do próprio Claude Code, depois o locale do sistema, depois o inglês. |
| `autoShow` | ligado | Mostra a árvore assim que um plano começa. Desligado, ela só aparece depois que você digita `/flow`. |
| `enabled` | ligado | Roda o plan-flow em cada sessão nova. Desligado, uma sessão começa sem quadro e sem chamadas de modelo até você digitar `/flow on`. |
| `design` | ligado | Depois de uma resposta que veio após trabalho e deixou o quadro sem mudanças, o Claude refaz o plano em um fork da conversa e diz quais etapas estão concluídas. Desligado, só o Haiku cuida do quadro, o que custa menos e acompanha o trabalho com menos precisão. |

`/flow off` desliga o plan-flow só na sessão atual: a árvore e a gaveta somem e nenhum modelo é chamado. `/flow on` liga de novo e atualiza o que aconteceu nesse meio-tempo. A escolha sobrevive a `/reload-plugins`. `/flow status` diz se ele está ligado aqui e quantos tokens as chamadas recentes usaram.

## Experimente sem uma tarefa

`/flow demo` percorre quadros de exemplo: um plano com ramos em paralelo, um plano longo, etapas acrescentadas e reabertas, um desvio, etapas bloqueadas e puladas, um plano concluído. `/flow demo next` avança e `/flow demo stop` encerra. Seu próprio quadro não é mexido.

## O que ele lê e guarda

O mod não grava arquivos e funciona só pelos hooks do próprio Claude Code. Ele não acrescenta nenhuma ferramenta, nem nada ao que o Claude lê.

- **Guarda** o quadro das suas 100 sessões mais recentes no armazenamento que o Claude Code dá a este mod, para que uma sessão retomada encontre seu plano de novo. Um quadro contém os títulos das etapas, os detalhes, as notas e os links que o Claude escreveu. Ao lado dele, para as 20 sessões mais recentes, ficam as últimas 50 chamadas de modelo do mod naquela sessão (quando, qual chamada, quanto tempo levou, como terminou, quantos tokens usou), para que um quadro que parou de mudar possa ser explicado.
- **Pede a um modelo pequeno (Haiku, pensando com pouco esforço) que cuide do quadro**: quando você envia uma mensagem, a cada 6 chamadas que mudam algo, uma vez por minuto enquanto o Claude só lê, quando o Claude diz algo entre suas chamadas, quando o Claude responde, e quando você pressiona `↻` no cabeçalho da gaveta, o que lhe passa de novo o que aconteceu recentemente para conferir com o quadro; enquanto o Claude trabalha, as consultas ficam pelo menos 20 segundos separadas. Uma consulta que falha é tentada de novo uma vez 15 segundos depois. Ele envia o quadro, sua mensagem, uma linha por chamada de ferramenta, incluindo as de um subagente (para que a chamada diz servir, o arquivo que ela toca ou o padrão que busca, marcada quando falhou; nunca conteúdo de arquivos ou saída de comandos), uma linha por aviso que o Claude recebe (uma tarefa em segundo plano terminando), o começo do que o Claude diz entre suas chamadas e o começo da resposta do Claude. Essas chamadas passam pelo próprio acesso a modelos do Claude Code, fora do custo total da sessão, e usam alguns milhares de tokens cada, a maioria em cache.
- **Pede a uma cópia da conversa que desenhe o plano**: só quando o quadro ficou para trás: depois de uma resposta que veio após trabalho, quando o modelo pequeno olhou e não mudou nada, e na resposta seguinte quando um plano volta depois de um desvio. Uma cópia que não respondeu é chamada de novo na próxima resposta após trabalho. Uma resposta sem nenhuma chamada de ferramenta por trás, como a explicação de uma pergunta, não pede nada. A cópia é a própria conversa da sessão com o quadro e uma pergunta depois dela, rodando sem ferramentas; a resposta dela refaz o quadro, define quais etapas estão concluídas e não vai para nenhum outro lugar. Ela roda ao lado das consultas do modelo pequeno, sem nunca segurá-las; o mod para de esperar por ela depois de dois minutos e descarta uma resposta que chegue depois que o plano foi trocado. Ela lê a conversa do cache da sessão, então cada uma custa mais ou menos o mesmo que uma requisição do próprio Claude.
- **Observa as chamadas de ferramentas** para mostrar o que o Claude está fazendo (por exemplo `Executando Edit`) e para as linhas acima. Ele nunca muda nem recusa uma chamada.
- **Lê** a configuração `language` do Claude Code e as variáveis de ambiente `LC_ALL`, `LC_MESSAGES` e `LANG`, só quando `language` é `auto`.
- **Procura uma versão mais nova**: lista a pasta em que sua cópia instalada está e, uma vez por dia, lê `.claude-plugin/plugin.json` deste repositório em raw.githubusercontent.com. Quando há uma cópia mais nova instalada ou lançada, a linha de título da faixa avisa. Definir `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` pula a leitura pela rede.
- **Preenche seu prompt** só quando você pressiona `Discutir` em uma etapa; nada é enviado até você enviar.

## Requisitos

Claude Code 2.1.318 ou posterior, com mods (plugins de hooks de função). Os mods estão em acesso antecipado e a API deles pode mudar entre versões. A árvore e a gaveta são desenhadas para o terminal; o app de desktop e as extensões de editor recebem as mesmas visualizações.

## Atualizar e desinstalar

```sh
claude plugin marketplace update plan-flow
claude plugin update plan-flow@plan-flow
claude plugin uninstall plan-flow@plan-flow
```

Uma atualização vale depois de reiniciar. Veja o [registro de mudanças](CHANGELOG.md) para o que cada versão mudou.

## Desenvolvimento

```sh
claude plugin validate .
claude plugin test .
claude --plugin-dir .
```

`tsconfig.json` estende `.claude-plugin/types/tsconfig.json`, que o Claude Code grava na primeira vez que carrega o mod desta pasta, então rode `claude --plugin-dir .` uma vez antes de checar os tipos com `tsc -p .`. A aparência está descrita em [DESIGN.md](DESIGN.md), e os releases seguem [RELEASING.md](RELEASING.md).

Para ver como o quadro serviu em uma sessão real, `bun scripts/review.ts` lista as sessões com um quadro salvo, e `bun scripts/review.ts <session>` faz o Opus pontuar o último quadro que a pessoa viu, segundo o critério que o usuário definiu ao usá-lo e as decisões em `.claude/CLAUDE.md`. Acrescente `--replay` para rodar de novo o planejador lateral sobre a transcrição da sessão, incluindo as chamadas dos subagentes, e pontuar esse quadro também, o que mostra o que uma mudança nas regras do planejador faz com a mesma sessão. A página também lista as chamadas de modelo registradas da sessão. A página e as pontuações ficam em `.scratch/review/`; os modelos são chamados por `claude -p` com o seu próprio login. `bun scripts/review-all.ts` pontua todas as sessões salvas, cinco de cada vez, e reúne as pontuações em `.scratch/review/index.html`; `--limit N` pega só as N mais recentes e `--replay` é repassado.

## Apoio

Se o Plan Flow ajuda você, você pode [me pagar um café](https://ko-fi.com/riversound). Obrigado!

## Licença

[MIT](LICENSE)
