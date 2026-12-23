const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('maggy/update-check.js','utf8');
async function scenario(release, status=200, offline=false){
 const alerts=[],dialogs=[];
 const context={window:{Capacitor:{isNativePlatform:()=>true,Plugins:{MaggyUpdate:{installedVersion:async()=>({version:'17.18'})}}}},document:{querySelector:()=>null,getElementById:()=>null,createElement:()=>{dialogs.push(1);throw Error('dialog sentinel')}},setTimeout:()=>{},alert:m=>alerts.push(m),AbortSignal,fetch:async()=>{if(offline)throw Error('offline');return {status,ok:status===200,json:async()=>release}}};
 vm.runInNewContext(source,context);
 await context.window.maggyCheckUpdate(true);
 return {alerts,dialogs};
}
(async()=>{
 const base={tag_name:'maggy-v17.19',assets:[{name:'inventaire-maggy.apk',browser_download_url:'https://github.com/didoun31770-ui/inventaire-patrimoine/releases/download/maggy-v17.19/inventaire-maggy.apk',digest:'sha256:'+'a'.repeat(64)}]};
 assert.equal((await scenario(null,404)).alerts[0],'Aucune mise à jour publiée.');
 assert.equal((await scenario(null,200,true)).dialogs.length,0);
 for(const release of [{...base,draft:true},{...base,prerelease:true},{...base,tag_name:'maggy-v17.18'},{...base,tag_name:'maggy-v17.9'},{...base,tag_name:'other-v99.0'},{...base,assets:[]},{...base,assets:[{...base.assets[0],digest:null}]},{...base,assets:[{...base.assets[0],browser_download_url:'https://example.com/app.apk'}]}]){
  assert.equal((await scenario(release)).dialogs.length,0);
 }
 assert.equal((await scenario(base)).dialogs.length,1);
 console.log('Update discovery: 11 scenarios passed');
})().catch(e=>{console.error(e);process.exitCode=1});
