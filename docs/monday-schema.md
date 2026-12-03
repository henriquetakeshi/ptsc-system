# Esquema Monday — configuração e homologação

## Atualização vigente — 30/11/2026

Na regra `coTeachingRules` da WC Cathy, MWA/Park Way, em 04/12/2026, `jointOnly: true` mantém Júlia Rachid e Clara Ribeiro juntas em todas as reuniões presenciais ou online. Hold e reserva ocupam as duas agendas; uma segunda família no mesmo intervalo é bloqueada. A coluna TEACHER mostra “Júlia Rachid e Clara Ribeiro”. O codec conserva o novo campo e o histórico; registros anteriores sem ele continuam legíveis. A decisão substitui a divisão antiga, sem ampliar a exceção a outras turmas/datas. [Regras, notificações e compatibilidade](co-teaching.md).

## Atualização vigente — 27/11/2026

Responsáveis podem usar **Solicitar outro horário** para **Presencial ou Online**, sempre mediante aprovação da administração. O pedido não reserva nem confirma uma reunião; a aprovação confere jornada, local presencial, conflitos e antecedência. [Regras e compatibilidade](meeting-time-requests.md). Exceção pontual: Ana Júlia, 01/12, presencial em Park Way, **13:30–13:45 e 13:45–14:00**, consecutivos somente para dois alunos do mesmo e-mail verificado. [Detalhes](exceptional-in-person-slots.md).


## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Configuração vigente após abertura — 25/11/2026

Production publicada com e-mail e gates habilitados; Preview separado, protegido e com gravações false. WhatsApp draft-only permanece pendente. `cancelledGroupId` opcional aponta para o grupo `topics`, agora Canceladas (histórico), separado dos quatro IDs de `groups`. Não incluir esse campo por suposição em outro board: criar/conferir o grupo e ajustar o ambiente correspondente. O adaptador preserva o mesmo item, verifica respostas e mantém locks em caso de escrita incerta. Schemas anteriores sem esse campo continuam compatíveis. Ver [cancelamento e confirmação](cancellations-and-confirmations.md).

## Registro histórico de infraestrutura — 25/11/2026

Neon PostgreSQL Free foi criado após aceite dos termos e conectado somente ao Preview. `COORDINATION_BACKEND=postgres` usa estado transitório e locks persistentes; o Monday continua sendo a fonte oficial dos dados de negócio. A prova real de dois processos, OTP, quotas, crash e recuperação passou com limpeza sintética verificada. `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem false; Redis anterior preservado. Detalhes e limites: [coordenação PostgreSQL](postgres-coordination.md).

O lote WhatsBoard usa exclusivamente **PTSC Notifications**, com 22 variáveis Text e um item por entrega. FORMAT PT, FORMAT EN e PREVIOUS TIME pertencem a esse board, não ao PTSC original. Catálogo completo com nomes e instruções: [templates em lote](whatsboard-templates-todos.md). Associação da fila à conexão, cadastro completo, receitas e recibos seguem pendentes; somente rascunhos foram gravados, sem envio WhatsApp.

O solicitante confirmou o recebimento dos e-mails nas duas contas de teste. T01 passou a terminar na orientação para ignorar código não solicitado, sem “See you soon”; os demais templates foram preservados. A homologação real usa cinco boards privados com pessoas fictícias e apenas os contatos autorizados. O registro Monday foi corrigido para envelope v2 gzip/Base64 após o provedor remover um espaço de borda; leitura v1 íntegra preservada. Relatório sanitizado em `.tmp/nov24/live-integration-report.json`; resultados finais nos registros de testes. Os trechos datados anteriores abaixo são históricos e cedem a esta atualização.

## Estado vigente — 24/11/2026

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). A WC Cathy de MWA/Park Way usa Júlia Rachid e, exclusivamente em 04/12, Clara Ribeiro Oliveira no atendimento conjunto/dividido: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

## Primeiro agendamento pelo e-mail PTSC — 19/11/2026

Decisão substitutiva de 19/11/2026: primeiro agendamento de aluno elegível de Park Way aceito com e-mail verificado no PTSC, sem associação prévia nos boards de alunos nem aprovação administrativa anterior. A localização foi atualizada por decisão aprovada de 26/11/2026: pesquisa parcial com no mínimo três caracteres digitados, incluindo espaços, rejeitando entrada vazia ou só com espaços, com seleção explícita da identidade oficial e dados acadêmicos mínimos, sem contatos ou reuniões de terceiros. A PTSC criada pertence ao e-mail verificado do acesso; na criação administrativa, ao contato informado/verificado. A administração confere a declaração posteriormente, pela mensagem enviada. OTP confirma posse do e-mail, não parentesco; mensagem aceita ou enviada não é aprovação automática. Falhas de entrega e divergências são acompanhadas pela escola.

Reuniões existentes permanecem restritas ao titular e aos perfis autorizados. Uma busca, um e-mail legado no cadastro do aluno ou alteração de contato não transfere titularidade. Novo contato diferente exige prova OTP. O bootstrap não lista todo o cadastro: usa sugestões legadas e PTSCs próprias; pesquisa parcial com três caracteres, incluindo espaços, permite encontrar novos alunos elegíveis. Não se atualizam automaticamente os e-mails nos boards de alunos. A política também permite solicitação presencial ou online inicial sem pré-vínculo; aprovação do horário continua administrativa. IATE, main teacher, concorrência, prioridade de cinco minutos, prazos e demais regras permanecem aplicados.

## Main Teacher e localização na disponibilidade — 19/11/2026

Decisão do solicitante em 19/11/2026: **somente o main teacher do aluno realiza PTSC**. A leitura real confirmou `status` / Main Teacher nos quatro boards Park Way. Assistant/Co-teacher e colunas genéricas de pessoas não são consultados para atribuir ou substituir o principal, mesmo se estiver vazio ou sem disponibilidade. Nos dois boards IATE, `status` / Teacher representa o main teacher. A inclusão de 26/11 habilitou seus alunos com a mesma política de titularidade e sem fallback para assistant. O vínculo é relativo ao aluno, não uma classificação inferida da disponibilidade ou uma mudança de autorização de acesso.

O nome lógico `student.teacherId` continua igual e significa o main teacher. Nenhuma coluna nova ou mudança do schema privado foi necessária; os IDs já apontavam à fonte correta. O comando `monday:check` agora confere também o título Main Teacher para os quatro boards Park Way.

Respostas com os dois campos Availability e observações vazios são válidas e não geram horários, inclusive para assistants. E-mail canônico único e demais campos mapeados continuam validados. Não inventar oferta nem usar horários do assistant quando o main teacher estiver sem oferta. Ter disponibilidade não atribui alunos ou concede acesso; estar sem ela não revoga login nem comprova papel de assistant.

`selectedSessions(item, key)` valida os rótulos completos e a capitalização, separando Park Way e IATE nas duas modalidades. O local do professor define a jornada; online não restringe a unidade do aluno, mas não amplia a jornada IATE para os limites de Park Way. `campusWindows` guarda janelas aprovadas por professor/período/data; `unavailableDates` registra ausências e `parkWayOnlyTeacherIds` corrige a localização de Rachid. Seleções e observações continuam exigidas. Dois locais presenciais no mesmo turno exigem correção; sexta presencial ocorre apenas em Park Way. IDs de slot, holds e conflitos continuam globais por professor/data/intervalo.

Rótulos desconhecidos, repetição do mesmo turno/local e observações inválidas continuam gerando erro. Observações permanecem no padrão canônico e são integralmente validadas; não são descartadas para liberar o período integral. Observações IATE são validadas e cruzadas com as janelas aprovadas, sem descartar restrições ou liberar oferta sem seleção.

## MEETING LINK — contrato vigente

Em 19/11/2026, a pedido do solicitante, foi criada **MEETING LINK**, tipo **Link**, no board PTSC `18439565900`, ID `ptsc_meet_link`, após EMAIL. Colunas e grupos existentes foram preservados; o board estava sem itens. Mapeamento obrigatório `meeting.meetUrl` acrescentado ao schema privado e ao exemplo, preservando os demais valores, credenciais, controles de escrita e `DEMO_MODE=true`. Não houve mutação de reuniões, evento, convite ou mensagem.

O repository escreve a coluna na mesma mutação do registro/checkpoint: `{url:meetUrl,text:"Google Meet"}` somente quando a reunião está `active`, `online`, com `calendarState=sent` e URL Meet válida. Nos demais casos usa `null` para limpar a coluna, incluindo criação/conferência pendente, falha/incerteza, demo, ausência de link, solicitação/recusa, presencial e cancelamento. A URL é validada antes de qualquer consulta/gravação do save. MEETING LINK é uma apresentação, não é lida como origem de evento nem substitui o JSON técnico; não editar manualmente. O sistema mantém um link por PTSC online, sem adotar link fixo por professor.

O título e o tipo foram conferidos no Monday; a ordem acima é lógica. A posição física de TEACHER ainda segue a pendência anterior. O contrato de atualização/limpeza foi conferido na [documentação oficial Link](https://developer.monday.com/api-reference/reference/link). A coluna é obrigatória em novas configurações do repository. Aplicar esse mapeamento também na implantação e reiniciar a instância que tenha carregado o schema anterior.

## PTSC TIME — projeção para templates WhatsBoard

Em 24/11/2026 foi criada `PTSC TIME`, tipo **Text**, ID `text_mm9dmesq`, no PTSC. O solicitante informou que `TIME`, tipo Hour, não aparecia no editor de templates; após a criação, confirmou a nova variável. O mapeamento opcional `meeting.timeText` aponta à coluna auxiliar; configurações anteriores sem esse mapeamento continuam válidas. O exemplo inclui um placeholder para a coluna. Quando configurada, a projeção é escrita na mesma mutation de cada criação/atualização, com `HH:mm – HH:mm` obtido de start/end em America/Sao_Paulo; exemplo `09:30 – 09:45`. A remarcação atualiza ambos os horários. O cancelamento conserva o intervalo, necessário ao aviso de cancelamento.

TIME continua Hour e recebe somente o início; não foi renomeada, convertida ou substituída. PTSC TIME não é lida como fonte de agenda, não atribui participantes e não dispara envio por si só. O construtor impede mapear a auxiliar sobre uma coluna de negócio ou recordColumns, evitando sobrescrever TIME, contatos ou histórico. O board estava vazio na preparação, sem backfill. O teste de leitura confere os metadados TIME/Hour, PTSC TIME/Text e MEETING LINK/Link; não grava itens.

## Fontes de contato vigentes — 19/11/2026

O solicitante considera provável a conexão por QR Code, ainda sem confirmação técnica. Os destinatários foram definidos: responsável na coluna Phone do board PTSC; professor na coluna Phone do PTSC Availability. Os números ainda serão preenchidos. O reaproveitamento do WhatsBoard continua em avaliação, sem ativação de receitas ou envio homologado.

O adapter relê os telefones nas próximas consultas, sem cache de contatos e sem disparar mensagens apenas pelo preenchimento. Respostas de disponibilidade são associadas por e-mail a um único professor canônico; Phone não altera identidade, login ou consentimento. Telefone docente do RH/complemento e telefone antigo do JSON não são alternativas quando a fonte definida está vazia. Números inválidos bloqueiam a leitura para correção. Destinos já registrados na fila são imutáveis: alteração/remoção da fonte impede nova tentativa e exige revisão, sem redirecionar uma mensagem antiga. Consentimentos e homologação do canal permanecem obrigatórios.

Mapeamento real: responsável `18439565900` / `phone_mm92enrx`; professor `18439558509` / `phone_mm906wgj`. A leitura da PTSC usa a coluna visível Phone mesmo se o JSON técnico contiver um número anterior. O armazenamento técnico aceita contato de reunião sem telefone; novas operações continuam exigindo telefone válido. Para limpar a coluna Phone em `change_multiple_column_values`, o payload usa `null`, conforme a API oficial Monday. Nenhum board ou `.env.local` foi alterado nesta revisão.

## Escopo de agendamento vigente — Park Way e IATE

A decisão de 26/11/2026 habilita Park Way e IATE no mesmo sistema. Os seis boards são preservados: quatro Park Way e os dois IATE 8246189852/8344577284. Os grupos PTSC continuam por session, sem novos boards separados. A unidade acadêmica e o local presencial são validados separadamente; as janelas aprovadas e os bindings canônicos foram aplicados ao schema privado.

Famílias pesquisam alunos das duas unidades, com seleção explícita por ID; consulta e gerenciamento continuam limitados à titularidade. Disponibilidade, hold, confirmação, remarcação, modalidade e solicitação/aprovação presencial ou online revalidam a fonte no servidor. Presencial utiliza o local da unidade de terça a quinta; na sexta, alunos IATE podem usar Park Way conforme seleção docente. Online acompanha a jornada do professor, sem restrição pela unidade do aluno. Ausência confirmada bloqueia também exceções presenciais ou online. Conflitos e travas por professor são globais; cancelamentos preservam o registro e o histórico.

Campanha, sessions acadêmicas, duração de quinze minutos, intervalo mínimo de cinco minutos, titularidade e prioridade temporária foram preservados. A pesquisa e o demo incluem as duas unidades com identidades distintas e seleção explícita. O local presencial acompanha a política da unidade e da sexta em Park Way. O ambiente local permanece demonstrativo; Production está publicada com os dados Monday e configurações aprovadas, sem alterar hashes ou listas nesta inclusão.


**Estado vigente em 19/11/2026:** configuração e preparação autorizadas e leitura real aprovada. Token/schema privados preenchidos, quatro grupos e 16 Long Text criados. Aplicação ainda em demo por dependências de implantação. Ver [monday-homologation.md](monday-homologation.md) e [mapa conferido](monday-live-map.json). O relato anterior abaixo é histórico e não representa mais o estado da implementação.

**Situação em 17/11/2026:** IDs reais recebidos e leitura de metadados confirmada em [monday-access-check.md](monday-access-check.md). A configuração da integração aguarda as confirmações do solicitante. O schema abaixo continua sendo contrato/exemplo, sem ativação de IDs/token reais.

Registro histórico de 17/11/2026, anterior à preparação de 19/11: os IDs reais dos oito boards informados foram recebidos e tiveram acesso aos metadados confirmado; IDs/tipos de coluna, grupos, relações e cadastro canônico de professores ainda não haviam sido conferidos. O JSON em `monday-schema.example.json` mantém placeholders explícitos para novas instalações; o mapeamento real aprovado e verificado em 19/11 está privadamente em `MONDAY_SCHEMA_JSON`, API `2026-10`. Token somente no servidor. A preparação de colunas/grupos não homologa a escrita de reuniões.

## Board PTSC

**Correção recebida do solicitante em 13/11/2026:** inserir TEACHER entre STUDENT e PARENT. A ordem obrigatória de visualização é:

| Ordem lógica | Título | Tipo mapeado no board atual | Chave lógica |
| --- | --- | --- | --- |
| 1 | STUDENT | Text (item name também é nome oficial do aluno) | `student` |
| 2 | TEACHER | Text, nome oficial do professor | `teacher` |
| 3 | PARENT | Text | `parent` |
| 4 | SESSION | Dropdown (rótulos acadêmicos existentes) | `session` |
| 5 | DATE | Date | `date` |
| 6 | TIME | Hour, HH:mm Brasília | `time` |
| 7 | FORMAT | Dropdown, `IN PERSON` ou `ONLINE` | `format` |
| 8 | PHONE NUMBER | Phone, country BR/E.164 | `phone` |
| 9 | EMAIL | Email | `email` |
| 10 | MEETING LINK | Link, URL e rótulo Google Meet | `meetUrl` |

Agrupar por sessions MWM, MWA, TTHM e TTHA. `groups` mapeia essas sessions aos IDs reais dos grupos; não se supõe que título e ID sejam iguais. A escola aprova tipos e ordem. Se forem usados outros tipos (por exemplo Status para FORMAT), o encoder deve ser adaptado e homologado antes de ativar gravações.

As dezesseis colunas auxiliares `recordColumns`, criadas com autorização em 19/11/2026, Long Text ordenadas, contêm o contrato completo serializado da reunião: `studentId`, `teacherId`, `slotId`, `ownerEmail`, contato/consentimento, `start`/`end` ISO com offset, modalidade, status, motivo opcional, revisão, histórico de operações, `eventId`, `meetUrl`, estado Calendar e outbox de mensagens. É armazenamento **no próprio Monday**, não um banco paralelo. A criação foi verificada; capacidade e escrita de registros ainda exigem homologação. Identidades nunca são deduzidas por nome.

Cada Long Text Monday tem limite oficial de **2.000 caracteres**. Envelope v2 usa gzip/Base64 e checksum do JSON original, dividido em partes de até **1.800 unidades UTF-16**. Isso evita a perda de espaços nas bordas observada no provedor e reduz a repetição dos textos de notificação. A leitura aceita v1 íntegro/v2, limita a descompressão a 1 MiB e valida Zod/checksum. Todas as partes mudam na mesma mutation; as restantes são limpas. Dezesseis colunas oferecem até 28.800 unidades do envelope; até 64 podem ser configuradas. Falta de capacidade gera `MONDAY_CAPACITY` antes da mutação, sem truncar histórico. Registros corrompidos bloqueiam; não se adivinha o conteúdo. Homologar volume máximo e retenção antes da produção. Não reimplantar leitor anterior ao v2, a `integrationOperationId`, aos snapshots de template ou a `superseded`. [Contrato de Long Text](https://developer.monday.com/api-reference/reference/long-text).

O nome TEACHER é sempre obtido do board de professores pela identidade estável, nunca aceito do navegador. A criação usa `create_item`; atualizações usam `change_multiple_column_values` com variáveis GraphQL, JSON escapado e tipos adequados. Não excluir itens em cancelamento. Após `create_item`, o ID retornado pelo Monday passa a ser o ID do domínio.

## Alunos e professores

Boards de alunos por campus/session. O item fornece ID global e nome oficial; `teacherId` deve resolver para exatamente um item do board de professores. Pode ser Text de ID ou Board Relation único; relações múltiplas/ambíguas são bloqueadas. O adapter consulta `BoardRelationValue.linked_item_ids`, pois versões recentes podem retornar `value: null` nessas colunas. `guardianEmails` contém e-mails legados de responsáveis (separados por vírgula, ponto e vírgula ou nova linha), usados como sugestões de exibição. A política substitutiva de 19/11 dispensa essa associação para o primeiro agendamento; o e-mail verificado no PTSC vira titular do novo registro e a conferência é posterior por mensagem. Nome não transfere acesso a reuniões existentes. [Contrato de relações](https://developer.monday.com/api-reference/reference/connect).

Professores: nome e e-mails no cadastro canônico; telefone exclusivamente em Phone do PTSC Availability, vinculado por e-mail único, e consentimento WhatsApp separado. A configuração legada `teacher.phone` não é consultada nem usada como alternativa. No contrato inicial `whatsappConsent` é Text literal `true`/`false`, não um Status/Checkbox presumido. A leitura só ativa o consentimento quando o valor é explicitamente `true`. Migrar ao tipo institucional exige adaptar o decoder.

## Board de disponibilidade existente

O solicitante confirmou que o board e o formulário nativo Monday já estão prontos. Professores preenchem o formulário; o sistema lê o board, sem recriá-los. Estrutura confirmada:

| Campo | Tipo/contrato informado | Chave lógica |
| --- | --- | --- |
| Teacher name | Nome do professor; confirmar se é nome do item ou coluna | `teacherName` |
| In-person Availability | Dropdown múltiplo: MWM, MWA, TTHM, TTHA, Friday Morning, Friday Afternoon | `inPersonAvailability` |
| In-person Observations | Texto no padrão `MWA (13:30 - 16:30)` | `inPersonObservations` |
| Online Availability | Dropdown múltiplo: MWM, MWA, TTHM, TTHA, Friday Morning, Friday Afternoon | `onlineAvailability` |
| Online Observations | Texto no mesmo padrão | `onlineObservations` |
| Phone | Telefone informado; homologar tipo real | `phone` |
| Email | E-mail que resolve um professor canônico; homologar tipo real | `email` |

Um item é uma resposta do professor, convertida pelo adapter em vários slots. `teacherName: "$name"` lê o nome do item; caso seja uma coluna própria, configurar seu ID. Não adicionar colunas de início/fim/campus para satisfazer o contrato anterior. O e-mail resolve exatamente um ID do board de professores, sem dedução pelo nome. Contatos/consentimentos canônicos não são sobrescritos pelo formulário.

MW corresponde a segunda/quarta; TTH a terça/quinta. Friday Morning e Friday Afternoon correspondem somente à sexta. Morning: 09:30–12:00; afternoon: 15:30–18:00. Os dois nomes completos de sexta devem ser adicionados aos Dropdowns/formulário existentes e homologados. São turnos de disponibilidade; não alteram sessions de alunos, seus boards ou os quatro grupos PTSC. Observações substituem o período indicado: presencial permite apenas redução, online permite redução; extensão exige autorização administrativa interna, inclusive `Friday Afternoon (13:30 - 16:30)`. Texto fora do padrão exige correção, sem descartar limitações. O Dropdown é lido por rótulo, não por ID interno da opção. [Contrato oficial](https://developer.monday.com/api-reference/reference/dropdown).

Campanha confirmada: **01 a 04/12/2026, inclusive**. O exemplo configura `availabilitySchedule.dates` com `2026-12-01`, `2026-12-02`, `2026-12-03` e `2026-12-04`, e `slotMinutes: 15` e `gapMinutes: 5`. O período começa na terça e termina na sexta; não acrescentar segunda-feira. Sem datas explicitamente configuradas, não há oferta. A disponibilidade do professor é independente da session do aluno. Reservas ativas de qualquer session/modalidade/unidade bloqueiam sobreposições. Todas as reuniões presenciais são no espaço físico da Joyful Village; unidade do aluno não é local nem restrição do slot.

Regras completas, sintaxe, exemplos, erros e homologação em [teacher-availability.md](teacher-availability.md).

## Exemplo fictício de payload

Nomes `col_*` abaixo são apenas exemplos, não IDs reais:

```json
{
  "col_student": "Ana Clara Exemplo",
  "col_teacher": "Clara Example",
  "col_parent": "Marina de Exemplo",
  "col_session": "MWM",
  "col_date": { "date": "2026-11-16" },
  "col_time": "13:30",
  "col_format": "online",
  "col_phone": { "phone": "+5561991234567", "countryShortName": "BR" },
  "col_email": { "email": "familia@example.test", "text": "familia@example.test" },
  "col_record_01": { "text": "primeiros até 1800 caracteres do envelope versionado" },
  "col_record_02": { "text": "próxima parte; demais colunas seguem na ordem configurada" }
}
```

## Checklist de homologação

- Validar oito combinações de campus/session ou mapear somente as existentes com decisão da escola.
- Confirmar vínculo professor e responsável, homônimos, grupos, nove campos originais e MEETING LINK adicional.
- Mapear e homologar os sete campos do board/formulário já existentes; incluir os dois turnos de sexta, conferir e-mails únicos e observações; aplicar as quatro datas confirmadas e blocos de 15 minutos, com 5 minutos de intervalo na configuração real. Aprovar contratos auxiliares e consentimentos, sem recriar o formulário.
- Importar registros legados para o contrato `recordColumns` antes de habilitar; item sem contrato não é ignorado. Aprovar quantidade de partes e plano de ampliação antes do limite.
- Testar paginação, permissões, tipos e limites com conta de teste Monday, sem dados pessoais em logs.
- Desativar writers externos ao protocolo ou integrá-los ao coordenador; testar dois servidores simultâneos.
- Validar tamanho/retenção de histórico/outbox e plano de arquivamento no próprio Monday.

Referências técnicas: [Items](https://developer.monday.com/api-reference/reference/items), [paginação](https://developer.monday.com/api-reference/reference/next-items-page), [tipos de colunas](https://developer.monday.com/api-reference/reference/column-types-reference).

## Solicitações online e atualização progressiva — 18/11/2026

O board de disponibilidade pode começar vazio. `cache: no-store` consulta as respostas a cada leitura; sem resposta não há oferta para o professor, e submissões/alterações válidas aparecem na consulta seguinte. O painel atualiza a cada minuto e pelo botão Atualizar; o assistente consulta ao selecionar aluno/modalidade ou reabrir. Não há webhook nem publicação instantânea para um assistente já aberto. Seleção e confirmação sempre reconsultam a fonte. E-mail canônico, colunas e ausência de duplicidades continuam obrigatórios.

`POST /api/ptsc/request-online` recebe operationId, studentId, start, format (in_person/online; online quando omitido), reason e contact; exige responsável autorizado e e-mail de contato igual ao acesso verificado. `POST /api/ptsc/review-online` recebe operationId, meetingId, requestId, expectedRevision, decision (approve/reject), teacherConfirmed e reason; exige administração. Aprovação exige confirmação da jornada do professor. Ambos usam origem, sessão, limites e bloqueios de escrita comuns.

O registro oficial ganha `onlineRequest` opcional, com intervalo de 15 minutos, contato da solicitação, motivo, estado, decisão e auditoria; status `requested`/`rejected` não ocupa a agenda. Uma proposta para reunião ativa permanece no mesmo item e preserva horário/contato atuais. Aprovação torna o item ativo na modalidade solicitada, registra o local presencial quando aplicável e cria slot restrito ao aluno; recusa preserva a reserva anterior. Repetições são idempotentes e conflitos incluem os cinco minutos de intervalo. A projeção do professor omite propostas/contatos/auditoria; a resposta familiar remove identidades e fingerprints administrativos.

Para extensões gerais de um professor, mapear `availability.approvedOnlineObservations` para uma coluna Text/Long Text interna, administrada pela escola e ausente do formulário público. O conteúdo usa a mesma sintaxe de turnos e horários; tanto a jornada declarada quanto a autorização devem permitir o slot. Essa coluna ainda não foi criada ou homologada no Monday. Nenhuma escrita real foi feita. Registros anteriores sem `onlineRequest` permanecem compatíveis; versões antigas da aplicação não devem ser reimplantadas após gravar os novos estados sem procedimento de migração.
