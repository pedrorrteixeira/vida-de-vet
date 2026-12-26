// Doze semanas de clínica, com três ritmos de jogo. Usa o relógio, as contas e os sorteios do jogo; só o atendimento é resumido (preço do meio da faixa).
const sim=`async(media,novo)=>{const V=__vdv,J=V.jogo,C=J.clinica,$=i=>document.getElementById(i),pausa=()=>new Promise(r=>setTimeout(r,0));J.media=media;J.caixa=1200;
 const tem=v=>J.caixa>=v+400,paga=(cat,v)=>V.mov(cat,-v),hist=[];let baseTudo=0,tudo=0,pior=0,problemas=0,semanas=[];
 const valor=f=>{const R=V.RACAS.find(r=>r.nome===f.raca),E=V.EXAMES[f.exame];if(E)return [(E.faixa[0]+E.faixa[1])/2*(V.proprio(f.exame)?1.3:1),f.exame==='cirurgia'?0:E.material];const p={pequeno:1,'médio':1.2,grande:1.5}[R.porte]*(R.esp==='gato'?1.1:1)*(R.valor||1);return [65*p+(f.corte?80*p:0),R.curso?3:6]};
 const cursos=Object.keys(V.CURSOS),nCursos=()=>cursos.filter(i=>C.cursos[i]?.ok).length;
 for(let d=0;d<(novo?60:60);d++){
  let min=480;const fila=[...J.fila,...J.chegadas];for(const f of fila){if(f.exame==='hotel')continue;if(f.chegou>960-media*.5||min>960-media*.6)break;min=Math.max(min,f.chegou)+media;const [v,m]=valor(f);V.mov('atende',v);paga('material',m);if(novo){if(f.exame==='cirurgia'&&C.kits)C.kits--;V.gastarEquip(f)}}
  // o que a orientação do jogo sugere: consertar, revisar, estudar, equipar e crescer, sempre com uma sobra
  if(novo){for(const i in V.EQUIPAMENTOS){const E=V.EQUIPAMENTOS[i],g=V.gasto(i);if(g>=100&&J.caixa>=E.conserto){paga('conserto',E.conserto);C.uso[i]=0}else if(g>=75&&J.caixa>=E.revisao){paga('conserto',E.revisao);C.uso[i]=0}}
   const x=V.problema();if(x){const v=V.custoImprev(x);if(x.id==='produto')C.imprev.atual=null;else if(J.caixa>=v)paga('conserto',v),C.imprev.atual=null;else C.emprestimos.push({valor:v,n:4,restam:4,parcela:Math.ceil(v/4),bem:'obra-'+x.id}),C.imprev.atual=null;C.imprev.prox=J.dia+7;problemas++}}
  const est=cursos.find(i=>C.cursos[i]&&!C.cursos[i].ok);if(est&&C.cursos[est].pronto<=J.dia)C.cursos[est]={ok:true};
  else if(!est){const p=cursos.find(i=>!C.cursos[i]&&(!V.CURSOS[i].pede||C.cursos[V.CURSOS[i].pede]?.ok)&&tem(V.CURSOS[i].preco));if(p){paga('cursos',V.CURSOS[p].preco);C.cursos[p]={pronto:J.dia+V.CURSOS[p].dias}}}
  if(!C.servicos.consulta&&tem(400)){paga('equip',400);C.servicos.consulta=true}
  if(novo){const l=[['ultrassom','ultra'],['cirurgia','cirurgia']];for(const [cu,ex] of l)if(C.cursos[cu]?.ok&&!V.equipado(ex)){const it=Object.keys(V.EQUIPAMENTOS).filter(i=>V.EQUIPAMENTOS[i].serve===ex&&!C.equip[i]),s=it.reduce((a,i)=>a+V.EQUIPAMENTOS[i].aluguel,0);if(tem(s*2)){paga('locacao',s);it.forEach(i=>C.equip[i]={modo:'aluguel',desde:J.dia})}}
   if(V.equipado('cirurgia')&&C.kits<2&&tem(400)){paga('material',400);C.kits+=5}
   if(nCursos()>=4)for(const v of ['tosador','recepcao','auxiliar'])if(!C.equipe.some(f=>f.vaga===v)&&V.lucroSemana()>1300*(C.equipe.length+1)){const c=V.candidatos(v)[0];C.equipe.push({...c,vaga:v,desde:J.dia+1,folga:null,volta:0,marcou:0});break}
   for(const a in V.AMPLIACOES)if(!C.amplia[a]&&V.AMPLIACOES[a].preco&&J.caixa>=V.AMPLIACOES[a].preco+1500&&nCursos()===cursos.length){paga('obra',V.AMPLIACOES[a].preco);C.amplia[a]=J.dia+V.AMPLIACOES[a].dias;break}}
  if(!C.comprado&&nCursos()===cursos.length&&(!novo||Object.keys(C.amplia).length===6)&&J.caixa>=V.IMOVEIS[C.imovel].compra+1500){paga('imovel',V.IMOVEIS[C.imovel].compra);C.comprado=true}
  const base=nCursos()===cursos.length&&C.servicos.consulta&&C.comprado,resto=!novo||Object.keys(C.amplia).length===6&&V.proprio('ultra')&&V.proprio('cirurgia');if(base&&!baseTudo)baseTudo=J.dia;if(base&&resto&&!tudo)tudo=J.dia;
  J.fila=[];J.chegadas=[];J.hotel.hospedes=[];V.abrirSala();$('bFechar').click();pior=Math.min(pior,J.caixa);if(J.dia%5===0){semanas.push(Math.round(J.caixa));await pausa()}$('bAmanha').click();if($('bAmanha').getClientRects().length)$('bAmanha').click()}
 return {semanas,baseTudo,tudo,pior,problemas,lucro:Math.round(V.lucroSemana()),cursos:nCursos(),ampl:Object.keys(C.amplia).length,equipe:C.equipe.length,comprado:C.comprado}}`;
try{const nome={210:'devagar',130:'médio',85:'rápido'};
for(const m of [210,130,85]){await ir('&pronta&imprevisto=todos',true);await cl('bAbrir');await est('sala');const r=await ev(`(${sim})(${m},true)`);console.log('   '+nome[m]+': '+JSON.stringify(r));
 ok(r.pior>-600,nome[m]+': nunca se afunda no vermelho',r.pior);ok(r.semanas.at(-1)>0,nome[m]+': termina com dinheiro',r.semanas.at(-1));ok(r.problemas>=3,nome[m]+': teve imprevistos',r.problemas);
 if(m===130){await ir('&pronta',true);await cl('bAbrir');await est('sala');const a=await ev(`(${sim})(${m},false)`);console.log('   sem a etapa C: '+JSON.stringify(a));ok(a.baseTudo>0&&(r.tudo===0||r.tudo>=3*a.baseTudo),'leva pelo menos 3 vezes mais dias para comprar tudo',`${a.baseTudo} dias antes; agora ${r.tudo||'mais de 60'}`)}}
