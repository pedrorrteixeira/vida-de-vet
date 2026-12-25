#!/usr/bin/env python3
"""Cria versões leves (WebP) das imagens para o jogo, mantendo os PNG originais.

Uso, a partir da raiz do repositório:
    python3 tools/otimizar_retratos.py            # converte o que ainda não tem WebP
    python3 tools/otimizar_retratos.py --refazer  # refaz todos

Pastas tratadas (originais -> versões leves, com transparência):
    assets/caes/*.png     -> assets/caes/web/*.webp     (retratos, 512x512)
    assets/sprites/*.png  -> assets/sprites/web/*.webp  (corpo inteiro, 800 px de largura)
    assets/casos/*.png    -> assets/casos/web/*.webp    (lupa das consultas, 480x480)
Não chama nenhuma API e não gasta créditos.

Precisa do Pillow:  pip install pillow
"""
import argparse
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTAS = {"caes": (512, 512), "sprites": (800, None), "casos": (480, 480)}  # (largura, altura); None = mantém a proporção


def main():
    p = argparse.ArgumentParser(description="Converte as imagens PNG para WebP leve.")
    p.add_argument("--refazer", action="store_true", help="refaz os WebP que já existem")
    args = p.parse_args()
    try:
        from PIL import Image
    except ImportError:
        sys.exit("Erro: instale o Pillow com: pip install pillow")

    feitos = 0
    for pasta, (largura, altura) in PASTAS.items():
        origem = RAIZ / "assets" / pasta
        destino = origem / "web"
        for png in sorted(origem.glob("*.png")):
            webp = destino / (png.stem + ".webp")
            if webp.exists() and not args.refazer:
                continue
            destino.mkdir(parents=True, exist_ok=True)
            with Image.open(png) as im:
                im = im.convert("RGBA")
                h = altura or round(im.height * largura / im.width)
                im.resize((largura, h), Image.LANCZOS).save(webp, "WEBP", quality=82, method=6)
            print(f"{png.relative_to(RAIZ)} ({png.stat().st_size // 1024} KB) -> "
                  f"{webp.relative_to(RAIZ)} ({webp.stat().st_size // 1024} KB)")
            feitos += 1
    if not feitos:
        print("Nada para converter. Use --refazer para refazer todos.")


if __name__ == "__main__":
    main()
