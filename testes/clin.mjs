let q;const pega=async()=>{await ev(`document.getElementById('cClin').scrollIntoView({block:'center',behavior:'instant'})`);await zz(60);q=await ev(`(()=>{const r=document.getElementById('cClin').getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`)};
const M=(type,x,y)=>cmd('Input.dispatchMouseEvent',{type,x:q[0]+x*q[2],y:q[1]+y*q[3],button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
const et=()=>ev('__vdv.K.e'),espEt=async e=>{for(let i=0;i<90;i++){if(await et()===e)return;await zz(80)}throw Error('esperava etapa '+e+', está em '+await et())};
const bt=async t=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('#clBot button')].find(b=>!b.disabled&&b.textContent==='${t}');if(!b)return false;b.click();return true})()`);if(!r)throw Error('sem '+t+': '+await txt('clBot'))};
const [,,,modo,raca,cor,caso]=process.argv;
const poe=async()=>{await ir('&pronta&cursos',true);await cl('bAbrir');await est('sala');await ev(`(()=>{const j=__vdv.jogo;Object.assign(j.fila[0],{raca:'${raca}',cor:'${cor}',corte:null,exame:'${modo}',caso:'${caso}',n:${caso==='filhotes'?3:1},obj:'${caso==='engoliu'?'meia':''}'||null,macho:false,nome:'Mel',sem:5});__vdv.abrirSala()})()`);await zz(400);await atender1()};
const N=modo+'-'+raca.slice(0,4)+'-';
try{await tam(1280,860);await poe();await zz(400);await foto(N+'rec');console.log('   '+await txt('rFala')+' | '+await txt('pDica'));await nome();await cl('bCombinar');await est('clin');await zz(300);await pega();
const b=()=>ev(`(()=>{const K=__vdv.K,V=K.v,B=K.b;return {x:V.ox+B.x*V.sc,y:V.oy+B.y*V.sc,rx:B.rx*V.sc,ry:B.ry*V.sc,it:K.itens.map(i=>[V.ox+i.x*V.sc,V.oy+i.y*V.sc])}})()`);
if(modo==='ultra'){
 const B=await b();await foto(N+'gel');for(let r=0;r<4&&await et()==='gel';r++)for(let y=B.y-B.ry;y<=B.y+B.ry+1;y+=16){await M('mousePressed',B.x-B.rx,y);for(let x=B.x-B.rx;x<=B.x+B.rx;x+=9){await M('mouseMoved',x,y);await zz(14)}await M('mouseReleased',B.x,y)}
 await espEt('procurar');ok(true,'gel espalhado');await zz(100);await ir('');await cl('bAbrir');await est('clin');ok(await et()==='procurar','reabre na mesma etapa');await pega();
 for(const [i,p] of (await b()).it.entries()){await M('mousePressed',p[0]+8,p[1]);for(let k=0;k<7;k++){await M('mouseMoved',p[0]+4-k,p[1]);await zz(110)}if(!i)await foto(N+'procurar');await M('mouseReleased',p[0],p[1])}
 await espEt('contar');await zz(200);await foto(N+'contar');await bt(caso==='filhotes'?'2':'Chave');ok(/com calma/.test(await txt('clMsg')),'resposta errada orienta');await bt(caso==='filhotes'?'3':'Meia');
}else{
 await foto(N+'preparar');await bt('Pôr as luvas');ok(/mãos/.test(await txt('clMsg')),'ordem do preparo');await bt('Lavar as mãos');await bt('Pôr a máscara');await foto(N+'preparar2');await bt('Pôr as luvas');
 await espEt('dormir');await M('mousePressed',400,250);await zz(2250);await M('mouseReleased',400,250);await foto(N+'dormir');await espEt('cortar');
 const L=await ev('__vdv.LINHA');await M('mousePressed',...L[0]);for(const p of L.slice(0,5)){await M('mouseMoved',...p);await zz(50)}await M('mouseMoved',400,400);await zz(700);ok(/Devagar/.test(await txt('clMsg')),'sair da linha avisa');await foto(N+'cortar');
 for(const p of L){await M('mouseMoved',...p);await zz(50)}await M('mouseReleased',...L[12]);await espEt('tirar');await zz(100);await foto(N+'tirar');
 await M('mousePressed',400,232);for(let k=0;k<=10;k++){await M('mouseMoved',400+k*20,232+k*3);await zz(20)}await M('mouseReleased',600,262);await zz(150);ok(await et()==='tirar','soltar fora da bandeja: volta');
 await M('mousePressed',400,232);for(let k=0;k<=10;k++){await M('mouseMoved',400+k*29.5,232+k*16);await zz(20)}await M('mouseReleased',695,392);await zz(200);await foto(N+'bandeja');await espEt('fechar');await zz(100);
 const P=await ev('__vdv.K.p.map(p=>[p.x,p.y])');await M('mousePressed',...P[0]);for(const p of P.slice(0,3)){await M('mouseMoved',...p);await zz(60)}await foto(N+'fechar');for(const p of P){await M('mouseMoved',...p);await zz(60)}await M('mouseReleased',...P[4]);
 await espEt('coracao');await zz(200);for(let k=0;k<60&&await et()==='coracao';k++){if(await ev('__vdv.K.t%1.1<.35')){await M('mousePressed',400,220);await M('mouseReleased',400,220);if(k<9)await foto(N+'coracao')}await zz(170)}
 await espEt('recuperar');await foto(N+'recuperar');await bt('Pôr a manta');await bt('Dar água fresca');await bt('Fazer carinho');await zz(1300);await foto(N+'acordou');
}
await est('pag');await troco();const av=await J('.av');console.log('   '+av.nota+' | '+av.motivos.join(' ')+' | '+av.contas.map(x=>x.slice(0,2).join(' ')).join('; '));
ok(av.nota===4.5,'um erro tira meia estrela',av.nota);ok(await J('.fila.length')>=0&&await J('.atual')===null,'atendimento encerrado');
await cl('bProx');await est('sala');await ev(`(()=>{const j=__vdv.jogo;j.fila=[];j.chegadas=[];__vdv.abrirSala()})()`);await cl('bFechar');await est('fim');ok(/Material e exames/.test(await txt('fContas')),'material no caixa do dia');
await poe();await nome();await cl('bCombinar');await est('clin');for(const [n,w,h] of [['cel',390,844],['deitado',844,390]]){await tam(w,h,true);await zz(400);await foto(N+n);ok(await ev('document.documentElement.scrollWidth<=innerWidth'),n+': sem rolagem lateral')}
