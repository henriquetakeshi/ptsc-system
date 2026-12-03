# Vercel Pro Trial — preparação e ativação

## Estado vigente — 24/11/2026

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). A WC Cathy de MWA/Park Way usa Júlia Rachid e, exclusivamente em 04/12, Clara Ribeiro Oliveira no atendimento conjunto/dividido: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

Escolha do solicitante em **23/11/2026**: seguir com Vercel Pro em período de teste para a campanha de 01 a 04/12/2026. A continuidade depois da campanha será decidida posteriormente. Escolha registrada; ativação do trial, conexão da conta e publicação ainda não confirmadas. Não houve contratação paga, cadastro de cartão, upload de credenciais ou alteração DNS nesta preparação.

## Ativar na conta da escola

Conforme o [roteiro oficial do Pro Trial](https://vercel.com/docs/plans/pro-plan/trials):

1. Entrar no dashboard da Vercel com a conta que administrará o projeto.
2. Abrir o seletor de equipes e escolher **Create Team**.
3. Nomear a equipe e selecionar **Pro Trial**. Há um teste por conta; se a opção não aparecer, conferir elegibilidade antes de contratar.
4. Conferir no painel a data/hora de início, vencimento e limites/créditos da equipe. A seleção do plano no projeto não comprova que o trial foi ativado.
5. Conectar o app Vercel nesta conversa pela sugestão já apresentada, para permitir conferir a equipe e configurar o projeto. Não enviar senha ou token no chat.

O trial dura até 14 dias e pode pausar antes ao atingir os limites de uso. Se ativado em 23/11, a janela nominal termina em 07/12, cobrindo a campanha até 04/12; o painel da conta é a fonte do vencimento efetivo. Não tratar o crédito como garantia de disponibilidade ou ausência de pausa.

Com meio de pagamento cadastrado, a cobrança começa ao término do trial; sem ele, a conta retorna ao Hobby. Não cadastrar cartão nem selecionar plano pago apenas para avançar nesta etapa. Conferir o estado de cobrança real da conta; a escolha do trial não autoriza continuidade paga automática. Antes do vencimento, decidir continuidade ou desativação operacional. Retorno ao Hobby não autoriza manter a operação institucional nele. Não foi agendada ação automática de cancelamento, cobrança ou publicação.

## Configuração do projeto após conectar a equipe

- Framework: **Next.js**; diretório raiz: a raiz deste projeto.
- Node.js: **22.x**, compatível com o requisito local; conferir a opção disponível no painel.
- Instalação: `npm ci`; build: `npm run build` (script existente `next build --webpack`); diretório de saída: padrão do framework.
- Não usar exportação estática: as rotas de autenticação e agendamento precisam de servidor.
- Manter acesso de homologação restrito até concluir os pré-requisitos e o aceite. Não publicar uma instância funcional incompleta para famílias.

Ainda falta Redis e origem HTTPS. A escolha da Vercel não cria Redis nem homologa o coordenador. O endereço gerado do projeto permitirá definir a origem exata e configurar `APP_ORIGIN`; o domínio da empresa pode continuar na Hostinger e o subdomínio definitivo ainda não foi escolhido.

Cadastrar variáveis no ambiente correto pelo gerenciamento privado da Vercel. Não enviar `.env.local` como arquivo de código. Para a instância real usar `DEMO_MODE=false`, configuração completa e `REDIS_COORDINATION_APPROVED=false`/`PRODUCTION_WRITES_ENABLED=false` até concluir os ensaios e a aprovação; o demo local continua `true`. Ambientes Vercel de preview também executam com `NODE_ENV=production` e não aceitam demo. Não mudar as flags para contornar configuração ausente. Não copiar segredos para variáveis `NEXT_PUBLIC_*` ou para documentação.

A lista de configuração e o procedimento de coordenação estão em [infrastructure-homologation.md](infrastructure-homologation.md). Monday, Google e Resend locais não são publicados automaticamente. A configuração WhatsBoard continua separada e pendente; não supor que o plano de hospedagem resolve esse canal.

## Arquivos enviados

Adicionado `.vercelignore` para excluir `.env*`, `.tmp`, caches, relatórios e documentos de trabalho de uploads pela CLI. A logo importada por `src/components/ui.tsx` em `docs/references/jv_logo_red_purple_yellow-removebg-preview.png` permanece incluída. O arquivo de exclusão não cadastra variáveis remotas nem substitui a revisão do pacote efetivamente enviado. Nenhum upload/deploy foi feito para validá-lo no provedor.

## Após 04/12

Conferir sincronizações, notificações e reconciliações pendentes antes de decidir sobre hospedagem. O fim das reuniões não implica exclusão dos dados Monday, eventos Calendar ou configurações DNS. Registrar a decisão sobre continuidade/desativação antes do vencimento real do trial, preservando histórico e política de retenção da escola. Esse procedimento permanece manual e sujeito à decisão posterior do solicitante.
