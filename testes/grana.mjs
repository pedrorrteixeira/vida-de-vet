try{await ir('&pronta',true);await cl('bAbrir');await est('sala');
const r=await ev(`(()=>{const v=(x)=>{const R=__vdv.RACAS.find(r=>r.nome===x.raca),E=__vdv.EXAMES[x.exame];if(E)return (E.faixa[0]+E.faixa[1])/2-E.material;
 const f={pequeno:1,'médio':1.2,grande:1.5}[R.porte]*(R.esp==='gato'?1.1:1)*(R.valor||1);return 65*f+(x.corte?80*f:0)-(R.curso?3:6)};
 const med=l=>{const c=__vdv.jogo.clinica;c.cursos={};for(const i of l)c.cursos[i]={ok:true};const a=Array.from({length:20000},()=>__vdv.sortearFicha([]));const cont={};a.forEach(x=>{const k=x.exame||(__vdv.RACAS.find(r=>r.nome===x.raca).curso?'exotico':x.corte?'banho+tosa':'banho');cont[k]=(cont[k]||0)+1});
  return [Math.round(a.reduce((s,x)=>s+v(x),0)/a.length),Object.entries(cont).map(([k,n])=>k+' '+Math.round(n/200)+'%').join(', ')]};
 const T=Object.keys(__vdv.CURSOS);return [['nenhum',[]],['coelho',['coelho']],['porquinho',['porquinho']],['pato',['pato']],['cobra',['cobra']],['ultrassom',['ultrassom']],['ultra+cirurgia',['ultrassom','cirurgia']],['4 exóticos',T.slice(0,4)],['todos',T]].map(([n,l])=>[n,l.length,l.reduce((a,i)=>a+__vdv.CURSOS[i].preco,0),...med(l)])})()`);
const b=r[0][3];for(const [n,k,custo,m,c] of r){const g=4*(1+.04*k)*m-4*b;console.log('   '+n.padEnd(15)+' lucro/cliente R$ '+m+' | por dia +R$ '+Math.round(g)+' | curso R$ '+custo+(custo?' paga em '+(custo/g).toFixed(1)+' dias':'')+' | '+c)}
ok(r.slice(1).every(x=>4*(1+.04*x[1])*x[3]>4*b),'todo curso aumenta o lucro');
