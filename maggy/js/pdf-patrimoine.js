/* Offline PDF assembly. No user data is persisted by this module. */
(function(root){
  'use strict';
  function api(){
    if(!root.PDFLib) throw new Error('Moteur PDF local indisponible');
    return root.PDFLib;
  }
  async function digest(bytes){
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
  }
  async function collectInvoices(items,read){
    const unique=new Map();
    for(const item of items){
      if(!item.invoice)continue;
      const media=await read(item.invoice);
      const bytes=new Uint8Array(media.bytes);
      const key=await digest(bytes);
      if(!unique.has(key))unique.set(key,{key,bytes,mime:media.mime,objects:[]});
      unique.get(key).objects.push({id:item.id,name:item.name||'Objet'});
    }
    return Array.from(unique.values());
  }
  async function appendInvoice(doc,invoice){
    const {PDFDocument}=api();
    if(invoice.mime==='application/pdf'){
      const source=await PDFDocument.load(invoice.bytes);
      const pages=await doc.copyPages(source,source.getPageIndices());
      if(!pages.length)throw new Error('Justificatif PDF vide');
      return pages.map(p=>doc.addPage(p));
    }
    const image=invoice.mime==='image/png'?await doc.embedPng(invoice.bytes):
      invoice.mime==='image/jpeg'?await doc.embedJpg(invoice.bytes):null;
    if(!image)throw new Error('Format de justificatif à convertir : '+invoice.mime);
    const page=doc.addPage([595.28,841.89]);
    const size=image.scale(Math.min(515/image.width,700/image.height,1));
    page.drawImage(image,{x:(595.28-size.width)/2,y:(841.89-size.height)/2,...size});
    return [page];
  }
  function link(doc,page,rect,target){
    const {PDFName,PDFArray}=api();
    const annotation=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:rect,Border:[0,0,0],Dest:[target.ref,PDFName.of('Fit')]});
    const ref=doc.context.register(annotation);
    let annotations=page.node.lookupMaybe(PDFName.of('Annots'),PDFArray);
    if(!annotations){annotations=doc.context.obj([]);page.node.set(PDFName.of('Annots'),annotations);}
    annotations.push(ref);
  }
  root.PatrimoinePDF=Object.freeze({collectInvoices,appendInvoice,link});
})(globalThis);
