const T={agua:'#vBanho [data-t=agua]',shampoo:'[data-t=shampoo]',escova:'[data-t=escova]',secador:'[data-t=secador]',pano:'[data-t=pano]',borrifo:'[data-t=borrifo]',areia:'[data-t=areia]'};
const poe=async(raca,cor)=>{await ir('&pronta&cursos',true);await cl('bAbrir');await est('sala');await ev(`(()=>{const j=__vdv.jogo;Object.assign(j.fila[0],{raca:'${raca}',cor:'${cor}',corte:null,exame:null,banho:'rotina',caso:null,sem:77});__vdv.abrirSala()})()`);await zz(500);await atender1()};
// O coelho fica na mesa, com o corpo todo à vista: esfrega até as patas. Os outros ficam na banheira.
const esfrega=async(t,y1=['Coelho','Calopsita','Periquito-australiano','Hamster','Chinchila'].includes(process.argv[3])?385:330)=>{await ev(`document.querySelector('${T[t]}').click()`);await varrer('cBanho',190,640,60,y1,26,24)};
const dd=()=>ev(`(()=>{const c=__vdv.cells,m=k=>+(c.reduce((a,x)=>a+x[k],0)/c.length).toFixed(3);return [m('d'),m('w'),m('s')]})()`);
const SEQ={Coelho:['marrom',['pano','escova'],'agua'],'Porquinho-da-índia':['três cores',['agua','shampoo','escova','agua','pano'],'secador'],Pato:['branco',['agua','escova'],'shampoo'],Cobra:['dourada',['agua','pano'],'escova'],Calopsita:['cinza',['borrifo'],'secador'],'Periquito-australiano':['verde',['borrifo'],'agua'],Hamster:['dourado',['areia','escova'],'agua'],Chinchila:['cinza',['areia'],'escova'],'Gato Sphynx':['rosado',['agua','shampoo','pano','agua','pano'],'escova']};
const so=decodeURI(process.argv[3]);
try{await tam(1280,810);const [cor,seq,errada]=SEQ[so],N=so.slice(0,4);
await poe(so,cor);await zz(400);await foto(N+'-rec');console.log('   '+await txt('rFala')+' | '+await txt('rTag')+' | '+await txt('pDica'));
await nome();await cl('bCombinar');await est('banho');await zz(500);const d0=await dd();await foto(N+'-ini');ok(d0[0]>.05,'chega sujo',d0.join());
if(so.startsWith('Porq')){const r=await ev(`(()=>{const c=__vdv.cells,g=c.map(x=>({...x})),n=c.length/10,poe=(s,w,d)=>{c.forEach((x,i)=>Object.assign(x,i<n?{d,d0:1,s,w}:{d:0,s:.8,w:1}));return __vdv.passo()[0]};
const r=[poe(0,1,.4),poe(0,0,.4),poe(.8,1,.4),poe(.8,1,.35)];c.forEach((x,i)=>Object.assign(x,g[i]));return r.join()})()`);
ok(r==='passo-shampoo,passo-porquinho-agua,passo-escova,passo-escova','sujeira sem espuma pede shampoo ou água, não escova; 3,5% ainda não é limpo',r)}
await ev(`document.querySelector('${T[errada]}').click()`);await varrer('cBanho',300,500,260,300,40,8);ok((await txt('toast')).length>5,'ferramenta errada explica',await txt('toast'));
const d1=await dd();ok(d1.join()===d0.join(),'ferramenta errada não age');ok(await ev('__vdv.estresse>0'),'e o estresse sobe');await foto(N+'-errado');await zz(2600);
const passos=[];let usos=0;const quer={'passo-coelho-pano':'pano','passo-coelho-escova':'escova','passo-porquinho-agua':'agua','passo-shampoo':'shampoo','passo-escova':'escova','passo-enxaguar':'agua','passo-pano-secar':'pano','passo-pato-agua':'agua','passo-pato-escova':'escova','passo-cobra-agua':'agua','passo-cobra-pano':'pano','passo-ave-borrifo':'borrifo','passo-hamster-areia':'areia','passo-hamster-escova':'escova','passo-chinchila-po':'areia','passo-shampoo-suave':'shampoo','passo-sphynx-pano':'pano'};
for(let k=0;k<24;k++){const p=(await ev('__vdv.passo()'))[0];if(passos.at(-1)!==p)passos.push(p);if(p==='passo-chinchila-espera'){await zz(700);continue}if(!quer[p])break;usos++;await esfrega(quer[p])}
console.log('   passadas: '+usos);
passos.push((await ev('__vdv.passo()'))[0]);console.log('   passos: '+passos.join(' > '));
ok(passos.at(-1)==='passo-pronto-limpeza','seguir a orientação chega ao fim',(await dd()).join());await zz(400);await foto(N+'-fim');
if(so==='Coelho'){await ir('');await cl('bAbrir');await est('banho');ok((await dd())[0]<.03,'reabre com a limpeza feita')}
const cx=await J('.caixa');await cl('bFim');await est('pag');await troco();const av=await J('.av');console.log('   '+av.nota+' | '+av.motivos.join(' ')+' | '+av.contas.map(x=>x.slice(0,2).join(' ')).join('; '));
ok(av.nota>=(so[0]==='P'?4:4.5),'nota boa',av.nota);ok(await J('.caixa')>cx,'recebeu');await foto(N+'-av');
if(so==='Coelho'||so==='Cobra'){await poe(so,cor);await nome();await cl('bCombinar');await est('banho');for(const [n,w,h] of [['cel',390,844],['deitado',844,390]]){await tam(w,h,true);await zz(500);await foto(N+'-'+n);ok(await ev(`(()=>{const r=document.getElementById('bFim').getBoundingClientRect();return r.bottom<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth})()`),n+': tudo cabe sem rolar')}}
