const bt=async(raiz,t)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('${raiz} button')].find(b=>b.textContent.includes('${t}'));if(!b||b.disabled)return false;b.click();return true})()`);if(!r)throw Error('sem botão '+t);await zz(100)};
const O=()=>J('.ong'),fecha=async()=>{await ev(`__vdv.jogo.fila=[];__vdv.jogo.chegadas=[];__vdv.jogo.min=960;__vdv.abrirSala()`);await cl('bFechar');await est('fim')};
const conta=async m=>{const o=await O(),t=o.total;ok(o.cofre>=0&&Math.abs(t.doacoes-t.racao-t.resgates-t.van-(t.cuidados||0)-o.cofre)<.01,'cofre fecha '+m,o.cofre)};
const P=async(type,x,y)=>{const r=await ev(`(()=>{const r=document.getElementById('cResg').getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`);await cmd('Input.dispatchMouseEvent',{type,x:r[0]+x*r[2],y:r[1]+y*r[3],button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1})};
const arr=async(a,b,n,ms)=>{await P('mousePressed',...a);for(let i=1;i<=n;i++){await P('mouseMoved',a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);await zz(ms)}};
const etp=async e=>{for(let i=0;i<60;i++){if(await ev('__vdv.Z.e')===e)return;await zz(100)}throw Error('esperava etapa '+e+', está em '+await ev('__vdv.Z.e'))};
try{
await tam(1280,900);await ir('&pronta',true);await cl('bAbrir');await est('sala');const cx=await J('.caixa');
await ev(`__vdv.abrirObra('ong')`);await foto('o1');await bt('#oCorpo','Patas Contentes');await bt('#oCorpo','Criar a ONG');ok((await O()).nome==='Patas Contentes'&&(await O()).cofre===120,'fundou com doações');ok(await J('.caixa')===cx,'a clínica não pagou');
let dias=0;while((await O()).cofre<450||(await O()).registro>await J('.dia')){await fecha();await conta('no dia '+await J('.dia'));ok(!(await O()).chamado,'sem van, sem chamado');await cl('bAmanha');await est('sala');if(++dias>12)throw Error('van demorou')}
ok(dias<=5,'van em '+dias+' dias');await ev(`__vdv.abrirObra('ong')`);const c1=await J('.caixa');await bt('#oCorpo','Comprar por');ok((await O()).van&&await J('.caixa')===c1,'van paga só com doações');await conta('após a van');await foto('o2');
await fecha();ok(!!(await O()).chamado,'primeiro chamado é certo');await foto('o3');await bt('#fOng','Ir ao resgate');await est('resg');await etp('quem');await zz(300);await foto('r1');
await bt('#rsBot','Padaria');await bt('#rsBot','Bombeiros');await etp('escada');await foto('r2');await arr([170,350],[300,350],8,20);await P('mouseReleased',300,350);await zz(100);ok(await ev('__vdv.Z.e')==='escada'&&!await ev('__vdv.Z.fim'),'escada fora do lugar não vale');
await arr([300,350],[445,350],10,20);await P('mouseReleased',445,350);await etp('chegar');await zz(200);
await arr([90,330],[380,250],2,30);for(let i=0;i<14&&!(await ev('__vdv.Z.volta>0'));i++){await P('mouseMoved',i%2?120:380,300);await zz(40)}ok(await ev('__vdv.Z.volta>0'),'depressa, o gato se assusta');await foto('r3');await P('mouseReleased',100,300);await zz(2600);
await ir('');await cl('bAbrir');await est('resg');ok(await ev('__vdv.Z.e')==='chegar','reabre na mesma etapa');await zz(300);
const alvo2=async()=>{const B=await ev('__vdv.Z.B'),s=360/(B.x1-B.x0);return [560+s*(B.foc[0]-(B.x0+B.x1)/2)+20,376+s*(B.foc[1]-392)+34]};
const a=await alvo2();await arr([90,330],a,45,40);await foto('r4');await etp('caixa');await P('mouseReleased',...a);await zz(300);await foto('r5');
await arr([210,250],[620,340],50,40);await etp('nome');await P('mouseReleased',620,340);await zz(200);await foto('r6');const k0=(await O()).cofre,n=await ev(`document.querySelector('#rsBot button').textContent`);
await ev(`(()=>{const b=document.querySelector('#rsBot button');b.click();b.click()})()`);await est('fim');const o=await O();ok(o.animais.length===1&&o.animais[0].f.nome===n&&o.cofre===k0-15&&o.resgates===1,'entrou no abrigo uma vez só',n);await conta('após o resgate');await foto('o4');
await ir('');await cl('bAbrir');await est('fim');ok((await O()).animais.length===1,'reabrir não repete o resgate');
await cl('bAmanha');await est('sala');await ev(`__vdv.abrirObra('ong')`);await zz(900);await foto('o5');
await ev(`__vdv.jogo.fase='sala';__vdv.abrirSala()`);
// muitos dias: nunca prejuízo, nunca acumula, abrigo não lota
let max=0,cham=0,mx=0;for(let i=0;i<25;i++){await ev(`(()=>{const o=__vdv.jogo.ong;for(const a of [...o.animais]){for(const q of ['banho','exame'])if(!a[q]){a[q]=true;o.cofre-=5;o.total.cuidados+=5}if(__vdv.podeAdotar(a)){o.adota=a.f.sem;__vdv.abrirObra('adocao');const p=__vdv.familiasPara(a.f),i=p.casas.findIndex(c=>p.quer.every(k=>c.tem[k]));document.querySelectorAll('#oCorpo .card:not(.quer)')[i].querySelector('.hot').click()}}})()`);const k=await J('.caixa');await fecha();const q=await O();if(q.cofre<0)throw Error('cofre negativo');if(q.chamado){cham++;await bt('#fOng','Ir ao resgate');await est('resg');await ev(`(()=>{const r=__vdv.jogo.ong.resg;r.et=__vdv.ET_RESG[r.f.tipo].length-1})()`);await ir('');await cl('bAbrir');await est('resg');await ev(`document.querySelector('#rsBot button').click()`);await est('fim')}
 const w=await O();max=Math.max(max,w.cofre);mx=Math.max(mx,w.animais.length);if(w.cofre<0)throw Error('cofre negativo');await cl('bAmanha');await est('sala')}
ok(max<=200,'cofre não acumula lucro',max);ok(mx<=3&&cham>5,'abrigo sem lotar',`${cham} resgates, até ${mx} juntos`);await conta('após 25 dias');
await ev(`__vdv.jogo.ong.chamado=null`);
// celular
await tam(390,800,true);await ev(`__vdv.abrirObra('ong')`);ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'painel cabe no celular');
await ir('&pronta&ong',true);await tam(844,390,true);await cl('bAbrir');await est('sala');await fecha();await bt('#fOng','Ir ao resgate');await est('resg');await zz(800);await foto('r-deit');ok(await ev(`document.querySelector('#rsBot button').getBoundingClientRect().bottom<=innerHeight+2`),'resgate cabe deitado');
// Hoje não + jogo antigo sem ONG
await ir('&pronta&ong',true);await cl('bAbrir');await est('sala');await fecha();await bt('#fOng','Hoje não');ok(!(await O()).chamado&&await vis('bAmanha'),'dá para dizer hoje não');
