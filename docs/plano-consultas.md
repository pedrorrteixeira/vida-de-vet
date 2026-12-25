# Etapa 8.4: consultas com o veterinário

**Decisões do Pedro (24/12/2026):** investigação livre, com dicas · desenho agora, com lugar pronto para imagem depois · aparece ao comprar o consultório, sem curso · 12 casos.

## Como a criança joga

1. **Recepção:** o tutor conta a queixa ("Ele balança a cabeça e coça a orelha"). Ficha e preço como hoje.
2. **Examinar:** a criança escolhe, na ordem que quiser: conversar com o tutor, olhar o pelo, medir a temperatura, ver as orelhas, a boca, as patas, ouvir o peito, apertar a barriga de leve, pesar. A lupa mostra o que apareceu, e cada achado vai para a ficha, inclusive "está normal".
3. **Pedir exame:** sangue, xixi, cocô, microscópio, luz especial ou raio-X. O resultado volta pronto, em uma frase, com um desenho simples: "O exame mostrou…".
4. **Diagnóstico:** três opções, com nome real e explicação curta: "Otite: a orelha está inflamada".
5. **Tratamento:** escolher os 2 cuidados certos entre 4. Depois, pagamento e avaliação como hoje.

**Regras do jogo**
- O diagnóstico só abre com as pistas necessárias do caso. Se ela travar, o botão **Dica** aponta onde olhar.
- Examinar é grátis. Exame de laboratório custa um pouco à clínica: pedir sem necessidade gasta dinheiro, mas não tira estrela.
- Errar o diagnóstico ou o cuidado explica e deixa tentar de novo; tira no máximo 1 estrela. Todo bicho melhora.
- O relógio gasta um tempo fixo por consulta: ler e pensar não custam nada.
- Cada pet continua com uma pessoa só. Quem ajuda na clínica de outra também pode consultar.
- Sem sangue, ferida feia, morte, nome de remédio ou dose. Frase fixa: "Em casa, só dê remédio que o veterinário passou."

## Os 12 casos

Os 12 já estão no jogo, com os textos aprovados pelo Pedro em 24/12/2026. Falta um veterinário revisar.

| Caso | Quem | Pistas | Exame | Cuidados |
| --- | --- | --- | --- | --- |
| Otite | cão | balança a cabeça; orelha vermelha, com cheiro | microscópio | limpar a orelha; gotinhas |
| Ácaro de ouvido | gato | coça muito; sujeira escura, como pó de café | microscópio | limpar e tratar; tratar os outros bichos da casa |
| Pulgas | os dois | coceira; pontinhos pretos no pelo | não precisa (pente fino) | antipulgas; limpar a casa e a caminha |
| Micose | gato | falha redonda no pelo | luz especial e cultura | tratar a pele; lavar as mãos, porque passa para gente |
| Espinho na pata | os dois | manca; espinho na almofadinha | não precisa | tirar com a pinça; limpar e descansar |
| Dente sujo (doença periodontal) | os dois | mau hálito; tártaro e gengiva vermelha | raio-X do dente | limpeza com anestesia; escovar em casa |
| Dor de barriga | cão | mexeu no lixo; vômito, barriga sensível | cocô | água e hidratação; comida leve |
| Vermes | os dois | barriga redonda, come e não engorda | cocô | vermífugo; recolher o cocô |
| Tosse dos canis | cão | tosse seca; brincou com cão que tossia | raio-X do peito (normal) | repouso; ficar longe de outros cães |
| Doença do carrapato (erliquiose) | cão | febre, desânimo, carrapato no pelo | sangue | remédio até o fim; proteger contra carrapato |
| Cistite | gato | xixi toda hora, pouquinho, fora da caixa | xixi | mais água; casa calma e caixa limpa |
| Peso demais | os dois | cansa logo; balança e costelas difíceis de sentir | não precisa | comida na medida; passeio e brincadeira |

Na cistite, o jogo ensina: **"Gato que não consegue fazer xixi precisa do veterinário na hora."**

## Imagens

Uma por caso, com os pedidos em `tools/gerar_casos.py`; ainda não foram geradas. As outras pistas continuam com o desenho do jogo.

| Pista | Casos |
| --- | --- |
| Orelhas | otite, ácaro |
| Patas | espinho |
| Boca | dente sujo |
| Pelo (só o sinal, fundo transparente) | pulgas, micose, doença do carrapato |
| Cocô no microscópio | vermes |
| Raio-X | tosse dos canis |
| Conversa (a cena que a família conta) | dor de barriga, cistite, peso demais |

## Dinheiro

Simulação de 25 dias (400 rodadas por situação; sala e loja, com e sem tosa e gatos, criança rápida e devagar), já com R$ 15 de exame à toa por consulta: o consultório de R$ 400 se paga em 5 a 18 dias, e quem não compra continua lucrando.

## Fontes

São casos típicos, montados a partir destas fontes; nenhum é a história de um animal real. O ideal é um veterinário revisar a tabela e os textos.

- [Otite, manual Merck](https://www.merckvetmanual.com/ear-disorders/otitis-externa/otitis-externa-in-animals)
- [Ácaro de ouvido, manual Merck](https://www.merckvetmanual.com/ear-disorders/diseases-of-the-pinna/mite-infestations-in-animals)
- [Pulgas, manual Merck](https://www.merckvetmanual.com/integumentary-system/fleas-and-flea-allergy-dermatitis/fleas-in-dogs-and-cats)
- [Pulgas em gatos, VCA](https://vcahospitals.com/know-your-pet/flea-control-in-cats): tratar todos os bichos; produto de cão pode ser tóxico para gato
- [Micose, manual MSD](https://www.msdvetmanual.com/pt/integumentary-system/dermatofitose/dermatofitose-em-cães-e-gatos)
- [Dentes, AAHA](https://www.aaha.org/resources/your-pets-dental-care/)
- [Diarreia, Cornell](https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/diarrhea)
- [Vermes, manual Merck](https://www.merckvetmanual.com/digestive-system/gastrointestinal-parasites-of-small-animals/roundworms-in-small-animals)
- [Tosse dos canis, manual Merck](https://www.merckvetmanual.com/respiratory-system/respiratory-diseases-of-small-animals/kennel-cough)
- [Erliquiose, UFPel](https://wp.ufpel.edu.br/biomolvet/files/2021/09/O-que-sabes-sobre-Erliquiose-Canina.pdf)
- [Cistite em gatos, manual Merck](https://www.merckvetmanual.com/urinary-system/noninfectious-diseases-of-the-urinary-system-in-small-animals/lower-urinary-tract-disease-in-cats)
- [Cistite em gatos, VCA](https://vcahospitals.com/know-your-pet/pet-health-articles/feline-idiopathic-cystitis): mais água, caixa limpa, obra em casa como estresse
- [Xixi preso em gatos é emergência, Cornell](https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-lower-urinary-tract-disease)
- [Peso, WSAVA](https://wsava.org/wp-content/uploads/2020/01/Body-Condition-Score-Dog.pdf)
- [Temperatura normal, Universidade de Guelph](https://books.lib.uoguelph.ca/vetm3430/chapter/vital-parameters/)

**Espinho na pata:** só achamos orientação geral de clínicas ([VCA](https://vcahospitals.com/pediatric/puppy/health-wellness/dog-paw-injuries-and-how-to-help)); é o caso que mais precisa de revisão.
