# Antecedência mínima para operações de PTSC

Decisão substitutiva de 24/11/2026: responsáveis podem agendar, remarcar, cancelar ou alterar a modalidade **até duas horas antes do início**. Para uma reunião às 15:00, o limite é 13:00:00.000; às 13:00:00.001 já faltam menos de duas horas. O servidor compara os instantes, independentemente do fuso ou relógio do navegador. A apresentação continua em America/Sao_Paulo.

Esta regra substitui o corte fixo das 09:00:59 e a restrição de novos horários do mesmo dia somente à tarde. Não modifica a campanha de 01 a 04/12/2026, os turnos disponíveis, a grade regular 09:30–12:00 / 15:30–18:00, a duração de 15 minutos nem o intervalo de cinco minutos.

O prazo é revalidado na seleção e na confirmação. Um hold ainda válido não prorroga a antecedência mínima. Remarcação familiar exige que tanto a reunião original quanto o destino satisfaçam o prazo; uma solicitação online também respeita a reunião existente e o horário pretendido. A aprovação administrativa não cria horários passados nem dispensa disponibilidade/confirmação, conflitos ou intervalo. A administração conserva a exceção de gerenciamento de reuniões existentes; professores permanecem em consulta.

Interface PT/EN, respostas de validação e templates usam a mesma regra. A constante é `MINIMUM_NOTICE_MINUTES = 120`. Casos de fronteira estão em `tests/notice.test.ts`, `tests/time.test.ts` e `tests/message-templates.test.ts`.
