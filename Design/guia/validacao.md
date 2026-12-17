# Verificação do tema Enseada

## Maré e cabeçalho da agenda

- No Chrome, os três exemplos de hoje, um vencido e dois a vencer, abriram em 30%. Criar pendências de ontem ou amanhã e consultar outro dia mantiveram o nível. Cinco e seis itens de hoje marcaram 50%.
- Testei concluir pela agenda, pela lista e pelo aviso, desfazer, reabrir, mudar o prazo e simular a virada do dia. Sem pendências de hoje, o nível chegou a 0%.
- Conferi as duas curvas na abertura, a transição de 30% para 20%, a reversão ao desfazer e o repouso ao final. Testei o teclado e a preferência de movimento reduzido do sistema, inclusive quando ativada durante a animação. A agenda foi verificada em larguras de 320, 375, 390, 460, 510, 768 e 1440 px.

## Lembrete em destaque

- O Chrome carregou a agenda com um único lembrete visível e os demais abaixo da primeira tela. A revisão de 80 combinações cobriu dez telas e estados em 320, 375, 390, 510, 511, 768, 1024 e 1440 px.
- Com relógio controlado, o teste incluiu lembretes de ontem, hoje e amanhã, conclusão em sequência, adiamento, desfazer, título de 280 caracteres e agenda vazia.
- Foram verificados a rolagem curta com a roda do mouse, o atalho para a lista e a volta ao destaque por teclado, além do toque emulado para abrir a lista, retornar e concluir.

## Revisão anterior de Newsreader, Source Serif 4 e controles da agenda

- O Chrome carregou as fontes locais ao abrir o HTML diretamente. Os estilos calculados confirmaram Newsreader 600 em “Hoje”, Source Serif 4 600 nos títulos dos lembretes e Source Serif 4 400 na data, nos horários, nos rótulos e em “Novo lembrete”.
- A revisão cobriu oito estados e páginas em 320, 375, 390, 510, 511, 768, 1024 e 1440 px. As 64 combinações passaram nas verificações de largura, posicionamento dos botões e sobreposição das ações rápidas.
- Foram testados o casco para concluir, o botão Desfazer, a troca de dia e a abertura do formulário pelo novo botão. Em janelas estreitas, o formulário permanece aberto se a troca de tela deixar o cursor logo abaixo dele.

## Ondas de aviso

- Na prévia do navegador integrado, o sinal foi conferido sobre os fundos de dia e de noite. A aproximação do mouse revelou o lembrete. Adiar fez a aba retornar ao repouso. Com movimento reduzido, as ondas ficaram paradas.
- Em DOM com relógio simulado, foram verificados a chegada do prazo, o retorno do sinal após dez minutos de adiamento, a conclusão, a dispensa, o estado sem pendências e a retomada de rascunhos de lembrete e cobrança.
- As camadas SVG usam deslocamento horizontal por CSS e a troca de estado usa opacidade. A animação não mede o layout a cada quadro. A fluidez em dispositivos físicos de diferentes capacidades não foi medida.

## Aba superior e expansão por aproximação

- No Chrome, a aba apareceu centralizada na primeira linha da página, com 7 px de altura visível, em janelas de 1440 × 900, 1365 × 768, 1024 × 600, 820 × 480, 680 × 620, 390 × 844 e 320 × 480 px. O painel recolhido deixou a página livre para cliques abaixo da aba.
- O teste cobriu abertura sem clique, percurso até a lista, saída e retorno rápidos, clique externo, Enter, Tab, Esc e modo de movimento reduzido. O teste de toque usou emulação de 390 × 844 px.
- A revisão do recolhimento passou por 12 ciclos de saída e reabertura em DOM simulado. O painel se recolheu na saída do mouse após cliques, edição, criação, conclusão, adiamento, navegação e troca de aparência. Os rascunhos de edição e cobrança foram preservados. Soltar o dedo na ilha manteve o painel aberto.
- O relógio, a marca, o sino e o contador da antiga cápsula foram retirados da aba. A agenda continua atualizando os atrasos.

## Revisão anterior da ilha e das ações rápidas

- O Chrome passou por 81 combinações de tela e largura. A prévia foi conferida em 320, 375, 390, 480, 510, 511, 681, 768, 820, 1024 e 1440 px. O guia foi conferido em 320, 390, 820 e 1440 px. Não houve rolagem horizontal na ilha, botões cortados ou sobreposição das ações com o título, o rótulo ou o atraso.
- Os estilos calculados no computador confirmaram 16 px para a data, 14 px para a responsabilidade e 15 px para as horas, todos em peso 500. A coluna de horários usa `tabular-nums`.
- Foram testados mouse, Tab, Enter, Esc, criação de um lembrete com 280 caracteres, edição, validação, conclusão, reabertura, aparência e recolhimento por clique externo. Reabrir a cápsula restaurou os dados em edição e o texto da cobrança. A cópia foi verificada com uma área de transferência simulada.
- Um relógio de teste atravessou o vencimento e a meia-noite. Foram conferidos o primeiro minuto de atraso, a atualização da cápsula, a troca de dia, o adiamento de lembretes vencidos e futuros e o retorno ao dia original ao desfazer.

## Verificações da versão anterior

- O teste de layout encontrou zero problemas nas larguras de 1440, 1024, 820, 768 e 390 px. As capturas foram revisadas visualmente. Também foi conferida a prancha em 1440 e 390 px.
- O teste de interações cobriu criação, validação de campo vazio, edição, seleção de responsável, datas, conclusão, reabertura, desfazer, adiamento, troca de aparência e teclado. Um teste no Chrome percorreu os estados e incluiu uma entrada de 280 caracteres em 320 e 1440 px.
- A verificação de texto terminou com zero falhas e zero avisos. As combinações principais de texto sobre fundo passaram de 4,5 para 1 nos dois modos, com mínimo calculado de 5,76 para 1.
- O teste de desempenho no Chrome local em 1440 e 390 px confirmou o carregamento da Inter e registrou zero falhas de carregamento. A transferência inicial ficou em cerca de 318 KiB. O único aviso da última medição foi o papel de parede de 1672 px em uma janela de 390 px. Ele ocupa a altura inteira da tela com recorte lateral e pesa cerca de 249 KiB.

## Critérios de página comercial dispensados

Na primeira versão do tema, o verificador editorial retornou `GATE: PASS` com as três exceções abaixo. A revisão tipográfica teve testes próprios de layout, interação e carregamento.

1. O título “Hoje” identifica o dia em foco na agenda. O verificador espera um título de venda que nomeie a categoria.
2. A apresentação usa uma tela. A expansão da ilha e o sino são acionados pela interação, sem a seção promocional animada que o verificador sugere.
3. O conteúdo inclui um atalho de teclado, a ilha e a barra da prévia. Essa estrutura dispensa o bloco de texto comercial previsto para a abertura de um site.

Os dois avisos adicionais do verificador geral foram o título de uma palavra e o link de salto em português. O primeiro Tab oferece “Pular para os controles da prévia”, que aponta para a barra inferior.

Os prazos dos exemplos são ilustrativos e os atrasos acompanham o relógio local. Os testes cobrem a interface em navegador. Não houve instalação no Windows, envio de mensagens ou teste de integração nativa.
