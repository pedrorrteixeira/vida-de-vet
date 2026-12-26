// Parto, dentes, curativo, pontos e engasgo, do começo ao fim. Uso: medicina <exame> <raca> <cor>
let q;const pega=async()=>{q=await ev(`(()=>{const r=document.getElementById('cClin').getBoundingClientRect();return [r.x,r.y,r.width/800,r.height/480]})()`)};
const M=(type,x,y)=>cmd('Input.dispatchMouseEvent',{type,x:q[0]+x*q[2],y:q[1]+y*q[3],button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
const et=()=>ev('__vdv.K.e'),espEt=async(e,n=90)=>{for(let i=0;i<n;i++){if(await et()===e)return;await zz(80)}throw Error('esperava etapa '+e+', está em '+await et())};
const bot=async t=>{const r=await ev(`(()=>{const b=[...document.querySelectorAll('#clBot button')].find(b=>!b.disabled&&b.textContent==='${t}');if(!b)return false;b.click();return true})()`);if(!r)throw Error('sem '+t+': '+await txt('clBot'))};
const risca=async(l,ms=22)=>{await M('mousePressed',...l[0]);for(const p of l){await M('mouseMoved',...p);await zz(ms)}await M('mouseReleased',...l.at(-1))};
const leva=async(a,b)=>{await M('mousePressed',...a);for(let k=1;k<=6;k++){await M('mouseMoved',a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6);await zz(22)}await M('mouseReleased',...b);await zz(60)};
const segura=async(x,y,ate,max=60)=>{await M('mousePressed',x,y);for(let k=0;k<max&&!await ev(ate);k++){await M('mouseMoved',x+k%2,y);await zz(60)}await M('mouseReleased',x,y)};
const modo=process.argv[3],raca=decodeURI(process.argv[4]),cor=decodeURI(process.argv[5]),N=modo+'-'+raca.slice(-4)+'-',FIXO={parto:'cesarea',dentes:'limpeza',curativo:'pata',pontos:'briga',socorro:'engasgo'};
const poe=async()=>{await ir('&pronta&cursos&consulta',true);await cl('bAbrir');await est('sala');await ev(`(()=>{const j=__vdv.jogo;Object.assign(j.fila[0],{raca:'${raca}',cor:'${cor}',corte:null,banho:null,exame:'${modo}',caso:'${FIXO[modo]}',n:${modo==='parto'?3:1},obj:'${modo==='socorro'?'chave':''}'||null,macho:false,nome:'Mel',sem:5});__vdv.abrirSala()})()`);await zz(300);await atender1()};
const varre=async(id,x0,x1,y0,y1,py=40)=>{for(let r=0;r<4&&await et()===id;r++)for(let y=y0;y<=y1&&await et()===id;y+=py){const l=[];for(let x=x0;x<=x1;x+=22)l.push([x,y]);await risca(l,14)}};
const F={
 preparar:async()=>{for(const t of ['Lavar as mãos','Pôr a máscara','Pôr as luvas'])await bot(t)},
 dormir:async()=>{await segura(400,250,'__vdv.K.v>.74');await foto(N+'dormir')},
 cortar:async()=>risca(await ev('__vdv.LINHA'),40),
 nascer:async()=>{for(let i=0;i<3;i++){for(let k=0;k<40&&!await ev('__vdv.K.sai>=1');k++)await zz(50);if(i===1)await foto(N+'nascer');if(!i){await leva([400,236],[300,420]);ok(await ev('__vdv.K.n')===0,'soltar fora da toalha: volta')}await leva([400,236],[640,390]);ok(await ev('__vdv.K.n')===i+1,'filhote na toalha',i+1)}},
 secar:async()=>{await risca([[470,262],[480,262],[490,262],[480,262],[470,262]],40);ok(/carinha/.test(await txt('clMsg')),'começa pela carinha');
  const seco=i=>ev(`__vdv.K.e!=='secar'||__vdv.K.i>${i}||__vdv.K.ok>0`); // o jogo passa sozinho para o próximo
  for(let i=0;i<3;i++){for(let r=0;r<9&&!await seco(i);r++){for(const y of [190,240,290,335]){const l=[];for(let x=200;x<=(r?600:320);x+=20)l.push([x,y]);await risca(l,14)}if(!i&&!r)await foto(N+'secar')}ok(await seco(i),'filhote '+(i+1)+' seco');if(!i)await foto(N+'seco');for(let k=0;k<200&&await ev(`__vdv.K.e==='secar'&&__vdv.K.i===${i}`);k++)await zz(70)}},
 aquecer:async()=>{await segura(400,250,'__vdv.K.v>.62');await foto(N+'aquecer')},
 fechar:async()=>risca(await ev('__vdv.K.p.map(p=>[p.x,p.y])'),60),
 coracao:async()=>{for(let k=0;k<60&&await tela()==='clin'&&await et()==='coracao';k++){if(await ev('__vdv.K.t%1.1<.35')){await M('mousePressed',400,220);await M('mouseReleased',400,220)}await zz(170)}},
 mamar:async()=>{await foto(N+'mamar');const m=await ev('__vdv.K.meio');for(const p of await ev('__vdv.K.fil.map(p=>[p.x,p.y])'))await leva(p,[m[0],m[1]-20]);await zz(300);ok(await ev('__vdv.K.fil.every(p=>p.ok)'),'todos mamando');await foto(N+'familia')},
 recuperar:async()=>{for(const t of ['Pôr a manta','Dar água fresca','Fazer carinho'])await bot(t);await zz(1200);await foto(N+'acordou')},
 tartaro:async()=>{await foto(N+'tartaro');for(const p of await ev('__vdv.K.tt.map(p=>[p.x,p.y])'))await segura(...p,`__vdv.K.e!=='tartaro'||__vdv.K.tt.find(p=>p.x===${p[0]}&&p.y===${p[1]}).s>=1`)},
 polir:async()=>{await varre('polir',150,650,180,350,28);await foto(N+'polir')},
 apertar:async()=>{await segura(400,215,'__vdv.K.v>.3');await zz(150);ok(/espie/.test(await txt('clMsg')),'soltar antes: não espie');await segura(400,215,'__vdv.K.v>=1',90);await foto(N+'apertar')},
 lavar:async()=>{await foto(N+'lavar');await varre('lavar',310,490,160,270,24)},
 gaze:async()=>leva([150,350],[400,215]),
 faixa:async()=>{for(const y of [152,184,216,248,280])await risca([[330,y],[400,y],[468,y]],60);await zz(150);await foto(N+'faixa')},
 calma:async()=>{await foto(N+'calma');await bot('Sacudir o pet');ok(/machuca/.test(await txt('clMsg')),'sacudir: explica');await bot('Falar baixinho e segurar com carinho')},
 olhar:async()=>{const a=await ev('__vdv.K.alvo');await M('mouseMoved',a[0]-60,a[1]);await zz(100);await foto(N+'olhar');await segura(...a,`__vdv.K.fim||__vdv.K.e!=='olhar'`)},
 pinca:async()=>{await foto(N+'pinca');const a=await ev('__vdv.K.alvo');await leva(a,[695,394]);await zz(100);ok(/respira/.test(await txt('clMsg')),'saiu')}};
const ET={parto:'preparar dormir cortar nascer secar aquecer fechar coracao mamar',dentes:'preparar dormir tartaro polir coracao recuperar',curativo:'apertar lavar gaze faixa',pontos:'preparar dormir lavar fechar coracao recuperar',socorro:'calma olhar pinca coracao'}[modo].split(' ');
try{await tam(1280,860);await poe();await foto(N+'rec');console.log('   '+await txt('rFala')+' | '+await txt('pDica'));await nome();await cl('bCombinar');await est('clin');await zz(250);await pega();
if(modo==='parto')ok(await ev('__vdv.cli.filhotes?.length===3'),'três recém-nascidos com imagem');
for(const [i,e] of ET.entries()){await espEt(e);await zz(120);await F[e]();if(i===1){await espEt(ET[2]);await ir('');await cl('bAbrir');await est('clin');ok(await et()===ET[2],'reabre na mesma etapa');ok(await ev(`!!__vdv.cli.spr`)&&(modo!=='parto'||await ev(`__vdv.cli.filhotes?.length`)===3),'reabre com as imagens');await zz(300);await pega()}}
for(let i=0;i<90&&await tela()!=='pag';i++)await zz(80);await est('pag');await troco();const av=await J('.av');console.log('   '+av.nota+' | '+av.motivos.join(' ')+' | '+av.contas.map(x=>x.slice(0,2).join(' ')).join('; ')+' | '+av.depois);ok(av.nota===(modo==='socorro'?4.5:5),'nota',av.nota);await foto(N+'av');
if(modo!=='curativo'&&modo!=='socorro')ok(await J('.clinica.kits')===19,'gasta um material de cirurgia');
await poe();await nome();await cl('bCombinar');await est('clin');for(const [n,w,h] of [['cel',390,844],['deitado',844,390]]){await tam(w,h,true);await zz(350);ok(await ev('document.documentElement.scrollWidth<=innerWidth'),n+': sem rolagem lateral');await foto(N+n)}
