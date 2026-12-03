# Contratos de integração e configuração

## Meet aberto e Pluga descartado — 01/12/2026

Meet aberto por posse do link publicado em 01/12/2026: Production `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`, READY. Dezoito salas online existentes corrigidas e relidas OPEN/ALL, zero falhas e links originais preservados; zero gravações de negócio Monday/Calendar ou notificações na correção retroativa. Novos agendamentos usam a mesma conferência. Check local/remoto: 383 testes/30 arquivos, TypeScript, lint e build aprovados. O solicitante confirmou entrada direta sem organizador. Pluga definitivamente descartado; WhatsApp pendente e Resend operacional. Esta decisão substitui instruções históricas incompatíveis abaixo. [Relatório e procedimento](meet-open-access.md).


## WhatsApp pelo Pluga — pausado em 27/11/2026

O solicitante encerrou a tentativa WhatsBoard e escolheu o Pluga, conectado ao WhatsApp Business API institucional. As duas receitas WhatsBoard foram conferidas inativas. MCP acessível e preflight local implementado; uma tentativa camp_incoming ao número de teste autorizado retornou erro Meta 133016 na etapa Register Phone Number, sem recibo e sem retry. Em seguida, o solicitante pediu para deixar a integração de lado por enquanto, sem acesso às contas/telefone. Não reconectar o número ou reenviar automaticamente. Produção continua com e-mail ativo e WhatsApp pendente; transporte de rascunhos, histórico, segredos, deploy e DNS preservados. [Estado e retomada](pluga-integration.md). Os registros WhatsBoard abaixo são históricos; corrigir suas receitas deixou de ser uma pendência da solução escolhida.

## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Publicação vigente — 25/11/2026

Monday/Calendar/Resend operacionais na abertura com e-mail autorizada; WhatsBoard continua pendente. Google In production confirmado e token renovado/aplicado. Templates e conexão da fila confirmados, mas templateId não aparece persistido nas receitas e o envio controlado falhou por configuração. Production usa Neon separado, com gates habilitados e manutenção verificada. Ver [registro da publicação](production-release-2026-11-25.md).

## Atualização vigente — 25/11/2026

Neon PostgreSQL Free foi criado após aceite dos termos e conectado somente ao Preview. `COORDINATION_BACKEND=postgres` usa estado transitório e locks persistentes; o Monday continua sendo a fonte oficial dos dados de negócio. A prova real de dois processos, OTP, quotas, crash e recuperação passou com limpeza sintética verificada. `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem false; Redis anterior preservado. Detalhes e limites: [coordenação PostgreSQL](postgres-coordination.md).

O lote WhatsBoard usa exclusivamente **PTSC Notifications**, com 22 variáveis Text e um item por entrega. FORMAT PT, FORMAT EN e PREVIOUS TIME pertencem a esse board, não ao PTSC original. Catálogo completo com nomes e instruções: [templates em lote](whatsboard-templates-todos.md). Associação da fila à conexão, cadastro completo, receitas e recibos seguem pendentes; somente rascunhos foram gravados, sem envio WhatsApp.

O solicitante confirmou o recebimento dos e-mails nas duas contas de teste. T01 passou a terminar na orientação para ignorar código não solicitado, sem “See you soon”; os demais templates foram preservados. A homologação real usa cinco boards privados com pessoas fictícias e apenas os contatos autorizados. O registro Monday foi corrigido para envelope v2 gzip/Base64 após o provedor remover um espaço de borda; leitura v1 íntegra preservada. Relatório sanitizado em `.tmp/nov24/live-integration-report.json`; resultados finais nos registros de testes. Os trechos datados anteriores abaixo são históricos e cedem a esta atualização.

## Estado vigente — 24/11/2026

Correção posterior de 24/11: `PTSC TIME` (Texto, `text_mm9dmesq`) é a variável de horário do WhatsBoard; `TIME` continua Hour. O solicitante confirmou a nova variável após recarregar. O sistema grava o intervalo completo junto do registro, e o template foi corrigido para `{{PTSC TIME}}`. Check local/remoto atualizado: **242 testes/vinte arquivos**, TypeScript, lint e build aprovados; Preview protegido e smoke aprovados. Leitura Monday atual: quinze queries/zero mutations, 822 slots em cada consulta, zero reuniões. Os quinze E2E anteriores não foram repetidos nesta correção do adaptador. Sem envio real de WhatsApp.

Em 24/11/2026, a autorização docente de Geovana da Silva Vieira foi retirada por solicitação expressa; Geovana Silva Castro/JJ foi preservada. Lista local e Secret Preview conferidos: **31 e-mails únicos/31 identidades canônicas**, sem ausências ou ambiguidades. O novo Preview protegido aplicou a lista e passou no check remoto 240/20 e no smoke HTTP/interface. Production e os demais valores foram preservados. Não restaurar a entrada retirada a partir de listas históricas.

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). Conforme atualização de 30/11/2026, a WC Cathy de MWA/Park Way terá Júlia Rachid e Clara Ribeiro sempre juntas, exclusivamente em 04/12: ambas recebem e-mail e veem a reunião, e uma segunda família no mesmo horário é bloqueada. A antiga divisão foi substituída: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

## Lista docente conferida e política de vínculo — 19/11/2026

Lista docente vigente aplicada ao ambiente real, com retirada de Geovana da Silva Vieira conforme autorização de 24/11 e preservação de Geovana Silva Castro/JJ. As conferências anteriores de 32 entradas são históricas; não restaurar a autorização retirada. A inclusão IATE preservou a lista atual, os cinco administradores e os hashes de senha. Conferências de configuração não substituem login real de cada pessoa autorizada.

Decisão substitutiva de 19/11/2026: primeiro agendamento de aluno elegível de Park Way aceito com e-mail verificado no PTSC, sem associação prévia nos boards de alunos nem aprovação administrativa anterior. A localização foi atualizada por decisão aprovada de 26/11/2026: pesquisa parcial com no mínimo três caracteres digitados, incluindo espaços, rejeitando entrada vazia ou só com espaços, com seleção explícita da identidade oficial e dados acadêmicos mínimos, sem contatos ou reuniões de terceiros. A PTSC criada pertence ao e-mail verificado do acesso; na criação administrativa, ao contato informado/verificado. A administração confere a declaração posteriormente, pela mensagem enviada. OTP confirma posse do e-mail, não parentesco; mensagem aceita ou enviada não é aprovação automática. Falhas de entrega e divergências são acompanhadas pela escola.

A hospedagem do site não define o provedor de e-mail. Resend continua separado; ver [opções de implantação](deployment-options.md).

## Novas respostas de disponibilidade — 19/11/2026

Decisão do solicitante em 19/11/2026: **somente o main teacher do aluno realiza PTSC**. A leitura real confirmou `status` / Main Teacher nos quatro boards Park Way. Assistant/Co-teacher e colunas genéricas de pessoas não são consultados para atribuir ou substituir o principal, mesmo se estiver vazio ou sem disponibilidade. Nos dois boards IATE, `status` / Teacher representa o main teacher. A inclusão de 26/11 habilitou seus alunos com a mesma política de titularidade e sem fallback para assistant. O vínculo é relativo ao aluno, não uma classificação inferida da disponibilidade ou uma mudança de autorização de acesso.

Respostas com os dois campos Availability e observações vazios são válidas e não geram horários, inclusive para assistants. E-mail canônico único e demais campos mapeados continuam validados. Não inventar oferta nem usar horários do assistant quando o main teacher estiver sem oferta. Ter disponibilidade não atribui alunos ou concede acesso; estar sem ela não revoga login nem comprova papel de assistant.

`selectedSessions(item, key)` valida os rótulos completos e a capitalização, separando Park Way e IATE nas duas modalidades. O local do professor define a jornada; online não restringe a unidade do aluno, mas não amplia a jornada IATE para os limites de Park Way. `campusWindows` guarda janelas aprovadas por professor/período/data; `unavailableDates` registra ausências e `parkWayOnlyTeacherIds` corrige a localização de Rachid. Seleções e observações continuam exigidas. Dois locais presenciais no mesmo turno exigem correção; sexta presencial ocorre apenas em Park Way. IDs de slot, holds e conflitos continuam globais por professor/data/intervalo.

Leitura real de 19/11/2026: 31 respostas, oito sem turnos nas duas modalidades, nenhuma associação de e-mail desconhecida na inspeção; 665 slots agregados em cada uma das duas consultas. Esse total soma professores/datas e não representa oferta de uma única família. `monday:check` aprovado em `2026-11-19T17:56:34.821Z`: 15 queries, zero mutations, 255 alunos, 37 identidades docentes e zero reuniões; Main Teacher e MEETING LINK verificados por metadados. Três alunos sem main teacher e 43 sem vínculo familiar válido permanecem sem novas associações inferidas. Nenhuma mudança em boards, `.env.local`, autorizações ou demo; nenhum evento, convite ou mensagem.

## Link visível no board PTSC — 19/11/2026

Em 19/11/2026, a pedido do solicitante, foi criada **MEETING LINK**, tipo **Link**, no board PTSC `18439565900`, ID `ptsc_meet_link`, após EMAIL. Colunas e grupos existentes foram preservados; o board estava sem itens. Mapeamento obrigatório `meeting.meetUrl` acrescentado ao schema privado e ao exemplo, preservando os demais valores, credenciais, controles de escrita e `DEMO_MODE=true`. Não houve mutação de reuniões, evento, convite ou mensagem.

O repository escreve a coluna na mesma mutação do registro/checkpoint: `{url:meetUrl,text:"Google Meet"}` somente quando a reunião está `active`, `online`, com `calendarState=sent` e URL Meet válida. Nos demais casos usa `null` para limpar a coluna, incluindo criação/conferência pendente, falha/incerteza, demo, ausência de link, solicitação/recusa, presencial e cancelamento. A URL é validada antes de qualquer consulta/gravação do save. MEETING LINK é uma apresentação, não é lida como origem de evento nem substitui o JSON técnico; não editar manualmente. O sistema mantém um link por PTSC online, sem adotar link fixo por professor.

O contrato de Link usa objeto `{url,text}` ou `null` para limpeza, conforme a [API oficial Monday](https://developer.monday.com/api-reference/reference/link). A coluna já existe; o ciclo real Calendar/Meet e o WhatsBoard continuam aguardando homologação.

## Fontes dos telefones — 19/11/2026

O solicitante considera provável a conexão por QR Code, ainda sem confirmação técnica. Os destinatários foram definidos: responsável na coluna Phone do board PTSC; professor na coluna Phone do PTSC Availability. Os números ainda serão preenchidos. O reaproveitamento do WhatsBoard continua em avaliação, sem ativação de receitas ou envio homologado.

O adapter relê os telefones nas próximas consultas, sem cache de contatos e sem disparar mensagens apenas pelo preenchimento. Respostas de disponibilidade são associadas por e-mail a um único professor canônico; Phone não altera identidade, login ou consentimento. Telefone docente do RH/complemento e telefone antigo do JSON não são alternativas quando a fonte definida está vazia. Números inválidos bloqueiam a leitura para correção. Destinos já registrados na fila são imutáveis: alteração/remoção da fonte impede nova tentativa e exige revisão, sem redirecionar uma mensagem antiga. Consentimentos e homologação do canal permanecem obrigatórios.

## WhatsBoard identificado — 19/11/2026

O solicitante confirmou que o app existente no Monday é **WhatsBoard for WhatsApp**, da Momentum Apps, e considera provável que a conexão tenha sido feita por QR Code, ainda sem confirmação técnica. A documentação prevê associar uma conexão existente a outro board e acionar mensagens por receitas Monday. O reaproveitamento é candidato tecnicamente viável, sujeito à conferência da conexão da escola e à homologação do fluxo PTSC. Não houve ativação, mudança de conexão ou envio de mensagem nesta avaliação.

O gateway HTTP atual não é um adapter WhatsBoard homologado; não preencher suas variáveis com URLs ou tokens presumidos. Precisam ser confirmados gatilho por operação/destinatário, idiomas PT/EN, consentimentos, templates, falhas e comprovantes por mensagem. E-mail continua separado pelo Resend. Avaliação e fontes em [whatsboard-assessment.md](whatsboard-assessment.md).


Estado Monday em 19/11/2026: configuração privada e leitura real homologadas; board PTSC preparado. Painel da equipe usa linhas compactas e detalhes por clique. O assistente reconsulta disponibilidade a cada minuto sem renovar a seleção. Demo permanece ativo enquanto Redis, segredo e origem HTTPS aguardam configuração. Roteiro e evidências: [homologação Monday](monday-homologation.md).

Todos os segredos e chamadas externas ficam no servidor. `.env.example` reflete as variáveis lidas pelo código. Não configurar nenhum segredo `NEXT_PUBLIC_*`. Um envio isolado Resend foi recebido por Henrique, e o acesso aos metadados dos oito boards Monday foi confirmado. Esses testes parciais não homologam os fluxos completos nem ativam produção.

## Acesso da equipe

Lista inicial de administração confirmada pelo solicitante em 17/11/2026:

- `henrique.takeshi@joyful.com.br`
- `giovana.mendes@joyful.com.br`

Os dois endereços estão em `AUTHORIZED_ADMIN_EMAILS` no exemplo e na configuração local, separados por vírgula. No ambiente de implantação, aplicar essa variável no servidor/secret manager e reiniciar a aplicação após alterações. O modo real exige e-mail autorizado e senha do perfil em `/admin` e usa essa mesma lista para os e-mails administrativos de cancelamento. A lista não substitui a configuração/homologação dos serviços externos.

O demo continua usando apenas contas fictícias, incluindo `admin@example.test`, sem envio real. A lista vigente `AUTHORIZED_TEACHER_EMAILS` local/Secret Preview tem 31 e-mails únicos/31 identidades, conferidos em 24/11 após a retirada expressamente autorizada; novo Preview recompilado. Homologação real de acesso e aplicação a Production continuam pendentes. Não conceder administração apenas por domínio de e-mail ou cadastro de professor.

## Monday GraphQL

Configuração e preparação Monday autorizadas em 19/11/2026: token/schema privados preenchidos, Current Employees mapeado e leitura real aprovada. Quatro grupos e 16 Long Text foram criados; nenhum agendamento, convite ou mensagem. Homologação de operações de reserva e ativação real ainda dependem de Redis, sessão/origem e validação externa. Ver [monday-homologation.md](monday-homologation.md).

Endpoint oficial `https://api.monday.com/v2`, token no header Authorization, versão explícita em API-Version, queries com variáveis e timeout. `items_page` + `next_items_page` percorrem todos os itens, sem assumir 50/500 registros totais. A configuração declarativa está em [monday-schema.md](monday-schema.md). TEACHER é obrigatório e gravado na ordem corrigida. Erros de leitura são indisponibilidade; respostas ambíguas em mutações entram em quarentena do coordenador. Não há retry automático de `create_item` após timeout.

Usar o board de disponibilidade e o formulário nativo **já existentes**, preenchidos pelos professores. Mapear os sete campos reais e homologar a leitura de Dropdown/texto com respostas fictícias; não criar formulário paralelo. O adapter lê rótulos MWM/MWA/TTHM/TTHA e Friday Morning/Friday Afternoon e interpreta integralmente observações no padrão informado, permitindo extensão apenas online e mediante aprovação administrativa. Adicionar os dois rótulos de sexta aos Dropdowns/formulário existentes e aplicar as datas confirmadas de 01 a 04/12/2026 à configuração real, com duração fixa de 15 minutos, com 5 minutos de intervalo. As quatro sessions acadêmicas/grupos PTSC permanecem iguais. A lista de datas explicitamente vazia não oferece slots. Identidade por e-mail canônico único e nenhum contato/consentimento é sobrescrito pelo formulário. Regras em [teacher-availability.md](teacher-availability.md).

Pilotar os contratos em ambiente de teste da escola e conferir leitura e gravação no próprio Monday. O serviço exige todos os itens PTSC compatíveis com o contrato auxiliar `recordColumns`, envelope versionado com checksum dividido em partes de até 1.800 caracteres/unidades por Long Text; planejar migração de dados existentes, preservando histórico. Capacidade insuficiente bloqueia antes da mutação, sem truncar dados.

## Google Calendar e Meet

OAuth offline e leitura de metadados validados em 18/11/2026 no calendário `joyful.village233@gmail.com`: HTTP 200, `owner`, `America/Sao_Paulo` e escopo `calendar.events`. As quatro variáveis estão preenchidas localmente; o endereço do calendário foi corrigido. Não foram lidos itens de eventos nem criados eventos/convites. Meet, ciclo de reuniões e autorização duradoura ainda aguardam homologação; demo permanece ativo. Evidência e roteiro: [calendar-homologation.md](calendar-homologation.md).

PD-08 definido em 16/11/2026: usar Google Calendar API com OAuth autorizado pela conta `joyful.village233@gmail.com`. O exemplo usa o endereço como ID do calendário principal. Isso não configura as credenciais: OAuth/leitura locais foram validados em 18/11; autorização duradoura e criação real de Meet continuam pendentes. Nunca solicitar ou armazenar a senha da conta na aplicação.

Habilitar Calendar API em um projeto da escola. Usar OAuth 2.0 server-side, fluxo de autorização com consentimento e acesso offline para obter refresh token; não implementar consentimento com credenciais pessoais do desenvolvedor. Definir `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` e `GOOGLE_CALENDAR_ID` em secret manager. Configurar a conta que pode criar eventos e Google Meet no calendário escolhido. As permissões de conta/licença Workspace e política de convidados dependem da escola.

Escopo inicial a validar: `https://www.googleapis.com/auth/calendar.events` (ou o escopo mais restrito de eventos próprios quando compatível com o calendário e a conta). Não pedir Drive/Gmail. Consentimento deve ocorrer fora da interface de responsáveis, sob administração da escola. Confirmar política de convites e visibilidade de e-mails entre convidados antes de produção.

O adapter troca refresh token por access token em `oauth2.googleapis.com/token`; acessa `/calendar/v3/calendars/{id}/events`; usa timezone explícito, participantes, `conferenceDataVersion=1` e requestId determinístico. Evento tem ID hex determinístico por reunião/geração online e propriedades privadas `ptscId`/`ptscOperationId`. Repetir a mesma operação consulta o evento, sem criar outro. Remarcar faz PATCH; cancelar/tornar presencial faz DELETE e remove o link do registro. Voltar a online usa nova geração para não reutilizar evento excluído.

Google pode gerar conferência assincronamente. Nesse caso grava `pending` e ID do evento; a reconciliação posterior lê o mesmo evento. Sem credenciais ou diante de falha, não há URL inventada. Reserva permanece no Monday, com pendência visível. Convites automáticos do Google usam `sendUpdates=all` para mudanças efetivas; confirmação própria por mensagem espera Meet pronto.

Documentação: [criar eventos](https://developers.google.com/workspace/calendar/api/guides/create-events), [events.insert](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert), [recurso Event](https://developers.google.com/workspace/calendar/api/v3/reference/events).

## E-mail Resend e transportes WhatsApp

Resend é separado para OTP e notificações de e-mail. WhatsBoard for WhatsApp é o app identificado; a conexão existente está associada ao PTSC. O lote usa o novo board PTSC Notifications e exige associação própria, cadastros, gatilho e recibos, ainda pendentes. [Guia vigente](whatsboard-configuration.md).

E-mail usa `ResendMessages`. `WHATSAPP_TRANSPORT=whatsboard_draft` usa a fila idempotente do Monday e não envia mensagens; retorna pending/queueItemId. O contrato HTTPS abaixo descreve apenas a alternativa `gateway`, sem presumir compatibilidade com WhatsBoard. DRAFT e SUPERSEDED não são gatilhos nem comprovantes de envio.

Requisições usam `Authorization: Bearer <segredo>`, `Content-Type: application/json`, `Idempotency-Key`. Resposta de sucesso precisa conter:

```json
{ "accepted": true, "providerMessageId": "recibo-real-do-provedor" }
```

O gateway só pode retornar `accepted` depois de aceitação real do provedor; não é confirmação de entrega/leitura. Timeouts ou respostas ambíguas são `uncertain`; não há envio repetido às cegas. O gateway deve disponibilizar consulta administrativa de recibo pela chave idempotente. Não implementamos webhook de entrega de um fornecedor ainda desconhecido.

### E-mail

Roteiro de configuração, responsabilidades e critérios de homologação: [email-homologation.md](email-homologation.md).

`RESEND_API_KEY` e `EMAIL_FROM` configuram o adapter direto. `EMAIL_GATEWAY_URL`/`EMAIL_API_KEY` deixaram de ser usadas. A chamada oficial é `POST https://api.resend.com/emails`, com Bearer e corpo `{from,to:[destinatario],subject,text}`; sucesso exige `id` não vazio. OTP tem assunto/corpo renderizados no servidor, seis dígitos e validade de cinco minutos: PT para responsáveis/administração e EN para professores. Não há templates a cadastrar no painel. As notificações preservam `src/lib/domain/notifications.ts`.

A chave idempotente é um hash opaco da identidade do envio, separando desafio OTP e notificações por operação/destinatário. O Resend deduplica por 24 horas; não há reenvio automático de resultados incertos. `providerMessageId` das notificações aceitas é persistido no registro oficial; o campo é opcional para preservar registros antigos. `sent` indica aceitação, não entrega. A configuração local permitiu envio isolado recebido por Henrique; implantação, DNS, outros destinatários e fluxos completos continuam pendentes. Falha de OTP não cria sessão. O teste `npm.cmd run email:test -- --to <admin>` valida a configuração sem enviar; `--send` envia uma mensagem de homologação sem OTP, usando o mesmo transporte e salvando recibo em `.tmp/`.

Documentação oficial: [envio](https://resend.com/docs/api-reference/emails/send-email), [idempotência](https://resend.com/docs/dashboard/emails/idempotency-keys).

### WhatsApp

`WHATSAPP_GATEWAY_URL`, `WHATSAPP_API_TOKEN`, `WHATSAPP_SENDER_ID`, `WHATSAPP_TEMPLATE_PT`, `WHATSAPP_TEMPLATE_EN`. Payload:

```json
{
  "senderId": "identificador-oficial-configurado",
  "to": "+5561991234567",
  "template": "template-aprovado-na-meta",
  "language": "pt_BR",
  "parameters": { "text": "conteúdo das variáveis autorizadas" }
}
```

`parameters.text` é um contrato interno: o gateway deve traduzi-lo à estrutura de componentes/variáveis do template **efetivamente aprovado** pelo WhatsApp Business. Se o template exigir campos separados, ajustar o mapper antes da ativação, com testes do provedor. Não enviar texto livre fora das condições autorizadas; não há WhatsApp Web, automação pessoal ou scraping.

Consentimento do responsável é capturado na confirmação e armazenado no Monday; do professor vem do cadastro. Ausência/falso impede canal WhatsApp. Mensagens de responsáveis são PT; de professores EN, independentemente do idioma da UI. Cancelamento inclui e-mail administrativo para todos os endereços autorizados de admin. Telefone administrativo não foi presumido.

## PostgreSQL de segurança e coordenação

O backend selecionado no Preview é `COORDINATION_BACKEND=postgres`, com Neon Free e `PTSC_COORD_DATABASE_URL` privada no primário/TLS. `ptsc_coord.transient` guarda segurança/holds com expiração; `ptsc_coord.write_locks` mantém travas sem TTL. As funções PostgreSQL garantem consumo de OTP/quota e aquisição completa por token. Inicialização e prova real aprovadas, sem failover provocado ou liberação de produção. [Schema, comandos, recuperação e limites](postgres-coordination.md). Os gates são `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED`, ambos false. O Monday continua como fonte de dados de negócio.

### Redis legado, sem aprovação de produção

Contrato REST compatível com comandos Redis em array JSON e resposta `{result:...}`. `REDIS_REST_URL` deve ser HTTPS; token só no servidor. Operações GET/SET EX/NX/DEL/INCR e EVAL são necessárias. Não aprovar serviço que remova locks por eviction ou failover com perda de escrita. Chaves OTP/sessão/limites têm TTL; locks de reservas não expiram automaticamente. Processo operacional está em [architecture.md](architecture.md).

Homologar aquisição atômica em múltiplas instâncias, perda de conexão, crash/pausa de processo e recuperação antes de habilitar gravações reais. A validação local com mocks não substitui esse ensaio.

## Solicitações online e atualização progressiva — 18/11/2026

O board de disponibilidade pode começar vazio. `cache: no-store` consulta as respostas a cada leitura; sem resposta não há oferta para o professor, e submissões/alterações válidas aparecem na consulta seguinte. O painel atualiza a cada minuto e pelo botão Atualizar; o assistente consulta ao selecionar aluno/modalidade ou reabrir. Não há webhook nem publicação instantânea para um assistente já aberto. Seleção e confirmação sempre reconsultam a fonte. E-mail canônico, colunas e ausência de duplicidades continuam obrigatórios.

`POST /api/ptsc/request-online` recebe operationId, studentId, start, reason e contact; exige responsável autorizado e e-mail de contato igual ao acesso verificado. `POST /api/ptsc/review-online` recebe operationId, meetingId, requestId, expectedRevision, decision (approve/reject), teacherConfirmed e reason; exige administração. Aprovação exige confirmação da jornada do professor. Ambos usam origem, sessão, limites e bloqueios de escrita comuns.

O registro oficial ganha `onlineRequest` opcional, com intervalo de 15 minutos, contato da solicitação, motivo, estado, decisão e auditoria; status `requested`/`rejected` não ocupa a agenda. Uma proposta para reunião ativa permanece no mesmo item e preserva horário/contato atuais. Aprovação torna o item ativo online e cria slot restrito ao aluno; recusa preserva a reserva anterior. Repetições são idempotentes e conflitos incluem os cinco minutos de intervalo. A projeção do professor omite propostas/contatos/auditoria; a resposta familiar remove identidades e fingerprints administrativos.

Para extensões gerais de um professor, mapear `availability.approvedOnlineObservations` para uma coluna Text/Long Text interna, administrada pela escola e ausente do formulário público. O conteúdo usa a mesma sintaxe de turnos e horários; tanto a jornada declarada quanto a autorização devem permitir o slot. Essa coluna ainda não foi criada ou homologada no Monday. Nenhuma escrita real foi feita. Registros anteriores sem `onlineRequest` permanecem compatíveis; versões antigas da aplicação não devem ser reimplantadas após gravar os novos estados sem procedimento de migração.

## Login da equipe por senha — 18/11/2026

Equipe acessa `/admin` por e-mail autorizado e senha compartilhada do perfil; OTP de login fica restrito às famílias. `STAFF_ADMIN_PASSWORD_HASH` e `STAFF_TEACHER_PASSWORD_HASH` são hashes scrypt privados, preenchidos localmente sem expor as senhas. Provedor Resend permanece para OTP familiar, verificação de contato e notificações. Nenhuma mensagem é enviada pelo login da equipe. Permissões continuam resolvidas pelo servidor e professores permanecem em leitura. Limites, senhas fixas, autorizações e risco do compartilhamento em [staff-authentication.md](staff-authentication.md).

Senhas da equipe são fixas. Para habilitar professores, preencher `AUTHORIZED_TEACHER_EMAILS` com e-mails separados por vírgula; o cadastro canônico único continua necessário. Para promover depois, adicionar o e-mail a `AUTHORIZED_ADMIN_EMAILS`, mantendo-o na lista docente se desejado. Admin prevalece e exige a senha administrativa. Remover da lista admin devolve o papel docente quando a entrada docente/cadastro ainda forem válidos. Reiniciar todas as instâncias para aplicar; a mudança não altera o vínculo acadêmico no Monday. Demo continua com contas fictícias.
