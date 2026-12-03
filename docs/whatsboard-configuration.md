# Preparação de WhatsBoard e templates PTSC

## Prova T10 — 27/11/2026, 16:15

T10 configurada pelo solicitante e testada em 27/11/2026 após autorização explícita para ativação temporária da nova receita 7927393524 sobre o board. TemplateId 6b068f8fb506aa0b6935d70b, gatilho T10 PT e PHONE conferidos; 86 itens anteriores em DO NOT SEND. Item fictício exclusivo 13662819556, único disparo às 16:15:10 America/Sao_Paulo. Run 3a9d83499e9072534dfedfa263305935: gatilho success e envio WhatsBoard failure/Bad Request, sem causa específica, providerMessageId ou comprovante. T02 e T10 relidas inativas; item de teste em DO NOT SEND/DRAFT, hash e destino preservados. Sem retry automático, gravação de PTSC, evento, e-mail, segredo ou deploy. Pluga continua pausado e seis administradores preservados. A falha se repetiu com dois templates; a causa comum não foi comprovada. Proposto envio manual do template no item fictício/número autorizado para separar conexão e automação, ainda não executado.

## Segunda prova T02 — 27/11/2026, 16:09

Nova tentativa de T02 presencial solicitada expressamente em 27/11/2026: 85 itens existentes em DO NOT SEND; item fictício novo 13662794653, destino de teste autorizado, histórico anterior preservado. Único disparo às 16:09:36 America/Sao_Paulo, run 777ffa46c172c23442ed5c1502d6a889: gatilho success e envio WhatsBoard failure/Bad Request, sem ID de mensagem ou comprovante. Receita 7927392875 novamente pausada e item em DO NOT SEND/DRAFT, hash/destino preservados. Sem retry automático, reunião, evento, e-mail, deploy, credencial ou tentativa Pluga. A prova anterior das 15:59 segue preservada.

## Reteste autorizado — 27/11/2026

Em 27/11/2026, o solicitante autorizou retestar WhatsBoard no próprio número. Receita única T02 presencial encontrada com templateId persistido, inicialmente inativa; 84 itens anteriores em DO NOT SEND. Criado item fictício separado 13662759624. Após rejeição automática da ativação pelo alcance do board, o solicitante aprovou explicitamente ativação temporária apenas durante o teste. Uma transição às 15:59:05 de Brasília gerou a execução 17b7874eae413bc2eba229871babbf20: gatilho success e ação WhatsBoard failure/Bad Request. A imagem do solicitante confirmou a falha do app. Nenhum providerMessageId ou comprovante de envio obtido; sem retry. Receita 7927392875 relida inativa e item em DO NOT SEND, mantendo DRAFT/hash/destino para conferência. O erro anterior de templateId ausente foi corrigido nessa receita; a falha atual ocorre no envio e não traz causa específica. Runtime, credenciais, deploy, reservas, Calendar e e-mails preservados; Pluga continua pausado.

O próximo diagnóstico depende da conexão existente e dos registros do fornecedor. O guia oficial recomenda conferir conexão ativa, coluna de telefone e histórico; o template e o número do item de teste foram conferidos, mas a ferramenta não expõe a sessão do WhatsBoard. Não desregistrar/reconectar o número por tentativa. [Suporte e diagnóstico do WhatsBoard](https://momentumapps.in/help-center/whatsboard/troubleshooting).

Texto para suporte, sem envio automático: “A receita Send Template Message de PTSC Notifications falha com Bad Request no passo WhatsBoard, após gatilho de status bem-sucedido. TemplateId está persistido e destinatário de teste foi conferido. Execução 17b7874eae413bc2eba229871babbf20, 27/11/2026 15:59:05 America/Sao_Paulo. A interface informa erro no aplicativo e orienta contatar o desenvolvedor. Podem identificar a causa específica? A receita está pausada.”

Os estados abaixo são registros históricos e cedem a este reteste.

## Publicação vigente — 25/11/2026

Dezenove templates e conexão de PTSC Notifications confirmados pelo solicitante. SEND TEMPLATE/Status adicionado como 34ª coluna, padrão DO NOT SEND; DISPATCH/Text preservado. Campo faltante identificado nas receitas: templateId. Teste único autorizado falhou com recipe_config_missing, sem recebimento; item fictício encerrado como SUPERSEDED/DO NOT SEND, sem repetição. Runtime continua draft-only. Abertura com e-mail e WhatsApp pendente autorizada; cadastro de template não equivale a envio. Ver [receitas por template](whatsboard-recipes.md) e [registro da publicação](production-release-2026-11-25.md).

## Estado da conexão em 24/11/2026

O MCP Monday está instalado e autenticado. Foram lidos PTSC e Availability: zero automações. A inspeção do catálogo do Workflow Builder não encontrou blocos específicos do WhatsBoard. Existe somente rascunho privado de preparação, sem etapas executáveis, publicação ou mensagens. A revisão automática rejeitou a tentativa de preparar receita por não garantir que permanecesse pausada; não foi executada. A imagem posterior enviada pelo solicitante confirmou Connected e PTSC em Additional boards. A associação à conexão existente está concluída; nenhuma importação ou sincronização de conversas foi configurada por esta etapa. Ainda faltam configuração de receitas e confirmação do mecanismo de recibos; não há envio WhatsBoard PTSC homologado.

Fonte fornecida pelo solicitante em 24/11/2026: [Templates das Mensagens](https://docs.google.com/document/d/1_FTT2cWL3QqSA8BJeirWucQnuz4VufLPvMgI4bwzoTc/edit?tab=t.hbrzocx82n4l). O catálogo executável fica em `src/lib/domain/message-templates.json`, com renderização, assunto e identificador persistidos em cada notificação. O Resend usa esses assuntos e textos. Isso prepara o conteúdo; não comprova configuração ou envio pelo WhatsBoard.

| Evento | Responsável PT | Teacher EN | Administração PT |
| --- | --- | --- | --- |
| OTP familiar | T01, somente e-mail | — | — |
| Agendamento | T02 | T03 | — |
| Remarcação, inclusive mudança de modalidade com novo horário | T04 | T05 | — |
| Presencial → online, preservando horário | T06 | T07 | — |
| Online → presencial, preservando horário | T08 | T09 | — |
| Cancelamento | T10 | T11 | T12 |
| Solicitação online recebida, sem reserva | T13 | — | T14 |
| Solicitação online aprovada | T15 | T16 | — |
| Solicitação online recusada | T17 | — | — |
| Divisão/retorno ao atendimento conjunto da WC Cathy | T18 | T19 | — |

T18/T19 complementam o material fornecido para informar mudanças de participação sem reenviar uma confirmação de novo agendamento. Os demais templates preservam a redação da escola, com prazo corrigido para duas horas. Responsáveis recebem português e teachers inglês, independentemente da UI. Reenvios usam identidades estáveis por operação, destinatário e canal. Resultado incerto requer conferência do provedor, sem repetição automática. Recibo aceito não equivale a leitura pelo destinatário.

## Preparação da automação

1. Confirmar a conexão WhatsBoard existente e seu método QR/Meta. Nenhuma nova sessão deve substituir ou desconectar a utilizada pela escola.
2. Abrir os recursos de templates/automações da conta. A API GraphQL Monday não oferece criação de receitas; a documentação oficial indica interface Monday ou Platform MCP. O MCP está autenticado, mas o catálogo inspecionado não expõe as ações do WhatsBoard. O solicitante confirmou os campos Template Name e Content e as variáveis do PTSC na tela Create Template.
3. Mapear Phone do PTSC para a família e Phone do PTSC Availability para cada teacher por identidade canônica. Para atendimento conjunto, há uma entrega separada por professor. Não reutilizar o telefone da família para avisos docentes nem sobrescrevê-lo para disparar uma receita.
4. Definir a fila de envio e o gatilho único de publicação após a persistência da operação e, quando necessário, confirmação Calendar/Meet. Não disparar em criação de item/checkpoints, edição de telefone ou preenchimento da disponibilidade. Uma confirmação online exige Meet válido; recebimento/recusa de proposta não cria Meet.
5. Configurar os textos/variáveis do catálogo no app, verificar comprimento suportado e o tratamento de valores ausentes. Para Meta, aprovar os templates e variáveis exigidos pelo provedor; QR e Meta têm regras distintas. Não presumir equivalência do gateway HTTP genérico com WhatsBoard.
6. Verificar como obter o identificador e o estado de cada mensagem. Uma mutation Monday, item na fila ou conversa aberta não comprova envio. O sistema precisa registrar o recibo vinculado à entrega antes de considerá-la aceita.
7. Homologar com números de teste acordados: PT/EN, consentimento, pendência Meet, falha, repetição, troca/remoção de telefone e uma entrega por participante. Ativar as receitas somente após esses testes e a liberação operacional.

O telefone WhatsApp da administração ainda não foi definido: T12/T14 podem usar os e-mails administrativos configurados, mas o destino WhatsApp administrativo permanece pendente. O preenchimento de um número não presume consentimento. A integração WhatsBoard efetiva e seus recibos continuam pendentes; nenhum endpoint ou token foi inventado.

## Cadastro em lote — orientação vigente de 25/11/2026

Todos os dezenove templates do lote devem ser associados ao board **[PTSC Notifications](https://jvillage.monday.com/boards/18441443981)**, ID `18441443981`. O board PTSC guarda as reuniões; PTSC Notifications guarda uma entrega por item, com as colunas de variáveis e o telefone do destinatário. As duas variantes T02 já cadastradas no PTSC foram confirmadas pelo solicitante e permanecem preservadas, mas não confirmam o cadastro na nova fila.

1. Em My Connections, associe **PTSC Notifications** à conexão existente da escola. Mantenha Sync existing chats desativado.
2. Recarregue Message Templates e, em Create Template, selecione **PTSC Notifications** no campo Board.
3. Use [o catálogo completo com botões de copiar](whatsboard-templates-todos.html) ou [o arquivo Markdown](whatsboard-templates-todos.md), que mostram o board, nome, conteúdo e variáveis de cada cadastro. Cadastre o lote sem precisar confirmar um a um.
4. Se um template já salvo permitir mudar o board, selecione a fila e confira todos os chips. Caso não permita, crie a versão do lote no novo board. Não excluir os anteriores para tentar resolver a associação.

**FORMAT PT, FORMAT EN, PREVIOUS TIME, DATE EN, ACCESS PT e ACCESS EN já são colunas Text de PTSC Notifications**, juntamente com os demais auxiliares do catálogo. A inspeção de 25/11 confirmou as 22 variáveis e as 33 colunas totais. Se uma variável estiver ausente, conferir o board selecionado, a associação à conexão e recarregar o editor; não substituir por texto fixo, inventar chips ou acrescentar os auxiliares ao board PTSC.

`PTSC TIME` é Texto e recebe o intervalo no fuso America/Sao_Paulo. No board PTSC original, `TIME` continua Hour e a auxiliar é `text_mm9dmesq`; na fila, PTSC TIME é `ptsc_time`. A fila usa variáveis de texto por destinatário, inclusive datas anteriores, idioma, jornada solicitada e detalhes de acesso. A coluna Link oficial do PTSC continua `ptsc_meet_link`; o campo de texto homônimo na fila é uma projeção da mensagem, sem substituir a fonte oficial.

O adapter `whatsboard_draft` grava `DRAFT` e retorna `pending` com queueItemId; não marca `sent`. Locks PostgreSQL e chave por entrega impedem criação duplicada. Texto, destino e variáveis são imutáveis. Atualizações posteriores retiram rascunhos obsoletos com `SUPERSEDED` somente quando seu estado DRAFT/hash/identidade foram conferidos, sem editar o conteúdo original. Estados externos ou recibos desconhecidos permanecem para revisão. Nenhuma receita pode disparar em criação do item, edição de telefone, DRAFT, SUPERSEDED ou checkpoints de reunião.

Ainda faltam: associação do novo board confirmada no WhatsBoard, confirmação do lote salvo, configuração de gatilho de envio, contrato de recibo por mensagem, método QR/Meta, consentimentos reais e homologação no número de teste autorizado. A revisão automática anterior rejeitou criar receita por não garantir estado pausado; essa rejeição não foi contornada. O MCP não oferece operações específicas do WhatsBoard. Os itens atuais da fila são rascunhos de homologação; não enviá-los em lote como se fossem reuniões atuais.

T01 continua somente no Resend. Em 25/11 o solicitante confirmou recebimento dos e-mails de homologação nas duas contas e pediu retirar “See you soon” do código de verificação; somente o T01 foi ajustado, sem mudar a política OTP nem os encerramentos dos demais templates.

Fontes técnicas: [WhatsBoard Getting Started](https://momentumapps.in/help-center/whatsboard/getting-started), [WhatsBoard Templates Guide](https://momentumapps.in/help-center/whatsboard/templates-guide), [Monday Create Automation](https://developer.monday.com/api-reference/docs/create-automation).
