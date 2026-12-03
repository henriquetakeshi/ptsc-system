# CONTINUITY — PTSC Scheduling / Joyful Village

## Estado atual — deploy Git automático validado, 03/12/2026

Integração validada: PR #1 integrado na main, merge b08d29fad7de927ca8f676bae0f1a909175ecd82; a Vercel criou automaticamente dpl_E4TcMDMnzxt3ARCjXVAYd5nmTvoE, source=git/ref=main, READY em https://ptsc.joyful.com.br. Referência anterior dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP. Quatrocentos testes/32 arquivos, TypeScript, lint sem erros (um aviso preexistente) e build aprovados localmente e na Vercel. Somente main publica automaticamente; develop e demais branches não geram Preview automático. Push direto em main também publica e deve ser evitado no trabalho diário. O build remoto npm run check precisa passar antes de servir a nova revisão; uma falha mantém a versão anterior.

A conexão foi autorizada pelo solicitante; GitHub App liberado e vinculação concluída na tela Git do projeto existente após recusa genérica da CLI. Nenhum novo projeto, variável, banco ou DNS alterado. Node22.x, build/install/root, proteções, autoatribuição e metadados de ambiente preservados. Domínio customizado e aliases anteriores mantidos; aliases gerados pelo próprio Git deployment são artefatos da Vercel. Páginas e bootstrap em 200, acesso administrativo anônimo em 401, demo desativado e zero erros no intervalo observado. Auditoria das dependências de produção: zero vulnerabilidades; avisos npm completos de desenvolvimento ficam para manutenção separada. Sem dados, sessões, reservas, eventos ou notificações reais para teste. Servidor local permanece encerrado a pedido do usuário.

Cinco documentos avaliados: ERS e Visão preservadas por não haver alteração funcional ou de escopo de negócio; ARQ e OPS atualizadas no fluxo versionado/deploy, TST atualizado em RT-40. Nativos com requiredRevisionId e releitura, tabelas10/11/8 e abas preservadas; fontes locais sincronizadas. Paginação PDF não revalidada. Ver docs/github-workflow.md e .tmp/vercel-git/automatic-verification.json. A autorização desta etapa substitui as restrições históricas de CLI exclusiva, sem autorizar operações reais de negócio para teste.

## Integração Git/Vercel — preparação autorizada, 03/12/2026

O solicitante autorizou conectar o repositório privado henriquetakeshi/ptsc-system ao projeto Vercel existente joyful-village-ptsc-system. A política versionada permite deployments Git somente da main; develop e outras branches continuam para sincronização e testes locais, sem Preview automático. Merge ou push direto em main dispara npm run check, que verifica tipos, lint, testes e build antes da publicação. Em falha, a versão anterior continua no domínio. Projeto/equipe, variáveis, dados, cron, integrações e DNS devem ser preservados. A autorização substitui a etapa anterior limitada à CLI; CLI continua disponível para manutenção/recuperação autorizadas. Ver docs/github-workflow.md e .tmp/vercel-git para a conferência da vinculação e do pipeline.

## Estado atual — migração GitHub, 03/12/2026

Repositório privado https://github.com/henriquetakeshi/ptsc-system criado e enviado nas branches main e develop. Código e integrações da aplicação publicados foram preservados; novos scripts portáteis de desenvolvimento limpam credenciais, usam Node 22 e mantêm dados demonstrativos. next-env.d.ts é gerado localmente, com typegen antes do tsc. O histórico começa no snapshot restaurado auditado; o git-original do backup não continha objetos utilizáveis e não foi importado. Arquivos privados/credenciais, builds, dependências e evidências não foram enviados.

Validação: 400 testes/32 arquivos, geração de tipos, TypeScript, lint sem erros (um aviso preexistente) e build aprovados. Primeira rodada local sofreu timeout de criptografia sob carga; somente o iniciador local passou a usar um worker/quinze segundos. Clone efetivo de develop validado sem .env.local/.vercel/builds: dependências instaladas pelo lockfile e cache offline, tipos gerados, página/bootstrap200 e demo=true. A primeira tentativa de compartilhar node_modules por junction foi recusada pelo compilador; a prova final usou instalação própria. Não houve dados, eventos, reservas ou notificações reais para teste. Conferência em outra máquina física ainda depende de clonar/configurar nesse computador.

Vercel preservada: mesmo projeto joyful-village-ptsc-system, Node22.x, deployment dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP, sem vínculo Git e com metadados de ambiente idênticos antes/depois. Nenhum deploy, DNS ou banco alterado. Integração automática Git/Vercel continua como etapa posterior; deployments permanecem pela CLI após validação. A autorização expressa de migração substitui a proibição histórica de GitHub.

Cinco documentos avaliados: ERS e Visão preservadas por não haver mudança funcional, de público ou escopo de negócio. ARQ recebeu gestão de código/ambiente, OPS recebeu clone/rotina entre máquinas e TST recebeu RT-39. Nativos editados com requiredRevisionId, sem reconstrução de tabelas; fontes locais sincronizadas. Paginação PDF não revalidada. Ver docs/github-workflow.md e .tmp/github-migration. Configuração local do Git usa identidade noreply e exceção safe.directory limitada a este diretório auditado, devido ao proprietário distinto entre sandbox e usuário Windows; nenhum curinga foi configurado.

## Estado atual — conflito familiar de horários, 02/12/2026

Production dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP, READY em https://ptsc.joyful.com.br; anterior recuperável dpl_9TG6w2PYjHT6VUsbYmpscTHsbucm. O mesmo titular, identificado por ownerEmail normalizado, não pode confirmar reuniões de filhos diferentes em intervalos sobrepostos, inclusive com professores/modalidades diferentes. A interface mostra o alerta “Já existe uma reunião nesse horário”. Reserva, confirmação, remarcação/modalidade e envio/aprovação de solicitação revalidam; nova trava do titular usa a coordenação persistente existente. Contato de entrega não transfere titularidade; e-mails distintos não são agrupados automaticamente. Canceladas/propostas não ocupam tempo; adjacência e exceções consecutivas docentes são preservadas. Registros antigos permanecem intactos, sem ajuste retroativo.

398 testes em 31 arquivos, TypeScript, lint sem erros (um aviso preexistente), build local/remoto e 39 E2E focais nos três perfis aprovados. Dez novos casos de domínio e cinco fluxos de navegador por perfil, incluindo navegador/API demonstrativos reais; quatro cenários adicionais no domínio publicado com todas as APIs simuladas, sem sessão real. Páginas/bootstrap em 200, endpoint administrativo anônimo em 401, demo desativado e zero registros de erro no intervalo consultado. Não houve dados, reservas, eventos ou notificações reais para teste. Variáveis, bancos, integrações e DNS preservados; sem GitHub ou novo projeto Vercel. Pacote permitido de 147 arquivos sem segredos.

Cinco documentos avaliados e atualizados: RF-017 da ERS, objetivo correspondente da Visão, regras/travas/disponibilidade da ARQ, caso de conflito e RT-38 do TST e orientação de tratamento do alerta na OPS. Word13/7 tabelas, estilos e 16 outras partes preservados; downloads posteriores idênticos aos enviados. Nativos10/11/8 tabelas, abas e estilos anteriores preservados, com requiredRevisionId e releitura. Fontes locais sincronizadas; paginação PDF não revalidada. Ver docs/family-time-conflicts.md e .tmp/family-conflicts/release-verification.json. A autorização permanente de publicação após testes permanece vigente.

## Estado atual — abas e solicitações compactas, 01/12/2026

Production `dpl_9TG6w2PYjHT6VUsbYmpscTHsbucm`, READY em https://ptsc.joyful.com.br. Anterior recuperável: `dpl_8qWC5f2xeGd7RhLArd9ZkB5Wfhfq`. Agenda foi renomeada para Agendadas; contadores/título/resultados seguem o professor selecionado e demais filtros, incluindo participação conjunta. Administração tem Solicitações junto de Agendadas/Realizadas. Pedidos aparecem em linhas compactas; clique abre detalhes e análise. Professores não recebem Solicitações ou ações de aprovação/recusa. Responsáveis mantêm sua área própria, com pedidos compactos que abrem ao clicar. Sem mudança em rotas, permissões, validações ou notificações.

388 testes em 30 arquivos locais/remotos, TypeScript, lint sem erros (um aviso preexistente), build e 24 E2E focais nos três perfis aprovados. Seis cenários no código publicado passaram com APIs inteiramente simuladas; não houve sessão, dado ou operação real de usuário para teste. Configuração, bancos, DNS e aliases anteriores preservados. Requisitos RF-024 e documentos nativos de arquitetura/testes/operação atualizados e relidos; Visão avaliada e preservada. Fontes locais sincronizadas. Ver docs/request-tabs-and-counts.md e .tmp/request-tabs/release-verification.json. A autorização permanente de publicação após testes continua vigente em AGENTS.md.

## Publicação anterior — 01/12/2026 após restauração

Production `dpl_8qWC5f2xeGd7RhLArd9ZkB5Wfhfq`, READY em https://ptsc.joyful.com.br. Referência anterior `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`. Administração autenticada cria PTSC sem OTP de contato, com vínculo confirmado pela equipe; e-mail informado permanece como ownerEmail e notificações normais são preservadas. Alteração de contato existente e acesso familiar continuam protegidos. Administração e professores têm Agenda/Realizadas; a transição é automática pelo término previsto e pelo relógio do servidor, sem mudança de status no Monday, notificações ou confirmação de presença. Responsáveis não recebem a nova aba.

388 testes em 30 arquivos locais/remotos, TypeScript, lint sem erros (um aviso preexistente), build e 12 E2E focais aprovados nos três perfis. Documentos controlados atualizados e fontes locais sincronizadas. Variáveis, listas, senhas, integrações, bancos, DNS e aliases anteriores preservados. Nenhum agendamento, evento ou notificação real feito para os testes. Ver docs/admin-booking-and-completed-meetings.md e .tmp/admin-booking/release-verification.json.

O solicitante autorizou expressamente esta publicação e as futuras alterações solicitadas após aprovação dos testes pertinentes, com atualização documental conforme AGENTS.md. Não pedir confirmação rotineira por deploy já coberto; respeitar o escopo, as proteções e as permissões das ferramentas. Os limites históricos de não publicar automaticamente durante a restauração já concluída não revogam essa autorização posterior. Não usar a permissão de deploy para alterações de dados reais, credenciais ou infraestrutura fora do pedido.

Backup atualizado em 2026-12-01_00-37-00 (America/Sao_Paulo), após a correção urgente do Meet. O backup emergencial de 30/11 foi preservado. Use a mesma chave de recuperação anterior, guardada separadamente e nunca enviada ao Drive.

## Restaurar primeiro

1. Baixe esta pasta do Drive e guarde a chave de recuperação separadamente. Os dois pacotes estão protegidos com AES-256-CBC/PBKDF2-SHA256 e HMAC-SHA256; a chave não é enviada ao Drive.
2. Instale Node.js 22.x no computador novo. Na pasta do backup, execute `node RESTAURAR.mjs` e informe a chave. Isso verifica autenticação e descriptografa os dois ZIPs, sem publicar nada.
3. Extraia ambos os ZIPs no mesmo diretório de trabalho, preservando a pasta `ptsc-system`. O pacote confidencial restaura `.env.local`, arquivos privados e evidências selecionadas. Nunca envie esses arquivos para Git ou compartilhe os ZIPs descriptografados.
4. Abra `ptsc-system` no VS Code. Leia AGENTS.md e docs/documentation-sync.md; conecte novamente sua conta do Codex. Histórico do chat e configurações globais do VS Code/Codex não fazem parte deste projeto.
5. Na raiz do projeto, use `npm.cmd ci` (Windows) ou `npm ci`. Dependências e caches foram excluídos. Não use `npm install` para atualizar versões durante a recuperação.

## Tecnologias e comandos

Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, Zod 4; npm e package-lock.json preservados. Node 22.x é a versão de produção; o computador original também possuía Node 26, desnecessário à recuperação.

- Desenvolvimento: `npm.cmd run dev` → http://127.0.0.1:3000.
- Verificação rápida posterior: `npm.cmd run typecheck` e `npm.cmd run lint`.
- Testes, somente quando oportuno: `npm.cmd test`; E2E: `npm.cmd run test:e2e`. Não foram executados neste backup.
- Check completo futuro: `npm.cmd run check`; build: `npm.cmd run build`. Não executar como parte da restauração emergencial.
- Este Next exige ler os guias locais de `node_modules/next/dist/docs/` antes de escrever código.

## Configuração e projeto Vercel existente

Projeto: joyful-village-ptsc-system; projectId prj_Hm1M80rvMcE617wV7UrfWyCgSrPf; equipe henriques-projects-64b395d1; orgId team_nCEeaZ43NYXBqfFa9YpH1ZsX. `.vercel/project.json` está preservado. Domínio ativo: https://ptsc.joyful.com.br. Não crie outro projeto nem altere DNS.

Production vigente: dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe (01/12/2026), READY, com 383 testes/30 arquivos, TypeScript/lint/build local e remoto aprovados. Anterior recuperável: dpl_Dq7omh3z411tGtrSE7QP2ErHtpch. Não houve nova matriz E2E de navegador nesta correção; nove E2E pertencem à publicação anterior. O site continua na Vercel mesmo com o computador desligado.

No computador novo, autentique a CLI Vercel com a conta existente quando necessário. Nenhum login/CLI global deve ser pressuposto. O vínculo local não substitui autenticação. Não publique nada automaticamente durante a restauração e não sobrescreva variáveis remotas com as variáveis locais.

`.env.local` é recuperado pelo pacote confidencial; `.env.example` documenta as chaves. Preservados Monday (token/schema), Resend, OAuth Google/Calendar, coordenação PostgreSQL/Redis, segredo de sessão, hashes de senha e listas autorizadas, sem valores neste manual. Production e Preview têm configurações diferentes: não copiar gates, URLs ou credenciais entre ambientes por suposição. Local mantém demonstração; coordenação de Production e escritas reais continuam habilitadas na Vercel.

## Estado e pendências

Campanha 01–04/12/2026, Park Way e IATE, com regras específicas documentadas. Reuniões de quinze minutos e intervalo usual de cinco; limite familiar de duas horas antes do início. WC Cathy/MWA de sexta tem atendimento conjunto e bloqueia segunda família no mesmo intervalo; `jointOnly` precisa ser preservado pelos leitores. A compatibilidade do codec v1/v2, histórico, campus/venueCampus, pedidos de horário presencial/online e locks persistentes não pode ser descartada.

Monday é a fonte de negócio; Neon PostgreSQL coordena holds, segurança e locks. Resend e Calendar/Meet estão operacionais. WhatsApp continua pendente; Pluga foi DEFINITIVAMENTE DESCARTADO e a proposta de lembretes foi cancelada. O backup não inclui a configuração MCP privada Pluga nem restaura seu script/comando. Não ativar receitas nem repetir mensagens ou reservas históricas. Preserve os seis administradores e as autorizações docentes atuais.

Os cinco documentos controlados do Drive foram atualizados e conferidos para esta correção; IDs no AGENTS.md, fontes em docs/deliverables. Avaliar sincronização em alterações futuras. Evidências operacionais únicas de `.tmp` foram separadas dos caches e protegidas no pacote confidencial; não execute scripts históricos de escrita sem conferir autorização, idempotência e estado real. Não apagar locks persistentes para liberar uma operação.

Meet agora usa Calendar API e Google Meet API, com calendar.events e meetings.space.settings, na conta organizadora já configurada. O novo refresh token está no pacote confidencial e em Secret Production; Preview não foi alterado por essa renovação. Não replique `.env.local` em Production: o local mantém modo demo e coordenação distinta. Dezoito salas reais foram corrigidas OPEN/ALL e relidas, sem trocar links ou reenviar mensagens; novas reuniões confirmam o mesmo acesso. `meetAccess` é campo opcional do codec que precisa ser preservado; não reimplantar leitor incompatível. O solicitante confirmou ingresso direto sem organizador; contas/dispositivos/anônimo não foram testados separadamente.

Procedimento reutilizável: `npm.cmd run meet:access -- --url https://ptsc.joyful.com.br --email <admin>` (dry run). Apply exige `--apply --approval-reference <referencia>` e autorização correspondente. Nunca execute o script histórico retro.live.ts automaticamente na restauração; use a CLI autenticada e leia docs/meet-open-access.md.

O código de aplicação/testes corresponde ao pacote Production de 141 arquivos; diferenças documentais posteriores são esperadas. A conferência de hashes está em `.tmp/nov30/meet-access/source-correspondence.json`, preservada no pacote confidencial. Arquivos locais legítimos adicionais também são preservados; sua existência não significa que foram publicados. O backup inclui scripts de correção e testes novos, além de código, lockfile, documentação, `.vercel/project.json` e configurações privadas separadas.

## Git e limites

Não havia `.git` dentro do projeto. Foi localizado um repositório na pasta superior C:\Users\gotoh; seus metadados, se legíveis, são preservados separadamente em `git-original`, sem copiar os demais arquivos pessoais daquela pasta. Não mova essa `.git` para a raiz do projeto por suposição: os caminhos históricos partem da pasta superior. Nenhum commit, reset, limpeza ou alteração de configuração Git foi realizado. Todas as alterações locais do projeto foram copiadas independentemente de commits.

O backup preserva arquivos locais; não é um snapshot dos dados remotos Monday, Calendar, Resend, Neon ou Redis. Esses serviços e o deploy existente continuam externos e não foram modificados.

## Conferência emergencial do Git

A consulta somente de leitura encontrou 0 commits alcançáveis (incluindo reflog). Metadados foram preservados; objetos órfãos temporários não referenciados, gerados na pasta superior, não constituem histórico e foram excluídos. Todas as alterações locais do projeto estão no pacote principal.

Foram preservadas evidências operacionais selecionadas; caches e dumps temporários recriáveis foram excluídos. As credenciais atuais estão no pacote confidencial.
