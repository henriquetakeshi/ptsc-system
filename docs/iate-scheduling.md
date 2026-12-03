# Park Way e IATE — publicação de 26/11/2026

Publicado em [ptsc.joyful.com.br](https://ptsc.joyful.com.br), deploy `dpl_B8bDVrVSbWWsirYHDjXjMDJfeYki`, Node 22.x. A inclusão do IATE foi aprovada pela escola e a publicação foi autorizada após os testes. A exclusividade anterior de Park Way foi revogada. As duas unidades usam os mesmos fluxos, board PTSC e grupos por session.

## Horários confirmados

Campanha de 01 a 04/12/2026, no fuso America/Sao_Paulo. Cada reunião dura **15 minutos**, com **pelo menos cinco minutos entre atendimentos** do mesmo professor, inclusive entre modalidades e unidades. Os inícios avançam a cada vinte minutos.

| Jornada no IATE | Professores | Dias | Primeiro encontro | Último encontro |
| --- | --- | --- | --- | --- |
| Manhã, TTHM IATE | Maria Clara, Samuel e Júlia Lacerda | Terça 01/12 e quinta 03/12 | 08:00–08:15 | 10:00–10:15 |
| Tarde, TTHA IATE | João Victor, Júlia Lacerda, Pedro Guido, Maria Clara e Samuel | Terça 01/12 e quinta 03/12 | 14:00–14:15 | 16:00–16:15 |
| Tarde, TTHA IATE | Jordanna | Somente terça 01/12 | 14:00–14:15 | 16:00–16:15 |

O último **início** é 10:00 pela manhã e 16:00 à tarde. Jordanna está ausente na quinta em todas as modalidades: não são oferecidos horários, e a ausência também bloqueia solicitação/aprovação de exceção online. Uma alteração dessa decisão exige atualizar a configuração oficial de ausência.

O online acompanha a jornada do local onde o professor estiver. A unidade do aluno não limita a participação online. Na sexta, alunos do IATE podem escolher **presencial em Park Way ou online**, conforme os turnos efetivamente selecionados pelo professor; a autorização do local não acrescenta disponibilidade. Park Way conserva sua grade de 09:30–12:00 e 15:30–18:00. Não há oferta presencial no IATE na sexta.

## Unidade do aluno e local da reunião

- `Student.campus` e `Meeting.campus`: unidade acadêmica do aluno, preservada por ID oficial.
- `Slot.inPersonCampus`: local físico da oferta presencial.
- `Meeting.venueCampus`: local físico confirmado, também preservado no histórico anterior.

De terça a quinta, o presencial usa o local correspondente à unidade do aluno. Na sexta, uma PTSC de aluno IATE pode guardar `campus=IATE` e `venueCampus=Park Way`. Revisão, agenda, detalhes docentes e comunicações apresentam o local correto. Não foi presumido endereço postal.

Os textos dos templates da escola foram preservados. O valor dinâmico do acesso presencial é “Unidade IATE da Joyful Village” / “Joyful Village IATE campus”, ou o texto Park Way já utilizado. Meet continua exclusivo do online, depois da confirmação do Calendar.

## Cadastros e fonte oficial

Os quatro boards Park Way e os dois IATE foram preservados. No IATE, `status` / **Teacher** representa o main teacher; em Park Way, continua `status` / **Main Teacher**. Assistant/Co-teacher não é fonte nem fallback.

Nos painéis de administração e professor, os filtros sempre mostram Park Way e IATE. Session oferece MWM, MWA, TTHM e TTHA para Park Way, além de TTHM e TTHA para IATE, mesmo quando ainda não há reuniões da unidade. Cada opção combina session e unidade; selecionar uma session ajusta a unidade e evita misturar reuniões homônimas entre campus. O filtro Professor(a) lista apenas os professores que participam das reuniões exibidas, não todo o cadastro de funcionários.

Ao selecionar uma sexta-feira no calendário para um aluno IATE, o sistema mostra um aviso em português ou inglês de que as reuniões presenciais do IATE às sextas acontecem exclusivamente no espaço físico da Joyful Village no Park Way; reuniões online continuam conforme a jornada do professor.

Por autorização expressa, cinco alunos IATE antes vinculados à Júlia Rachid passaram à Júlia Lacerda. Um cadastro adicional sem Teacher recebeu a mesma atribuição. A leitura posterior confirmou **38 alunos IATE com main teacher canônico**, sem pendências de vínculo nessa unidade. Nenhum nome ou contato de aluno integra os relatórios públicos desta revisão.

Foi criada a opção docente Júlia no Teacher do TTHM IATE, com vínculo canônico à Júlia Lacerda; o binding Sam do TTHA IATE foi completado para Samuel. A seleção online TTHM IATE de Júlia Lacerda foi completada na fonte conforme aprovação, depois de verificar a identidade por e-mail, preservando as outras seleções. Demais atribuições foram preservadas. Júlia Rachid permanece apenas em Park Way; a exceção WC Cathy continua exclusiva de MWA/Park Way, com as mesmas professoras e capacidade.

## Configuração e atualização

`availabilitySchedule` no schema privado Monday passa a incluir:

| Campo | Função |
| --- | --- |
| `campusWindows` | Janelas IATE aprovadas por teacherId canônico, período, data, início e fim em minutos locais. Manhã: 480–615; tarde: 840–975. |
| `unavailableDates` | Ausências por professor e data; inclui Jordanna em 03/12/2026. |
| `parkWayOnlyTeacherIds` | Correção explícita de localização de Júlia Rachid, preservando identidade e seleções válidas. |

As janelas não criam oferta sem a seleção correspondente na modalidade. Observações válidas restringem a jornada sem deslocar sua âncora; limites inválidos são rejeitados. Dois locais presenciais no mesmo turno do professor exigem correção na fonte. Uma extensão online continua exigindo declaração e aprovação; a configuração não libera extensão presencial.

As seleções e observações do formulário são lidas novamente nas consultas de disponibilidade e na confirmação. Mudanças de janela aprovada, ausência ou binding exigem atualizar `MONDAY_SCHEMA_JSON` e fazer deploy, conforme [o procedimento operacional](updating-production.md). Somente esse Secret foi atualizado em Production/Preview; demais variáveis, cinco administradores, lista docente, senhas, gates e DNS foram preservados. Não houve novo deploy de Preview nesta revisão.

## Pesquisa, persistência e concorrência

A pesquisa parcial dos seis boards mantém mínimo de três caracteres digitados, incluindo espaços, normalização de acentos/maiúsculas, limite de vinte resultados, DTO acadêmico mínimo e seleção explícita por ID. Homônimos são distinguidos por unidade, session e main teacher. Não há acesso a contatos ou reuniões de terceiros por meio da busca.

O cache acadêmico continua único por instância e limitado a trinta segundos, sem contatos ou reuniões. A pesquisa fria usa oito queries, e a quente uma; PTSC/owner/status são sempre atuais. Disponibilidade, hold e confirmação continuam consultando a fonte sem esse cache. Quotas, OTP e titularidade não mudaram.

As travas e os holds continuam globais por professor e aluno, sem separar capacidade por campus. A prioridade vale cinco minutos desde a seleção no servidor. A antecedência familiar de duas horas é revalidada no commit, inclusive se o hold continuar válido. Uma reunião existente fora da nova grade continua preservada e bloqueia horários conflitantes; não se move ou cancela automaticamente por mudança de jornada.

Os novos campos são armazenados no mesmo registro oficial Monday, no envelope v2 gzip/Base64, incluindo o histórico. A leitura de registros legados continua compatível. **Após persistir os novos campos, não reimplantar um leitor antigo que os descarte**; recuperação exige código compatível e procedimento auditado, sem apagar locks ou histórico. Cancelamentos continuam no grupo Canceladas (histórico).

```mermaid
flowchart TD
    A[Acesso autenticado] --> B[Pesquisa parcial nas duas unidades]
    B --> C[Seleção explícita do ID e main teacher]
    C --> D[Modalidade, jornada e local aprovados]
    D --> E[Disponibilidade atual e ausência]
    E --> F[Hold de cinco minutos]
    F --> G[Revalidar antecedência e conflitos globais]
    G --> H[Mesmo board PTSC, com unidade e local]
    H --> I[Calendar e Meet quando online; confirmação por e-mail]
```

## Verificações e limites

- **344 testes em 28 arquivos**, TypeScript, lint e build aprovados localmente e no build Vercel.
- **27 E2E**, nove em cada perfil: Chromium desktop 1280, Chromium móvel 320 e WebKit 768. Incluem o ciclo IATE completo e filtro administrativo por unidade. Não substituem teste em dispositivo físico.
- Leitura real: 253 alunos, incluindo os 38 IATE vinculados, 885 intervalos na fonte e 119 intervalos presenciais IATE também disponíveis online. Consulta de metadados/colunas e estabilidade das grades passaram; sem novas reuniões, eventos ou mensagens reais para o ensaio.
- Produção READY e domínio/HTTPS conferidos; páginas HTTP 200, consultas acadêmicas anônimas HTTP 401 e alias temporário removido. O agente não realizou login real de equipe nem nova reserva real nesta revisão.
- WhatsApp permanece pendente, em `whatsboard_draft`. A publicação não ativa receitas ou comprova entrega desse canal.
- Após a confirmação do solicitante, um cadastro Park Way passou a ter seu main teacher registrado no Monday. Um cadastro segue sem professor até retorno da coordenação e permanece sem oferta; os 38 vínculos IATE continuam completos. O resultado sem pendências Park Way de 25/11 é histórico.

Evidências em `.tmp/nov26/iate/`, `.tmp/nov26/filters/` e `.tmp/nov26/teacher-filter/`: verificações, execução de navegador, leitura Monday, correções de vínculos/seleção e deploy. As fontes locais pertinentes em `docs/deliverables/` acompanham a revisão; a sincronização remota depende de sessão conectada do Drive.
