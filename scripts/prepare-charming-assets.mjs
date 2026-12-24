import sharp from "sharp";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const source=fileURLToPath(new URL("../assets/charming/",import.meta.url));
const output=fileURLToPath(new URL("../public/character/charming/",import.meta.url));
for(const pose of ["idle","fist","hug","heart","kiss"]){
  const {data,info}=await sharp(join(source,pose+".png")).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let pixel=0;pixel<data.length;pixel+=4){
    const alpha=data[pixel+3];
    data[pixel+3]=alpha<=180?0:alpha>=245?255:Math.round((alpha-180)*255/65);
  }
  await sharp(data,{raw:{width:info.width,height:info.height,channels:4}})
    .resize(300,450)
    .webp({quality:84,alphaQuality:90,effort:6})
    .toFile(join(output,pose+".webp"));
}
