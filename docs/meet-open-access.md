# Meet aberto por posse do link — publicado em 01/12/2026

Production: **dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe**, READY em https://ptsc.joyful.com.br. Referência anterior recuperável: dpl_Dq7omh3z411tGtrSE7QP2ErHtpch. Publicação e correção retroativa autorizadas expressamente pelo solicitante.

## Resultado e causa

O Calendar criava as salas como TRUSTED. Convidar as pessoas no evento não garantia a entrada usando outro e-mail, sem autorização. O token anterior tinha somente calendar.events; a leitura Meet falhava por escopo insuficiente. O solicitante habilitou Google Meet API e renovou a autorização com calendar.events e meetings.space.settings. O novo refresh token foi aplicado privadamente somente ao Secret Production. Preview e todas as demais variáveis, seis administradores, lista docente, senhas, gates e DNS foram preservados.

| Conferência retroativa final | Resultado |
| --- | ---: |
| PTSCs online ativas identificadas, Park Way e IATE | 18 |
| Salas já OPEN/ALL antes da intervenção | 0 |
| Salas corrigidas | 18 |
| Salas relidas e confirmadas OPEN/ALL | 18 |
| Falhas ou pendências de acesso nesse conjunto | 0 |
| Writes Monday de negócio / Calendar / notificações | 0 / 0 / 0 |

Verificação final em 01/12/2026 às 00:25:36 de Brasília. Os links, eventIds, datas, horários, participantes e privacidade foram preservados. Não se recriaram PTSCs/eventos nem se reenviaram mensagens de famílias. A primeira tentativa local de apply foi bloqueada pelo filtro de rede antes de qualquer alteração; a conferência seguinte usou o endpoint oficial derivado pelo SDK Neon, preservando a infraestrutura e as travas existentes.

## Implementação

- `src/lib/integrations/google-meet.ts`: GET do espaço pelo código, identidade canônica e URI exata; PATCH somente de `config.accessType=OPEN` e `config.entryPointAccess=ALL`, com máscara desses dois campos, seguido de nova leitura. Não cria salas nem altera moderação ou participantes.
- `src/lib/integrations/calendar.ts`: integra a confirmação Meet em todos os fluxos Calendar e mantém evento/link em falha específica. A manutenção `access` verifica o vínculo PTSC/Calendar, horários, URI e a preservação do evento, com Calendar somente leitura.
- `src/lib/domain/meet-maintenance.ts`, `src/lib/runtime.ts`, `src/app/api/ptsc/[action]/route.ts`: manutenção admin, dry run padrão, revisão esperada e mesmas travas de aluno/professores. Não grava registros de negócio.
- `src/lib/domain/model.ts`, `src/lib/integrations/monday-record.ts`, `src/lib/domain/scheduling.ts`: `meetAccess` opcional persistido, reconciliação do mesmo evento e suspensão das confirmações PTSC enquanto o acesso não estiver confirmado. Leitura v1/v2 preservada; não reimplantar leitor que descarte o campo.
- `src/lib/domain/access.ts`, `src/components/types.ts`: novo link não confirmado fica oculto para responsável/teacher; admin conserva diagnóstico. Não há lista pública de links ou ampliação de acesso aos painéis.
- `scripts/meet-access.mjs`, `package.json`, `.env.example`: operação autenticada e configuração sem segredos; removidos comando, script e exemplo exclusivos do Pluga.
- `tests/meet-access.test.ts`, `tests/adapters.test.ts`, `vitest.config.ts`: contratos Meet/manutenção e regressão; execução limitada a dois workers para evitar contenção de CPU sem enfraquecer autenticação.

Aplica-se a agendamento, remarcação, mudança para online, aprovação administrativa, reconciliação e múltiplos teachers. O fluxo nativo de convites do Google Calendar permanece e pode anteceder a conferência; esse convite não comprova acesso OPEN. A confirmação transacional PTSC por Resend e a apresentação do novo link aguardam a releitura bem-sucedida. Falha conserva a referência para recuperação e não é tratada como sucesso.

## Operação e recuperação

Simulação autenticada, sem mudanças:

```sh
npm run meet:access -- --url https://ptsc.joyful.com.br --email <admin>
```

Após conferir a simulação e a autorização correspondente:

```sh
npm run meet:access -- --url https://ptsc.joyful.com.br --email <admin> --apply --approval-reference <referencia>
```

A senha é solicitada de forma privada; não a coloque no comando nem em documentos. Existe opção de arquivo de sessão privado para operação controlada. O comando salva diário por registro em `.tmp/meet-access/`, confere revisão e executa varredura final para capturar agendamentos feitos durante a transição. Reprocessar usa leitura atual e não substitui links. Não remover locks persistentes por tentativa.

`MEET_SCOPE_REQUIRED`, `MEET_API_DISABLED` e `MEET_AUTH_REQUIRED` exigem conferir API/autorização; `MEET_IDENTITY_MISMATCH` impede alteração do registro; `MEET_ACCESS_UNCONFIRMED` ou resposta incerta exige releitura antes de nova tentativa. Nenhum desses estados autoriza recriar evento/link ou repetir mensagens.

## Testes e limites da comprovação

Check local e remoto: **383 testes em 30 arquivos, TypeScript, lint e build aprovados**. Vinte e dois casos novos verificam máscara mínima, releitura, identidade/URI, erros, escopos, resposta incerta, privacidade, codec, locks e controle de acesso. A suíte existente cobre Monday, Resend, solicitações, modalidades e co-teaching. Não houve nova rodada E2E de navegador nesta mudança sem alteração de layout; os nove E2E da publicação WC Cathy são históricos.

Foi criado **um evento fictício**, com os dois contatos próprios autorizados, e reutilizado após ajustar a precisão do fixture ao horário canônico retornado pelo Calendar. A rodada final registra zero novas criações porque reutiliza esse mesmo evento. Criação OPEN, dry run, reparo idempotente, releitura e remarcação no mesmo evento/link passaram; sem e-mail Resend ou WhatsApp nesse ensaio. Convites Google do evento fictício ficaram restritos aos contatos autorizados.

O solicitante confirmou **entrada direta sem o organizador** no link fictício e depois confirmou que os links já agendados permitem ingresso. Isso é prova prática adicional à API. Tipos de conta pessoal/profissional, entrada simultânea, desktop/mobile e acesso anônimo **não foram comprovados separadamente**; não declarar essa matriz completa como homologada. Entrada sem login também depende de edição/políticas Google e da organização do participante.

A API pública SpaceConfig não expõe `Host must join first` ou `Waiting room`. Se houver impedimento, conferir no Calendar → evento → opções da videochamada → controles do organizador: acesso Aberto; exigência de anfitrião e sala de espera desativadas, se disponíveis. Não inventar campos REST nem alterar políticas globais. OPEN permite entrada por posse do link; eventos e dados continuam privados e os recursos de moderação foram preservados.

## Pluga descartado

Decisão definitiva de 30/11/2026: não integrar PTSC com Pluga. Removidos `scripts/check-pluga.mjs`, `pluga:check` e `PLUGA_MCP_URL` do exemplo. Não havia variável Pluga no ambiente local atual ou no projeto Vercel nem dependência exclusiva instalada. Nenhuma automação institucional externa foi modificada. Histórico, templates, fila Monday, rastreabilidade e deduplicação permanecem; WhatsApp continua pendente, sem ativar provedor ou replay. A proposta de lembretes permanece cancelada.

## Evidências, documentos e continuidade

Evidências privadas/sanitizadas em `.tmp/nov30/meet-access/`: `authorization.json`, `check.json`, `contract.json`, `practical-entry.json`, `retro-dry-run.json`, `retro-applied.json`, `deployment-verification.json`, `native-verification.json`, `word-verification.json` e `source-correspondence.json`. Os artefatos privados contêm rastreabilidade por ID e nunca devem ser publicados como lista de links ou contatos.

Os cinco documentos Drive foram atualizados e relidos. Word preservado, 13/7 tabelas; nativos preservados, 10/11/8 tabelas, abas, estilos e IDs. Fontes em `docs/deliverables/` sincronizadas; paginação PDF não revalidada. O relatório RT-35 distingue configuração API de comprovação prática.

Novo backup: pasta **2026-12-01_00-37-00**, dentro de [Backup PTSC System](https://drive.google.com/drive/folders/1vN7xJYQzmnTQPbPI5S3EQnW8d7Ek7FJq). Dois arquivos criptografados, segredos separados e mesma chave de recuperação do backup emergencial anterior, mantida fora do Drive. `CONTINUITY.md` explica restauração. A pasta anterior foi preservada. Consulte o manifesto e VERIFICACAO.json da nova pasta para tamanhos, hashes e comprovação final.

## Referências oficiais

- [Configuração dos espaços de reunião](https://developers.google.com/workspace/meet/api/guides/meeting-spaces-configuration).
- [Space e configurações suportadas](https://developers.google.com/workspace/meet/api/reference/rest/v2/spaces).
- [PATCH de espaço e escopos](https://developers.google.com/workspace/meet/api/reference/rest/v2/spaces/patch).
- [Autenticação e autorização Meet](https://developers.google.com/workspace/meet/api/guides/authenticate-authorize).
- [Controles de entrada Google Meet](https://support.google.com/meet/answer/9302870).
