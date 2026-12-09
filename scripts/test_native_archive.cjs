const assert=require('node:assert/strict');
const fs=require('node:fs');
const {webcrypto}=require('node:crypto');
const source=fs.readFileSync('core/js/inventory-disk.js','utf8');
async function run(){
 const calls=[],stored=new Map();
 const storageKey=x=>x.folder+'/'+x.name;
 let fail=false, digest='a'.repeat(64);
 const snapshot={version:1,rooms:[{id:'r',name:'Salon'}],items:[{id:'i',name:'Table',room:'r'}],plans:{}};
 let restoreFixture=snapshot;
 const api={
 verifyMediaArchive:async()=>({verified:true,metadata:JSON.stringify(restoreFixture),archiveDigest:digest,missingBytes:0}),
 restoreArchiveMedia:async args=>{calls.push('restore');assert.equal(args.archiveDigest,digest);if(fail)throw Error('restore failed')},
 verifyStoredMedia:async()=>({verified:true}),
 write:async x=>{calls.push('write');stored.set(storageKey(x),x.bytes)},
 read:async x=>({exists:stored.has(storageKey(x)),bytes:stored.get(storageKey(x))})
 };
 const window={Capacitor:{isNativePlatform:()=>true,Plugins:{InventoryStorage:api}}};
 new Function('window','crypto',source)(window,webcrypto);
 const disk=window.InventoryDisk;
 assert.equal(await disk.restoreArchive('test.zip',()=>false),null);
 assert.deepEqual(calls,[]);
 fail=true;
 await assert.rejects(disk.restoreArchive('test.zip',()=>true),/restore failed/);
 assert.deepEqual(calls,['restore']);
 fail=false;calls.length=0;
 assert.deepEqual(await disk.restoreArchive('test.zip',()=>true),snapshot);
 assert.deepEqual(calls,['restore','write']);
 const packed=await disk.archiveSnapshot(snapshot);
 assert.deepEqual(packed.state,snapshot);assert.deepEqual(packed.media,[]);
 const bytes=Uint8Array.from([137,80,78,71,13,10,26,10,1,2,3]);
 const logo=await disk.storeImageBlob(new Blob([bytes],{type:'image/png'}));
 assert.equal(logo.mime,'image/png');
 assert.equal(logo.folder,'Photographies');
 assert.deepEqual(new Uint8Array(await (await disk.resolveImageBlob(logo)).arrayBuffer()),bytes);
 const plan=await disk.storeImageBlob(new Blob([bytes],{type:'image/png'}),'Plans');
 assert.equal(plan.folder,'Plans');
 assert.deepEqual(new Uint8Array(await (await disk.resolveImageBlob(plan)).arrayBuffer()),bytes);
 const webpBytes=Uint8Array.from([82,73,70,70,4,0,0,0,87,69,66,80]);
 const webpBlob=new Blob([webpBytes],{type:'image/webp'});
 const webpPlan=await disk.storeImageBlob(webpBlob,'Plans');
 assert.equal(webpPlan.folder,'Plans');
 assert.equal(webpPlan.mime,'image/webp');
 assert.ok(webpPlan.name.endsWith('.webp'));
 assert.deepEqual(new Uint8Array(await (await disk.resolveImageBlob(webpPlan)).arrayBuffer()),webpBytes);
 await assert.rejects(disk.storeImageBlob(webpBlob),/Image compatible/);
 await assert.rejects(disk.storeImageBlob(new Blob(['invalid'],{type:'image/webp'}),'Plans'),/Format image invalide/);
 const replacement=await disk.archiveSnapshot({...snapshot,plans:{l1:webpPlan,l2:plan}});
 assert.deepEqual(replacement.state.plans,{l1:webpPlan,l2:plan});
 assert.equal(replacement.media.length,2);
 assert.equal(JSON.stringify(replacement.state).includes('data:'),false);
 const planArchive=await disk.archiveSnapshot({...snapshot,plans:{'l-test':plan}});
 assert.deepEqual(planArchive.state.plans['l-test'],plan);
 assert.deepEqual(planArchive.media,[plan]);
 await assert.rejects(disk.storeImageBlob(new Blob([bytes],{type:'image/png'}),'Donnees'),/Dossier image invalide/);
 const withLogo={...snapshot,identity:{propertyName:'Patrimoine test',logo}};
 const archive=await disk.archiveSnapshot(withLogo);
 assert.deepEqual(archive.state.identity,withLogo.identity);
 assert.deepEqual(archive.media,[logo]);
 assert.equal(JSON.stringify(archive.state).includes('data:'),false);
 const complete={...snapshot,identity:{appName:'Inventaire test',propertyName:'Patrimoine test',logo},propertyBuildings:[{id:'b1',name:'Maison'},{id:'b2',name:'Grange'}],propertyLevels:[{id:'l1',buildingId:'b1',name:'RDC'},{id:'l2',buildingId:'b2',name:'RDC'}],rooms:[{id:'r',name:'Salon',level:'l1'},{id:'s',name:'Atelier',level:'l2'}],items:[{id:'i',name:'Table',room:'r'},{id:'j',name:'Outil',room:'s'}],plans:{l1:plan,l2:plan},planRevision:{l1:12,l2:12},customOwners:[{id:'owner1',name:'SCI test',kind:'company'}]};
 const full=await disk.archiveSnapshot(complete);
 assert.deepEqual(full.state,complete);
 assert.equal(full.media.length,2);
 assert.equal(JSON.stringify(full.state).includes('data:'),false);
 restoreFixture=full.state;
 const restored=await disk.restoreArchive('test.zip',()=>true);
 assert.deepEqual(restored,complete);
 assert.deepEqual(new Uint8Array(await (await disk.resolveImageBlob(restored.identity.logo)).arrayBuffer()),bytes);
 assert.deepEqual(new Uint8Array(await (await disk.resolveImageBlob(restored.plans.l2)).arrayBuffer()),bytes);
 restoreFixture={...snapshot,profileId:'bruno'};
 window.InventoryProfile={id:'vierge'};calls.length=0;
 await assert.rejects(disk.restoreArchive('test.zip',()=>true),/Sauvegarde incompatible/);
 assert.deepEqual(calls,[]);
 restoreFixture=snapshot;
 await assert.rejects(disk.restoreArchive('test.zip',()=>true),/Sauvegarde incompatible/);
 assert.deepEqual(calls,[]);
 window.InventoryProfile={id:'maggy'};
 assert.deepEqual(await disk.restoreArchive('test.zip',()=>true),snapshot);
 await assert.rejects(disk.storeImageBlob(new Blob(['invalid'],{type:'image/png'})),/Format image invalide/);
 stored.set(storageKey(logo),btoa('corrupted'));
 await assert.rejects(disk.resolveImageBlob(logo),/Image altérée/);
 stored.delete(storageKey(logo));
 await assert.rejects(disk.resolveImageBlob(logo),/Image manquante/);
 console.log('Native archive coordinator: cancellation, failure, success and snapshot passed');
}
run().catch(e=>{console.error(e);process.exitCode=1});
