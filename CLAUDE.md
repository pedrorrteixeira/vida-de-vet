# Vida de Vet

Jogo 2D de clínica veterinária e pet shop, online, jogado no navegador (PC, celular e tablet, sem instalar nada), para crianças a partir de 6 anos. Textos e falas em português do Brasil.

O plano completo, com todas as decisões e as entregas, está em `docs/plano.md`. Leia antes de mudanças grandes.

## Estado atual

O protótipo fica em **uma pasta só, que evolui**: `prototipos/jogo/index.html` (um arquivo, HTML + CSS + JS puro, canvas 2D). Cada entrega concluída vira uma etiqueta (tag) no Git: `entrega-1`, `entrega-2`… Para ver uma versão antiga: `git checkout entrega-1`. Não crie pastas novas por entrega.

O que o protótipo tem hoje (até a Entrega 2):
- Recepção, ficha (escrever o nome do pet), preço com faixa por porte e serviço, troco e avaliação de 1 a 5 estrelas.
- Banho em etapas: chuveiro, shampoo, escova, secador.
- Três vozes (narrador, tutora, tutor) via speechSynthesis.
- 10 raças de cães e 2 de gatos, desenhadas por parâmetros (lista `RACAS`: porte, pelo, orelha, focinho, rabo, cores).
- Retratos do Nano Banana na recepção para o vira-lata (`assets/caes/web/*.webp`; `RETRATOS` diz quais espelhar).
- Gatos: medidor de estresse no banho; água ou secador demais assustam e tiram estrela.
- Tosa para pelo longo, cacheado ou volumoso: foto do corte (`CORTES`), máquina (curto) e tesoura (médio, proporcional ao pelo da raça), Desfazer, Recomeçar, "Sugerir outro corte" (o tutor aceita 70% das vezes). "Igual à foto" vai de 0% (como chegou) a 100%.
- `?raca=Poodle` força uma raça; `?teste` expõe `window.__vdv` para testes automáticos.

- Próxima entrega: Entrega 3 (um dia de trabalho: fila de clientes, custos, jornada de 8 horas, salvar e continuar).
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
# abrir http://localhost:8000/prototipos/jogo/ no navegador
```

Dentro do protótipo, as imagens ficam em `../../assets/...`.

## Git

- Commits pequenos, mensagens em português, uma entrega ou ajuste por commit.
- Ao concluir uma entrega: `git tag -a entrega-N -m "Entrega N: ..."` e `git push origin entrega-N`.
