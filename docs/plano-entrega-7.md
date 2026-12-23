# Entrega 7: jogar online

23/12/2026 · Decisões aprovadas pelo Pedro, com uma mudança: **primeiro tudo local, na mesma máquina, sem servidor**.

## Etapa 7.1: na mesma máquina

- Cada pessoa tem o próprio jogo: apelido e desenho escolhidos numa lista, clínica, caixa, cursos e dias separados. Até 20 jogadores.
- O jogo que já existia continua no mesmo lugar e só pergunta de quem é.
- **Jogar junto é revezando:** na sala de espera da clínica de uma pessoa, escolhe-se quem cuida do próximo pet. Quem ajuda ganha 30% do preço, no próprio jogo.
- Para exótico, ultrassom ou cirurgia, quem cuida precisa ter o diploma.
- Duas janelas do mesmo navegador podem ter jogadores diferentes ao mesmo tempo. Se for o mesmo jogador, vale a última janela aberta.
- O jogo fica no navegador: limpar os dados dele apaga tudo, e outro navegador ou aparelho não enxerga os jogos.
- Nada sai da máquina, então a área dos pais, as contas e a revisão do advogado ficam para quando houver servidor.

O restante deste documento descreve as etapas com servidor, a partir da 7.2.

## O que a criança e os pais ganham

- O jogo salvo aparece em qualquer aparelho: começa no PC e continua no tablet.
- A criança convida amigos conhecidos para trabalhar na clínica dela, de 1 a 20 jogadores.
- Os pais têm uma área própria: autorizam, veem os amigos, baixam os dados e apagam tudo.

**Continua valendo:** dá para jogar sem conta, com o jogo salvo no navegador, como hoje.

## Contas

- **Quem cria a conta é o responsável**, com e-mail e senha, e confirma pelo e-mail. A criança não informa nada.
- Dentro dela ficam os **perfis das crianças**: apelido escolhido numa lista (nada digitado), desenho e faixa de idade.
- O responsável entra uma vez no aparelho. Depois, a criança só toca no desenho dela.
- A área dos pais pede a senha de novo.
- Ao criar o perfil, o jogo que já existe no aparelho pode ser levado para a conta.

| Guardamos | Não guardamos |
| --- | --- |
| E-mail e senha (cifrada) do responsável | Nome, foto, escola ou data de nascimento da criança |
| Data e texto da autorização | Localização, contatos, voz |
| Apelido, desenho e faixa de idade | Perfil de comportamento, dados para propaganda |
| O jogo salvo e a lista de amigos autorizados | Documentos |

O nome da clínica é digitado pela criança e pode trazer dado pessoal. Ele fica no jogo salvo, mas os amigos veem só "Clínica de" e o apelido.

## Jogo salvo no servidor

- O navegador continua salvando na hora, e uma cópia vai para o servidor. Se a internet cair, o jogo segue e envia depois.
- Cada cópia tem um número de versão. Se dois aparelhos jogaram separados, o jogo mostra os dois ("Dia 12, R$ 3.400" e "Dia 14, R$ 2.900") e pergunta qual continuar. O outro fica guardado por 30 dias.
- O servidor faz cópia de segurança diária, e testamos a restauração antes de convidar alguém.

## Contratar amigos

1. A criança pede um código na clínica dela, e o amigo digita o código.
2. **Os dois responsáveis autorizam.** Não há busca de jogadores, lista pública nem encontro com desconhecidos.
3. O dono abre o dia "com a equipe", e os amigos entram na mesma sala de espera.
4. Cada um escolhe um cliente e cuida dele sozinho, na própria tela. O cliente escolhido some para os outros.
5. O pagamento entra no caixa da clínica, e o amigo recebe uma parte, que vai para o jogo dele.
6. No fim do dia, a equipe vê o resumo junta.

**Regras para funcionar bem**

- **Relógio:** hoje ele só anda no banho e na tosa. Com a equipe, cada jogador tem o próprio relógio das 8h às 16h, então quem lê devagar não atrasa ninguém nem é apressado.
- **Clientes:** a quantidade cresce com o tamanho da equipe.
- **Cursos:** só atende exótico, ultrassom ou cirurgia quem tem o diploma.
- **Caiu a conexão:** o cliente espera 2 minutos pelo jogador; depois volta à fila, sem perder estrela.
- **Sair da equipe:** qualquer um sai quando quiser. O texto é "terminou o trabalho", nunca "demitido".
- **Sem conversa:** nem texto, nem voz, nem frases prontas. Os amigos se veem pelo desenho e pelo que estão fazendo.

## Quem decide o dinheiro

O plano geral diz que o servidor decide dinheiro, estrelas e inventário. Fazer isso em tudo exigiria reescrever as Entregas 1 a 6. Proponho:

- **No dia com a equipe:** o servidor decide a fila, os pagamentos, as notas e a parte de cada um.
- **Jogando sozinho:** o navegador calcula, como hoje, e o servidor só recusa valores impossíveis. Não há ranking nem dinheiro real, então trapacear não prejudica ninguém.

Se um dia houver ranking ou compras, essa parte precisa mudar antes.

## Tecnologia

- **Nakama com PostgreSQL, em Docker**, como já decidido. Tem contas, jogo salvo com versão e partidas controladas pelo servidor. É gratuito e de código aberto.
- **O jogo continua no arquivo atual.** Mudar para Phaser agora juntaria duas grandes mudanças; fica para depois.
- As regras de dinheiro e nota viram um arquivo compartilhado entre jogo e servidor, para não haver duas contas diferentes.
- O chat do Nakama fica bloqueado no servidor, e o cadastro só aceita o caminho do responsável.
- O repositório é **público**: senhas e chaves do servidor ficam só no `.env`, nunca no Git.

**A provar primeiro**, porque a documentação consultada não informa: o tamanho máximo do jogo salvo, a memória necessária e 20 jogadores numa partida.

## Etapas

| Etapa | O que dá para testar | Pronta quando |
| --- | --- | --- |
| 7.1 Vários jogadores na mesma máquina | Cada um com o seu jogo, e um ajudando na clínica do outro | Duas pessoas jogam no mesmo computador sem misturar os jogos, com o dinheiro certo |
| 7.2 Contas, área dos pais e servidor | Um endereço com HTTPS, no tablet da Júlia | O jogo passa de um aparelho para outro sem perder nada; autorizar, baixar e apagar dados funcionam; a cópia de segurança foi restaurada num teste |
| 7.3 Dois amigos | Júlia e um amigo na mesma clínica | Um dia inteiro a dois, com o caixa certo e com um deles caindo no meio |
| 7.4 Até 20 | Jogadores simulados, depois a família | 20 ao mesmo tempo, sem cliente repetido nem dinheiro errado |

Cada etapa é mostrada ao Pedro antes da seguinte. A etiqueta `entrega-7` sai no fim da 7.4.

## Custos

| Item | Valor |
| --- | --- |
| Etapa 7.1 | R$ 0, roda no computador |
| Servidor em São Paulo com 2 GB, a partir da 7.2 | Encontrei de R$ 25 a R$ 118 por mês; Amazon Lightsail, US$ 12 |
| Endereço do site e envio de e-mails | A cotar na 7.2 |
| Advogado, antes de abrir ao público | A cotar |

Dois GB devem bastar para o teste fechado, mas isso será medido. O Nakama recomenda uma máquina maior para produção.

## Lei e segurança das crianças

Leitura dos textos oficiais, sem valor de parecer jurídico.

| Regra | O que fazemos |
| --- | --- |
| Conta de até 16 anos vinculada a um responsável (ECA Digital, art. 24) | A conta é do responsável |
| Autorização específica de um dos pais, com esforço razoável para confirmar (LGPD, art. 14, §§ 1º e 5º) | Texto próprio e confirmação por e-mail; o advogado diz se basta |
| Não exigir dados além do necessário para jogar (LGPD, art. 14, § 4º) | Coleta mínima e jogo sem conta |
| Proteção máxima por padrão (ECA Digital, art. 7º) | Online e amigos começam desligados |
| Supervisão e limite de tempo de uso (ECA Digital, arts. 17 e 18) | Área dos pais com amigos, dados e tempo de jogo |
| Interação em jogos limitada e com consentimento (ECA Digital, art. 21) | Sem conversa; só amigos autorizados pelos dois lados |
| Canal de denúncia (ECA Digital, art. 28) | Botão na área dos pais |
| Relatório e avaliação de impacto (ECA Digital, art. 16; Decreto 12.880, art. 47) | Rascunho na 7.2, revisado pelo advogado |

Não achei na lei nem no decreto uma dispensa para jogo pequeno. Parte das obrigações é ajustada ao porte, mas não as dos arts. 21 e 24. **Teste fechado também trata dados de crianças**, então as proteções entram já na 7.2, e o público só entra depois do advogado.

**Perguntas para o advogado:** a confirmação por e-mail basta? Mostrar o que o amigo está fazendo conta como interação? O que muda no teste fechado? Como fica a classificação indicativa?

## Fica de fora

Chat, frases prontas, ranking, compras, jogadores desconhecidos, Phaser e as carreiras (Entrega 10).

## Decisões do Pedro (aprovadas em 23/12/2026)

1. **Amigos:** cada um cuida de um pet diferente, ao mesmo tempo.
2. **Dinheiro:** o servidor decide só no dia com a equipe. Muda o plano geral.
3. **Conversa:** nenhuma, nem frases prontas.
4. **Quem testa:** só famílias conhecidas, até o advogado revisar.

## Fontes

- [Lei 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm), [Decreto 12.880/2026](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D12880.htm) e [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- Nakama: [projeto](https://github.com/heroiclabs/nakama), [contas](https://heroiclabs.com/docs/nakama/concepts/authentication/), [jogo salvo](https://heroiclabs.com/docs/nakama/concepts/storage/collections/) e [partidas](https://heroiclabs.com/docs/nakama/concepts/multiplayer/authoritative/)
- Servidores, preços vistos em 23/12/2026: [Meteor Cloud](https://meteorcloud.com.br/vps), [HostZone](https://hostzone.com.br/en/vps-brazil-sao-paulo/) e [Lightsail](https://www.ssdnodes.com/learn/lang/pt/amazon-vps-in-sao-paulo-what-lightsail-costs)
- Não lidos: art. 16 da Lei 14.852/2024 (citado no art. 21) e as normas da ANPD sobre idade
