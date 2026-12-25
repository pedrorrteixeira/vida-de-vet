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
for(const [w,h,m] of [[1280,810,0],[1024,690,0],[768,950,1],[390,700,1],[360,600,1],[844,340,1]]){await tam(w,h,!!m);const R=[];
 const ver=async n=>{await zz(200);const r=await ev(L);const bom=r.sobra<=0&&!r.fora.length&&!r.cort.length;if(!bom)falhas++;R.push(`${n} ${bom?r.h:'RUIM '+JSON.stringify(r)}`);await foto(`c-${w}-${n}`)};
 try{await ir('',true);await cl('bAbrir');await est('obra');await ver('hub0');await bt('/Escolher o imóvel/');await ver('imovel');await bt('/Quero este/',2);await ver('contrato');await bt('/Assinar/');await bt('/Criar a logo/');await nomear('Amigo Peludo Grand');await ver('marca');await bt('/Ficou pronta/');await ver('hub1');
  await bt('/Ver as licen/');await bt('/Pedir/');await ver('licencas');await bt('/^Voltar/');await bt('/Ver os serv/');await ver('servicos');await bt('/^Voltar/');await ev(`[...document.querySelectorAll('.passo')].find(b=>/^Reforma/.test(b.textContent)).click()`);await bt('/Fazer por/');await ver('reforma');await bt('/^Voltar/');await ev(`[...document.querySelectorAll('.passo')].find(b=>/^Banco/.test(b.textContent)).click()`);await bt('/^Pegar R/');await ver('banco');await bt('/^Voltar/');
  await guiado(2);await ver('pronta');await ev(`__vdv.jogo.clinica.vistoriaOk=false;__vdv.jogo.clinica.vist=null`);await ir('');await cl('bAbrir');await est('obra');await bt('/Receber/');await zz(700);await ver('vistoria');const b=await ev(`(()=>{const c=document.getElementById('cVist').getBoundingClientRect(),q=[...document.querySelectorAll('#oCorpo button')].pop().getBoundingClientRect();return [Math.round(c.width)+'x'+Math.round(c.height),Math.round(q.bottom)<=innerHeight]})()`);await achar();await bt('/Que bom/');await bt('/Inaugurar/');await est('sala');await ver2();console.log(`  ${w}x${h}: vistoria ${b[0]} ${b[1]?'cabe sem rolar':'precisa rolar'} | `+R.join(' · '))}catch(e){falhas++;console.log('  PAROU '+w+': '+e.message+' '+R.join(' · '))}
 async function ver2(){await ver('sala');await cl('bEscritorio');await est('obra');await ver('escritorio')}}
const ruins=[...new Set(erros)].filter(x=>!/favicon/.test(x));ok(!ruins.length,'sem erros no navegador',ruins.join(' ; '));console.log(falhas?`== ${falhas} FALHA(S)`:'== tudo certo');
await cmd('Browser.close').catch(()=>{});setTimeout(()=>process.exit(0),500);
