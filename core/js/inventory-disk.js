/* Native storage: media files are content-addressed; two alternating metadata snapshots. */
window.InventoryDisk=(()=>{
function assertProfile(snapshot){const expected=window.InventoryProfile?.id;if(!expected)return;if(snapshot.profileId===expected)return;if(!snapshot.profileId&&expected==='maggy')return;throw Error('Sauvegarde incompatible avec ce profil : '+(snapshot.profileId||'profil non identifié'));}
const native=()=>window.Capacitor?.isNativePlatform?.()===true;
const api=()=>window.Capacitor.Plugins.InventoryStorage;
const encode=bytes=>{let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s)};
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
let trustedRefs=new Set();
function collectRefs(v,out=new Set()){if(isMediaRef(v)){out.add(JSON.stringify(validateMediaRef(v)));return out}if(v&&typeof v==='object')for(const x of Object.values(v))collectRefs(x,out);return out}
let generation=0,queue=Promise.resolve(),known=new Set(),memo=new Map(),pending=new Map();
const slots=['inventaire-a.json','inventaire-b.json'];
let mediaEpoch=0;const lazyReads=new Map();const lazyCache=new Map();const lazyLimit=16;
function resetLazy(){mediaEpoch++;lazyReads.clear();lazyCache.clear()}
async function resolveMedia(v){if(!isMediaRef(v))return v;const ref=validateMediaRef(v),key=JSON.stringify(ref),epoch=mediaEpoch;if(lazyCache.has(key)){const value=lazyCache.get(key);lazyCache.delete(key);lazyCache.set(key,value);return value}if(lazyReads.has(key))return lazyReads.get(key);const task=(async()=>{const r=await read(ref.folder,ref.name);if(epoch!==mediaEpoch)throw Error('Dossier inventaire modifié');if(!r.exists||await hash(decode(r.bytes))!==ref.digest)throw Error('Média manquant ou altéré : '+ref.name);if(epoch!==mediaEpoch)throw Error('Dossier inventaire modifié');const value='data:'+ref.mime+';base64,'+r.bytes;lazyCache.set(key,value);while(lazyCache.size>lazyLimit)lazyCache.delete(lazyCache.keys().next().value);return value})();lazyReads.set(key,task);try{return await task}finally{if(lazyReads.get(key)===task)lazyReads.delete(key)}}
const read=(folder,name)=>api().read({folder,name});
const write=(folder,name,mime,bytes)=>api().write({folder,name,mime,bytes:encode(bytes)});
const isMediaRef=v=>v!==null&&typeof v==='object'&&v.$inventoryMedia===1;
function validateMediaRef(v){
 if(!isMediaRef(v)||!['Plans','Enregistrements','Factures','Miniatures','Photographies'].includes(v.folder)||typeof v.digest!=='string'||!/^[a-f0-9]{64}$/.test(v.digest)||typeof v.name!=='string'||!v.name.startsWith(v.digest+'.')||!/^[a-f0-9]{64}\.[a-z0-9]+$/.test(v.name)||typeof v.mime!=='string'||!v.mime)throw Error('Référence média invalide');
 return {$inventoryMedia:1,folder:v.folder,name:v.name,mime:v.mime,digest:v.digest};
}
async function pack(v,path=[]){
 if(isMediaRef(v)){const ref=validateMediaRef(v);if(!trustedRefs.has(JSON.stringify(ref))&&!known.has(ref.folder+'/'+ref.name))await unpack(ref);return ref;}
 if(typeof v==='string'&&v.startsWith('data:')&&v.includes(';base64,')){
  const folder=path[0]==='plans'?'Plans':path.includes('voices62')?'Enregistrements':path.includes('invoice')?'Factures':path.includes('thumb')||path.includes('view')?'Miniatures':'Photographies';
  const cacheKey=folder+'\n'+v;
  if(memo.has(cacheKey))return memo.get(cacheKey);
  if(pending.has(cacheKey))return pending.get(cacheKey);
  const task=(async()=>{
  const split=v.indexOf(','),mime=v.slice(5,split).split(';')[0],bytes=decode(v.slice(split+1)),digest=await hash(bytes);
  const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','application/pdf':'pdf','audio/webm':'webm','audio/mp4':'m4a','audio/mpeg':'mp3','audio/wav':'wav'})[mime]||'bin';
  const name=digest+'.'+ext,key=folder+'/'+name;
  if(!known.has(key)){await write(folder,name,mime,bytes);const check=await read(folder,name);if(!check.exists||await hash(decode(check.bytes))!==digest)throw Error('Vérification du média impossible');known.add(key)}
  const ref={$inventoryMedia:1,folder,name,mime,digest};memo.set(cacheKey,ref);return ref;
  })();pending.set(cacheKey,task);try{return await task}finally{pending.delete(cacheKey)}
 }
 if(Array.isArray(v))return Promise.all(v.map((x,i)=>pack(x,[...path,String(i)])));
 if(v&&typeof v==='object'){const out={};for(const [k,x] of Object.entries(v))out[k]=await pack(x,[...path,k]);return out}
 return v;
}
async function unpack(v,onMedia=()=>{},reads=new Map()){
 if(isMediaRef(v)){v=validateMediaRef(v);const key=v.folder+'/'+v.name; if(!reads.has(key))reads.set(key,(async()=>{const r=await read(v.folder,v.name);if(!r.exists||await hash(decode(r.bytes))!==v.digest)throw Error('Média manquant ou altéré : '+v.name);return r})());const r=await reads.get(key);known.add(v.folder+'/'+v.name);const value='data:'+v.mime+';base64,'+r.bytes;memo.set(v.folder+'\n'+value,v);onMedia();return value}
 if(Array.isArray(v))return Promise.all(v.map(x=>unpack(x,onMedia,reads)));
 if(v&&typeof v==='object'){const out={};for(const [k,x] of Object.entries(v))out[k]=await unpack(x,onMedia,reads);return out}return v;
}
function validateTree(v){
 if(isMediaRef(v))return validateMediaRef(v);
 if(Array.isArray(v))return v.map(validateTree);
 if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,validateTree(x)]));
 return v;
}
async function load(progress=()=>{},options={}){const started=performance.now();let metadataMs=0;progress(5,'Lecture des sauvegardes…');
 resetLazy();trustedRefs.clear();known.clear();memo.clear();pending.clear();generation=0;let candidates=[],present=false;
 for(const name of slots){const r=await read('Donnees',name);if(!r.exists)continue;present=true;try{const x=JSON.parse(new TextDecoder().decode(decode(r.bytes)));if(x.format===1&&Number.isSafeInteger(x.generation)&&x.generation>0&&(x.state?.version===1||x.state?.version===undefined)&&Array.isArray(x.state.rooms)&&Array.isArray(x.state.items)&&x.state.plans)candidates.push(x)}catch(e){}}
 metadataMs=performance.now()-started;candidates.sort((a,b)=>b.generation-a.generation);
 for(const x of candidates){try{assertProfile(x.state);let total=0,done=0;function count(v){if(v&&v.$inventoryMedia===1){total++;return}if(v&&typeof v==='object')Object.values(v).forEach(count)}count(x.state);progress(15,'Vérification des médias…');const result=options.metadataOnly===true?validateTree(x.state):await unpack(x.state,()=>progress(15+80*(++done)/Math.max(1,total),'Vérification des médias…'));result.version=1;trustedRefs=collectRefs(x.state);generation=x.generation;const totalMs=performance.now()-started;const report={metadataMs:Math.round(metadataMs),mediaMs:Math.round(totalMs-metadataMs),totalMs:Math.round(totalMs),mediaCount:total};window.InventoryDiskLastLoad=report;console.info('Inventory startup timings',report);return result}catch(e){known.clear();memo.clear();pending.clear()}}
 if(present)throw Error('Inventaire existant illisible : aucune donnée ne sera écrasée');
 return null;
}
function save(state){if(restoreBusy)return Promise.reject(Error('Restauration en cours'));const snapshot=structuredClone(state);snapshot.version=1;const task=queue.catch(()=>{}).then(async()=>{const packed=await pack(snapshot);const next=generation+1,name=slots[next%2],bytes=new TextEncoder().encode(JSON.stringify({format:1,generation:next,state:packed}));await write('Donnees',name,'application/json',bytes);const r=await read('Donnees',name);if(!r.exists||await hash(decode(r.bytes))!==await hash(bytes))throw Error('Vérification des métadonnées impossible');generation=next;trustedRefs=collectRefs(packed);const live=new Set();function visit(v){if(v&&v.$inventoryMedia===1){live.add(v.folder+'/'+v.name);return}if(v&&typeof v==='object')Object.values(v).forEach(visit)}visit(packed);for(const [k,v] of memo)if(!live.has(v.folder+'/'+v.name))memo.delete(k)});queue=task;return task}
async function recover(){if(generation<2)return null;const r=await read('Donnees',slots[(generation-1)%2]);if(!r.exists)return null;const x=JSON.parse(new TextDecoder().decode(decode(r.bytes)));if(x.format!==1||x.generation!==generation-1)throw Error('Copie précédente invalide');return unpack(x.state)}async function archiveSnapshot(snapshot){
 const stable=structuredClone(snapshot);stable.version=1;
 const task=queue.catch(()=>{}).then(async()=>{
  const packed=await pack(stable),refs=new Map();
  function visit(v){if(isMediaRef(v)){const ref=validateMediaRef(v);refs.set(ref.folder+'/'+ref.name,ref);return}if(v&&typeof v==='object')for(const x of Object.values(v))visit(x)}
  visit(packed);
  return {state:packed,media:[...refs.values()]};
 });
 queue=task.then(()=>{},()=>{});
 return task;
}
async function validateArchiveSnapshot(snapshot){
 const clean=validateTree(snapshot);
 if(!clean||clean.version!==1||!Array.isArray(clean.rooms)||!Array.isArray(clean.items)||!clean.plans||typeof clean.plans!=='object'||Array.isArray(clean.plans))throw Error('Métadonnées invalides');
 for(const list of [clean.rooms,clean.items]){
  const ids=new Set();
  for(const item of list){if(!item||typeof item.id!=='string'||!item.id||typeof item.name!=='string'||ids.has(item.id))throw Error('Fiche invalide ou dupliquée');ids.add(item.id)}
 }
 const rooms=new Set(clean.rooms.map(r=>r.id));
 for(const item of clean.items)if(item.room&&!rooms.has(item.room))throw Error('Pièce introuvable : '+item.room);
 const refs=collectRefs(clean);
 for(const value of refs){
  const ref=JSON.parse(value);
  const result=await api().verifyStoredMedia({folder:ref.folder,name:ref.name,digest:ref.digest});
  if(!result.verified)throw Error('Média non vérifié : '+ref.name);
 }
 return clean;
}
let restoreBusy=false;
async function restoreArchive(name,confirmRestore,progress=()=>{}){
 if(restoreBusy)throw Error('Restauration déjà en cours');
 restoreBusy=true;
 try{
  await queue;
  progress('Vérification de l’archive…');
  const verified=await api().verifyMediaArchive({name});
  if(!verified.verified||typeof verified.metadata!=='string')throw Error('Archive non vérifiée');
  const snapshot=JSON.parse(verified.metadata);
  if(!snapshot||snapshot.version!==1||!Array.isArray(snapshot.items)||!Array.isArray(snapshot.rooms)||!snapshot.plans)throw Error('Métadonnées invalides');
  assertProfile(snapshot);
  if(!await confirmRestore({items:snapshot.items.length,rooms:snapshot.rooms.length}))return null;
  progress('Restauration des médias…');
  if(!/^[a-f0-9]{64}$/.test(verified.archiveDigest||""))throw Error("Empreinte archive absente");
  await api().restoreArchiveMedia({name,archiveDigest:verified.archiveDigest,requiredBytes:String(verified.missingBytes||0)});
  progress('Vérification des associations…');
  const clean=await validateArchiveSnapshot(snapshot);
  progress('Enregistrement de l’inventaire…');
  const task=queue.catch(()=>{}).then(async()=>{
   const next=generation+1,name=slots[next%2],bytes=new TextEncoder().encode(JSON.stringify({format:1,generation:next,state:clean}));
   await write('Donnees',name,'application/json',bytes);
   const check=await read('Donnees',name);
   if(!check.exists||await hash(decode(check.bytes))!==await hash(bytes))throw Error('Échec de validation des métadonnées');
   generation=next;trustedRefs=collectRefs(clean);known.clear();memo.clear();pending.clear();resetLazy();
  });
  queue=task;await task;return clean;
 }finally{restoreBusy=false}
}
// Binary media entry point: no data URL is created by these methods.
async function storeImageBlob(blob,folder='Photographies'){
 if(!['Photographies','Plans'].includes(folder))throw Error('Dossier image invalide');
 if(!(blob instanceof Blob)||!['image/png','image/jpeg',...(folder==='Plans'?['image/webp']:[])].includes(blob.type)||!blob.size||blob.size>10*1024*1024)throw Error('Image compatible de 10 Mo maximum requise');
 const bytes=new Uint8Array(await blob.arrayBuffer()),mime=blob.type;
 const png=bytes.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
 const jpeg=bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 const webp=bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';
 if(mime==='image/png'?!png:mime==='image/jpeg'?!jpeg:!webp)throw Error('Format image invalide');
 const digest=await hash(bytes),name=digest+({'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp'}[mime]);
 await write(folder,name,mime,bytes);
 const check=await read(folder,name);
 if(!check.exists||await hash(decode(check.bytes))!==digest)throw Error('Vérification du média impossible');
 known.add(folder+'/'+name);
 return validateMediaRef({$inventoryMedia:1,folder,name,mime,digest});
}
async function resolveImageBlob(value){
 const ref=validateMediaRef(value);
 if(!['image/png','image/jpeg',...(ref.folder==='Plans'?['image/webp']:[])].includes(ref.mime))throw Error('Format image invalide');
 const result=await read(ref.folder,ref.name);
 if(!result.exists)throw Error('Image manquante');
 const bytes=decode(result.bytes);
 if(await hash(bytes)!==ref.digest)throw Error('Image altérée');
 return new Blob([bytes],{type:ref.mime});
}
return {native,api,load,save,recover,isMediaRef,storeImageBlob,resolveImageBlob,archiveSnapshot,validateArchiveSnapshot,restoreArchive,hydrate:async snapshot=>unpack(snapshot),resolveMedia};
})();
