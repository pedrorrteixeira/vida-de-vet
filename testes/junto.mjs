const go=async q=>{await cmd('Page.navigate',{url:'http://localhost:8000/prototipos/jogo/?teste'+q});for(let i=0;i<80;i++){await zz(100);if(await ev(`!!window.__vdv&&!document.getElementById('bAbrir').disabled`).catch(()=>false))return}throw Error('não abriu')};
const zera=async()=>{await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev('localStorage.clear()')};
const bt=async(raiz,t)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('${raiz} button')].find(b=>b.textContent.includes('${t}'));if(!b||b.disabled)return false;b.click();return true})()`);if(!r)throw Error('sem botão '+t);await zz(80)};
const criar=async a=>{await bt('#sJog',a);await bt('#sJog','Pronto!');await zz(200)};
const ls=k=>ev(`localStorage.getItem('${k}')`);
try{
await tam(1280,900);await zera();await go('');
ok(/Quem é você/.test(await txt('sHint')),'máquina nova pergunta quem é');ok(!await vis('bAbrir'),'não dá para começar sem jogador');await foto('j-novo');
await criar('Cometa');ok(await vis('bAbrir'),'jogador criado pode abrir');await cl('bAbrir');await est('obra');
ok((await J('.caixa'))===3000,'jogo novo com R$ 3.000');await ev(`__vdv.jogo.caixa=2500`);await cl('bPausa');await cl('bSair');await est('start');
await bt('#sJog','Outra pessoa');ok(await ev(`[...document.querySelectorAll('.apelidos button')].find(b=>b.textContent==='Cometa').disabled`),'apelido usado fica bloqueado');
await criar('Panda');await cl('bAbrir');await est('obra');ok((await J('.caixa'))===3000,'a segunda pessoa começa do zero',await J('.caixa'));await cl('bPausa');await cl('bSair');await est('start');await zz(200);
ok(/Quem vai jogar/.test(await txt('sHint'))&&!await vis('bAbrir'),'com dois, pergunta quem joga');await foto('j-dois');
await bt('#sJog','Cometa');await cl('bAbrir');await est('obra');ok((await J('.caixa'))===2500,'Cometa volta para o próprio jogo');
await go('');ok(await ev('__vdv.eu')===null,'ao reabrir, pergunta de novo');
// jogo antigo é preservado e ganha dono
const antigo=await ev(`(()=>{const l=JSON.parse(localStorage['vdv-jogadores']).lista;return localStorage['vdv-jogo4-'+l[0].id]})()`);
await zera();await ev(`localStorage.setItem('vdv-jogo4',${JSON.stringify(antigo)})`);await go('');
ok(/De quem é/.test(await txt('sHint')),'jogo guardado pede o dono');ok(await ls('vdv-jogo4')===antigo,'o jogo antigo não mudou');
await bt('#sJog','Jogo guardado');await criar('Estrela');ok(/dia 1/.test(await txt('sHint')),'o dono continua o jogo guardado',await txt('sHint'));await cl('bAbrir');await est('obra');ok((await J('.caixa'))===2500,'com o caixa certo');
// ajuda
await zera();await go('&pronta&cursos');await cl('bAbrir');await est('sala');ok(!await vis('dEquipe'),'sozinho, não aparece a escolha');
await cl('bPausa');await cl('bSair');await est('start');await bt('#sJog','Outra pessoa');await criar('Panda');const pd=await ev('__vdv.eu');
await bt('#sJog','Cometa');await cl('bAbrir');await est('sala');ok(await vis('dEquipe'),'com dois, escolhe quem cuida');
await bt('#dEquipe','Panda');ok(await J('.quem')===pd,'Panda é quem cuida');await foto('j-sala');
await ev(`(()=>{const j=__vdv.jogo,f=j.fila[0];f.raca='Coelho';f.cor=__vdv.RACAS.find(r=>r.nome==='Coelho').cores[0].nome;f.exame=null;f.corte=null;__vdv.abrirSala()})()`);
ok(await ev(`document.querySelector('#dFila .card button').disabled`),'sem diploma, Panda não atende coelho',await ev(`document.querySelector('#dFila .warn').textContent`));
await ev(`__vdv.atenderTeste?.()`);
await ev(`(()=>{const j=__vdv.jogo,f=j.fila[0];f.raca='Vira-lata';f.cor=__vdv.RACAS.find(r=>r.nome==='Vira-lata').cores[0].nome;__vdv.abrirSala()})()`);
const cx=await J('.caixa');await atender1();ok(/Panda/.test(await txt('rQuem')),'a recepção diz quem cuida',await txt('hSub'));await foto('j-rec');
// fecha no meio e volta
await go('&pronta');await bt('#sJog','Cometa');await zz(300);await cl('bAbrir');await est('rec');ok(await J('.atual.por')===pd,'ao reabrir, Panda continua cuidando');
await nome();await por(50);await cl('bCombinar');await est('banho');await limpar();await zz(80);await cl('bFim');await est('pag');await troco();
const H=await J('.hoje'),rec=await ev(`Object.keys(localStorage).filter(k=>k.startsWith('vdv-ganho-')).map(k=>[k,localStorage[k]])`);
ok(rec.length===1&&rec[0][1]==='15'&&rec[0][0].includes(pd),'Panda tem R$ 15 para receber',JSON.stringify(rec));ok(H.gastos.equipe===15&&H.feitos[0].por==='Panda','a parte sai da clínica');
const g=H.gastos;ok(Math.abs(await J('.caixa')-(cx+50-g.shampoo-g.agua-g.energia-g.lamina-g.material-15))<.011,'caixa da clínica certo',await J('.caixa'));await foto('j-av');
await go('&pronta');ok((await ev(`Object.keys(localStorage).filter(k=>k.startsWith('vdv-ganho-')).length`))===1,'reabrir não paga duas vezes');
await bt('#sJog','Panda');ok(/ganhou R\$.15 ajudando/.test(await txt('sHint')),'Panda vê o que ganhou',await txt('sHint'));
await cl('bAbrir');await est('sala');ok((await J('.caixa'))===3015,'o ganho entra no caixa de Panda',await J('.caixa'));ok((await ev(`Object.keys(localStorage).filter(k=>k.startsWith('vdv-ganho-')).length`))===0,'e só uma vez');
// segunda janela
const nv=await cmd('Target.createTarget',{url:'http://localhost:8000/prototipos/jogo/?teste&pronta'});await zz(3000);
const al=(await (await fetch(alvo.webSocketDebuggerUrl.replace('ws:','http:').replace(/\/devtools.*/,'/json'))).json()).find(t=>t.id===nv.result.targetId);
const w2=new WebSocket(al.webSocketDebuggerUrl);await new Promise(r=>w2.onopen=r);const e2=x=>new Promise(r=>{w2.onmessage=m=>r(JSON.parse(m.data).result.result?.value);w2.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:x,returnByValue:true,awaitPromise:true}}))});
const b2=t=>e2(`[...document.querySelectorAll('#sJog button')].find(b=>b.textContent.includes('${t}')).click()`);
await b2('Panda');await zz(500);await e2(`document.getElementById('bAbrir').click()`);await zz(1300);ok(await e2('__vdv.tela')==='sala','a janela nova assume o jogo');ok(await tela()==='start','a janela antiga volta ao início',await txt('sHint'));const s0=await ls('vdv-jogo4-'+pd);await ev(`dispatchEvent(new Event('pagehide'))`);ok(s0===await ls('vdv-jogo4-'+pd),'e não salva por cima');
await e2(`document.getElementById('bPausa').click();document.getElementById('bSair').click()`);await zz(300);await bt('#sJog','Panda');await cl('bAbrir');await est('sala');
await b2('Cometa');await zz(500);await e2(`document.getElementById('bAbrir').click()`);await zz(900);ok(await e2('__vdv.tela')!=='start','outro jogador joga ao mesmo tempo',await e2('__vdv.tela'));
await e2(`fetch('http://localhost:8000/README.md').then(()=>1)`);w2.close();await cmd('Target.closeTarget',{targetId:nv.result.targetId});await zz(400);
// fim do dia com ajuda e tirar jogador
await cl('bPausa');await cl('bSair');await est('start');await bt('#sJog','Cometa');await zz(300);await cl('bAbrir');await zz(500);if(await tela()==='av')await cl('bProx');await est('sala');await ev(`__vdv.jogo.fila=[];__vdv.jogo.chegadas=[];__vdv.jogo.min=960;__vdv.abrirSala()`);await cl('bFechar');await est('fim');
ok(/Parte de quem ajudou/.test(await txt('fContas'))&&/por Panda/.test(await txt('fFeitos')),'o fim do dia mostra a ajuda');await foto('j-fim');
await cl('bPausa');await cl('bSair');await est('start');await bt('#sJog','Panda');await cl('bTirar');await zz(100);await foto('j-tirar');await cl('bNovoSim');await zz(400);
ok((await ev('__vdv.jogadores.length'))===1&&await ls('vdv-jogo4-'+pd)===null,'tirou Panda');ok(!!await ls('vdv-jogo4'),'o jogo de Cometa ficou');
for(const [w,h] of [[390,800],[844,390],[360,640]]){await tam(w,h,true);await go('');await bt('#sJog','Outra pessoa');ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'cabe em '+w);await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:true}).then(r=>fs.writeFileSync(DIR+'/j-cel'+w+'.png',Buffer.from(r.result.data,'base64')))}
