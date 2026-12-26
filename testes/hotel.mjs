// Entrega 9.2 (hotel e creche) e 9.3 (adestramento)
const modo=process.argv[3],raca=process.argv[4]||'Pug';
const btn=async(re,sel='#vObra button')=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('${sel}')].filter(b=>!b.disabled&&b.getClientRects().length&&${re}.test((b.textContent+' '+(b.getAttribute('aria-label')||'')).replace(/\\u00a0/g,' ')));if(!b[0])return false;b[0].click();return true})()`);if(!r)throw Error('sem botão '+re);await zz(50)};
const entra=async()=>{await cl('bAbrir');await zz(200)},hot=()=>J('.hotel'),Yv=k=>ev(`__vdv.Y.${k}`);
const cu=()=>ev(`(()=>{const e=document.getElementById('cCuida');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`);
const M=async(type,x,y,r)=>cmd('Input.dispatchMouseEvent',{type,x:r[0]+x*r[2],y:r[1]+y*r[3],button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
const espera=async(f,m,t=9000)=>{const z=Date.now()+t;while(Date.now()<z){if(await f())return;await zz(60)}throw Error('não aconteceu: '+m)};
const etapaCuida=async()=>ev(`__vdv.tela+' '+__vdv.Y.e`),muda=async e=>espera(async()=>await etapaCuida()!==e,'sair de '+e);
// todos os clientes do dia viram pedidos simples, menos o primeiro
const hospede1=async(n)=>{await ev(`(()=>{const f=__vdv.jogo.fila[0];Object.assign(f,{exame:'hotel',caso:'${n}',corte:null,raca:__vdv.RACAS.find(r=>r.nome.startsWith('${raca}')).nome,cor:__vdv.RACAS.find(r=>r.nome.startsWith('${raca}')).cores[0].nome});__vdv.abrirSala()})()`)};
const fecha=async()=>{await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim')};
const botao=t=>btn(new RegExp('^'+t),'#cuBot button');
const noite=async(fotos,erra)=>{ // faz os quatro cuidados como uma criança faria
 await btn('/Dar o jantar/','#fHotel button');await est('hosp');const b=await ev(`__vdv.bilhete(__vdv.cli.ficha)`);let e=await etapaCuida();
 if(erra){await botao('Pronto');ok(/falta ração/.test(await txt('cuMsg')),'pouca ração: explica');for(let i=0;i<5;i++)await botao('Pôr');await botao('Pronto');ok(/demais/.test(await txt('cuMsg')),'ração demais: explica');for(let i=0;i<5;i++)await botao('Tirar')}
 for(let i=0;i<b.medidas;i++)await botao('Pôr');await zz(150);if(fotos)await foto('janta');await botao('Pronto');await muda(e);e=await etapaCuida();
 if(erra){await ir('');await entra();await est('hosp');ok(await etapaCuida()==='hosp agua','fechar e reabrir: continua na água')}
 let r=await cu();await M('mousePressed',300,240,r);if(erra)await espera(async()=>/Derramou/.test(await txt('cuMsg')),'derramar'),await M('mouseReleased',300,240,r),await M('mousePressed',300,240,r);
 await espera(async()=>await Yv('n')>=.78,'encher');await M('mouseReleased',300,240,r);await zz(150);if(fotos)await foto('agua');ok(/até a linha/.test(await txt('cuMsg')),'água na linha');await muda(e);e=await etapaCuida();r=await cu();
 if(b.gato){await M('mousePressed',200,240,r);for(let i=0;i<120&&!await Yv('fim');i++)await M('mouseMoved',i%2?160:320,200+i%3*30,r),await zz(20);if(fotos)await foto('brincar');await M('mouseReleased',200,240,r)}
 else{let puxou=!erra;await M('mousePressed',300,240,r);let solto=false;const z=Date.now()+30000;while(!await Yv('fim')&&Date.now()<z){const c=await Yv('cheira')>0;if(c&&!puxou){await zz(900);ok(/Sem puxar/.test(await txt('cuMsg')),'puxar: explica');puxou=true}if(c&&!solto){if(fotos)await foto('cheira');await M('mouseReleased',300,240,r);solto=true}if(!c&&solto){await M('mousePressed',300,240,r);solto=false}await zz(50)}if(fotos)await foto('passeio');await M('mouseReleased',300,240,r)}
 await muda(e);e=await etapaCuida();ok(e==='hosp sono','chegou a hora de dormir',e);if(fotos)await foto('sono');
 const nome={manta:'Mantinha',ursinho:'Ursinho',luz:'Luzinha'};if(erra){await botao(b.sono==='manta'?'Ursinho':'Mantinha');ok(/Não é isso/.test(await txt('cuMsg')),'objeto errado: explica')}
 await botao(nome[b.sono]);await zz(1500);if(fotos)await foto('dormiu');await est('fim')};
const pagar=async()=>{await est('pag');await troco()};
try{await tam(1280,900);
if(modo==='tres'){ // a hospedagem de 3 noites, salva e retomada no meio
 await ir('&pronta&raca='+raca,true);await entra();await est('sala');await cl('bEscritorio');await btn('/^Hotel/');let cx=await J('.caixa');await btn('/^Montar por/');ok(await J('.caixa')===cx-500&&(await hot()).aberto,'montar custa R$ 500');
 await btn('/^Voltar/');await btn('/^Voltar para a sala/');await fecha();await cl('bAmanha');await est('sala');ok((await J('.fila[0].exame'))==='hotel','no dia seguinte vem um hóspede');
 await hospede1(3);await atender1();ok(/três noites/.test(await txt('rFala')),'a família conta quantas noites');await zz(200);await foto('recepcao');await nome();await por(180);cx=await J('.caixa');await cl('bCombinar');await est('sala');
 let h=(await hot()).hospedes[0];ok(h.volta===5&&await J('.caixa')===cx&&await J('.atual')===null,'volta em 3 dias e paga só na saída',h.volta);
 await cl('bEscritorio');await btn('/^Hotel/');await zz(700);await foto('painel');await btn('/^Voltar/');await btn('/^Voltar para a sala/');
 await fecha();await foto('fim');cx=await J('.caixa');await noite(true,true);ok((await hot()).hospedes[0].cuidou.join()==='2'&&await J('.caixa')===cx,'noite 1 contou uma vez, sem mexer no caixa');ok(!await ev(`[...document.querySelectorAll('#fHotel button')].length`),'já dormiu: sem botão');
 await ir('');await entra();await est('fim');await cl('bAmanha');await est('sala');ok(!(await ev(`document.querySelectorAll('#dFila .card')`)).x&&!/Entregar/.test(await txt('dFila')),'dia 3: ainda não vai embora');
 await fecha();await noite(false,false);await cl('bAmanha');await est('sala');await ir('');await entra();await est('sala');
 await fecha();await cl('bAmanha');ok(await tela()==='fim'&&/Falta cuidar/.test(await txt('fHotel')),'esqueceu: o jogo avisa antes de passar o dia');await foto('esqueceu');await cl('bAmanha');await est('sala');
 ok(await J('.dia')===5&&/equipe da noite/.test(await txt('dAviso')),'a equipe da noite cuidou',await txt('dAviso'));ok(/Entregar/.test(await txt('dFila')),'a família voltou no dia certo');await zz(500);await foto('buscar');
 await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.abrirSala()})()`);ok(await ev(`document.getElementById('bFechar').disabled`),'não fecha antes de entregar');
 cx=await J('.caixa');const min=await J('.min');await btn('/^Entregar/','#dFila button');await est('pag');ok(await J('.hotel.hospedes.length')===1,'só sai do quarto depois de pagar');await ir('');await entra();await est('pag');await pagar();
 ok(await J('.caixa')===cx+180-18,'pagou uma vez: R$ 180 menos R$ 18',await J('.caixa')-cx);ok((await hot()).hospedes.length===0&&await J('.min')===min,'quarto livre, sem gastar relógio');ok(await J('.av.nota')===4.5,'uma noite sem cuidado tira meia estrela',await J('.av.nota'));await foto('avaliacao');
 await ir('');await entra();await est('av');ok(await J('.caixa')===cx+162,'reabrir não paga de novo');await cl('bProx');await est('sala');
}
if(modo==='noite'){await ir('&pronta&hotel&raca='+raca,true);await entra();await hospede1(1);await atender1();await nome();await cl('bCombinar');await est('sala');await fecha();await noite(true,false)}
if(modo==='regras'){
 await ir('&pronta&hotel',true);await entra();const r=await ev(`(()=>{const V=__vdv,j=V.jogo,R=[];
  R.push(Array.from({length:10},(_,i)=>i+1).every(d=>V.noitesDe(d).every(n=>{const v=V.voltaEm(d,n);return Math.ceil(v/5)===Math.ceil(d/5)||(d%5===0&&v===d+1&&n===3)})));
  const S=(n,o=[],e=null)=>Array.from({length:n},()=>V.sortearFicha(o,e));R.push(S(300,[],'hotel').every(f=>f.exame==='hotel'));
  const p={f:{...j.fila[0],exame:'hotel',caso:'1'},volta:9,cuidou:[],perdeu:0};j.hotel.hospedes=[p];R.push(!S(3000,[p.f],'hotel').some(f=>f.exame==='hotel'));j.hotel.hospedes=[p,p];R.push(!S(3000,[],'hotel').some(f=>f.exame==='hotel'));j.hotel.hospedes=[];
  j.hotel.aberto=false;R.push(!S(3000,[],'hotel').some(f=>f.exame==='hotel'||f.exame==='adestra'));
  for(const k in V.CURSOS)j.clinica.cursos[k]={ok:true};j.clinica.servicos.consulta=true;j.hotel.aberto=true;const l=S(8000).filter(f=>!V.RACAS.find(r=>r.nome===f.raca).curso);R.push(l.filter(f=>!f.exame).length/l.length>.3);R.push(l.some(f=>f.exame==='adestra')&&!l.some(f=>f.exame==='adestra'&&/^Gato/.test(f.raca)));
  R.push(S(2000).every(f=>{const b=V.bilhete(f);return b.medidas>=1&&b.medidas<=4&&JSON.stringify(b)===JSON.stringify(V.bilhete(f))}));return R})()`);
 ['a volta cai sempre num dia de trabalho; na sexta são 3 noites','com hotel, chegam hóspedes','nunca pede mais do que os quartos','hotel cheio: ninguém pede','sem hotel nem curso: ninguém pede','com tudo, ainda sobra banho e tosa','adestramento só para cães','o bilhete não muda'].forEach((m,i)=>ok(r[i],m));
 // remarcar da quarta para a quinta acerta as noites; na sexta, vira o fim de semana
 await ev(`(()=>{const j=__vdv.jogo;for(const k in j.clinica.cursos)delete j.clinica.cursos[k];j.dia=3;j.fila[0].exame='hotel';j.fila[0].caso='2';j.fila.length=1;j.chegadas=[];j.min=16*60;__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala');ok(await J('.fila[0].caso')==='1','quinta: só uma noite');
 await ev(`(()=>{const j=__vdv.jogo;j.fila.length=1;j.chegadas=[];j.min=16*60;__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala');ok(await J('.fila[0].caso')==='3','sexta: o fim de semana');
 await atender1();await nome();await cl('bCombinar');await est('sala');ok(await J('.hotel.hospedes[0].volta')===6,'volta na segunda');await fecha();ok(/sábado/.test(await txt('fHotel')),'avisa do fim de semana');
}
if(modo==='velho'){ // jogo salvo na etapa 9.1
 await ir('&pronta&loja&raca=Pug',true);await entra();await atender1();await servir();const s=await ev(`(()=>{const j=JSON.parse(JSON.stringify(__vdv.jogo));delete j.hotel;delete j.creche;return JSON.stringify(j)})()`);
 await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(300);await ev(`localStorage.setItem('vdv-jogo4',${JSON.stringify(s)})`);await ir('');await entra();await est('av');ok(await J('.caixa')===JSON.parse(s).caixa,'caixa igual');await ev('__vdv.jogo.compra=null');await cl('bProx');await est('sala');
 await cl('bEscritorio');await btn('/^Hotel/');ok(/Montar por/.test(await txt('oCorpo')),'hotel para montar');await btn('/^Voltar/');await btn('/^Creche/');ok(/Montar por/.test(await txt('oCorpo')),'creche para montar');await btn('/^Voltar/');await btn('/^Voltar para a sala/');await fecha();await cl('bAmanha');await est('sala');
}
if(modo==='junto'){await ir('',true);await ev(`localStorage.setItem('vdv-jogadores',JSON.stringify({v:1,lista:[{id:'j1',apelido:'Cometa',simbolo:'pata',fundo:'#0f6e6a'},{id:'p2',apelido:'Panda',simbolo:'pata',fundo:'#7c4a9e'}]}))`);
 await ir('&pronta&hotel&raca=Pug');await btn('/Cometa/','.jog');await zz(300);await entra();await est('sala');await btn('/^Panda/','#vSala button');await hospede1(1);await atender1();await nome();await por(50);await cl('bCombinar');await est('sala');await fecha();ok(/Quem cuida: Panda/.test(await txt('fHotel')),'quem recebeu cuida à noite');
 await noite(false,false);const rec=()=>ev(`Object.keys(localStorage).filter(k=>k.startsWith('vdv-ganho-p2-')).map(k=>localStorage[k]).join()`);ok(await rec()==='','ainda não ganhou');await cl('bAmanha');await est('sala');ok(/Quem cuida: Panda/.test(await txt('dFila')),'e entrega para a família');await btn('/^Entregar/','#dFila button');await pagar();ok(await rec()==='15','ganhou 30% de R$ 50',await rec())}
if(modo==='creche'){
 await ir('&pronta',true);await entra();await cl('bEscritorio');await btn('/^Creche/');let cx=await J('.caixa');await btn('/^Montar por/');ok(await J('.caixa')===cx-450,'montar custa R$ 450');await btn('/R\\$ 15/');await btn('/^Voltar/');await btn('/^Voltar para a sala/');await fecha();await cl('bAmanha');await est('sala');
 let C=await J('.creche.hoje');ok(C.caes.length===6&&new Set(C.caes.map(x=>x.f.nome)).size===6,'mais barato: 6 cães, nomes diferentes');ok(await vis('bCreche')&&/creche/.test(await txt('dAviso')),'aviso na sala');await cl('bCreche');await zz(1500);await foto('grupos');
 const poe=async(x,g)=>btn(`/^(Azul|Amarelo) ${x.f.nome} no grupo ${g?'amarelo':'azul'}/`);const j0=C.caes[0].jeito;
 for(const [i,x] of C.caes.entries())await poe(x,i%2?1:0);const certo=C.caes.every((x,i)=>(i%2?1:0)===(x.jeito===j0?0:1));
 if(!certo){await btn('/^Brincar/');ok(!(await J('.creche.hoje.ok'))&&/No grupo/.test(await txt('oCorpo')),'grupo errado: explica');await zz(200);await foto('erro')}
 for(const x of C.caes.slice(0,3))await poe(x,x.jeito===j0?0:1);await ir('');await entra();await est('obra');ok((await J('.creche.hoje.caes')).every(x=>x.g!=null),'reabre com os grupos começados');for(const x of C.caes.slice(3))await poe(x,x.jeito===j0?0:1);
 cx=await J('.caixa');await btn('/^Brincar/');ok(await J('.creche.hoje.ok')&&await J('.caixa')===cx,'grupos certos; paga só no fim do dia');await zz(1800);await foto('brincando');await btn('/^Voltar/');await btn('/^Voltar para a sala/');ok(!await vis('bCreche'),'sem aviso depois de pronto');
 await fecha();ok(await J('.caixa')===cx+6*12,'6 cães a R$ 15, menos R$ 3 cada',await J('.caixa')-cx);await ir('');await entra();await est('fim');ok(await J('.caixa')===cx+72&&/Creche \(6 cães\)/.test(await txt('fContas')),'reabrir não paga de novo');await foto('fim');
 await cl('bAmanha');await est('sala');cx=await J('.caixa');await fecha();ok(await J('.caixa')===cx&&/sem os grupos/.test(await txt('fNotas')),'sem montar os grupos: não ganha nem perde');
}
if(modo==='treino'){
 await ir('&pronta&cursos&exame=adestra&raca='+raca,true);await entra();await atender1();ok(/sentar, deitar/.test(await txt('rFala')),'pede o adestramento');await nome();await por(100);const cx=await J('.caixa');await cl('bCombinar');await est('trein');
 for(const k of ['senta','deita','pata']){
  let e=await etapaCuida();ok(e===`trein ${k}-guiar`,'etapa '+e);let r=await cu();await zz(100);const [x0,y0]=await ev('__vdv.Y.de'),[x1,y1]=await ev('__vdv.Y.alvo');
  await M('mousePressed',x0,y0,r);for(let i=1;i<=24;i++){await M('mouseMoved',x0+(x1-x0)*i/24,y0+(y1-y0)*i/24,r);await zz(35);if(i===13)await foto(k+'-meio')}await espera(async()=>await Yv('agora')>0,'fazer '+k);await M('mouseReleased',x1,y1,r);await zz(120);await foto(k+'-guiar');
  if(k==='senta'){await espera(async()=>/Passou da hora/.test(await txt('cuMsg')),'passar da hora',7000);ok(await ev('__vdv.cli.ficha.trein.erros')===0,'demorar não tira nota');r=await cu();await zz(900);await M('mousePressed',x0,y0,r);for(let i=1;i<=24;i++){await M('mouseMoved',x0+(x1-x0)*i/24,y0+(y1-y0)*i/24,r);await zz(35)}await espera(async()=>await Yv('agora')>0,'de novo');await M('mouseReleased',x1,y1,r)}
  await M('mousePressed',x1,y1,r);await M('mouseReleased',x1,y1,r);ok(await Yv('fim')===1,'petisco na hora: '+k);await muda(e);e=await etapaCuida();
  if(k==='deita'){await ir('');await entra();await est('trein');ok(await etapaCuida()==='trein deita-gesto','fechar e reabrir no meio');}
  r=await cu();const G={senta:'Mão para cima',deita:'Mão para baixo',pata:'Mão aberta'},toque=async()=>{await M('mousePressed',120,392,r);await M('mouseReleased',120,392,r)};
  if(k==='senta'){await toque();ok(/Primeiro/.test(await txt('cuMsg')),'petisco antes do gesto: explica');await botao(G.pata);ok(/outro comando/.test(await txt('cuMsg')),'gesto errado: explica');await zz(100);await foto('gestos')}
  await botao(G[k]);if(k==='senta'){await toque();ok(/Cedo demais/.test(await txt('cuMsg')),'petisco cedo: explica')}await espera(async()=>await Yv('agora')>0,'gesto '+k);await foto(k+'-gesto');await toque();ok(await Yv('fim')===1,'aprendeu '+k);if(k==='pata'){await zz(400);await foto('fim')}else await muda(e)}
 await pagar();ok(await J('.caixa')===cx+96,'R$ 100 menos R$ 4 de petisco',await J('.caixa')-cx);ok(await J('.av.nota')===4.5,'dois erros tiram meia estrela',await J('.av.nota'));await foto('avaliacao');
}
if(modo==='poses'){ // o vira-lata caramelo tem imagens próprias para sentar, deitar e dar a pata
 await ir('&pronta&cursos&exame=adestra&raca=Vira&cor=caramelo',true);await entra();await zz(400);await atender1();
 const q=await ev(`(()=>{const s=__vdv.cli.spr,p=s.poses;return p&&Object.entries(p).map(([n,x])=>[n,+(x.topo-s.box.y0).toFixed(0),Math.abs(x.y+x.h-392)<60])})()`);ok(q&&q.length===4,'tem as quatro poses',JSON.stringify(q));ok(Math.abs(q[0][1])<8&&q[1][1]>20,'sentado fica da mesma altura; deitado, mais baixo');
 const pt=await ev('__vdv.cli.spr.poses.pata.ponta'),bx=await ev('__vdv.cli.spr.box');ok(pt[0]<bx.x0+40&&pt[1]>bx.y0+60&&pt[1]<372,'a patinha fica levantada, à esquerda',pt.map(Math.round).join());
 await nome();await cl('bCombinar');await est('trein');await zz(300);for(const k of ['senta','deita','pata']){await ev(`Object.assign(__vdv.Y,{modo:'x',k:'${k}',p:1})`);await zz(700);ok(await Yv('mix')===1,'faz a pose '+k);await foto(k)}
 await ir('&pronta&hotel',true);await entra();await ev(`(()=>{const f=__vdv.jogo.fila.find(x=>x.exame==='hotel');Object.assign(f,{raca:'Vira-lata',cor:'caramelo'});__vdv.abrirSala()})()`);await zz(300);await hospede1(1);await atender1();await nome();await cl('bCombinar');await est('sala');await fecha();await btn('/Dar o jantar/','#fHotel button');await est('hosp');await ev(`(()=>{__vdv.jogo.hotel.cuida.et=3})()`);await ir('');await entra();await est('hosp');await ev(`Object.assign(__vdv.Y,{fim:1,item:'luz'})`);await zz(1600);ok(await ev(`!!__vdv.cli.spr.poses&&__vdv.Y.mixPose==='dorme'&&__vdv.Y.mix===1`),'dorme de olhos fechados');
 const qd=async n=>fs.writeFileSync(`${DIR}/${n}.png`,Buffer.from(await ev(`(document.getElementById('cCuida')||document.querySelector('#vCuida canvas')).toDataURL().slice(22)`),'base64'));for(const i of ['luz','ursinho','manta']){await ev(`__vdv.Y.item='${i}'`);await zz(200);await qd('dorme-'+i)}}
if(modo==='dinheiro'){await ir('&pronta',true);await entra();const r=await ev(`(()=>{const V=__vdv,j=V.jogo,E=V.EXAMES,N=30000,v=x=>{const R=V.RACAS.find(r=>r.nome===x.raca),e=E[x.exame],n=x.exame==='hotel'?+x.caso:1;if(e)return n*((e.faixa[0]+e.faixa[1])/2-e.material);const f={pequeno:1,'médio':1.2,grande:1.5}[R.porte]*(R.esp==='gato'?1.1:1);return 65*f+(x.corte?80*f:0)-6};
  const med=()=>{let s=0,q=0;for(let i=0;i<N;i++){j.dia=i%5;const f=V.sortearFicha([]);s+=v(f);q+=f.exame==='hotel'}return [s/N,q/N]};const a=med();j.hotel.aberto=true;let b=0;for(let i=0;i<N;i++){j.dia=i%5;b+=v(V.sortearFicha([],'hotel'))}b=b/N*V.HOTEL.chance;j.hotel.aberto=false;j.clinica.cursos.adestra={ok:true};const c=med();j.dia=1;return [a,b,c]})()`);
 const [a,b,c]=r,g=b,t=4*(1.04*c[0]-a[0]);console.log(`   sem: R$ ${a[0].toFixed(0)} por cliente | hotel +R$ ${g.toFixed(0)} por dia quando tem quarto livre, paga-se em ${(500/g).toFixed(1)} dias | adestramento +R$ ${t.toFixed(0)} por dia, ${(200/t).toFixed(1)} dias`);
 for(const [p,n] of Object.entries(await ev('__vdv.CRECHE.caes')))console.log(`   creche a R$ ${p}: +R$ ${n*(p-3)} por dia, paga-se em ${(450/(n*(p-3))).toFixed(1)} dias`);ok(g>0&&500/g<20,'hotel se paga');ok(t>0&&200/t<20,'curso se paga')}
if(modo==='telas')for(const [w,h] of [[390,844],[844,390],[768,1024]]){await tam(w,h,true);await ir('&pronta&hotel&creche&cursos&raca=Vira',true);await entra();const cabe=async m=>{await zz(700);ok(await ev('document.documentElement.scrollWidth<=innerWidth'),w+': '+m);const r=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:['creche','hotel','fim'].includes(m)});fs.writeFileSync(`${DIR}/t${w}-${m}.png`,Buffer.from(r.result.data,'base64'))};
 await hospede1(1);await atender1();await nome();await cl('bCombinar');await est('sala');await cl('bCreche');await cabe('creche');await btn('/^Voltar/');await cabe('escritorio');await btn('/^Hotel/');await cabe('hotel');await btn('/^Voltar/');await btn('/^Voltar para a sala/');await fecha();await cabe('fim');await btn('/Dar o jantar/','#fHotel button');await est('hosp');await cabe('janta');
 await ir('&pronta&cursos&exame=adestra&raca=Vira',true);await entra();await atender1();await nome();await cl('bCombinar');await est('trein');await cabe('treino');await ev('__vdv.cli.ficha.trein.et=1;__vdv.jogo.atual.trein.et=1');await ir('');await entra();await est('trein');await cabe('gesto')}
