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
root.InventoryPhotoEditor=Object.freeze({normalize,render});
})(globalThis);
