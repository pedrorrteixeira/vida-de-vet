#!/usr/bin/env python3
"""Gera retratos de cachorros vira-lata com o Nano Banana (API do Gemini).

Uso, a partir da raiz do repositório:
    python3 tools/gerar_caes.py caramelo            # uma cor
    python3 tools/gerar_caes.py preto cinza         # algumas cores
    python3 tools/gerar_caes.py --todas             # as 5 cores
    python3 tools/gerar_caes.py caramelo --simular  # só mostra o prompt, sem gastar

Lê GEMINI_API_KEY, NANO_BANANA_MODEL e IMAGE_STYLE do .env. Cada imagem vai para
assets/caes/ com um número novo (nada é sobrescrito) e o prompt enviado fica em
assets/manifest.json. Cada imagem gerada é cobrada na conta do Google.

Só usa a biblioteca padrão do Python.
"""
import argparse
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTA_CAES = RAIZ / "assets" / "caes"
MANIFESTO = RAIZ / "assets" / "manifest.json"

API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
API_REVISAO = "2026-05-20"

# Os outros modelos Nano Banana só devolvem imagem com fundo opaco (dez/2026).
MODELOS_COM_TRANSPARENCIA = {"gemini-nano-banana-3"}

# Mesmas cores do vira-lata (lista VL) em prototipos/jogo/index.html.
CORES = {
    "caramelo": "caramelo, com o corpo #d79a52, focinho e peito creme #f4dab3 e orelhas #a8692f",
    "preto": "preta, com o corpo #2e2724, focinho e peito #5d504a e orelhas #1c1715",
    "branco-com-manchas": "branca com manchas marrons, com o corpo #f3eee6, focinho e peito "
                          "#ffffff, orelhas #7a5638 e manchas #8a6240",
    "cinza": "cinza, com o corpo #8f9196, focinho e peito #cfd0d4 e orelhas #5f6166",
    "marrom": "marrom, com o corpo #7b4f2c, focinho e peito #b98a5e e orelhas #4f3119",
}

PROMPT = (
    "Retrato de um cachorro vira-lata brasileiro, de porte médio, pelo curto e orelhas caídas, "
    "com coleira vermelha e uma medalhinha dourada lisa. "
    "Pelagem {pelagem}. "
    "Enquadramento de cabeça e peito, em leve três quartos, olhando para a câmera, com expressão "
    "alegre e simpática; a cabeça e as orelhas aparecem inteiras, com uma pequena margem. "
    "Estilo: {estilo}. "
    "Fundo totalmente transparente: só o cachorro, sem cenário, sem chão, sem sombra projetada "
    "e sem moldura."
)


class Erro(Exception):
    """Problema que o usuário consegue entender e resolver."""


def ler_env(caminho):
    if not caminho.exists():
        raise Erro("Arquivo .env não encontrado. Crie com: cp .env.example .env")
    valores = {}
    for linha in caminho.read_text(encoding="utf-8").splitlines():
        linha = linha.strip()
        if not linha or linha.startswith("#") or "=" not in linha:
            continue
        nome, valor = linha.split("=", 1)
        valor = valor.strip()
        entre_aspas = re.match(r"""(["'])(.*?)\1""", valor)
        valor = entre_aspas.group(2) if entre_aspas else re.split(r"\s+#", valor)[0]
        valores[nome.strip()] = valor
    return valores


def exigir(env, nome):
    if not env.get(nome):
        raise Erro(f"Preencha {nome} no .env.")
    return env[nome]


def ler_manifesto():
    if not MANIFESTO.exists():
        return {"imagens": []}
    try:
        manifesto = json.loads(MANIFESTO.read_text(encoding="utf-8"))
        manifesto["imagens"].append  # confere o formato antes de gastar com a API
    except (ValueError, KeyError, TypeError, AttributeError) as e:
        raise Erro(f"{MANIFESTO} está com formato inválido. Corrija antes de gerar.") from e
    return manifesto


def salvar_manifesto(manifesto):
    MANIFESTO.parent.mkdir(parents=True, exist_ok=True)
    temporario = MANIFESTO.with_suffix(".json.tmp")
    temporario.write_text(json.dumps(manifesto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(temporario, MANIFESTO)


def proximo_arquivo(cor):
    numeros = [
        int(m.group(1))
        for p in PASTA_CAES.glob("vira-lata-*.png")
        if (m := re.fullmatch(rf"vira-lata-{cor}-(\d+)\.png", p.name))
    ]
    return PASTA_CAES / f"vira-lata-{cor}-{max(numeros, default=0) + 1:02d}.png"


def achar_imagem(resposta):
    saida = resposta.get("output_image") or {}
    if saida.get("data"):
        return saida["data"]
    for passo in resposta.get("steps") or []:
        for parte in passo.get("content") or []:
            if parte.get("type") == "image" and parte.get("data"):
                return parte["data"]
    raise Erro(
        "A API respondeu sem imagem (o pedido pode ter sido recusado). "
        f"Status: {resposta.get('status')}; campos: {sorted(resposta)}"
    )


def pedir_imagem(chave, modelo, prompt, formato):
    corpo = {
        "model": modelo,
        "input": [{"type": "text", "text": prompt}],
        "response_format": formato,
    }
    pedido = urllib.request.Request(
        API_URL,
        data=json.dumps(corpo).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Api-Revision": API_REVISAO,
            "x-goog-api-key": chave,
        },
    )
    try:
        with urllib.request.urlopen(pedido, timeout=300) as r:
            resposta = json.load(r)
    except urllib.error.HTTPError as e:
        detalhe = e.read().decode("utf-8", "replace").replace(chave, "<chave>")
        raise Erro(f"A API recusou o pedido (HTTP {e.code}): {detalhe[:800]}") from e
    except (urllib.error.URLError, TimeoutError) as e:
        raise Erro(f"Sem resposta da API: {e}") from e
    return base64.b64decode(achar_imagem(resposta))


def png_tem_alfa(dados):
    # O byte 25 do PNG é o tipo de cor: 4 e 6 têm canal alfa.
    return dados.startswith(b"\x89PNG\r\n\x1a\n") and dados[25] in (4, 6)


def main():
    p = argparse.ArgumentParser(description="Gera retratos de vira-latas com o Nano Banana.")
    p.add_argument("cores", nargs="*", metavar="cor", help="cores: " + ", ".join(CORES))
    p.add_argument("--todas", action="store_true", help="gera as 5 cores")
    p.add_argument("--modelo", help="usa este modelo em vez do NANO_BANANA_MODEL do .env")
    p.add_argument("--tamanho", default="1K", choices=["1K", "2K", "4K"], help="padrão: 1K")
    p.add_argument("--simular", action="store_true", help="mostra os prompts sem chamar a API")
    args = p.parse_args()

    desconhecidas = [c for c in args.cores if c not in CORES]
    if desconhecidas:
        p.error(f"cor desconhecida: {', '.join(desconhecidas)}. Opções: {', '.join(CORES)}")
    cores = list(CORES) if args.todas else list(dict.fromkeys(args.cores))
    if not cores:
        p.error("informe ao menos uma cor, ou --todas")

    env = ler_env(RAIZ / ".env")
    estilo = exigir(env, "IMAGE_STYLE").rstrip(". ")
    modelo = args.modelo or exigir(env, "NANO_BANANA_MODEL")
    prompts = {cor: PROMPT.format(pelagem=CORES[cor], estilo=estilo) for cor in cores}

    if args.simular:
        for cor, prompt in prompts.items():
            print(f"[{cor}] {modelo}, {args.tamanho}\n{prompt}\n")
        return

    if modelo not in MODELOS_COM_TRANSPARENCIA:
        raise Erro(
            f"O modelo {modelo} não gera fundo transparente. Use "
            f"--modelo {min(MODELOS_COM_TRANSPARENCIA)} ou troque NANO_BANANA_MODEL no .env."
        )
    chave = exigir(env, "GEMINI_API_KEY")
    manifesto = ler_manifesto()
    PASTA_CAES.mkdir(parents=True, exist_ok=True)
    formato = {
        "type": "image",
        "mime_type": "image/png",
        "background": "transparent",
        "aspect_ratio": "1:1",
        "image_size": args.tamanho,
    }

    for cor, prompt in prompts.items():
        print(f"Gerando {cor} com {modelo} ({args.tamanho})...", flush=True)
        dados = pedir_imagem(chave, modelo, prompt, formato)
        arquivo = proximo_arquivo(cor)
        arquivo.write_bytes(dados)
        transparente = png_tem_alfa(dados)
        manifesto["imagens"].append({
            "arquivo": arquivo.relative_to(RAIZ).as_posix(),
            "tipo": "cao",
            "raca": "vira-lata",
            "cor": cor,
            "modelo": modelo,
            "tamanho": args.tamanho,
            "proporcao": formato["aspect_ratio"],
            "transparente": transparente,
            "gerada_em": datetime.now().astimezone().isoformat(timespec="seconds"),
            "prompt": prompt,
        })
        salvar_manifesto(manifesto)
        print(f"  salva em {arquivo.relative_to(RAIZ)}")
        if not transparente:
            raise Erro("A imagem veio sem transparência. Parei aqui para não gastar com as outras.")


if __name__ == "__main__":
    try:
        main()
    except Erro as e:
        sys.exit(f"Erro: {e}")
