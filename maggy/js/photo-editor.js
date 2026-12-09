(function(root){
'use strict';
function normalize(edit={}){
 const angle=((Number(edit.angle||0)%360)+360)%360;
 if(![0,90,180,270].includes(angle))throw Error('Rotation invalide');
 const c=edit.crop||{x:0,y:0,w:1,h:1};
 const x=Number(c.x),y=Number(c.y),w=Number(c.w),h=Number(c.h);
 if(![x,y,w,h].every(Number.isFinite)||x<0||y<0||w<=0||h<=0||x+w>1.000001||y+h>1.000001)throw Error('Recadrage invalide');
 return {angle,crop:{x,y,w:Math.min(w,1-x),h:Math.min(h,1-y)}};
}
function rotateEdit(edit,delta){
 if(![90,-90].includes(delta))throw Error('Rotation invalide');
 const e=normalize(edit),c=e.crop;
 return normalize({angle:e.angle+delta,crop:delta===90?{x:Math.max(0,1-c.y-c.h),y:c.x,w:c.h,h:c.w}:{x:c.y,y:Math.max(0,1-c.x-c.w),w:c.h,h:c.w}});
}
async function render(original,edit={},max=0){
 const {angle,crop}=normalize(edit);
 const url=original instanceof Blob?URL.createObjectURL(original):original;
 try{
  const im=new Image();
  await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(Error('Image illisible'));im.src=url;});
  const w=im.naturalWidth,h=im.naturalHeight,swap=angle%180!==0;
  const rw=swap?h:w,rh=swap?w:h;
  const cw=rw*crop.w,ch=rh*crop.h;
  const scale=max>0?Math.min(1,max/Math.max(cw,ch)):1;
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(cw*scale));canvas.height=Math.max(1,Math.round(ch*scale));
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas indisponible');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.scale(canvas.width/cw,canvas.height/ch);
  ctx.translate(rw/2-rw*crop.x,rh/2-rh*crop.y);
  ctx.rotate(angle*Math.PI/180);ctx.drawImage(im,-w/2,-h/2);
  return await new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('Conversion impossible')),'image/jpeg',.94));
 }finally{if(original instanceof Blob)URL.revokeObjectURL(url);}
}
async function open(original,initial={}){
 let edit=normalize(initial),zoom=1,revision=0,closed=false,pan=false;
 const d=document.createElement('dialog');
 d.style.cssText='width:94%;max-width:760px;max-height:94dvh;overflow:auto';
 d.innerHTML='<header style="position:static">Modifier la photographie</header><div data-scroll style="height:48dvh;overflow:auto;background:#555;overscroll-behavior:contain"><div data-stage style="position:relative;width:100%;touch-action:none"><img data-image alt="Photographie à recadrer" style="display:block;width:100%;height:auto;pointer-events:none"><div data-crop style="position:absolute;border:2px solid white;box-shadow:0 0 0 200vmax #0006;box-sizing:border-box;touch-action:none"></div></div></div><p data-status role="status"></p><div style="display:flex;flex-wrap:wrap;gap:6px"><button data-left>↶ Gauche</button><button data-right>↷ Droite</button><button data-minus>Zoom −</button><button data-zoom>Zoom +</button><button data-pan>Déplacer l’image</button><button data-reset>Original</button></div><p>En mode Recadrer, déplacez les coins ou le cadre. En mode Déplacer, faites glisser la photo.</p><div style="display:flex;gap:8px"><button data-cancel>Annuler</button><button data-apply class="primary">Valider</button></div>';
 const q=s=>d.querySelector(s),stage=q('[data-stage]'),frame=q('[data-crop]'),img=q('[data-image]'),apply=q('[data-apply]');
 q('[data-scroll]').style.overflow='auto';stage.style.overflow='hidden';
 let url=null,drag=null;const scroll=q('[data-scroll]');function fit(){if(!img.naturalWidth)return;const w=Math.min(scroll.clientWidth,scroll.clientHeight*img.naturalWidth/img.naturalHeight)*zoom;stage.style.width=w+'px';stage.style.margin=w<=scroll.clientWidth?'0 auto':'0';}function mode(){stage.style.touchAction=pan?'pan-x pan-y':'none';frame.style.pointerEvents=pan?'none':'auto';q('[data-pan]').textContent=pan?'Recadrer':'Déplacer l’image';}
 function paint(){const c=edit.crop;Object.assign(frame.style,{left:c.x*100+'%',top:c.y*100+'%',width:c.w*100+'%',height:c.h*100+'%'});}
 for(const corner of ['nw','ne','sw','se']){
  const h=document.createElement('span');h.dataset.corner=corner;h.style.cssText='position:absolute;width:36px;height:36px;background:white;border:2px solid #536b78;border-radius:4px;touch-action:none;box-sizing:border-box;'+(corner[0]==='n'?'top:0;':'bottom:0;')+(corner[1]==='w'?'left:0;':'right:0;');frame.append(h);
 }
 frame.onpointerdown=e=>{if(apply.disabled)return;e.preventDefault();frame.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,c:{...edit.crop},corner:e.target.dataset.corner||''};};
 frame.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const b=stage.getBoundingClientRect(),dx=(e.clientX-drag.x)/b.width,dy=(e.clientY-drag.y)/b.height,c=drag.c,k=drag.corner,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));let x=c.x,y=c.y,r=x+c.w,t=y+c.h;if(!k){x=clamp(x+dx,0,1-c.w);y=clamp(y+dy,0,1-c.h);r=x+c.w;t=y+c.h;}else{if(k.includes('w'))x=clamp(x+dx,0,r-.03);if(k.includes('e'))r=clamp(r+dx,x+.03,1);if(k.includes('n'))y=clamp(y+dy,0,t-.03);if(k.includes('s'))t=clamp(t+dy,y+.03,1);}edit={...edit,crop:{x,y,w:r-x,h:t-y}};paint();};
 frame.onpointerup=frame.onpointercancel=()=>{drag=null;};
 async function refresh(){const id=++revision;apply.disabled=true;q('[data-status]').textContent='Préparation…';try{const blob=await render(original,{angle:edit.angle},1600);if(closed||id!==revision)return;const next=URL.createObjectURL(blob);if(url)URL.revokeObjectURL(url);url=next;img.src=url;await img.decode();if(closed||id!==revision)return;fit();paint();q('[data-status]').textContent='';apply.disabled=false;}catch(e){if(!closed&&id===revision)q('[data-status]').textContent=e.message;}}
 function rotate(delta){edit=rotateEdit(edit,delta);refresh();}
 q('[data-left]').onclick=()=>rotate(-90);q('[data-right]').onclick=()=>rotate(90);
 q('[data-reset]').onclick=()=>{edit=normalize();zoom=1;pan=false;mode();refresh();};
 q('[data-zoom]').onclick=()=>{zoom=Math.min(3,zoom+.5);fit();};q('[data-minus]').onclick=()=>{zoom=Math.max(1,zoom-.5);fit();};q('[data-pan]').onclick=()=>{pan=!pan;mode();};
 return new Promise(resolve=>{let result=null;q('[data-cancel]').onclick=()=>d.close();apply.onclick=()=>{result=normalize(edit);d.close();};d.onclose=()=>{closed=true;revision++;if(url)URL.revokeObjectURL(url);d.remove();resolve(result);};document.body.append(d);d.showModal();refresh();});
}
root.InventoryPhotoEditor=Object.freeze({normalize,rotateEdit,render,open});
})(globalThis);
