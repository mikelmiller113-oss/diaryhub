import {authorize,db} from "@/lib/blog";export const dynamic="force-dynamic";export async function GET(req:Request){const denied=await authorize(req);if(denied)return denied;return Response.json((await db().prepare("SELECT * FROM posts ORDER BY updated_at DESC").all()).results,{headers:{"Cache-Control":"no-store"}});}
export async function POST(req:Request){
 const denied=await authorize(req);if(denied)return denied;
 let x:Record<string,unknown>;
 try{const raw=await req.json();if(!raw||typeof raw!=="object")throw new Error();x=raw as Record<string,unknown>;}
 catch{return Response.json({error:"内容格式错误"},{status:400});}
 if(typeof x.title!=="string"||!x.title.trim()||x.title.length>160||typeof x.body!=="string"||x.body.length>100000||!["draft","published"].includes(String(x.status))||(x.id!==undefined&&(typeof x.id!=="string"||!/^[a-f0-9-]{36}$/.test(x.id)))||(x.id!==undefined&&(!Number.isSafeInteger(x.expectedUpdatedAt)||Number(x.expectedUpdatedAt)<0)))
  return Response.json({error:"请填写标题（最多160字）、有效版本，正文最多100000字。"}, {status:400});
 const now=Date.now();
 if(x.id){
  const previous=await db().prepare("SELECT updated_at,published_at FROM posts WHERE id=?").bind(x.id).first<{updated_at:number;published_at:number|null}>();
  if(!previous)return Response.json({error:"日记不存在，请刷新列表。"}, {status:404});
  if(previous.updated_at!==x.expectedUpdatedAt)return Response.json({error:"这篇日记已被另一位编辑更新。请先复制当前修改，再刷新查看最新版本。"}, {status:409});
  const updatedAt=Math.max(now,previous.updated_at+1);
  const result=await db().prepare("UPDATE posts SET title=?,body=?,status=?,updated_at=?,published_at=? WHERE id=? AND updated_at=?").bind(x.title.trim(),x.body,x.status,updatedAt,x.status==="published"?(previous.published_at||now):null,x.id,previous.updated_at).run();
  if(result.meta.changes!==1)return Response.json({error:"这篇日记已被另一位编辑更新。请先复制当前修改，再刷新查看最新版本。"}, {status:409});
  return Response.json({id:x.id,updated_at:updatedAt});
 }
 const id=crypto.randomUUID();
 await db().prepare("INSERT INTO posts(id,title,body,status,created_at,updated_at,published_at) VALUES(?,?,?,?,?,?,?)").bind(id,x.title.trim(),x.body,x.status,now,now,x.status==="published"?now:null).run();
 return Response.json({id,updated_at:now});
}
