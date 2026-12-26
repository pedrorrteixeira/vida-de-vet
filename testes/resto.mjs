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
 await cmd('Page.navigate',{url:'http://localhost:8000/prototipos/jogo/?teste&pronta'+q});for(let i=0;i<60;i++){await zz(100);if(await ev(`!!window.__vdv&&!document.getElementById('bAbrir').disabled`).catch(()=>false))return}throw Error('não abriu')};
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

await tam(1280,810);
const por0=async v=>{await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev(`localStorage.clear();localStorage.setItem('vdv-jogo4',${JSON.stringify(v)})`)};
try{
for(const v of ['{quebrado','null','[]','7','{"v":3}']){await por0(v);erros=[];await ir('');ok(await txt('bAbrir')==='Abrir a clínica','salvo estragado não trava',v);await cl('bAbrir');await est('sala');erros=erros.filter(x=>!/ilegível/.test(x));ok(!erros.length,'  e o jogo começa',erros.join())}
await ir('&raca=Poodle',true);await cl('bAbrir');await est('sala');await ev(`__vdv.jogo.fila[0].corte='bebe'`);await atender1();await nome();await cl('bCombinar');await est('banho');await limpar();await cl('bFim');await est('tosa');
const pelos=()=>ev(`__vdv.cli.pres.reduce((a,b)=>a+b,0)`);const p0=await pelos();await varrer('cTosa',330,620,200,360,22,10);await zz(350);const p1=await pelos(),ig=await txt('tIgual');await cl('bPausa');await ir('&raca=Poodle');await cl('bAbrir');await est('tosa');await zz(350);ok(p1<p0&&await pelos()===p1&&ig===await txt('tIgual'),'corte salvo',`pelos ${p0} → ${p1}; igual à foto ${ig}`);
}catch(e){falhas++;console.log('  PAROU: '+e.message)}
console.log('== telas em vários tamanhos');
const cabe=`(()=>{const L=innerWidth,r=[];document.querySelectorAll('header *,main section:not(.hide) *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>L+1||b.left<-1)&&!e.closest('svg'))r.push(e.tagName+'#'+e.id+'.'+e.className)});return {sobra:document.documentElement.scrollWidth-L,fora:[...new Set(r)].slice(0,4),alturaPagina:document.documentElement.scrollHeight,cab:document.querySelector('header').offsetHeight}})()`;
for(const [w,h,m] of [[1280,810,0],[1024,690,0],[768,950,1],[390,700,1],[360,600,1],[844,340,1]]){await tam(w,h,!!m);
 try{await ir('',true);await cl('bAbrir');await est('sala');await ev(`(()=>{const j=__vdv.jogo;j.chegadas.slice(0,2).forEach(f=>f.chegou=500);__vdv.passar(140);__vdv.abrirSala()})()`);await zz(900);
 const R=[];const ver=async n=>{await zz(250);const r=await ev(cabe);R.push(`${n}:${r.sobra>0||r.fora.length?'SOBRA '+JSON.stringify(r):'ok '+r.alturaPagina}`);if(r.sobra>0)falhas++;await foto(`t-${w}-${n}`);return r};
 const r=await ver('sala');await atender1();await ver('rec');await nome();await cl('bCombinar');await est('banho');await zz(700);
 const medir=()=>ev(`(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();return q('.meters').top>=0&&q('#bFim').bottom<=innerHeight&&[...document.querySelectorAll('[data-t]')].every(x=>x.getBoundingClientRect().bottom<=innerHeight)})()`);let b=await medir();for(let i=0;i<25&&!b;i++){await zz(100);b=await medir()} // a página rola sozinha até o banho
 ok(b,`${w}x${h} banho cabe sem rolar`,'cabeçalho '+r.cab);
 await limpar();await cl('bFim');await zz(150);if(await tela()==='tosa'){await ver('tosa');await cortar();await cl('bFimTosa')}await est('pag');await por0;await ver('pag');await troco();await ver('av');await cl('bProx');await est('sala');await ev(`(()=>{__vdv.jogo.min=1030;__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await ver('fim');console.log('      ',R.join('  '))}catch(e){falhas++;console.log('  PAROU '+w+': '+e.message)}}
const ruins=[...new Set(erros)].filter(x=>!/favicon/.test(x));ok(!ruins.length,'sem erros no navegador',ruins.join(' ; '));console.log(falhas?`== ${falhas} FALHA(S)`:'== tudo certo');
await cmd('Browser.close').catch(()=>{});setTimeout(()=>process.exit(0),500);
