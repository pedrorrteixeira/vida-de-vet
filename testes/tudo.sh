#!/bin/bash
# Roda todos os testes, 10 de cada vez, num servidor próprio (porta 8009). Precisa de Node 22 ou mais novo, Python 3 e Google Chrome.
# Com um texto, roda só as linhas que o contêm: testes/tudo.sh consulta
# Duas cópias do projeto ao mesmo tempo? Mude as portas em uma delas: PORTA=8019 CHROME=9500 testes/tudo.sh
PORTA=${PORTA:-8009};export CHROME=${CHROME:-9400}
S=$(dirname "$(realpath "$0")");"$S/catalogo.sh"||exit 1
(cd "$S/.."&&exec python3 -m http.server $PORTA --bind 127.0.0.1 >/dev/null 2>&1)& srv=$!;trap 'kill $srv' EXIT
export JOGO=localhost:$PORTA;for _ in {1..30};do curl -sf -o /dev/null $JOGO/prototipos/jogo/&&break;sleep .2;done
lista='dia dia
salvar salvar
resto resto
obra obra
obracel obracel
mkt mkt
spr spr
imagens real2
alto alto
deit deit
cursos cursos
grana grana
junto junto
ong ong
coelho exo Coelho
porquinho exo Porquinho-da-índia
pato exo Pato
cobra exo Cobra
cirurgia clin cirurgia Labrador amarelo caroco
ultra clin ultra Pug bege filhotes
engoliu clin cirurgia Pug bege engoliu
resg-tipos resg tipos
resg-buraco resg buraco
resg-descuido resg descuido
abrigo-cuidar abrigo cuidar
abrigo-adotar abrigo adotar
abrigo-velho abrigo velho
abrigo-junto abrigo junto
abrigo-telas abrigo telas
abrigo-casas abrigo casas
consulta-regras consulta regras
consulta-telas consulta telas
consulta-junto consulta junto
consulta-desenhos lupas
lupa-otite consulta lupa otite orelhas Vira branco-com-manchas:claro caramelo:caramelo preto:escuro cinza:escuro
lupa-micose consulta lupa micose pelo Gato%20vira branco:claro laranja:caramelo preto:escuro cinza:escuro
loja-fluxo loja fluxo
loja-decora loja decora
loja-velho loja velho
loja-junto loja junto
loja-dinheiro loja dinheiro
loja-telas loja telas
hotel-tres hotel tres
hotel-gato hotel noite Gato
hotel-regras hotel regras
hotel-velho hotel velho
hotel-junto hotel junto
hotel-telas hotel telas
hotel-dinheiro hotel dinheiro
creche hotel creche
treino hotel treino Labrador
treino-baixinho hotel treino Dachshund
treino-poses hotel poses Vira
treino-preto hotel poses Vira preto
treino-branco hotel poses Vira branco-com-manchas
treino-cinza hotel poses Vira cinza
treino-marrom hotel poses Vira marrom'
for c in otite espinho micose carrapato acaro pulgas dente barriga vermes tosse cistite peso;do lista+=$'\n'"consulta-$c consulta casos $c";done
grep -E -- "${1:-.}" <<<"$lista"|awk '{print ENVIRON["CHROME"]+NR,$0}'|xargs -P 10 -L 1 "$S/rodar.sh";c=$?
[ $c = 0 ]&&echo "== tudo certo"||echo "== há falhas: veja testes/saida/<nome>/log";exit $c
