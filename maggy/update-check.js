(()=> {
'use strict';
const native=()=>window.Capacitor?.Plugins?.MaggyUpdate;
const repo='didoun31770-ui/inventaire-patrimoine';
const api='https://api.github.com/repos/'+repo+'/releases/latest';
const parse=v=>/^\d+\.\d+(?:\.\d+)?$/.test(v)?v.split('.').map(Number):null;
function newer(a,b){const x=parse(a),y=parse(b);if(!x||!y)return false;for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0}return false}
let busy=false;
async function check(manual=false){
 if(busy||document.querySelector('dialog[data-maggy-update]')||!window.Capacitor?.isNativePlatform?.())return;
 busy=true;
 try{
  const current=(await native().installedVersion()).version;
  const res=await fetch(api,{cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(res.status===404){if(manual)alert('Aucune mise à jour publiée.');return}
  if(!res.ok)throw Error('HTTP '+res.status);
  const release=await res.json(),version=String(release.tag_name||'').replace(/^maggy-v/,'');
  if(release.draft||release.prerelease||!String(release.tag_name).startsWith('maggy-v')||!newer(version,current)){if(manual)alert('Aucune nouvelle version disponible.');return}
  const expected='https://github.com/'+repo+'/releases/download/maggy-v'+version+'/inventaire-maggy.apk';
  const asset=release.assets?.find(a=>a.name==='inventaire-maggy.apk'&&a.browser_download_url===expected);
  const sha256=String(asset?.digest||'').replace(/^sha256:/,'');
  if(!asset||! /^[a-fA-F0-9]{64}$/.test(sha256))throw Error('Empreinte officielle indisponible');
  const d=document.createElement('dialog');d.dataset.maggyUpdate='';
  d.innerHTML='<h2>Mise à jour disponible</h2><p></p><button type="button" class="primary" data-download>Télécharger la mise à jour</button><button type="button" data-later>Plus tard</button>';
  d.querySelector('p').textContent='Version '+version+' disponible. Android vous demandera de confirmer son installation.';
  const download=d.querySelector('[data-download]'),later=d.querySelector('[data-later]'),status=d.querySelector('p');
  download.onclick=async()=>{download.disabled=true;later.disabled=true;d.oncancel=e=>e.preventDefault();status.textContent='Téléchargement et vérification en cours…';
    const progress=document.createElement('progress');progress.setAttribute('aria-label','Téléchargement en cours');status.after(progress);
    try{const result=await native().installUpdate({version,sha256});if(result.permissionRequired){status.textContent='Autorisez cette source dans Android, revenez ici puis appuyez à nouveau sur Télécharger.'}else if(result.installerOpened){d.close()}else{throw Error('Installation indisponible')}}
    catch(e){status.textContent='La mise à jour n’a pas pu être vérifiée ou installée. Réessayez plus tard.'}
    finally{progress.remove();download.disabled=false;later.disabled=false;d.oncancel=null}
  };
  d.querySelector('[data-later]').onclick=()=>d.close();
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
 }catch(e){if(manual)alert('Vérification indisponible. Réessayez avec une connexion Internet.')}
 finally{busy=false}
}
window.maggyCheckUpdate=check;
const settings=document.getElementById('themeDialog65');
const group=[...settings?.querySelectorAll('details')||[]].find(d=>d.querySelector('summary')?.textContent==='Assistance et informations');
if(group){const b=document.createElement('button');b.type='button';b.className='themeChoice65';b.textContent='Rechercher une mise à jour';b.onclick=()=>{settings.close();check(true)};group.append(b)}
// Automatic check waits until the application is idle; offline failures are silent.
setTimeout(()=>{if(!document.querySelector('dialog[open]'))check(false)},8000);
})();
