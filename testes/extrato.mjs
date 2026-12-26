// Extrato: a soma dos movimentos é sempre a mudança do caixa.
const bt=async(re,n=0)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('#vObra button')].filter(b=>!b.disabled&&b.getClientRects().length&&${re}.test(b.textContent.replace(/\u00a0/g,' ')));if(!b[${n}])return false;b[${n}].click();return true})()`);if(!r)throw Error('sem botão '+re)};
const fecha=async()=>{await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala')};
const saldo=()=>ev(`Math.round(Object.values(__vdv.somaExtrato(()=>true)).reduce((a,l)=>a+l[0]-l[1],0)*100)/100`);
try{await tam(1280,900);await ir('&pronta&raca=Labrador',true);await cl('bAbrir');await est('sala');await ev('__vdv.jogo.extrato=[]');const c0=await J('.caixa');
const bate=async m=>{const d=Math.round((await J('.caixa')-c0)*100)/100,s=await saldo();ok(Math.abs(d-s)<.011,m,`${d} e ${s}`)};
await atender1();await servir();await bate('depois de um atendimento');await cl('bProx');await zz(100);if(await tela()==='venda')throw Error('venda inesperada');
await cl('bEscritorio');await est('obra');await bt('/^Dinheiro/');ok(/Atendimentos/.test(await txt('oCorpo')),'mostra o que entrou hoje');
await bt('/^Voltar/');await bt('/^Cursos/');await bt('/Fazer por/');await bate('depois da matrícula');ok(await ev(`__vdv.jogo.extrato[0].m.cursos[1]`)===120,'curso na categoria certa');
await bt('/^Voltar/');await bt('/^Dinheiro/');ok(/Saiu: R..120/.test(await txt('oCorpo')),'mostra o que saiu hoje');await zz(200);await foto('hoje');
await bt('/^Voltar/');await bt('/Voltar para a sala/');for(let i=0;i<5;i++)await fecha();await bate('depois da semana, com as contas de sexta');ok(await ev(`__vdv.jogo.extrato.some(e=>e.m.aluguel)`),'aluguel aparece');
await cl('bEscritorio');await est('obra');await bt('/^Dinheiro/');await bt('/^Semana passada/');ok(/Aluguel/.test(await txt('oCorpo')),'semana passada mostra o aluguel');await foto('semana');
await tam(390,844,true);await zz(200);await foto('cel');ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'celular sem rolagem lateral');
await ev(`(()=>{for(let i=0;i<30;i++){__vdv.jogo.dia++;__vdv.mov('outros',1)}})()`);ok((await J('.extrato')).length===20,'guarda 20 dias');
