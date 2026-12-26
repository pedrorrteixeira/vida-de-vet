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
BANHOS = {
    "rapido": "Já está quase sem sujeira. É só um banho rapidinho!",
    "imundo": "Nunca vi tanta sujeira!",
    "pulgas": "Está se coçando muito. Acho que são pulgas!",
    "carrapatos": "Achei bichinhos grudados no pelo. Acho que são carrapatos!",
}
JEITOS_CLIENTE = {
    "tranquilo": "Pode fazer com calma, eu espero.",
    "apressado": "Estou com pressa hoje!",
    "exigente": "Quero tudo muito caprichado.",
    "economico": "Hoje o dinheiro está curto.",
    "generoso": "Pago bem por um bom trabalho.",
}
MOTIVOS = {
    "sujeira-igual": "Voltou com a mesma sujeira.",
    "exigente": "Eu reparo em cada detalhe.",
    "apressado": "Eu estava com pressa.",
    "economico": "O preço pesou no meu bolso.",
    "pulga": "Ainda ficou pulga no pelo.",
    "carrapato": "Ainda ficou carrapato no pelo.",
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
    "consulta": "Demorou um pouco para descobrir o problema.",
    "cirurgia": "A mão tremeu um pouco na cirurgia.",
    "hotel": "Faltou seguir o bilhete em alguma noite.",
    "adestra": "Alguns petiscos vieram fora de hora.",
    "calma": "Faltou calma na hora do susto.",
    "briga": "Se machucou na creche.",
    "areia": "Sobrou areia no pelo.",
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
    "passo-carrapato": "Pegue a pinça. Segure em cada carrapato até ele soltar.",
    "passo-pulgas": "Escove onde tem pulga. Ela vai pular fora!",
    "passo-rapido-molhar": "Quase limpinho! Molhe só onde tem mancha.",
    "passo-rapido-shampoo": "Ponha shampoo só na mancha.",
    "carrapato-saiu": "Saiu inteirinho! Agora, o próximo.",
    "carrapato-fim": "Todos no potinho! Agora, o banho.",
    "carrapato-pinca": "O carrapato está grudado. Só a pinça tira!",
    "pulga-shampoo": "Com shampoo, a pulga escorrega. Ponha espuma ali!",
    "pulga-fim": "A última pulga foi embora!",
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
    "painel-loja": "Compre produtos, arrume a prateleira e escolha o preço.",
    "painel-decora": "Deixe a sala de espera bem bonita. Quem espera fica mais calmo!",
    "loja-abriu": "Sua loja está pronta! Agora compre os produtos.",
    "loja-chegou": "Chegou! Agora arrume na prateleira.",
    "loja-soma": "Some os preços. Quanto deu tudo?",
    "soma-certa": "Conta certinha!",
    "soma-errada": "Quase! Some de novo, um preço de cada vez.",
    "decora-comprou": "Ficou lindo!",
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
    "mapa-pronto": "A clínica está no mapa! Agora é fácil achar.",
    "anuncio-servico": "O que você quer anunciar?",
    "anuncio-publico": "Para quem mostrar o anúncio?",
    "anuncio-pronto": "Anúncio pronto! Agora é só pagar.",
    "publico-certo": "Isso! Essas pessoas precisam da clínica.",
    "publico-longe": "É muito longe! Mostre para quem mora perto da clínica.",
    "publico-criancas": "Anúncio é para adultos. Quem decide é a família.",
    "publico-sem": "Sem pet, a pessoa não precisa desse serviço. Tente outro!",
    "sug-notas": "As notas estão baixas. Responda a quem não gostou, antes de anunciar.",
    "sug-capricho": "As notas estão baixas. Capriche nos próximos pets, antes de anunciar.",
    "sug-mapa": "Comece pelo mapa: é de graça, e todo mundo acha a clínica.",
    "sug-espera": "Você já tem duas campanhas no ar. Espere para ver o resultado!",
    "sug-novo": "Você tem um serviço novo. Conte para quem está procurando!",
    "sug-melhor": "Pouca gente está vindo. Repita a campanha que mais deu certo!",
    "sug-busca": "Pouca gente conhece a clínica. Apareça para quem está procurando!",
    "sug-panfletos": "O dinheiro está curto. Panfleto é barato e já ajuda.",
    "sug-caixa": "O caixa está baixo. Atenda mais pets antes de anunciar.",
    "sug-zap": "Você já tem clientes. Mande um recado para eles voltarem!",
    "sug-amigo": "Os clientes adoram a clínica! Peça para trazerem um amigo.",
    "sug-video": "Mostre como é o banho. Grave um vídeo da clínica!",
    "sug-tube": "Você já tem um vídeo. Mostre para mais gente!",
    "sug-chega": "Não precisa anunciar agora. Guarde o dinheiro!",
    "video-ordem": "Toque nas cenas na ordem certa.",
    "video-quase": "Quase! Pense: o que vem antes?",
    "video-pronto": "Seu vídeo ficou ótimo!",
    "nao-sphynx-escova": "A escova arranha a pele. Use o paninho.",
    "nao-sphynx-secador": "O ar quente resseca a pele. Seque com o paninho.",
    "nao-ave-agua": "O jato do chuveiro é forte demais para uma ave. Use o borrifador.",
    "nao-ave-shampoo": "Shampoo não é para aves. Use só água morna.",
    "nao-ave-escova": "A escova amassa as penas. Use o borrifador.",
    "nao-ave-secador": "O vento do secador faz mal para a ave. Ela se seca sozinha.",
    "nao-hamster-agua": "Hamster não toma banho de água! Ele sente muito frio. Use a areia.",
    "nao-hamster-shampoo": "Shampoo não é para hamster. Use a areia própria.",
    "nao-hamster-secador": "O barulho do secador assusta o hamster.",
    "nao-chinchila-agua": "A água faz mal: o pelo da chinchila não seca direito. Use o pó.",
    "nao-chinchila-shampoo": "Shampoo não é para chinchila. Use o pó próprio.",
    "nao-chinchila-escova": "Não puxe o pelo da chinchila. Use o pó.",
    "nao-chinchila-secador": "A chinchila gosta de lugar fresco. Nada de secador!",
    "passo-ave-borrifo": "Borrife água morna, bem de leve.",
    "passo-hamster-areia": "Espalhe a areia própria onde tem sujeira.",
    "passo-hamster-escova": "Agora, tire a areia com a escova macia.",
    "passo-chinchila-po": "Espalhe o pó próprio onde tem sujeira.",
    "passo-chinchila-espera": "Solte e espere: a chinchila sacode o pó sozinha!",
    "passo-shampoo-suave": "Ponha um pouquinho de shampoo suave.",
    "passo-sphynx-pano": "Esfregue com o paninho, com cuidado nas dobrinhas.",
    "aviso-areia": "Primeiro, espalhe a areia na sujeira.",
    "gestao-ok": "Agora você vê a previsão da semana e paga menos ao fornecedor!",
    "cl-nascer": "Tire um filhote de cada vez e ponha na toalha.",
    "cl-secar": "Seque com a toalha. Comece pela carinha!",
    "cl-aquecer": "Segure o dedo até o ninho ficar quentinho, de 29 a 32 graus.",
    "cl-mamar": "Ponha cada filhote pertinho da mãe, para mamar.",
    "cl-tartaro": "Segure o aparelho em cada mancha, até ela soltar.",
    "cl-polir": "Agora passe a escovinha em todos os dentes.",
    "cl-apertar": "Aperte com a gaze limpa e segure, sem espiar.",
    "cl-lavar": "Lave o machucado com soro, bem de leve.",
    "cl-gaze": "Ponha a gaze limpa em cima do machucado.",
    "cl-faixa": "Enrole a faixa: passe o dedo em cada linha.",
    "cl-calma": "Calma! O que fazer primeiro?",
    "cl-olhar": "Abra a boca e procure com a luz.",
    "cl-pinca": "Achou! Tire com a pinça e ponha na bandeja.",
    "cl-nao-sacode": "Sacudir machuca. Tenha calma.",
    "cl-nao-agua": "Com a garganta tampada, a água não passa.",
    "cl-calma-ok": "Isso! Com calma, tudo fica mais fácil.",
    "cl-dentes-ok": "Acordou! Que dentes limpinhos!",
    "cl-nasceram": "Nasceram todos! Que lindos!",
    "cl-carinha": "Comece pela carinha, para respirar melhor.",
    "cl-chorou": "Chorou! Está respirando bem.",
    "cl-mamar-ok": "Todos mamando! Que família linda!",
    "cl-espiar": "Não espie ainda! Segure mais um pouquinho.",
    "cl-faixa-ok": "Pronto! E nada de lamber o curativo.",
    "cl-respirou": "Saiu! Agora respira bem.",
    "briga": "Eles brigaram! Como separar sem se machucar?",
    "creche-sinais": "Olhe os sinais: corpo duro, olhar parado e rosnado. Troque os grupos, antes que eles briguem!",
    "briga-mao": "Nunca ponha a mão! Chame um adulto e use uma barreira.",
    "briga-grito": "Correr e gritar deixa os cães mais nervosos.",
    "briga-ok": "Isso! Eles se separaram. Um cão machucou a pata: cuide dele na sala de espera.",
    "vivo-sacode": "Splash! Voou água para todo lado!",
    "vivo-espirro": "Atchim! A espuma fez cócegas.",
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
    "painel-equip": "Alugue ou compre aparelhos, e cuide para não quebrar.",
    "painel-problemas": "Toda clínica tem imprevistos. Escolha como resolver.",
    "painel-equipe": "Contrate quem ajuda e cuide bem de quem trabalha.",
    "painel-justica": "Leia a reclamação, junte as provas e tente um acordo.",
    "painel-ampliar": "Faça obras para a clínica ficar maior.",
    "falta-aparelho": "Agora falta o aparelho! Veja em Equipamentos.",
    "consertou": "Consertado! Já pode usar de novo.",
    "revisou": "Revisão feita! Assim dura mais.",
    "trocou": "Equipamento novo! Este dura o dobro.",
    "equip-comprou": "Agora o aparelho é seu! Não paga mais aluguel.",
    "equip-pronto": "Tudo pronto! Amanhã já pode chegar um cliente.",
    "equip-alugou": "Aparelho alugado! O aluguel vence toda sexta-feira.",
    "kit-chegou": "A caixa de remédios chegou!",
    "produto-vender": "Não pode: a família levaria um produto com defeito para casa.",
    "produto-jogar": "Espere! Quem vendeu com defeito precisa trocar.",
    "produto-troca": "Isso mesmo! O fornecedor vai mandar um novo.",
    "imprevisto-ok": "Resolvido! A clínica voltou ao normal.",
    "imprevisto-adiou": "Tudo bem esperar um pouco. Mas depois fica mais caro.",
    "imprevisto-infiltracao": "Choveu muito, e a água entrou pela parede da sala de espera.",
    "imprevisto-cano": "Um cano furou perto da banheira.",
    "imprevisto-piso": "O piso ficou liso. Alguém pode escorregar.",
    "imprevisto-tomada": "Uma tomada esquentou e parou de funcionar.",
    "imprevisto-produto": "Um produto da loja chegou com defeito.",
    "demite-inicio": "Perder o trabalho é difícil. Fale com respeito.",
    "demite-grosso": "Assim machuca. Fale com respeito e explique o motivo.",
    "demite-esconde": "A pessoa precisa saber a verdade, com calma.",
    "demite-conta": "Agora marque tudo o que a pessoa tem direito de receber.",
    "demite-faltou": "Faltou um direito. A clínica paga a diferença na sexta, com um pouco a mais.",
    "demite-certo": "Tudo certo. A despedida foi justa.",
    "ferias": "Boas férias! Descansar também é um direito.",
    "contratou": "Bem-vinda, nova pessoa da equipe! Começa amanhã, com carteira assinada.",
    "justica-chegou": "Chegou uma reclamação na justiça. Vamos ler com calma?",
    "justica-provas": "O que mostra o que aconteceu? Junte as provas.",
    "justica-acordo": "Agora pense: a família tem razão?",
    "justica-fez": "Acordo feito! Conversar resolve muita coisa.",
    "justica-juiz": "O juiz leu tudo e decidiu.",
    "prova-boato": "Isso é boato. Prova é o que mostra o que aconteceu.",
    "prova-desenho": "É bonito, mas não mostra o que aconteceu no dia.",
    "obra-comecou": "A obra começou! A clínica continua aberta.",
    "curso-reprovou": "Desta vez, não passou. Leia de novo e tente outra vez!",
    "painel-dinheiro": "Veja de onde vem e para onde vai o dinheiro da clínica.",
    "curso-certo": "Isso mesmo!",
    "curso-diploma": "Parabéns! Você ganhou o diploma!",
    "painel-hotel": "O pet dorme aqui enquanto a família viaja.",
    "painel-creche": "Junte os cães que combinam para brincar.",
    "hotel-abriu": "Seu hotel está pronto! Amanhã já pode chegar um hóspede.",
    "hotel-entrou": "O quarto está pronto! No fim do dia, siga o bilhete.",
    "hotel-buscar": "Uma família voltou para buscar o pet!",
    "hotel-noite": "Hora do jantar no hotel! Siga o bilhete da família.",
    "hotel-falta": "Ainda falta cuidar de quem está no hotel.",
    "hotel-outro": "Agora falta o outro hóspede.",
    "hotel-dormiu": "Todos dormindo! Bom trabalho.",
    "hs-janta-1": "O bilhete diz: uma medida de ração.",
    "hs-janta-2": "O bilhete diz: duas medidas de ração.",
    "hs-janta-3": "O bilhete diz: três medidas de ração.",
    "hs-janta-4": "O bilhete diz: quatro medidas de ração.",
    "hs-janta-ok": "Medida certinha! Que fome!",
    "hs-janta-falta": "Ainda falta ração. Leia o bilhete de novo.",
    "hs-janta-muito": "Comida demais dá dor de barriga. Tire um pouco.",
    "hs-agua": "Segure para encher o pote. Solte quando chegar à linha.",
    "hs-agua-ok": "Água fresquinha, até a linha!",
    "hs-agua-muito": "Derramou um pouquinho! Tente de novo.",
    "hs-passeio": "Segure para passear. Quando parar para cheirar, solte.",
    "hs-puxou": "Sem puxar! Solte e espere cheirar.",
    "hs-passeio-ok": "Que passeio gostoso!",
    "hs-brincar": "Mexa a peninha de um lado para o outro. Gato adora caçar!",
    "hs-brincar-ok": "Pegou! Que caçada boa!",
    "hs-sono-manta": "Hora de dormir. O bilhete diz: com a mantinha.",
    "hs-sono-ursinho": "Hora de dormir. O bilhete diz: com o ursinho.",
    "hs-sono-luz": "Hora de dormir. O bilhete diz: com a luzinha acesa.",
    "hs-boa-noite": "Boa noite! Durma bem.",
    "hs-sono-nao": "Não é isso. Leia o bilhete de novo.",
    "creche-abriu": "Sua creche está pronta! Os cães chegam amanhã.",
    "creche-chegou": "Os cães da creche chegaram! Monte os grupos.",
    "creche-ok": "Que turma animada! Todo mundo combinou.",
    "creche-nao-calmo": "Quem gosta de sossego se cansa com tanta agitação.",
    "creche-nao-corre": "Quem adora correr precisa de amigos que também correm.",
    "creche-nao-timido": "Quem tem medo precisa de amigos bem delicados.",
    "creche-nao-agua": "Quem ama água quer amigos para brincar na piscininha.",
    "jeito-calmo-1": "Gosta de deitar na sombra.",
    "jeito-calmo-2": "Anda bem devagar.",
    "jeito-calmo-3": "Prefere sossego.",
    "jeito-corre-1": "Adora correr atrás da bola.",
    "jeito-corre-2": "Pula e corre sem parar.",
    "jeito-corre-3": "Tem muita energia.",
    "jeito-timido-1": "Tem medo de barulho.",
    "jeito-timido-2": "Ainda tem vergonha.",
    "jeito-timido-3": "Precisa de amigos delicados.",
    "jeito-agua-1": "Ama a piscininha.",
    "jeito-agua-2": "Pula em toda poça.",
    "jeito-agua-3": "Adora se molhar.",
    "tr-senta-guiar": "Senta! Leve o petisco para cima da cabeça, devagar.",
    "tr-deita-guiar": "Deita! Leve o petisco até o chão, bem devagar.",
    "tr-pata-guiar": "Dá a pata! Leve a mão aberta até perto da pata.",
    "tr-senta-gesto": "Agora, só com o gesto. Qual é o de sentar?",
    "tr-deita-gesto": "Agora, só com o gesto. Qual é o de deitar?",
    "tr-pata-gesto": "Agora, só com o gesto. Qual é o de dar a pata?",
    "tr-gesto-erro": "Esse gesto é de outro comando. Olhe bem!",
    "tr-espera": "Espere acertar. Depois, toque no petisco!",
    "tr-agora": "Isso! Toque no petisco agora!",
    "tr-cedo": "Cedo demais! Espere acertar.",
    "tr-antes": "Primeiro, faça o gesto.",
    "tr-tarde": "Passou da hora. Vamos tentar de novo!",
    "tr-bom": "Muito bem! Hum, que gostoso!",
    "tr-fim": "Que orgulho! Aprendeu os três comandos!",
}
# Consultas: os mesmos textos de PARTES, LABS, DIAG e CONSULTAS, no jogo.
CONSULTAS = {
    "cons-passo-ver": "Examine o pet. O que será que ele tem?",
    "cons-passo-diag": "Olhe a ficha. O que o pet tem?",
    "cons-passo-cuida": "Escolha dois cuidados para o pet melhorar.",
    "cons-passo-fim": "Muito bem! Agora é só cuidar em casa.",
    "cons-antes": "Primeiro, examine o pet. Depois, peça os exames.",
    "cons-dica-pronto": "Você já tem as pistas! Toque em Já sei o que é.",
    "cons-falta": "Ainda falta uma pista. Continue procurando ou peça uma dica.",
    "cons-acertou": "Isso! Você descobriu!",
    "cons-mais-um": "Isso ajuda! Falta mais um cuidado.",
    "cons-casa": "Em casa, só dê remédio que o veterinário passou.",
    "cons-dica-conversa": "Converse com a família. Ela conta quando começou.",
    "cons-normal-pelo": "O pelo e a pele estão bonitos.",
    "cons-dica-pelo": "Olhe o pelo e a pele de pertinho.",
    "cons-normal-temp": "38,5 graus. Está normal, sem febre.",
    "cons-dica-temp": "Meça a temperatura.",
    "cons-normal-orelhas": "As orelhas estão limpinhas.",
    "cons-dica-orelhas": "Olhe dentro das orelhas.",
    "cons-normal-boca": "Os dentes e a gengiva estão bem.",
    "cons-dica-boca": "Olhe a boca e os dentes.",
    "cons-normal-patas": "As patas estão bem.",
    "cons-dica-patas": "Olhe embaixo das patas.",
    "cons-normal-peito": "O coração e o pulmão estão bem.",
    "cons-dica-peito": "Escute o peito.",
    "cons-normal-barriga": "A barriga está macia e não dói.",
    "cons-dica-barriga": "Aperte a barriga de leve.",
    "cons-normal-peso": "O peso está bom.",
    "cons-dica-peso": "Ponha na balança.",
    "cons-normal-sangue": "O exame de sangue veio normal.",
    "cons-dica-sangue": "Peça um exame de sangue.",
    "cons-normal-micro": "O microscópio não mostrou nada diferente.",
    "cons-dica-micro": "Olhe uma amostra no microscópio.",
    "cons-normal-fungo": "A luz não mostrou nenhum fungo.",
    "cons-dica-fungo": "Use a luz que procura fungo.",
    "cons-normal-xixi": "O exame de xixi veio normal.",
    "cons-dica-xixi": "Peça um exame de xixi.",
    "cons-normal-coco": "O exame de cocô veio normal.",
    "cons-dica-coco": "Peça um exame de cocô.",
    "cons-normal-raiox": "O raio-X veio normal.",
    "cons-dica-raiox": "Tire um raio-X.",
    "diag-otite": "Otite. A orelha está inflamada por dentro.",
    "diag-acaro": "Ácaro de ouvido. Bichinhos muito pequenos moram na orelha.",
    "diag-espinho": "Espinho na pata. Entrou um espinho, e dói ao pisar.",
    "diag-torcao": "Pata torcida. A pata virou de mau jeito.",
    "diag-micose": "Micose. Um fungo cresce na pele, e o pelo cai.",
    "diag-alergia": "Alergia. A pele coça por causa de poeira ou de comida.",
    "diag-pulgas": "Pulgas. Bichinhos que picam e dão coceira.",
    "diag-carrapato": "Doença do carrapato. O carrapato passou um micróbio para o sangue.",
    "diag-dente": "Dente sujo. A sujeira grudou no dente e inflamou a gengiva.",
    "diag-barriga": "Dor de barriga. Comeu alguma coisa que fez mal.",
    "diag-vermes": "Vermes. Bichinhos moram na barriga e comem a comida do pet.",
    "diag-tosse": "Tosse dos canis. Uma tosse que passa de um cão para outro.",
    "diag-pneumonia": "Pneumonia. O pulmão está inflamado.",
    "diag-engasgo": "Engasgo. Alguma coisa parou na garganta.",
    "diag-cistite": "Cistite. A bexiga está inflamada, e o xixi dói.",
    "diag-birra": "Birra. Faz xixi no lugar errado de propósito.",
    "diag-peso": "Peso demais. Come mais do que o corpo gasta.",
    "diag-preguica": "Só preguiça. Não tem doença nenhuma.",
    "cons-otite-orelhas": "A orelha está vermelha por dentro, com cera e cheiro forte.",
    "cons-otite-micro": "O microscópio mostrou muitas bactérias na cera da orelha.",
    "cons-otite-nao-acaro": "O microscópio não mostrou nenhum ácaro.",
    "cons-otite-nao-dente": "As pistas não estão na boca. Veja o que você achou na orelha.",
    "cons-otite-cuida-1": "Limpar a orelha com o produto certo",
    "cons-otite-cuida-2": "Pingar o remédio de ouvido",
    "cons-otite-cuida-3": "Pôr o cotonete bem fundo",
    "cons-otite-evita-1": "O cotonete pode machucar lá dentro.",
    "cons-otite-cuida-4": "Esperar passar sem cuidar",
    "cons-otite-evita-2": "Sem cuidado, a orelha dói cada vez mais.",
    "cons-espinho-patas": "Tem um espinho na almofadinha da pata!",
    "cons-espinho-nao-torcao": "Olhe a ficha: você achou uma coisa na almofadinha.",
    "cons-espinho-nao-pulgas": "Pulga dá coceira no corpo. Aqui, é a pata que dói.",
    "cons-espinho-cuida-1": "Tirar o espinho com a pinça",
    "cons-espinho-cuida-2": "Limpar a pata e descansar",
    "cons-espinho-cuida-3": "Correr para a dor passar",
    "cons-espinho-evita-1": "Correr faz a pata doer mais. Agora é hora de descansar.",
    "cons-espinho-cuida-4": "Deixar o espinho lá",
    "cons-espinho-evita-2": "O espinho pode entrar mais fundo. É melhor tirar.",
    "cons-micose-pelo": "Tem uma falha redonda no pelo, com casquinhas na pele.",
    "cons-micose-fungo": "Os pelos brilharam verdinhos, e o teste achou um fungo.",
    "cons-micose-nao-pulgas": "Não tem pulga no pelo. O exame achou outra coisa.",
    "cons-micose-nao-alergia": "O exame achou um fungo. Alergia não tem fungo.",
    "cons-micose-cuida-1": "Usar o remédio de pele até o fim",
    "cons-micose-cuida-2": "Lavar as mãos depois do carinho",
    "cons-micose-cuida-3": "Emprestar a escova para outro bicho",
    "cons-micose-evita-1": "A micose passa pela escova. Cada bicho usa a sua.",
    "cons-micose-cuida-4": "Parar o remédio quando o pelo crescer",
    "cons-micose-evita-2": "O fungo ainda pode estar lá. O veterinário avisa a hora de parar.",
    "cons-carrapato-temp": "39,9 graus. Está com febre!",
    "cons-carrapato-pelo": "Tem um carrapato escondido no pelo.",
    "cons-carrapato-sangue": "O exame de sangue mostrou a doença do carrapato.",
    "cons-carrapato-nao-preguica": "Febre não é preguiça. O corpo está pedindo ajuda.",
    "cons-carrapato-nao-barriga": "O problema não é na barriga. O exame de sangue mostrou outra coisa.",
    "cons-carrapato-cuida-1": "Dar o remédio do veterinário até o fim",
    "cons-carrapato-cuida-2": "Usar proteção contra carrapato",
    "cons-carrapato-cuida-3": "Dar remédio de gente",
    "cons-carrapato-evita-1": "Remédio de gente pode fazer muito mal aos bichos.",
    "cons-carrapato-cuida-4": "Dar banho gelado",
    "cons-carrapato-evita-2": "O banho gelado dá tremedeira e não cura a doença.",
    "cons-acaro-orelhas": "Tem uma sujeira escura, parecida com pó de café.",
    "cons-acaro-micro": "O microscópio mostrou ácaros andando na sujeira da orelha.",
    "cons-acaro-nao-otite": "A orelha está irritada, sim. Mas o microscópio mostrou quem causou: os ácaros.",
    "cons-acaro-nao-pulgas": "As pistas estão dentro da orelha. O microscópio mostrou outro bichinho.",
    "cons-acaro-cuida-1": "Limpar a orelha e usar o remédio certo",
    "cons-acaro-cuida-2": "Tratar os outros bichos da casa",
    "cons-acaro-cuida-3": "Pôr óleo de cozinha na orelha",
    "cons-acaro-evita-1": "Óleo de cozinha não é remédio. Use só o que o veterinário passou.",
    "cons-acaro-cuida-4": "Dormir junto com outros bichos",
    "cons-acaro-evita-2": "O ácaro passa de um bicho para outro. Espere o tratamento acabar.",
    "cons-pulgas-pelo": "O pente fino achou pontinhos pretos. É cocô de pulga!",
    "cons-pulgas-nao-alergia": "Alergia também coça. Mas o pente fino achou cocô de pulga.",
    "cons-pulgas-nao-micose": "A micose deixa falhas redondas. Aqui, o pente fino achou outra coisa.",
    "cons-pulgas-cuida-1": "Usar o antipulgas do veterinário",
    "cons-pulgas-cuida-2": "Limpar a casa e lavar a caminha",
    "cons-pulgas-cuida-3": "Usar o mesmo antipulgas no cão e no gato",
    "cons-pulgas-evita-1": "O produto de cão pode fazer muito mal ao gato. Cada um usa o seu.",
    "cons-pulgas-cuida-4": "Tratar só um bicho da casa",
    "cons-pulgas-evita-2": "A pulga pula de um bicho para outro. Trate todos.",
    "cons-dente-boca": "Tem sujeira amarela grudada nos dentes. A gengiva está vermelha.",
    "cons-dente-raiox": "Com o pet dormindo, o raio-X mostrou a raiz de um dente inflamada.",
    "cons-dente-nao-barriga": "O problema não é na barriga. O raio-X mostrou o dente.",
    "cons-dente-nao-preguica": "Comer devagar não é preguiça. A boca está doendo.",
    "cons-dente-cuida-1": "Limpar os dentes com o pet dormindo",
    "cons-dente-cuida-2": "Escovar os dentes em casa todo dia",
    "cons-dente-cuida-3": "Usar pasta de dente de gente",
    "cons-dente-evita-1": "A pasta de gente faz mal ao pet. Existe uma só para bichos.",
    "cons-dente-cuida-4": "Raspar os dentes em casa",
    "cons-dente-evita-2": "Raspar em casa machuca. Quem faz a limpeza é o veterinário.",
    "cons-barriga-barriga": "A barriga está sensível e faz barulho.",
    "cons-barriga-coco": "O exame não achou vermes. É só a barriga irritada.",
    "cons-barriga-nao-vermes": "O exame de cocô não achou vermes.",
    "cons-barriga-nao-dente": "As pistas não estão na boca. Olhe a ficha: o que aconteceu ontem?",
    "cons-barriga-cuida-1": "Dar água fresca aos pouquinhos",
    "cons-barriga-cuida-2": "Dar a comida leve do veterinário",
    "cons-barriga-cuida-3": "Dar churrasco para animar",
    "cons-barriga-evita-1": "Comida gordurosa irrita ainda mais a barriga.",
    "cons-barriga-cuida-4": "Deixar o lixo aberto",
    "cons-barriga-evita-2": "O pet pode comer lixo de novo. Feche bem a lata.",
    "cons-vermes-barriga": "A barriga está redonda e estufada.",
    "cons-vermes-peso": "O peso está baixo.",
    "cons-vermes-coco": "O exame achou ovinhos de vermes no cocô.",
    "cons-vermes-nao-peso": "Quem está com peso demais engorda. Aqui, é o contrário.",
    "cons-vermes-nao-barriga": "O exame de cocô achou ovinhos de vermes.",
    "cons-vermes-cuida-1": "Dar o remédio de vermes do veterinário",
    "cons-vermes-cuida-2": "Recolher o cocô e lavar as mãos",
    "cons-vermes-cuida-3": "Dar uma receita caseira",
    "cons-vermes-evita-1": "Receita caseira não tira os vermes e pode fazer mal.",
    "cons-vermes-cuida-4": "Deixar o cocô no quintal",
    "cons-vermes-evita-2": "Os ovinhos ficam no chão e podem passar para bichos e para gente.",
    "cons-tosse-peito": "O pulmão está limpo. A tosse seca vem da garganta.",
    "cons-tosse-raiox": "O raio-X mostrou o pulmão limpinho.",
    "cons-tosse-nao-pneumonia": "O raio-X mostrou o pulmão limpinho. Não é pneumonia.",
    "cons-tosse-nao-engasgo": "Não tem nada preso na garganta. Lembre do cão que tossia.",
    "cons-tosse-cuida-1": "Descansar bastante em casa",
    "cons-tosse-cuida-2": "Ficar longe de outros cães até sarar",
    "cons-tosse-cuida-3": "Brincar com os amigos no parque",
    "cons-tosse-evita-1": "A tosse passa de um cão para outro. Espere sarar.",
    "cons-tosse-cuida-4": "Puxar pela coleira no pescoço",
    "cons-tosse-evita-2": "A coleira aperta a garganta e dá mais tosse. Use um peitoral.",
    "cons-cistite-aviso": "Gato que não consegue fazer xixi precisa do veterinário na hora.",
    "cons-cistite-barriga": "A barriga está sensível perto da bexiga.",
    "cons-cistite-xixi": "O exame de xixi mostrou a bexiga inflamada.",
    "cons-cistite-nao-birra": "Não é birra. O exame mostrou que o xixi está doendo.",
    "cons-cistite-nao-barriga": "O problema é no xixi. O exame mostrou a bexiga inflamada.",
    "cons-cistite-cuida-1": "Pôr água fresca em vários lugares",
    "cons-cistite-cuida-2": "Deixar a casa calma e a caixa limpa",
    "cons-cistite-cuida-3": "Brigar por causa do xixi",
    "cons-cistite-evita-1": "Brigar assusta, e o susto piora a cistite.",
    "cons-cistite-cuida-4": "Dar menos água",
    "cons-cistite-evita-2": "Com pouca água, o xixi fica forte e dói mais.",
    "cons-peso-peso": "O peso está alto demais.",
    "cons-peso-barriga": "É difícil sentir as costelas embaixo da gordurinha.",
    "cons-peso-nao-preguica": "Não é preguiça. O corpo está pesado e cansa mais.",
    "cons-peso-nao-vermes": "Com vermes, o pet emagrece. A balança mostrou o contrário.",
    "cons-peso-cuida-1": "Dar a comida na medida certa",
    "cons-peso-cuida-2": "Brincar e se mexer um pouco todo dia",
    "cons-peso-cuida-3": "Parar de dar comida",
    "cons-peso-evita-1": "Ficar sem comer faz muito mal. É só dar a medida certa.",
    "cons-peso-cuida-4": "Correr muito já no primeiro dia",
    "cons-peso-evita-2": "Comece devagar, para não cansar nem doer.",
}
# Ditas por quem traz o pet.
CONSULTAS_TUTOR = {
    "caso-consulta-otite": "Balança a cabeça toda hora e coça a orelha.",
    "cons-otite-conversa": "Começou faz três dias. A orelha está com um cheiro ruim.",
    "caso-consulta-espinho": "Está mancando e não para de lamber a pata.",
    "cons-espinho-conversa": "Brincou no mato ontem e voltou mancando.",
    "caso-consulta-micose": "Apareceu uma falha redonda no pelo.",
    "cons-micose-conversa": "Meu filho também está com uma manchinha redonda no braço.",
    "caso-consulta-carrapato": "Não quer comer nem brincar. Só quer dormir.",
    "cons-carrapato-conversa": "Faz duas semanas, achei um carrapato no pescoço.",
    "caso-consulta-acaro": "Coça as orelhas sem parar.",
    "cons-acaro-conversa": "Brincou com um gato da rua. Depois, começou a coceira.",
    "caso-consulta-pulgas": "Coça e morde o pelo toda hora.",
    "cons-pulgas-conversa": "A coceira é pior perto do rabo. Eu também levei umas picadas na perna.",
    "caso-consulta-dente": "Está com mau hálito e come bem devagar.",
    "cons-dente-conversa": "A ração cai da boca. A gente nunca escovou os dentes.",
    "caso-consulta-barriga": "Vomitou e está com o cocô mole.",
    "cons-barriga-conversa": "Ontem, virou o lixo da cozinha e comeu os restos.",
    "caso-consulta-vermes": "Come muito, mas não engorda.",
    "cons-vermes-conversa": "Faz muito tempo que não toma remédio de vermes.",
    "caso-consulta-tosse": "Está com uma tosse seca e forte.",
    "cons-tosse-conversa": "Semana passada, brincou com um cão que tossia.",
    "caso-consulta-cistite": "Vai à caixa de areia toda hora e faz pouquinho xixi.",
    "cons-cistite-conversa": "Tem uma obra barulhenta em casa. Agora faz xixi fora da caixa.",
    "caso-consulta-peso": "Cansa logo e não quer mais brincar.",
    "cons-peso-conversa": "Ganha petisco toda hora e quase não brinca.",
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
    "adestra": [
        ("Guie com o petisco, bem devagar. O cachorro segue com o focinho.",
         "O que ajuda o cachorro a entender?"),
        ("Dê o petisco na hora em que ele acerta.",
         "Quando a gente dá o petisco?"),
        ("Nunca dê bronca. Quem tem medo não aprende.",
         "O que fazer quando ele erra?"),
    ],
    "aves": [
        ("Borrife água morna bem de leve, como uma chuvinha.",
         "Como é o banho das aves?"),
        ("A ave se seca sozinha, em um lugar quente e sem vento.",
         "Onde a ave se seca?"),
        ("Nunca aperte o peito da ave: ela precisa dele para respirar.",
         "Onde a gente nunca aperta a ave?"),
    ],
    "hamster": [
        ("Hamster não toma banho de água: ele sente muito frio.",
         "Pode dar banho de água no hamster?"),
        ("Ele se limpa na areia própria para banho. Pó fininho faz mal.",
         "O que limpa o hamster?"),
        ("O hamster dorme de dia. Espere ele acordar para cuidar dele.",
         "Quando a gente cuida do hamster?"),
    ],
    "chinchila": [
        ("A água faz mal: o pelo dela é tão cheio que não seca direito.",
         "Por que a chinchila não toma banho de água?"),
        ("O banho dela é de pó próprio, por até 10 minutos.",
         "Como é o banho da chinchila?"),
        ("Nunca puxe o pelo nem a cauda. Ela gosta de lugar fresco e seco.",
         "O que a gente nunca puxa na chinchila?"),
    ],
    "gestao": [
        ("Antes de gastar, olhe as contas que vêm na sexta-feira.",
         "O que olhar antes de gastar?"),
        ("Compare os preços e converse com o fornecedor: dá para ter desconto.",
         "Como pagar menos ao fornecedor?"),
        ("Guarde uma parte do que sobra, para os dias ruins.",
         "O que fazer com uma parte do que sobra?"),
    ],
    "parto": [
        ("Quando os filhotes não conseguem nascer sozinhos, a cirurgia ajuda.",
         "Para que serve essa cirurgia?"),
        ("Seque o filhote com a toalha, começando pela carinha. Nunca balance!",
         "Como a gente seca o filhote?"),
        ("O filhote sente frio. Ele precisa de um ninho quentinho e do leite da mãe.",
         "Do que o filhote precisa logo que nasce?"),
    ],
    "dentes": [
        ("O tártaro é uma sujeira dura que gruda no dente.",
         "O que é o tártaro?"),
        ("A limpeza é feita com o pet dormindo: não dói, e ele não se mexe.",
         "Como o pet fica na limpeza dos dentes?"),
        ("Em casa, escove os dentes do pet com pasta de bicho, nunca a de gente.",
         "Qual pasta a gente usa no pet?"),
    ],
    "socorro": [
        ("Na emergência, respire e tenha calma. O pet percebe.",
         "O que vem primeiro na emergência?"),
        ("Olhe dentro da boca com uma luz. Só tire o que der para ver.",
         "O que a gente tira da boca do pet?"),
        ("Depois do susto, o veterinário sempre examina o pet.",
         "E depois que o engasgo passa?"),
    ],
}
NOTAS = {"0": "zero estrelas", "0.5": "meia estrela", "1": "uma estrela", "1.5": "uma estrela e meia", "2": "duas estrelas", "2.5": "duas estrelas e meia",
         "3": "três estrelas", "3.5": "três estrelas e meia", "4": "quatro estrelas",
         "4.5": "quatro estrelas e meia", "5": "cinco estrelas"}


# A segunda pergunta de cada cuidado (CURSOS.outras, no jogo)
PROVAS_B = {
    "coelho": ["Pode dar banho de chuveiro no coelho?", "Para que serve a escova macia?", "Como são as orelhas do coelho?"],
    "porquinho": ["Quanta água a gente usa no porquinho-da-índia?", "Por que secar bem o porquinho-da-índia?", "O que usar no lugar do secador?"],
    "pato": ["O que a gente pode fazer com as penas do pato?", "O que protege as penas do pato?", "O que fazer com o pato molhado?"],
    "cobra": ["Para que serve a água morna no banho da cobra?", "Como são as escamas da cobra?", "Por que não usar o secador na cobra?"],
    "ultrassom": ["O gel dói?", "Para onde a gente olha no ultrassom?", "Para ver filhotes na barriga, qual exame ajuda?"],
    "cirurgia": ["Quando a gente põe as luvas?", "O pet sente dor na cirurgia?", "O que a tela mostra durante a cirurgia?"],
    "adestra": ["Como a gente mexe o petisco?", "Ele sentou! O que fazer agora?", "O que acontece com quem leva bronca?"],
    "aves": ["O que a gente usa para molhar as penas?", "Por que não usar o secador na ave?", "Para que a ave precisa do peito livre?"],
    "hamster": ["O que o hamster sente quando se molha?", "Por que não usar pó fininho no hamster?", "O que fazer se o hamster está dormindo?"],
    "chinchila": ["Como é o pelo da chinchila?", "Quanto tempo dura o banho de pó?", "Qual lugar é bom para a chinchila?"],
    "gestao": ["Quando vencem as contas da clínica?", "O que uma boa conversa com o fornecedor traz?", "Para que serve o dinheiro guardado?"],
    "parto": ["Quem essa cirurgia ajuda?", "Pode balançar o filhote?", "Como é o ninho dos filhotes?"],
    "dentes": ["Onde o tártaro gruda?", "Por que o pet dorme na limpeza?", "O que ajuda os dentes em casa?"],
    "socorro": ["Por que a gente tem calma?", "O que ajuda a enxergar dentro da boca?", "Quem examina o pet depois do susto?"],
}


def catalogo():
    falas = [{"id": f"narrador-{k}", "papel": "narrador", "texto": v} for k, v in NARRADOR.items()]
    falas += [{"id": f"narrador-nota-{k.replace('.', '-')}", "papel": "narrador", "texto": f"A nota foi {v}."}
              for k, v in NOTAS.items()]
    falas += [{"id": f"narrador-{k}", "papel": "narrador", "texto": v} for k, v in CONSULTAS.items()]
    for k, aula in CURSOS.items():
        for i, (cuidado, pergunta) in enumerate(aula, 1):
            falas.append({"id": f"narrador-curso-{k}-{i}", "papel": "narrador", "texto": cuidado})
            falas.append({"id": f"narrador-prova-{k}-{i}", "papel": "narrador", "texto": pergunta})
            falas.append({"id": f"narrador-prova-{k}-{i}b", "papel": "narrador", "texto": PROVAS_B[k][i - 1]})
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
        for k, v in JEITOS_CLIENTE.items():
            f(f"jeito-{k}", v)
        for k, v in BANHOS.items():
            f(f"banho-{k}", v)
        f("pedido-banho", "Quero um banho completo, por favor!")
        for k, nome in CORTES.items():
            f(f"pedido-tosa-{k}", f"Quero banho e tosa. Trouxe a foto do corte: {nome}.")
        f("pedido-limpeza", "Quero uma limpeza completa, do jeito certo!")
        f("caso-ultra-filhotes", "Acho que tem filhotes na barriga. Quantos serão?")
        f("caso-ultra-engoliu", "Acho que engoliu alguma coisa. Pode olhar a barriga?")
        f("caso-cirurgia-engoliu", "Engoliu uma coisa e precisa operar para tirar.")
        f("caso-cirurgia-caroco", "Tem um carocinho na barriga e precisa operar para tirar.")
        f("caso-hotel-1", "Vou viajar e volto amanhã. Deixei um bilhete com os cuidados.")
        f("caso-hotel-2", "Vou viajar por duas noites. Deixei um bilhete com os cuidados.")
        f("caso-hotel-3", "Vou viajar por três noites. Deixei um bilhete com os cuidados.")
        f("caso-adestra-comandos", "Quero que aprenda a sentar, deitar e dar a pata.")
        f("caso-parto-cesarea", "Os filhotes vão nascer hoje e precisam da sua ajuda!")
        f("caso-dentes-limpeza", "Está com mau hálito. Quero limpar os dentes.")
        f("caso-curativo-pata", "Machucou a pata no passeio. Está mancando um pouco.")
        f("caso-socorro-engasgo", "Socorro! Engasgou com alguma coisa!")
        f("caso-pontos-briga", "Machucou a pata em uma briga e precisa de pontos.")
        for k, v in CONSULTAS_TUTOR.items():
            f(k, v)
        f("aviso-gato", "Cuidado, que gato não gosta muito de água!")
        f("voltei", "Voltei, como a gente combinou!")
        f("caro", "Está caro demais! Pode baixar um pouco?")
        f("caro-ainda", "Ainda está caro para mim. Pode baixar mais?")
        f("desistiu", "Vou procurar outro lugar. Até mais!")
        f("loja-quer", "Vou levar da loja também!")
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
