#!/bin/bash
# Lista as falas de tools/gerar_vozes.py em testes/saida/catalogo.json; os testes conferem se toda fala do jogo está nela.
S=$(dirname "$(realpath "$0")");mkdir -p "$S/saida"
python3 -B - "$S" <<'P'
import json,sys
S=sys.argv[1];sys.path.insert(0,S+'/../tools')
import gerar_vozes as g
json.dump({f['id']:{'arquivo':f['id'],'texto':f['texto']} for f in g.catalogo()},open(S+'/saida/catalogo.json','w'),ensure_ascii=False)
P
