import {assets} from './assets.js';
const json=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'no-store',...headers}});
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
export default {async fetch(request,env){
 const u=new URL(request.url),p=u.pathname;
 if(!p.startsWith('/api/cloud/')){const asset=assets[p==='/'?'/index.html':p];if(!asset)return new Response('Not found',{status:404});const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));const body=asset.encoding==='gzip'?new Response(bytes).body.pipeThrough(new DecompressionStream('gzip')):bytes;return new Response(body,{headers:{'content-type':asset.type,'cache-control':'no-cache','x-content-type-options':'nosniff'}});}
 const user=request.headers.get('oai-authenticated-user-id'); if(!user)return json({error:'Sign in to access your cloud workspace.'},401);
 if(!env.BUCKET)return json({error:'Cloud storage unavailable.'},503);
 if(request.method!=='GET'&&request.headers.get('origin')!==u.origin)return json({error:'Invalid request origin.'},403);
 const prefix='users/'+await hash(new TextEncoder().encode(user))+'/',manifestKey=prefix+'manifest';
 try{
 if(p==='/api/cloud/manifest'&&request.method==='GET'){const obj=await env.BUCKET.get(manifestKey);if(!obj)return json({exists:false});return json({exists:true,version:obj.etag,...JSON.parse(await obj.text())});}
 const match=p.match(/^\/api\/cloud\/chunk\/([a-f0-9]{64})$/);
 if(match&&request.method==='GET'){const o=await env.BUCKET.get(prefix+'chunks/'+match[1]);return o?new Response(o.body,{headers:{'content-type':'application/octet-stream','cache-control':'private, no-store'}}):json({error:'Missing workspace data.'},404);}
 if(match&&request.method==='PUT'){const n=Number(request.headers.get('content-length')||0);if(n>4194304)return json({error:'Chunk too large'},413);const bytes=await request.arrayBuffer();if(bytes.byteLength>4194304||await hash(bytes)!==match[1])return json({error:'Invalid chunk'},400);const k=prefix+'chunks/'+match[1];if(!await env.BUCKET.head(k))await env.BUCKET.put(k,bytes);return json({ok:true});}
 if(p==='/api/cloud/manifest'&&request.method==='PUT'){const data=await request.json();if(!Array.isArray(data.chunks)||!data.chunks.length||data.chunks.length>5000||!data.chunks.every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))return json({error:'Invalid workspace manifest'},400);for(let i=0;i<data.chunks.length;i+=8){const found=await Promise.all(data.chunks.slice(i,i+8).map(c=>env.BUCKET.head(prefix+'chunks/'+c)));if(found.some(item=>!item))return json({error:'Workspace data missing'},400);}const version=request.headers.get('if-match');if(!version)return json({error:'Missing version'},428);const onlyIf=new Headers(version==='new'?{'If-None-Match':'*'}:{'If-Match':'"'+version+'"'});const result=await env.BUCKET.put(manifestKey,JSON.stringify({chunks:data.chunks}),{onlyIf,httpMetadata:{contentType:'application/json'}});if(!result)return json({error:'Workspace changed on another device. Download a backup and reload before saving again.'},409);return json({version:result.etag});}
 return json({error:'Not found'},404);
 }catch(e){return json({error:'Cloud storage could not complete the request.'},500);}
}};
