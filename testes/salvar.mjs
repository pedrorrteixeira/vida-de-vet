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
const foto2=()=>ev(`JSON.stringify({fase:__vdv.jogo.fase,dia:__vdv.jogo.dia,min:Math.floor(__vdv.jogo.min),caixa:__vdv.jogo.caixa,fila:__vdv.jogo.fila.map(f=>f.nome),cheg:__vdv.jogo.chegadas.map(f=>f.nome),pet:__vdv.jogo.atual&&__vdv.jogo.atual.nome})`);
const corpo=()=>ev(`JSON.stringify({d:__vdv.cells.map(c=>Math.round(c.d*255)),w:__vdv.cells.map(c=>Math.round(c.w*255)),s:__vdv.cells.map(c=>Math.round(c.s*255)),p:[...__vdv.cli.pres]})`);
const recarregar=async q=>{await zz(150);const a=await foto2();await ir(q);const t=await txt('sHint');ok(await vis('bNovo'),'  início oferece continuar ou recomeçar',t);await cl('bAbrir');await zz(350);const b=await foto2();return [a,b]};
try{
for(const [q,r] of [['&raca=Poodle','Poodle (cacheado)'],['&raca=Pug','Pug (pelo curto)'],['&raca=Gato persa','Gato persa']]){
 console.log('== '+r);await ir(q,true);await cl('bAbrir');await est('sala');
 let [a,b]=await recarregar(q);ok(a===b&&await tela()==='sala','sala de espera',b);
 await atender1();await por(87);[a,b]=await recarregar(q);ok(a===b&&await tela()==='rec'&&await ev(`document.getElementById('pVal').value`)==='87','recepção guarda o preço');
 await por(87);await nome();await cl('bCombinar');await est('banho');
 const t0=await J('.min'),r0=Date.now();await clicar('[data-t=agua]');await varrer('cBanho',200,600,160,320,40,14);await clicar('[data-t=shampoo]');await varrer('cBanho',250,450,200,300,40,14);const seg=(Date.now()-r0)/1000,dm=(await J('.min'))-t0;
 ok(Math.abs(dm/seg-1.4)<.25,'relógio anda no banho',`${dm.toFixed(1)} min em ${seg.toFixed(1)} s`);
 await cl('bPausa');const p0=await J('.min');await zz(1200);ok(await J('.min')===p0,'pausa para o relógio',await txt('pTxt'));const c0=await corpo(),u0=await ev('JSON.stringify(__vdv.jogo.lida).length');await foto('e3-pausa');
 await cl('bSair');await est('start');await zz(200);await cl('bAbrir');await est('banho');ok(await corpo()===c0,'sair e continuar: mesma sujeira, água e espuma');
 await cl('bPausa');const c1=await corpo();[a,b]=await recarregar(q);const c2=await corpo();// o relógio anda no banho: entre as duas fotos, quem ia chegar pode ter chegado; ninguém pode sumir
 const juntos=x=>{const {min,fila,cheg,...o}=JSON.parse(x);return JSON.stringify([o,[...fila,...cheg]])};ok(juntos(a)===juntos(b)&&JSON.parse(b).min-JSON.parse(a).min<=2&&await tela()==='banho','fechar e reabrir no banho');
 ok(c1===c2,'  pet idêntico',`${JSON.parse(c1).d.length} pontos, ${Math.round(u0/1024)} KB salvos`);
 await limpar();await cl('bFim');await zz(200);
 if(await tela()==='tosa'){const m0=await J('.min');await varrer('cTosa',150,480,120,360,22,10);await zz(350);const ig=await txt('tIgual');ok((await J('.min'))>m0,'relógio anda na tosa');await cl('bPausa');const k1=await corpo();await recarregar(q);ok(await tela()==='tosa'&&await corpo()===k1,'fechar e reabrir na tosa: mesmo corte',ig);await zz(350);ok(await txt('tIgual')===ig,'  mesma semelhança com a foto');await foto('e3-tosa-'+r.slice(0,4));await cortar();await cl('bFimTosa')}
 await est('pag');[a,b]=await recarregar(q);ok(a===b&&await tela()==='pag','pagamento',await txt('pgPerg'));await foto('e3-pag');
 const antes=await J('.caixa');await ev(`(()=>{const [n,p]=document.getElementById('pgPerg').textContent.match(/[0-9]+/g);const b=[...document.querySelectorAll('#pgOpts button')].find(b=>b.textContent.replace(/\\u00a0/g,' ')==='R$ '+(n-p));b.click();b.click();b.click()})()`);await est('av');await zz(1600);
 const dep=await J();ok(dep.hoje.feitos.length===1&&dep.hoje.entrou===87&&dep.at===1,'3 cliques no troco contam 1 vez só',`caixa ${antes} → ${dep.caixa}`);
 [a,b]=await recarregar(q);ok(a===b&&await tela()==='av'&&(await J('.caixa'))===dep.caixa,'avaliação não soma de novo');
 await cl('bProx');await est('sala');await ev(`(()=>{__vdv.jogo.min=1000;__vdv.jogo.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');const cx=await J('.caixa');[a,b]=await recarregar(q);ok(a===b&&await tela()==='fim'&&(await J('.caixa'))===cx,'fim do dia não cobra de novo',`caixa ${cx}`);await cl('bAmanha');await est('sala');ok((await J('.dia'))===2,'dia 2')}
console.log('== recomeçar, jogo antigo e jogo estragado');
await ir('');await cl('bNovo');ok(await vis('sConfirma'),'pede confirmação');await cl('bNovoNao');ok(!await vis('sConfirma')&&(await J('.dia'))===2,'"Não" mantém o jogo');await cl('bNovo');await zz(100);await foto('e3-recomecar');await cl('bNovoSim');await est('sala');let j=await J();ok(j.dia===1&&j.caixa===3000&&j.at===0,'"Sim" começa do zero');
await ir('',true);await ev(`localStorage.setItem('vdv-entrega2','{"caixa":210.03,"at":2,"soma":8}')`);await ir('');ok(/3\.210,03/.test(await txt('sCaixa')),'traz o caixa da Entrega 2',await txt('sCaixa')+', estrelas '+await txt('sMed'));
await ev(`localStorage.setItem('vdv-jogo4','{"v":4,"painel":"hub","novas":[],"clinica":{"aberta":true,"inaugurou":1,"imovel":"sala","comprado":false,"logo":null,"marcaOk":false,"servicos":{"banho":true,"tosa":true,"gatos":true},"prazos":{},"emprestimos":[]},"fila":[{"raca":"Dinossauro"}],"chegadas":[],"amanha":[],"fase":"sala","dia":1,"min":500,"caixa":5,"at":0,"soma":0,"media":130,"atual":{"raca":"X"},"hoje":{"feitos":[],"entrou":0,"gastos":{"shampoo":0,"agua":0,"energia":0,"lamina":0},"perdidos":[],"vistos":0}}')`);await ir('');await cl('bAbrir');await est('sala');ok((await J('.fila')).length===0,'raça que não existe mais é ignorada');
await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev(`localStorage.setItem('vdv-jogo4','{quebrado')`);erros=erros.filter(x=>!/ilegível/.test(x));await ir('');ok(await txt('bAbrir')==='Abrir a clínica','jogo salvo estragado não trava');erros=erros.filter(x=>!/ilegível/.test(x));
ok((await ev('__tts')).length===0,'todas as falas existem no catálogo');
}catch(e){falhas++;console.log('  PAROU: '+e.message);await foto('e3-falha')}
const ruins=[...new Set(erros)].filter(x=>!/favicon/.test(x));ok(!ruins.length,'sem erros no navegador',ruins.join(' ; '));console.log(falhas?`== ${falhas} FALHA(S)`:'== tudo certo');
await cmd('Browser.close').catch(()=>{});setTimeout(()=>process.exit(0),500);
