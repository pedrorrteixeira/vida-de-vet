import {spawn} from 'node:child_process';import fs from 'node:fs';
const DIR=process.argv[2];const racas=process.argv.slice(3);
const prof=fs.mkdtempSync(DIR+'/perfil-');
const ch=spawn('google-chrome',['--headless=new','--remote-debugging-port=9333','--user-data-dir='+prof,'--no-first-run','--mute-audio','--window-size=1280,900','about:blank'],{stdio:'ignore'});
const zz=ms=>new Promise(r=>setTimeout(r,ms));
let alvo;for(let i=0;i<60&&!alvo;i++){await zz(250);try{alvo=(await (await fetch('http://127.0.0.1:9333/json')).json()).find(t=>t.type==='page')}catch{}}
const ws=new WebSocket(alvo.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const esp=new Map();let erros=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){esp.get(d.id)?.(d);return}
 if(d.method==='Runtime.exceptionThrown')erros.push('EXCECAO '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text));
 if(d.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(d.params.type))erros.push('console '+d.params.args.map(a=>a.value??a.description).join(' '));
 if(d.method==='Network.responseReceived'&&d.params.response.status>=400)erros.push(d.params.response.status+' '+d.params.response.url);
 if(d.method==='Network.loadingFailed'&&!d.params.canceled)erros.push('rede '+d.params.errorText)};
const cmd=(method,params={})=>new Promise(r=>{const n=++id;esp.set(n,r);ws.send(JSON.stringify({id:n,method,params}))});
const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw Error(e+' -> '+r.result.exceptionDetails.exception?.description);const v=r.result.result.value;return typeof v==='string'?v.replace(/\u00a0/g,' '):Array.isArray(v)?v.map(x=>typeof x==='string'?x.replace(/\u00a0/g,' '):x):v};
const foto=async n=>{const r=await cmd('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${DIR}/${n}.png`,Buffer.from(r.result.data,'base64'))};
const visivel=()=>ev(`['vStart','vRec','vBanho','vTosa','vPag','vAv'].find(v=>!document.getElementById(v).classList.contains('hide'))`);
const ate=async(v,t=8000)=>{const f=Date.now()+t;while(Date.now()<f){if(await visivel()===v)return true;await zz(100)}throw Error('esperava '+v+', está em '+await visivel())};
const clicar=async s=>{await ev(`document.querySelector('${s}').scrollIntoView({block:'center'})`);await zz(60);const b=await ev(`(()=>{const r=document.querySelector('${s}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
 for(const type of ['mousePressed','mouseReleased'])await cmd('Input.dispatchMouseEvent',{type,x:b[0],y:b[1],button:'left',buttons:1,clickCount:1})};
// varre o canvas em zigue-zague, com o mouse apertado
const varrer=async(cv,x0,x1,y0,y1,passoY,passoX,curto=0)=>{
 await ev(`window.scrollTo(0,0);document.getElementById('${cv}').scrollIntoView({block:'center',behavior:'instant'})`);await zz(50);
 const r=await ev(`(()=>{const r=document.getElementById('${cv}').getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`);
 const M=(type,x,y)=>cmd('Input.dispatchMouseEvent',{type,x:r[0]+x*r[2],y:r[1]+y*r[3],button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
 let n=0;for(let y=y0,d=0;y<=y1;y+=passoY,d^=1){const a=d?x1:x0,b=d?x0:x1;await M('mousePressed',a,y);
  for(let k=0;k<=Math.abs(b-a)/passoX;k++){await M('mouseMoved',a+Math.sign(b-a)*k*passoX,y);await zz(12)}
  await M('mouseReleased',b,y);if(curto)await zz(curto)}};
for(const m of ['Page','Runtime','Network'])await cmd(m+'.enable');

const cat=JSON.parse(fs.readFileSync(DIR+'/catalogo.json'));
await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`window.__aud=[];window.__tts=[];const CAT=${JSON.stringify(cat)};
 const f0=window.fetch;window.fetch=(u,o)=>String(u).includes('falas.json')?Promise.resolve(new Response(JSON.stringify({falas:CAT}))):f0(u,o);
 window.Audio=function(s){const id=s.split('/').pop();__aud.push(id);return {pause(){},play(){setTimeout(()=>this.onended&&this.onended(),30);return Promise.resolve()}}};
 speechSynthesis.speak=u=>{__tts.push(u.text);setTimeout(()=>u.onend&&u.onend(),30)};`});
const tam=async(w,h,movel=false)=>{await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:movel})};

let falhas=0;const ok=(c,m,x='')=>{if(!c)falhas++;console.log((c?'  ok   ':'  FALHA ')+m+(x!==''?'  ['+x+']':''))};
const J=k=>ev(`JSON.parse(JSON.stringify(__vdv.jogo${k||''}))`),tela=()=>ev('__vdv.tela');
const ir=async(q='',limpar=false)=>{if(limpar)await ev('localStorage.clear()').catch(()=>{});
 if(limpar){await cmd('Page.navigate',{url:'about:blank'});await zz(200);await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(300);await ev('localStorage.clear()')}
 await cmd('Page.navigate',{url:'http://localhost:8000/prototipos/jogo/?teste'+q});for(let i=0;i<60;i++){await zz(100);if(await ev(`!!window.__vdv&&!document.getElementById('bAbrir').disabled`).catch(()=>false))return}throw Error('não abriu')};
const est=async t=>{for(let i=0;i<60;i++){if(await tela()===t)return;await zz(60)}throw Error('esperava '+t+', está em '+await tela())};
const cl=async id=>{const v=await ev(`(()=>{const e=document.getElementById('${id}');return !!e&&!e.disabled&&e.getClientRects().length>0})()`);if(!v)throw Error('botão '+id+' não está disponível em '+await tela());await ev(`document.getElementById('${id}').click()`)};
const vis=id=>ev(`document.getElementById('${id}').getClientRects().length>0`),txt=id=>ev(`document.getElementById('${id}').textContent`);
const nome=()=>ev(`(()=>{const f=document.getElementById('fNome');f.value=__vdv.cli.nome;f.dispatchEvent(new Event('input'))})()`);
const por=v=>ev(`(()=>{const f=document.getElementById('pVal');f.value='${v}';f.dispatchEvent(new Event('input'))})()`);
const atender1=async()=>{await ev(`document.querySelector('#dFila .card button').click()`);await est('rec')};
const limpar=()=>ev(`(()=>{for(const c of __vdv.cells){c.d=0;c.w=0;c.s=0}})()`);
const cortar=()=>ev(`(()=>{__vdv.cli.pres=Uint8Array.from(__vdv.cli.alvo)})()`);
const troco=async()=>{const [n,p]=(await txt('pgPerg')).match(/\d+/g).map(Number);await ev(`[...document.querySelectorAll('#pgOpts button')].find(b=>b.textContent.replace(/\\u00a0/g,' ')==='R$ ${n-p}').click()`);await est('av')};
const servir=async(min=100)=>{await nome();await cl('bCombinar');await est('banho');await ev(`__vdv.passar(${min})`);await limpar();await zz(60);await cl('bFim');await zz(60);if(await tela()==='tosa'){await cortar();await cl('bFimTosa')}await est('pag');await troco()};

const bt=async(re,n=0)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('#vObra button')].filter(b=>!b.disabled&&b.getClientRects().length&&${re}.test(b.textContent.replace(/\\u00a0/g,' ')));if(!b[${n}])return false;b[${n}].click();return true})()`);if(!r)throw Error('sem botão '+re+' em '+await J('.painel')+': '+(await ev(`[...document.querySelectorAll('#vObra button')].map(b=>(b.disabled?'x':'')+b.textContent).join(' | ')`)))};
const passo=()=>ev('__vdv.proximoPasso()'),painel=()=>J('.painel'),cor=()=>txt('oCorpo');
const achar=async()=>{const r=await ev(`(()=>{const r=document.getElementById('cVist').getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`);await ev(`document.getElementById('cVist').scrollIntoView({block:'center',behavior:'instant'})`);await zz(80);
 for(const id of await J('.clinica.vist.lista')){const q=await ev(`(()=>{const r=document.getElementById('cVist').getBoundingClientRect(),p=__vdv.PROBLEMAS['${id}'];return [r.x+p.x*r.width/800,r.y+p.y*r.height/480]})()`);for(const type of ['mousePressed','mouseReleased'])await cmd('Input.dispatchMouseEvent',{type,x:q[0],y:q[1],button:'left',buttons:1,clickCount:1});await zz(60)}};
const nomear=async n=>{await ev(`(()=>{const f=document.getElementById('oNome');f.value=${JSON.stringify(n)};f.dispatchEvent(new Event('input'))})()`)};
// só segue a orientação do jogo, como uma criança faria
const guiado=async(im,extra=false)=>{let dias=0;for(let i=0;i<80;i++){const p=await passo();if(await painel()!=='hub')await bt('/^(Voltar|Que bom!)$/');
 if(p==='inaugurar')return await J('.dia');
 await ev(`document.querySelector('#oCorpo .bar .hot').click()`);
 if(p==='imovel'){await bt('/Quero este/',im);await bt('/Assinar/')}
 else if(p==='marca'){await nomear('Pelo Feliz');await bt('/Ficou pronta/');if(extra){await ev(`[...document.querySelectorAll('.passo')].find(b=>/Serviços/.test(b.textContent)).click()`);await bt('/Comprar por R\\$ 600/');await bt('/Comprar por R\\$ 300/').catch(()=>{});await bt('/Voltar/')}}
 else if(p==='servicos')await bt('/Comprar por R\\$ 800/');else if(p==='reforma')await bt('/Fazer por/');else if(p==='licencas')await bt('/Pedir por/');
 else if(p==='banco')await bt('/^Pegar R/');else if(p==='vistoria')await achar();else if(p==='esperar')dias++}throw Error('não conseguiu abrir: '+await passo())};
await tam(1280,810);
const pular='';
try{
console.log('== 1. abrir na melhor ordem');
await ir('',true);ok(await txt('sCaixa')==='R$ 3.000','começa com R$ 3.000');await cl('bAbrir');await est('obra');ok(await passo()==='imovel'&&await txt('sHora')==='1'&&!await vis('stFila'),'primeiro passo: imóvel, dia 1');await zz(400);await foto('o-hub0');
ok(await ev(`[...document.querySelectorAll('.passo')].filter(b=>b.disabled).length`)===4,'o resto fica trancado até ter imóvel');
await bt('/Escolher o imóvel/');await zz(300);await foto('o-imovel');await bt('/Quero este/',0);await zz(100);await foto('o-contrato');await bt('/Ver os outros/');await bt('/Quero este/',0);await bt('/Assinar/');ok((await J('.caixa'))===2700&&await passo()==='marca','assina e paga 1 semana',await txt('sCaixa'));
await bt('/Criar a logomarca/');ok(await ev(`[...document.querySelectorAll('#oCorpo button')].find(b=>/Ficou pronta/.test(b.textContent)).disabled`),'sem nome não termina');await nomear('Pelo & <b>Cia</b>');await bt('/Surpresa/');ok(await ev(`document.getElementById('oNome').value`)==='Pelo & <b>Cia</b>','Surpresa mantém o nome');await bt('/Ficou pronta/');ok((await txt('hSub')).split(' · ').pop()==='Pelo & <b>Cia</b>'&&!await ev(`!!document.querySelector('.rua b')`),'nome com < > aparece como texto');
await ev(`[...document.querySelectorAll('.passo')].find(b=>/Nome/.test(b.textContent)).click()`);await nomear('Focinho Feliz');for(const [a,b] of [['gato','Desenho'],['escudo','Forma'],/* a Surpresa pode ter usado estas cores: primeiro, outras duas */['verde','fundo'],['branco','desenho'],['roxo','fundo'],['amarelo','desenho']])await ev(`[...document.querySelectorAll('.opcoes>div')].find(d=>/${b==='fundo'?'Cor do fundo':b==='desenho'?'Cor do desenho':'^'+b}/.test(d.textContent)).querySelector('[aria-label="${a}"]').click()`);await zz(200);await foto('o-marca');
ok(await ev(`[...document.querySelectorAll('.opcoes>div')].find(d=>/Cor do desenho/.test(d.textContent)).querySelector('[aria-label="roxo"]').disabled`),'não deixa desenho e fundo da mesma cor');await bt('/Ficou pronta/');
await bt('/Ver as licenças/');await zz(150);await foto('o-licencas');ok((await ev(`[...document.querySelectorAll('#oCorpo .hot')].length`))===1,'só o CNPJ pode ser pedido');await bt('/Pedir por R\\$ 50/');await bt('/Voltar/');
await bt('/Ver os serviços/');await bt('/Comprar por R\\$ 800/');await zz(100);await foto('o-servicos');await bt('/Voltar/');await bt('/Ver a reforma/');for(let i=0;i<4;i++)await bt('/Fazer por/');await zz(100);await foto('o-reforma');await bt('/Voltar/');ok(await passo()==='esperar','nada mais a fazer hoje',await ev(`document.querySelector('#oCorpo .sub').textContent`));await zz(200);await foto('o-hub1');
await bt('/próximo dia/');ok(await J('.dia')===2&&/CNPJ/.test(await cor()),'dia 2: avisa o que ficou pronto',await ev(`document.querySelector('#oCorpo .ok').textContent`));
await bt('/Ver as licenças/');for(let i=0;i<3;i++)await bt('/Pedir por/');await bt('/Voltar/');await bt('/próximo dia/');await bt('/Ver as licenças/');await bt('/Pedir por R\\$ 100/');await bt('/Voltar/');await bt('/próximo dia/');ok(await passo()==='vistoria','dia 4: vistoria');await bt('/Receber a vistoria/');await zz(300);await foto('o-vist1');await bt('/Dica/');await zz(200);await foto('o-vist2');
// toque fora não conta; fecha no meio e continua
await ev(`(()=>{const c=document.getElementById('cVist'),r=c.getBoundingClientRect();c.dispatchEvent(new MouseEvent('click',{clientX:r.x+r.width*.66,clientY:r.y+r.height*.28,bubbles:true}));const id=__vdv.jogo.clinica.vist.lista[0],p=__vdv.PROBLEMAS[id];c.dispatchEvent(new MouseEvent('click',{clientX:r.x+p.x*r.width/800,clientY:r.y+p.y*r.height/480,bubbles:true}))})()`);ok((await J('.clinica.vist.achados')).length===1,'acha 1 problema; toque vazio não conta');
await ir('');ok(/montando a clínica/.test(await txt('sHint')),'início sabe que está montando',await txt('sHint'));await cl('bAbrir');await est('obra');ok(await painel()==='vistoria'&&(await J('.clinica.vist.achados')).length===1,'reabre no meio da vistoria');await achar();await zz(200);await foto('o-vist3');ok((await J('.clinica.vistoriaOk'))===true,'vistoria aprovada');await bt('/Que bom/');ok(await passo()==='inaugurar','tudo pronto no dia 4',`sobrou ${await txt('sCaixa')}`);ok((await J('.caixa'))===3000-300-50-800-850-150-120-100-100,'contas da abertura batem');await zz(200);await foto('o-pronta');
await bt('/Inaugurar/');await est('sala');const j0=await J();ok(j0.dia===5&&j0.clinica.aberta&&/sexta-feira, dia 10: R\$ 300/.test(await txt('dContas')),'abre no dia 5; contas só na outra sexta',await txt('dContas'));await zz(700);await foto('o-sala');
console.log('== 2. serviços escolhidos');
const tipos=async()=>ev(`(()=>{const r={gato:0,tosa:0,n:0};for(let i=0;i<60;i++){document.getElementById('bFechar');const j=__vdv.jogo;for(const f of [...j.fila,...j.chegadas]){r.n++;if(/Gato/.test(f.raca))r.gato++;if(f.corte)r.tosa++}j.fila=[];j.chegadas=[];__vdv.abrirSala();document.getElementById('bFechar').click();j.caixa=999;document.getElementById('bAmanha').click()}return r})()`);
let r=await tipos();ok(r.gato===0&&r.tosa===0&&r.n>100,'só banho: nenhum gato, nenhuma tosa',JSON.stringify(r));
await cl('bEscritorio');await est('obra');await zz(200);await foto('o-escritorio');ok(!/Reforma|Licenças/.test(await cor()),'escritório sem reforma e licenças');await bt('/Serviços/');await bt('/Comprar por R\\$ 600/');ok(/começam a pedir amanhã/.test(await cor()),'tosa vale a partir de amanhã');await bt('/Comprar por R\\$ 300/');await bt('/Voltar/');await bt('/sala de espera/');await est('sala');r=await tipos();ok(r.gato>0&&r.tosa>0,'depois de comprar, aparecem gatos e tosa',JSON.stringify(r));
console.log('== 3. empréstimo, sexta-feira e compra do imóvel');
await ir('&pronta',true);await cl('bAbrir');await est('sala');await cl('bEscritorio');await est('obra');await bt('/Banco/');await bt('/^\\+$/');await bt('/^\\+$/');await bt('/^4 semanas$/');await zz(150);await foto('o-banco');const parc=await ev('__vdv.parcelaDe(2000,4)');ok(parc===540,'R$ 2.000 em 4 vezes: 4 x R$ 540, juros R$ 160',await cor());
await bt('/^Pegar R/');ok((await J('.caixa'))===5000&&(await J('.clinica.emprestimos')).length===1,'dinheiro entra no caixa');ok(await ev(`[...document.querySelectorAll('#oCorpo button')].filter(b=>/^Pegar R/.test(b.textContent)).length`)===1,'ainda dá para pegar o resto do limite');await bt('/Voltar/');await bt('/sala de espera/');await est('sala');
const fecharDia=async()=>{await ev(`(()=>{__vdv.jogo.fila=[];__vdv.jogo.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim')};
let c=5000;for(let d=1;d<=21;d++){await fecharDia();const j=await J();const paga=j.dia%5===0;if(paga)c-=300+(d<=20?540:0);if(j.caixa!==c){ok(false,`caixa errado no dia ${d}`,`${j.caixa} esperado ${c}`);break}if(d===5){await zz(200);await foto('o-sexta');ok(true,'sexta paga aluguel e parcela',await ev(`document.getElementById('fContas').innerText.replace(/\\n/g,' ')`))}if(d===20){ok(!j.clinica.emprestimos.length&&/terminou de pagar/.test(await txt('fNotas')),'4ª parcela termina o empréstimo',`caixa ${j.caixa}`)}await cl('bAmanha');await est('sala')}
await ev('__vdv.jogo.caixa=100');for(let d=22;d<=25;d++){await fecharDia();if(d<25)await cl('bAmanha')}ok((await J('.caixa'))===-200&&/vermelho/.test(await txt('fNotas'))&&/− R\$ 200/.test(await txt('sCaixa')),'caixa no vermelho avisa e não trava',await txt('sCaixa'));await zz(200);await foto('o-vermelho');const cx=await J('.caixa');await ir('');await cl('bAbrir');await est('fim');ok((await J('.caixa'))===cx,'reabrir na sexta não cobra de novo');await cl('bAmanha');await est('sala');
await ev('__vdv.jogo.caixa=7000');await cl('bEscritorio');await est('obra');await bt('/Banco/');await bt('/^Pegar R/');const q=await ev('__vdv.quitacao(__vdv.jogo.clinica.emprestimos[0])');const a=await J('.caixa');await bt('/Quitar/');ok((await J('.caixa'))===a-q&&!(await J('.clinica.emprestimos')).length,'quitar adiantado',`R$ ${q}`);await bt('/Voltar/');await bt('/^Imóvel/');await bt('/Comprar o imóvel/');await zz(150);await foto('o-comprar');await bt('/Sim, comprar/');ok((await J('.clinica.comprado'))&&(await ev('__vdv.contasSemana().length'))===0,'imóvel comprado: sem aluguel',await txt('sCaixa'));await bt('/Voltar/');await bt('/sala de espera/');await est('sala');ok(await txt('dContas')==='','sem contas para avisar');
console.log('== 4. seguindo só a orientação do jogo');
for(const [i,n] of [[0,'sala'],[1,'loja'],[2,'casa']])for(const x of [false,true]){await ir('',true);await cl('bAbrir');await est('obra');const d=await guiado(i,x);const j=await J();ok(j.caixa>=0,`${n}${x?' com tosa e gatos':''}: abre`,`pronta no dia ${d}, caixa ${j.caixa}, empréstimos ${j.clinica.emprestimos.map(e=>e.valor).join('+')||'nenhum'}`)}
console.log('== 5. reabrir em cada painel');
await ir('',true);await cl('bAbrir');await est('obra');await bt('/Escolher o imóvel/');await bt('/Quero este/',2);await bt('/Assinar/');
for(const [re,p] of [['Imóvel','imovel'],['Nome','marca'],['Serviços','servicos'],['Reforma','reforma'],['Licenças','licencas'],['Banco','banco']]){await ev(`[...document.querySelectorAll('.passo')].find(b=>/^${re}/.test(b.textContent)).click()`);if(p==='marca')await nomear('Meio nome');const a=await cor();await ir('');await cl('bAbrir');await est('obra');ok(await painel()===p&&(p==='marca'?await ev(`document.getElementById('oNome').value`)==='Meio nome':await cor()===a),p);await bt('/^Voltar$/')}
console.log('== 6. jogo da Entrega 3');
const v3=JSON.stringify({v:3,fase:'sala',dia:7,min:600,caixa:812.5,at:20,soma:90,media:120,extra:false,fila:[{sem:5,raca:'Pug',cor:'bege',suj:'lama',nome:'Thor',macho:true,tutor:'Ana',fem:true,corte:null,sugeriu:false,aceitou:false,folga:1.2,chegou:560,spots:[]}],chegadas:[],amanha:[],atual:null,lida:null,av:null,hoje:{feitos:[],entrou:0,gastos:{shampoo:0,agua:0,energia:0,lamina:0},perdidos:[],vistos:0,extra:0,horas:0}});
await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev(`localStorage.clear();localStorage.setItem('vdv-jogo',${JSON.stringify(v3)})`);await ir('');ok(/montar a sua própria/.test(await txt('sHint')),'convida a montar a clínica',await txt('sHint'));await foto('o-inicio-e3');await cl('bAbrir');await est('sala');let j=await J();ok(j.dia===7&&j.caixa===812.5&&j.fila.length===1&&j.clinica.aberta,'continua o dia 7 com o caixa de antes',await txt('dContas'));ok(JSON.parse(await ev(`localStorage.getItem('vdv-jogo')`)).v===3,'o jogo salvo da Entrega 3 fica guardado');await fecharDia();await cl('bAmanha');await est('sala');
ok((await ev('__tts')).length===0,'todas as falas existem no catálogo',JSON.stringify(await ev('__tts')));
}catch(e){falhas++;console.log('  PAROU: '+e.message);await foto('e3-falha')}
const ruins=[...new Set(erros)].filter(x=>!/favicon/.test(x));ok(!ruins.length,'sem erros no navegador',ruins.join(' ; '));console.log(falhas?`== ${falhas} FALHA(S)`:'== tudo certo');
await cmd('Browser.close').catch(()=>{});setTimeout(()=>process.exit(0),500);
