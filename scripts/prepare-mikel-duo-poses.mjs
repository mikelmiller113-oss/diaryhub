import sharp from "sharp";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {mkdirSync} from "node:fs";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const source=path.join(root,"assets/mikel/duo-poses.png");
const target=path.join(root,"public/character/mikel");
mkdirSync(target,{recursive:true});
const cells=[
  ["fist",0,0,603,666],["hug",603,0,602,666],
  ["heart",0,666,603,640],["kiss",603,666,602,640]
];
for(const [name,left,top,width,height] of cells){
  const {data,info}=await sharp(source).extract({left,top,width,height}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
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
  const cutW=maxX-minX+1,cutH=maxY-minY+1;
  let feetX=0,feetCount=0;
  for(let y=maxY-24;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(data[(y*width+x)*4+3]>180){feetX+=x-minX;feetCount++;}
  const anchorX=feetCount?feetX/feetCount:cutW/2;
  const scale=Math.min(270/cutW,420/cutH);
  const outW=Math.round(cutW*scale),outH=Math.round(cutH*scale);
  const x=Math.max(0,Math.min(300-outW,Math.round(150-anchorX*scale)));
  const y=438-outH;
  const figure=await sharp(data,{raw:{width,height,channels:4}}).extract({left:minX,top:minY,width:cutW,height:cutH}).resize(outW,outH).png().toBuffer();
  await sharp({create:{width:300,height:450,channels:4,background:"#00000000"}}).composite([{input:figure,left:x,top:y}]).webp({quality:85}).toFile(path.join(target,`${name}.webp`));
  console.log(name,{bounds:[minX,minY,maxX,maxY],size:[outW,outH],anchor:[x,y]});
}
