# Receitas WhatsBoard por template

## Prova T10 — 27/11/2026, 16:15

T10 configurada pelo solicitante e testada em 27/11/2026 após autorização explícita para ativação temporária da nova receita 7927393524 sobre o board. TemplateId 6b068f8fb506aa0b6935d70b, gatilho T10 PT e PHONE conferidos; 86 itens anteriores em DO NOT SEND. Item fictício exclusivo 13662819556, único disparo às 16:15:10 America/Sao_Paulo. Run 3a9d83499e9072534dfedfa263305935: gatilho success e envio WhatsBoard failure/Bad Request, sem causa específica, providerMessageId ou comprovante. T02 e T10 relidas inativas; item de teste em DO NOT SEND/DRAFT, hash e destino preservados. Sem retry automático, gravação de PTSC, evento, e-mail, segredo ou deploy. Pluga continua pausado e seis administradores preservados. A falha se repetiu com dois templates; a causa comum não foi comprovada. Proposto envio manual do template no item fictício/número autorizado para separar conexão e automação, ainda não executado.

## Segunda prova T02 — 27/11/2026, 16:09

Nova tentativa de T02 presencial solicitada expressamente em 27/11/2026: 85 itens existentes em DO NOT SEND; item fictício novo 13662794653, destino de teste autorizado, histórico anterior preservado. Único disparo às 16:09:36 America/Sao_Paulo, run 777ffa46c172c23442ed5c1502d6a889: gatilho success e envio WhatsBoard failure/Bad Request, sem ID de mensagem ou comprovante. Receita 7927392875 novamente pausada e item em DO NOT SEND/DRAFT, hash/destino preservados. Sem retry automático, reunião, evento, e-mail, deploy, credencial ou tentativa Pluga. A prova anterior das 15:59 segue preservada.

## Reteste autorizado — 27/11/2026

Em 27/11/2026, o solicitante autorizou retestar WhatsBoard no próprio número. Receita única T02 presencial encontrada com templateId persistido, inicialmente inativa; 84 itens anteriores em DO NOT SEND. Criado item fictício separado 13662759624. Após rejeição automática da ativação pelo alcance do board, o solicitante aprovou explicitamente ativação temporária apenas durante o teste. Uma transição às 15:59:05 de Brasília gerou a execução 17b7874eae413bc2eba229871babbf20: gatilho success e ação WhatsBoard failure/Bad Request. A imagem do solicitante confirmou a falha do app. Nenhum providerMessageId ou comprovante de envio obtido; sem retry. Receita 7927392875 relida inativa e item em DO NOT SEND, mantendo DRAFT/hash/destino para conferência. O erro anterior de templateId ausente foi corrigido nessa receita; a falha atual ocorre no envio e não traz causa específica. Runtime, credenciais, deploy, reservas, Calendar e e-mails preservados; Pluga continua pausado.

O próximo diagnóstico depende da conexão existente e dos registros do fornecedor. O guia oficial recomenda conferir conexão ativa, coluna de telefone e histórico; o template e o número do item de teste foram conferidos, mas a ferramenta não expõe a sessão do WhatsBoard. Não desregistrar/reconectar o número por tentativa. [Suporte e diagnóstico do WhatsBoard](https://momentumapps.in/help-center/whatsboard/troubleshooting).

Texto para suporte, sem envio automático: “A receita Send Template Message de PTSC Notifications falha com Bad Request no passo WhatsBoard, após gatilho de status bem-sucedido. TemplateId está persistido e destinatário de teste foi conferido. Execução 17b7874eae413bc2eba229871babbf20, 27/11/2026 15:59:05 America/Sao_Paulo. A interface informa erro no aplicativo e orienta contatar o desenvolvedor. Podem identificar a causa específica? A receita está pausada.”

Os estados abaixo são registros históricos e cedem a este reteste.

Board: PTSC Notifications. Receita de item (sem subitem): When status changes to something → send template message to whatsapp number. Coluna de status SEND TEMPLATE; telefone PHONE. Uma receita por linha abaixo, sem gatilhos de criação/telefone/DRAFT/SUPERSEDED.

| SEND TEMPLATE muda para | Template salvo | Destino |
| --- | --- | --- |
| T02 PRESENCIAL PT | PTSC T02 - Confirmação presencial - PT | PHONE |
| T02 ONLINE PT | PTSC T02 - Confirmação online - PT | PHONE |
| T03 EN | PTSC T03 - Confirmação do teacher - EN | PHONE |
| T04 PT | PTSC T04 - Remarcação do responsável - PT | PHONE |
| T05 EN | PTSC T05 - Remarcação do teacher - EN | PHONE |
| T06 PT | PTSC T06 - Alteração para online - PT | PHONE |
| T07 EN | PTSC T07 - Alteração para online - EN | PHONE |
| T08 PT | PTSC T08 - Alteração para presencial - PT | PHONE |
| T09 EN | PTSC T09 - Alteração para presencial - EN | PHONE |
| T10 PT | PTSC T10 - Cancelamento do responsável - PT | PHONE |
| T11 EN | PTSC T11 - Cancelamento do teacher - EN | PHONE |
| T12 PT | PTSC T12 - Cancelamento para administração - PT | Manter desativada: telefone administrativo pendente |
| T13 PT | PTSC T13 - Solicitação recebida - PT | PHONE |
| T14 PT | PTSC T14 - Nova solicitação para administração - PT | Manter desativada: telefone administrativo pendente |
| T15 PT | PTSC T15 - Horário alternativo aprovado - PT | PHONE |
| T16 EN | PTSC T16 - Horário alternativo aprovado - EN | PHONE |
| T17 PT | PTSC T17 - Horário alternativo recusado - PT | PHONE |
| T18 PT | PTSC T18 - Participação docente atualizada - PT | PHONE |
| T19 EN | PTSC T19 - Participação docente atualizada - EN | PHONE |

O padrão é DO NOT SEND. Os 54 itens anteriores permaneceram SUPERSEDED/DO NOT SEND. Cadastro dos 19 templates confirmado pelo solicitante em 25/11/2026. A leitura das receitas identificou templateId ausente, mesmo com a escolha exibida no app. O teste controlado falhou com recipe_config_missing; falta resolver a persistência desse campo. O teste foi encerrado como SUPERSEDED/DO NOT SEND. Nenhuma entrega foi comprovada. A receita não retorna ID/recibo; execução concluída não basta para marcar sent. O runtime continua em whatsboard_draft e não altera SEND TEMPLATE automaticamente. Não ativar os demais gatilhos antes de homologar o primeiro e o contrato de resultado. QR/Meta ainda sem confirmação.

Abertura do sistema com e-mail autorizada em 25/11; WhatsApp continua pendente. Conexão da fila e cadastro completo dos templates confirmados.
