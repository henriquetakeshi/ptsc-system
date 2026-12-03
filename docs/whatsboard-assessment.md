# Avaliação de reaproveitamento do WhatsBoard

## Inspeção autenticada — 24/11/2026

MCP Monday autenticado usando a configuração fornecida pelo solicitante. PTSC e Availability sem automações, incluindo as receitas consultadas. O catálogo do Workflow Builder não expõe WhatsBoard. Criado somente rascunho privado sem etapas; nenhuma publicação, execução ou mensagem. Tentativa de preparar receita pelo MCP rejeitada pela revisão automática por não garantir estado pausado; nenhuma receita foi criada. O solicitante confirmou acesso a My Connections/Message Templates e que PTSC ainda não estava associado. Próximo passo é associar o board pela conexão existente sem importar chats e configurar os textos pela interface do app. [Guia e catálogo](whatsboard-configuration.md).

## Leitura de contatos implementada — 19/11/2026

O adapter relê os telefones nas próximas consultas, sem cache de contatos e sem disparar mensagens apenas pelo preenchimento. Respostas de disponibilidade são associadas por e-mail a um único professor canônico; Phone não altera identidade, login ou consentimento. Telefone docente do RH/complemento e telefone antigo do JSON não são alternativas quando a fonte definida está vazia. Números inválidos bloqueiam a leitura para correção. Destinos já registrados na fila são imutáveis: alteração/remoção da fonte impede nova tentativa e exige revisão, sem redirecionar uma mensagem antiga. Consentimentos e homologação do canal permanecem obrigatórios.

O ajuste no repository não é um adapter WhatsBoard nem teste de entrega. Demo e controles de escrita continuam iguais; nenhum número foi preenchido por esta tarefa e nenhuma mensagem foi enviada.

## Estado confirmado

Em 19/11/2026, o solicitante identificou o app existente como WhatsBoard for WhatsApp e considera provável a conexão por QR Code, ainda sem confirmação técnica. A conta, o plano, os boards vinculados e as receitas existentes não foram inspecionados. A identificação do aplicativo esclarece parte do PD-09; não comprova que o envio PTSC esteja configurado ou homologado.

O fornecedor documenta [reutilização de uma conexão em vários boards](https://momentumapps.in/help-center/whatsboard/connections-and-settings), [ações de envio por automações Monday](https://momentumapps.in/help-center/whatsboard/automation-guide) e [diferenças entre QR Connect e API oficial Meta](https://momentumapps.in/help-center/whatsboard/connection-methods). Na API oficial, texto livre depende da janela de atendimento e mensagens fora dela exigem template aprovado. Método, permissões e condições da conexão da escola ainda precisam ser conferidos. A documentação consultada descreve as automações; não foi confirmado contrato HTTP público compatível com o gateway atual.

## Proposta técnica a validar

Reaproveitar a conexão existente por receitas Monday é uma possibilidade para o PTSC; não é decisão de ativação. A aplicação registra uma intenção de envio controlada por operação e destinatário, e a receita usaria a conexão existente. Antes de definir o adapter, confirmar como obter aceitação/erro por mensagem e identificar uma operação em repetição. Nenhuma receita, coluna ou vínculo de conexão foi criado nesta avaliação.

O fluxo atual persiste vários checkpoints do mesmo item PTSC. Não disparar mensagem em qualquer alteração ou gravação do item: isso pode duplicar avisos. A chave de operação/destinatário precisa preservar a idempotência; estado de conversa, mutation bem-sucedida ou receita apenas enfileirada não equivalem a comprovante do envio. A confirmação online aguarda o Meet real, e entregas incertas exigem reconciliação, sem retry cego.

A coluna Phone do PTSC guarda o telefone do responsável; Phone no PTSC Availability é a fonte exclusiva do telefone do teacher, associada por e-mail ao cadastro canônico. Ambos ainda serão preenchidos. Confirmar como a receita seleciona cada destinatário; não substituir o telefone do responsável ou usar um contato para ambos. Verificar consentimentos, números E.164, idiomas PT/EN, data/horário e como preencher o link Meet a partir do registro técnico. Não presumir que templates do app sejam equivalentes a templates aprovados pela Meta. Não importar conversas para o board PTSC durante uma configuração sem necessidade.

## Próximas verificações

Conferir em WhatsBoard/My Connections a conexão da escola, método, status e boards vinculados; identificar as receitas de envio existentes. Definir gatilho dedicado e critérios de espera/retorno, validar agendamento, remarcação, modalidade e cancelamento com destinatários de teste autorizados. Aprovar o adapter e só então habilitar o canal. Resend permanece responsável pelo e-mail; famílias continuam com OTP por e-mail. O sistema permanece em demo e nenhum segredo foi lido para esta pesquisa.
