// Tipos de banho: banhos.mjs regras | fazer <tipo> <raça> <cor>
try{const [modo,tipo,raca,cor]=racas;
const etapa=()=>ev('__vdv.passo()[0]');
if(modo==='regras'){
 await ir('&pronta&banho=todos',true);await cl('bAbrir');await est('sala');
 const r=await ev(`(()=>{const V=__vdv,n={},N=20000;let exo=0,semTosa=0,comTosa={};for(let i=0;i<N;i++){const f=V.sortearFicha([]),R=V.RACAS.find(r=>r.nome===f.raca);if(f.exame)continue;if(R.curso){exo+=!!f.banho;continue}n[f.banho]=(n[f.banho]||0)+1;if(f.corte)comTosa[f.banho]=1}
  return [n,exo,Object.keys(comTosa).length]})()`);
 ok(Object.keys(r[0]).length===5,'vêm os cinco tipos',JSON.stringify(r[0]));ok(!r[1],'exótico não tem tipo de banho');ok(r[2]===5,'a tosa combina com todos');
 ok(await ev(`Object.values(__vdv.BANHOS).every(b=>!b.bicho||['pulga','carrapato'].includes(b.bicho))`),'cada banho tem no máximo um tipo de bichinho');
 // ficha antiga, sem tipo
 await ir('&pronta&raca=Labrador',true);await cl('bAbrir');await est('sala');await ev(`(()=>{for(const f of __vdv.jogo.fila)delete f.banho;__vdv.abrirSala()})()`);await atender1();await servir();ok(await J('.av.nota')===5,'ficha antiga, sem tipo, vale como rotina',await J('.av.nota'));
 // bichinho esquecido
 for(const t of ['pulgas','carrapatos']){await ir('&pronta&raca=Vira&banho='+t,true);await cl('bAbrir');await est('sala');await atender1();await foto('rec-'+t);await servir();const a=await J('.av');ok(a.nota<=3.5&&a.nota>=2&&a.motivos.some(x=>/Ainda ficou/.test(x)),t+': esquecer os bichinhos tira nota e diz por quê',a.nota)}
}
if(modo==='fazer'){
 await ir(`&pronta&raca=${raca.replace('-','%20')}&cor=${cor}&banho=${tipo}`,true);await cl('bAbrir');await est('sala');await atender1();
 console.log('   '+await txt('rFala')+' | '+await txt('pDica'));
 await nome();await cl('bCombinar');await est('banho');await zz(250);await foto('1-chegou');
 const n0=await ev('__vdv.faltam().length'),max={pulgas:[6,9],carrapatos:[3,5]}[tipo]||[0,0];ok(n0>=max[0]&&n0<=max[1],'quantos bichinhos',n0);
 await ev(`document.getElementById('cBanho').scrollIntoView({block:'center',behavior:'instant'})`);
 const r=await ev(`(()=>{const r=document.getElementById('cBanho').getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`);
 const M=(type,x,y)=>cmd('Input.dispatchMouseEvent',{type,x:r[0]+x*r[2],y:r[1]+y*r[3],button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
 const usar=async t=>{await ev(`document.querySelector('[data-t=${t}]').click()`)};
 // esfrega nas células que precisam, da esquerda para a direita, como uma criança faria
 const passar=async(filtro,vezes=1)=>{for(let v=0;v<vezes;v++){const p=await ev(`(()=>{const l=__vdv.cells.filter(c=>${filtro}),o=[];for(const c of l.sort((a,b)=>(a.y/44|0)-(b.y/44|0)||a.x-b.x))if(!o.some(q=>Math.hypot(q[0]-c.x,q[1]-c.y)<30))o.push([c.x,c.y]);return o})()`);if(!p.length)return;
  await M('mousePressed',...p[0]);for(const q of p){if(gato&&await ev('__vdv.estresse')>.6){await M('mouseReleased',...q);await calma();await M('mousePressed',...q)}await M('mouseMoved',...q);await zz(ESP)}await M('mouseReleased',...p.at(-1))}};
 const calma=()=>ev(`new Promise(r=>{const v=()=>__vdv.estresse>.3?setTimeout(v,60):r();v()})`);
 const ESP=70,gato=/Gato/.test(raca);
 if(tipo==='carrapatos'){ok(await etapa()==='passo-carrapato','começa pela pinça');ok(await vis('tPinca'),'a pinça aparece');
  await zz(2200);await usar('shampoo');let b=await ev('__vdv.faltam()[0][0]');await M('mousePressed',b.x,b.y);await zz(300);await M('mouseReleased',b.x,b.y);ok(/pinça/.test(await txt('toast')),'o shampoo não tira, e o jogo explica',await txt('toast'));await usar('pinca');
  let k=0;while((b=(await ev('__vdv.faltam()'))[0])&&k<9){await M('mousePressed',b[0].x,b[0].y);if(!k){await zz(450);await foto('2-pinca');await M('mouseReleased',b[0].x,b[0].y);await zz(700);ok(await ev('__vdv.faltam().length')===n0,'soltar antes da hora não arranca');await M('mousePressed',b[0].x,b[0].y)}await zz(1250);await M('mouseReleased',b[0].x,b[0].y);k++;
   if(k===1){const t=await ev('__vdv.jogo.atual.tirou.length');await ir(`&pronta&raca=${raca.replace('-','%20')}&cor=${cor}&banho=${tipo}`);await cl('bAbrir');await est('banho');await zz(200);ok(await ev('__vdv.faltam().length')===n0-t,'ao reabrir, faltam os mesmos');await ev(`document.getElementById('cBanho').scrollIntoView({block:'center',behavior:'instant'})`);await usar('pinca')}}
  ok(await ev('__vdv.faltam().length')===0,'tirou todos');await zz(800);await foto('3-potinho')}
 else ok(!await vis('tPinca'),'sem pinça neste banho');
 const visto=[];let meio=0,pul=0;
 for(let i=0;i<90;i++){const e=await etapa();if(visto.at(-1)!==e)visto.push(e);
  if(/^passo-pronto/.test(e))break;
  if(e==='passo-rapido-molhar'){await usar('agua');await passar('c.d>.05&&c.w<.7')}
  else if(e.startsWith('passo-molhar')){await usar('agua');await passar('c.w<.7')}
  else if(e==='passo-rapido-shampoo'){await usar('shampoo');await passar('c.d>.05&&c.s<.5')}
  else if(e==='passo-shampoo'){await usar('shampoo');await passar('c.s<.4&&c.w>.2')}
  else if(e==='passo-escova'){if(!meio++)await foto('4-espuma');await usar('escova');await passar('c.d>.04')}
  else if(e==='passo-pulgas'){await usar('escova');const b=(await ev('__vdv.faltam().filter(([b])=>!b.salto)'))[0];if(b){await M('mousePressed',b[0].x,b[0].y);await zz(420);if(!pul++)await foto('5-pulga');await M('mouseReleased',b[0].x,b[0].y);await zz(200)}}
  else if(e==='passo-enxaguar'){if(meio<9){meio=9;await ev('0')}await usar('agua');await passar('c.s>.04')}
  else if(e==='passo-secar'){await usar('secador');await passar('c.w>.12')}
  else throw Error('passo inesperado '+e)}
 console.log('   passos: '+visto.join(' > '));ok(/^passo-pronto/.test(visto.at(-1)),'seguir a orientação termina o banho');const min=await ev('Math.round(__vdv.jogo.min-__vdv.jogo.atual.inicio)');
 await foto('6-pronto');await cl('bFim');await zz(80);if(await tela()==='tosa'){await cortar();await cl('bFimTosa')}await est('pag');await troco();const a=await J('.av');console.log('   '+a.motivos.join(' '));ok(a.nota===5,'banho bem feito: 5 estrelas',a.nota);if(max[1])ok(/veterinário/.test(await txt('avContas')),'lembra a família da prevenção');await foto('7-nota');console.log('   minutos '+min);
}
