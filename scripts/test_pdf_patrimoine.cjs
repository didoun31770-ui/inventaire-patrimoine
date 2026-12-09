const assert=require('node:assert/strict');
const fs=require('node:fs');
globalThis.PDFLib=require('pdf-lib');
require('../maggy/js/pdf-patrimoine.js');
(async()=>{
 const {PDFDocument,PDFName,PDFArray}=PDFLib;
 const invoice=await PDFDocument.create();
 invoice.addPage();invoice.addPage();
 const bytes=await invoice.save();
 const fixture=await PDFDocument.create();fixture.addPage();
 const sheet=await fixture.save();
 const items=[{id:'a',name:'Commode',room:'r',invoice:'same'},{id:'b',name:'Table',room:'r',invoice:'same'}];
 const args={items,rooms:[{id:'r',name:'Salon',level:'RDC'}],levels:['RDC'],info:{date:'09/12/2026'},read:async()=>({bytes,mime:'application/pdf'}),render:async()=>sheet};
 const multi=await PDFDocument.load(await PatrimoinePDF.assemble({...args,items:[{id:'a',name:'Commode',room:'r'},{id:'b',name:'Table',room:'s'}],rooms:[{id:'r',name:'Salon',level:'l1'},{id:'s',name:'Salon',level:'l2'}],levels:['l1','l2'],info:{...args.info,levelLabels:{l1:'RDC',l2:'RDC'}},includeInvoices:false}));
 assert.ok(multi.catalog.get(PDFName.of('Outlines')));
 const unique=await PatrimoinePDF.collectInvoices(items,args.read);
 assert.equal(unique.length,1);assert.equal(unique[0].objects.length,2);
 const output=await PatrimoinePDF.assemble({...args,includeInvoices:true});
 const doc=await PDFDocument.load(output);
 assert.equal(doc.getPageCount(),7);
 assert.ok(doc.catalog.get(PDFName.of('Outlines')));
 assert.ok(doc.getPages()[1].node.lookupMaybe(PDFName.of('Annots'),PDFArray).size()>=3);
 assert.ok(doc.getPages()[2].node.lookupMaybe(PDFName.of('Annots'),PDFArray).size()>=2);
 const without=await PDFDocument.load(await PatrimoinePDF.assemble({...args,includeInvoices:false}));
 assert.equal(without.getPageCount(),4);
 const atypical=await PDFDocument.create();
 for(const angle of [0,90,180,270]){
  const p=atypical.addPage([600,800]);p.setCropBox(30,40,500,700);p.setRotation(PDFLib.degrees(angle));
 }
 const atypicalBytes=await atypical.save();
 const rotated=await PDFDocument.load(await PatrimoinePDF.assemble({...args,includeInvoices:true,read:async()=>({bytes:atypicalBytes,mime:'application/pdf'})}));
 assert.equal(rotated.getPageCount(),9);
 for(const [i,p] of rotated.getPages().slice(-4).entries()){
  const angle=[0,90,180,270][i],c=p.getCropBox();
  assert.equal(p.getRotation().angle,angle);
  assert.equal(c.width,500+(angle%180?48:0));
  assert.equal(c.height,700+(angle%180?0:48));
  assert.ok(p.node.lookupMaybe(PDFName.of('Annots'),PDFArray).size()>=2);
 }
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const task=pdfjs.getDocument({data:new Uint8Array(output),isEvalSupported:false,useSystemFonts:true});
 try{
  const loaded=await task.promise;
  assert.equal(loaded.numPages,7);
  const outline=await loaded.getOutline();
  assert.ok(outline.some(x=>x.title==='Sommaire'));
  for(let n=1;n<=loaded.numPages;n++){
   const p=await loaded.getPage(n);
   assert.ok(p.getViewport({scale:1}).width>0);
   await p.getTextContent();
   const annotations=await p.getAnnotations();
   for(const a of annotations.filter(a=>a.dest)){
    const dest=typeof a.dest==='string'?await loaded.getDestination(a.dest):a.dest;
    assert.ok(dest);
    const index=typeof dest[0]==='number'?dest[0]:await loaded.getPageIndex(dest[0]);
    assert.ok(index>=0&&index<loaded.numPages);
   }
  }
 }finally{await task.destroy();}
 console.log('PDF assembly, deduplication, multipage annex, links and outlines passed');
})().catch(e=>{console.error(e);process.exitCode=1});
