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
    const destination=target.page?[target.page.ref,api().PDFName.of('XYZ'),null,target.y,null]:[target.ref,api().PDFName.of('Fit')];
    const {PDFName,PDFArray}=api();
    const annotation=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:rect,Border:[0,0,0],Dest:destination});
    const ref=doc.context.register(annotation);
    let annotations=page.node.lookupMaybe(PDFName.of('Annots'),PDFArray);
    if(!annotations){annotations=doc.context.obj([]);page.node.set(PDFName.of('Annots'),annotations);}
    annotations.push(ref);
  }
  function hierarchy(items,rooms,levels,labels={}){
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
      level:labels[level]||level,rooms:[...rs.values()].sort((a,b)=>compare(a.name,b.name)).map(r=>({...r,items:r.items.slice().sort((a,b)=>compare(a.name,b.name)||compare(a.id,b.id))}))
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
      const image=await (info.logoMime==='image/jpeg'?doc.embedJpg(info.logo):doc.embedPng(info.logo));
      const size=image.scale(Math.min(200/image.width,150/image.height));
      page.drawImage(image,{x:(595.28-size.width)/2,y:650,...size});
    }
    function centered(t,y,size,f){page.drawText(t,{x:(595.28-f.widthOfTextAtSize(t,size))/2,y,size,font:f,color:ink});}
    centered(info.presentation==='summary'?'RÉPERTOIRE SYNTHÉTIQUE':'CATALOGUE PRESTIGE',570,25,bold);
    centered(info.propertyName || globalThis.InventoryProfile?.propertyName || 'Inventaire patrimonial',530,19,font);
    centered(info.count+' objet(s)',450,16,font);
    centered(info.date,420,14,font);
    centered(info.invoices?'Avec justificatifs':'Sans justificatifs',390,14,font);
    return page;
  }
  async function contents(doc,entries){
    const {StandardFonts,rgb}=api();
    const font=await doc.embedFont(StandardFonts.Helvetica);
    const bold=await doc.embedFont(StandardFonts.HelveticaBold);
    const ink=rgb(.32,.42,.47);
    const pending=[];let page,y;
    function next(){page=doc.addPage([595.28,841.89]);page.drawText('Sommaire',{x:40,y:790,size:25,font:bold,color:ink});y=748;}
    next();
    for(const entry of entries){
      const size=entry.depth===0?15:entry.depth===1?12:10;
      const face=entry.depth<2?bold:font,x=40+entry.depth*18;
      const words=String(entry.title).replace(/[\r\n]+/g,' ').split(/\s+/);
      const lines=[];let line='';
      for(const word of words){
        for(const ch of (line?' ':'')+word){
          if(face.widthOfTextAtSize(line+ch,size)>465-entry.depth*18){lines.push(line);line='';}
          line+=ch;
        }
      }
      if(line)lines.push(line);
      for(const t of lines){
        if(y<65)next();
        page.drawText(t,{x,y,size,font:face,color:ink});
        pending.push({page,rect:[x,y-3,550,y+size],target:entry.target,number: t===lines[0],y,size});
        y-=size+8;
      }
    }
    return {first:pending[0]?.page||page,pending};
  }
  function bookmarks(doc,entries){
    const {PDFName,PDFHexString}=api(),ctx=doc.context;
    const root=ctx.obj({Type:'Outlines'}),rootRef=ctx.register(root);
    function build(nodes,parent){
      const refs=nodes.map(()=>ctx.nextRef());
      let total=0;
      nodes.forEach((node,i)=>{
        const child=build(node.children||[],refs[i]);
        const obj=ctx.obj({Title:PDFHexString.fromText(node.title),Parent:parent,Dest:node.target.page?[node.target.page.ref,PDFName.of('XYZ'),null,node.target.y,null]:[node.target.ref,PDFName.of('Fit')]});
        if(i)obj.set(PDFName.of('Prev'),refs[i-1]);
        if(i+1<refs.length)obj.set(PDFName.of('Next'),refs[i+1]);
        if(child.count){obj.set(PDFName.of('First'),child.first);obj.set(PDFName.of('Last'),child.last);obj.set(PDFName.of('Count'),ctx.obj(child.count));}
        ctx.assign(refs[i],obj);total+=1+child.count;
      });
      return {first:refs[0],last:refs[refs.length-1],count:total};
    }
    const result=build(entries,rootRef);
    if(result.count){root.set(PDFName.of('First'),result.first);root.set(PDFName.of('Last'),result.last);root.set(PDFName.of('Count'),ctx.obj(result.count));doc.catalog.set(PDFName.of('Outlines'),rootRef);}
  }
  async function imageToPng(bytes,mime){
    if(!mime.startsWith('image/'))throw new Error('Format de justificatif non pris en charge : '+mime);
    const url=URL.createObjectURL(new Blob([bytes],{type:mime}));
    try{
      const image=new Image();
      await new Promise((ok,no)=>{image.onload=ok;image.onerror=()=>no(new Error('Image de justificatif illisible'));image.src=url;});
      const canvas=document.createElement('canvas');
      canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
      canvas.getContext('2d').drawImage(image,0,0);
      const blob=await new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(new Error('Conversion impossible')),'image/png'));
      return new Uint8Array(await blob.arrayBuffer());
    }finally{URL.revokeObjectURL(url);}
  }
  async function annexes(doc,invoices){
    const {StandardFonts,rgb}=api();
    const font=await doc.embedFont(StandardFonts.Helvetica);
    const bold=await doc.embedFont(StandardFonts.HelveticaBold);
    const result=[];
    for(const [i,invoice] of invoices.entries()){
      const label='Justificatif '+(i+1);
      const divider=doc.addPage([595.28,841.89]);
      divider.drawText(label,{x:40,y:785,size:24,font:bold,color:rgb(.32,.42,.47)});
      divider.drawText('Document associé aux objets suivants :',{x:40,y:745,size:12,font});
      let page=divider,y=710;
      const returns=[];
      for(const object of invoice.objects){
        if(y<75){page=doc.addPage([595.28,841.89]);y=785;}
        const name=String(object.name).replace(/[\r\n]+/g,' ');
        const chars=Array.from(name);let line='';
        const lines=[];
        for(const ch of chars){if(font.widthOfTextAtSize(line+ch,12)>500){lines.push(line);line='';}line+=ch;}
        if(line)lines.push(line);
        for(const t of lines){if(y<75){page=doc.addPage([595.28,841.89]);y=785;}page.drawText(t,{x:40,y,size:12,font});returns.push({page,rect:[40,y-3,550,y+13],id:object.id});y-=20;}
      }
      let source=invoice;
      if(invoice.mime.startsWith('image/')&&!['image/png','image/jpeg'].includes(invoice.mime))source={...invoice,mime:'image/png',bytes:await imageToPng(invoice.bytes,invoice.mime)};
      let pages;
      try{pages=await appendInvoice(doc,source);}catch(e){throw new Error(label+' : '+e.message+' — utilisez un export ZIP pour conserver le justificatif original.');}
      result.push({key:invoice.key,label,divider,pages,returns,objects:invoice.objects});
    }
    return result;
  }
  async function recap(doc,items,rooms,levels,info){
    const {StandardFonts,rgb}=api(),font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
    const ink=rgb(.32,.42,.47),gold=rgb(.48,.38,.22),cream=rgb(.97,.95,.91),money=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(n).replace(/[\u202f\u00a0]/g,' ')+' EUR';
    let page,y,first;
    function stats(objects){const values=objects.filter(o=>o.estimate!==null&&o.estimate!==undefined&&String(o.estimate).trim()!==''&&Number.isFinite(Number(o.estimate)));return {count:objects.length,estimated:values.length,total:values.reduce((a,o)=>a+Number(o.estimate),0)};}
    function next(){page=doc.addPage([595.28,841.89]);first??=page;page.drawText('Récapitulatif patrimonial',{x:40,y:790,size:23,font:bold,color:ink});y=745;}
    function fit(t,f,size,max){t=String(t).replace(/[\r\n]/g,' ');while(t.length&&f.widthOfTextAtSize(t,size)>max)t=t.slice(0,-1);return t;}
    function row(label,objects,level=false){if(y<100)next();const v=stats(objects),face=level?bold:font;if(level)page.drawRectangle({x:40,y:y-24,width:515,height:39,color:cream});page.drawText(fit(label,face,12,490),{x:48,y,size:12,font:face,color:ink});page.drawText(v.count+' objet(s)'+(info.showEstimate?' | '+money(v.total)+' | '+(v.count-v.estimated)+' non estimé(s)':''),{x:48,y:y-17,size:10,font,color:ink});y-=46;}
    next();const v=stats(items);
    page.drawRectangle({x:40,y:610,width:515,height:135,color:cream});
    page.drawText('Objets inventoriés : '+v.count,{x:55,y:720,size:16,font:bold,color:ink});
    if(info.showEstimate){page.drawText(money(v.total),{x:55,y:685,size:25,font:bold,color:gold});page.drawText(v.estimated+' estimé(s) / '+(v.count-v.estimated)+' non estimé(s)',{x:55,y:660,size:12,font,color:ink});page.drawRectangle({x:55,y:632,width:480,height:9,color:rgb(.86,.87,.85)});if(v.count&&v.estimated)page.drawRectangle({x:55,y:632,width:480*v.estimated/v.count,height:9,color:rgb(.51,.57,.48)});}
    y=580;
    if(info.showRoom)for(const group of hierarchy(items,rooms,levels,info.levelLabels)){row(group.level,group.rooms.flatMap(r=>r.items),true);for(const room of group.rooms)row(room.name,room.items);}
    if(info.showEstimate){if(y<90)next();page.drawText('Total des seules estimations renseignées.',{x:40,y,size:10,font,color:ink});}
    return first;
  }
  async function assemble({items,rooms,levels,info,read,render,includeInvoices}){
    const {PDFDocument,StandardFonts,rgb}=api();
    const doc=await PDFDocument.create();
    const font=await doc.embedFont(StandardFonts.Helvetica);
    const ink=rgb(.32,.42,.47);
    await cover(doc,{...info,count:items.length,invoices:includeInvoices});
    const groups=info.showRoom===false?[{level:'Inventaire',rooms:[{name:'Objets',items:items.slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'fr'))}]}]:hierarchy(items,rooms,levels,info.levelLabels);
    const entries=[],outline=[],objects=new Map(),footers=[];
    const invoices=includeInvoices?await collectInvoices(items,read):[];
    const byObject=new Map();
    for(const [i,invoice] of invoices.entries())for(const object of invoice.objects)byObject.set(object.id,i);
    const summaryLinks=[];
    const summaryBold=await doc.embedFont(StandardFonts.HelveticaBold);
    let summaryPage,summaryY=0;
    function summaryNew(){summaryPage=doc.addPage([595.28,841.89]);summaryPage.drawText('Répertoire synthétique',{x:40,y:790,size:23,font:summaryBold,color:ink});summaryY=745;footers.push({page:summaryPage});}
    function safe(t){return Array.from(String(t??'').replace(/[\r\n]/g,' ')).map(c=>{try{font.encodeText(c);return c}catch{return '?'}}).join('');}
    function fit(t,size,width){t=safe(t);while(t.length&&font.widthOfTextAtSize(t,size)>width)t=t.slice(0,-1);return t;}
    async function summaryRow(item,group,room){
      if(!summaryPage||summaryY<155)summaryNew();
      const page=summaryPage,y=summaryY;
      if(info.showRoom)page.drawText(fit(group.level+' / '+room.name,10,510),{x:40,y,size:10,font,color:ink});
      let x=40;
      if(info.showPhotos&&item.photos?.length&&info.readPhoto){try{const bytes=await info.readPhoto(item.photos[0]);const im=await doc.embedPng(bytes);const z=im.scale(Math.min(78/im.width,70/im.height));page.drawImage(im,{x:40+(78-z.width)/2,y:y-82+(70-z.height)/2,...z});x=130;}catch{}}
      page.drawText(fit(item.name||'Objet',15,555-x),{x,y:y-22,size:15,font:summaryBold,color:ink});
      page.drawText(fit(item.category||'Non renseignée',11,555-x),{x,y:y-40,size:11,font,color:ink});
      if(info.showEstimate)page.drawText('Estimation : '+(item.estimate!=null&&String(item.estimate).trim()!==''&&Number.isFinite(Number(item.estimate))?Number(item.estimate).toFixed(0)+' EUR':'Non renseignée'),{x,y:y-56,size:11,font,color:ink});
      const invoice=byObject.get(item.id);
      if(invoice!==undefined){const label='Voir le justificatif '+(invoice+1);page.drawText(label,{x,y:y-72,size:10,font,color:ink});summaryLinks.push({page,rect:[x,y-75,x+font.widthOfTextAtSize(label,10),y-60],invoice});}
      page.drawLine({start:{x:40,y:y-92},end:{x:555,y:y-92},thickness:.5,color:rgb(.8,.8,.8)});summaryY-=108;return {page,y:y+15};
    }
    // Reserve destinations before composing the contents; reorder pages afterwards.
    for(const group of groups){
      const levelNode={title:group.level,children:[]};
      outline.push(levelNode);entries.push({...levelNode,depth:0,node:levelNode});
      for(const room of group.rooms){
        const roomNode={title:room.name,children:[]};
        levelNode.children.push(roomNode);entries.push({...roomNode,depth:1,node:roomNode});
        for(const item of room.items){
          if(info.presentation==='summary'){const destination=await summaryRow(item,group,room),page=destination.page;const node={title:safe(item.name||'Objet'),target:destination};roomNode.children.push(node);entries.push({...node,depth:2,node});roomNode.target??=page;levelNode.target??=page;objects.set(item.id,destination);continue;}
          const source=await PDFDocument.load(await render(item));
          const copied=await doc.copyPages(source,source.getPageIndices());
          if(!copied.length)throw new Error('Fiche vide : '+item.name);
          const pages=copied.map(p=>doc.addPage(p));
          const node={title:item.name||'Objet',target:pages[0]};
          roomNode.children.push(node);entries.push({...node,depth:2,node});
          roomNode.target??=pages[0];levelNode.target??=pages[0];
          objects.set(item.id,pages[0]);
          for(const page of pages)footers.push({page,invoice:byObject.get(item.id)});
        }
      }
    }
    if(info.includeRecap){const target=await recap(doc,items,rooms,levels,info);const node={title:'Récapitulatif patrimonial',target};outline.push(node);entries.push({...node,depth:0,node});}
    const annex=await annexes(doc,invoices);
    if(annex.length){
      const node={title:'Annexes — Factures et justificatifs',target:annex[0].divider,children:annex.map(a=>({title:a.label,target:a.divider}))};
      outline.push(node);entries.push({...node,depth:0,node});
      for(const child of node.children)entries.push({...child,depth:1,node:child});
    }
    for(const l of summaryLinks)link(doc,l.page,l.rect,annex[l.invoice].divider);
    const toc=await contents(doc,entries.map(e=>({...e,target:e.node.target})));
    const tocPages=doc.getPages().slice(doc.getPages().indexOf(toc.first));
    for(const page of tocPages){doc.removePage(doc.getPages().indexOf(page));doc.insertPage(1+tocPages.indexOf(page),page);}
    for(const p of toc.pending){
      link(doc,p.page,p.rect,p.target);
      if(p.number){const n=String(doc.getPages().indexOf(p.target.page||p.target)+1);p.page.drawText(n,{x:550-font.widthOfTextAtSize(n,p.size),y:p.y,size:p.size,font,color:ink});}
    }
    function navigation(page,label,x,y,target){
      page.drawText(label,{x,y,size:10,font,color:ink});
      link(doc,page,[x,y-3,x+font.widthOfTextAtSize(label,10),y+12],target);
    }
    for(const f of footers){
      navigation(f.page,'Retour au sommaire',35,35,toc.first);
      if(f.invoice!==undefined)navigation(f.page,'Voir le justificatif '+(f.invoice+1),220,35,annex[f.invoice].divider);
    }
    for(const a of annex){
      for(const ret of a.returns)if(objects.has(ret.id))link(doc,ret.page,ret.rect,objects.get(ret.id));
      for(const page of new Set([a.divider,...a.returns.map(r=>r.page)]))navigation(page,'Retour au sommaire',35,35,toc.first);
      // Original invoice pages are not painted over; use a PDF link annotation
      // in the bottom margin to return to the association page.
      for(const page of a.pages){const crop=page.getCropBox(),angle=((page.getRotation().angle%360)+360)%360;
        const {degrees}=api(),margin=48;
        const x=crop.x,y=crop.y,w=crop.width,h=crop.height;
        // Coordinates in the displayed orientation, with a new strip below the original crop.
        const map=(u,v)=>angle===90?[x+w-v,y+u]:angle===180?[x+w-u,y+h-v]:angle===270?[x+v,y+h-u]:[x+u,y+v];
        const width=angle===90||angle===270?h:w;
        const corners=[map(0,-margin),map(width,-margin),map(0,0),map(width,0)];
        const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);
        const left=Math.min(...xs),bottom=Math.min(...ys),right=Math.max(...xs),top=Math.max(...ys);
        const nx=Math.min(x,left),ny=Math.min(y,bottom),nw=Math.max(x+w,right)-nx,nh=Math.max(y+h,top)-ny;
        page.setMediaBox(nx,ny,nw,nh);page.setCropBox(nx,ny,nw,nh);
        page.drawRectangle({x:left,y:bottom,width:right-left,height:top-bottom,color:rgb(1,1,1)});
        function strip(label,u,v,target){
          const [tx,ty]=map(u,v),size=9,len=font.widthOfTextAtSize(label,size);
          page.drawText(label,{x:tx,y:ty,size,font,color:ink,rotate:degrees(angle)});
          if(target){const pts=[map(u,v-3),map(u+len,v+10)];link(doc,page,[Math.min(pts[0][0],pts[1][0]),Math.min(pts[0][1],pts[1][1]),Math.max(pts[0][0],pts[1][0]),Math.max(pts[0][1],pts[1][1])],target);}
        }
        strip('Retour aux objets associés',8,-14,a.divider);
        strip('Sommaire',8,-28,toc.first);
        strip((doc.getPages().indexOf(page)+1)+' / '+doc.getPageCount(),8,-41);
      }
    }
    bookmarks(doc,[{title:'Sommaire',target:toc.first},...outline]);
    const pages=doc.getPages();
    for(const [i,page] of pages.entries()){
      const original=annex.some(a=>a.pages.includes(page));
      if(original)continue;
      const label=(i+1)+' / '+pages.length;
      page.drawText(label,{x:page.getWidth()-35-font.widthOfTextAtSize(label,10),y:15,size:10,font,color:ink});
    }
    doc.setTitle('Inventaire patrimonial');
    return doc.save();
  }
  root.PatrimoinePDF=Object.freeze({collectInvoices,appendInvoice,link,hierarchy,cover,contents,bookmarks,annexes,assemble});
})(globalThis);
