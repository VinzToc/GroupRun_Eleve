/* GroupRun Élève — un observateur suit son partenaire coureur, puis les rôles s'inversent.
   Enregistrement dans la base élève (EPSEleves) via eps-core + eleve-core, même feuille « grouprun » que la version prof. */
(function(){
const APP='grouprun',$=id=>document.getElementById(id),{esc,nf,fmt,durTxt,parseDur,lapTxt,mTxt,toast}=RP,K='grouprun_eleve';
const vide=()=>({nom:'',prenom:'',classe:'',vitesse:0,duree:0});
const PDEF=()=>({nom:'Binôme',piste:200,plot:20,tol:5,format:'unique',series:3,recup:120});
let S=RP.ls.get(K,null)||{P:PDEF(),C:[vide(),vide()],role:0,runs:[null,null],ids:['',''],date:'',heure:''},efface=false;
let X=null,annCode='';
const save=()=>{if(!efface)RP.ls.set(K,S)};
const Pc=()=>({nom:S.P.nom,piste:S.P.piste,plot:S.P.plot,tol:S.P.tol,series:S.P.format==='series'?Math.max(2,S.P.series|0):1,recup:S.P.recup,depart:'separe',arret:'individuel'});
const nomC=c=>((c.prenom||'')+' '+(c.nom||'').toUpperCase()).trim()||'?';
const COUL=['#2f9bff','#ff8a1f'];

/* ───────── binôme ───────── */
function drawBin(){document.querySelectorAll('[data-c]').forEach(card=>{const c=S.C[+card.dataset.c];
  card.querySelectorAll('[data-f]').forEach(i=>{const f=i.dataset.f;i.value=f==='duree'?durTxt(c.duree):f==='vitesse'?(c.vitesse||''):c[f]||''})});
 $('pPiste').value=S.P.piste;$('pPlot').value=S.P.plot;$('pTol').value=S.P.tol;$('pSeries').value=S.P.series;$('pRecup').value=durTxt(S.P.recup);
 $('segF').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.P.format));$('wSeries').hidden=S.P.format!=='series';calc()}
function calc(){const P=Pc();document.querySelectorAll('[data-c]').forEach(card=>{const c=S.C[+card.dataset.c],o=[];
  if(c.vitesse>0){const tt=RP.cibleTour(c,P),np=RP.plotsTour(P);o.push('Temps au tour : '+lapTxt(tt));if(np)o.push('un plot toutes les '+nf(tt/np/1000,1)+' s')}
  if(c.vitesse>0&&c.duree>0)o.push('distance à viser : '+mTxt(RP.cibleDist(c)));
  card.querySelector('[data-calc]').textContent=o.length?'🎯 '+o.join(' · '):'Sans objectif de vitesse : seuls la distance et la vitesse moyenne seront calculées.'});
 $('bGo').textContent=`🚦 C'est parti : ${S.C[0].prenom||'Coureur 1'} court, ${S.C[1].prenom||'Coureur 2'} observe`}
document.querySelectorAll('[data-c]').forEach(card=>card.addEventListener('change',e=>{const f=e.target.dataset.f;if(!f)return;const c=S.C[+card.dataset.c];
 c[f]=f==='duree'?parseDur(e.target.value):f==='vitesse'?Math.max(0,parseFloat(String(e.target.value).replace(',','.'))||0):e.target.value.trim();save();calc()}));
['pPiste','pPlot','pTol','pSeries','pRecup'].forEach(i=>$(i).addEventListener('change',()=>{S.P.piste=Math.max(10,+$('pPiste').value||200);S.P.plot=Math.max(0,+$('pPlot').value||0);
 S.P.tol=Math.max(0,+$('pTol').value||0);S.P.series=Math.max(2,+$('pSeries').value||3);S.P.recup=parseDur($('pRecup').value);save();calc()}));
$('segF').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.P.format=b.dataset.v;save();drawBin()};
$('bGo').onclick=()=>{if(!S.C[0].prenom||!S.C[1].prenom)return toast('Indique au moins le prénom des deux coureurs.',1);
 if(S.runs.some(r=>r&&r.st!=='idle')&&!confirm('Une course a déjà été chronométrée. Recommencer une nouvelle séance ?'))return;
 S.runs=[mk(0),null];S.role=0;S.ids=['',''];S.date=RP.today();S.heure=RP.heure();save();build();RP.aller('tRun')};
const mk=i=>{const c=S.C[i];return RP.runner({id:'c'+i,nom:c.nom,prenom:c.prenom,classe:c.classe,gnom:'Coureur '+(i+1),couleur:COUL[i],duree:c.duree,vitesse:c.vitesse})};

/* ───────── course ───────── */
const R=()=>S.runs[S.role];
function build(){const r=R();$('runVide').hidden=!!r;$('runOn').hidden=!r;if(!r)return;const P=Pc();
 $('rC').textContent=nomC(S.C[S.role]);$('rO').textContent=nomC(S.C[1-S.role]);
 X=RP.tile(r,P,{tap,long,moins:r=>{RP.moins(r,P);act()},plus:r=>{if(r.st==='idle')return toast('Touche d\'abord la tuile au départ.',1);RP.plus(r,P,RP.now());act()},plot:r=>{if(r.st==='idle')return toast('Touche d\'abord la tuile au départ.',1);RP.plot(r,P,RP.now());act()}},true);
 $('tileBox').innerHTML='';$('tileBox').appendChild(X.el);up()}
function act(){save();up()}
function tap(r){const t=RP.now();
 if(r.st==='idle'||r.st==='ready'){RP.start(r,t);RP.bip(990,3,.12);RP.eveil(true)}
 else if(r.st==='run')RP.pause(r,t);else if(r.st==='pause')RP.resume(r,t);
 else if(r.st==='recup')return toast('Récupération · appui long pour la passer');
 else return toast('Course terminée · appui long pour reprendre');act()}
function long(r){const t=RP.now(),P=Pc();
 if(r.st==='run'||r.st==='pause'){RP.endSerie(r,P,t);RP.bip(520,2);X.flash();if(r.st==='stop')fin()}
 else if(r.st==='stop'){if(!confirm('Reprendre la course ?'))return;RP.rouvrir(r)}
 else if(r.st==='recup')RP.nextSerie(r,t,false);else return;act()}
function up(t){t=t||RP.now();const r=R();if(!r||!X)return;const P=Pc(),s=RP.cur(r),e=RP.el(r,t);X.up(t);
 const tt=RP.cibleTour(r,P),T=RP.tours(s),last=T[T.length-1];
 $('kT').textContent=tt?lapTxt(tt):'—';
 $('kD').textContent=last?lapTxt(last)+(tt?(last<=tt?' 🟢':' 🔴'):''):'—';
 if(r.vitesse>0&&(r.st==='run'||r.st==='pause')){const ed=r.vitesse/3.6*e/1000,k=Math.floor(ed/P.piste),p=P.plot>0?Math.floor((ed-k*P.piste)/P.plot):0;$('kP').textContent=k+' tour'+(k>1?'s':'')+(P.plot>0?' + '+p+' plot'+(p>1?'s':''):'')}else $('kP').textContent='—';
 $('kC').textContent=RP.cibleDist(r)?mTxt(RP.cibleDist(r)):r.duree>0?durTxt(r.duree):'—';
 const d=RP.direct(r,P,t),a=$('ann');let txt=d.txt;
 if(r.st==='idle')txt='👆 Touche la tuile au départ';
 else if(r.st==='recup')txt='😮‍💨 Récupération : '+fmt(r.recEnd-t+999);
 else if(r.st==='ready')txt='🔔 Récup finie : touche la tuile au départ !';
 else if(r.st==='run'&&!s.fin){if(d.code==='ok')txt='👍 Bon rythme, continue !';else if(d.code==='plus')txt='🐢 Ralentis un peu · '+d.txt.replace('⏩ ','');else if(d.code==='moins')txt='🐇 Accélère ! · '+d.txt.replace('⏪ ','');
  else if(r.duree>0)txt='⏱ Reste '+fmt(r.duree*1000-e+999)}
 else if(r.st==='pause')txt='⏸ Pause · touche pour reprendre';
 a.className='annonce '+(r.st==='run'||r.st==='stop'||s.fin?d.code||'':'');a.textContent=txt;
 if(r.st==='run'&&d.code&&d.code!==annCode&&annCode)RP.bip(d.code==='ok'?1200:700,1,.08);annCode=r.st==='run'?d.code:'';
 const fini=r.st==='stop';$('apres').hidden=!fini;$('bQr2').hidden=!(fini&&S.runs.every(x=>x&&x.st==='stop'));$('bSwap').hidden=!(fini&&!(S.runs[0]&&S.runs[1]&&S.runs.every(x=>x.st==='stop')));
 $('bSwap').textContent=S.runs[1-S.role]?'🔄 Revenir à '+(S.C[1-S.role].prenom||'l\'autre coureur'):'🔄 Inverser les rôles : '+(S.C[1-S.role].prenom||'')+' court'}
$('bSwap').onclick=()=>{S.role=1-S.role;if(!S.runs[S.role])S.runs[S.role]=mk(S.role);save();build();scrollTo(0,0);toast('🔄 '+nomC(S.C[S.role])+' court, '+nomC(S.C[1-S.role])+' observe')};
$('bBil').onclick=()=>RP.aller('tBil');
async function fin(){RP.bip(880,4,.2);RP.eveil(false);toast('🏁 Course terminée !');await enregistrer(S.role)}
async function enregistrer(i){const r=S.runs[i],c=S.C[i];if(!r||!c.nom||!c.prenom)return false;
 try{const e=await EPS.putEleve({nom:c.nom,prenom:c.prenom,classe:c.classe});S.ids[i]=e.id;const P=Pc();
  for(let k=0;k<r.S.length;k++)if(r.S[k].fin)await EPS.addLigne(APP,e.id,RP.ligne(r,r.S[k],k,P,{date:S.date,heure:S.heure,extra:{Observateur:nomC(S.C[1-i]),Source:'Élève'}}));
  save();return true}catch(x){console.warn(x);return false}}
setInterval(()=>{const r=R();if(!r)return;const t=RP.now(),ev=RP.tick(r,Pc(),t,{auto:false});
 if(ev.length){X&&X.flash();if(ev.includes('fin'))fin();else if(ev.includes('serie'))RP.bip(660,2);else RP.bip(990,2);save()}
 up(t)},200);

/* ───────── bilan ───────── */
function drawBil(){const P=Pc(),rows=[];S.runs.forEach((r,i)=>r&&r.S.forEach((s,k)=>{if(s.fin)rows.push({r,s,k,i,b:RP.bilan(Object.assign({},r,{st:'stop'}),s,P)})}));
 $('bilVide').hidden=!!rows.length;$('bilOn').hidden=!rows.length;$('bExp').disabled=$('bQr').disabled=!rows.length;
 $('bilStats').innerHTML=S.runs.map((r,i)=>{if(!r)return'';const L=rows.filter(x=>x.i===i);if(!L.length)return'';const v=L.reduce((a,x)=>a+x.b.v,0)/L.length,d=L.reduce((a,x)=>a+x.b.d,0);
  return`<div style="--gc:${COUL[i]}"><b>${esc(nomC(S.C[i]))}</b><span>${mTxt(d)} au total · V moy ${nf(v)} km/h</span><span>${L.map(x=>`<span class="v ${x.b.code}" style="display:inline-block;margin:3px 3px 0 0">${esc(x.b.txt)}</span>`).join('')}</span></div>`}).join('');
 $('bilTb').innerHTML=rows.map(({r,s,k,i,b})=>`<tr><td><span class="dot" style="background:${COUL[i]}"></span> <b>${esc(nomC(S.C[i]))}</b></td><td>${P.series>1?(k+1)+'/'+P.series:'—'}</td><td class="n">${fmt(s.t)}</td><td class="n">${s.laps}${s.plots?' +'+s.plots+'p':''}</td>
  <td class="n">${mTxt(b.d)}</td><td class="n"><b>${nf(b.v)}</b></td><td class="n">${b.ecart!=null?(b.ecart>0?'+':'')+nf(b.ecart,0)+' %':'—'}</td><td><span class="v ${b.code}">${esc(b.txt)}</span></td></tr>`).join('');
 $('msgB').textContent=S.ids.some(Boolean)?'✅ Résultats enregistrés sur ce téléphone.':''}
$('bExp').onclick=async()=>{try{for(let i=0;i<2;i++)if(S.runs[i]&&S.runs[i].S.some(s=>s.fin))await enregistrer(i);const ids=S.ids.filter(Boolean);
  if(!ids.length)throw new Error('Indique le nom et le prénom des coureurs (onglet Binôme).');
  const nm=S.C.map(c=>(c.nom||'').replace(/[^\w-]+/g,'_')).filter(Boolean).join('_');
  EPS.downloadXLSX(await EPS.exportXLSX({ids,apps:[APP],sansEleves:true}),`GroupRun_Eleve_${nm}_${S.date||RP.today()}.xlsx`);toast('📤 Fichier prêt à donner au prof')}catch(e){toast('❌ '+(e.message||e),1)}};
/* QR code : toutes les séries terminées du binôme (un QR par coureur si c'est trop long) */
function paquets(){const P=Pc(),C=[];S.runs.forEach((r,i)=>{if(!r)return;const L=[];r.S.forEach((s,k)=>{if(s.fin)L.push([k,Math.round(s.t/100)/10,s.laps,s.plots])});
  const c=S.C[i];if(L.length&&c.nom&&c.prenom)C.push([c.nom,c.prenom,c.classe||'',nomC(S.C[1-i]),c.duree||0,c.vitesse||0,L])});
 if(!C.length)return[];const b={d:S.date||RP.today(),h:S.heure||RP.heure(),s:P.nom,p:P.piste,pl:P.plot,tol:P.tol,n:P.series},full=RP.qrEncode(Object.assign({},b,{c:C}));
 return full.length<=1100?[{t:full,n:C.map(c=>c[1]+' '+c[0].toUpperCase()).join(' & ')}]:C.map(c=>({t:RP.qrEncode(Object.assign({},b,{c:[c]})),n:c[1]+' '+c[0].toUpperCase()}))}
let QP=[],qi=0;
function montreQr(){const p=QP[qi];RP.drawQR($('qrCv'),p.t,900);$('qrNm').textContent=p.n;$('qrNav').hidden=QP.length<2;$('qrPg').textContent=(qi+1)+' / '+QP.length}
function ouvreQr(){QP=paquets();if(!QP.length)return toast('Aucune course terminée (avec nom et prénom) à transmettre.',1);qi=0;montreQr();$('dQr').hidden=false;RP.eveil(true)}
$('bQr').onclick=$('bQr2').onclick=ouvreQr;
$('qrX').onclick=()=>{$('dQr').hidden=true;RP.eveil(false)};$('dQr').onclick=e=>{if(e.target.id==='dQr')$('qrX').onclick()};
$('qrP').onclick=()=>{qi=(qi+QP.length-1)%QP.length;montreQr()};$('qrN').onclick=()=>{qi=(qi+1)%QP.length;montreQr()};
$('bNew').onclick=()=>{if(!confirm('Commencer une nouvelle séance ? (les résultats déjà enregistrés restent sur le téléphone)'))return;S.runs=[null,null];S.role=0;S.ids=['',''];save();build();drawBil();RP.aller('tBin')};

document.addEventListener('onglet',e=>{if(e.detail==='tBil')drawBil();if(e.detail==='tRun')up()});
async function moi(){try{ELEVE.bandeau($('moi'));const e=await ELEVE.courant();if(e&&!S.C[0].nom&&!S.C[0].prenom){Object.assign(S.C[0],{nom:e.nom,prenom:e.prenom,classe:e.classe||''});if(!S.C[1].classe)S.C[1].classe=e.classe||'';save();drawBin()}}catch(x){}}
document.addEventListener('eleve-change',moi);
RP.tabs();drawBin();build();moi();
window.addEventListener('beforeunload',save);
/* ───────── effacements ───────── */
$('bRaz').onclick=()=>{if(!confirm('Effacer le formulaire ? (noms, objectifs et réglages de la piste)'))return;S.C=[vide(),vide()];S.P=PDEF();save();drawBin();moi();scrollTo(0,0);toast('🧹 Formulaire effacé')};
$('bWipe').onclick=async()=>{if(!confirm('Effacer toutes les données de GroupRun Élève sur ce téléphone ? (binôme, réglages, courses)'))return;
 const aussi=confirm('Supprimer AUSSI les résultats déjà enregistrés sur ce téléphone ?\n\nOK = les supprimer aussi\nAnnuler = les garder');
 efface=true;RP.eveil(false);try{localStorage.removeItem(K)}catch(e){}
 if(aussi){try{await EPS.delExtTous([APP])}catch(e){}}
 toast('🗑 Données effacées');setTimeout(()=>location.reload(),1200)};
})();
