"""Funções comuns aos scripts que usam a API do Gemini (imagens e vozes).

Só usa a biblioteca padrão do Python. A chave nunca aparece em mensagens de erro.
"""
import base64
import json
import os
import re
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MANIFESTO = RAIZ / "assets" / "manifest.json"
API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
API_REVISAO = "2026-05-20"


class Erro(Exception):
    """Problema que o usuário consegue entender e resolver."""


def ler_env(obrigatorio=True):
    caminho = RAIZ / ".env"
    if not caminho.exists():
        if not obrigatorio:
            return {}
        raise Erro("Arquivo .env não encontrado. Crie com: cp .env.example .env")
    valores = {}
    for linha in caminho.read_text(encoding="utf-8").splitlines():
        linha = linha.strip()
        if not linha or linha.startswith("#") or "=" not in linha:
            continue
        nome, valor = linha.split("=", 1)
        valor = valor.strip()
        aspas = re.match(r"""(["'])(.*?)\1""", valor)
        valores[nome.strip()] = aspas.group(2) if aspas else re.split(r"\s+#", valor)[0]
    return valores


def exigir(env, nome):
    if not env.get(nome):
        raise Erro(f"Preencha {nome} no .env.")
    return env[nome]


def slug(texto):
    import unicodedata
    t = unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def agora():
    return datetime.now().astimezone().isoformat(timespec="seconds")


def ler_manifesto():
    if not MANIFESTO.exists():
        return {"imagens": []}
    try:
        manifesto = json.loads(MANIFESTO.read_text(encoding="utf-8"))
        manifesto["imagens"].append  # confere o formato antes de gastar com a API
    except (ValueError, KeyError, TypeError, AttributeError) as e:
        raise Erro(f"{MANIFESTO} está com formato inválido. Corrija antes de gerar.") from e
    return manifesto


def salvar_json(caminho, dados):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    tmp = caminho.with_suffix(caminho.suffix + ".tmp")
    tmp.write_text(json.dumps(dados, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, caminho)


def chamar_api(chave, corpo, timeout=300, esperas=(10, 30, 60, 60)):
    """Chama a API. Se ela pedir para esperar (limite de uso ou servidor cheio), tenta de novo."""
    for espera in (*esperas, None):
        pedido = urllib.request.Request(
            API_URL,
            data=json.dumps(corpo).encode("utf-8"),
            headers={"Content-Type": "application/json", "Api-Revision": API_REVISAO, "x-goog-api-key": chave},
        )
        try:
            with urllib.request.urlopen(pedido, timeout=timeout) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and espera is not None:
                print(f"  a API pediu para esperar (HTTP {e.code}); tento de novo em {espera} s...", flush=True)
                time.sleep(espera)
                continue
            detalhe = e.read().decode("utf-8", "replace").replace(chave, "<chave>")
            raise Erro(f"A API recusou o pedido (HTTP {e.code}): {detalhe[:800]}") from e
        except (urllib.error.URLError, TimeoutError) as e:
            raise Erro(f"Sem resposta da API: {e}") from e


def achar_bloco(resposta, tipo):
    """Procura o primeiro bloco {"type": tipo, "data": ...} em qualquer lugar da resposta."""
    direto = resposta.get(f"output_{tipo}") or {}
    if isinstance(direto, dict) and direto.get("data"):
        return direto
    pilha = [resposta]
    while pilha:
        item = pilha.pop(0)
        if isinstance(item, dict):
            if item.get("type") == tipo and item.get("data"):
                return item
            pilha.extend(item.values())
        elif isinstance(item, list):
            pilha.extend(item)
    raise Erro(
        f"A API respondeu sem {tipo} (o pedido pode ter sido recusado). "
        f"Status: {resposta.get('status')}; campos: {sorted(resposta)}"
    )


def imagem_b64(caminho):
    dados = Path(caminho).read_bytes()
    mime = "image/webp" if str(caminho).endswith(".webp") else "image/png"
    return {"type": "image", "mime_type": mime, "data": base64.b64encode(dados).decode()}


def png_tem_alfa(dados):
    # O byte 25 do PNG é o tipo de cor: 4 e 6 têm canal alfa.
    return dados.startswith(b"\x89PNG\r\n\x1a\n") and dados[25] in (4, 6)
