# Vida de Vet

Jogo 2D de clínica veterinária e pet shop, online, jogado no navegador (PC, celular e tablet, sem instalar nada), para crianças a partir de 6 anos. Textos e falas em português do Brasil.

O plano completo, com todas as decisões e as entregas, está em `docs/plano.md`. Leia antes de mudanças grandes.

## Estado atual

- `prototipos/entrega-1/index.html`: protótipo jogável, um arquivo só (HTML + CSS + JS puro, canvas 2D). Recepção, ficha, preço, banho em etapas (chuveiro, shampoo, escova, secador), troco, avaliação de 1 a 5 estrelas, três vozes (narrador, tutora, tutor) via speechSynthesis.
- Próxima entrega: Entrega 2 (tosa com desfazer e variedade de animais).
- Produção futura: Phaser (TypeScript) no cliente + Nakama no servidor (Docker no WSL).

## Regras do projeto

- **Público de 6 anos:** frases curtas, contas simples, nada assustador. Cirurgia sem sangue explícito.
- **Marcas:** todos os produtos (shampoo, ração etc.) têm nomes inventados, sem semelhança com marcas reais.
- **Personagens e arte originais:** nunca copiar personagens, logos ou visuais de outros jogos ou marcas.
- **ECA Digital (Lei 15.211/2025):** sem caixas de recompensa, sem publicidade dirigida a crianças, compras só em área dos pais. Monetização está só documentada, não implementar sem pedido explícito.
- **Segredos:** chaves ficam só no `.env` (ignorado pelo Git). Nunca colocar chave em código que vai para o navegador. Nunca commitar `.env`.
- **Concordância de gênero** nas falas (tutora/tutor, pet macho/fêmea).

## Imagens (Nano Banana / Gemini)

- Configuração em `.env` (modelo em `.env.example`): `GEMINI_API_KEY`, `NANO_BANANA_MODEL`, `IMAGE_STYLE`.
- Modelo: `gemini-nano-banana-3`, o único Nano Banana que gera fundo transparente. Os scripts recusam os outros antes de chamar a API.
- As imagens são geradas **offline**, por scripts no computador (pasta `tools/`), e salvas em pastas fixas dentro de `assets/` (ex.: `assets/caes/`). O jogo só carrega os arquivos prontos. Não há variável para mudar a pasta.
- A chave fica só no `.env` do computador do Pedro. Na versão web do Claude Code, não gere imagens: ajuste o script e diga qual comando rodar.
- Toda imagem usa o `IMAGE_STYLE` como base, para manter uma identidade visual única (animação 3D, fofo, expressivo).
- Para personagens que precisam se repetir (o mesmo cachorro em poses diferentes), usar uma imagem de referência aprovada e pedir variações a partir dela.
- Formato final: PNG ou WebP com fundo transparente quando for sprite; manter um `assets/manifest.json` com o prompt e o modelo usados em cada imagem.

## Como testar

Rode o servidor na **raiz** do repositório, para que os protótipos alcancem a pasta `assets/`:

```bash
python3 -m http.server 8000
# abrir http://localhost:8000/prototipos/entrega-1/ no navegador
```

Dentro do protótipo, as imagens ficam em `../../assets/...`.

## Git

- Commits pequenos, mensagens em português, uma entrega ou ajuste por commit.
