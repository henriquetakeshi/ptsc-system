# PROMPT PARA O CODEX — PTSC Scheduling System | Joyful Village

Você é um engenheiro de software sênior full-stack, especializado em Next.js, TypeScript, integrações com APIs, segurança, acessibilidade e design systems. Sua missão é **IMPLEMENTAR um sistema web de controle, organização e agendamento de PTSC (Parent–Teacher–Student Conference)** para a Joyful Village, trabalhando diretamente nos arquivos deste repositório. Não entregue apenas um plano, pseudocódigo ou mockup: crie a aplicação, componentes, lógica, testes e documentação, execute as verificações disponíveis e informe o que está operacional e o que depende de configurações da escola.

## 0. LEITURA OBRIGATÓRIA E HIERARQUIA DAS REFERÊNCIAS

Antes de alterar arquivos, abra e leia **integralmente** os materiais em `docs/references/`:

1. `Agendamento de PTSC — Joyful Village.pdf` — requisitos em português, v1.1, 11/11/2026 (RF01–RF25 e demais seções).
2. `PTSC Scheduling — Joyful Village.pdf` — versão em inglês dos requisitos, v1.1.
3. `diagrama v2 pt.png` — fluxograma completo em português, incluindo as quatro operações, finalização, acessos e notificações.
4. `diagrama v2 en.png` — fluxograma completo em inglês.
5. `Joyful_Village_Brand_Kit_Ecossistema.docx` — identidade visual e componentes de referência do ecossistema.
6. `globals.referencia.css` — CSS real de outro sistema Joyful Village; observar tokens, estilo de componentes, responsividade, focos e microinterações.

**Critério de interpretação:** os PDFs de requisitos detalhados determinam regras e restrições; os fluxogramas complementam a sequência e os estados de tela; o brand kit orienta a identidade visual; o CSS antigo ilustra implementações de tokens e componentes, mas **não** obriga a replicar layouts, sidebar, tabelas, seletores ou estilos específicos de outro produto. Se encontrar diferenças, documente em `docs/decisions.md` e adote a interpretação segura, fundamentada e compatível com RF01–RF25. Não ignore as regras mais precisas dos PDFs só porque não aparecem nos fluxogramas.

Se o repositório já possuir um projeto Next.js, preserve sua estrutura e adapte-a; se estiver vazio, inicialize o projeto. Trabalhe com o conteúdo encontrado, sem sobrescrever configurações e recursos úteis desnecessariamente.

## 1. OBJETIVO E ESCOPO

Construir uma aplicação para que:

- **Responsáveis** acessem por código de verificação enviado ao e-mail, vejam PTSCs associadas ao e-mail, agendem, cancelem, remarquem e alterem a modalidade de reuniões dos filhos, respeitando regras de horário.
- **Professores** acessem `/admin` com e-mail autorizado e código, visualizem apenas suas reuniões e, se a fonte permitir, suas disponibilidades próprias em modo **somente leitura**; sem alterações, sem dados de contato de responsáveis.
- **Administração** acesse `/admin` com e-mail autorizado e código, visualize todas as PTSCs, filtre e gerencie qualquer reunião, incluindo mudanças, remarcações e cancelamentos independentemente do bloqueio das 08h aplicável aos responsáveis.
- O **Monday.com** seja a fonte única dos registros de alunos, professores, horários e PTSCs. **Não criar banco de dados próprio de negócio**, nem Google Sheets paralelo; não simular gravações persistentes fora do Monday em modo de produção.
- Reuniões online usem **Google Calendar/Meet** e notificações por **e-mail e WhatsApp** sejam preparadas para os provedores oficiais que serão fornecidos pela escola.
- Todas as telas sejam alternáveis entre **português e inglês**.

Fora de escopo: cadastro de contas, login por senha, outras áreas do Portal da Família, aplicativo nativo e módulos não pedidos.

## 2. STACK, ORGANIZAÇÃO E QUALIDADE

Adote **Next.js (App Router), TypeScript com checagem estrita, React e Tailwind CSS**. Use a fonte **DM Sans** (idealmente via `next/font/google`) e arquitetura modular, simples e mantível. Pode usar bibliotecas maduras para formulários, validação, ícones e componentes acessíveis, desde que justifique dependências e evite complexidade gratuita. Preferir `zod` para contratos/validações de entrada e testes unitários/integrados com Vitest ou alternativa equivalente; criar cenários end-to-end com Playwright quando viável.

Sugestão de separação (adapte ao projeto existente):

- `src/app/` — rotas `/`, `/admin`, autenticação, telas e handlers/Server Actions;
- `src/components/` — layout, formulários, calendário, slots, cards de PTSC, modais, feedback, filtros;
- `src/lib/domain/` — regras e casos de uso independentes de React;
- `src/lib/integrations/` — clientes/adapters Monday, Calendar/Meet, e-mail e WhatsApp;
- `src/lib/auth/` — código por e-mail, sessão, roles, rate limiting;
- `src/lib/i18n/` — dicionários e utilitários PT-BR/EN;
- `src/lib/demo/` — fixtures fictícias isoladas;
- `src/styles/` ou `src/app/globals.css` — tokens globais e componentes visuais;
- `docs/` — arquitetura, integração e decisões;
- `.env.example`, `README.md`, scripts de teste e validação.

Evite colocar regras de autorização, limites de horário e consistência somente no front-end. Toda operação sensível deve ser **revalidada no servidor**. Use identificadores estáveis do Monday em vez de nomes como chaves de identidade. Nunca expor segredos em variáveis `NEXT_PUBLIC_*`, HTML, client bundles ou logs.

## 3. IDENTIDADE VISUAL OBRIGATÓRIA

Adote o ecossistema Joyful Village, coerente com o brand kit e os tokens do CSS de referência. Estilo: acolhedor, moderno, leve, fluido, profissional e amigável a responsáveis; mobile-first; boa legibilidade; **sem visual genérico de dashboard corporativo**.

### Tokens principais

```css
:root {
  --jv-purple: #5F4090;
  --jv-purple-action: #6F3D98;
  --jv-purple-dark: #460869;
  --jv-yellow: #FCBB0B;
  --jv-terracotta: #D7503C;
  --jv-green: #3F9142;
  --jv-background: #FCF3EE;
  --jv-surface: #FDF8F6;
  --jv-green-light: #ECF7EA;
  --jv-yellow-light: #FFF0D8;
  --jv-lavender: #DBBFE6;
  --text: #30243C;
  --muted: #766B7D;
  --border: #E9DFE9;
  --font-primary: "DM Sans", sans-serif;
  --radius-card: 28px;
  --radius-section: 18px;
  --radius-button: 14px;
  --shadow-header: 0 4px 16px rgba(0, 0, 0, 0.08);
  --shadow-card: 0 12px 32px rgba(139, 94, 60, 0.10);
}
```

Use primariamente roxo para ações, amarelo para acentos, verde para sucesso, terracota para alertas/destaques com semântica apropriada, e superfícies claras. Referências de hierarquia: H1 32px/700, H2 20px/700, corpo 16px/400, botões 16px/600, legenda 13–14px; adapte proporcionalmente para mobile. Cards principais ~28px de raio, avisos ~18px, botões ~14px, ações 48–52px, cabeçalho compacto ~56–64px, conteúdo centrado com largura de referência até 1060px. São **pontos de partida, não uma cópia pixel-a-pixel**. Use sombras suaves e estados de hover, foco, erro, sucesso, loading, desabilitado e vazio consistentes.

**Layout da PTSC:** o cabeçalho do usuário deve ter apenas **logotipo Joyful Village, identificação/aba PTSC e alternador PT/EN**, sem sino, menu de outras áreas ou perfil. A captura no brand kit é inspiração de linguagem visual — NÃO um layout fixo. NÃO copie a sidebar e o painel financeiro do CSS fornecido. Se a logo oficial não estiver disponível como arquivo separado, use um placeholder textual discreto e claramente identificado para substituição; **não invente nem recorte uma logo do print**. Preserve a arte da logo oficial quando adicionada.

Priorize uso com uma mão no celular, botões confortáveis, estados de formulário, progressão clara de etapas, feedback imediato e zero rolagem horizontal nas telas do responsável. A interface administrativa pode usar tabelas responsivas com alternativa em cards no mobile. Respeite teclado, contraste, rótulos semânticos, `aria-*`, redução de movimento e estados de foco visíveis.

## 4. AUTENTICAÇÃO E ACESSO

### Responsável

1. Solicitar endereço de e-mail.
2. Enviar **código OTP de uso único** ao e-mail informado; prazo curto, limite de tentativas, limite de reenvio e mitigação contra enumeração/abuso. Nenhum login por senha.
3. Validar no servidor e estabelecer sessão limitada usando cookies seguros (`HttpOnly`, `Secure` em produção, `SameSite` apropriado), renovação/expiração e saída.
4. Consultar o board **PTSC** pelo e-mail validado e exibir reuniões associadas, agrupadas individualmente por aluno. Se houver irmãos, mostrar cada aluno separadamente e permitir agendar para outro aluno ainda sem reunião.
5. Se não houver PTSC para o e-mail, mostrar a opção **Agendar PTSC** e um estado vazio convidativo, sem expor dados de alunos alheios.

A identidade do responsável deve ser comprovada pelo e-mail verificado; **não permitir gerenciar reuniões de outro e-mail por parâmetros de URL, ID ou corpo da requisição**. Se o responsável editar o e-mail de contato na confirmação, uma mudança de titularidade/identidade precisa de nova verificação do e-mail para não permitir tomada indevida de reunião. Não presumir que apenas conhecer o nome de uma criança comprova vínculo: use a relação responsável–aluno do Monday quando esse dado existir; se não houver, registrar bloqueio/pendência para a escola e não revelar dados sensíveis sem autorização.

### Administração e professores — `/admin`

- Entrada com o mesmo OTP por e-mail, **exclusivamente** para e-mails das listas autorizadas da escola.
- Roles `guardian`, `teacher` e `admin` definidos e conferidos no servidor; checar também vínculo `teacherId` nas consultas.
- Admin vê todas as PTSCs, com filtros por professor, data, sessão, unidade, modalidade, status e busca pertinente, além de ações completas de gerenciamento.
- Professor vê somente suas PTSCs e informações estritamente necessárias — **sem telefone/e-mail de responsáveis**, sem botões de edição ou acesso à disponibilidade dos demais. Se exibir seus slots disponíveis como indicado no fluxograma, isso também será somente leitura.
- A administração pode agir a qualquer momento, inclusive depois das 08:00; registrar quem fez as alterações.
- Jamais confiar em ocultação visual de botões como controle de permissões. Proteger rotas e endpoints no servidor.

## 5. FONTE DE DADOS MONDAY.COM

Integração via API oficial do Monday (GraphQL) **somente do lado do servidor**, encapsulada em adapters tipados. Não inventar IDs, nomes reais de colunas, tokens ou vínculos que ainda não foram informados.

Entidades esperadas:

- **Alunos:** boards divididos por unidade **Park Way** e **IATE** e sessions **MWM, MWA, TTHM, TTHA**. Dados mínimos: ID estável, nome completo, session, unidade, professor associado e, quando houver, vínculo de e-mail do responsável.
- **Professores:** ID estável, nome, e-mail, telefone, relação com alunos, unidade/sessions quando cabível.
- **Disponibilidade:** board a ser criado, contendo professor, data, hora de início/fim ou duração, modalidade permitida (presencial/online), eventual unidade e status. Preparar **proposta de estrutura/colunas** para aprovação, sem simular que já existe.
- **PTSC:** board de reuniões organizado **por session**. Colunas obrigatórias nessa ordem lógica e de visualização: `STUDENT | PARENT | SESSION | DATE | TIME | FORMAT | PHONE NUMBER | EMAIL`. Documentar colunas auxiliares recomendadas (IDs estáveis de aluno/professor/slot, unidade, status, cancelamento/motivo, evento Google, identificação da operação, timestamps, usuário que alterou e status de envio), apenas como **proposta** a validar com a escola.

**Monday é o sistema de registro.** Não duplicar o estado oficial em banco próprio; não persistir dados reais nos mocks. Separar `MondayRepository`/`AvailabilityRepository`/`PtcsRepository` e a implementação demonstrativa. Ao trocar o adaptador para a API real, remover as fixtures do caminho de produção; não permitir fallback silencioso para dados fictícios se a API falhar.

O mesmo professor **não pode receber duas reuniões sobrepostas**, mesmo em modalidades ou sessions diferentes. Cada aluno pode ter no máximo uma reunião **ativa**. Use IDs estáveis para distinguir homônimos e alunos em unidades diferentes; o nome completo é critério de busca, não chave primária.

## 6. FLUXOS FUNCIONAIS (SEGUIR OS DIAGRAMAS)

### 6.1 Tela inicial

- Após OTP: consultar as PTSCs associadas ao e-mail e exibir uma seção/card separado por aluno, com aluno, session, professor, data, horário e modalidade.
- Cada reunião ativa apresenta ações **Remarcar**, **Alterar modalidade** e **Cancelar**, conforme permissões e limite das 08h.
- Se alguns irmãos têm reuniões e outros não, mostrar as reuniões e também **Agendar PTSC**; não assumir um agendamento por família.
- Empty state: **Agendar PTSC** como ação principal. Diferenciar carregando, erro, ausência de dados e dados indisponíveis.

### 6.2 Agendar PTSC

1. Solicitar **nome completo do aluno**.
2. Consultar boards de alunos, identificar **session (MWM, MWA, TTHM, TTHA)**, unidade (**Park Way/ IATE**) e professor correto. Resolver ambiguidades com segurança, sem expor dados de terceiros.
3. Verificar se já existe uma PTSC **ativa** para esse aluno; se existir, impedir duplicidade e oferecer o fluxo apropriado de cancelamento/remarcação.
4. Oferecer modalidade **Presencial** ou **Online**.
5. Consultar disponibilidade do professor no Monday e descontar horários já ocupados, incluindo conflitos entre sessions e modalidades.
6. Exibir calendário de datas e slots realmente livres, adequados à modalidade; **a session do aluno serve para localizá-lo e achar o professor, não limita o dia em que a PTSC pode ocorrer**.
7. Permitir seleção de data e horário, com feedback visível para slot selecionado/ocupado/indisponível.
8. Exibir revisão: **aluno, session, professor, data, horário e modalidade**.
9. Solicitar **nome completo do responsável, e-mail e telefone**, preferencialmente pré-preenchendo o e-mail já validado. A confirmação só é habilitada quando todos os campos exigidos estiverem válidos (incluindo e-mail/telefone).
10. Na confirmação, validar novamente no servidor todas as regras, identidade/vínculo, conflito e disponibilidade; registrar PTSC no Monday, ocupar o slot, preparar Calendar/Meet (se online) e notificações.
11. Exibir confirmação com dados reais da operação ou mensagem de falha/pendência, sem fingir êxito.

### 6.3 Cancelar PTSC

1. Exibir dados atuais da reunião.
2. Mostrar nome, e-mail e telefone do responsável já preenchidos para revisão, permitindo atualização autorizada.
3. Solicitar **motivo opcional**, se fornecido gravar no Monday.
4. Exibir diálogo de confirmação de cancelamento, sem ação destrutiva acidental.
5. Confirmar no servidor: atualizar status, **liberar o horário**, cancelar/atualizar evento Google relacionado quando aplicável, notificar responsável, professor **e administração**.
6. Conservar rastreabilidade no Monday (não excluir silenciosamente o histórico).

### 6.4 Alterar modalidade

1. Exibir dados da PTSC atual.
2. Permitir alternar **Presencial / Online**.
3. **Manter data e horário por padrão**; verificar se nova modalidade é permitida nesse horário, sem conflito. Caso contrário, informar e oferecer alternativas.
4. Perguntar se também deseja mudar dia/horário. **Se sim, seguir o fluxo de remarcação**, preservando a escolha da modalidade.
5. Se não, mostrar revisão, dados de contato pré-preenchidos, confirmação e atualização no Monday.
6. Online: gerar ou atualizar Calendar/Meet; mudança para presencial: ajustar/cancelar evento/link conforme desenho da integração, para não enviar um Meet inválido. Notificar os envolvidos.

### 6.5 Remarcar PTSC

1. Exibir reunião atual.
2. Consultar o board de disponibilidade e apresentar os horários livres, considerando modalidade e professor.
3. Permitir selecionar nova data/hora e revisar **aluno, session, professor, data, horário, modalidade**.
4. Pré-preencher nome, e-mail e telefone do responsável; validar a edição.
5. Confirmar e **mover a reserva de modo consistente**, liberando slot anterior e ocupando o novo sem janela de dupla reserva; atualizar registro e Calendar/Meet quando aplicável; enviar notificações.
6. Se a mudança falhar, não perder o horário anterior nem afirmar que a remarcação ocorreu. Implementar compensação ou estado explícito de recuperação para falhas parciais.

### 6.6 Finalização comum

Todas as quatro operações devem passar por um fluxo de finalização coerente:

- Criar/atualizar registros e histórico no **board PTSC do Monday**;
- Criar/atualizar/cancelar evento e link **Google Calendar/Meet** quando aplicável;
- Enviar **mensagens de confirmação/atualização** para responsável e professor (e também administração em cancelamentos) por canais autorizados;
- Informar no UI o que efetivamente deu certo e o que está pendente/falhou. **Não mostrar envio de WhatsApp/e-mail como realizado em ambiente demo.**

## 7. REGRAS DE PRAZO E HORÁRIO — CRÍTICAS

Todas as comparações usam fuso **`America/Sao_Paulo` (horário de Brasília)**, com funções reutilizáveis, relógio injetável/testável e verificações no servidor. Não comparar datas por strings formatadas nem por horário do navegador.

- **Responsável pode cancelar, remarcar ou alterar modalidade somente até as 08:00 do dia da reunião**, independentemente do turno. Após esse limite, os três recursos ficam bloqueados visualmente **e no servidor**. Mostrar mensagem bilíngue clara para contatar a administração.
- **Após 08:00, novos agendamentos para o próprio dia só podem usar slots a partir de 13:30**. A mesma restrição vale ao remarcar uma reunião de outro dia para o dia atual. Não restringir datas futuras por essa regra. Nunca permitir um slot já passado.
- **Admin não está sujeito ao bloqueio de gerenciamento das 08:00**, mas não deve criar reservas temporais inválidas sem decisão explícita de negócio.
- Tratar horários de fronteira com testes: 07:59, exatamente 08:00, 08:01, 13:29, 13:30; mudanças de data, datas passadas, fusos e transições de horário. Se a inclusividade exata de 08:00 for considerada ambígua, documentar a convenção adotada (o texto indica bloqueio **depois** de 08:00) sem omitir os testes.

## 8. CONSISTÊNCIA, CONCORRÊNCIA E IDEMPOTÊNCIA

É inaceitável que dois responsáveis confirmem o mesmo slot, ou que o mesmo aluno tenha duas PTSCs ativas, inclusive em requisições simultâneas. **Reconsultar Monday imediatamente antes do commit é necessário, mas sozinho NÃO torna a operação atômica.**

Proponha e implemente um mecanismo confiável e auditável para reservas (ex.: protocolo de locks distribuídos temporários e checagem final, ou alternativa de coordenação equivalente), sem introduzir banco persistente de negócio. Um mutex em memória só serve para demo/teste de um processo, não como garantia para deploy com múltiplas instâncias. Caso um provedor de lock temporário precise de aprovação, isole-o por `ReservationLockProvider`, forneça implementação demo e documentação da dependência de produção; **não alegue garantia transacional em produção enquanto não houver coordenação segura**.

- A chave de exclusão deve abranger **professor + intervalo de horário** e **aluno**; conflitos independem de modalidade, session ou campus.
- Idempotência nas operações mutáveis para evitar duplicação por clique duplo, timeout ou retry.
- Desabilitar botão durante requisições e tratar respostas 409/conflitos com convite a selecionar outro horário.
- Gravação, atualização de Calendar e notificações podem falhar em momentos diferentes: usar estados claros, compensação/reconciliação documentada e jamais enganar o usuário. Manter o Monday como registro oficial da situação da PTSC.
- Nas rotas, impedir acesso a ID de reunião não pertencente ao perfil autenticado.

## 9. GOOGLE CALENDAR E MEET

Preparar `CalendarService` com adapter real configurável e adapter demo. Ao confirmar **Online**, criar evento no calendário da escola com participantes/descrição e gerar URL válida de Google Meet; armazenar identificador do evento/link no Monday. Em remarcação, atualizar o evento existente; em cancelamento, cancelar; em troca para presencial, tratar adequadamente o evento/link. Evitar criar Meet duplicado em retries. Nunca fabricar URL de Meet em produção se não houver credencial/configuração. Lidar com timezone e diferenças de horário.

A conta Google e permissões necessárias **ainda dependem da escola**; documentar configuração, escopos mínimos e fluxo de autenticação/consentimento, sem presumir acesso imediato.

## 10. NOTIFICAÇÕES E IDIOMAS

Criar adapters `EmailService` e `WhatsAppService`. A escola ainda fornecerá os provedores, chaves e templates aprovados, portanto:

- Preparar interface de mensagens e catálogo de templates **substituíveis** para: agendamento, remarcação, alteração de modalidade, cancelamento, e respectivos fluxos online/presencial conforme necessário.
- **Responsáveis recebem sempre mensagens em português**; **professores sempre em inglês** — independentemente do idioma escolhido na interface. Cancelamentos incluem aviso administrativo.
- Usar nome, aluno, professor, data, horário, modalidade, local e link Google Meet apenas quando existentes e autorizados.
- WhatsApp real depende de WhatsApp Business API, consentimentos aplicáveis e **templates aprovados**. Não implementar automação pessoal por WhatsApp Web, scraping ou envios simulados como produção.
- Em modo demo, mostrar mensagens que **seriam enviadas** em um painel de desenvolvimento/testes, com identificação explícita `DEMO: não enviado`.
- Em caso de falha, não perder o formulário; separar estado da reunião e estado da notificação, disponibilizar diagnóstico e estratégia segura de reenvio; não enviar mensagens duplicadas em retries.

## 11. PADRONIZAÇÃO, VALIDAÇÃO E PRIVACIDADE

- **Nome completo obrigatório** de aluno e responsável; padronizar no servidor capitalização, inclusive conectores `da`, `de`, `do`, `dos`, `e` em minúsculas (premissa a confirmar). Não alterar nomes oficiais armazenados sem cuidado; distinguir forma de busca, exibição e origem.
- **Telefone brasileiro celular** com máscara `(xx) xxxxx-xxxx` no input, visualização consistente, normalização e validação real no servidor; documentar convenção E.164 para integração WhatsApp.
- Verificar formato de e-mail, campos obrigatórios, comprimentos, caracteres e rejeitar dados malformados; não confiar no front-end.
- Evitar exposição ou enumeração de informações de crianças e contatos. LGPD e minimização de dados; armazenar mínimo necessário e não usar PII real em fixtures, screenshots de testes ou logs.
- Proteger sessões, OTP, dados enviados, rotas internas e segredos; mitigar spam/rate limits, CSRF conforme modo de autenticação, ataques de enumeração, duplicidade e IDOR.
- Mensagens de erro simples em PT-BR/EN, com feedback de recuperação. Evitar stack traces ou credenciais em UI.

## 12. INTERNACIONALIZAÇÃO

Todas as telas, inclusive `/admin`, OTP, formulários, diálogos, erros, status, calendário, confirmações e empty states devem oferecer alternância **PT-BR ↔ EN**. Centralizar dicionários e componentes, com persistência leve da preferência (cookie/local storage apenas para preferência não sensível, nunca para segredos). Formatar data/hora conforme idioma, preservando o fuso de Brasília como verdade de negócio. A linguagem dos avisos enviados é fixa por perfil, não pela preferência do UI.

## 13. TELAS E COMPONENTES A ENTREGAR

Implementar, no mínimo:

1. Entrada por e-mail com OTP (responsáveis e /admin), estados de código inválido/expirado, reenvio e bloqueio.
2. Home do responsável, cards de reuniões por aluno e empty states.
3. Assistente de **Agendar PTSC** com seleção do aluno, modalidade, calendário, disponibilidade, revisão e dados do responsável.
4. **Remarcar** com comparação de horário atual/novo e confirmação segura.
5. **Alterar modalidade** com opção de manter horário e caminho para remarcação.
6. **Cancelar** com motivo opcional e confirmação explícita.
7. Sucesso, falhas, conflitos, indisponibilidade e acompanhamento de eventos/notificações.
8. `/admin` com autenticação e **dashboard administrativo** de reuniões, filtros úteis, detalhes e ações completas para admin.
9. `/admin` com **visão restrita de professor**, apenas as reuniões próprias e, se implementado, seus próprios slots em read-only.
10. Alternador PT/EN consistente, cabeçalho compacto, componentes de status, diálogo acessível, skeletons/loaders e estados vazios.

Não adicionar recursos de produto não especificados apenas para preencher a tela. Manter o fluxo agradável, com passos claros e sem formulários longos desnecessários.

## 14. MODO DEMONSTRAÇÃO — FUNCIONAL ENQUANTO FALTAM ACESSOS

Os requisitos dizem que a escola ainda fornecerá IDs/colunas/tokens Monday, board de disponibilidade, listas de e-mails autorizados, templates oficiais, conta Google e serviços de notificações. Não deixe a interface inerte por causa disso.

Implementar **`DEMO_MODE=true`** claramente identificado, com fixtures **fictícias** e um repositório em memória apenas para o ambiente de desenvolvimento; incluir exemplos de responsáveis com dois filhos, aluno sem reunião, dois professores, diferentes sessions/unidades, slots online e presencial e conflitos de agenda. O demo deve permitir exercitar as quatro operações, filtros e permissões sem APIs externas, usando estado simulado suficiente para testar o fluxo. Em demo, OTP e notificações devem aparecer somente num canal de desenvolvimento seguro e identificado, nunca como entregas reais.

Em `DEMO_MODE=false`, **não usar dados fictícios nem credenciais falsas**. Se faltar configuração, exibir página/erro administrativo de integração indisponível em vez de afirmar que o sistema está conectado. Nunca expor demo público em produção sem controle.

## 15. CONFIGURAÇÕES E PENDÊNCIAS — NÃO INVENTAR

Criar `.env.example` com placeholders (ajuste nomes à implementação), por exemplo:

```dotenv
DEMO_MODE=true
MONDAY_API_TOKEN=
MONDAY_PTSCS_BOARD_ID=
MONDAY_TEACHERS_BOARD_ID=
MONDAY_AVAILABILITY_BOARD_ID=
MONDAY_STUDENT_BOARDS_JSON=
AUTHORIZED_ADMIN_EMAILS=
AUTHORIZED_TEACHER_EMAILS=
EMAIL_PROVIDER=
EMAIL_API_KEY=
EMAIL_FROM=
WHATSAPP_PROVIDER=
WHATSAPP_API_TOKEN=
WHATSAPP_SENDER_ID=
GOOGLE_CALENDAR_ID=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
SESSION_SECRET=
RESERVATION_LOCK_PROVIDER=
```

Lista real de variáveis deve refletir o código; não armazenar dados sensíveis em commits. Criar `docs/monday-schema.md` com mapeamento **proposto**, IDs e colunas necessários, exemplos de payloads **fictícios**, relações de boards e checklist de configuração. Criar `docs/integration-checklist.md` para o que depende da escola.

**Pendências conhecidas nos anexos:** IDs/colunas/token Monday; criação do board de disponibilidade; e-mails autorizados; templates de notificações; conta/permissões Google; provedores WhatsApp Business e e-mail; **arquivo oficial da logo**. Registrar claramente. Não chamar essas integrações de concluídas se não estiverem testadas com credenciais reais.

## 16. TESTES E CRITÉRIOS DE ACEITE

Cobrir testes unitários, integração de adapters/mocks e, quando possível, end-to-end para:

- Responsável com zero, uma e várias PTSCs; irmãos e sessões diferentes; novo aluno sem PTSC.
- Aluno com PTSC ativa tentando duplicar agendamento.
- Slots ocupados por outra PTSC e conflitos entre sessões/modalidades; concorrência de duas reservas para mesmo professor/intervalo e operações idempotentes.
- Localização de aluno/professor nas quatro sessions e nas duas unidades; nomes homônimos.
- Reagendamento liberando slot anterior; falha parcial sem perda de horário; cancelamento e motivo opcional.
- Troca de modalidade mantendo data/hora; troca com alteração de horário levando ao fluxo de remarcação; criação/atualização/remoção de Meet sem links inventados.
- Limites **07:59, 08:00, 08:01, 13:29 e 13:30** em `America/Sao_Paulo`, além de datas futuras.
- Admin com privilégios completos; professor com somente leitura e sem PII; guardian sem acesso a reunião de outra família; backend bloqueando ações proibidas mesmo se chamado diretamente.
- OTP válido, inválido, expirado, reuso, muitas tentativas, reenvio e sessão expirada.
- Campos vazios, normalização de nomes, telefone brasileiro, mudança de e-mail e verificação.
- Idiomas PT/EN em todas as rotas; notificações PT para responsáveis e EN para teachers, independentemente do UI.
- Falhas de Monday, Calendar, e-mail e WhatsApp; mensagens claras, dados preservados e ausência de sucesso falso.
- Responsividade e acessibilidade básica em mobile e desktop.

Executar e corrigir o máximo possível de `typecheck`, `lint`, testes e `build`. Nunca dizer que passaram se não foram executados com sucesso.

## 17. ENTREGÁVEIS E FORMA DE TRABALHO

1. Primeiro, **inspecione os arquivos atuais e as seis referências**, depois apresente um resumo curto de arquitetura e principais decisões. **Não pare no planejamento: IMPLEMENTE** o projeto na mesma execução.
2. Priorize um **MVP vertical completo**: OTP demo → home do responsável → agendamento/remarcação/alteração/cancelamento → repositório simulado → painel administrativo/professor, sempre com regras reais isoladas e testáveis.
3. Em seguida, implemente os adapters e contratos de integração, testes, i18n, design refinado, acessibilidade e documentação. Não deixar botões ou filtros decorativos sem comportamento.
4. Criar `README.md` com instalação, execução local, teste, demo, configuração de integrações e publicação; `docs/architecture.md`; `docs/decisions.md`; `docs/monday-schema.md`; `docs/integration-checklist.md` e, se preciso, `docs/test-plan.md`.
5. Finalizar com relatório curto e verificável: arquivos criados/alterados, como rodar localmente, rotas disponíveis, funcionalidades operacionais em demo, comandos/testes executados, integrações **não configuradas**, decisões pendentes e próximos passos.

### REGRAS FINAIS

- **Não simplifique** o fluxo a um formulário de agendamento isolado.
- **Não** crie dados reais fictícios, permissões abertas, integração simulada disfarçada de real, login com senha, banco próprio de reuniões ou logotipo inventado.
- **Não** remova o requisito bilíngue ou as regras de 08:00/13:30.
- **Não** limite o agendamento ao dia normalmente associado à session do aluno.
- **Não** permita dupla reserva, dupla PTSC ativa, alterações por responsáveis após o prazo nem professores editando reuniões.
- Faça escolhas sensatas quando faltar detalhe, anote-as em `docs/decisions.md` e continue o desenvolvimento. Solicite à escola somente os dados externos essenciais para ativar produção; **não interrompa a implementação por essas pendências**.
- Trate os materiais anexados como autoridade do produto e implemente um resultado utilizável, bonito e tecnicamente honesto.

**Comece agora examinando o repositório e os seis arquivos em `docs/references/`.**
