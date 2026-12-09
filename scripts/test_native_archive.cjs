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
 console.log('Native archive coordinator: cancellation, failure, success and snapshot passed');
}
run().catch(e=>{console.error(e);process.exitCode=1});
