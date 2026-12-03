# PTSC Scheduling · Joyful Village

## Deploy automático pela main — 03/12/2026

Integração validada: PR #1 integrado na main, merge b08d29fad7de927ca8f676bae0f1a909175ecd82; a Vercel criou automaticamente dpl_E4TcMDMnzxt3ARCjXVAYd5nmTvoE, source=git/ref=main, READY em https://ptsc.joyful.com.br. Referência anterior dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP. Quatrocentos testes/32 arquivos, TypeScript, lint sem erros (um aviso preexistente) e build aprovados localmente e na Vercel. Somente main publica automaticamente; develop e demais branches não geram Preview automático. Push direto em main também publica e deve ser evitado no trabalho diário. O build remoto npm run check precisa passar antes de servir a nova revisão; uma falha mantém a versão anterior.

O solicitante autorizou conectar o repositório privado henriquetakeshi/ptsc-system ao projeto Vercel existente joyful-village-ptsc-system. A política versionada permite deployments Git somente da main; develop e outras branches continuam para sincronização e testes locais, sem Preview automático. Merge ou push direto em main dispara npm run check, que verifica tipos, lint, testes e build antes da publicação. Em falha, a versão anterior continua no domínio. Projeto/equipe, variáveis, dados, cron, integrações e DNS devem ser preservados. A autorização substitui a etapa anterior limitada à CLI; CLI continua disponível para manutenção/recuperação autorizadas. Ver docs/github-workflow.md e .tmp/vercel-git para a conferência da vinculação e do pipeline.

## GitHub e duas máquinas — 03/12/2026

Repositório privado https://github.com/henriquetakeshi/ptsc-system criado e enviado nas branches main e develop. Código e integrações da aplicação publicados foram preservados; novos scripts portáteis de desenvolvimento limpam credenciais, usam Node 22 e mantêm dados demonstrativos. next-env.d.ts é gerado localmente, com typegen antes do tsc. O histórico começa no snapshot restaurado auditado; o git-original do backup não continha objetos utilizáveis e não foi importado. Arquivos privados/credenciais, builds, dependências e evidências não foram enviados.

Vercel preservada: mesmo projeto joyful-village-ptsc-system, Node22.x, deployment dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP, sem vínculo Git e com metadados de ambiente idênticos antes/depois. Nenhum deploy, DNS ou banco alterado. Integração automática Git/Vercel continua como etapa posterior; deployments permanecem pela CLI após validação. A autorização expressa de migração substitui a proibição histórica de GitHub.

Guia: [clonar, desenvolver e sincronizar](docs/github-workflow.md).

## Horários de filhos diferentes — 02/12/2026

Production dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP, READY em https://ptsc.joyful.com.br; anterior recuperável dpl_9TG6w2PYjHT6VUsbYmpscTHsbucm. O mesmo titular, identificado por ownerEmail normalizado, não pode confirmar reuniões de filhos diferentes em intervalos sobrepostos, inclusive com professores/modalidades diferentes. A interface mostra o alerta “Já existe uma reunião nesse horário”. Reserva, confirmação, remarcação/modalidade e envio/aprovação de solicitação revalidam; nova trava do titular usa a coordenação persistente existente. Contato de entrega não transfere titularidade; e-mails distintos não são agrupados automaticamente. Canceladas/propostas não ocupam tempo; adjacência e exceções consecutivas docentes são preservadas. Registros antigos permanecem intactos, sem ajuste retroativo.

398 testes em 31 arquivos, TypeScript, lint sem erros (um aviso preexistente), build local/remoto e 39 E2E focais nos três perfis aprovados. Dez novos casos de domínio e cinco fluxos de navegador por perfil, incluindo navegador/API demonstrativos reais; quatro cenários adicionais no domínio publicado com todas as APIs simuladas, sem sessão real. Páginas/bootstrap em 200, endpoint administrativo anônimo em 401, demo desativado e zero registros de erro no intervalo consultado. Não houve dados, reservas, eventos ou notificações reais para teste. Variáveis, bancos, integrações e DNS preservados; sem GitHub ou novo projeto Vercel. Pacote permitido de 147 arquivos sem segredos.

[Regra e validação](docs/family-time-conflicts.md). Documentação controlada atualizada.

## Agendadas, contadores e solicitações compactas — 01/12/2026

Publicado em https://ptsc.joyful.com.br, revisão `dpl_9TG6w2PYjHT6VUsbYmpscTHsbucm`, READY. Agenda passa a se chamar Agendadas; os contadores acompanham o professor e os demais filtros. Administração recebe Solicitações junto das abas de reuniões. As solicitações usam linhas compactas e o clique abre detalhes/análise com o padrão visual do sistema. Professores mantêm apenas suas reuniões e responsáveis mantêm a área própria de solicitações. Validação: 388 testes locais/remotos, 24 E2E nos três perfis, TypeScript, lint sem erros e build; seis cenários no código publicado com APIs simuladas também aprovados. [Detalhes](docs/request-tabs-and-counts.md). As publicações anteriores abaixo ficam preservadas como histórico.

## Agendamento administrativo e Realizadas — 01/12/2026

Publicado em https://ptsc.joyful.com.br, revisão `dpl_8qWC5f2xeGd7RhLArd9ZkB5Wfhfq`, READY. Na criação por administração autenticada, o vínculo é confirmado pela equipe e não se exige código para o e-mail do responsável; as confirmações normais continuam. Somente administração e professores têm a aba Realizadas, que recebe automaticamente reuniões após o término previsto, sem alterar registros ou enviar notificações. Responsáveis mantêm a experiência anterior. Validação: 388 testes locais/remotos, TypeScript, lint sem erros, build e 12 E2E focais nos três perfis aprovados. [Regras, testes e limites](docs/admin-booking-and-completed-meetings.md). Esta seção substitui referências históricas incompatíveis sobre OTP na criação administrativa.

## Meet aberto e Pluga descartado — 01/12/2026

Meet aberto por posse do link publicado em 01/12/2026: Production `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`, READY. Dezoito salas online existentes corrigidas e relidas OPEN/ALL, zero falhas e links originais preservados; zero gravações de negócio Monday/Calendar ou notificações na correção retroativa. Novos agendamentos usam a mesma conferência. Check local/remoto: 383 testes/30 arquivos, TypeScript, lint e build aprovados. O solicitante confirmou entrada direta sem organizador. Pluga definitivamente descartado; WhatsApp pendente e Resend operacional. Esta decisão substitui instruções históricas incompatíveis abaixo. [Relatório e procedimento](docs/meet-open-access.md).


## WC Cathy na sexta — publicado em 30/11/2026

Exclusivamente em 04/12, a WC Cathy de MWA/Park Way terá Júlia Rachid e Clara Ribeiro juntas em cada reunião presencial ou online. Ambas recebem e-mail e veem a reunião; o responsável visualiza os dois nomes e uma segunda família no mesmo horário é bloqueada. [Regra vigente](docs/co-teaching.md). Production `dpl_Dq7omh3z411tGtrSE7QP2ErHtpch`, READY em https://ptsc.joyful.com.br. Check local/remoto com 361 testes/29 arquivos e nove E2E nos três perfis aprovados; cinco documentos Drive atualizados e fontes locais sincronizadas. WhatsApp continua pendente.

## Acesso administrativo atualizado — 27/11/2026

Em 27/11/2026, amadou.sow@joyful.com.br foi incluído como administrador por solicitação expressa, preservando os cinco anteriores. Lista local e Secret somente Production atualizados; lista docente, senhas, demais variáveis, Preview, gates e DNS preservados. Redeploy do código já publicado, sem upload da preparação Pluga. Production dpl_CFhW6dQ4MciYTBzxVK2epy7mZKed READY em https://ptsc.joyful.com.br, Node 22.x. Vinte e quatro testes focais de autenticação aprovados e papel admin conferido com a configuração local, sem consulta docente. Build remoto com 354 testes/29 arquivos, TypeScript, lint e build aprovado. Páginas inicial/admin/bootstrap 200, pesquisa anônima 401, domínio conferido e alias temporário removido. Sair e entrar novamente em /admin com a senha administrativa; nenhum login real em nome da pessoa ou envio de mensagem foi feito.

## Atualização vigente — 27/11/2026

Responsáveis podem usar **Solicitar outro horário** para **Presencial ou Online**, sempre mediante aprovação da administração. O pedido não reserva nem confirma uma reunião; a aprovação confere jornada, local presencial, conflitos e antecedência. [Regras e compatibilidade](docs/meeting-time-requests.md). Exceção pontual: Ana Júlia, 01/12, presencial em Park Way, **13:30–13:45 e 13:45–14:00**, consecutivos somente para dois alunos do mesmo e-mail verificado. [Detalhes](docs/exceptional-in-person-slots.md).


## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](docs/iate-scheduling.md). Ver [pesquisa parcial](docs/partial-student-search.md).

## Ajustes posteriores — 25/11/2026

Canceladas saem das sessions ativas para o grupo Canceladas (histórico), preservando o mesmo item. A confirmação familiar mostra somente conclusão e pode ser fechada antes da recarga; solicitação online continua em análise. Leitura Monday: 250 alunos, 36 identidades e 829 slots; nenhum Park Way sem main teacher após os vínculos feitos pelo solicitante. Publicado o deploy dpl_GDc7SvFowHdWWT6PvYUhAA1HSmkk com 280 testes/24 arquivos e doze E2E aprovados. WhatsApp continua pendente; listas de acesso preservadas. Ver [ajustes de cancelamento e confirmação](docs/cancellations-and-confirmations.md) e [como atualizar produção](docs/updating-production.md).

## Publicação vigente — 25/11/2026

Publicado em **https://ptsc.joyful.com.br**, com agendamentos e confirmação por e-mail autorizados. WhatsApp permanece pendente e indicado na interface. Novo OAuth Google validado, Neon Free exclusivo de Production, manutenção autenticada e HTTPS conferidos. Check local/remoto: **280 testes/24 arquivos**, TypeScript, lint e build; doze E2E em Chromium 320 px/WebKit 768 px. O solicitante confirmou consulta aos dados reais. Detalhes em [publicação de 25/11](docs/production-release-2026-11-25.md). As descrições anteriores de Preview apenas, gates false em Production e DNS pendente são históricas.

## Atualização vigente — 25/11/2026

Neon PostgreSQL Free foi criado após aceite dos termos e conectado somente ao Preview. `COORDINATION_BACKEND=postgres` usa estado transitório e locks persistentes; o Monday continua sendo a fonte oficial dos dados de negócio. A prova real de dois processos, OTP, quotas, crash e recuperação passou com limpeza sintética verificada. `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem false; Redis anterior preservado. Detalhes e limites: [coordenação PostgreSQL](docs/postgres-coordination.md).

O lote WhatsBoard usa exclusivamente **PTSC Notifications**, com 22 variáveis Text e um item por entrega. FORMAT PT, FORMAT EN e PREVIOUS TIME pertencem a esse board, não ao PTSC original. Catálogo completo com nomes e instruções: [templates em lote](docs/whatsboard-templates-todos.md). Associação da fila à conexão, cadastro completo, receitas e recibos seguem pendentes; somente rascunhos foram gravados, sem envio WhatsApp.

O solicitante confirmou o recebimento dos e-mails nas duas contas de teste. T01 passou a terminar na orientação para ignorar código não solicitado, sem “See you soon”; os demais templates foram preservados. A homologação real usa cinco boards privados com pessoas fictícias e apenas os contatos autorizados. O registro Monday foi corrigido para envelope v2 gzip/Base64 após o provedor remover um espaço de borda; leitura v1 íntegra preservada. Relatório sanitizado em `.tmp/nov24/live-integration-report.json`; resultados finais nos registros de testes. Os trechos datados anteriores abaixo são históricos e cedem a esta atualização.

## Estado vigente — 24/11/2026

Correção posterior de 24/11: `PTSC TIME` (Texto, `text_mm9dmesq`) é a variável de horário do WhatsBoard; `TIME` continua Hour. O solicitante confirmou a nova variável após recarregar. O sistema grava o intervalo completo junto do registro, e o template foi corrigido para `{{PTSC TIME}}`. Check local/remoto atualizado: **242 testes/vinte arquivos**, TypeScript, lint e build aprovados; Preview protegido e smoke aprovados. Leitura Monday atual: quinze queries/zero mutations, 822 slots em cada consulta, zero reuniões. Os quinze E2E anteriores não foram repetidos nesta correção do adaptador. Sem envio real de WhatsApp.

Em 24/11/2026, a autorização docente de Geovana da Silva Vieira foi retirada por solicitação expressa; Geovana Silva Castro/JJ foi preservada. Lista local e Secret Preview conferidos: **31 e-mails únicos/31 identidades canônicas**, sem ausências ou ambiguidades. O novo Preview protegido aplicou a lista e passou no check remoto 240/20 e no smoke HTTP/interface. Production e os demais valores foram preservados. Não restaurar a entrada retirada a partir de listas históricas.

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](docs/two-hour-notice.md). Conforme atualização de 30/11/2026, a WC Cathy de MWA/Park Way terá Júlia Rachid e Clara Ribeiro sempre juntas, exclusivamente em 04/12: ambas recebem e-mail e veem a reunião, e uma segunda família no mesmo horário é bloqueada. A antiga divisão foi substituída: [co-teaching.md](docs/co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](docs/vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](docs/whatsboard-configuration.md).

## Infraestrutura em preparação — 23/11/2026

Vercel Pro em período de teste escolhido para a campanha até 04/12/2026; continuidade posterior a decidir. Ativação do trial, conexão da conta e publicação ainda não confirmadas. Roteiro em [vercel-trial-setup.md](docs/vercel-trial-setup.md). O `.vercelignore` exclui segredos/temporários do envio e preserva a logo importada; conferência local de padrões aprovada, sem upload.

Segredo de sessão inicializado privadamente; demo e ambas as flags de escrita preservados. O solicitante ainda não possui Redis. O preflight local aponta apenas `REDIS_REST_URL`, `REDIS_REST_TOKEN` e `APP_ORIGIN` ausentes. `infra:init` inicializa somente segredo vazio, `infra:check` verifica configuração sem rede e `redis:check -- --prepare` prepara dois processos sem acessar serviços. O modo `--run` para chaves sintéticas está implementado, mas ainda não foi executado contra Redis real. Check com 192 testes/15 arquivos, TypeScript, lint e build aprovados; E2E anteriores não repetidos. Consulte o [roteiro de infraestrutura e ordem de homologação](docs/infrastructure-homologation.md).

## Primeiro agendamento e conferência — 19/11/2026

Decisão substitutiva de 19/11/2026: primeiro agendamento de aluno elegível de Park Way aceito com e-mail verificado no PTSC, sem associação prévia nos boards de alunos nem aprovação administrativa anterior. A localização foi atualizada por decisão aprovada de 26/11/2026: pesquisa parcial com no mínimo três caracteres digitados, incluindo espaços, rejeitando entrada vazia ou só com espaços, com seleção explícita da identidade oficial e dados acadêmicos mínimos, sem contatos ou reuniões de terceiros. A PTSC criada pertence ao e-mail verificado do acesso; na criação administrativa, ao contato informado/verificado. A administração confere a declaração posteriormente, pela mensagem enviada. OTP confirma posse do e-mail, não parentesco; mensagem aceita ou enviada não é aprovação automática. Falhas de entrega e divergências são acompanhadas pela escola.

Reuniões existentes permanecem restritas ao titular e aos perfis autorizados. Uma busca, um e-mail legado no cadastro do aluno ou alteração de contato não transfere titularidade. Novo contato diferente exige prova OTP. O bootstrap não lista todo o cadastro: usa sugestões legadas e PTSCs próprias; pesquisa parcial com três caracteres, incluindo espaços, permite encontrar novos alunos elegíveis. Não se atualizam automaticamente os e-mails nos boards de alunos. A política também permite solicitação online inicial sem pré-vínculo; aprovação do horário continua administrativa. IATE, main teacher, concorrência, prioridade de cinco minutos, prazos e demais regras permanecem aplicados.

Lista docente vigente aplicada ao ambiente real, com retirada de Geovana da Silva Vieira conforme autorização de 24/11 e preservação de Geovana Silva Castro/JJ. As conferências anteriores de 32 entradas são históricas; não restaurar a autorização retirada. A inclusão IATE preservou a lista atual, os cinco administradores e os hashes de senha. Conferências de configuração não substituem login real de cada pessoa autorizada.

## Main teacher e disponibilidade — 19/11/2026

PTSC somente com o main teacher do aluno. Disponibilidade vazia é válida, inclusive para assistants; não há substituição automática por Assistant/Co-teacher. No online, o sufixo IATE da disponibilidade docente é normalizado ao turno; no presencial, esse turno não oferece atendimento de Park Way. Alunos IATE continuam fora do agendamento. Leitura atual: 31 respostas e 665 slots agregados; aplicação continua em demo. Ver [regras de disponibilidade](docs/teacher-availability.md).

## Escopo de agendamento vigente — Park Way e IATE

A decisão de 26/11/2026 habilita Park Way e IATE no mesmo sistema. Os seis boards são preservados: quatro Park Way e os dois IATE 8246189852/8344577284. Os grupos PTSC continuam por session, sem novos boards separados. A unidade acadêmica e o local presencial são validados separadamente; as janelas aprovadas e os bindings canônicos foram aplicados ao schema privado.

Famílias pesquisam alunos das duas unidades, com seleção explícita por ID; consulta e gerenciamento continuam limitados à titularidade. Disponibilidade, hold, confirmação, remarcação, modalidade e solicitação/aprovação online revalidam a fonte no servidor. Presencial utiliza o local da unidade de terça a quinta; na sexta, alunos IATE podem usar Park Way conforme seleção docente. Online acompanha a jornada do professor, sem restrição pela unidade do aluno. Ausência confirmada bloqueia também exceções online. Conflitos e travas por professor são globais; cancelamentos preservam o registro e o histórico.

Campanha, sessions acadêmicas, duração de quinze minutos, intervalo mínimo de cinco minutos, titularidade e prioridade temporária foram preservados. A pesquisa e o demo incluem as duas unidades com identidades distintas e seleção explícita. O local presencial acompanha a política da unidade e da sexta em Park Way. O ambiente local permanece demonstrativo; Production está publicada com os dados Monday e configurações aprovadas, sem alterar hashes ou listas nesta inclusão.


Estado Monday em 19/11/2026: configuração privada e leitura real homologadas; board PTSC preparado. Painel da equipe usa linhas compactas e detalhes por clique. O assistente reconsulta disponibilidade a cada minuto sem renovar a seleção. Demo permanece ativo enquanto Redis, segredo e origem HTTPS aguardam configuração. Roteiro e evidências: [homologação Monday](docs/monday-homologation.md).

Aplicação Next.js App Router, React, TypeScript estrito e Tailwind CSS, com interface PT-BR/EN, OTP para famílias, e-mail/senha por perfil para a equipe e regras executadas no servidor. O Monday é o único registro de negócio em produção. Os seis documentos originais de `docs/references/` foram lidos e preservados; a logo fornecida posteriormente foi adicionada à mesma pasta.

**Correção do solicitante, 13/11/2026:** a ordem oficial do board PTSC passa a ser **STUDENT | TEACHER | PARENT | SESSION | DATE | TIME | FORMAT | PHONE NUMBER | EMAIL**. `TEACHER` é obrigatório no adapter. Em 19/11/2026 foi acrescentada **MEETING LINK** (Link), ID real `ptsc_meet_link`, após EMAIL; o mapeamento obrigatório é `meeting.meetUrl`. A coluna exibe o Meet confirmado da PTSC online ativa e é limpa nos demais estados. Ver [esquema Monday](docs/monday-schema.md).

## Executar localmente

Requer Node.js 22 ou superior e npm. No PowerShell, use `npm.cmd` se a política de execução bloquear `npm.ps1`.

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Abra http://127.0.0.1:3000. O demo também é o padrão em `next dev` quando `DEMO_MODE` não foi definido. Ele usa pessoas e ofertas fictícias nas datas reais da campanha, **01 a 04/12/2026**, de terça a sexta. Os dois professores exemplificam os turnos MW/TTH e Friday Morning/Friday Afternoon, mantendo somente as quatro sessions acadêmicas dos alunos. Os prazos usam o relógio real do servidor; após a campanha não será possível criar reservas passadas. A grade começa às 09:30 e 15:30, com 15 minutos por reunião e cinco de intervalo. Horários alternativos presenciais ou online dependem de aprovação administrativa. Reiniciar o processo restaura as fixtures. Não usa arquivos nem localStorage para persistir reuniões.

| Perfil/cenário | Rota | E-mail fictício |
| --- | --- | --- |
| Responsável com dois filhos, um sem PTSC | `/` | `familia@example.test` |
| Responsável com aluno sem reunião | `/` | `semreuniao@example.test` |
| Outra família com uma PTSC | `/` | `outra@example.test` |
| Homônimo de outra unidade | `/` | `homonimo@example.test` |
| Responsável sem vínculo | `/` | `vazio@example.test` |
| Administração | `/admin` | `admin@example.test` |
| Professora | `/admin` | `teacher.clara@example.test` |
| Professor | `/admin` | `teacher.oliver@example.test` |

Para responsáveis, peça o código e copie-o do **canal local de desenvolvimento** na tela. Ele é aleatório, tem seis dígitos, vale cinco minutos e só pode ser utilizado uma vez. São permitidas três tentativas por código, até três solicitações de envio por e-mail em uma janela móvel de uma hora e intervalo mínimo de 5 minutos entre envios. A interface respeita o tempo informado pelo servidor. Nenhuma mensagem é enviada no demo. Códigos e mensagens não são registrados no console.

## Funcionalidades

- Agendar por pesquisa parcial a partir de três caracteres, incluindo espaços, e seleção explícita de aluno elegível; revisar aluno, main teacher, session, unidade, modalidade e intervalo. Primeiro agendamento usa o e-mail verificado; reuniões de terceiros continuam protegidas.
- Remarcar preservando a reserva anterior até o commit; alterar modalidade mantendo o intervalo ou seguindo para remarcação; cancelar com confirmação explícita e motivo opcional.
- Uma PTSC ativa por aluno e nenhuma sobreposição do mesmo professor, inclusive entre modalidades/sessions. Concorrência e idempotência verificadas no servidor.
- Responsáveis podem agendar, remarcar, cancelar ou alterar a modalidade até duas horas antes do início. Para PTSC às 15:00, 13:00:00.000 é permitido; 13:00:00.001 bloqueia. Revalidar no commit mesmo com hold válido. Remarcação familiar valida origem e destino. Administração conserva a exceção de gerenciamento de reuniões existentes; professores permanecem somente em consulta. Ver [regra de antecedência](docs/two-hour-notice.md).
- Seleção válida de horário garante prioridade temporária de cinco minutos, com contador e validação no servidor. A trava de confirmação preserva a exclusão mesmo se esse prazo expirar durante uma gravação.
- Disponibilidade lida do board/formulário Monday já existentes: turnos múltiplos por modalidade, períodos MW/TTH e Friday Morning/Friday Afternoon, com redução de horário e solicitações de horário presencial ou online sujeitas à aprovação administrativa. Campanha de 01 a 04/12/2026; blocos de 15 minutos, com 5 minutos de intervalo. As sessions acadêmicas dos alunos não mudam.
- Reuniões presenciais sempre no espaço físico da Joyful Village, independentemente da unidade do aluno.
- Alteração do contato com nova verificação de e-mail; telefone brasileiro validado e normalizado em E.164; consentimento separado para WhatsApp.
- Administração com filtros de professor, data, session, unidade, modalidade, status e busca; professores em leitura, sem contatos de responsáveis em nenhuma resposta.
- Status independente da reserva, Calendar e mensagens; painel demo com mensagens PT para responsáveis e EN para professores. Reconciliação administrativa de operações pendentes, sem repetir entregas incertas.
- DM Sans fornecida localmente, tokens Joyful Village, navegação por teclado, diálogo nativo com foco contido, suporte a movimento reduzido e layout móvel.

## Verificações

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
npm.cmd run test:responsive
```

Se faltarem os navegadores de teste: `npx.cmd playwright install chromium webkit`. Os E2E iniciam um servidor de desenvolvimento em loopback, sempre com dados fictícios. A matriz `test:responsive` cobre nove perfis de desktop, celular e tablet em Chromium/WebKit, incluindo paisagem, e inicia um demo novo por perfil para preservar os limites de OTP. Encerre outros servidores locais na porta 3000 antes de executá-la. Para um perfil específico: `npm.cmd run test:responsive -- chromium-compact`.

Resultados, screenshots e traces ficam em `test-results/`, ignorado pelo Git; os relatórios da matriz ficam em `test-results/responsive/<perfil>/`, com um `summary.json` ao fim da execução. Consulte [docs/test-plan.md](docs/test-plan.md) e [docs/responsiveness.md](docs/responsiveness.md) para a cobertura e as limitações. WebKit emulado não substitui a verificação no Safari de um aparelho Apple real.

A família pode solicitar um horário online alternativo, e a administração aprovar ou recusar no painel após confirmar a jornada do professor. Propostas não reservam horário; uma reunião existente é mantida até a aprovação. O mesmo item guarda a decisão e auditoria, e somente a aprovação inicia Calendar e notificações. Extensões gerais de disponibilidade exigem controle administrativo interno no Monday, ainda a mapear.

A equipe usa e-mail autorizado e senha fixa por perfil em `/admin`, sem código de login. No demo, escolha a conta e a senha fictícias mostradas na tela; as senhas reais nunca aparecem ali. Configuração inicial e autorizações: [docs/staff-authentication.md](docs/staff-authentication.md). Famílias e verificação de contato mantêm OTP.

## Integrações e produção

Os adapters Monday GraphQL, Google Calendar/OAuth e **Resend direto** foram exercitados com os contatos autorizados e dados fictícios em cinco boards privados. Passaram as quatro operações, idempotência, WC Cathy e solicitação online com aprovação/recusa. O solicitante confirmou recebimento nas duas contas. As sete reuniões fictícias terminaram canceladas e com a integração Calendar concluída. A prova não representa uso de alunos reais, login válido da equipe ou aceite institucional. [Relatório e limites](docs/postgres-coordination.md).

Monday foi autorizado e configurado privadamente; o PTSC operacional permanece com gravações bloqueadas. O Preview protegido usa configuração real e PostgreSQL; o desenvolvimento local mantém o demo. WhatsBoard usa somente a fila `PTSC Notifications` em modo rascunho, sem envio. [Configuração e catálogo completo](docs/whatsboard-configuration.md).

Google Calendar: eventos, Meet, remarcação, modalidade, participantes e cancelamento testados na conta da escola. A autorização funcionou nas rodadas; o status OAuth e sua duração ainda precisam ser conferidos pelo solicitante quando tiver acesso à conta. [Roteiro Calendar](docs/calendar-homologation.md).

Para produção, use `DEMO_MODE=false`, configure `.env.local`/secret manager com todas as variáveis necessárias e valide [o checklist de integração](docs/integration-checklist.md). Sem configuração, a UI mostra indisponibilidade; não recebe fixtures. O modo demo é bloqueado em `NODE_ENV=production`, mesmo com `DEMO_MODE=true`.

```powershell
npm.cmd run build
npm.cmd start
```

O script `start` permanece em loopback. Para um servidor próprio atrás de proxy HTTPS, configure `APP_ORIGIN` e use `node node_modules/next/dist/bin/next start --hostname 0.0.0.0`, com acesso e rede administrados pela escola. Não publique `next dev`. Não foi criado Site hospedado; o demo é exclusivo de desenvolvimento, e configuração, implantação e homologação completas de produção continuam pendentes.

**As gravações operacionais continuam bloqueadas**. Com `COORDINATION_BACKEND=postgres`, a liberação exige `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED`, após aceite e configuração operacional; ambas estão false. PostgreSQL mantém somente segurança, holds e locks, sem cadastros ou reuniões como fonte alternativa ao Monday. A opção Redis legada tem gate próprio e não está aprovada. [Coordenação, comandos e recuperação](docs/postgres-coordination.md).

Ainda são necessários: autorização Google duradoura, WhatsBoard com associação da fila/cadastros/gatilho/recibos, contatos e consentimentos, login válido da equipe, manutenção/observabilidade e recuperação operacional, aceite e configuração de Production. O subdomínio `ptsc.joyful.com.br` será conectado por último, preservando site e e-mails atuais. IDs/colunas, datas, Friday, listas local/Preview, logo e formulário já foram preparados; não recriar esses recursos. A conferência do vínculo familiar é posterior por mensagem. [Checklist](docs/integration-checklist.md).

Documentos: [registro dos cinco documentos controlados no Drive](docs/document-register.md), [arquitetura](docs/architecture.md), [decisões](docs/decisions.md), [schema Monday](docs/monday-schema.md), [contratos externos](docs/integrations.md), [pendências](docs/integration-checklist.md), [atualização dos documentos no Google Drive](docs/documentation-sync.md).

Decisões de 16/11/2026 sobre PD-02/03/04/05/08/09: [regras operacionais](docs/operational-decisions.md). Calendar API usará a conta `joyful.village233@gmail.com`, ainda sem credenciais/homologação. E-mail será separado pelo Resend; apenas WhatsApp/reaproveitamento no Monday permanece em avaliação posterior.

Senhas da equipe são fixas. Para habilitar professores, preencher `AUTHORIZED_TEACHER_EMAILS` com e-mails separados por vírgula; o cadastro canônico único continua necessário. Para promover depois, adicionar o e-mail a `AUTHORIZED_ADMIN_EMAILS`, mantendo-o na lista docente se desejado. Admin prevalece e exige a senha administrativa. Remover da lista admin devolve o papel docente quando a entrada docente/cadastro ainda forem válidos. Reiniciar todas as instâncias para aplicar; a mudança não altera o vínculo acadêmico no Monday. Demo continua com contas fictícias.
