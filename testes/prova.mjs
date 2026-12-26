// Prova dos cursos: duas erradas reprovam, a matrícula reabre em 2 dias pela metade do preço, com outras perguntas.
const bt=async(re,n=0)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('#vObra button')].filter(b=>!b.disabled&&b.getClientRects().length&&${re}.test(b.textContent.replace(/\u00a0/g,' ')));if(!b[${n}])return false;b[${n}].click();return true})()`);if(!r)throw Error('sem botão '+re)};
const fecha=async()=>{await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala')};
const C=()=>J('.clinica.cursos.coelho');
const resp=async certo=>{const [c,...e]=(await ev(`__vdv.pergunta('coelho',__vdv.jogo.clinica.cursos.coelho.k%3)`)).slice(1);await bt(`/^${certo?c:e[1]}$/`)};
const prova=async l=>{for(let i=0;i<3;i++)await bt(i<2?'/Entendi/':'/Fazer a prova/');for(let i=0;i<3;i++){await resp(l[i]);await bt(i<2?'/^Próxima/':'/^Ver o resultado/')}};
const cursos=async()=>{await cl('bEscritorio');await est('obra');await bt('/^Cursos/')},volta=async()=>{await bt('/^Voltar/');await bt('/Voltar para a sala/');await est('sala')};
try{await tam(1280,900);await ir('&pronta',true);await cl('bAbrir');await est('sala');await ev('__vdv.jogo.caixa=2500');
await cursos();await bt('/Fazer por/');await volta();await fecha();await fecha();await cursos();await bt('/Ver a aula/');
const perg1=(await C()).perg;await prova([false,true,false]);let c=await C();const dia=await J('.dia');
ok(!c.ok&&c.volta===dia+2,'duas erradas reprovam, e volta em 2 dias');ok(/não passou/.test(await txt('oCorpo'))&&await ev(`document.querySelectorAll('#oCorpo .item').length`)===2,'mostra os 2 cuidados para rever');await zz(200);await foto('reprovou');
await ir('');await cl('bAbrir');await est('obra');ok(/não passou/.test(await txt('oCorpo')),'reabre no resultado');await bt('/^Entendi/');
ok(/A matrícula reabre/.test(await txt('oCorpo')),'a lista diz quando reabre');ok(await ev(`[...document.querySelectorAll('#oCorpo button')].filter(b=>/Fazer por/.test(b.textContent)).length`)>=2,'dá para fazer outro curso enquanto isso');await foto('lista');
ok((await J('.clinica.estreia')).length===0,'reprovado não traz cliente do curso');
await volta();await fecha();await fecha();await cursos();const cx=await J('.caixa');await bt('/Tentar de novo por/');ok(await J('.caixa')===cx-60,'metade do preço',cx-await J('.caixa'));
c=await C();ok(c.perg.every((x,i)=>x===1-perg1[i])&&!c.volta&&c.erros===0,'as perguntas mudam');await volta();await fecha();ok(await ev('__vdv.provaHoje()')==='coelho','um dia de estudo e a prova chega');
await cursos();await bt('/Ver a aula/');await prova([true,false,true]);ok((await C()).ok===true,'uma errada ainda passa');
