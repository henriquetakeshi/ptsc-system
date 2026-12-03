# Configuração e homologação do e-mail Resend

## Publicação vigente — 25/11/2026

Abertura de Production com e-mail autorizada. No print de códigos, uma requisição às 09:49:34 foi confirmada nos registros Vercel; e-mails anteriores estavam agrupados. Assunto agora recebe referência pública por solicitação, estável no mesmo desafio/idempotência e sem OTP/challengeId. Três instâncias concorrentes produzem um envio no teste. Política e T01 sem See you soon preservados. Chave sending-only não pode listar e-mails (restricted_api_key). Ver [registro da publicação](production-release-2026-11-25.md).

## Atualização vigente — 25/11/2026

Neon PostgreSQL Free foi criado após aceite dos termos e conectado somente ao Preview. `COORDINATION_BACKEND=postgres` usa estado transitório e locks persistentes; o Monday continua sendo a fonte oficial dos dados de negócio. A prova real de dois processos, OTP, quotas, crash e recuperação passou com limpeza sintética verificada. `POSTGRES_COORDINATION_APPROVED` e `PRODUCTION_WRITES_ENABLED` permanecem false; Redis anterior preservado. Detalhes e limites: [coordenação PostgreSQL](postgres-coordination.md).

O lote WhatsBoard usa exclusivamente **PTSC Notifications**, com 22 variáveis Text e um item por entrega. FORMAT PT, FORMAT EN e PREVIOUS TIME pertencem a esse board, não ao PTSC original. Catálogo completo com nomes e instruções: [templates em lote](whatsboard-templates-todos.md). Associação da fila à conexão, cadastro completo, receitas e recibos seguem pendentes; somente rascunhos foram gravados, sem envio WhatsApp.

O solicitante confirmou o recebimento dos e-mails nas duas contas de teste. T01 passou a terminar na orientação para ignorar código não solicitado, sem “See you soon”; os demais templates foram preservados. A homologação real usa cinco boards privados com pessoas fictícias e apenas os contatos autorizados. O registro Monday foi corrigido para envelope v2 gzip/Base64 após o provedor remover um espaço de borda; leitura v1 íntegra preservada. Relatório sanitizado em `.tmp/nov24/live-integration-report.json`; resultados finais nos registros de testes. Os trechos datados anteriores abaixo são históricos e cedem a esta atualização.

Resend separado foi escolhido pelo solicitante em 17/11/2026 para OTP e notificações. A integração direta, os textos PT/EN e o teste isolado estão implementados. A configuração local de chave/remetente foi preenchida pelo solicitante. Um envio real isolado, autorizado para Henrique, foi aceito pelo Resend em 17/11/2026 às 15:42 (America/Sao_Paulo); o solicitante confirmou que a mensagem chegou. O transporte para esse destinatário foi validado. Entrega a Giovana, conferência DNS, latência e fluxos completos ainda aguardam homologação. Somente WhatsApp/reaproveitamento no Monday continua pendente no PD-09.

Evidência do teste: `.tmp/email-homologation/01c36052-f7ab-4405-a324-a57111d6247e.json`, recibo `01a1ead1-7661-7973-96ad-d7bd74c774dd`. Foi uma mensagem sem OTP, com exit code 0; nenhuma sessão ou reunião foi criada. O recebimento foi confirmado pelo solicitante nesta conversa, sem medição de latência ou análise dos cabeçalhos de autenticação. Não foi necessário repetir o envio.

## 1. Configuração na conta da escola

1. Criar ou acessar a conta Resend controlada pela escola.
2. Em **Domains**, adicionar e verificar o domínio ou subdomínio remetente. Uma sugestão ainda não aplicada é `notificacoes.joyful.com.br`. A pessoa que administra o DNS publica os registros exatos fornecidos pelo Resend e confere SPF, DKIM e DMARC, preservando o e-mail existente.
3. Aguardar o estado de domínio verificado antes dos testes com remetente institucional.
4. Em **API Keys**, criar uma chave com **Sending access**, restrita ao domínio escolhido. Guardar a chave diretamente em `.env.local` ou no secret manager do servidor.
5. Definir o remetente desse domínio. `Joyful Village <ptsc@notificacoes.joyful.com.br>` é apenas exemplo, ainda não criado nem autorizado. Não é necessário que ele seja o e-mail de Henrique, Giovana ou a conta usada no Calendar.

Referências oficiais: [domínios e subdomínios](https://resend.com/docs/dashboard/domains/introduction), [permissões da chave](https://resend.com/changelog/new-api-key-permissions), [diretrizes de autenticação](https://support.google.com/mail/answer/81126).

## 2. Configuração do projeto

As duas variáveis de envio, somente no servidor:

```dotenv
RESEND_API_KEY=<chave de envio da conta da escola>
EMAIL_FROM="Joyful Village <remetente@dominio-verificado>"
```

Os valores acima são placeholders. O exemplo mantém a chave vazia; o solicitante já preencheu a configuração local privadamente. `AUTHORIZED_ADMIN_EMAILS` contém Henrique e Giovana. Reiniciar a aplicação depois de alterar variáveis, pois o runtime mantém os serviços em memória.

O adapter acessa diretamente `https://api.resend.com/emails`. Não é necessário implantar gateway de e-mail; `EMAIL_GATEWAY_URL` e `EMAIL_API_KEY` deixaram de ser usadas. Não é necessário criar templates no painel Resend: assunto e corpo de texto são renderizados no servidor. A validade e os limites de OTP permanecem os definidos anteriormente.

## 3. Teste isolado, sem Monday ou Redis

Após configurar as duas variáveis, validar primeiro sem enviar:

```powershell
npm.cmd run email:test -- --to henrique.takeshi@joyful.com.br
```

Para realizar deliberadamente um envio de homologação:

```powershell
npm.cmd run email:test -- --to henrique.takeshi@joyful.com.br --send
npm.cmd run email:test -- --to giovana.mendes@joyful.com.br --send
```

O comando restringe o destinatário à lista administrativa e envia uma mensagem de teste, sem OTP e sem criar sessão, reunião ou item Monday. Sem `--send`, apenas valida a presença da configuração e a autorização do destinatário; não consulta o provedor nem comprova domínio/chave válidos.

Com envio aceito, exibe o recibo e salva evidência em `.tmp/email-homologation/<operationId>.json`, contendo instante, destinatário e ID Resend. Confirmar chegada, spam/quarentena e tempo no e-mail do destinatário. Cada execução com `--send` é um teste novo; o comando não repete automaticamente uma chamada. Se o resultado for incerto, consultar o painel Resend antes de executar novamente.

Esse teste usa o mesmo transporte HTTP da aplicação e independe do modo demo; ele não homologa o login completo nem altera a configuração desse modo.

## 4. Login e notificações em homologação integrada

`DEMO_MODE=true` continua usando contas fictícias e não envia e-mail pela aplicação. O login da equipe em `/admin` usa senha por perfil desde 18/11/2026 e não envia código. Para testar OTP familiar real em `/` ou verificação de novo contato, preparar ambiente integrado com `DEMO_MODE=false`, Monday, Redis, segredo de sessão e origem HTTPS válidos. A falta desses valores impede a inicialização do runtime.

Manter `PRODUCTION_WRITES_ENABLED=false` e `REDIS_COORDINATION_APPROVED=false` até concluir as aprovações de agenda/coordenação. O teste de e-mail não habilita gravações reais. Notificações das quatro operações devem ser homologadas depois, no ambiente integrado autorizado.

## 5. Critérios de homologação

Registrar ambiente, versão, data, remetente, recibos e latência sem copiar OTPs para o relatório.

| Verificação | Resultado esperado |
| --- | --- |
| Transporte | Recebimento nos dois endereços administrativos, autenticação de domínio conferida, spam/quarentena e latência registrados |
| OTP | Seis dígitos, recebimento antes de cinco minutos e código correto aceito uma única vez |
| Validade/tentativas | Código expirado ou já usado rejeitado; máximo de três tentativas; terceiro acerto permitido após dois erros |
| Reenvio | Espera mínima de cinco minutos e máximo de três solicitações por e-mail em janela móvel de uma hora |
| Autorização | Henrique e Giovana autenticam como administradores; e-mail não autorizado não ganha acesso |
| Idioma | OTP de responsáveis/administração em PT e de professores em EN; notificações conforme os idiomas definidos |
| Exposição | OTP ausente da resposta pública real e dos logs da aplicação; chave somente no servidor |
| Falhas | Erros de credencial/domínio, limites e indisponibilidade não criam sessão nem viram sucesso |
| Recibos | Resposta de sucesso exige ID real Resend; recibos das notificações são preservados no registro oficial |
| Incerteza | Sem repetição automática; conciliação pelo painel/recibo antes de novo envio |
| Notificações | Conferir agendamento, remarcação, modalidade e cancelamento; cancelamento inclui os dois administradores |

O adapter usa `Idempotency-Key` com hash opaco da identidade da operação. O Resend mantém a deduplicação por 24 horas; isso não autoriza retries tardios ou repetição de resultados incertos. `sent` significa aceitação pelo provedor, não entrega na caixa de entrada. Não foi implementado webhook de entrega automática. Consultar o painel Resend para entrega, rejeição e atraso; a chave limitada de envio não precisa de permissão de leitura.

Os recibos de notificações ficam como `providerMessageId` opcional nos campos auxiliares existentes do Monday, compatíveis com registros antigos; OTP não cria registro de negócio. Falha após aceitação e antes da gravação do recibo continua exigindo conciliação operacional.

Definir com a escola a meta operacional de latência além do limite de validade existente. Testes com mocks e validação de configuração não substituem ensaios reais.

Referências: [API de envio](https://resend.com/docs/api-reference/emails/send-email), [idempotência de 24 horas](https://resend.com/docs/dashboard/emails/idempotency-keys), [eventos de entrega/falha](https://resend.com/docs/webhooks/event-types).
