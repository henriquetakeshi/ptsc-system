# Decisões operacionais de 16 e 17/11/2026

## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

## Publicação vigente — 25/11/2026

Solicitante autorizou abrir agendamentos com e-mail e manter WhatsApp pendente/visível, após aprovação institucional e das disponibilidades. Publicação em ptsc.joyful.com.br, Google In production e token renovado, coordenador exclusivo e gates Production habilitados. Confirmou consulta aos dados reais. Regras de campanha, duas horas, main teacher, Park Way e WC Cathy preservadas. Ver [registro da publicação](production-release-2026-11-25.md).

## Estado vigente — 24/11/2026

Em 24/11/2026, a autorização docente de Geovana da Silva Vieira foi retirada por solicitação expressa; Geovana Silva Castro/JJ foi preservada. Lista local e Secret Preview conferidos: **31 e-mails únicos/31 identidades canônicas**, sem ausências ou ambiguidades. O novo Preview protegido aplicou a lista e passou no check remoto 240/20 e no smoke HTTP/interface. Production e os demais valores foram preservados. Não restaurar a entrada retirada a partir de listas históricas.

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). A WC Cathy de MWA/Park Way usa Júlia Rachid e, exclusivamente em 04/12, Clara Ribeiro Oliveira no atendimento conjunto/dividido: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

## Primeiro agendamento pelo e-mail PTSC — 19/11/2026

Decisão substitutiva de 19/11/2026: primeiro agendamento de aluno elegível de Park Way aceito com e-mail verificado no PTSC, sem associação prévia nos boards de alunos nem aprovação administrativa anterior. A localização foi atualizada por decisão aprovada de 26/11/2026: pesquisa parcial com no mínimo três caracteres digitados, incluindo espaços, rejeitando entrada vazia ou só com espaços, com seleção explícita da identidade oficial e dados acadêmicos mínimos, sem contatos ou reuniões de terceiros. A PTSC criada pertence ao e-mail verificado do acesso; na criação administrativa, ao contato informado/verificado. A administração confere a declaração posteriormente, pela mensagem enviada. OTP confirma posse do e-mail, não parentesco; mensagem aceita ou enviada não é aprovação automática. Falhas de entrega e divergências são acompanhadas pela escola.

Reuniões existentes permanecem restritas ao titular e aos perfis autorizados. Uma busca, um e-mail legado no cadastro do aluno ou alteração de contato não transfere titularidade. Novo contato diferente exige prova OTP. O bootstrap não lista todo o cadastro: usa sugestões legadas e PTSCs próprias; pesquisa parcial com três caracteres, incluindo espaços, permite encontrar novos alunos elegíveis. Não se atualizam automaticamente os e-mails nos boards de alunos. A política também permite solicitação online inicial sem pré-vínculo; aprovação do horário continua administrativa. IATE, main teacher, concorrência, prioridade de cinco minutos, prazos e demais regras permanecem aplicados.

## Main teacher e turnos IATE — 19/11/2026

Decisão do solicitante em 19/11/2026: **somente o main teacher do aluno realiza PTSC**. A leitura real confirmou `status` / Main Teacher nos quatro boards Park Way. Assistant/Co-teacher e colunas genéricas de pessoas não são consultados para atribuir ou substituir o principal, mesmo se estiver vazio ou sem disponibilidade. Nos dois boards IATE, `status` / Teacher representa o main teacher. A inclusão de 26/11 habilitou seus alunos com a mesma política de titularidade e sem fallback para assistant. O vínculo é relativo ao aluno, não uma classificação inferida da disponibilidade ou uma mudança de autorização de acesso.

Respostas com os dois campos Availability e observações vazios são válidas e não geram horários, inclusive para assistants. E-mail canônico único e demais campos mapeados continuam validados. Não inventar oferta nem usar horários do assistant quando o main teacher estiver sem oferta. Ter disponibilidade não atribui alunos ou concede acesso; estar sem ela não revoga login nem comprova papel de assistant.

`selectedSessions(item, key)` valida os rótulos completos e a capitalização, separando Park Way e IATE nas duas modalidades. O local do professor define a jornada; online não restringe a unidade do aluno, mas não amplia a jornada IATE para os limites de Park Way. `campusWindows` guarda janelas aprovadas por professor/período/data; `unavailableDates` registra ausências e `parkWayOnlyTeacherIds` corrige a localização de Rachid. Seleções e observações continuam exigidas. Dois locais presenciais no mesmo turno exigem correção; sexta presencial ocorre apenas em Park Way. IDs de slot, holds e conflitos continuam globais por professor/data/intervalo.

Rótulos desconhecidos, repetição do mesmo turno/local e observações inválidas continuam gerando erro. Observações permanecem no padrão canônico e são integralmente validadas; não são descartadas para liberar o período integral. Observações IATE são validadas e cruzadas com as janelas aprovadas, sem descartar restrições ou liberar oferta sem seleção.

## Fontes dos telefones — 19/11/2026

O solicitante considera provável a conexão por QR Code, ainda sem confirmação técnica. Os destinatários foram definidos: responsável na coluna Phone do board PTSC; professor na coluna Phone do PTSC Availability. Os números ainda serão preenchidos. O reaproveitamento do WhatsBoard continua em avaliação, sem ativação de receitas ou envio homologado.

O adapter relê os telefones nas próximas consultas, sem cache de contatos e sem disparar mensagens apenas pelo preenchimento. Respostas de disponibilidade são associadas por e-mail a um único professor canônico; Phone não altera identidade, login ou consentimento. Telefone docente do RH/complemento e telefone antigo do JSON não são alternativas quando a fonte definida está vazia. Números inválidos bloqueiam a leitura para correção. Destinos já registrados na fila são imutáveis: alteração/remoção da fonte impede nova tentativa e exige revisão, sem redirecionar uma mensagem antiga. Consentimentos e homologação do canal permanecem obrigatórios.

## WhatsBoard identificado — 19/11/2026

O solicitante confirmou que o app existente no Monday é **WhatsBoard for WhatsApp**, da Momentum Apps, e considera provável que a conexão tenha sido feita por QR Code, ainda sem confirmação técnica. A documentação prevê associar uma conexão existente a outro board e acionar mensagens por receitas Monday. O reaproveitamento é candidato tecnicamente viável, sujeito à conferência da conexão da escola e à homologação do fluxo PTSC. Não houve ativação, mudança de conexão ou envio de mensagem nesta avaliação.

O gateway HTTP atual não é um adapter WhatsBoard homologado; não preencher suas variáveis com URLs ou tokens presumidos. Precisam ser confirmados gatilho por operação/destinatário, idiomas PT/EN, consentimentos, templates, falhas e comprovantes por mensagem. E-mail continua separado pelo Resend. Avaliação e fontes em [whatsboard-assessment.md](whatsboard-assessment.md).


## Escopo de agendamento vigente — Park Way e IATE

A decisão de 26/11/2026 habilita Park Way e IATE no mesmo sistema. Os seis boards são preservados: quatro Park Way e os dois IATE 8246189852/8344577284. Os grupos PTSC continuam por session, sem novos boards separados. A unidade acadêmica e o local presencial são validados separadamente; as janelas aprovadas e os bindings canônicos foram aplicados ao schema privado.

Famílias pesquisam alunos das duas unidades, com seleção explícita por ID; consulta e gerenciamento continuam limitados à titularidade. Disponibilidade, hold, confirmação, remarcação, modalidade e solicitação/aprovação online revalidam a fonte no servidor. Presencial utiliza o local da unidade de terça a quinta; na sexta, alunos IATE podem usar Park Way conforme seleção docente. Online acompanha a jornada do professor, sem restrição pela unidade do aluno. Ausência confirmada bloqueia também exceções online. Conflitos e travas por professor são globais; cancelamentos preservam o registro e o histórico.

Campanha, sessions acadêmicas, duração de quinze minutos, intervalo mínimo de cinco minutos, titularidade e prioridade temporária foram preservados. A pesquisa e o demo incluem as duas unidades com identidades distintas e seleção explícita. O local presencial acompanha a política da unidade e da sexta em Park Way. O ambiente local permanece demonstrativo; Production está publicada com os dados Monday e configurações aprovadas, sem alterar hashes ou listas nesta inclusão.


Decisão de 19/11/2026: administração e teacher usam linhas compactas com detalhes por clique, mantendo permissões. Autorizadas configuração Monday e preparação do PTSC; leitura real aprovada, grupos e campos criados, aliases confirmados e Scott complementado explicitamente sem ficha de RH. Aluno sem teacher não recebe oferta; lista de responsável inválida não concede vínculo parcial. O assistente reconsulta em 60 segundos/retorno à aba, sem renovar a prioridade. Demo permanece até concluir Redis, sessão/origem e homologação das reservas. Estado completo em [monday-homologation.md](monday-homologation.md).

Esclarecimentos do solicitante, com precedência sobre interpretações anteriores de acesso, prazo, OTP e prioridade. Regras implementadas e verificadas localmente; integrações reais continuam sujeitas à configuração e homologação.

| Pendência | Decisão | O que ainda depende da escola |
| --- | --- | --- |
| PD-02 | Primeiro agendamento pelo e-mail verificado no PTSC, sem pré-vínculo no board do aluno ou aprovação anterior; titularidade de reuniões existentes preservada | Conferir a declaração posteriormente pela mensagem enviada; homologar acompanhamento de falhas/divergências |
| PD-03 | A primeira seleção válida aceita pelo servidor reserva o intervalo por cinco minutos, para aquele aluno e sessão autenticada | Homologar coordenação Redis em múltiplas instâncias e recuperação de falhas |
| PD-04 | OTP de seis dígitos, até três solicitações de envio por e-mail em qualquer janela de 60 minutos, três tentativas por código e intervalo mínimo de 5 minutos entre envios | Homologar entrega real e proteção de borda; validade de cinco minutos e sessão de duas horas são mantidas da implementação |
| PD-05 | Agendamento e gerenciamento familiar até duas horas antes do início, incluindo o instante exato do limite; servidor revalida a confirmação. Remarcação exige origem e destino elegíveis. | Aceite institucional; administração conserva exceção de gerenciamento de reuniões existentes. |
| PD-08 | Google Calendar API, com OAuth da conta `joyful.village233@gmail.com` | Credenciais OAuth, consentimento, calendário e teste real de Calendar/Meet |
| PD-09 | Em 17/11, Resend separado definido para OTP e notificações; WhatsApp continua pendente | Verificar domínio, configurar chave/remetente e homologar entrega Resend; identificar depois a integração de WhatsApp existente no Monday |

## Grade e exceções online — 18/11/2026

Cada reunião dura exatamente 15 minutos, com cinco minutos entre reuniões do mesmo professor. A grade começa às 09:30 e 15:30, com passo de vinte minutos e limites às 12:00 e 18:00. Observações descrevem a jornada; extensão de horário é exclusiva do online e exige revisão administrativa. Responsáveis podem agendar, remarcar, cancelar ou alterar a modalidade até duas horas antes do início. Para PTSC às 15:00, 13:00:00.000 é permitido; 13:00:00.001 bloqueia. Revalidar no commit mesmo com hold válido. Remarcação familiar valida origem e destino. Administração conserva a exceção de gerenciamento de reuniões existentes; professores permanecem somente em consulta.

Responsáveis podem solicitar horário online alternativo pelo PTSC; a administração aprova ou recusa no painel depois de conferir a jornada com o professor. Proposta pendente não reserva horário, não cria evento e não envia confirmação. Uma reunião existente é preservada até aprovação. A revisão revalida vínculo, data, futuro, revisão, conflitos, intervalo de cinco minutos e prioridade já obtida por outra sessão. Aprovação registra a decisão no próprio item PTSC e inicia Calendar/notificações; recusa mantém a reunião anterior. A exceção vale somente para o aluno e não abre oferta para outras famílias.

Professores tratam extensões diretamente com a administração. A fonte interna opcional `approvedOnlineObservations`, fora dos sete campos do formulário, autoriza períodos online; é lida junto com a jornada declarada. Sem essa autorização, observações não liberam extensões. Coluna real e permissões administrativas precisam de mapeamento/homologação.

## Acesso da equipe por senha — 18/11/2026

Por decisão do solicitante, administração e professores passam a usar e-mail autorizado e uma senha compartilhada por perfil; responsáveis e verificação de contato mantêm OTP. As senhas informadas foram configuradas privadamente como hashes scrypt em `.env.local`, sem reprodução neste documento. Lista de e-mails continua obrigatória e o servidor decide o papel; o professor exige ID canônico único. A senha de um perfil não concede o outro. Há limite de cinco tentativas por e-mail/15 minutos e 30 por origem/15 minutos; sessões de duas horas e revalidação de autorização, mantendo senhas fixas sem troca/redefinição. O compartilhamento não comprova individualmente a posse do e-mail nem individualiza autoria. Procedimento em [staff-authentication.md](staff-authentication.md).

## PD-07: administração inicial — 17/11/2026

O solicitante autorizou inicialmente `henrique.takeshi@joyful.com.br` e `giovana.mendes@joyful.com.br` como administradores. Ambos constam em `AUTHORIZED_ADMIN_EMAILS` no exemplo de ambiente e na configuração local, sem fixar a lista no código ou expô-la ao cliente. Acesso administrativo exige e-mail autorizado e senha do perfil em `/admin`; cancelamentos usam essa mesma lista para notificações administrativas. O demo mantém somente contas fictícias.

Listas administrativa e docente estão definidas e aplicadas localmente. Conferência docente de 19/11/2026: 32 e-mails únicos/32 correspondências canônicas. Aplicação das variáveis na implantação e homologação real de autenticação/entrega permanecem pendentes; a configuração local não ativa produção.

## PD-02: vínculo e contato

O solicitante informou que não há tratamento de dados sensíveis de crianças no escopo. A pendência de vínculo trata de autorização: identificar quais reuniões o responsável pode consultar ou alterar. Nome completo e e-mail verificado, isoladamente, não passam a criar vínculo automático.

Decisão substitutiva de 19/11/2026: primeiro agendamento de aluno elegível de Park Way aceito com e-mail verificado no PTSC, sem associação prévia nos boards de alunos nem aprovação administrativa anterior. A localização foi atualizada por decisão aprovada de 26/11/2026: pesquisa parcial com no mínimo três caracteres digitados, incluindo espaços, rejeitando entrada vazia ou só com espaços, com seleção explícita da identidade oficial e dados acadêmicos mínimos, sem contatos ou reuniões de terceiros. A PTSC criada pertence ao e-mail verificado do acesso; na criação administrativa, ao contato informado/verificado. A administração confere a declaração posteriormente, pela mensagem enviada. OTP confirma posse do e-mail, não parentesco; mensagem aceita ou enviada não é aprovação automática. Falhas de entrega e divergências são acompanhadas pela escola. Reuniões existentes permanecem restritas ao titular e aos perfis autorizados. Uma busca, um e-mail legado no cadastro do aluno ou alteração de contato não transfere titularidade. Novo contato diferente exige prova OTP. O bootstrap não lista todo o cadastro: usa sugestões legadas e PTSCs próprias; pesquisa parcial com três caracteres, incluindo espaços, permite encontrar novos alunos elegíveis. Não se atualizam automaticamente os e-mails nos boards de alunos. A política também permite solicitação online inicial sem pré-vínculo; aprovação do horário continua administrativa. IATE, main teacher, concorrência, prioridade de cinco minutos, prazos e demais regras permanecem aplicados.

## PD-03: seleção e confirmação

A prioridade começa na seleção de um horário, depois da autorização e validação no servidor. Abrir o assistente ou informar um horário do navegador não concede prioridade. O servidor registra data, fuso e instante da seleção, exibindo HH:mm:ss em Brasília; empates são serializados pela aquisição atômica da coordenação. É a primeira seleção válida aceita pelo servidor, e não o relógio informado pelo cliente, que prevalece.

O intervalo fica reservado por cinco minutos. Cliques repetidos não estendem o prazo. Outra família não pode reservar um intervalo sobreposto do mesmo professor, inclusive em outra modalidade. A troca para outro horário só substitui a seleção anterior se a nova for aceita. Ao voltar, trocar aluno/modalidade/data ou fechar o assistente, a interface solicita liberação; se a página desaparecer ou essa solicitação falhar, a reserva expira no servidor. Não há renovação automática.

A interface mostra o tempo restante e bloqueia a confirmação após a expiração. O usuário pode selecionar novamente um horário que continue livre. Agendamento e remarcação exigem o token da seleção, vinculado à sessão, aluno e intervalo; o servidor verifica novamente disponibilidade, prazo e conflitos. Cancelamento e troca de modalidade mantendo horário não exigem nova seleção.

Essa reserva temporária é coordenação transitória, não uma PTSC salva. Redis mantém apenas intervalos e identificadores opacos por cinco minutos, sem copiar nomes, contatos ou registros de reuniões. A PTSC confirmada continua exclusivamente no Monday. O demo usa coordenação em memória.

A trava de gravação continua sem expiração automática. Selecionar, liberar e confirmar usam a mesma exclusão por professor/aluno. Se os cinco minutos expirarem durante uma gravação já iniciada, outro usuário não poderá iniciar um escritor concorrente. Resposta incerta do Monday ou crash exige a recuperação auditada já documentada; o prazo da seleção não desbloqueia essa quarentena.

## PD-04 e PD-05: limites

O limite de envio é global por e-mail normalizado, compartilhado entre acesso familiar, equipe e verificação de novo contato. O controle de envio e cooldown é atômico. A janela é móvel de 60 minutos, não uma contagem que zera na virada da hora. Respostas de bloqueio informam `Retry-After`; após o terceiro envio, o limite horário pode exigir espera maior que os 5 minutos mínimos. Falhas ou respostas incertas do envio não devolvem automaticamente uma cota que pode já ter sido consumida no provedor. Controles adicionais por origem permanecem ativos.

A contagem de reenvio no login e na verificação de novo e-mail usa minutos inteiros arredondados para cima enquanto restarem mais de 60 segundos: “5 minutos”, “4 minutos” etc. Nos últimos 60 segundos, passa a “60 segundos”, “59 segundos” até “1 segundo”. Ao zerar, o botão deixa de mostrar a espera. A apresentação respeita o idioma PT/EN e o singular/plural; os limites e o tempo retornado pelo servidor permanecem iguais.

Responsáveis podem agendar, remarcar, cancelar ou alterar a modalidade até duas horas antes do início. Para PTSC às 15:00, 13:00:00.000 é permitido; 13:00:00.001 bloqueia. Revalidar no commit mesmo com hold válido. Remarcação familiar valida origem e destino. Administração conserva a exceção de gerenciamento de reuniões existentes; professores permanecem somente em consulta. A regra de 24/11 substitui o corte fixo e a limitação de novos horários do mesmo dia apenas à tarde.

## PD-08 e PD-09: integrações

O exemplo e a configuração local usam `GOOGLE_CALENDAR_ID=joyful.village233@gmail.com` para o calendário da conta informada. Em 18/11/2026, refresh token e leitura de metadados foram validados com HTTP 200, permissão `owner` e fuso `America/Sao_Paulo`. Nenhum evento ou convite foi criado. Ainda é necessário conferir a durabilidade da autorização e homologar criação/atualização/remoção de eventos e Meet. Roteiro e limites em [calendar-homologation.md](calendar-homologation.md); demo e bloqueios de produção mantidos.

Em 17/11/2026, o solicitante escolheu Resend separado para OTP e notificações de e-mail. Essa decisão substitui a avaliação anterior de reaproveitar e-mail do Monday. O adapter direto usa `RESEND_API_KEY` e `EMAIL_FROM`; código e testes locais estão implementados. A configuração local foi preenchida e um envio isolado foi recebido por Henrique. Implantação, conferência DNS, outros destinatários e fluxos completos continuam pendentes. As regras de OTP permanecem iguais. Roteiro em [email-homologation.md](email-homologation.md).

Para WhatsApp, ainda não se conhece o app/provedor instalado no Monday. Confirmar destinatários variáveis, PT/EN, idempotência e resultado de envio antes de substituir o gateway atual. Nenhum reaproveitamento de WhatsApp foi ativado.

Referências: [Gmail no Monday](https://support.monday.com/hc/en-us/articles/360002427060-Gmail-Integration), [integrações Monday](https://support.monday.com/hc/en-us/articles/360003445540-Get-started-with-monday-Integrations), [autorização Calendar API](https://developers.google.com/workspace/calendar/api/auth).

Senhas da equipe são fixas. Para habilitar professores, preencher `AUTHORIZED_TEACHER_EMAILS` com e-mails separados por vírgula; o cadastro canônico único continua necessário. Para promover depois, adicionar o e-mail a `AUTHORIZED_ADMIN_EMAILS`, mantendo-o na lista docente se desejado. Admin prevalece e exige a senha administrativa. Remover da lista admin devolve o papel docente quando a entrada docente/cadastro ainda forem válidos. Reiniciar todas as instâncias para aplicar; a mudança não altera o vínculo acadêmico no Monday. Demo continua com contas fictícias.
