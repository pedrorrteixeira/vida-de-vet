const bt=async(raiz,t)=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('${raiz} button')].find(b=>b.textContent.includes('${t}'));if(!b||b.disabled)return false;b.click();return true})()`);if(!r)throw Error('sem botão '+t);await zz(100)};
const O=()=>J('.ong'),fecha=async()=>{await ev(`__vdv.jogo.fila=[];__vdv.jogo.chegadas=[];__vdv.jogo.min=960;__vdv.abrirSala()`);await cl('bFechar');await est('fim')};
const conta=async m=>{const o=await O(),t=o.total;ok(o.cofre>=0&&Math.abs(t.doacoes-t.racao-t.resgates-t.van-(t.cuidados||0)-o.cofre)<.01,'cofre fecha '+m,o.cofre)};
const P=async(type,x,y)=>{const r=await ev(`(()=>{const r=document.getElementById('cResg').getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`);await cmd('Input.dispatchMouseEvent',{type,x:r[0]+x*r[2],y:r[1]+y*r[3],button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1})};
const arr=async(a,b,n,ms)=>{await P('mousePressed',...a);for(let i=1;i<=n;i++){await P('mouseMoved',a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);await zz(ms)}};
const etp=async e=>{for(let i=0;i<60;i++){if(await ev('__vdv.Z.e')===e)return;await zz(100)}throw Error('esperava etapa '+e+', está em '+await ev('__vdv.Z.e'))};

const abre=async q=>{await ir('&pronta&ong&chamado='+q,true);await cl('bAbrir');await est('sala');await fecha();await foto(q+'0');await bt('#fOng','Ir ao resgate');await est('resg');await zz(300)};
const fim=async q=>{await etp('nome');await P('mouseReleased',400,300);await zz(300);await foto(q+'9');const n=await ev(`document.querySelector('#rsBot button').textContent`);await ev(`document.querySelector('#rsBot button').click()`);await est('fim');const o=await O();ok(o.animais[0]?.f.nome===n&&o.tipos[q]===1,'resgate completo: '+q,await ev(`document.getElementById('rsPasso').textContent`));await conta('depois de '+q)};
try{await tam(1280,900);
if(racas[0]==='buraco'){
 await abre('buraco');ok(await ev('__vdv.Z.e')==='luz','começa no escuro');await foto('b1');const ax=await ev('__vdv.Z.ax');
 await arr([400,200],[ax,385],14,25);await zz(400);await foto('b2');await etp('cesta');await P('mouseReleased',ax,385);await zz(200);
 const al=await ev(`(()=>{const B=__vdv.Z.B,s=150/(B.x1-B.x0);return Math.max(250,Math.min(560,${ax}+s*(B.foc[0]-(B.x0+B.x1)/2)-40))})()`);
 await arr([400,130],[al,380],42,40);await foto('b3');await etp('puxar');await P('mouseReleased',al,380);await zz(100);
 await P('mousePressed',400,300);await zz(2900);ok(/Balançou/.test(await txt('rsMsg')),'puxar sem parar balança');await foto('b4');const y1=await ev('__vdv.Z.y');await P('mouseReleased',400,300);await zz(1500);ok(await ev('__vdv.Z.y')===y1,'solta, a cesta não desce');
 for(let i=0;i<8&&!(await ev(`__vdv.Z.fim||__vdv.Z.e!=='puxar'`));i++){await P('mousePressed',400,300);await zz(900);await P('mouseReleased',400,300);await zz(700)}
 await fim('buraco');
}else if(racas[0]==='descuido'){
 await abre('descuido');await foto('d1');await P('mousePressed',460,300);await P('mouseReleased',460,300);ok(await ev('__vdv.Z.ok.length')===0,'tocar no cachorro não conta como sinal');
 for(const [x,y] of [[205,398],[110,92],[640,372]]){await P('mousePressed',x,y);await P('mouseReleased',x,y);await zz(200)}ok(await ev('__vdv.Z.ok.length')===3,'achou os três sinais');await foto('d2');await bt('#rsBot','E agora');await etp('adulto');
 await bt('#rsBot','Entrar no quintal');ok(/Não entre/.test(await txt('rsMsg')),'ensina a não entrar');ok(await ev('__vdv.Z.e')==='adulto','e não avança');await bt('#rsBot','Ir embora');await foto('d3');await bt('#rsBot','Chamar um adulto');await bt('#rsBot','Continuar');await etp('policia');await zz(1900);await foto('d4');
 await ir('&chamado=descuido');await cl('bAbrir');await est('resg');ok(await ev('__vdv.Z.e')==='policia','reabre na mesma etapa');await bt('#rsBot','Vamos ajudar');await etp('agua');await zz(200);
 await arr([110,170],[205,320],26,40);await zz(300);await foto('d5');await etp('carinho');await P('mouseReleased',205,320);await zz(200);
 await P('mousePressed',400,250);for(let i=0;i<110&&!(await ev(`__vdv.Z.fim||__vdv.Z.e!=='carinho'`));i++){await P('mouseMoved',400+90*Math.abs((i/12)%2-1),250);await zz(35)}await foto('d6');await fim('descuido');
}else{
 await ir('&pronta&ong',true);await cl('bAbrir');await est('sala');
 const l=await ev(`(()=>{const o=__vdv.jogo.ong,r=[];for(let i=0;i<200;i++){const t=__vdv.tipoChamado();r.push(t);o.tipos[t]=(o.tipos[t]||0)+1;o.ultimo=t}return r})()`);
 ok(l[0]==='arvore'&&l[1]==='buraco','primeiro árvore, depois buraco');ok(l[2]==='descuido','ligado de fábrica, descuido é o terceiro');ok(l.every((x,i)=>!i||x!==l[i-1]),'não repete o chamado');
 await ev(`__vdv.ONG.descuido=false`);ok(await ev(`__vdv.jogo.ong.tipos={},[1,2].map(()=>{const t=__vdv.tipoChamado();__vdv.jogo.ong.tipos[t]=1;return t}).join()`)==='arvore,buraco'&&await ev(`Array.from({length:60},()=>__vdv.tipoChamado()).every(x=>x!=='descuido')`),'desligado, não aparece');
 const v=await J();delete v.ong.tipos;v.ong.resgates=1;await cmd('Page.navigate',{url:'http://localhost:8000/README.md'});await zz(400);await ev(`localStorage.setItem('vdv-jogo4',${JSON.stringify(JSON.stringify(v))})`);await ir('');await cl('bAbrir');await est('sala');ok(await ev('__vdv.tipoChamado()')==='buraco','jogo da 8.1 continua e recebe o buraco');
 for(const [q,w,h] of [['buraco',844,390],['descuido',390,800]]){await tam(w,h,true);await abre(q);await zz(700);await foto('cel-'+q);ok(await ev('document.documentElement.scrollWidth<=innerWidth'),'cabe em '+w)}
}
