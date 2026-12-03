# Hospedagem, domínio e e-mail do PTSC

## Estado vigente — 24/11/2026

As decisões desta seção substituem os trechos históricos incompatíveis abaixo. Antecedência familiar de **duas horas**, incluindo o instante exato do limite; confira [two-hour-notice.md](two-hour-notice.md). A WC Cathy de MWA/Park Way usa Júlia Rachid e, exclusivamente em 04/12, Clara Ribeiro Oliveira no atendimento conjunto/dividido: [co-teaching.md](co-teaching.md). As demais turmas continuam com main teacher. Friday All Day e jornadas presenciais de sexta são recortados à grade, conforme confirmação do solicitante, sem abrir almoço ou extensão presencial.

Monday lido com quinze queries e zero mutations: 255 alunos, 36 identidades atuais, 794 slots em duas consultas e quatro alunos na exceção. Check local: **240 testes em vinte arquivos**, TypeScript, lint e build aprovados; quinze E2E aprovados em Chromium 1280×900, Chromium 320×740 e WebKit 768×1024. Ensaios não criaram PTSC, evento ou mensagem real.

Vercel Pro Trial, projeto, Preview protegido e Redis Free foram configurados em 23/11; o teste Redis com dois processos passou. Credenciais somente no Preview; nada enviado a Production. Consistência/failover/eviction e recuperação operacional continuam sem aprovação; ambas as flags de gravação permanecem false. Publicação final: **ptsc.joyful.com.br**, DNS na Hostinger, preservando o site e e-mails de joyful.com.br. Roteiro: [vercel-redis-homologation.md](vercel-redis-homologation.md).

Os templates T01–T17 fornecidos pela escola foram incorporados; T18/T19 cobrem mudanças de participação da WC Cathy. O MCP Monday foi autenticado e os dois boards consultados não têm automações. O catálogo inspecionado não expõe blocos WhatsBoard; foi criado somente um rascunho privado, sem etapas, publicação ou envio. A revisão automática rejeitou a tentativa de preparar receita pelo risco de ativação involuntária. A imagem posterior do solicitante confirmou Connected e PTSC em Additional boards; associação concluída. Não foi configurada importação ou sincronização de conversas. Configuração e recibos continuam pendentes: [whatsboard-configuration.md](whatsboard-configuration.md).

**Escolha vigente, 23/11/2026:** Vercel Pro em período de teste para a campanha até 04/12/2026, conforme decisão do solicitante. Continuidade posterior a decidir; ativação, conexão da conta e publicação ainda não confirmadas. O domínio permanece na Hostinger. O trial pode durar até 14 dias e pausar por limites; conferir vencimento e eventual cobrança na conta. Roteiro de ativação e configuração em [vercel-trial-setup.md](vercel-trial-setup.md). Avaliações anteriores abaixo são históricas.

Reavaliação em **23/11/2026**, após a pergunta sobre Vercel gratuita e antes da escolha do trial: o projeto não exige tecnicamente o Pro, mas os [termos da Vercel](https://vercel.com/legal/terms#hobby-plan) restringem o Hobby a uso pessoal ou não comercial. O uso institucional do PTSC orientou a escolha do Pro ou de outro provedor/plano que permita esse uso. Nenhuma assinatura é necessária para continuar os testes locais. O solicitante também confirmou não possuir Redis; serviço e topologia seguem em avaliação. `SESSION_SECRET` local foi inicializado privadamente; Redis e origem HTTPS continuam pendentes. Ver [preparação de infraestrutura](infrastructure-homologation.md).

Avaliação em 19/11/2026. O solicitante informou possuir **Hostinger Premium**. A hospedagem ainda não foi escolhida; não houve contratação, publicação ou alteração de DNS.

O PTSC executa Next.js com rotas de servidor, autenticação e integrações; não basta enviar arquivos HTML estáticos à hospedagem.

| Opção | Compatibilidade e implicação |
| --- | --- |
| Hostinger Premium atual | Não inclui o serviço gerenciado de Node.js exigido pelo PTSC. |
| Upgrade Hostinger Business/Cloud | Suporta Node.js/Next.js; conferir os limites do plano e recursos compartilhados. Redis continua externo nessa modalidade. |
| Vercel Pro e domínio atual | Recomendação técnica para o PTSC: implantação de Next.js e domínio externo. Mantém o domínio/DNS na Hostinger e aponta somente o subdomínio do sistema. |

A documentação da [Hostinger lista os planos com Node.js](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) e os [limites de execução](https://www.hostinger.com/support/hostinger-node-js-limits-for-web-and-cloud-plans/). O suporte gerenciado exige Business/Cloud; a modalidade não oferece um processo Redis adicional e limita requisições a 120 segundos. Vercel também tem [limites de duração de funções](https://vercel.com/docs/functions/configuring-functions/duration), que precisam ser conferidos no plano escolhido. A recomendação Vercel Pro considera o uso institucional; Hobby se destina a uso pessoal/não comercial conforme os [termos do provedor](https://vercel.com/legal/terms#hobby-plan).

Um endereço como `ptsc.joyful.com.br` é exemplo de subdomínio, não confirmação de configuração. A Vercel permite [domínio com DNS externo](https://vercel.com/docs/domains/set-up-custom-domain): cadastrar o subdomínio no projeto e inserir no DNS atual o CNAME específico indicado pelo painel. Conferir a autoridade DNS efetiva; registro na Hostinger não significa necessariamente que os nameservers estejam nela. Preservar o site principal e os registros de e-mail existentes.

O domínio/subdomínio do **remetente Resend** é outra configuração. Verificar o domínio e os registros exigidos pelo [Resend](https://resend.com/docs/dashboard/domains/introduction), independentemente do servidor que hospeda o site. Não substituir indiscriminadamente MX/SPF da empresa. `RESEND_API_KEY` e `EMAIL_FROM` locais precisam ser cadastrados privadamente no ambiente hospedado; não são publicados automaticamente.

**Lock retido** é uma trava de gravação que permanece preservada se a aplicação parar ou a resposta de uma mutation for incerta. Evita nova gravação concorrente enquanto não se sabe o que ocorreu. É diferente da seleção temporária de cinco minutos. Interrupções e limites de execução em qualquer plataforma podem exigir essa recuperação: conferir o resultado no Monday, impedir a retomada do processo anterior e liberar somente as chaves exatas por comparação do token. O roteiro completo está em [arquitetura](architecture.md). Redis, HTTPS, segredo de sessão, concorrência/recuperação e integrações completas continuam pendentes antes de produção.
