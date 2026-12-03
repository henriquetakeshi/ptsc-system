# Checklist de integração — 25/11/2026

## Meet aberto e Pluga descartado — 01/12/2026

Meet aberto por posse do link publicado em 01/12/2026: Production `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`, READY. Dezoito salas online existentes corrigidas e relidas OPEN/ALL, zero falhas e links originais preservados; zero gravações de negócio Monday/Calendar ou notificações na correção retroativa. Novos agendamentos usam a mesma conferência. Check local/remoto: 383 testes/30 arquivos, TypeScript, lint e build aprovados. O solicitante confirmou entrada direta sem organizador. Pluga definitivamente descartado; WhatsApp pendente e Resend operacional. Esta decisão substitui instruções históricas incompatíveis abaixo. [Relatório e procedimento](meet-open-access.md).

- [x] Google Meet API e escopo meetings.space.settings habilitados; calendar.events mantido e novo refresh token aplicado como Secret Production.
- [x] Simulação, aplicação, releitura e varredura final das 18 salas; nenhum evento/link recriado ou mensagem reenviada.
- [x] Cinco documentos Drive atualizados e relidos, fontes locais sincronizadas.
- [ ] Complementar matriz prática de contas pessoal/profissional, participantes simultâneos, desktop/mobile e sem login; a entrada direta sem organizador já foi confirmada pelo solicitante.


## WhatsApp pelo Pluga — pausado em 27/11/2026

O solicitante encerrou a tentativa WhatsBoard e escolheu o Pluga, conectado ao WhatsApp Business API institucional. As duas receitas WhatsBoard foram conferidas inativas. MCP acessível e preflight local implementado; uma tentativa camp_incoming ao número de teste autorizado retornou erro Meta 133016 na etapa Register Phone Number, sem recibo e sem retry. Em seguida, o solicitante pediu para deixar a integração de lado por enquanto, sem acesso às contas/telefone. Não reconectar o número ou reenviar automaticamente. Produção continua com e-mail ativo e WhatsApp pendente; transporte de rascunhos, histórico, segredos, deploy e DNS preservados. [Estado e retomada](pluga-integration.md). Os registros WhatsBoard abaixo são históricos; corrigir suas receitas deixou de ser uma pendência da solução escolhida.

## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Publicação autorizada

- [x] Aceite da escola e das disponibilidades confirmado.
- [x] Abertura com e-mail e WhatsApp pendente autorizada expressamente.
- [x] Production publicada em ptsc.joyful.com.br, DNS/HTTPS verificados, site principal/e-mails preservados.
- [x] Banco Neon Free exclusivo, segredo de sessão e manutenção autenticada configurados; Preview separado.
- [x] Provas de concorrência, quota, crash e recuperação sintética com limpeza aprovadas. Gates habilitados somente em Production; Redis legado preservado.
- [x] 280 testes/24 arquivos, TypeScript, lint e build local/remoto; doze E2E nos dois perfis atuais.
- [x] Consulta real confirmada pelo solicitante após publicação.

## Monday

- [x] Ordem aprovada: STUDENT | TEACHER | PARENT | SESSION | DATE | TIME | FORMAT | PHONE NUMBER | EMAIL | MEETING LINK.
- [x] Grupos, colunas, identidades e aliases configurados; PTSC TIME auxiliar preserva TIME/Hour.
- [x] Campanha/sexta/grade aplicadas; disponibilidades aprovadas; leitura de 250 alunos/36 identidades/829 slots, sem mutations.
- [x] Primeiro agendamento pelo e-mail verificado no PTSC; conferência humana posterior, sem pré-vínculo obrigatório.
- [x] Lista docente aplicada: 31 endereços canônicos; entrada retirada não reintroduzida.
- [x] Vínculos IATE conferidos em 26/11: 38 alunos com main teacher canônico, incluindo as seis correções autorizadas para Júlia Lacerda.
- [ ] Revisar dois cadastros Park Way sem main teacher identificados na leitura de 26/11. Permanecem sem oferta, sem fallback para assistant; o resultado sem pendências Park Way de 25/11 é histórico.
- [x] Canceladas separadas no grupo de histórico, preservando registros; confirmação familiar simples e solicitações online em análise.

## Calendar/Meet e e-mail

- [x] Ciclos reais anteriores homologados em boards privados e contatos autorizados.
- [x] Google In production confirmado, novo refresh token validado/aplicado após invalid_grant. Auto-refresh do Playground não controla o servidor.
- [x] Resend configurado em Production; OTP/notificações e recebimento confirmados nas contas autorizadas.
- [x] OTP com assunto distinto por solicitação, sem alterar política; log do print contém um pedido atual, não três simultâneos.
- [ ] Marca/escopos Google sem confirmação de verificação; manter requisitos do provedor e público autorizado.
- [ ] Conferir os demais acessos válidos da equipe e acompanhar entrega/latência reais.

## WhatsBoard — continua pendente

- [x] Identificado app existente, associação da fila e dezenove templates confirmados pelo solicitante.
- [x] SEND TEMPLATE preparado sem gatilhos de criação/DRAFT/SUPERSEDED.
- [x] Teste único autorizado: gatilho passou, envio falhou por recipe_config_missing; usuário confirmou não recebimento. Item fechado sem retry.
- [ ] Corrigir templateId ausente na configuração persistida da ação.
- [ ] Confirmar QR/Meta, consentimentos, destinatários e limites.
- [ ] Homologar comprovante individual, PT/EN, Meet, falha e deduplicação antes de declarar envio.

Runtime whatsboard_draft não aciona SEND TEMPLATE. Os 55 itens fictícios foram retirados como SUPERSEDED; todos estão em DO NOT SEND. Não sincronizar chats ou repetir resultado incerto. Recuperar lock retido exige conferência e remoção por chave/token auditados, após impedir retomada do escritor anterior. Não houve failover provocado do provedor. Ver [registro da publicação](production-release-2026-11-25.md).
