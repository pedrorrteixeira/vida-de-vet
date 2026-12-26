# Vida de Vet

Jogo 2D de clínica veterinária e pet shop, online, jogado no navegador (PC, celular e tablet, sem instalar nada), para crianças a partir de 6 anos. Textos e falas em português do Brasil.

O plano completo, com todas as decisões e as entregas, está em `docs/plano.md`; o plano "Vida real" (etapas A a E, aprovado pelo Pedro em 26/12/2026 e já programado), com as fontes de veterinária e de direitos, está em `docs/plano-vida-real.md`. Leia antes de mudanças grandes.

## Estado atual

O protótipo fica em **uma pasta só, que evolui**: `prototipos/jogo/index.html` (um arquivo, HTML + CSS + JS puro, canvas 2D). Cada entrega concluída vira uma etiqueta (tag) no Git: `entrega-1`, `entrega-2`… Para ver uma versão antiga: `git checkout entrega-1`. Não crie pastas novas por entrega.

O que o protótipo tem hoje (até a etapa E do plano "Vida real"):
- Recepção, ficha (escrever o nome do pet), preço com faixa por porte e serviço, troco e avaliação de 1 a 5 estrelas.
- Banho em etapas: chuveiro, shampoo, escova, secador.
- Três vozes (narrador, tutora, tutor): toca os áudios de `assets/vozes/` quando existem; senão, usa a voz do aparelho (speechSynthesis).
- Cães, gatos e exóticos, cada um com raça e cor (lista `RACAS`: porte, pelo, orelha, focinho, rabo, cores), desenhadas com os sprites de `assets/sprites/` quando existem, ou por parâmetros.
- Retratos do Nano Banana na recepção para o vira-lata (`assets/caes/web/*.webp`; `RETRATOS` diz quais espelhar).
- Gatos: medidor de estresse no banho; água ou secador demais assustam e tiram estrela.
- Tosa para pelo longo, cacheado ou volumoso: foto do corte (`CORTES`), máquina (curto) e tesoura (médio, proporcional ao pelo da raça), Desfazer, Recomeçar, "Sugerir outro corte" (o tutor aceita 70% das vezes). "Igual à foto" vai de 0% (como chegou) a 100%.
- Abrir o negócio (tela `obra`): imóvel, nome e logomarca, serviços, reforma, licenças com prazo em dias úteis, vistoria (minijogo) e banco. Depois de inaugurar, a mesma tela vira o **escritório**.
  - Dados para equilibrar: `NEGOCIO`, `IMOVEIS`, `SERVICOS`, `REFORMAS`, `LICENCAS` (cada licença diz o que `pede` antes). Cada painel é uma função em `PAINEIS`; toda compra passa por `comprar()`.
  - `proximoPasso()` orienta a criança. Seguir só essa orientação precisa sempre chegar à inauguração, em qualquer imóvel e mesmo gastando com o que é opcional (o crédito do banco cobre).
  - Antes de abrir não há contas. Depois, aluguel e parcelas vencem na sexta (`vencimento()`, `contasSemana()`); faltou dinheiro, o caixa fica negativo e o jogo continua (a falência é da Entrega 11).
  - Só chegam gatos e pedidos de tosa se a clínica tiver esses serviços.
- Reputação e marketing, no escritório (painéis `avaliacoes`, `rede`, `campanhas`, `video`; estado em `jogo.mkt`; valores em `MARKETING` e `CAMPANHAS`).
  - `procura()` (0,7 a 1,5; 1 é o normal) junta as últimas notas, os seguidores e as campanhas no ar. Ela divide o intervalo de chegada e, por `fama()`, aumenta a faixa de preço: sem o preço, a campanha não compensaria para quem joga devagar.
  - Campanhas (plano e fontes em `docs/plano-marketing.md`): BuscaPet, Instapet e PetTube pedem serviço e público (`alvo`, `PUBLICOS`; rascunho em `mkt.anuncio`); errar o público só explica. No máximo `NO_AR` (2) pagas de cada vez, fora o vídeo. `impede(id)` diz por que ainda não dá; toda campanha entra no ar por `porNoAr()`.
  - De onde veio o cliente: `partes()` lista o que soma à procura, e `sortearOrigem()` usa os mesmos pesos. Fica na ficha (`origem`, `camp`, `indicou`). `contarOrigem()` conta uma vez, na entrada da sala; o dinheiro soma em `avaliar()`. Os resultados ficam em `mkt.result` e `mkt.veio`.
  - `sugestao()` escolhe a campanha conforme a necessidade; os textos são fixos, para ter voz (`sug-…`).
  - A rede é toda de mentira: nada é publicado e não há conversa com outras pessoas. Foto só com autorização da família; legenda com dado pessoal nunca é aceita, e o jogo explica por quê.
  - Fotos com `telaFoto(ficha, cena)`: passam por `emVez`, porque usam os mesmos rascunhos do banho.
- Cursos, no escritório (painéis `cursos` e `aula`; estado em `jogo.clinica.cursos`; dados em `CURSOS`): um por vez, com prazo em dias úteis, aula de 3 cuidados e prova de 3 perguntas. Quem erra ouve o cuidado de novo. O diploma traz um cliente certo no dia seguinte (`estreia`).
  - Exóticos (`RACAS` com `curso`; desenhos em `EXOTICOS`): cada um tem o cuidado certo em `TRATOS`. Ferramenta errada não limpa: explica e sobe o estresse. Coelho nunca vai ao chuveiro; pato não usa shampoo nem secador; cobra só água morna e paninho. Não simplifique para um banho igual ao dos cães. Aves usam o borrifador; hamster, areia; chinchila, pó, e nunca água. O gato sphynx não tem curso, mas tem trato próprio (`trato:'sphynx'`); use sempre `tratoDe(raca)`. Antes de incluir um bicho, confira a lista de domésticos do Ibama (Portaria 93/1998): jabuti e furão ficaram de fora por isso.
  - Ultrassom e cirurgia, em cães e gatos (`EXAMES`, tela `clin`, etapas em `ETAPAS`): o andamento fica em `ficha.clin`, e ao reabrir a etapa atual recomeça. Cirurgia sem sangue; enquanto dorme, o pet vira uma sombra azul, porque os sprites têm os olhos abertos.
- Consultas (serviço `consulta`, o consultório; tela `cons`; andamento em `ficha.cons`): a criança examina na ordem que quiser (`PARTES`), pede exames (`LABS`), dá o diagnóstico (`DIAG`) e escolhe dois cuidados. Ficha com `exame:'consulta'` e `caso`. Os 12 casos ficam em `CONSULTAS` (`aviso` troca a frase do fim, como na cistite), com fontes em `docs/plano-consultas.md`.
  - Diagnóstico só abre com todas as `pistas`, e o botão Dica aponta a próxima. Errar explica e tira no máximo 1 estrela; todo bicho melhora. Exame à toa só custa dinheiro.
  - Textos sem gênero ("Está mancando"), para usar um áudio só. Nunca pôr nome de remédio nem dose. Sinais novos: consultar fonte veterinária antes.
  - `lupa(c, caso, parte)` desenha o sinal; confira em pelo preto, branco e caramelo. Uma imagem com `tipo: "caso"` e `caso: "otite-orelhas"` no manifesto (WebP em `assets/casos/web/`) entra no lugar do desenho. Com `tom` (`claro`, `caramelo` ou `escuro`), vale a do pelo mais parecido (`tomPelo`); `foco: [x, y, zoom]` diz onde está o sinal na imagem e quanto aproximar.
  - As imagens da lupa mostram **animal de verdade, de perto**, sem sangue nem cara de dor (pedido do Pedro). Os 12 casos já têm imagem; os pedidos ficam em `REAIS`, em `tools/gerar_casos.py` (`--simular` mostra sem gastar).
- Um dia de trabalho, das 8h às 16h: sala de espera (o jogador escolhe quem atender), preço livre, hora extra ou remarcar para amanhã, fim do dia com o caixa.
  - Os valores para equilibrar ficam todos em `REGRAS` (horários, ritmo do relógio, paciência, hora extra, custos).
  - O relógio só anda no banho e na tosa (`passar(min)`). Ler, escrever e fazer conta gastam um tempo fixo: nunca apressar a criança na leitura.
  - Quem joga devagar recebe menos clientes, com mais paciência (`jogo.media` é a duração média dos atendimentos dela).
- Salvar e continuar do mesmo ponto: tudo fica no objeto `jogo` (localStorage, chave `vdv-jogo4` e uma por jogador). Se o formato mudar, troque a chave e converta o antigo em `lerJogo`, sem apagar o jogo da criança.
  - O cliente é guardado como **ficha** (só dados simples); `montar(ficha)` recria o pet. Pelo e sujeira saem de uma semente (`comSemente`): em `prepararCliente` e `prepararPelo`, sorteie com `rnd`, `pick` ou `sorte()`, nunca com `Math.random`, senão o pet muda ao reabrir.
  - Troque de tela com `irPara(fase)`, que também salva. O dinheiro entra uma vez só, em `avaliar()` e no botão de fechar o dia; as funções `abrir...()` só mostram, porque rodam de novo ao continuar.
- Vários jogadores na mesma máquina, sem servidor (`jogadores`, `eu`; lista em `vdv-jogadores`; plano em `docs/plano-entrega-7.md`). Cada um tem o seu jogo salvo: `chave(id)` dá a chave. O jogador `j1` é o dono do jogo que já existia e usa `vdv-jogo4`; os outros, `vdv-jogo4-<id>`.
  - Apelido e desenho vêm de listas: não peça nome digitado.
  - Jogar junto é revezando: na sala, `jogo.quem` diz quem cuida do próximo pet (null é a própria pessoa) e fica em `ficha.por`. Quem ajuda ganha `EQUIPE.parte` do preço, por um recado (`vdv-ganho-<id>-…`) que entra no caixa em `entrar()`. Nunca escreva no jogo salvo de outra pessoa.
  - Mesmo jogador em duas janelas: vale a última que abriu (`pegar`, `minha`); a outra para de salvar e volta ao início. Na tela inicial, `salvar()` não grava.
- ONG, no escritório (painel `ong`; estado em `jogo.ong`; valores em `ONG`): nome, registro com prazo e van. No fim do expediente pode vir um chamado (`fecharDiaOng`, `desenharFimOng`), no máximo um por dia, e a criança pode dizer "Hoje não".
  - **Sem lucro e sem prejuízo:** o cofre da ONG é separado do caixa da clínica, só recebe doações e só paga coisas da ONG (`ongRecebe`, `ongPaga`). A doação mínima (`ONG.base`) tem de cobrir o maior gasto do dia (`vagas*(racao + 2*cuidado) + resgate`), e para quando o cofre chega à reserva. Se mudar um valor, confira isso.
  - Chamados (`CHAMADOS`): gato na árvore, bichinho no buraco e maus-tratos (`descuido`). Tela `resg`, etapas em `ET_RESG`, andamento em `jogo.ong.resg`; ao reabrir, a etapa atual recomeça. Depressa demais assusta, mas nenhum bicho cai nem se machuca.
  - **Maus-tratos:** só descuido (sem água, sem sombra, corrente curta), sem violência nem culpado na tela; a criança olha da rua e chama um adulto, e é ele quem chama a polícia. Textos aprovados pelo Pedro em 23/12/2026: não mude sem ele aprovar de novo. `ONG.descuido` liga e desliga o chamado; para ver, `?pronta&ong&chamado=descuido`.
  - Só `darNome()` conta o resgate, uma vez.
  - **Abrigo:** banho, exame e `ONG.descanso` dias, nesta ordem (`cuidar`, `fimCuidado`). Usa as telas do banho e do ultrassom com `jogo.atual.abrigo`: o relógio não anda, não há preço nem nota, e quem paga é a ONG. Quem resgatou (`a.quem`) cuida do bicho até a adoção.
  - **Adoção** (painel `adocao`): `familiasPara(f)` sai da semente; só uma das três famílias tem as duas coisas de que o bicho precisa (`QUER`), e às outras falta uma. O desenho da casa (`cenaFamilia`) mostra o que o texto diz. Errar só explica; toda adoção termina bem, com foto em `ong.familias`.
- Loja e decoração, no escritório (painéis `loja` e `decora`; estado em `jogo.loja` e `jogo.decor`; valores em `LOJA`, `PRODUTOS` e `ENFEITES`).
  - Loja: monta a prateleira, compra para o depósito (`dep`), arruma nos 8 `lugares` e escolhe o preço. Só vende o que está na prateleira.
  - A compra é sorteada uma vez, em `avaliar()` (`querComprar`), e fica em `jogo.compra`. Na tela `venda`, a criança soma (se houver mais de um item) e dá o troco; o dinheiro entra só em `vender()`. A soma de vários itens não passa de `LOJA.teto`, para a conta ser simples.
  - Quem cuidou do pet também fica no caixa, mas a venda é toda da clínica. No fim do dia, o lucro desconta o custo do que foi vendido, não o do estoque.
  - Decoração: 4 lugares na parede e 4 no chão; cada enfeite na sala deixa a espera 3% mais calma (`calma()`). Só enfeites seguros para os bichos.
- Hotel (painel `hotel`; estado em `jogo.hotel`; valores em `HOTEL`): o hóspede é um cliente a mais no dia, com `exame:'hotel'` e as noites em `f.caso`. A ficha fica em `hospedes` até a família voltar; preço e faixa ficam nela, e o dinheiro entra só em `avaliar()`, na saída.
  - `noitesDe()` e `voltaEm()`: a volta cai sempre num dia de trabalho; na sexta são 3 noites, até segunda. `vagasHotel()` conta os pedidos já feitos, para nunca faltar quarto. Não dá para fechar a clínica antes de entregar quem vai embora.
  - Cuidado da noite, na tela do fim do dia (tela `hosp`, andamento em `jogo.hotel.cuida`): jantar, água, passeio (gato: peninha) e dormir, seguindo o `bilhete()`, que sai da semente. Quem recebeu o pet (`f.por`) cuida até o fim. Se a criança pular, a equipe da noite cuida: nenhum pet fica sem comida; só a nota cai.
- Creche (painel `creche`; estado em `jogo.creche`; valores em `CRECHE`, `JEITOS`, `PARES`): só cães, 4 a 6 por dia conforme o preço, com dois jeitos por dia. Errar o grupo só explica. O dinheiro entra uma vez, em `fecharDiaCreche()`; sem os grupos, não ganha nem perde.
- Adestramento (curso `adestra`; `exame:'adestra'`, só cães; tela `trein`, andamento em `ficha.trein`): senta, deita e dá a pata, primeiro guiando com o petisco, depois só com o gesto (`COMANDOS`, `ET_TREIN`). **Só recompensa, nunca bronca.** Demorar não tira nota; petisco fora de hora ou gesto errado tiram 0,25 cada, no máximo 1 estrela.
  - `petPose()` usa as imagens das poses (`spr.poses`; no manifesto, `tipo: "pose"`, com `escala` para a cabeça ficar do tamanho da do desenho em pé) quando a raça e a cor têm sentado, deitado e dando a pata; senão, estica o desenho de pé. A quarta, `dorme`, é opcional: com ela, o pet do hotel dorme de olhos fechados, sem a sombra azul. Todas as raças de cães têm as quatro; os gatos, só `deita` e `dorme`, para o hotel (`tools/gerar_sprites.py --poses --raca <raca>`; confira a barriga e a escala de cada imagem). `hosp` e `trein` usam a mesma tela (`vCuida`, rascunho `Y`).
- Vida real (plano e fontes em `docs/plano-vida-real.md`):
  - **Banho** (`BANHOS`, em `ficha.banho`): rápido, rotina, imundo, pulgas ou carrapatos; mudam sujeira, preço, demora e nota. A sujeira é só mancha, com contorno mais escuro e partes mais claras. Pulga pula e sai com shampoo e escova; carrapato só sai com a pinça. **Nunca os dois no mesmo pet** (pedido do Pedro).
  - **Pet vivo no banho** (`VIVO`, `ACOES`): sacode, espirra, cheira e se espreguiça. Só enfeita, não muda a nota.
  - **Prova** (`PROVA`): cada pergunta vale uma resposta; duas erradas reprovam, e a matrícula reabre em 2 dias úteis pela metade do preço. Curso novo precisa de `aula` e de `outras` (a segunda pergunta de cada cuidado).
  - **Clientes** (`JEITOS_CLIENTE`, em `ficha.jeito`): mudam paciência, preço aceito e nota (0 a 5, de meia em meia). O jeito tira no máximo meia estrela, o motivo sempre aparece, e o preço do meio da faixa é aceito por todos.
  - **Dinheiro:** toda mudança no caixa passa por `mov(categoria, valor)`; nunca escreva direto em `jogo.caixa`. O extrato fica no painel `dinheiro` (`jogo.extrato`, 20 dias). O curso `gestao` abre a `previsao()` e dá 10% no fornecedor (`noFornecedor()`).
  - **Aparelhos** (`EQUIPAMENTOS`, `FINANCIA`, `KIT`): gastam com o uso e quebram sem revisão. Os caros são alugados por semana ou comprados, à vista ou em parcelas. O banho nunca para, só fica mais lento: a clínica sempre pode ganhar dinheiro.
  - **Imprevistos** (`IMPREVISTOS`): um de cada vez, com custo proporcional ao lucro da semana e teto. Sempre dá para parcelar ou esperar.
  - **Equipe** (`FUNCIONARIOS`, `DIREITOS`, `CONVERSA`): três candidatos por vaga, salário na sexta, férias, e demissão com respeito e direitos pagos; esquecer um vira ajuste. **Justiça** (`JUSTICA`, `PROVAS`): quem decide é o registro, nunca a sorte. **Obras** em `AMPLIACOES`.
  - **Medicina** (cursos `parto`, `dentes` e `socorro`; `exame:'parto'`, `dentes`, `socorro`, `curativo` e `pontos`): usa a tela `clin`. Parto só em fêmeas, com 2 a 4 filhotes: carinha, secar, aquecer (29 a 32 °C) e mamar. **Nunca balançar o filhote.** `curativo` pede o consultório; `socorro` é urgente. Nenhum preço passa de R$ 990, senão a recepção e o troco quebram. Ficha com `gratis` é por conta da clínica.
  - Os recém-nascidos são imagens com `tipo: "filhote"` no manifesto (`FILHOTE`, `drawFilhote`).
  - **Briga na creche** (`CRECHE.briga`, `SINAL_BRIGA`, `SEPARAR`): no segundo grupo errado aparecem os sinais; no terceiro, a briga, no máximo uma por dia. Só poeira e latido, sem mordida na tela. O cão machucado vira uma ficha `gratis` de curativo ou de pontos.
  - Rede: a lista de imagens, a das vozes e as imagens são pedidas de novo quando falham (`pedirLista`, `carregarImg`, `TENTAR`). Sem isso, uma oscilação deixava a partida toda com os desenhos de reserva (teste `rede`).
  - Nos testes (`?teste`), os sorteios novos ficam desligados, a não ser com o parâmetro: `&vivo`, `&jeito=`, `&banho=`, `&imprevisto=`, `&justica=`.
- Com muitos serviços, no máximo `PEDIDOS` (65%) dos cães e gatos vêm por eles: sempre sobra banho e tosa.
- `?pronta` começa com a clínica já aberta; `&loja` dá a loja cheia, e todo tutor de cão ou gato olha os produtos; `&decora` dá os enfeites; `&hotel` dá o hotel, com um hóspede no primeiro dia; `&creche` dá a creche; `&cursos` dá todos os diplomas; `&ong` dá a ONG com a van; `&ong&abrigo` já traz dois bichos, um para cuidar e um pronto para a adoção; `&consulta` dá o consultório, e `&caso=otite` (ou outro de `CONSULTAS`) força o caso; `&chamado=arvore`, `buraco` ou `descuido` força o chamado; `&exame=ultra`, `cirurgia`, `hotel` ou `adestra` força o pedido (`adestra` pede também `&cursos`, para o curso); `?raca=Poodle` também, e força uma raça; `&cor=caramelo` força a cor; `&banho=rapido`, `rotina`, `imundo`, `pulgas` ou `carrapatos` força o banho; `&jeito=exigente` (ou outro) o cliente; `&imprevisto=cano` (ou outro) o problema; `&justica=semrazao` traz uma reclamação sem razão no dia seguinte a uma nota 4 ou 5; `&equipe` contrata a equipe; `&tudo` faz as obras; `&exame=` aceita também `parto`, `dentes`, `socorro` e `pontos` (com `&cursos`) e `curativo` (com `&consulta`); `?teste` expõe `window.__vdv` para testes automáticos.

- A Entrega 9 e o plano "Vida real" (A a E) estão programados. A próxima é a 10 (carreiras), ainda sem plano detalhado. Nenhuma tela mostra "Entrega" nem número de versão: só o nome do jogo (o teste `vivo` confere). A etapa 7.2 (contas, área dos pais e servidor) está adiada: só quando o Pedro pedir.
- Cada pet fica com uma pessoa só, do começo ao fim: não dividir o atendimento entre dois jogadores (decisão do Pedro).
- Produção futura: Phaser (TypeScript) no cliente + Nakama no servidor (Docker no WSL).

## Regras do projeto

- **Público de 6 anos:** frases curtas, contas simples, nada assustador. Cirurgia sem sangue explícito.
- **Marcas:** todos os produtos (shampoo, ração etc.) têm nomes inventados, sem semelhança com marcas reais. Exceção aprovada pelo Pedro em 26/12/2026: as redes das campanhas (Instapet, PetTube, BuscaPet, MapaPet, ZapPet) lembram as reais, só no nome; nunca copiar logo nem cores. Pesquisar os nomes no INPI antes de lançar.
- **Personagens e arte originais:** nunca copiar personagens, logos ou visuais de outros jogos ou marcas.
- **ECA Digital (Lei 15.211/2025):** sem caixas de recompensa, sem publicidade dirigida a crianças, compras só em área dos pais. Monetização está só documentada, não implementar sem pedido explícito.
- **Segredos:** chaves ficam só no `.env` (ignorado pelo Git). Nunca colocar chave em código que vai para o navegador. Nunca commitar `.env`.
- **Concordância de gênero** nas falas (tutora/tutor, pet macho/fêmea).

## Imagens (Nano Banana / Gemini)

- Configuração em `.env` (modelo em `.env.example`): `GEMINI_API_KEY`, `NANO_BANANA_MODEL`, `IMAGE_STYLE`.
- Modelo: `gemini-nano-banana-3`, o único Nano Banana que gera fundo transparente. Os scripts recusam os outros antes de chamar a API.
- As imagens são geradas **offline**, por scripts no computador (pasta `tools/`), e salvas em pastas fixas dentro de `assets/` (ex.: `assets/caes/`). O jogo só carrega os arquivos prontos. Não há variável para mudar a pasta.
- A chave fica só no `.env` do computador do Pedro. Na versão web do Claude Code, não gere imagens: ajuste o script e diga qual comando rodar.
- Toda imagem usa o `IMAGE_STYLE` como base, para manter uma identidade visual única (animação 3D, fofo, expressivo).
- Para personagens que precisam se repetir (o mesmo cachorro em poses diferentes), usar uma imagem de referência aprovada e pedir variações a partir dela.
- Formato final: PNG ou WebP com fundo transparente quando for sprite; manter um `assets/manifest.json` com o prompt e o modelo usados em cada imagem.

## Sprites de corpo inteiro (banho e tosa)

- `tools/gerar_sprites.py` gera os pets de lado, virados para a esquerda, em `assets/sprites/<raca>-<cor>-<nivel>-NN.png` (4:3, fundo transparente).
- Exóticos: nível `natural`, sem coleira, com a pose em `POSES`. Enquanto não houver imagem, o jogo usa os desenhos de `EXOTICOS`.
- Pelo curto: nível `natural`. Pelo longo, cacheado ou volumoso: `comprido` (base) e, a partir dela como referência, `medio` e `curto` na mesma pose.
- O vira-lata usa o retrato aprovado em `assets/caes/` como referência.
- `tools/otimizar_retratos.py` cria as versões leves em `assets/sprites/web/` (800 px de largura).
- No jogo (`spritesDe`, `drawSprite`, `prepararPeloSprite`): ao abrir, lê `assets/manifest.json` (entradas `tipo: "sprite"`, a mais recente de cada nível vence) e carrega `assets/sprites/web/<nome>.webp` (ou o PNG, se o WebP faltar). Só usa o sprite se a raça e a cor tiverem todos os níveis; senão, desenha com `drawAnimal`.
- Silhueta e sujeira vêm do alfa da versão curta (ou natural). Na tosa, cada célula do pelo guarda um nível (0 curto, 1 médio, 2 comprido): a máquina leva a 0, a tesoura a 1, e o desenho mostra cada camada só onde o nível permite.

## Vozes (TTS do Gemini)

- `tools/gerar_vozes.py` gera as falas com vozes naturais. O catálogo de falas fica no próprio script e precisa acompanhar os textos do protótipo.
- Papéis: `narrador`, `tutora`, `tutor`; vozes e modelo no `.env` (`VOZ_NARRADOR`, `VOZ_TUTORA`, `VOZ_TUTOR`, `TTS_MODEL`).
- Tutora e tutor têm várias vozes, separadas por vírgula no `.env`. O jogo escolhe uma por cliente, pela semente da ficha (`audioDe`), e ela não muda durante o atendimento.
- A conta (Tier 1) só aceita 100 falas por dia. O script gera uma voz completa por vez e o índice só oferece ao jogo as vozes completas; rode `--todas` de novo no dia seguinte para continuar.
- Saída em `assets/vozes/<papel>/<voz>/<id>.mp3` (precisa do ffmpeg) e o índice `assets/vozes/falas.json`. Os WAV e as amostras não vão para o Git.
- No jogo, a voz falada é feita de frases fixas (sem preços nem contas); os números aparecem só na tela, o que também estimula a leitura. O que não tiver áudio cai na voz do aparelho.
- No jogo: `dizer([[id, texto, papel], ...])` toca as partes em fila. Use `N('chave', texto)` para o narrador e `T('chave', texto)` para o cliente (escolhe tutora ou tutor). O id precisa existir no catálogo do script; ao criar uma fala nova no jogo, acrescente-a também em `tools/gerar_vozes.py`.
- Mesma regra das imagens: na versão web, não gere vozes; ajuste o script e diga qual comando rodar.

## Como testar

Rode o servidor na **raiz** do repositório, para que os protótipos alcancem a pasta `assets/`:

```bash
python3 -m http.server 8000
# abrir http://localhost:8000/prototipos/jogo/ no navegador
```

Dentro do protótipo, as imagens ficam em `../../assets/...`.

**Testes automáticos** (pasta `testes/`, Chrome sem janela): `testes/tudo.sh` roda todos num servidor próprio, na porta 8009; `testes/tudo.sh consulta` roda só os que têm esse texto no nome. Com duas cópias do projeto testando ao mesmo tempo, mude as portas em uma: `PORTA=8019 CHROME=9500 testes/tudo.sh`. Rode tudo antes de cada commit que mexa no jogo.
- Teste novo: um arquivo `.mjs` com a parte do meio (`base.mjs` vem antes, `fim.txt` depois; os antigos são completos) e uma linha na lista de `tudo.sh`. As funções prontas (`ir`, `cl`, `est`, `ok`, `ev`, `foto`) estão em `base.mjs`.
- Fotos e registros ficam em `testes/saida/`, fora do Git.
- Mudou texto das consultas? `node testes/atualizar-falas.mjs` copia para `tools/gerar_vozes.py`.

## Git

- Commits pequenos, mensagens em português, uma entrega ou ajuste por commit.
- Ao concluir uma entrega: `git tag -a entrega-N -m "Entrega N: ..."` e `git push origin entrega-N`.
