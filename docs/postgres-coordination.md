# Coordenação PostgreSQL e homologação integrada

## Publicação vigente — 25/11/2026

Production usa um segundo recurso Neon Free exclusivo; Preview preservado. Provas sintéticas de concorrência/crash/recuperação e manutenção passaram também nesse banco. Após essas verificações e autorização expressa de abertura com e-mail, ambos os gates foram habilitados somente em Production. A limpeza horária autenticada limita-se a transient expirado e preserva locks. Não houve failover forçado. Ver [registro da publicação](production-release-2026-11-25.md).

## Estado em 25/11/2026

Após o aceite dos termos pelo solicitante, foi criado o Neon PostgreSQL **Free**, conectado somente ao Preview da Vercel. O Monday continua sendo o repositório oficial de alunos, reuniões, histórico e notificações. O PostgreSQL guarda apenas estado transitório de segurança e coordenação: hashes de OTP, sessões, quotas, holds e travas de escrita. O Redis anterior foi preservado, sem aprovação como coordenador de produção.

Configuração: `COORDINATION_BACKEND=postgres`, `PTSC_COORD_DATABASE_URL` privada com TLS e conexão ao primário, `POSTGRES_COORDINATION_APPROVED=false` e `PRODUCTION_WRITES_ENABLED=false`. As variáveis Redis não são exigidas por esse backend. O demo local permanece ativo; Production não recebeu credenciais nem domínio. Não sobrescrever `.env.local` com um env pull contendo marcadores `[SENSITIVE]`.

## Inicialização e prova

```powershell
node scripts/initialize-postgres.mjs --run
node --conditions=react-server scripts/test-postgres.mjs --run
```

A inicialização aplica a versão `2026-11-24-v1` do schema `ptsc_coord`, com checksum. É idempotente para a mesma versão e rejeita divergência; mudanças futuras exigem migração própria. O runtime não cria tabelas automaticamente. A prova usa somente chaves sintéticas, sem importar Monday, Calendar, Resend ou senhas da equipe.

O ensaio de 25/11 passou: estado atômico/expiração, OTP consumido uma vez e três tentativas, quota/cooldown com relógio controlado, exclusão de dois processos, aquisição de recursos sem sucesso parcial, quarentena em escrita incerta e retenção após crash com recuperação por token exato. Três processos distintos participaram, dois concorrentes; limpeza restrita comprovada. Evidência: `.tmp/postgres-homologation/8be6528d-19ef-4727-ba4e-36ef3ffa9f04/report.json`. Não houve failover forçado do provedor, aprovação automática de produção ou limpeza de travas de negócio.

## Exclusão e recuperação

`write_locks.key` é único. Uma função PostgreSQL adquire todos os recursos em uma operação atômica, ordenados e com token aleatório. Uma colisão desfaz toda a aquisição. A linha não possui TTL: crash ou resultado incerto preserva a trava. O escritor libera somente os recursos do próprio token após terminar com resultado conhecido. Uma falha de consulta não permite prosseguir sem coordenação.

Recuperação operacional exige interromper e impedir a retomada do escritor anterior; conferir o registro oficial e histórico no Monday e os estados Calendar/mensagens; registrar a decisão de recuperação; remover somente as chaves auditadas, condicionadas ao token observado. O script de prova recupera exclusivamente suas próprias chaves sintéticas e não é um comando para desbloquear produção. Não restaurar um backup do coordenador e liberar gravações sem reconciliar as travas e os resultados externos.

OTP, sessão e hold possuem expiração lógica no banco. A manutenção deve remover somente linhas já expiradas de `ptsc_coord.transient`, em lotes limitados e com controle operacional; nunca usar essa limpeza em `write_locks`. Agendamento dessa manutenção, observabilidade, avaliação do plano e aceite operacional continuam pendentes para produção.

## E-mail e fila WhatsBoard

O envio Resend usa uma quota compartilhada entre instâncias antes da chamada. Rejeição explícita sem aceitação permite tentativa posterior; timeout, falha de servidor ou resposta sem recibo permanecem incertos e não são repetidos automaticamente. A deduplicação por operação/destinatário continua independente dessa quota.

`WHATSAPP_TRANSPORT=whatsboard_draft` prepara um item imutável por entrega no board **PTSC Notifications**, sem executar WhatsBoard. `DRAFT` e `SUPERSEDED` não representam envio. Um rascunho obsoleto só é retirado se continuar DRAFT, com identidade e hash conferidos e sem recibo. O texto e o destino originais são preservados. Um estado externo diferente ou resposta incerta exige revisão. Ver [configuração e catálogo](whatsboard-configuration.md).

## Persistência Monday corrigida

O ensaio real encontrou remoção de um espaço na borda de uma parte Long Text. A gravação agora usa envelope v2 com JSON comprimido em gzip e codificado em Base64, checksum do conteúdo original e partes de até 1.800 unidades. A leitura conserva suporte ao v1 íntegro e limita a descompressão a 1 MiB. Corrupção e excesso de capacidade bloqueiam a operação. Um único registro fictício cancelado foi recuperado após provar o checksum original e relido com sucesso; não se tenta adivinhar conteúdo de registros reais. Não reimplantar leitores que desconheçam v2, campos de participação, snapshots de template ou estado `superseded`.

Os destinatários autorizados e os dados dos boards privados de homologação ficam apenas nos artefatos privados. O relatório sanitizado do ciclo integrado é `.tmp/nov24/live-integration-report.json`; o recebimento dos e-mails nas duas contas foi confirmado pelo solicitante. Essa confirmação não homologa WhatsBoard, acesso válido da equipe, autorização OAuth duradoura ou aceite institucional.
