# Loop · Protótipo de design Enseada

**Em avaliação.** Até a aprovação explícita “100% aprovado”, todo o trabalho de design e os testes do Loop ficam em `Loop/Design`. A implementação do aplicativo final é uma etapa separada.

Tema visual de uma ilha de lembretes para Windows. Abra [index.html](index.html) no navegador para experimentar a ilha ou [guia.html](guia.html) para ver a marca, copiar cores e comparar estados. Se estiver com o ZIP, extraia a pasta inteira antes de abrir os arquivos. As fontes, imagens e bibliotecas visuais são locais.

![Identidade e exemplos da ilha](guia/Enseada.png)

## Como experimentar

O Loop começa [recolhido](previa/recolhida.png). Leve o mouse até o centro da borda superior da página, onde fica a aba escura. A [agenda](previa/aberta.png) abre sem clique. No teclado, use `Tab` até “Abrir Loop” e pressione `Enter` ou espaço. Em telas de toque, toque na aba.

O painel se recolhe assim que o mouse sai da ilha, mesmo após um clique, uma alteração ou durante a edição. Passe o mouse na aba para retomar o rascunho. A barra inferior serve para testar os estados da prévia.

1. Em **Agenda**, clique em um compromisso para editá-lo. As setas junto à data mudam o dia. Clique na data para voltar a hoje.
2. **Captura** simula um trecho selecionado. Para começar em branco, use **Novo lembrete**. Escolha entre **Eu prometi** e **Aguardo retorno**, ajuste a data e a hora e salve.
3. Passe o mouse sobre uma linha ou use `Tab` para ver as [ações rápidas](previa/acoes.png). Em telas estreitas ou sem mouse, elas ficam visíveis. **Adiar** acrescenta dez minutos ao prazo. Se já venceu, a contagem começa no horário atual.
4. Para itens em **Aguardo retorno**, **Cobrar** abre um [rascunho editável](previa/cobrar.png). Revise e use **Copiar texto** para colar na conversa.
5. Clique em **Aviso** na barra inferior para simular a chegada de um lembrete. A aba recolhida ganha três ondas discretas. Passe o mouse sobre elas para ler o aviso. Se você apenas afastar o cursor, o sinal volta. Fechar, adiar ou concluir dispensa o aviso atual.
6. Clique no casco à direita do lembrete para concluir. O casco exibe uma marca de seleção quando recebe o foco do teclado ou o ponteiro do mouse. Use **Desfazer** para reverter a última alteração ou o histórico para reabrir itens concluídos.
7. A engrenagem alterna a ilha entre os modos claro e escuro e reduz o movimento. A lua e o sol na barra de demonstração trocam apenas a paisagem. A paleta abre o guia.
8. Clique na paisagem ou na seta para cima para recolher a ilha. Passe o mouse pela aba para retomar a tela em que estava, inclusive com o rascunho em edição.

**Atalhos na página** — `Esc` volta ou recolhe a ilha. `Ctrl + Shift + L` abre a captura se o navegador entregar o atalho à página. `Ctrl + Enter` salva o formulário.

**Avisos por horário** — Com a página aberta, os lembretes que chegam ao prazo entram na fila de avisos. Se a ilha estiver aberta, o sinal aparece ao recolher. O texto em edição volta depois que você dispensa o aviso. Em **Reduzir movimento**, as ondas ficam paradas. Para ver o sinal ativo, abra [a prévia das ondas](index.html?estado=ondas).

**Limites da demonstração** — A prévia usa o relógio do computador e atualiza os atrasos a cada minuto. As capturas e o guia ilustram o meio-dia. Os exemplos são fictícios e as alterações ficam só na página aberta. Recarregar restaura os exemplos. O rascunho de cobrança usa uma frase pronta com o assunto do lembrete. A prévia não envia mensagens nem usa IA. A integração com Tauri, a captura de outros aplicativos, as notificações do Windows e o armazenamento permanente ficam fora deste pacote.

## Arquivos do tema

| Caminho | Uso |
| --- | --- |
| [tema/tokens.css](tema/tokens.css) | Cores de cada modo, tipografia, medidas e duração das transições |
| [tema/ilha.css](tema/ilha.css) | Estilos de todos os estados da ilha |
| [tema/ilha.js](tema/ilha.js) | Componentes visuais compartilhados pela prévia e pela prancha |
| [tema/marca](tema/marca) | Símbolo e assinatura em SVG, cápsula, PNG de 512 px e ICO com nove tamanhos |
| [tema/arte](tema/arte) | Paisagens originais em PNG e cópias WebP para a prévia |
| [guia/direcao.md](guia/direcao.md) | Referências, decisões de design, voz e componentes |
| [guia/arte.md](guia/arte.md) | Prompts das duas ilustrações |
| [guia/validacao.md](guia/validacao.md) | Verificações, exceções do validador de sites e limites da prévia |
| [previa](previa) | Controles da demonstração, exemplos de estado e capturas |

## Reutilização

Preserve a pasta `tema` junto à raiz do HTML. Carregue `tokens.css` antes de `ilha.css` e `icones.js` antes de `ilha.js`. Use `data-loop="escuro"` ou `data-loop="claro"` na raiz ou na ilha. A camada de prévia, com a paisagem e os controles inferiores, é independente. Para exibir a ilha sobre a área de trabalho, o hospedeiro pode manter o fundo externo transparente.

```html
<link rel="stylesheet" href="tema/tokens.css">
<link rel="stylesheet" href="tema/ilha.css">
<div class="island" data-state="compacta" data-loop="escuro" id="ilha"></div>
<script src="tema/icones.js"></script>
<script src="tema/ilha.js"></script>
<script>
  document.getElementById("ilha").innerHTML = Loop.compact();
</script>
```

Este exemplo renderiza a aba isolada. Para usar a expansão, veja a estrutura `.loop-edge` em [index.html](index.html) e os eventos em [previa/demo.js](previa/demo.js). A aba e o painel ficam no mesmo contêiner. Com `data-closed`, só a aba recebe o ponteiro e o painel fica inativo com `inert`. A área de aproximação ocupa 144 × 26 px e aumenta para 144 × 44 px em telas de toque.

Na ilha, use a [assinatura compacta](tema/marca/loop-mini.svg) ou a [tartaruga simplificada](tema/marca/tartaruga-mini.svg). Para o ícone do aplicativo, use o [SVG pequeno](tema/marca/icone-pequeno.svg) ou o [ICO](tema/marca/loop.ico). A [marca detalhada](tema/marca/loop.svg) e sua [versão branca](tema/marca/loop-branco.svg) ficam para aplicações grandes. Preserve as proporções e deixe ao redor do logotipo pelo menos metade da altura da tartaruga.

A prévia carrega localmente [Newsreader](tema/fontes/OFL-Newsreader.txt) em “Hoje” e [Source Serif 4](tema/fontes/OFL-SourceSerif4.txt) no restante da interface. As duas fontes variáveis incluem as respectivas licenças SIL OFL 1.1. O nome Loop mantém seu desenho vetorial. Os ícones de interface [Phosphor Regular](tema/MIT-Phosphor.txt) acompanham a licença MIT.
