import {env} from "cloudflare:workers";import {getChatGPTUser} from "@/app/chatgpt-auth";
export type Post={id:string;title:string;body:string;status:string;created_at:number;updated_at:number;published_at:number|null};
export async function isOwner(){
 const user=await getChatGPTUser();if(!user)return false;
 const config=env as unknown as {OWNER_USER_ID?:string;OWNER_EMAIL?:string};
 if(config.OWNER_USER_ID)return user.userId===config.OWNER_USER_ID;
 let bound=await db().prepare("SELECT user_id FROM owner WHERE slot=1").first<{user_id:string}>();
 if(!bound&&config.OWNER_EMAIL&&user.email.toLowerCase()===config.OWNER_EMAIL.toLowerCase()){
 await db().prepare("INSERT OR IGNORE INTO owner(slot,user_id) VALUES(1,?)").bind(user.userId).run();
 bound=await db().prepare("SELECT user_id FROM owner WHERE slot=1").first<{user_id:string}>();
 }
 return bound?.user_id===user.userId;
}
export async function isEditor(){
 const user=await getChatGPTUser();if(!user)return false;
 if(await isOwner())return true;
 const config=env as unknown as {PARTNER_EMAIL?:string};
 let bound=await db().prepare("SELECT user_id FROM owner WHERE slot=2").first<{user_id:string}>();
 if(!config.PARTNER_EMAIL||user.email.toLowerCase()!==config.PARTNER_EMAIL.toLowerCase())return false;
 if(!bound){
  await db().prepare("INSERT OR IGNORE INTO owner(slot,user_id) VALUES(2,?)").bind(user.userId).run();
  bound=await db().prepare("SELECT user_id FROM owner WHERE slot=2").first<{user_id:string}>();
 }
 return bound?.user_id===user.userId;
}
export async function authorize(req:Request){if(!await isEditor())return Response.json({error:"只有共同编辑者可以操作。"},{status:403});if(req.method!=="GET"&&req.headers.get("origin")!==new URL(req.url).origin)return Response.json({error:"请求来源无效。"},{status:403});return null;}
export function db(){if(!env.DB)throw new Error("数据库未配置");return env.DB;}
export async function publicPosts(){return(await db().prepare("SELECT * FROM posts WHERE status='published' ORDER BY published_at DESC").all<Post>()).results;}
export const date=(n:number)=>new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",year:"numeric",month:"long",day:"numeric"}).format(n);
