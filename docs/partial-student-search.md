# Pesquisa parcial de alunos — decisão aprovada de 26/11/2026

A administração da Joyful Village aprovou substituir a localização exclusiva por nome completo pela pesquisa parcial. O solicitante publicou a revisão em 26/11/2026 e confirmou seu funcionamento. O Redeploy posterior, autorizado para ampliar os administradores, preservou o código publicado e repetiu os 322 testes/27 arquivos no build remoto. Production atual: `dpl_JCJqh5m53Zy948XVZzwzTw68zc1Z`. A inclusão do IATE foi publicada e suas regras estão em [iate-scheduling.md](iate-scheduling.md).

## Uso e critérios de aceitação

- Digitar no mínimo **três caracteres**, contando espaços antes de trim e normalização. `Pe` não consulta; `Ped` consulta; `a b` possui três caracteres e corresponde, por exemplo, ao trecho de `Ana Bela`. Entrada vazia, somente espaços ou caracteres de controle/invisíveis não é aceita. Não há mínimo adicional de letras.
- A pesquisa usa a sequência em qualquer parte do nome, sem distinguir maiúsculas/minúsculas ou acentos: primeiro nome, sobrenome e trecho intermediário. Espaços repetidos são normalizados para a correspondência, depois da contagem.
- Após aproximadamente 300 ms sem digitação, a caixa informa carregamento e apresenta resultados ou ausência de correspondência. Mostra nome completo, unidade elegível, session e main teacher. Exibe até vinte resultados; acrescentar partes do nome para refinar, sem total geral ou paginação.
- O responsável escolhe explicitamente, mesmo com um resultado. Pode alterar o termo ou o aluno. Teclado: Tab alcança os resultados; setas percorrem a lista, Enter confirma somente uma opção escolhida e Escape fecha sugestões. Interface PT-BR/EN, responsiva e com componentes da marca existente.
- Aplica-se ao agendamento e à solicitação de outro horário online. **Nome completo do responsável e demais validações cadastrais não foram flexibilizados.**

## Antes e depois

Antes, `POST /api/ptsc/students` validava `name` com `fullName`, carregava um snapshot completo do adaptador Monday e comparava igualdade de nomes normalizados. Isso consultava alunos, funcionários, disponibilidades e PTSCs em cada pesquisa. O formulário exigia ação manual; na solicitação online, um único resultado era selecionado automaticamente.

Agora, o mesmo endpoint aceita `{name: trecho}` e mantém o retorno array com DTO mínimo `{id,name,session,campus,teacherId,teacherName}`. `StudentSearch` é compartilhado entre os dois fluxos, usa debounce, cancela chamadas anteriores e confere a versão da requisição para ignorar respostas antigas. Não seleciona automaticamente e limpa resultados antigos após edição ou erro.

`MondayApiRepository.searchSnapshot()` reaproveita o cliente e o mesmo mapeamento de Main Teacher e exceções. Não recria boards, formulário ou integração. Consulta os seis boards de alunos para a busca, preservando os mapeamentos específicos de Main Teacher/Teacher e a unidade acadêmica.

```mermaid
flowchart TD
  A[Digitar parte do nome] --> B{Três caracteres e conteúdo válido?}
  B -- Não --> C[Aguardar edição, sem consulta]
  B -- Sim --> D[Aguardar pausa de 300 ms]
  D --> E[POST autenticado e controle de abuso]
  E --> F[Catálogo acadêmico até 30 s e PTSCs atuais]
  F --> G[Até vinte resultados com dados mínimos]
  G --> H[Selecionar explicitamente a identidade oficial]
  H -- Alterar pesquisa --> A
  H --> I[Consultar disponibilidade e revalidar seleção na fonte]
  I --> J[Fluxos existentes de hold, revisão e confirmação]
```

## Cache e privacidade

O catálogo acadêmico ocupa uma única entrada em memória por instância, válida por **trinta segundos após a leitura concluída**. Guarda IDs, nomes, session/campus, atribuição principal/exceção e nomes dos teachers; não guarda contatos de responsáveis, reuniões ou resultados por conta. Requisições concorrentes compartilham a atualização do catálogo. Expiração exige leitura nova; falha não devolve dados vencidos. Não há nova dependência, banco de negócio ou persistência no navegador; Monday permanece a fonte oficial. Instâncias diferentes podem ter caches distintos, todos limitados pelo mesmo TTL.

As PTSCs são lidas em **cada pesquisa**, fora do cache acadêmico, para excluir aluno com reunião ativa de outra conta. A lista não expõe e-mails, telefones, contatos, reuniões, auditoria ou payload técnico. Busca e seleção não transferem titularidade nem concedem autorização. Disponibilidade, hold e commit continuam consultando a fonte atual; uma troca recente de professor ou cadastro pode aparecer no catálogo em até trinta segundos e é revalidada antes de reservar/confirmar. Main teacher, WC Cathy, Park Way, prazos, conflitos, duplicidade e exclusão entre reservas continuam vigentes.

Além de sessão e mesma origem, o servidor aceita somente guardian/admin e aplica contadores atômicos compartilhados: **vinte tentativas por sessenta segundos por conta, sessenta por hora por conta e seiscentas por sessenta segundos no total**. A chave usa o e-mail verificado normalizado e HMAC antes do armazenamento; mudar sessão/instância não reinicia a quota. São janelas de contador com TTL, sem alterar a janela móvel do OTP. Tentativas inválidas também contam e não leem Monday. Indisponibilidade do coordenador bloqueia a busca. HTTP 429 usa `STUDENT_SEARCH_RATE_LIMIT` e `Retry-After` conservador; a caixa respeita a espera e não mostra regras de OTP.

O mínimo de três caracteres não é proteção suficiente contra enumeração. Sessão, quotas, limite de resultados, ausência de total/exportação e DTO mínimo reduzem abuso. A funcionalidade aprovada permite a uma conta autenticada localizar nomes e metadados acadêmicos mínimos; não comprova parentesco. Mais de vinte correspondências exigem refinar o termo ou atendimento administrativo.

## Verificação e desempenho

**322 testes em 27 arquivos**, TypeScript, lint e build aprovados. Foram adicionados 42 casos em `partial-search.test.ts`, `student-directory-cache.test.ts` e `student-search-route.test.ts`, preservando as demais regressões. **24 E2E** passaram: oito em Chromium desktop 1280×900, oito em Chromium móvel 320×740 e oito em WebKit tablet 768×1024, sem skips ou flaky. Cobrem as quatro operações, prioridade, perfis, solicitação/aprovação/recusa, busca por trecho, seleção, privacidade, debounce, respostas atrasadas, erros e espera. Inspeção visual de desktop/celular confirmou componentes e cores existentes, com zero overflow horizontal; não é teste em aparelhos físicos.

Comparação real de leitura no adaptador, sem mutation ou mensagem:

| Consulta | Queries Monday | Tempo observado |
| --- | ---: | ---: |
| Snapshot completo anterior | 9 | 2.388 ms |
| Primeira pesquisa parcial | 6 | 1.088 ms |
| Pesquisa com catálogo válido, três amostras | 1 por pesquisa | 496 / 495 / 471 ms |

A redução de queries com cache válido é de aproximadamente 89%. A latência é uma amostra sequencial pequena do adaptador, não uma medição de carga, p95 ou do HTTP completo com sessão/quotas/debounce. A igualdade de IDs/campus/main teachers foi conferida com o snapshot oficial; nomes e contatos não foram gravados no relatório.

Evidências: `.tmp/nov26/check.json`, `browser-report.json`, `monday-search-performance.json`, `native-verification.final.json`, `word-verification.json` e `source-sync.json`. As falhas da primeira rodada de navegador vieram de seletores que incluíam opções de data e do dropdown substituído; os testes foram adaptados e os três perfis repetidos em servidores novos. Não houve nova reserva real ou envio.

## Arquivos da implementação

- Pesquisa e proteção: `src/lib/domain/student-search-query.ts`, `student-search.ts`, `access.ts`, `model.ts` e `src/app/api/ptsc/[action]/route.ts`.
- Monday e cache: `src/lib/integrations/monday.ts` e `student-directory-cache.ts`.
- Interface: `src/components/student-search.tsx`, `wizard.tsx`, `online-requests.tsx`, `types.ts`, `src/lib/i18n/dictionaries.ts` e `src/app/globals.css`.
- Validação: três arquivos novos de testes unitários/contrato, `tests/guardian-policy.test.ts`, `e2e/partial-search.spec.ts`, os dois fluxos E2E existentes e `homologation/student-search.live.ts`.
- Documentação: cinco documentos controlados e suas fontes em `docs/deliverables/`, README, guias de arquitetura/integração/operação e registros de decisão/sincronização. RF-004, RF-010, RF-011, a delimitação de RF-033, casos de uso, critérios de aceite e visão foram alinhados à decisão aprovada, preservando os históricos.

Nenhuma publicação automática: a revisão está pronta para autorização de deploy em `ptsc.joyful.com.br`.
