#!/usr/bin/env python3
"""Gera as imagens da lupa nas consultas (uma por caso) com o Nano Banana.

Uso, a partir da raiz do repositório:
    python3 tools/gerar_casos.py --listar           # o que existe e o que falta, sem gastar
    python3 tools/gerar_casos.py --simular          # mostra os pedidos, sem gastar
    python3 tools/gerar_casos.py --caso otite       # 1 imagem (se já existir, faz outra versão)
    python3 tools/gerar_casos.py --todas            # todas as que faltam

A cor do pelo muda de pet para pet, e a imagem é uma só. Por isso, cada caso usa uma pista em que a cor
não aparece. Nas pistas de pele ("pelo"), a imagem tem fundo transparente e traz só o sinal: o jogo
desenha o pelo do pet por trás.

Saída: assets/casos/<caso>-<pista>-NN.png (nunca sobrescreve) e registro em assets/manifest.json. Depois,
rode tools/otimizar_retratos.py: o jogo usa a versão leve de assets/casos/web/, a mais recente de cada caso.
Lê GEMINI_API_KEY, NANO_BANANA_MODEL e IMAGE_STYLE do .env. Cada imagem é cobrada na conta do Google.
"""
import argparse
import base64
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # acha o comum.py
from comum import (RAIZ, Erro, achar_bloco, agora, chamar_api, exigir, ler_env, ler_manifesto, png_tem_alfa,
                   salvar_json, MANIFESTO)

PASTA = RAIZ / "assets" / "casos"
MODELOS_COM_TRANSPARENCIA = {"gemini-nano-banana-3"}

# caso: (pista, o que aparece). Os casos e as pistas são os de CONSULTAS, em prototipos/jogo/index.html;
# a imagem precisa mostrar o mesmo que o texto da pista diz.
CASOS = {
    "otite": ("orelhas",
        "O lado de dentro da orelha de um cachorro, visto bem de perto, ocupando a imagem inteira. A pele está rosada "
        "e avermelhada, um pouco inchada, com cera amarelada perto da entrada do ouvido, no centro. Só a pele de "
        "dentro da orelha aparece, sem pelo"),
    "acaro": ("orelhas",
        "O lado de dentro da orelha de um gato, visto bem de perto, ocupando a imagem inteira. A pele é cor-de-rosa e "
        "tem, no centro, uma sujeira seca marrom-escura em grãozinhos, parecida com pó de café. Só a pele de dentro "
        "da orelha aparece, sem pelo e sem nenhum bichinho"),
    "espinho": ("patas",
        "A almofadinha da pata de um animal de estimação, vista de baixo e bem de perto, ocupando a imagem inteira. A "
        "almofadinha é marrom-rosada, macia e lisa. No centro, um espinho verde de planta, grande e fácil de ver, "
        "está espetado de leve, com a pele só um pouquinho rosada em volta"),
    "dente": ("boca",
        "Os dentes de um animal de estimação, vistos de lado e bem de perto, ocupando a imagem inteira: um canino "
        "grande no centro e dentes menores dos lados. Perto da gengiva, os dentes têm uma sujeira amarela grudada. A "
        "gengiva está vermelha e inchadinha. Só dentes e gengiva aparecem, sem pelo e sem focinho"),
    "pulgas": ("pelo",
        "Um pente fino de metal com cabo azul, inclinado, visto de cima. Entre os dentes do pente há muitos pontinhos "
        "pretos bem pequenos, como grãos de pimenta, e uma única pulga marrom, simpática, em estilo de desenho"),
    "micose": ("pelo",
        "Uma falha bem redonda de pele de animal, vista de cima, no centro: um círculo de pele rosada, com a borda um "
        "pouco mais avermelhada e casquinhas claras e secas por dentro. Só o círculo de pele aparece, sem pelo em "
        "volta"),
    "carrapato": ("pelo",
        "Um carrapato marrom, visto de cima, no centro: corpo oval, liso e arredondado, cabeça pequena e oito patinhas "
        "curtas. Estilo de desenho, sem cara de monstro"),
    "vermes": ("coco",
        "O que se vê no microscópio, em um exame: cinco ovinhos redondos, espalhados, de casca grossa e "
        "marrom-dourada, com uma bolinha mais escura por dentro. O fundo é bege-claro, liso, com alguns grãozinhos "
        "claros. A imagem inteira é a visão do microscópio, sem o aparelho e sem moldura"),
    "tosse": ("raiox",
        "Uma radiografia do peito de um cachorro, visto de frente, ocupando a imagem inteira, em tons de azul-escuro e "
        "branco-azulado: a coluna no meio, as costelas dos dois lados, a sombra suave do coração e os dois pulmões "
        "escuros e bem limpos, sem nenhuma mancha. Desenho simples e bonito"),
    "barriga": ("conversa",
        "Uma lata de lixo de cozinha tombada no chão, aberta, com restos de comida espalhados na frente: casca de "
        "banana, pedaço de pão, maçã mordida e um guardanapo amassado. Cozinha clara e desfocada ao fundo. Nenhum "
        "animal e nenhuma pessoa"),
    "cistite": ("conversa",
        "Uma caixa de areia de gato azul, limpa, vista um pouco de cima, no chão de uma sala. No piso, do lado de fora "
        "da caixa, há uma pocinha pequena de xixi amarelo-claro. Ao fundo, desfocadas, uma escada e uma lata de tinta "
        "mostram que a casa está em obra. Nenhum animal e nenhuma pessoa"),
    "peso": ("conversa",
        "Um pote de animal de estimação transbordando de petiscos em forma de ossinho e de peixinho, com vários caídos "
        "em volta. Ao lado, uma bolinha de brinquedo esquecida, com um pouco de poeira. Nenhum animal e nenhuma "
        "pessoa"),
}
QUADRO = ("O jogo mostra a imagem dentro de um círculo, como em uma lupa: o mais importante fica bem no centro, grande, "
          "e nada importante fica nos cantos.")
CUIDADO = ("Para crianças de 6 anos: claro, delicado e nada assustador ou nojento, sem sangue, sem ferida aberta e sem "
           "cara de dor. Sem letras, sem números, sem setas, sem marcas e sem lupa desenhada.")
FUNDO = "Fundo totalmente transparente: só o que foi descrito, sem cenário, sem sombra projetada e sem moldura."


def transparente(caso):
    return CASOS[caso][0] == "pelo"


def existentes(caso):
    base = f"{caso}-{CASOS[caso][0]}"
    return sorted((p for p in PASTA.glob(f"{base}-*.png") if re.fullmatch(rf"{base}-\d+\.png", p.name)),
                  key=lambda p: int(p.stem.rsplit("-", 1)[1]))


def proximo(caso):
    feitos = existentes(caso)
    n = int(feitos[-1].stem.rsplit("-", 1)[1]) + 1 if feitos else 1
    return PASTA / f"{caso}-{CASOS[caso][0]}-{n:02d}.png"


def montar_prompt(caso, estilo):
    partes = [f"Ilustração de um jogo de veterinária. {CASOS[caso][1]}.", QUADRO, CUIDADO]
    if transparente(caso):  # o estilo do .env pede "fundo simples"; aqui o fundo é transparente
        estilo = estilo.replace("fundo simples, ", "")
    partes.append(f"Estilo: {estilo}.")
    if transparente(caso):
        partes.append(FUNDO)
    return " ".join(partes)


def gerar(chave, modelo, tamanho, caso, prompt):
    formato = {"type": "image", "mime_type": "image/png", "aspect_ratio": "1:1", "image_size": tamanho}
    if transparente(caso):
        formato["background"] = "transparent"
    corpo = {"model": modelo, "input": [{"type": "text", "text": prompt}], "response_format": formato}
    dados = base64.b64decode(achar_bloco(chamar_api(chave, corpo), "image")["data"])
    if transparente(caso) and not png_tem_alfa(dados):
        raise Erro("A imagem veio sem transparência. Parei aqui para não gastar com as outras.")
    return dados


def main():
    p = argparse.ArgumentParser(description="Gera as imagens das consultas com o Nano Banana.")
    p.add_argument("--caso", choices=list(CASOS), help="gera só este caso")
    p.add_argument("--todas", action="store_true", help="todos os casos que faltam")
    p.add_argument("--listar", action="store_true", help="mostra o que existe e o que falta, sem gastar")
    p.add_argument("--simular", action="store_true", help="mostra os pedidos, sem gastar")
    p.add_argument("--modelo", help="usa este modelo em vez do NANO_BANANA_MODEL do .env")
    p.add_argument("--tamanho", default="1K", choices=["1K", "2K", "4K"], help="padrão: 1K")
    args = p.parse_args()

    faltam = [c for c in CASOS if not existentes(c)]
    if args.listar or not (args.caso or args.todas or args.simular):
        for caso, (pista, _) in CASOS.items():
            print(f"{caso:10} {pista:9} {'--' if caso in faltam else existentes(caso)[-1].name}")
        print(f"\nFaltam {len(faltam)} imagens.")
        return

    lista = [args.caso] if args.caso else faltam
    if not lista:
        print("Nada a gerar: tudo já existe. Para outra versão, use --caso.")
        return
    env = ler_env()
    estilo = exigir(env, "IMAGE_STYLE").rstrip(". ")
    modelo = args.modelo or exigir(env, "NANO_BANANA_MODEL")

    if args.simular:
        for caso in lista:
            fundo = "fundo transparente" if transparente(caso) else "fundo cheio"
            print(f"[{caso} / {CASOS[caso][0]}] {modelo}, {args.tamanho}, 1:1, {fundo}\n{montar_prompt(caso, estilo)}\n")
        print(f"{len(lista)} imagens seriam geradas.")
        return

    if modelo not in MODELOS_COM_TRANSPARENCIA:
        raise Erro(f"O modelo {modelo} não gera fundo transparente. Use --modelo "
                   f"{min(MODELOS_COM_TRANSPARENCIA)} ou troque NANO_BANANA_MODEL no .env.")
    chave = exigir(env, "GEMINI_API_KEY")
    manifesto = ler_manifesto()
    PASTA.mkdir(parents=True, exist_ok=True)
    print(f"Vou gerar {len(lista)} imagens.")
    for caso in lista:
        prompt = montar_prompt(caso, estilo)
        print(f"Gerando {caso}...", flush=True)
        dados = gerar(chave, modelo, args.tamanho, caso, prompt)
        arquivo = proximo(caso)
        arquivo.write_bytes(dados)
        manifesto["imagens"].append({
            "arquivo": arquivo.relative_to(RAIZ).as_posix(), "tipo": "caso", "caso": f"{caso}-{CASOS[caso][0]}",
            "modelo": modelo, "tamanho": args.tamanho, "proporcao": "1:1", "transparente": transparente(caso),
            "gerada_em": agora(), "prompt": prompt,
        })
        salvar_json(MANIFESTO, manifesto)
        print(f"  salva em {arquivo.relative_to(RAIZ)}")
    print("Pronto. Depois rode: python3 tools/otimizar_retratos.py")


if __name__ == "__main__":
    try:
        main()
    except Erro as e:
        sys.exit(f"Erro: {e}")
