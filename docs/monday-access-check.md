# Verificação inicial de acesso ao Monday — 17/11/2026

**Estado vigente em 19/11/2026:** configuração e preparação autorizadas e leitura real aprovada. Token/schema privados preenchidos, quatro grupos e 16 Long Text criados. Aplicação ainda em demo por dependências de implantação. Ver [monday-homologation.md](monday-homologation.md) e [mapa conferido](monday-live-map.json). O relato anterior abaixo é histórico e não representa mais o estado da implementação.

O solicitante forneceu os oito endereços abaixo e autorizou apenas a conferência de acesso, pedindo que a integração aguarde suas confirmações. A consulta autenticada à API retornou HTTP 200, versão `2026-10`, sem erros; todos os oito boards foram retornados como `active`.

| Referência informada | ID | Nome retornado pela API | Leitura de metadados |
| --- | --- | --- | --- |
| MWM | `8246754897` | MWM 36 | Confirmada |
| MWA | `8247126141` | MWA 72 | Confirmada |
| TTHM | `8247142470` | TTHM 40 | Confirmada |
| TTHA | `8247129996` | TTHA 63 | Confirmada |
| TTHM (Iate) | `8246189852` | TTHM (Iate) 10 | Confirmada |
| TTHA (Iate) | `8344577284` | TTHA (Iate) 27 | Confirmada |
| PTSC Availability | `18439558509` | PTSC Availability | Confirmada |
| PTSC | `18439565900` | PTSC | Confirmada |

Os números presentes nos nomes são apenas os rótulos retornados, não contagens de alunos verificadas. O link PTSC fornecido aponta à view `292017857`; a consulta verificou o board, sem examinar a view.

## Escopo confirmado

A consulta usou `me { id }` para autenticação e `boards(ids: ...) { id name state }` para os boards especificados. Não foram consultados itens, dados de alunos, colunas, grupos ou relações. Nenhuma mutation, mensagem ou alteração no Monday foi realizada.

O token foi usado somente em memória nesse teste, sem ser salvo em código, configuração ou documentação. Não reproduzir seu valor neste relatório. A credencial do teste não foi aplicada ao runtime do PTSC.

## O que ainda depende de confirmação

- Confirmar o mapeamento acadêmico/campus e as relações reais dos seis boards de alunos antes de aplicar configuração.
- Identificar o cadastro canônico de professores e seu mapeamento; não inferir o board de professores a partir do formulário de disponibilidade.
- Inspecionar e mapear IDs/tipos das colunas, grupos PTSC e relações somente dentro do próximo escopo autorizado.
- Confirmar a estrutura atual dos Dropdowns/formulário e os turnos Friday Morning/Friday Afternoon; este teste não verificou esses campos.
- Planejar campos auxiliares, capacidade e migração do registro PTSC no próprio Monday.
- Homologar leituras de dados, paginação, permissões de escrita e integridade da agenda em ambiente autorizado.
- Após as confirmações do solicitante, configurar o ambiente real e homologar as integrações. A aplicação permanece em demonstração; esta conferência não ativa produção.

O schema de exemplo mantém IDs fictícios. Nenhum ID real ou token foi aplicado a `.env.local`, `.env.example` ou `docs/monday-schema.example.json` por esta verificação. O registro acima é documental, sem implementação da conexão real.
