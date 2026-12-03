# Agendamento administrativo e reuniões realizadas — 01/12/2026

Publicado em **https://ptsc.joyful.com.br**, deployment `dpl_8qWC5f2xeGd7RhLArd9ZkB5Wfhfq`, READY. Referência anterior: `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`. Pacote de 143 arquivos permitido, com Node 22.x e build remoto aprovado. Páginas públicas/administrativa/informativas e bootstrap em 200; bootstrap anônimo com `demo=false` e manutenção das permissões. Nenhuma variável, banco, autorização ou DNS alterado. O alias temporário acrescentado automaticamente pela promoção foi removido, restaurando os dois aliases anteriores.

## Agendamento pela administração

Ao criar uma PTSC por uma sessão administrativa autenticada, o vínculo é confirmado pela própria administração. O formulário aceita o e-mail válido do responsável sem pedir ou enviar código de verificação. Esse endereço define o titular da nova reunião e recebe as confirmações normais, assim como os professores participantes. Nome, e-mail, telefone e consentimentos continuam sujeitos às validações existentes.

O servidor aplica a dispensa exclusivamente quando o papel da sessão é `admin` e a ação é `book`. Nenhum papel enviado pelo cliente concede essa permissão. OTP familiar, verificação de novo contato em reunião já existente, permissões docentes, holds de cinco minutos, conflitos, antecedência, idempotência e histórico permanecem protegidos. A gravação registra o administrador e seu papel. Não há atualização automática de vínculos nos boards dos alunos.

## Agenda e Realizadas

Somente administração e professores têm as abas **Agenda** e **Realizadas**, traduzidas para Schedule/Completed. Reuniões ativas permanecem em Agenda enquanto o término previsto não chegou; ao atingir o término, passam para Realizadas, inclusive com a página aberta. As canceladas continuam na Agenda e no filtro de status existente; não são classificadas como realizadas.

O agrupamento compara `end` ao horário `serverNow` recebido do servidor, avançado por relógio monotônico no navegador. A data configurada no computador do usuário não determina a separação. O relógio atualiza a cada segundo e ao voltar à aba. O painel continua consultando a fonte a cada minuto. Não é criada consulta de rede por segundo.

Realizadas mostra as reuniões mais recentes primeiro e preserva busca, filtros por professor, data, session/unidade e modalidade, detalhes e histórico. As abas permitem navegação por teclado. Professores continuam vendo apenas as reuniões autorizadas e não recebem ações de edição. Responsáveis mantêm a interface e as regras anteriores, sem a nova aba.

Essa é uma organização temporal da interface: `active` não é convertido em novo status de negócio, não se confirma presença efetiva, não se move item no Monday e não se executa reconciliação, evento, mensagem ou notificação pelo término de uma reunião.

## Validação

- 388 testes em 30 arquivos aprovados; TypeScript e build aprovados; lint sem erros e com um aviso preexistente em `tests/meet-access.test.ts`.
- 12 E2E focais aprovados: quatro cenários em cada perfil Chromium 1280×900, Chromium 320×740 e WebKit 768×1024.
- Navegador verificou criação administrativa sem chamadas de OTP, titularidade/histórico, manutenção da verificação de contato existente, transição automática no término, filtros, teclado, PT/EN, leitura docente e preservação da área familiar.
- Os testes da aba usam dados sintéticos e relógio controlado, inclusive com relógio do navegador dez anos adiantado. Nenhuma chamada de escrita é feita pelo agrupamento.
- A primeira rodada do teste novo foi corrigida para respeitar o diálogo modal e para selecionar linhas individualmente. Uma rodada inicial de senha atingiu o limite de cinco segundos sob carga neste computador; a suíte completa passou com um worker e timeout de 15 segundos, sem mudança de regras/asserções. Os 388 testes também passaram na configuração normal do build remoto Vercel.
- A matriz E2E legada integral não foi repetida nesta revisão; a limitação de datas fixas identificada na recuperação continua registrada em `local-recovery-2026-12-01.md`.
- Após a publicação, três cenários de navegador passaram no código realmente servido no domínio, com APIs totalmente simuladas: transição administrativa/docente e área familiar preservada. Não houve login ou operação real de usuário. A consulta de erros do novo deployment retornou zero registros no intervalo observado.

Evidências locais em `.tmp/admin-booking/`, `.tmp/recovery-2026-12-01/` e `test-results/responsive/`. Publicação autorizada pelo solicitante após validação; revisão de Production e conferência registradas em `release-verification.json` após a promoção.
