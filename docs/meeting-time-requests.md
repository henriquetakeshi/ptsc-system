# Solicitações de horário presencial ou online — 27/11/2026

O responsável usa **Solicitar outro horário**, seleciona explicitamente o aluno, escolhe **Presencial** ou **Online**, informa data/horário da campanha, contato e motivo. O pedido fica **Em análise** e não reserva horário, não cria evento e não confirma reunião. Uma reunião existente conserva seu horário, modalidade e contato até aprovação.

A administração confere a jornada dos professores e, no presencial, o local. A aprovação revalida titularidade, vínculo acadêmico, ausência, revisão, campanha, antecedência de duas horas, unicidade, conflitos e holds existentes. O presencial usa a unidade do aluno; para IATE na sexta, usa Park Way. Apenas a aprovação altera o mesmo item e confirma a modalidade solicitada. A oferta aprovada é restrita ao aluno. Recusa preserva a reunião anterior.

Os contratos `/api/ptsc/request-online`, `/api/ptsc/review-online` e o campo persistido `onlineRequest` conservam os nomes por compatibilidade. A submissão passa a aceitar `format: in_person | online`; omitir mantém online, inclusive a impressão de idempotência dos clientes anteriores. O registro aceita `format` e `venueCampus` opcionais. Registros antigos continuam online. Não reimplantar um leitor que descarte esses campos após sua persistência real.

Solicitação presencial nova não cria Meet. Uma reunião online convertida para presencial passa pela limpeza do evento/link anterior. Confirmações T13–T17 usam a modalidade e o local/link corretos. Os textos Resend e o catálogo local WhatsBoard foram atualizados; os cinco templates salvos no WhatsBoard exigem atualização manual antes de habilitar esse canal, que continua em rascunho.

Validação: 354 testes/29 arquivos, TypeScript, lint e build; doze E2E (quatro por perfil) em Chromium 1280, Chromium 320 e WebKit 768. Incluem pedido presencial, revisão, local, PT/EN, pesquisa parcial e regressão online com aprovação/recusa/preservação. Nenhuma nova mensagem, evento ou reunião real foi criada para esse ensaio. Evidências: `.tmp/nov27/requests/`.

Production publicada em `dpl_Es5NiTmdqLniLFgiAkcahH5SfWNE`, READY, em https://ptsc.joyful.com.br. Os dois horários excepcionais da Ana Júlia foram preservados; Preview e demais variáveis não foram alterados nesta publicação.
