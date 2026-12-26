#!/bin/bash
# Roda todos os testes, 12 de cada vez (mais que isso sobrecarrega o computador, e os testes falham por lentidão) e os demorados primeiro, num servidor próprio (porta 8009). Precisa de Node 22 ou mais novo, Python 3 e Google Chrome.
# Com um texto, roda só as linhas que o contêm: testes/tudo.sh consulta
# Duas cópias do projeto ao mesmo tempo? Mude as portas em uma delas: PORTA=8019 CHROME=9500 testes/tudo.sh
PORTA=${PORTA:-8009};export CHROME=${CHROME:-9400}
S=$(dirname "$(realpath "$0")");"$S/catalogo.sh"||exit 1
# O servidor padrão do Python só deixa 5 pedidos na fila; com 12 navegadores, os outros esperam 1 ou 2 segundos.
(cd "$S/.."&&exec python3 -c 'import http.server as h,sys;h.ThreadingHTTPServer.request_queue_size=256;h.ThreadingHTTPServer(("127.0.0.1",int(sys.argv[1])),h.SimpleHTTPRequestHandler).serve_forever()' $PORTA >/dev/null 2>&1)& srv=$!;trap 'kill $srv' EXIT
export JOGO=localhost:$PORTA;for _ in {1..30};do curl -sf -o /dev/null $JOGO/prototipos/jogo/&&break;sleep .2;done
lista='dia dia
salvar salvar
resto resto
obra obra
obracel obracel
mkt mkt
campanhas-fluxo campanhas fluxo
campanhas-regras campanhas regras
campanhas-telas campanhas telas
spr spr
imagens real2
alto alto
deit deit
cursos cursos
prova prova
clientes clientes
extrato extrato
equip equip
vida-dinheiro vida-dinheiro
empresa-desgaste empresa desgaste
empresa-imprevisto empresa imprevisto
empresa-equipe empresa equipe
empresa-justica empresa justica
empresa-crescer empresa crescer
empresa-velho empresa velho
grana grana
banho-regras banhos regras
banho-rapido banhos fazer rapido Vira caramelo
banho-rotina banhos fazer rotina Labrador preto
banho-imundo banhos fazer imundo Gato-vira branco
banho-pulgas banhos fazer pulgas Vira branco-com-manchas
banho-carrapatos banhos fazer carrapatos Gato-vira cinza
junto junto
ong ong
coelho exo Coelho
porquinho exo Porquinho-da-índia
pato exo Pato
cobra exo Cobra
calopsita exo Calopsita
periquito exo Periquito-australiano
hamster exo Hamster
chinchila exo Chinchila
sphynx exo Gato%20Sphynx
racas racas
parto medicina parto Gato%20siamês creme%20e%20marrom
parto-cadela medicina parto Border%20Collie marrom%20e%20branco
dentes medicina dentes Pit%20Bull caramelo%20e%20branco
curativo medicina curativo Vira-lata preto
pontos medicina pontos Maltês branco
socorro medicina socorro Bulldog%20Francês creme
rede rede
briga briga
vivo vivo
gestao gestao
poses-bulldog hotel poses Bulldog tigrado
poses-maltes hotel poses Malt branco
poses-pit hotel poses Pit cinza
poses-border hotel poses Border preto-e-branco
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
treino-marrom hotel poses Vira marrom
poses-shih hotel poses Shih preto-e-branco
poses-poodle hotel poses Poodle damasco
poses-york hotel poses Yorkshire azul-e-dourado
poses-spitz hotel poses Spitz laranja
poses-golden hotel poses Golden dourado
poses-labrador hotel poses Labrador amarelo
poses-pinscher hotel poses Pinscher preto-e-fogo
poses-salsicha hotel poses Dachshund avermelhado
poses-pug hotel poses Pug bege'
for c in otite espinho micose carrapato acaro pulgas dente barriga vermes tosse cistite peso;do lista+=$'\n'"consulta-$c consulta casos $c";done
grep -E -- "${1:-.}" <<<"$lista"|awk -v L=" imagens salvar coelho porquinho pato cobra hotel-tres resto spr obracel treino treino-baixinho ong mkt " '{print (index(L," "$1" ")?0:1),$0}'|sort -s -n -k1,1|cut -d' ' -f2-|awk '{print ENVIRON["CHROME"]+NR,$0}'|xargs -P 12 -L 1 "$S/rodar.sh";c=$?
[ $c = 0 ]&&echo "== tudo certo"||echo "== há falhas: veja testes/saida/<nome>/log";exit $c
