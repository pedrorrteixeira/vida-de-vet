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

const L=`(()=>{const L=innerWidth,r=[];document.querySelectorAll('header *,main section:not(.hide) *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>L+1||b.left<-1)&&!e.closest('svg'))r.push(e.tagName+'.'+e.className)});
 const cort=[...document.querySelectorAll('#vObra button')].filter(b=>b.getClientRects().length&&b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);return {sobra:document.documentElement.scrollWidth-L,fora:[...new Set(r)].slice(0,3),cort,h:document.documentElement.scrollHeight}})()`;

const card=async re=>{await ev(`[...document.querySelectorAll('.passo')].find(b=>/^${re}/.test(b.textContent)).click()`);await zz(500)};
const voltaHub=()=>bt('/^Voltar$/');const R=[];
const ver=async n=>{await zz(700);for(const [w,h,m] of [[390,700,1],[844,340,1],[1280,810,0]]){await tam(w,h,!!m);await zz(200);const r=await ev(L);const bom=r.sobra<=0&&!r.fora.length&&!r.cort.length;ok(bom,`tela ${n} ${w}x${h}`,bom?'':JSON.stringify(r));await foto(`m-${w}-${n}`)}};
try{
await tam(1280,810);await ir('&pronta',true);await cl('bAbrir');await est('sala');ok((await ev('__vdv.procura()'))===1,'clínica nova: procura normal');
await cl('bEscritorio');await est('obra');await card('Rede');ok(/vazio/.test(await cor()),'álbum vazio explica');await voltaHub();await card('V.deo');ok(/autorização/.test(await cor()),'vídeo sem pet explica');await voltaHub();await card('Avalia');await voltaHub();await bt('/sala de espera/');await est('sala');
await atender1();await servir(60);await cl('bProx');await est('sala');let j=await J();ok(j.mkt.avals.length===1&&j.mkt.album.length===1,'atendimento vira avaliação e foto');
// três avaliações e fotos conhecidas
await ev(`(()=>{const m=__vdv.jogo.mkt,b=m.album[0];const mk=(sem,raca,cor,corte,nome,macho,nota)=>({f:{...b.f,sem,raca,cor,corte,nome,macho},nota,ok:null,postada:false});m.album=[mk(10,'Poodle','branco','leao','Mel',false,5),mk(11,'Gato vira-lata','laranja',null,'Tom',true,3),mk(12,'Labrador','chocolate',null,'Luna',false,4.5)];m.avals=[{tutor:'Ana',pet:'Mel',dia:1,nota:2,frase:'Não gostei.',resposta:null},{tutor:'Bia',pet:'Tom',dia:1,nota:5,frase:'Recomendo muito.',resposta:null}]})()`);
const p0=await ev('__vdv.procura()');await cl('bEscritorio');await est('obra');await ver('hub');await card('Avalia');await bt('/^Responder/');await bt('/Tanto faz/');ok(!(await J('.mkt.avals[0].resposta'))&&/se importa/.test(await cor()),'resposta ruim explica e deixa tentar');await ver('aval');await bt('/Vamos melhorar/');ok(!!(await J('.mkt.avals[0].resposta'))&&(await ev('__vdv.procura()'))>p0,'resposta boa recupera a reputação');
await voltaHub();await card('Rede');for(let i=0;i<3;i++)await bt('/Pedir autorização/');j=await J();ok(j.mkt.album[0].ok&&!j.mkt.album[1].ok&&j.mkt.album[2].ok,'autorização: sim, não, sim');await bt('/Escolher a legenda/');await bt('/família mora/');ok(/segredo/.test(await cor())&&!(await J('.mkt.posts')).length,'legenda com endereço não é postada');await ver('rede');await bt('/ficou linda/');j=await J();ok(j.mkt.posts.length===1&&j.mkt.seguidores>0,'foto postada',j.mkt.seguidores+' seguidores');ok(!/Escolher a legenda/.test(await cor()),'uma foto por dia');await zz(500);await foto('m-postada');
await voltaHub();await card('Campanhas');const c0=await J('.caixa'),p1=await ev('__vdv.procura()');await bt('/Fazer por R\\$ 90/');ok((await J('.caixa'))===c0-90&&Math.abs((await ev('__vdv.procura()'))-p1-.12)<1e-9,'rádio cobra e aumenta a procura');await ver('camp');
await voltaHub();await card('V.deo');await ver('vescolha');await bt('/Gravar por/');ok((await J('.caixa'))===c0-130,'gravação paga');await ver('cenas');
const toca=n=>ev(`document.querySelector('.cenas [aria-label="Cena: ${n}"]').click()`);await toca('pronto');ok((await J('.mkt.video.certas'))===0,'ordem errada não avança');await toca('chegou');await toca('chuveiro');
await ir('');await cl('bAbrir');await est('obra');ok((await painel())==='video'&&(await J('.mkt.video.certas'))===2,'reabre no meio do vídeo');await zz(600);await toca('espuma');await toca('pronto');await zz(900);await foto('m-filme0');await zz(4500);await foto('m-filme2');await zz(5000);await foto('m-filme4');j=await J();ok(!j.mkt.video&&j.mkt.campanhas.video===6&&j.caixa===c0-130,'vídeo pronto sem cobrar de novo');
await bt('/Que bom/');await bt('/sala de espera/');await est('sala');await atender1();ok(/famosa/.test(await txt('pDica')),'fama deixa cobrar mais',await txt('pDica'));
await servir(60);await cl('bProx');for(let d=0;d<7;d++){await ev(`(()=>{__vdv.jogo.fila=[];__vdv.jogo.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala')}ok(!Object.keys(await J('.mkt.campanhas')).length,'campanhas acabam no prazo');
// jogo da Entrega 4 (sem mkt)
const v=await J();delete v.mkt;await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev(`localStorage.setItem('vdv-jogo4',${JSON.stringify(JSON.stringify(v))})`);await ir('');await cl('bAbrir');await est('sala');j=await J();ok(j.dia===v.dia&&j.caixa===v.caixa&&j.mkt.seguidores===0,'jogo da Entrega 4 continua');
ok((await ev('__tts')).length===0,'todas as falas existem no catálogo',JSON.stringify(await ev('__tts')));
}catch(e){falhas++;console.log('  PAROU: '+e.message+e.stack);await foto('e3-falha')}
const ruins=[...new Set(erros)].filter(x=>!/favicon/.test(x));ok(!ruins.length,'sem erros no navegador',ruins.join(' ; '));console.log(falhas?`== ${falhas} FALHA(S)`:'== tudo certo');
await cmd('Browser.close').catch(()=>{});setTimeout(()=>process.exit(0),500);
