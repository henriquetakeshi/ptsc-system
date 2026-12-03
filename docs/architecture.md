# Arquitetura e operação

## Meet aberto e Pluga descartado — 01/12/2026

Meet aberto por posse do link publicado em 01/12/2026: Production `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`, READY. Dezoito salas online existentes corrigidas e relidas OPEN/ALL, zero falhas e links originais preservados; zero gravações de negócio Monday/Calendar ou notificações na correção retroativa. Novos agendamentos usam a mesma conferência. Check local/remoto: 383 testes/30 arquivos, TypeScript, lint e build aprovados. O solicitante confirmou entrada direta sem organizador. Pluga definitivamente descartado; WhatsApp pendente e Resend operacional. Esta decisão substitui instruções históricas incompatíveis abaixo. [Relatório e procedimento](meet-open-access.md).


## Atualização vigente — 27/11/2026

Responsáveis podem usar **Solicitar outro horário** para **Presencial ou Online**, sempre mediante aprovação da administração. O pedido não reserva nem confirma uma reunião; a aprovação confere jornada, local presencial, conflitos e antecedência. [Regras e compatibilidade](meeting-time-requests.md). Exceção pontual: Ana Júlia, 01/12, presencial em Park Way, **13:30–13:45 e 13:45–14:00**, consecutivos somente para dois alunos do mesmo e-mail verificado. [Detalhes](exceptional-in-person-slots.md).


## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Publicação vigente — 25/11/2026

Production em ptsc.joyful.com.br com PostgreSQL exclusivo; Monday é a fonte oficial. Gates habilitados somente em Production por autorização expressa de abertura com e-mail; WhatsApp draft-only. Nova API de manutenção autenticada e páginas informativas PT/EN; referência pública por solicitação no assunto OTP, sem mudar quotas ou expor desafio. Ver [registro da publicação](production-release-2026-11-25.md). Descrições anteriores de implantação ainda não realizada são históricas.

## Atualização vigente — 25/11/2026

Neon PostgreSQL Free foi criado após aceite dos termos e conectado somente ao Preview. `COORDINATION_BACKEND=postgres` usa estado transitório e locks persistentes; o Monday continua sendo a fonte oficial dos dados de negócio. A prova real de dois processos, OTP, quotas, crash e recuperação passou com limpeza sintética verificada. `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem false; Redis anterior preservado. Detalhes e limites: [coordenação PostgreSQL](postgres-coordination.md).

O lote WhatsBoard usa exclusivamente **PTSC Notifications**, com 22 variáveis Text e um item por entrega. FORMAT PT, FORMAT EN e PREVIOUS TIME pertencem a esse board, não ao PTSC original. Catálogo completo com nomes e instruções: [templates em lote](whatsboard-templates-todos.md). Associação da fila à conexão, cadastro completo, receitas e recibos seguem pendentes; somente rascunhos foram gravados, sem envio WhatsApp.

O solicitante confirmou o recebimento dos e-mails nas duas contas de teste. T01 passou a terminar na orientação para ignorar código não solicitado, sem “See you soon”; os demais templates foram preservados. A homologação real usa cinco boards privados com pessoas fictícias e apenas os contatos autorizados. O registro Monday foi corrigido para envelope v2 gzip/Base64 após o provedor remover um espaço de borda; leitura v1 íntegra preservada. Relatório sanitizado em `.tmp/nov24/live-integration-report.json`; resultados finais nos registros de testes. Os trechos datados anteriores abaixo são históricos e cedem a esta atualização.

## Estado vigente — 24/11/2026

Correção posterior de 24/11: `PTSC TIME` (Texto, `text_mm9dmesq`) é a variável de horário do WhatsBoard; `TIME` continua Hour. O solicitante confirmou a nova variável após recarregar. O sistema grava o intervalo completo junto do registro, e o template foi corrigido para `{{PTSC TIME}}`. Check local/remoto atualizado: **242 testes/vinte arquivos**, TypeScript, lint e build aprovados; Preview protegido e smoke aprovados. Leitura Monday atual: quinze queries/zero mutations, 822 slots em cada consulta, zero reuniões. Os quinze E2E anteriores não foram repetidos nesta correção do adaptador. Sem envio real de WhatsApp.

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). Conforme atualização de 30/11/2026, a WC Cathy de MWA/Park Way terá Júlia Rachid e Clara Ribeiro sempre juntas, exclusivamente em 04/12: ambas recebem e-mail e veem a reunião, e uma segunda família no mesmo horário é bloqueada. A antiga divisão foi substituída: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

## Preparação de infraestrutura — 23/11/2026

Adicionados `infra:init`, `infra:check` e `redis:check`, sem alterar o protocolo de produção. O primeiro inicializa privadamente somente segredo vazio; o segundo informa configuração sanitizada sem rede. O terceiro compila os adaptadores reais em dois workers isolados: `--prepare` verifica inicialização sem rede; `--run` testa apenas chaves sintéticas, sem importar integrações de negócio, e limpa somente essas chaves após encerrar os processos. A preparação passou; Redis real, garantias de failover/consistência e recuperação operacional continuam pendentes. Presença de REST/Lua não aprova o serviço para coordenação. Nenhuma flag é habilitada pelos comandos. Segredo local já inicializado; faltam Redis e origem HTTPS. Ver [roteiro e limitações](infrastructure-homologation.md).

## Primeiro agendamento pelo e-mail PTSC — 19/11/2026

Decisão substitutiva de 19/11/2026: primeiro agendamento de aluno elegível de Park Way aceito com e-mail verificado no PTSC, sem associação prévia nos boards de alunos nem aprovação administrativa anterior. A localização foi atualizada por decisão aprovada de 26/11/2026: pesquisa parcial com no mínimo três caracteres digitados, incluindo espaços, rejeitando entrada vazia ou só com espaços, com seleção explícita da identidade oficial e dados acadêmicos mínimos, sem contatos ou reuniões de terceiros. A PTSC criada pertence ao e-mail verificado do acesso; na criação administrativa, ao contato informado/verificado. A administração confere a declaração posteriormente, pela mensagem enviada. OTP confirma posse do e-mail, não parentesco; mensagem aceita ou enviada não é aprovação automática. Falhas de entrega e divergências são acompanhadas pela escola.

Reuniões existentes permanecem restritas ao titular e aos perfis autorizados. Uma busca, um e-mail legado no cadastro do aluno ou alteração de contato não transfere titularidade. Novo contato diferente exige prova OTP. O bootstrap não lista todo o cadastro: usa sugestões legadas e PTSCs próprias; pesquisa parcial com três caracteres, incluindo espaços, permite encontrar novos alunos elegíveis. Não se atualizam automaticamente os e-mails nos boards de alunos. A política também permite solicitação presencial ou online inicial sem pré-vínculo; aprovação do horário continua administrativa. IATE, main teacher, concorrência, prioridade de cinco minutos, prazos e demais regras permanecem aplicados.

## Atribuição principal e localização por modalidade — 19/11/2026

Decisão do solicitante em 19/11/2026: **somente o main teacher do aluno realiza PTSC**. A leitura real confirmou `status` / Main Teacher nos quatro boards Park Way. Assistant/Co-teacher e colunas genéricas de pessoas não são consultados para atribuir ou substituir o principal, mesmo se estiver vazio ou sem disponibilidade. Nos dois boards IATE, `status` / Teacher representa o main teacher. A inclusão de 26/11 habilitou seus alunos com a mesma política de titularidade e sem fallback para assistant. O vínculo é relativo ao aluno, não uma classificação inferida da disponibilidade ou uma mudança de autorização de acesso.

Respostas com os dois campos Availability e observações vazios são válidas e não geram horários, inclusive para assistants. E-mail canônico único e demais campos mapeados continuam validados. Não inventar oferta nem usar horários do assistant quando o main teacher estiver sem oferta. Ter disponibilidade não atribui alunos ou concede acesso; estar sem ela não revoga login nem comprova papel de assistant.

`selectedSessions(item, key)` valida os rótulos completos e a capitalização, separando Park Way e IATE nas duas modalidades. O local do professor define a jornada; online não restringe a unidade do aluno, mas não amplia a jornada IATE para os limites de Park Way. `campusWindows` guarda janelas aprovadas por professor/período/data; `unavailableDates` registra ausências e `parkWayOnlyTeacherIds` corrige a localização de Rachid. Seleções e observações continuam exigidas. Dois locais presenciais no mesmo turno exigem correção; sexta presencial ocorre apenas em Park Way. IDs de slot, holds e conflitos continuam globais por professor/data/intervalo.

Rótulos desconhecidos, repetição do mesmo turno/local e observações inválidas continuam gerando erro. Observações permanecem no padrão canônico e são integralmente validadas; não são descartadas para liberar o período integral. Observações IATE são validadas e cruzadas com as janelas aprovadas, sem descartar restrições ou liberar oferta sem seleção.

A checagem de disponibilidade/reserva já exige slot.teacherId igual ao main teacher do aluno, inclusive sob trava. Não foi introduzido um papel global de assistant nem alterada a política de login. Os testes comprovam que disponibilidade de outra pessoa não pode substituir o principal.

## Projeção do Meet no Monday — 19/11/2026

Em 19/11/2026, a pedido do solicitante, foi criada **MEETING LINK**, tipo **Link**, no board PTSC `18439565900`, ID `ptsc_meet_link`, após EMAIL. Colunas e grupos existentes foram preservados; o board estava sem itens. Mapeamento obrigatório `meeting.meetUrl` acrescentado ao schema privado e ao exemplo, preservando os demais valores, credenciais, controles de escrita e `DEMO_MODE=true`. Não houve mutação de reuniões, evento, convite ou mensagem.

O repository escreve a coluna na mesma mutação do registro/checkpoint: `{url:meetUrl,text:"Google Meet"}` somente quando a reunião está `active`, `online`, com `calendarState=sent` e URL Meet válida. Nos demais casos usa `null` para limpar a coluna, incluindo criação/conferência pendente, falha/incerteza, demo, ausência de link, solicitação/recusa, presencial e cancelamento. A URL é validada antes de qualquer consulta/gravação do save. MEETING LINK é uma apresentação, não é lida como origem de evento nem substitui o JSON técnico; não editar manualmente. O sistema mantém um link por PTSC online, sem adotar link fixo por professor.

A finalização Calendar existente salva o resultado antes de notificar; esse checkpoint publica o link confirmado no campo visível. Eventos assíncronos permanecem sem link visível até reconciliação. O registro técnico já contém `meetUrl`; não houve mudança de envelope ou criação de outro armazenamento. Leitura de metadados real e testes de payload passaram, sem teste de escrita de itens.

## Fontes de telefone e reconciliação — 19/11/2026

O solicitante considera provável a conexão por QR Code, ainda sem confirmação técnica. Os destinatários foram definidos: responsável na coluna Phone do board PTSC; professor na coluna Phone do PTSC Availability. Os números ainda serão preenchidos. O reaproveitamento do WhatsBoard continua em avaliação, sem ativação de receitas ou envio homologado.

O adapter relê os telefones nas próximas consultas, sem cache de contatos e sem disparar mensagens apenas pelo preenchimento. Respostas de disponibilidade são associadas por e-mail a um único professor canônico; Phone não altera identidade, login ou consentimento. Telefone docente do RH/complemento e telefone antigo do JSON não são alternativas quando a fonte definida está vazia. Números inválidos bloqueiam a leitura para correção. Destinos já registrados na fila são imutáveis: alteração/remoção da fonte impede nova tentativa e exige revisão, sem redirecionar uma mensagem antiga. Consentimentos e homologação do canal permanecem obrigatórios.

`MondayApiRepository.snapshot()` projeta Phone do PTSC e Phone do Availability; `teachers()` não solicita Phone de Current Employees. O telefone visível da PTSC prevalece sobre o contato antigo do registro técnico. `monday-record.ts` aceita telefone vazio somente no contato persistido da reunião; `contactSchema` de operações e solicitações continua exigindo telefone válido. Campo vazio é salvo como `null` na coluna Phone, sem reutilizar o telefone do RH ou do registro antigo. O envelope técnico mantém a versão, mas leitores antigos podem rejeitar registros persistidos sem telefone: não reimplantar um leitor anterior sem migração. Nenhuma fila existente é redirecionada automaticamente.

## Escopo de agendamento vigente — Park Way e IATE

A decisão de 26/11/2026 habilita Park Way e IATE no mesmo sistema. Os seis boards são preservados: quatro Park Way e os dois IATE 8246189852/8344577284. Os grupos PTSC continuam por session, sem novos boards separados. A unidade acadêmica e o local presencial são validados separadamente; as janelas aprovadas e os bindings canônicos foram aplicados ao schema privado.

Famílias pesquisam alunos das duas unidades, com seleção explícita por ID; consulta e gerenciamento continuam limitados à titularidade. Disponibilidade, hold, confirmação, remarcação, modalidade e solicitação/aprovação presencial ou online revalidam a fonte no servidor. Presencial utiliza o local da unidade de terça a quinta; na sexta, alunos IATE podem usar Park Way conforme seleção docente. Online acompanha a jornada do professor, sem restrição pela unidade do aluno. Ausência confirmada bloqueia também exceções presenciais ou online. Conflitos e travas por professor são globais; cancelamentos preservam o registro e o histórico.

Campanha, sessions acadêmicas, duração de quinze minutos, intervalo mínimo de cinco minutos, titularidade e prioridade temporária foram preservados. A pesquisa e o demo incluem as duas unidades com identidades distintas e seleção explícita. O local presencial acompanha a política da unidade e da sexta em Park Way. O ambiente local permanece demonstrativo; Production está publicada com os dados Monday e configurações aprovadas, sem alterar hashes ou listas nesta inclusão.


Estado Monday em 19/11/2026: configuração privada e leitura real homologadas; board PTSC preparado. Painel da equipe usa linhas compactas e detalhes por clique. O assistente reconsulta disponibilidade a cada minuto sem renovar a seleção. Demo permanece ativo enquanto Redis, segredo e origem HTTPS aguardam configuração. Roteiro e evidências: [homologação Monday](monday-homologation.md).

## Camadas

`src/app` contém rotas App Router e handlers Node.js. `src/components` implementa login, home, calendário, assistente das quatro operações e visão administrativa. `src/lib/domain` concentra validação, autorização, horários, sobreposição, idempotência e finalização. `src/lib/auth` separa OTP familiar, senha da equipe e sessões do armazenamento transitório. `src/lib/integrations` possui contratos de Monday, Calendar/OAuth, Resend direto para e-mail, gateway de WhatsApp e locks; `src/lib/demo` só é importado quando o runtime está em modo demonstrativo. Dicionários estão centralizados em `src/lib/i18n`.

Não há banco paralelo de negócio, localStorage de PTSC, Google Sheets ou persistência de fixtures. O Monday conserva os registros oficiais. O backend selecionado é PostgreSQL/Neon, somente para hashes OTP, contadores, sessões, seleção opaca de cinco minutos e locks de escrita persistentes. Redis permanece como alternativa legada sem aprovação de produção. A seleção não contém nomes, contatos ou cópia das PTSCs; o cookie guarda token aleatório. A preferência de idioma é o único dado em localStorage.

```mermaid
flowchart LR
  Browser[Interface PT/EN] --> API[Handlers com sessão e origem]
  API --> Auth[OTP familiar, senha da equipe e roles]
  API --> Domain[Regras PTSC]
  Auth --> Transient[Segurança transitória]
  Domain --> Lock[Coordenação de reservas]
  Domain --> Repo[Repository]
  Repo --> Monday[Monday: registro oficial]
  Teacher[Professor] --> Form[Formulário nativo Monday]
  Form --> Availability[Board de disponibilidade existente]
  Repo --> Availability
  Domain --> Calendar[Google Calendar / Meet]
  Domain --> Notify[E-mail / WhatsApp]
```

## Disponibilidade do formulário Monday

`MondayApiRepository` lê o board/formulário nativo existente, com sete campos, e resolve o e-mail da resposta para um único ID canônico de professor. `teacher-availability.ts` normaliza as sessões múltiplas por modalidade, aplicando MW segunda/quarta e TTH terça/quinta, manhã 09:30–12:00 e tarde 15:30–18:00. Observações no padrão `MWA (13:30 - 16:30)` substituem o período da sessão; extensão exige aprovação administrativa e é exclusiva do online. Restrições não reconhecidas não são descartadas. Respostas duplicadas exigem conciliação na fonte.

Slots são gerados apenas em `availabilitySchedule.dates`, com blocos completos de `slotMinutes` (fixo em 15), com intervalo de 5 minutos, em `America/Sao_Paulo`. A campanha confirmada de 01 a 04/12/2026 está no exemplo e em `domain/campaign.ts`, usado pelo demo. `AvailabilityPeriod` inclui Friday Morning e Friday Afternoon (sexta 09:30–12:00 / 15:30–18:00); `Session` acadêmica, boards de alunos, filtros e grupos PTSC continuam com somente os quatro valores originais. Observações de sexta usam o nome completo do turno e as mesmas restrições por modalidade. IDs derivam de professor/data/início/fim e modalidades coincidentes são unificadas. Não se escreve no board de disponibilidade. Contatos e observações brutas não são incluídos no DTO de slots. Regras detalhadas em [teacher-availability.md](teacher-availability.md).

O local presencial é centralizado em domain/venue.ts e separado da unidade acadêmica: IATE usa o espaço da unidade IATE de terça a quinta; na sexta, alunos das duas unidades podem usar Park Way conforme disponibilidade. Slot.inPersonCampus identifica a oferta física e Meeting.venueCampus preserva o local confirmado. Cancelamento conserva o intervalo e permanece possível se o professor retirar a oferta; retirada de disponibilidade não cancela reservas automaticamente.

## Operação de reserva

A seleção de horário chama `/api/ptsc/hold` e revalida autorização, campanha, prazo, modalidade e ocupação dentro da exclusão por aluno/professor. `SlotHolds` guarda um token vinculado à sessão autenticada e identificadores HMAC de aluno/slot, com o intervalo necessário à coordenação. A primeira seleção válida aceita pelo servidor vence. Repetir a seleção não renova o prazo de cinco minutos; trocar para um intervalo ocupado preserva a seleção anterior. `/api/ptsc/release-hold` libera apenas o token da própria sessão. Falha ao sair da página é coberta pela expiração.

Agendamento e remarcação exigem o token ativo na confirmação; ele não integra o fingerprint de negócio ou o registro Monday. A mesma trava sem expiração protege seleção, liberação e commit. Se a seleção expirar com uma escrita em andamento, ninguém adquire uma nova seleção concorrente até o escritor terminar. Cancelamento e troca de modalidade mantendo horário não exigem nova seleção. A interface usa contagem monotônica aproximada, mas o servidor decide a validade.

1. Verificar cookie, expiração, listas autorizadas e vínculo teacherId. Rejeitar escrita de professores antes de processar dados.
2. Validar contrato Zod e normalizar contato no servidor. Verificar nova prova OTP se o contato mudou.
3. Descobrir aluno e professor por ID e adquirir exclusão para `operation:<uuid>`, `student:<id>` e `teacher:<id>`.
4. Reconsultar Monday dentro do lock; confirmar a autorização da operação, titularidade de reunião existente e que o main teacher não mudou. Primeiro agendamento não exige pré-vínculo de e-mail no board do aluno. Verificar operação já gravada, fingerprint, status e revisão.
5. Revalidar corte, intervalo futuro, modalidades permitidas, duplicidade do aluno e sobreposição do professor em qualquer session/unidade/modalidade. Validar local presencial pela unidade do aluno e pela exceção de sexta em Park Way; online não restringe a unidade acadêmica.
6. Criar um item PTSC ou atualizar **o mesmo item**. A disponibilidade é a configuração de slots menos todos os intervalos ativos. Remarcação não libera o horário antes do commit; cancelamento não apaga item.
7. Gravar estado pendente das integrações no próprio item antes dos efeitos externos. Finalizar Calendar e mensagens, com checkpoints no Monday. UI recebe resultado do registro separado dos estados externos.

Identificadores de operação são UUIDs gerados no cliente e validados; histórico/fingerprint no Monday permite reconhecer retry após timeout/restart. Os nove campos originais incluem TEACHER, conforme correção do solicitante; MEETING LINK foi acrescentada como coluna Link do Meet confirmado. Nova revisão é exigida em atualizações para impedir perda de edições de outra janela.

## Concorrência de produção: aprovação ainda pendente

`ReservationLockProvider` isola a política. Demo usa uma fila por processo. `PostgresLockProvider`, selecionado no Preview, adquire todas as chaves por função transacional e chave única, com token opaco; colisão desfaz toda a aquisição. Os locks não têm TTL e persistem após crash/resposta incerta. `RedisLockProvider` é uma alternativa legada com Lua, sem aprovação de produção. Serializar o professor inteiro cobre interseções arbitrárias. [Prova e recuperação PostgreSQL](postgres-coordination.md).

As chaves de reserva **não expiram** e só são removidas se o token ainda pertence ao escritor. Sem fencing/compare-and-swap no Monday, um TTL permitiria que um worker pausado gravasse depois da expiração, provocando dupla reserva. A escolha segura aqui é bloquear em caso de crash ou resultado incerto. Isso reduz disponibilidade para preservar exclusão.

O backend PostgreSQL exige `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED`, mantidos false até aceite operacional. Aprovar recuperação, acesso restrito, manutenção/observabilidade e um único caminho coordenado de escrita. O ensaio sintético não provocou failover do provedor. A alternativa Redis exigiria seu próprio gate, consistência e preservação dos locks, ainda não aprovados. Escritas manuais ou automações que contornem o coordenador invalidam a exclusão.

Não se afirma garantia transacional homologada antes dessa validação. Redis não é uma réplica de registros: locks só têm nomes opacos e token. Sessões/códigos expiram; locks de crash precisam de recuperação explicitamente auditada, mesmo que operem normalmente por poucos segundos.

### Recuperação de lock retido / escrita incerta

1. Bloquear novas escritas e interromper o writer original, confirmando que ele não poderá retomar. Não remover lock com um worker antigo em execução.
2. Conferir item e histórico no Monday, localizar `operationId` e verificar reserva anterior/nova, sobreposições e duplicidades. Corrigir no Monday sob janela exclusiva quando necessário.
3. Conferir evento determinístico no Google e recibos das mensagens por chave idempotente. Nenhum envio incerto deve ser repetido sem confirmar a ausência no provedor.
4. Registrar a auditoria no histórico institucional/Monday. No PostgreSQL, remover somente as linhas exatas de `ptsc_coord.write_locks`, condicionadas ao token observado e após impedir retomada do escritor. A alternativa Redis exige a mesma comparação por token. Não há botão público de forçar desbloqueio.
5. Retomar writers e usar “Reconciliar pendências” no painel admin para Calendar/entregas comprovadamente pendentes. Se a mutação foi incerta, o botão continuará bloqueado até a liberação operacional.

### Estados e reconciliação

Calendar tem estados `pending`, `sent`, `demo`, `failed`, `not_needed`; mensagens também têm `uncertain` e `superseded`. O último indica aviso substituído antes do envio, com conteúdo preservado. `sent` significa aceitação identificada pelo provedor, não leitura. `queueItemId` é somente rascunho. `integrationOperationId` distingue a intenção atual do histórico de pedidos: recusa antiga não bloqueia remoção/atualização Calendar. Demo mostra “DEMO: não enviado”.

E-mail usa `ResendMessages`, com transporte HTTP compartilhado com o teste isolado, destino fixo na API oficial e textos OTP PT/EN renderizados no servidor. `RESEND_API_KEY`/`EMAIL_FROM` vêm do ambiente privado. O hash da identidade da operação forma a chave idempotente, sem endereços no header. A deduplicação Resend dura 24 horas; resultados incertos continuam sem reenvio automático. O recibo `providerMessageId` das notificações aceitas fica no registro auxiliar oficial do Monday, em campo opcional compatível com registros antigos. Falha antes de salvar o recibo exige conciliação operacional. Não há webhook de entrega automática ou nova base de negócio.

Para online, a finalização espera um Meet real antes de enviar confirmação. Falha de Calendar mantém a reunião e o slot no Monday. Repetir a mesma operação ou reconciliar como admin retoma apenas tarefas seguras. IDs de evento e requestId são determinísticos. Em mudança para presencial/cancelamento, o evento anterior é removido e o link deixa de ser exibido.

Antes de enviar mensagem, gravamos `uncertain`. Se houver crash após envio, não há reenvio automático sem recibo. Gateways devem oferecer deduplicação por `Idempotency-Key` e consulta de recibos para recuperação manual. Estados anteriores ficam no histórico da PTSC; notificações superadas por uma edição posterior não são enviadas como se ainda fossem atuais.

## Segurança e privacidade

OTP aleatório de seis dígitos, HMAC, validade de cinco minutos e três tentativas por código. `reserveOtpSend` decide atomicamente o cooldown mínimo de 5 minutos e até três solicitações por e-mail normalizado em janela móvel de 60 minutos, compartilhadas entre login e verificação de contato. Em Redis, uma única chamada Lua filtra a janela e reserva a cota; no demo, a decisão é síncrona em memória. `Retry-After` chega à interface sem relaxar o limite servidor. Controles por origem permanecem. Elegibilidade administrativa não é revelada em produção. Sessão opaca com 256 bits, HttpOnly, Secure em produção, SameSite Strict, validade 2h; renovação rotaciona token. Cada leitura resolve novamente a role; remoção de e-mail autorizado revoga o acesso na próxima requisição.

POSTs exigem Origin exato e rejeitam `Sec-Fetch-Site: cross-site`. `APP_ORIGIN` HTTPS é obrigatório em produção. Identidade de usuário nunca vem do corpo da operação. `TRUST_PROXY=true` só pode ser usado quando o proxy sobrescreve headers encaminhados; sem isso, limites por IP são conservadoramente compartilhados. Proteção de borda contra volume/DoS deve complementar os limites da aplicação.

Respostas não são cacheáveis. Professores recebem DTO explícito sem contato, proprietário, auditoria ou notificações de famílias; não apenas botões ocultos. Responsáveis recebem somente seus alunos/reuniões, sem destinos internos de mensagens. Erros não incluem stack, tokens ou payloads de provedor. Não há logs de PII. CSP, frame deny, no-sniff e política de referência estão configurados; desenvolvimento permite `unsafe-eval` exigido pelo React, produção não. `unsafe-inline` é usado para bootstrap Next; adotar nonces numa implantação que exija CSP mais restritiva.

Busca por nome usa POST com corpo JSON, evitando nomes de crianças em URLs e logs de acesso. A UI atualiza o bloqueio por segundo a partir do instante fornecido pelo servidor e do tempo monotônico decorrido, sem usar o relógio civil do navegador como verdade de negócio; o servidor sempre revalida a ação.

## Dependências e limites

Next/React atendem a stack solicitada; Zod valida contratos; Lucide fornece ícones sem criar marca; DM Sans local evita download de fonte durante build; Tailwind 4 e tokens CSS mantêm estilo. Vitest cobre domínio/adapters; Playwright executa fluxos em desktop/celular. `package-lock.json` fixa as versões resolvidas.

O adapter atual pagina os boards inteiros para garantir verificação global de conflitos. Isso favorece correção e simplicidade, mas exige avaliação de complexidade/limites Monday com o volume real. Não paginar parcialmente nem adicionar cache eventual na checagem de conflito. O contrato auxiliar usa `recordColumns` ordenadas, envelope versionado e checksum. Cada parte tem até 1.800 unidades UTF-16, abaixo do limite Monday Long Text de 2.000 caracteres. Todas as partes são atualizadas na mesma mutação do item. Homologar quantidade de colunas, latência e retenção antes de produção; para históricos que excedam a capacidade configurada, o sistema bloqueia antes de mutar. Ampliar as partes ou aprovar board de auditoria/outbox no próprio Monday com protocolo idempotente, sem cortar histórico silenciosamente. [Limite oficial](https://developer.monday.com/api-reference/reference/long-text).

## Solicitações online e atualização progressiva — 18/11/2026

O board de disponibilidade pode começar vazio. `cache: no-store` consulta as respostas a cada leitura; sem resposta não há oferta para o professor, e submissões/alterações válidas aparecem na consulta seguinte. O painel atualiza a cada minuto e pelo botão Atualizar; o assistente consulta ao selecionar aluno/modalidade ou reabrir. Não há webhook nem publicação instantânea para um assistente já aberto. Seleção e confirmação sempre reconsultam a fonte. E-mail canônico, colunas e ausência de duplicidades continuam obrigatórios.

`POST /api/ptsc/request-online` recebe operationId, studentId, start, reason e contact; exige responsável autorizado e e-mail de contato igual ao acesso verificado. `POST /api/ptsc/review-online` recebe operationId, meetingId, requestId, expectedRevision, decision (approve/reject), teacherConfirmed e reason; exige administração. Aprovação exige confirmação da jornada do professor. Ambos usam origem, sessão, limites e bloqueios de escrita comuns.

O registro oficial ganha `onlineRequest` opcional, com intervalo de 15 minutos, contato da solicitação, motivo, estado, decisão e auditoria; status `requested`/`rejected` não ocupa a agenda. Uma proposta para reunião ativa permanece no mesmo item e preserva horário/contato atuais. Aprovação torna o item ativo online e cria slot restrito ao aluno; recusa preserva a reserva anterior. Repetições são idempotentes e conflitos incluem os cinco minutos de intervalo. A projeção do professor omite propostas/contatos/auditoria; a resposta familiar remove identidades e fingerprints administrativos.

Para extensões gerais de um professor, mapear `availability.approvedOnlineObservations` para uma coluna Text/Long Text interna, administrada pela escola e ausente do formulário público. O conteúdo usa a mesma sintaxe de turnos e horários; tanto a jornada declarada quanto a autorização devem permitir o slot. Essa coluna ainda não foi criada ou homologada no Monday. Nenhuma escrita real foi feita. Registros anteriores sem `onlineRequest` permanecem compatíveis; versões antigas da aplicação não devem ser reimplantadas após gravar os novos estados sem procedimento de migração.

## Senhas da equipe e sessão — 18/11/2026

`POST /api/auth/staff-login` valida corpo estrito `{email,password}`, resolve a lista autorizada e confere o hash do perfil usando scrypt e comparação constante. Cinco tentativas por e-mail e 30 por origem a cada 15 minutos, independentes do OTP. E-mail desconhecido e senha incorreta recebem o mesmo erro; o endereço desconhecido também executa scrypt. OTP de login em área administrativa é bloqueado; prova de novo contato continua com OTP autenticado. A versão HMAC da credencial na sessão permite rejeitar inconsistência de credencial e rejeitar sessões administrativas antigas de OTP.

Os hashes ficam no ambiente privado e nunca nos DTOs. A senha compartilhada não comprova individualmente a posse do e-mail; essa limitação integra a decisão do solicitante. O script `staff:password` só inicializa credencial vazia, sem eco ou argumento de senha, e recusa substituir qualquer valor já configurado. Credenciais fictícias do demo são separadas das reais. Roteiro em [staff-authentication.md](staff-authentication.md).
