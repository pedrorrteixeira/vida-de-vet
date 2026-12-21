# Vida de Vet

Jogo 2D de clínica veterinária, online, jogado no navegador (PC, celular e tablet, sem instalar nada), para crianças a partir de 6 anos.

O jogador abre e administra a própria clínica: escolhe o imóvel, tira as licenças, atende os clientes, dá banho, tosa e cuida dos animais, e faz o negócio crescer.

> **Vida de Vet** é o nome provisório. Antes de usar como marca, consultar o INPI (classe de jogos e software) e a disponibilidade do domínio.

## Plano

O plano completo, com as decisões e as entregas, está em [`docs/plano.md`](docs/plano.md).

## Estrutura

```
vida-de-vet/
├── docs/          ← plano, decisões, design do jogo
├── prototipos/    ← protótipos rápidos no navegador
│   └── jogo/      ← o protótipo jogável, sempre na versão mais nova
├── assets/        ← imagens do jogo (originais em PNG, versões leves em web/)
├── tools/         ← scripts: gerar imagens (Nano Banana) e otimizar para o jogo
├── client/        ← (futuro) jogo em Phaser + TypeScript
├── server/        ← (futuro) lógica do servidor no Nakama
└── infra/         ← (futuro) Docker, deploy
```

## Como testar os protótipos

Rode o servidor na **raiz** do repositório, para que os protótipos alcancem as imagens em `assets/`:

```bash
# no WSL, na pasta do repositório (não dentro de prototipos/)
python3 -m http.server 8000
# depois abrir http://localhost:8000/prototipos/jogo/ no navegador do Windows
```

## Versões das entregas

Cada entrega concluída tem uma etiqueta no Git. Para jogar uma versão antiga:

```bash
git checkout entrega-1    # ou entrega-2, entrega-3, entrega-4, entrega-5
# ... testar ...
git checkout main         # volta para a versão mais nova
```

| Etiqueta | O que tem |
| --- | --- |
| `entrega-1` | Um atendimento completo: banho, troco e estrelas, com três vozes |
| `entrega-2` | Raças de cães, gatos e tosa com desfazer |
| `entrega-3` | Um dia de trabalho: fila, preço livre, jornada de 8 horas, hora extra, caixa do dia, salvar e continuar |
| `entrega-4` | Abrir o negócio: imóvel, logomarca, serviços, reforma, licenças com prazo, vistoria e empréstimo; aluguel e parcelas toda sexta |
| `entrega-5` | Reputação e marketing: avaliações com resposta, rede social de mentira (com autorização da família), campanhas e vídeo; a procura muda os clientes e os preços |

## Chaves e variáveis de ambiente

As chaves de API (como a do Nano Banana, para gerar imagens) ficam num arquivo `.env` que **nunca** vai para o GitHub.

```bash
cp .env.example .env
# abra o .env e cole sua chave em GEMINI_API_KEY
```

A chave é criada em [Google AI Studio](https://aistudio.google.com/apikey). Ela é usada só por scripts no seu computador, nunca dentro do jogo.

## Tecnologia (fase de produção)

| Parte | Ferramenta |
| --- | --- |
| Jogo 2D no navegador | Phaser (TypeScript) |
| Contas, jogo salvo, multiplayer | Nakama + banco de dados |
| Desenvolvimento | VS Code + WSL + Git |
