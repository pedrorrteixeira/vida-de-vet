// A rede falha por um instante ao abrir: a lista, as vozes e as imagens precisam ser pedidas de novo.
const falha=`(()=>{const n={},f=window.fetch,cai=u=>/manifest|falas|sprites/.test(u)&&(n[u]=(n[u]||0)+1)<=2;window.__caiu=n;
 window.fetch=(u,...r)=>cai(String(u))?Promise.reject(new TypeError('sem rede')):f(u,...r);
 const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:d.get,set(v){if(cai(v))setTimeout(()=>this.onerror?.(new Event('error')),5);else d.set.call(this,v)}})})()`;
try{await tam(1280,900);await cmd('Page.addScriptToEvaluateOnNewDocument',{source:falha});
await ir('&pronta&cursos&raca=Border%20Collie&exame=parto',true);await cl('bAbrir');await est('sala');await ev(`document.querySelector('#dFila .card button').click()`);for(let i=0;i<150&&await tela()!=='rec';i++)await zz(100);await est('rec');
const n=await ev('window.__caiu'),v=Object.entries(n);
ok(v.some(([u,k])=>/manifest/.test(u)&&k===3),'a lista de imagens foi pedida de novo');ok(v.some(([u,k])=>/falas/.test(u)&&k===3),'a lista de vozes também');
ok(v.some(([u,k])=>/webp/.test(u)&&k===3),'as imagens também');ok(await ev('!!__vdv.cli.spr'),'a mãe tem imagem');ok(await ev('__vdv.cli.filhotes?.every(Boolean)&&__vdv.cli.filhotes.length>=2'),'os filhotes têm imagem');await foto('ok');
