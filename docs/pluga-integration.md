# WhatsApp pelo Pluga

## DESCARTADO DEFINITIVAMENTE — decisão de 30/11/2026

Não haverá integração PTSC com Pluga. As instruções, propostas e comandos abaixo são histórico, não devem ser executados. Foram removidos script/comando de preflight e variável do exemplo; não havia configuração Pluga ativa no projeto Vercel. Nenhuma automação institucional externa foi alterada. WhatsApp permanece pendente; fila, templates e rastreabilidade Monday preservados sem replay. E-mail operacional e lembretes cancelados. [Correção publicada e decisão vigente](meet-open-access.md). A configuração MCP privada descartada não integra o novo backup.


## Decisão e estado — 27/11/2026

A escola decidiu encerrar a tentativa de envio pelo WhatsBoard e iniciar a integração pelo **Pluga**, que já está conectado ao Monday e ao **WhatsApp Business API** da empresa, conforme confirmação do solicitante. Há um modelo aprovado em português; nome, idioma técnico e parâmetros ainda precisam ser conferidos.

As duas receitas antigas do WhatsBoard no board PTSC Notifications foram conferidas. A presencial já estava inativa; a online foi desativada e ambas foram relidas como inativas. Foram preservados conexão, templates, itens, recibos e histórico. Não importar chats nem reaproveitar os rascunhos antigos como disparos do novo canal.

**Pausa solicitada:** após o primeiro teste, o solicitante pediu para deixar a integração de lado por enquanto, por não ter acesso às contas nem ao telefone. Não retomar envios ou reconectar o número automaticamente. O ponto de retomada é conferir com o Pluga a falha de registro descrita abaixo.

O sistema publicado continua com e-mail operacional e WhatsApp pendente. O runtime ainda usa `whatsboard_draft`, que somente registra rascunhos; não existe transporte Pluga ativo. Esta preparação não alterou segredos de Production, agendamentos, Calendar, deploy ou DNS. Uma tentativa controlada foi recusada pelo provedor, sem comprovante de envio.

## Acesso para o teste

O MCP do Pluga disponibiliza as ações adicionadas pelo administrador; não comprova acesso às configurações de todas as automações. O solicitante adicionou **WhatsApp Business API → Enviar mensagem a partir de um modelo**, com a conta da escola. A primeira leitura encontrou `cancelled`, com duas variáveis, sem enviar. A pedido do solicitante, o modelo passou a `camp_incoming`; nova leitura confirmou essa configuração e somente `recipient` obrigatório. O solicitante forneceu o texto, sem variáveis. A ferramenta é declarada não idempotente. Os modelos originais da empresa foram usados como configuração, sem edição de conteúdo.

O acesso foi conferido por cliente HTTP MCP, com a URL fornecida pelo solicitante guardada em artefato privado. A URL concede acesso e deve ficar somente na configuração privada, nunca nos documentos ou no código. Não foi necessário alterar a configuração global do Codex; a consulta não executou a ação de envio.

O comando `npm run pluga:check` repete a conferência de conexão e dos campos disponíveis, sem executar ferramentas. Ele usa `PLUGA_MCP_URL` no ambiente local; alternativamente, `npm run pluga:check -- --connection-file <arquivo-privado.json>` lê a chave `url` de um arquivo privado. Não imprime a URL e não altera variáveis de Production. O código do runtime continua sem transporte Pluga.

## Integração automática proposta, ainda não configurada

O MCP pode auxiliar testes pontuais pela conversa. A operação automática do site requer um fluxo próprio. O Pluga documenta **Pluga Webhooks → Notificação recebida** como origem e **WhatsApp Business API → Enviar mensagem a partir de um modelo** como destino. A automação gera uma URL privada; o modelo de dados pode ser configurado por JSON e os campos mapeados para o destinatário e as variáveis da mensagem. A forma final será definida depois de inspecionar os campos e resultados disponíveis na conta.

Não preencher `WHATSAPP_GATEWAY_URL` com a URL Pluga: o gateway atual exige um contrato de resposta diferente. Uma resposta HTTP positiva do webhook confirma apenas o recebimento pelo Pluga. O transporte precisa distinguir recebimento na automação, aceitação pelo provedor, entrega e leitura; ID de conversa ou status do Monday não é recibo individual da mensagem.

## Dados que permanecem válidos

| Dado | Origem e regra |
| --- | --- |
| Responsável | Phone do PTSC, com consentimento; não usar telefone do teacher ou número antigo |
| Professor | Phone do PTSC Availability, pela identidade canônica; não usar telefone do RH como alternativa |
| Conteúdo | Catálogo institucional T02–T19, português para responsáveis e inglês para teachers |
| Código de acesso | T01 continua exclusivamente por e-mail/Resend |
| Modalidade e local | Presencial ou online; local físico conforme unidade e sexta IATE em Park Way |
| Link online | Somente Meet válido e confirmado da reunião |
| Identidade da entrega | Chave estável por operação, destinatário e variante; destino e conteúdo imutáveis |

Pedidos T13–T17 admitem presencial e online, conforme a regra publicada em 27/11. Mapear o modelo da Meta ao conteúdo efetivo; não reutilizar uma versão antiga que descreva todo pedido como online.

## Homologação antes de ativar

1. Conferir nome, idioma, aprovação e parâmetros do modelo selecionado; descobrir os resultados expostos pela ação.
2. Enviar uma mensagem sintética somente ao número de teste já autorizado, sem dados de família ou aluno real, registrando a referência da execução e o recibo quando disponível.
3. Confirmar o recebimento com o solicitante. Diferenciar recebimento declarado de comprovante técnico do provedor.
4. Validar modelos PT/EN, presencial/online e Meet, remarcação, modalidade, cancelamento, solicitações e participação docente.
5. Provar prevenção de duplicidade, concorrência, falha, timeout e reconciliação. Não assumir idempotência do webhook nem repetir um resultado incerto.
6. Definir autenticação/verificação de eventual retorno de estado a partir dos recursos reais do Pluga. Não inventar endpoint ou formato de callback.
7. Preparar migração explícita sem reprocessar a fila histórica; publicar somente após os testes pertinentes. Preservar agendamentos, e-mail e os controles atuais de Production.

## Primeiro teste e ponto de retomada

Foi feita uma única chamada `tools/call`, somente ao número de teste já autorizado, com `camp_incoming`, após conferência do schema e do texto fornecido pelo solicitante. Um registro local foi persistido antes da chamada; o ensaio não executa retry e não permite repetir a mesma tentativa.

O Pluga retornou `isError=true`, na etapa **Register Phone Number**, com código Meta **133016**: excesso de tentativas de registro/desregistro do número em um curto período. Nenhum ID de mensagem ou recibo foi obtido. O erro é do registro do remetente, não uma validação do texto PTSC ou uma confirmação de entrega.

Ao retomar, conferir o estado do número com o suporte/painel do Pluga e o acesso administrativo à conta da empresa. Não desregistrar ou refazer a conexão como tentativa de contorno: outras automações podem depender dela. O retorno não informa prazo de liberação; não assumir um horário para novo teste. A mensagem de suporte pode ser: “A ação Enviar mensagem a partir de um modelo retorna Meta 133016 em Register Phone Number, embora a conexão já exista. Confirmem o estado de registro do remetente e o procedimento de recuperação antes de tentarmos novamente.” Nenhum chamado foi enviado automaticamente.

Depois de resolver a condição externa e retomar o trabalho, repetir o ensaio controlado com nova referência e revisão do resultado anterior. Ainda faltam os modelos específicos PTSC e a integração automática; o modelo Vacation Camp não será usado nas notificações de reuniões. A consulta MCP bem-sucedida e a resposta de erro real não homologam envio, entrega ou leitura.

## Referências oficiais

- [Conexão WhatsApp Business API no Pluga](https://pluga.zendesk.com/hc/pt-br/articles/46477863088275-Como-conectar-sua-conta-do-Whatsapp-Business-API-para-integrar-com-a-Pluga).
- [MCP do Pluga: ferramentas e conexão](https://pluga.zendesk.com/hc/pt-br/articles/57352576640659-MCP-da-Pluga-o-que-%C3%A9-e-como-funciona).
- [Pluga Webhooks e configuração do modelo JSON](https://pluga.zendesk.com/hc/pt-br/articles/360007678434-Pluga-Webhooks-Como-criar-automatiza%C3%A7%C3%B5es-com-ferramentas-n%C3%A3o-integradas-%C3%A0-Pluga).
- [Meta: registro de número e erro 133016](https://developers.facebook.com/docs/graph-api/reference/whats-app-business-account-to-number-current-status/register/).
