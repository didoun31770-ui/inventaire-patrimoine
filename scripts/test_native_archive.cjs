const assert=require('node:assert/strict');
const fs=require('node:fs');
const {webcrypto}=require('node:crypto');
const source=fs.readFileSync('maggy/js/inventory-disk.js','utf8');
async function run(){
 const calls=[],stored=new Map();
 let fail=false, digest='a'.repeat(64);
 const snapshot={version:1,rooms:[{id:'r',name:'Salon'}],items:[{id:'i',name:'Table',room:'r'}],plans:{}};
 const api={
 verifyMediaArchive:async()=>({verified:true,metadata:JSON.stringify(snapshot),archiveDigest:digest,missingBytes:0}),
 restoreArchiveMedia:async args=>{calls.push('restore');assert.equal(args.archiveDigest,digest);if(fail)throw Error('restore failed')},
 verifyStoredMedia:async()=>({verified:true}),
 write:async x=>{calls.push('write');stored.set(x.name,x.bytes)},
 read:async x=>({exists:stored.has(x.name),bytes:stored.get(x.name)})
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
 const planArchive=await disk.archiveSnapshot({...snapshot,plans:{'l-test':plan}});
 assert.deepEqual(planArchive.state.plans['l-test'],plan);
 assert.deepEqual(planArchive.media,[plan]);
 await assert.rejects(disk.storeImageBlob(new Blob([bytes],{type:'image/png'}),'Donnees'),/Dossier image invalide/);
 const withLogo={...snapshot,identity:{propertyName:'Patrimoine test',logo}};
 const archive=await disk.archiveSnapshot(withLogo);
 assert.deepEqual(archive.state.identity,withLogo.identity);
 assert.deepEqual(archive.media,[logo]);
 assert.equal(JSON.stringify(archive.state).includes('data:'),false);
 await assert.rejects(disk.storeImageBlob(new Blob(['invalid'],{type:'image/png'})),/Format image invalide/);
 stored.set(logo.name,btoa('corrupted'));
 await assert.rejects(disk.resolveImageBlob(logo),/Image altérée/);
 stored.delete(logo.name);
 await assert.rejects(disk.resolveImageBlob(logo),/Image manquante/);
 console.log('Native archive coordinator: cancellation, failure, success and snapshot passed');
}
run().catch(e=>{console.error(e);process.exitCode=1});
