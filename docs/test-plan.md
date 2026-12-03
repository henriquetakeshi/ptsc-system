# Plano e resultados de validação

## Atualização vigente — 27/11/2026

Responsáveis podem usar **Solicitar outro horário** para **Presencial ou Online**, sempre mediante aprovação da administração. O pedido não reserva nem confirma uma reunião; a aprovação confere jornada, local presencial, conflitos e antecedência. [Regras e compatibilidade](meeting-time-requests.md). Exceção pontual: Ana Júlia, 01/12, presencial em Park Way, **13:30–13:45 e 13:45–14:00**, consecutivos somente para dois alunos do mesmo e-mail verificado. [Detalhes](exceptional-in-person-slots.md).


## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Publicação vigente — 25/11/2026

Check local/remoto: 280 testes em 24 arquivos, TypeScript, lint e build. Doze E2E em dois perfis, incluindo consulta sem escrita e proteção de dados. PostgreSQL de Production, manutenção, OAuth renovado e leitura real Monday verificados; publicação por e-mail autorizada. Solicitante confirmou acesso/consulta sem especificar todos os perfis; não inferir WhatsApp enviado nem novo agendamento real do agente. Ver [registro da publicação](production-release-2026-11-25.md).

## Revisão posterior de cancelamento e confirmação

Canceladas saem das sessions ativas para o grupo Canceladas (histórico), preservando o mesmo item. A confirmação familiar mostra somente conclusão e pode ser fechada antes da recarga; solicitação online continua em análise. Leitura Monday: 250 alunos, 36 identidades e 829 slots; nenhum Park Way sem main teacher após os vínculos feitos pelo solicitante. Publicado o deploy dpl_GDc7SvFowHdWWT6PvYUhAA1HSmkk com 280 testes/24 arquivos e doze E2E aprovados. WhatsApp continua pendente; listas de acesso preservadas. Ver [ajustes de cancelamento e confirmação](cancellations-and-confirmations.md) e [como atualizar produção](updating-production.md).

Oito testes novos cobrem o contrato de grupos. Browser retém bootstrap após a escrita e comprova fechamento da confirmação antes da recarga, preservando os detalhes administrativos e a análise online. Ensaio real em board privado confirmou o contrato de movimento; board sintético arquivado. Não foram feitas novas reservas reais nem mensagens. Evidências em `.tmp/nov25/cancel-ui-*` e `cancelled-group-live-proof.json`.

## Verificação histórica — 25/11/2026

Check local e remoto aprovado com **266 testes/22 arquivos**, TypeScript, lint e build, Node 22.x na Vercel. Quinze E2E repetidos após a última correção de fluxo: Chromium 1280×900 e 320×740, WebKit 768×1024; todos aprovados. Catálogo de dezenove templates conferido em 1280/320 px, com textos/variáveis correspondentes, filtro/cópia e zero overflow. Testes focais novos cobrem PostgreSQL, fila WhatsBoard imutável/retirada de rascunhos, leitura Monday após trim de espaços e cancelamento após recusa online.

Ciclos reais com cinco boards privados e pessoas fictícias passaram em rodadas: OTP/sessão/replay/cooldown, quatro operações/idempotência, WC Cathy conjunta/dividida/terceira vaga bloqueada/retorno conjunto, solicitação online aprovada/recusada preservando a reunião e cancelamento posterior. Etapas regular/WC já comprovadas foram reutilizadas explicitamente no relatório final. Duas contas autorizadas representaram papéis lógicos; recebimento dos e-mails confirmado pelo solicitante. Sete reuniões fictícias encerradas; 54 rascunhos retirados como SUPERSEDED, sem WhatsApp. Não se declara login válido da equipe, três caixas independentes, navegador real de produção, OAuth duradouro ou aceite institucional.

Relatórios: `.tmp/nov24/live-integration-report.json`, `responsive-nov25.json`, `release-deployment-verification.json`, `release-preview-http-report.json`; catálogo em `.tmp/nov25/catalog-browser-report.json`. Prova PostgreSQL e limites em [postgres-coordination.md](postgres-coordination.md). Relatório controlado e fontes em [deliverables/test-plans-cases-reports.md](deliverables/test-plans-cases-reports.md). Os registros anteriores abaixo são históricos.

## Verificação de 24/11/2026

Correção posterior de 24/11: `PTSC TIME` (Texto, `text_mm9dmesq`) é a variável de horário do WhatsBoard; `TIME` continua Hour. O solicitante confirmou a nova variável após recarregar. O sistema grava o intervalo completo junto do registro, e o template foi corrigido para `{{PTSC TIME}}`. Check local/remoto atualizado: **242 testes/vinte arquivos**, TypeScript, lint e build aprovados; Preview protegido e smoke aprovados. Leitura Monday atual: quinze queries/zero mutations, 822 slots em cada consulta, zero reuniões. Os quinze E2E anteriores não foram repetidos nesta correção do adaptador. Sem envio real de WhatsApp.

Check local com 240 testes em vinte arquivos, TypeScript, lint e build aprovado. Quinze E2E, cinco por perfil, aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024, sem skips ou falhas na rodada final. Um seletor antigo de confirmação administrativa foi corrigido; a árvore de processos de uma rodada presa foi encerrada de forma restrita antes da repetição aprovada. Evidências em `.tmp/nov24/check-final.json` e `test-results/responsive/summary.json`. O fluxo de duas horas, os participantes e as notificações têm cobertura adicional em tests/notice.test.ts, co-teaching.test.ts, friday-workday.test.ts, message-templates.test.ts e adapters.test.ts. Os relatos datados abaixo são históricos; não substituem homologação real de PTSC/Meet/WhatsBoard.

## Infraestrutura — execução atual de 23/11/2026

TypeScript, lint, **192 testes em 15 arquivos** e build aprovados. Oito casos novos em `tests/infrastructure.test.ts` verificam inicialização privada sem rotação, preservação das demais variáveis/CRLF, rejeição de segredo fraco/duplicado e preflight sem valores sensíveis, incluindo URLs não canônicas. Os cinco novos scripts/helper também passaram no lint explícito; o comando lint padrão do projeto não inclui scripts.

`infra:init` inicializou somente o segredo ausente; segunda execução preservou o valor. `infra:check` identificou apenas `REDIS_REST_URL`, `REDIS_REST_TOKEN` e `APP_ORIGIN` ausentes, sem rede. Saída 1 desse preflight e de `redis:check` sem credenciais é esperada. `redis:check -- --prepare` compilou quatro módulos reais, iniciou dois processos distintos e os encerrou, sem rede. Evidência `.tmp/redis-homologation/4e50825d-df6b-403d-9b4b-5ceebe619de9/report.json`: preparação aprovada, `liveRedisVerified=false`; não foi executado `--run`. Redis real, consistência/failover/eviction e recuperação operacional continuam pendentes.

Nenhuma nova rodada E2E, mutation Monday, evento, mensagem, implantação ou alteração DNS. Resultados E2E de 19/11 abaixo permanecem históricos. Demo ativo e flags de escrita false. Ver [roteiro de infraestrutura](infrastructure-homologation.md). Evidências sanitizadas e conferência documental em `.tmp/infrastructure/`.

## Vínculo pelo e-mail PTSC — execução atual de 19/11/2026

`npm.cmd run check` final aprovado: TypeScript, lint, **184 testes em 14 arquivos** e build. Oito novos casos de `tests/guardian-policy.test.ts`; dois testes da regra antiga atualizados para a decisão substitutiva. Quinze E2E passaram (cinco por perfil) em Chromium desktop 1280×900, Chromium compacto 320×740 e WebKit tablet 768×1024, sem falhas/skips/flaky. Após inspeção visual, os textos antigos de primeiro acesso foram corrigidos em PT/EN; o cenário de família nova foi repetido no compacto, com orientação de busca sem aprovação prévia. O check completo passou novamente após o ajuste de texto.

A cobertura inclui primeiro agendamento sem vínculo prévio, pesquisa exata com dados mínimos e main teacher, bootstrap sem listagem geral, reserva/liberação, titularidade preservada, outra conta bloqueada, criação administrativa com prova do contato, proposta/aprovação online, prioridade e IATE. Nenhuma mensagem ou reunião real foi criada. A lista docente local foi conferida por leitura: 32 e-mails únicos/32 correspondências canônicas; configuração e autorizações intactas. Evidências `.tmp/guardian-policy/test-verification.json`, `e2e-verification.json` e `staff-authorization-check.json`.

Os outros seis perfis e dispositivos físicos não foram repetidos nesta revisão. O demo permanece ativo; escrita Monday, Meet e canais reais continuam pendentes de homologação.

## Main teacher e local docente — execução anterior de 19/11/2026

`npm.cmd run check` aprovado: TypeScript, lint, **176 testes em 13 arquivos** e build de produção. Dez casos em `tests/main-teachers.test.ts` verificam principal/assistant separados, resposta vazia, ausência de substituição de oferta, reserva de slot de assistant bloqueada sem escrita, Friday em caixa alta, sufixo online, exclusão presencial IATE, deduplicação preservando restrições e rejeição de rótulos/observações inválidos. A fixture inicial foi corrigida para representar explicitamente o consentimento mapeado; os controles do produto não foram relaxados. Sem alteração de interface ou nova execução E2E; RT-11 permanece histórico. Testes locais e leitura não homologam escrita, eventos/Meet ou WhatsBoard.

Leitura real de 19/11/2026: 31 respostas, oito sem turnos nas duas modalidades, nenhuma associação de e-mail desconhecida na inspeção; 665 slots agregados em cada uma das duas consultas. Esse total soma professores/datas e não representa oferta de uma única família. `monday:check` aprovado em `2026-11-19T17:56:34.821Z`: 15 queries, zero mutations, 255 alunos, 37 identidades docentes e zero reuniões; Main Teacher e MEETING LINK verificados por metadados. Três alunos sem main teacher e 43 sem vínculo familiar válido permanecem sem novas associações inferidas. Nenhuma mudança em boards, `.env.local`, autorizações ou demo; nenhum evento, convite ou mensagem. Evidências `.tmp/main-teachers/inspection.json`, `live-read.json` e `test-verification.json`; RT-14 no documento controlado de testes.

## MEETING LINK — execução anterior de 19/11/2026

`npm.cmd run check` aprovado: TypeScript, lint, **166 testes em 12 arquivos** e build. Doze novos casos de contrato em `tests/adapters.test.ts`: criação/atualização com URL e rótulo, dez condições de limpeza, mapeamento obrigatório e URL inválida rejeitada antes de consultar/gravar. A rodada inicial detectou falta de validação de URL no save; o guard foi implementado e a rodada final passou. `npm.cmd run monday:check` aprovado em `2026-11-19T17:45:25.559Z`: 14 queries, zero mutations, metadados de MEETING LINK confirmados; 255 alunos, 37 identidades, zero reuniões e 24 slots em duas leituras. Preparação da coluna é uma mutation de schema separada desse comando de leitura. Sem novo E2E, mudança de UI ou teste real de evento/Meet/WhatsBoard.

A conferência remota confirmou a coluna e preservação do schema existente. Os testes com mocks não representam homologação de escrita real, geração de Meet, convites ou envio WhatsBoard. Evidências em `.tmp/meet-column/verification.json`, `live-read.json`, `test-verification.json`; RT-13 no documento controlado de testes.

## Fontes de telefone — execução anterior de 19/11/2026

`npm.cmd run check` aprovado: TypeScript, lint, 154 testes em 12 arquivos e build de produção. Nove casos de `tests/notification-phones.test.ts` verificam destinos separados, preenchimento/alteração/remoção na leitura seguinte, ausência de alternativa pelo RH/JSON antigo, normalização, rejeição de dados inválidos/duplicados, persistência com Phone vazio sem relaxar os formulários, consentimento separado e reconciliação sem redirecionamento.

`npm.cmd run monday:check` aprovado: 13 consultas, zero mutations, 255 alunos, 37 identidades, zero reuniões, 24 slots em duas leituras; demo ativo. Não houve envio WhatsBoard, alteração de conexão ou novo E2E nesta revisão sem mudança de interface. Os 12 E2E do RT-11 abaixo são evidência histórica, não execução desta alteração. Artefatos: `.tmp/phone-sources/live-read.json` e `test-verification.json`.

## Rodada anterior — 19/11/2026, elegibilidade Park Way

`check` aprovado com TypeScript, lint, 145 testes em onze arquivos e build. Oito novos casos verificam referência IATE preservada, consulta familiar restrita, bloqueio para admin/responsável por ID conhecido, ausência de escrita/hold/envio, revalidação de campus sob trava, alterações e aprovação online bloqueadas, cancelamento administrativo e ocupação legada preservados. O adapter e o schema privado mantêm os seis boards; nenhuma credencial ou fonte externa foi alterada. Leitura Monday real não foi repetida nesta revisão, pois o contrato de leitura continua igual.

Doze cenários E2E aprovados: quatro em Chromium desktop 1280×900, quatro em Chromium compacto 320×740 e quatro em WebKit tablet 768×1024, zero falhas/skips/flaky. Verificados fluxos Park Way, busca sem IATE e HTTP 403 para disponibilidade IATE, além de filtros, modais, perfis e solicitações online. Outras seis configurações da matriz e hardware físico não foram repetidos. Evidências sanitizadas em `.tmp/park-way/test-verification.json`. Os 18 testes de scheduling foram repetidos após ajustar a descrição/assertiva do caso de local único, sem alterar a implementação já validada.


## Rodada anterior — 19/11/2026, linhas compactas e Monday

`check` aprovado com TypeScript, lint, 137 testes em dez arquivos e build. Doze cenários E2E passaram: quatro em Chromium desktop 1280×900, quatro em Chromium compacto 320×740 e quatro em WebKit tablet 768×1024, sem falhas/skips/flaky finais. Verificados detalhes, foco por teclado ao fechar, filtros, gestão administrativa, teacher sem edição ou contatos, PT/EN, OTP familiar, oferta inicialmente vazia e atualização automática sem renovar a prioridade. A primeira rodada revelou falha real de devolução de foco e instabilidade do mock durante a montagem em desenvolvimento; ambas corrigidas sem relaxar proteções ou pular cenários. Screenshots desktop/compacto inspecionados, sem overflow. Outros seis perfis e hardware físico não repetidos.

`monday:check` separado aprovado com leitura real: 255 alunos, 36 funcionários atuais e cadastro complementar de Scott, zero reuniões e 24 horários nas duas consultas. Queries limitadas às colunas mapeadas; sem gravação de reservas ou mensagens. Preparação separada autorizada criou quatro grupos e 16 Long Text; somente o item vazio Teste foi arquivado de forma recuperável. Há três alunos sem teacher e 43 sem vínculo válido de responsável, incluindo dois registros com e-mail malformado; não recebem autorização por interpretação parcial. A aplicação continua em demo, pois Redis, segredo e origem HTTPS não estão configurados. Ver [homologação Monday](monday-homologation.md) e evidências sanitizadas em `.tmp/monday-live/` e `.tmp/monday-homologation/last-read.json`.


## Rodada anterior — 18/11/2026, senhas fixas e atribuições

`check` aprovado com TypeScript, lint, 130 testes em dez arquivos e build de produção; lint específico dos scripts aprovado. Novos casos cobrem configuração inicial somente em hash vazio, bloqueio de valor existente/duplicado, admin prioritário nas duas listas, identidade docente única e promoção/remoção de papel com invalidação da sessão anterior. O CLI foi verificado nos dois perfis reais sem pedir senha e recusou substituição; comparação de bytes confirmou `.env.local` intacto, sem imprimir segredos.

Não houve mudança de UI ou endpoint, nem repetição dos testes de navegador nesta revisão. Os oito E2E da rodada anterior permanecem evidência histórica da interface da equipe e OTP familiar; outros sete perfis e aparelhos físicos continuam sem nova validação. Nenhuma mensagem, integração ou implantação real foi acionada.


## Rodada anterior — 18/11/2026, senha da equipe

`check` aprovado com TypeScript, lint, 125 testes em dez arquivos e build. Oito cenários E2E passaram, quatro em Chromium compacto (320 × 740) e quatro em WebKit tablet (768 × 1024), sem falhas/skips/flaky. São verificadas senhas corretas/incorretas, ausência de OTP na tela da equipe, sessão/cookie, professor em leitura, administração, PT/EN, OTP familiar, prova de contato e revisão de solicitações online. Testes de navegador usam somente credenciais fictícias próprias do demo.

Testes novos de autenticação cobrem salts aleatórios, scrypt com parâmetros limitados, e-mail normalizado, perfis separados, erros genéricos, cinco tentativas/e-mail e 30/origem em 15 minutos, rotação/expiração/revogação de sessão, hashes ausentes/inválidos e bloqueio de sessões administrativas antigas de OTP. CLI privado executado para os dois perfis e hashes carregados corretamente no ambiente local, sem imprimir valores. Nenhuma mensagem real ou ativação de integração ocorreu. Evidências em `.tmp/staff-password/e2e-verification.json` e relatórios por perfil em `test-results/responsive`; outros sete perfis e hardware físico não foram repetidos.


## Rodada anterior — 18/11/2026, grade e aprovação online

TypeScript, lint, build e 116 testes em nove arquivos aprovados. Oito cenários E2E passaram em Chromium compacto (320 × 740) e WebKit tablet (768 × 1024), quatro por perfil, sem skips/flaky na execução final. O cenário administrativo inclui solicitação familiar, aprovação, recusa, preservação da reunião e interface PT/EN. A grade usa reuniões de 15 minutos, intervalo de cinco, inícios 09:30/15:30 e corte 09:00:59.999.

Cobertura nova: board vazio e preenchimento progressivo, observações cruzadas com a grade, extensão online somente com autorização interna, buffer entre modalidades/seleções, pedidos pendentes sem reserva ou efeito externo, revisão administrativa com confirmação da jornada, idempotência, concorrência e isolamento por aluno. Testes usam mocks/dados fictícios e não homologam Monday/Meet/Redis reais.

As falhas intermediárias foram tratadas: contas repetidas acionavam corretamente o cooldown OTP, e seletores receberam nomes acessíveis explícitos. O cenário passou a usar contas distintas e a sessão administrativa existente; as proteções não foram reduzidas. Chromium foi repetido após o ajuste; WebKit concluiu o fluxo com o ajuste aplicado. Evidências nos relatórios por perfil em test-results/responsive e no registro de sincronização. Os outros sete perfis e aparelhos físicos não foram revalidados.

## Histórico — 17/11/2026


## Rodada registrada — 17/11/2026

Verificação externa Monday posterior: autenticação e leitura apenas de ID/nome/estado dos oito boards fornecidos aprovadas (HTTP 200, API `2026-10`, oito ativos, sem erros). Não foram consultados itens/dados de alunos nem executadas mutations. Mapeamentos, colunas, relações e escrita continuam sem homologação, e o runtime não foi configurado, conforme pedido do solicitante. Detalhes em [monday-access-check.md](monday-access-check.md).

Integração direta Resend escolhida pelo solicitante, com OTP PT/EN, notificações e recibos opcionais persistidos no registro oficial.

| Verificação | Resultado |
| --- | --- |
| `npm.cmd run check` | TypeScript, lint, **97 testes em oito arquivos** e build de produção aprovados |
| `npm.cmd run test:responsive -- chromium-compact webkit-tablet` | **8 cenários passaram**, quatro por perfil, zero falhas/skips/flaky, exit code 0; conclusão em `2026-11-17T18:21:22.583Z` |
| `npm.cmd run email:test -- --help` | Uso conferido sem envio |
| Teste isolado sem `--send` | Validado com chave/remetente fictícios e destinatário administrativo autorizado; nenhuma chamada de envio |
| `npx.cmd eslint scripts/test-email.mjs` | Aprovado |
| Teste isolado real autorizado pelo solicitante | Um envio para Henrique aceito pelo Resend às 15:42 de 17/11/2026 (Brasília), exit code 0; recebimento confirmado pelo solicitante |

Os testes novos verificam o contrato HTTP oficial, payload de notificação, OTP PT/EN, ausência de código na resposta real de autenticação, autorização administrativa, chaves opacas e estáveis por operação/destinatário, recibo obrigatório, falhas 401/403/429/500, respostas inválidas, erro de transporte sem vazamento ou retry e configuração ausente/insegura. Um teste de negócio verifica que o recibo permanece após os checkpoints e a serialização/leitura do registro oficial, mantendo compatibilidade com fixtures antigas.

Após a implementação, o solicitante preencheu a chave/remetente local e autorizou um envio real isolado para Henrique. O Resend retornou o recibo `01a1ead1-7661-7973-96ad-d7bd74c774dd`; evidência em `.tmp/email-homologation/01c36052-f7ab-4405-a324-a57111d6247e.json`. O solicitante confirmou o recebimento, validando o transporte para esse endereço. Não houve envio a Giovana, auditoria DNS, ensaio de latência, webhook ou homologação dos fluxos reais de OTP/notificações. Os E2E continuam em demo e usam somente dados fictícios. Os outros sete perfis da matriz histórica não foram repetidos. Pendências e comando de envio controlado em [email-homologation.md](email-homologation.md).

## Rodada anterior — 17/11/2026, lista administrativa

Alteração somente de configuração e documentação: lista inicial de administradores em `AUTHORIZED_ADMIN_EMAILS`, com os dois endereços fornecidos pelo solicitante. A leitura de ambiente por `@next/env` confirmou exatamente os dois endereços, com demo preservado; os demais bytes de `.env.local` foram mantidos. `npm.cmd test -- tests/auth.test.ts tests/production.test.ts` passou com **12 testes em dois arquivos**, exit code 0, incluindo bloqueio do demo em produção e ausência de fallback quando falta configuração.

Não houve mudança no código da aplicação nem nova rodada de build/E2E nesta tarefa. O demo continua com contas fictícias; login real por OTP e entrega de cancelamentos aos administradores dependem de implantação/configuração e homologação externa. Nenhuma mensagem real foi enviada. Os documentos do Drive foram atualizados e verificados separadamente.

## Rodada anterior — 16/11/2026

| Verificação | Resultado |
| --- | --- |
| TypeScript, lint e build de produção | `npm.cmd run check` aprovado com 81 testes após a revisão da apresentação da contagem de reenvio OTP |
| `npm.cmd test` | **81 testes passaram**, sete arquivos |
| `npm.cmd run test:responsive -- chromium-compact webkit-tablet` | **8 cenários passaram**, quatro por perfil, zero falhas/skips/flaky; exit code 0 |

A cobertura nova verifica autorização após registro administrativo do vínculo, prioridade por cinco minutos, relógio do servidor, bloqueio de sobreposição entre modalidades, token vinculado à sessão/aluno/intervalo, expiração exata sem renovação automática, fechamento/liberação, retry após falha Monday e commit lento que continua protegido após a expiração da seleção. OTP: três tentativas, terceiro acerto permitido após dois erros, bloqueio após três erros, cooldown de 5 minutos, três solicitações em janela móvel de 60 minutos compartilhada entre áreas/sessões e aquisição concorrente atômica; contrato Lua/HTTP Redis validado com mocks. Prazo: 08:00:59.000 e .999 permitidos, 08:01:00.000 bloqueado.

Revisão posterior do OTP no mesmo dia: 04:59.999 ainda bloqueia reenvio, e 05:00.000 permite o próximo código quando houver cota. Três solicitações em 00, 05 e 10 minutos esgotam a janela até os 60 minutos; respeitar os cinco minutos não permite um quarto envio na mesma hora. O teste também cobre a liberação exata da cota e o contrato Redis com cooldown de 300 segundos.

A apresentação da contagem foi conferida manualmente em PT/EN para 300, 299, 240, 180, 120, 61, 60, 59 e 1 segundo: minutos arredondados para cima acima de 60, segundos de 60 a 1, com singular/plural. O mesmo formatador atende login e verificação de novo e-mail. Após a alteração, `check` e os oito cenários E2E foram repetidos com sucesso; não foram acrescentados testes unitários para esse ajuste de apresentação. A execução E2E terminou em `2026-11-16T20:42:45.553Z`, com os dois perfis aprovados e encerramento do servidor.

O novo E2E usa duas sessões autenticadas: a primeira seleciona, a segunda recebe conflito e vê o intervalo indisponível; após fechar o assistente, a segunda obtém a seleção. Os testes usam fixtures fictícias. Não houve homologação distribuída com Redis real, escrita em Monday da escola, envio real de OTP/mensagens ou criação de Calendar/Meet. Os documentos do Drive foram atualizados como documentação, separadamente dos serviços de negócio. Os outros sete perfis da matriz histórica não foram repetidos.

## Histórico — 13/11/2026

Ambiente: Windows/PowerShell, Node 26.13.1, Next 16.4.6, Vitest 4.1.12, Playwright 1.65.0. Somente fixtures fictícias foram usadas em telas e testes. Dependências fixadas no lockfile.

| Comando | Resultado |
| --- | --- |
| `npm.cmd run typecheck` | Executado com sucesso, TypeScript estrito |
| `npm.cmd run lint` | Executado com sucesso, sem erros/avisos |
| `npm.cmd test` | **69 testes passaram**, 6 arquivos, após campanha de dezembro e turnos de sexta |
| `npm.cmd run build` | Build de produção compilada; `/`, `/admin` e handlers de API gerados |
| `npm.cmd run test:e2e` | **5 cenários passaram**, 1 duplicação administrativa mobile pulada intencionalmente |
| `npm.cmd run test:responsive` | Rodada completa anterior: **27 cenários passaram**, 9 perfis Chromium/WebKit, sem falhas ou testes pulados |
| `npm.cmd run test:responsive -- chromium-compact webkit-tablet` | Revalidação final após campanha de 01 a 04/12 e turnos de sexta: **6 cenários passaram**, sem falhas, skips ou flaky |

A linha `test:e2e` registra a rodada inicial. A matriz ampliada `test:responsive` executou os três cenários de responsável, professor e administração em todos os nove perfis, incluindo celulares compactos, paisagem e tablets. Não há skips nessa matriz. A cobertura, as correções encontradas e as evidências da rodada atual estão em [responsiveness.md](responsiveness.md).

Após os esclarecimentos do solicitante, `npm.cmd run check` foi executado novamente com sucesso: TypeScript, lint sem avisos, 66 testes e build. A cobertura nova verifica leitura do board/formulário existente, rótulos Dropdown, observações Text/Long Text, identidade canônica por e-mail, dias MW/TTH, períodos e restrições, extensão exclusivamente online, datas configuradas, duração máxima de 30 minutos, IDs estáveis, rejeição de texto ambíguo/duplicidades, local presencial comum e cancelamento sem o slot na oferta atual. O demo também é validado nos dias/períodos corretos, mantendo 13:29 exclusivamente online.

Com as fixtures finais, os fluxos de responsável, professor e administração foram repetidos em Chromium compacto (320 × 740) e WebKit tablet (768 × 1024): seis cenários aprovados, exit code 0. Asserções adicionais conferem o local presencial em PT/EN na revisão e no card. A matriz completa anterior permanece como histórico; os outros sete perfis não foram repetidos após essa alteração. Sem credenciais reais, não houve leitura/escrita no board da escola.

No sandbox Windows, o encerramento automático do servidor Playwright ficou retido após os cenários passarem. O comando completo foi repetido com autorização fora do sandbox e terminou com **exit code 0**, 5 passados/1 pulado. A correção da comparação de origem em loopback e a checagem de e-mail novo foram verificadas nesse ciclo. As falhas intermediárias foram corrigidas; os números acima se referem à execução final, não a testes presumidos.

## Cobertura e rastreabilidade

A rodada mais recente de 13/11/2026 aprovou `npm.cmd run check` com **69 testes** e a matriz selecionada com seis cenários. A cobertura adicional valida as quatro datas de 01 a 04/12/2026 no demo e no exemplo, ausência de segunda-feira, oferta condicional de Friday Morning/Friday Afternoon, leitura dos rótulos reais no contrato Monday, observações de sexta por modalidade e preservação das quatro sessions acadêmicas. O E2E confere exatamente os dias 1, 2, 3 e 4 habilitados no calendário e conclui remarcação para sexta, dia 4. A rodada anterior de 66 testes descrita acima permanece como histórico.

| Requisitos/cenários | Evidência |
| --- | --- |
| RF01–02: OTP, sessão, reuso, validade, tentativas, cooldown, renovação/revogação | `tests/auth.test.ts`, login E2E com código errado e depois válido |
| RF03–04: zero/uma/várias PTSCs, irmãos, quatro sessions, duas unidades, homônimos, vínculo autorizado | `tests/scheduling.test.ts`; busca no assistente E2E |
| RF05–09: modalidade/disponibilidade, duplicidade, slots ocupados, sobreposição e idempotência | testes de reservas simultâneas por aluno e professor/intervalos distintos sobrepostos; E2E de agendamento |
| RF10–12: quatro operações, manutenção de horário, slot liberado, histórico e motivo | testes do domínio; fluxo completo E2E desktop/celular |
| RF13–14: 07:59, 08:00, 08:01, 13:29, 13:30, milissegundo após corte, passado/futuro, UTC/data e transição histórica | `tests/time.test.ts`; admin gerencia após corte em teste do serviço |
| RF15–18: idiomas fixos por destinatário, falha Calendar, notificações pendentes/incertas, ausência de envio/Meet fake | testes do domínio e adapters HTTP; status demo no E2E; OTP professor EN |
| RF19–21: nome completo, conectores, telefone, edição de contato e nova verificação | Zod/serviço; prova vinculada à sessão e e-mail; OTP de novo contato no E2E |
| RF22–24: roles, teacherId, IDOR, professor sem contatos nem escrita, admin e filtros | DTO redigido inspecionado e endpoint proibido chamado diretamente no E2E; testes do serviço |
| RF25: PT/EN e persistência | navegação em `/` e `/admin`, troca de idioma e reload E2E |
| Correção TEACHER | teste exige mapeamento e confere ordem do payload e nome obtido por ID oficial |
| Monday/API | paginação, relação atual `linked_item_ids`, falhas GraphQL/timeout, mutação incerta |
| Formulário de disponibilidade existente | `tests/availability.test.ts`: sete campos mapeados, labels Dropdown, texto/Long Text, e-mail canônico, MW/TTH e períodos, observações estritas, extensão somente online, datas não presumidas, blocos <=30 minutos e fixtures coerentes |
| Local presencial e alteração da oferta | `tests/scheduling.test.ts`: unidade acadêmica não bloqueia presencial, avisos PT/EN usam o espaço físico da Joyful Village, cancelamento conserva o intervalo mesmo após retirada do slot |
| Limite Long Text | partes <=1.800, checksum/validação, roundtrip Unicode sem quebrar surrogate, capacidade insuficiente sem truncamento |
| Google Calendar | criar uma vez, retry lendo mesmo evento, PATCH, DELETE, conferência assíncrona e OAuth inválido |
| E-mail/WhatsApp | chave idempotente, template/idioma e recibo obrigatório; resposta sem recibo não vira sucesso |
| Coordenação | fila demo concorrente; contrato Lua de aquisição/liberação por token e retenção diante de gravação incerta |
| Produção indisponível | demo explicitamente bloqueado e configuração faltante sem fixtures nem chamadas falsas |
| Acessibilidade/responsividade | matriz de nove perfis, painel/admin em todas as larguras, checagem de overflow em cada etapa, foco do diálogo, Escape, filtros nativos e screenshots PT/EN |

## O que ainda exige ambiente da escola

Em 18/11/2026, a validação isolada Google confirmou refresh token e leitura de metadados do calendário da escola, HTTP 200, `owner` e `America/Sao_Paulo`. Sem itens de eventos, escrita ou convites. Evidência em [calendar-homologation.md](calendar-homologation.md). Esse ensaio não executou novamente as suítes locais nem homologou Meet ou o fluxo integrado.

Esses testes não substituem homologação externa: Monday com IDs/colunas/tipos reais e dados migrados; concorrência com dois processos e Redis aprovado; failover/eviction/crash do coordenador; autorização Google duradoura e ciclo de eventos/Meet; gateways oficiais, templates/consentimentos, recibos e entregas reais. Esses ensaios completos não foram declarados concluídos.

A verificação de acessibilidade foi básica e automatizada/visual; não foi feita auditoria WCAG completa ou ensaio com leitor de tela real. A rodada atual usa Chromium e WebKit em emulação, não dispositivos físicos ou Safari instalado em aparelhos Apple. Os limites estão documentados no [relatório de responsividade](responsiveness.md).

Ao repetir E2E, prefira um servidor de desenvolvimento recém-iniciado. Se reutilizar um servidor existente, os limites reais de OTP continuam ativos entre execuções; reinicie o demo para restaurar o cenário e não reduzir proteções apenas para o teste passar.
