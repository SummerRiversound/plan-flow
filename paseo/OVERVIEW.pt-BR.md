# Plan Flow

O Plan Flow mantém um quadro de plano ao vivo para cada agente. O quadro mostra para que serve o trabalho, as etapas do caminho com os pontos de verificação abaixo delas, a etapa em que o agente está e as etapas que só você pode confirmar. Você pode alternar entre muitos agentes e ainda ver em que ponto cada um está.

## O que você vê

- **O painel do plano.** Abra pela pílula do Plan Flow acima do campo de mensagem de um agente enquanto o plano dele tiver trabalho pela frente, e a qualquer momento pelo Explorer ou por "Abrir o Plan Flow" no Command Center. Até o primeiro plano, o painel explica quando um aparece. Cada etapa é um cartão ligado ao próximo por uma linha; etapas que andam ao mesmo tempo ficam lado a lado. A etapa em que o agente está fica aberta, as concluídas se recolhem e uma barra de progresso conta as etapas concluídas.
- **Etapas para conferir.** Uma etapa que espera por você (uma escolha, algo para testar em um dispositivo, uma aprovação) é marcada para conferir e contada no topo do painel.
- **Uma contagem na linha do espaço de trabalho.** Um espaço de trabalho cujo agente tem um plano não concluído mostra quantas etapas já foram concluídas, como `3/8`.

## Como funciona

1. Quando o turno de um agente termina, o plugin lê esse turno na linha do tempo do agente: seu pedido, cada chamada de ferramenta em uma linha e a resposta do agente.
2. Um modelo pequeno (Claude Haiku) atualiza o quadro a partir disso: começa um plano para um trabalho de várias etapas, marca as etapas concluídas e acompanha o trabalho quando ele muda de direção.
3. Um modelo maior (Claude Sonnet) refaz o plano a partir de um registro curto da sessão inteira quando o modelo pequeno deixou o quadro sem mudanças depois de trabalho, ou quando o agente fica três minutos parado após um turno de trabalho. Ele corrige estados, acrescenta trabalho feito que não aparecia e diz o que falta.

Uma pergunta, uma conversa ou um trabalho de uma etapa só deixam o quadro como está.

## Configuração

- O Claude Code precisa estar instalado e com login na máquina que roda o daemon do Paseo, como o comando `claude`. Toda chamada de modelo passa por ele, seja qual for o provedor que o próprio agente usa.
- Paseo 0.17.5 ou posterior. Testado no macOS.
- Não há configurações.

## Dados e custos

- Depois de cada turno, o plugin envia o texto desse turno à Anthropic pelo Claude Code, com a conta Claude do agente (a conta que um plugin de contas definiu para esse agente ou, se não houver, a conta com login no Claude Code na máquina do daemon): seu pedido, a resposta do agente, os comandos e arquivos que ele usou e o começo do que algumas ferramentas devolveram. Uma chamada para refazer o plano envia da mesma forma um registro curto da sessão inteira.
- Essas chamadas rodam sem ferramentas, sem suas configurações do Claude Code, skills ou servidores MCP e sem sessão salva.
- Elas são cobradas dessa conta Claude e contam para os limites de uso dela. Uma chamada do modelo pequeno custa uma fração de centavo. As chamadas do modelo maior param para um agente quando chegam a US$ 2.
- Os quadros ficam salvos na máquina do daemon, em `plugin-data/plan-flow/` dentro da pasta do Paseo do daemon (`~/.paseo` por padrão).

## Limitações

- Sem o comando `claude` na máquina do daemon, nenhum plano é desenhado.
- Quando uma chamada de modelo não dá resposta, por exemplo porque a conta atingiu um limite de uso, o painel diz o que deu errado e o que fazer, como instalar o Claude Code ou esperar o limite ser renovado, mostra abaixo o motivo que o Claude Code deu e mantém o último plano até uma chamada responder. Depois de três chamadas seguidas com falha em uma conta, as chamadas dela pausam por 15 minutos.
- Agentes em segundo plano não recebem plano.
- Uma chamada para refazer o plano lê as 2.000 entradas mais recentes da linha do tempo de uma sessão, então os turnos mais antigos de uma sessão muito longa não são lidos.
- O plano segue o idioma em que você escreve.
