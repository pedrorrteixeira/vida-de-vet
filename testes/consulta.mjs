const modo=process.argv[3]||'casos',arg=process.argv.slice(4);
const btn=async(re,sel='#vCons button')=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('${sel}')].filter(b=>!b.disabled&&b.getClientRects().length&&${re}.test(b.textContent));if(!b[0])return false;b[0].click();return true})()`);if(!r)throw Error('sem botão '+re)};
const abre=async(c,extra='')=>{await ir('&pronta&caso='+c+extra,true);await cl('bAbrir');await est('sala');await atender1();await nome();const min=await J('.min');await cl('bCombinar');await est('cons');return min};
const reabre=async()=>{await ir('');await cl('bAbrir');await est('cons')};const C=()=>J('.atual.cons');
const nomeDe=k=>ev(`(__vdv.PARTES['${k}']||__vdv.LABS['${k}'])[0]`);const toca=async k=>btn(`/^(✓ )?${await nomeDe(k)}(R|$)/`,'.partes button');
try{await tam(1280,900);
if(modo==='casos')for(const c of arg){
 const min=await abre(c),X=await ev(`__vdv.CONSULTAS['${c}']`),D=await ev('__vdv.DIAG');ok(await J('.min')===min+50,c+': tempo fixo',await J('.min')-min);
 ok(X.esp.includes(await ev('__vdv.cli.raca.esp')),c+': bicho certo');await zz(400);await foto(c+'-0');
 await btn('/^Já sei/');ok(/Ainda falta/.test(await txt('csMsg')),c+': sem pista não diagnostica');
 await toca('sangue');ok(/Primeiro/.test(await txt('csMsg'))&&!(await C()).vistos.length,c+': exame só depois de examinar');
 let n=0;while(await ev('__vdv.faltaPista(__vdv.jogo.atual)')&&n<8){const k=await ev('__vdv.faltaPista(__vdv.jogo.atual)');await btn('/^Dica/');const d=await ev(`(__vdv.PARTES['${k}']||__vdv.LABS['${k}'])[2]`);if(await txt('csMsg')!==d)ok(false,'dica errada');
  if(await ev(`!!__vdv.LABS['${k}']`)&&(await C()).vistos.length<2)await toca('peito');await toca(k);ok((await txt('csMsg'))===X.achou[k],c+': achou '+k);await zz(150);await foto(c+'-'+k);n++}
 const v=(await C()).vistos.length;await reabre();ok((await C()).vistos.length===v&&await txt('csMsg')!=='',c+': reabre examinando');
 await btn('/^Já sei/');ok((await C()).et==='diag',c+': abre o diagnóstico');await zz(150);await foto(c+'-diag');
 for(const d of Object.keys(X.nao)){await btn(`/^${D[d][0]}/`,'.escolhas button');ok(await txt('csMsg')===X.nao[d],c+': explica '+d)}
 ok((await C()).erros===2,c+': erros contados');await reabre();ok((await C()).et==='diag'&&(await C()).fora.length===2,c+': reabre no diagnóstico');
 await btn(`/^${D[c][0]}/`,'.escolhas button');ok((await C()).et==='cuida',c+': acertou');
 await btn('/^'+X.evita[0][0]+'/','.escolhas button');ok(await txt('csMsg')===X.evita[0][1],c+': explica o cuidado');await btn('/^'+X.cuida[0]+'/','.escolhas button');await reabre();await zz(150);await foto(c+'-cuida');
 await btn('/^'+X.cuida[1]+'/','.escolhas button');ok((await C()).et==='fim',c+': fim');ok(await txt('csMsg')===(X.aviso||'Em casa, só dê remédio que o veterinário passou.'),c+': aviso no fim');await reabre();await btn('/^Ouvir/');await zz(150);await foto(c+'-fim');
 const cx=await J('.caixa');await btn('/^Terminar/');await est('pag');await ir('');await cl('bAbrir');await est('pag');await troco();const av=await J('.av');ok(av.nota===4,c+': nota',av.nota);
 const val=await J('.hoje.feitos[0].valor'),gasto=await J('.hoje.gastos.material'),lab=await ev(`__vdv.CONSULTAS['${c}'].pistas.reduce((a,k)=>a+(__vdv.LABS[k]?.[3]||0),8)`);ok(gasto===lab&&await J('.caixa')===cx+val-lab,c+': caixa certo',val+' - '+gasto);
 ok(await J('.hoje.feitos[0].servico')==='Consulta',c+': serviço');await zz(100);await foto(c+'-av');await ir('');await cl('bAbrir');await est('av');ok(await J('.caixa')===cx+val-lab,c+': não paga duas vezes')}
if(modo==='lupa'){const [caso,parte,bicho,...cores]=arg; // ex.: lupa otite orelhas Vira caramelo:caramelo preto:escuro
 for(const x of cores){const [cor,tom]=x.split(':');await abre(caso,`&raca=${bicho}&cor=${cor}`);
  ok(await ev(`__vdv.tomPelo(__vdv.cli.cor.base)`)===tom,`${cor}: tom ${tom}`,await ev(`__vdv.cli.raca.nome+' '+__vdv.cli.cor.nome`));
  await zz(400);await toca(parte);await zz(200);const [src,larg]=await ev(`(()=>{const i=__vdv.fotoCaso('${caso}-${parte}')[0];return [i.src,i.naturalWidth]})()`);
  ok(src.includes(`/casos/web/${caso}-${parte}-${tom}-`)&&larg===480,cor+': imagem do tom certo',src.split('/').pop());await foto(cor)}
 await cl('bCsOuvir');
 // todo cão e gato, em toda cor, acha uma imagem
 const l=await ev(`(()=>{const c0=__vdv.cli.cor,l=[];for(const r of __vdv.RACAS)if(__vdv.CONSULTAS['${caso}'].esp.includes(r.esp))for(const c of r.cores){__vdv.cli.cor=c;l.push([r.nome+' '+c.nome,__vdv.tomPelo(c.base),!!__vdv.fotoCaso('${caso}-${parte}')])}__vdv.cli.cor=c0;return l})()`);
 ok(l.length>5&&l.every(x=>x[2]),'toda raça e cor tem imagem',l.map(x=>x[0]+': '+x[1]).join(', '))}
if(modo==='regras'){await ir('&pronta',true);
 const S=await ev(`Object.entries(__vdv.CONSULTAS).map(([k,X])=>({k,p:X.pistas,a:Object.keys(X.achou),n:Object.keys(X.nao),c:X.cuida.length,e:X.evita.length}))`),D=await ev('Object.keys(__vdv.DIAG)'),P=await ev('[...Object.keys(__vdv.PARTES),...Object.keys(__vdv.LABS)]');
 for(const s of S)ok(s.p.every(x=>s.a.includes(x)&&P.includes(x))&&s.a.includes('conversa')&&s.a.every(x=>P.includes(x))&&D.includes(s.k)&&s.n.length===2&&s.n.every(d=>D.includes(d)&&d!==s.k)&&s.c===2&&s.e===2,s.k+' completo');
 await ir('&pronta',true);await cl('bAbrir');await est('sala');ok(!(await ev(`Array.from({length:500},()=>__vdv.sortearFicha([])).some(f=>f.exame)`)),'sem consultório não vem consulta');
 await cl('bEscritorio');await est('obra');await btn('/^Serviços/','#vObra button');const cx=await J('.caixa');await zz(100);await foto('servicos');await btn('/Comprar por/','#vObra button');ok(await J('.caixa')===cx-400,'consultório por R$ 400');
 await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala');ok(await J('.fila[0].exame')==='consulta','o primeiro do dia seguinte é consulta');await zz(600);await foto('sala');
 const m=await ev(`(()=>{const l=Array.from({length:3000},()=>__vdv.sortearFicha([]));const c=l.filter(f=>f.exame==='consulta');return [c.length/3000,[...new Set(c.map(f=>f.caso))].length,l.some(f=>f.exame&&f.corte),l.filter(f=>f.exame==='curativo').length/3000]})()`);ok(m[0]>.25&&m[0]<.35&&m[1]===S.length&&!m[2]&&m[3]>.04&&m[3]<.12,'perto de 30%, todos os casos, e alguns curativos',m.join());
 await ev(`__vdv.jogo.clinica.servicos.gatos=false`);ok(!(await ev(`Array.from({length:800},()=>__vdv.sortearFicha([])).some(f=>/^Gato/.test(f.raca))`)),'sem sala de gatos não vem gato');
 // tudo certo dá 5 estrelas; exame à toa custa, mas não tira estrela
 await abre('espinho');for(const k of ['conversa','patas','sangue'])await toca(k);await btn('/^Já sei/');await btn('/^Espinho/','.escolhas button');await btn('/^Tirar/','.escolhas button');await btn('/^Limpar/','.escolhas button');await btn('/^Terminar/');await est('pag');await troco();ok((await J('.av')).nota===5&&await J('.hoje.gastos.material')===20,'exame à toa só custa',await J('.hoje.gastos.material'));
}
if(modo==='telas')for(const [w,h] of [[390,844],[844,390],[768,1024]]){await tam(w,h,true);await abre('otite');await toca('orelhas');await toca('conversa');await zz(500);
 ok(await ev('document.documentElement.scrollWidth<=innerWidth'),w+': sem rolagem lateral');await ev('scrollTo(0,0)');await zz(200);await foto('t'+w);await ev('scrollTo(0,9999)');await zz(200);await foto('t'+w+'b');await toca('micro');await btn('/^Já sei/');await zz(500);await foto('t'+w+'d');
 ok(await ev(`[...document.querySelectorAll('#vCons button')].filter(b=>b.getClientRects().length).every(b=>b.getBoundingClientRect().height>=40)`),w+': botões grandes')}
if(modo==='junto'){await ir('',true);await ev(`localStorage.setItem('vdv-jogadores',JSON.stringify({v:1,lista:[{id:'j1',apelido:'Cometa',simbolo:'pata',fundo:'#0f6e6a'},{id:'p2',apelido:'Panda',simbolo:'pata',fundo:'#7c4a9e'}]}))`);
 await ir('&pronta&caso=espinho');await btn('/Cometa/','.jog');await zz(300);await cl('bAbrir');await est('sala');await btn('/^Panda/','#vSala button');await atender1();ok(/Panda/.test(await txt('rQuem')),'Panda cuida');await nome();await cl('bCombinar');await est('cons');
 for(const k of ['conversa','patas'])await toca(k);await ir('');await btn('/Cometa/','.jog');await zz(300);await cl('bAbrir');await est('cons');ok(await J('.atual.por')==='p2','ao reabrir, continua com Panda');
 await btn('/^Já sei/');await btn('/^Espinho/','.escolhas button');await btn('/^Tirar/','.escolhas button');await btn('/^Limpar/','.escolhas button');await btn('/^Terminar/');await est('pag');await troco();
 const v=await J('.hoje.feitos[0].valor'),p=await J('.hoje.gastos.equipe');ok(p===Math.round(v*.3),'Panda ganha a parte',p);ok((await ev(`Object.keys(localStorage).filter(k=>k.startsWith('vdv-ganho-p2-')).map(k=>localStorage[k])`)).join()===String(p),'recado para o jogo de Panda')}
