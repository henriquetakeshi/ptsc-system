# Recuperação local — 01/12/2026

O projeto foi restaurado para desenvolvimento neste computador emprestado. O código da aplicação, as integrações e o lockfile foram preservados. Nenhum deploy, projeto Vercel, repositório remoto, domínio, banco ou configuração de produção foi criado ou alterado.

## Acesso diário

Abra `../PTSC-Local.code-workspace` no VS Code. Esse workspace seleciona as ferramentas portáteis deste computador; abrir somente a pasta do projeto não aplica as configurações de terminal do workspace.

O servidor local está em **http://127.0.0.1:3000**, em demonstração. Para iniciá-lo novamente, execute `../Iniciar-PTSC.cmd` ou a tarefa **PTSC: desenvolvimento local seguro** em Terminal → Executar Tarefa. Para encerrá-lo, use `../Encerrar-PTSC.cmd`; ele identifica exclusivamente o iniciador e runtime desta pasta antes de encerrar sua árvore. Inicie apenas uma instância na porta 3000. Os dados fictícios são descartados ao reiniciar.

As tarefas **PTSC: testes locais seguros** e **PTSC: build local seguro** usam o mesmo isolamento. No terminal aberto pelo workspace, `node --version` deve mostrar `v22.23.5`, e `npm.cmd --version`, `10.9.9`. Use `npm.cmd` no PowerShell.

Comandos seguros, a partir de `ptsc-system`:

```powershell
& ..\.tools\node-v22.23.5-win-x64\node.exe ..\.tools\run-local.mjs typecheck
& ..\.tools\node-v22.23.5-win-x64\node.exe ..\.tools\run-local.mjs lint
& ..\.tools\node-v22.23.5-win-x64\node.exe ..\.tools\run-local.mjs test
& ..\.tools\node-v22.23.5-win-x64\node.exe ..\.tools\run-local.mjs build
```

Não execute build e desenvolvimento simultaneamente: ambos geram arquivos em `.next` e `next-env.d.ts`. Encerre o servidor antes da suíte de navegador, que inicia o próprio servidor. Para restaurar dependências futuramente, use `npm.cmd ci`, preservando `package-lock.json`.

## Ferramentas e versões

| Ferramenta | Situação |
| --- | --- |
| Node.js do sistema | 26.14.0, preservado; não é o runtime selecionado para este projeto |
| Node.js do projeto | 22.23.5 portátil, em `../.tools/node-v22.23.5-win-x64`; atende `engines.node=22.x` |
| npm do projeto | 10.9.9, fornecido com Node 22 |
| VS Code | 1.148.0 já instalado |
| Codex | Extensão `openai.chatgpt` já instalada; esta sessão está operacional |
| Git | 2.56.1.windows.2, distribuição oficial MinGit portátil em `../.tools/git` |
| Vercel CLI | 68.0.0, instalação local separada em `../.tools/vercel-cli` |
| Playwright | Chromium e WebKit instalados em `../.tools/playwright` |

Node e Git portáteis tiveram SHA256 conferido com suas distribuições oficiais. As instalações ficam na pasta do backup, sem substituir ferramentas globais do computador emprestado. Não é necessário instalar pnpm, Yarn, Bun, Python, .NET, Docker ou um banco local para executar o projeto demonstrativo.

Versões efetivas do lockfile: Next.js 16.4.6; React/React DOM 19.3.1; TypeScript 5.9.3; Tailwind CSS 4.3.5; Zod 4.6.7; Vitest 4.1.12; Playwright 1.65.0; `@neondatabase/serverless` 1.2.1. `npm ci` instalou 403 pacotes sem atualização do lockfile. A CLI Vercel foi instalada fora das dependências da aplicação.

## Estrutura preservada

| Caminho | Papel |
| --- | --- |
| `src/app` | Next App Router, páginas e rotas HTTP de autenticação, PTSC e manutenção |
| `src/components` | Interface PT-BR/EN e fluxos por perfil |
| `src/lib/domain` | Regras, campanha, conflitos, disponibilidade, solicitações e mensagens |
| `src/lib/auth` | OTP familiar, autorização e senhas da equipe |
| `src/lib/integrations` | Monday, Neon/PostgreSQL, Redis legado, Resend e Google Calendar/Meet |
| `src/lib/demo` | Repositório e contas fictícias em memória |
| `tests`, `e2e` | Testes offline e navegador demonstrativo |
| `homologation`, `scripts` | Incluem ferramentas operacionais reais; não executar indiscriminadamente |
| `docs`, `AGENTS.md`, `CONTINUITY.md` | Decisões, documentação e instruções do projeto |
| `.tmp` | Evidências privadas históricas e novos logs locais, excluídos de Git/deploy |

Monday permanece a fonte de negócio; Neon coordena estado transitório e locks em produção. Calendar/Meet e Resend foram preservados. WhatsApp continua pendente, Pluga definitivamente descartado e lembretes cancelados. Nenhum script histórico de escrita ou homologação real foi executado.

## Ambiente e credenciais

Os dois arquivos criptografados conferiram em tamanho e SHA256 com `BACKUP-MANIFEST.json`, e a chave autenticou ambos por HMAC antes da descriptografia. Foram extraídas as 217 entradas do projeto e as 159 do pacote confidencial. A conferência posterior dos 376 arquivos não encontrou arquivos ausentes. `.env.local`, `package-lock.json` e o código da aplicação conferiram com o backup.

O arquivo temporário usado para fornecer a chave e os dois ZIPs descriptografados gerados durante a restauração foram removidos após a conferência. Os originais criptografados e todos os arquivos extraídos foram preservados. A chave não consta deste documento nem dos scripts de desenvolvimento.

`.env.local` foi recuperado integralmente e permanece excluído de Git e do upload Vercel. Conferência sem imprimir valores:

- `DEMO_MODE=true` e três gates de gravação/aprovação em `false`;
- seis administradores e 31 docentes preservados;
- segredo de sessão, hashes de senha, token/schema Monday, Resend e OAuth Google presentes;
- 29 chaves recuperadas, frente a 31 nomes no exemplo atual;
- ausentes localmente: `CRON_SECRET` e `WHATSAPP_TRANSPORT`.

Essas duas ausências não bloqueiam o demo. `CRON_SECRET` pertence à manutenção de produção: sem ele, a rota de manutenção local permanece indisponível. `WHATSAPP_TRANSPORT` tem padrão no código e é definido como `unconfigured` pelo iniciador seguro e pelo terminal do workspace. Nenhuma credencial de produção foi baixada para preencher essas lacunas.

`../.tools/run-local.mjs` remove do ambiente dos processos os valores das chaves dos arquivos `.env*`, aplica demo explícito, desabilita os gates, usa origem loopback e segredo de sessão efêmero. Next.js preserva essas variáveis de processo ao carregar `.env.local`. Em demo, repositório, coordenação, Calendar e mensagens usam adaptadores em memória, sem acesso aos serviços reais. Build e testes foram executados dessa forma. O servidor escuta somente em `127.0.0.1`.

Não substitua `.env.local` por `.env.example`: o exemplo contém listas históricas e não representa as autorizações atuais. Não use `vercel env pull --yes` sobre o arquivo recuperado, nem envie seu conteúdo à Vercel. Se uma nova configuração de desenvolvimento se tornar necessária, obtenha credenciais próprias de teste, por canal privado, e confira os gates antes de iniciar. Não copie valores entre Development, Preview e Production por suposição.

A sessão Vercel está em `../.tools/vercel-auth`, fora da pasta da aplicação. Esse diretório contém credenciais locais e não deve ser versionado, compartilhado ou incluído em um pacote de código. Ao devolver o computador, encerre a sessão da CLI e as sessões do VS Code/Codex, e remova as cópias locais privadas após garantir um backup seguro. Não altere nem revogue as credenciais das integrações de produção como parte dessa limpeza.

## Vercel existente e autenticação

Login concluído pelo próprio usuário via device flow, conta `henriquetakeshi`. A CLI confirmou, a partir de `ptsc-system`:

- equipe: `henriques-projects-64b395d1`;
- projeto: `joyful-village-ptsc-system`;
- ID: `prj_Hm1M80rvMcE617wV7UrfWyCgSrPf`;
- organização: `team_nCEeaZ43NYXBqfFa9YpH1ZsX`;
- runtime remoto: Node.js 22.x;
- raiz: `.`; framework: Next.js;
- instalação remota: `npm ci --include=dev`; build remoto: `npm run check`;
- repositório Git: não conectado.

`.vercel/project.json` foi restaurado sem alteração. O conector Vercel da conversa retornou projeto não encontrado/lista vazia; a CLI autenticada confirmou o recurso correto. Essa diferença de acesso do conector não significa que o projeto deva ser recriado.

O terminal do workspace encontra `vercel.cmd` em `../.tools/bin`, que seleciona a CLI e a sessão locais. Para conferir futuramente, sem publicar:

```powershell
vercel.cmd whoami --non-interactive
vercel.cmd project inspect --non-interactive --scope henriques-projects-64b395d1
```

Se a sessão expirar, execute `vercel.cmd login` e autorize a mesma conta pelo navegador. Vínculo e autenticação para futuros deployments estão prontos. Qualquer deploy continua dependendo de nova autorização do solicitante. Não executar `vercel` sem subcomando, `deploy`, `redeploy`, promoção, rollback, alteração de env ou domínio nesta restauração.

## Validação realizada

| Verificação | Resultado |
| --- | --- |
| Integridade e autenticação do backup | Aprovadas; nenhum dos 376 arquivos faltando |
| Instalação pelo lockfile | Aprovada, 403 pacotes |
| TypeScript | Aprovado |
| Lint | Aprovado, zero erros; um aviso preexistente de `CalendarService` não usado em `tests/meet-access.test.ts:9` |
| Vitest offline | 383 testes em 30 arquivos aprovados |
| Build Next/webpack | Aprovado, páginas estáticas e rotas dinâmicas geradas |
| E2E Chromium desktop | Execução parcial: sete cenários aprovados, um falhou por data fixa já passada; matriz interrompida |
| E2E Chromium compacto/WebKit tablet | Não executados após o diagnóstico da falha de data |
| Servidor local | Iniciado em modo demonstração, com credenciais reais removidas do processo |
| HTTP local | `/`, `/admin`, `/sobre`, `/privacidade` e `/termos` em 200; bootstrap 200 com `demo=true`; manutenção indisponível em 503 sem segredo de cron |

A falha E2E está em `e2e/in-person-requests.spec.ts`: o cenário solicita explicitamente **01/12/2026 às 13h**. Na execução, esse horário já havia passado; a aplicação mostrou corretamente “Escolha um horário com pelo menos duas horas de antecedência”. O teste esperava fechamento do diálogo e aprovação do pedido. É necessário controlar o relógio de teste ou atualizar a preparação sintética desse cenário em uma tarefa de manutenção dos testes. Não se alterou o relógio do computador, a campanha ou a regra de antecedência para obter aprovação artificial.

Passaram no Chromium desktop: consulta após fechamento de agendamento; jornada IATE com mudanças e cancelamento; reunião conjunta e visualização docente; dois cenários de pesquisa parcial; quatro operações familiares; concorrência/liberação do hold. Os demais cenários e perfis não estão homologados por esta execução. Nenhum dado real foi usado nos testes, nem mensagem, reserva, evento ou notificação real disparada.

Evidências: `.tmp/recovery-2026-12-01/{typecheck,lint,test,build,responsive,dev}.log`, `restoration-integrity.json`, `http-smoke.json` e artefatos da falha em `test-results/responsive/chromium-desktop/artifacts`. A matriz interrompida não produziu relatório final completo; o log e a captura do erro preservam os resultados parciais.

## Arquivos ausentes e pendências

1. **E2E dependente de data:** corrigir a preparação de tempo do cenário acima e depois completar os perfis de navegador. Não bloqueia edição, build ou uso demonstrativo.
2. **Git histórico:** não havia `.git` na aplicação. `../git-original/.git` preserva metadados do diretório superior original, sem pastas `objects` e `refs`; não constitui repositório Git autônomo utilizável. O manifesto registra zero commits alcançáveis. Nada foi movido, inicializado ou conectado ao GitHub. Git está disponível para uso futuro, mas não há histórico versionado recuperável comprovado.
3. **Configuração global original:** histórico de conversas e preferências globais do VS Code/Codex não fazem parte do backup. A extensão atual e esta sessão permitem trabalhar; preferências pessoais adicionais precisam ser refeitas manualmente se necessárias.
4. **Variáveis locais opcionais:** `CRON_SECRET` ausente e transporte WhatsApp não explícito no backup; comportamento seguro local explicado acima. Não preencher com valores de produção.
5. **Aviso de lint preexistente:** importação não utilizada, sem erro de build. A versão ESLint do lockfile também recebeu aviso de fim de suporte na instalação; não foi atualizada durante a recuperação.

`node_modules`, `.next` e navegadores eram exclusões intencionais do backup e foram recriados. Python, Docker e runtimes alternativos não são dependências identificadas. O Next regenerou `next-env.d.ts` para apontar a `.next/dev/types` durante `next dev`; isso é comportamento do framework, sem alteração de arquitetura. As adições desta recuperação são os iniciadores locais, workspace, tarefas VS Code, relatório e exclusão de `.vscode/` do upload Vercel.

## Avaliação documental

AGENTS.md, CONTINUITY.md, README, critérios de `docs/documentation-sync.md`, configuração e guias locais do Next foram consultados. Os cinco documentos controlados foram avaliados: não houve mudança de requisitos, visão, arquitetura, fluxos ou produção; resultados e caminhos específicos desta máquina ficam neste relatório. Fontes institucionais e documentos remotos foram preservados, sem gravações no Drive.
