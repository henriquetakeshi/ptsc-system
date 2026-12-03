# Desenvolvimento em duas máquinas com GitHub

Migração autorizada em 03/12/2026 para a conta autenticada `henriquetakeshi`, informada pelo solicitante como sua conta pessoal. Destino privado: `henriquetakeshi/ptsc-system`. O Git acompanha o código e a documentação; credenciais, dados dos bancos, dependências, builds, relatórios privados e backups ficam fora do repositório.

## Preparação realizada

O repositório fica na pasta `ptsc-system`, sem incluir a pasta de restauração. O `git-original/.git` do backup não contém os objetos necessários para restaurar um histórico Git utilizável; foi preservado separado. O histórico novo começa no código restaurado, com a funcionalidade atualmente publicada e a preparação portátil, sem incorporar commits antigos não auditados.

`.gitignore` protege `.env*` exceto o exemplo, `.vercel`, `.tmp`, `node_modules`, `.next`, relatórios, logs, configurações de agentes, chaves e arquivos privados. Documentos locais revisados fazem parte do repositório privado; documentos canônicos do Drive continuam sujeitos à rotina de AGENTS.md. Arquivos Word e PDF permanecem binários. `.gitattributes` normaliza arquivos textuais para evitar alterações artificiais entre máquinas.

`main` é a branch de produção do projeto Vercel existente `joyful-village-ptsc-system`. O solicitante autorizou conectar o GitHub e publicar automaticamente quando `main` receber mudanças. `develop` é a branch compartilhada de trabalho. `vercel.json` desativa Git deployments em `**` e os permite em `main`; quando mais de uma regra coincide, uma regra true permite o deploy. Assim, `develop` e branches de tarefas não geram Preview automático. Um merge ou push direto em `main` dispara a Vercel; o comando remoto `npm run check` precisa aprovar tipos, lint, testes e build antes de a nova versão ir ao domínio. Até concluir esse processo, o domínio mantém a versão publicada. Não importar como outro projeto, copiar secrets de Production para Preview ou alterar DNS/bancos.

## Primeira configuração em outra máquina

1. Instalar Git, VS Code e Node.js 22.x. `.nvmrc` e `.node-version` registram 22.23.5. Com um gerenciador de versões, instalar/selecionar essa versão. Não instalar dependências com outra versão principal do Node.
2. Autenticar o GitHub no navegador pela CLI ou pelo gerenciador de credenciais do Git. Não colocar token na URL remota ou em arquivos do repositório. Cada máquina mantém sua própria autorização; o e-mail sozinho não autentica o Git.
3. Clonar e abrir a pasta do repositório:

```powershell
git clone https://github.com/henriquetakeshi/ptsc-system.git
cd ptsc-system
git switch develop
node --version
npm.cmd ci
code .
```

No macOS/Linux, usar `npm` em vez de `npm.cmd`. O primeiro clone deve ser feito em uma pasta nova, sem copiar `.git` sobre arquivos antigos. A cópia antiga permanece até conferir o clone.

4. Para desenvolver com dados fictícios, não é necessário restaurar segredos de produção:

```powershell
npm.cmd run dev
```

Abrir http://127.0.0.1:3000. As tarefas do VS Code também usam `scripts/local.mjs`, que reside no repositório. O iniciador limpa credenciais herdadas e variáveis presentes em todos os `.env*`, ativa demonstração, desativa gravações/transportes reais e usa um segredo de sessão aleatório só para o processo. O build local mantém a barreira que impede servir demo em NODE_ENV=production; o fluxo demonstrativo é `dev`, não `start`.

No computador emprestado, se `node` resolver para Node 26, o iniciador reconhece a instalação portátil Node 22 já restaurada ao lado do projeto e a usa. Esse fallback é opcional e não precisa existir na segunda máquina, que deve ter Node 22 ativo. Instalações de pacotes continuam exigindo selecionar Node 22 antes de `npm ci`.

5. Conferir o projeto antes de enviar mudanças:

```powershell
npm.cmd run check:local
```

Esse comando gera tipos Next.js, verifica TypeScript e lint, executa testes fictícios e o build. Logs ficam em `.tmp/local`, fora do Git. Testes locais usam um worker e tolerância de quinze segundos para a criptografia em máquinas lentas, sem mudar os limites de autenticação do produto. O `next-env.d.ts` é gerado localmente e ignorado; `typecheck` gera os tipos necessários inclusive em clone novo.

Testes de navegador opcionais:

```powershell
npm.cmd run browsers:local
npm.cmd run test:e2e:local -- --config=playwright.responsive.config.ts family-conflicts.spec.ts
```

Encerrar o servidor de desenvolvimento antes do build ou de testes que iniciam seu próprio servidor. Alguns cenários da campanha têm datas fixas e precisam de fixtures atualizadas ao passar a data; isso não autoriza mudar datas de produção nem executar a suíte demonstrativa contra o domínio real. Não testar notificações com contatos reais.

## Troca diária de computador

Antes de começar, com o diretório limpo:

```powershell
git switch develop
git pull --ff-only
```

Ao terminar, salvar, conferir o diff, fazer commit e push pelo controle de código-fonte do VS Code. Mudanças apenas salvas ou commitadas localmente não chegam à outra máquina. Esperar o push concluir antes de trocar de computador. Se `pull --ff-only` recusar por divergência, não usar force push nem apagar arquivos; comparar e resolver o histórico. Para tarefas simultâneas, criar branches `feature/nome-da-tarefa` e integrar por pull request.

Quando uma alteração estiver aprovada, executar os checks locais, enviar develop e abrir/integrar um pull request para `main`. O merge dispara o build/testes na Vercel. Se o check remoto falhar, a versão anterior permanece publicada; corrigir em develop e integrar novamente, sem promover um build com falha. Push direto em main também dispara deploy e deve ser evitado no trabalho diário. Manter `develop` atualizada com `main`. As branches são as mesmas no GitHub, com uma cópia local em cada computador; não é necessário manter uma branch por máquina. Não sincronizar a pasta de trabalho por OneDrive/Drive enquanto usa Git.

## Credenciais e Vercel

`.env.example` é referência de nomes de variáveis, não um conjunto de credenciais. O modo demonstrativo funciona sem `.env.local`. Configurações reais, quando necessárias para uma operação autorizada, devem ser restauradas por canal seguro ou gerenciador de senhas, em arquivos ignorados. GitHub não substitui backup dos bancos ou guarda segura das credenciais.

Para o fluxo normal, fazer commit/push em develop, revisar e integrar em main; a Vercel faz o deployment automaticamente. Somente para manutenção ou deploy por CLI na segunda máquina, autenticar a conta Vercel e vincular **o projeto já existente** `joyful-village-ptsc-system`, da equipe `henriques-projects-64b395d1`. Conferir o ID `prj_Hm1M80rvMcE617wV7UrfWyCgSrPf` antes de publicar. `.vercel/project.json` é local e não vai para o Git. Não executar `env pull` sobre um `.env.local` existente sem revisar o destino. O build remoto continua usando `npm run check`; a migração não exige mudar variáveis remotas.

O terminal deste workspace restaurado ainda pode abrir no diretório pai: comandos npm e Git devem ser executados dentro de `ptsc-system`. No clone novo, abrir diretamente a raiz do repositório no VS Code resolve essa diferença. Não há necessidade de copiar o workspace do computador emprestado.

## Resultado da migração

Repositório privado https://github.com/henriquetakeshi/ptsc-system criado e enviado nas branches main e develop. Código e integrações da aplicação publicados foram preservados; novos scripts portáteis de desenvolvimento limpam credenciais, usam Node 22 e mantêm dados demonstrativos. next-env.d.ts é gerado localmente, com typegen antes do tsc. O histórico começa no snapshot restaurado auditado; o git-original do backup não continha objetos utilizáveis e não foi importado. Arquivos privados/credenciais, builds, dependências e evidências não foram enviados.

Validação: 400 testes/32 arquivos, geração de tipos, TypeScript, lint sem erros (um aviso preexistente) e build aprovados. Primeira rodada local sofreu timeout de criptografia sob carga; somente o iniciador local passou a usar um worker/quinze segundos. Clone efetivo de develop validado sem .env.local/.vercel/builds: dependências instaladas pelo lockfile e cache offline, tipos gerados, página/bootstrap200 e demo=true. A primeira tentativa de compartilhar node_modules por junction foi recusada pelo compilador; a prova final usou instalação própria. Não houve dados, eventos, reservas ou notificações reais para teste. Conferência em outra máquina física ainda depende de clonar/configurar nesse computador.

Vercel preservada: mesmo projeto joyful-village-ptsc-system, Node22.x, deployment dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP, sem vínculo Git e com metadados de ambiente idênticos antes/depois. Nenhum deploy, DNS ou banco alterado. Integração automática Git/Vercel continua como etapa posterior; deployments permanecem pela CLI após validação. A autorização expressa de migração substitui a proibição histórica de GitHub.

## Autorização da integração automática — 03/12/2026

Esta etapa substitui a limitação histórica de deploy somente pela CLI. A integração usa o projeto, a equipe, a origem de produção, o cron e as variáveis existentes. O build remoto continua npm run check e Node 22.x. Preview não é uma sandbox com dados fictícios e permanece sem deploy automático. Para ensaiar, usar npm run dev local e dados demonstrativos. Nenhuma notificação ou operação real de negócio é necessária para conferir o pipeline. A Vercel registra commit, branch, testes e deployment; evidências da validação ficam em .tmp/vercel-git e no relatório de testes controlado.

## Validação da integração automática

Integração validada: PR #1 integrado na main, merge b08d29fad7de927ca8f676bae0f1a909175ecd82; a Vercel criou automaticamente dpl_E4TcMDMnzxt3ARCjXVAYd5nmTvoE, source=git/ref=main, READY em https://ptsc.joyful.com.br. Referência anterior dpl_8xCckuMHVoFFKq9N7KQNBbqzNiNP. Quatrocentos testes/32 arquivos, TypeScript, lint sem erros (um aviso preexistente) e build aprovados localmente e na Vercel. Somente main publica automaticamente; develop e demais branches não geram Preview automático. Push direto em main também publica e deve ser evitado no trabalho diário. O build remoto npm run check precisa passar antes de servir a nova revisão; uma falha mantém a versão anterior.

A conexão foi autorizada pelo solicitante; GitHub App liberado e vinculação concluída na tela Git do projeto existente após recusa genérica da CLI. Nenhum novo projeto, variável, banco ou DNS alterado. Node22.x, build/install/root, proteções, autoatribuição e metadados de ambiente preservados. Domínio customizado e aliases anteriores mantidos; aliases gerados pelo próprio Git deployment são artefatos da Vercel. Páginas e bootstrap em 200, acesso administrativo anônimo em 401, demo desativado e zero erros no intervalo observado. Auditoria das dependências de produção: zero vulnerabilidades; avisos npm completos de desenvolvimento ficam para manutenção separada. Sem dados, sessões, reservas, eventos ou notificações reais para teste. Servidor local permanece encerrado a pedido do usuário.

Evidências do merge: https://github.com/henriquetakeshi/ptsc-system/pull/1. Os registros de conclusão documental permanecem em develop para o próximo fluxo normal de merge; não provocam outro deployment de produção por esta conferência.
