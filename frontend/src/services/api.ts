export const API=(import.meta.env.VITE_API_BASE_URL||"http://127.0.0.1:8010/api").replace(/\/$/,"");
export const apiUrl=(path:string)=>API+(path.startsWith("/")?path:"/"+path);
export function authHeaders():HeadersInit{
 const token=sessionStorage.getItem("ooo_token");
 return token?{Authorization:"Token "+token}: {};
}
export async function fetchJson<T>(path:string,signal?:AbortSignal):Promise<T>{
 const response=await fetch(apiUrl(path),{signal,headers:{Accept:"application/json",...authHeaders()}});
 if(!response.ok)throw new Error("Request failed ("+response.status+"): "+path);
 return response.json() as Promise<T>;
}
export async function sendJson<T>(path:string,method:string,body:unknown):Promise<T>{
 const response=await fetch(apiUrl(path),{
  method,headers:{Accept:"application/json","Content-Type":"application/json",...authHeaders()},
  body:JSON.stringify(body),
 });
 const payload=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(Object.values(payload as Record<string,unknown>).flat().join(" ")||"Request failed ("+response.status+")");
 return payload as T;
}
