# Vercel e Redis — homologação de infraestrutura

Registro de **23/11/2026**, atualizado em **24/11/2026**, fuso `America/Sao_Paulo`. O projeto da Vercel foi criado e vinculado; Redis real foi provisionado e o ensaio sintético passou. O Preview protegido está READY, com check remoto e verificação HTTP/interface aprovados. Isso não representa aceite das operações Monday/Calendar/WhatsBoard nem aprovação para abrir agendamentos.

## Configuração conferida

| Componente | Estado |
| --- | --- |
| Vercel | Projeto `joyful-village-ptsc-system`, na equipe autorizada `Henrique's projects`; dono da conta autenticado pela CLI. |
| Plano | `pro`, status `trialing`; encerramento informado pela API em **07/12/2026 às 14:27:24**, horário de Brasília. Não houve alteração de cobrança, cartão ou continuidade paga. Limites de uso podem pausar o trial antes. |
| Runtime e pipeline | Node **22.x**, fixado também em package.json/package-lock. Instalação `npm ci --include=dev`; build `npm run check`, incluindo TypeScript, lint, testes e build Next.js. |
| Proteção | Vercel Authentication `all_except_custom_domains`; sem domínio personalizado configurado. Não foi desativada para os ensaios. |
| Redis | Upstash for Redis, recurso `joyful-village-ptsc-homologation`, plano **Free**, status `available`, conectado somente a **Preview**. |
| Parâmetros solicitados | Região primária `iad1`, `eviction=false`, `autoUpgrade=false`, `prodPack=false`. Plano/status/conexão relidos; a inspeção da CLI não expôs esses quatro parâmetros para conferência independente no provedor. Não interpretar os ensaios como prova de failover/eviction. |
| Configuração local | Em 23/11, `REDIS_REST_URL` e `REDIS_REST_TOKEN` foram inicializados. Em 24/11, schema Monday recebeu a regra WC Cathy/JJ e a autorização docente de Geovana da Silva Vieira foi retirada por solicitação expressa. Os demais valores foram preservados; demo local ativo, flags false. APP_ORIGIN local permanece vazio para desenvolvimento. |
| Preview | Envio especificamente autorizado pelo solicitante: 15 campos privados como Secret e seis Config. Schema Monday e lista docente atualizados em 24/11, preservando as demais variáveis. O alias temporário foi removido após revelar acesso sem login Vercel; usar somente a URL única protegida do deploy. O servidor usa `VERCEL_URL` exato no Preview, sem confiar em Host arbitrário; APP_ORIGIN continua obrigatório para Production. |
| Production | Nenhuma variável privada enviada. Primeiro deploy protegido e sem atribuição de domínio autorizado separadamente para superar a exigência da Vercel de iniciar o projeto nesse ambiente. Não é liberação operacional. |

## Ensaio real do Redis

`npm.cmd run redis:check -- --run` passou em `2026-11-23T17:48:08.107Z`, com dois processos distintos. Verificou leitura/escrita, TTL/NX, incremento atômico, consumo único de OTP fictício, quota/cooldown, exclusão concorrente, ausência de aquisição parcial, retenção por resposta incerta, encerramento do escritor e recuperação restrita às chaves sintéticas.

Todas as chaves desse ensaio foram removidas, com limpeza confirmada. Nenhuma consulta/gravação de negócio Monday, evento Calendar, convite ou mensagem foi acionado por esse comando. Evidência `.tmp/redis-homologation/cb6074e8-284c-4651-80dc-5351c3874629/report.json`.

Persistem a avaliação das [garantias de consistência do provedor](https://upstash.com/docs/redis/features/consistency), failover e recuperação operacional de um lock real. `REDIS_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` continuam false. O ensaio mata um processo cliente; não força falha ou troca de líder na infraestrutura Upstash.

## Proteção dos arquivos e segredos

A CLI 66.6.0 foi obtida em cache privado `.tmp/vercel-cli/`. A autenticação pelo navegador foi concluída pelo solicitante; não há token em script, argumento, documento ou repositório. `.vercel/`, `.tmp/` e `.env*` estão protegidos pelas regras de exclusão pertinentes.

O link inicial foi feito em pasta temporária porque a CLI cria automaticamente `.env.local` com OIDC; somente os identificadores de projeto foram copiados para a pasta real. Pulls posteriores também usaram arquivos privados dentro de `.tmp`; nenhum deles substituiu o arquivo de configuração original.

Secret no Preview usa o tipo nativo protegido (`sensitive` na API atual) e não retorna o valor em env pull. O arquivo de conferência contém marcadores `[SENSITIVE]`; nunca utilizá-lo para substituir as credenciais locais. Os seis Config foram comparados por leitura privada, incluindo as flags false.

Foi montado um diretório de implantação com lista explícita de arquivos de código. Inclui a logo original e `docs/monday-schema.example.json`, necessário aos testes, e os auxiliares de `scripts/lib`. Exclui arquivos de ambiente, autenticação, caches, logs e documentos internos. Manifesto e hashes de arquivos de código em `.tmp/vercel-cli/deployment-source.json`; não são hashes de senhas.

## Build e implantação

O primeiro pedido de Preview foi recusado pela CLI porque o projeto ainda não possuía deploy. O solicitante autorizou um primeiro Production protegido, sem segredos e com `--skip-domain`. A primeira compilação apontou ausência de dois imports dos testes no pacote. A lista foi corrigida para incluir `scripts/lib`; o pacote final de 23/11 continha noventa arquivos, com check local/remoto de 211 testes em dezesseis arquivos.

Em 24/11, o pacote com 97 arquivos recebeu as regras de duas horas/WC Cathy e templates. O Preview mais recente é `dpl_Bxxy9tr4vi9BEY75cnzwDJuUkink`, [endereço protegido de homologação](https://joyful-village-ptsc-system-453x4wgll.vercel.app), READY, Node 22.x, sem aliases. Foi recompilado após retirar a autorização docente de Geovana da Silva Vieira; a lista restante tem 31 endereços e 31 correspondências canônicas únicas. Produção e demais variáveis foram preservadas.

Check local e remoto aprovado com **242 testes em vinte arquivos**, TypeScript, lint e build. A rodada final de navegador passou em **quinze cenários**, nos perfis 1280×900, 320×740 e WebKit 768×1024. Após a retirada docente, os 24 testes focais de autenticação passaram e o novo build remoto repetiu o check completo. O smoke do novo Preview confirmou redirecionamento anônimo 302, bootstrap sem dados de alunos, disponibilidade sem sessão/login fictício inválido 401, logo carregada e zero overflow nas telas verificadas. O acesso automatizado usou OIDC temporário restrito à origem, sem link de compartilhamento. Não foi validado login real da equipe ou envio OTP.

Evidências atuais: `.tmp/nov24/{check-final.json,responsive-final.json,deployment-verification.json,preview-http-report.json,teacher-authorization-update.json,staff-authorization-check.json}` e manifesto `.tmp/vercel-cli/deployment-source.json`. As escritas de negócio continuam bloqueadas.

## Projeção de horário WhatsBoard — 24/11

Correção posterior de 24/11: `PTSC TIME` (Texto, `text_mm9dmesq`) é a variável de horário do WhatsBoard; `TIME` continua Hour. O solicitante confirmou a nova variável após recarregar. O sistema grava o intervalo completo junto do registro, e o template foi corrigido para `{{PTSC TIME}}`. Check local/remoto atualizado: **242 testes/vinte arquivos**, TypeScript, lint e build aprovados; Preview protegido e smoke aprovados. Leitura Monday atual: quinze queries/zero mutations, 822 slots em cada consulta, zero reuniões. Os quinze E2E anteriores não foram repetidos nesta correção do adaptador. Sem envio real de WhatsApp.

A coluna auxiliar e o schema local/Secret Preview foram preparados; TIME e demais colunas, lista docente e gates false preservados. Nenhum item foi criado. O intervalo é saída do registro, não fonte manual de agenda. Leitura e contrato não substituem interpolação/envio reais. Evidências adicionais `.tmp/nov24/{time-variable-verification.json,time-deployment-verification.json,time-preview-http-report.json}`.

## Pendências antes da operação

1. Conferir parâmetros do provedor e aprovar o protocolo de consistência/failover/recuperação antes de habilitar gravações.
2. Homologar os fluxos reais de reservas Monday e Calendar/Meet com participantes autorizados. A antiga divisão/retorno conjunto da WC Cathy é histórica: desde a decisão de 30/11/2026, a oferta vigente de sexta deve incluir ambas as professoras e bloquear a segunda família, conforme [co-teaching.md](co-teaching.md).
3. Homologar Resend e concluir WhatsBoard com idempotência e comprovantes. PTSC já associado à conexão; templates/receitas e envios reais ainda pendentes.
4. Executar aceite da equipe e, como última etapa, conectar **ptsc.joyful.com.br**, com DNS na Hostinger, preservando o site joyful.com.br, nameservers e registros de e-mail.
5. Rever continuidade/desativação após 04/12 e antes do vencimento do trial. Nenhuma ação automática de cancelamento ou cobrança foi agendada.
