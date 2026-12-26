// O pet se mexe no banho: sacode, espirra, cheira e se espreguiça. Sem atrapalhar a limpeza.
try{await tam(1280,810);await ir('&pronta&vivo&banho=rotina&raca=Golden',true);await cl('bAbrir');await est('sala');await atender1();await nome();await cl('bCombinar');await est('banho');await zz(2600);
await ev('for(const c of __vdv.cells){c.w=1;c.d=0}');const w=()=>ev('__vdv.cells.reduce((a,c)=>a+c.w,0)/__vdv.cells.length');await ev(`__vdv.agir('sacode')`);await zz(600);await foto('sacode');await zz(900);
const x=await w();ok(x>.4&&x<.75,'sacudir tira parte da água, e ainda dá para ensaboar',x.toFixed(2));ok(/Splash/.test(await txt('toast')),'aviso');ok(await ev('__vdv.vivo.gotas.length>0'),'gotas na tela');
for(const a of ['espirro','cheira','estica']){await ev(`__vdv.agir('${a}')`);await zz(a==='espirro'?600:800);await foto(a);await zz(1200);ok(await ev('__vdv.vivo.a===null'),a+' termina')}
await ev('__vdv.vivo.prox=0');for(let i=0;i<20&&!await ev('__vdv.vivo.a');i++)await zz(50);ok(!!await ev('__vdv.vivo.a'),'começa sozinho');
await ir('&pronta&banho=rotina&raca=Golden',true);await cl('bAbrir');await est('sala');await atender1();await nome();await cl('bCombinar');await est('banho');await ev('__vdv.vivo.prox=0');await zz(400);ok(!await ev('__vdv.vivo.a'),'nos testes comuns, fica parado');
// nenhuma tela fala em "Entrega"
await ir('&pronta');ok(!/Entrega/.test(await ev('document.body.innerText+document.title')),'a tela inicial não fala em Entrega');
