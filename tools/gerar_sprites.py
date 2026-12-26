#!/usr/bin/env python3
"""Gera os pets de corpo inteiro (sprites) com o Nano Banana, para o banho e a tosa.

Uso, a partir da raiz do repositório:
    python3 tools/gerar_sprites.py --listar                                   # o que existe e o que falta
    python3 tools/gerar_sprites.py --raca vira-lata --cor caramelo            # 1 pet
    python3 tools/gerar_sprites.py --raca shih-tzu --cor "branco e dourado"   # pelo comprido (base)
    python3 tools/gerar_sprites.py --raca shih-tzu --cor "branco e dourado" --variacoes
                                                                              # pelo médio e curto, da base
    python3 tools/gerar_sprites.py --todas                                    # todas as bases que faltam
    python3 tools/gerar_sprites.py --todas --variacoes                        # e as variações que faltam
    python3 tools/gerar_sprites.py --raca poodle --cor branco --simular       # só mostra o prompt

Como funciona:
- Raças de pelo curto: uma imagem por cor (nível "natural").
- Raças de pelo longo, cacheado ou volumoso: a base tem o pelo "comprido". As variações "medio" e
  "curto" são feitas a partir da base (imagem de referência), na mesma pose e posição. Na tosa, o jogo
  mostra a versão curta por baixo e a comprida por cima, e apaga a comprida onde a criança corta.
- Vira-lata: usa o retrato aprovado em assets/caes/ como referência, para ser o mesmo cachorro.

Saída: assets/sprites/<raca>-<cor>-<nivel>-NN.png (nunca sobrescreve) e registro em assets/manifest.json.
Lê GEMINI_API_KEY, NANO_BANANA_MODEL e IMAGE_STYLE do .env. Cada imagem é cobrada na conta do Google.
"""
import argparse
import base64
import re
import sys
from concurrent.futures import CancelledError, ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # acha o comum.py
from comum import (RAIZ, Erro, achar_bloco, agora, chamar_api, exigir, imagem_b64, ler_env, ler_manifesto,
                   png_tem_alfa, salvar_json, slug, MANIFESTO)

PASTA = RAIZ / "assets" / "sprites"
MODELOS_COM_TRANSPARENCIA = {"gemini-nano-banana-3"}

# Mesmas raças e cores da lista RACAS em prototipos/jogo/index.html.
RACAS = {
    "vira-lata": ("cao", "curto", "um cachorro vira-lata brasileiro de porte médio, pelo curto e orelhas caídas", {
        "caramelo": "caramelo, com focinho e peito creme", "preto": "preta, com focinho e peito um pouco mais claros",
        "branco com manchas": "branca com manchas marrons", "cinza": "cinza, com focinho e peito cinza-claro",
        "marrom": "marrom-escura, com focinho e peito marrom-claro"}),
    "shih-tzu": ("cao", "longo", "um cachorro Shih Tzu pequeno, de focinho curto e orelhas longas", {
        "branco e dourado": "branca e dourada", "preto e branco": "branca com manchas pretas"}),
    "poodle": ("cao", "cacheado", "um cachorro Poodle pequeno, de pelo cacheado e orelhas longas", {
        "branco": "branca", "preto": "preta", "damasco": "cor de damasco (bege-alaranjado)"}),
    "yorkshire": ("cao", "longo", "um cachorro Yorkshire Terrier bem pequeno, de orelhas em pé e pelo liso", {
        "azul e dourado": "cinza-azulada no corpo e dourada na cabeça e nas patas"}),
    "spitz-alemao": ("cao", "volumoso", "um cachorro Spitz Alemão (lulu da Pomerânia) pequeno, de orelhas em pé, "
                     "rabo enrolado sobre as costas e pelo muito volumoso", {
        "laranja": "laranja", "creme": "creme", "branco": "branca"}),
    "golden-retriever": ("cao", "longo", "um cachorro Golden Retriever grande, de orelhas caídas", {
        "dourado": "dourada"}),
    "labrador": ("cao", "curto", "um cachorro Labrador grande, de pelo curto e orelhas caídas", {
        "amarelo": "amarela clara", "chocolate": "marrom-chocolate", "preto": "preta"}),
    "pinscher": ("cao", "curto", "um cachorro Pinscher miniatura, de orelhas em pé e patas finas", {
        "preto e fogo": "preta com marcas cor de fogo no focinho, no peito e nas patas"}),
    "dachshund-salsicha": ("cao", "curto", "um cachorro Dachshund (salsicha), de corpo comprido, patas curtas e "
                           "orelhas longas", {
        "avermelhado": "marrom-avermelhada", "preto e fogo": "preta com marcas cor de fogo"}),
    "pug": ("cao", "curto", "um cachorro Pug, de focinho achatado, rabo enrolado e orelhas pequenas", {
        "bege": "bege com o focinho e as orelhas pretos", "preto": "preta"}),
    "gato-vira-lata": ("gato", "curto", "um gato sem raça definida, de pelo curto", {
        "laranja": "laranja rajada", "cinza": "cinza", "preto": "preta", "branco": "branca"}),
    "gato-persa": ("gato", "longo", "um gato Persa, de rosto achatado e orelhas pequenas", {
        "branco": "branca", "creme": "creme", "cinza": "cinza"}),
    "bulldog-frances": ("cao", "curto", "um cachorro Bulldog Francês pequeno e forte, de focinho achatado, orelhas grandes em "
                        "pé como as de um morcego e rabo bem curtinho", {
        "tigrado": "tigrada escura, com peito branco", "creme": "creme"}),
    "pit-bull": ("cao", "curto", "um cachorro Pit Bull de porte médio, forte e muito simpático, de orelhas naturais, "
                 "dobradas para a frente, e rabo comprido", {
        "cinza": "cinza-azulada, com peito branco", "caramelo e branco": "caramelo, com peito, patas e focinho brancos"}),
    "maltes": ("cao", "longo", "um cachorro Maltês bem pequeno, de orelhas caídas e pelo liso e sedoso", {
        "branco": "branca"}),
    "border-collie": ("cao", "longo", "um cachorro Border Collie de porte médio, de orelhas semierguidas e rabo peludo", {
        "preto e branco": "preta, com o peito, o focinho, uma faixa na testa e as patas brancos",
        "marrom e branco": "marrom-chocolate, com o peito, o focinho, uma faixa na testa e as patas brancos"}),
    "gato-siames": ("gato", "curto", "um gato Siamês esguio, de olhos azuis e orelhas grandes", {
        "creme e marrom": "creme-clara, com o rosto, as orelhas, as patas e o rabo marrom-escuros"}),
    "gato-maine-coon": ("gato", "longo", "um gato Maine Coon grande, com tufos nas pontas das orelhas, juba no peito e rabo "
                        "muito peludo", {
        "marrom rajado": "marrom rajada de preto", "laranja": "laranja rajada"}),
    "gato-sphynx": ("gato", "curto", "um gato Sphynx, a raça sem pelo, de orelhas muito grandes, olhos grandes e pele macia "
                    "com dobrinhas", {
        "rosado": "pele rosada clara, sem pelo nenhum", "cinza": "pele cinza, sem pelo nenhum"}),
    "calopsita": ("calopsita", "curto", "uma calopsita, ave pequena de crista e bochechas redondas laranja", {
        "cinza": "cinza, com a cabeça amarela", "amarela": "amarelo-clara e branca"}),
    "periquito-australiano": ("periquito", "curto", "um periquito-australiano, avezinha de bico curto e rabo comprido, com risquinhos "
                              "nas asas e pintinhas na garganta", {
        "verde": "verde, com a cabeça amarela", "azul": "azul, com a cabeça branca"}),
    "hamster": ("hamster", "curto", "um hamster redondinho, de bochechas cheias, orelhas pequenas e rabo quase invisível", {
        "dourado": "dourada, com a barriga branca", "cinza": "cinza, com a barriga branca"}),
    "chinchila": ("chinchila", "curto", "uma chinchila, de pelo muito denso e macio, orelhas grandes e redondas e rabo peludo", {
        "cinza": "cinza-azulada, com a barriga branca"}),
    "coelho": ("coelho", "curto", "um coelho doméstico, de orelhas compridas em pé", {
        "branco": "branca", "marrom": "marrom, com peito e focinho creme", "cinza": "cinza, com peito cinza-claro"}),
    "porquinho-da-india": ("porquinho", "curto", "um porquinho-da-índia, de corpo comprido e redondinho, orelhas "
                           "pequenas e sem rabo", {
        "caramelo e branco": "caramelo com uma faixa branca", "três cores": "caramelo, branca e marrom-escura"}),
    "pato": ("pato", "curto", "um pato doméstico, de bico e patas laranja", {
        "branco": "branca", "marrom de cabeça verde": "marrom, com a cabeça verde e um anel branco no pescoço"}),
    "cobra": ("cobra", "curto", "uma jiboia mansinha e simpática, sem presas à mostra", {
        "marrom": "marrom-clara com manchas marrom-escuras", "dourada": "dourada com manchas alaranjadas"}),
}
# Exóticos: (cobertura do corpo, pose). Sem coleira: não é seguro para eles.
POSES = {
    "coelho": ("Pelagem", "sentado, com as quatro patas no chão"),
    "porquinho": ("Pelagem", "em pé sobre as quatro patinhas"),
    "pato": ("Plumagem", "em pé, com as asas fechadas"),
    "cobra": ("Pele", "enrolada em três voltas, com a cabeça erguida à esquerda"),
    "calopsita": ("Plumagem", "em pé no chão sobre os dois pés, com as asas fechadas e a crista levantada"),
    "periquito": ("Plumagem", "em pé no chão sobre os dois pés, com as asas fechadas"),
    "hamster": ("Pelagem", "em pé sobre as quatro patinhas"),
    "chinchila": ("Pelagem", "sentada sobre as patas de trás, com as patinhas da frente perto do peito e o rabo peludo para trás"),
}
NIVEIS = {
    "medio": "aparado de forma bem visível, com menos da metade do comprimento original, por igual no corpo todo: contorno "
             "liso e arredondado, sem mechas soltas nem franjas, orelhas e rabo nitidamente mais curtos e pernas "
             "mais finas; ainda macio como pelúcia. A diferença para a referência precisa saltar aos olhos",
    "curto": "tosado com máquina no corpo todo, com o pelo rente à pele, de poucos milímetros, como veludo: corpo, "
             "pescoço e pernas bem mais finos, orelhas finas e sem franjas, rabo fino, focinho e testa sem mechas "
             "compridas. Nenhum tufo aparece no contorno",
}
SEM_PELO = {"gato-sphynx"}
INFANTIL = ("O animal é uma fêmea, personagem de jogo para crianças pequenas: a barriga é lisa e toda coberta de pelo, "
            "de contorno contínuo, como num bicho de pelúcia.")
FUNDO = "Fundo totalmente transparente: só o animal, sem cenário, sem chão, sem sombra projetada e sem moldura."


# Poses do adestramento e do hotel, feitas a partir do desenho em pé. O jogo só as usa se vierem as três.
POSES_CAO = {
    "senta": "Ele está SENTADO, como um cachorro sentado de verdade: o bumbum no chão, as patas de trás dobradas ao lado do "
             "corpo, as patas da frente retas e apoiadas, as costas inclinadas e a cabeça alta.",
    "deita": "Ele está DEITADO de barriga no chão, na pose de esfinge: as patas da frente esticadas para a frente, bem "
             "formadas, os cotovelos no chão, as patas de trás dobradas ao lado do corpo e a cabeça erguida.",
    "pata": "Ele está SENTADO, com o bumbum no chão, e DANDO A PATA: uma pata da frente levantada e estendida para a "
            "esquerda, na altura do peito, com o cotovelo dobrado naturalmente. A outra pata da frente está reta e apoiada "
            "no chão. São só quatro patas. Ele olha para a esquerda, contente.",
    "dorme": "Ele está DORMINDO, deitado de barriga no chão, com a cabeça apoiada em cima das patas da frente, que estão "
             "esticadas para a frente. Os dois olhos estão bem FECHADOS, a boca está fechada e relaxada, sem mostrar a "
             "língua nem os dentes, e as orelhas estão caídas. As patas de trás estão dobradas ao lado do corpo e o rabo "
             "descansa no chão. Expressão tranquila de sono gostoso.",
}

POSES_GATO = {
    "deita": "Ele está DEITADO de barriga no chão, como um gato descansando: as patas da frente dobradas embaixo do peito ou "
             "um pouco à frente, as de trás dobradas ao lado do corpo, o rabo encostado no corpo e a cabeça erguida.",
    "dorme": "Ele está DORMINDO, deitado de barriga no chão, com a cabeça apoiada em cima das patas da frente. Os dois olhos "
             "estão bem FECHADOS, a boca está fechada e relaxada, as patas de trás estão dobradas ao lado do corpo e o rabo "
             "descansa junto do corpo. Expressão tranquila de sono gostoso.",
}


def poses_de(raca):
    return POSES_GATO if RACAS[raca][0] == "gato" else POSES_CAO


def prompt_pose(raca, pose, estilo):
    bicho, pele = "gato" if RACAS[raca][0] == "gato" else "cachorro", "sem pelo" if raca in SEM_PELO else "coberta de pelo"
    return (f"A imagem anexada mostra o {bicho} do jogo. Desenhe exatamente o MESMO {bicho}: mesma cor, orelhas, focinho, "
            f"coleira, proporções e acabamento, virado para a esquerda, de corpo inteiro, com anatomia correta de "
            f"{bicho}. {poses_de(raca)[pose]} O corpo inteiro aparece, com margem, e toca a parte de baixo da imagem. A barriga "
            f"é lisa e {pele}. Estilo: {estilo}. Fundo totalmente transparente: só o {bicho}, sem cenário, sem "
            f"chão e sem sombra projetada.")


# Recém-nascidos do parto: (animal, pelagem). O jogo escolhe pela cor da mãe.
FILHOTES = {(e, t): (b, c) for e, b in (("cao", "cachorro"), ("gato", "gato")) for t, c in (
    ("claro", "branca"), ("caramelo", "caramelo" if e == "cao" else "laranja rajada"), ("escuro", "preta"))}


def prompt_filhote(animal, cor, estilo):
    return (f"Um filhote de {animal} RECÉM-NASCIDO, com poucas horas de vida, pelagem {cor}, curtinha e fina. Ele é um bebê de "
            f"verdade, muito pequeno, e não um filhote crescido: olhos completamente FECHADOS, orelhas minúsculas dobradas e "
            f"coladas na cabeça, focinho curto, redondo e rosado, cabeça grande para o corpo, corpo rechonchudo e comprido como "
            f"um pãozinho, patinhas bem curtas que ainda não ficam em pé e rabo curto e fino. Ele está deitado de barriga no "
            f"chão, visto de lado, virado para a esquerda, limpo, seco e tranquilo, com a boca fechada. Sem coleira, sem sangue "
            f"e sem mais nenhum animal. O corpo inteiro aparece, com margem. Personagem de jogo para crianças pequenas. Estilo: "
            f"{estilo}. {FUNDO}")


def niveis_de(pelo):
    return ["natural"] if pelo == "curto" else ["comprido", "medio", "curto"]


def nome_base(raca, cor, nivel):
    return f"{raca}-{slug(cor)}-{nivel}"


def existentes(raca, cor, nivel):
    base = nome_base(raca, cor, nivel)
    return sorted((p for p in PASTA.glob(f"{base}-*.png") if re.fullmatch(rf"{base}-\d+\.png", p.name)),
                  key=lambda p: int(p.stem.rsplit("-", 1)[1]))


def proximo(raca, cor, nivel):
    feitos = existentes(raca, cor, nivel)
    n = int(feitos[-1].stem.rsplit("-", 1)[1]) + 1 if feitos else 1
    return PASTA / f"{nome_base(raca, cor, nivel)}-{n:02d}.png"


def prompt_base(raca, cor, estilo):
    esp, pelo, animal, cores = RACAS[raca]
    if esp in POSES:
        cobertura, pose = POSES[esp]
        return (f"Ilustração de corpo inteiro de {animal}. {cobertura} {cores[cor]}. Vista de lado (perfil), {pose}, "
                f"virado para a esquerda, com a cabeça levemente voltada para quem olha e expressão alegre e "
                f"simpática. Sem coleira e sem acessórios. O corpo inteiro aparece, com uma pequena margem, e toca a "
                f"parte de baixo da imagem. Personagem de jogo para crianças pequenas, fofo e nada assustador. "
                f"Estilo: {estilo}. {FUNDO}")
    coleira = "azul" if esp == "gato" else "vermelha"
    pelo_txt = "" if pelo == "curto" else " Pelo comprido, cheio e solto, ainda sem tosa."
    return (f"Ilustração de corpo inteiro de {animal}. Pelagem {cores[cor]}. Vista de lado (perfil), em pé sobre "
            f"as quatro patas, virado para a esquerda, com a cabeça levemente voltada para quem olha e expressão "
            f"alegre e simpática. Coleira {coleira} com uma medalhinha dourada lisa. O corpo inteiro aparece, das "
            f"orelhas à ponta do rabo, com uma pequena margem, e as patas tocam a parte de baixo da imagem."
            f"{pelo_txt} {INFANTIL.replace('coberta de pelo', 'sem pelo') if raca in SEM_PELO else INFANTIL} Estilo: {estilo}. {FUNDO}")


def prompt_variacao(nivel, estilo):
    return (f"A imagem anexada é a referência. Desenhe exatamente o mesmo animal, na mesma pose, no mesmo tamanho e "
            f"na mesma posição dentro da imagem, com a mesma coleira e as mesmas cores. Mude apenas o pelo: "
            f"{NIVEIS[nivel]}. {INFANTIL} Estilo: {estilo}. {FUNDO}")


def gerar(chave, modelo, tamanho, prompt, referencia):
    entrada = ([imagem_b64(referencia)] if referencia else []) + [{"type": "text", "text": prompt}]
    corpo = {"model": modelo, "input": entrada,
             "response_format": {"type": "image", "mime_type": "image/png", "background": "transparent",
                                 "aspect_ratio": "4:3", "image_size": tamanho}}
    dados = base64.b64decode(achar_bloco(chamar_api(chave, corpo), "image")["data"])
    if not png_tem_alfa(dados):
        raise Erro("A imagem veio sem transparência. Parei aqui para não gastar com as outras.")
    return dados


def tarefas(args):
    """Lista de (raca, cor, nivel) a gerar, na ordem: bases antes das variações."""
    if args.todas:
        pares = [(r, c) for r, d in RACAS.items() for c in d[3]]
    else:
        if args.raca not in RACAS:
            raise Erro(f"Raça desconhecida: {args.raca}. Opções: {', '.join(RACAS)}")
        cores = RACAS[args.raca][3]
        if args.cor not in cores:
            raise Erro(f"Cor desconhecida para {args.raca}: {args.cor}. Opções: {', '.join(cores)}")
        pares = [(args.raca, args.cor)]
    lista = []
    for raca, cor in pares:
        niveis = niveis_de(RACAS[raca][1])
        base = niveis[0]
        if not args.variacoes:
            if args.todas and existentes(raca, cor, base):
                continue
            lista.append((raca, cor, base))
        else:
            if not existentes(raca, cor, base) and not args.todas:
                raise Erro(f"Gere a base de {raca} {cor} antes das variações.")
            if args.todas and not existentes(raca, cor, base):
                lista.append((raca, cor, base))
            for nivel in niveis[1:]:
                if args.todas and existentes(raca, cor, nivel):
                    continue
                lista.append((raca, cor, nivel))
    return lista


def referencia_para(raca, cor, nivel):
    if nivel in NIVEIS:
        return existentes(raca, cor, "comprido")[-1]
    if raca == "vira-lata":
        retrato = RAIZ / "assets" / "caes" / f"vira-lata-{slug(cor)}-01.png"
        return retrato if retrato.exists() else None
    return None


def gerar_poses(args):
    """Confira cada imagem antes de usar: barriga lisa, quatro patas e o tamanho da cabeça igual ao do desenho em pé.
    Se a cabeça sair maior ou menor, acerte "escala" na entrada do manifesto (ex.: 0.91)."""
    pares = [(r, c) for r, d in RACAS.items() if d[0] in ("cao", "gato") for c in d[3]
             if args.todas or (r == args.raca and args.cor in (None, c))]
    if not pares:
        raise Erro("Informe --raca de um cão ou gato (com --cor, refaz só aquela), ou use --todas.")
    lista = [(r, c, n) for r, c in pares for n in poses_de(r)
             if args.pose in (None, n) and (args.cor or not existentes(r, c, f"pose-{n}"))]
    if args.listar or args.simular:
        env = ler_env() if args.simular else {}
        for r, c, n in lista:
            print(f"[{r} / {c} / {n}]" + (f" {prompt_pose(r, n, exigir(env, 'IMAGE_STYLE').rstrip('. '))}" if args.simular else ""))
        print(f"{len(lista)} imagens seriam geradas.")
        return
    env = ler_env()
    estilo, chave = exigir(env, "IMAGE_STYLE").rstrip(". "), exigir(env, "GEMINI_API_KEY")
    modelo, manifesto = args.modelo or exigir(env, "NANO_BANANA_MODEL"), ler_manifesto()
    if modelo not in MODELOS_COM_TRANSPARENCIA:
        raise Erro(f"O modelo {modelo} não gera fundo transparente.")
    refs = {(r, c): (existentes(r, c, niveis_de(RACAS[r][1])[0]) or [None])[-1] for r, c, _ in lista}
    if None in refs.values():
        raise Erro("Falta a base (o desenho em pé) de: " + ", ".join(f"{r} {c}" for (r, c), v in refs.items() if not v))
    falhas = []
    with ThreadPoolExecutor(3) as grupo:  # três pedidos por vez; só aqui, em ordem, se grava o manifesto
        pedidos = [(r, c, n, grupo.submit(gerar, chave, modelo, args.tamanho, prompt_pose(r, n, estilo), refs[r, c]))
                   for r, c, n in lista]
        for r, c, n, pedido in pedidos:
            try:
                dados = pedido.result()
            except Erro as e:
                falhas.append(f"{r} / {c} / {n}: {e}")
                for p in pedidos:
                    p[3].cancel()  # não gasta com os que ainda não começaram
                continue
            except CancelledError:
                continue
            arquivo = proximo(r, c, f"pose-{n}")
            arquivo.write_bytes(dados)
            manifesto["imagens"].append({
                "arquivo": arquivo.relative_to(RAIZ).as_posix(), "tipo": "pose", "raca": r, "cor": c, "pose": n,
                "escala": 1, "referencia": refs[r, c].relative_to(RAIZ).as_posix(), "modelo": modelo,
                "tamanho": args.tamanho, "proporcao": "4:3", "transparente": True, "gerada_em": agora(),
                "prompt": prompt_pose(r, n, estilo),
            })
            salvar_json(MANIFESTO, manifesto)
            print(f"{r} / {c} / {n}: {arquivo.relative_to(RAIZ)}", flush=True)
    if falhas:
        raise Erro("Parei nestas: " + "; ".join(falhas))
    print("Pronto. Depois rode: python3 tools/otimizar_retratos.py")


def gerar_filhotes(args):
    lista = [(e, t) for e, t in FILHOTES if not existentes("filhote-" + e, t, "nasceu")]
    env = ler_env()
    estilo, chave = exigir(env, "IMAGE_STYLE").rstrip(". "), exigir(env, "GEMINI_API_KEY")
    modelo, manifesto = args.modelo or exigir(env, "NANO_BANANA_MODEL"), ler_manifesto()
    for e, t in lista:
        prompt = prompt_filhote(*FILHOTES[e, t], estilo)
        if args.simular or args.listar:
            print(f"[filhote / {e} / {t}] {prompt if args.simular else ''}")
            continue
        arquivo = proximo("filhote-" + e, t, "nasceu")
        arquivo.write_bytes(gerar(chave, modelo, args.tamanho, prompt, None))
        manifesto["imagens"].append({
            "arquivo": arquivo.relative_to(RAIZ).as_posix(), "tipo": "filhote", "esp": e, "tom": t, "modelo": modelo,
            "tamanho": args.tamanho, "proporcao": "4:3", "transparente": True, "gerada_em": agora(), "prompt": prompt})
        salvar_json(MANIFESTO, manifesto)
        print(f"filhote / {e} / {t}: {arquivo.relative_to(RAIZ)}", flush=True)
    print(f"{len(lista)} imagens.")


def main():
    p = argparse.ArgumentParser(description="Gera os pets de corpo inteiro com o Nano Banana.")
    p.add_argument("--raca", help="raça: " + ", ".join(RACAS))
    p.add_argument("--cor", help="cor da raça (entre aspas se tiver espaço)")
    p.add_argument("--variacoes", action="store_true", help="gera pelo médio e curto a partir da base")
    p.add_argument("--poses", action="store_true", help="sentado, deitado, dando a pata e dormindo, a partir da base (gatos: só deitado e dormindo)")
    p.add_argument("--filhotes", action="store_true", help="os recém-nascidos do parto que faltam")
    p.add_argument("--pose", choices=list(POSES_CAO), help="com --poses, gera só esta")
    p.add_argument("--todas", action="store_true", help="todas as raças e cores que faltam")
    p.add_argument("--listar", action="store_true", help="mostra o que existe e o que falta, sem gastar")
    p.add_argument("--simular", action="store_true", help="mostra os prompts sem chamar a API")
    p.add_argument("--modelo", help="usa este modelo em vez do NANO_BANANA_MODEL do .env")
    p.add_argument("--tamanho", default="1K", choices=["1K", "2K", "4K"], help="padrão: 1K")
    args = p.parse_args()

    if args.filhotes:
        return gerar_filhotes(args)
    if args.poses:
        return gerar_poses(args)
    if args.listar or not (args.todas or args.raca):
        falta = 0
        for raca, (esp, pelo, _, cores) in RACAS.items():
            for cor in cores:
                estado = []
                for nivel in niveis_de(pelo):
                    ok = bool(existentes(raca, cor, nivel))
                    falta += not ok
                    estado.append(f"{nivel}:{'ok' if ok else '--'}")
                print(f"{raca:20} {cor:20} {'  '.join(estado)}")
        print(f"\nFaltam {falta} imagens.")
        return
    if not args.todas and not args.cor:
        p.error("informe --cor junto com --raca (ou use --todas)")

    env = ler_env()
    estilo = exigir(env, "IMAGE_STYLE").rstrip(". ")
    modelo = args.modelo or exigir(env, "NANO_BANANA_MODEL")
    lista = tarefas(args)
    if not lista:
        print("Nada a gerar: tudo já existe. Use --listar para conferir.")
        return

    if args.simular:
        for raca, cor, nivel in lista:
            ref = None if nivel == niveis_de(RACAS[raca][1])[0] else "(base comprido)"
            ref = ref or (referencia_para(raca, cor, nivel) and "assets/caes/ (retrato)")
            prompt = prompt_variacao(nivel, estilo) if nivel in NIVEIS else prompt_base(raca, cor, estilo)
            print(f"[{raca} / {cor} / {nivel}] {modelo}, {args.tamanho}, referência: {ref or 'nenhuma'}\n{prompt}\n")
        print(f"{len(lista)} imagens seriam geradas.")
        return

    if modelo not in MODELOS_COM_TRANSPARENCIA:
        raise Erro(f"O modelo {modelo} não gera fundo transparente. Use --modelo "
                   f"{min(MODELOS_COM_TRANSPARENCIA)} ou troque NANO_BANANA_MODEL no .env.")
    chave = exigir(env, "GEMINI_API_KEY")
    manifesto = ler_manifesto()
    PASTA.mkdir(parents=True, exist_ok=True)
    print(f"Vou gerar {len(lista)} imagens.")
    for raca, cor, nivel in lista:
        ref = referencia_para(raca, cor, nivel)
        prompt = prompt_variacao(nivel, estilo) if nivel in NIVEIS else prompt_base(raca, cor, estilo)
        if raca == "vira-lata" and ref and nivel == "natural":
            prompt = ("A imagem anexada mostra o cachorro do jogo. Desenhe o MESMO cachorro (mesma cor, manchas, "
                      "orelhas, coleira e jeito), agora de corpo inteiro. " + prompt)
        print(f"Gerando {raca} / {cor} / {nivel}...", flush=True)
        dados = gerar(chave, modelo, args.tamanho, prompt, ref)
        arquivo = proximo(raca, cor, nivel)
        arquivo.write_bytes(dados)
        manifesto["imagens"].append({
            "arquivo": arquivo.relative_to(RAIZ).as_posix(), "tipo": "sprite", "raca": raca, "cor": cor,
            "nivel": nivel, "referencia": ref.relative_to(RAIZ).as_posix() if ref else None,
            "modelo": modelo, "tamanho": args.tamanho, "proporcao": "4:3", "transparente": True,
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
