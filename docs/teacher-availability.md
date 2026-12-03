# Disponibilidade dos professores e local das reuniões

## Atualização vigente — 27/11/2026

Responsáveis podem usar **Solicitar outro horário** para **Presencial ou Online**, sempre mediante aprovação da administração. O pedido não reserva nem confirma uma reunião; a aprovação confere jornada, local presencial, conflitos e antecedência. [Regras e compatibilidade](meeting-time-requests.md). Exceção pontual: Ana Júlia, 01/12, presencial em Park Way, **13:30–13:45 e 13:45–14:00**, consecutivos somente para dois alunos do mesmo e-mail verificado. [Detalhes](exceptional-in-person-slots.md).


## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Estado vigente — 24/11/2026

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). A WC Cathy de MWA/Park Way usa Júlia Rachid e, exclusivamente em 04/12, Clara Ribeiro Oliveira no atendimento conjunto/dividido: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

## Primeiro agendamento pelo e-mail PTSC — 19/11/2026

Decisão substitutiva de 19/11/2026: primeiro agendamento de aluno elegível de Park Way aceito com e-mail verificado no PTSC, sem associação prévia nos boards de alunos nem aprovação administrativa anterior. A localização foi atualizada por decisão aprovada de 26/11/2026: pesquisa parcial com no mínimo três caracteres digitados, incluindo espaços, rejeitando entrada vazia ou só com espaços, com seleção explícita da identidade oficial e dados acadêmicos mínimos, sem contatos ou reuniões de terceiros. A PTSC criada pertence ao e-mail verificado do acesso; na criação administrativa, ao contato informado/verificado. A administração confere a declaração posteriormente, pela mensagem enviada. OTP confirma posse do e-mail, não parentesco; mensagem aceita ou enviada não é aprovação automática. Falhas de entrega e divergências são acompanhadas pela escola.

Reuniões existentes permanecem restritas ao titular e aos perfis autorizados. Uma busca, um e-mail legado no cadastro do aluno ou alteração de contato não transfere titularidade. Novo contato diferente exige prova OTP. O bootstrap não lista todo o cadastro: usa sugestões legadas e PTSCs próprias; pesquisa parcial com três caracteres, incluindo espaços, permite encontrar novos alunos elegíveis. Não se atualizam automaticamente os e-mails nos boards de alunos. A política também permite solicitação presencial ou online inicial sem pré-vínculo; aprovação do horário continua administrativa. IATE, main teacher, concorrência, prioridade de cinco minutos, prazos e demais regras permanecem aplicados.

## Main teacher e localização do professor — 19/11/2026

Decisão do solicitante em 19/11/2026: **somente o main teacher do aluno realiza PTSC**. A leitura real confirmou `status` / Main Teacher nos quatro boards Park Way. Assistant/Co-teacher e colunas genéricas de pessoas não são consultados para atribuir ou substituir o principal, mesmo se estiver vazio ou sem disponibilidade. Nos dois boards IATE, `status` / Teacher representa o main teacher. A inclusão de 26/11 habilitou seus alunos com a mesma política de titularidade e sem fallback para assistant. O vínculo é relativo ao aluno, não uma classificação inferida da disponibilidade ou uma mudança de autorização de acesso.

Respostas com os dois campos Availability e observações vazios são válidas e não geram horários, inclusive para assistants. E-mail canônico único e demais campos mapeados continuam validados. Não inventar oferta nem usar horários do assistant quando o main teacher estiver sem oferta. Ter disponibilidade não atribui alunos ou concede acesso; estar sem ela não revoga login nem comprova papel de assistant.

`selectedSessions(item, key)` valida os rótulos completos e a capitalização, separando Park Way e IATE nas duas modalidades. O local do professor define a jornada; online não restringe a unidade do aluno, mas não amplia a jornada IATE para os limites de Park Way. `campusWindows` guarda janelas aprovadas por professor/período/data; `unavailableDates` registra ausências e `parkWayOnlyTeacherIds` corrige a localização de Rachid. Seleções e observações continuam exigidas. Dois locais presenciais no mesmo turno exigem correção; sexta presencial ocorre apenas em Park Way. IDs de slot, holds e conflitos continuam globais por professor/data/intervalo.

Rótulos desconhecidos, repetição do mesmo turno/local e observações inválidas continuam gerando erro. Observações permanecem no padrão canônico e são integralmente validadas; não são descartadas para liberar o período integral. Observações IATE são validadas e cruzadas com as janelas aprovadas, sem descartar restrições ou liberar oferta sem seleção.

Leitura real de 19/11/2026: 31 respostas, oito sem turnos nas duas modalidades, nenhuma associação de e-mail desconhecida na inspeção; 665 slots agregados em cada uma das duas consultas. Esse total soma professores/datas e não representa oferta de uma única família. `monday:check` aprovado em `2026-11-19T17:56:34.821Z`: 15 queries, zero mutations, 255 alunos, 37 identidades docentes e zero reuniões; Main Teacher e MEETING LINK verificados por metadados. Três alunos sem main teacher e 43 sem vínculo familiar válido permanecem sem novas associações inferidas. Nenhuma mudança em boards, `.env.local`, autorizações ou demo; nenhum evento, convite ou mensagem.

## Escopo de agendamento vigente — Park Way e IATE

A decisão de 26/11/2026 habilita Park Way e IATE no mesmo sistema. Os seis boards são preservados: quatro Park Way e os dois IATE 8246189852/8344577284. Os grupos PTSC continuam por session, sem novos boards separados. A unidade acadêmica e o local presencial são validados separadamente; as janelas aprovadas e os bindings canônicos foram aplicados ao schema privado.

Famílias pesquisam alunos das duas unidades, com seleção explícita por ID; consulta e gerenciamento continuam limitados à titularidade. Disponibilidade, hold, confirmação, remarcação, modalidade e solicitação/aprovação presencial ou online revalidam a fonte no servidor. Presencial utiliza o local da unidade de terça a quinta; na sexta, alunos IATE podem usar Park Way conforme seleção docente. Online acompanha a jornada do professor, sem restrição pela unidade do aluno. Ausência confirmada bloqueia também exceções presenciais ou online. Conflitos e travas por professor são globais; cancelamentos preservam o registro e o histórico.

Campanha, sessions acadêmicas, duração de quinze minutos, intervalo mínimo de cinco minutos, titularidade e prioridade temporária foram preservados. A pesquisa e o demo incluem as duas unidades com identidades distintas e seleção explícita. O local presencial acompanha a política da unidade e da sexta em Park Way. O ambiente local permanece demonstrativo; Production está publicada com os dados Monday e configurações aprovadas, sem alterar hashes ou listas nesta inclusão.


Decisões vigentes até 19/11/2026, com precedência sobre o prompt e anexos históricos. O board e o formulário nativo Monday já existem. Professores preenchem o formulário; o PTSC lê as respostas, sem criar outro formulário ou exigir uma linha por horário.

## Formulário existente

`Teacher name | In-person Availability | In-person Observations | Online Availability | Online Observations | Phone | Email`

As duas Availability são Dropdown de seleção múltipla com MWM, MWA, TTHM, TTHA, Friday Morning e Friday Afternoon. Os dois Dropdowns e seus rótulos de sexta foram conferidos em 19/11/2026; as colunas foram mapeadas e a leitura real passou. Observations são texto. Ver monday-homologation.md. `teacherName: "$name"` lê o nome do item, quando aplicável.

| Turno selecionado | Dias | Oferta regular de PTSC, Brasília |
| --- | --- | --- |
| MWM | Segunda e quarta | 09:30–12:00 |
| MWA | Segunda e quarta | 15:30–18:00 |
| TTHM | Terça e quinta | 09:30–12:00 |
| TTHA | Terça e quinta | 15:30–18:00 |
| Friday Morning | Sexta | 09:30–12:00 |
| Friday Afternoon | Sexta | 15:30–18:00 |

As quatro sessions acadêmicas do aluno permanecem MWM/MWA/TTHM/TTHA. Friday é apenas disponibilidade; não cria boards de alunos nem grupos PTSC. A session identifica cadastro/professor/grupo, sem restringir a reunião aos dias de aula do aluno.

## Grade e campanha

A campanha contém somente **01, 02, 03 e 04/12/2026**, terça a sexta. Não acrescentar segunda-feira. Oferta resulta dos dias selecionados pelo professor cruzados com essas datas explícitas. Configuração vazia não gera horários.

Cada reunião dura **15 minutos**, com **cinco minutos de intervalo** antes da próxima do mesmo professor, inclusive entre modalidades. Os inícios regulares avançam a cada 20 minutos, ancorados às **09:30 e 15:30**:

- Manhã: 09:30–09:45, 09:50–10:05, 10:10–10:25, 10:30–10:45, 10:50–11:05, 11:10–11:25 e 11:30–11:45.
- Tarde: 15:30–15:45, 15:50–16:05, 16:10–16:25, 16:30–16:45, 16:50–17:05, 17:10–17:25 e 17:30–17:45.

Limites de período mantidos às 12:00 e 18:00. Não oferecer bloco incompleto ou acrescentar uma reunião às 11:50/17:50 que terminaria depois desses limites.

```json
"availabilitySchedule": {
  "dates": ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"],
  "slotMinutes": 15,
  "gapMinutes": 5
}
```

Duração e intervalo são fixos: outros valores são rejeitados. Observação de jornada não desloca a grade. Uma jornada começando às 09:35 permite o primeiro bloco completo às 09:50; término às 16:30 permite até 16:10–16:25. Registros antigos não são redimensionados automaticamente.

Responsáveis podem agendar, remarcar, cancelar ou alterar a modalidade até duas horas antes do início. Para PTSC às 15:00, 13:00:00.000 é permitido; 13:00:00.001 bloqueia. Revalidar no commit mesmo com hold válido. Remarcação familiar valida origem e destino. Administração conserva a exceção de gerenciamento de reuniões existentes; professores permanecem somente em consulta. Os horários são apresentados em America/Sao_Paulo; o prazo usa a diferença entre instantes. Ver [antecedência](two-hour-notice.md).

## Jornada e observações

Sintaxe: `MWA (13:30 - 16:30)`. Múltiplas entradas completas podem ser separadas por ponto e vírgula, nova linha ou espaço; cada cláusula é integralmente validada, sem descartar texto residual. Sexta usa nome completo: `Friday Morning (09:00 - 11:30); Friday Afternoon (15:30 - 16:30)`.

Observações descrevem a jornada do professor; o sistema cruza o intervalo com a grade PTSC, sem ofertar automaticamente horário anterior às 09:30/15:30. Um início de jornada às 13:30 não cria reunião presencial nesse horário. Para validar restrições presenciais, permanecem os limites de jornada informados anteriormente: manhã 08:30–12:00 e tarde 13:30–18:00. A oferta regular de PTSC é a da tabela acima.

- Presencial: restrições dentro da jornada; não há extensão de oferta presencial.
- Online: a jornada pode ser informada fora do período regular, mas **observação isolada não autoriza extensão**.
- Turno não selecionado não é aberto por uma observação. HH:mm entre 00:00 e 23:59, início menor que fim, na mesma data.
- Texto livre, turno desconhecido/não selecionado, repetição ou intervalo inválido gera `MONDAY_AVAILABILITY`, sem fallback para o período integral.

## Extensões online aprovadas

Responsáveis usam **Solicitar outro horário online** no PTSC. A administração aprova ou recusa no painel, após confirmar diretamente com o professor a jornada no horário proposto. Propostas são de 15 minutos, nas datas da campanha; não reservam horário nem criam Calendar/Meet. Uma reunião existente mantém horário e contato até aprovação. O contato da solicitação fica separado.

A aprovação revalida identidade, vínculo aplicável, futuro/corte, revisão, conflitos e intervalo de cinco minutos, respeitando seleções temporárias anteriores. Atualiza o mesmo item PTSC, registra decisão/auditoria e inicia Calendar/notificações. A exceção vale somente para aquele aluno e só admite online; não abre oferta geral nem disponibilidade presencial. A recusa preserva a reunião anterior. Estado e decisão aparecem para a família.

Professores podem tratar alterações de jornada diretamente com a administração. Para liberar oferta geral fora dos períodos regulares, a integração suporta `availability.approvedOnlineObservations`, uma **coluna interna opcional, fora dos sete campos do formulário**, mantida somente pela administração. O conteúdo usa a mesma sintaxe, por exemplo `MWA (15:30 - 19:00)`. A jornada declarada e a autorização interna devem permitir o bloco completo. Aprovar não amplia automaticamente a jornada informada; restringir a jornada ou remover a autorização retira a oferta extra na próxima consulta. O alinhamento continua em passos de 20 minutos.

A coluna real, seu ID e a restrição de edição administrativa ainda precisam de configuração/homologação. Nenhuma coluna foi criada no Monday nesta tarefa. O painel PTSC revisa propostas de famílias; a autorização geral de professores é mantida internamente no Monday.

## Board vazio e preenchimento progressivo

O board pode ser conectado antes de receber respostas. Sem resposta ou sem turno selecionado não há oferta para o professor. Novas respostas válidas, edições e remoções são lidas **na consulta seguinte**, sem reinício ou importação manual.

O cliente Monday usa `cache: no-store`. O painel atualiza a cada minuto e pelo botão Atualizar. O assistente consulta quando aluno/modalidade/contexto mudam ou ao reabrir; um assistente aberto não recebe publicação instantânea por webhook. Selecionar e confirmar sempre revalidam o estado atual da fonte.

O e-mail da resposta deve corresponder a um único professor canônico. Resposta submetida com e-mail ausente/desconhecido/ambíguo, campo inválido ou duplicidade exige correção administrativa. Isso é diferente de um professor que ainda não respondeu. Não conciliar respostas duplicadas silenciosamente. O Email do formulário associa a resposta a um único cadastro canônico e não concede login. Phone passa a ser a fonte exclusiva do telefone de notificação do professor; não substitui identidade, e-mail ou consentimento canônicos, nem usa telefone do RH como alternativa. Campos vazios aguardam preenchimento e aparecem na consulta seguinte; isso não dispara avisos automaticamente.

Slots idênticos são unificados entre modalidades e usam professor/data/início/fim como identidade. Ocupação deriva das PTSCs ativas, considerando sobreposição e cinco minutos de intervalo. Remover disponibilidade não cancela reunião existente; cancelamento autorizado continua disponível mesmo sem o slot na oferta.

## Local e homologação

Presencial de terça a quinta ocorre no local correspondente à unidade acadêmica; na sexta, IATE pode usar Park Way conforme disponibilidade. Textos: Espaço físico da Joyful Village / Joyful Village premises para Park Way e Unidade IATE da Joyful Village / Joyful Village IATE campus para IATE. A revisão, a agenda e as mensagens usam o local confirmado, sem presumir endereço postal.

Metadados iniciais foram acessados em 17/11/2026. Em 19/11/2026, colunas, cadastro canônico, vínculos explícitos e preparação de grupos/campos foram configurados e a leitura real revalidada com 31 respostas. Essa leitura inicial antecedeu a publicação de 25/11 com PostgreSQL de coordenação e e-mail. A inclusão IATE foi publicada em 26/11 após nova validação; WhatsApp permanece pendente. Ver [monday-homologation.md](monday-homologation.md) e [integration-checklist.md](integration-checklist.md).

A etapa de escolha reconsulta a fonte a cada 60 segundos e ao retornar à aba visível; preserva o dia e a seleção temporária, sem renová-la. Novas respostas aparecem na próxima consulta e a confirmação revalida a fonte. O modo real usa o Monday em Production; o demo permanece nas páginas; consultar as dependências em [monday-homologation.md](monday-homologation.md).
