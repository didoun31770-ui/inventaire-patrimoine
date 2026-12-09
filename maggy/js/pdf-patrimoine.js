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
  function hierarchy(items,rooms,levels){
    const groups=new Map();
    const roomMap=new Map(rooms.map(r=>[r.id,r]));
    const rank=new Map(levels.map((l,i)=>[l,i]));
    for(const item of items){
      const room=roomMap.get(item.room);
      const level=room?.level||'Non localisé';
      if(!groups.has(level))groups.set(level,new Map());
      const rs=groups.get(level), key=room?.id||'';
      if(!rs.has(key))rs.set(key,{id:key,name:room?.name||'Pièce non renseignée',items:[]});
      rs.get(key).items.push(item);
    }
    const compare=(a,b)=>String(a).localeCompare(String(b),'fr',{numeric:true,sensitivity:'base'});
    return [...groups].sort(([a],[b])=>(rank.get(a)??Infinity)-(rank.get(b)??Infinity)||compare(a,b)).map(([level,rs])=>({
      level,rooms:[...rs.values()].sort((a,b)=>compare(a.name,b.name)).map(r=>({...r,items:r.items.slice().sort((a,b)=>compare(a.name,b.name)||compare(a.id,b.id))}))
    }));
  }
  async function cover(doc,info){
    const {StandardFonts,rgb}=api();
    const font=await doc.embedFont(StandardFonts.Helvetica);
    const bold=await doc.embedFont(StandardFonts.HelveticaBold);
    const page=doc.addPage([595.28,841.89]);
    const ink=rgb(.32,.42,.47);
    page.drawRectangle({x:0,y:0,width:595.28,height:841.89,color:rgb(.97,.95,.91)});
    if(info.logo){
      const image=await doc.embedPng(info.logo);
      const size=image.scale(Math.min(200/image.width,150/image.height));
      page.drawImage(image,{x:(595.28-size.width)/2,y:650,...size});
    }
    function centered(t,y,size,f){page.drawText(t,{x:(595.28-f.widthOfTextAtSize(t,size))/2,y,size,font:f,color:ink});}
    centered('INVENTAIRE PATRIMONIAL',570,25,bold);
    centered('Château de Savignac-Mona',530,19,font);
    centered(info.count+' objet(s)',450,16,font);
    centered(info.date,420,14,font);
    centered(info.invoices?'Avec justificatifs':'Sans justificatifs',390,14,font);
    return page;
  }
  root.PatrimoinePDF=Object.freeze({collectInvoices,appendInvoice,link,hierarchy,cover});
})(globalThis);
