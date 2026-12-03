# Atualizar o sistema publicado

## Autorização vigente — 01/12/2026

O solicitante autorizou a publicação desta revisão e das futuras alterações solicitadas após aprovação dos testes e verificações pertinentes, com documentação atualizada conforme AGENTS.md. Não pedir nova confirmação rotineira por deploy coberto por essa autorização. O fluxo permanece: validar localmente, preparar pacote permitido, construir uma revisão de Production sem trocar o domínio, conferir o build remoto e a aplicação, então promover no projeto existente. Não é publicação a cada arquivo salvo e não autoriza mudanças de credenciais, DNS, bancos ou operações reais fora do pedido.

Revisão atual `dpl_8qWC5f2xeGd7RhLArd9ZkB5Wfhfq`, READY em https://ptsc.joyful.com.br; anterior `dpl_Gu6V3LcsyqZo9zYBL2JPy3fEasFe`. Criação administrativa sem OTP de contato e Realizadas somente para administração/professores; 388 testes locais/remotos, 12 E2E focais e build aprovados. As referências históricas abaixo a nova autorização por publicação foram substituídas por esta orientação.

## Acesso administrativo atualizado — 27/11/2026

Em 27/11/2026, amadou.sow@joyful.com.br foi incluído como administrador por solicitação expressa, preservando os cinco anteriores. Lista local e Secret somente Production atualizados; lista docente, senhas, demais variáveis, Preview, gates e DNS preservados. Redeploy do código já publicado, sem upload da preparação Pluga. Production dpl_CFhW6dQ4MciYTBzxVK2epy7mZKed READY em https://ptsc.joyful.com.br, Node 22.x. Vinte e quatro testes focais de autenticação aprovados e papel admin conferido com a configuração local, sem consulta docente. Build remoto com 354 testes/29 arquivos, TypeScript, lint e build aprovado. Páginas inicial/admin/bootstrap 200, pesquisa anônima 401, domínio conferido e alias temporário removido. Sair e entrar novamente em /admin com a senha administrativa; nenhum login real em nome da pessoa ou envio de mensagem foi feito.

## Park Way e IATE publicados — 26/11/2026

Park Way e IATE publicados em https://ptsc.joyful.com.br, deploy `dpl_8Q8FeuHVwLEUNTWhQ1oxNEWGA12c`. As disponibilidades do IATE foram confirmadas e a publicação foi autorizada após validação. Check local/remoto: 344 testes/28 arquivos, TypeScript, lint e build; 27 E2E em três perfis. Os 38 alunos IATE estão vinculados a main teachers canônicos. Manhã IATE de 08:00–08:15 até 10:00–10:15; tarde de 14:00–14:15 até 16:00–16:15 nos professores/dias aprovados; Jordanna somente terça, ausente na quinta. Sexta presencial em Park Way para ambas as unidades, conforme seleção docente. Online segue a jornada do professor, sem restringir unidade do aluno. Demais credenciais, cinco administradores, lista docente, senhas, gates e DNS preservados. E-mail ativo e WhatsApp pendente. Ver [regras, fluxo e evidências do IATE](iate-scheduling.md). Ver [pesquisa parcial](partial-student-search.md).

Em 26/11/2026 foram acrescentados `ana.lopes@joyful.com.br`, `joao.alves@joyful.com.br` e `leticia.goto@joyful.com.br`, preservando os dois administradores existentes. A configuração está ativa em Production após Redeploy; sair e entrar novamente em `/admin` com a senha administrativa. A lista docente e o cadastro no Monday não foram alterados. Verificação em `.tmp/nov26/admin/verification.json`; nenhum login real desses endereços ou envio de mensagem foi executado pelo agente.

## Promover um professor a administrador

1. Na Vercel, abra a equipe **Henrique’s projects** e o projeto **joyful-village-ptsc-system**.
2. Acesse **Settings → Environment Variables** e edite `AUTHORIZED_ADMIN_EMAILS` no ambiente **Production**.
3. Acrescente o e-mail à lista completa, separando os endereços por vírgulas. Preserve os administradores existentes e salve. Se o valor estiver oculto por ser Secret, use sua lista completa e atualizada do arquivo local para substituir somente essa variável.
4. Em **Deployments**, abra o menu do deploy vigente de Production e escolha **Redeploy**. Aguarde o estado **Ready**.
5. A pessoa deve sair e entrar novamente em `/admin`, usando a senha administrativa já definida pela escola.

O e-mail pode permanecer também em `AUTHORIZED_TEACHER_EMAILS`: quando consta nas duas listas, admin prevalece. O vínculo acadêmico do professor no Monday não muda. Para retirar a administração e manter acesso docente, remova da lista administrativa e confira a correspondência canônica na lista docente; publique a configuração e entre novamente.

`AUTHORIZED_TEACHER_EMAILS` é o nome correto da variável docente. Uma lista deve conter somente endereços de e-mail, sem nomes ou senhas. Variáveis de acesso ficam no servidor, sem prefixo `NEXT_PUBLIC_`.

## Alterar configuração ou código

Alterar `.env.local` afeta apenas o ambiente local; reinicie o servidor local. Para mudar produção, altere a variável correspondente na Vercel e faça novo deploy. Mantenha as listas locais coerentes caso vá utilizá-las depois como fonte de configuração, sem sobrescrever as demais credenciais.

**Redeploy reutiliza o código já enviado.** Uma alteração nos arquivos locais exige enviar essa nova versão por um deploy da CLI ou por um repositório Git conectado. O fluxo atual é CLI: validar o código, preparar o pacote permitido sem arquivos privados, enviar uma revisão de Production sem trocar o domínio, conferir o resultado e promovê-la para `ptsc.joyful.com.br`. O agente pode executar esse fluxo durante as sessões; a versão atual não publica automaticamente ao salvar um arquivo.

Mudanças nos dados e disponibilidades do Monday aparecem na consulta seguinte; painel e seleção atualizam a cada minuto. Não exigem deploy. Mudar colunas, IDs ou mapeamentos do schema exige atualizar a configuração e publicar essa configuração.

Referências: [variáveis de ambiente da Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables) e [deploy pela CLI](https://vercel.com/docs/cli/deploy).
