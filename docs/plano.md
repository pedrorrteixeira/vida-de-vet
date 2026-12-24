# Plano do jogo: Clínica Veterinária

Dec 19, 2026 · @Pedro Teixeira

## Visão geral

Um simulador 2D de clínica veterinária, online, para 1 a 20 jogadores. O objetivo é tornar o negócio rentável atendendo bem os animais e devolvendo-os felizes aos tutores.

O jogo tem três grandes blocos:

- **Abrir o negócio:** com um dinheiro inicial, o jogador escolhe um imóvel (alugar ou comprar), faz as adaptações exigidas pela prefeitura, cria a logomarca, escolhe os serviços e, se faltar dinheiro, pega empréstimo.
- **Atender e cuidar:** clientes chegam na recepção com seus animais, o jogador faz o orçamento e executa banho, tosa, vacina, check-up e hospedagem com as próprias mãos, em minigames.
- **Crescer:** avaliações de 1 a 5 estrelas, marketing em rede social, vídeos de divulgação, cursos para atender espécies exóticas, contratar amigos, e uma ONG com resgates de animais.

A Júlia é a consultora de conteúdo: ela define quais serviços fazem sentido, como cada um funciona e o que deixa o jogo realista e divertido.

## Como se joga: o ciclo do atendimento

O coração do jogo é o atendimento. Tudo o mais (abrir o negócio, marketing, equipe) existe para que mais clientes cheguem e o caixa feche no azul.

1. **Recepção:** chega um cliente gerado pelo computador, com animal de espécie, raça, cor, nome e nível de sujeira próprios. Exemplo: a tutora da Luna, uma Shih Tzu, quer banho, tosa, vacina, check-up e uma noite de hospedagem.
2. **Orçamento:** o jogador escolhe os serviços e dá o preço total (por exemplo, R$ 1.500). Preço alto demais faz o cliente recusar ou avaliar pior; preço baixo demais dá prejuízo.
3. **Execução, com as próprias mãos:**
   - Banho: molhar, esfregar cada área suja, enxaguar e secar.
   - Tosa: o jogador passa a máquina ou a tesoura com o mouse ou o dedo. Se cortar errado, fica errado, mas há um botão de desfazer para tentar de novo.
   - Vacina e check-up: minigames curtos no começo, mais detalhados depois.
4. **Custos:** cada serviço gasta shampoo, água, energia e tempo, que saem do caixa.
5. **Pagamento e avaliação:** o cliente paga e dá de 1 a 5 estrelas (com meia estrela), conforme qualidade, preço e tempo de espera. A nota aparece num site de avaliações dentro do jogo.
6. **Fim do dia:** resumo do caixa, contas a pagar (aluguel, salários, parcelas do empréstimo) e reputação da clínica.

## Plano em entregas pequenas

Cada entrega é jogável sozinha e pode ser avaliada antes da próxima. A ordem começa pelo que mais precisa ser divertido (o atendimento) e deixa o online para quando o jogo já estiver provado.

| # | Entrega | O que dá para jogar e avaliar | Tamanho |
| --- | --- | --- | --- |
| 1 | Um atendimento completo | Um cachorro sujo chega, recebe banho, paga e dá estrelas | Pequeno |
| 2 | Tosa e variedade de animais | Tosa com desfazer; cães e gatos de várias raças, cores, sujeiras e nomes | Médio |
| 3 | Um dia de trabalho | Fila de clientes, orçamento com preço livre, custo de shampoo e água, jornada de 8 horas e hora extra, caixa no fim do dia, salvar e continuar | Médio |
| 4 | Abrir o negócio | Escolher imóvel, tirar licenças com etapas e prazos de espera, criar logomarca, escolher serviços, pegar empréstimo | Grande |
| 5 | Reputação e marketing | Site de avaliações, rede social do jogo, campanhas e vídeos de divulgação | Médio |
| 6 | Cursos e exóticos | Cursos com prazo liberam exóticos (coelho, porquinho-da-índia, pato, cobra), ultrassom e cirurgia de pequenos | Médio |
| 7 | Online | Contas, jogo salvo no servidor, contratar amigos, de 1 a 20 jogadores | Grande |
| 8 | ONG e resgates | Van, resgate de gatos em árvores e buracos, denúncia de maus-tratos com chamada à polícia | Grande |
| 8.4 | Consultas | O pet chega com uma queixa: examinar, pedir exames, dar o diagnóstico e escolher os cuidados; 12 casos (`docs/plano-consultas.md`) | Médio |
| 9 | Loja, hotel e creche | Vender roupinhas, ração, casinhas e decoração; hospedagem, creche e adestramento | Médio |
| 10 | Carreiras | Começar como veterinário contratado, tosador, adestrador, recepcionista ou faxineira na clínica de outro jogador | Grande |
| 11 | Crise e recuperação | Sem dinheiro e sem crédito: falência e pagamento de credores, ou recuperação com vaquinha, empréstimo, nova atividade ou novo marketing | Médio |

## Entrega 1 em detalhe

A primeira entrega responde a uma pergunta só: dar banho num cachorro no jogo é gostoso? Ela roda no navegador, sem instalar nada, para a Júlia testar no PC ou no tablet.

**O que entra:**

- [ ] Tela da recepção com um cliente e seu cachorro (um vira-lata caramelo que rolou na lama)
- [ ] Pedido do cliente e escolha do preço pelo jogador
- [ ] Banho em etapas: molhar, esfregar as manchas de sujeira, enxaguar, secar
- [ ] Contador de shampoo e água gastos
- [ ] Pagamento e nota de 1 a 5 estrelas, explicando por que o cliente deu aquela nota
- [ ] Botão para chamar o próximo cliente (o mesmo cachorro com outra sujeira)

**O que fica de fora por enquanto:** tosa, outras raças, abrir o negócio, online e arte final. Os desenhos serão simples, só para testar a jogabilidade.

**Está pronta quando** a Júlia consegue fazer um atendimento do início ao fim sem ajuda e diz o que mudaria.

## Animais, raças e sujeiras

O computador sorteia cada cliente combinando espécie, raça, cor, nome e sujeira, então nunca chegam dois iguais. A lista de cães parte das raças mais comuns no Brasil. Não achei dados específicos de Belo Horizonte, então vale a Júlia ajustar com o que ela vê por aí.

**Cães**

| Raça | Porte | Pelo | Desafio no banho e tosa |
| --- | --- | --- | --- |
| Vira-lata (SRD) | Variado | Variado | Cada um é diferente; o caramelo é o mais famoso |
| Shih Tzu | Pequeno | Longo | Nós no pelo, tosa caprichada |
| Yorkshire | Pequeno | Longo e fino | Pelo embaraça fácil |
| Spitz Alemão | Pequeno | Muito volumoso | Secagem demorada |
| Lhasa Apso | Pequeno | Longo | Nós, tosa do rosto |
| Maltês | Pequeno | Longo e branco | Mancha fácil, aparece toda sujeira |
| Poodle | Pequeno a grande | Cacheado | Tosas com estilos diferentes |
| Pinscher | Pequeno | Curto | Agitado, foge do banho |
| Dachshund (salsicha) | Pequeno | Curto | Corpo comprido |
| Pug | Pequeno | Curto | Limpar as dobrinhas do rosto |
| Bulldog Francês | Pequeno | Curto | Dobrinhas, não gosta de calor |
| Golden Retriever | Grande | Longo | Muito pelo, banho demorado |
| Labrador | Grande | Curto e denso | Grande e brincalhão, molha tudo |
| Pit Bull | Médio | Curto | Forte, precisa de calma |

**Gatos:** vira-lata, Persa (pelo longo), Siamês, Maine Coon (gigante e peludo) e Sphynx (sem pelo, banho próprio). Gato não gosta de água: o minigame é mais delicado.

**Exóticos (exigem curso no jogo):** coelho, porquinho-da-índia, pato e cobra. Cada curso ensina os cuidados daquela espécie antes de liberar o atendimento.

**Sujeiras:** lama, terra, poeira, carrapicho, nós no pelo, tinta, cheiro forte e pulgas. Cada uma pede um shampoo ou uma ferramenta diferente.

**Nomes:** sorteados de uma lista de nomes populares. Entre os cães, Mel, Luna e Amora estão no topo.

Fontes: [ranking Petlove de raças no Brasil (Band)](https://www.band.com.br/noticias/vira-latas-lideram-ranking-de-pets-mais-populares-do-brasil-veja-top-10-202507071138) · [nomes mais comuns (Tribuna de Jundiaí)](https://tribunadejundiai.com.br/mais/mundo-pet/qual-e-o-pet-mais-comum-nos-lares-brasileiros/)

## Tecnologia e estrutura

O jogo é web: abre por um link no navegador do PC, do celular ou do tablet, sem instalar nada, e fica salvo no servidor. Por isso o desenvolvimento todo pode acontecer no WSL.

| Parte | Ferramenta | Por quê |
| --- | --- | --- |
| Jogo 2D no navegador | Phaser (TypeScript) | Feito para jogos web, leve no celular, toque nativo para a tosa com o dedo |
| Contas, jogo salvo, multiplayer | Nakama + banco de dados | Login, salvamento, salas e ranking prontos; roda em Docker no WSL e depois na nuvem |
| Imagens | API de geração de imagens (ex.: Nano Banana) | Retratos de clientes e animais, cenários, itens da loja, no estilo animação 3D |
| Animações | Personagens recortados em partes (cabeça, corpo, patas) | Movimentos suaves sem gerar cada quadro |
| Desenvolvimento | VS Code + WSL + Git | Um ambiente só, igual ao servidor |

A Godot, sugerida antes, exporta para web, mas é mais pesada no navegador do celular. Para um jogo que precisa abrir rápido em qualquer aparelho, uma ferramenta web pura é mais segura.

**Regras desde o início:**

- Dinheiro, estrelas e inventário são decididos pelo servidor quando o jogo ficar online, para ninguém trapacear.
- Dados do jogo (raças, preços, custos, prazos de licença) ficam em listas separadas do código, fáceis de equilibrar.
- Salvamento automático: nos protótipos, no próprio navegador; a partir da Entrega 7, no servidor.
- Imagens geradas por IA: conferir os termos de uso comercial da API escolhida e manter um estilo próprio, sem copiar personagens de outros jogos.

## Decisões

O jogo é para crianças a partir de 6 anos, roda no navegador (inclusive celular e tablet, sem instalar nada) e imita a vida real em preços, prazos e regras, de forma equilibrada.

| Tema | Decisão | O que muda no jogo |
| --- | --- | --- |
| Idade | A partir de 6 anos | Textos curtos, ícones grandes, contas simples de somar e subtrair |
| Papel do jogador | Por padrão, dono da clínica e veterinário experiente; pode escolher outra carreira (veterinário contratado, tosador, adestrador, recepcionista, faxineira) | Contratar e demitir funcionários; cada carreira tem suas tarefas |
| Cursos | Mesmo experiente, o veterinário faz cursos para novas áreas | Cursos liberam banho e clínica de exóticos, ultrassom de pequenos e cirurgia de pequenos |
| Preços | Valores do jogo, proporcionais aos reais | Salários, aluguel, insumos e rações seguem a proporção da vida real |
| Tosa | O tutor mostra a foto do corte que quer; o tosador ou o veterinário pode sugerir outro | A nota compara o resultado com o corte combinado |
| Visual | Estilo animação 3D, fofo e expressivo, como a caixa de jogo de referência | Imagens geradas por API, com estilo próprio (sem copiar personagens existentes) |
| Licenças | Detalhadas, com etapas e prazos de espera | Pedir alvará, aguardar dias, vistoria da vigilância sanitária, registrar veterinário responsável |
| Tempo | Jornada legal de 8 horas; atendimento fora disso vira hora extra | Controle de hora extra e escala de funcionários |
| Pausa | Salva a qualquer momento | Jogar 10 ou 20 minutos e continuar do mesmo ponto |
| Sem dinheiro | Como na vida real | Falência e recomeço, ou recuperação com vaquinha online, empréstimo, ajuda, nova atividade ou novo plano de marketing |
| Receita da clínica | Vende tudo: serviços, roupinhas, ração, casinhas, decoração | Áreas de loja, serviços, e adestramento, hotel e creche |
| Plataforma | Navegador, online, PC, celular e tablet | Tecnologia web em vez de jogo instalado |
| Fim de semana | O jogador escolhe: modo automático, ou jogar quando houver campanha ou evento (festa junina pet, Halloween pet) | Sábados e domingos podem ter movimento maior e atividades especiais |
| Duração | Dias úteis jogados, com 5 a 7 minutos por dia, ajustados nos testes | Meta de cerca de 2 horas por mês de jogo (22 dias × 5 min ≈ 1h50; × 7 min ≈ 2h35) |
| Cirurgia | Realista sem ser explícita: sem sangue escorrendo, mas com o interior em vermelho e a retirada da parte doente | Passos: preparar, anestesiar, operar, monitorar, recuperar |
| Narração e leitura | Narração em voz, que pode ser ligada e desligada, sem substituir a leitura | Palavra destacada enquanto é narrada; escrever o nome do pet na ficha; calcular o troco |
| Marcas | Todas genéricas, sem semelhança com marcas reais | Shampoos, rações e produtos com nomes inventados |

## Monetização (para o futuro)

Nada disso entra nas primeiras entregas. O jogo começa sem propagandas em vídeo e sem intervalos.

**Cuidado legal antes de tudo:** desde 17/03/2026 vale o ECA Digital (Lei 15.211/2025), que exige supervisão dos pais, proíbe publicidade direcionada por perfil a menores e restringe caixas de recompensa (loot boxes). A publicidade dirigida a crianças também já era considerada abusiva no Brasil. Como o público começa aos 6 anos, toda forma de monetização precisa passar por um advogado especializado antes de ser lançada.

| Ideia | Como funciona | Cuidado |
| --- | --- | --- |
| Patrocínio de marcas | Uma marca paga para aparecer no lugar de um produto genérico | É propaganda para crianças: alto risco legal. Preferir patrocínios institucionais (campanhas de adoção, vacinação, guarda responsável) |
| Vitrine de clínicas reais | Clínica real aparece no jogo e vende produtos com entrega em casa | Compra só na área dos pais, fora da parte jogável, com verificação de idade |
| Versão completa paga pelos pais | Começo grátis; pagamento único libera o jogo inteiro | Modelo mais simples e seguro para esse público |
| Licença para escolas | Escolas pagam para usar o jogo em aulas de leitura, matemática e cuidado com animais | Combina com o objetivo de estimular habilidades escolares |
| Itens visuais com preço fixo | Roupinhas e decorações compradas pelos pais | Sem sorteio de itens; preço sempre claro antes da compra |

Fontes: [Agência Gov, regras do ECA Digital](https://agenciagov.ebc.com.br/noticias/202608/eca-digital-conheca-as-regras-de-protecao-de-criancas-e-adolescentes-no-ambiente-online) · [Ministério da Justiça, nota sobre caixas de recompensa](https://www.gov.br/mj/pt-br/assuntos/noticias-1/mjsp-pede-a-anpd-que-monitore-jogos-eletronicos-com-caixas-de-recompensa-que-nao-implementaram-verificacao-de-idade/NotaTcnican55.pdf)

## Próximos passos

1. Revisar as Decisões e comentar aqui o que precisar mudar.
2. Construir a Entrega 1 como página jogável no navegador, já testável no celular.
3. A Júlia testa, anota o que gostou e o que mudaria, e ajustamos antes da Entrega 2.
