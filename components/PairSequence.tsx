"use client";
import {useEffect,useRef} from "react";

const FPS=24;
const poses=[...Array.from({length:16},(_,i)=>i),...Array(6).fill(15),...Array.from({length:15},(_,i)=>14-i)];
export const PAIR_DURATION=poses.length/FPS*1000;

export default function PairSequence({row,still,onError,onReady,onComplete}:{row:number;still:boolean;onError:()=>void;onReady:()=>void;onComplete:()=>void}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const failure=useRef(onError);failure.current=onError;
  const ready=useRef(onReady);ready.current=onReady;
  const complete=useRef(onComplete);complete.current=onComplete;
  useEffect(()=>{
    let cancelled=false,frame=0;
    const image=new Image();
    image.src=`/character/duo-v3-${row}.webp`;
    image.decode().then(()=>{
      if(cancelled||!canvas.current)return;
      const element=canvas.current,ctx=element.getContext("2d");
      if(!ctx)return;
      const resolution=Math.min(window.devicePixelRatio||1,2);
      element.width=Math.round(320*resolution);element.height=element.width;
      const started=performance.now();
      const draw=(now:number)=>{
        if(cancelled)return;
        const elapsed=Math.min(now-started,PAIR_DURATION);
        const index=still?15:poses[Math.min(poses.length-1,Math.floor(elapsed*FPS/1000))];
        ctx.clearRect(0,0,element.width,element.height);
        const paint=(column:number,alpha:number)=>{
          if(alpha<=0)return;
          ctx.globalAlpha=alpha;
          const x=(column%4)*320,right=x+320;
          const y=Math.floor(column/4)*320,bottom=y+320;
          ctx.drawImage(image,x,y,right-x,bottom-y,0,0,element.width,element.height);
        };
        // Opaque poses prevent background flashes through moving silhouettes.
        ctx.globalAlpha=1;
        paint(index,1);
        if(!still&&elapsed<PAIR_DURATION)frame=requestAnimationFrame(draw);
        else if(!still)complete.current();
      };
      draw(started);
      ready.current();
    }).catch(()=>{if(!cancelled)failure.current();});
    return()=>{cancelled=true;cancelAnimationFrame(frame);};
  },[row,still]);
  return <canvas ref={canvas} className="duo-pair-sequence" aria-hidden="true"/>;
}

