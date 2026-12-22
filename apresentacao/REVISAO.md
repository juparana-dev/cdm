# Prévia executiva do CDM

Execute `node servir.mjs` nesta pasta e abra [o palco](http://127.0.0.1:4178/cdm/apresentacao/). No pacote Windows, execute `Iniciar.cmd`. O mesmo servidor entrega os arquivos locais com a rede externa indisponível. A demonstração do CDM real depende da conexão e da sessão de Pedro.

| Atalho | Ação |
| --- | --- |
| →, ↓, Page Down | Avançar |
| ←, ↑, Page Up | Voltar |
| F | Tela cheia |
| B | Tela preta |
| P ou Espaço | Pausar ou retomar |
| Shift+S | Abrir o modo apresentador |
| Shift+Home | Reiniciar |

Use a janela do palco no projetor e o painel no monitor de Pedro. Em tela única, alterne as janelas pelo sistema operacional. O palco recebe as teclas do passador quando está em foco. A interface emula os mapeamentos de seta e Page Up/Down do Workshop.

## Design e fontes

O fundo marfim, as margens e a assinatura Juparanã vêm do Workshop. Na primeira cena, o sinal amarelo acompanha o pedido e a geometria do BrandLoader atual, extraída do carregamento inicial do CDM, usa um ciclo de 1,6 s do anel e pulso independente do núcleo. A timeline controla avanço, pausa e reversão, e a marca fica parada durante a fala. Na segunda, o traço verde termina no SAP e o vínculo pontilhado representa apenas o uso do dado mestre pelo faturamento. As explicações ficam no roteiro e nas notas. SAP aparece em tipografia neutra conforme a [política de marca](https://www.sap.com/about/legal/trademark.html).

O fluxo foi conferido no repositório funcional em `9503d6ac3c673816d03cae3f3cb5ef10cee686bb`, especialmente nos documentos de produto e escopo, aprovação e correções e consulta de materiais. O briefing condensa a ordem em quatro momentos. A fala explicita a revisão entre aprovação e envio, e as duas cenas preservam a divisão entre cadastro oficial e consulta simplificada.

## Tipografia

A prévia privada usa Magistral da pasta indicada por Pedro. Para ativá-la localmente, defina a variável `CDM_FONT_DIR` com o caminho da pasta de fontes antes de iniciar. A variável é opcional. A branch e o pacote usam Montserrat e Manrope do Workshop, com as licenças SIL OFL incluídas. A distribuição da Magistral no Pages depende da licença web aplicável. [Licenciamento Magistral](https://www.paratype.com/fonts/pt/magistral).

## Engenharia e revisão

O Workshop de TI forneceu a base para o dimensionamento do palco, mapeamento do passador, diretor com timeline pausada e comunicação com o painel. A implementação usa a [licença padrão do GSAP](https://gsap.com/standard-license/). O bundle está em `assets/show.js`. A página estática usa caminhos relativos e pode ser servida pelo Pages a partir da raiz do repositório com o subcaminho `/cdm/apresentacao/`. A configuração efetiva precisa ser confirmada no GitHub antes de publicar. Na investigação, o endereço retornou 404 e a API de Pages também retornou 404 com a conta disponível.

Com a prévia rodando, instale as dependências com `npm ci` e execute `npm run build`, `npm test` e `npm run evidence`. Para os testes e a captura, instale o Chromium do Playwright com `npx playwright install chromium` se ele ainda não estiver disponível. Execute os testes estáticos da raiz com `node --test tests/*.test.mjs`.

Skills aplicadas: presentations (composição e notas), investigate-first (inspeção das três referências) choreograph (timing e reversão), ui-taste (hierarquia e referência visual) e Impeccable (redução de texto e elementos). Claude Sonnet em esforço médio fez uma revisão independente da narrativa usando um resumo sem dados internos. A representação do SAP e o texto final foram ajustados de acordo com as fontes.

| Task | Modelo e esforço | Escalada e gatilho |
| --- | --- | --- |
| Investigação e escopo | GPT-6.2 Sol / medium | Astra / medium se houver contradição funcional material após leitura de código e documentação |
| Revisão de narrativa | Claude Sonnet / medium | Sol / xhigh se a copy continuar sugerindo que faturamento faz parte do fluxo |
| Implementação e verificação | GPT-6.2 Sol / medium | Sol / xhigh se a regressão persistir após reprodução e investigação local |
