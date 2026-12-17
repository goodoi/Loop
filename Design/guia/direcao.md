# Loop · Tema Enseada

Software de lembretes para Windows. O ponto de partida é uma conversa com um cliente. O vendedor quer marcar a próxima ação e voltar ao orçamento.

A referência principal é a tartaruga lateral branca sobre a cápsula de petróleo. A curva do casco reaparece na cápsula, na trilha das horas e na curva do barco. A ilha é o único objeto do aplicativo sobre a área de trabalho.

## Composição

```
   ──────────────────╰──────────╯──────────────────
                              ↓
          ╭────────────────────────────────────╮
          │ tartaruga Loop      histórico  ⚙  ⌃│
          │ Hoje às 10:00   Atrasado há 2 h ‹ ›│
          │                                    │
          │ Enviar orçamento revisado          │
          │ ↗ Eu prometi                       │
          │                                    │
          │ Concluir     Adiar                 │
          │                                    │
          │ + Novo lembrete   Mais 2 lembretes │
          ╰────────────────────────────────────╯
```

A ilha fica no centro da borda superior. Em repouso, apenas uma aba de 104 × 7 px acompanha o contorno da borda. A barra de demonstração fica fora do produto.

A agenda destaca a pendência de prazo mais antigo entre todas as datas. Um atraso de ontem aparece antes de um compromisso de hoje. Rolar ou usar “Mais lembretes” revela a lista restante, agrupada por dia. A seta para cima da lista retorna ao destaque. As setas da data permitem consultar um dia. Clicar na data ou em “Ver todos os dias” sai do filtro.

## Elementos e voz

O casco usa petróleo #0E191A, a tipografia usa espuma #F5FAF9, a linha de apoio usa névoa #A7B7B7. A seta de saída usa água #88E7CB e a de chegada usa céu #9BCBFF. O coral #FFAB94 assinala erros e prazos vencidos. O texto “Atrasado há 2 h” informa a duração mesmo sem distinguir a cor. A versão clara usa tintas escuras para leitura, com #AB382B para o atraso.

Source Serif 4 aparece apenas em “Hoje” e nos títulos dos lembretes. O título em destaque usa 36 px e peso 600, com 31 ou 28 px em telas menores. “Hoje” usa 18 px no cabeçalho da agenda. Figtree compõe o restante da interface, incluindo horários, botões e rótulos. As duas fontes variáveis são locais. O nome Loop preserva o desenho arredondado em vetor.

Na lista, o assunto tem 17 px. Os horários usam 15 px, algarismos tabulares e a cor de apoio. Os rótulos de responsabilidade usam 14 px.

Um traço fino separa a agenda de “Novo lembrete”, uma ação de texto com o sinal de mais. À direita de cada lembrete, o contorno do casco retoma as placas do símbolo original. O botão preserva uma área de 44 × 44 px e troca as placas por uma marca de seleção ao receber foco ou o ponteiro.

| Estado | O que recebe atenção | Resposta ao gesto |
| --- | --- | --- |
| Recolhida | Aba discreta na borda superior | Aproximar o mouse, tocar ou ativar pelo teclado retoma a tela anterior |
| Aviso na aba | Três ondas sob a borda | Abrir a ilha mostra o lembrete. Fechar, adiar ou concluir dispensa o aviso |
| Agenda | Próxima ação, hora e sentido da promessa | Clique no título para editar. Concluir ou adiar recalcula o próximo destaque |
| Cobrar retorno | Rascunho para quem aguarda resposta | Revisar e copiar para a conversa |
| Captura | Trecho selecionado e horário | Selecionar o sentido e salvar |
| Aviso | Assunto e prazo | Adiar ou concluir |
| Histórico | Ações concluídas | Reabrir pelo ícone de retorno |
| Vazio | Tartaruga e espaço livre | Oferecer criação |
| Aparência | Amostra clara e escura | Troca imediata e reversível |

A voz segue a conversa de quem envia um orçamento. “Eu prometi” identifica uma ação minha. “Aguardo retorno” identifica uma resposta que outra pessoa combinou. Verbos curtos nos botões e instrução objetiva abaixo de campos inválidos.

Após 80 ms sobre a aba, a ilha se expande a partir do topo. A área sensível é contínua até o painel. A ilha começa a se recolher assim que o mouse sai, inclusive depois de uma alteração ou com um campo em foco. Reabrir a aba retoma o rascunho. Em telas de toque, um toque fora da ilha a recolhe. O sino reage uma vez ao aviso. O modo de movimento reduzido elimina deslocamentos.

## Ondas de aviso

O contorno de 104 × 7 px permanece imóvel em repouso. Quando chega um aviso, três curvas de petróleo, azul e água ocupam até 12,5 px de altura. As pontas da aba permanecem fixas. A área de interação não muda.

O sinal aparece com uma transição de opacidade de 150 ms. As curvas deslizam em ciclos lineares de 4,8 s, 7,2 s e 5,76 s. A camada central corre no sentido contrário. Ao abrir o painel, o movimento cessa. Com movimento reduzido no sistema ou na ilha, o contorno ondulado fica estático.

## Referências do projeto

- `waves.jpg` orientou o contorno inferior. `waves (2).jpg` e `waves (3).jpg` inspiraram as transparências e as curvas em planos sobrepostos.

- A imagem do anexo orientou o símbolo, o sorriso, as nadadeiras, as placas do casco e a cápsula. Os desenhos `download.jpg` e `images (2).jpg` reforçaram a silhueta.
- `camera-detected-v2.png` e `weather-v2.png` orientaram hora, contraste, filete, expansão e raio.
- `1722381267313.jpg`, `images.jpg` e `images (1).jpg` orientaram posição e presença discreta no topo do Windows.
- `77870f16-b873-4e96-933b-861eea708225.png` mostrou como o mesmo contorno pode receber ações rápidas e um aviso.

A paisagem da prévia é opcional. A área externa à ilha fica transparente no uso do tema no aplicativo.
