"use client";

import {useEffect,useRef,useState} from "react";
import PairSequence from "./PairSequence";

type Action="fist"|"hug"|"heart"|"kiss";
type Phase="idle"|"playing"|"gesture";
const actions:{id:Action;label:string}[]=[
  {id:"fist",label:"对拳"},{id:"hug",label:"抱抱"},
  {id:"heart",label:"比心"},{id:"kiss",label:"亲亲"}
];


export default function DuoCompanion(){
  const [action,setAction]=useState<Action|null>(null);
  const [phase,setPhase]=useState<Phase>("idle");
  const [visible,setVisible]=useState(true);
  const [reduced,setReduced]=useState(false);
  const [solo,setSolo]=useState<"mikel"|"charming"|null>(null);
  const [tapSerial,setTapSerial]=useState(0);
  const [soloFrame,setSoloFrame]=useState(0);
  const [broken,setBroken]=useState<Set<string>>(new Set());
  const [mikelFailed,setMikelFailed]=useState(false);
  const [blink,setBlink]=useState(false);
  const [pairVisible,setPairVisible]=useState(false);
  const [pairReady,setPairReady]=useState(false);
  const busy=useRef(false);
  const nextAuto=useRef(0);
  const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const stage=useRef<HTMLDivElement>(null);

  function clearTimers(){
    timers.current.forEach(clearTimeout);
    timers.current=[];
    busy.current=false;
  }
  function schedule(fn:()=>void,ms:number){
    timers.current.push(setTimeout(fn,ms));
  }
  function reset(){
    clearTimers();
    setPairVisible(false);setAction(null);setPhase("idle");setSolo(null);setSoloFrame(0);
  }
  function play(which:Action){
    if(busy.current||!visible||document.hidden||!pairReady)return;
    busy.current=true;
    setPairVisible(false);setSolo(null);setAction(which);
    if(reduced){
      setPhase("gesture");

      return;
    }
    setPhase("playing");

  }
  function tap(who:"mikel"|"charming"){
    if(reduced)return;
    clearTimers();
    busy.current=true;
    setPairVisible(false);setAction(null);setPhase("idle");setSolo(who);setSoloFrame(0);
    setTapSerial(value=>value+1);
    if(who==="mikel"){
      [0,1,2,3,4].forEach((frame,i)=>schedule(()=>setSoloFrame(frame),i*115));
    }else{
      [0,1,2,3,4].forEach((frame,i)=>schedule(()=>setSoloFrame(frame),i*115));
    }
    schedule(reset,800);
  }

  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>setReduced(media.matches||localStorage.getItem("diaryhub-still")==="1");
    sync();
    media.addEventListener("change",sync);
    window.addEventListener("storage",sync);
    window.addEventListener("diaryhub-motion-change",sync);
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.15});
    if(stage.current)observer.observe(stage.current);
    const onVisibility=()=>{if(document.hidden)reset();};
    document.addEventListener("visibilitychange",onVisibility);
    const sprite=new Image();sprite.src="/character/sprites.webp";sprite.onerror=()=>setMikelFailed(true);
    Promise.all([0,1,2,3].map(row=>{const pair=new Image();pair.src=`/character/duo-v3-${row}.webp`;return pair.decode();})).then(()=>setPairReady(true)).catch(()=>setPairReady(false));
    for(const id of ["idle",...actions.map(item=>item.id)]){
      const boy=new Image();boy.src=`/character/charming/${id}.webp`;boy.onerror=()=>setBroken(old=>new Set(old).add(`charming-${id}`));
      if(id!=="idle"){const girl=new Image();girl.src=`/character/mikel/${id}.webp`;girl.onerror=()=>setBroken(old=>new Set(old).add(`mikel-${id}`));}
    }
    const jump=new Image();jump.src="/character/charming/jump.webp";
    jump.onerror=()=>setBroken(old=>new Set(old).add("charming-jump"));
    return()=>{observer.disconnect();media.removeEventListener("change",sync);window.removeEventListener("storage",sync);window.removeEventListener("diaryhub-motion-change",sync);document.removeEventListener("visibilitychange",onVisibility);clearTimers();};
  },[]);
  useEffect(()=>{if(!visible||reduced)reset();},[visible,reduced]);
  useEffect(()=>{
    if(!visible||reduced)return;
    const interval=setInterval(()=>{setBlink(true);const timer=setTimeout(()=>setBlink(false),180);timers.current.push(timer);},4800);
    return()=>clearInterval(interval);
  },[visible,reduced]);
  useEffect(()=>{
    if(!visible||reduced)return;
    const interval=setInterval(()=>{
      if(document.hidden||busy.current)return;
      play(actions[nextAuto.current++%actions.length].id);
    },12500);
    return()=>clearInterval(interval);
  },[visible,reduced,pairReady]);

  const status=solo?`${solo} 正在跳跃`:action?"正在"+actions.find(item=>item.id===action)?.label:"";
  return <div className="duo-wrap" ref={stage}>
    <div className="duo-stage" data-paired={pairVisible} data-action={action||"idle"} data-phase={phase} data-reduced={reduced} data-visible={visible}>
      {action&&<PairSequence row={actions.findIndex(item=>item.id===action)} still={reduced} onReady={()=>{setPairVisible(true);if(reduced)schedule(reset,1500);}} onComplete={reset} onError={()=>{setPairReady(false);reset();}}/>}
      <button className={"duo-person duo-mikel"+(solo==="mikel"?" duo-tap":"")} type="button" aria-label="点击 mikel 跳一下" onClick={()=>tap("mikel")}>
        <span className="duo-visual" key={solo==="mikel"?tapSerial:"mikel-idle"}>
          {mikelFailed?<img className="duo-static" src="/character/idle.png" alt=""/>:<>
            <span className="duo-mikel-frame sprite" style={{backgroundPosition:solo==="mikel"?`${soloFrame*100/7}% 40%`:blink?"14.2857% 0%":"0% 0%"}}/>
            {action&&!broken.has(`mikel-${action}`)&&<img className="duo-static duo-pose" src={`/character/mikel/${action}.webp`} alt="" onError={()=>setBroken(old=>new Set(old).add(`mikel-${action}`))}/>}
          </>}
        </span>
      </button>
      <span className="duo-effect" aria-hidden="true">{action==="fist"?"✦":"♥"}</span>
      <button className={"duo-person duo-charming"+(solo==="charming"?" duo-tap":"")} type="button" aria-label="点击 charming 跳一下" onClick={()=>tap("charming")}>
        <span className="duo-visual" key={solo==="charming"?tapSerial:"charming-idle"}>
          {broken.has("charming-idle")?<span className="duo-fallback">charming</span>:<>
            {solo==="charming"&&!broken.has("charming-jump")
              ?<span className="duo-static duo-charming-jump" style={{backgroundPosition:`${soloFrame*25}% 0%`}}/>
              :<img className="duo-static" src="/character/charming/idle.webp" alt=""/>}
            {action&&!broken.has(`charming-${action}`)&&<img className="duo-static duo-pose" src={`/character/charming/${action}.webp`} alt="" onError={()=>setBroken(old=>new Set(old).add(`charming-${action}`))}/>}
          </>}
        </span>
      </button>
    </div>
    <div className="duo-controls" role="group" aria-label="选择两人的互动动作">
      {actions.map(item=><button type="button" key={item.id} onClick={()=>play(item.id)} aria-pressed={action===item.id} disabled={!pairReady||(busy.current&&action!==item.id)}>{item.label}</button>)}
    </div>
    <span className="sr-only" role="status" aria-live="polite">{status}</span>
  </div>;
}
