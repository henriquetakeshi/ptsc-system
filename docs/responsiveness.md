# Validação de responsividade

## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Publicação vigente — 25/11/2026

Rodada atual: seis fluxos em Chromium 320×740 e seis em WebKit 768×1024, aprovados. Doze combinações de páginas/largura verificadas também no domínio, logo carregada e zero overflow em 320/1280. Páginas informativas em PT/EN verificadas localmente. Matrizes anteriores permanecem históricas; não foram testados aparelhos físicos/Safari instalado. Ver [registro da publicação](production-release-2026-11-25.md).

## Verificação vigente — 25/11/2026

Quinze cenários E2E repetidos após a última correção de fluxo e aprovados: cinco em Chromium 1280×900, cinco em Chromium 320×740 e cinco em WebKit 768×1024. Relatório `.tmp/nov24/responsive-nov25.json` e artefatos por perfil em `test-results/responsive/`. Smoke do Preview final protegido aprovou início familiar em desktop/320 px e equipe em 320 px, logo carregada e zero overflow; evidência `.tmp/nov24/release-preview-http-report.json`. Check completo local/remoto: 266 testes/22 arquivos, TypeScript, lint e build.

O catálogo HTML dos dezenove templates foi conferido separadamente em 1280/320 px, incluindo textos, variáveis, filtro, cópia e overflow zero; `.tmp/nov25/catalog-browser-report.json`. Esses ensaios usam navegadores emulados, sem afirmar validação em aparelhos físicos, Safari Apple real ou auditoria WCAG completa. A matriz de nove perfis continua disponível, mas nesta rodada foram executados somente os três perfis acima. Os registros anteriores são históricos.

## Verificação de 24/11/2026

Check local com 240 testes em vinte arquivos, TypeScript, lint e build aprovado. Quinze E2E, cinco por perfil, aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024, sem skips ou falhas na rodada final. Um seletor antigo de confirmação administrativa foi corrigido; a árvore de processos de uma rodada presa foi encerrada de forma restrita antes da repetição aprovada. Evidências em `.tmp/nov24/check-final.json` e `test-results/responsive/summary.json`. O fluxo de duas horas, os participantes e as notificações têm cobertura adicional em tests/notice.test.ts, co-teaching.test.ts, friday-workday.test.ts, message-templates.test.ts e adapters.test.ts. Os relatos datados abaixo são históricos; não substituem homologação real de PTSC/Meet/WhatsBoard.

## Busca inicial sem vínculo — 19/11/2026

`npm.cmd run check` final aprovado: TypeScript, lint, **184 testes em 14 arquivos** e build. Oito novos casos de `tests/guardian-policy.test.ts`; dois testes da regra antiga atualizados para a decisão substitutiva. Quinze E2E passaram (cinco por perfil) em Chromium desktop 1280×900, Chromium compacto 320×740 e WebKit tablet 768×1024, sem falhas/skips/flaky. Após inspeção visual, os textos antigos de primeiro acesso foram corrigidos em PT/EN; o cenário de família nova foi repetido no compacto, com orientação de busca sem aprovação prévia. O check completo passou novamente após o ajuste de texto.

A cobertura inclui primeiro agendamento sem vínculo prévio, pesquisa exata com dados mínimos e main teacher, bootstrap sem listagem geral, reserva/liberação, titularidade preservada, outra conta bloqueada, criação administrativa com prova do contato, proposta/aprovação online, prioridade e IATE. Nenhuma mensagem ou reunião real foi criada. A lista docente local foi conferida por leitura: 32 e-mails únicos/32 correspondências canônicas; configuração e autorizações intactas. Evidências `.tmp/guardian-policy/test-verification.json`, `e2e-verification.json` e `staff-authorization-check.json`.

Os outros seis perfis e dispositivos físicos não foram repetidos nesta revisão. O demo permanece ativo; escrita Monday, Meet e canais reais continuam pendentes de homologação.

## Rodada atual — 19/11/2026, elegibilidade Park Way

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


**Rodada registrada — 17/11/2026, integração Resend:** oito cenários aprovados novamente em Chromium compacto (320 × 740) e WebKit tablet (768 × 1024), sem falhas, skips ou flaky. Os fluxos de responsável, disputa de seleção, professor e administração preservam layout e estados honestos de demonstração após a mudança no runtime e no resultado das notificações. `check` passou com 97 testes, TypeScript, lint e build. Essa rodada não enviou e-mails reais nem repetiu os outros sete perfis da matriz; dispositivos físicos e Safari real continuam pendentes.

## Rodada anterior — 16/11/2026

**Rodada atual — 16/11/2026:** oito cenários aprovados em Chromium compacto (320 × 740) e WebKit tablet (768 × 1024), sem falhas, skips ou flaky. São quatro cenários por perfil: responsável, disputa de seleção entre duas sessões com liberação ao fechar, professor e administração. As verificações de layout abrangem o novo aviso de prioridade de cinco minutos, o novo texto de OTP/cooldown e o corte às 08:00:59. O segundo participante da disputa usa um contexto adicional para autenticação e chamadas de API; a interface principal usa o perfil selecionado.

TypeScript, lint, build e 81 testes unitários/de contrato aprovados; detalhes da execução em [test-plan.md](test-plan.md). Não foram repetidos os demais sete perfis da matriz histórica nem utilizados aparelhos físicos/Safari real.

Após a revisão do reenvio OTP para cinco minutos, os mesmos oito cenários foram repetidos com sucesso, sem falhas, skips ou flaky. Os textos PT/EN e os controles continuam respeitando o tempo de espera retornado pelo servidor, inclusive quando o limite de três códigos por hora exige espera maior.

Nova revalidação em 16/11 após substituir “300s” por minutos e segundos no último minuto: os mesmos oito cenários passaram novamente nos dois perfis, incluindo as verificações de layout dos botões de login e de verificação de novo e-mail. A apresentação PT/EN foi conferida nos limites de 61, 60 e 1 segundo; typecheck, lint, build e 81 testes também passaram. Não houve ampliação da matriz ou validação em hardware físico nesta mudança.

## Histórico — 13/11/2026

**Matriz completa anterior: 27 cenários passaram nos nove perfis abaixo, sem falhas, testes pulados ou retries/flaky.** A execução completa de `npm.cmd run test:responsive` terminou com exit code 0 após as correções descritas neste documento. Revalidações posteriores são registradas separadamente, sem pressupor nova execução dos nove perfis.

Ambiente: Windows, Node 26.13.1, Playwright 1.65.0, Chromium 158.0.8127.18 (build 1254) e WebKit 27.2 (build 2388). As versões são dos binários de teste do Playwright, não uma alegação sobre versões estáveis instaladas em dispositivos dos usuários.

| Perfil | Motor | Viewport CSS | Resultado |
| --- | --- | --- | --- |
| Desktop | Chromium | 1280 × 900 | 3/3 |
| Celular compacto | Chromium | 320 × 740 | 3/3 |
| Celular em retrato | Chromium | 390 × 844 | 3/3 |
| Celular em paisagem | Chromium | 844 × 390 | 3/3 |
| Tablet em retrato | Chromium | 768 × 1024 | 3/3 |
| Tablet em paisagem | Chromium | 1024 × 768 | 3/3 |
| Desktop | WebKit | 1280 × 900 | 3/3 |
| Celular em retrato | WebKit | 390 × 844 | 3/3 |
| Tablet em retrato | WebKit | 768 × 1024 | 3/3 |

## Revalidação após disponibilidade e local presencial

Em 13/11/2026, após implementar a leitura do formulário existente, as novas regras de disponibilidade, o local presencial comum e as fixtures finais, foi executado `npm.cmd run test:responsive -- chromium-compact webkit-tablet`: **6 cenários passaram**, sem falhas, skips ou flaky, exit code 0. Foram repetidos os fluxos de responsável, professor e administração em 320 × 740 (Chromium) e 768 × 1024 (WebKit), com checagens de layout e asserções do local “Espaço físico da Joyful Village”/“Joyful Village premises” na revisão e no card.

Os outros sete perfis da matriz anterior não foram repetidos nessa mudança. A suíte final `npm.cmd run check` também passou com TypeScript, lint sem avisos, **66 testes em seis arquivos** e build. As limitações sobre dispositivos físicos permanecem.

## O que foi executado em cada perfil

Nova rodada de 13/11/2026 após configurar a campanha de 01 a 04/12/2026 e Friday Morning/Friday Afternoon: os mesmos dois perfis selecionados passaram novamente (**6/6**, exit code 0). O calendário foi verificado com exatamente quatro datas habilitadas e a remarcação concluída para sexta, 4 de dezembro. `npm.cmd run check` passou com **69 testes**, TypeScript, lint e build; o lint também passou após acrescentar as asserções E2E. Os demais sete perfis não foram repetidos nessa alteração. As contagens de 66/49 testes acima são das rodadas anteriores.

1. **Responsável:** login e OTP inválido/válido; home; busca do aluno; calendário e escolha de horário; revisão e dados de contato; verificação de novo e-mail; agendamento; remarcação; modalidade mantendo horário; cancelamento com motivo e confirmação; resultado e pendências demo; fechamento por Escape; troca de idioma e persistência; calendário e formulário de revisão em inglês.
2. **Professor:** autenticação em `/admin`; reuniões próprias; disponibilidades expandidas; layout em português/inglês; ausência de contatos de responsáveis na resposta; ausência de botões de edição; chamada direta de escrita proibida; rejeição de POST com origem externa.
3. **Administração:** autenticação; filtros por session, unidade e data; estado vazio e limpeza de filtros; remarcação concluída; painel em inglês; diálogos de modalidade, revisão e cancelamento em inglês.

As verificações são executadas ao longo dos fluxos, não apenas no cabeçalho/home. Elas conferem largura do documento, limites horizontais e overflow interno dos painéis/calendário/diálogo, conteúdo dos botões, espaço para o filtro de data e limites verticais do diálogo. O fluxo por teclado verifica a permanência do foco dentro do diálogo e seu fechamento por Escape. Há rolagem vertical intencional em formulários longos, incluindo na orientação de 390 px de altura; os controles foram alcançados e utilizados durante o teste.

Foram geradas capturas de login, home, calendário, contato, painel/filtros administrativos e telas em inglês; capturas representativas de celular compacto, tablet e WebKit foram inspecionadas visualmente. A logo original aparece no cabeçalho compartilhado. Os dados são fictícios e nenhum provedor externo de negócio foi acionado.

## Problemas encontrados e corrigidos

- **Foco no celular em paisagem:** a navegação nativa por Tab permitiu que o foco saísse dos controles do diálogo no perfil 844 × 390. O componente agora controla o ciclo de Tab/Shift+Tab entre controles visíveis e habilitados, mantendo a semântica do diálogo nativo e Escape. A execução final passou em todos os motores/perfis.
- **Filtros estreitos no celular:** a inspeção de 320 px mostrou o campo de data sem espaço confortável para o texto completo e o seletor nativo. Até 480 px, professor e data passam a ocupar uma linha inteira. O teste verifica espaço mínimo para o controle de data e utiliza o filtro com uma data preenchida.
- **Leitura de SameSite pelo WebKit Windows:** o export de cookies do navegador reportou `None`, enquanto a resposta HTTP do sistema contém `SameSite=Strict`. O teste passou a conferir `SameSite=Strict` e `HttpOnly` no header `Set-Cookie` real, além de verificar o cookie HttpOnly no navegador e a rejeição de origem externa. A política do servidor não foi flexibilizada. A discrepância de metadados desse ambiente não é apresentada como prova de comportamento do Safari real.

As falhas da primeira rodada não foram ocultadas por skips ou retries. Após os ajustes, a matriz inteira foi executada novamente: nove perfis, três cenários por perfil, todos aprovados. Naquela rodada, `npm.cmd run check` também passou: TypeScript, lint, 49 testes unitários/de contrato e build. A suíte foi posteriormente ampliada; consultar [test-plan.md](test-plan.md).

## Reproduzir

```powershell
npx.cmd playwright install chromium webkit
npm.cmd run test:responsive
```

Para um perfil:

```powershell
npm.cmd run test:responsive -- chromium-compact
npm.cmd run test:responsive -- webkit-tablet
```

Encerre o servidor de desenvolvimento na porta 3000 antes de começar. A configuração exige um servidor novo e inicia um processo separado por perfil; isso restaura as fixtures e isola os limites de OTP sem desabilitar as proteções. Os comandos não alteram o modo de produção da aplicação.

Definições: `e2e/responsive-profiles.json`, `playwright.responsive.config.ts`, `scripts/test-responsive.mjs`, `e2e/responsive.ts` e `e2e/ptsc.spec.ts`.

Evidências locais, ignoradas pelo Git:

- `test-results/responsive/summary.json`: resultado agregado da última execução, que pode conter apenas os perfis selecionados no comando.
- `test-results/responsive/<perfil>/results.json`: contagem, tempos e resultados dos cenários.
- `test-results/responsive/<perfil>/artifacts/`: capturas e, em falhas, traces/contexto.

## Limites e validação física pendente

Esta rodada valida navegadores automatizados e viewports emulados no Windows. **Não foram usados iPhone, iPad ou Android físicos, nem o Safari instalado em macOS/iOS.** O WebKit do Playwright permite detectar diferenças do motor, mas não equivale a executar o Safari de um dispositivo Apple. [Documentação dos navegadores Playwright](https://playwright.dev/docs/browsers), [emulação de dispositivos](https://playwright.dev/docs/emulation).

Para a validação em aparelhos reais ainda devem ser conferidos:

- Safari de iPhone/iPad e Chrome de Android com teclado virtual aberto, digitação e rolagem dos formulários.
- Mudança de orientação com o diálogo aberto, barras dinâmicas do navegador e áreas seguras de aparelhos com recorte de tela.
- Zoom/configuração de texto do sistema e interação por toque em hardware real.
- Leitor de tela/VoiceOver, caso se deseje homologação de acessibilidade; esta rodada não é auditoria WCAG completa.

As integrações reais permanecem sujeitas ao checklist institucional; os resultados desta página se referem ao demo funcional e não à entrega de mensagens ou criação de eventos reais.
