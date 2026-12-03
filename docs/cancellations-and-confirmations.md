# Cancelamento e confirmação — 25/11/2026

Atualização de 26/11/2026: o IATE foi incluído conforme [decisão e publicação](iate-scheduling.md). A exceção WC Cathy permanece somente em Park Way; cancelamentos e confirmações mantêm os mesmos contratos. Os resultados datados de 25/11 abaixo são históricos.

Ao cancelar, o mesmo item do PTSC é movido para **Canceladas (histórico)**, fora dos quatro grupos de sessions ativas. O registro não é excluído nem arquivado: continua necessário para auditoria, idempotência, reconciliação e histórico. No board oficial, o grupo `topics`, antes vazio, foi renomeado para esse fim. Não havia itens oficiais durante a inspeção, portanto não houve migração de reservas existentes.

O schema admite `cancelledGroupId` opcional, diferente dos IDs das quatro sessions. Configurações anteriores continuam compatíveis. O adaptador grava o registro primeiro, consulta o grupo retornado e move somente quando necessário, conferindo ID/grupo. Checkpoints subsequentes não repetem o movimento. A leitura inclui o grupo de histórico. As duas mutations não são atômicas; falha ou resposta incompleta mantém a semântica de escrita incerta e as travas para recuperação auditada. Não apagar itens nem liberar locks para corrigir a apresentação.

Responsáveis veem somente a conclusão da ação, após a resposta da operação. A confirmação pode ser fechada enquanto a lista é recarregada. Estados técnicos de Calendar e notificações ficam na administração; processamento, auditoria e reconciliação continuam preservados. Solicitações de outro horário online mantêm explicitamente o estado em análise e não confirmam nem reservam uma reunião antes da aprovação.

Verificação: 280 testes em 24 arquivos, TypeScript, lint e build locais/remotos; doze E2E em Chromium 320×740 e WebKit 768×1024. Oito casos novos cobrem classificação e respostas incertas. Ensaio em board privado confirmou a mutation e a leitura do mesmo item no novo grupo; board sintético arquivado de forma recuperável, sem contatos, eventos ou mensagens. A inspeção Monday de leitura registrou 250 alunos, 36 identidades e 829 slots nas duas consultas. Os dois vínculos com a Letícia, feitos pelo solicitante, foram conferidos; não resta aluno Park Way sem main teacher. O único cadastro sem professor é IATE, inelegível.

Publicado em https://ptsc.joyful.com.br, deploy `dpl_GDc7SvFowHdWWT6PvYUhAA1HSmkk`, Node 22.x, 119 arquivos permitidos. Preservados gates de Production, credenciais, listas de acesso e WhatsApp pendente. Preview recebeu somente o Secret Monday, sem novo deploy; gravações continuam fechadas. Páginas/HTTPS, logo, layout 320/1280 e recusa de escrita anônima conferidos; domínio atribuído ao deploy e alias temporário removido. Não foi feita nova reserva real ou envio de mensagem nesta revisão.

Evidências: `.tmp/nov25/cancel-ui-check.json`, `cancel-ui-remote-build.log`, `cancel-ui-browser-report.json`, `cancelled-group-live-proof.json`, `cancelled-group-configuration.json`, `cancel-ui-public-verification.json` e `.tmp/monday-homologation/last-read.json`.

Para atualizar atribuições de acesso ou publicar alterações, consulte [Atualizar o sistema publicado](updating-production.md).
