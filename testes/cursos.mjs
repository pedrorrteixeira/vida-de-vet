const bt=async(re,n=0)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('#vObra button')].filter(b=>!b.disabled&&b.getClientRects().length&&${re}.test(b.textContent.replace(/\\u00a0/g,' ')));if(!b[${n}])return false;b[${n}].click();return true})()`);if(!r)throw Error('sem botão '+re)};
const fecha=async()=>{await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala')};
try{await tam(1280,900);await ir('&pronta',true);await cl('bAbrir');await est('sala');
await ev('__vdv.jogo.caixa=2500');await cl('bEscritorio');await est('obra');await zz(300);await foto('escritorio');await bt('/^Cursos/');await foto('cursos');
ok(!(await ev(`[...document.querySelectorAll('.item')].find(i=>/^Cirurgia/.test(i.textContent)).querySelector('button')`)),'cirurgia pede ultrassom antes');
await bt('/Fazer por/',0);ok(await J('.caixa')===2380,'matrícula cobrada uma vez',await J('.caixa'));
ok(await ev(`[...document.querySelectorAll('#oCorpo button')].length`)===0,'um curso de cada vez');
await bt('/^Voltar/');await bt('/Voltar para a sala/');await est('sala');
ok(!(await ev(`Array.from({length:400},()=>__vdv.sortearFicha([])).some(f=>f.raca==='Coelho'||f.exame)`)),'sem diploma não vem coelho nem exame');
await fecha();ok(await ev('__vdv.provaHoje()')===null,'prova ainda não chegou');await fecha();ok(await ev('__vdv.provaHoje()')==='coelho','prova no dia marcado');
ok(/terminou/.test(await txt('dAviso')),'aviso na sala',await txt('dAviso'));
await cl('bEscritorio');await est('obra');await bt('/^Cursos/');await bt('/Ver a aula/');await zz(1200);await foto('aula');
await bt('/Entendi/');await bt('/Entendi/');await bt('/Fazer a prova/');await zz(200);await foto('prova');
await ir('');await cl('bAbrir');await est('obra');ok(await J('.painel')==='aula','reabre no meio da prova');
const resp=async certo=>{const [c,...e]=(await ev(`__vdv.pergunta('coelho',__vdv.jogo.clinica.cursos.coelho.k%3)`)).slice(1);await bt(`/^${certo?c:e[0]}$/`)};
await resp(false);ok(/A resposta certa é/.test(await ev(`document.querySelector('#oCorpo .warn').textContent`)),'errar mostra a resposta certa');await zz(200);await foto('prova-erro');
await ir('');await cl('bAbrir');await est('obra');ok(/A resposta certa é/.test(await txt('oCorpo'))&&await J('.clinica.cursos.coelho.erros')===1,'reabrir não dá outra chance na mesma pergunta');
await bt('/^Próxima/');await resp(true);await bt('/^Próxima/');await resp(true);await bt('/^Ver o resultado/');
ok(await ev('__vdv.jogo.clinica.cursos.coelho.ok')===true,'diploma');await zz(1000);await foto('diploma');await bt('/Que bom/');await bt('/Voltar para a sala/');await est('sala');
await fecha();const fs1=await ev(`[...__vdv.jogo.fila,...__vdv.jogo.chegadas].map(f=>f.raca)`);ok(fs1[0]==='Coelho','primeiro cliente é o coelho',fs1.join());
await zz(1500);await foto('sala');
// posições das respostas certas
ok(await ev(`Object.keys(__vdv.CURSOS).every(k=>__vdv.CURSOS[k].aula.length===3&&__vdv.CURSOS[k].aula.every(a=>a.length===5)&&__vdv.CURSOS[k].outras.length===3&&__vdv.CURSOS[k].outras.every(a=>a.length===4&&new Set(a).size===4))`),'aulas completas');
// celular
await tam(390,844,true);await cl('bEscritorio');await bt('/^Cursos/');await zz(300);await foto('cel-cursos');ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'celular sem rolagem lateral');
// jogo salvo da Entrega 5
await ev(`(()=>{const j=JSON.parse(JSON.stringify(__vdv.jogo));delete j.clinica.cursos;delete j.clinica.estreia;delete j.hoje.gastos.material;j.fase='sala';window.__salvo=JSON.stringify(j)})()`);
const sv=await ev('window.__salvo');await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev(`localStorage.setItem('vdv-jogo4',${JSON.stringify(sv)})`);
await ir('');await cl('bAbrir');await est('sala');ok(JSON.stringify(await J('.clinica.cursos'))==='{}','jogo da Entrega 5 abre, com o mesmo caixa',await J('.caixa'));await fecha();
