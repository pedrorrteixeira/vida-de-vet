#!/usr/bin/env python3
"""Gera as falas do jogo com vozes naturais (TTS do Gemini), para tocar no lugar da voz robótica do aparelho.

Uso, a partir da raiz do repositório:
    python3 tools/gerar_vozes.py --listar                          # mostra todas as falas, sem gastar
    python3 tools/gerar_vozes.py --testar-vozes Sulafat,Aoede,Leda --papel narrador
                                                                   # 1 amostra por voz, para escolher
    python3 tools/gerar_vozes.py --amostra                         # 1 fala de cada papel, com as vozes do .env
    python3 tools/gerar_vozes.py --todas                           # gera as falas que ainda faltam
    python3 tools/gerar_vozes.py --todas --refazer                 # regera tudo (ex.: depois de trocar a voz)
    python3 tools/gerar_vozes.py --papel tutora                    # só as falas de um papel

Papéis: narrador, tutora (cliente mulher) e tutor (cliente homem). A voz de cada um vem do .env
(VOZ_NARRADOR, VOZ_TUTORA, VOZ_TUTOR) e o modelo de TTS_MODEL. Um papel pode ter várias vozes, separadas
por vírgula: o jogo sorteia uma por cliente. Cada voz a mais gera (e cobra) de novo todas as falas do papel.

Saída: assets/vozes/<papel>/<voz>/<id>.wav, mais um .mp3 leve se o ffmpeg estiver instalado
(sudo apt install ffmpeg). O índice assets/vozes/falas.json diz ao jogo quais falas existem;
o que faltar, o jogo fala com a voz do aparelho. Cada fala gerada é cobrada na conta do Google.

O catálogo abaixo precisa acompanhar os textos do protótipo (prototipos/jogo/index.html).
"""
import argparse
import base64
import io
import shutil
import subprocess
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # acha o comum.py
from comum import RAIZ, Erro, achar_bloco, agora, chamar_api, exigir, ler_env, salvar_json, slug

PASTA = RAIZ / "assets" / "vozes"
INDICE = PASTA / "falas.json"

PADRAO = {
    "TTS_MODEL": "gemini-3.8-flash-tts",
    "VOZ_NARRADOR": "Sulafat",
    "VOZ_TUTORA": "Leda,Kore,Despina",
    "VOZ_TUTOR": "Achird,Puck,Umbriel",
}
ESTILO = {
    "narrador": "voz calorosa, alegre e acolhedora, falando devagar e com clareza para uma criança de 6 anos",
    "tutora": "cliente simpática e animada conversando com o atendente do pet shop, tom natural e descontraído",
    "tutor": "cliente simpático e animado conversando com o atendente do pet shop, tom natural e descontraído",
}

# ---------- textos (mesmos dados do protótipo) ----------
NOMES_M = ["Thor", "Bob", "Paçoca", "Café", "Toddy", "Zeus", "Fred", "Pingo", "Simba", "Tom", "Billy"]
NOMES_F = ["Mel", "Luna", "Amora", "Nina", "Pipoca", "Bolinha", "Pandora", "Mimi", "Lua", "Belinha", "Frida", "Jade"]
SUJEIRA = {
    "lama": ("Ele rolou na lama do parque e ficou imundo.", "Ela rolou na lama do parque e ficou imunda."),
    "terra": ("Ele cavou o jardim inteiro e ficou cheio de terra.", "Ela cavou o jardim inteiro e ficou cheia de terra."),
    "poeira": ("Ele passou a semana na poeira da obra.", "Ela passou a semana na poeira da obra."),
}
CORTES = {"bebe": "tosa bebê", "leao": "tosa leão", "pontas": "aparar as pontas", "higienica": "tosa higiênica"}
MOTIVOS = {
    "sujeira": "Ainda ficou sujeira no pelo.",
    "espuma": "Sobrou espuma de shampoo no pelo.",
    "molhado": "Foi embora com o pelo molhado.",
    "susto-m": "O gato se assustou com a água.",
    "susto-f": "A gata se assustou com a água.",
    "corte-pouco": "O corte ficou um pouco diferente.",
    "corte": "O corte ficou diferente.",
    "corte-muito": "O corte ficou bem diferente.",
    "demora": "O atendimento demorou bastante.",
    "caro": "Achei o preço um pouco alto.",
    "espera": "Esperei muito na sala de espera.",
    "sujeira-geral": "Ainda ficou um pouco de sujeira.",
    "molhado-geral": "Faltou secar direitinho.",
    "susto-geral": "Levou um susto na limpeza.",
    "exame": "O resultado do exame demorou a sair.",
    "cirurgia": "A mão tremeu um pouco na cirurgia.",
}
NARRADOR = {
    "ficha": "Escreva o nome do pet na ficha.",
    "passo-molhar": "Molhe todo o pelo com o chuveiro.",
    "passo-molhar-gato-m": "Molhe o gato aos pouquinhos, sem assustar.",
    "passo-molhar-gato-f": "Molhe a gata aos pouquinhos, sem assustar.",
    "passo-shampoo": "Agora passe o shampoo no pelo molhado.",
    "passo-escova": "Esfregue com a escova as partes sujas.",
    "passo-enxaguar": "Enxágue com o chuveiro até sair toda a espuma.",
    "passo-secar": "Seque o pelo com o secador.",
    "passo-pronto": "Prontinho! Toque em Terminar banho.",
    "passo-pronto-tosa": "Banho pronto! Toque em Terminar banho para ir à tosa.",
    "aviso-seco": "Molhe o pelo antes! No pelo seco o shampoo não espalha.",
    "aviso-sem-shampoo": "Sem shampoo a sujeira não sai toda.",
    "aviso-espuma": "Ainda tem espuma! Enxágue antes de secar.",
    "aviso-susto-m": "O gato se assustou! Espere ele se acalmar.",
    "aviso-susto-f": "A gata se assustou! Espere ela se acalmar.",
    "tosa-inicio": "Compare com a foto e corte o pelo com a máquina e a tesoura. Se errar, toque em Desfazer.",
    "tosa-pronto": "Ficou igualzinho à foto! Toque em Terminar tosa.",
    "tosa-nada-desfazer": "Não tem mais nada para desfazer.",
    "tosa-recomecou": "O corte voltou ao começo.",
    "troco-pergunta": "Quanto de troco você devolve?",
    "troco-certo": "Troco certinho!",
    "troco-errado": "Confira de novo a conta.",
    "dia-comeca": "Bom dia! A clínica está aberta.",
    "escolha-cliente": "Quem você vai atender agora?",
    "chegou": "Chegou mais um cliente!",
    "sala-vazia": "A sala de espera está vazia.",
    "foi-embora": "Um cliente cansou de esperar e foi embora.",
    "hora-fechar": "O dia de trabalho acabou! Quer fechar ou fazer hora extra?",
    "muito-tarde": "Já está muito tarde! Hora de fechar a clínica.",
    "so-fechar": "Por hoje é só! Vamos fechar a clínica.",
    "fim-dia": "Fim do dia! Veja quanto a clínica ganhou.",
    "fim-dia-prejuizo": "Hoje a clínica gastou mais do que ganhou. Amanhã vai ser melhor!",
    "pausa": "Jogo em pausa.",
    "painel-ong": "A ONG ajuda bichos que precisam. Quem paga são as doações.",
    "ong-fundou": "Sua ONG nasceu! As primeiras doações já chegaram.",
    "ong-van": "A van chegou! Agora a ONG já pode fazer resgates.",
    "ong-chamado": "Tem um chamado da ONG!",
    "ong-outra": "Tudo bem! Outra equipe vai ajudar o bichinho.",
    "rs-quem": "O gatinho está bem alto. Quem tem uma escada grande?",
    "rs-quem-ok": "Isso! Os bombeiros vão subir com você.",
    "rs-quem-erro": "Lá não tem uma escada tão alta. Tente de novo!",
    "rs-escada": "Arraste a escada até ficar embaixo do gatinho.",
    "rs-chegar": "Leve o petisco bem devagar.",
    "rs-caixa": "Agora, leve o gatinho com calma até a caixinha.",
    "rs-nome-m": "É um gato! Que nome ele vai ter?",
    "rs-nome-f": "É uma gata! Que nome ela vai ter?",
    "rs-fim": "Resgate feito! Agora tem um lugar quentinho para descansar.",
    "ong-arvore": "Um gatinho subiu na árvore e não sabe descer.",
    "ong-buraco": "Um bichinho caiu num buraco e não consegue sair.",
    "ong-descuido": "Uma vizinha avisou: tem um cachorro que precisa de ajuda.",
    "rs-luz": "Está escuro! Procure o bichinho com a lanterna.",
    "rs-achou": "Achou! Fique calmo, bichinho.",
    "rs-cesta": "Desça a cesta bem devagar, até perto do bichinho.",
    "rs-puxar": "Segure para puxar a corda. Se balançar muito, solte.",
    "rs-balancou": "Balançou demais! Solte e espere.",
    "rs-sinais": "Olhe da rua. Toque em três coisas que estão erradas.",
    "rs-sinal-pote": "Sem água: o pote está vazio.",
    "rs-sinal-sol": "Sem sombra: está muito quente.",
    "rs-sinal-corrente": "Corrente curta: não dá para andar.",
    "rs-adulto": "O que você faz agora?",
    "rs-adulto-entrar": "Não entre! Pode ser perigoso.",
    "rs-adulto-ir": "O cachorro precisa de ajuda. Conte para alguém!",
    "rs-adulto-ok": "Isso! Um adulto da ONG vai ligar para a polícia.",
    "rs-policia": "A polícia chegou e abriu o portão. Agora é seguro!",
    "rs-agua": "Leve a água até o pote, sem pressa.",
    "rs-carinho": "Passe a mão nas costas, bem devagar.",
    "rs-nome-cao-m": "É um cachorro! Que nome ele vai ter?",
    "rs-nome-cao-f": "É uma cachorra! Que nome ela vai ter?",
    "fam-tem-bicho": "Já tem um bichinho em casa.",
    "fam-sem-bicho": "Não tem outros bichos.",
    "fam-quer-quintal": "Adora correr.",
    "fam-tem-quintal": "Tem quintal com cerca.",
    "fam-sem-quintal": "Mora em apartamento, sem quintal.",
    "fam-nao-quintal": "Nesta casa não tem quintal para correr.",
    "fam-quer-tela": "Gosta de olhar pela janela.",
    "fam-tem-tela": "Tem tela nas janelas.",
    "fam-sem-tela": "Ainda não tem tela nas janelas.",
    "fam-nao-tela": "Gato precisa de tela na janela, para ficar seguro.",
    "fam-quer-passeio": "Precisa passear todo dia.",
    "fam-tem-passeio": "Passeia no parque todo dia.",
    "fam-sem-passeio": "Tem pouco tempo para passear.",
    "fam-nao-passeio": "Esta família tem pouco tempo para passear.",
    "fam-quer-companhia": "Gosta de gente por perto.",
    "fam-tem-companhia": "Sempre tem alguém em casa.",
    "fam-sem-companhia": "Todo mundo fica fora o dia inteiro.",
    "fam-nao-companhia": "Nesta casa não fica ninguém durante o dia.",
    "fam-quer-amigos": "Adora brincar com outros bichos.",
    "fam-nao-amigos": "Nesta casa não tem outro bicho para brincar.",
    "fam-quer-unico": "Tem medo de outros bichos.",
    "fam-nao-unico": "Nesta casa já tem outro bicho.",
    "painel-adocao": "Toda família é boa. Ache a que combina mais!",
    "fam-outra": "Tente outra família.",
    "adotou": "Que família feliz! Eles mandaram uma foto.",
    "abrigo-falta": "Ainda falta um pouquinho. Olhe o que fazer ali em cima.",
    "abrigo-banho-ok": "Que cheirinho bom! Agora falta o exame.",
    "abrigo-exame-ok": "Exame feito! A saúde está ótima.",
    "cl-racao-ok": "Isso! É só a comidinha. Está tudo bem!",
    "quem-joga": "Quem vai jogar agora?",
    "novo-jogador": "Escolha o seu apelido e o seu desenho.",
    "troca-vez": "Troca de lugar! Agora é a vez de outra pessoa.",
    "ajudou": "Quem ajudou também ganhou uma parte!",
    "contas-semana": "Sexta-feira é dia de pagar as contas da semana.",
    "caixa-vermelho": "O caixa ficou no vermelho. Vamos trabalhar para recuperar!",
    "obra-imovel": "Primeiro, escolha o imóvel da clínica.",
    "obra-marca": "Agora, crie o nome e a logomarca.",
    "obra-servicos": "Compre os equipamentos para dar banho.",
    "obra-reforma": "A prefeitura pede uma reforma. Vamos começar?",
    "obra-licencas": "Tem licença para pedir!",
    "obra-banco": "Falta dinheiro. O banco pode emprestar.",
    "obra-vistoria": "A fiscal da vigilância sanitária vem hoje!",
    "obra-esperar": "Por hoje é só. Agora é esperar os prazos.",
    "obra-inaugurar": "Tudo pronto! Sua clínica já pode abrir!",
    "obra-escritorio": "Este é o seu escritório. O que você quer fazer?",
    "painel-imovel": "Compare o aluguel e a reforma antes de escolher.",
    "painel-marca": "Escreva o nome da clínica e escolha o desenho.",
    "painel-servicos": "Cada serviço precisa dos seus equipamentos.",
    "painel-reforma": "Cada obra deixa a clínica mais segura.",
    "painel-licencas": "Cada licença tem um prazo, e algumas precisam de outra antes.",
    "painel-banco": "O banco empresta dinheiro, e você devolve um pouco mais. Isso se chama juros.",
    "painel-vistoria": "Arrume a clínica para a fiscal: ache os problemas e toque neles.",
    "pedido-feito": "Pedido feito! Agora é esperar o prazo.",
    "ficou-pronto": "Boa notícia! Um prazo terminou.",
    "inaugurou": "Parabéns! A sua clínica está aberta!",
    "comprou": "Parabéns! O imóvel agora é seu.",
    "emprestimo": "Dinheiro no caixa! Não esqueça das parcelas toda sexta-feira.",
    "quitou": "Empréstimo pago! Você não deve mais nada por ele.",
    "vist-poca": "Poça no chão: alguém pode escorregar.",
    "vist-lixo": "Saco de lixo: junta inseto e cheiro ruim.",
    "vist-fio": "Fio solto: pode dar choque.",
    "vist-teia": "Teia de aranha: falta limpar o cantinho.",
    "vist-toalha": "Toalha suja: cada pet usa uma toalha limpa.",
    "vist-racao": "Ração no chão: atrai formiga.",
    "vist-lampada": "Lâmpada queimada: precisa enxergar bem para trabalhar.",
    "vist-caixa": "Caixa na passagem: o caminho precisa ficar livre.",
    "vist-ok": "Tudo em ordem! A clínica foi aprovada!",
    "painel-avaliacoes": "Veja o que os clientes acharam. Responda com carinho quem não gostou.",
    "painel-rede": "Antes de postar a foto de um pet, peça autorização para a família.",
    "painel-campanhas": "Uma campanha custa dinheiro, mas traz mais clientes.",
    "painel-video": "Faça um vídeo para mostrar como é o banho na sua clínica.",
    "resposta-boa": "Muito bem! Quem lê vê que você se importa.",
    "resposta-brava": "Brigar não ajuda. Quem reclama quer ser ouvido.",
    "resposta-tantofaz": "Assim o cliente fica triste. Mostre que você se importa!",
    "legenda-dados": "Não conte onde as pessoas moram. Isso é segredo da família!",
    "legenda-feia": "Falar mal dos outros não é legal. Conte o que a sua clínica faz de bom!",
    "post-pode": "A família autorizou! Pode postar.",
    "post-nao": "A família prefere não mostrar. Tudo bem, a gente respeita.",
    "postou": "Foto postada! Mais gente conhece a sua clínica.",
    "campanha": "Campanha no ar! Amanhã já faz efeito.",
    "video-ordem": "Toque nas cenas na ordem certa.",
    "video-quase": "Quase! Pense: o que vem antes?",
    "video-pronto": "Seu vídeo ficou ótimo!",
    "nao-coelho-agua": "Coelho não toma banho de chuveiro! Use o paninho úmido.",
    "nao-coelho-shampoo": "Shampoo não é para coelho. Use o paninho úmido.",
    "nao-coelho-secador": "O barulho do secador assusta o coelho. Use a escova.",
    "nao-porquinho-secador": "O barulho do secador assusta o porquinho-da-índia. Use o paninho.",
    "nao-pato-shampoo": "Shampoo tira o óleo das penas. Use água e escova.",
    "nao-pato-secar": "O pato se seca sozinho! Não precisa secar.",
    "nao-cobra-escamas": "As escamas são delicadas. Use água morna e o paninho.",
    "nao-cobra-secador": "O ar quente queima a pele da cobra. Use o paninho.",
    "passo-coelho-pano": "Limpe a sujeira com o paninho úmido.",
    "passo-coelho-escova": "Agora penteie com a escova até secar.",
    "passo-pato-agua": "O pato adora água! Molhe bem as penas.",
    "passo-pato-escova": "Passe a escova macia nas penas sujas.",
    "passo-cobra-agua": "Molhe a cobra com água morna.",
    "passo-cobra-pano": "Passe o paninho nas escamas sujas.",
    "passo-pano-secar": "Seque bem com o paninho.",
    "passo-porquinho-agua": "Molhe aos pouquinhos, com água morna.",
    "passo-pronto-limpeza": "Prontinho! Toque em Terminar limpeza.",
    "aviso-pano": "Primeiro, passe o paninho na sujeira.",
    "aviso-molhe": "Molhe antes, para soltar a sujeira.",
    "aviso-susto": "Que susto! Espere um pouquinho.",
    "cl-gel": "Passe o gel na barriga. É geladinho!",
    "cl-procurar": "Passe o aparelho devagar e olhe a tela.",
    "cl-preparar": "Prepare-se para operar. O que vem primeiro?",
    "cl-dormir": "Segure o dedo até a barrinha ficar no verde. O pet vai dormir.",
    "cl-cortar": "Siga a linha com o dedo, bem devagar.",
    "cl-tirar": "Tire com cuidado e ponha na bandeja.",
    "cl-fechar": "Agora, dê os pontos: passe o dedo em cada um.",
    "cl-coracao": "Toque no coração quando ele bater, cinco vezes.",
    "cl-recuperar": "Deu tudo certo! Agora, cuide do descanso.",
    "cl-contar-erro": "Olhe a tela de novo, com calma.",
    "cl-acordou": "Acordou! A cirurgia foi um sucesso!",
    "cl-devagar": "Devagar! Volte para a linha.",
    "cl-contar-filhotes": "Quantos filhotes apareceram na tela?",
    "cl-contar-objeto": "O que apareceu na tela?",
    "cl-filhotes-ok": "Isso! A família vai crescer!",
    "cl-objeto-ok": "Isso! É pequeno e vai sair sozinho.",
    "cl-maos-antes": "Primeiro, lave bem as mãos.",
    "cl-mascara-antes": "A máscara vem antes das luvas, para não sujar as luvas.",
    "painel-cursos": "Estude para cuidar de outros bichos e fazer coisas novas.",
    "curso-comecou": "Matrícula feita! Você estuda à noite e faz a prova no dia marcado.",
    "curso-terminou": "Seu curso terminou! Faça a prova no escritório.",
    "curso-certo": "Isso mesmo!",
    "curso-diploma": "Parabéns! Você ganhou o diploma!",
}
# Cursos: por curso, 3 pares (cuidado ensinado na aula, pergunta da prova).
CURSOS = {
    "coelho": [
        ("Coelho não toma banho de chuveiro: ele leva um susto muito grande.",
         "O que limpa o coelho sem assustar?"),
        ("Depois do paninho, a escova macia seca e penteia o pelo.",
         "O que a gente usa depois do paninho?"),
        ("As orelhas são delicadas. Nunca segure o coelho por elas.",
         "Por onde a gente nunca segura o coelho?"),
    ],
    "porquinho": [
        ("O porquinho-da-índia toma um banho rapidinho, com pouca água morna.",
         "Como é o banho do porquinho-da-índia?"),
        ("Ele sente muito frio. Seque bem com o paninho.",
         "O que fazer depois do banho dele?"),
        ("O secador faz barulho e assusta o porquinho-da-índia.",
         "O que assusta o porquinho-da-índia?"),
    ],
    "pato": [
        ("O pato adora água! Pode molhar bem as penas.",
         "O pato gosta de água?"),
        ("Shampoo tira o óleo das penas, e o pato fica sem proteção.",
         "Por que o pato não usa shampoo?"),
        ("O pato se seca sozinho: ele sacode as penas.",
         "Como o pato se seca?"),
    ],
    "cobra": [
        ("A água morna ajuda a soltar a sujeira da cobra.",
         "Como é a água para a cobra?"),
        ("As escamas são delicadas. Use o paninho, nunca a escova nem o shampoo.",
         "O que limpa as escamas sem machucar?"),
        ("O ar quente queima a pele da cobra. Seque com o paninho.",
         "Como a gente seca a cobra?"),
    ],
    "ultrassom": [
        ("O gel ajuda o aparelho a enxergar lá dentro. Não dói nada!",
         "Para que serve o gel?"),
        ("Passe o aparelho devagar na barriga e olhe a tela.",
         "Como a gente passa o aparelho?"),
        ("O ultrassom mostra os filhotes e o que o pet engoliu.",
         "O que o ultrassom mostra?"),
    ],
    "cirurgia": [
        ("Antes de operar, lave as mãos. Depois, ponha a máscara e as luvas.",
         "O que vem primeiro?"),
        ("Com a anestesia, o pet dorme e não sente dor.",
         "Para que serve a anestesia?"),
        ("O coração aparece na tela. Depois da cirurgia, o pet descansa quentinho.",
         "Do que o pet precisa depois da cirurgia?"),
    ],
}
NOTAS = {"1": "uma estrela", "1.5": "uma estrela e meia", "2": "duas estrelas", "2.5": "duas estrelas e meia",
         "3": "três estrelas", "3.5": "três estrelas e meia", "4": "quatro estrelas",
         "4.5": "quatro estrelas e meia", "5": "cinco estrelas"}


def catalogo():
    falas = [{"id": f"narrador-{k}", "papel": "narrador", "texto": v} for k, v in NARRADOR.items()]
    falas += [{"id": f"narrador-nota-{k.replace('.', '-')}", "papel": "narrador", "texto": f"A nota foi {v}."}
              for k, v in NOTAS.items()]
    for k, aula in CURSOS.items():
        for i, (cuidado, pergunta) in enumerate(aula, 1):
            falas.append({"id": f"narrador-curso-{k}-{i}", "papel": "narrador", "texto": cuidado})
            falas.append({"id": f"narrador-prova-{k}-{i}", "papel": "narrador", "texto": pergunta})
    for papel, fem in (("tutora", True), ("tutor", False)):
        def f(chave, texto):
            falas.append({"id": f"{papel}-{chave}", "papel": papel, "texto": texto})
        for n in NOMES_M:
            f(f"apresenta-{slug(n)}", f"Oi! Este é o {n}.")
        for n in NOMES_F:
            f(f"apresenta-{slug(n)}", f"Oi! Esta é a {n}.")
        for k, (m, fe) in SUJEIRA.items():
            f(f"sujeira-{k}-m", m)
            f(f"sujeira-{k}-f", fe)
        f("pedido-banho", "Quero um banho completo, por favor!")
        for k, nome in CORTES.items():
            f(f"pedido-tosa-{k}", f"Quero banho e tosa. Trouxe a foto do corte: {nome}.")
        f("pedido-limpeza", "Quero uma limpeza completa, do jeito certo!")
        f("caso-ultra-filhotes", "Acho que tem filhotes na barriga. Quantos serão?")
        f("caso-ultra-engoliu", "Acho que engoliu alguma coisa. Pode olhar a barriga?")
        f("caso-cirurgia-engoliu", "Engoliu uma coisa e precisa operar para tirar.")
        f("caso-cirurgia-caroco", "Tem um carocinho na barriga e precisa operar para tirar.")
        f("aviso-gato", "Cuidado, que gato não gosta muito de água!")
        f("voltei", "Voltei, como a gente combinou!")
        f("caro", "Está caro demais! Pode baixar um pouco?")
        f("caro-ainda", "Ainda está caro para mim. Pode baixar mais?")
        f("desistiu", "Vou procurar outro lugar. Até mais!")
        f("pagar", f"{'Obrigada' if fem else 'Obrigado'}! Vou pagar com esta nota.")
        f("pagar-notas", f"{'Obrigada' if fem else 'Obrigado'}! Vou pagar com estas notas.")
        f("sugestao-sim", f"Pode ser, {'adorei a ideia' if fem else 'gostei da ideia'}!")
        f("sugestao-nao", f"{'Obrigada' if fem else 'Obrigado'}, mas prefiro o corte da foto.")
        f("aval-otima", "Voltou para casa feliz! Recomendo muito.")
        f("aval-boa", "Gostei do atendimento.")
        f("aval-media", "Foi mais ou menos.")
        f("aval-ruim", "Não gostei.")
        for k, v in MOTIVOS.items():
            f(f"motivo-{k}", v)
    return falas


def vozes_de(env, papel):
    vozes = [v.strip() for v in env[f"VOZ_{papel.upper()}"].split(",") if v.strip()]
    if not vozes:
        raise Erro(f"Preencha VOZ_{papel.upper()} no .env.")
    return vozes


def arquivo_wav(fala, voz):
    return PASTA / fala["papel"] / slug(voz) / f"{fala['id']}.wav"


# ---------- áudio ----------
def pedir_audio(chave, modelo, voz, texto, estilo):
    corpo = {
        "model": modelo,
        "input": [{"type": "user_input", "content": [{
            "type": "text", "text": texto,
            "annotations": [{"type": "speech_metadata", "style": estilo}],
        }]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": voz}]},
    }
    bloco = achar_bloco(chamar_api(chave, corpo), "audio")
    dados = base64.b64decode(bloco["data"])
    if dados[:4] == b"RIFF":
        return dados
    # Sem cabeçalho: PCM 16 bits, mono, 24 kHz (formato padrão da API). Embrulha em WAV.
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(int(bloco.get("sample_rate") or 24000))
        w.writeframes(dados)
    return buf.getvalue()


def para_mp3(wav):
    if not shutil.which("ffmpeg"):
        return None
    mp3 = wav.with_suffix(".mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-b:a", "48k", str(mp3)],
                   check=True)
    return mp3


def atualizar_indice(env, falas):
    vozes = {p: vozes_de(env, p) for p in ("narrador", "tutora", "tutor")}
    indice = {"modelo": env["TTS_MODEL"], "gerado_em": agora(),
              "vozes": {p: [slug(v) for v in l] for p, l in vozes.items()}, "falas": {}}
    for fala in falas:
        prontos = {}
        for voz in vozes[fala["papel"]]:
            wav = arquivo_wav(fala, voz)
            arquivo = next((a for a in (wav.with_suffix(".mp3"), wav) if a.exists()), None)
            if arquivo:
                prontos[slug(voz)] = arquivo.relative_to(RAIZ / "assets").as_posix()
        if prontos:
            indice["falas"][fala["id"]] = {"texto": fala["texto"], "vozes": prontos}
    # O jogo só sorteia vozes completas, para o cliente não mudar de voz no meio da conversa.
    for papel, lista in indice["vozes"].items():
        do_papel = [f["id"] for f in falas if f["papel"] == papel]
        n = {v: sum(v in indice["falas"].get(i, {}).get("vozes", {}) for i in do_papel) for v in lista}
        indice["vozes"][papel] = [v for v in lista if n[v] == len(do_papel)] or [max(lista, key=n.get)]
    salvar_json(INDICE, indice)
    return len(indice["falas"])


def main():
    p = argparse.ArgumentParser(description="Gera as falas do jogo com o TTS do Gemini.")
    p.add_argument("--listar", action="store_true", help="mostra as falas e quais já existem, sem gastar")
    p.add_argument("--amostra", action="store_true", help="gera 1 fala de cada papel em assets/vozes/amostras/")
    p.add_argument("--testar-vozes", metavar="V1,V2", help="1 amostra por voz, para escolher (use com --papel)")
    p.add_argument("--todas", action="store_true", help="gera as falas que faltam")
    p.add_argument("--papel", choices=["narrador", "tutora", "tutor"], help="limita a um papel")
    p.add_argument("--refazer", action="store_true", help="regera mesmo as que já existem")
    args = p.parse_args()

    env = {**PADRAO, **{k: v for k, v in ler_env(obrigatorio=False).items() if v}}
    falas = [f for f in catalogo() if not args.papel or f["papel"] == args.papel]

    if args.listar or not (args.amostra or args.testar_vozes or args.todas or args.papel):
        total = feitas = 0
        for f in falas:
            vozes = vozes_de(env, f["papel"])
            # vale o MP3 também: os WAV não vão para o Git
            ok = sum(any(arquivo_wav(f, v).with_suffix(e).exists() for e in (".wav", ".mp3")) for v in vozes)
            total, feitas = total + len(vozes), feitas + ok
            print(f"[{ok}/{len(vozes)}] {f['papel']:8} {f['id']:34} {f['texto']}")
        print(f"\n{len(falas)} falas, {feitas} de {total} áudios já gerados. Vozes: narrador={env['VOZ_NARRADOR']}, "
              f"tutora={env['VOZ_TUTORA']}, tutor={env['VOZ_TUTOR']}; modelo {env['TTS_MODEL']}.")
        if not shutil.which("ffmpeg"):
            print("Aviso: ffmpeg não encontrado. As falas ficarão só em WAV (mais pesado). "
                  "Instale com: sudo apt install ffmpeg")
        return

    chave = exigir(env, "GEMINI_API_KEY")
    modelo = env["TTS_MODEL"]

    if args.testar_vozes:
        papel = args.papel or "narrador"
        exemplo = {"narrador": NARRADOR["tosa-inicio"], "tutora": "Oi! Esta é a Luna. Ela rolou na lama do parque "
                   "e ficou imunda. Quero banho e tosa!", "tutor": "Oi! Este é o Thor. Ele rolou na lama do parque "
                   "e ficou imundo. Quero banho e tosa!"}[papel]
        for voz in [v.strip() for v in args.testar_vozes.split(",") if v.strip()]:
            destino = PASTA / "amostras" / f"{papel}-{slug(voz)}.wav"
            print(f"Gerando amostra de {papel} com a voz {voz}...", flush=True)
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_bytes(pedir_audio(chave, modelo, voz, exemplo, ESTILO[papel]))
            print(f"  salva em {destino.relative_to(RAIZ)}")
        print("Ouça as amostras e escolha. Depois coloque a voz no .env (VOZ_NARRADOR, VOZ_TUTORA ou VOZ_TUTOR).")
        return

    if args.amostra:
        ids = {"narrador-tosa-inicio", "tutora-apresenta-luna", "tutor-apresenta-thor"}
        lote, pasta = [(f, vozes_de(env, f["papel"])[0]) for f in falas if f["id"] in ids], PASTA / "amostras"
    else:
        # Uma voz completa por vez: com o limite diário da API, a primeira voz de cada papel fica pronta antes.
        lote = [(f, v, i) for f in falas for i, v in enumerate(vozes_de(env, f["papel"]))]
        lote, pasta = [(f, v) for f, v, _ in sorted(lote, key=lambda x: x[2])], None

    feitas = 0
    for f, voz in lote:
        destino = (pasta / f"{f['id']}.wav") if pasta else arquivo_wav(f, voz)
        mp3 = destino.with_suffix(".mp3")
        if (destino.exists() or mp3.exists()) and not args.refazer and not pasta:
            if not mp3.exists():
                para_mp3(destino)  # ffmpeg instalado depois: cria o MP3 sem gastar
            continue
        print(f"[{f['papel']}/{voz}] {f['texto']}", flush=True)
        destino.parent.mkdir(parents=True, exist_ok=True)
        try:
            destino.write_bytes(pedir_audio(chave, modelo, voz, f["texto"], ESTILO[f["papel"]]))
        except Erro:
            if not pasta:  # o que já foi gerado vale: rodar de novo continua daqui
                print(f"Parei com {atualizar_indice(env, catalogo())} falas prontas. "
                      "Rode o mesmo comando para continuar.")
            raise
        if not pasta:
            para_mp3(destino)
        feitas += 1
    if pasta:
        print(f"Amostras em {pasta.relative_to(RAIZ)}. Ouça antes de gerar todas.")
        return
    total = atualizar_indice(env, catalogo())
    print(f"{feitas} áudios gerados agora. O índice assets/vozes/falas.json tem {total} falas.")
    if not shutil.which("ffmpeg"):
        print("Aviso: sem ffmpeg, ficaram só os WAV. Instale (sudo apt install ffmpeg) e rode de novo "
              "com --todas para criar os MP3 leves.")


if __name__ == "__main__":
    try:
        main()
    except Erro as e:
        sys.exit(f"Erro: {e}")
