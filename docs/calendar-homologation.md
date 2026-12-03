# Configuração e homologação Google Calendar/Meet

## Meet aberto e Pluga descartado — 01/12/2026

Meet aberto por posse do link publicado em 01/12/2026: Production `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`, READY. Dezoito salas online existentes corrigidas e relidas OPEN/ALL, zero falhas e links originais preservados; zero gravações de negócio Monday/Calendar ou notificações na correção retroativa. Novos agendamentos usam a mesma conferência. Check local/remoto: 383 testes/30 arquivos, TypeScript, lint e build aprovados. O solicitante confirmou entrada direta sem organizador. Pluga definitivamente descartado; WhatsApp pendente e Resend operacional. Esta decisão substitui instruções históricas incompatíveis abaixo. [Relatório e procedimento](meet-open-access.md).


## Publicação vigente — 25/11/2026

Google declarado In production pelo solicitante. Token antigo rejeitado com invalid_grant; novo refresh token obtido com credenciais próprias, validado (200/calendar.events) e aplicado em Production/Preview. Production reconstruída; Preview precisa de novo deploy para aplicar esse Secret. Auto-refresh do Playground não é necessário ao PTSC. Marca/escopos não declarados verificados. Páginas públicas reais disponíveis. Ver [registro da publicação](production-release-2026-11-25.md).

## Atualização vigente — 25/11/2026

Neon PostgreSQL Free foi criado após aceite dos termos e conectado somente ao Preview. `COORDINATION_BACKEND=postgres` usa estado transitório e locks persistentes; o Monday continua sendo a fonte oficial dos dados de negócio. A prova real de dois processos, OTP, quotas, crash e recuperação passou com limpeza sintética verificada. `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem false; Redis anterior preservado. Detalhes e limites: [coordenação PostgreSQL](postgres-coordination.md).

O lote WhatsBoard usa exclusivamente **PTSC Notifications**, com 22 variáveis Text e um item por entrega. FORMAT PT, FORMAT EN e PREVIOUS TIME pertencem a esse board, não ao PTSC original. Catálogo completo com nomes e instruções: [templates em lote](whatsboard-templates-todos.md). Associação da fila à conexão, cadastro completo, receitas e recibos seguem pendentes; somente rascunhos foram gravados, sem envio WhatsApp.

O solicitante confirmou o recebimento dos e-mails nas duas contas de teste. T01 passou a terminar na orientação para ignorar código não solicitado, sem “See you soon”; os demais templates foram preservados. A homologação real usa cinco boards privados com pessoas fictícias e apenas os contatos autorizados. O registro Monday foi corrigido para envelope v2 gzip/Base64 após o provedor remover um espaço de borda; leitura v1 íntegra preservada. Relatório sanitizado em `.tmp/nov24/live-integration-report.json`; resultados finais nos registros de testes. Os trechos datados anteriores abaixo são históricos e cedem a esta atualização.

## Coluna Monday preparada em 19/11/2026

Em 19/11/2026, a pedido do solicitante, foi criada **MEETING LINK**, tipo **Link**, no board PTSC `18439565900`, ID `ptsc_meet_link`, após EMAIL. Colunas e grupos existentes foram preservados; o board estava sem itens. Mapeamento obrigatório `meeting.meetUrl` acrescentado ao schema privado e ao exemplo, preservando os demais valores, credenciais, controles de escrita e `DEMO_MODE=true`. Não houve mutação de reuniões, evento, convite ou mensagem.

O repository escreve a coluna na mesma mutação do registro/checkpoint: `{url:meetUrl,text:"Google Meet"}` somente quando a reunião está `active`, `online`, com `calendarState=sent` e URL Meet válida. Nos demais casos usa `null` para limpar a coluna, incluindo criação/conferência pendente, falha/incerteza, demo, ausência de link, solicitação/recusa, presencial e cancelamento. A URL é validada antes de qualquer consulta/gravação do save. MEETING LINK é uma apresentação, não é lida como origem de evento nem substitui o JSON técnico; não editar manualmente. O sistema mantém um link por PTSC online, sem adotar link fixo por professor.

No próximo ensaio integrado autorizado, conferir MEETING LINK após criação e remarcação, enquanto a conferência estiver pendente e após presencial/cancelamento, além do JSON técnico e do evento. Os testes locais aprovados validam o payload por mocks; não foram criados eventos reais nesta alteração.

## Estado confirmado em 18/11/2026

O solicitante preencheu privadamente os quatro parâmetros Google em `.env.local`. Foi corrigido somente o endereço de `GOOGLE_CALENDAR_ID`, que estava sem o “l” de Joyful, para `joyful.village233@gmail.com`. Nenhum segredo foi copiado para a documentação. `.env.local` continua ignorado pelo Git.

A validação isolada às **14:21:10 de Brasília** (`2026-11-18T17:21:10.805Z`) confirmou:

- Refresh token aceito pelo endpoint OAuth, com emissão de access token para o escopo `https://www.googleapis.com/auth/calendar.events`.
- Calendar API respondeu **HTTP 200**, `accessRole=owner`, `timeZone=America/Sao_Paulo`, no calendário `joyful.village233@gmail.com`.
- Consulta `events.list` com `maxResults=1` e `fields=kind,summary,timeZone,accessRole`; os itens dos eventos foram excluídos da resposta e não foram lidos.
- Nenhuma criação, alteração ou exclusão de evento e nenhum convite. Evidência sanitizada: `.tmp/calendar-homologation/2026-11-18-read.json`.

A primeira consulta retornou 404 com o endereço digitado incorretamente. Após a correção, OAuth e leitura passaram. Não se alteraram o código, `DEMO_MODE=true`, a configuração Monday ou as permissões de escrita da aplicação. O demo continua usando serviços fictícios.

Essa evidência confirma autenticação e acesso ao calendário, mas **não homologa a geração de Meet nem os fluxos de reunião**. Permissões retornadas pela leitura não substituem um ensaio de escrita autorizado.

## Configuração e renovação

1. No projeto Google Cloud da escola, habilitar Calendar API e configurar o consentimento OAuth. Se o aplicativo estiver em teste, incluir a conta correta entre os usuários de teste. O erro `403 access_denied` apresentado durante a configuração indicava a restrição a usuários aprovados.
2. Usar cliente OAuth do tipo aplicação Web com URI de redirecionamento exata `https://developers.google.com/oauthplayground`. No Playground, selecionar as credenciais desse próprio cliente e acesso offline antes de autorizar o escopo de eventos.
3. Autorizar com a conta da escola, trocar o código de autorização por tokens e preencher **refresh token**, client ID e client secret diretamente no ambiente privado. `GOOGLE_CALENDAR_ID` identifica o calendário, não é senha nem token. Não salvar access token fixo: o adapter o obtém usando o refresh token.
4. Conferir a durabilidade da autorização antes da campanha de 01 a 04/12/2026. Para aplicativo externo em estado Testing com escopo Calendar, o refresh token expira em sete dias. Conferir publicação e requisitos de verificação aplicáveis, obter autorização definitiva e validar novamente antes de produção. Não presumir que o teste de hoje continuará válido na campanha.
5. Aplicar as variáveis no secret manager do ambiente de implantação e reiniciar todas as instâncias depois de mudanças. Credenciais do Playground padrão têm revogação automática própria; utilizar as credenciais do projeto evita depender dessa configuração compartilhada.

Referências oficiais: [OAuth server-side e acesso offline](https://developers.google.com/identity/protocols/oauth2/web-server), [expiração de refresh tokens](https://developers.google.com/identity/protocols/oauth2#expiration), [OAuth Playground](https://developers.google.com/oauthplayground/) e [escopos Calendar](https://developers.google.com/workspace/calendar/api/auth).

## Homologação ainda necessária

Em escopo autorizado, usar dados fictícios e participantes definidos para testar criação online com Meet real, repetição da mesma operação sem duplicação, remarcação, cancelamento, mudança para presencial e retorno a online. Conferir evento, fuso, convidados, política de acesso e reconciliação de conferência pendente. O adapter utiliza `sendUpdates=all`, portanto um ensaio com participantes pode enviar convites e atualizações reais.

Manter um link por PTSC online, conforme decisão vigente. Não foi adotado link fixo por professor. Monday e Redis continuam com suas próprias pendências; acesso ao Google isoladamente não libera os agendamentos reais. O teste completo da aplicação depende dessas integrações aprovadas.

Referências do contrato implementado: [integrações](integrations.md), [checklist](integration-checklist.md) e `src/lib/integrations/calendar.ts`.
