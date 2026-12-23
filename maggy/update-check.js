(()=> {
'use strict';
const native=()=>window.Capacitor?.Plugins?.MaggyUpdate;
const repo='didoun31770-ui/inventaire-patrimoine';
const api='https://api.github.com/repos/'+repo+'/releases/latest';
const parse=v=>/^\d+\.\d+(?:\.\d+)?$/.test(v)?v.split('.').map(Number):null;
function newer(a,b){const x=parse(a),y=parse(b);if(!x||!y)return false;for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false}
let busy=false;
async function check(manual=false){
 if(busy||!window.Capacitor?.isNativePlatform?.())return;
 busy=true;
 try{
  const current=(await native().installedVersion()).version;
  const res=await fetch(api,{cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(res.status===404){if(manual)alert('Aucune mise à jour publiée.');return}
  if(!res.ok)throw Error('HTTP '+res.status);
  const release=await res.json(),version=String(release.tag_name||'').replace(/^maggy-v/,'');
  if(release.draft||release.prerelease||!String(release.tag_name).startsWith('maggy-v')||!newer(version,current)){if(manual)alert('Aucune nouvelle version disponible.');return}
  const expected='https://github.com/'+repo+'/releases/download/maggy-v'+version+'/inventaire-maggy.apk';
  if(!release.assets?.some(a=>a.name==='inventaire-maggy.apk'&&a.browser_download_url===expected))throw Error('APK officiel introuvable');
  const d=document.createElement('dialog');
  d.innerHTML='<h2>Mise à jour disponible</h2><p></p><button type="button" class="primary" data-download>Télécharger la mise à jour</button><button type="button" data-later>Plus tard</button>';
  d.querySelector('p').textContent='Version '+version+' disponible. Android vous demandera de confirmer son installation.';
  d.querySelector('[data-download]').onclick=async()=>{try{await native().openDownload({version});d.close()}catch(e){alert('Téléchargement indisponible. Réessayez.')}};
  d.querySelector('[data-later]').onclick=()=>d.close();
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 }catch(e){if(manual)alert('Vérification indisponible. Réessayez avec une connexion Internet.')}
 finally{busy=false}
}
window.maggyCheckUpdate=check;
const settings=document.getElementById('themeDialog65');
const group=[...settings?.querySelectorAll('details')||[]].find(d=>d.querySelector('summary')?.textContent==='Assistance et informations');
if(group){const b=document.createElement('button');b.type='button';b.className='themeChoice65';b.textContent='Rechercher une mise à jour';b.onclick=()=>{settings.close();check(true)};group.append(b)}
})();
