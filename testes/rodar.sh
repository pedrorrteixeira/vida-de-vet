#!/bin/bash
# Um teste só: testes/rodar.sh <porta do Chrome> <nome> <arquivo sem .mjs> [argumentos]
# Ex.: testes/rodar.sh 9401 otite consulta casos otite
# O jogo precisa estar no ar em JOGO (padrão: localhost:8001). Fotos e registro ficam em testes/saida/<nome>/.
p=$1;n=$2;a=$3;shift 3;S=$(dirname "$(realpath "$0")");d=$S/saida/$n;mkdir -p "$d"
[ -f "$S/saida/catalogo.json" ]||"$S/catalogo.sh"||exit 1
cp "$S/saida/catalogo.json" "$d/"
if grep -q remote-debugging "$S/$a.mjs";then cp "$S/$a.mjs" "$d/t.mjs";else cat "$S/base.mjs" "$S/$a.mjs" "$S/fim.txt" > "$d/t.mjs";fi
sed -i -E "s/(9333|936[0-9])/$p/g;s/localhost:8000/${JOGO:-localhost:8001}/g" "$d/t.mjs"
# quase todos começam com um jogador já criado; o "junto" cria os seus
[ "$a" != junto ]&&sed -i "s/window.__aud=\[\];/try{if(!localStorage['vdv-jogadores'])localStorage['vdv-jogadores']='{\"v\":1,\"lista\":[{\"id\":\"j1\",\"apelido\":\"Teste\",\"simbolo\":\"pata\",\"fundo\":\"#0f6e6a\"}]}'}catch{};window.__aud=[];/" "$d/t.mjs"
timeout 110 node "$d/t.mjs" "$d" "$@" > "$d/log" 2>&1;c=$?
pkill -f "user-data-dir=$d/perfil-";sleep .5;rm -rf "$d"/perfil-* 2>/dev/null
if [ $c = 0 ]&&grep -q "tudo certo" "$d/log"&&! grep -qE "FALHA|PAROU" "$d/log";then echo "certo  $n ($(grep -c '^ *ok ' "$d/log") conferências)";exit 0;fi
echo "FALHA  $n (saída $c)";grep -v '^ *ok ' "$d/log"|tail -14;exit 1
