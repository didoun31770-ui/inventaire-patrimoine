(function(root){
'use strict';
const documents=Object.freeze([
 {source:'documentation/notice-utilisation.pdf',name:'Notice-generale-utilisation.pdf'},
 {source:'documentation/guide-restauration.pdf',name:'Guide-reinstallation-restauration.pdf'}
]);
async function entries(){
 const result=[];
 for(const doc of documents){
  const response=await fetch(doc.source);
  if(!response.ok)throw Error('Documentation indisponible : '+doc.name);
  const data=new Uint8Array(await response.arrayBuffer());
  if(data.length<8||new TextDecoder().decode(data.slice(0,5))!=='%PDF-')throw Error('Documentation PDF invalide : '+doc.name);
  result.push({path:'00 - Application et documentation/'+doc.name,data});
 }
 return result;
}
root.InventoryArchiveDocumentation=Object.freeze({entries});
})(globalThis);
