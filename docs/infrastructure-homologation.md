# Preparação e homologação da infraestrutura

## Atualização vigente — 25/11/2026

Neon PostgreSQL Free foi criado após aceite dos termos e conectado somente ao Preview. `COORDINATION_BACKEND=postgres` usa estado transitório e locks persistentes; o Monday continua sendo a fonte oficial dos dados de negócio. A prova real de dois processos, OTP, quotas, crash e recuperação passou com limpeza sintética verificada. `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem false; Redis anterior preservado. Detalhes e limites: [coordenação PostgreSQL](postgres-coordination.md).

O lote WhatsBoard usa exclusivamente **PTSC Notifications**, com 22 variáveis Text e um item por entrega. FORMAT PT, FORMAT EN e PREVIOUS TIME pertencem a esse board, não ao PTSC original. Catálogo completo com nomes e instruções: [templates em lote](whatsboard-templates-todos.md). Associação da fila à conexão, cadastro completo, receitas e recibos seguem pendentes; somente rascunhos foram gravados, sem envio WhatsApp.

O solicitante confirmou o recebimento dos e-mails nas duas contas de teste. T01 passou a terminar na orientação para ignorar código não solicitado, sem “See you soon”; os demais templates foram preservados. A homologação real usa cinco boards privados com pessoas fictícias e apenas os contatos autorizados. O registro Monday foi corrigido para envelope v2 gzip/Base64 após o provedor remover um espaço de borda; leitura v1 íntegra preservada. Relatório sanitizado em `.tmp/nov24/live-integration-report.json`; resultados finais nos registros de testes. Os trechos datados anteriores abaixo são históricos e cedem a esta atualização.

## Estado vigente — 24/11/2026

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). A WC Cathy de MWA/Park Way usa Júlia Rachid e, exclusivamente em 04/12, Clara Ribeiro Oliveira no atendimento conjunto/dividido: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

Estado em **23/11/2026**: preparação local iniciada; infraestrutura externa ainda não homologada. O solicitante confirmou que não possui Redis e escolheu **Vercel Pro em período de teste** para a campanha até 04/12; continuidade posterior a decidir. Ativação do trial e conexão da conta ainda não confirmadas. Origem HTTPS permanece pendente, sem contratação paga, publicação ou alteração de DNS. Seguir [a ativação e as condições do trial](vercel-trial-setup.md).

## Ordem de execução

1. Configurar infraestrutura de homologação: coordenador Redis, segredo de sessão, hospedagem e origem HTTPS. Validar concorrência e recuperação antes de aprovar gravações.
2. Homologar operações Monday: criação, remarcação, modalidade, cancelamento, disputa por horário e resposta incerta.
3. Homologar Google Calendar/Meet: autorização duradoura, eventos, convites, links e reconciliação.
4. Homologar Resend: OTP, limites, outros destinatários e notificações completas.
5. Definir e homologar o adaptador WhatsBoard, destinatários, consentimentos, idempotência e comprovantes por mensagem.
6. Executar aceite com a equipe e só então liberar produção.

A leitura Monday já aprovada não substitui a etapa 2; o envio isolado Resend não substitui a etapa 4. As etapas integradas usarão participantes e dados de teste definidos para esse fim.

## Preparação local realizada

- `SESSION_SECRET` inicializado privadamente com aleatoriedade criptográfica; nenhuma senha ou credencial existente foi substituída. Nova execução preserva o valor.
- Preflight offline e sanitizado implementado. Restam `REDIS_REST_URL`, `REDIS_REST_TOKEN` e `APP_ORIGIN` no ambiente local.
- Adaptadores reais compilados e inicializados em dois processos independentes, sem chamadas de rede. Isso verifica a preparação do ensaio, não a exclusão distribuída real.
- O demo permanece ativo; `REDIS_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem `false`. Nenhuma reunião, mensagem ou evento foi criado.

## Comandos

```powershell
npm.cmd run infra:init
npm.cmd run infra:check
npm.cmd run redis:check
npm.cmd run redis:check -- --prepare
```

`infra:init` cria somente um segredo ausente/vazio em `.env.local`, usando escrita atômica e proteção contra edição concorrente. Não imprime o valor, não substitui configuração existente e rejeita segredo existente fraco ou declaração duplicada. É uma preparação local, não uma publicação de configuração.

`infra:check` não acessa serviços. Registra presença e validações básicas, sem valores de variáveis, em `.tmp/infrastructure/preflight.json`. Saída 1 enquanto houver configuração ausente/inválida é esperada; presença não comprova autenticação, validade integral do schema, conectividade ou prontidão de produção.

`redis:check` sem argumentos também não acessa rede. `--prepare` compila os quatro módulos usados pelos adaptadores de segurança/locks e inicia/encerra dois workers sem credenciais reais. Não carrega Monday, Google, Resend ou o runtime de negócio.

Após escolher e provisionar o serviço compatível, cadastrar **privadamente** URL REST HTTPS e token em `.env.local`; não colar tokens em chat ou documentos. Redis TCP sem gateway REST compatível não atende ao transporte atual. Então executar:

```powershell
npm.cmd run redis:check -- --run
```

Esse modo escreve exclusivamente chaves sintéticas com UUID próprio; valida SET/GET/TTL/NX, incremento, consumo único de código fictício, quota de solicitações, exclusão entre dois processos, aquisição sem locks parciais, quarentena por resposta incerta e crash do processo escritor. O código OTP fictício nunca é enviado. Antes da limpeza, encerra os workers; remove somente suas chaves exatas, comparando tokens dos locks. Não existe varredura ou limpeza indiscriminada de Redis. Relatório em `.tmp/redis-homologation/<UUID>/report.json`; falha de limpeza reprova a execução.

## Escolha do coordenador e recuperação

Compatibilidade REST e execução atômica de Lua não bastam. A arquitetura exige visibilidade consistente das decisões e preservação dos locks em failover; eviction de locks precisa permanecer desativada. Também é necessário controlar todos os caminhos de gravação Monday. Conferir [o protocolo e a recuperação operacional](architecture.md) antes de aprovar o serviço.

Como candidato de transporte, Upstash documenta [REST](https://upstash.com/docs/redis/features/restapi), mas também [consistência eventual e depreciação do modo forte](https://upstash.com/docs/redis/features/consistency). Isso exige avaliação específica da topologia e das garantias para o coordenador atual; não há aprovação desse provedor como lock de produção. A [eviction](https://upstash.com/docs/redis/features/eviction) deve permanecer desativada. Se o serviço escolhido não garantir o protocolo, será necessário adaptar a coordenação antes de usá-lo.

O ensaio sintético não provoca failover do provedor, não comprova ausência de perda de dados em falhas de infraestrutura e não habilita flags. Recuperação de lock real retido exige conferir o resultado no Monday, impedir retomada do escritor anterior e auditar a liberação apenas das chaves exatas por comparação de token. O comando de ensaio não é ferramenta de desbloqueio de produção.

## Hospedagem e configuração posterior

O projeto não depende tecnicamente de Vercel Pro. Para o uso institucional da escola, os [termos da Vercel](https://vercel.com/legal/terms#hobby-plan) restringem o Hobby a uso pessoal ou não comercial. O solicitante escolheu Pro Trial; o domínio permanece na Hostinger. A comparação anterior continua disponível em [deployment-options.md](deployment-options.md), sem substituir a escolha vigente.

Depois de conectar a equipe Vercel e configurar o projeto, cadastrar variáveis privadas no servidor, sem prefixo `NEXT_PUBLIC_` para segredos. Usar origem HTTPS canônica em `APP_ORIGIN`, sem caminho, query ou barra final. Um ambiente com `NODE_ENV=production` não aceita demo e exige toda a configuração real, mesmo com gravações bloqueadas. Não publicar uma instância incompleta nem habilitar flags apenas para ultrapassar essa validação.

## Evidências e limites

Preflight: `.tmp/infrastructure/preflight.json`, três pendências acima. Preparação de dois processos: `.tmp/redis-homologation/4e50825d-df6b-403d-9b4b-5ceebe619de9/report.json`, `prepare_only`, aprovada, `liveRedisVerified=false`. Os hashes no relatório identificam arquivos de código, não credenciais. Sem conexão Redis real, implantação, alterações DNS ou envio de mensagens nesta preparação.
