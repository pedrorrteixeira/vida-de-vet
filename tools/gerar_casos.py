#!/usr/bin/env python3
"""Gera as imagens da lupa nas consultas com o Nano Banana.

Uso, a partir da raiz do repositório:
    python3 tools/gerar_casos.py --listar           # o que existe e o que falta, sem gastar
    python3 tools/gerar_casos.py --simular          # mostra os pedidos, sem gastar
    python3 tools/gerar_casos.py --caso otite       # os 3 tons (se já existirem, faz outra versão)
    python3 tools/gerar_casos.py --todas            # todas as que faltam

Os casos de REAIS mostram um animal de verdade, bem de perto, em três tons de pelo (claro, caramelo e
escuro): o jogo escolhe o mais parecido com o pet. Cada tom usa como referência um pet do jogo.
Os outros casos ainda têm o pedido antigo, de desenho: --todas não os gera. Antes, passe cada um para REAIS.

    python3 tools/gerar_casos.py --caso otite --tom escuro   # só um tom

Saída: assets/casos/<caso>-<pista>[-<tom>]-NN.png (nunca sobrescreve) e registro em assets/manifest.json.
Depois, rode tools/otimizar_retratos.py: o jogo usa a versão leve de assets/casos/web/, a mais recente.
Lê GEMINI_API_KEY, NANO_BANANA_MODEL e IMAGE_STYLE do .env. Cada imagem é cobrada na conta do Google.
"""
import argparse
import base64
import re
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # acha o comum.py
from comum import (RAIZ, Erro, achar_bloco, agora, chamar_api, exigir, imagem_b64, ler_env, ler_manifesto,
                   png_tem_alfa, salvar_json, MANIFESTO)

PASTA = RAIZ / "assets" / "casos"
MODELOS_COM_TRANSPARENCIA = {"gemini-nano-banana-3"}

# caso: (pista, {tom: pet do jogo usado como referência}, o que aparece)
CAES = {"claro": "poodle-branco-comprido-01", "caramelo": "vira-lata-caramelo-natural-03", "escuro": "vira-lata-preto-natural-01"}
GATOS = {"claro": "gato-vira-lata-branco-natural-01", "caramelo": "gato-vira-lata-laranja-natural-01",
         "escuro": "gato-vira-lata-preto-natural-01"}
REAIS = {
    "otite": ("orelhas", {"claro": "vira-lata-branco-com-manchas-natural-01", "caramelo": "vira-lata-caramelo-natural-03",
                          "escuro": "vira-lata-preto-natural-01"},
        "A imagem anexada mostra o cachorro do jogo. Mostre um cachorro de verdade com a MESMA cor de pelo, em uma foto "
        "bem de perto, durante um exame: o lado de dentro da orelha dele. A orelha caída está levantada por dedos com "
        "luva azul de veterinário, que aparecem só na beirada. A parte de dentro da orelha ocupa quase a imagem toda e a "
        "entrada do ouvido fica exatamente no centro. É uma orelha de cachorro com anatomia correta: pelo por fora e nas "
        "bordas, pele lisa por dentro e as dobras da cartilagem em volta da entrada do ouvido. A orelha está com otite: a "
        "pele de dentro está bem vermelha e inchada, muito mais vermelha que o normal, e há bastante cera grossa, "
        "marrom-amarelada, juntada na entrada do ouvido e espalhada nas dobras em volta, tão fácil de ver que uma "
        "criança percebe na hora, mesmo com a imagem pequena. Do resto da cabeça, aparece só um pedacinho do pelo"),
    "micose": ("pelo", {"claro": "gato-vira-lata-branco-natural-01", "caramelo": "gato-vira-lata-laranja-natural-01",
                        "escuro": "gato-vira-lata-preto-natural-01"},
        "A imagem anexada mostra o gato do jogo. Mostre um gato de verdade com a MESMA cor de pelo, em uma foto bem de "
        "perto, durante um exame: o lado da cabeça dele, com a orelha em cima e um pedaço do olho calmo na beirada. "
        "Exatamente no centro da imagem, no pelo logo abaixo da orelha, há uma falha arredondada de micose, grande, com "
        "cerca de um terço da largura da imagem. Ali o pelo caiu, com alguns fios curtos e quebrados; a pele aparece "
        "rosada, com a borda um pouco mais avermelhada e irregular e casquinhas claras e secas. O pelo em volta vai "
        "ficando ralo até a falha: ela faz parte da pele, não é um círculo perfeito nem um objeto colado"),
    "acaro": ("orelhas", GATOS,
        "A imagem anexada mostra o gato do jogo. Mostre um gato de verdade com a MESMA cor de pelo, em uma foto bem de "
        "perto, durante um exame: o lado de dentro da orelha dele, em pé, segurada de leve por dedos com luva azul de "
        "veterinário, que aparecem só na beirada. A parte de dentro da orelha ocupa quase a imagem toda e a entrada do "
        "ouvido fica exatamente no centro. A orelha tem anatomia correta de gato: pelo por fora e nas bordas, pele rosada "
        "por dentro. Na entrada do ouvido há muita sujeira seca, marrom-escura quase preta, em grãozinhos, igual a pó de "
        "café, tão fácil de ver que uma criança percebe na hora. Nenhum bichinho aparece"),
    "espinho": ("patas", CAES,
        "A imagem anexada mostra o cachorro do jogo. Mostre um cachorro de verdade com a MESMA cor de pelo, em uma foto bem "
        "de perto, durante um exame: a sola de uma pata da frente, segurada de leve por dedos com luva azul de veterinário, "
        "que aparecem só na beirada. A pata tem anatomia correta: uma almofadinha grande no meio, quatro menores em cima, "
        "unhas curtas e pelo entre elas. Bem no centro da almofadinha grande está espetado um espinho de planta, "
        "marrom-esverdeado, comprido e fácil de ver, com a pele só um pouco avermelhada em volta"),
    "dente": ("boca", CAES,
        "A imagem anexada mostra o cachorro do jogo. Mostre um cachorro de verdade com a MESMA cor de pelo, em uma foto bem "
        "de perto, durante um exame: a boca vista de lado, com o lábio de cima levantado de leve por um dedo com luva azul de "
        "veterinário. Os dentes têm anatomia correta de cachorro, com o canino e os dentes de trás no centro da imagem. Junto "
        "da gengiva há uma camada grossa de tártaro, amarela e marrom, grudada nos dentes, e a borda da gengiva está bem "
        "vermelha e inchada. O cachorro está calmo"),
    "pulgas": ("pelo", CAES,
        "A imagem anexada mostra o cachorro do jogo. Mostre um cachorro de verdade com a MESMA cor de pelo, em uma foto bem "
        "de perto, durante um exame: o pelo das costas aberto com cuidado por dois dedos com luva azul de veterinário, que "
        "aparecem só na beirada, deixando ver a pele no centro da imagem. Na pele e entre os fios há umas quatro pulgas "
        "pequenas, marrom-escuras e brilhantes, e muitos pontinhos pretos de sujeira de pulga, fáceis de ver"),
    "carrapato": ("pelo", CAES,
        "A imagem anexada mostra o cachorro do jogo. Mostre um cachorro de verdade com a MESMA cor de pelo, em uma foto bem "
        "de perto, durante um exame: o pelo do pescoço aberto com cuidado por dois dedos com luva azul de veterinário, que "
        "aparecem só na beirada. Exatamente no centro, um único carrapato marrom, oval e liso, do tamanho de um feijão, está "
        "grudado na pele, fácil de ver. A pele em volta está só um pouco rosada"),
}
REAL = ("Acabamento realista: pelo com fios de verdade, de vários tamanhos e direções, pele com textura natural, luz de "
        "consultório e fundo claro e desfocado. Sem coleira.")

# Pedidos antigos, de desenho. caso: (pista, o que aparece). Os casos e as pistas são os de CONSULTAS, em prototipos/jogo/index.html;
# a imagem precisa mostrar o mesmo que o texto da pista diz.
CASOS = {
    "vermes": ("coco",
        "O que se vê no microscópio, em um exame: cinco ovinhos redondos, espalhados, de casca grossa e "
        "marrom-dourada, com uma bolinha mais escura por dentro. O fundo é bege-claro, liso, com alguns grãozinhos "
        "claros. A imagem inteira é a visão do microscópio, sem o aparelho e sem moldura"),
    "tosse": ("raiox",
              "uma chapa de raio-X do peito de um cachorro VISTO DE LADO, deitado de lado, como na clínica veterinária: "
              "o tronco comprido na horizontal, a coluna reta em cima, as costelas de cachorro finas e curvas descendo da coluna, "
              "o coração no meio, embaixo, os pulmões em volta escuros e bem limpos, sem nenhuma mancha nem pontinho, e as duas patas da frente esticadas para a esquerda. "
              "É um animal de quatro patas: nada de ombros, braços ou tronco de gente. Tons de azul-escuro e branco, limpo e simples"),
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


TODOS = {**REAIS, **CASOS}


def transparente(caso):
    return caso in CASOS and CASOS[caso][0] == "pelo"


def tons(caso):
    return list(REAIS[caso][1]) if caso in REAIS else [None]


def base(caso, tom):
    return f"{caso}-{TODOS[caso][0]}" + (f"-{tom}" if tom else "")


def existentes(caso, tom):
    b = base(caso, tom)
    return sorted((p for p in PASTA.glob(f"{b}-*.png") if re.fullmatch(rf"{b}-\d+\.png", p.name)),
                  key=lambda p: int(p.stem.rsplit("-", 1)[1]))


def proximo(caso, tom):
    feitos = existentes(caso, tom)
    n = int(feitos[-1].stem.rsplit("-", 1)[1]) + 1 if feitos else 1
    return PASTA / f"{base(caso, tom)}-{n:02d}.png"


def referencia(caso, tom):
    return RAIZ / "assets" / "sprites" / f"{REAIS[caso][1][tom]}.png" if tom else None


def montar_prompt(caso, estilo):
    if caso in REAIS:  # sem o IMAGE_STYLE, que pede desenho: aqui o acabamento é de foto
        return " ".join([f"{REAIS[caso][2]}.", QUADRO, REAL, CUIDADO])
    partes = [f"Ilustração de um jogo de veterinária. {CASOS[caso][1]}.", QUADRO, CUIDADO]
    if transparente(caso):  # o estilo do .env pede "fundo simples"; aqui o fundo é transparente
        estilo = estilo.replace("fundo simples, ", "")
    partes.append(f"Estilo: {estilo}.")
    if transparente(caso):
        partes.append(FUNDO)
    return " ".join(partes)


def gerar(chave, modelo, tamanho, caso, tom, prompt):
    formato = {"type": "image", "mime_type": "image/png", "aspect_ratio": "1:1", "image_size": tamanho}
    if transparente(caso):
        formato["background"] = "transparent"
    entrada = ([imagem_b64(referencia(caso, tom))] if tom else []) + [{"type": "text", "text": prompt}]
    corpo = {"model": modelo, "input": entrada, "response_format": formato}
    dados = base64.b64decode(achar_bloco(chamar_api(chave, corpo), "image")["data"])
    if transparente(caso) and not png_tem_alfa(dados):
        raise Erro("A imagem veio sem transparência. Parei aqui para não gastar com as outras.")
    return dados


def main():
    p = argparse.ArgumentParser(description="Gera as imagens das consultas com o Nano Banana.")
    p.add_argument("--caso", choices=list(TODOS), help="gera só este caso")
    p.add_argument("--tom", choices=["claro", "caramelo", "escuro"], help="com --caso: só este tom de pelo")
    p.add_argument("--todas", action="store_true", help="tudo o que falta")
    p.add_argument("--listar", action="store_true", help="mostra o que existe e o que falta, sem gastar")
    p.add_argument("--simular", action="store_true", help="mostra os pedidos, sem gastar")
    p.add_argument("--modelo", help="usa este modelo em vez do NANO_BANANA_MODEL do .env")
    p.add_argument("--tamanho", default="1K", choices=["1K", "2K", "4K"], help="padrão: 1K")
    args = p.parse_args()

    if args.tom and args.caso not in REAIS:
        p.error("--tom só vale com --caso, em um caso de REAIS.")
    tudo = [(c, t) for c in TODOS for t in tons(c)]
    faltam = [x for x in tudo if not existentes(*x)]
    if args.listar or not (args.caso or args.todas or args.simular):
        for caso, tom in tudo:
            estado = existentes(caso, tom)[-1].name if (caso, tom) not in faltam else "--"
            print(f"{base(caso, tom):24} {estado}{''}")
        print(f"\nFaltam {len(faltam)} imagens.")
        return

    if args.caso:
        lista = [(args.caso, t) for t in tons(args.caso) if args.tom in (None, t)]
    else:
        lista = faltam
    if not lista:
        print("Nada a gerar: tudo já existe. Para outra versão, use --caso.")
        return
    env = ler_env()
    estilo = exigir(env, "IMAGE_STYLE").rstrip(". ")
    modelo = args.modelo or exigir(env, "NANO_BANANA_MODEL")

    if args.simular:
        for caso, tom in lista:
            fundo = "fundo transparente" if transparente(caso) else "fundo cheio"
            ref = f", referência {referencia(caso, tom).name}" if tom else ""
            print(f"[{base(caso, tom)}] {modelo}, {args.tamanho}, 1:1, {fundo}{ref}\n{montar_prompt(caso, estilo)}\n")
        print(f"{len(lista)} imagens seriam geradas.")
        return

    if modelo not in MODELOS_COM_TRANSPARENCIA:
        raise Erro(f"O modelo {modelo} não gera fundo transparente. Use --modelo "
                   f"{min(MODELOS_COM_TRANSPARENCIA)} ou troque NANO_BANANA_MODEL no .env.")
    chave = exigir(env, "GEMINI_API_KEY")
    manifesto = ler_manifesto()
    PASTA.mkdir(parents=True, exist_ok=True)
    print(f"Vou gerar {len(lista)} imagens.")
    erros = []
    with ThreadPoolExecutor(3) as fila:  # 3 por vez; só esta parte principal grava os arquivos e o manifesto
        pedidos = {fila.submit(gerar, chave, modelo, args.tamanho, c, t, montar_prompt(c, estilo)): (c, t)
                   for c, t in lista}
        for f in as_completed(pedidos):
            caso, tom = pedidos[f]
            if f.cancelled():
                continue
            try:
                dados = f.result()
            except Erro as e:  # as que ainda não começaram não são pedidas, para não gastar
                erros.append(f"{base(caso, tom)}: {e}")
                for outro in pedidos:
                    outro.cancel()
                continue
            arquivo = proximo(caso, tom)
            arquivo.write_bytes(dados)
            manifesto["imagens"].append({
                "arquivo": arquivo.relative_to(RAIZ).as_posix(), "tipo": "caso", "caso": base(caso, None),
                **({"tom": tom, "referencia": referencia(caso, tom).relative_to(RAIZ).as_posix()} if tom else {}),
                "modelo": modelo, "tamanho": args.tamanho, "proporcao": "1:1", "transparente": transparente(caso),
                "gerada_em": agora(), "prompt": montar_prompt(caso, estilo),
            })
            salvar_json(MANIFESTO, manifesto)
            print(f"  salva em {arquivo.relative_to(RAIZ)}", flush=True)
    if erros:
        raise Erro("\n".join(erros))
    print("Pronto. Depois rode: python3 tools/otimizar_retratos.py")


if __name__ == "__main__":
    try:
        main()
    except Erro as e:
        sys.exit(f"Erro: {e}")
