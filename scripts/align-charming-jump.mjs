import sharp from 'sharp';
const dir='public/character/charming';
async function bounds(file){
  const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let top=info.height,bottom=0;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>160){top=Math.min(top,y);bottom=Math.max(bottom,y);}
  let left=info.width,right=0;
  // Hair/face landmark, excluding raised hands by selecting orange hair pixels.
  for(let y=top;y<top+(bottom-top)*.48;y++)for(let x=0;x<info.width;x++){
    const i=(y*info.width+x)*4,r=data[i],g=data[i+1],b=data[i+2];
    if(data[i+3]>160&&r>g*1.3&&g>b*1.25&&r>95&&g<155){left=Math.min(left,x);right=Math.max(right,x);}
  }
  return {width:right-left+1,center:(left+right)/2,bottom};
}
const idle=await bounds(`${dir}/idle.webp`),layers=[];
for(let i=0;i<5;i++){
  const file=`${dir}/jump-${i}.webp`,box=await bounds(file),scale=idle.width/box.width;
  const width=Math.round(300*scale),height=Math.round(450*scale);
  const input=await sharp(file).resize(width,height).png().toBuffer();
  const left=Math.round(idle.center-box.center*scale),top=Math.round(idle.bottom-box.bottom*scale);
  const cropLeft=Math.max(0,-left),cropTop=Math.max(0,-top);
  const clipped=await sharp(input).extract({left:cropLeft,top:cropTop,width:Math.min(width-cropLeft,300-Math.max(0,left)),height:Math.min(height-cropTop,450-Math.max(0,top))}).png().toBuffer();
  layers.push({input:clipped,left:i*300+Math.max(0,left),top:Math.max(0,top)});
  console.log(i,{scale,left,top});
}
await sharp({create:{width:1500,height:450,channels:4,background:'#00000000'}}).composite(layers).webp({quality:92}).toFile(`${dir}/jump-aligned.webp`);
