# Publicação de 25/11/2026

Sistema: https://ptsc.joyful.com.br. Equipe: https://ptsc.joyful.com.br/admin. Deploy dpl_GDc7SvFowHdWWT6PvYUhAA1HSmkk, Node 22.x, pacote de 119 arquivos permitido, sem segredos/documentos internos no upload. Agendamentos abertos com confirmação por e-mail por autorização expressa do solicitante. WhatsApp continua pendente e indicado na interface. O solicitante confirmou acesso e consulta aos dados reais; não especificou o perfil nem confirmou uma nova reserva em Production.

## Cancelamento e confirmação

Canceladas saem das sessions ativas para o grupo Canceladas (histórico), preservando o mesmo item. A confirmação familiar mostra somente conclusão e pode ser fechada antes da recarga; solicitação online continua em análise. Leitura Monday: 250 alunos, 36 identidades e 829 slots; nenhum Park Way sem main teacher após os vínculos feitos pelo solicitante. Publicado o deploy dpl_GDc7SvFowHdWWT6PvYUhAA1HSmkk com 280 testes/24 arquivos e doze E2E aprovados. WhatsApp continua pendente; listas de acesso preservadas. Ver [ajustes de cancelamento e confirmação](cancellations-and-confirmations.md) e [como atualizar produção](updating-production.md).

## Infraestrutura e autorização

Neon PostgreSQL Free exclusivo de Production, separado do Preview, schema versionado/checksummed e TLS. Somente segurança, quotas, sessões, holds e locks; Monday permanece fonte oficial de negócio. Concorrência, crash, resposta incerta, recuperação sintética por token exato e manutenção passaram no banco de produção; não houve failover provocado. POSTGRES_COORDINATION_APPROVED e PRODUCTION_WRITES_ENABLED habilitados somente em Production, após essas provas e autorização de abertura com e-mail. Preview mantém gates false e Redis legado preservado. SESSION_SECRET e CRON_SECRET de Production separados.

GET /api/ops/maintenance exige Bearer CRON_SECRET, remove apenas transient expirado em lotes de 500 e nunca toca write_locks. Cron em 17 * * * * UTC. Cinco execuções programadas anteriores retornaram 200, além da chamada autenticada no novo domínio. Não remover locks de negócio por tempo; recuperação exige impedir retomada do escritor anterior e reconciliar as fontes antes de remoção por chave/token auditados.

CNAME ptsc configurado pelo solicitante na Hostinger conforme valor exigido pela Vercel. Propagação e HTTPS aprovados; site principal e e-mails preservados. Alias temporário vercel.app recriado pela promoção e removido novamente conforme autorização anterior, após a atribuição assíncrona. Preview e URLs únicas protegidos; subdomínio público mantém autenticação e permissões do PTSC.

## Google e mensagens

Publicação OAuth In production confirmada pelo solicitante. Token antigo retornou invalid_grant; novo refresh token validado com HTTP 200/calendar.events e aplicado como Secret em Production e Preview. Production foi reconstruída; aplicação do novo Secret no Preview depende de novo deploy. Auto-refresh do Playground é opcional e não controla a renovação automática feita pelo PTSC. Verificação de marca/escopos não foi declarada concluída; a autorização Google envolve somente a conta da escola. Páginas /sobre, /privacidade e /termos publicadas em PT/EN.

Resend mantém códigos e notificações. No período do print, a Vercel registrou uma solicitação às 09:49:34 de Brasília; a imagem agrupava e-mails anteriores das 03:55. Não foi demonstrado envio triplo simultâneo. O assunto agora inclui referência pública por solicitação, derivada por hash e sem expor OTP/challengeId. Retentativa do mesmo desafio conserva payload e idempotência; solicitações distintas usam assuntos distintos. Mantidos seis dígitos, três tentativas, três envios/hora e espera/validade de cinco minutos. Teste de três instâncias com e-mail normalizado comprova um envio. A chave Resend é de envio: recusa de leitura restricted_api_key não indica falha do envio.

WhatsBoard: dezenove templates cadastrados e associação da fila confirmados pelo solicitante. PTSC Notifications agora tem 34 colunas, incluindo SEND TEMPLATE/Status (ptsc_send_template); padrão DO NOT SEND. A leitura das receitas não contém o campo templateId, embora status e PHONE estejam configurados e a interface mostre a escolha. Teste único ao número autorizado falhou com recipe_config_missing no passo de envio, zero ações cobradas; solicitante confirmou não recebimento. O item foi encerrado após conferência como SUPERSEDED/DO NOT SEND, preservando conteúdo/destino; 55 itens fictícios retirados no total. O runtime continua whatsboard_draft, sem alterar SEND TEMPLATE nem declarar sent. Resolver a receita, QR/Meta, consentimentos e comprovantes individuais antes de homologar o canal. Não sincronizar chats nem inventar endpoints.

## Verificações e limites

280 testes/24 arquivos, TypeScript, lint e build locais/remotos aprovados. Doze E2E: seis fluxos em Chromium 320×740 e seis em WebKit 768×1024; inclui consulta de aluno/horários com gravação fechada sem hold/escrita. Chromium aprovado foi preservado; WebKit repetido em servidor novo após falha durante edição do ambiente. Primeira configuração de execução usou porta incompatível com os testes e foi corrigida. Não são falhas ocultadas ou três perfis atuais.

Leitura posterior Monday: dezesseis queries, zero mutations, 250 alunos, 36 identidades, 829 slots em duas consultas. Os dois vínculos Park Way com a Letícia foram feitos pelo solicitante e conferidos; não resta aluno elegível sem main teacher. Um cadastro IATE sem professor é inelegível. Identidades acadêmicas consultadas separadamente para o solicitante e mantidas apenas em artefato privado. Não criar oferta por assistant.

No domínio: HTTPS, logo e layout 320/1280 sem overflow; páginas informativas PT/EN, bootstrap anônimo mínimo, busca/escrita/disponibilidade recusadas sem sessão e manutenção autenticada aprovados. Não foi feito novo agendamento real pelo agente nem envio de OTP extra após a publicação; ciclos de negócio anteriores com dados fictícios estão no relatório integrado. Login válido/consulta confirmados pelo solicitante sem identificar todos os perfis. WhatsApp e conferência dos demais usuários continuam pendentes.

Evidências: .tmp/nov25/email-first-public-verification.json, email-first-remote-build.log, current-browser-report.json, production-postgres-proof.json, google-token-update.json, reported-otp-requests.private.jsonl, whatsboard-recipe-test.json e .tmp/monday-homologation/last-read.json. Arquivos privados não integram o deploy.
