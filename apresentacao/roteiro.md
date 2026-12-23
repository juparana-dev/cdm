# Roteiro executivo do CDM

## Conceito e Finalidade

### Abertura

Antes de demonstrar a ferramenta, quero contextualizar rapidamente o que é o CDM, qual é sua finalidade e até onde vai sua responsabilidade.

### Apresentação do CDM

O CDM, Central de Dados Mestres, foi desenvolvido para simplificar e organizar o processo de cadastro no SAP. Atualmente, nosso foco está no cadastro de materiais.

### Construção do fluxo

A proposta é que a área de negócio consiga solicitar um material sem precisar dominar toda a complexidade do cadastro no SAP.

Essa solicitação passa por um processo de validação e aprovação, até estar preparada para integração com o SAP.

### Conexão com o SAP

O SAP continua sendo nosso sistema oficial. O CDM funciona como um facilitador desse processo, trazendo padronização, controle e rastreabilidade desde a solicitação até o cadastro.

## Escopo e evolução

### Escopo atual

Atualmente, o CDM está direcionado ao cadastro de materiais, dentro do domínio de MM. A ferramenta contempla desde a solicitação até a integração com o SAP, incluindo o acompanhamento e a consulta simplificada dos materiais.

### Limites

É importante destacar que a atuação do CDM está restrita à governança dos dados mestres. Ele não substitui o SAP e não se propõe a executar processos transacionais, incluindo o faturamento.

### Roadmap

Temos uma perspectiva de evolução dentro desse mesmo propósito, com a ampliação dos modelos de materiais, o aprimoramento das validações e, futuramente, a inclusão do cadastro de parceiros de negócios, o BP.

### Transição

Olhando para o cadastro de materiais que temos hoje, o que muda na rotina de quem faz o pedido?

## 3. Valor para o negócio

### Menos erros e retrabalho

Imagine que falte uma informação no pedido de um material. Quanto antes a área identificar essa pendência, menor a chance de precisar refazer a solicitação.

### Agilidade e controle

Com os dados conferidos desde o início, a solicitação pode avançar com menos idas e vindas. Pelo histórico, dá para acompanhar em que etapa ela está e quem aprovou o pedido.

### Público

Quem sente essa diferença no dia a dia são as áreas de negócio. A própria pessoa que pediu o material consegue acompanhar o andamento e consultar o cadastro.

### Próximos passos

Vamos ampliar os modelos de materiais, validar o fluxo com as áreas e acompanhar as equipes nos primeiros cadastros. Agora vou mostrar como funciona uma solicitação no CDM.

## Demonstração · 3 a 5 minutos

Abra o [CDM](https://cdm.juparana.com.br/) em uma aba preparada com antecedência. Use exemplos existentes e autorizados para a reunião.

1. Apresente a tela inicial e o acesso a **Nova solicitação**.
2. Mostre a pesquisa prévia e como a escolha de um modelo orienta o preenchimento. Pare antes de enviar.
3. Abra uma solicitação existente para mostrar validação, aprovação e histórico.
4. Abra uma solicitação já concluída e mostre o retorno funcional do SAP.
5. Abra **Consulta de materiais** para mostrar a busca simplificada.
6. Feche retomando a distinção entre cadastro de material e operação de faturamento.

## Perguntas esperadas

| Pergunta | Resposta curta |
| --- | --- |
| O CDM substitui o SAP? | O SAP é o sistema oficial dos dados mestres. O CDM organiza e acompanha o fluxo de cadastro. |
| O CDM atende ao faturamento? | Um material cadastrado pode ser utilizado pelo faturamento. A execução do faturamento e a emissão de notas seguem os processos próprios da área. |
| Qual é a finalidade? | Simplificar a solicitação e padronizar o caminho até o cadastro oficial de materiais no SAP. |
| Quem valida os dados? | O CDM aplica regras durante o processo. Os responsáveis pelas etapas de aprovação e revisão conferem os dados conforme suas atribuições. A designação de pessoas depende da configuração e das responsabilidades de cada fluxo. |
| Qual é a diferença entre as consultas? | O CDM oferece uma visão simplificada para a rotina. O SAP mantém o registro oficial e oferece consultas e visões adicionais conforme as permissões. |
| O que temos hoje? | Pesquisa prévia, fluxo de solicitação e aprovação de materiais, acompanhamento, histórico e consulta simplificada. |
| O que ainda está no roadmap? | Ampliação dos modelos de materiais e outros domínios de dados mestres, como parceiros de negócios (BP), fazem parte das evoluções previstas. |
| Qual é o benefício? | A área tem um caminho orientado para pedir o material e acompanhar a decisão. As informações chegam padronizadas ao fluxo de cadastro. |
