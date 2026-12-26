// Curso de gestão: previsão da semana e desconto do fornecedor.
const bt=async(re,n=0)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('#vObra button')].filter(b=>!b.disabled&&b.getClientRects().length&&${re}.test(b.textContent.replace(/\\u00a0/g,' ')));if(!b[${n}])return false;b[${n}].click();return true})()`);if(!r)throw Error('sem botão '+re)};
try{await tam(1280,900);await ir('&pronta&loja',true);await cl('bAbrir');await est('sala');
ok(await ev('__vdv.noFornecedor(400)')===400,'sem o curso, preço cheio');await ev(`__vdv.abrirObra('dinheiro')`);await est('obra');ok(!/Previsão/.test(await txt('oCorpo')),'e sem previsão');
await ev(`(()=>{const j=__vdv.jogo;j.clinica.cursos.gestao={pronto:j.dia,k:3,erros:0,rever:[],perg:[0,0,0],gira:0};j.aula='gestao';__vdv.abrirObra('aula')})()`);
for(let i=0;i<3;i++){const c=(await ev(`__vdv.pergunta('gestao',${i})`))[1];await bt(`/^${c}$/`);await bt(i<2?'/^Próxima/':'/^Ver o resultado/')}
ok(await J('.clinica.cursos.gestao.ok')&&!(await J('.clinica.estreia')).includes('gestao'),'diploma, sem cliente de estreia');await zz(300);await foto('diploma');await bt('/Que bom/');
ok(await ev('__vdv.noFornecedor(400)')===360,'desconto de 10%');
await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.mov('atende',300);__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');await cl('bAmanha');await est('sala');
const p=await ev('__vdv.previsao()');ok(p.dia===300&&p.dias===3,'média por dia e dias até sexta',JSON.stringify(p));ok(p.fim===await J('.caixa')+900-await ev('__vdv.contasSemana().reduce((a,[,v])=>a+v,0)'),'a conta bate');
await ev(`__vdv.abrirObra('dinheiro')`);await est('obra');ok(/Previsão para sexta/.test(await txt('oCorpo')),'aparece no painel');await ev(`[...document.querySelectorAll('#oCorpo h3')].at(-1).scrollIntoView()`);await foto('previsao');
await tam(390,844,true);await zz(200);ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'celular sem rolagem lateral');
