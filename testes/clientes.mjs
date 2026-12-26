// Jeito de cada cliente e notas de 0 a 5.
const banho=async(jeito,{preco=null,faz=limpar,espera=0}={})=>{await ir('&pronta&raca=Labrador&banho=rotina&jeito='+jeito,true);await cl('bAbrir');await est('sala');await atender1();const fala=await txt('rFala');await zz(80);
 if(espera)await ev(`__vdv.jogo.atual.espera=__vdv.limiteEspera(__vdv.jogo.atual)*${espera}`);await nome();if(preco!==null)await por(await ev(`Math.round((([a,b])=>a+(b-a)*${preco})(__vdv.faixa))`));await cl('bCombinar');await est('banho');await ev('__vdv.passar(60)');await faz();await zz(60);
 const pr=ev(`document.getElementById('bFim').click()`);await pr;await zz(80);if(await tela()==='banho')await cl('bFim');await est('pag');await troco();return {...await J('.av'),fala}};
try{await tam(1280,900);await ir('&pronta&jeito=todos',true);await cl('bAbrir');await est('sala');
const n=await ev(`(()=>{const r={};for(let i=0;i<6000;i++){const f=__vdv.sortearFicha([]);const x=r[f.jeito]??=[0,9,0];x[0]++;x[1]=Math.min(x[1],f.folga);x[2]=Math.max(x[2],f.folga)}return r})()`);
ok(Object.keys(n).length===5&&Object.values(n).every(x=>x[0]>500),'os cinco jeitos aparecem',Object.entries(n).map(([k,x])=>k+' '+x[0]).join());
const ff=await ev('__vdv.jogo.fila[0]?.folga??1');ok(Object.values(n).every(x=>x[1]>=.93),'todos aceitam o preço do meio da faixa',n.economico.slice(1).map(x=>x.toFixed(2)).join());
const P=await ev(`Object.fromEntries(['tranquilo','apressado','exigente'].map(j=>[j,__vdv.paciencia({jeito:j})/__vdv.paciencia({})]))`);ok(P.apressado<1&&P.tranquilo>1,'o apressado espera menos, o tranquilo mais',JSON.stringify(P));
await ev(`(()=>{const j=__vdv.jogo;j.fila=j.fila.slice(0,1);j.fila[0].jeito='apressado';j.fila[0].chegou=j.min-__vdv.paciencia(j.fila[0])*.6;__vdv.abrirSala()})()`);ok(/Vai demorar/.test(await txt('dFila')),'reclama na sala antes de ir embora');await foto('sala');
for(const j of ['tranquilo','apressado','exigente','economico','generoso']){const a=await banho(j,{preco:.5});ok(a.nota>=4.5,j+': bom trabalho',a.nota);ok(a.fala.includes(await ev(`__vdv.JEITOS_CLIENTE.${j}.fala`)),j+': dá a pista na recepção')}
let a=await banho('economico',{preco:.8});ok(a.nota===4.5&&/pesou no bolso/.test(a.motivos.join()),'econômico: preço no alto tira meia estrela',a.nota);
a=await banho('apressado',{espera:.8});ok(a.nota===4.5&&/pressa/.test(a.motivos.join()),'apressado: esperar tira meia estrela',a.nota);
const pouco=()=>ev(`(()=>{for(const c of __vdv.cells){c.d=0;c.s=0;c.w=.5}})()`),N={};for(const j of ['','exigente','tranquilo','generoso']){a=await banho(j,{faz:pouco,preco:.5});N[j]=a.nota}
ok(N['']-N.exigente===.5&&N.tranquilo-N['']===.5&&N.generoso-N['']===.5,'o jeito muda só meia estrela',JSON.stringify(N));
a=await banho('',{faz:async()=>{}});ok(a.nota===0,'devolver com a mesma sujeira: nota 0',a.nota);ok(/^0 de 5/.test(await txt('avNota')),'a tela mostra 0');await foto('zero');
