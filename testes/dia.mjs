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
try{
console.log('== 1. começo do jogo');
await ir('',true);ok(await txt('bAbrir')==='Abrir a clínica','botão Abrir a clínica');ok(!await vis('bNovo'),'sem "Começar tudo de novo"');
await cl('bAbrir');await est('sala');let j=await J();ok(j.dia===1&&j.min===480&&j.fila.length===1,'dia 1, 8:00, 1 cliente na fila',`${j.chegadas.length} ainda vão chegar: ${j.chegadas.map(f=>Math.floor(f.chegou/60)+':'+String(f.chegou%60).padStart(2,0)).join(' ')}`);
ok(new Set([...j.fila,...j.chegadas].map(f=>f.nome)).size===j.fila.length+j.chegadas.length,'nomes não se repetem');await zz(900);await foto('e3-sala');
console.log('== 2. dia inteiro');
let caixa=0,n=0;
for(let g=0;g<12;g++){j=await J();if(await tela()!=='sala')break;
 if(!j.fila.length&&j.chegadas.length){await cl('bEsperar');ok((await J('.fila.length'))===1,'esperar traz o próximo cliente');continue}
 if(!j.fila.length)break;if(!await ev(`!!document.querySelector('#dFila .card button')`))break;
 await atender1();await zz(250);if(!n)await foto('e3-rec');await servir(105);n++;j=await J();
 const h=j.hoje,c=h.gastos;const esp=Math.round((h.entrou-c.shampoo-c.agua-c.energia-c.lamina)*100)/100;
 ok(Math.abs(j.caixa-3000-esp)<.005&&h.feitos.length===n,'caixa bate com entradas menos gastos',`${j.caixa}`);
 if(n===2){await zz(300);await foto('e3-av');await cl('bProx');await zz(700);await foto('e3-sala-2')}else await cl('bProx');await est('sala')}
j=await J();console.log('   atendidos',n,'hora',Math.floor(j.min/60)+':'+String(Math.floor(j.min%60)).padStart(2,0),'| perdidos',j.hoje.perdidos.length,'| hint:',await txt('dHint'));
await cl('bFechar');await est('fim');await zz(400);await foto('e3-fim');console.log('   ',(await ev(`[...document.querySelectorAll('#fContas .row')].map(r=>r.innerText.replace(/\\n/g,' '))`)).join(' | '));
await cl('bAmanha');await est('sala');ok((await J('.dia'))===2&&(await J('.min'))===480,'dia 2 começa às 8:00');ok(/Terça/.test(await txt('dTitulo')),'dia da semana',await txt('dTitulo'));
console.log('== 3. preço');
await ir('&raca=Poodle',true);await cl('bAbrir');await est('sala');await atender1();await nome();await por('');ok(await ev(`document.getElementById('bCombinar').disabled`),'sem preço não combina');
await por('abc');ok(await ev(`document.getElementById('pVal').value===''`),'letra não entra no preço');await por('990');
await cl('bCombinar');const m1=await txt('pMsg');await cl('bCombinar');const m2=await txt('pMsg');ok(await tela()==='rec'&&m1!==m2,'reclama 2 vezes',m1+' / '+m2);
await cl('bCombinar');await est('sala');j=await J();ok(j.hoje.perdidos[0].por==='preco'&&!j.atual&&j.caixa===3000,'na 3ª vai embora',await txt('dAviso'));
ok((await ev(`JSON.stringify(['1','9','10','19','49','50','145','150','199','200','230','990'].map(v=>{const r=__vdv.notasPara(+v);return [+v,r.pago,r.notas.reduce((a,b)=>a+b,0)===r.pago&&r.pago>v]}))`)).indexOf('false')<0,'notas somam o valor pago e sobra troco',await ev(`[83,145,230,390].map(v=>v+' paga '+__vdv.notasPara(v).notas.join('+')).join('; ')`));
console.log('== 4. fim do expediente');
await ir('',true);await cl('bAbrir');await est('sala');await ev(`(()=>{__vdv.jogo.min=905;__vdv.jogo.fila.forEach(f=>f.chegou=880);__vdv.jogo.chegadas.forEach(f=>f.chegou=890);__vdv.passar(0);__vdv.abrirSala()})()`);
ok(await vis('bFechar')&&await ev(`!!document.querySelector('#dFila button')`),'15:05: pode atender ou remarcar',await txt('dAviso'));
await ev(`(()=>{__vdv.jogo.min=965;__vdv.abrirSala()})()`);ok(await vis('bExtra')&&await vis('bFechar')&&!await ev(`!!document.querySelector('#dFila button')`),'16:05: escolhe hora extra ou fechar',await txt('dHint')+' '+await txt('dAviso'));await zz(700);await foto('e3-extra');
await cl('bExtra');ok(await ev(`!!document.querySelector('#dFila button')`),'com hora extra volta a atender');
await ev(`(()=>{__vdv.jogo.min=1081;__vdv.abrirSala()})()`);ok(!await vis('bExtra')&&!await ev(`!!document.querySelector('#dFila button')`),'18:01: só pode fechar',await txt('dHint'));
ok(await ev(`[960,970,971,990,991,1030,1080,1200].map(__vdv.horaExtra).join()`)==='0,0,0.5,0.5,1,1.5,2,2','conta da hora extra',await ev(`[960,970,971,990,991,1030,1080,1200].map(__vdv.horaExtra).join()`));
const rem=(await J('.fila')).map(f=>f.nome);await cl('bFechar');await est('fim');j=await J();ok(j.caixa===2940&&j.hoje.extra===60,'cobra 2 horas extras',await ev(`document.getElementById('fContas').innerText.replace(/\\n/g,' ')`));await zz(300);await foto('e3-fim-extra');
ok(j.amanha.map(f=>f.nome).join()===rem.join(),'remarcados guardados',rem.join(', '));await cl('bAmanha');await est('sala');j=await J();ok([...j.fila,...j.chegadas].slice(0,rem.length).map(f=>f.nome).join()===rem.join(),'remarcados voltam primeiro no dia 2');
await atender1();ok(/^.*Voltei, como a gente combinou!/.test(await txt('rFala')),'cliente diz que voltou');
console.log('== 5. cansou de esperar');
await ir('',true);await cl('bAbrir');await est('sala');await ev(`(()=>{__vdv.jogo.chegadas=__vdv.jogo.chegadas.slice(0,1);__vdv.passar(300);__vdv.abrirSala()})()`);j=await J();ok(j.hoje.perdidos.length===2&&!j.fila.length,'foi embora depois da paciência',await txt('dAviso'));ok(await txt('dHint')==='Por hoje é só! Vamos fechar a clínica.','sem ninguém: fechar');await cl('bFechar');await est('fim');ok(await ev(`/Nenhum pet/.test(document.getElementById('fNotas').textContent)`),'dia sem atendimento não quebra');
console.log('== 6. nota cai com a espera');
await ir('&raca=Pug',true);await cl('bAbrir');await est('sala');await ev(`__vdv.jogo.fila[0].chegou=480-200`);await atender1();await servir(60);ok(/Esperou muito/.test(await txt('avWhy')),'motivo da espera aparece',await txt('avNota'));
console.log('== 7. falas');ok((await ev('__tts')).length===0,'todas as falas existem no catálogo',JSON.stringify(await ev('__tts')));
}catch(e){falhas++;console.log('  PAROU: '+e.message);await foto('e3-falha')}
const ruins=[...new Set(erros)].filter(x=>!/favicon/.test(x));ok(!ruins.length,'sem erros no navegador',ruins.join(' ; '));console.log(falhas?`== ${falhas} FALHA(S)`:'== tudo certo');
await cmd('Browser.close').catch(()=>{});setTimeout(()=>process.exit(0),500);
