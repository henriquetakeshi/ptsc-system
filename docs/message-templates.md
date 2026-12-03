# Templates das mensagens PTSC

Fonte: documento de templates fornecido pela escola, revisado em 25/11/2026. Conteúdo executável em `src/lib/domain/message-templates.json`. T01 é apenas e-mail e não inclui mais “See you soon”, conforme solicitação; encerramentos dos demais textos preservados. T18/T19 complementam a atualização de participantes. [Cadastros WhatsBoard em PTSC Notifications](whatsboard-templates-todos.md); ativação e recibos permanecem pendentes.

## T01

Assunto: Seu código de acesso — Joyful Village PTSC

Olá! 😊💜
Seu código de verificação para acessar o sistema de PTSC da Joyful Village é:
{{otp_code}}
Esse código é válido por 5 minutos e pode ser utilizado apenas uma vez.
Se você não solicitou esse código, basta ignorar esta mensagem.

## T02

Assunto: Sua PTSC foi agendada! — Joyful Village

Olá, {{parent_name}}! 😊💜
Sua PTSC com {{teacher_name}} foi agendada com sucesso!
Confira os detalhes:
Aluno(a): {{student_name}}
Data: {{date}}
Horário: {{time}}
Modalidade: {{format_pt}}
Duração: 15 minutos
{{access_details_pt}}
Caso precise cancelar, remarcar ou alterar a modalidade, você poderá fazer isso pelo sistema até duas horas antes do início da reunião.
See you soon! 💜

## T03

Assunto: New PTSC Scheduled — Joyful Village

Hi, {{teacher_first_name}}! 😊💜
You have a PTSC scheduled for {{date_en}} at {{time}} with {{parent_full_name}} and {{student_name}}!
Format: {{format_en}}
Duration: 15 minutes
{{access_details_en}}
See you soon! 💜

## T04

Assunto: Sua PTSC foi remarcada! — Joyful Village

Olá, {{parent_name}}! 😊💜
Sua PTSC com {{teacher_name}} foi remarcada com sucesso!
Confira os detalhes atualizados:
Aluno(a): {{student_name}}
Data anterior: {{previous_date}}
Horário anterior: {{previous_time}}
Nova data: {{date}}
Novo horário: {{time}}
Modalidade: {{format_pt}}
Duração: 15 minutos
{{access_details_pt}}
Caso precise fazer outra alteração, você poderá gerenciar sua PTSC pelo sistema até duas horas antes do início da reunião.
See you soon! 💜

## T05

Assunto: PTSC Rescheduled — Joyful Village

Hi, {{teacher_first_name}}! 😊💜
Your PTSC with {{parent_full_name}} and {{student_name}} has been rescheduled!
Here are the updated details:
Previous date: {{previous_date_en}}
Previous time: {{previous_time}}
New date: {{date_en}}
New time: {{time}}
Format: {{format_en}}
Duration: 15 minutes
{{access_details_en}}
Please refer to the updated schedule.
See you soon! 💜

## T06

Assunto: Sua PTSC agora será online! — Joyful Village

Olá, {{parent_name}}! 😊💜
A modalidade da sua PTSC com {{teacher_name}} foi alterada com sucesso!
Agora, sua reunião será online, pelo Google Meet.
Aluno(a): {{student_name}}
Data: {{date}}
Horário: {{time}}
Modalidade: Online
Duração: 15 minutos
Link da reunião: {{meet_link}}
No dia e horário agendados, basta acessar o link acima para participar!
See you online! 💜

## T07

Assunto: PTSC Updated — Now Online

Hi, {{teacher_first_name}}! 😊💜
Your PTSC with {{parent_full_name}} and {{student_name}} has been updated!
The meeting will now take place online, via Google Meet.
Date: {{date_en}}
Time: {{time}}
Format: Online
Duration: 15 minutes
Meeting link: {{meet_link}}
Please use this link to join the meeting at the scheduled time!
See you online! 💜

## T08

Assunto: Sua PTSC agora será presencial! — Joyful Village

Olá, {{parent_name}}! 😊💜
A modalidade da sua PTSC com {{teacher_name}} foi alterada com sucesso!
Agora, sua reunião será presencial.
Aluno(a): {{student_name}}
Data: {{date}}
Horário: {{time}}
Modalidade: Presencial
Duração: 15 minutos
Local: Espaço físico da Joyful Village
O link anterior do Google Meet não deverá mais ser utilizado para essa reunião.
See you soon! 💜

## T09

Assunto: PTSC Updated — Now In Person

Hi, {{teacher_first_name}}! 😊💜
Your PTSC with {{parent_full_name}} and {{student_name}} has been updated!
The meeting will now take place in person.
Date: {{date_en}}
Time: {{time}}
Format: In person
Duration: 15 minutes
Location: Joyful Village premises
The previous Google Meet link should no longer be used for this meeting.
See you soon! 💜

## T10

Assunto: Sua PTSC foi cancelada — Joyful Village

Olá, {{parent_name}}! 😊💜
Sua PTSC com {{teacher_name}} foi cancelada com sucesso.
Confira os dados da reunião cancelada:
Aluno(a): {{student_name}}
Data: {{date}}
Horário: {{time}}
Modalidade: {{format_pt}}
Caso queira agendar uma nova PTSC, você poderá consultar os horários disponíveis pelo sistema, conforme a disponibilidade do teacher e as datas da campanha.
Esperamos ver você em breve! 💜

## T11

Assunto: PTSC Canceled — Joyful Village

Hi, {{teacher_first_name}}! 😊💜
Your PTSC with {{parent_full_name}} and {{student_name}} has been canceled.
Here are the details of the canceled meeting:
Date: {{date_en}}
Time: {{time}}
Format: {{format_en}}
This meeting is no longer scheduled, and the time slot has been released.
Thank you! 💜

## T12

Assunto: Cancelamento de PTSC — {{student_name}}

Olá, equipe! 💜
Uma PTSC foi cancelada no sistema.
Aluno(a): {{student_name}}
Responsável: {{parent_full_name}}
Teacher: {{teacher_name}}
Session: {{session}}
Data: {{date}}
Horário: {{time}}
Modalidade: {{format_pt}}
Motivo: {{cancellation_reason_or_not_provided}}
Cancelamento realizado por: {{canceled_by_role}}
Situação: Cancelamento registrado no Monday.com.
O horário anterior foi liberado e o evento correspondente foi tratado conforme a modalidade.

## T13

Assunto: Recebemos sua solicitação de horário — Joyful Village

Olá, {{parent_name}}! 😊💜
Recebemos sua solicitação de um horário alternativo para realizar a PTSC com {{teacher_name}}!
Aluno(a): {{student_name}}
Data solicitada: {{requested_date}}
Horário solicitado: {{requested_time}}
Modalidade: Online
Sua solicitação será analisada pela nossa equipe, considerando a disponibilidade do teacher.
Importante: esse horário ainda não está confirmado. Você receberá uma nova mensagem quando tivermos uma resposta.
Caso já tenha uma PTSC agendada, ela continuará válida enquanto sua solicitação estiver em análise.
Thank you! 💜

## T14

Assunto: Nova solicitação de horário online — {{student_name}}

Olá, equipe! 💜
Uma nova solicitação de horário online alternativo foi registrada.
Aluno(a): {{student_name}}
Responsável: {{parent_full_name}}
Teacher: {{teacher_name}}
Session: {{session}}
Data solicitada: {{requested_date}}
Horário solicitado: {{requested_time}}
Identificador: {{request_id}}
Situação: Aguardando análise.
É necessário confirmar a jornada e a disponibilidade com o teacher e verificar os critérios de aprovação antes de responder à família.
A solicitação ainda não reservou um horário e não gerou evento no Google Meet.

## T15

Assunto: Seu horário alternativo foi aprovado! — Joyful Village

Olá, {{parent_name}}! 😊💜
Boa notícia! Sua solicitação de horário alternativo para a PTSC com {{teacher_name}} foi aprovada!
Confira os detalhes da sua reunião confirmada:
Aluno(a): {{student_name}}
Data: {{date}}
Horário: {{time}}
Modalidade: Online
Duração: 15 minutos
Link do Google Meet: {{meet_link}}
No dia e horário agendados, basta acessar o link para participar!
See you online! 💜

## T16

Assunto: PTSC Confirmed — Alternative Online Time

Hi, {{teacher_first_name}}! 😊💜
An alternative online time has been approved for your PTSC with {{parent_full_name}} and {{student_name}}!
Here are the confirmed meeting details:
Date: {{date_en}}
Time: {{time}}
Format: Online
Duration: 15 minutes
Google Meet link: {{meet_link}}
This meeting is now confirmed in your PTSC schedule.
See you online! 💜

## T17

Assunto: Atualização da sua solicitação de horário — Joyful Village

Olá, {{parent_name}}! 😊💜
Analisamos sua solicitação de horário alternativo para a PTSC com {{teacher_name}}.
Infelizmente, não foi possível confirmar o horário solicitado.
Aluno(a): {{student_name}}
Data solicitada: {{requested_date}}
Horário solicitado: {{requested_time}}
Modalidade: Online
Você pode consultar os horários disponíveis pelo sistema ou entrar em contato com a equipe da Joyful Village para receber orientações.
Caso você já tenha uma PTSC agendada, ela permanece válida, sem alterações.
Thank you for understanding! 💜

## T18

Assunto: Atualização dos professores da sua PTSC — Joyful Village

Olá, {{parent_name}}! 😊💜
Atualizamos os professores que atenderão sua PTSC.
Aluno(a): {{student_name}}
Professores: {{teacher_name}}
Data: {{date}}
Horário: {{time}}
Modalidade: {{format_pt}}
A data e o horário permanecem os mesmos. Na sexta da WC Cathy, Julia e Clara atendem juntas quando há uma única reserva; com duas reservas simultâneas, cada família é atendida por uma delas.
{{access_details_pt}}
See you soon! 💜

## T19

Assunto: PTSC Teaching Assignment Updated — Joyful Village

Hi, {{teacher_first_name}}! 😊💜
Your attendance for the PTSC with {{parent_full_name}} and {{student_name}} has been updated.
Assigned teachers: {{teacher_name}}
Date: {{date_en}}
Time: {{time}}
Format: {{format_en}}
The meeting date and time are unchanged. Friday WC Cathy appointments are shared unless two families book the same time.
{{access_details_en}}
Thank you! 💜
