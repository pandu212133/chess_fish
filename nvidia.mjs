export async function nvidiaRequest(key,path,body,fetcher=fetch){
 if(!key)throw Error('Unlock NVIDIA vault first.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
 try{const r=await fetcher('https://integrate.api.nvidia.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:controller.signal});
 if(!r.ok)throw Error(({401:'Invalid or expired NVIDIA key',403:'Key lacks model access',404:'Endpoint or model unavailable; enter a chat model ID manually',429:'Rate limit or credits exhausted',503:'Provider temporarily unavailable'}[r.status]||'NVIDIA HTTP '+r.status));
 try{return await r.json()}catch{throw Error('NVIDIA returned invalid JSON');}
 }catch(e){if(e.name==='AbortError')throw Error('NVIDIA request timed out');if(e instanceof TypeError)throw Error('Network or browser CORS blocked NVIDIA. Offline coach still works. A trusted local proxy may be needed.');throw e;}finally{clearTimeout(timer);}
}
