// Não é teste: reescreve em tools/gerar_vozes.py as falas das consultas, copiando os textos do jogo.
// Rode na raiz do repositório: node testes/atualizar-falas.mjs
import fs from 'node:fs';const s=fs.readFileSync('prototipos/jogo/index.html','utf8');
const a=s.indexOf('const PARTES={'),b=s.indexOf('const MOVIMENTO=');const {PARTES,LABS,DIAG,CONSULTAS}=new Function(s.slice(a,b)+';return {PARTES,LABS,DIAG,CONSULTAS}')();
const pas=new Function('return '+s.match(/const PASSOS_CONS=(\{.*\});/)[1])();
const N={},T={};for(const k in pas)N['cons-passo-'+k]=pas[k];
for(const m of s.slice(s.indexOf('// ================= consulta =====')).matchAll(/N\('(cons-[a-z-]+)','([^']+)'\)/g))N[m[1]]=m[2];
N['cons-casa']=s.match(/AVISO_CASA=\['cons-casa','([^']+)'/)[1];
for(const [k,x] of [...Object.entries(PARTES),...Object.entries(LABS)]){if(x[1])N['cons-normal-'+k]=x[1];N['cons-dica-'+k]=x[2]}
for(const k in DIAG)N['diag-'+k]=DIAG[k].join('. ');
for(const [k,X] of Object.entries(CONSULTAS)){T['caso-consulta-'+k]=X.queixa;if(X.aviso)N[`cons-${k}-aviso`]=X.aviso;for(const [q,v] of Object.entries(X.achou))(q==='conversa'?T:N)[`cons-${k}-${q}`]=v;
 for(const d in X.nao)N[`cons-${k}-nao-${d}`]=X.nao[d];X.cuida.forEach((t,i)=>N[`cons-${k}-cuida-${i+1}`]=t);X.evita.forEach((t,i)=>{N[`cons-${k}-cuida-${i+3}`]=t[0];N[`cons-${k}-evita-${i+1}`]=t[1]})}
const d=(n,o)=>n+' = {\n'+Object.entries(o).map(([k,v])=>`    ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`).join('')+'}\n';
const bloco='# Consultas: os mesmos textos de PARTES, LABS, DIAG e CONSULTAS, no jogo.\n'+d('CONSULTAS',N)+'# Ditas por quem traz o pet.\n'+d('CONSULTAS_TUTOR',T);
const p='tools/gerar_vozes.py';let v=fs.readFileSync(p,'utf8');
const i=v.indexOf('# Consultas: os mesmos'),j=v.indexOf('# Cursos: por curso');v=(i<0?v.slice(0,j):v.slice(0,i))+bloco+v.slice(j);
if(!v.includes('CONSULTAS_TUTOR.items'))v=v.replace('    for k, aula in CURSOS.items():\n','    falas += [{"id": f"narrador-{k}", "papel": "narrador", "texto": v} for k, v in CONSULTAS.items()]\n    for k, aula in CURSOS.items():\n').replace('        f("aviso-gato"','        for k, v in CONSULTAS_TUTOR.items():\n            f(k, v)\n        f("aviso-gato"').replace('    "exame": "O resultado do exame demorou a sair.",','    "exame": "O resultado do exame demorou a sair.",\n    "consulta": "Demorou um pouco para descobrir o problema.",');
fs.writeFileSync(p,v);console.log(Object.keys(N).length,'narrador',Object.keys(T).length,'tutor');
