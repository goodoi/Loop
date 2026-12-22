# Loop

**Close every loop.** O Loop é uma ilha de lembretes para Windows. Acompanhe o que você prometeu e os retornos que ainda espera. A versão 0.1.0 usa Electron e SQLite e é gratuita durante os testes.

## Abrir no Windows

Abra `dist/Loop-win32-x64/Loop.exe`. Se recebeu o ZIP, extraia a pasta inteira antes de abrir o executável. Mantenha os outros arquivos da pasta ao lado dele.

1. Passe o mouse no centro da borda superior do monitor principal. A ilha abre e mostra o próximo lembrete, com os atrasados primeiro.
2. Selecione um texto em outro programa e pressione **Ctrl + Shift + L**. O Loop tenta obter a seleção pela API de acessibilidade do Windows. Se o programa não expuser o texto, digite ou cole no campo. O limite é de 280 caracteres.
3. Escolha **Eu prometi** ou **Aguardo retorno**, defina o prazo e pressione **Ctrl + Enter** para salvar.
4. Quando a aba ondular, passe o mouse para ler o aviso. Você pode concluir ou adiar por dez minutos. A Maré indica as pendências de hoje, até metade da ilha.
5. Para encerrar, clique com o botão direito na tartaruga da bandeja do Windows e escolha **Sair do Loop**.

O Loop grava os lembretes, o histórico, os avisos dispensados e o tema em `lembretes.sqlite` na pasta de dados do aplicativo, normalmente `%APPDATA%\Loop`. Os dados ficam no computador. A captura não substitui a área de transferência. Os avisos dependem do aplicativo aberto. Ao iniciar ou voltar da suspensão, ele verifica os prazos vencidos. A versão atual não usa IA.

## Desenvolvimento

Use Windows x64, Node.js 24 LTS e npm. O preparo usa o compilador C# do .NET Framework 4.x do Windows para gerar o leitor de seleção. Na raiz do projeto, rode os comandos abaixo.

```powershell
npm ci
npm start
```

| Comando | Função |
| --- | --- |
| `npm test` | Testa o banco local e a validação dos dados. |
| `npm run test:desktop` | Executa a ilha com um perfil temporário. Feche outra instância do Loop para liberar o atalho. |
| `npm run pack:win` | Gera a distribuição portátil em `dist/Loop-win32-x64/`. |
| `npm run zip:win` | Empacota o Loop e cria `dist/Loop-Windows-x64.zip` com a pasta completa. |
| `node tests/desktop.cjs dist/Loop-win32-x64/Loop.exe` | Testa a versão empacotada. |

## Organização

| Caminho | Conteúdo |
| --- | --- |
| [src/main.cjs](src/main.cjs) | Janela transparente, bandeja, atalho e integração com o Windows. |
| [src/preload.cjs](src/preload.cjs) | Comunicação entre a interface isolada e o processo principal. |
| [src/store.cjs](src/store.cjs) | Validação e gravação transacional em SQLite. |
| [src/renderer](src/renderer) | Interface, agenda, alertas e navegação. |
| [native](native) | Leitura da seleção no Windows. |
| [Design/tema](Design/tema) | Fonte compartilhada dos componentes visuais, tipografia, marca e Maré. Edite aqui e reinicie o app para atualizar a cópia gerada. |
| [Design](Design) | [Protótipo com exemplos](Design/index.html), [guia visual](Design/guia.html), referências e [arquivos anteriores](Design/arquivos). |
| [scripts](scripts) e [tests](tests) | Preparo, execução, empacotamento e testes. |
| `build/`, `dist/`, `src/renderer/tema/` e `node_modules/` | Saídas geradas e dependências locais, ignoradas pelo Git. |
