try{
const [parte]=racas,cor=()=>txt('oCorpo');
const bt=async re=>{const v=await ev(`(()=>{const b=[...document.querySelectorAll('#vObra button')].find(b=>${re}.test(b.textContent.replace(/\\u00a0/g,' '))&&!b.disabled);if(b)b.click();return !!b})()`);if(!v)throw Error('sem botão '+re);await zz(150)};
const tem=re=>ev(`[...document.querySelectorAll('#vObra button')].some(b=>${re}.test(b.textContent.replace(/\\u00a0/g,' '))&&!b.disabled)`);
const cartao=(n,re)=>ev(`(()=>{const c=[...document.querySelectorAll('#oCorpo .item:not(.dica)')].find(c=>c.querySelector('h3').textContent==='${n}'),b=c&&[...c.querySelectorAll('button')].find(b=>${re}.test(b.textContent));if(b)b.click();return b?true:c?.textContent||''})()`);
const painel=async()=>{await ev(`__vdv.abrirObra('campanhas')`);await zz(150)};
const por2=x=>ev(`(()=>{const j=__vdv.jogo,m=j.mkt;${x}})()`);
await tam(1280,810);await ir('&pronta&consulta&hotel',true);await cl('bAbrir');await est('sala');await cl('bEscritorio');await est('obra');
if(parte==='fluxo'){
  await painel();ok(/Comece pelo mapa/.test(await cor()),'clínica nova: sugere o mapa');
  const c0=await J('.caixa'),p0=await ev('__vdv.procura()');await bt('/Pôr no mapa/');
  ok((await J('.caixa'))===c0&&Math.abs(await ev('__vdv.procura()')-p0-.05)<1e-9,'mapa é de graça e soma 5%');ok(!(await tem('/Pôr no mapa/')),'mapa só uma vez');
  ok(/grave um vídeo/.test(await cor()),'PetTube sem vídeo explica');ok(/atenda alguns clientes/.test(await cor()),'ZapPet sem clientes explica');
  await cartao('Anúncio no BuscaPet','/Montar/');await zz(200);ok(/O que você quer anunciar/.test(await cor()),'pergunta o serviço');
  ok(await tem('/^Consulta$/')&&await tem('/^Hotel$/'),'só serviços da clínica');await bt('/^Tosa$/');await bt('/crianças do bairro/');
  ok(/Quem decide é a família/.test(await cor())&&(await J('.caixa'))===c0&&!(await tem('/Pagar/')),'público errado explica e não cobra');
  await ir('&consulta');await cl('bAbrir');await est('obra');ok(/Para quem mostrar/.test(await cor()),'reabre no meio do anúncio');
  await bt('/pelo comprido/');ok((await J('.caixa'))===c0,'público certo ainda não cobra');await bt('/Pagar/');
  let j=await J();ok(j.caixa===c0-60&&j.mkt.campanhas.busca===j.dia+5&&j.mkt.result[0].serv==='tosa'&&!j.mkt.anuncio,'pagou uma vez e está no ar');ok((await J('.extrato')).reduce((a,d)=>a+(d.m.mkt?.[1]||0),0)===60,'o gasto aparece no extrato, em marketing');
  await cartao('Faixa na praça','/Fazer/');await zz(150);ok(/duas de cada vez/.test(await cor())&&/Espere para ver/.test(await cor()),'no máximo duas');
  ok((await cartao('Panfletos no bairro','/Fazer/'))!==true,'a terceira não tem botão');
  await por2(`j.fila=[];j.chegadas=[];j.amanha=[];__vdv.abrirSala()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala');
  ok((await J('.fila')).every(f=>f.contou),'quem entrou foi contado');
  // um cliente do anúncio, atendido até o fim
  await por2(`const f=j.fila[0];Object.assign(f,{exame:null,caso:null,origem:'busca',camp:m.result.find(r=>r.id==='busca').n});delete f.contou;__vdv.contarOrigem(f);__vdv.contarOrigem(f);__vdv.abrirSala()`);
  ok(/Achou no BuscaPet/.test(await txt('dFila')),'a sala mostra de onde veio');const antes=(await J('.mkt.result')).find(r=>r.id==='busca');
  await atender1();await servir(60);j=await J();const r=j.mkt.result.find(r=>r.id==='busca');ok(r.entrou>antes.entrou&&r.entrou-antes.entrou===j.hoje.feitos[0].valor,'o preço entra no resultado, uma vez',r.entrou);
  ok(j.mkt.indica.length===1&&j.mkt.indica[0].camp===r.n,'quem gostou pode indicar');
  await por2(`const f={...m.album[0].f,sem:5,origem:'indicacao',camp:null,indicou:m.indica[0],contou:false};__vdv.contarOrigem(f)`);
  ok((await J('.mkt.result')).find(x=>x.id==='busca').indic===r.indic+1,'indicação conta para o anúncio de quem indicou');
}
if(parte==='regras'){
  const conta=async(prep,n=400)=>ev(`(()=>{const j=__vdv.jogo,m=j.mkt;m.campanhas={};m.result=[];m.seguidores=0;${prep};const r={};let fora=0,busca=0;for(let i=0;i<${n};i++){const f=__vdv.fichaDoDia([],6);r[f.origem]=(r[f.origem]||0)+1;if(f.origem==='busca'){busca++;const s=m.result[0].serv;if(s==='tosa'?!f.corte:s==='banho'?f.exame||f.corte:f.exame!==s)fora++}}return {r,fora,busca}})()`);
  for(const s of ['banho','tosa','consulta','hotel']){const x=await conta(`__vdv.porNoAr('busca',60,'${s}')`);ok(x.busca>30&&!x.fora,'anúncio de '+s+' traz '+s,x.busca+' de 400');
    if(s==='banho')ok(Math.abs(x.busca/400-.22/1.22)<.08,'a parte do anúncio é a que ele soma à procura',x.busca/400)}
  let x=await conta('');ok(!x.r.busca&&x.r.porta===400,'sem campanha, todos passaram na porta');
  x=await ev(`(()=>{const j=__vdv.jogo,l=Array.from({length:4},()=>({exame:'consulta',nome:'x',tutor:'y'}));j.mkt.result=[];j.mkt.campanhas={};__vdv.porNoAr('busca',60,'consulta');let n=0;for(let i=0;i<300;i++){const f=__vdv.fichaDoDia(l,4);if(f.origem==='busca'&&f.exame)n++}return n})()`);ok(x<50,'dia cheio de consultas: não força mais uma',x);
  // ZapPet: volta o mesmo pet
  x=await ev(`(()=>{const j=__vdv.jogo,m=j.mkt,f=__vdv.sortearFicha();f.sem=5;m.album=[{f,nota:5,ok:null}];m.campanhas={};m.result=[];__vdv.porNoAr('zap',20);let n=0,bom=0,nao=0;for(let i=0;i<300;i++){const g=__vdv.fichaDoDia([],6);if(g.origem==='zap'){n++;if(g.nome===f.nome&&g.raca===f.raca&&g.cor===f.cor&&g.tutor===f.tutor&&g.macho===f.macho&&g.antigo)bom++}}f.sem=8;for(let i=0;i<300;i++)if(__vdv.fichaDoDia([],6).antigo)nao++;return {n,bom,nao}})()`);ok(x.n>5&&x.n===x.bom&&!x.nao,'ZapPet traz o mesmo pet, e só de quem aceitou',JSON.stringify(x));
  // último dia de campanha
  x=await ev(`(()=>{const j=__vdv.jogo;j.mkt.campanhas={busca:j.dia};return [__vdv.partes().some(p=>p[0]==='busca'),__vdv.partes(j.dia+1).some(p=>p[0]==='busca')]})()`);ok(x[0]&&!x[1],'amanhã não vem cliente de campanha que acabou hoje');
  // sugestões
  const sug=async(p,k)=>{const s=await por2(`j.caixa=2000;j.at=0;j.clinica.desde={};Object.assign(m,{mapa:true,campanhas:{},result:[],seguidores:0,album:[],diaVideo:-99,avals:[]});${p};return __vdv.sugestao().k`);ok(s===k,'sugestão: '+k,s)};
  const av=n=>`m.avals=[{tutor:'Ana',pet:'Mel',dia:1,nota:${n},frase:'',resposta:null}]`,fama='m.seguidores=500';
  await sug(av(2),'notas');await sug(av(2)+`;m.avals[0].resposta='x'`,'capricho');await sug('m.mapa=false','mapa');await sug(`m.campanhas={busca:j.dia+1,radio:j.dia+1}`,'espera');await sug(`j.clinica.desde={consulta:j.dia}`,'novo');await sug('','busca');
  await sug(`m.result=[{n:1,id:'faixa',gasto:50,entrou:300}]`,'melhor');await sug('j.caixa=30','panfletos');await sug('j.caixa=10','caixa');
  await sug(fama+`;j.at=6;j.soma=24;m.album=[{f:{sem:1}}]`,'zap');await sug(av(4.5)+';'+fama,'amigo');await sug(fama,'video');await sug(fama+';m.diaVideo=0','tube');await sug(fama+`;m.campanhas={busca:j.dia+1}`,'chega');
  // jogo salvo antes desta mudança
  const v=await J();for(const k of ['mapa','anuncio','result','serie','veio','indica'])delete v.mkt[k];v.mkt.album=[];v.mkt.avals=[];v.mkt.campanhas={radio:v.dia+2,faixa:v.dia+2,panfletos:v.dia+2};for(const f of [...v.fila,...v.chegadas]){delete f.origem;delete f.camp;delete f.contou}v.fase='sala';
  await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev(`localStorage.setItem('vdv-jogo4',${JSON.stringify(JSON.stringify(v))})`);await ir('');await cl('bAbrir');await est('sala');
  await ev('__vdv.passar(200)');const j=await J();ok(Object.keys(j.mkt.campanhas).length===3&&Array.isArray(j.mkt.result),'jogo antigo abre, com as três campanhas');await cl('bEscritorio');await est('obra');await painel();ok(/No bairro/.test(await cor()),'e o painel abre');
}
if(parte==='telas'){
  const L=`(()=>{const L=innerWidth,r=[];document.querySelectorAll('main section:not(.hide) *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>L+1||b.left<-1)&&!e.closest('svg'))r.push(e.tagName+'.'+e.className)});const c=[...document.querySelectorAll('#vObra button')].filter(b=>b.getClientRects().length&&b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);return [...new Set(r),...c]})()`;
  const ver=async n=>{for(const [w,h,m] of [[390,844,1],[844,390,1],[1280,810,0]]){await tam(w,h,!!m);await zz(250);const r=await ev(L);ok(!r.length,`tela ${n} ${w}x${h}`,r.join());await foto(`${n}-${w}`)}};
  await por2(`j.caixa=2000;m.mapa=true;m.diaVideo=0;m.avals=[{tutor:'Ana',pet:'Mel',dia:1,nota:4.5,frase:'',resposta:null}];__vdv.porNoAr('busca',60,'tosa');__vdv.porNoAr('radio',90);Object.assign(m.result[1],{vieram:3,indic:1,entrou:240});Object.assign(m.result[0],{vieram:1,entrou:70});m.veio={busca:3,radio:1,indicacao:2,porta:5,mapa:1}`);
  await painel();await ver('painel');await bt('/Ver resultados/');await zz(900);ok(await ev(`(()=>{const y=document.getElementById('cResult').getBoundingClientRect().y;return y>=-5&&y<innerHeight})()`),'botão leva aos resultados');await ev(`[...document.querySelectorAll('#oCorpo h2')].find(e=>/trouxe/.test(e.textContent)).scrollIntoView()`);await tam(390,844,true);await zz(200);await ev(`[...document.querySelectorAll('#oCorpo h2')].find(e=>/trouxe/.test(e.textContent)).scrollIntoView()`);await foto('resultado-390');
  await por2(`m.campanhas={};m.anuncio={id:'insta',serv:null,ok:false}`);await painel();await ver('servico');await bt('/^Hotel$/');await bt('/não tem nenhum/');await ver('publico');await bt('/vão viajar/');await ver('pagar');
  await por2(`m.anuncio=null;Object.assign(j.fila[0],{origem:'indicacao',indicou:{tutor:'Ana',pet:'Mel',macho:false}});__vdv.abrirSala()`);await ver('sala');
}
