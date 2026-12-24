import fs from 'node:fs/promises';
import sharp from 'sharp';
const names=['fist','hug','heart','kiss'];
await fs.mkdir('assets/duo-v3',{recursive:true});
for(let action=0;action<4;action++){
 const file=`assets/duo-v3/${names[action]}.png`;
 const meta=await sharp(file).metadata(),layers=[];
 for(let n=0;n<16;n++){
  const x=n%4,y=Math.floor(n/4),left=Math.round(x*meta.width/4),top=Math.round(y*meta.height/4);
  const {data,info}=await sharp(file).extract({left,top,width:Math.round((x+1)*meta.width/4)-left,height:Math.round((y+1)*meta.height/4)-top}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  // Measure substantial opaque rows/columns rather than isolated edge speckles.
  const rows=Array(info.height).fill(0),cols=Array(info.width).fill(0);
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>200){rows[y]++;cols[x]++;}
  const t=rows.findIndex(v=>v>12),b=rows.findLastIndex(v=>v>12),l=cols.findIndex(v=>v>12),r=cols.findLastIndex(v=>v>12);
  const scale=Math.min(292/(b-t+1),304/(r-l+1));
  const width=Math.round(info.width*scale),height=Math.round(info.height*scale);
  const dx=Math.round(160-(l+r)/2*scale),dy=Math.round(308-b*scale);
  const input=await sharp(data,{raw:info}).resize(width,height).png().toBuffer();
  const cl=Math.max(0,-dx),ct=Math.max(0,-dy);
  const clipped=await sharp(input).extract({left:cl,top:ct,width:Math.min(width-cl,320-Math.max(0,dx)),height:Math.min(height-ct,320-Math.max(0,dy))}).png().toBuffer();
  layers.push({input:clipped,left:x*320+Math.max(0,dx),top:y*320+Math.max(0,dy)});
 }
 await sharp({create:{width:1280,height:1280,channels:4,background:'#00000000'}}).composite(layers).webp({quality:94}).toFile(`public/character/duo-v3-${action}.webp`);
 console.log(names[action], '16 aligned frames');
}
