# Abas da equipe e solicitações compactas — 01/12/2026

Publicado em **https://ptsc.joyful.com.br**, deployment `dpl_9TG6w2PYjHT6VUsbYmpscTHsbucm`, READY. Anterior: `dpl_8qWC5f2xeGd7RhLArd9ZkB5Wfhfq`. Os 388 testes também passaram na configuração normal do build remoto. Páginas e bootstrap em 200, bootstrap anônimo com `demo=false` e endpoint administrativo em 401 sem sessão. Variáveis, bancos, DNS e os dois aliases anteriores foram preservados; apenas o alias temporário recriado pela promoção foi removido.

O painel administrativo organiza **Agendadas**, **Realizadas** e **Solicitações** no mesmo nível. A área de solicitações deixa de aparecer isolada no fim do painel administrativo. Professores mantêm somente as reuniões autorizadas e as abas Agendadas/Realizadas; a reorganização não lhes concede análise de pedidos. Responsáveis mantêm a área própria de solicitações e seus limites de acesso.

Os contadores das abas, o título da seção e o total dos resultados são derivados dos filtros atuais. O professor selecionado inclui reuniões conjuntas das quais participa, sem contar a mesma reunião duas vezes. Busca, unidade, session e modalidade também são respeitadas. O filtro de data considera o horário proposto em Solicitações e o horário da reunião nas outras abas. Status de agendamento/cancelamento continua restrito à aba Agendadas, preservando a consulta de canceladas existente. Trocar de aba conserva os demais filtros.

As solicitações usam o mesmo padrão das reuniões: uma linha compacta com aluno, professor, horário proposto, modalidade/local e estado da análise. O clique abre uma janela com motivo, contato permitido, horário e ações. Aprovação continua bloqueada até confirmar a disponibilidade de todos os professores envolvidos e o local. Aprovação/recusa preservam validações, revisão esperada, idempotência, histórico, agenda anterior e integrações existentes. Não foi criada nova rota ou permissão.

O estilo usa os componentes, cores e espaçamentos do sistema. As abas possuem teclado e estados selecionados; em telas estreitas, as três abas e contagens permanecem acessíveis, as linhas se reorganizam e as ações da janela ocupam a largura disponível. A lista não mostra formulários de análise expandidos por padrão.

## Validação

- 388 testes de domínio/integrações simuladas em 30 arquivos aprovados; TypeScript, lint sem erros (um aviso preexistente) e build aprovados.
- 24 E2E aprovados: oito cenários em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Cobrem agendamento administrativo sem OTP, passagem para Realizadas, contagens por professor/participação conjunta, filtros, teclado, tradução, solicitações compactas, janela de detalhes e preservação dos perfis.
- O fluxo completo demonstrativo de solicitação presencial e aprovação foi exercitado nos três perfis. Seu cenário de data fixa foi atualizado de 01/12 às 13h, já passado, para 03/12 às 13h. O agendamento sintético administrativo é encerrado ao fim do teste para manter o aluno livre nos demais cenários, sem alterar as regras do produto.
- Inspeção visual de desktop e celular realizada. Nenhum dado real, OTP, convite, e-mail ou notificação real foi usado/disparado nos ensaios.
- A matriz E2E legada completa não foi repetida; esta rodada refere-se aos oito cenários selecionados por perfil.
- Após a publicação, seis cenários no código servido pelo domínio passaram com todas as APIs simuladas, cobrindo abas, filtros, solicitações e perfis. Nenhum acesso autenticado ou operação real foi usado. A consulta de erros do novo deployment retornou zero registros no intervalo observado.

Evidências em `.tmp/request-tabs/`, `.tmp/recovery-2026-12-01/` e `test-results/responsive/`. O envio usa somente 144 arquivos permitidos; credenciais, documentos internos, caches e configuração de ferramentas locais ficam excluídos. A publicação segue a autorização permanente em AGENTS.md, sem alterar variáveis, bancos ou DNS.
