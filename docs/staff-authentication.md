# Autenticação da equipe — decisão de 18/11/2026

## Aplicar alterações em produção

As listas vigentes e os hashes fixos foram aplicados a Production na abertura de 25/11/2026. Para conceder/remover atribuições, altere a variável do ambiente Production na Vercel e faça Redeploy; depois saia e entre novamente com a senha do perfil resultante. `.env.local` altera somente o ambiente local. Mudança de dados no Monday não muda permissões. Guia completo: [atualizar o sistema publicado](updating-production.md). Nenhuma lista foi modificada na revisão de cancelamento; o exemplo de promoção informado pelo solicitante era hipotético. Os registros anteriores de lista apenas no Preview são históricos.

## Acesso por perfil

Responsáveis continuam em `/`, com OTP de seis dígitos: três tentativas por código, três envios por e-mail em janela móvel de uma hora, cinco minutos de intervalo e validade de cinco minutos. Verificação de novo contato também continua por OTP.

Administração e professores acessam `/admin` com **e-mail autorizado e senha fixa e compartilhada do respectivo perfil**, conforme solicitado. O servidor resolve o papel pelas listas `AUTHORIZED_ADMIN_EMAILS` e `AUTHORIZED_TEACHER_EMAILS`, nunca por um papel informado pelo navegador. Professor precisa corresponder a um teacherId canônico único. Senha de professor não concede administração e vice-versa. Os dois administradores reais definidos anteriormente permanecem na lista. A lista docente vigente em `AUTHORIZED_TEACHER_EMAILS`, com vírgulas, foi conferida em 24/11/2026: 31 e-mails únicos/31 professores canônicos. Geovana da Silva Vieira foi retirada por solicitação expressa; Geovana Silva Castro/JJ foi preservada. Configuração local e Secret Preview atualizados, novo Preview compilado; Production e demais valores preservados. A conferência de 32/32 em 19/11 é histórica. Não criar a variável incorreta `AUTHORIZES_TEACHER_EMAILS`. Login real e aplicação final em Production ainda exigem homologação. A relação com o cadastro canônico continua obrigatória para o acesso docente.

O login da equipe usa `POST /api/auth/staff-login`, corpo estrito `{email,password}` e resposta `{ok:true}` com cookie HttpOnly. `/api/auth/request` e `/api/auth/verify` não permitem login administrativo por OTP. Os endpoints de verificação de contato continuam exigindo sessão válida e aceitando OTP no seu escopo próprio.

O compartilhamento foi uma decisão do solicitante. Ele não comprova individualmente a posse da caixa de e-mail: quem conhece a senha de um perfil pode apresentar outro e-mail autorizado daquele perfil. A auditoria registra a identidade declarada e autorizada pela sessão, sem transformar isso em prova individual de autoria. Senhas individuais ou identidade institucional seriam necessárias para essa distinção; não foram adotadas nesta decisão.

## Armazenamento e configuração

As duas senhas informadas pelo solicitante foram aplicadas privadamente em `.env.local` somente como hashes, em:

```dotenv
STAFF_ADMIN_PASSWORD_HASH=
STAFF_TEACHER_PASSWORD_HASH=
```

Não colocar as senhas ou hashes reais em exemplos, código, logs, documentos públicos ou variáveis `NEXT_PUBLIC_*`. As linhas vazias acima são placeholders. O formato do hash é `scrypt:32768:8:3:<salt-hex>:<key-hex>`: salt aleatório de 16 bytes, chave de 64 bytes, comparação por `timingSafeEqual` e parâmetros limitados pelo servidor. O separador `:` evita expansão de `$` pelo dotenv.

As senhas são padrões fixos por perfil, sem expiração, troca ou redefinição pela aplicação. Os dois hashes já estão preenchidos localmente e devem ser preservados. Somente para a configuração inicial de um ambiente ainda sem credencial, em terminal privado:

```powershell
npm.cmd run staff:password -- --role admin
npm.cmd run staff:password -- --role teacher
```

O comando preenche somente uma credencial vazia, com entrada oculta, sem imprimir senha/hash. Se já houver valor, recusa a substituição antes de pedir senha; também revalida a ausência do valor durante a gravação exclusiva, para impedir duas inicializações concorrentes. Valores duplicados ou lock de inicialização existente bloqueiam a operação sem substituir credenciais. Não passar a senha como argumento de comando. O transporte do script e o runtime usam o mesmo módulo criptográfico; não há dependência nova. No ambiente implantado, aplicar os hashes no secret manager e reiniciar todas as instâncias. Não alternar para produção sem concluir as demais integrações e bloqueios.

Referências técnicas: [crypto.scrypt no Node.js](https://nodejs.org/docs/latest-v22.x/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback) e [parâmetros scrypt OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt).

## Limites e sessão

O login de senha permite até cinco tentativas por e-mail normalizado e 30 por origem em uma janela de 15 minutos, contadas atomicamente no armazenamento transitório. O limite considera solicitações, inclusive bem-sucedidas; é independente da quota OTP. Ao exceder, retorna `STAFF_LOGIN_RATE_LIMIT`, HTTP 429 e `Retry-After: 900`, uma espera conservadora. A origem depende da configuração de proxy confiável já documentada. E-mail desconhecido e senha incorreta recebem o mesmo HTTP 401 `STAFF_LOGIN_INVALID`, sem envio de mensagem; o endereço desconhecido também executa derivação de senha.

Sessões continuam opacas, de duas horas, com cookie HttpOnly, SameSite Strict e Secure em produção; renovação troca e revoga o token anterior. Cada consulta revalida a autorização e o professor canônico. A sessão da equipe guarda uma versão HMAC da credencial como verificação interna de consistência. Remoção de autorização, mudança do papel ou alteração da identidade canônica invalida a sessão anterior após aplicar a configuração e reiniciar as instâncias. As sessões administrativas antigas criadas por OTP também deixam de ser aceitas. Renovar a sessão troca seu token e não altera a senha fixa. Não existe fluxo de troca ou redefinição da senha do perfil.

## Autorizações e mudança futura de perfil

```dotenv
AUTHORIZED_TEACHER_EMAILS=teacher1@example.test,teacher2@example.test
AUTHORIZED_ADMIN_EMAILS=admin@example.test
```

São exemplos fictícios; preservar os administradores reais já configurados. Para promover um professor, acrescentar o e-mail a `AUTHORIZED_ADMIN_EMAILS`; ele pode permanecer na lista docente. Se constar nas duas, **admin prevalece** e o login exige a senha administrativa. O papel é único por sessão, sem escolha de perfil pela senha. Para voltar ao acesso docente, remover o e-mail da lista administrativa, mantê-lo na docente e usar a senha de teacher. Para retirar o acesso da equipe, remover das duas listas. A mudança de autorização não altera o vínculo acadêmico do professor no Monday.

Reiniciar todas as instâncias após editar `.env.local` ou a configuração de implantação. Sessões do papel anterior são rejeitadas na revalidação; realizar novo login com a senha do papel vigente. As listas reais não substituem as contas fictícias enquanto `DEMO_MODE=true`.

## Demonstração e homologação

O modo de demonstração continua restrito ao ambiente local, usando somente contas fictícias. A tela da equipe mostra as senhas fictícias e permite preencher a conta de exemplo. As credenciais reais configuradas não substituem essas contas nem são expostas no demo. Não há envio de e-mail no login da equipe. Famílias continuam vendo somente o código OTP fictício de desenvolvimento.

Testes verificam perfis separados, identidade canônica, falhas genéricas, limites, hashes/salts, renovação e expiração de sessão, bloqueio de substituição das credenciais e precedência de papéis, bloqueio do login OTP da equipe e manutenção da verificação de contato. A homologação com contas reais depende de Monday, Redis, origem HTTPS, configurações institucionais e implantação aprovados. A configuração local não ativa essas integrações.
