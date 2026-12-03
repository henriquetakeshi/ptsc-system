# Horários presenciais excepcionais — 27/11/2026

Autorização expressa: Ana Júlia Lopes, identidade canônica Monday `8437235413`, somente em **01/12/2026**, presencial em **Park Way**:

- **13:30–13:45**;
- **13:45–14:00**.

São duas PTSCs de quinze minutos. A dispensa do intervalo vale exclusivamente para dois alunos distintos agendados pelo mesmo e-mail verificado nos dois slots autorizados. Outros responsáveis continuam sujeitos aos cinco minutos de intervalo. Sobreposição, duplicidade por aluno e exceções de outras datas/modalidades continuam bloqueadas.

`availabilitySchedule.additionalInPersonSlots` configura teacherId, data, início/fim em minutos locais, campus e `consecutiveFamilyKey`. A autorização não amplia seleções recorrentes do formulário nem a oferta online. Ausências confirmadas continuam prevalecendo. O registro usa os mesmos IDs estáveis e a persistência de reuniões existente; a permissão é revalidada na fonte de slots. Holds guardam somente HMAC do e-mail para reconhecer a mesma família entre sessões; não alteram os cinco minutos de validade ou os locks de commit.

A configuração foi aplicada localmente e ao Secret `MONDAY_SCHEMA_JSON` de Production; Preview e demais variáveis foram preservados. Publicação inicial: `dpl_2YZjV7EEhL6KHvnbJdcNBeQpQnSq`. Check: 350 testes/29 arquivos, TypeScript, lint e build. Consulta real: onze queries Monday, zero mutations, identidade confirmada, dois slots adicionais, nenhum conflito e oferta regular idêntica. Nenhuma reserva real foi criada pela validação.

Evidências: `.tmp/nov27/emergency/`.

## Execução administrativa pontual

Em 27/11/2026, por autorização expressa do administrador e da escola, foram registrados dois agendamentos reais no par excepcional, dispensando somente o OTP do contato informado. Telefone vazio, sem valor fictício. Confirmações por e-mail ao responsável e à professora foram aceitas pelo Resend e os recibos ficaram nos registros oficiais. As identidades foram resolvidas por nome completo, main teacher canônico e unidade, sem selecionar homônimo por posição. Usados os mesmos locks e holds de Production, conflitos, prazos, codec e auditoria; nenhum vínculo foi escrito nos boards de alunos. A autorização individual não muda as validações dos próximos agendamentos e não comprova posse do e-mail por OTP. Dados pessoais, IDs de reuniões, autorização e recibos detalhados permanecem somente em `.tmp/nov27/admin-bookings/*.private.*`. Não repetir criações ou envios; conferir o resultado persistido antes de qualquer recuperação.
