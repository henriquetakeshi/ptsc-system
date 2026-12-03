# Todos os templates WhatsBoard — PTSC

Board para todos os cadastros: **PTSC Notifications**, https://jvillage.monday.com/boards/18441443981.

1. Em My Connections, associe esse board à conexão existente da escola, com Sync existing chats desativado.
2. Em Message Templates → Create Template, selecione **PTSC Notifications** e copie o nome e o conteúdo de cada seção abaixo.
3. Cadastre os dezenove templates em lote. Não é necessário confirmar cada um no chat; informe ao terminar.

Os dois T02 anteriormente cadastrados no board PTSC permanecem preservados. Os registros da fila são um novo escopo de templates: selecione PTSC Notifications para que as colunas de cada destinatário sejam usadas. Nomes iguais em outro board não confirmam cadastro na fila.

T01 é OTP somente por e-mail e não deve ser criado no WhatsBoard. Nenhuma imagem é necessária. Este catálogo não ativa receitas nem comprova envio. As 22 variáveis são colunas de texto da fila; PHONE é o destino da entrega, copiado da fonte correspondente no momento autorizado. O telefone do responsável no PTSC não é sobrescrito.

## Se uma variável não aparecer

**No editor do template, o campo Board deve ser PTSC Notifications (ID 18441443981).** FORMAT PT, FORMAT EN, PREVIOUS TIME, DATE EN e os demais auxiliares existem nesse board. O board PTSC guarda as reuniões e tem outro conjunto de colunas.

Se PTSC Notifications não aparecer no seletor, abra My Connections e associe esse board à conexão existente da escola, mantendo Sync existing chats desativado. Depois recarregue Message Templates, abra o cadastro e selecione PTSC Notifications novamente. Use as variáveis/chips da lista do próprio editor. Não substitua campos ausentes por texto fixo nem crie colunas manualmente no PTSC.

Os templates já salvos no PTSC podem ser preservados. Se o WhatsBoard permitir alterar o board de um template, selecione PTSC Notifications e confira todos os chips; caso contrário, cadastre a versão deste lote no novo board. Nomes iguais em boards diferentes não significam o mesmo mapeamento.

## PTSC T02 - Confirmação presencial - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `DATE`, `PTSC TIME`.

```text
Olá, {{PARENT}}! 😊💜
Sua PTSC com {{TEACHER}} foi agendada com sucesso!
Confira os detalhes:
Aluno(a): {{STUDENT}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: Presencial
Duração: 15 minutos
Local: Espaço físico da Joyful Village
Caso precise cancelar, remarcar ou alterar a modalidade, você poderá fazer isso pelo sistema até duas horas antes do início da reunião.
See you soon! 💜
```

## PTSC T02 - Confirmação online - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `DATE`, `PTSC TIME`, `MEETING LINK`.

```text
Olá, {{PARENT}}! 😊💜
Sua PTSC com {{TEACHER}} foi agendada com sucesso!
Confira os detalhes:
Aluno(a): {{STUDENT}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: Online
Duração: 15 minutos
Link da reunião: {{MEETING LINK}}
Caso precise cancelar, remarcar ou alterar a modalidade, você poderá fazer isso pelo sistema até duas horas antes do início da reunião.
See you soon! 💜
```

## PTSC T03 - Confirmação do teacher - EN

Board: **PTSC Notifications**.

Destinatário: Teacher, em inglês.

Variáveis: `TEACHER FIRST NAME`, `DATE EN`, `PTSC TIME`, `PARENT FULL NAME`, `STUDENT`, `FORMAT EN`, `ACCESS EN`.

```text
Hi, {{TEACHER FIRST NAME}}! 😊💜
You have a PTSC scheduled for {{DATE EN}} at {{PTSC TIME}} with {{PARENT FULL NAME}} and {{STUDENT}}!
Format: {{FORMAT EN}}
Duration: 15 minutes
{{ACCESS EN}}
See you soon! 💜
```

## PTSC T04 - Remarcação do responsável - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `PREVIOUS DATE`, `PREVIOUS TIME`, `DATE`, `PTSC TIME`, `FORMAT PT`, `ACCESS PT`.

```text
Olá, {{PARENT}}! 😊💜
Sua PTSC com {{TEACHER}} foi remarcada com sucesso!
Confira os detalhes atualizados:
Aluno(a): {{STUDENT}}
Data anterior: {{PREVIOUS DATE}}
Horário anterior: {{PREVIOUS TIME}}
Nova data: {{DATE}}
Novo horário: {{PTSC TIME}}
Modalidade: {{FORMAT PT}}
Duração: 15 minutos
{{ACCESS PT}}
Caso precise fazer outra alteração, você poderá gerenciar sua PTSC pelo sistema até duas horas antes do início da reunião.
See you soon! 💜
```

## PTSC T05 - Remarcação do teacher - EN

Board: **PTSC Notifications**.

Destinatário: Teacher, em inglês.

Variáveis: `TEACHER FIRST NAME`, `PARENT FULL NAME`, `STUDENT`, `PREVIOUS DATE EN`, `PREVIOUS TIME`, `DATE EN`, `PTSC TIME`, `FORMAT EN`, `ACCESS EN`.

```text
Hi, {{TEACHER FIRST NAME}}! 😊💜
Your PTSC with {{PARENT FULL NAME}} and {{STUDENT}} has been rescheduled!
Here are the updated details:
Previous date: {{PREVIOUS DATE EN}}
Previous time: {{PREVIOUS TIME}}
New date: {{DATE EN}}
New time: {{PTSC TIME}}
Format: {{FORMAT EN}}
Duration: 15 minutes
{{ACCESS EN}}
Please refer to the updated schedule.
See you soon! 💜
```

## PTSC T06 - Alteração para online - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `DATE`, `PTSC TIME`, `MEETING LINK`.

```text
Olá, {{PARENT}}! 😊💜
A modalidade da sua PTSC com {{TEACHER}} foi alterada com sucesso!
Agora, sua reunião será online, pelo Google Meet.
Aluno(a): {{STUDENT}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: Online
Duração: 15 minutos
Link da reunião: {{MEETING LINK}}
No dia e horário agendados, basta acessar o link acima para participar!
See you online! 💜
```

## PTSC T07 - Alteração para online - EN

Board: **PTSC Notifications**.

Destinatário: Teacher, em inglês.

Variáveis: `TEACHER FIRST NAME`, `PARENT FULL NAME`, `STUDENT`, `DATE EN`, `PTSC TIME`, `MEETING LINK`.

```text
Hi, {{TEACHER FIRST NAME}}! 😊💜
Your PTSC with {{PARENT FULL NAME}} and {{STUDENT}} has been updated!
The meeting will now take place online, via Google Meet.
Date: {{DATE EN}}
Time: {{PTSC TIME}}
Format: Online
Duration: 15 minutes
Meeting link: {{MEETING LINK}}
Please use this link to join the meeting at the scheduled time!
See you online! 💜
```

## PTSC T08 - Alteração para presencial - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `DATE`, `PTSC TIME`.

```text
Olá, {{PARENT}}! 😊💜
A modalidade da sua PTSC com {{TEACHER}} foi alterada com sucesso!
Agora, sua reunião será presencial.
Aluno(a): {{STUDENT}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: Presencial
Duração: 15 minutos
Local: Espaço físico da Joyful Village
O link anterior do Google Meet não deverá mais ser utilizado para essa reunião.
See you soon! 💜
```

## PTSC T09 - Alteração para presencial - EN

Board: **PTSC Notifications**.

Destinatário: Teacher, em inglês.

Variáveis: `TEACHER FIRST NAME`, `PARENT FULL NAME`, `STUDENT`, `DATE EN`, `PTSC TIME`.

```text
Hi, {{TEACHER FIRST NAME}}! 😊💜
Your PTSC with {{PARENT FULL NAME}} and {{STUDENT}} has been updated!
The meeting will now take place in person.
Date: {{DATE EN}}
Time: {{PTSC TIME}}
Format: In person
Duration: 15 minutes
Location: Joyful Village premises
The previous Google Meet link should no longer be used for this meeting.
See you soon! 💜
```

## PTSC T10 - Cancelamento do responsável - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `DATE`, `PTSC TIME`, `FORMAT PT`.

```text
Olá, {{PARENT}}! 😊💜
Sua PTSC com {{TEACHER}} foi cancelada com sucesso.
Confira os dados da reunião cancelada:
Aluno(a): {{STUDENT}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: {{FORMAT PT}}
Caso queira agendar uma nova PTSC, você poderá consultar os horários disponíveis pelo sistema, conforme a disponibilidade do teacher e as datas da campanha.
Esperamos ver você em breve! 💜
```

## PTSC T11 - Cancelamento do teacher - EN

Board: **PTSC Notifications**.

Destinatário: Teacher, em inglês.

Variáveis: `TEACHER FIRST NAME`, `PARENT FULL NAME`, `STUDENT`, `DATE EN`, `PTSC TIME`, `FORMAT EN`.

```text
Hi, {{TEACHER FIRST NAME}}! 😊💜
Your PTSC with {{PARENT FULL NAME}} and {{STUDENT}} has been canceled.
Here are the details of the canceled meeting:
Date: {{DATE EN}}
Time: {{PTSC TIME}}
Format: {{FORMAT EN}}
This meeting is no longer scheduled, and the time slot has been released.
Thank you! 💜
```

## PTSC T12 - Cancelamento para administração - PT

Board: **PTSC Notifications**.

Destinatário: Administração, em português.

Variáveis: `STUDENT`, `PARENT FULL NAME`, `TEACHER`, `SESSION`, `DATE`, `PTSC TIME`, `FORMAT PT`, `CANCELLATION REASON`, `CANCELED BY`.

```text
Olá, equipe! 💜
Uma PTSC foi cancelada no sistema.
Aluno(a): {{STUDENT}}
Responsável: {{PARENT FULL NAME}}
Teacher: {{TEACHER}}
Session: {{SESSION}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: {{FORMAT PT}}
Motivo: {{CANCELLATION REASON}}
Cancelamento realizado por: {{CANCELED BY}}
Situação: Cancelamento registrado no Monday.com.
O horário anterior foi liberado e o evento correspondente foi tratado conforme a modalidade.
```

## PTSC T13 - Solicitação recebida - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `REQUESTED DATE`, `REQUESTED TIME`, `FORMAT PT`.

```text
Olá, {{PARENT}}! 😊💜
Recebemos sua solicitação de um horário alternativo para realizar a PTSC com {{TEACHER}}!
Aluno(a): {{STUDENT}}
Data solicitada: {{REQUESTED DATE}}
Horário solicitado: {{REQUESTED TIME}}
Modalidade: {{FORMAT PT}}
Sua solicitação será analisada pela nossa equipe, considerando a disponibilidade do teacher.
Importante: esse horário ainda não está confirmado. Você receberá uma nova mensagem quando tivermos uma resposta.
Caso já tenha uma PTSC agendada, ela continuará válida enquanto sua solicitação estiver em análise.
Thank you! 💜
```

## PTSC T14 - Nova solicitação para administração - PT

Board: **PTSC Notifications**.

Destinatário: Administração, em português.

Variáveis: `STUDENT`, `PARENT FULL NAME`, `TEACHER`, `SESSION`, `FORMAT PT`, `REQUESTED DATE`, `REQUESTED TIME`, `REQUEST ID`.

```text
Olá, equipe! 💜
Uma nova solicitação de horário alternativo foi registrada.
Aluno(a): {{STUDENT}}
Responsável: {{PARENT FULL NAME}}
Teacher: {{TEACHER}}
Session: {{SESSION}}
Modalidade: {{FORMAT PT}}
Data solicitada: {{REQUESTED DATE}}
Horário solicitado: {{REQUESTED TIME}}
Identificador: {{REQUEST ID}}
Situação: Aguardando análise.
É necessário confirmar a jornada e a disponibilidade com o teacher e verificar os critérios de aprovação antes de responder à família.
A solicitação ainda não reservou um horário e não gerou evento no Google Meet.
```

## PTSC T15 - Horário alternativo aprovado - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `DATE`, `PTSC TIME`, `FORMAT PT`, `ACCESS PT`.

```text
Olá, {{PARENT}}! 😊💜
Boa notícia! Sua solicitação de horário alternativo para a PTSC com {{TEACHER}} foi aprovada!
Confira os detalhes da sua reunião confirmada:
Aluno(a): {{STUDENT}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: {{FORMAT PT}}
Duração: 15 minutos
{{ACCESS PT}}
See you soon! 💜
```

## PTSC T16 - Horário alternativo aprovado - EN

Board: **PTSC Notifications**.

Destinatário: Teacher, em inglês.

Variáveis: `TEACHER FIRST NAME`, `PARENT FULL NAME`, `STUDENT`, `DATE EN`, `PTSC TIME`, `FORMAT EN`, `ACCESS EN`.

```text
Hi, {{TEACHER FIRST NAME}}! 😊💜
An alternative time has been approved for your PTSC with {{PARENT FULL NAME}} and {{STUDENT}}!
Here are the confirmed meeting details:
Date: {{DATE EN}}
Time: {{PTSC TIME}}
Format: {{FORMAT EN}}
Duration: 15 minutes
{{ACCESS EN}}
This meeting is now confirmed in your PTSC schedule.
See you soon! 💜
```

## PTSC T17 - Horário alternativo recusado - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `TEACHER`, `STUDENT`, `REQUESTED DATE`, `REQUESTED TIME`, `FORMAT PT`.

```text
Olá, {{PARENT}}! 😊💜
Analisamos sua solicitação de horário alternativo para a PTSC com {{TEACHER}}.
Infelizmente, não foi possível confirmar o horário solicitado.
Aluno(a): {{STUDENT}}
Data solicitada: {{REQUESTED DATE}}
Horário solicitado: {{REQUESTED TIME}}
Modalidade: {{FORMAT PT}}
Você pode consultar os horários disponíveis pelo sistema ou entrar em contato com a equipe da Joyful Village para receber orientações.
Caso você já tenha uma PTSC agendada, ela permanece válida, sem alterações.
Thank you for understanding! 💜
```

## PTSC T18 - Participação docente atualizada - PT

Board: **PTSC Notifications**.

Destinatário: Responsável, em português.

Variáveis: `PARENT`, `STUDENT`, `TEACHER`, `DATE`, `PTSC TIME`, `FORMAT PT`, `ACCESS PT`.

```text
Olá, {{PARENT}}! 😊💜
Atualizamos os professores que atenderão sua PTSC.
Aluno(a): {{STUDENT}}
Professores: {{TEACHER}}
Data: {{DATE}}
Horário: {{PTSC TIME}}
Modalidade: {{FORMAT PT}}
A data e o horário permanecem os mesmos. Na sexta da WC Cathy, Julia e Clara atendem juntas quando há uma única reserva; com duas reservas simultâneas, cada família é atendida por uma delas.
{{ACCESS PT}}
See you soon! 💜
```

## PTSC T19 - Participação docente atualizada - EN

Board: **PTSC Notifications**.

Destinatário: Teacher, em inglês.

Variáveis: `TEACHER FIRST NAME`, `PARENT FULL NAME`, `STUDENT`, `TEACHER`, `DATE EN`, `PTSC TIME`, `FORMAT EN`, `ACCESS EN`.

```text
Hi, {{TEACHER FIRST NAME}}! 😊💜
Your attendance for the PTSC with {{PARENT FULL NAME}} and {{STUDENT}} has been updated.
Assigned teachers: {{TEACHER}}
Date: {{DATE EN}}
Time: {{PTSC TIME}}
Format: {{FORMAT EN}}
The meeting date and time are unchanged. Friday WC Cathy appointments are shared unless two families book the same time.
{{ACCESS EN}}
Thank you! 💜
```
