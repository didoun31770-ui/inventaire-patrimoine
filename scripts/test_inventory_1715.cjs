const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const s=fs.readFileSync('maggy/index.html','utf8');
const get=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const ctx=vm.createContext({state:{rooms:[{id:'r',name:'Salon'}]},itemPhotos:o=>o.photos||[],esc:v=>String(v??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'),thumbnailAttrs:()=> 'src="images/test.jpg"',icon26:()=>'<span>Catégorie</span>',star47:()=> '★'});
vm.runInContext(get('function mosaic48(','\n</script>'),ctx);
const html=ctx.mosaic48([{id:'a',name:'Table',room:'r',photos:[{thumb:'x'}]},{id:'b',name:'Vase',category:'Art'}]);
assert.match(html,/edit\(this.dataset.id\)/);assert.match(html,/Salon/);assert.match(html,/Catégorie/);assert.match(html,/toggleFavorite47/);assert.doesNotMatch(html,/showFull|Estimation|Achat :|>Fiche</);
assert.match(ctx.mosaic48([]),/Aucun objet/);
const form=get('function edit(','function gallery()');
for(const key of ['identity','owner','desc','value','invoice','group','heir','voice'])assert.ok(form.includes('data-summary1713="'+key+'"'),key);
for(const field of ['name','room','category','locationDetail','desc','purchase','estimate','low','high','valuationDate','valuationType','group53','recipient38','transmissionNote38'])assert.ok(form.includes('name="'+field+'"'),field);
assert.ok(form.includes('new FormData(obj)'));assert.ok(form.includes('if(await commit())'));assert.ok(s.includes('controls.forEach((b,i)=>b.disabled=disabledBefore[i])'));
assert.ok(s.includes('const old=item.favorite47,target=draft'));assert.ok(s.includes('if(draft!==target||!f.isConnected)return'));
assert.ok(s.includes('Consulter le justificatif'));assert.ok(s.includes('Écouter : '));assert.ok(s.includes('bar.parentElement.hidden=!selectMode50'));
console.log('17.15: mosaic rendering, form field preservation and consultation wiring OK');

// First-use policy: only new blank profiles are offered setup.
const setupCalls=[];const setupCtx=vm.createContext({window:{InventoryProfile:{id:'vierge'}},state:{},inventorySetup:()=>setupCalls.push(true)});
vm.runInContext(get('function offerInitialSetup(','function inventorySetup('),setupCtx);
setupCtx.offerInitialSetup(false);assert.equal(setupCalls.length,0);
setupCtx.offerInitialSetup(true);assert.equal(setupCalls.length,1);
setupCtx.state.setupDismissed=true;setupCtx.offerInitialSetup(true);assert.equal(setupCalls.length,1);
setupCtx.state={};setupCtx.window.InventoryProfile.id='maggy';setupCtx.offerInitialSetup(true);assert.equal(setupCalls.length,1);
assert.match(form,/<select name="room"><option value="">/);
assert.doesNotMatch(form,/<select name="room"[^>]*required/);
assert.match(s,/Commencer directement/);
console.log('Optional setup policy and unassigned room field OK');
