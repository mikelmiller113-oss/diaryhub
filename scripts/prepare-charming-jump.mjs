import sharp from "sharp";
import {fileURLToPath} from "node:url";
import path from "node:path";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const source=path.join(root,"assets/charming/jump-strip.png");
const target=path.join(root,"public/character/charming");
const widths=[397,397,397,396,396];
let left=0;
for(let frame=0;frame<5;frame++){
  const width=widths[frame],height=793;
  const {data}=await sharp(source).extract({left,top:0,width,height}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  left+=width;
  const seen=new Uint8Array(width*height);
  let largest=[];
  for(let i=0;i<seen.length;i++){
    if(seen[i]||data[i*4+3]<110)continue;
    const component=[],queue=[i];seen[i]=1;
    for(let q=0;q<queue.length;q++){
      const at=queue[q],x=at%width,y=Math.floor(at/width);
      component.push(at);
      for(const next of [x?at-1:-1,x<width-1?at+1:-1,y?at-width:-1,y<height-1?at+width:-1]){
        if(next>=0&&!seen[next]&&data[next*4+3]>=110){seen[next]=1;queue.push(next);}
      }
    }
    if(component.length>largest.length)largest=component;
  }
  const keep=new Uint8Array(width*height);
  for(const i of largest){keep[i]=1;const x=i%width,y=Math.floor(i/width);for(const near of [x?i-1:-1,x<width-1?i+1:-1,y?i-width:-1,y<height-1?i+width:-1])if(near>=0)keep[near]=1;}
  let minX=width,minY=height,maxX=0,maxY=0;
  for(let i=0;i<keep.length;i++){
    const a=data[i*4+3];
    if(!keep[i]||a<40){data[i*4+3]=0;continue;}
    const x=i%width,y=Math.floor(i/width);
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  const cutW=maxX-minX+1,cutH=maxY-minY+1,scale=Math.min(.69,270/cutW);
  let headX=0,headCount=0;
  for(let y=minY;y<=Math.min(maxY,minY+Math.min(240,Math.round(cutH*.43)));y++)for(let x=minX;x<=maxX;x++)if(data[(y*width+x)*4+3]>180){headX+=x-minX;headCount++;}
  const outW=Math.round(cutW*scale),outH=Math.round(cutH*scale);
  const x=Math.max(0,Math.min(300-outW,Math.round(150-(headCount?headX/headCount:cutW/2)*scale)));
  const figure=await sharp(data,{raw:{width,height,channels:4}}).extract({left:minX,top:minY,width:cutW,height:cutH}).resize(outW,outH).png().toBuffer();
  await sharp({create:{width:300,height:450,channels:4,background:"#00000000"}}).composite([{input:figure,left:x,top:430-outH}]).webp({quality:85}).toFile(path.join(target,`jump-${frame}.webp`));
  console.log(frame,{size:[outW,outH],anchor:[x,430-outH]});
}
const packed=[];
for(let frame=0;frame<5;frame++)packed.push({input:await sharp(path.join(target,`jump-${frame}.webp`)).png().toBuffer(),left:frame*300,top:0});
await sharp({create:{width:1500,height:450,channels:4,background:"#00000000"}}).composite(packed).webp({quality:85}).toFile(path.join(target,"jump.webp"));
